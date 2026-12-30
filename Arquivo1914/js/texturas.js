'use strict';
// Arquivo 1914 em 3D. Tudo vive no objeto global A, para o jogo abrir com duplo clique (sem servidor).
window.A = window.A || {};
A.mundos = {};

/* ---------- Texturas desenhadas em canvas (nenhuma imagem externa) ---------- */
(() => {
  let semente = 7;
  A.semente = n => { semente = n; };
  A.rnd = (a = 1, b) => {
    semente = (semente * 16807) % 2147483647;
    const r = (semente - 1) / 2147483646;
    return b === undefined ? r * a : a + r * (b - a);
  };
  A.tela = (w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h); return c;
  };
  const grao = (g, w, h, f) => {
    const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const n = (A.rnd() - .5) * f; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    g.putImageData(d, 0, 0);
  };
  const manchas = (g, w, h, n, cor, rmin, rmax) => {
    for (let i = 0; i < n; i++) {
      const x = A.rnd(w), y = A.rnd(h), r = A.rnd(rmin, rmax);
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue;
        const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        gr.addColorStop(0, cor); gr.addColorStop(1, 'transparent');
        g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  };
  const tabuas = (cores, n, junta, veio) => (g, w, h) => {
    const l = w / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = cores[Math.floor(A.rnd(cores.length))]; g.fillRect(i * l, 0, l, h);
      g.save(); g.beginPath(); g.rect(i * l, 0, l, h); g.clip();
      for (let k = 0; k < veio; k++) {
        const x = i * l + A.rnd(l), o = A.rnd(3, 9);
        g.strokeStyle = `rgba(${A.rnd() > .5 ? '20,10,4' : '255,220,170'},${A.rnd(.03, .14)})`; g.lineWidth = A.rnd(.5, 2.4);
        g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + o, h * .33, x - o, h * .66, x, h); g.stroke();
      }
      g.restore();
      g.fillStyle = junta; g.fillRect(i * l, 0, 2.5, h);
      const y = A.rnd(h); g.fillRect(i * l, y, l, 2.5);
    }
    grao(g, w, h, 14);
  };
  const D = {
    nogueira: [512, 512, 1.6, tabuas(['#4a2c1a', '#54331e', '#432716', '#5c3922'], 4, 'rgba(18,8,3,.75)', 34), .5, 0],
    soalho: [512, 512, 2, tabuas(['#7a4f2c', '#875a34', '#6d4526', '#93643b'], 7, 'rgba(24,12,5,.8)', 22), .42, 0],
    tabua: [512, 512, 1.8, tabuas(['#6b5a45', '#7a6850', '#5b4c3a', '#83725a'], 6, 'rgba(12,8,5,.95)', 30), .95, 0],
    caixote: [256, 256, 1, tabuas(['#a98554', '#b8935f', '#9a784a'], 4, 'rgba(40,24,10,.9)', 18), .85, 0],
    papel: [512, 512, 1.5, (g, w, h) => {
      g.fillStyle = '#27493f'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(126,168,140,.17)';
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const x = (i + (j % 2 ? .5 : 0)) * w / 4 + w / 8, y = j * h / 4 + h / 8;
        for (const ox of [-w, 0]) {
          g.save(); g.translate(x + ox + (x + ox < -40 ? w : 0), y);
          for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -21, k % 2 ? 5 : 9, 19, 0, 0, 7); g.fill(); }
          g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
          g.restore();
        }
      }
      g.fillStyle = 'rgba(10,26,20,.2)'; for (let i = 0; i < 8; i++) g.fillRect(i * w / 8, 0, 3, h);
      manchas(g, w, h, 16, 'rgba(6,18,12,.22)', 40, 120); grao(g, w, h, 9);
    }, .85, 0],
    estuque: [512, 512, 3, (g, w, h) => { g.fillStyle = '#cfc3a8'; g.fillRect(0, 0, w, h); manchas(g, w, h, 30, 'rgba(120,98,66,.06)', 40, 150); manchas(g, w, h, 30, 'rgba(255,248,225,.2)', 30, 100); grao(g, w, h, 16); }, .95, 0],
    pedra: [512, 512, 2.4, (g, w, h) => {
      g.fillStyle = '#5d574d'; g.fillRect(0, 0, w, h);
      for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) {
        const x = i * w / 2 + (j % 2 ? w / 4 : 0), y = j * h / 4, v = A.rnd(112, 142);
        g.fillStyle = `rgb(${v},${v - 7},${v - 20})`; g.fillRect(x + 3, y + 3, w / 2 - 6, h / 4 - 6);
        g.fillStyle = 'rgba(255,245,220,.16)'; g.fillRect(x + 3, y + 3, w / 2 - 6, 4);
      }
      manchas(g, w, h, 40, 'rgba(30,26,18,.2)', 20, 90); grao(g, w, h, 24);
    }, .92, 0],
    tijolo: [512, 512, 1.6, (g, w, h) => {
      g.fillStyle = '#8c8071'; g.fillRect(0, 0, w, h);
      for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) {
        const x = i * w / 4 + (j % 2 ? w / 8 : 0), y = j * h / 12, v = A.rnd(-16, 16);
        g.fillStyle = `rgb(${122 + v},${62 + v * .7},${46 + v * .5})`; g.fillRect(x + 3, y + 3, w / 4 - 6, h / 12 - 6);
      }
      manchas(g, w, h, 26, 'rgba(24,16,12,.28)', 20, 100); grao(g, w, h, 24);
    }, .95, 0],
    lama: [512, 512, 3, (g, w, h) => {
      g.fillStyle = '#574634'; g.fillRect(0, 0, w, h);
      manchas(g, w, h, 90, 'rgba(24,17,10,.34)', 14, 80); manchas(g, w, h, 60, 'rgba(154,128,92,.2)', 10, 56);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${A.rnd() > .5 ? '190,168,130' : '18,12,8'},.4)`; g.beginPath(); g.ellipse(A.rnd(w), A.rnd(h), A.rnd(1, 5), A.rnd(1, 3), A.rnd(3), 0, 7); g.fill(); }
      grao(g, w, h, 28);
    }, .86, 0],
    juta: [256, 256, .5, (g, w, h) => {
      g.fillStyle = '#a08b62'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 6) { g.fillStyle = 'rgba(52,40,22,.3)'; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); }
      manchas(g, w, h, 16, 'rgba(48,36,20,.36)', 20, 70); grao(g, w, h, 28);
    }, 1, 0],
    neve: [512, 512, 5, (g, w, h) => { g.fillStyle = '#dde5ee'; g.fillRect(0, 0, w, h); manchas(g, w, h, 60, 'rgba(136,156,186,.2)', 20, 100); manchas(g, w, h, 40, 'rgba(255,255,255,.55)', 14, 60); grao(g, w, h, 12); }, .9, 0],
    calcada: [512, 512, 2.2, (g, w, h) => {
      g.fillStyle = '#8f97a3'; g.fillRect(0, 0, w, h);
      for (let j = 0; j < 9; j++) for (let i = -1; i < 9; i++) {
        const v = A.rnd(74, 112); g.fillStyle = `rgb(${v},${v + 1},${v + 7})`;
        g.beginPath(); g.roundRect(i * w / 9 + (j % 2 ? w / 18 : 0) + 4, j * h / 9 + 4, w / 9 - 8, h / 9 - 8, 11); g.fill();
      }
      manchas(g, w, h, 50, 'rgba(236,242,250,.55)', 20, 80); grao(g, w, h, 16);
    }, .88, 0],
    ferro: [256, 256, 1.2, (g, w, h) => { g.fillStyle = '#5b6066'; g.fillRect(0, 0, w, h); manchas(g, w, h, 24, 'rgba(112,64,34,.24)', 10, 50); manchas(g, w, h, 20, 'rgba(160,168,176,.14)', 20, 60); grao(g, w, h, 16); }, .45, .45],
    tapete: [512, 512, 3, (g, w, h) => {
      g.fillStyle = '#6d1f22'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#c79a52'; g.lineWidth = 9; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 3; g.strokeRect(46, 46, w - 92, h - 92);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
        const x = 90 + i * 83, y = 90 + j * 83; g.fillStyle = (i + j) % 2 ? '#1d3a43' : '#c79a52';
        g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x + 24, y); g.lineTo(x, y + 24); g.lineTo(x - 24, y); g.fill();
        g.fillStyle = '#6d1f22'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();
      }
      grao(g, w, h, 26);
    }, 1, 0],
    marmore: [512, 512, 2, (g, w, h) => {
      g.fillStyle = '#d8d3c8'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(96,92,88,${A.rnd(.08, .3)})`; g.lineWidth = A.rnd(.6, 3); let x = A.rnd(w), y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { x += A.rnd(-44, 44); y += A.rnd(20, 60); g.lineTo(x, y); } g.stroke(); }
      grao(g, w, h, 8);
    }, .25, 0]
  };
  const feitas = {};
  // Material com textura; userData.m = metros por repetição (as peças calculam o UV em metros).
  A.mat = (nome, cor = '#ffffff', extra = {}) => {
    const k = nome + cor + JSON.stringify(extra); if (feitas[k]) return feitas[k];
    const [w, h, m, fn, r, me] = D[nome];
    if (!feitas['t' + nome]) {
      A.semente(nome.length * 97 + nome.charCodeAt(0));
      const t = new THREE.CanvasTexture(A.tela(w, h, fn)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      feitas['t' + nome] = t;
    }
    const t = feitas['t' + nome];
    const mt = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.2, roughness: r, metalness: me, color: cor, ...extra });
    mt.userData.m = m; return feitas[k] = mt;
  };
  A.cor = (cor, r = .8, me = 0, extra = {}) => {
    const k = 'c' + cor + r + me + JSON.stringify(extra);
    return feitas[k] ||= new THREE.MeshStandardMaterial({ color: cor, roughness: r, metalness: me, ...extra });
  };
  A.latao = () => A.cor('#b98a3c', .32, .9);
  A.luzMat = (cor, f = 2) => { const c = new THREE.Color(cor).multiplyScalar(f); return feitas['l' + cor + f] ||= new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); };
  A.texTela = (w, h, fn) => { const t = new THREE.CanvasTexture(A.tela(w, h, fn)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

  // Texto com quebra de linha num canvas; devolve a altura usada.
  A.escreve = (g, txt, x, y, larg, lh, alinhar = 'left') => {
    g.textAlign = alinhar; let l = '';
    for (const p of String(txt).split(' ')) { if (g.measureText(l + p).width > larg && l) { g.fillText(l.trim(), x, y); y += lh; l = ''; } l += p + ' '; }
    g.fillText(l.trim(), x, y); return y + lh;
  };
  // Placa física com texto (tabuletas, etiquetas, cartazes).
  A.placa = (txt, w, h, { fundo = '#eadfc4', tinta = '#1d2a28', corpo = .3, fonte = 'Titulo', borda = null, sub = '', dupla = false } = {}) => {
    const px = 256, W = Math.round(px * Math.max(1, w / h)), H = Math.round(W * h / w);
    const t = A.texTela(W * 2, H * 2, (g) => {
      g.scale(2, 2); g.fillStyle = fundo; g.fillRect(0, 0, W, H);
      if (borda) { g.strokeStyle = borda; g.lineWidth = H * .03; g.strokeRect(H * .05, H * .05, W - H * .1, H - H * .1); }
      g.fillStyle = tinta; g.textBaseline = 'middle';
      let c = H * corpo, linhas; const partir = () => { linhas = []; let l = ''; g.font = `${c}px ${fonte}, "Arial Narrow", sans-serif`; for (const p of txt.split(' ')) { if (g.measureText(l + p).width > W * .86 && l) { linhas.push(l.trim()); l = ''; } l += p + ' '; } linhas.push(l.trim()); };
      partir(); while ((linhas.length * c * 1.12 > H * (sub ? .6 : .84) || linhas.some(l => g.measureText(l).width > W * .9)) && c > 8) { c *= .93; partir(); }
      const alt = linhas.length * c * 1.12, y0 = (sub ? H * .42 : H / 2) - alt / 2 + c * .58;
      g.textAlign = 'center'; linhas.forEach((l, i) => g.fillText(l, W / 2, y0 + i * c * 1.12));
      if (sub) { let s = H * .15; g.font = `${s}px Texto, Arial, sans-serif`; while (g.measureText(sub).width > W * .88) { s *= .94; g.font = `${s}px Texto, Arial, sans-serif`; } g.fillText(sub, W / 2, H * .84); }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: dupla ? THREE.DoubleSide : THREE.FrontSide }));
    return m;
  };
  A.brilhoTex = () => feitas.brilho ||= A.texTela(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  A.fumoTex = () => feitas.fumo ||= A.texTela(128, 128, g => { A.semente(5); for (let i = 0; i < 24; i++) { const x = A.rnd(34, 94), y = A.rnd(34, 94), q = A.rnd(14, 34), r = g.createRadialGradient(x, y, 0, x, y, q); r.addColorStop(0, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } });
  A.halo = (cor, tam, op = .6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: A.brilhoTex(), color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(tam); return s; };

  /* Bandeiras de 1914 (desenho simplificado) */
  const faixas = (cs, vert) => (g, w, h) => cs.forEach((c, i) => { g.fillStyle = c; vert ? g.fillRect(i * w / cs.length, 0, w / cs.length + 1, h) : g.fillRect(0, i * h / cs.length, w, h / cs.length + 1); });
  A.bandeiras = {
    'França': faixas(['#23408e', '#f3f0e6', '#c8343a'], 1), 'Rússia': faixas(['#f3f0e6', '#27479a', '#c8343a']), 'Alemanha': faixas(['#1b1b1b', '#f3f0e6', '#c02a2f']),
    'Áustria-Hungria': faixas(['#1b1b1b', '#e2b32c']), 'Itália': faixas(['#2e8b4a', '#f3f0e6', '#c8343a'], 1),
    'Reino Unido': (g, w, h) => { g.fillStyle = '#23356f'; g.fillRect(0, 0, w, h); const x = (c, l) => { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); }; x('#f3f0e6', h * .2); x('#c8343a', h * .08); g.fillStyle = '#f3f0e6'; g.fillRect(w * .41, 0, w * .18, h); g.fillRect(0, h * .33, w, h * .34); g.fillStyle = '#c8343a'; g.fillRect(w * .45, 0, w * .1, h); g.fillRect(0, h * .4, w, h * .2); },
    'Portugal, monarquia': (g, w, h) => { g.fillStyle = '#2f56a0'; g.fillRect(0, 0, w / 2, h); g.fillStyle = '#f3f0e6'; g.fillRect(w / 2, 0, w / 2, h); g.fillStyle = '#c8343a'; g.beginPath(); g.moveTo(w / 2 - h * .19, h * .34); g.lineTo(w / 2 + h * .19, h * .34); g.lineTo(w / 2 + h * .19, h * .6); g.quadraticCurveTo(w / 2, h * .92, w / 2 - h * .19, h * .6); g.fill(); g.fillStyle = '#f3f0e6'; g.fillRect(w / 2 - h * .1, h * .42, h * .2, h * .22); g.fillStyle = '#2f56a0'; for (const [x, y] of [[0, .53], [0, .46], [0, .6], [-.06, .53], [.06, .53]]) g.fillRect(w / 2 + (x - .018) * h, (y - .025) * h, h * .036, h * .05); g.fillStyle = '#d9a83a'; g.beginPath(); g.moveTo(w / 2 - h * .16, h * .31); g.lineTo(w / 2 - h * .19, h * .16); g.lineTo(w / 2 - h * .08, h * .23); g.lineTo(w / 2, h * .11); g.lineTo(w / 2 + h * .08, h * .23); g.lineTo(w / 2 + h * .19, h * .16); g.lineTo(w / 2 + h * .16, h * .31); g.fill(); },
    'Portugal': (g, w, h) => { g.fillStyle = '#1f6b3b'; g.fillRect(0, 0, w * .4, h); g.fillStyle = '#c8343a'; g.fillRect(w * .4, 0, w * .6, h); g.fillStyle = '#e2b32c'; g.beginPath(); g.arc(w * .4, h / 2, h * .22, 0, 7); g.fill(); g.fillStyle = '#c8343a'; g.fillRect(w * .4 - h * .11, h * .36, h * .22, h * .27); g.fillStyle = '#f3f0e6'; g.fillRect(w * .4 - h * .07, h * .4, h * .14, h * .18); }
  };
  A.bandeiraTex = n => feitas['b' + n] ||= A.texTela(192, 128, (g, w, h) => { A.bandeiras[n](g, w, h); g.fillStyle = 'rgba(80,60,30,.1)'; g.fillRect(0, 0, w, h); });
})();
