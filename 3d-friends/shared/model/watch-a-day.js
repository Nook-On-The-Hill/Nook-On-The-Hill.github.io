// ===== Watch a day =====
// Dawn to stars in about 80 seconds, slowest from late afternoon into night (Benj, 2 January 2027), on the sun's real path for today. The weather stays fine. It ends back on the spring day.
const DAY_LEN = 40;
// When each bird visits, in seconds of play. The order follows the hours our own listener hears them most.
const VISITS = [['magpie', 0.5, 6], ['sulphur', 1.4, 9], ['galah', 4.5, 12.5], ['spinebill', 6.8, 13], ['fairywren', 9.5, 16], ['rosella', 12.5, 20.5], ['magpie', 15.5, 22.5]];
const MANY = {fairywren: 'Fairywrens', magpie: 'Magpies', sulphur: 'Cockatoos', galah: 'Galahs', rosella: 'Rosellas', spinebill: 'Spinebills'};
// Seconds of play against the clock: slow through sunrise and sunset, quick through the middle of the day
function dayPlan(now = new Date()) {
  const nk = new Date(now.toLocaleString('en-US', {timeZone: 'Australia/Melbourne'})), z = sunTimes(now), up = min12(z.up), dn = min12(z.dn), start = Math.floor(now / 6e4) * 6e4 - (nk.getHours() * 60 + nk.getMinutes()) * 6e4;
  const am = up + 42, pm = dn - 85, X = [0, 3.6, 9, 13, 17, 22, 26, 29, 33, DAY_LEN], Y = [up - 28, am, am + (pm - am) * 0.24, am + (pm - am) * 0.55, pm, dn - 27, dn + 7, dn + 15, dn + 27, dn + 118], d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i])), m = X.map((_, i) => i === 0 ? d[0] : i === X.length - 1 ? d[i - 1] : 2 / (1 / d[i - 1] + 1 / d[i]));
  return {start, up, dn, at(s) { let i = 0; while (i < X.length - 2 && s > X[i + 1]) i++; const h = X[i + 1] - X[i], t = lim((s - X[i]) / h, 0, 1), a = t * t * t, b = t * t; return (2 * a - 3 * b + 1) * Y[i] + (a - 2 * b + t) * h * m[i] + (3 * b - 2 * a) * Y[i + 1] + (a - b) * h * m[i + 1]; }};
}
// The camera's way: clockwise from the front, low over the pond, along the creek and up the path, round the campfire at sunset, over the sleeper bridge and into the bath
// [seconds, where it is (x, height above the ground, z), what it looks at (x, y, z), lens on a wide screen, lens on a phone]
const WAY = [
  [0, -1.2, 5.4, 30.5, -5, 4.4, 3, 38, 52], [3, -1.7, 5.2, 29.4, -5.2, 4.2, 3, 39, 53],
  [7.4, -7, 1.8, 19.4, -10.4, -0.1, 9.5, 54, 62], [10.4, -12.3, 1.75, 17, -8, 1.5, 4, 54, 64], [12.6, -15.2, 1.85, 13.4, -6, 2.1, 2.6, 52, 64],
  [15.6, -17.3, 1.8, 6.2, -4, 1.7, 3.4, 52, 64], [18, -21.2, 1.85, 3.2, -8, 1.7, 6, 52, 62], [20.2, -23.6, 1.9, -0.6, -9, 1.1, 8.4, 53, 62],
  [22.8, -23, 1.8, -3.1, -9, 0, 7, 54, 62], [25, -20.6, 1.65, -3.9, -13, -0.1, 3, 54, 64], [27, -17.2, 1.6, -2, -8, 1.1, 2.9, 53, 64],
  [29, -14.2, 1.6, -0.3, -6.4, 1.1, 3.8, 53, 64], [31.2, -10.9, 1.65, 1.5, -5.6, 1.1, 5, 54, 66], [33.4, -8.7, 1.7, 2.7, -4.7, 1.1, 5.8, 62, 72],
  [35.4, -7.35, 1.5, 3.55, -4.3, 1.2, 7, 70, 78], [36.6, -7.15, 1.38, 3.76, -4.2, 1.45, 7.4, 72, 78], [40, -7.13, 1.36, 3.78, -4.2, 3.3, 7.4, 72, 78]];
const smoothWay = WAY => { const T = WAY.map(w => w[0]), n = T.length, slope = WAY.map((w, i) => w.map((v, c) => { if (!i || i === n - 1) return 0; const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i]; return ((v - WAY[i - 1][c]) / h0 * h1 + (WAY[i + 1][c] - v) / h1 * h0) / (h0 + h1); }));
  return s => { let i = 0; while (i < n - 2 && s > T[i + 1]) i++; const h = T[i + 1] - T[i], t = lim((s - T[i]) / h, 0, 1), a = t * t * t, b = t * t; return WAY[i].map((v, c) => (2 * a - 3 * b + 1) * v + (a - 2 * b + t) * h * slope[i][c] + (3 * b - 2 * a) * WAY[i + 1][c] + (a - b) * h * slope[i + 1][c]); }; }, wayAt = smoothWay(WAY);
