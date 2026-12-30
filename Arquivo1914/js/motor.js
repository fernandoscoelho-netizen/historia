'use strict';
/* ---------- Motor: jogador na primeira pessoa, interação, mãos, foco e ciclo de imagem ---------- */
(() => {
  const T = THREE, $ = s => document.querySelector(s);
  A.toque = matchMedia('(pointer:coarse)').matches;
  A.calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  A.teclas = {}; A.pausa = true; A.mao = null; A.foco = null; A.mundo = null; A.tempo = 0;
  const j = A.jogador = { x: 0, z: 0, ry: 0, rx: 0, alt: 1.65, baixo: false, vx: 0, vz: 0, passo: 0 };
  const cam = A.camera = new T.PerspectiveCamera(68, 1, .05, 400); cam.rotation.order = 'YXZ';
  const tweens = []; let abalo = 0, alvo = null, joy = null, olha = null, ultimoRato = { x: 0, y: 0 }, arrasto = 0;

  A.iniciarMotor = tela => {
    const r = A.render = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!A.filmar });
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const pm = new T.PMREMGenerator(r); A.ambiente = pm.fromScene(new T.RoomEnvironment(), .04).texture;
    A.qualidade(A.toque ? 1 : 2); A.ajustar(); addEventListener('resize', A.ajustar); new ResizeObserver(A.ajustar).observe(tela.parentElement);
  };
  // 2 alta · 1 média · 0 leve
  A.qualidade = q => { A.q = q; const r = A.render; r.setPixelRatio(Math.min(devicePixelRatio || 1, [.8, 1.25, 1.75][q])); r.shadowMap.enabled = q > 0; A.mundo?.cena.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); A.ajustar(); };
  A.ajustar = () => { if (A.filmar) return; const e = A.render.domElement.parentElement, w = e.clientWidth || 1, h = e.clientHeight || 1; A.render.setSize(w, h, false); cam.aspect = w / h; if (!A.foco) cam.fov = w < h ? 80 : 68; cam.updateProjectionMatrix(); };

  A.anima = (dur, fn, fim) => { const t = { t: 0, dur: A.calmo ? Math.min(dur, .25) : dur, fn, fim }; tweens.push(t); return t; };
  A.pararAnimacoes = () => { tweens.length = 0; };
  A.suave = k => k * k * (3 - 2 * k);
  A.espera = (s, f) => tweens.push({ t: 0, dur: s, fn() { }, fim: f });
  A.abalar = f => { if (!A.calmo) abalo = Math.max(abalo, f); };

  /* Interação: cada objeto recebe uma caixa invisível fácil de apontar */
  A.inter = (w, obj, o) => {
    const [a, b, c] = o.caixa || [.6, .6, .6], [x, y, z] = o.off || [0, b / 2, 0];
    const h = new T.Mesh(new T.BoxGeometry(a, b, c), A._inv ||= new T.MeshBasicMaterial({ visible: false })); h.position.set(x, y, z); obj.add(h);
    const it = { obj, h, dist: 3.4, ...o }; h.userData.it = it; w.inter.push(it); return it;
  };
  A.tirarInter = (w, it) => { w.inter = w.inter.filter(i => i !== it); it.h.removeFromParent(); };
  const ativo = i => (i.ativo ? i.ativo() : true) && visivel(i.obj), visivel = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const ray = new T.Raycaster(), v1 = new T.Vector3(), v2 = new T.Vector3();
  A.nome = i => typeof i.nome === 'function' ? i.nome() : i.nome;
  function procurar(nx = 0, ny = 0) {
    const w = A.mundo; if (!w) return null; ray.setFromCamera({ x: nx, y: ny }, cam);
    const lista = A.foco ? A.foco.alvos : w.inter.filter(ativo); ray.far = 60;
    let melhor = null; for (const c of ray.intersectObjects(lista.map(i => i.h), false)) { const i = c.object.userData.it; if (A.foco || c.distance < i.dist) { melhor = i; break; } }
    if (melhor || A.foco) return melhor;
    let ang = .3; for (const i of lista) { i.h.getWorldPosition(v1); const d = v1.distanceTo(cam.position); if (d > i.dist * .85) continue; const a = v2.copy(v1).sub(cam.position).normalize().angleTo(ray.ray.direction); if (a < ang) { ang = a; melhor = i; } }
    return melhor;
  }
  A.usar = i => { i ||= alvo; if (A.pausa || !i) return; A.som.fx('toque'); i.accao(i); };

  /* Mão: transportar um objeto de cada vez */
  A.pegar = item => {
    if (A.mao) A.devolver(); A.mao = item; const o = item.obj; item.casa ||= { pai: o.parent, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() };
    const bb = new T.Box3().setFromObject(o), sz = bb.getSize(new T.Vector3()); item.tam ||= Math.max(sz.x, sz.y, sz.z) / o.scale.x;
    cam.add(o); const e = (item.escalaMao || .4) / item.tam; o.scale.setScalar(e); o.position.set(.3, -.34, -.8); o.rotation.set(.12, item.rotMao ?? -.35, 0); A.som.fx('pegar'); A.ui.mao(item);
  };
  A.devolver = () => { const i = A.mao; if (!i) return; A.mao = null; const o = i.obj, c = i.casa; c.pai.add(o); o.position.copy(c.p); o.rotation.copy(c.r); o.scale.copy(c.s); A.ui.mao(null); };
  A.pousar = (item, pai, p, ry = 0, escala) => {
    A.mao = null; A.ui.mao(null); const o = item.obj; pai.attach(o); const p0 = o.position.clone(), q0 = o.quaternion.clone(), s0 = o.scale.clone(), q1 = new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), s1 = item.casa.s.clone().multiplyScalar(escala || 1), p1 = new T.Vector3(...p);
    A.anima(.55, k => { const e = A.suave(k); o.position.lerpVectors(p0, p1, e); o.position.y += Math.sin(k * Math.PI) * .22; o.quaternion.slerpQuaternions(q0, q1, e); o.scale.lerpVectors(s0, s1, e); }, () => A.som.fx('pousar'));
  };

  /* Mecânica «pegar e entregar», base de vários desafios.
     itens: {id,obj,nome,texto,dest,dica}  destinos: {id,obj,nome,lugar(i),pai,escala} */
  A.entregas = (w, { itens, destinos, aoAcertar, aoErrar, completo, podePegar }) => {
    const feitos = new Set(), its = []; A.embaralharLugares(itens.filter(i => !i.fixo));
    const m = {
      feitos, total: itens.length, progresso: () => [feitos.size, itens.length],
      alvos: () => A.mao ? destinos.filter(d => !d.ativo || d.ativo()).map(d => d.obj) : itens.filter(i => !feitos.has(i.id) && (!podePegar || podePegar(i))).map(i => i.obj),
      colocar(i, d) { feitos.add(i.id); const n = d.n = (d.n || 0) + 1; const l = d.lugar(n - 1, i); A.pousar(i, d.pai || w.cena, l, l[3] || 0, d.escala); },
      limpar() { its.forEach(i => A.tirarInter(w, i)); }
    };
    for (const i of itens) its.push(A.inter(w, i.obj, { nome: 'Pegar: ' + i.nome, caixa: i.caixa || [.5, .5, .5], off: i.off, dist: i.dist || 3.2, ativo: () => !feitos.has(i.id) && A.mao !== i && (!A.mao || !i.fixo) && (!podePegar || podePegar(i)), accao: () => A.pegar(i) }));
    for (const d of destinos) its.push(A.inter(w, d.obj, {
      nome: () => (d.verbo || 'Colocar em') + ': ' + d.nome, caixa: d.caixa || [.9, .9, .9], off: d.off, dist: d.dist || 3.6, ativo: () => !!A.mao && itens.includes(A.mao) && (!d.ativo || d.ativo()), accao: () => {
        const i = A.mao; if ([].concat(i.dest).includes(d.id)) { m.colocar(i, d); A.som.fx('certo'); aoAcertar?.(i, d); if (feitos.size === itens.length) { m.limpar(); A.espera(.9, completo); } }
        else { A.erro(); A.som.fx('erro'); A.abalar(.05); (aoErrar ? aoErrar(i, d) : 0) || A.ui.aviso(i.dica || 'Ainda não. Relê a etiqueta e procura provas no cenário.'); }
      }
    }));
    return m;
  };
  A.baralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1));[a[i], a[k]] = [a[k], a[i]]; } return a; };
  // Troca as posições entre os objetos, para a ordem nunca denunciar a resposta.
  A.embaralharLugares = itens => { if (A.filmar) return; const l = A.baralhar(itens.map(i => [i.obj.parent, i.obj.position.clone(), i.obj.rotation.clone()])); itens.forEach((i, k) => { l[k][0].add(i.obj); i.obj.position.copy(l[k][1]); i.obj.rotation.copy(l[k][2]); }); };

  /* Foco: a câmara aproxima-se de uma mesa ou painel e o cursor fica livre */
  A.focar = f => {
    A.foco = f; A.soltarRato(); alvo = null; const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov, c = cam.clone(); c.position.set(...f.pos); c.up.set(...(f.cima || [0, 1, 0])); c.lookAt(...f.olhar);
    f.alvos = f.alvos.map(a => { const it = { ...a }; if (!a.h) { const [x, y, z] = a.caixa || [.2, .2, .2]; it.h = new T.Mesh(new T.BoxGeometry(x, y, z), A._inv ||= new T.MeshBasicMaterial({ visible: false })); it.h.position.set(...(a.off || [0, 0, 0])); a.obj.add(it.h); } it.h.userData.it = it; return it; });
    f.volta = { p0, q0, f0 }; const fov = (f.fov || 50) * (cam.aspect < 1 ? Math.min(1.75, 1.15 / cam.aspect) : cam.aspect < 1.4 ? 1.4 / cam.aspect : 1);
    A.anima(.9, k => { const e = A.suave(k); cam.position.lerpVectors(p0, c.position, e); cam.quaternion.slerpQuaternions(q0, c.quaternion, e); cam.fov = f0 + (fov - f0) * e; cam.updateProjectionMatrix(); }); A.ui.foco(true, f);
  };
  A.desfocar = depois => {
    const f = A.foco; if (!f || f.saindo) return; f.saindo = true; A.ui.foco(false); f.alvos.forEach(a => a.h.removeFromParent()); f.alvos = []; const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov, v = f.volta;
    A.anima(.7, k => { const e = A.suave(k); cam.position.lerpVectors(p0, v.p0, e); cam.quaternion.slerpQuaternions(q0, v.q0, e); cam.fov = f0 + (v.f0 - f0) * e; cam.updateProjectionMatrix(); }, () => { A.foco = null; f.aoSair?.(); depois?.(); });
  };

  /* Rato, teclado e toque */
  A.prenderRato = () => { if (A.toque || A.semPrender || A.foco || A.pausa) return; const t = A.render.domElement; try { const p = t.requestPointerLock(); p?.catch?.(() => { }); } catch (e) { A.semPrender = true; } };
  A.soltarRato = () => { if (document.pointerLockElement) document.exitPointerLock(); };
  const preso = () => !!document.pointerLockElement;
  document.addEventListener('pointerlockerror', () => { A.semPrender = true; A.ui?.dica('Arrasta com o rato para olhares à volta.'); });
  const vira = (dx, dy, s) => { j.ry -= dx * s; j.rx = Math.max(-1.35, Math.min(1.35, j.rx - dy * s)); };
  A.ligarControlos = t => {
    const nx = e => { const r = t.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2]; };
    t.addEventListener('pointerdown', e => {
      if (A.pausa) return; arrasto = 0; const r = t.getBoundingClientRect();
      if (e.pointerType !== 'mouse' && !A.foco && !joy && e.clientX - r.left < r.width * .42 && e.clientY - r.top > r.height * .4) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; A.ui.joy(joy, r); return; }
      olha = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; try { t.setPointerCapture(e.pointerId); } catch (x) { }
    });
    t.addEventListener('pointermove', e => {
      const [x, y] = nx(e); ultimoRato = { x, y }; if (A.pausa) return; if (preso()) return vira(e.movementX, e.movementY, .0021);
      if (joy && e.pointerId === joy.id) { joy.dx = Math.max(-1, Math.min(1, (e.clientX - joy.x) / 48)); joy.dy = Math.max(-1, Math.min(1, (e.clientY - joy.y) / 48)); A.ui.joy(joy); return; }
      if (olha && e.pointerId === olha.id) { const dx = e.clientX - olha.x, dy = e.clientY - olha.y; arrasto += Math.abs(dx) + Math.abs(dy); if (!A.foco) vira(dx, dy, e.pointerType === 'mouse' ? .004 : .0052); olha.x = e.clientX; olha.y = e.clientY; }
    });
    const larga = e => {
      if (joy && e.pointerId === joy.id) { joy = null; A.ui.joy(null); return; } if (!olha || e.pointerId !== olha.id) return; olha = null; if (A.pausa || arrasto > 12) return;
      const [x, y] = nx(e); if (A.foco) { const i = procurar(x, y); if (i) A.usar(i); return; }
      if (e.pointerType === 'mouse' && !preso() && !A.semPrender) { const i = procurar(x, y); if (i && i === alvo) A.usar(i); A.prenderRato(); return; }
      const i = preso() ? alvo : procurar(x, y); if (i) A.usar(i);
    };
    t.addEventListener('pointerup', larga); t.addEventListener('pointercancel', e => { if (joy?.id === e.pointerId) { joy = null; A.ui.joy(null); } olha = null; });
    addEventListener('keydown', e => {
      if (e.target.matches?.('input,textarea,select') || e.ctrlKey && e.code !== 'ControlLeft' || e.metaKey) return;
      if (e.code === 'Escape' && A.foco && !A.pausa) return A.desfocar(); if (A.pausa) return; A.teclas[e.code] = true;
      if (/^Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return;
      if (e.code === 'KeyE' || e.code === 'Enter' && document.activeElement === document.body) A.usar(); else if (e.code === 'KeyQ') A.devolver(); else if (e.code === 'KeyC') A.agachar(!j.baixo); else if (e.code === 'KeyB') A.ui.caderno(); else if (e.code === 'KeyH') A.ui.pista(); else if (e.code === 'KeyO') A.ui.perto(); else if (e.code === 'KeyM') A.som.alternar(); else if (e.code === 'KeyP') A.ui.menu();
    });
    addEventListener('keyup', e => { A.teclas[e.code] = false; }); addEventListener('blur', () => { A.teclas = {}; joy = olha = null; A.ui?.joy(null); });
  };
  A.agachar = b => { j.baixo = b; A.ui.agachado(b); };

  /* Chão pisável: união de retângulos (areas) menos obstáculos (blocos) */
  const dentro = (x, z) => A.mundo.areas.some(a => x >= a[0] && x <= a[1] && z >= a[2] && z <= a[3]);
  A.livre = (x, z) => { const r = .28; for (const [i, k] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (!dentro(x + i, z + k)) return false; return !A.mundo.blocos.some(b => (!b[4] || b[4]()) && x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r); };
  A.colocarJogador = (x, z, ry = 0, rx = 0) => Object.assign(j, { x, z, ry, rx, vx: 0, vz: 0 });
  A.irPara = it => { // usado pelo modo guiado: aproxima o jogador do objeto e olha para ele
    it.h.getWorldPosition(v1); const ox = v1.x, oz = v1.z, oy = v1.y; let m = null, md = 1e9;
    for (let d = 1; d < 3.1; d += .35) for (let a = 0; a < 6.28; a += .39) { const x = ox + Math.sin(a) * d, z = oz + Math.cos(a) * d; if (!A.livre(x, z)) continue; const q = Math.abs(d - 1.5) * 2 + Math.hypot(x - j.x, z - j.z) * .25; if (q < md) { md = q; m = [x, z]; } }
    if (m) { j.x = m[0]; j.z = m[1]; } j.ry = Math.atan2(j.x - ox, j.z - oz); j.rx = Math.atan2(oy - j.alt, Math.hypot(j.x - ox, j.z - oz)); A.mirar();
  };
  A.mirar = () => { cam.position.set(j.x, j.alt, j.z); cam.rotation.set(j.rx, j.ry, 0); cam.updateMatrixWorld(); };

  function mover(dt) {
    const k = A.teclas; let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0), l = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0); if (k.ArrowLeft) j.ry += 1.9 * dt; if (k.ArrowRight) j.ry -= 1.9 * dt;
    if (joy) { l = joy.dx; f = -joy.dy; } const n = Math.hypot(f, l); if (n > 1) { f /= n; l /= n; }
    const v = j.baixo ? 1.5 : (k.ShiftLeft || k.ShiftRight ? 4.6 : 3), s = Math.sin(j.ry), c = Math.cos(j.ry), tx = (-s * f + c * l) * v, tz = (-c * f - s * l) * v, a = 1 - Math.exp(-dt * 11); j.vx += (tx - j.vx) * a; j.vz += (tz - j.vz) * a;
    const nx = j.x + j.vx * dt, nz = j.z + j.vz * dt; if (A.livre(nx, j.z)) j.x = nx; else j.vx = 0; if (A.livre(j.x, nz)) j.z = nz; else j.vz = 0;
    const an = Math.hypot(j.vx, j.vz), antes = Math.floor(j.passo); j.passo += an * dt * .72; if (Math.floor(j.passo) !== antes && an > .5) A.som.passo(A.mundo.piso); j.alt += ((j.baixo ? .95 : 1.65) - j.alt) * (1 - Math.exp(-dt * 9));
    cam.position.set(j.x, j.alt + (A.calmo ? 0 : Math.sin(j.passo * Math.PI * 2) * .018 * Math.min(1, an)), j.z); cam.rotation.set(j.rx, j.ry, 0);
  }

  /* Marcas douradas sobre os objetivos */
  const marcas = []; function marcar() {
    const w = A.mundo, ms = A.pausa || A.foco || A.semMarcas ? [] : (w.missao?.alvos?.() || w.alvosLivres?.() || []); while (marcas.length < ms.length) { const s = new T.Sprite(new T.SpriteMaterial({ map: A.texTela(64, 64, g => { g.translate(32, 32); g.rotate(Math.PI / 4); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-15, -15, 30, 30); g.fillStyle = '#ffd27a'; g.fillRect(-10, -10, 20, 20); }), depthTest: false, transparent: true, fog: false })); s.renderOrder = 99; marcas.push(s); }
    marcas.forEach((s, i) => { const o = ms[i]; if (!o) return s.removeFromParent(); if (s.parent !== w.cena) w.cena.add(s); o.getWorldPosition(s.position); s.position.y += (o.userData.marca ?? .75) + Math.sin(A.tempo * 2.4 + i) * .04; const d = s.position.distanceTo(cam.position); s.scale.setScalar(.026 * d + .04); s.material.opacity = d < 1.6 ? .35 : .92; });
  }

  let ult = 0, soma = 0, quadros = 0, medido = 0;
  A.fotograma = (dt) => {
    A.tempo += dt; const w = A.mundo; for (let i = tweens.length; i--;) { const t = tweens[i]; if (!t) continue; t.t += dt; const k = Math.min(1, t.t / t.dur); t.fn(k); if (k >= 1) { const q = tweens.indexOf(t); if (q >= 0) tweens.splice(q, 1); t.fim?.(); } }
    if (!w || A.mundo !== w) return;
    if (!A.pausa && !A.foco) mover(dt); w.anima?.(A.tempo, dt, cam.position); w.missao?.anima?.(A.tempo, dt);
    if (abalo > .001) { cam.position.x += (Math.random() - .5) * abalo; cam.position.y += (Math.random() - .5) * abalo; abalo *= Math.exp(-dt * 5); }
    if (!A.filmar) { alvo = A.pausa ? null : (A.foco ? procurar(ultimoRato.x, ultimoRato.y) : procurar(preso() || A.toque || A.semPrender || document.pointerLockElement === null ? 0 : ultimoRato.x, 0)); A.ui.alvo(alvo); marcar(); }
    if (A.compor) A.compor(); else A.render.render(w.cena, cam);
  };
  const ciclo = t => {
    requestAnimationFrame(ciclo); const dt = Math.min(.05, (t - ult) / 1000 || 0); const real = (t - ult) / 1000; ult = t; if (!A.mundo || document.hidden) return; A.fotograma(dt);
    if (!A.pausa && medido < 3 && !A.qualidadeFixa) { soma += real; quadros++; if (soma > 3) { const f = quadros / soma; soma = quadros = 0; medido++; if (f < 26 && A.q > 0) { A.qualidade(A.q - 1); medido = Math.max(1, medido - 1); } } }
  };
  A.arrancar = () => requestAnimationFrame(ciclo);
  A.novoMundo = (fundo, nevoa) => { const cena = new T.Scene(); cena.background = new T.Color(fundo); if (nevoa) cena.fog = new T.Fog(nevoa[0], nevoa[1], nevoa[2]); cena.environment = A.ambiente; cena.environmentIntensity = .25; cena.add(cam); return { cena, inter: [], areas: [], blocos: [], missao: null, piso: 'madeira', missoes: {} }; };
  A.libertar = w => { w.cena.remove(cam); w.cena.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); o.geometry?.dispose(); }); };
  A.sol = (cena, cor, f, p, alvo, meia = 12, longe = 50) => { const l = new T.DirectionalLight(cor, f); l.position.set(...p); l.target.position.set(...alvo); cena.add(l, l.target); l.castShadow = true; const s = l.shadow; s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -meia, right: meia, top: meia, bottom: -meia, near: .5, far: longe }); s.bias = -.0006; s.normalBias = .03; return l; };
  A.lampada = (pai, cor, f, dist, x, y, z, sombra) => { const l = new T.PointLight(cor, f, dist, 1.7); l.position.set(x, y, z); if (sombra) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; l.shadow.normalBias = .04; } pai.add(l); return l; };
})();
