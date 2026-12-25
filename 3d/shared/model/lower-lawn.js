// ---------- The lower lawn, matched to the owner's drone video of May 2026: rows of rounded bushes, a few young trees, dark scrub past them, and the tall gums carrying on down that side ----------
{ let q = 431; const f = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, shade = (c, k) => new THREE.Color(c).multiplyScalar(k + f() * 0.12).getHex(), GREEN = 0x688A3A, OLIVE = 0x767A40, DARK = 0x4A6632, BRONZE = 0x7F6A38;
  // x, z, half width, height, colour and habit (0 rounded, 1 fine and upright, 2 low and spreading)
  const kinds = [[], [], []]; [
    // the two rows along the far edge
    [-29.6, 37.2, 1.35, 2.1, GREEN, 0], [-25.8, 39, 1.65, 2.4, 0x749444, 0], [-22.5, 39, 1.45, 2.1, BRONZE, 0], [-19.5, 41.1, 1.35, 1.9, OLIVE, 0], [-22.4, 42.2, 0.8, 1.5, 0x94683A, 1], [-20, 38, 0.85, 1.3, DARK, 0],
    [-30.7, 34.9, 0.7, 1.4, GREEN, 1], [-23.3, 35.9, 0.95, 1.5, DARK, 0], [-19.9, 35.9, 1.15, 2, 0x668638, 0], [-15.5, 34.6, 1.7, 2.5, GREEN, 0],
    // out on the lawn: the olive-brown one, the dark red one, the wide silver-grey one, and smaller ones
    [-11.9, 25.1, 0.85, 1.35, 0x7E6B3A, 1], [-1.8, 20.9, 1.15, 1.35, 0x6E3230, 0], [-0.8, 14.1, 1.2, 0.78, 0x8F9C92, 2], [-18.1, 24.5, 0.6, 1.1, 0x5C7350, 1], [-15.4, 30.1, 0.95, 0.45, 0x5C7A3C, 2], [3.3, 13.9, 0.55, 0.8, DARK, 0], [-12.2, 29.5, 0.4, 0.6, 0x8C6A45, 1],
    // along the lawn side of the driveway
    [8.6, 12.4, 0.9, 1.5, OLIVE, 0], [12.9, 20.6, 0.85, 1.4, 0x73903F, 0], [11.6, 23.4, 0.95, 1.4, 0x7F8448, 0], [16.9, 27.2, 1, 1.6, 0x7F8A42, 0], [18, 31, 1.1, 1.7, OLIVE, 0], [20.6, 35.6, 0.95, 1.4, 0x77853F, 0]
  ].forEach(b => { if (b[0] < 5 && newDrive(b[0], b[1], b[2] * 0.6)) return; const e = [b[0], hill(b[0], b[1]) + 0.02, b[1], b[2], b[3], b[2], shade(b[4], 0.98), f() * 6.3]; e.lawn = 1; kinds[b[5]].push(e); bushes[2].push(e); });
  kinds.forEach((l, i) => l.length && many(scene, leafM, l, bushG[i], true));

  // slim young trees
  const slim = [[-39.4, 36.9, 0.75], [-47.9, 40.4, 0.85], [-34.9, 34.4, 0.55], [-20.2, 27.9, 0.42]].map(t => [t[0], hill(t[0], t[1]), t[1], t[2], t[2], t[2], 0xE9F2C8, f() * 6.3]);
  many(scene, leafM, slim, youngG, true); slim.forEach(t => bushes[2].push([t[0], 0, t[2], 0.12]));

  // the tall gums carry on down this side, nearly to the dirt track
  const zone = [[-29.2, 14.5], [-30, 19.3], [-30.6, 24.1], [-34.6, 28.4], [-39.2, 32.4], [-44.8, 36], [-51, 37], [-62, 31], [-58, 16], [-50, 20], [-36, 23]], stood = [], wild = [[], [], [], []], tone = [0x6C7F45, 0x5A6F3B, 0x77833F, 0x4C6236, 0x66704A];
  for (let n = 0, i = 0; n < 48 && i < 5000; i++) { const x = -62 + f() * 34, z = 13 + f() * 25; if (!inside(x, z, zone) || stood.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.9)) continue; stood.push([x, z]); const h = 6.5 + f() * 3.6, w = h * (0.95 + f() * 0.25); wild[n % 7 === 0 ? 3 : n % 2].push([x, hill(x, z) - 0.05, z, w, h, w, shade(tone[Math.floor(f() * 5)], 1.14), f() * 6.3]); n++; }
  wild.forEach((l, i) => l.length && inWedge(l, wildG[i]));

  // dark, low scrub between the rows and the track
  const scrub = [[-38.5, 38.4], [-30.2, 40.2], [-27.2, 43], [-24.8, 46.4], [-19.5, 51.8]].concat([-24, -32, -40, -52].map(x => [x, trackZ(x) - 3.4]), [[-47, 47.6]]), low = [[], []], bed = (x, z) => inside(x, z, scrub) ? Math.min(1, toEdge(x, z, scrub) / 1.6) : 0;
  for (let n = 0, i = 0; n < (finger ? 420 : 640) && i < 9000; i++) { const x = -53 + f() * 35, z = 37 + f() * 26; if (!inside(x, z, scrub) || Math.hypot(x + 24.8, z - 50.4) < 0.6) continue; const k = 1.05 + f() * 0.75; low[n % 2].push([x, hill(x, z) - 0.03, z, k * 1.25, k * 0.8, k * 1.25, shade([0x5E6B40, 0x6B6A44, 0x536339, 0x74694A][Math.floor(f() * 4)], 1), f() * 6.3]); n++; }
  low.forEach((l, i) => many(scene, leafM, l, fernG[i], false));

  // the lawn a little greener, and darker ground under the scrub
  const p = groundG.attributes.position, c = groundG.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), g = ramp(-34, -27, x) * ramp(17, 12, x) * ramp(10, 15, z) * ramp(49, 43, z) * (0.8 + 0.2 * Math.sin(x * 0.7 + z * 0.4)), s = bed(x, z); c.setXYZ(i, c.getX(i) * (1 - 0.17 * g) * (1 - 0.4 * s), c.getY(i) * (1 - 0.02 * g) * (1 - 0.3 * s), c.getZ(i) * (1 - 0.22 * g) * (1 - 0.42 * s)); } c.needsUpdate = true;
}
