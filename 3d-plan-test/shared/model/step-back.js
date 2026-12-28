// ===== The phone's own Back button =====
// While a moment, the tour, a card, a panel, a photo or a book is open, Back closes that and stays on the page. With nothing open it leaves the page, as usual.
{ const PLAYING = ['bathing', 'waking', 'byFire', 'toasting', 'glassing', 'cupping', 'paddling', 'trying', 'building', 'stargazing', 'lookingup', 'reviewing', 'daying', 'touring', 'picnicking', 'showering', 'rainyin'], has = c => document.body.classList.contains(c);
  const escape = () => document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true})), hikes = () => { const b = el('hikes'); return b && b.getClientRects().length > 0; };
  // what is on top, and how it closes. These are the ways each one already closes
  const top = () => typeof natureGuide !== 'undefined' && natureGuide.on ? () => natureGuide.close() : typeof storyBook !== 'undefined' && storyBook.on ? () => storyBook.close() : big.classList.contains('open') ? () => big.click() : hikes() ? escape : panel ? () => closePanel() : PLAYING.some(has) ? escape : card.classList.contains('open') ? () => el('close').click() : has('birding') ? () => el('back').click() : has('walking') ? () => el('above').click() : null;
  let held = !!(history.state && history.state.nookOpen);   // true while there is one step for Back to use up
  const hold = () => { if (held || !top()) return; try { history.pushState({nookOpen: 1}, ''); held = true; } catch (e) {} };
  addEventListener('popstate', e => { if (e.state && e.state.nookOpen) { held = true; return; } if (!held) return; held = false; const shut = top(); if (!shut) { history.back(); return; } shut(); setTimeout(hold, 400); });
  const watch = new MutationObserver(hold); [document.body, card, sheet, big].forEach(n => watch.observe(n, {attributes: true, attributeFilter: ['class']})); }
