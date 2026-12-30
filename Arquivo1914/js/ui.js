'use strict';
/* ---------- Interface: painéis, diálogos, caderno, avisos ---------- */
(() => {
  const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.esc = esc; let tAviso, aoFechar = null, relFala = null, falaUtil = null, ultAlvo;
  const U = A.ui = {
    aviso(t, bom) { const a = $('#aviso'); a.textContent = t; a.classList.toggle('bom', !!bom); a.classList.add('vis'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('vis'), 2200 + t.length * 38); },
    dica(t) { U.aviso(t, true); },
    legenda(t) { $('#legenda').textContent = t; },
    alvo(i) { const n = i ? A.nome(i) : ''; if (n === ultAlvo) return; ultAlvo = n; $('#mira').className = A.foco ? 'fora' : i ? 'sim' : ''; const b = $('#usar'); b.hidden = !i; if (i) b.innerHTML = esc(n) + (A.toque || A.foco ? '' : '<kbd>E</kbd>'); $('#tela').style.cursor = A.foco && i ? 'pointer' : ''; },
    mao(i) { const m = $('#mao'); m.hidden = !i; if (i) m.innerHTML = `<b>${esc(i.nome)}</b>${i.texto ? esc(i.texto) : ''}<small>${A.toque ? 'Toca no destino' : 'Aponta ao destino e carrega em E. Tecla Q para devolver'}</small>`; },
    foco(b, f) { $('#sairFoco').hidden = !b || f?.semSair; $('#mira').className = b ? 'fora' : ''; ultAlvo = null; },
    joy(d, r) { const e = $('#joy'); if (!d) { e.hidden = true; return; } if (r) { e.hidden = false; e.style.left = d.x - r.left + 'px'; e.style.top = d.y - r.top + 'px'; } e.firstChild.style.transform = `translate(${d.dx * 34}px,${d.dy * 34}px)`; },
    agachado(b) { $('#vinheta').classList.toggle('agachado', b); $('#baixar').classList.toggle('on', b); },
    perigo(b) { $('#perigo').hidden = !b; },
    somIcone(b) { $('#bSom').setAttribute('aria-pressed', b); },
    missao() { const w = A.mundo, m = w?.missao; if (!m) { $('#mTitulo').textContent = w?.livreTitulo || A.MUNDOS[w?.id]?.nome || ''; $('#mObj').textContent = w?.livreTexto?.() || ''; $('#mBarra').hidden = true; return; } $('#mTitulo').textContent = A.MISSOES[m.id].titulo; $('#mObj').textContent = m.objetivo(); const p = m.progresso?.(); $('#mBarra').hidden = !p; if (p) $('#mBarra i').style.width = p[0] / p[1] * 100 + '%'; },
    painel(titulo, html, fim) { A.pausa = true; A.teclas = {}; A.soltarRato(); aoFechar = fim || null; $('#pTitulo').textContent = titulo; $('#pCorpo').innerHTML = html; $('#painel').hidden = false; $('#folha').scrollTop = 0; U.legenda(''); $('#pTitulo').focus(); },
    fechar() { if ($('#painel').hidden) return; $('#painel').hidden = true; const f = aoFechar; aoFechar = null; A.pausa = !$('#fala').hidden; $('#tela').focus({ preventScroll: true }); if (f) f(); if (!A.pausa) A.prenderRato(); },
    get aberto() { return !$('#painel').hidden; },
    // Diálogo com personagem. linhas: textos; opcoes: [{t, f}] na última
    falar(quem, nome, linhas, opcoes, fim) {
      A.pausa = true; A.teclas = {}; A.soltarRato(); A.som.calar(); $('#usar').hidden = true; let k = 0; const c = $('#fala'); c.hidden = false; $('#fNome').textContent = nome;
      const mostra = () => {
        const t = linhas[k], ult = k === linhas.length - 1; let n = 0; if (quem) quem.fala = Math.min(9, t.length * .05); clearInterval(relFala); $('#fOp').innerHTML = '';
        const bots = () => { clearInterval(relFala); $('#fTexto').textContent = t; if (ult && opcoes) { opcoes.forEach(o => { const b = document.createElement('button'); b.textContent = o.t; b.onclick = () => { acaba(); o.f(); }; $('#fOp').append(b); }); falaUtil = null; } else { const b = document.createElement('button'); b.className = 'forte'; b.innerHTML = (ult ? 'Continuar' : 'E depois?') + (A.toque ? '' : '<kbd>E</kbd>'); b.onclick = falaUtil = () => { if (ult) { acaba(); fim?.(); } else { k++; mostra(); } }; $('#fOp').append(b); } $('#fOp button')?.focus({ preventScroll: true }); };
        if (A.calmo) return bots(); $('#fTexto').textContent = ''; falaUtil = bots; relFala = setInterval(() => { n += 2; $('#fTexto').textContent = t.slice(0, n); if (n >= t.length) bots(); }, 26);
      };
      const acaba = () => { c.hidden = true; falaUtil = null; A.pausa = false; $('#tela').focus({ preventScroll: true }); if (!A.foco) A.prenderRato(); }; mostra();
    },
    prova(id, fim) { const p = A.PROVAS[id], nova = !A.estado.provas.includes(id); if (nova) { A.estado.provas.push(id); A.guardar(); A.som.fx('prova'); } else A.som.fx('papel'); U.painel(p.titulo, `<p>${esc(p.texto)}</p><p class="apoio">Texto escrito para o jogo, a partir das fontes do caderno. Não é um documento autêntico.</p><span class="selo">Prova ${A.estado.provas.length} de ${Object.keys(A.PROVAS).length} no caderno</span>`, fim); },
    pista() { const m = A.mundo?.missao; if (!m) return U.aviso(A.mundo?.livreTexto?.() || 'Explora o arquivo.', true); const d = A.MISSOES[m.id]; if (!A.estado.pistas.includes(m.id)) { A.estado.pistas.push(m.id); A.guardar(); } U.painel('Pista', `<p>${esc(m.pista?.() || d.pista)}</p><p class="apoio">Pedir ajuda não tira pontos.</p>`); },
    perto() {
      if (A.pausa) return; const l = A.foco ? A.foco.alvos : A.mundo.inter.filter(i => (!i.ativo || i.ativo())); const vis = l.filter(i => { for (let o = i.obj; o; o = o.parent) if (!o.visible) return false; return true; });
      U.painel(A.foco ? 'O que podes usar' : 'Objetos deste lugar', `<p>Escolhe um para ${A.foco ? 'o usares' : 'ires até lá e o usares'}. Serve para jogar só com o teclado.</p><div class="lista">${vis.map((i, k) => `<button data-k="${k}">${esc(A.nome(i))}</button>`).join('')}</div>`);
      document.querySelectorAll('#pCorpo [data-k]').forEach(b => b.onclick = () => { const i = vis[+b.dataset.k]; aoFechar = null; U.fechar(); if (!A.foco) A.irPara(i); A.usar(i); }); $('#pCorpo button')?.focus();
    },
    caderno() {
      const E = A.estado, ms = Object.entries(A.MISSOES).sort((a, b) => a[1].n - b[1].n), nP = Object.keys(A.PROVAS).length;
      U.painel('O teu caderno', `<p>${E.feitas.length} de 10 missões, ${E.provas.length} de ${nP} provas.</p>
      <h3>Missões</h3>${ms.map(([id, m]) => `<details><summary>${E.feitas.includes(id) ? '✓ ' : ''}${m.n}. ${esc(m.titulo)}</summary>${E.feitas.includes(id) ? `<p>${esc(m.explica)}</p><p class="apoio">${esc(m.ref)}</p>` : '<p>Por resolver.</p>'}</details>`).join('')}
      <h3>Provas</h3>${E.provas.map(id => `<details><summary>${esc(A.PROVAS[id].titulo)}</summary><p>${esc(A.PROVAS[id].texto)}</p></details>`).join('') || '<p>Procura documentos nos cenários.</p>'}
      <h3>Glossário</h3><details><summary>${Object.keys(A.GLOSSARIO).length} conceitos</summary><dl>${Object.entries(A.GLOSSARIO).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>
      <h3>Fontes</h3><details><summary>Onde confirmar</summary><p>Sebenta de História do 9.º ano (as páginas estão em cada missão) e:</p><ul>${A.FONTES.map(f => `<li><a href="${f[1]}" target="_blank" rel="noopener">${esc(f[0])}</a></li>`).join('')}</ul></details>
      <div class="linha"><button id="guardaTxt" class="forte">Guardar caderno (.txt)</button><button id="copiaTxt">Copiar texto</button></div>`);
      $('#guardaTxt').onclick = U.exportar; $('#copiaTxt').onclick = () => navigator.clipboard?.writeText(U.textoCaderno()).then(() => $('#copiaTxt').textContent = 'Copiado', () => $('#copiaTxt').textContent = 'Não foi possível copiar');
    },
    textoCaderno() { const E = A.estado, l = ['ARQUIVO 1914: O CADERNO', 'Nome: ' + (E.nome || 'sem nome'), `Missões: ${E.feitas.length} de 10 (${E.feitas.length * 10}/100). Provas: ${E.provas.length} de ${Object.keys(A.PROVAS).length}.`, `Pistas pedidas: ${E.pistas.length}. Tentativas falhadas: ${Object.values(E.erros).reduce((a, b) => a + b, 0)}.`, 'Este resultado não é uma classificação escolar.', '']; for (const id of Object.keys(A.MISSOES).sort((a, b) => A.MISSOES[a].n - A.MISSOES[b].n)) if (E.feitas.includes(id)) { const m = A.MISSOES[id]; l.push(`${m.n}. ${m.titulo}`, m.explica, 'Apoio: ' + m.ref, ''); } l.push('PROVAS'); E.provas.forEach(p => l.push(A.PROVAS[p].titulo + ': ' + A.PROVAS[p].texto)); return l.join('\r\n'); },
    async exportar() { const nome = 'Caderno_Arquivo1914.txt', b = new Blob(['\ufeff' + U.textoCaderno()], { type: 'text/plain;charset=utf-8' }), bt = document.activeElement; if (window.claude?.use) { try { const d = await claude.use('downloads'); if (d) { await d.save({ filename: nome, data: b }); return; } } catch (e) { return; } if (bt?.id) bt.textContent = 'Usa «Copiar texto»'; return; } const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1500); },
    menu() {
      const noArq = A.mundo?.id === 'arquivo'; U.painel('Menu', `<dl><dt>Andar</dt><dd>${A.toque ? 'Arrasta o polegar no lado esquerdo do ecrã' : 'W, A, S, D. Shift para correr'}</dd><dt>Olhar</dt><dd>${A.toque ? 'Arrasta no lado direito' : 'Rato, ou setas para virar'}</dd><dt>Usar</dt><dd>${A.toque ? 'Toca no objeto' : 'E, ou clique'}</dd><dt>Baixar</dt><dd>${A.toque ? 'Botão Baixar' : 'C'}</dd><dt>Só teclado</dt><dd>O abre a lista de objetos</dd></dl>
      <label for="qual"><b>Qualidade da imagem</b></label> <select id="qual"><option value="2">Alta</option><option value="1">Média</option><option value="0">Leve, para computadores antigos</option></select>
      <div class="linha">${noArq ? '' : '<button id="irArq" class="forte">Voltar ao arquivo</button>'}<button id="tVideo">Rever o vídeo</button><button id="tSom">${A.som.ligado ? 'Desligar' : 'Ligar'} o som</button><button id="tZero">Terminar sessão e apagar progresso</button></div>`);
      $('#qual').value = A.q; $('#qual').onchange = e => { A.qualidadeFixa = true; A.qualidade(+e.target.value); }; if (!noArq) $('#irArq').onclick = () => { aoFechar = null; U.fechar(); A.viajar('arquivo'); };
      $('#tVideo').onclick = () => { U.fechar(); A.cinema(() => { A.pausa = false; }); }; $('#tSom').onclick = () => { A.som.ligar(!A.som.ligado); $('#tSom').textContent = (A.som.ligado ? 'Desligar' : 'Ligar') + ' o som'; };
      $('#tZero').onclick = e => { if (e.target.dataset.ok) { A.apagar(); location.reload(); } else { e.target.dataset.ok = 1; e.target.textContent = 'Carrega outra vez para apagar'; } };
    }
  };
  $('#pFechar').onclick = () => U.fechar(); $('#painel').onclick = e => { if (e.target.id === 'painel') U.fechar(); };
  addEventListener('keydown', e => {
    if (U.aberto) { if (e.code === 'Escape') { e.preventDefault(); U.fechar(); } if (e.key === 'Tab') { const f = [...$('#folha').querySelectorAll('button,a,select,summary')].filter(x => x.offsetParent); const a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); } } return; }
    if (!$('#fala').hidden && e.code === 'KeyE' && !e.repeat && falaUtil) { e.preventDefault(); e.stopImmediatePropagation(); falaUtil(); }
  }, true);
  $('#usar').onclick = () => A.usar(); $('#bPista').onclick = U.pista; $('#bCaderno').onclick = U.caderno; $('#bPerto').onclick = U.perto; $('#bMenu').onclick = U.menu; $('#bSom').onclick = () => A.som.alternar(); $('#sairFoco').onclick = () => A.desfocar(); $('#baixar').onclick = () => A.agachar(!A.jogador.baixo);
})();
