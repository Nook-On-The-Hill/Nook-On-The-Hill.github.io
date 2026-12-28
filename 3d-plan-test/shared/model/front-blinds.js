// ---------- The blinds on the front windows, the front doors and the side door. Pale tan, always rolled up ----------
// Benj, 27 December: they fit neatly inside each frame and are hardly noticeable. None on the kitchen window or the top triangles
// Each one is a slim roll tucked under the top of its frame, on the room side of the glass. The door ones sit on the doors, so they swing with them
const frontBlinds = (() => { const T = THREE; M.blind = mat(0xA58C68);
  const DEEP = 0.034, IN = 0.022, made = [];
  // w: the clear width inside the frame, top: the underside of the frame, side: which way the room is, at: where the frame stands
  const roll = (w, top, side, at) => [[w, 0.036, DEEP, top - 0.018], [w - 0.012, 0.011, 0.014, top - 0.0415]].map(([a, h, d, y]) => new T.BoxGeometry(a, h, d).translate(0, y, side * IN).applyMatrix4(at));
  const stand = (x, z, turn, along) => new T.Matrix4().makeTranslation(x, 0, z).multiply(new T.Matrix4().makeRotationY(turn)).multiply(new T.Matrix4().makeTranslation(along, 0, 0));
  const put1 = (g, l) => { const P = [], N = [], I = []; l.forEach(q => { const n = P.length / 3; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); I.push(...Array.from(q.index.array, i => i + n)); q.dispose(); }); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setIndex(I); const o = new T.Mesh(b, M.blind); o.receiveShadow = true; o.raycast = () => {}; o.updateMatrix(); o.matrixAutoUpdate = false; g.add(o); made.push(o); };
  const low = [], high = []; [-1, 1].forEach(s => { low.push(...roll(0.47, F + 2.25, -1, stand(s * 1.38, 2.79, 0, 0)), ...roll(0.70, F + 2.21, -1, stand(s * 0.91, 2.93, s * DOOR_OPEN, -s * 0.45))); high.push(...roll(1.41, U + 1.78, -1, stand(s * 0.88, 2.79, 0, 0))); });
  put1(G.wL, low); put1(G.wU, high); put1(G.sL, roll(0.52, F + 1.93, 1, stand(1.975, -1.085, DOOR_OPEN - Math.PI / 2, 0.36)));
  return {made}; })();