const tallS = () => stage.clientWidth < stage.clientHeight, UPV = V3(0, 1, 0);
function dayAim(cam, s) { const w = wayAt(s), k = tallS() ? 1 - step01(1.5, 7.4, s) : 0; cam.position.set(w[1] + 3.6 * k, w[2] + hill(w[1], w[3]) + 0.5 * k, w[3] + 3 * k); cam.fov = tallS() ? w[8] : w[7]; cam.near = s < 5 ? 0.5 : 0.1; cam.updateProjectionMatrix(); cam.up.copy(UPV); cam.lookAt(w[4] + 0.9 * k, w[5] - 0.4 * k, w[6]); return w; }
const clock = m => { m = Math.floor(((m % 1440) + 1440) % 1440); const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
const dayBar = el('dayBar'), dayGo = el('dayGo'), daySl = el('daySl'), PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 6v12M15.500 6v12"/></svg>';
// a short fade, so the light never jumps at either end
// If a second fade starts before the first has done its job, that job is done straight away. Dropping it would leave a moment half begun or half ended for good
function dayFade(then) { const f = el('dayFade'), first = dayFade.job; f.classList.add('on'); clearTimeout(dayFade.t); dayFade.job = null; if (first) try { first(); } catch (e) { setTimeout(() => { throw e; }); } dayFade.job = then; dayFade.t = setTimeout(() => { dayFade.job = null; try { then(); } finally { requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('on'))); } }, still ? 0 : 420); }
const opening = () => { const tall = stage.clientWidth < stage.clientHeight; return tall ? [V3(-7.5, 3.3, 22), V3(-2.2, 2.1, 2)] : [V3(-7, 3.6, 21.5), V3(-3.6, 3, 2)]; };
const daySwap = m => { setMode(m); fly = null; dayP = dayT = null; controls.enabled = !dayRun; };
const clearBirds = () => { flockA.forEach(offStage); if (birdSound) birdSound.pause(); };
function dayStart() { if (dayRun || dayStart.busy) return; dayStart.busy = true; closePanel(); dayFade(() => {
  dayStart.busy = false; if (wxOn) nookNow(false); leaveBird(true); if (walk) { walk = null; document.body.classList.remove('walking'); camera.near = 0.5; } if (view !== 'out') { homeP = opening()[0]; homeT = opening()[1]; setView('out'); } mineNow = true; daySwap('day'); mineNow = false; openSpot(-1);
  dayRun = {plan: dayPlan(), s: 0, on: !still, last: 0, lit: -1e9, yaw: 0, tip: 0, held: false}; controls.enabled = false; pend = pendItem = null; controls.autoRotate = false; clearBirds(); document.body.classList.add('daying'); dayMark(); dayPaint(); dayGo.focus({preventScroll: true}); }); }
