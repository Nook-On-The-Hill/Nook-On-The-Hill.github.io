// ===== The end of the tour, and who you meet on the way =====
// At the last stop the fire throws a soft orange over the bench and the ground. It borrows the light at the front doors, which is behind you there, so a phone has nothing extra to work out.
// The way in, the parking and the stone marker each have one bird waiting, sitting in the late sun (Benj, 2 January 2027)
const tourDusk = (() => { const T = THREE, home = houseLight.position.clone(), tone = houseLight.color.clone(), FIRE = new T.Color(0xFF8A3C), AT = V3(-19.5, hill(-19.5, -.15) + 1.35, -.15); let lent = false, here = -1, bird = null, slot = 0;
  function glow() { const d = tourRun, on = !!d && d.i === STOPS.length - 1; if (on) { const t = performance.now() / 1000, w = still ? 1 : .92 + .05 * Math.sin(t * 7.3) + .05 * Math.sin(t * 11.9 + 1) + .03 * Math.sin(t * 17.1); houseLight.position.copy(AT); houseLight.color.copy(FIRE); houseLight.intensity = 5 * fireK * w; lent = true; } else if (lent) { lent = false; houseLight.position.copy(home); houseLight.color.copy(tone); paintLight(LIGHT[mode]); } }
  // who sits where: [bird, place, the way it faces]
  const MEET = {'Your way in': ['rosella', [3.5, .12, -.35], 2.93], 'Park with a view': ['sulphur', [-6.3, .15, -9.1], -2.2], 'Finding the Nook': ['magpie', [23.24, .0, 40.2], -0.26]};
  const away = () => { if (!bird) return; const b = bird; bird = null; offStage(b); b.perches.length = slot; b.at = b.to = 0; b.path = null; };
  function meet() { const d = tourRun, i = d && !d.ending ? d.i : -1; if (i !== here) { away(); here = i; } if (i < 0 || bird || d.moving || d.hop != null) return; const m = MEET[STOPS[i].t], b = m && flockA.find(q => q.S.key === m[0]); if (!b) return; if (b.cast) offStage(b); bird = b; slot = b.perches.length; b.perches.push({p: V3(...m[1]), yaw: m[2], low: true}); b.off = false; b.g.visible = true; land(b, slot); }
  { const was = birdLife; birdLife = ms => { meet(); if (bird && bird.state === 'sit') bird.wait = 99; was(ms); glow(); }; }
  return {MEET, get bird() { return bird; }}; })();
