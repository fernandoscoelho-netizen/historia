'use strict';
/* ---------- Pessoas: modelos MakeHuman (CC0) com esqueleto, pestanejar e fala ---------- */
(() => {
  const T = THREE, MOD = {}, TEX = {}, GEO = {}, tx = {};
  A.modelo = (n, d) => { MOD[n] = d; }; A.texturasGente = d => Object.assign(TEX, d); A.temModelo = n => !!MOD[n];
  const buf = (s, K) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new K(u.buffer); };
  // Carrega os ficheiros .js das personagens pedidas (funciona com duplo clique, sem servidor)
  const pedidos = {}; const script = f => pedidos[f] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/gente/' + f + '.js'; s.onload = ok; s.onerror = () => { delete pedidos[f]; no(new Error('Falta o ficheiro ' + s.src)); }; document.head.append(s); });
  A.carregarGente = nomes => Promise.all(['texturas', ...nomes].map(script)).then(() => Promise.all(nomes.flatMap(n => MOD[n].partes.map(p => p.tex)).filter(Boolean).map(textura)));
  const textura = n => tx[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.flipY = true; t.needsUpdate = true; tx[n].t = t; ok(t); }; i.onerror = no; i.src = TEX[n]; });
  const mats = {}, material = p => mats[[p.tex, p.cor, p.tipo, p.dupla, p.rug]] ||= (() => {
    const t = p.tex && tx[p.tex].t, o = { map: t || null, color: p.cor || '#ffffff', roughness: p.rug ?? .92, metalness: p.metal || 0, side: p.dupla || p.tipo === 'pelo' ? T.DoubleSide : T.FrontSide };
    if (p.tipo === 'pele') return new T.MeshPhysicalMaterial({ ...o, roughness: .56, bumpMap: t, bumpScale: .9, sheen: .35, sheenColor: new T.Color('#b5654a'), sheenRoughness: .5 });
    if (p.tipo === 'olho') return new T.MeshPhysicalMaterial({ ...o, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 2 });
    if (p.tipo === 'pelo') return new T.MeshStandardMaterial({ ...o, alphaTest: .38, roughness: .62 });
    if (p.tipo === 'bota') return new T.MeshStandardMaterial({ ...o, roughness: .45, bumpMap: t, bumpScale: 1 });
    return new T.MeshStandardMaterial({ ...o, bumpMap: t, bumpScale: 1.6 });
  })();
  const geometria = (n, k, p) => GEO[n + k] ||= (() => {
    const g = new T.BufferGeometry(), P = Float32Array.from(buf(p.p, Int16Array), v => v / 10000); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(buf(p.no, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(buf(p.uv, Float32Array), 2)); g.setIndex(new T.BufferAttribute(buf(p.i, Uint16Array), 1)); g.setAttribute('skinIndex', new T.BufferAttribute(buf(p.si, Uint8Array), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(buf(p.sw, Uint8Array), 4, true));
    if (p.m) { g.morphAttributes.position = p.m.map(m => new T.BufferAttribute(Float32Array.from(buf(m, Int16Array), v => v / 10000), 3)); g.morphTargetsRelative = true; } g.userData.fica = true; return g;
  })();
  const v = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), I = new T.Quaternion();
  A.pessoa = (pai, x, z, ry, n) => {
    const d = MOD[n], g = A.G(pai, x, 0, z, ry), os = d.ossos.map(o => { const b = new T.Bone(); b.name = o.n; return b; }), W = d.ossos.map(o => new T.Vector3(...o.h)); d.ossos.forEach((o, i) => { os[i].position.copy(W[i]); if (o.p >= 0) { os[i].position.sub(W[o.p]); os[o.p].add(os[i]); } else g.add(os[i]); });
    g.updateMatrixWorld(true); const inv = W.map(h => new T.Matrix4().makeTranslation(-h.x, -h.y, -h.z)), sk = new T.Skeleton(os, inv), faces = [];
    d.partes.forEach((p, k) => { const m = new T.SkinnedMesh(geometria(n, k, p), material(p)); m.bind(sk, new T.Matrix4()); m.castShadow = p.tipo !== 'olho'; m.receiveShadow = true; m.frustumCulled = false; g.add(m); if (p.m) faces.push(m); });
    const B = {}; os.forEach(b => { B[b.name] = b; }); const f = Math.random() * 9, rv = (a, x, y, zz) => { a && a.rotation.set(x, y, zz); }; let cx = 0, cy = 0, pisca = 1 + Math.random() * 4, boca = 0, gesto = 0, foco = 0; g.alt = d.alt; g.modelo = n; g.fala = 0; g.ossos = B;
    g.segura = false; g.userData.marca = d.alt + .28;
    g.anima = (t, alvo, dt = .016) => {
      const r = Math.sin(t * 1.35 + f), l = Math.sin(t * .37 + f * 2), l2 = Math.sin(t * .23 + f); rv(B.Spine, r * .006 + l2 * .008, l * .035, l * .012); rv(B.Spine1, r * .012, l * .02, -l * .008); rv(B.Spine2, -r * .01, 0, -l * .004); rv(B.LeftShoulder, 0, 0, r * .014); rv(B.RightShoulder, 0, 0, -r * .014);
      let ax = 0, ay = Math.sin(t * .29 + f) * .32 + Math.sin(t * .83 + f) * .05; if (alvo) { v.copy(alvo); g.worldToLocal(v); const a = Math.atan2(v.x, v.z), dist = Math.hypot(v.x, v.z); if (dist < 5.5 && Math.abs(a) < 1.75) { ay = Math.max(-1.05, Math.min(1.05, a)); ax = Math.max(-.35, Math.min(.35, -Math.atan2(v.y - d.alt + .1, dist))); foco = 1; } else foco = 0; }
      const s = 1 - Math.exp(-dt * 4.2); cy += (ay - cy) * s; cx += (ax - cx) * s; const falar = g.fala > 0; if (falar) g.fala -= dt; gesto += ((falar ? 1 : 0) - gesto) * (1 - Math.exp(-dt * 4));
      rv(B.Neck, cx * .4 + r * .004, cy * .42, l * .012); rv(B.Head, cx * .6 + gesto * Math.sin(t * 5.3) * .035 - r * .006, cy * .5, l2 * .03 + gesto * Math.sin(t * 2.1) * .03);
      const G = gesto * (g.segura ? 0 : 1); rv(B.LeftArm, -G * (.22 + .1 * Math.sin(t * 2.2)), 0, r * .012); rv(B.LeftForeArm, -G * (.62 + .22 * Math.sin(t * 2.9 + 1)), -G * .1, 0); rv(B.LeftHand, G * .2 * Math.sin(t * 3.7), 0, 0); if (!g.segura) { rv(B.RightArm, -G * (.1 + .08 * Math.sin(t * 1.9 + 2)), 0, -r * .012); rv(B.RightForeArm, -G * (.3 + .2 * Math.sin(t * 2.5 + 2)), 0, 0); }
      if (g.trabalha) { const w = t * 2.6 + f; rv(B.LeftArm, Math.sin(w) * .13, 0, 0); rv(B.LeftForeArm, Math.sin(w + 1) * .2, Math.sin(w * .5) * .12, 0); rv(B.RightArm, Math.sin(w + 2.6) * .13, 0, 0); rv(B.RightForeArm, Math.sin(w + 3.4) * .2, -Math.sin(w * .5) * .12, 0); rv(B.Head, .32 + Math.sin(w * .4) * .05, Math.sin(w * .3) * .1, 0); }
      if (g.anda) { const w = t * 4.4 + f, S = Math.sin(w) * .42; rv(B.LeftUpLeg, -S, 0, 0); rv(B.RightUpLeg, S, 0, 0); rv(B.LeftLeg, Math.max(0, Math.cos(w)) * .7, 0, 0); rv(B.RightLeg, Math.max(0, -Math.cos(w)) * .7, 0, 0); rv(B.LeftArm, S * .7, 0, 0); if (!g.segura) rv(B.RightArm, -S * .7, 0, 0); }
      pisca -= dt; if (pisca < -.16) pisca = 1.6 + Math.random() * 4.5; const pk = pisca < 0 ? Math.sin(-pisca / .16 * Math.PI) : 0; boca += ((falar ? Math.max(0, Math.sin(t * 17) * .5 + Math.sin(t * 11.3) * .5 + .18) : 0) - boca) * Math.min(1, dt * 22); for (const m of faces) { m.morphTargetInfluences[0] = pk; m.morphTargetInfluences[1] = boca; }
    };
    g.mao = l => B[(l || 'Right') + 'Hand']; g.anima(f); return g;
  };
  // Estende um braço (cotovelo e mão) para uma direção, por exemplo para segurar um cartaz
  A.braco = (g, d, dirB, dirA) => { const o = MOD[g.modelo].ossos, h = n => new T.Vector3(...o.find(b => b.n === n).h), S = d === 'Right' ? -1 : 1, a = h(d + 'Arm'), c = h(d + 'ForeArm'), m = h(d + 'Hand'), db = new T.Vector3(dirB[0] * S, dirB[1], dirB[2]).normalize(), da = new T.Vector3(dirA[0] * S, dirA[1], dirA[2]).normalize(), q1 = new T.Quaternion().setFromUnitVectors(c.clone().sub(a).normalize(), db); g.ossos[d + 'Arm'].quaternion.copy(q1); g.ossos[d + 'ForeArm'].quaternion.copy(q1.clone().invert().multiply(new T.Quaternion().setFromUnitVectors(m.clone().sub(c).normalize(), da))); if (d === 'Right') g.segura = true; return a.clone().addScaledVector(db, c.distanceTo(a)).addScaledVector(da, m.distanceTo(c) * 1.22); };
  // Modelos leves e objetos sem esqueleto
  const LEV = {}; A.leves = d => Object.assign(LEV, d);
  A.carregarLeves = f => Promise.all(['texturas', f].map(script)).then(() => Promise.all((f === 'multidao' ? Object.values(LEV).filter(x => x.gente !== false) : [LEV[f]]).flatMap(m => m.partes.map(p => p.tex)).filter(t => t && TEX[t]).map(textura)));
  const geoL = (n, k, p) => GEO['L' + n + k] ||= (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(buf(p.p, Int16Array), v => v / 10000), 3)); g.setAttribute('normal', new T.BufferAttribute(buf(p.no, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(buf(p.uv, Float32Array), 2)); g.setIndex(new T.BufferAttribute(buf(p.i, Uint16Array), 1)); return g; })();
  A.objeto = (pai, n, x, y, z, ry = 0, e = 1) => { const g = A.G(pai, x, y, z, ry); g.scale.setScalar(e); LEV[n].partes.forEach((p, k) => { const m = new T.Mesh(geoL(n, k, p), new T.MeshStandardMaterial({ map: p.tex ? tx[p.tex].t : null, roughness: .55, metalness: .3, bumpMap: p.tex ? tx[p.tex].t : null, bumpScale: .8 })); m.castShadow = m.receiveShadow = true; g.add(m); }); return g; };
  // Multidão com InstancedMesh: muita gente com poucas chamadas de desenho. lista: [tipo, x, z, ry]
  A.turba = (pai, lista) => { const g = A.G(pai), o = new T.Object3D(), c = new T.Color(), grupos = {}; lista.forEach((l, i) => (grupos[l[0]] ||= []).push([...l, i])); const ims = []; for (const n in grupos) { const G = grupos[n]; LEV[n].partes.forEach((p, k) => { const im = new T.InstancedMesh(geoL(n, k, p), material({ ...p, tipo: p.tipo === 'greva' ? 'pano' : p.tipo }), G.length); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; if (p.tipo === 'pano') G.forEach((q, i) => im.setColorAt(i, c.setHSL((q[4] * .37) % 1, .16, .62 + (q[4] * .23 % 1) * .36))); g.add(im); ims.push([im, G]); }); }
    g.anima = t => { if (!g.visible) return; for (const [im, G] of ims) { G.forEach((q, i) => { const f = q[4] * 1.7; o.position.set(q[1], Math.max(0, Math.sin(t * 1.9 + f)) * .012, q[2]); o.rotation.set(Math.sin(t * .8 + f) * .012, q[3] + Math.sin(t * .35 + f) * .12, Math.sin(t * 1.1 + f) * .014); o.scale.setScalar(.95 + (q[4] * .31 % 1) * .1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; } }; g.anima(0); return g; };
})();