// Leave the day. home is false when something else is about to set the light
function dayStop(home) { if (!dayRun) return; dayRun = null; document.body.classList.remove('daying'); clearBirds(); putBack(); fireK = 0; camera.near = 0.5; mineNow = true; daySwap('day'); mineNow = false; rules(); nowWords(); if (home !== false) { const [p, t] = opening(); camera.position.copy(p); controls.target.copy(t); controls.autoRotate = !still; } camera.fov = lens(); camera.updateProjectionMatrix(); }
let dayEnd = () => { if (!dayRun || dayRun.ending) return; dayRun.on = false; dayRun.ending = true; dayFade(() => dayStop()); };
function dayMark() { const on = dayRun && dayRun.on; dayGo.innerHTML = on ? PAUSE : PLAY; dayGo.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
function dayPlay(on) { const d = dayRun; if (!d || d.ending) return; if (on && d.s >= DAY_LEN) d.s = 0; d.on = on; dayMark(); }
function dayPaint() { const d = dayRun, min = d.plan.at(d.s), t = clock(min), here = VISITS.filter(v => d.s >= v[1] + 0.6 && d.s < v[2]).map(v => MANY[v[0]]).filter((n, i, l) => l.indexOf(n) === i).slice(-2);   // the two latest arrivals
  // every new shadow is a full redraw, so phones get fewer of them
  const wait = finger ? 85 : 30, now = performance.now(), hold = now - d.lit < wait, was = litTurn; paintSky(d.plan.start + min * 6e4, daySwap); if (hold && mode === d.mode) litTurn = was; else d.lit = now; d.mode = mode;
  daySl.value = d.s; daySl.style.setProperty('--v', d.s / DAY_LEN * 100 + '%'); if (d.txt !== t) { d.txt = t; el('dayT').textContent = t; daySl.setAttribute('aria-valuetext', t); }
  const say = min < d.plan.up - 12 ? 'First light' : here.length ? here.join(' and ') : min > d.plan.dn + 45 ? 'The birds are asleep' : min > d.plan.dn - 25 ? 'The birds go to roost' : ''; if (d.say !== say) { d.say = say; el('dayW').textContent = say; } }
// how fast the hours go by: an easy morning, then the evening takes its time
const dayPace = s => .6 - .2 * step01(14, 18, s) + .2 * step01(32, 35, s);
function dayStep(ms) { const d = dayRun; if (!d) return; const dt = lim((ms - d.last) / 1000, 0, 0.1); d.last = ms; if (d.on) { d.s = Math.min(d.s + dt * dayPace(d.s), DAY_LEN); d.hold = d.s >= DAY_LEN ? (d.hold || 0) + dt : 0; if (d.hold > 9.5) dayEnd(); }
  if (d.on && !d.held) { const k = Math.exp(-dt * 1.4); d.yaw *= k; d.tip *= k; } fly = null; fireK = step01(16, 18.5, d.s); dayPaint(); }
// the ride has the last word on the camera. Dragging turns your head, and it drifts back while the day plays
{ const was = birdLife; birdLife = ms => { dayStep(ms); was(ms); }; const b = stayOnBlock; stayOnBlock = () => { if (!dayRun) { b(); return; } const w = dayAim(camera, dayRun.s); controls.target.set(w[4], w[5], w[6]); camera.rotateOnWorldAxis(UPV, dayRun.yaw); camera.rotateX(dayRun.tip); camera.updateMatrixWorld(); }; }
// ---- the birds keep to the day's times, and fly faster so they fit in it
{ const r = rota, f = flyTo, l = land, o = depart, p1 = V3(0, 0, 0); let next = 0;
  // the perch that will be seen best over the next few seconds of the ride
  const eye = new THREE.PerspectiveCamera(), best = b => { const sc = b.perches.map((q, j) => flockA.some(z => z !== b && z.cast && z.perches[z.state === 'fly' ? z.to : z.at].p.distanceTo(q.p) < 0.9) ? -3 : j === b.at ? 0.1 : 0); [1.6, 2.8, 4.2].forEach(n => { eye.aspect = camera.aspect; dayAim(eye, Math.min(dayRun.s + n, DAY_LEN)); eye.updateMatrixWorld(); b.perches.forEach((q, j) => { p1.copy(q.p).project(eye); const far = q.p.distanceTo(eye.position); sc[j] += (p1.z < 1 && Math.abs(p1.x) < 0.88 && Math.abs(p1.y) < 0.75 ? 1 : 0) - Math.abs(lim(p1.x, -2, 2)) * 0.2 - far * 0.025 - (far < 2.2 ? 2 : 0); }); }); return sc.indexOf(Math.max(...sc)); };
  rota = (dt, night) => { if (!dayRun) { r(dt, night); return; } if (night) return; flockA.forEach(b => { const want = VISITS.some(v => v[0] === b.S.key && dayRun.s >= v[1] && dayRun.s < v[2]); if (want && !b.cast && !b.off) { b.at = best(b); b.cast = true; b.since = birdMs; b.wait = 0; } else if (!want && b.cast) { if (b.state === 'sit') depart(b); else if (b.state === 'away') b.cast = false; } }); };
  flyTo = (b, i, from) => { if (dayRun && !from && b.state === 'sit') { i = best(b); if (i === b.at) { b.wait = 2; return; } } f(b, i, from); if (dayRun) b.dur = lim(b.dur * 0.36, 1.1, 1.9); }; depart = b => { o(b); if (dayRun && b.off) b.dur = 2.6; };
  land = (b, i) => { l(b, i); if (!dayRun) return; b.wait = 3.5 + Math.random() * 3; if (hum && performance.now() > next) { next = performance.now() + 1500; p1.copy(b.g.position).project(camera); hum.callBird(b, lim(p1.x, -1, 1) * 0.6); } }; }
// ---- controls: tap the view to pause, drag to look around, slide to any time
{ const was = tapScene; tapScene = (x, y) => { if (dayRun) dayPlay(!dayRun.on); else was(x, y); }; }
{ const c = renderer.domElement; let who = null, X = 0, Y = 0; c.addEventListener('pointerdown', e => { if (dayRun && who === null) { who = e.pointerId; X = e.clientX; Y = e.clientY; dayRun.held = true; } });
  addEventListener('pointermove', e => { if (e.pointerId !== who || !dayRun) return; dayRun.yaw = lim(dayRun.yaw + (e.clientX - X) * 0.0042, -2.6, 2.6); dayRun.tip = lim(dayRun.tip + (e.clientY - Y) * 0.0034, -0.7, 0.9); X = e.clientX; Y = e.clientY; }); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, e => { if (e.pointerId === who) { who = null; if (dayRun) dayRun.held = false; } })); }
dayGo.onclick = () => dayPlay(!dayRun.on); el('dayX').onclick = dayEnd; daySl.max = DAY_LEN; daySl.oninput = () => { if (!dayRun || dayRun.ending) return; dayRun.s = +daySl.value; dayPlay(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && dayRun) dayEnd(); });
