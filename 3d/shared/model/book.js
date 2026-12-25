// ===== The Book buttons =====
// The address comes from the version's own settings
const BOOK = (NOOK.book && NOOK.book.link) || '';
document.querySelectorAll('a.book').forEach(a => { if (BOOK) { a.href = BOOK; a.addEventListener('click', e => { if (NOOK.trackBook) NOOK.trackBook(e, BOOK, tourRun && 'stop_' + (tourRun.i + 1)); }); return; } a.href = '#'; let t; a.onclick = e => { e.preventDefault(); const m = el('shareMsg'); m.textContent = 'Booking link still to be added'; m.classList.add('on'); clearTimeout(t); t = setTimeout(() => m.classList.remove('on'), 2600); }; });
