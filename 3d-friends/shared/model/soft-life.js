// TEST ONLY: signs of life and slower movement (switches in soft-test.js)
// ---- Signs of life: a warm mug on the creekside bench, an open book lying face down on the lounge sofa's seat, and a thread of smoke when the campfire burns in Watch a day
// Nothing is made until the switch is first turned on. Nothing here can be tapped, and the mug and book step out of the way while a moment, the tour or Watch a day is playing
{ const T = THREE, no = o => { o.raycast = () => {}; return o; }; let kit = null, on = false;
  const list = () => ({p: [], c: [], i: []});
  // adds a shape, moved into place and painted one colour, or painted point by point
  const put1 = (to, g, m, paint) => { const P = g.attributes.position, v = V3(), at = to.p.length / 3, c = new T.Color(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); c.set(typeof paint === 'function' ? paint(v) : paint); if (m) v.applyMatrix4(m); to.p.push(v.x, v.y, v.z); to.c.push(c.r, c.g, c.b); } const I = g.index; for (let i = 0; i < (I ? I.count : P.count); i++) to.i.push(at + (I ? I.getX(i) : i)); };
  const shape = l => { const g = new T.BufferGeometry(), n = l.p.length / 3; g.setAttribute('position', new T.Float32BufferAttribute(l.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(l.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(l.i); g.computeVertexNormals(); return g; };
  const at = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z);

  function make() { kit = {};
    // ---- the mug, on the bench. The Nook's own, with tea in it
    { const west = .49, tx = -19.5 - Math.sin(west) * 1.65, tz = -.15 - Math.cos(west) * 1.65, k = .34, x = tx + Math.cos(west) * k, z = tz - Math.sin(west) * k, l = list();
      crockery.parts.mug().forEach(([g, c]) => put1(l, g, null, c)); put1(l, new T.CylinderGeometry(.038, .038, .002, 24), at(0, .068, 0), 0x7A4A28);
      const m = no(new T.Mesh(shape(l), new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide}))); m.position.set(x, hill(tx, tz) + .6055, z); m.rotation.y = 2.4; m.receiveShadow = true; m.visible = false; scene.add(m); kit.mug = m; }
    // ---- the book: two covers and the pages inside each, lying face down on the seat, on the throw, clear of the cushion and the TV remote. It takes the same light as the hamper on the table
    { const l = list(), top = new T.Matrix4().setPosition(.95, F + .463, 2.02), H = .20, WD = .128, tilt = .34, up = .0435; top.multiply(at(0, 0, 0, 0, .5, 0));
      [-1, 1].forEach(s => { const half = top.clone().multiply(at(0, up, 0, 0, 0, -s * tilt)); put1(l, new T.BoxGeometry(WD, .0022, H), half.clone().multiply(at(s * WD / 2, .0105, 0)), 0x34617E); put1(l, new T.BoxGeometry(WD - .006, .0095, H - .008), half.clone().multiply(at(s * (WD - .006) / 2, .0047, 0)), 0xEFE6D2); });
      put1(l, new T.CylinderGeometry(.0065, .0065, H, 10, 1), top.clone().multiply(at(0, up + .0055, 0, Math.PI / 2, 0, 0)), 0x2D5670);
      const soft = typeof nestSoft !== 'undefined' && nestSoft, m = no(new T.Mesh(shape(l), soft ? new T.ShaderMaterial({uniforms: soft.uni, defines: {KIND: '0.'}, vertexShader: soft.food.vs, fragmentShader: soft.food.fs, side: T.DoubleSide, fog: false}) : new T.MeshLambertMaterial({vertexColors: true}))); m.receiveShadow = true; m.visible = false; D.add(m); kit.book = m; }
    // ---- steam and smoke: the same soft puff as the bath, so no new kind of drawing
    { const bath = bathLight.parent.children.find(o => o.isSprite && o.material.map && o.material.map.isDataTexture), puff = bath && bath.material.map, one = (n, order) => !puff ? [] : Array.from({length: n}, (_, i) => { const s = no(extras.flame.sprite(scene, puff, {rotation: i * 1.7})); s.renderOrder = order; s.visible = false; return {s, at: i / n, i}; }); kit.steam = one(4, 2); kit.smoke = one(8, 2); kit.bowl = V3(-19.5, hill(-19.5, -.15) + .42, -.15); } }

  const busy = () => !!(littleMoments.run || dayRun || tourRun || bathRun || dayStart.busy || tourStart.busy || wakeUp.run || teaWalk.run || lightFire.run || binos.up || [rainyDay, picnic, pondFeet, sunshower, skylight, stargazing, reviewStars, seeBuilt].some(m => m && m.run));
  let t = 0, last = 0; const away = q => { q.s.visible = false; };
  function tick() { const now = performance.now() / 1000; t += still ? 0 : Math.min(now - last, .1); last = now; const free = on && !busy(), near = free ? camera.position.distanceTo(kit.mug.position) : 99, wet = wx.rain > .08; kit.book.visible = free; kit.mug.visible = free && !wet && near < 24;
    const breeze = Math.min(wx.wind, 1.2), dark = mode === 'day' ? 0 : mode === 'dusk' ? .5 : 1, warm = kit.mug.visible && near < 11 ? 1 - step01(8, 11, near) : 0; if (mode === 'night') kit.mug.material.emissive.setRGB(.035, .06, .13); else kit.mug.material.emissive.setRGB(0, 0, 0);   // a little of the night's blue, so it isn't a black shape
    kit.steam.forEach(q => { if (!warm) return away(q); const k = still ? .2 + q.at * .7 : (q.at + t * .19) % 1, p = kit.mug.position; q.s.visible = true; q.s.position.set(p.x + .012 * Math.sin(t * .9 + q.i * 2) + .07 * breeze * k * k, p.y + .10 + .19 * k, p.z + .012 * Math.cos(t * .7 + q.i * 3)); q.s.scale.set(.05 + .06 * k, .09 + .09 * k, 1); q.s.material.rotation = q.i * 1.7 + (still ? 0 : t * (q.i % 2 ? .12 : -.15)); q.s.material.opacity = .34 * warm * Math.sin(Math.PI * Math.pow(k, .7)); q.s.material.color.setRGB(.86 - .30 * dark, .85 - .29 * dark, .85 - .24 * dark); });
    // only while the campfire itself is drawn burning, and never in the rain
    const lit = on && !wet && !lightFire.run ? fireK : 0, b = kit.bowl; kit.smoke.forEach(q => { if (!lit) return away(q); const k = still ? q.at : (q.at + t * .075) % 1; q.s.visible = true; q.s.position.set(b.x + .05 * Math.sin(t * .5 + k * 5) * (1 + 2 * k) + (.25 + .7 * breeze) * k * k, b.y + .02 + 2.6 * k, b.z + .06 * Math.sin(t * .37 + k * 4 + 1) * (1 + 2 * k)); q.s.scale.set(.15 + .44 * k, .50 + .55 * k, 1); q.s.material.rotation = .25 * Math.sin(q.i * 2.1 + t * .2); q.s.material.opacity = .46 * lit * Math.pow(Math.sin(Math.PI * Math.pow(k, .55)), 1.2); q.s.material.color.setRGB(.88 - .34 * dark, .87 - .34 * dark, .90 - .32 * dark); }); }
  if (softTest.asked) { const was = extras.lamps; extras.lamps = () => { was(); if (kit) tick(); }; softTest.when('life', v => { on = v; if (v && !kit) make(); if (kit) tick(); }); window.softLife = {get kit() { return kit; }, busy, tick}; }
}

