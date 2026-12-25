// ===== Candle, bath steam, fairy lights and the campfire =====
// The candle by the bath always has a small flame, and lights the bath from dusk. Steam rises off the bath from dusk. The campfire only burns in Watch a day: at dusk, at night and in Live Weather it is out, coals and all.
let fireK = 0;
{ const soft = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };
  const flameT = soft(64, 128, x => { const tear = (w, top, col, blur) => { x.filter = 'none'; x.shadowBlur = blur; x.shadowColor = col; x.fillStyle = col; x.beginPath(); x.moveTo(32, top); x.bezierCurveTo(32 + w * 0.5, top + (112 - top) * 0.42, 32 + w, 84, 32, 114); x.bezierCurveTo(32 - w, 84, 32 - w * 0.5, top + (112 - top) * 0.42, 32, top); x.fill(); }; tear(24, 14, 'rgba(255,96,20,.75)', 10); tear(17, 34, 'rgba(255,170,50,.95)', 8); tear(10, 60, 'rgba(255,240,190,1)', 6); });
  const puffT = soft(128, 128, x => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 5 + (i * 13) % 27, X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, R = 20 + (i * 7) % 13, g = x.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } });
  const sprite = (to, map, o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({map, transparent: true, depthWrite: false, fog: false, opacity: 0}, o))); to.add(s); return s; }, ADD = {blending: THREE.AdditiveBlending};
  const deck = bathLight.parent, glow = deck.children.find(o => o.material === M.candleGlow), home = glow.position.clone();
  // candle
  const lick = sprite(deck, flameT, ADD); lick.center.set(0.5, 0.1); lick.position.set(0.5, 1.036, -0.66); lick.renderOrder = 3; bathLight.distance = 7.5;
  // steam, over the water
  const puffs = Array.from({length: 13}, (_, i) => { const s = sprite(deck, puffT, {rotation: i * 1.7}); s.renderOrder = 2; return {s, at: i / 13, x: Math.sin(i * 5.1) * 0.2, z: Math.sin(i * 2.3 + 1) * 0.6, turn: i % 2 ? 0.1 : -0.13}; });
  // indoor fairy lights: each bulb slowly brightens and fades on its own, with a soft glow and now and then a sparkle
  const fairies = []; scene.traverse(o => { if (o.isInstancedMesh && o.material === M.fairy) fairies.push(o); });
  const fairyM = new THREE.PointsMaterial({map: M.halo.map, size: 0.13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, fog: false});
  fairyM.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n mvPosition.xyz *= 1.0 - min(0.3, 0.05 / length(mvPosition.xyz)); gl_Position = projectionMatrix * mvPosition;'); };   // held just in front of the bulb, so the wall never cuts the glow
  const strings = fairies.map((im, k) => { const n = im.count, m = new THREE.Matrix4(), at = new Float32Array(n * 3), col = new THREE.BufferAttribute(new Float32Array(n * 3), 3); for (let i = 0; i < n; i++) { im.getMatrixAt(i, m); at.set([m.elements[12], m.elements[13], m.elements[14]], i * 3); im.setColorAt(i, new THREE.Color(1, 1, 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('color', col); const p = new THREE.Points(g, fairyM); p.frustumCulled = false; p.renderOrder = 3; p.raycast = () => {}; im.add(p); return {im, col, n, k}; });
  const twinkle = dark => { const glow = 0.3 + 0.5 * dark; strings.forEach(q => { const c = q.im.instanceColor; for (let i = 0; i < q.n; i++) { const p = (i * 2.399 + q.k * 1.7) % 6.283, r = 0.75 + (i * 0.618 + q.k * 0.27) % 1 * 0.7, b = still ? 0.85 : 0.72 + 0.28 * Math.sin(t * r + p), sp = still ? 0 : Math.pow(Math.max(0, Math.sin(t * r * 0.47 + p * 2.3)), 26), v = Math.min(1.25, 0.55 + 0.45 * b + 0.35 * sp), h = glow * (0.45 * b + 0.6 * sp); c.setXYZ(i, v, v, v); q.col.setXYZ(i, h, h, h); } c.needsUpdate = q.col.needsUpdate = true; }); };
  // campfire
  const fxz = [-19.5, -0.15], fire = new THREE.Group(); fire.position.set(fxz[0], hill(...fxz) + 0.2, fxz[1]);
  const tongues = [[0, 0, 0.3, 0.62], [0.13, 0.05, 0.22, 0.44], [-0.14, 0.04, 0.23, 0.48], [0.04, -0.13, 0.22, 0.42], [-0.05, 0.14, 0.2, 0.36], [0.2, -0.07, 0.15, 0.27], [-0.2, -0.08, 0.15, 0.29]].map((q, i) => { const s = sprite(fire, flameT, ADD); s.center.set(0.5, 0.1); s.position.set(q[0], 0, q[1]); return {s, w: q[2], h: q[3], p: i * 2.1}; });
  const sparks = Array.from({length: 7}, (_, i) => ({s: sprite(fire, M.halo.map, ADD), at: i / 7, a: i * 2.4}));
  const warm = sprite(fire, M.halo.map, ADD); warm.position.y = 0.3;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({map: M.halo.map, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false})); { const e = 0.5, n = V3(hill(fxz[0] - e, fxz[1]) - hill(fxz[0] + e, fxz[1]), 2 * e, hill(fxz[0], fxz[1] - e) - hill(fxz[0], fxz[1] + e)).normalize(); pool.quaternion.setFromUnitVectors(V3(0, 0, 1), n); } fire.add(pool); pool.position.y = -0.03;
  // slow, uneven flicker: several waves that never line up
  const waver = (t, p) => still ? 0.9 : 0.86 + 0.08 * Math.sin(t * 2.3 + p) + 0.06 * Math.sin(t * 5.9 + p * 2.1) + 0.04 * Math.sin(t * 11.3 + p * 3.7) - 0.16 * Math.pow(Math.max(0, Math.sin(t * 0.83 + p) * Math.sin(t * 3.1 + p * 1.3)), 4);
  let base = 0; { const was = paintLight; paintLight = q => { was(q); base = q.bath; M.fire.emissive.multiplyScalar(fireK); M.candle.color.lerp(new THREE.Color(0xFFDFA6), 0.5); }; base = LIGHT[mode].bath; }
  const w = V3(0, 0, 0), was = extras.lamps; let t = 0, last = 0;
  extras.lamps = () => { was(); const now = performance.now() / 1000; t += Math.min(now - last, 0.1); last = now; const dark = Math.min(base, 1), f = waver(t, 0), breeze = Math.min(wx.wind, 1.2);
    bathLight.intensity = base * 1.4 * f; M.candleGlow.opacity = (0.2 + 0.42 * dark) * f; glow.position.copy(home).add(deck.worldToLocal(w.copy(camera.position)).sub(home).setLength(Math.min(0.5, w.length() * 0.6)));   // held just in front of the stand, so the stand never cuts it
    glow.scale.setScalar((0.6 + 0.75 * dark) * (0.86 + 0.16 * f));
    lick.material.opacity = 1; lick.scale.set(0.05 * (1.1 - 0.12 * f), 0.105 * (0.35 + 0.7 * f), 1); lick.material.rotation = still ? 0 : (0.07 * Math.sin(t * 1.9) + 0.04 * Math.sin(t * 4.7)) * (0.5 + breeze);
    const st = step01(0.15, 0.7, base); puffs.forEach(q => { q.s.visible = st > 0; if (!st) return; const k = still ? q.at : (q.at + t * 0.105) % 1, m = q.s.material; q.s.position.set(-0.25 + q.x * (1 + k) + 0.05 * Math.sin(t * 0.7 + q.at * 9) + 0.3 * breeze * k * k, 0.68 + k * 1.15, 0.12 + q.z * (1 - 0.35 * k) + 0.05 * Math.cos(t * 0.6 + q.at * 7)); q.s.scale.setScalar(0.3 + 0.62 * k); m.rotation += q.turn * 0.016;
      q.s.getWorldPosition(w); m.opacity = st * 0.62 * Math.sin(Math.PI * Math.pow(k, 0.7)) * step01(0.25, 1.1, w.distanceTo(camera.position)); m.color.setRGB(0.8 - 0.1 * dark, 0.79 - 0.1 * dark, 0.8 - 0.06 * dark); });
    if (fireK > 0 !== !!fire.parent) { if (fireK > 0) scene.add(fire); else scene.remove(fire); } if (fireK > 0) { const g = waver(t * 1.5, 2);
      tongues.forEach(q => { const n = waver(t * 2.1, q.p); q.s.material.opacity = 0.9 * fireK; q.s.scale.set(q.w * (1.15 - 0.2 * n), q.h * fireK * (0.1 + n * 0.95 + (still ? 0 : 0.16 * Math.sin(t * 6.1 + q.p * 3))), 1); q.s.material.rotation = still ? 0 : 0.13 * Math.sin(t * 3.3 + q.p) + 0.05 * breeze; });
      sparks.forEach(q => { const k = (q.at + t * 0.34) % 1; q.s.position.set(Math.cos(q.a + k * 2) * (0.08 + 0.2 * k), 0.15 + k * 1.3, Math.sin(q.a + k * 2.4) * (0.08 + 0.2 * k)); q.s.scale.setScalar(0.035); q.s.material.opacity = still ? 0 : fireK * Math.pow(1 - k, 1.5); });
      warm.scale.setScalar(2.1 * g); warm.material.opacity = 0.38 * fireK * g * (0.35 + 0.65 * dark); pool.material.opacity = 0.5 * fireK * g * (0.12 + 0.88 * dark); }
    twinkle(dark); if (hum) crackle(); };
  // a soft crackle, only close to the campfire
  let gain = null, seen = 0; const at = V3(fxz[0], hill(...fxz) + 0.3, fxz[1]);
  function crackle() { const near = fireK > 0 && soundOn ? lim(1 - (camera.position.distanceTo(at) - 2) / 9, 0, 1) : 0; if (!gain && !near) return; const c = hum.ctx;
    if (!gain) { const r = c.sampleRate, N = r * 6, b = c.createBuffer(1, N, r), d = b.getChannelData(0); let low = 0; for (let i = 0; i < N; i++) { low += 0.02 * (Math.random() * 2 - 1 - low); d[i] = low * 0.55; } for (let k = 0; k < 95; k++) { const s = Math.floor(Math.random() * N), a = 0.08 + 0.5 * Math.pow(Math.random(), 4), n = Math.round(r * (0.003 + Math.random() * 0.012)); for (let i = 0; i < n; i++) d[(s + i) % N] += (Math.random() * 2 - 1) * a * Math.exp(-5 * i / n); }
      const s = c.createBufferSource(); s.buffer = b; s.loop = true; gain = c.createGain(); gain.gain.value = 0; s.connect(gain); gain.connect(hum.lv.master); s.start(); }
    if (performance.now() - seen > 100) { seen = performance.now(); gain.gain.setTargetAtTime(near * near * fireK * 0.3, c.currentTime, 0.3); } } }
