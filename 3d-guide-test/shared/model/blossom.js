// ---------- Blossom ----------
// Only the shrubs and bushes flower. No wildflowers grow at the Nook. The colours are a stand-in until the real plants are checked against photos.
const bloom = (() => {
  const g = new THREE.Group(), LITE = finger; let q = 77; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, was = ls; let q2 = 4177; const r2 = () => { q2 = (q2 * 16807) % 2147483647; return q2 / 2147483647; };
  // one small open flower, tinted for each shrub
  const bud = (() => { const s = Sprig(), up = V3(0, 1, 0), c = new THREE.Color(0xffffff); for (let j = 0; j < 6; j++) { const b = j * 1.047; s.leaf(V3(0, 0, 0), V3(Math.cos(b), 0.45, Math.sin(b)), 1, 0.72, up, c); } return s.done(); })(), dots = [], tone = [0xFFF1DC, 0xF4A9B8, 0xF6CC52, 0xFFFFFF, 0xE27A90, 0xF0A25A];
  bushes.forEach((l, k) => l.forEach(b => { if (b.lawn || !(b[4] > 0) || r() > (k === 2 ? 0.5 : 0.62) || b[2] < -11 || Math.hypot(b[0], b[2]) > 34) return;
    const c = tone[Math.floor(r() * 6)], n = Math.round((LITE ? 42 : 70) * lim((b.n0 || b.was || b[3]) / 0.6, 0.5, 1.5)), hi = k === 2 ? 0.62 : 0.98; for (let j = 0; j < n; j++) { const a = r() * 6.283, e = Math.acos(1 - r() * 0.95), sn = Math.sin(e), z = 0.06 + r() * 0.03; dots.push([b[0] + Math.cos(a) * sn * b[3] * 0.97, b[1] + b[4] * (0.2 + Math.cos(e) * (hi - 0.11)), b[2] + Math.sin(a) * sn * b[5] * 0.97, z, z, z, c, r() * 6.283]); if (b.was) dots.pop(); }
    if (b.was) return;   // more of the same flowers, a little bigger, on the shrubs that already have them. The garden photos show them covered in spring
    for (let j = 0; j < Math.round(n * 1.1); j++) { const a = r2() * 6.283, e = Math.acos(1 - r2() * 0.95), sn = Math.sin(e), z = 0.075 + r2() * 0.035; dots.push([b[0] + Math.cos(a) * sn * b[3] * 0.99, b[1] + b[4] * (0.2 + Math.cos(e) * (hi - 0.1)), b[2] + Math.sin(a) * sn * b[5] * 0.99, z, z, z, c, r2() * 6.283]); } }));
  if (dots.length) many(g, leafM, dots, bud, false).raycast = () => {};
  ls = was; scene.add(g); return g;
})();
