// ===== What gets passed on =====
// The full list of words the website may be told. Each new dot or bird needs a short name here, or it is left out
{ const T = NOOK.track, tap = (id, f) => { const b = el(id); if (b) b.addEventListener('click', f); };
  const SPOTS = {'Welcome hamper': 'hamper', 'Living room painting by Stacey Rees': 'painting_lounge', 'Outdoor bath': 'bath', 'Southern lights': 'southern_lights', 'Pergola': 'pergola', 'Sun lounges': 'sun_lounges', 'Grampians view': 'view', 'Front door': 'front_door', 'Solar roof': 'solar', 'Native garden': 'garden', 'Pond': 'pond', 'Creek': 'creek', 'Creekside bench': 'bench', 'The old gum': 'old_gum', 'Water tank': 'water_tank', 'Car charger': 'car_charger', 'Loft bed': 'loft_bed', 'Reading sofa': 'reading_sofa', 'Spiral stair': 'stairs', 'Open to below': 'loft_rail', 'Lounge': 'lounge', 'Kitchen': 'kitchen', 'Table': 'table', 'Bathroom': 'bathroom', 'Stairs up': 'stairs_up'};
  const FOWL = {galah: 'galah', magpie: 'magpie', sulphur: 'cockatoo', fairywren: 'fairywren', rosella: 'rosella', kookaburra: 'kookaburra', blackcockatoo: 'black_cockatoo', spinebill: 'spinebill'};
  { const was = openSpot; openSpot = i => { if (i >= 0) T('3d_spot', SPOTS[spots[i].id]); was(i); }; }
  { const was = meetBird; meetBird = b => { T('3d_bird', FOWL[b.S.key]); was(b); }; }
  // The tour and Watch a day
  let toured = false; { const was = tourCard; tourCard = () => { const i = tourRun.i; if (!i && !tourRun.told) { tourRun.told = true; T('3d_tour', toured ? 'replay' : 'started'); toured = true; } T('3d_tour', 'stop_' + (i + 1)); if (i === STOPS.length - 1) T('3d_tour', 'finished'); was(); }; }
  { const was = tourEnd; tourEnd = () => { if (tourRun && !tourRun.ending && tourRun.i < STOPS.length - 1) T('3d_tour', 'skipped'); was(); }; el('tourX').onclick = tourEnd; }
  { const was = dayMark; dayMark = () => { if (dayRun) T('3d_day', 'started'); was(); }; const stop = dayEnd; dayEnd = () => { if (dayRun && dayRun.s >= DAY_LEN) T('3d_day', 'finished'); stop(); }; }
  // Looking around
  { const c = renderer.domElement; let d = null; c.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); addEventListener('pointermove', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12) { d = null; T('3d_view', 'explore'); } }); addEventListener('pointerup', () => { d = null; }); c.addEventListener('wheel', () => T('3d_view', 'explore'), {passive: true});
    c.addEventListener('webglcontextlost', () => T('3d_error', 'crashed')); }
  el('viewList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) T('3d_view', {up: 'upstairs', down: 'downstairs'}[b.dataset.v]); });
  new MutationObserver(() => { if (document.body.classList.contains('walking')) T('3d_view', 'walk'); }).observe(document.body, {attributes: true, attributeFilter: ['class']});
  tap('sndB', () => { if (!soundOn) T('3d_view', 'muted'); }); tap('skyB', () => { if (mode !== 'day') T('3d_view', mode); });
  { const was = nookNow; nookNow = on => { was(on); if (on && wxOn) T('3d_view', 'live_weather'); }; }
  // Nook moments: opening the list, then which one was picked. A new moment needs a short name here, or it is left out
  const MOMENT = {wake: 'wake_up', tea: 'cuppa', bath: 'bath', fire: 'fire', binos: 'binoculars', day: 'watch_a_day', marsh: 'marshmallow', stars: 'stargazing', pond: 'pond', picnic: 'picnic', skylight: 'skylight', reviews: 'review_stars', build: 'see_it_built', shower: 'sunshower', rainy: 'rainy_afternoon', pizza: 'pizza', storm: 'storm'};
  tap('momB', () => T('3d_view', 'moments')); { const was = momentGo; momentGo = m => { T('3d_moment', MOMENT[m.id]); was(m); }; }
  // Review stars: that they were opened, how many were read (1, 5, 10 or 25) and which shape was picked. Never who wrote one or what it says
  { const WORDS = {opened: 'review_stars', read_1: 'read_1', read_5: 'read_5', read_10: 'read_10', read_25: 'read_25', shape_bath: 'shape_bath', shape_ranges: 'shape_ranges', shape_loaf: 'shape_loaf', shape_book: 'shape_book', shape_wren: 'shape_wren', shape_flame: 'shape_flame'}; reviewStars.note = w => T(w === 'opened' ? '3d_moment' : '3d_reviews', WORDS[w]); }
  T('3d_open', performance.now() > 8000 ? 'loaded_slow' : 'loaded'); }
