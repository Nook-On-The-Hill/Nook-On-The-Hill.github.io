// ===== Full screen =====
// One line at the end of the list of views, so the browser's bars get out of the way. Android phones and computers can do it.
// Safari on an iPhone only allows it for videos, so there the line isn't shown at all
{ const D = document, R = D.documentElement, ask = R.requestFullscreen || R.webkitRequestFullscreen, leave = D.exitFullscreen || D.webkitExitFullscreen, on = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  if (ask && leave && (D.fullscreenEnabled || D.webkitFullscreenEnabled)) {
    const b = D.createElement('button'); b.type = 'button'; b.id = 'fullL'; el('viewList').append(b);
    const name = () => { b.textContent = on() ? 'Leave full screen' : 'Full screen'; }; name();
    b.addEventListener('click', () => { try { const r = on() ? leave.call(D) : ask.call(R, {navigationUI: 'hide'}); if (r && r.catch) r.catch(name); } catch (e) { name(); } });
    D.addEventListener('fullscreenchange', name); D.addEventListener('webkitfullscreenchange', name);
  } }
