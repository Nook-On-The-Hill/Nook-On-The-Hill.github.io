/* Nook nearest-block prompt v1.1 (8 Dec 2026; v1.1 skips public holidays)
   On the book page, when a guest picks Mon to Wed or Tue to Thu in Lodgify's search bar, a card under the bar says
   the Midweek Reset runs Monday to Thursday, with one button that opens the Lodgify checkout for the whole block.
   "Keep my dates" hides it and the guest carries on as before. Two midweek nights cost the same as the Midweek Reset
   (checked 7 Dec 2026), so the card says so; set SAME_PRICE to false if the rates ever differ.
   PREVIEW FIRST: the card shows only in a browser that has opened any page with ?nook_preview=blocks (remembered
   on that device until ?nook_preview=off). Set LIVE to true to show it to every visitor.
   Not shown over Christmas (18 Dec to 3 Jan) or Easter (Thursday before Good Friday to the Tuesday after), when the
   4-night minimum applies, or when a block night is a Victorian public holiday or the night before one (3-night
   minimum and every night $750, Benj 8 Dec 2026: Australia Day, Labour Day, Anzac Day, King's Birthday, Grand Final
   Friday, Melbourne Cup); not when the extra night is in the past; not when the calendar showed it as booked.
   When LIVE, visitors who allow analytics send nook_block_prompt with nook_result shown, switched or kept, plus the
   stay month, nights and arrival day. Nothing personal and no exact dates. Preview sends no prompt events. */
