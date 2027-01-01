// ===== More than one photo on a marker =====
// Eight markers have three photos. Swipe the photo, or use the little arrows under it. Full screen works the same way.
// Benj picked these on 1 January 2027. The first photo is still the one in dots.js. To change one, swap its name here: the files are in shared/photos and shared/photos/card
const MORE_PHOTOS = {
  'Outdoor bath': [
    {img: 'bath-day', alt: 'The bath on its timber deck by day, with a towel over the post and the ranges behind', at: '50% 50%'},
    {img: 'bath-taps', alt: 'The side of the bath up close, with its two taps and a silver claw foot', at: '50% 60%'}],
  'Loft bed': [
    {img: 'nest-window', alt: 'A guest reading on the bed, facing the big window and the trees', at: '50% 48%'},
    {img: 'nest-blanket', alt: 'A dark green towel and a soft throw folded at the end of the bed', at: '50% 62%'}],
  'Kitchen': [
    {img: 'kitchen-sink', alt: 'The kitchen sink under the window, with green tiles and a copper jug of banksias', at: '50% 50%'},
    {img: 'kitchen-mugs', alt: 'Two handmade blue-green mugs steaming on the bench', at: '50% 92%'}],
  'Bathroom': [
    {img: 'bathroom-wall', alt: 'The handmade basin on a timber bench, with plants on the shelves', at: '50% 58%'},
    {img: 'bathroom-tiles', alt: 'Blue patterned tiles inside the shower niche', at: '50% 50%'}],
  'Lounge': [
    {img: 'lounge-doors', alt: 'The mustard sofa beside the open glass doors, with the ranges outside', at: '50% 50%'},
    {img: 'lounge-chair', alt: 'The sofa with a grey throw, under a long shelf on the brick wall', at: '50% 70%'}],
  'Grampians view': [
    {img: 'view-seat', alt: 'An open book on the sofa, with the ranges through the glass doors', at: '50% 50%'},
    {img: 'view-ranges', alt: 'Sun coming through the cloud over the ranges, seen from the Nook', at: '50% 50%'}],
  'Creekside bench': [
    {img: 'fire-bowl', alt: 'The steel fire bowl alight, seen between the climbers on the pergola', at: '50% 90%'},
    {img: 'fire-night', alt: 'Two guests lighting the fire bowl under the first stars', at: '60% 50%'}],
  'Front door': [
    {img: 'porch-door', alt: 'The timber porch with the glass side door', at: '50% 55%'},
    {img: 'walk-in', alt: 'Two guests walking down the path towards the Nook', at: '50% 50%'}]
};
const morePhotos = (() => {
  let set = [], at = 0, eaten = 0;
  const arrow = (t, n) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', t); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n < 0 ? 'M14.800 5.200C12.300 7.400 10.200 9.700 8.300 12.100C10.300 14.300 12.400 16.600 15.100 18.700' : 'M9.200 5.200C11.700 7.400 13.800 9.700 15.700 12.100C13.700 14.300 11.600 16.600 8.900 18.700'}"/></svg>`; b.onclick = e => { e.stopPropagation(); go(n); }; return b; };
  const row = where => { const r = document.createElement('div'), d = document.createElement('span'); r.className = 'mpR'; r.hidden = true; r.append(arrow('Photo before', -1), d, arrow('Next photo', 1)); r.addEventListener('click', e => e.stopPropagation()); where(r); return r; };
  const rows = [row(r => shot.after(r)), row(r => big.append(r))], said = document.createElement('p'); said.className = 'mpS'; said.setAttribute('role', 'status'); card.append(said);
  function draw() { rows.forEach(r => { r.hidden = set.length < 2; if (!r.hidden) r.children[1].innerHTML = set.map((s, i) => `<i class="${i === at ? 'on' : ''}"></i>`).join(''); }); }
  const ahead = () => { const n = set[(at + 1) % set.length]; if (n && set.length > 1) new Image().src = 'shared/photos/card/' + n.img + '.jpg'; };
  function go(n) { if (set.length < 2) return; at = (at + n + set.length) % set.length; photo(set[at]); if (big.classList.contains('open')) { showBig(cImg); } said.textContent = `Photo ${at + 1} of ${set.length}`; draw(); ahead(); }
  { const was = openSpot; openSpot = i => { was(i); const s = spots[i]; at = 0; said.textContent = ''; set = s && MORE_PHOTOS[s.id] ? [s.dark && mode !== 'day' ? {...s, ...s.dark} : s, ...MORE_PHOTOS[s.id]] : []; draw(); if (set.length) setTimeout(() => { if (spots[i] === s && card.classList.contains('open')) ahead(); }, 900); }; }
  // a swipe across the photo turns to the next one. Up and down still scrolls the card, and a plain tap still opens the photo
  [shot, big].forEach(e => { let x = 0, y = 0, id = null; e.style.touchAction = 'pan-y'; e.addEventListener('pointerdown', q => { id = q.isPrimary ? q.pointerId : null; x = q.clientX; y = q.clientY; });
    const end = q => { if (q.pointerId !== id) return; id = null; const dx = q.clientX - x, dy = q.clientY - y; if (set.length > 1 && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) { eaten = Date.now(); go(dx < 0 ? 1 : -1); } }; e.addEventListener('pointerup', end); e.addEventListener('pointercancel', () => { id = null; });
    e.addEventListener('click', q => { if (Date.now() - eaten < 350) { q.stopImmediatePropagation(); q.preventDefault(); } }, true); e.addEventListener('dragstart', q => q.preventDefault()); });
  addEventListener('keydown', e => { if (!big.classList.contains('open') || set.length < 2 || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); go(e.key === 'ArrowLeft' ? -1 : 1); }, true);
  const st = document.createElement('style'); st.textContent = `.mpR{display:flex;align-items:center;justify-content:center;gap:2px;clear:both;margin:2px 0 -6px}.mpR[hidden],.card:is(.bird,.item,.sgCard) .mpR{display:none}
.card .mpR button,.big .mpR button{all:unset;box-sizing:border-box;width:44px;height:44px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--ink,#1c1a18);border-radius:50%;-webkit-tap-highlight-color:transparent}.card .mpR button:focus-visible,.big .mpR button:focus-visible{outline:2px solid currentColor}
.mpR svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.mpR span{display:flex;gap:9px;padding:0 4px}.mpR i{width:8px;height:8px;border-radius:50% 46% 52% 48%;border:1.300px solid var(--ink,#1c1a18);box-sizing:border-box}.mpR i.on{background:var(--ink,#1c1a18)}
.big .mpR{position:absolute;left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);margin:0;padding:0 6px;background:#F6EAD0;border-radius:24px;cursor:default}.mpS{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0}`; document.head.append(st);
  return {go, get set() { return set; }, get at() { return at; }};
})();
