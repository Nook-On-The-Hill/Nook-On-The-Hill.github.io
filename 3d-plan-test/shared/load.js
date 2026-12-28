// Loads the parts a version asks for, one after another, in the order its settings list them.
// If a file doesn't arrive, the page tries once more by itself. It remembers that it has, so it can never go round and round, then asks for a refresh
let tryingAgain = false;
const tryAgain = () => { if (tryingAgain) return true; try { if (sessionStorage.getItem('nookTriedAgain')) return false; sessionStorage.setItem('nookTriedAgain', '1'); if (sessionStorage.getItem('nookTriedAgain') !== '1') return false; } catch (e) { return false; } tryingAgain = true; location.reload(); return true; };
// The list of shaders to get ready early (see shaders-first.js). It goes first so it is there when the model starts. If it is missing, nothing else changes
if (!/[?&](nofilm|nonest|nolist)\b/.test(location.search)) { const s = document.createElement('script'); s.src = 'shared/shaders/' + NOOK.version + (/[?&]real=1\b/.test(location.search) ? '-real' : '') + '.js'; s.async = false; document.body.appendChild(s); }
NOOK.times = [];   // when each part finished, for openTimes() in open-times.js
NOOK.parts.forEach(name => {
  const s = document.createElement('script'); s.src = 'shared/model/' + name + '.js'; s.async = false; s.onload = () => { NOOK.times.push([name, performance.now()]); };
  s.onerror = () => { if (tryAgain()) return; if (NOOK.track) NOOK.track('3d_error', 'load_failed'); const box = document.getElementById('load'); if (box) { box.textContent = 'Please refresh the page'; box.classList.add('ready'); } };
  document.body.appendChild(s);
});
// The buttons stay away until the model is showing and every part is in, so nobody sees them in their old clothes. If it never opens, there is only the message, as nothing else would work
{ const root = document.documentElement, look = () => { if (document.getElementById('load') || NOOK.times.length < NOOK.parts.length) return setTimeout(look, 40); root.classList.add('opened'); root.classList.remove('opening'); setTimeout(() => root.classList.remove('opened'), 1200); }; look(); }
// If something stops it before it opens, say so instead of leaving "Building the Nook" up
addEventListener('error', e => { if (tryingAgain || /shared\/shaders\//.test(e.filename || '')) return; const box = document.getElementById('load'); if (!box) return; box.classList.add('ready'); let can = false; try { const c = document.createElement('canvas'); can = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {} box.textContent = can ? 'Please refresh the page' : 'This device can\u2019t show the Nook in 3D'; if (NOOK.track) NOOK.track('3d_error', can ? 'load_failed' : 'no_3d'); });