(function () {
  var LIVE = false;
  var SAME_PRICE = true;
  var PACKAGE = 'The Midweek Reset', PRICE = '$1,300';
  var KEY = 'nook_preview_blocks';
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function preview() {
    try {
      var p = new URLSearchParams(location.search).get('nook_preview');
      if (p === 'blocks') localStorage.setItem(KEY, '1');
      if (p === 'off') localStorage.removeItem(KEY);
      return localStorage.getItem(KEY) === '1';
    } catch (e) { return false; }
  }
  var isPreview = preview();
  if (!LIVE && !isPreview) return;

  function day(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? new Date(s + 'T12:00:00Z') : null; }
  function ymd(d) { return d.toISOString().substring(0, 10); }
  function add(d, n) { return new Date(d.getTime() + n * 864e5); }
  function nice(d) { return DAY[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MON[d.getUTCMonth()]; }
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
        g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
        l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(Date.UTC(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1, 12));
  }
  function nth(y, m, wd, n) { var d = new Date(Date.UTC(y, m, 1, 12)); return add(d, (wd - d.getUTCDay() + 7) % 7 + 7 * (n - 1)); }
  function holidays(y) {
    var aus = new Date(Date.UTC(y, 0, 26, 12)), w = aus.getUTCDay();
    if (w === 6) aus = add(aus, 2); else if (w === 0) aus = add(aus, 1);   // Monday after when on a weekend
    var sep30 = new Date(Date.UTC(y, 8, 30, 12)), lastSat = add(sep30, -((sep30.getUTCDay() + 1) % 7));
    return [aus, nth(y, 2, 1, 2), new Date(Date.UTC(y, 3, 25, 12)), nth(y, 5, 1, 2), add(lastSat, -1), nth(y, 10, 2, 1)].map(ymd);
  }
  function special(night) {
    var m = night.getUTCMonth(), dd = night.getUTCDate();
    if ((m === 11 && dd >= 18) || (m === 0 && dd <= 3)) return true;
    var e = easter(night.getUTCFullYear());
    if (night >= add(e, -3) && night <= add(e, 1)) return true;
    var h = holidays(night.getUTCFullYear());                    // the holiday and the night before it
    return h.indexOf(ymd(night)) >= 0 || h.indexOf(ymd(add(night, 1))) >= 0;
  }

  // Nights the calendar showed as booked. Read only while nothing is selected: once a check-in is picked, Lodgify
  // also marks the days before it unavailable.
  var booked = {};
  function record() {
    var cells = document.querySelectorAll('[data-testid^="calendar-calendar-cell-"]');
    if (!cells.length) return;
    for (var i = 0; i < cells.length; i++) if (/(^|\s)selected(\s|$)/.test(cells[i].className)) return;
    for (var j = 0; j < cells.length; j++) {
      var m = /(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(cells[j].getAttribute('aria-label') || '');
      var mi = m ? MONTHS.indexOf(m[2]) : -1;
      if (mi < 0) continue;
      booked[ymd(new Date(Date.UTC(+m[3], mi, +m[1], 12)))] = /(^|\s)unavailable(\s|$)/.test(cells[j].className);
    }
  }

  // The block to suggest for these dates, or null.
  function suggest(u) {
    var A = day(u.searchParams.get('arrival')), D = day(u.searchParams.get('departure'));
    if (!A || !D || Math.round((D - A) / 864e5) !== 2) return null;
    var a = A.getUTCDay();
    if (a !== 1 && a !== 2) return null;                       // Mon to Wed or Tue to Thu only
    var mon = add(A, a === 1 ? 0 : -1), thu = add(mon, 3), today = new Date();
    if (ymd(mon) < ymd(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 12)))) return null;
    for (var n = 0; n < 3; n++) { var night = add(mon, n); if (special(night) || booked[ymd(night)]) return null; }
    var v = new URL(u.href);
    v.searchParams.set('arrival', ymd(mon)); v.searchParams.set('departure', ymd(thu));
    return { mon: mon, thu: thu, extra: a === 1 ? 'Wednesday' : 'Monday', href: v.href, key: ymd(A) + '|' + ymd(D),
             ev: { nook_stay_month: ymd(A).substring(0, 7), nook_nights: 2, nook_arrival_day: DAY[a] } };
  }

  function send(result, s) {
    if (!LIVE) { try { console.info('[Nook] block prompt (preview, not sent):', result, s.key); } catch (e) {} return; }
    try {
      var c = window.nookConsent && window.nookConsent();
      if (!(c && c.analytics) || typeof window.gtag !== 'function') return;
      var p = { nook_result: result, transport_type: 'beacon' };
      for (var k in s.ev) p[k] = s.ev[k];
      window.gtag('event', 'nook_block_prompt', p);
    } catch (e) {}
  }

  function el(tag, css, text) { var e = document.createElement(tag); e.style.cssText = css; if (text) e.textContent = text; return e; }
  var card = null, lastHref = '', kept = {}, shown = {}, lifted = null;
  // Showit scales each page element with a transform, which traps the card's z-index inside the search bar's
  // element, so the package text placed below would paint over it. Lift that element while the card shows.
  function lift(bar) { var se = bar.closest && bar.closest('.se'); if (se && !lifted) { lifted = { el: se, z: se.style.zIndex }; se.style.zIndex = '30'; } }
  function remove() {
    if (card && card.parentNode) card.parentNode.removeChild(card);
    card = null;
    if (lifted) { lifted.el.style.zIndex = lifted.z; lifted = null; }
  }
  function render(bar, s) {
    remove();
    card = el('div', 'position:relative;z-index:5;box-sizing:border-box;max-width:600px;margin:12px auto 0;padding:16px;' +
      'background:#fbf7f1;border:1px solid #d9c3a0;border-radius:8px;text-align:left;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#2b2116;');
    card.id = 'nook-block-prompt';
    var btn = bar.querySelector('a[href*="lodgify.com"]');      // as wide as Lodgify's Search button
    if (btn && btn.offsetWidth > 200) card.style.maxWidth = btn.offsetWidth + 'px';
    card.appendChild(el('div', 'font-family:"Roboto Slab",Georgia,serif;font-size:16px;line-height:1.35;margin:0 0 6px;', 'Midweek stays run Monday to Thursday'));
    card.appendChild(el('div', 'font-size:14px;line-height:1.5;margin:0 0 12px;color:#4a4036;',
      PACKAGE + ' is 3 nights for ' + PRICE + (SAME_PRICE ? ', the same as the 2 nights you picked' : '') + '. Stay ' + s.extra + ' night too?'));
    var go = el('a', 'display:block;text-align:center;background:#2b2116;color:#fbf7f1;text-decoration:none;padding:11px 12px;border-radius:6px;font-size:14px;margin:0 0 8px;',
      'Book ' + nice(s.mon) + ' to ' + nice(s.thu));
    go.href = s.href; go.id = 'nook-block-go';
    go.addEventListener('click', function () { send('switched', s); });
    var keep = el('button', 'display:block;width:100%;background:none;border:0;padding:4px;font:inherit;font-size:13px;color:#6b5d4d;text-decoration:underline;cursor:pointer;', 'Keep my dates');
    keep.type = 'button'; keep.id = 'nook-block-keep';
    keep.addEventListener('click', function () { kept[s.key] = 1; send('kept', s); remove(); });
    card.appendChild(go); card.appendChild(keep);
    bar.parentNode.insertBefore(card, bar.nextSibling);
    lift(bar);
    if (!shown[s.key]) { shown[s.key] = 1; send('shown', s); }
  }

  function check() {
    record();
    var bar = document.getElementById('lodgify-search-bar');
    var a = bar && bar.querySelector('a[href*="lodgify.com"]');
    if (!a) return;
    if (a.href === lastHref && (card ? card.isConnected : true)) return;
    lastHref = a.href;
    var u; try { u = new URL(a.href); } catch (e) { return; }
    var s = suggest(u);
    if (!s || kept[s.key]) return remove();
    render(bar, s);
  }

  var timer = null;
  function soon() { if (!timer) timer = setTimeout(function () { timer = null; check(); }, 60); }
  function start() {
    if (!document.getElementById('lodgify-search-bar')) return false;
    new MutationObserver(soon).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href', 'class'] });
    check();
    return true;
  }
  var tries = 0;
  (function wait() { if (start() || ++tries > 60) return; setTimeout(wait, 500); })();
  window.__nookBlocks = isPreview ? 'preview' : 'live';
})();
