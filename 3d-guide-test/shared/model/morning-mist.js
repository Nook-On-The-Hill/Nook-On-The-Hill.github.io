// ===== Morning mist =====
// At first light a thin mist lies over the pond and the paddock, with the trees standing out of it. The garden and house stay clear. It drifts very slowly, and is held still for reduced motion.
// The film look draws it in the picture it already makes (see misty in film-look.js), so there is nothing extra in the scene. A phone that starts to struggle loses the mist first and does not get it back that visit.
// Other parts can hold it: window.morningMist.set(0 to 1), then release() to hand it back.
window.morningMist = (() => { const X = film ? film.X : null; let hold = null, k = 0, last = 0, tired = false;
  const want = () => tired || api.off ? 0 : hold !== null ? hold : moods.now === 'first' && !dayRun && !wxOn ? 1 : 0;
  function tick(ms) { if (!X) return; const dt = lim((ms - last) / 1000, 0, .1); last = ms; if (!tired && k > .3 && !film.locked && film.tier > film.top + 1) tired = true;
    const to = want(); if (!to && !k) return; k += (to - k) * (still ? 1 : Math.min(dt * (hold !== null ? 3 : 1.1), 1)); if (Math.abs(to - k) < .003) k = to; X.mist.value = k * (film.on ? 1 : 0); if (!still) X.mistT.value += dt; X.mistS.value.copy(sun.position).normalize(); }
  { const was = extras.lamps; extras.lamps = () => { was(); tick(performance.now()); }; }
  const api = {off: false, set(v) { hold = lim(+v || 0, 0, 1); }, release() { hold = null; }, get value() { return k; }, get tired() { return tired; }}; return api; })();
