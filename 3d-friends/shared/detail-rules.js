// ---------- Which look this device gets: the everyday one, or the higher detail one ----------
// Runs first thing in the page's head, so the opening picture and the list of shaders match what is about to be built.
// Everyone starts on the everyday look. Computers that clearly have the power are offered higher detail in the Menu. Phones and tablets always start light, and have to earn the choice by how smoothly they run (see shared/model/detail-choice.js, which does the measuring).
// Kept on this device only: the choice, a date and the pace numbers. Nothing is sent anywhere. ?real=1 is always the higher detail, ?real=0 always the everyday look, and neither one saves anything.
window.NOOK_RULES = {
  // ---- a computer that starts on higher detail
  computers: false,    // true starts able computers on higher detail. False starts them on the everyday look, with the choice in the Menu. Benj's laptop drew 44 pictures a second on it against 52, and it goes softer while moving, so it is a choice for now
  cores: 8,            // at least this many processor cores
  wide: 900,           // and a screen at least this wide
  // graphics that aren't up to it: drawn by the processor, or an older built-in chip. A name we don't know gets the benefit of the doubt, and the pace is watched
  oldChips: /swiftshader|llvmpipe|softpipe|software|basic render|\bGMA\b|intel.*\bU?HD graphics|intel.*\biris\b(?!.*xe)|radeon (r[2-7]|hd|vega [2-9])\b|geforce (gtx? ?|gts ?|m)?[2-9]\d\dm?x?\b|geforce mx|\b(mali|adreno|powervr|videocore)\b/i,
  // ---- a phone or tablet earning the choice, on the everyday look, while someone is moving
  skip: 10,            // seconds after opening that don't count
  watch: 60,           // seconds of moving that have to be seen
  average: 55,         // the screen has to be ready for a new picture this many times a second. Most phones show 60. One held to 30 to save its battery can't pass
  slowest: 45,         // and the slowest tenth still has to reach this
  work: 6,             // thousandths of a second the page may spend preparing each picture
  trial: 1.5,          // then every picture is drawn twice for this many seconds, out of sight, and the numbers above have to hold. That shows the room left over, which a steady 60 hides
  tries: 2,            // how many of those trials in one visit
  // ---- higher detail that can't keep up
  settle: 6,           // seconds after opening, or after a moment has loaded, that don't count
  slow: 40,            // slower than this many a second, on average
  slowFor: 5,          // for this many seconds, with the sharpness already as low as it goes
  crawl: 28,           // or slower than this at any sharpness
  crawlFor: 4,         // for this many seconds
  early: 30,           // a page that stops within this many seconds of opening counts as a crash (someone just leaving doesn't, if it was running well)
  days: 30             // how long a device that couldn't keep up stays light, and isn't offered it again
};
// the rules themselves. They only look at what they are given, so each one can be tried with made-up numbers (nook-3d-tools/checks/detail-rules.cjs)
window.NOOK_DETAIL = (function (R) { var KEY = 'nookDetail', OPENING = 'nookDetailOpening', DAY = 864e5;
  var recent = function (s, now) { return !!s.fell && now - s.fellAt < R.days * DAY && now >= s.fellAt - DAY; };
  // a computer that clearly has the power
  function strong(d) { if (!(d.cores >= R.cores) || !(d.wide >= R.wide)) return false; var c = d.chip(); return c !== null && !R.oldChips.test(c); }
  // d: asked ('1', '0' or ''), canSave, crashed, touch, fine, cores, wide, webgl2, chip(). s: what is saved
  function start(d, s, now) { var no = function (why) { return {high: false, why: why}; }, yes = function (why) { return {high: true, why: why}; };
    if (d.asked) return d.asked === '1' ? yes('asked') : no('asked'); if (!d.canSave) return no('cannot save, so a crash could not be remembered'); if (d.crashed) return no('crash'); if (recent(s, now)) return no('fell back: ' + s.fell);
    if (s.choice) return s.choice === 'high' ? yes('chosen') : no('chosen'); if (d.touch || !d.fine) return no('phone or tablet');
    if (!strong(d)) return no('computer, not clearly able'); return R.computers ? yes('able computer') : no('able computer, offered in the Menu'); }
  // p: seconds, average, slowest (both a second), work (thousandths), sharp (still at its first sharpness), light (steps taken towards the lighter garden), room (the trial: true, false or null for not yet)
  function earned(p) { return p.seconds < R.watch ? 'more to see' : !p.sharp || p.light > 0 ? 'was softened' : p.average < R.average ? 'too slow' : p.slowest < R.slowest ? 'uneven' : p.work > R.work ? 'too busy' : p.room === null ? 'try the trial' : p.room ? 'yes' : 'no room left'; }
  // the last few seconds, newest last. shown: pictures drawn in that second, able: how many the screen was ready for, low: sharpness already at its lowest
  function falls(l) { var mean = function (n, k) { var a = l.slice(-n), t = 0; if (a.length < n) return 1e3; a.forEach(function (q) { t += q[k]; }); return t / n; }; if (mean(R.crawlFor, 'shown') < R.crawl) return 'slow'; return l.length >= R.slowFor && l.slice(-R.slowFor).every(function (q) { return q.low; }) && mean(R.slowFor, 'able') < R.slow ? 'slow' : ''; }
  // whether the Menu has a line for it. Only a computer that clearly has the power. A phone has to have earned it
  function offer(d, s, high, now) { if (high) return 'Lighter view'; if (recent(s, now) || !d.webgl2) return ''; if (d.touch || !d.fine) return s.earned && now - s.earned < R.days * DAY ? 'Higher detail' : ''; return !d.soft && strong(d) ? 'Higher detail' : ''; }
  // what to save when it couldn't keep up. On a computer the owner's own choice stands if it was only slow. On a phone it never does, so it can't be left on a look it struggles with
  function fell(s, why, touch, now) { return why === 'slow' && !touch && s.choice === 'high' ? s : {fell: why, fellAt: now, pace: s.pace}; }

  // ---- this device
  var find = function (k) { try { return matchMedia(k).matches; } catch (e) { return false; } }, chip0, chip = function () { if (chip0 !== undefined) return chip0; chip0 = null; try { var g = document.createElement('canvas').getContext('webgl2', {powerPreference: 'high-performance'}); if (g) { var x = g.getExtension('WEBGL_debug_renderer_info'); chip0 = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } } catch (e) {} return chip0; };
  var load = function () { try { var s = JSON.parse(localStorage.getItem(KEY)); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; } }, save = function (s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }, opening = function (v) { try { if (v) localStorage.setItem(OPENING, String(v)); else localStorage.removeItem(OPENING); } catch (e) {} };
  var canSave = false, crashed = false; try { localStorage.setItem(KEY + 'Try', '1'); canSave = localStorage.getItem(KEY + 'Try') === '1'; localStorage.removeItem(KEY + 'Try'); crashed = !!localStorage.getItem(OPENING); } catch (e) {}
  var d = {asked: (/[?&]real=([01])\b/.exec(location.search) || [])[1] || '', canSave: canSave, crashed: crashed, touch: find('(pointer: coarse)'), fine: find('(pointer: fine)'), cores: navigator.hardwareConcurrency || 0, wide: Math.max(screen.width || 0, innerWidth || 0), webgl2: typeof WebGL2RenderingContext !== 'undefined', chip: chip}, now = Date.now();
  if (!d.asked && crashed) { save(fell(load(), 'crash', d.touch, now)); opening(0); }
  var first = start(d, load(), now); if (first.high && !d.asked) opening(now);
  return {start: start, earned: earned, falls: falls, offer: offer, fell: fell, device: d, load: load, save: save, opening: opening, first: first}; })(window.NOOK_RULES);
window.NOOK_REAL = window.NOOK_DETAIL.first.high;
// the finest touches of the higher detail look are for computers only: closer grain, twice the leaf picture, finer shadows, and a sharper picture once the view is still. ?rich=0 or 1 is for testing
window.NOOK_RICH = window.NOOK_REAL && (/[?&]rich=([01])/.exec(location.search) || [])[1] !== '0' && (/[?&]rich=1/.test(location.search) || (window.NOOK_DETAIL.device.fine && !window.NOOK_DETAIL.device.touch));
