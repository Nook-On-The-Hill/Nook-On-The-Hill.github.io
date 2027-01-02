// ===== Fewer markers at once on a phone =====
// Inside, only the handful that matter most show, with room between them. They change as you turn or come closer (Benj, 2 January 2027).
// Nowhere on a phone does a marker sit under the top buttons or the bottom row, where a finger would hit the wrong thing
const nearDots = (() => { const MOST = 6, GAP = 66, phone = () => innerWidth < 620 && innerHeight > 520; let kept = new Set(), next = 0, where = '';
  const covered = s => { const w = stage.clientWidth, h = stage.clientHeight; return s.sy < 84 || (s.sy < 118 && s.sx > w - 100) || s.sy > h - 96; };
  // `up` is every marker the camera can see now, with its place on the screen
  function trim(up) { if (!phone() || walk) return up; const on = s => s.el.classList.contains('on'), paper = card.classList.contains('open'); up = up.filter(s => on(s) || !covered(s) || (paper && s.sy >= 84 && !(s.sy < 118 && s.sx > stage.clientWidth - 100)) || (s.up = false)); if (view === 'out') return up;
    const now = performance.now(); if (now > next || where !== view || up.length < 3) { next = now + 420; where = view; const w = stage.clientWidth, h = stage.clientHeight, far = camera.position.distanceTo(controls.target), best = focal.worth[view], most = far < 8 ? 9 : MOST, score = s => (best[s.id] || (s.moment ? 1.2 : .6)) * 60 - Math.hypot(s.sx - w / 2, (s.sy - h * .46) * .8) + (kept.has(s) ? 45 : 0) + (s.door ? 90 : 0) + (on(s) ? 1e4 : 0), L = []; [...up].sort((a, b) => score(b) - score(a)).forEach(s => { if (L.length < most && !L.some(q => Math.hypot(q.sx - s.sx, q.sy - s.sy) < (kept.has(s) ? GAP - 20 : GAP))) L.push(s); }); kept = new Set(L); }
    return up.filter(s => kept.has(s) || (s.up = false)); }
  return {trim, get kept() { return [...kept].map(s => s.id); }}; })();
