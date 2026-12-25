// ---------- Spring flowers ----------
// The guide opens on a warm spring day, so the garden is in bloom: drifts of small wildflowers, and blossom on the shrubs.
// They sit in one group, so Nook now can put them away outside spring.
const bloom = (() => {
  const g = new THREE.Group(), LITE = finger, C = c => new THREE.Color(c); let q = 77; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const was = ls, green = C(0x7C9A4E), up = V3(0, 1, 0);
  // one plant: a few stems, each with an open flower. Petals are a little lighter towards the tip
  const plant = (petal, eye, n, wide, petals) => { const s = Sprig(); for (let i = 0; i < 5; i++) { const a = i * 1.26; s.leaf(V3(0, 0, 0), V3(Math.cos(a), 0.9, Math.sin(a)), 0.45, 0.07, up, green.clone().multiplyScalar(0.8 + r() * 0.3)); }
    for (let i = 0; i < n; i++) { const a = i * 2.4, o = i ? 0.16 + r() * 0.24 : 0, h = 0.72 + r() * 0.3, top = V3(Math.cos(a) * o, h, Math.sin(a) * o), tilt = V3(Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3).normalize(), e = V3(1, 0, 0).cross(tilt).normalize(), f = e.clone().cross(tilt); s.leaf(V3(0, 0, 0), top, top.length(), 0.03, up, green);
      for (let j = 0; j < petals; j++) { const b = j / petals * 6.283, d = e.clone().multiplyScalar(Math.cos(b)).addScaledVector(f, Math.sin(b)).addScaledVector(tilt, 0.22); s.leaf(top, d, wide, wide * 0.62, tilt, petal.clone().multiplyScalar(0.92 + r() * 0.12)); }
      if (eye) for (let j = 0; j < 3; j++) { const b = j * 2.094; s.leaf(top.clone().addScaledVector(tilt, 0.02).addScaledVector(e, -0.045 * Math.cos(b)).addScaledVector(f, -0.045 * Math.sin(b)), e.clone().multiplyScalar(Math.cos(b)).addScaledVector(f, Math.sin(b)).addScaledVector(tilt, 0.5), 0.13, 0.12, tilt, eye); } }
    return s.done(); };
  const kinds = [plant(C(0xFFFDF4), C(0xF2B93B), 5, 0.27, 7), plant(C(0xF7CC4A), C(0xD98E2B), 5, 0.25, 6), plant(C(0xF0A3B4), C(0xF7E3A0), 5, 0.25, 6), plant(C(0x9C8FD6), C(0xF6EFD8), 6, 0.21, 5)], lists = kinds.map(() => []);
  // drifts, thickest in the middle, kept off the paths, the water, the drive and the house
  const clear = (x, z) => !keepClear(x, z, 0.3) && !newDrive(x, z, 0.4) && !(Math.abs(x) < 3.6 && Math.abs(z) < 5.6) && !inside(x, z, gravel);
  for (let i = 0, t = 0; i < (LITE ? 40 : 54) && t < 900; t++) { const front = i % 3 > 0, x = front ? -15 + r() * 23 : -23 + r() * 32, z = front ? 6 + r() * 17 : -7 + r() * 33; if (!clear(x, z)) continue; i++; const k = Math.floor(r() * 4), n = 16 + Math.floor(r() * 14);
    for (let j = 0; j < n; j++) { const a = r() * 6.283, d = Math.pow(r(), 0.6) * 1.35, X = x + Math.cos(a) * d * 1.3, Z = z + Math.sin(a) * d; if (!clear(X, Z)) continue; const s = 0.26 + r() * 0.15; lists[r() < 0.85 ? k : (k + 1) % 4].push([X, hill(X, Z) + heap(X, Z), Z, s, s * (0.9 + r() * 0.3), s, 0xffffff, r() * 6.283]); } }
  lists.forEach((l, i) => l.length && many(g, leafM, l, kinds[i], false));
  // blossom on some of the shrubs
  const bud = (() => { const s = Sprig(); for (let j = 0; j < 6; j++) { const b = j * 1.047; s.leaf(V3(0, 0, 0), V3(Math.cos(b), 0.45, Math.sin(b)), 1, 0.72, up, C(0xffffff)); } return s.done(); })(), dots = [], tone = [0xFFF4E4, 0xF6B9C4, 0xF8D564, 0xFFFFFF, 0xE98A9B];
  bushes.forEach((l, k) => l.forEach((b, i) => { if (r() > (k === 2 ? 0.3 : 0.42) || b[2] < -9 || Math.hypot(b[0], b[2]) > 32) return; const c = tone[Math.floor(r() * 5)], n = LITE ? 26 : 40; for (let j = 0; j < n; j++) { const a = r() * 6.283, e = Math.acos(1 - r() * 0.95), sn = Math.sin(e), hi = k === 2 ? 0.62 : 0.98; dots.push([b[0] + Math.cos(a) * sn * b[3] * 0.95, b[1] + b[4] * (0.2 + Math.cos(e) * (hi - 0.12)), b[2] + Math.sin(a) * sn * b[5] * 0.95, 0.07, 0.07, 0.07, c, r() * 6.283]); } }));
  if (dots.length) many(g, leafM, dots, bud, false);
  ls = was; g.children.forEach(m => { m.raycast = () => {}; }); scene.add(g); return g;
})();
