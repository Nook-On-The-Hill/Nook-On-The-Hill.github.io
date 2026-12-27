// ---------- Small corrections, matched to the 2025 videos ----------
// Most only change a colour already in the felt rooms, so they cost nothing to draw. Set any of these to false to put it back
const trueDetails = typeof nestSoft === 'undefined' || !nestSoft ? null : (() => { const T = THREE,
  on = {beams: true, bookNook: true, mirror: true, cloth: true, painting: true, print: true, discs: true, sill: true};
  const fix = {beams: 0, bookNook: 0, mirror: 0, cloth: 0, painting: 0, print: 0, discs: 0, sill: 0}, seen = new Set(), S = [0, 0, 0], O = [0, 0, 0];
  const hex = h => [h >> 16, h >> 8 & 255, h & 255], is = (c, i, h) => c[i] === h[0] && c[i + 1] === h[1] && c[i + 2] === h[2], paint = (c, i, h) => { c[i] = h[0]; c[i + 1] = h[1]; c[i + 2] = h[2]; };
  const BEAM = hex(0x6b4733), WALNUT = hex(0x35271e), OAK = hex(0xd2ab78), HONEY = hex(0xdcae70), STEEL = hex(0x3b3531), BLACK = hex(0x15110f), FRAME = hex(0xc4935f), CLOTH = hex(0x5b5438), OLIVE = hex(0x232318), PEACH = hex(0xf0c7b0);
  nestSoft.made.forEach(o => { const u = o.material.uniforms, A = o.geometry.attributes; if (!u || !u.LO || !A.aC || seen.has(A.aC)) return; seen.add(A.aC); u.SZ.value.toArray(S); u.LO.value.toArray(O);
    const c = A.aC.array, P = A.position.array, n = c.length / 3, up = O[1] > 2; let hit = 0;
    for (let i = 0; i < n; i++) { const j = i * 3, x = P[j] / 65535 * S[0] + O[0], y = P[j + 1] / 65535 * S[1] + O[1], z = P[j + 2] / 65535 * S[2] + O[2], was = hit; hit++;
      // the big bolted timbers are a dark walnut. The same brown is on the print's frame, which is honey oak
      if (is(c, j, BEAM)) { if (x > 1.7 && y < 2.3 && z > 1.3 && z < 2) { if (on.print) { paint(c, j, FRAME); fix.print++; } } else if (on.beams) { paint(c, j, WALNUT); fix.beams++; } }
      // Book Nook: honey oak drawers and bookcase that catch the window light, instead of sitting in deep shade
      else if (up && on.bookNook && is(c, j, OAK) && A.normal.array[j] < -110 && x > 0.95 && x < 1.15 && z > -1.4 && z < 0.52) { paint(c, j, HONEY); const k = A.aK.array; if (k[i] > 15) k[i] -= 16; const e = 1.78 - 0.2 * lim((3.0 - y) / 0.13, 0, 1); [A.a0, A.a1, A.a2].forEach(a => { for (let q = 0; q < 3; q++) a.array[j + q] = Math.min(255, a.array[j + q] * e); }); fix.bookNook++; }
      // a black steel mirror over the sofa
      else if (up && on.mirror && is(c, j, STEEL) && x > 1.71 && Math.hypot(y - 4.35, z + 0.23) < 0.37) { paint(c, j, BLACK); fix.mirror++; }
      // the cloth pinned to the beams is a deep olive
      else if (up && on.cloth && is(c, j, CLOTH)) { paint(c, j, OLIVE); fix.cloth++; }
      // the print over the lounge sofa is peach, not white
      else if (!up && on.print && A.aT && x > 1.7 && x < 1.73 && y > 1.4 && y < 2.2 && z > 1.38 && z < 1.95) { paint(c, j, PEACH); fix.print++; }
      else hit = was; }
    if (hit) ['aC', 'aK', 'a0', 'a1', 'a2'].forEach(k => { A[k].needsUpdate = true; }); });
  // the two round wall lights are honey oak
  if (on.discs && M.discF) { M.discF.color.setHex(0xE3AE72); M.discF.emissive.setHex(0x33251a); M.discS.color.setHex(0x8A5F38); fix.discs = 1; }
  // the big painting beside the bed: burning orange, with a red plume and a dark band low down
  if (on.painting) nestSoft.made.some(o => { const A = o.geometry.attributes; if (!A.aT) return false; const u = o.material.uniforms, y = A.position.getY(0) / 65535 * u.SZ.value.y + u.LO.value.y; if (!(o.parent === G.nU && u.pic && Math.abs(A.position.getX(0) / 65535 * u.SZ.value.x + u.LO.value.x + 1.737) < 0.03 && y > 4)) return false;
    const W2 = 512, H2 = 384, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W2; cv.height = H2; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const g = c.createLinearGradient(0, 0, 0, H2); [[0, '#e0591c'], [0.3, '#ee7420'], [0.62, '#e4601b'], [0.7, '#a3200f'], [0.76, '#cc3c12'], [1, '#e8661c']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, W2, H2);
    const dab = (n, x0, x1, y0, y1, w, h, cols, a) => { for (let i = 0; i < n; i++) { c.globalAlpha = a * (0.4 + 0.6 * r()); c.fillStyle = cols[Math.floor(r() * cols.length)]; c.beginPath(); c.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), w * (0.4 + r()), h * (0.4 + r()), (r() - 0.5) * 0.5, 0, 7); c.fill(); } };
    dab(170, 0, W2, 0, H2 * 0.62, 34, 12, ['#f39434', '#e85a1a', '#d8481a', '#f7a748'], 0.28); dab(130, 0, W2, H2 * 0.62, H2 * 0.76, 46, 5, ['#8f1a0d', '#6e130b', '#c4320f', '#f08a34'], 0.45); dab(90, 0, W2, H2 * 0.78, H2, 50, 9, ['#f08a30', '#d9501a', '#c23a14'], 0.3);
    for (let i = 0; i < 230; i++) { const t = r(), w = 26 + 60 * t * t, x = W2 * (0.46 - 0.1 * t) + (r() - 0.5) * (r() + 1) * w * 1.3, y2 = H2 * (0.14 + 0.52 * t); c.globalAlpha = 0.12 + 0.3 * r(); c.fillStyle = ['#c22a10', '#d8431a', '#a81f0e', '#f8a848'][Math.floor(r() * 4)]; c.beginPath(); c.ellipse(x, y2, 3 + 6 * r(), 9 + 16 * r(), (r() - 0.5) * 1.1, 0, 7); c.fill(); } c.globalAlpha = 1;
    const t = new T.CanvasTexture(cv), old = u.pic.value; t.encoding = old.encoding; t.flipY = old.flipY; t.wrapS = old.wrapS; t.wrapT = old.wrapT; t.repeat.copy(old.repeat); t.offset.copy(old.offset); u.pic.value = t; fix.painting = 1; return true; });
  // the kitchen sill: a brass watering can, a bud vase, a water carafe, a dark bottle and a little succulent, with the kettle on the bench in the corner
  const sill = !on.sill ? null : (() => { const o0 = nestSoft.made.find(o => { const u = o.material.uniforms; return u && u.LO && u.LO.value.y < 2 && !o.geometry.attributes.aT && !o.material.transparent && o.parent === G.down; }); if (!o0) return null;
    const u = o0.material.uniforms, SZ = u.SZ.value, LO = u.LO.value;
    // borrow the light from what already stands there: one brightness for each direction a surface can face
    const near = [], v = V3(); nestSoft.made.forEach(o => { const A = o.geometry.attributes, m = o.material.uniforms; if (o.parent !== G.down || !m || !m.LO || m.LO.value.y > 2 || A.aT || near.some(q => q[0] === A)) return; near.push([A, m]); });
    const sum = new Map(), at = (a, b, c) => (a + 1) * 9 + (b + 1) * 3 + c + 1; near.forEach(([A]) => { const P = A.position, N = A.normal, K = A.aK.array; for (let i = 0; i < P.count; i++) { if (K[i] >= 16) continue; const x = P.getX(i) / 65535 * SZ.x + LO.x, y = P.getY(i) / 65535 * SZ.y + LO.y, z = P.getZ(i) / 65535 * SZ.z + LO.z; if (x > -1.38 || y < 1.13 || y > 1.7 || z < -0.6 || z > 0.6) continue;
      const k = at(Math.round(N.getX(i) / 127), Math.round(N.getY(i) / 127), Math.round(N.getZ(i) / 127)), q = sum.get(k) || sum.set(k, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]).get(k); q[9]++; [A.a0, A.a1, A.a2].forEach((a, e) => { q[e * 3] += a.getX(i) / 255; q[e * 3 + 1] += a.getY(i) / 255; q[e * 3 + 2] += a.getZ(i) / 255; }); } });
    const all = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; sum.forEach(q => q.forEach((w, i) => { all[i] += w; })); if (!all[9]) return null;
    const pos = [], nor = [], col = [], kin = [], lit = [[], [], []], idx = [], glass = [], mx = new T.Matrix4(), nm = new T.Matrix3(), eu = new T.Euler(), qt = new T.Quaternion(), w = V3();
    const piece = (g, c, x, y, z, r, k, foot) => { mx.compose(w.set(x, y, z), qt.setFromEuler(eu.set(...(r || [0, 0, 0]))), V3(1, 1, 1)); nm.getNormalMatrix(mx); const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal, h = hex(c); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mx); const low = foot === undefined ? 1 : 0.7 + 0.3 * lim((v.y - foot) / 0.05, 0, 1); pos.push((v.x - LO.x) / SZ.x, (v.y - LO.y) / SZ.y, (v.z - LO.z) / SZ.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(h[0] / 255, h[1] / 255, h[2] / 255); kin.push(k || 0); const s = sum.get(at(Math.round(v.x), Math.round(v.y), Math.round(v.z))) || all; [0, 1, 2].forEach(e => [0, 1, 2].forEach(j => lit[e].push(s[e * 3 + j] / s[9] * low))); }
      const I = g.index; for (let i = 0; i < (I ? I.count : P.count); i++) idx.push(base + (I ? I.getX(i) : i)); g.dispose(); };
    const lathe = (l, n) => new T.LatheGeometry(l.map(q => new T.Vector2(q[0], q[1])), n || 20), pipe = (l, r) => new T.TubeGeometry(new T.CatmullRomCurve3(l.map(q => V3(...q))), 18, r, 7), Y = 1.276, X = -1.742, BR = 0xc98a35;
    // watering can
    piece(lathe([[0.001, 0], [0.056, 0], [0.058, 0.008], [0.055, 0.075], [0.047, 0.09], [0.03, 0.096], [0.001, 0.096]]), BR, X, Y, 0.03, 0, 0, Y); piece(pipe([[0, 0.085, 0.03], [0, 0.16, 0.055], [0, 0.185, 0], [0, 0.15, -0.05], [0, 0.085, -0.045]], 0.0045), BR, X, Y, 0.03); piece(pipe([[0, 0.03, -0.05], [0, 0.055, -0.085], [0, 0.105, -0.115]], 0.006), BR, X, Y, 0.03);
    // dark bottle and small jar. The bud vase holds a few sprigs of thryptomene
    piece(lathe([[0.001, 0], [0.036, 0], [0.037, 0.006], [0.037, 0.16], [0.03, 0.19], [0.014, 0.215], [0.0135, 0.285], [0.016, 0.287], [0.016, 0.3], [0.001, 0.3]]), 0x1f241c, X, Y, -0.66, 0, 0, Y); piece(lathe([[0.001, 0], [0.024, 0], [0.024, 0.042], [0.001, 0.042]], 16), 0x8a3a34, X, Y, -0.15, 0, 0, Y); piece(lathe([[0.001, 0], [0.026, 0], [0.026, 0.014], [0.001, 0.014]], 16), 0xeee8da, X, Y + 0.042, -0.15);
    // succulent in a pale pot
    piece(lathe([[0.001, 0], [0.026, 0], [0.036, 0.058], [0.033, 0.058], [0.001, 0.05]]), 0xd9b7a2, X, Y, -0.86, 0, 0, Y); for (let i = 0; i < 15; i++) { const a = i * 2.4, k = 0.25 + i / 15 * 0.85; piece(new T.ConeGeometry(0.007, 0.055, 5), i % 3 ? 0x7d9a72 : 0x9db48a, X + Math.sin(a) * 0.02 * k, Y + 0.074, -0.86 + Math.cos(a) * 0.02 * k, [Math.cos(a) * k, 0, -Math.sin(a) * k]); }
    // kettle: brushed steel, black base and handle
    { const kx = -1.5, ky = 1.141, kz = -0.98; piece(lathe([[0.001, 0], [0.078, 0], [0.078, 0.02], [0.001, 0.02]], 24), 0x24211f, kx, ky, kz, 0, 0, ky); piece(lathe([[0.001, 0.02], [0.074, 0.02], [0.076, 0.03], [0.062, 0.185], [0.056, 0.2], [0.001, 0.208]], 28), 0xb4b3ae, kx, ky, kz, 0, 12); piece(lathe([[0.001, 0], [0.012, 0], [0.012, 0.014], [0.001, 0.016]], 12), 0x24211f, kx, ky + 0.205, kz); piece(pipe([[0.055, 0.19, 0], [0.105, 0.195, 0], [0.118, 0.15, 0], [0.108, 0.07, 0], [0.072, 0.045, 0]], 0.0095), 0x24211f, kx, ky, kz, [0, -0.7, 0]); piece(new T.ConeGeometry(0.022, 0.05, 10), 0xb4b3ae, kx - 0.05, ky + 0.172, kz - 0.042, [0, 0, 0.9], 12); }
    const g = new T.BufferGeometry(), set = (k, a, n) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), n)); set('position', pos, 3); set('normal', nor, 3); set('aC', col, 3); set('aK', kin, 1); set('aU', new Array(pos.length / 3 * 2).fill(0), 2); lit.forEach((l, i) => set('a' + i, l, 3)); g.setIndex(idx); g.boundingSphere = new T.Sphere(V3(-1.6, 1.35, -0.3), 0.95);
    const m = new T.Mesh(g, o0.material); m.raycast = () => {}; m.matrixAutoUpdate = false; m.matrix.copy(o0.matrix); G.down.add(m);
    // the carafe and the bud vase are clear glass
    [[lathe([[0.045, 0], [0.047, 0.008], [0.046, 0.1], [0.026, 0.165], [0.021, 0.2], [0.032, 0.235]], 24), -0.45], [lathe([[0.024, 0], [0.026, 0.008], [0.024, 0.09], [0.0105, 0.14], [0.0095, 0.19], [0.0125, 0.205]], 18), 0.17]].forEach(q => { q[0].translate(X, Y, q[1]); glass.push(q[0]); });
    const gp = [], gn = [], gi = []; glass.forEach(q => { const b = gp.length / 3; gp.push(...q.attributes.position.array); gn.push(...q.attributes.normal.array); q.index.array.forEach(i => gi.push(b + i)); q.dispose(); }); const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); gg.setAttribute('normal', new T.Float32BufferAttribute(gn, 3)); gg.setIndex(gi);
    const clear = new T.Mesh(gg, new T.MeshPhongMaterial({color: 0xDCE9E6, transparent: true, opacity: 0.3, shininess: 90, depthWrite: false, side: T.DoubleSide})); clear.raycast = () => {}; clear.renderOrder = 2; clear.matrixAutoUpdate = false; clear.matrix.copy(o0.matrix); G.down.add(clear); fix.sill = idx.length / 3; return {m, clear}; })();
  return {on, fix, sill}; })();
