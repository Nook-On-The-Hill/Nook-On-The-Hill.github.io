// ---------- Higher detail, or the lighter view: the line in the Menu, and the watch on how smoothly it runs ----------
// Every number and rule is in shared/detail-rules.js. This part does the timing, saves the answer on this device, and adds the one line to the Menu. Nothing is sent anywhere, and the page never reloads unless the visitor taps that line.
// On the everyday look, a phone is timed while someone moves about. If it runs with plenty to spare, "Higher detail" turns up in the Menu. Nothing else changes.
// On higher detail, a device that can't keep up gives up its sharpness, soft shading and close grain at once, and opens light next time.
const detailChoice = (() => { const D = window.NOOK_DETAIL, R = window.NOOK_RULES; if (!D) return null;
  const d = D.device, asked = !!d.asked, high = typeof real !== 'undefined' && !!real, small = d.touch || !d.fine, now = () => typeof rests !== 'undefined' && rests.now ? rests.now() : performance.now(), steady = () => typeof rests !== 'undefined' && rests.pace !== '0', resting = () => typeof rests !== 'undefined' && (rests.still || rests.speed < 1);
  const looks = typeof film !== 'undefined' && film ? film : null; d.webgl2 = renderer.capabilities.isWebGL2;
  if (!small && !high) { const c = d.chip(); d.soft = c === null || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(c); }
  // ---- the line in the Menu. It goes in just before the way out
  const menu = el('menuList'), line = document.createElement('button'), say = () => { const t = lost ? '' : D.offer(d, D.load(), high, Date.now()); line.textContent = t; line.hidden = !t; }; let lost = false;
  line.type = 'button'; line.id = 'menuDetail'; line.hidden = true; { const st = document.createElement('style'); st.textContent = '#menuList #menuDetail[hidden]{display:none!important}'; document.head.append(st); }
  line.onclick = () => { const s = D.load(); s.choice = high ? 'light' : 'high'; s.at = Date.now(); if (!high) { delete s.fell; delete s.fellAt; } D.save(s); D.opening(0); left = true; const u = new URL(location.href); u.searchParams.delete('real'); if (u.href !== location.href) location.replace(u.href); else location.reload(); };
  if (menu) { const out = el('menuExit'); if (out && out.parentNode === menu) menu.insertBefore(line, out); else menu.append(line); el('menuB').addEventListener('click', say, true); say(); }
  // said once, as soon as no card or page is lying over that spot
  const tell = t => { const m = el('shareMsg'), g = el('gdLook'); if (!m) return; if (document.hidden || (g && g.offsetWidth) || panelOpen() || card.classList.contains('open')) { setTimeout(() => tell(t), 500); return; } m.textContent = t; m.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => m.classList.remove('on'), 5000); };

  // ---- couldn't keep up. A device told what to do in the address still eases off, but saves nothing
  let done = false, left = false; const fall = why => { if (done || !high) return; done = true; if (why !== 'context') { if (looks) looks.ease(); if (real) real.lite = true; } if (asked) return; const s = D.load(), n = D.fell(s, why, small, Date.now()); D.opening(0); if (n === s) return; if (told.length) n.pace = told; D.save(n); say(); tell('Switched to a lighter view for next time'); }, told = [];
  renderer.domElement.addEventListener('webglcontextlost', () => { lost = true; fall('context'); say(); });
  // a page that stops in its first half minute leaves its mark behind, and the next visit opens light. Someone simply leaving wipes it, as long as it was keeping up. On a phone it must have finished opening as well
  const began = now(); let opened = 0, fine = true; if (!high) D.opening(0); if (high && !asked) { const wipe = () => { if ((opened || !small) && fine && !lost) D.opening(0); }; addEventListener('pagehide', wipe); document.addEventListener('visibilitychange', () => { if (document.hidden) wipe(); else if (!done && !left && now() - began < R.early * 1000) D.opening(Date.now()); }); setTimeout(() => D.opening(0), R.early * 1000); }

  // ---- the timing. able: every time the screen was ready for a picture. shown: every time one was drawn (phones hold a steady 30, so these differ)
  let last = 0, quietTo = Infinity, sec = 0, able = 0, shown = 0; const secs = [], eye = new THREE.Vector3(), aim = new THREE.Quaternion(); let hand = -1e9;
  // what a phone has shown so far, in the last minute and a half of moving
  const seen = {gaps: [], work: [], total: 0}; let room = null, tries = 0, trial = null;
  ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(k => addEventListener(k, e => { if (k !== 'pointermove' || e.buttons || e.pointerType === 'touch') hand = now(); }, {capture: true, passive: true}));
  const loading = () => dayStart.busy || (typeof tourStart !== 'undefined' && tourStart.busy) || document.body.classList.contains('paging') || !!momentPage.starting() || !shadersFirst.ready;
  const slowTenth = l => { const a = l.slice().sort((x, y) => y - x), n = Math.max(1, Math.round(a.length / 10)); return 1000 / (a.slice(0, n).reduce((x, y) => x + y, 0) / n); }, mean = l => l.reduce((x, y) => x + y, 0) / Math.max(l.length, 1);
  const stats = () => ({seconds: seen.total / 1000, average: 1000 / mean(seen.gaps), slowest: slowTenth(seen.gaps), work: mean(seen.work), sharp: !!looks && looks.sharp, light: pace.light, room});
  const endTrial = ok => { looks.twice = false; trial = null; if (ok) room = true; else if (tries >= R.tries) room = false; else { seen.gaps.length = seen.work.length = 0; seen.total = 0; } };
  function earn(t, gap, drew, took) { if (!small || asked || lost || !looks || !d.webgl2 || room === false || seen.over) return; const moved = eye.distanceToSquared(camera.position) > 1e-8 || Math.abs(aim.dot(camera.quaternion)) < 1 - 1e-10; eye.copy(camera.position); aim.copy(camera.quaternion);
    if (!moved || (t - hand > 4000 && !walk) || t - opened < R.skip * 1000) { if (trial && t - trial.from > 4000) { tries--; looks.twice = false; trial = null; } return; }
    if (trial) { trial.gaps.push(gap); trial.total += gap; if (gap > 120) return endTrial(false); if (trial.total >= R.trial * 1000) endTrial(1000 / mean(trial.gaps) >= R.average && slowTenth(trial.gaps) >= R.slowest); }
    else { seen.gaps.push(gap); seen.total += gap; if (drew) seen.work.push(took); while (seen.total > R.watch * 1500) seen.total -= seen.gaps.shift(); if (seen.work.length > 3000) seen.work.shift(); if (seen.total < R.watch * 1000 || seen.gaps.length % 60) return; }
    const p = stats(), say1 = D.earned(p); if (say1 === 'try the trial' && !trial) { tries++; trial = {gaps: [], total: 0, from: t}; looks.twice = true; return; } if (say1 === 'was softened' || room === false) { seen.over = true; if (D.load().earned) { const s = D.load(); delete s.earned; D.save(s); } return; }
    if (say1 === 'yes') { seen.over = true; const s = D.load(); s.earned = Date.now(); s.pace = [p.average, p.slowest, p.work].map(v => Math.round(v * 10) / 10); D.save(s); say(); } }
  // higher detail: a note of each second, and the rules look at the last few
  function watch(t, gap, drew) { if (done || !high) return; if (looks && looks.calm) { sec = able = shown = 0; secs.length = 0; return; }   // the still picture looks after its own pace
     able++; if (drew) shown++; sec += gap; if (sec < 1000) return; const q = {able: able * 1000 / sec, shown: shown * 1000 / sec, low: !!looks && looks.lowest}; sec = able = shown = 0; secs.push(q); if (secs.length > 8) secs.shift(); told.push(Math.round(q.shown)); if (told.length > 8) told.shift(); fine = q.shown >= R.crawl; const why = D.falls(secs); if (why) fall(why); }
  const wasFrame = frame; let drawn0 = 0; frame = ms => { const t = now(); wasFrame(ms); const took = now() - t, drew = steady() ? rests.drawn !== drawn0 : true; if (steady()) drawn0 = rests.drawn; const gap = t - last; last = t;
    if (!opened && !document.getElementById('load')) { opened = t; quietTo = t + R.settle * 1000; }
    // nothing counts while the page is hidden, resting behind a card, or getting a moment ready
    if (document.hidden || resting() || gap <= 0) { sec = able = shown = 0; secs.length = 0; quietTo = Math.max(quietTo, t + 1500); return; } if (loading()) { quietTo = Math.max(quietTo, t + (high ? 2000 : 1000)); if (trial) { tries--; looks.twice = false; trial = null; } } if (t < quietTo) { sec = able = shown = 0; secs.length = 0; return; }
    if (high) watch(t, gap, drew); else earn(t, gap, drew, took); };
  return {high, line, stats, seen, secs, fall, get room() { return room; }, get tries() { return tries; }}; })();
