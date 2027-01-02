// ===== Telling the website what was used =====
// Only for the website version, when it sits inside a page on nookonthehill.com.au. It passes a few fixed words to that page, each once a visit,
// and the page decides whether to count them. There is no tracking code here, nothing is stored and nothing personal is sent.
// If the page around it doesn't answer, everything here still works the same
{ const sent = new Set(), waiting = [], mine = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/; let from = '', heard = false, bookT = 0;
  try { from = (location.ancestorOrigins && location.ancestorOrigins[0]) || (document.referrer ? new URL(document.referrer).origin : ''); } catch (e) {}
  const inside = parent !== window && ((NOOK.pages || []).includes(from) || from === location.origin || (mine.test(from) && mine.test(location.origin)));
  const post = (kind, detail) => { if (inside) try { parent.postMessage({nook3d: 1, kind, detail}, from); } catch (e) {} };
  NOOK.track = (kind, detail) => { const k = kind + ' ' + detail; if (!detail || sent.has(k)) return; sent.add(k); if (heard) post(kind, detail); else { waiting.push([kind, detail]); post('hello', 'page'); } };
  // Says hello until the page answers, because the website's script can arrive after the 3D. What was used before then is kept and passed on
  if (inside) [0, 1000, 3000, 6000, 12000, 25000].forEach(t => setTimeout(() => { if (!heard) post('hello', 'page'); }, t));
  addEventListener('message', e => { if (!inside || e.source !== parent || e.origin !== from || !e.data || e.data.nook3d !== 1) return; if (e.data.ok === 'ready' && !heard) { heard = true; waiting.splice(0).forEach(w => post(...w)); } if (e.data.ok === 'book') clearTimeout(bookT); });
  // A plain link, because window.open didn't get through from inside the frame when checked (2 January 2027)
  const leave = u => { const a = document.createElement('a'); a.href = u; a.target = '_top'; a.dataset.plain = '1'; a.hidden = true; document.body.append(a); a.click(); a.remove(); };
  // Book: once the page has said it is listening, it counts the tap and goes to the book page itself. If it doesn't answer, or was never there, the link does it
  NOOK.trackBook = (e, link, stop) => { if (!inside || e.metaKey || e.ctrlKey || e.shiftKey) return; post('book', stop || 'page'); if (!heard) return; e.preventDefault(); clearTimeout(bookT); bookT = setTimeout(() => leave(link), 500); };
  // Dates picked in the 3D: the website is asked to open the checkout itself, so its own notes about the visit go along. If it doesn't know how yet, the link does it half a second later
  NOOK.trackDates = (e, link, from, to) => { if (!inside || !heard || e.metaKey || e.ctrlKey || e.shiftKey) return; post('dates', from + ' ' + to); e.preventDefault(); clearTimeout(bookT); bookT = setTimeout(() => leave(link), 500); }; }
