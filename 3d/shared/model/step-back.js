// ===== The phone's own Back button =====
// While a moment, the tour, a card, a panel, a photo or a book is open, Back closes that and stays on the page. With nothing open it leaves the page, as usual.
{ const PLAYING = ['bathing', 'waking', 'byFire', 'toasting', 'glassing', 'cupping', 'paddling', 'trying', 'building', 'stargazing', 'lookingup', 'reviewing', 'daying', 'touring', 'picnicking', 'showering', 'rainyin'], has = c => document.body.classList.contains(c);
  const escape = () => document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true})), hikes = () => { const b = el('hikes'); return b && b.getClientRects().length > 0; };
  // Back pressed while a moment or the tour is still getting ready: it leaves that moment as soon as it has begun, rather than the whole page
  const soon = () => (typeof momentPage !== 'undefined' && momentPage.starting()) || littleMoments.begin.busy || tourStart.busy; let waiting = false;
  const leaveSoon = () => { if (waiting) return; waiting = true; let n = 0; const t = setInterval(() => { const on = PLAYING.some(has); if (on || !soon() || ++n > 80) { clearInterval(t); waiting = false; if (on) escape(); } }, 80); };
  // pend and pendItem: a bird or a thing the view is still on its way to
  // what is on top, and how it closes. These are the ways each one already closes
  // the Menu and the list of views count too, each closed by the button that opened it
  const LISTS = [['menuList', 'menuB'], ['viewList', 'viewB']], list = () => LISTS.find(([l]) => el(l) && !el(l).hidden);
  const top = () => list() ? () => el(list()[1]).click() : typeof instantCamera !== 'undefined' && instantCamera.on ? () => instantCamera.back() : typeof localMap !== 'undefined' && localMap.on ? () => localMap.back() : typeof meetMakers !== 'undefined' && meetMakers.on && !panel ? () => meetMakers.back() : typeof natureGuide !== 'undefined' && natureGuide.on ? () => natureGuide.close() : typeof flipbook !== 'undefined' && flipbook.up ? () => flipbook.lower() : typeof storyBook !== 'undefined' && storyBook.on ? () => storyBook.close() : big.classList.contains('open') ? () => big.click() : hikes() ? escape : panel ? () => closePanel() : PLAYING.some(has) ? escape : soon() ? leaveSoon : pend || pendItem ? () => { pend = pendItem = null; } : card.classList.contains('open') ? () => el('close').click() : has('birding') ? () => el('back').click() : has('walking') ? () => el('above').click() : null;
  let held = !!(history.state && history.state.nookOpen);   // true while there is one step for Back to use up
  const hold = () => { if (held || !top()) return; try { history.pushState({nookOpen: 1}, ''); held = true; } catch (e) {} };
  addEventListener('popstate', e => { if (e.state && e.state.nookOpen) { held = true; return; } if (!held) return; held = false; const shut = top(); if (!shut) { history.back(); return; } shut(); setTimeout(hold, 400); });
  const watch = new MutationObserver(hold); [document.body, card, sheet, big].forEach(n => watch.observe(n, {attributes: true, attributeFilter: ['class']}));
  { const t = setInterval(() => { if (el('load') || !el('menuList')) return; clearInterval(t); LISTS.forEach(([l]) => watch.observe(el(l), {attributes: true, attributeFilter: ['hidden']})); }, 200); } }
