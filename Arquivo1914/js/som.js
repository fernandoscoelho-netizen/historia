'use strict';
/* ---------- Som: música e voz em MP3 locais; ambientes e efeitos sintetizados ---------- */
(() => {
  let ac = null, mestre = null, amb = [], tAmb = null, ligado = true, voz = null, vol = .8, ruidoBuf = null;
  const musica = new Audio(); musica.loop = true; musica.preload = 'none'; musica.volume = .22;
  const ctx = () => { if (!ac) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return null; ac = new K(); mestre = ac.createGain(); mestre.gain.value = ligado ? vol : 0; mestre.connect(ac.destination); ruidoBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; };
  const nota = (f, dur, at = 0, g = .12, tipo = 'sine', f2) => { if (!ligado || !ctx()) return; const t = ac.currentTime + at, o = ac.createOscillator(), q = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(g, t + .012); q.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(q).connect(mestre); o.start(t); o.stop(t + dur + .05); };
  const sopro = (dur, freq, g, q = 1, tipo = 'lowpass', at = 0, f2) => { if (!ligado || !ctx()) return; const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = ruidoBuf; s.loop = true; f.type = tipo; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(a).connect(mestre); s.start(t, Math.random() * 2); s.stop(t + dur + .05); };
  const continuo = (freq, g, tipo = 'lowpass', q = .6, lfo = .1, prof = .4) => { if (!ctx()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); s.buffer = ruidoBuf; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q; a.gain.value = g; o.frequency.value = lfo; og.gain.value = g * prof; o.connect(og).connect(a.gain); s.connect(f).connect(a).connect(mestre); s.start(); o.start(); amb.push(s, o); };
  const fx = {
    toque: () => nota(620, .05, 0, .03), pegar: () => { sopro(.12, 1800, .1, 1, 'bandpass'); nota(330, .09, 0, .05, 'triangle'); }, pousar: () => { sopro(.14, 420, .3); nota(120, .13, 0, .16); },
    certo: () => { nota(587, .3, 0, .09); nota(880, .45, .09, .08); }, erro: () => { nota(196, .22, 0, .1, 'triangle'); nota(165, .34, .13, .1, 'triangle'); }, prova: () => { sopro(.25, 3200, .07, 1, 'bandpass'); nota(784, .5, .05, .06); nota(1175, .6, .15, .05); },
    missao: () => [294, 370, 440, 587, 740].forEach((f, i) => { nota(f, 1.1, i * .11, .09); nota(f / 2, 1.3, i * .11, .05, 'triangle'); }),
    morse: () => { let t = 0; for (const c of '..- .-.. - .. -- .- - --- ') { if (c === ' ') { t += .16; continue; } const d = c === '.' ? .055 : .16; nota(720, d, t, .07, 'square'); t += d + .06; } },
    assobio: () => nota(1700, 1.9, 0, .09, 'sine', 320), explosao: () => { sopro(1.8, 900, .95, .7, 'lowpass', 0, 60); nota(70, 1.1, 0, .6, 'sine', 28); sopro(1.4, 2600, .12, .5, 'bandpass', .25); },
    longe: () => { sopro(1.5, 160, .3, .7, 'lowpass', 0, 50); nota(48, .9, 0, .14, 'sine', 30); }, cabo: () => { nota(900, .04, 0, .1, 'square'); sopro(.06, 4000, .16, 1, 'highpass'); }, campainha: () => { for (let i = 0; i < 9; i++) nota(1320 + (i % 2) * 140, .1, i * .07, .05, 'triangle'); },
    alavanca: () => { sopro(.2, 700, .3, 2, 'bandpass'); nota(150, .16, .06, .2, 'square'); }, cofre: () => { nota(70, 2.2, 0, .3, 'sawtooth', 44); sopro(2.4, 260, .4, 1); nota(392, 2, 1.1, .08); nota(587, 2.4, 1.3, .07); }, sino: () => { nota(220, 2.6, 0, .16); nota(554, 1.8, 0, .06); nota(831, 1.2, 0, .03); },
    comboio: () => { for (let i = 0; i < 6; i++) sopro(.24, 640, .3, 1, 'lowpass', i * .3); nota(466, 1.2, .2, .07, 'triangle'); nota(587, 1.2, .2, .07, 'triangle'); }, papel: () => sopro(.3, 2600, .1, .8, 'bandpass'), chama: () => sopro(1.1, 900, .3, .6, 'bandpass'), multidao: () => { sopro(1.8, 520, .22, 1.4, 'bandpass'); sopro(1.6, 900, .12, 2, 'bandpass', .2); }
  };
  const ambientes = {
    arquivo: () => { continuo(130, .06); tAmb = setInterval(() => { nota(1900, .02, 0, .012, 'square'); nota(1500, .02, .5, .012, 'square'); }, 1000); },
    lisboa: () => { continuo(1300, .028, 'bandpass', .5, .13); continuo(420, .05, 'lowpass', .6, 1.7, .5); tAmb = setInterval(() => { nota(2100, .02, 0, .014, 'square'); nota(1650, .02, .5, .014, 'square'); }, 1000); },
    flandres: () => { continuo(260, .12, 'lowpass', .7, .09, .6); continuo(700, .03, 'bandpass', 1.5, .17, .7); tAmb = setInterval(() => { if (Math.random() < .75) fx.longe(); }, 2300); },
    oficina: () => { continuo(200, .13); tAmb = setInterval(() => { sopro(.12, 900, .11, 2, 'bandpass'); nota(90, .1, 0, .1); sopro(.08, 1800, .06, 2, 'bandpass', .35); }, 720); },
    petrogrado: () => { continuo(480, .09, 'bandpass', 1.1, .11, .75); continuo(180, .05); tAmb = setInterval(() => { if (Math.random() < .25) fx.sino(); }, 5200); }
  };
  A.som = {
    fx: n => { try { fx[n]?.(); } catch (e) { } },
    passo(p) { if (p === 'neve') sopro(.13, 2400, .06, 1.2, 'bandpass'); else if (p === 'lama') sopro(.16, 520, .15, 1); else { sopro(.07, 480, .12); nota(95, .05, 0, .05); } },
    parar() { clearInterval(tAmb); amb.forEach(n => { try { n.stop(); } catch (e) { } }); amb = []; },
    ambiente(n) { this.parar(); this.nome = n; if (ligado && ctx()) { ac.resume(); ambientes[n]?.(); } },
    musica(f) { this.faixa = f; if (!f) return musica.pause(); if (!musica.src.endsWith(f)) musica.src = f; if (ligado) musica.play().catch(() => { }); },
    // Narração com legenda: devolve quando acaba
    voz(id, texto, fim) {
      this.calar(); const partes = texto.match(/[^.!?…]+[.!?…]+/g) || [texto], tot = texto.length; let i = 0, ac0 = 0; const est = tot * .066; let relogio = null, t0 = performance.now(); const a = new Audio('media/voz/' + id + '.mp3'); a.volume = .95; a.muted = !ligado; voz = a; musica.volume = .1;
      const passo = () => { if (voz !== a) return; const dur = a.duration || est, t = a.currentTime > 0 ? a.currentTime : (performance.now() - t0) / 1000; let c = 0; i = 0; while (i < partes.length - 1 && (c + partes[i].length) / tot * dur < t) c += partes[i++].length; A.ui.legenda(partes[i].trim()); if (a.ended || t > dur + .4) { this.calar(); fim?.(); return; } relogio = setTimeout(passo, 120); a._r = relogio; };
      a.play().catch(() => { }); passo();
    },
    calar() { if (voz) { voz.pause(); clearTimeout(voz._r); voz = null; } musica.volume = .22; A.ui?.legenda(''); },
    get ligado() { return ligado; },
    ligar(b) { ligado = b; if (mestre) mestre.gain.value = b ? vol : 0; if (voz) voz.muted = !b; if (b) { if (this.nome) this.ambiente(this.nome); if (this.faixa) this.musica(this.faixa); } else { this.parar(); musica.pause(); } A.ui?.somIcone(b); A.guardar?.(); },
    alternar() { this.ligar(!ligado); A.ui.aviso(ligado ? 'Som ligado.' : 'Som desligado.'); },
    acordar() { ctx()?.resume(); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { musica.pause(); ac?.suspend(); voz?.pause(); } else { ac?.resume(); if (ligado && A.som.faixa) musica.play().catch(() => { }); voz?.play().catch(() => { }); } });
})();
