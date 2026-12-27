// ---------- The pond end of the mulch, and the new planting by the fire pit, matched to the owner's videos of 12 September, 22 November and 18 December 2026 ----------
{ const lim = (v, a, b) => Math.min(b, Math.max(a, v)); let q = 211; const f = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  // bare sand past the mulch, fading into the grass
  const X0 = -21, X1 = 1, Z0 = 15.5, Z1 = 28.5, S = 320, t = skin(S, S, (c, w, h) => { const im = c.createImageData(w, h), g = new THREE.Color(0xE3C795);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + (X1 - X0) * i / w, z = Z0 + (Z1 - Z0) * j / h, e = (j * w + i) * 4, wob = 0.16 * Math.sin(x * 1.1 + z * 0.7) + 0.12 * Math.sin(z * 1.9 - x * 0.8) + 0.07 * Math.sin(x * 3.1 + z * 2.3);
      const a1 = lim((1.02 - Math.hypot((x + 5.2) / 4.6, (z - 20.9) / 3.1) - wob) / 0.5, 0, 1), a2 = lim((1.02 - Math.hypot((x + 12) / 8, (z - 22.6) / 2.9) - wob) / 0.45, 0, 1), a = Math.max(a1, a2), s = 0.9 + f() * 0.14;
      im.data[e] = lim(g.r * 255 * s, 0, 255); im.data[e + 1] = lim(g.g * 255 * s, 0, 255); im.data[e + 2] = lim(g.b * 255 * s, 0, 255); im.data[e + 3] = 225 * a * (0.82 + f() * 0.18); }
    c.putImageData(im, 0, 0); });
  const N = 44, ps = [], uv = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N, z = Z0 + (Z1 - Z0) * j / N; ps.push(x, hill(x, z) + 0.05, z); uv.push(i / N, 1 - j / N); if (i < N && j < N) { const e = j * (N + 1) + i; ix.push(e, e + N + 1, e + 1, e + 1, e + N + 1, e + N + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  M.sand2 = mat(0xffffff, {map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}); const m = new THREE.Mesh(geo, M.sand2); m.receiveShadow = true; m.renderOrder = 1; scene.add(m);

  // the silver log is hollow right through
  const T = 0.64, dark = mat(0x33281F); [[1, 0.26], [-1, 0.38]].forEach(q => { const d = 1.352 * q[0], c = add(new THREE.CircleGeometry(q[1] * 0.74, 18), dark, -13.45 + Math.sin(T) * d, 0.42, 15.35 + Math.cos(T) * d, {noCast: true}); c.rotation.y = T + (q[0] < 0 ? Math.PI : 0); c.scale.set(1, 0.9, 1); });

  // Young plants in the bed behind the fire pit: broad leaves along the back edge, silver-grey ones and strappy ones between the grasses
  const V = (x, y, z) => V3(x, y, z), C = c => new THREE.Color(c), tint = (c, k) => C(c).multiplyScalar(k + f() * 0.3), sit = (x, z, s, a) => [x, hill(x, z) + heap(x, z) - 0.02, z, s, s, s, 0xffffff, a];
  const broad = Sprig(); broad.limb(V(0, 0, 0), V(0.03, 0.62, 0.02), 0.014, 0.009, C(0x7A5A40)); for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 0.14 + 0.48 * i / 12, o = V(Math.cos(a), 0.45, Math.sin(a)); broad.leaf(V(0.02, y, 0.01), o, 0.3 - i * 0.008, 0.2, V(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3).normalize(), tint(0x86A84E, 0.85)); }
  const silver = Sprig(); for (let i = 0; i < 44; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt(i / 44), o = V(Math.cos(a) * (0.3 + r * 2), 1, Math.sin(a) * (0.3 + r * 2)); silver.leaf(V(Math.cos(a) * r, 0, Math.sin(a) * r), o, 0.2 + f() * 0.1, 0.045, V(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize(), tint(0xA9BDB0, 0.85)); }
  const strap = Sprig(); for (let i = 0; i < 16; i++) { const a = i * 2.4, o = V(Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45); strap.leaf(V(Math.cos(a) * 0.04, 0, Math.sin(a) * 0.04), o, 0.42 + f() * 0.16, 0.055, V(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(), tint(0x6FA03E, 0.85)); }
  const paw = Sprig(); for (let i = 0; i < 14; i++) { const a = i * 2.4; paw.leaf(V(0, 0, 0), V(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5), 0.4 + f() * 0.12, 0.05, V(Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4).normalize(), tint(0x7C9A4C, 0.85)); } for (let i = 0; i < 5; i++) { const a = i * 1.3, t = V(Math.cos(a) * 0.17, 0.72 + f() * 0.14, Math.sin(a) * 0.17); paw.limb(V(0, 0, 0), t, 0.008, 0.006, C(0xB98A3A)); for (let j = 0; j < 7; j++) { const b = j * 0.9; paw.leaf(t, V(Math.cos(b), 0.7, Math.sin(b)), 0.11, 0.04, V(0, 1, 0), tint(0xEE8420, 0.88)); } }
  const put = (g, list) => many(scene, leafM, list.map((p, i) => sit(p[0], p[1], p[2] || 1, i * 1.9)), g.done(), true);
  put(broad, [[-24.75, 2.5, 1], [-23.95, 4.15, 0.9], [-22.75, 5.6, 1.1], [-21.5, 6.75, 0.95], [-20.1, 7.7, 0.85]]);
  put(silver, [[-24.2, -0.25, 1], [-23.95, 1.5, 0.9], [-22.1, 4.1, 1], [-18.45, 7.6, 1.05]]);
  put(strap, [[-24.75, 0.75, 1], [-23.1, 0.95, 0.9], [-22.8, 2.9, 0.85], [-20.6, 4.6, 0.9]]);
  put(paw, [[-19.9, 7.95, 1.3], [-18.75, 6.95, 0.95], [-20.45, 7.35, 1]]);

  // New trees in the grass behind it, each in its own ring
  const sap = red => { const g = Sprig(), top = red ? 0.95 : 0.8; g.limb(V(0, 0, 0), V(0.04, top, 0.02), 0.014, 0.007, C(0x84604A)); for (let i = 0; i < 26; i++) { const a = i * 2.4, k = i / 26, y = 0.25 + (top - 0.2) * k; g.leaf(V(0.04 * y, y, 0.02 * y), V(Math.cos(a), 0.7, Math.sin(a)), 0.2 - k * 0.06, 0.045, V(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3).normalize(), tint(red && k > 0.6 ? 0xD4523C : 0x7E9A55, 0.85)); } return g; };
  const rings = [[-26.6, 0.2], [-26.4, 3.1], [-24.9, 6], [-25.3, -2.9], [-22.6, -4.1], [-23.6, 9.4], [-22.3, 11.9], [-27.9, 1.7], [-27.2, -2.2], [-21.9, 15]]; rings.forEach((p, i) => { flat(oval(p, 0.5, 0.46, i, 0.1), M.dry, 0.04, 0.02, 0.4); flat(oval(p, 0.31, 0.28, i, 0.12), M.mulch, 0.03, 0.05, 0.4); });
  [false, true].forEach(red => put(sap(red), rings.filter((p, i) => (i === 4 || i === 6) === red)));
}
