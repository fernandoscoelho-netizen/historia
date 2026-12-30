'use strict';
/* ---------- Estado, viagens entre mundos e sequência das missões ---------- */
(() => {
  const $ = s => document.querySelector(s), CH = 'arquivo1914-3d-v1';
  const novo = () => ({ v: 1, nome: '', feitas: [], provas: [], pistas: [], erros: {}, visitados: [], fim: false });
  A.estado = novo(); let guardado = null;
  try { const s = JSON.parse(localStorage.getItem(CH)); if (s?.v === 1 && Array.isArray(s.feitas)) { guardado = { ...novo(), ...s, feitas: s.feitas.filter(i => A.MISSOES[i]), provas: (s.provas || []).filter(i => A.PROVAS[i]) }; } } catch (e) { }
  A.guardar = () => { try { localStorage.setItem(CH, JSON.stringify(A.estado)); } catch (e) { } };
  A.apagar = () => { try { localStorage.removeItem(CH); } catch (e) { } };
  A.erro = () => { const m = A.mundo?.missao; if (m) { A.estado.erros[m.id] = (A.estado.erros[m.id] || 0) + 1; A.guardar(); } };
  A.feita = id => A.estado.feitas.includes(id);
  A.doMundo = m => Object.keys(A.MISSOES).filter(i => A.MISSOES[i].mundo === m).sort((a, b) => A.MISSOES[a].n - A.MISSOES[b].n);

  // Personagens e objetos que cada lugar precisa de carregar
  const ELENCO = { arquivo: ['leonor'], lisboa: ['secretario', 'telegrafista'], flandres: ['joaquim', 'sentinela', 'clara', 'telefonista', 'alice', 'operaria1', 'operaria2'], petrogrado: ['camponesa', 'operario', 'deputado', 'soldado', 'delegada', 'kolia'] }, LEVES = { arquivo: ['camara'], lisboa: [], flandres: ['lanterna'], petrogrado: ['multidao', 'camara'] };
  A.preparar = id => Promise.all([A.carregarGente(ELENCO[id]), ...LEVES[id].map(A.carregarLeves)]);
  A.viajar = (id, op = {}) => {
    const d = A.MUNDOS[id], v = $('#viagem'); A.pausa = true; A.teclas = {}; A.soltarRato(); A.som.calar(); A.som.parar(); if (A.mao) A.devolver(); if (A.foco) { A.foco.alvos = []; A.foco = null; A.ui.foco(false); } A.agachar(false); A.ui.perigo(false);
    $('#vQuando').textContent = d.quando; $('#vNome').textContent = d.nome; $('#vOnde').textContent = d.onde; v.hidden = false; v.classList.remove('sai'); $('#hud').hidden = true;
    const pronto = A.preparar(id); setTimeout(() => pronto.then(() => {
      A.pararAnimacoes(); const velho = A.mundo; A.mundo = null; if (velho) A.libertar(velho); A.semente(41); const w = A.mundos[id](); w.id = id; w.missoes ||= {}; A.mundo = w; A.jogador.passo = 0;
      const [x, z, ry] = op.nasce || w.nasce; A.colocarJogador(x, z, ry); A.mirar(); A.proxima(true); try { A.render.compile(w.cena, A.camera); A.render.render(w.cena, A.camera); } catch (e) { console.error(e); }
      A.som.ambiente(w.somAmb || id); A.som.musica(d.musica);
      setTimeout(() => { v.classList.add('sai'); $('#hud').hidden = false; $('#baixar').hidden = !(A.toque && id === 'flandres'); A.pausa = false; $('#tela').focus({ preventScroll: true }); A.prenderRato(); setTimeout(() => { v.hidden = true; }, A.calmo ? 10 : 850); if (!A.estado.visitados.includes(id)) { A.estado.visitados.push(id); A.guardar(); A.som.voz('mundo_' + id, d.voz, () => { if (id === 'arquivo' && !A.toque) A.ui.dica('W, A, S, D para andar, rato para olhar, E para usar.'); }); } op.depois?.(); }, op.rapido ? 200 : 900);
    }).catch(e => { console.error(e); $('#vOnde').textContent = 'Não foi possível abrir este lugar. ' + e.message + '. Confirma que a pasta js/gente acompanha o jogo.'; }), 80);
  };

  // Monta a próxima missão por fazer neste mundo; as já feitas ficam no estado final.
  A.proxima = inicio => {
    const w = A.mundo; w.missao = null; const ids = A.doMundo(w.id);
    if (inicio) for (const i of ids) if (A.feita(i)) w.missoes[i]?.(true);
    const id = ids.find(i => !A.feita(i)); if (id && w.missoes[id] && (!w.podeMissao || w.podeMissao(id))) { w.missao = w.missoes[id](false); w.missao.id = id; } A.ui.missao(); if (!inicio && !w.missao) w.aoAcabar?.();
  };
  A.concluir = id => {
    if (A.feita(id)) return; const m = A.MISSOES[id]; A.estado.feitas.push(id); A.guardar(); A.som.fx('missao'); A.mundo.missao = null; A.ui.missao(); A.som.voz('missao_' + id, m.voz);
    A.espera(.2, () => A.espera(1.6, () => {
      A.ui.painel(m.titulo, `<span class="selo">Missão ${m.n} concluída, +10 descobertas</span><p>${A.esc(m.explica)}</p><p class="apoio">Apoio: ${A.esc(m.ref)}</p><div class="linha"><button class="forte" id="segue">Continuar</button></div>`, () => A.proxima()); $('#segue').onclick = () => A.ui.fechar(); $('#segue').focus();
    }));
  };
  A.portalSaida = (w, obj, o = {}) => A.inter(w, obj, { nome: 'Voltar ao arquivo', caixa: [1.2, 2.2, .6], dist: 3.6, ...o, accao: () => A.viajar('arquivo') });

  /* Vídeo de introdução */
  const FALAS = [[1.5, 4.95, "Final do século XIX. A Europa julga-se o centro do mundo."], [6.17, 9.52, "As suas fábricas precisam de matérias-primas e de mercados."], [9.52, 16.85, "Em Berlim, entre 1884 e 1885, as potências combinam as regras da expansão em África."], [16.85, 19.1, "Os povos africanos não são ouvidos."], [20.3, 23.53, "Portugal sonha unir Angola a Moçambique. É o Mapa Cor-de-Rosa."], [23.53, 27.57, "Em 1890, um ultimato britânico põe fim ao projeto."], [28.8, 33.09, "Rivalidades, nacionalismos, armas e alianças enchem um barril de pólvora."], [33.09, 37.37, "Em junho de 1914, em Sarajevo, acende-se o rastilho."], [39.4, 43.57, "A guerra, que muitos julgavam curta, afunda-se nas trincheiras."], [43.57, 47.34, "Portugal também lá está: em África e, depois, na Flandres."], [48.57, 51.57, "Na Rússia, faltam o pão, a terra e a paz."], [51.57, 55.42, "Em 1917, uma primeira revolução derruba o czar."], [56.63, 59.44, "Meses depois, os bolcheviques tomam o poder."], [60.67, 63.4, "Quando as armas se calam, a Europa já não é a mesma."], [63.4, 67.81, "Caíram impérios. Os Estados Unidos ganharam força. E a paz é frágil."], [69.03, 73.52, "No Arquivo 1914, as provas desta história foram separadas."], [73.52, 75.68, "Só tu as podes voltar a ligar."]];
  A.cinema = fim => {
    const c = $('#cinema'), v = $('#video'), est = $('#cinEstado'), bt = $('#verVideo'), leg = $('#cinLeg'), f = A.som.faixa; A.pausa = true; A.soltarRato(); A.som.calar(); A.som.musica(null); A.som.parar(); c.hidden = false;
    // Telemóveis recebem uma versão leve (480p). Nunca se salta o vídeo sem avisar.
    const fonte = A.toque || Math.min(screen.width, screen.height) < 600 ? 'media/introducao-movel.mp4' : 'media/introducao.mp4'; let vivo = true, tentou = false, relogio = 0, corte = null;
    const diz = (t, botao, f) => { est.textContent = t; est.hidden = !t; bt.hidden = !botao; bt.textContent = botao || ''; bt.onclick = f || null; };
    const acaba = () => { if (!vivo) return; vivo = false; clearTimeout(relogio); corte?.abort(); v.pause(); v.onended = v.onerror = v.onplaying = v.onwaiting = v.ontimeupdate = v.onclick = null; c.hidden = true; leg.textContent = ''; if (f) A.som.musica(f); if (A.som.nome) A.som.ambiente(A.som.nome); fim?.(); };
    const falha = () => { if (!vivo) return; clearTimeout(relogio); diz('Não foi possível abrir o vídeo neste aparelho. Verifica a ligação à Internet, ou continua para o jogo.', 'Tentar outra vez', () => { tentou = false; comeca(); }); $('#saltar').textContent = 'Continuar para o jogo'; };
    const toca = () => { const p = v.play(); p?.catch(e => { if (vivo && e.name === 'NotAllowedError') { clearTimeout(relogio); diz('', 'Ver o vídeo', () => { diz('A carregar o vídeo…'); toca(); }); } }); };
    // Plano B: descarrega o ficheiro inteiro. Alguns telemóveis não conseguem ler o vídeo aos bocados.
    const inteiro = async () => {
      if (!vivo) return; clearTimeout(relogio); if (tentou || location.protocol === 'file:') return falha(); tentou = true; corte = new AbortController();
      try {
        const r = await fetch(fonte, { signal: corte.signal }); if (!r.ok) throw new Error(r.status); const tot = +r.headers.get('Content-Length') || 0, lei = r.body?.getReader(); let dados;
        if (lei) { const p = []; let n = 0; for (; ;) { const { done, value } = await lei.read(); if (done) break; p.push(value); n += value.length; diz('A descarregar o vídeo… ' + (tot && n <= tot ? Math.round(n / tot * 100) + '%' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB')); } dados = p; } else dados = [await r.arrayBuffer()];
        if (!vivo) return; v.src = URL.createObjectURL(new Blob(dados, { type: 'video/mp4' })); v.load(); relogio = setTimeout(falha, 12000); toca();
      } catch (e) { if (vivo) falha(); }
    };
    const comeca = () => { diz('A carregar o vídeo…'); $('#saltar').textContent = 'Saltar a introdução'; v.muted = false; if (v.dataset.fonte !== fonte || v.error || !v.src) { v.src = v.dataset.fonte = fonte; v.load(); } else v.currentTime = 0; relogio = setTimeout(inteiro, 7000); toca(); };
    v.onplaying = () => { clearTimeout(relogio); diz(''); }; v.onwaiting = () => { if (!v.ended) est.hidden = false, est.textContent = 'A carregar o vídeo…'; }; v.ontimeupdate = () => { const t = v.currentTime; leg.textContent = FALAS.find(x => t >= x[0] && t < x[1])?.[2] || ''; };
    v.onclick = () => { if (v.paused) { diz(''); toca(); } else { v.pause(); diz('Em pausa. Toca para continuar.'); } }; v.onended = acaba; v.onerror = () => { if (v.getAttribute('src')) inteiro(); }; $('#saltar').onclick = acaba; $('#saltar').focus(); comeca();
  };

  if (A.filmar) return;
  try { A.iniciarMotor($('#tela')); } catch (e) { console.error(e); $('#erro3d').hidden = false; $('#comecar').textContent = '3D indisponível'; return; }
  A.ligarControlos($('#tela')); const b = $('#comecar'); b.disabled = false; b.textContent = 'Entrar na História';
  const comecar = (estado, video) => { A.estado = estado; A.guardar(); A.som.acordar(); const vai = () => { $('#capa').hidden = true; A.viajar('arquivo'); }; if (video) { A.cinema(vai); $('#capa').hidden = true; } else vai(); };
  b.onclick = () => comecar({ ...novo(), nome: $('#nome').value.trim() }, true); $('#nome').onkeydown = e => { if (e.key === 'Enter') b.click(); }; $('#soVideo').onclick = () => A.cinema(() => $('#soVideo').focus());
  // Computadores partilhados: nunca entra sozinho na sessão de outra pessoa.
  if (guardado && (guardado.feitas.length || guardado.provas.length)) { const r = $('#retoma'); r.hidden = false; r.innerHTML = `<p>Há uma investigação guardada${guardado.nome ? ' de <b>' + A.esc(guardado.nome) + '</b>' : ''}, com ${guardado.feitas.length} de 10 missões.</p><button id="continuar" class="forte">Continuar essa</button>`; $('#continuar').onclick = () => comecar(guardado, false); b.textContent = 'Começar uma nova'; b.classList.remove('forte'); }
  A.arrancar();
})();
