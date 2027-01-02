// ===== Easier with a keyboard, and steadier to read =====
// The welcome card is the first thing Tab reaches. A marker opened from the keyboard puts you in its card. Closing any card puts you back where you were.
// Arrow keys turn the Nook, + and - go closer and further. Hold Shift with the arrows to slide across, as they used to.
// The slow turn at the start waits while a card is open or a marker is pointed at, and never starts for someone who asks their device for less movement.
{ // ---- Tab order and a clear ring
  const gd = document.querySelector('.gd'); if (gd) document.querySelector('.top').before(gd);
  const st = document.createElement('style'); st.textContent = '#gdTour:focus-visible,#gdLook:focus-visible,#gdNext:focus-visible,#gdSkip:focus-visible,#safe:focus-visible{outline:3px solid #1c1a18!important;outline-offset:3px!important;box-shadow:0 0 0 3px #FBF3E1}'; document.head.append(st);

  // ---- back to where you were
  const lost = () => { const a = document.activeElement; return !a || a === document.body || sheet.contains(a) || card.contains(a) || !a.getClientRects().length; };
  const home = f => { let n = 0; const go = () => { if (!f || !f.isConnected || panel || card.classList.contains('open') || !lost()) return; f.focus({preventScroll: true}); if (document.activeElement !== f && n++ < 12) setTimeout(go, 120); }; go(); };
  let from = null; { const was = openPanel; openPanel = (k, quiet) => { const a = document.activeElement; if (!panel && a && a !== document.body && !sheet.contains(a)) from = a; was(k, quiet); }; }
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel) setTimeout(() => { if (!panel) home(from); }); }, true); el('sheetX').addEventListener('click', () => setTimeout(() => home(from)));
  // a press of Enter or Space makes a click that never came from a pointer
  let mark = null; dots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || e.detail || document.activeElement !== b) return; mark = b; let n = 0; const t = setInterval(() => { if (card.classList.contains('open')) { clearInterval(t); el('close').focus({preventScroll: true}); } else if (++n > 30) clearInterval(t); }, 100); }, true);
  new MutationObserver(() => { if (mark && !card.classList.contains('open') && lost()) { const m = mark; setTimeout(() => { if (!card.classList.contains('open')) { mark = null; home(m); } }, 60); } }).observe(card, {attributes: true, attributeFilter: ['class']});

  // ---- "Where is the...?" looks like a box to type in, so typing works
  if (NOOK.version === 'guest') el('findB').addEventListener('keydown', e => { if (e.key.length === 1 && e.key !== ' ' && !e.metaKey && !e.ctrlKey && !e.altKey) el('findB').click(); });

  // ---- arrows turn, + and - go closer
  const held = new Set(), KEYS = /^(Arrow(Left|Right|Up|Down)|[+=_-])$/, free = () => !walk && !zoomed && !fly && !panel && !tourRun && !dayRun && !dayStart.busy && !tourStart.busy && controls.enabled && !document.body.classList.contains('showing') && !big.classList.contains('open') && !(typeof localMap !== 'undefined' && localMap.on);
  addEventListener('keydown', e => { if (!KEYS.test(e.key) || e.shiftKey && e.key[0] === 'A' || e.metaKey || e.ctrlKey || e.altKey || !free()) return; const a = document.activeElement; if (a && a.closest('input,select,textarea,.gd,.card,.viewList,#menuList,[role=dialog],iframe')) return; e.preventDefault(); e.stopImmediatePropagation(); held.add(e.key); controls.autoRotate = false; }, true);
  addEventListener('keyup', e => { held.delete(e.key); if (e.key === 'Shift') held.clear(); }); addEventListener('blur', () => held.clear());
  let last = 0; const ball = new THREE.Spherical(), arm = new THREE.Vector3(); { const was = birdLife; birdLife = ms => { was(ms); const dt = Math.min((ms - last) / 1000, .05); last = ms; if (!held.size) return; if (!free()) { held.clear(); return; } const h = k => held.has(k) ? 1 : 0; arm.copy(camera.position).sub(controls.target); ball.setFromVector3(arm);
    ball.theta += (h('ArrowLeft') - h('ArrowRight')) * .9 * dt; ball.phi = lim(ball.phi + (h('ArrowDown') - h('ArrowUp')) * .5 * dt, controls.minPolarAngle, controls.maxPolarAngle); ball.radius = lim(ball.radius * Math.exp(((h('-') || h('_')) - (h('+') || h('='))) * .8 * dt), controls.minDistance, controls.maxDistance); camera.position.copy(controls.target).add(arm.setFromSpherical(ball)); }; }
  // said once, and only to someone using Tab
  let tabbed = false; addEventListener('keydown', e => { if (e.key === 'Tab') tabbed = true; }, true); if (!finger) littleLines.LINES.unshift({id: 'keys', w: 'Arrow keys turn the Nook. + and \u2212 go closer and further.', after: 0, hold: 8000, when: () => tabbed});

  // ---- steadier
  let over = false; dots.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') over = !!e.target.closest('button'); }); dots.addEventListener('pointerout', () => { over = false; });
  { const was = controls.update; controls.update = function () { const on = controls.autoRotate, a = document.activeElement; if (on && (still || over || panel || card.classList.contains('open') || a && a.parentNode === dots)) { controls.autoRotate = false; const r = was.apply(controls, arguments); controls.autoRotate = on; return r; } return was.apply(controls, arguments); }; } }
