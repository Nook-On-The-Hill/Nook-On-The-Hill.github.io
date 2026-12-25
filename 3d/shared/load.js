// Loads the parts a version asks for, one after another, in the order its settings list them.
NOOK.parts.forEach(name => {
  const s = document.createElement('script'); s.src = 'shared/model/' + name + '.js'; s.async = false;
  s.onerror = () => { if (NOOK.track) NOOK.track('3d_error', 'load_failed'); const box = document.getElementById('load'); if (box) box.textContent = 'Please refresh the page'; };
  document.body.appendChild(s);
});
// If something stops it before it opens, say so instead of leaving "Building the Nook" up
addEventListener('error', () => { const box = document.getElementById('load'); if (!box) return; let can = false; try { const c = document.createElement('canvas'); can = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {} box.textContent = can ? 'Please refresh the page' : 'This device can\u2019t show the Nook in 3D'; if (NOOK.track) NOOK.track('3d_error', can ? 'load_failed' : 'no_3d'); });
