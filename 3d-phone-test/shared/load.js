// Loads the parts a version asks for, one after another, in the order its settings list them.
// If a file doesn't arrive, the page tries once more by itself. It remembers that it has, so it can never go round and round, then asks for a refresh
let tryingAgain = false;
const tryAgain = () => { if (tryingAgain) return true; try { if (sessionStorage.getItem('nookTriedAgain')) return false; sessionStorage.setItem('nookTriedAgain', '1'); if (sessionStorage.getItem('nookTriedAgain') !== '1') return false; } catch (e) { return false; } tryingAgain = true; location.reload(); return true; };
NOOK.parts.forEach(name => {
  const s = document.createElement('script'); s.src = 'shared/model/' + name + '.js'; s.async = false;
  s.onerror = () => { if (tryAgain()) return; if (NOOK.track) NOOK.track('3d_error', 'load_failed'); const box = document.getElementById('load'); if (box) box.textContent = 'Please refresh the page'; };
  document.body.appendChild(s);
});
// If something stops it before it opens, say so instead of leaving "Building the Nook" up
addEventListener('error', () => { if (tryingAgain) return; const box = document.getElementById('load'); if (!box) return; let can = false; try { const c = document.createElement('canvas'); can = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {} box.textContent = can ? 'Please refresh the page' : 'This device can\u2019t show the Nook in 3D'; if (NOOK.track) NOOK.track('3d_error', can ? 'load_failed' : 'no_3d'); });
