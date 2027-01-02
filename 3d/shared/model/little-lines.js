// ===== A line when it is useful =====
// The help cards used to explain everything at once. Now there is one card, and the rest is said in a few words at the moment it helps (Benj, 1 Jan 2027).
// One line at a time, never over a card, a page, a moment or the tour. Each is said once a visit, and not at all to someone who has already done it
const littleLines = (() => { let box = null, off = 0, up = null, since = 0, last = performance.now(), gap = 0, inside = false, sun = 0, knows = false; try { knows = !!localStorage.getItem('nookSun'); } catch (e) {} const said = new Set(), real = () => Performance.prototype.now.call(performance);
  const BUSY = ['guiding', 'reading', 'paging', 'pivoted', 'birding', 'showing', 'paneled', 'walking', 'touring', 'daying', 'reviewing', 'posted'];
  const free = () => !document.hidden && !document.querySelector('#tdChip.on') && !walk && !zoomed && !fly && !panelOpen() && !tourRun && !dayRun && !dayStart.busy && !tourStart.busy && controls.enabled && !el('card').classList.contains('open') && el('viewList').hidden && !document.querySelector('.gd,#slideH.on,.shareMsg.on,.moodSay.on') && !BUSY.some(k => document.body.classList.contains(k)) && !(typeof localMap !== 'undefined' && localMap.on);
  // a phone may keep the sound back until a real tap. Someone who only turns the model would hear nothing, so this asks for one, and goes as soon as the sound is on
  const asleep = () => !!hum && soundOn && hum.ctx.state !== 'running', birdsNow = () => mode !== 'night' && wx.rain < .3 && wx.storm < .3;
  const LINES = [
    {id: 'wake', get w() { return birdsNow() ? 'Tap to hear the birds' : 'Tap for sound'; }, after: 0, hold: 15000, when: () => asleep() && view === 'out'},
    {id: 'sound', w: 'Sound up, the birds are real.', after: 4, when: () => soundOn && view === 'out'},
    {id: 'sun', w: 'Keep tapping for dusk, then stars.', after: 0, when: () => sun === 1},
    // the sun button has no words on it, so the first time someone comes it gets one line and a small wriggle
    {id: 'nudge', w: finger ? 'Tap the sun to change the light.' : 'Click the sun to change the light.', after: 12, when: () => !sun && !knows && view === 'out'},
    {id: 'door', w: finger ? 'Tap the little door to go inside.' : 'Click the little door to go inside.', after: 20, when: () => view === 'out' && !inside}];
  const hide = () => { clearTimeout(off); off = 0; up = null; gap = real() + 6000; if (box) box.classList.remove('on'); el('skyB').classList.remove('wave'); };
  function show(l) { said.add(l.id); up = l; if (!box) { const st = document.createElement('style'); st.textContent = '#lineH{position:fixed;z-index:3;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);translate:-50% 8px;rotate:-.5deg;box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);padding:14px 20px;color:#1c1a18;font-size:18px;line-height:1.25;text-align:center;opacity:0;pointer-events:none;transition:opacity .5s,translate .5s}#lineH.tap.on{pointer-events:auto;cursor:pointer}#lineH.on{opacity:1;translate:-50% 0}#skyB.wave{animation:sunWave 1.3s ease-in-out 3}@keyframes sunWave{0%,60%,100%{rotate:0deg;scale:1}15%{rotate:-7deg;scale:1.12}30%{rotate:6deg;scale:1.12}45%{rotate:-3deg;scale:1.05}}@media(prefers-reduced-motion:reduce){#lineH{transition:none}#skyB.wave{animation:none}}'; document.head.append(st);
      box = document.createElement('div'); box.id = 'lineH'; box.setAttribute('role', 'status'); box.style.cssText = (el('sgStrip') && el('sgStrip').getAttribute('style')) || 'background:#FBF3E1'; document.body.append(box); }
    box.textContent = l.w; requestAnimationFrame(() => box.classList.add('on')); box.classList.toggle('tap', l.id === 'wake'); el('skyB').classList.toggle('wave', l.id === 'nudge'); off = setTimeout(hide, l.hold || 5200); }
  el('skyB').addEventListener('click', () => { sun++; if (up && up.id === 'nudge') hide(); if (!knows) { knows = true; try { localStorage.setItem('nookSun', 1); } catch (e) {} } });
  // "since" counts only the time spent free to look around
  setInterval(() => { const now = real(), dt = Math.min(now - last, 1000); last = now; if (walk || view !== 'out') inside = true; const ok = free(); if (up) { if (!ok || (up.id === 'wake' && !asleep())) hide(); return; } if (!ok) return; since += dt; if (now < gap) return; const l = LINES.find(l => !said.has(l.id) && since > l.after * 1000 && l.when()); if (l) show(l); }, 400);
  return {LINES, said, get up() { return up && up.id; }, get since() { return since; }}; })();
