// ---------- The poster: a picture of the opening view, on screen from the start, that fades into the live one ----------
// The page picks and shows the picture by itself (see the top of guest.html and website.html), long before this file arrives. This part only takes it away again.
// nook-3d-tools/poster.cjs makes the pictures, each time we publish, so they always match. Without them the page looks as it did before.
const poster = (() => { const o = document.getElementById('poster'), speed = controls.autoRotateSpeed; if (!o || !document.documentElement.style.getPropertyValue('--poster')) { if (o) o.remove(); return {off() {}, settle() {}}; }
  controls.autoRotateSpeed = 0;   // the view waits until the picture has gone, so the two line up
  const turn = () => { if (still) { controls.autoRotateSpeed = speed; return; } const from = performance.now(), go = () => { const k = Math.min((performance.now() - from) / 2500, 1); controls.autoRotateSpeed = speed * k * k; if (k < 1) requestAnimationFrame(go); }; go(); };
  let gone = false; const end = () => { if (gone) return; gone = true; o.remove(); turn(); };
  // the live picture has been drawn underneath. Give it two turns of the screen to show, then fade. A touch hurries it along
  // Some pieces are passed over while their shaders are still being made (see shaders-first.js). The picture stays until three live ones in a row have everything in them, or 4 seconds at most, so nobody sees trees and walls turn up one by one
  const full = then => { const t = performance.now(); let was = shadersFirst.passed, n = 0; const look = () => { const now = shadersFirst.passed; n = now === was ? n + 1 : 0; was = now; if (window.NOOK_BACK && !NOOK_BACK.done && performance.now() - t < 9000) n = 0; if (n > 2 || o.dataset.hurry || performance.now() - t > (window.NOOK_BACK ? 9000 : 4000)) then(); else requestAnimationFrame(look); }; requestAnimationFrame(look); };
  const off = () => { full(() => requestAnimationFrame(() => { o.classList.add('gone'); setTimeout(end, still ? 0 : 950); })); addEventListener('pointerdown', () => { o.dataset.hurry = 1; o.style.transitionDuration = '.15s'; setTimeout(end, 160); }, {once: true}); };
  // the opening view glides down a little before it comes to rest. That happens here, out of sight, so the live view is already where the picture is
  const settle = () => { for (let i = 0; i < 240; i++) { controls.update(); stayOnBlock(); } };
  return {off, settle}; })();
