// ---------- The trees on the fence line, and a soft hint of the house next door so guests know they have neighbours ----------
// The house is only a hazy shape on purpose: no windows, doors or anything else that shows whose home it is. Keep it that way.
const nextDoorHouse = (() => {
  let q = 23; const f = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, tall = new THREE.Group(), kinds = [[], []], gum1 = [[], []], put = (l, x, z, y, r, h, c) => l.push([x, hill(x, z) + y, z, r, h, r, new THREE.Color(c).multiplyScalar(0.95 + f() * 0.16).getHex(), f() * 6.3]);
  scene.add(tall);
  // column-shaped trees, leafy to the ground: x, z, half width, height, colour
  [[14.4, -0.6, 1.15, 5.3, 0x64805A], [10.6, -6.9, 1.35, 4.6, 0x5E7A44], [17.6, 16, 0.75, 3.6, 0x8A6E3E], [19.2, 7.6, 0.8, 3.7, 0x86A08A], [21.6, 17.2, 0.7, 3.3, 0x8A6E3E], [11.4, -10.6, 1.1, 4.2, 0x5F8034], [7.6, -11.6, 0.85, 3.9, 0x5E7A44], [14.2, -13.4, 1.9, 4.6, 0x7F9A8E], [16.7, -10.3, 1.2, 3.4, 0x5F8034]].forEach(t => { const [x, z, r, h, c] = t, n = Math.max(3, Math.round(h / (r * 1.25))), step = h / (n + 0.35); for (let i = 0; i < n; i++) { const k = i / (n - 1), w = r * (0.86 + 0.24 * Math.sin(k * 2.6) - 0.42 * k * k); put(c === 0x8A6E3E ? [] : kinds[0], x + (f() - 0.5) * r * 0.24, z + (f() - 0.5) * r * 0.24, i * step - 0.05, w, step * 1.5, c); } bushes[0].push([x, 0, z, r * 0.85]); });
  // the two bronze ones are drawn in driveway.js, taller and wispier
  put(gum1[0], 10.3, -8.2, -0.05, 6.6, 7.4, 0xffffff); put(gum1[1], 12.9, -11.8, -0.05, 5.6, 6.2, 0xE6EDDA); bushes[0].push([10.3, 0, -8.2, 0.4], [12.9, 0, -11.8, 0.4]);
  many(tall, leafM, kinds[0], bushG[0], true); gum1.forEach((l, i) => many(tall, leafM, l, gumG[i ? 2 : 0], true));
  many(scene, leafM, youngOnes.map((t, i) => [t[0], hill(t[0], t[1]), t[1], t[2] * 1.25, t[2], t[2] * 1.25, t[3], i * 2.1]), youngG, true);
  // next door's own garden, on the far side of their driveway
  const yard = [[], []]; [[29.4, 0, 2.5, 3.9], [32.2, 3.4, 1.7, 2.6], [31, 6.6, 1.3, 2.3], [35.1, 0.9, 1.8, 2.4], [38.4, 2.2, 1.7, 2.7], [34.6, 5.2, 1.4, 2], [41.5, 0.4, 1.5, 2.3], [42.6, 4, 1.6, 2.5], [47, 1.4, 1.7, 2.2], [38, 7.2, 1.4, 1.9], [30.6, -4.6, 1.5, 2.4], [33.4, -3, 1.3, 2.1], [51, 3, 1.8, 2.4], [28.6, -9.2, 1.3, 2.2], [36.2, -1.6, 1.4, 2.2]].forEach((b, i) => put(yard[i % 3 === 2 ? 1 : 0], b[0], b[1], -0.05, b[2], b[3], [0x6F8450, 0x7E8C52, 0x8A9A84, 0x667C4C][i % 4])); yard.forEach((l, i) => many(scene, leafM, l, bushG[i], false));
  flat(theirDrive, M.drive, 0.05);
  // the house: one long, low shape with a hipped roof, a little darker than the haze. Faint copies around it blur its edges
  const g = new THREE.Group(), LN = 22, DP = 12.5, wall = 3.1, rise = 3.3, over = 0.9; g.position.set(47.5, hill(47.5, -12) - 0.2, -11.6); g.rotation.y = -0.2; scene.add(g);
  const roof = (l, d, h) => { const a = l / 2, b = d / 2, r = a - b * 0.95, p = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-r, h, 0], [r, h, 0]], s = new THREE.BufferGeometry(), ix = [3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5].flatMap(i => p[i]); s.setAttribute('position', new THREE.Float32BufferAttribute(ix, 3)); s.computeVertexNormals(); return s; };
  const soft = [[0, 1], [0.12, 0.42], [0.26, 0.26], [0.44, 0.15]]; soft.forEach(([e, o], i) => { const m = c => mat(c, i ? {transparent: true, opacity: o, depthWrite: false} : {}), w = new THREE.Mesh(new THREE.BoxGeometry(LN + e * 2, wall + 1.5 + e, DP + e * 2), m(0xA3A48C)), r = new THREE.Mesh(roof(LN + over * 2 + e * 2.4, DP + over * 2 + e * 2.4, rise + e), m(0x7F8A7C)); w.position.y = (wall + e) / 2 - 0.75; r.position.y = wall - e * 0.35; [w, r].forEach(k => { k.renderOrder = i; k.receiveShadow = false; k.raycast = () => {}; g.add(k); }); });
  // one warm glow after dark, low down and partly behind the shrubs, so it only peeks through
  const c = document.createElement('canvas'); c.width = c.height = 128; { const x = c.getContext('2d'), s = x.createRadialGradient(64, 64, 0, 64, 64, 64); s.addColorStop(0, 'rgba(255,206,140,1)'); s.addColorStop(0.22, 'rgba(255,186,112,.55)'); s.addColorStop(0.6, 'rgba(255,160,80,.13)'); s.addColorStop(1, 'rgba(255,150,70,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = s; x.fillRect(0, 0, 128, 128); }
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false})); lamp.position.set(34.6, hill(36, -9) + 3.3, -6.6); lamp.scale.set(4.6, 3, 1); lamp.raycast = () => {}; scene.add(lamp);
  { const was = paintLight; paintLight = p => { was(p); const k = Math.min(Math.max((1.1 - p.sun[0]) / 0.8, 0), 1); lamp.material.opacity = 0.75 * k; lamp.visible = k > 0; }; }
  // the tall trees step aside when you look back at the Nook from their side
  { const was = partTrees; partTrees = all => { was(all); const x = camera.position.x - HUB.x, z = camera.position.z - HUB.z; tall.visible = !!all || !!walk || !!zoomed || !(Math.hypot(x, z) > 11 && x > 5 && Math.abs(Math.atan2(z, x)) < 0.95); }; }
  return {g, tall, lamp};
})();
