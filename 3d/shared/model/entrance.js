
// ===== The driveway's wheel tracks and the sandstone marker at the entrance =====
{ // two paler, packed-down tracks along the middle of the drive, softer at the edges
  const mid = new THREE.CatmullRomCurve3([[17, 44.2], [16.6, 34], [15.3, 22], [13.1, 13.4], [11.4, 9.2]].concat([[1985, 860], [1850, 560], [1640, 260], [1420, 0]].map(p => { const o = P(p[0], p[1]); let b = null, bd = 1e9; [[1000, 100], [1240, 185], [1385, 335], [1525, 570], [1625, 905]].map(q => P(q[0], q[1])).forEach(q => { const d = Math.hypot(q[0] - o[0], q[1] - o[1]); if (d < bd) { bd = d; b = q; } }); return [(o[0] + b[0]) / 2, (o[1] + b[1]) / 2]; })).map(p => V3(p[0], 0, p[1])), false, 'centripetal');
  const t = skin(128, 512, (c, w, h) => { c.clearRect(0, 0, w, h); [34, 94].forEach(x => { const g = c.createLinearGradient(x - 24, 0, x + 24, 0); g.addColorStop(0, 'rgba(214,200,176,0)'); g.addColorStop(0.5, 'rgba(214,200,176,.5)'); g.addColorStop(1, 'rgba(214,200,176,0)'); c.fillStyle = g; c.fillRect(x - 24, 0, 48, h); }); let q = 11; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (let i = 0; i < 520; i++) { c.fillStyle = r() > 0.5 ? 'rgba(96,86,74,.28)' : 'rgba(236,226,206,.32)'; const s = 1 + r() * 2.4; c.fillRect(r() * w, r() * h, s, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; const n = 150, m = 8, len = mid.getLength(), ps = [], uv = [], ix = [];
  for (let i = 0; i <= n; i++) { const c = mid.getPointAt(i / n), d = mid.getTangentAt(i / n); for (let j = 0; j <= m; j++) { const k = (j / m - 0.5) * 2.7, x = c.x - d.z * k, z = c.z + d.x * k; ps.push(x, hill(x, z) + 0.085, z); uv.push(j / m, i / n * len / 6); if (i < n && j < m) { const o = i * (m + 1) + j; ix.push(o, o + m + 1, o + 1, o + 1, o + m + 1, o + m + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const s = new THREE.Mesh(g, mat(0xffffff, {map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})); s.receiveShadow = true; s.renderOrder = 1; scene.add(s); }

const marker = [12.5, 42.9];   // beside the drive near the road, from the May 2026 drone video. Benj to confirm the exact spot
{ // a tall pink sandstone slab, rough on every side but the front, with NOOK and a little house carved in it
  const g = new THREE.Group(), q = new THREE.BoxGeometry(0.74, 1.4, 0.46, 5, 8, 3), p = q.attributes.position, n = (x, y, z) => Math.sin(x * 9.1 + y * 5.3 + z * 3.7) * 0.6 + Math.sin(x * 17.3 - y * 11.9 + z * 23.1) * 0.4;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i) + 0.7, z = p.getZ(i); const v = y / 1.4, front = z > 0.229, k = n(x, y, z);
    if (v > 0.99) y -= 0.05 + 0.42 * Math.pow(Math.max(0, (x + 0.12) / 0.5), 1.4) + 0.1 * Math.max(0, -x - 0.15); else if (v > 0.8) y -= 0.3 * Math.pow(Math.max(0, (x + 0.1) / 0.5), 1.4);
    x *= 1 - 0.1 * v; x += 0.03 * k * (Math.abs(x) > 0.3 ? 1 : 0); if (!front) z += 0.045 * k; p.setXYZ(i, x, y, z); }
  const rough = q.toNonIndexed(); rough.computeVertexNormals(); const stone = mat(0xC79480); paint(stone, 'stone'); const slab1 = put(g, rough, stone, 0, -0.22, 0);
  const t = skin(128, 384, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = c.strokeStyle = 'rgba(92,52,42,.8)'; c.font = '600 74px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['N', 'O', 'O', 'K'].forEach((l, i) => c.fillText(l, w / 2, 40 + i * 68)); c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(34, 372); c.lineTo(34, 318); c.lineTo(64, 288); c.lineTo(94, 318); c.lineTo(94, 372); c.closePath(); c.stroke(); c.fillRect(56, 340, 16, 32); });
  put(g, new THREE.PlaneGeometry(0.27, 0.81), new THREE.MeshLambertMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), -0.08, 0.53, 0.2325, {noCast: true});
  g.position.set(marker[0], hill(...marker), marker[1]); g.rotation.y = 0.75; scene.add(g); }

// The loft is lined in white, so by day the walls, ceiling and bed linen stay white instead of taking on the colour of the ground
{ const was = paintLight; paintLight = q => { was(q); const k = lim((q.hemi[0] - 0.36) / 0.44, 0, 1); M.lining.emissive.setRGB(0.12 * k, 0.14 * k, 0.185 * k); M.ceiling.emissive.setRGB(0.15 * k, 0.2 * k, 0.285 * k); [M.white, M.soft].forEach(m => m.emissive.setRGB(0.13 * k, 0.15 * k, 0.2 * k)); M.quilt.userData.day = k; }; paintLight(LIGHT[mode]); }
