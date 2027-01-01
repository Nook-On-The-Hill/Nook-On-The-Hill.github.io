// ===== Turning the model puts the opening card away =====
// Anyone who starts turning, pinching or scrolling the model while the opening card is up already knows what to do (Benj, 1 Jan 2027).
// So the card slides down out of the way and the buttons come back. The one help card does the same. A tap, or a finger that barely moves, leaves it alone.
// On the guest's copy the emergency card still comes up, and that one stays until they close it
{ const C = renderer.domElement, down = new Map(), FAR = 12; let rolled = 0;
  const card1 = () => { const b = document.querySelector('.gd:not(.gdAway)'); return b && !(NOOK.guideStays && NOOK.guideStays()) && document.body.classList.contains('guiding') ? b : null; };
  const st = document.createElement('style'); st.textContent = '.gdAway{pointer-events:none;transition:translate .46s cubic-bezier(.5,.05,.75,.4);translate:0 0}.gdAway.go{translate:0 calc(100% + 90px)}@media (prefers-reduced-motion:reduce){.gdAway{transition:opacity .2s}.gdAway.go{translate:0 0;opacity:0}}'; document.head.append(st);
  function away() { const b = card1(); if (!b || !NOOK.guideTurned) return; const gone = b.cloneNode(true); gone.removeAttribute('role'); gone.removeAttribute('aria-label'); gone.setAttribute('aria-hidden', 'true'); gone.inert = true; gone.querySelectorAll('[aria-live]').forEach(e => e.removeAttribute('aria-live')); gone.classList.add('gdAway');
    // the real card goes at once, so everything that waits for it carries on. Its picture is what slides down
    b.after(gone); NOOK.guideTurned(); if (!document.querySelector('.gd:not(.gdAway)')) stop(); for (const e of gone.querySelectorAll('[id]')) if (/^gd(Look|Tour|Skip|Next|Back)$/.test(e.id)) e.removeAttribute('id'); gone.getBoundingClientRect(); gone.classList.add('go'); setTimeout(() => gone.remove(), 520); down.clear(); }
  const press = e => { down.set(e.pointerId, [e.clientX, e.clientY]); }, lift = e => { down.delete(e.pointerId); };
  const move = e => { const p = down.get(e.pointerId); if (p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) > FAR) { if (card1()) away(); else if (!document.querySelector('.gd:not(.gdAway)')) stop(); } };
  const roll = e => { rolled += Math.abs(e.deltaY); if (rolled > 40 && card1()) away(); };
  function stop() { C.removeEventListener('pointerdown', press, true); removeEventListener('pointermove', move, true); removeEventListener('pointerup', lift, true); removeEventListener('pointercancel', lift, true); C.removeEventListener('wheel', roll, true); }
  C.addEventListener('pointerdown', press, true); addEventListener('pointermove', move, true); addEventListener('pointerup', lift, true); addEventListener('pointercancel', lift, true); C.addEventListener('wheel', roll, {capture: true, passive: true}); }
