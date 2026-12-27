// ===== TEST: four candles in glass jars: kitchen, lounge, bathroom and The Nest =====
// They burn from dusk to first light, like the one by the bath, and warm whatever is around them
const jars = !nestSoft ? null : (() => { const T = THREE, F0 = extras.flame, g = new T.Group();
  // where each stands (its foot) and how far its light reaches
  const AT = [['kitchen', 0.13, 1.14, -0.82, 1.9], ['lounge', 1.64, 1.405, 1.70, 2.1], ['bathroom', -1.34, 1.09, -1.96, 1.9], ['nest', -1.48, 4.08, 0.05, 2.2]];
  const wax = new T.MeshBasicMaterial({vertexColors: true}), glass = new T.MeshPhongMaterial({color: 0xF3E6D2, transparent: true, opacity: 0.2, shininess: 90, depthWrite: false, side: T.DoubleSide}), rim = new T.MeshBasicMaterial({color: 0xfff6e6, transparent: true, opacity: 0.5, depthWrite: false}), wick = new T.MeshBasicMaterial({color: 0x2b211b});
  // the wax is brightest near the flame
  const waxG = new T.CylinderGeometry(0.0385, 0.0375, 0.056, 22, 5); { const p = waxG.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + 0.028) / 0.056, top = 0.72 + 0.28 * k * k; c.push(top, top, top); } waxG.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  const dayC = new T.Color(0xD9CBB2), litC = new T.Color(0xFFC978);
  const list = AT.map(([name, x, y, z, r], i) => { const j = new T.Group(), m = (geo, mat, h) => { const o = new T.Mesh(geo, mat); o.position.y = h; o.raycast = () => {}; j.add(o); return o; }; j.position.set(x, y, z);
    m(waxG, wax, 0.034); m(new T.CylinderGeometry(0.0022, 0.0022, 0.014, 6), wick, 0.068); m(new T.CylinderGeometry(0.0445, 0.0425, 0.104, 26, 1, true), glass, 0.053).renderOrder = 2; m(new T.CylinderGeometry(0.0425, 0.0425, 0.005, 26), glass, 0.0028); const e = m(new T.TorusGeometry(0.0445, 0.0016, 6, 28), rim, 0.105); e.rotation.x = Math.PI / 2; e.renderOrder = 2;
    const lick = F0.sprite(j, F0.flameT, F0.ADD); lick.center.set(0.5, 0.1); lick.position.y = 0.068; lick.renderOrder = 3; lick.raycast = () => {}; const glow = F0.sprite(j, M.halo.map, F0.ADD); glow.material.color.set(0xffb05a); glow.renderOrder = 3; glow.raycast = () => {};
    (name === 'nest' ? G.loft : g).add(j); if (name === 'nest') { G.loft.updateMatrixWorld(true); G.loft.worldToLocal(j.position); } return {name, j, lick, glow, p: i * 2.6 + 0.7, home: V3(0, 0.088, 0), at: V3(x, y + 0.1, z), r}; }); scene.add(g);
  const U = nestSoft.uni; list.forEach((q, i) => U.cp.value[i].set(q.at.x, q.at.y, q.at.z, q.r)); let k = 0, t = 0, last = 0, on = true; const w = V3(0, 0, 0);
  const was = extras.lamps; extras.lamps = () => { was(); const now = performance.now() / 1000, dt = Math.min(now - last, 0.1); last = now; t += dt; const want = on && LIGHT[mode].bath > 0.05 ? (mode === 'night' ? 1 : 0.75) : 0; k += (want - k) * (still ? 1 : Math.min(dt * 1.8, 1)); if (Math.abs(k - want) < 0.004) k = want; wax.color.copy(dayC).lerp(litC, Math.min(k * 1.2, 1)); 
    list.forEach((q, i) => { const f = F0.waver(t * 0.9, q.p); U.ck.value[i] = k * f; q.lick.visible = q.glow.visible = k > 0; if (!k) return; q.lick.material.opacity = Math.min(k * 1.3, 1); q.lick.scale.set(0.034 * (1.1 - 0.12 * f), 0.066 * (0.4 + 0.65 * f), 1); q.lick.material.rotation = still ? 0 : 0.035 * Math.sin(t * 1.7 + q.p);
      w.copy(camera.position); q.j.worldToLocal(w); q.glow.position.copy(q.home).add(w.sub(q.home).setLength(Math.min(0.09, w.length() * 0.5))); q.glow.scale.setScalar(0.42 * (0.85 + 0.17 * f)); q.glow.material.opacity = 0.42 * k * f; }); };
  return {list, show: v => { on = v; g.visible = v; list[3].j.visible = v; }}; })();
