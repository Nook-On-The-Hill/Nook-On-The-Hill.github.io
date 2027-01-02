// ---------- How long opening took, only when asked: type openTimes() ----------
// Nothing shows on screen and nothing is sent anywhere. Times are in milliseconds from the moment the page was asked for
// Honest limits, on every browser: painting textures in code counts as building, since only handing them over can be timed. What the graphics chip does after that can't be seen from a page.
// Safari rounds to whole milliseconds. Without the "together" feature, waiting for shaders can also include other work the browser had queued up.
window.openTimes = (() => { const JOIN = new Set(['speed', 'in-view', 'far-away', 'water-level', 'light-load']), R = Math.round; let first = 0, button = 0, tex = 0, asked = 0, drew = 0;
  const api = () => { const res = new Map(performance.getEntriesByType('resource').map(r => [r.name.split('?')[0].split('/').pop(), r])), end = n => { const r = res.get(n); return r ? r.responseEnd : 0; }; let at = Math.max(end('three.min.js'), end('OrbitControls.js'), end('load.js')), wait = at, build = 0, join = 0, last = at; const parts = [];
    for (const [name, t] of NOOK.times) { if (name === 'start') { last = at; break; } const here = Math.min(Math.max(at, end(name + '.js')), t), took = t - here; wait += here - at; parts.push([name, R(took)]); if (JOIN.has(name)) join += took; else build += took; at = t; }
    const files = [...res.values()].filter(r => r.responseEnd && r.responseEnd <= (first || 1e9));
    return {firstPicture: R(first), firstButton: R(button), download: R(wait), building: R(build), joiningAndCutting: R(join), textures: R(tex), shaders: R(shadersFirst.waited + asked), drawing: R(Math.max(drew - asked - tex, 0)),
      more: {lastFileArrived: R(Math.max(0, ...files.map(r => r.responseEnd))), kilobytes: R(files.reduce((a, r) => a + (r.encodedBodySize || 0), 0) / 1024), shadersReady: shadersFirst.count.used, shadersMadeLate: shadersFirst.count.made, together: shadersFirst.together, slowestParts: parts.sort((a, b) => b[1] - a[1]).slice(0, 8)}}; };
  api.drawing = () => { drew = performance.now(); asked = shadersFirst.spent.shaders; };
  api.first = () => { first = performance.now(); drew = first - drew; asked = shadersFirst.spent.shaders - asked; tex = shadersFirst.spent.textures; seen(); };
  const seen = () => { if (button) return; const b = document.getElementById('gdLook') || document.getElementById('gdNext') || (first && document.getElementById('tourB')); if (b) requestAnimationFrame(() => { button = button || performance.now(); }); }; api.seen = seen;
  return api; })();
// The guide's first card can be up before the picture is, so look for it as soon as that part has run
{ const look = () => { openTimes.seen(); if (!document.getElementById('gdLook') && performance.now() < 60000 && document.getElementById('load')) setTimeout(look, 30); }; setTimeout(look, 0); }
