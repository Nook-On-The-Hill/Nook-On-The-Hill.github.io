// ===== Room cards open short on a phone =====
// The heading, the first line, a small photo and the button, so you can still see the room you're reading about. "Read more" opens the rest, the same as on the tour (Benj, 2 January 2027)
const shortCards = (() => { const phone = () => innerWidth < 620 && innerHeight > 520, more = document.createElement('button'), words = el('cText'); let full = null;
  more.type = 'button'; more.id = 'cMore'; more.textContent = 'Read more'; words.after(more);
  const P = 'body.paper .card.brief:not(.bird):not(.item)', st = document.createElement('style'); st.textContent = `#card #cMore{position:static;display:none;width:auto;height:auto;line-height:1.3;border:0;background:none;color:inherit;font:inherit;font-size:16px;text-align:left;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;min-height:44px;padding:0 14px 0 0;margin:0;cursor:pointer}
#card.brief:not(.bird):not(.item) #cMore{display:block}${P} #cNat,${P} .mpR{display:none!important}${P}{max-height:58vh!important}
${P} .shot{position:absolute;right:22px;top:66px;width:112px!important;height:92px!important;max-height:none!important;margin:0!important}${P} .shot img{width:100%;height:100%;object-fit:cover}
${P}.pic #cText,${P}.pic #cMore{margin-right:126px}${P}.pic #cText{min-height:66px}`; document.head.append(st);
  // the first line, and the next one too when the first is only a few words
  const first = w => { const re = /[.!?](?=\s)/g; let m; while ((m = re.exec(w))) if (m.index > 34) return w.slice(0, m.index + 1); return w; };
  function open() { if (full === null) return; words.innerHTML = full; full = null; card.classList.remove('brief', 'pic'); }
  more.onclick = () => { open(); el('close').focus({preventScroll: true}); card.scrollTop = 0; };
  { const was = openSpot; openSpot = i => { if (i >= 0) { full = null; card.classList.remove('brief', 'pic'); } was(i); if (i < 0 || !phone() || !spots[i].d || !card.classList.contains('open') || card.matches('.bird,.item') || words.hidden) return; const t = words.textContent, w = spots[i].lead ? t.split('. ').slice(0, spots[i].lead).join('. ') + '.' : first(t); if (w.length > t.length - 20) return; full = words.innerHTML; words.textContent = w; card.classList.add('brief'); card.classList.toggle('pic', !el('shot').hidden && !!el('cImg').getAttribute('src')); }; }
  [['fillItem', () => fillItem, f => { fillItem = f; }], ['fillCard', () => fillCard, f => { fillCard = f; }]].forEach(([, get, set]) => { const was = get(); set(q => { full = null; card.classList.remove('brief', 'pic'); was(q); }); });
  addEventListener('resize', () => { if (!phone()) open(); });
  return {open, get brief() { return full !== null; }}; })();