// ---- Slower movement: the camera glides for 1.3 seconds with a softer start and stop, and the dots breathe about once every five seconds
// Cards, buttons, menus and the red emergency button keep their own speed. Moments steer the camera themselves, so they aren't touched. With reduced motion, nothing here moves
if (softTest.asked) { let on = false; const LONG = 1300, css = document.createElement('style');
  css.textContent = `@keyframes softBreath{0%,100%{transform:scale(.97)}45%{transform:scale(1.16)}}@media (prefers-reduced-motion:no-preference){.softSlow .dot::before{animation:softBreath var(--bs,5s) ease-in-out var(--bd,0s) infinite}.softSlow .dot.on::before,.softSlow .dot:active::before{animation:none}.softSlow.resting .dot::before{animation-play-state:paused}}`; document.head.append(css);
  spots.forEach((s, i) => { s.el.style.setProperty('--bd', (-(i * .618 % 1) * 5).toFixed(2) + 's'); s.el.style.setProperty('--bs', (4.7 + (i * .37 % 1) * .6).toFixed(2) + 's'); });
  // the glide has its own ease. This bends its clock, so what comes out is a slower one that starts and stops at nothing. Flights with their own length, to a bird and back, keep it
  const was = glide; glide = ms => { if (!on || still || !fly || fly.bird || (fly.ms && fly.ms !== LONG)) return was(ms); fly.ms = LONG; if (fly.at === null) fly.at = ms; const u = lim((ms - fly.at) / LONG, 0, 1), y = u * u * u * (u * (u * 6 - 15) + 10); was(u >= 1 ? fly.at + LONG : fly.at + LONG * lim(.5 - Math.sin(Math.asin(1 - 2 * y) / 3), 0, .9999)); };
  softTest.when('slow', v => { on = v; document.body.classList.toggle('softSlow', v); }); }
