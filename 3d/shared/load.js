// Loads the parts a version asks for, one after another, in the order its settings list them.
// If a file doesn't arrive, the page tries once more by itself. It remembers that it has, so it can never go round and round, then asks for a refresh
let tryingAgain = false, missing = 0;
// What to say when it can't open. The welcome cards step aside, and a staying guest gets Call 000, the address and Benj straight away
const sorry = words => { const box = document.getElementById('load'); if (!box) return; box.textContent = words; box.classList.add('ready'); document.documentElement.classList.add('stuck'); if (NOOK.version === 'guest') { const p = document.createElement('p'); p.innerHTML = '<a href="tel:000">Call 000</a>In an emergency, tell them 32 Pioneer Lane, Halls Gap, Victoria 3381.<a href="tel:0402240939">Call Benj</a>'; box.append(p); }
  else { const p = document.createElement('p'); p.innerHTML = '<a href="https://nookonthehill.com.au/gallery" target="_top" style="background:#1c1a18">See the photos</a><a href="https://nookonthehill.com.au/book" target="_top">Book</a>'; box.append(p); } };
const tryAgain = () => { if (tryingAgain) return true; try { if (sessionStorage.getItem('nookTriedAgain')) return false; sessionStorage.setItem('nookTriedAgain', '1'); if (sessionStorage.getItem('nookTriedAgain') !== '1') return false; } catch (e) { return false; } tryingAgain = true; location.reload(); return true; };
// The list of shaders to get ready early (see shaders-first.js). It goes first so it is there when the model starts. If it is missing, nothing else changes
if (!/[?&](nofilm|nonest|nolist)\b/.test(location.search)) { const s = document.createElement('script'); s.src = 'shared/shaders/' + NOOK.version + (window.NOOK_REAL ? '-real' : '') + '.js'; s.async = false; document.body.appendChild(s); }
NOOK.times = [];   // when each part finished, for openTimes() in open-times.js
NOOK.parts.forEach(name => {
  const s = document.createElement('script'); s.src = 'shared/model/' + name + '.js'; s.async = false; s.onload = () => { NOOK.times.push([name, performance.now()]); };
  s.onerror = () => { if (tryAgain()) return; if (NOOK.track) NOOK.track('3d_error', 'load_failed'); missing++; sorry('Please refresh the page'); };
  document.body.appendChild(s);
});
// The buttons stay away until the model is showing and every part is in, so nobody sees them in their old clothes. If it never opens, there is only the message, as nothing else would work
// Some phone browsers say the screen is taller than the part you can see (Chrome on Benj's iPhone does), and panels grew up under the top buttons. So the height is measured: --vh is a hundredth of what can be seen
{ const p = document.createElement('i'); p.style.cssText = 'position:fixed;top:0;bottom:0;left:0;width:0;visibility:hidden;pointer-events:none'; const size = () => { if (!p.isConnected && document.body) document.body.append(p); const h = Math.min(p.offsetHeight || 1e5, innerHeight || 1e5); if (h > 100 && h < 1e5) document.documentElement.style.setProperty('--vh', h / 100 + 'px'); }; size(); addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 300)); document.addEventListener('DOMContentLoaded', size); }
{ const root = document.documentElement, look = () => { if (document.getElementById('load') || NOOK.times.length + missing < NOOK.parts.length) return setTimeout(look, 40); root.classList.add('opened'); root.classList.remove('opening'); setTimeout(() => root.classList.remove('opened'), 1200); }; look(); }
// If something stops it before it opens, say so instead of leaving "Building the Nook" up
addEventListener('error', e => { if (tryingAgain || /shared\/shaders\//.test(e.filename || '')) return; if (!document.getElementById('load')) return; let can = false; try { const c = document.createElement('canvas'); can = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {} sorry(can ? 'Please refresh the page' : 'This device can\u2019t show the Nook in 3D'); if (NOOK.track) NOOK.track('3d_error', can ? 'load_failed' : 'no_3d'); });
