// ---------- Short rests and a steady pace, on phones ----------
// An iPhone slows after about 18 seconds of heavy drawing. A second with nothing drawn starts that count again. So when nobody would notice, the breeze drops:
// everything eases to stillness over a second, the last picture stays on screen with nothing being drawn, then it all eases back.
// It rests behind any open card, menu or book for as long as it stays open. Resting while you simply stand still is a test switch.
// The pond's card waits until the fairywren has been down for its drink. Never while something is moving the view, in a moment, on the tour, or on a bird's own card. Any touch on the picture ends it straight away.
// Computers never use it. Test switches: ?rest=0 off, ?rest=1 behind cards, ?rest=2 behind cards and standing still. ?pace=a is 60 a second, then a steady 30 once the phone has slowed. ?pace=b is a steady 30 whenever you walk, ?pace=c a steady 30 all the time (what phones get: Benj's iPhone, 28 December, held it best, and 60 at the start only uses up its fast time). ?pace=0 leaves it alone
const rests = (() => { const ask = k => (new RegExp('[?&]' + k + '=([0-9abc])').exec(location.search) || [])[1], phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  const api = {kind: +(ask('rest') || (phone ? 1 : 0)), pace: ask('pace') || (phone ? 'c' : '0'), hold: 1000, every: 13000, cards: 0, standing: 0, still: false, slowed: false, speed: 1, log: [], drawn: 0, longest: 0}; if (!api.kind && api.pace === '0') return api;
  const EASE = 1000, QUIET = 1500, SETTLE = 700, now = performance.now.bind(performance), raw = f => requestAnimationFrame(f);
  // ---- the model's own clock. It runs slower while things ease to a stop and stands still during a rest, so nothing jumps afterwards
  let r0 = 0, v0 = 0, speed = 1; const clock = t => v0 + (Math.max(t, r0) - r0) * speed, set = (t, s) => { v0 = clock(t); r0 = Math.max(t, r0); speed = api.speed = s; }; performance.now = () => clock(now());
  // ---- when it may rest
  let touched = -1e9, seen = 0, why = '', phase = 0, at = 0, since = 0; const down = new Set(), eye = new THREE.Vector3(), aim = new THREE.Quaternion(); let stillAt = 0;
  const book = () => (typeof instantCamera !== 'undefined' && instantCamera.reading) || (typeof natureGuide !== 'undefined' && natureGuide.on) || (typeof hikesBook !== 'undefined' && hikesBook.on) || (typeof storyBook !== 'undefined' && storyBook.on) || (typeof flipbook !== 'undefined' && flipbook.on) || (typeof localMap !== 'undefined' && localMap.on), menus = ['menuList', 'viewList'], reading = () => panelOpen() || card.classList.contains('open') || book() || menus.some(i => { const m = document.getElementById(i); return m && !m.hidden && m.offsetWidth; }) || document.getElementById('big')?.classList.contains('open');
  const never = () => (typeof instantCamera !== 'undefined' && instantCamera.making) || (typeof pondFeet !== 'undefined' && pondFeet.sit && !pondFeet.sit.seen) || fly || zoomed || dayRun || tourRun || dayStart.busy || tourStart.busy || document.hidden, wake = () => { const t = touched = now(); if (phase === 2) note(t); if (phase === 1 || phase === 2) { const k = phase === 2 ? 0 : 1 - Math.min(1, (t - at) / EASE); back = down.size ? 300 : EASE; phase = 3; at = t - back * k; } else if (phase === 3 && down.size && back !== 300) { at = t - (t - at) / back * 300; back = 300; } }; let back = EASE;
  const end = t => { if (phase === 2) note(t); phase = 0; since = t; set(t, 1); };
  const note = t => { const s = t - at; api.log.push([why, Math.round(s)]); if (s >= api.hold) { api[why]++; api.slowed = false; slow = 0; begun = t; } };
  // a touch on the picture, or a press on anything, ends the rest. Reading and scrolling a card doesn't
  addEventListener('pointerdown', e => { if (e.target === renderer.domElement || !(e.target instanceof Element) || !e.target.closest('#sheet,#card,.sheet,.card')) { down.add(e.pointerId); wake(); } }, true); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, e => { if (down.delete(e.pointerId)) touched = now(); }, true));
  ['click', 'keydown', 'wheel', 'input', 'change'].forEach(k => addEventListener(k, e => { if (k !== 'wheel' || e.target === renderer.domElement) wake(); }, {capture: true, passive: true})); ['resize', 'pageshow', 'orientationchange'].forEach(k => addEventListener(k, wake)); document.addEventListener('visibilitychange', wake);
  // ---- a steady pace. Slowed means almost two seconds in a row under about 45 a second, so one hitch never sets it off
  let slow = 0, sum = 0, n = 0, begun = 0, last = 0, drawn = 0, first = 0; const lock = () => api.pace === 'c' || api.pace === 'b' ? api.pace === 'c' || !!walk : api.pace === 'a' && api.slowed;
  const count = d => { if (api.pace !== 'a' || api.slowed || d > 250 || last - first < 5000 || phase) { sum = n = 0; return; } sum += d; n++; if (sum < 600) return; slow = sum / n > 22 ? slow + 1 : 0; sum = n = 0; if (slow > 2) { api.slowed = true; slow = 0; } };
  // sharpness only comes down if a steady 30 can't be held, so the two never pull against each other. Under about 28 a second counts as not held
  { const was = ease; let q = 0, l = 0; ease = () => { const d = last - l; l = last; if (api.pace === '0') return was(last); q += d > 250 ? d : d * (lock() ? .6 : .52); was(q); }; }
  // the slow turn on opening eases to a stop too
  { const was = controls.update; controls.update = function () { const a = controls.autoRotateSpeed; if (speed < 1) controls.autoRotateSpeed = a * speed; const r = was.apply(controls, arguments); controls.autoRotateSpeed = a; return r; }; }
  const draw = frame; frame = ms => { const t = Math.max(ms || 0, 0) || now(); if (!first) first = since = begun = t;
    if (phase === 2) { if (never()) end(t); else if (why === 'cards' ? reading() : t - at < api.hold) { raw(frame); return; } else { note(t); phase = 3; back = EASE; at = t; } }
    if (lock() && t - drawn < 1000 / 30 - 6) { raw(frame); return; }
    const d = t - last; last = t; drawn = t; api.drawn++; count(d);
    if (phase === 1) { const k = (t - at) / EASE; if (never()) end(t); else if (why === 'cards' && !reading() || why === 'standing' && reading()) { phase = 3; back = EASE; at = t - EASE * (1 - k); } else if (k >= 1) { set(t, 0); phase = 2; at = t; api.longest = Math.max(api.longest, t - begun); } else set(t, 1 - k * k * (3 - 2 * k)); }
    if (phase === 3) { const k = (t - at) / back; if (k >= 1 || never()) { phase = 0; since = t; set(t, 1); } else set(t, k * k * (3 - 2 * k)); }
    if (api.still !== (phase === 2)) { api.still = phase === 2; document.body.classList.toggle('resting', api.still); } if (window.__still) return;
    draw(clock(t));
    if (!phase) { const turning = controls.autoRotate && !walk; if (never() || down.size || !turning && (eye.distanceToSquared(camera.position) > 1e-7 || Math.abs(aim.dot(camera.quaternion)) < 1 - 1e-9)) stillAt = t; eye.copy(camera.position); aim.copy(camera.quaternion);
      const quiet = t - Math.max(stillAt, touched), up = !document.getElementById('load'), calm = up && quiet > QUIET; if (up && quiet > SETTLE && api.kind && reading()) { why = 'cards'; phase = 1; at = t; } else if (calm && api.kind > 1 && !turning && t - since > api.every) { why = 'standing'; phase = 1; at = t; } } };
  api.snap = () => draw(clock(now()));   // one picture right now, for back-again.js, which holds the loop still while it asks
  api.now = now; api.reading = reading; return api; })();
