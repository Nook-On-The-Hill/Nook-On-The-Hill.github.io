// ===== Bird photo thanks =====
// Every photo of the Nook is Benj's own, so none carries a name (1 January 2027). The eight bird photos are other people's, free to use as long as they are named with the licence.
// Those names live here, in one short list at the very end of the Menu. Don't take it out while those photos are in use.
{ const list = el('menuList'), b = document.createElement('button'); b.type = 'button'; b.id = 'menuThanks'; b.textContent = 'Bird photo thanks'; b.onclick = () => { if (!list.hidden) el('menuB').click(); if (panel !== 'thanks') openPanel('thanks'); }; list.append(b);
  const a = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  PANELS.thanks = ['Bird photo thanks', to => { const who = new Map(); BIRDS.forEach(s => { const k = s.by[0]; if (!who.has(k)) who.set(k, {u: s.by[1], l: []}); who.get(k).l.push(s); });
    put2(to, '<p>Thank you to the photographers who share these bird photos. Each one has been cropped.</p>' + [...who].map(([n, w]) => `<h3>${a(n, w.u)}</h3><p>${w.l.map(s => `${s.name} (${a(s.by[2], s.by[3])})`).join(', ')}</p>`).join('')); }];
  const st = document.createElement('style'), L = 'body #menuPick #menuList>#menuThanks'; st.textContent = `${L}:not([hidden]){grid-column:1/-1!important;min-height:30px;font-size:12px;opacity:.8;text-decoration:underline;text-underline-offset:3px;margin:-4px 0 -8px;justify-content:center}${L}::before{display:none!important}`; document.head.append(st); }
