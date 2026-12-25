// ===== The buttons along the top =====
// One word that says where you are and opens the list of views, then a circle that steps through day, dusk and night
{ const pickB = el('viewB'), list = el('viewList'), NAMES = {out: 'Outside', up: 'Upstairs', down: 'Downstairs'};
  const open = on => { list.hidden = !on; pickB.setAttribute('aria-expanded', String(on)); }, name = () => { el('viewT').textContent = NAMES[view]; };
  pickB.onclick = () => { const on = list.hidden; if (on) closePanel(); open(on); };
  list.addEventListener('click', e => { if (e.target.closest('button')) open(false); });
  addEventListener('pointerdown', e => { if (!list.hidden && !e.target.closest('#viewPick')) open(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { open(false); pickB.focus(); } });
  { const was = setView; setView = to => { was(to); open(false); name(); }; }
  // The bath, the bed and the kitchen: goes to the right view first, then opens the dot there
  { let want = null; const was = setView, tick = guestTick; setView = to => { want = null; was(to); };
    list.querySelectorAll('button[data-spot]').forEach(b => { b.onclick = () => { closePanel(); if (zoomed) leaveBird(true); want = b.dataset.spot; }; });
    guestTick = () => { tick(); if (!want || fly || zoomed) return; const i = spots.findIndex(s => s.id === want), s = spots[i]; if (!s) { want = null; return; } if (walk || view !== s.in) { const q = want; setView(s.in); want = q; return; } want = null; openSpot(i); }; }
  const LIGHTS = {day: ['Day', 'dusk', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400l1.400-1.400M17 7l1.400-1.400"/>'], dusk: ['Dusk', 'night', '<path d="M3 17h18M6.500 13.500a5.500 5.500 0 0 1 11 0M12 3v2.500M4.500 7l1.700 1.500M19.500 7l-1.700 1.500M7 20.500h10"/>'], night: ['Night', 'day', '<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4 8.300 8.300 0 1 0 20 14.500z"/>']};
  const sky = el('skyB'), show = () => { const q = LIGHTS[mode]; sky.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + q[2] + '</svg>'; sky.setAttribute('aria-label', q[0] + ' now. Change to ' + LIGHTS[q[1]][0].toLowerCase()); };
  { const was = setMode; setMode = m => { was(m); show(); }; }
  sky.onclick = () => setMode(LIGHTS[mode][1]); name(); show(); }
