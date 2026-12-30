'use strict';
/* ---------- Peças: formas simples, mobiliário e personagens ---------- */
(() => {
  const T = THREE;
  const uvMetros = (geo, m) => { // UV em metros, para as texturas não esticarem
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (ay > ax && ay > az) u.setXY(i, x / m, z / m); else if (ax > az) u.setXY(i, z / m, y / m); else u.setXY(i, x / m, y / m);
    }
    return geo;
  };
  A.uvMetros = uvMetros;
  const poe = (o, x, y, z, pai) => { o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai && pai.add(o); return o; };
  const B = A.B = (w, h, d, mat, x = 0, y = 0, z = 0, pai) => { const g = new T.BoxGeometry(w, h, d); if (mat.userData.m) uvMetros(g, mat.userData.m); return poe(new T.Mesh(g, mat), x, y, z, pai); };
  const C = A.C = (r1, r2, h, mat, x = 0, y = 0, z = 0, pai, s = 16) => poe(new T.Mesh(new T.CylinderGeometry(r1, r2, h, s), mat), x, y, z, pai);
  const S = A.S = (r, mat, x = 0, y = 0, z = 0, pai, s = 16) => poe(new T.Mesh(new T.SphereGeometry(r, s, Math.ceil(s * .7)), mat), x, y, z, pai);
  const L = A.L = (pts, mat, x = 0, y = 0, z = 0, pai, s = 20) => poe(new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), s), mat), x, y, z, pai);
  const P = A.P = (w, h, mat, x = 0, y = 0, z = 0, pai) => { const m = poe(new T.Mesh(new T.PlaneGeometry(w, h), mat), x, y, z, pai); m.castShadow = false; return m; };
  A.G = (pai, x = 0, y = 0, z = 0, ry = 0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; pai && pai.add(g); return g; };
  const G = A.G;

  A.mesa = (pai, x, z, w, d, h = .8, mat = A.mat('nogueira'), ry = 0) => {
    const g = G(pai, x, 0, z, ry); B(w, .07, d, mat, 0, h - .035, 0, g); B(w - .2, .13, d - .2, mat, 0, h - .13, 0, g);
    for (const i of [-1, 1]) for (const j of [-1, 1]) L([[.05, 0], [.035, .06], [.055, .2], [.035, .3], [.05, h - .2], [.06, h - .08]], mat, i * (w / 2 - .12), 0, j * (d / 2 - .12), g, 10);
    return g;
  };
  A.cadeira = (pai, x, z, ry = 0, cor = '#6d1f22') => {
    const g = G(pai, x, 0, z, ry), m = A.mat('nogueira'); B(.5, .07, .48, A.cor(cor, .7), 0, .46, 0, g); B(.52, .05, .5, m, 0, .41, 0, g);
    for (const i of [-1, 1]) { C(.022, .018, .42, m, i * .21, .21, .2, g, 8); C(.022, .018, 1.05, m, i * .21, .52, -.22, g, 8); } B(.46, .4, .05, A.cor(cor, .7), 0, .84, -.22, g); B(.5, .07, .06, m, 0, 1.06, -.22, g); return g;
  };
  // Estante com livros instanciados
  A.estante = (pai, x, z, ry, w = 2.4, h = 3.6) => {
    const g = G(pai, x, 0, z, ry), m = A.mat('nogueira'), d = .42, n = Math.floor((h - .35) / .52);
    B(w, h, .04, m, 0, h / 2, -d / 2, g); for (const i of [-1, 1]) B(.06, h, d, m, i * w / 2, h / 2, 0, g); B(w + .18, .12, d + .1, m, 0, h, 0, g); B(w + .1, .22, d + .06, m, 0, .11, 0, g);
    const livros = []; for (let k = 0; k < n; k++) {
      const y = .24 + k * .52; B(w, .035, d, m, 0, y, 0, g); let px = -w / 2 + .07;
      while (px < w / 2 - .12) {
        if (A.rnd() < .06) { px += A.rnd(.08, .22); continue; }
        const l = A.rnd(.028, .068), a = A.rnd(.27, .42); livros.push([px + l / 2, y + .018 + a / 2, A.rnd(-.02, .05), l, a, A.rnd(.2, .28), A.rnd() < .06 ? A.rnd(-.16, .16) : 0]); px += l + .003;
      }
    }
    const im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), A.cor('#ffffff', .75), livros.length), o = new T.Object3D(), c = new T.Color(), cs = ['#5b1f1e', '#273d35', '#6d4a24', '#2a3150', '#8a7347', '#40261a', '#1d2a28', '#7a3324', '#a48d5c'];
    livros.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.scale.set(l[3], l[4], l[5]); o.rotation.z = l[6]; o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(cs[Math.floor(A.rnd(cs.length))]).multiplyScalar(A.rnd(.6, 1.1))); });
    im.receiveShadow = true; g.add(im); return g;
  };
  A.candeeiro = (pai, x, y, z, cor = '#1f6b4a') => {
    const g = G(pai, x, y, z), l = A.latao(); L([[0, 0], [.1, 0], [.1, .02], [.03, .05], [.015, .1], [.015, .36], [0, .37]], l, 0, 0, 0, g);
    const q = new T.Mesh(new T.CylinderGeometry(.075, .15, .11, 20, 1, true), A.cor(cor, .3, 0, { side: T.DoubleSide, emissive: cor, emissiveIntensity: .5 })); q.position.y = .4; g.add(q);
    S(.045, A.luzMat('#ffd9a0', 2.4), 0, .37, 0, g).castShadow = false; const h = A.halo('#ffc37a', 1.1, .35); h.position.y = .4; g.add(h); return g;
  };
  A.vela = (pai, x, y, z) => { const g = G(pai, x, y, z); C(.02, .022, .16, A.cor('#efe6cf', .6), 0, .08, 0, g, 8); const f = S(.016, A.luzMat('#ffcf87', 3), 0, .185, 0, g, 8); f.scale.y = 1.9; f.castShadow = false; const h = A.halo('#ffb765', .5, .5); h.position.y = .2; g.add(h); return g; };
  A.globo = (pai, x, y, z, r = .28) => {
    const g = G(pai, x, y, z), t = A.texTela(512, 256, (c, w, h) => {
      c.fillStyle = '#7fa3a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9c692'; c.strokeStyle = '#6a5531'; c.lineWidth = .7;
      for (const p of A.MAPA.mundo) { c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo']((a + 180) / 360 * w, (90 - b) / 180 * h)); c.fill(); c.stroke(); }
      c.strokeStyle = 'rgba(60,50,30,.25)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.moveTo(0, i * h / 12); c.lineTo(w, i * h / 12); c.stroke(); }
    });
    const e = S(r, new T.MeshStandardMaterial({ map: t, roughness: .45 }), 0, r * 1.75, 0, g, 28); e.rotation.z = .4; const l = A.latao();
    const a = new T.Mesh(new T.TorusGeometry(r * 1.12, r * .04, 8, 40), l); a.position.y = r * 1.75; a.rotation.y = .4; g.add(a); L([[0, 0], [r * .7, 0], [r * .7, .03], [r * .2, .08], [r * .1, r * .6], [0, r * .62]], l, 0, 0, 0, g); g.userData.esfera = e; return g;
  };
  A.quadro = (pai, x, y, z, ry, w, h, desenho) => { const g = G(pai, x, y, z, ry), d = A.cor('#9b7434', .4, .7); B(w + .16, h + .16, .05, d, 0, 0, 0, g); B(w + .06, h + .06, .06, A.cor('#4a3418', .6), 0, 0, .005, g); P(w, h, new T.MeshStandardMaterial({ map: A.texTela(256, Math.round(256 * h / w), desenho), roughness: .55 }), 0, 0, .042, g); return g; };
  A.paisagem = tons => (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, tons[0]); s.addColorStop(.6, tons[1]); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let k = 0; k < 3; k++) { g.fillStyle = tons[2 + k]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (.5 + k * .15) + Math.sin(x * .02 * (k + 1) + k * 2) * h * .06); g.lineTo(w, h); g.fill(); } };
  A.lareira = (pai, x, z, ry) => {
    const g = G(pai, x, 0, z, ry), m = A.mat('marmore'); B(.32, 1.25, .4, m, -.85, .625, 0, g); B(.32, 1.25, .4, m, .85, .625, 0, g); B(2.3, .16, .52, m, 0, 1.33, .02, g); B(2.02, .24, .4, m, 0, 1.13, 0, g); B(1.4, 1.02, .06, A.cor('#120d0a', 1), 0, .51, -.16, g); B(2.3, .06, .9, m, 0, .03, .25, g);
    for (let i = 0; i < 4; i++) { const t = C(.055, .065, .8, A.cor('#2b1a10', 1), (i - 1.5) * .1, .14 + (i % 2) * .09, .02, g, 8); t.rotation.z = Math.PI / 2 + (i - 1.5) * .12; }
    g.userData.fogo = A.fogo(g, 0, .16, .05, .8); return g;
  };
  // Fogo: cartões que mudam de escala; o mundo chama .anima(t)
  A.fogo = (pai, x, y, z, e = 1) => {
    const g = G(pai, x, y, z), t = A._fogoTex ||= A.texTela(128, 192, (c, w, h) => { const r = c.createRadialGradient(w / 2, h * .74, 4, w / 2, h * .66, h * .5); r.addColorStop(0, 'rgba(255,246,196,1)'); r.addColorStop(.28, 'rgba(255,176,60,.95)'); r.addColorStop(.62, 'rgba(226,72,18,.55)'); r.addColorStop(1, 'rgba(120,20,0,0)'); c.fillStyle = r; c.beginPath(); c.moveTo(w / 2, 0); c.bezierCurveTo(w * .66, h * .34, w, h * .5, w * .86, h * .8); c.quadraticCurveTo(w / 2, h * 1.08, w * .14, h * .8); c.bezierCurveTo(0, h * .5, w * .36, h * .36, w / 2, 0); c.fill(); });
    const fs = []; for (let i = 0; i < 5; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set((i - 2) * .13 * e, .26 * e, (i % 2) * .08); g.add(s); fs.push(s); }
    const h = A.halo('#ff8a3a', 2.4 * e, .4); h.position.y = .3 * e; g.add(h);
    g.anima = t => { fs.forEach((s, i) => { const k = .75 + .25 * Math.sin(t * (7 + i) + i * 9) + .12 * Math.sin(t * 17 + i * 4); s.scale.set(.34 * e, .62 * e * k, 1); s.position.y = .24 * e * k; }); h.material.opacity = .34 + .07 * Math.sin(t * 9); }; g.anima(0); return g;
  };
  A.documento = (pai, x, y, z, ry = 0, titulo = '', cor = '#ece0c2') => {
    const g = G(pai, x, y, z, ry), t = A.texTela(256, 340, (c, w, h) => { c.fillStyle = cor; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,86,40,.14)'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); c.fillStyle = '#2a2017'; c.font = '30px Titulo, "Arial Narrow"'; let yy = A.escreve(c, titulo, 22, 46, w - 40, 32); c.fillStyle = 'rgba(42,32,23,.5)'; for (yy += 6; yy < h - 60; yy += 15) c.fillRect(22, yy, A.rnd(130, w - 44), 3); c.strokeStyle = '#a8322a'; c.lineWidth = 4; c.beginPath(); c.arc(w - 52, h - 50, 24, 0, 7); c.stroke(); });
    const m = P(.3, .4, new T.MeshStandardMaterial({ map: t, roughness: .95, side: T.DoubleSide }), 0, .012, 0, g); m.rotation.x = -Math.PI / 2; m.castShadow = true; return g;
  };
  A.caixa = (pai, x, y, z, w, h, d, rotulo, { fundo = '#eadfc4', tinta = '#1d2a28', corpo = .26, mat = A.mat('caixote') } = {}) => {
    const g = G(pai, x, y, z); B(w, h, d, mat, 0, h / 2, 0, g); const f = A.cor('#6e5230', .9); for (const i of [-1, 1]) { B(.05, h + .01, .02, f, i * (w / 2 - .03), h / 2, d / 2 + .008, g); B(.05, h + .01, .02, f, i * (w / 2 - .03), h / 2, -d / 2 - .008, g); }
    if (rotulo) { const p = A.placa(rotulo, w * .82, h * .72, { fundo, tinta, corpo }); p.position.set(0, h / 2, d / 2 + .02); g.add(p); } return g;
  };
  A.barril = (pai, x, z, e = 1, rot = '') => { const g = G(pai, x, 0, z), m = A.mat('nogueira', '#c9a478'); L([[0, 0], [.32, 0], [.4, .28], [.42, .5], [.4, .72], [.32, 1], [0, 1]], m, 0, 0, 0, g, 24); for (const [y, r] of [[.16, .37], [.36, .42], [.66, .42], [.86, .37]]) { const a = new T.Mesh(new T.TorusGeometry(r, .02, 6, 30), A.mat('ferro')); a.rotation.x = Math.PI / 2; a.position.y = y; g.add(a); } if (rot) { const p = A.placa(rot, .5, .24, { fundo: '#1d1512', tinta: '#e8c98c', corpo: .5 }); p.position.set(0, .5, .43); g.add(p); } g.scale.setScalar(e); return g; };
  A.bandeira = (nome, alt = .5) => { const g = new T.Group(), l = A.latao(); L([[0, 0], [.07, 0], [.07, .015], [.02, .04], [0, .05]], l, 0, 0, 0, g, 14); C(.008, .008, alt, l, 0, alt / 2, 0, g, 8); S(.018, l, 0, alt, 0, g, 8); const geo = new T.PlaneGeometry(alt * .62, alt * .41, 10, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / alt + .3) * 9) * .016); geo.computeVertexNormals(); const f = new T.Mesh(geo, new T.MeshStandardMaterial({ map: A.bandeiraTex(nome), side: T.DoubleSide, roughness: .85 })); f.position.set(alt * .32, alt * .76, 0); f.castShadow = true; g.add(f); return g; };
  A.cartaz = (txt, { fundo = '#eee4ca', tinta = '#a8281f', w = .8, h = .52, sub = '' } = {}) => { const g = new T.Group(); C(.018, .018, 1.7, A.mat('caixote'), 0, .85, 0, g, 6); const p = A.placa(txt, w, h, { fundo, tinta, corpo: .3, sub, dupla: true }); p.position.set(0, 1.75, .022); p.castShadow = true; g.add(p); return g; };

  /* Céu em esfera com degradê e nuvens */
  A.ceu = (cena, cores, { nuvens = 'rgba(255,255,255,.1)', n = 40, estrelas = 0, r = 170 } = {}) => {
    A.semente(cores.length * 31 + n); const t = A.texTela(1024, 512, (g, w, h) => {
      const s = g.createLinearGradient(0, 0, 0, h * .56); cores.forEach((c, i) => s.addColorStop(i / (cores.length - 1), c)); g.fillStyle = s; g.fillRect(0, 0, w, h);
      for (let i = 0; i < estrelas; i++) { g.fillStyle = `rgba(255,255,255,${A.rnd(.2, .8)})`; g.fillRect(A.rnd(w), A.rnd(h * .4), 1.3, 1.3); }
      for (let i = 0; i < n; i++) { const x = A.rnd(w), y = A.rnd(h * .16, h * .47), rx = A.rnd(50, 190), ry = A.rnd(6, 26); for (const o of [-w, 0, w]) { g.save(); g.translate(x + o, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, nuvens); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } }
    });
    const m = new T.Mesh(new T.SphereGeometry(r, 32, 20), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; cena.add(m); return m;
  };
  A.particulas = (cena, n, caixa, cor, tam, vel, op = .8) => { // neve, chuva miúda, pó
    const p = new Float32Array(n * 3), f = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = A.rnd(-caixa[0], caixa[0]); p[i * 3 + 1] = A.rnd(0, caixa[1]); p[i * 3 + 2] = A.rnd(-caixa[2], caixa[2]); f[i] = A.rnd(6); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: A.brilhoTex(), color: cor, size: tam, transparent: true, opacity: op, depthWrite: false })); m.frustumCulled = false; cena.add(m);
    m.anima = (t, dt, centro) => { for (let i = 0; i < n; i++) { p[i * 3 + 1] -= vel * dt * (.7 + (f[i] % 1) * .6); p[i * 3] += Math.sin(t + f[i]) * .25 * dt + vel * .15 * dt; if (p[i * 3 + 1] < 0) p[i * 3 + 1] += caixa[1]; if (p[i * 3 + 1] > caixa[1]) p[i * 3 + 1] -= caixa[1]; if (p[i * 3] > caixa[0]) p[i * 3] -= caixa[0] * 2; } g.attributes.position.needsUpdate = true; if (centro) { m.position.x = centro.x; m.position.z = centro.z; } }; return m;
  };

  /* Mapa físico (África austral ou Europa) desenhado a partir de contornos reais */
  A.mapaTela = (g, w, h, c) => { // c: lon0,lat0,lon1,lat1
    const X = l => (l - c[0]) / (c[2] - c[0]) * w, Y = l => (c[3] - l) / (c[3] - c[1]) * h;
    const pol = (ps, enche, traco, lw = 2) => { for (const p of ps) { g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); g.closePath(); if (enche) { g.fillStyle = enche; g.fill(); } if (traco) { g.strokeStyle = traco; g.lineWidth = lw; g.stroke(); } } };
    g.fillStyle = '#9db7ae'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,70,70,.18)'; g.lineWidth = 1.5;
    for (let l = Math.ceil(c[0] / 5) * 5; l < c[2]; l += 5) { g.beginPath(); g.moveTo(X(l), 0); g.lineTo(X(l), h); g.stroke(); } for (let l = Math.ceil(c[1] / 5) * 5; l < c[3]; l += 5) { g.beginPath(); g.moveTo(0, Y(l)); g.lineTo(w, Y(l)); g.stroke(); }
    pol(A.MAPA.terra, null, 'rgba(38,66,66,.35)', 12); pol(A.MAPA.terra, '#e4d3a6', '#5e4a2b', 3);
    return { X, Y, pol };
  };
})();
