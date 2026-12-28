// ===== See it built starts and ends on the lounge TV =====
// You are on the lounge sofa. The remote's button clicks down, the TV comes on showing the bare hill, and you glide into the picture until it is the timeline. Back from the last step pulls you out again, into the finished lounge.
// The lounge you see is the timeline's own last step, so the lounge and the timeline are never drawn together. The TV picture is copied from the real first step just before the lounge shows, so it fits every screen, both looks and nothing extra is downloaded.
const builtTv = (() => { const T = THREE, S = seeBuilt, B = builtStages, LAST = builtSteps.LAST, NEAR = .06, TVC = V3(-1.636, .985, 1.6), TW = .96, TH = .53, A = TW / TH, END = 40, ease5 = k => { k = lim(k, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); }, soft3 = (a, b, x) => { const k = lim((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  // seconds: the button goes down, the TV comes on, you look up, the glide in begins and ends
  const PRESS = .75, ON = .95, LOOK = [1.0, 2.2], IN = [2.7, 5.3], OUT = 2.6, HOLD = 1.5, REST = 1.8;   // REST is how long the TV shows for reduced motion
  let kit = null, st = null;   // st: ph, t, n

  // ---- the page: a remote drawn in ink takes the place of the two arrows
  const box = document.createElement('div'); box.id = 'tvR'; box.innerHTML = `<svg viewBox="0 0 196 62" aria-hidden="true" fill="none" stroke="#1c1a18" stroke-linecap="round" stroke-linejoin="round"><path d="M27 4.200Q98 2.400 170 4.400Q192.500 6 192.700 30.500Q192 56.500 168 57.600Q98 59.400 28 57.400Q4 56 3.600 31Q4.200 5.600 27 4.200Z" fill="#FFFAF0" stroke-width="1.700"/><path d="M29 6.200Q100 4.700 168.500 6.300Q190 8 190.600 30M8.500 47Q14 55.200 30 55.400Q98 57.200 166 55.500Q183 54.500 188 44" stroke-width=".8" opacity=".5"/><path d="M84 52.500L89 48M91 53L97 47.500M98.500 53L104.500 47.500M106 52.500L111 48" stroke-width="1" opacity=".4"/><circle class="tvLed" cx="98" cy="16.500" r="3.400" fill="#DFA31C" stroke-width="1"/><path d="M90 30.500Q98 29.300 106 30.600M92 36.500Q98 35.400 104 36.600" stroke-width="1.100" opacity=".55"/></svg>`;
  const css = document.createElement('style'); css.textContent = `#tvR{display:none}.tvOn #tvR{display:block;position:relative;width:196px;height:62px;margin:2px auto 0}#tvR>svg{position:absolute;inset:0;width:100%;height:100%}
    .tvOn #tvR .tdA{top:7px;bottom:auto;width:48px;height:48px;border-radius:50%;opacity:1;transition:transform .09s}.tvOn #tvR #tdL{left:14px}.tvOn #tvR #tdR{right:14px}
    .tvOn #tvR .tdA::before{content:"";position:absolute;inset:3px;border-radius:50%;border:1.600px solid #1c1a18;background:#F6EAD0;box-shadow:0 3px 0 -0.500px #1c1a18;transition:box-shadow .09s,background .09s}.tvOn #tvR .tdA svg{position:relative;width:23px;height:23px}
    .tvOn #tvR .tdA:disabled{opacity:1}.tvOn #tvR .tdA:disabled::before{opacity:.35;box-shadow:none}.tvOn #tvR .tdA:disabled svg{opacity:.28}
    .tvOn #tvR .tdA.down{transform:translateY(3px)}.tvOn #tvR .tdA.down::before{box-shadow:0 0 0 0 #1c1a18;background:#EBCB79}.tvLed{transition:fill .2s}#tvR.sent .tvLed{fill:#C2571A;transition:none}
    .tvOn #tvR .tdA:focus-visible{outline:3px solid #1c1a18;outline-offset:1px}
    .tvOn #tdD svg{-webkit-mask:linear-gradient(90deg,transparent 8px,#000 56px,#000 calc(100% - 56px),transparent calc(100% - 8px));mask:linear-gradient(90deg,transparent 8px,#000 56px,#000 calc(100% - 56px),transparent calc(100% - 8px))}
    .tvIn #td,.tvOut #td{opacity:0;visibility:hidden}.tvOn #td{transition:opacity .45s,visibility 0s}.tvIn #td{transition:none}
    #tvPic{position:absolute;left:0;top:0;z-index:1;display:none;transform-origin:0 0;pointer-events:none}.tvIn #tdV.cut{transition:none}
    @media (max-height:520px){.tvOn #td{grid-template-columns:minmax(0,5fr) minmax(0,5fr) 196px;column-gap:4px}.tvOn #tvR{grid-column:3;margin:0 calc(14px + env(safe-area-inset-right,0px)) 0 0;justify-self:end;width:182px;height:58px}.tvOn #tvR .tdA{top:5px}.tvOn #tdRow{margin:0}.tvOn #td.end.sells #tdRow{grid-column:2}.tvOn #td.end.sells #tvR{grid-row:1/3}.tvOn #td{grid-template-columns:minmax(0,5fr) minmax(0,4fr) 200px}}
    @media (prefers-reduced-motion:reduce){.tvOn #tvR .tdA,.tvOn #tvR .tdA::before,.tvOn #td{transition:none}}`; document.head.append(css); S.page.append(box);
  const row = document.getElementById('tdRow'), wear = on => { document.body.classList.toggle('tvOn', on); (on ? box : row).append(S.prev, S.next); };
  // the picture you glide into, exactly as the first step will be drawn
  const pic = document.createElement('canvas'), wideP = document.createElement('canvas'); pic.id = 'tvPic'; stage.append(pic);

  // ---- a soft click, made here. It follows the sound button
  function click(v = 1) { if (!soundOn || !hum || hum.ctx.state !== 'running') return; const c = hum.ctx, out = c.createGain(); out.gain.value = .5 * v; out.connect(hum.lv.master); setTimeout(() => out.disconnect(), 600);
    [[0, 1900, .5], [.055, 1250, .28]].forEach(([w, f, g]) => { const t = c.currentTime + .01 + w, n = Math.ceil(c.sampleRate * .03), b = c.createBuffer(1, n, c.sampleRate), D = b.getChannelData(0), s = c.createBufferSource(), q = c.createBiquadFilter(), e = c.createGain(); for (let i = 0; i < n; i++) D[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.3; e.gain.value = g; s.connect(q); q.connect(e); e.connect(out); s.start(t); }); }
  const press = b => { if (!document.body.classList.contains('tvOn') || b.disabled) return; b.classList.add('down'); box.classList.add('sent'); clearTimeout(b.up1); b.up1 = setTimeout(() => { b.classList.remove('down'); box.classList.remove('sent'); }, 170); click(); };
  [S.prev, S.next].forEach(b => b.addEventListener('click', () => press(b), true));   // before the step changes, so the last press still shows
  S.dial.addEventListener('keydown', e => { const to = {ArrowRight: S.next, ArrowUp: S.next, ArrowLeft: S.prev, ArrowDown: S.prev}[e.key]; if (to && S.run && !e.repeat) press(to); }, true);

  // ---- the TV picture, its glow and the plain remote on the sofa. Made the first time, and only in the scene while the lounge shows
  function make() { const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), r = x.createRadialGradient(64, 64, 10, 64, 64, 64); r.addColorStop(0, 'rgba(214,226,232,1)'); r.addColorStop(.45, 'rgba(190,208,220,.5)'); r.addColorStop(1, 'rgba(180,200,215,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = r; x.fillRect(0, 0, 128, 128);
    const tex = new T.CanvasTexture(wideP); tex.encoding = renderer.outputEncoding; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = T.LinearFilter; const face = new T.Mesh(new T.PlaneGeometry(TW, TH), new T.MeshBasicMaterial({map: tex})); face.position.copy(TVC); face.rotation.y = Math.PI / 2;
    const glow = new T.Mesh(new T.PlaneGeometry(1.95, 1.35), new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending})); glow.position.set(-1.682, TVC.y, TVC.z); glow.rotation.y = Math.PI / 2;
    const rem = new T.Group(), b = (w, h, d, m, X, Y, Z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(X, Y, Z); o.receiveShadow = true; rem.add(o); return o; }; b(.172, .016, .044, M.white, 0, 0, 0).castShadow = true; const but = b(.017, .008, .017, M.tv, -.062, .0105, 0); [[-.032, -.010], [-.032, .010], [-.010, -.010], [-.010, .010], [.012, -.010], [.012, .010]].forEach(q => b(.010, .004, .010, M.grey, q[0], .0095, q[1])); rem.position.set(.86, .705, 1.262); rem.rotation.y = .16;
    g.add(face, glow, rem); g.traverse(o => { o.raycast = () => {}; o.frustumCulled = false; }); kit = {g, tex, face, glow, rem, but}; }

  // ---- copying the picture. "mid" is what the screen shows, "wide" is the same view opened out to the shape of the TV, squeezed into the same canvas
  let want = null; const grab = (to, w, h) => { const s = renderer.domElement; to.width = w; to.height = h; const x = to.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, w, h); return x; };
  { const was = extras.over; extras.over = (...a) => { was(...a); if (!want) return; const k = want, c = renderer.domElement; want = null; if (k === 'mid') grab(pic, c.width, c.height); else { const x = grab(wideP, 1024, Math.round(1024 / A)); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .5; x.drawImage(wideP, 0, 0);   // the lounge's own light washes over it once more, so it starts a little richer
       camera.aspect = stage.clientWidth / stage.clientHeight; camera.updateProjectionMatrix(); if (kit) kit.tex.needsUpdate = true; } st.got = k; }; }
  const shape = () => stage.clientWidth / stage.clientHeight;
  // opens the lens to the shape of the TV, for one picture
  const open = () => { const a = shape(); if (a > A) camera.fov = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * a / A) * 180 / Math.PI; camera.aspect = A; camera.updateProjectionMatrix(); };

  // ---- where you are in the lounge: over the remote, up to the TV, then straight into the picture
  const P0 = V3(1.14, 1.36, 1.5), L0 = V3(.62, .66, 1.28), P1 = V3(1.12, 1.38, 1.56), L1 = V3(-1.64, .93, 1.6), at = V3(), to = V3(), q4 = V3();
  function pose(look, k) { const a = shape(), tall = tallS(), d = Math.min(TH / 2, TW / 2 / a) / Math.tan(END * Math.PI / 360), e = ease5(k); at.lerpVectors(P0, P1, look); to.lerpVectors(L0, L1, look); at.lerp(q4.set(TVC.x + d, TVC.y, TVC.z), e); to.lerp(TVC, ease5(k * 1.35)); camera.position.copy(at); camera.near = NEAR; camera.fov = (tall ? 64 : 50) + (END - (tall ? 64 : 50)) * e; if (camera.view && camera.view.enabled) camera.clearViewOffset(); camera.aspect = a; camera.updateProjectionMatrix(); camera.up.copy(UPV); camera.lookAt(to); camera.updateMatrixWorld(); controls.target.copy(to); }
  // lays the copied picture over the TV, corner for corner
  function lay(alpha) { if (alpha <= 0) { pic.style.display = 'none'; return; } const W = stage.clientWidth, H = stage.clientHeight, a = shape(), hw = Math.min(TW, TH * a) / 2, hh = Math.min(TH, TW / a) / 2, c = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([z, y]) => { q4.set(TVC.x, TVC.y + y * hh, TVC.z + z * hw).project(camera); return [(q4.x + 1) / 2 * W, (1 - q4.y) / 2 * H]; });
    const [p0, p1, p2, p3] = c, sx = p0[0] - p1[0] + p3[0] - p2[0], sy = p0[1] - p1[1] + p3[1] - p2[1], dx1 = p1[0] - p3[0], dy1 = p1[1] - p3[1], dx2 = p2[0] - p3[0], dy2 = p2[1] - p3[1], den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
    pic.style.cssText = `display:block;width:${W}px;height:${H}px;opacity:${alpha.toFixed(3)};transform:` + (alpha >= 1 && st.flat ? 'none' : `matrix3d(${[(p1[0] - p0[0] + g * p1[0]) / W, (p1[1] - p0[1] + g * p1[1]) / W, 0, g / W, (p2[0] - p0[0] + h * p2[0]) / H, (p2[1] - p0[1] + h * p2[1]) / H, 0, h / H, 0, 0, 1, 0, p0[0], p0[1], 0, 1].map(v => +v.toFixed(7)).join()})`); }
  const lit = (on, glow) => { kit.face.visible = on > .02; kit.face.material.color.setScalar(on); kit.glow.material.opacity = glow; kit.glow.visible = glow > .01; };
  const room = d => { if (!kit) make(); scene.add(kit.g); kit.g.updateMatrixWorld(true); d.s = LAST; B.go(LAST, performance.now()); renderer.shadowMap.needsUpdate = true; };
  const veil = on => { S.veil.classList.toggle('on', on); };
  const next = (ph, extra) => { Object.assign(st, {ph, t: 0, n: 0, got: null}, extra); };
  const tidy = () => { want = null; lay(0); pic.width = pic.height = 0; if (kit) { scene.remove(kit.g); } camera.aspect = shape(); camera.updateProjectionMatrix(); };

  const tv = {get busy() { return !!st && st.ph !== 'play'; },
    start(d) { d.tv = tv; wear(true); document.body.classList.add('tvIn'); S.veil.classList.add('cut', 'on'); S.measure(); st = {ph: 'copy', t: 0, n: 0, got: null, w: shape(), dir: 1, flat: false}; S.jump(0); S.x.focus({preventScroll: true}); },
    // true while the lounge has the screen, so the timeline waits
    step(ms, dt) { const d = S.run; if (!st || st.ph === 'play') return false; dt = Math.min(dt, .05); st.t += dt; st.n++;
      if (st.ph !== 'fade' && Math.abs(st.w - shape()) > .002) { if (st.dir < 0) { S.finish(); return true; } tv.arrive(d); return true; }   // the phone was turned: go straight on
      if (st.ph === 'copy') { if (!st.got && st.n > 3 && st.t > (st.dir > 0 ? .4 : 0)) want = 'mid'; else if (st.got === 'mid') want = 'wide'; else if (st.got === 'wide') { room(d); if (st.dir > 0) { lit(still ? 1 : 0, still ? .42 : 0); next('lounge'); } else { lit(1, .42); st.flat = true; next(still ? 'rest' : 'out'); } } if (st.n > 90) { if (st.dir > 0) tv.arrive(d); else S.finish(); } return true; }
      if (st.ph === 'lounge') { if (st.n === 4) { S.veil.classList.remove('cut'); veil(false); st.t = -.25; } if (st.n < 4) st.t = -.25; const t = st.t;
        if (still) { if (t > REST) { veil(true); if (t > REST + .32) tv.arrive(d); } return true; }
        const down = soft3(PRESS - .1, PRESS, t) - soft3(PRESS + .16, PRESS + .3, t); kit.but.position.y = .0105 - .0048 * down; kit.but.updateMatrixWorld(true); if (!st.hit && t >= PRESS) { st.hit = true; click(1.2); }
        const k = soft3(ON, ON + .5, t); lit(k, .42 * k * (1 - soft3(IN[0], IN[1] - .6, t))); if (t >= IN[1]) { st.flat = true; tv.arrive(d); } return true; }
      if (st.ph === 'out') { if (st.n === 3) { S.veil.classList.remove('cut'); veil(false); } if (st.n < 3) st.t = 0; if (st.t > OUT + HOLD) S.finish(); return true; }
      if (st.ph === 'rest') { if (st.n === 4) veil(false); if (st.t > HOLD + .5) S.finish(); return true; }
      if (st.ph === 'fade') { const go = st.n > 2 && st.t > .3; if (go && !st.go) { st.go = true; pic.style.transition = 'opacity .3s linear'; pic.style.opacity = 0; veil(false); st.at = st.t; } if (!st.go) { d.s = 0; B.go(0, ms); } else { document.body.classList.remove('tvIn'); if (st.t > st.at + .34) { tidy(); st.ph = 'play'; S.dial.focus({preventScroll: true}); } } return true; }
      return false; },
    // the picture fills the screen: behind it the lounge goes and the timeline begins
    arrive(d) { if (st.flat) lay(1); const kept = pic.style.display !== 'none' && st.flat; next('fade', {go: false}); want = null; if (kit) scene.remove(kit.g); camera.aspect = shape(); d.s = d.q = d.goal = 0; d.i = 0; B.go(0, performance.now()); renderer.shadowMap.needsUpdate = true; if (!kept) { lay(0); veil(true); } S.measure(); S.jump(0); },
    aim(d) { if (!st || st.ph === 'play' || st.ph === 'fade') return false; if (st.ph === 'copy') { if (want !== 'wide') return false; d.tv = null; S.aim(); d.tv = tv; open(); return true; }
      if (st.ph === 'lounge') { const t = still ? 0 : st.t, k = still ? 0 : lim((t - IN[0]) / (IN[1] - IN[0]), 0, 1); pose(still ? 1 : soft3(LOOK[0], LOOK[1], t), k); lay(soft3(.72, .97, k)); return true; }
      if (st.ph === 'out') { const k = 1 - lim(st.t / OUT, 0, 1); if (st.t > 0) st.flat = false; pose(1, k); lay(soft3(.72, .97, k)); return true; }
      if (st.ph === 'rest') { pose(1, 0); lay(0); return true; }
      return false; },
    // Back: from the last step you come out of the TV, from anywhere else you just leave
    leave() { const d = S.run; if (!d || d.ending || !st) return false; if (st.ph !== 'play') return false; if (d.goal !== LAST || d.i !== LAST) return false; d.s = LAST; d.way = null; S.jump(LAST); if (still) veil(true); next('copy', {dir: -1, w: shape(), flat: false}); document.body.classList.add('tvOut'); return true; },
    over() { st = null; document.body.classList.remove('tvIn', 'tvOut'); S.veil.classList.remove('cut', 'on'); tidy(); wear(false); }};
  // when a run ends, however it ends, everything is put back
  { const was = birdLife; birdLife = ms => { was(ms); if (st && !S.run) tv.over(); }; const h = showHouse; showHouse = () => { h(); if (st && S.run && st.ph !== 'play' && st.ph !== 'fade' && st.ph !== 'copy' && camera.near !== NEAR) { camera.near = NEAR; camera.updateProjectionMatrix(); } }; }

  // ---- tapping the TV starts it too, when you are downstairs: walking about, or in the Downstairs view, where the page itself never listens for taps
  { const ray = new T.Raycaster(), box3 = new T.Box3(V3(-1.68, TVC.y - TH / 2 - .03, TVC.z - TW / 2 - .02), V3(-1.62, TVC.y + TH / 2 + .03, TVC.z + TW / 2 + .02)), hit = V3(), c = renderer.domElement; let d = null, held = 0;
    const onTv = (x, y) => { if (!S.tv || S.run || zoomed || fly || panelOpen() || dayStart.busy || tourStart.busy || !(view === 'down' || walk)) return false; const r = c.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), camera); ray.far = 1e9; if (!ray.ray.intersectBox(box3, hit)) return false; const far = hit.distanceTo(camera.position); if (far > (walk ? 7 : 14)) return false; ray.far = far - .1; return !ray.intersectObjects([G.sL, G.nL, G.wL, G.eL].filter(q => q && q.visible), true).some(h => h.object.visible); };
    const tp = tapScene; tapScene = (x, y) => { if (onTv(x, y)) S.begin(); else tp(x, y); };
    c.addEventListener('pointerdown', e => { held++; d = held === 1 && e.button === 0 ? {x: e.clientX, y: e.clientY, t: performance.now()} : null; }); const up = e => { held = Math.max(0, held - 1); const q = d; d = null; if (q && e.type === 'pointerup' && view === 'down' && !walk && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 7 && performance.now() - q.t < 400 && onTv(e.clientX, e.clientY)) S.begin(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up); }
  S.tv = tv;
  return {tv, get st() { return st; }, get kit() { return kit; }}; })();
