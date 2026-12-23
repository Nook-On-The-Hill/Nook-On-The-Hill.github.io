/* Nook nearest-block prompt v1.3 (24 Dec 2026: the card also lifts above the page text on Showit's new publishing system, where
   elements are .shwt-element instead of .se. No change on the current one.)
   v1.2 (9 Dec 2026; v1.2 checks Lodgify's real prices)
   On the book page, when a guest picks Mon to Wed or Tue to Thu in Lodgify's search bar, a card under the bar says
   the Midweek Reset runs Monday to Thursday, with one button that opens the Lodgify checkout for the whole block.
   "Keep my dates" hides it and the guest carries on as before.
   PRICES: before showing, it asks Lodgify's checkout price service for both stays (the same one the checkout uses).
   The card shows only when Monday to Thursday costs no more than the 2 nights picked, and quotes that price. So
   weeks the Midweek Reset promotion doesn't cover (public holidays, Christmas, weeks not yet added in Lodgify),
   minimum stays, bookings and price changes all just mean no card. No answer within 4 seconds means no card.
   LIVE for every visitor since 9 Dec 2026 (Benj's yes). Set LIVE to false to switch it off again; then it shows only
   in a browser that has opened any page with ?nook_preview=blocks (remembered until ?nook_preview=off).
   When LIVE, visitors who allow analytics send nook_block_prompt with nook_result shown, switched or kept, plus the
   stay month, nights and arrival day. Nothing personal and no exact dates. Preview sends no prompt events. */
(function () {
  var LIVE = true;
  var PACKAGE = 'The Midweek Reset';
  var PRICE_URL = 'https://checkout.lodgify.com/api/v2/websites/nookonthehill/rentals/449094/price';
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
  function money(n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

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

  // The block to suggest for these dates, or null. Prices are checked afterwards.
  function suggest(u) {
    var A = day(u.searchParams.get('arrival')), D = day(u.searchParams.get('departure'));
    if (!A || !D || Math.round((D - A) / 864e5) !== 2) return null;
    var a = A.getUTCDay();
    if (a !== 1 && a !== 2) return null;                       // Mon to Wed or Tue to Thu only
    var mon = add(A, a === 1 ? 0 : -1), thu = add(mon, 3), today = new Date();
    if (ymd(mon) < ymd(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 12)))) return null;
    for (var n = 0; n < 3; n++) if (booked[ymd(add(mon, n))]) return null;
    var v = new URL(u.href);
    v.searchParams.set('arrival', ymd(mon)); v.searchParams.set('departure', ymd(thu));
    return { mon: mon, thu: thu, extra: a === 1 ? 'Wednesday' : 'Monday', href: v.href, key: ymd(A) + '|' + ymd(D),
             adults: u.searchParams.get('adults') || '2', picked: [ymd(A), ymd(D)], block: [ymd(mon), ymd(thu)],
             ev: { nook_stay_month: ymd(A).substring(0, 7), nook_nights: 2, nook_arrival_day: DAY[a] } };
  }

  // Lodgify's total for a stay (after promotions), or null if it can't be booked or no answer.
  var prices = {};
  function price(arr, dep, adults, cb) {
    var k = arr + '|' + dep + '|' + adults;
    if (k in prices) return cb(prices[k]);
    var done = false, finish = function (v) { if (done) return; done = true; prices[k] = v; cb(v); };
    setTimeout(function () { done || cb(null); done = true; }, 4000);
    try {
      fetch(PRICE_URL + '?arrival=' + arr + '&departure=' + dep + '&adults=' + encodeURIComponent(adults), { credentials: 'omit' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { var t = j && j.rentalPrice && j.rentalPrice.totalWithPromotions; finish(typeof t === 'number' && t > 0 ? t : null); })
        .catch(function () { finish(null); });
    } catch (e) { finish(null); }
  }
  function priced(s, cb) {
    price(s.picked[0], s.picked[1], s.adults, function (p) {
      if (p === null) return cb(null);
      price(s.block[0], s.block[1], s.adults, function (b) { cb(b !== null && b <= p ? { block: b, picked: p } : null); });
    });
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
  function lift(bar) { var se = bar.closest && bar.closest('.se, .shwt-element'); if (se && !lifted) { lifted = { el: se, z: se.style.zIndex }; se.style.zIndex = '30'; } }
  function remove() {
    if (card && card.parentNode) card.parentNode.removeChild(card);
    card = null;
    if (lifted) { lifted.el.style.zIndex = lifted.z; lifted = null; }
  }
  function render(bar, s, pr) {
    remove();
    card = el('div', 'position:relative;z-index:5;box-sizing:border-box;max-width:600px;margin:12px auto 0;padding:16px;' +
      'background:#fbf7f1;border:1px solid #d9c3a0;border-radius:8px;text-align:left;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#2b2116;');
    card.id = 'nook-block-prompt';
    var btn = bar.querySelector('a[href*="lodgify.com"]');      // as wide as Lodgify's Search button
    if (btn && btn.offsetWidth > 200) card.style.maxWidth = btn.offsetWidth + 'px';
    card.appendChild(el('div', 'font-family:"Roboto Slab",Georgia,serif;font-size:16px;line-height:1.35;margin:0 0 6px;', 'Midweek stays run Monday to Thursday'));
    card.appendChild(el('div', 'font-size:14px;line-height:1.5;margin:0 0 12px;color:#4a4036;',
      PACKAGE + ' is 3 nights for ' + money(pr.block) + (pr.block === pr.picked ? ', the same as' : ', less than') +
      ' the 2 nights you picked. Stay ' + s.extra + ' night too?'));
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
    var href = lastHref = a.href;
    var u; try { u = new URL(href); } catch (e) { return; }
    var s = suggest(u);
    if (!s || kept[s.key]) return remove();
    priced(s, function (pr) {
      if (href !== lastHref) return;                           // the guest changed dates while we asked
      if (!pr) return remove();
      render(bar, s, pr);
    });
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
