// ===== Watch a day, the long evening =====
// From about five o'clock the light warms slowly towards sunset, and the day ends on the stars with one line before it goes back to the garden (Benj, 2 January 2027)
const longEvening = (() => { const q = document.createElement('p'); q.id = 'dayQ'; q.setAttribute('role', 'status'); q.textContent = 'Goodnight from the Nook.'; document.body.append(q);
  const st = document.createElement('style'); st.textContent = '#dayQ{position:fixed;z-index:5;translate:-50% 0;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .9s,visibility 0s .9s}#dayQ.on{opacity:1;visibility:visible;transition:opacity .9s}body #dayQ{font-size:22px!important}'; document.head.append(st);
  const G = moods.MOOD.gold, D = [[1.03, 1, .93], [.040, .028, .020], 1, [.16, .13, .07], 0], mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k; let k = 0, lent = false;
  // how far into the afternoon it is: nothing at four, all of it by the time the sun is low
  const late = d => { const m = d.plan.at(d.s); return step01(16.5 * 60, d.plan.dn - 30, m); };
  // the sky and the sunlight lean towards golden hour, then the sunset takes over as it always has
  { const was = lightFor; lightFor = alt => { const l = was(alt); if (!k || alt < 1) return l; const e = k * .55 * step01(1, 7, alt); return Object.assign({}, l, {sky: l.sky.map((c, i) => mix(c, G.sky[i], e)), hemi: [l.hemi[0], mixC(l.hemi[1], G.light.hemi[1], e), mixC(l.hemi[2], G.light.hemi[2], e)], sun: [l.sun[0], mixC(l.sun[1], G.light.sun[1], e), ...l.sun.slice(2)], fog: mixC(l.fog, G.light.fog, e), haze: mixC(l.haze, G.light.haze, e)}); }; }
  { const was = dayStep; dayStep = ms => { const d = dayRun; k = d ? late(d) : 0; was(ms); const on = !!dayRun && mode === 'day' && k > .01; if (gardenFelt) { if (on) { gardenFelt.mood = D.map((v, i) => mix(v, G.look[i], k * .75)); lent = true; } else if (lent) { lent = false; gardenFelt.mood = null; } }
    q.classList.toggle('on', !!dayRun && !dayRun.ending && dayRun.s >= DAY_LEN && (still || (dayRun.hold || 0) > 1)); }; }
  return {late, get k() { return k; }}; })();
