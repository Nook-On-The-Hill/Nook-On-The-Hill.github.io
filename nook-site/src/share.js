/* Nook share dates v1.2 (24 Dec 2026, Benj: "let's implement these": the Still thinking it over? card ends with a gift line, "Is it a
   present? Give a gift certificate and let them choose the dates.", linking to the gift page. Both December gift buyers were
   looking for a stay first, and one said a gift saved him picking dates. Counted as nook_engage share, Detail gift. Behind its
   own switch, GIFT_LIVE, off until Benj has tried it.)
   v1.1 (24 Dec 2026: the button and cards also lift above the page text on Showit's new publishing system, where
   elements are .shwt-element instead of .se, and the cards keep a margin on a phone there. No change on the current one.)
   v1.0 (24 Dec 2026; Benj: "yes I'd like you to build those on a test branch"; mockup "Nook share button options")
   Three things on the book page, one at a time:
   1. BUTTON: once dates are picked in Lodgify's search bar, "Send these dates to someone" sits under Search. It opens the
      phone's own share menu (text, WhatsApp, email). Where there is none (Android's in-app browsers such as Facebook's, some
      computers) it copies the message and link instead. The Nook sends nothing and learns nothing about who it went to.
   2. BACK CARD: a guest who pressed Search and comes back from the checkout in the same tab sees "Still thinking it over?"
      with Send these dates and Go back to booking. Only while Lodgify can still take the booking.
   3. SHARED CARD: whoever opens a shared link sees the dates, today's price and Book these dates. If the dates have gone it
      says so and offers the date alert instead.
   The two cards take the search bar's place and "Choose other dates" brings the bar back. The button steps aside for the
   midweek prompt and the date alerts card.
   THE LINK is built from scratch: the book page, the dates, the guests and utm_source=share. No click IDs, cookie choice or
   Google Analytics link code, so the person opening it is never mistaken for the sender. utm_content says only which kind of
   visit it was shared from (meta, google or site), so ad results stay fair.
   MEASURED for visitors who allow analytics, as nook_engage with nook_what "share", which the vault's Site Events tab already
   collects (Kind share, Detail below): sent, copied, back_card, opened, opened_gone, book. No exact dates, nothing personal.
   The dates a guest searched are kept in this tab only (session storage), so the back card knows what to offer.
   LIVE for every visitor since 24 Dec 2026 (Benj, after trying the test page on his phone: "worked great, let's go live").
   Set LIVE to false to switch it off again; then only a browser that has opened any page with ?nook_preview=share sees it
   (remembered until ?nook_preview=off), or the test page preview/book.html, and it sends no events. */
(function () {
  var LIVE = true;
  var KEY = 'nook_preview_share';
  var HOME = 'https://nookonthehill.com.au/', BOOK = HOME + 'book';
  var CHECKOUT = 'https://checkout.lodgify.com/en/nookonthehill/449094/reservation?currency=AUD';
  var PRICE_URL = 'https://checkout.lodgify.com/api/v2/websites/nookonthehill/rentals/449094/price';
  var LAST = 'nook_share_last', CLOSED = 'nook_share_closed';
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function preview() {
    try {
      var p = new URLSearchParams(location.search).get('nook_preview');
      if (p === 'share') localStorage.setItem(KEY, '1');
      if (p === 'off') localStorage.removeItem(KEY);
      return localStorage.getItem(KEY) === '1';
    } catch (e) { return false; }
  }
  var isPreview = preview();

  // The gift line (24 Dec 2026): for someone buying a stay as a present, picking dates is the hard part. Not live yet
  // (GIFT_LIVE false): only a browser that opens any page with ?nook_preview=gift sees it (?nook_preview=off stops).
  var GIFT_LIVE = false, GIFT_KEY = 'nook_preview_gift';
  function giftOn() {
    try {
      var p = new URLSearchParams(location.search).get('nook_preview');
      if (p === 'gift') localStorage.setItem(GIFT_KEY, '1');
      if (p === 'off') localStorage.removeItem(GIFT_KEY);
      return GIFT_LIVE || localStorage.getItem(GIFT_KEY) === '1';
    } catch (e) { return GIFT_LIVE; }
  }
  var showGift = giftOn();
  if (!LIVE && !isPreview) return;

  function day(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? new Date(s + 'T12:00:00Z') : null; }
  function today() { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12)); }
  function money(n) { return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k) || ''; sessionStorage.setItem(k, v); } catch (e) {} return ''; }

  // A stay: { a, d, g } as text, or null when the dates make no sense (past, under 2 nights, over 30).
  function stay(a, d, g) {
    var A = day(a), D = day(d);
    if (!A || !D || isNaN(A) || isNaN(D)) return null;
    var n = Math.round((D - A) / 864e5);
    if (A < today() || n < 2 || n > 30) return null;
    g = Number(g); g = g >= 1 && g <= 9 ? Math.floor(g) : 2;
    return { a: a, d: d, g: g, n: n, A: A, D: D, key: a + '_' + d };
  }
  // "Fri 12 to Sun 14 Feb", "Fri 29 Jan to Mon 1 Feb", with the year only when it isn't this year or next.
  function words(s, long) {
    var m = function (d) { var t = MONTHS[d.getUTCMonth()]; return long ? t : t.substring(0, 3); };
    var p = function (d) { return DAY[d.getUTCDay()] + ' ' + d.getUTCDate(); };
    var far = s.A.getUTCFullYear() > today().getUTCFullYear() + 1 ? ' ' + s.D.getUTCFullYear() : '';
    return p(s.A) + (m(s.A) === m(s.D) ? '' : ' ' + m(s.A)) + ' to ' + p(s.D) + ' ' + m(s.D) + far;
  }

  // Which kind of visit this is, for utm_content. The click ID code keeps these two in the tab, with consent only.
  function from() { return sess('nook_meta_paid') ? 'meta' : sess('nook_gclid') ? 'google' : 'site'; }
  function shareUrl(s) {
    var base = /(^|\.)nookonthehill\.com\.au$/.test(location.hostname) ? BOOK : location.origin + location.pathname;   // the test page shares itself
    return base + '?dates=' + s.key + '&guests=' + s.g + '&utm_source=share&utm_medium=referral&utm_campaign=dates&utm_content=' + from();
  }
  function shareText(s) { return words(s) + ' at Nook On The Hill in the Grampians. What do you think?'; }

  function bar() { return document.getElementById('lodgify-search-bar'); }
  function barLink() { var b = bar(); return b && b.querySelector('a[href*="lodgify.com"]'); }
  // The Lodgify checkout for a stay, on the search bar's own link when it is there.
  function bookUrl(s) {
    var a = barLink(), u;
    try { u = new URL(a ? a.href : CHECKOUT); if (!/^\/.*reservation/.test(u.pathname)) u = new URL(CHECKOUT); } catch (e) { u = new URL(CHECKOUT); }
    u.searchParams.set('arrival', s.a); u.searchParams.set('departure', s.d); u.searchParams.set('adults', s.g);
    return u.href;
  }

  // Lodgify's answer for a stay: { ok: true, total } can be booked, { ok: false } can't, null no answer in 4 seconds.
  function price(s, cb) {
    var done = false, finish = function (v) { if (!done) { done = true; cb(v); } };
    setTimeout(function () { finish(null); }, 4000);
    try {
      fetch(PRICE_URL + '?arrival=' + s.a + '&departure=' + s.d + '&adults=' + s.g, { credentials: 'omit' })
        .then(function (r) {
          if (r.status >= 400 && r.status < 500 && r.status !== 429) return finish({ ok: false });
          if (!r.ok) return finish(null);
          return r.json().then(function (j) { var t = j && j.rentalPrice && j.rentalPrice.totalWithPromotions; finish(typeof t === 'number' && t > 0 ? { ok: true, total: t } : null); });
        }).catch(function () { finish(null); });
    } catch (e) { finish(null); }
  }

  function send(what, s) {
    if (!LIVE) { try { console.info('[Nook] share (preview, not sent):', what, s.key); } catch (e) {} return; }
    try {
      var c = window.nookConsent && window.nookConsent();
      if (!(c && c.analytics) || typeof window.gtag !== 'function') return;
      window.gtag('event', 'nook_engage', { nook_what: 'share', nook_section: what, nook_stay_month: s.a.substring(0, 7), nook_nights: s.n,
        nook_arrival_day: DAY[s.A.getUTCDay()], transport_type: 'beacon' });
    } catch (e) {}
  }

  // ── Sharing ──
  function copyOld(t) {
    try {
      var x = document.createElement('textarea'); x.value = t; x.setAttribute('readonly', '');
      x.style.cssText = 'position:fixed;top:0;left:-9999px;font-size:16px;'; document.body.appendChild(x);
      x.select(); x.setSelectionRange(0, t.length); var ok = document.execCommand('copy'); document.body.removeChild(x); return ok;
    } catch (e) { return false; }
  }
  function share(s, btn, label) {
    var url = shareUrl(s), text = shareText(s);
    if (typeof navigator.share === 'function') {
      navigator.share({ title: 'Nook On The Hill', text: text, url: url }).then(function () { send('sent', s); }, function (e) {
        if (!e || e.name !== 'AbortError') copy();             // closing the share menu is not an error
      });
      return;
    }
    copy();
    function copy() {
      var all = text + ' ' + url, told = function (ok) {
        if (ok) { label.textContent = 'Copied. Paste it into a message'; send('copied', s); setTimeout(function () { label.textContent = label.getAttribute('data-was'); }, 5000); }
        else byHand(btn, all);
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(all).then(function () { told(true); }, function () { told(copyOld(all)); });
        else told(copyOld(all));
      } catch (e) { told(copyOld(all)); }
    }
  }
  // Last resort: a box with the message in it, ready to copy by hand.
  function byHand(btn, all) {
    if (document.getElementById('nook-share-text')) return;
    var t = el('textarea', 'display:block;box-sizing:border-box;width:100%;height:92px;margin-top:8px;padding:10px;border:1px solid #cdb995;border-radius:6px;background:#fff;color:#2b2116;font:inherit;font-size:16px;');
    t.id = 'nook-share-text'; t.readOnly = true; t.value = all; t.setAttribute('aria-label', 'Copy this message');
    btn.parentNode.insertBefore(t, btn.nextSibling); t.focus(); t.select();
  }

  // ── Pieces on the page ──
  var FONT = 'font-family:"Plus Jakarta Sans",Arial,sans-serif;';
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  function icon() {
    var NS = 'http://www.w3.org/2000/svg', v = document.createElementNS(NS, 'svg');
    [['width', 18], ['height', 18], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', 1.8], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'], ['aria-hidden', 'true']]
      .forEach(function (a) { v.setAttribute(a[0], a[1]); });
    ['M12 15V3', 'M8 7l4-4 4 4', 'M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7'].forEach(function (d) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); v.appendChild(p); });
    return v;
  }
  function shareButton(id, css, text, get) {
    var b = el('button', 'display:flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box;width:100%;min-height:44px;padding:10px 12px;cursor:pointer;' + FONT + css);
    b.type = 'button'; b.id = id;
    var l = el('span', '', text); l.setAttribute('data-was', text); l.setAttribute('role', 'status');
    b.appendChild(icon()); b.appendChild(l);
    b.addEventListener('click', function () { var s = get(); if (s) share(s, b, l); });
    return b;
  }
  // Showit scales each page element with a transform, which traps what's inside under the text below it. A class of our own
  // lifts the search bar's element, so it never fights with the midweek prompt and date alerts, which set its z-index directly.
  function css() {
    if (document.getElementById('nook-share-css')) return;
    var st = el('style'); st.id = 'nook-share-css';
    st.textContent = '.nook-share-lift{z-index:30!important}.nook-share-away{display:none!important}' +
      '#nook-share-card .nook-row{display:flex;flex-wrap:wrap;gap:10px}#nook-share-card .nook-row>*{flex:1 1 220px}';
    (document.head || document.documentElement).appendChild(st);
  }
  function lift(on) { var b = bar(), se = b && b.closest && b.closest('.se, .shwt-element'); if (se && se.classList.contains('nook-share-lift') !== on) se.classList.toggle('nook-share-lift', on); }
  function put(node) { css(); var b = bar(); b.parentNode.insertBefore(node, b.nextSibling); lift(true); }

  // 1. The button under the search bar.
  var row = null, picked = null, card = null;
  function hideButton() { if (row && row.parentNode) row.parentNode.removeChild(row); row = null; if (!card) lift(false); }
  function check() {
    var a = barLink(), s = null;
    if (a && !card) try { var u = new URL(a.href); s = stay(u.searchParams.get('arrival'), u.searchParams.get('departure'), u.searchParams.get('adults')); } catch (e) {}
    if (!s || document.getElementById('nook-block-prompt') || document.getElementById('nook-alert-card')) { if (row) hideButton(); return; }
    if (picked && picked.key !== s.key && row) hideButton();    // other dates: start again, so "Copied" never sits on the wrong ones
    picked = s;
    if (row && row.isConnected) return;
    row = el('div', 'position:relative;z-index:4;box-sizing:border-box;margin:8px auto 0;');
    row.id = 'nook-share-row';
    row.style.maxWidth = (a.offsetWidth > 200 ? a.offsetWidth : 320) + 'px';   // as wide as Lodgify's Search button on a phone
    row.appendChild(shareButton('nook-share-go', 'background:#231d19;color:#f3e4d0;border:1px solid #f3e4d0;border-radius:0;font-size:15px;', 'Send these dates to someone', function () { return picked; }));
    put(row);
  }

  // 2 and 3. A card in the search bar's place.
  function closeCard(s) {
    if (card && card.parentNode) card.parentNode.removeChild(card);
    card = null;
    var b = bar(); if (b) b.classList.remove('nook-share-away');
    lift(false);
    if (s) sess(CLOSED, s.key);
    check();
  }
  function link(id, text, href, again) {
    var a = el('a', 'display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:44px;padding:10px 12px;border:1px solid #2b2116;border-radius:6px;text-decoration:none;text-align:center;font-size:15px;' +
      (again ? 'background:none;color:#2b2116;' : 'background:#2b2116;color:#fbf7f1;'), text);
    a.id = id; a.href = href;
    if (again) a.setAttribute('data-nook-again', '1');          // events.js: the same guest's same dates, not a new search
    return a;
  }
  function plain(id, text, solid) {
    var b = el('button', 'box-sizing:border-box;min-height:44px;padding:10px 12px;border:1px solid #2b2116;border-radius:6px;font:inherit;font-size:15px;cursor:pointer;' + (solid ? 'background:#2b2116;color:#fbf7f1;' : 'background:none;color:#2b2116;'), text);
    b.type = 'button'; b.id = id; return b;
  }
  function show(s, over, title, body, buttons, gift) {
    if (row) hideButton();
    if (card && card.parentNode) card.parentNode.removeChild(card);
    card = el('div', 'position:relative;z-index:5;box-sizing:border-box;width:calc(100% - 28px);max-width:600px;margin:6px auto 0;padding:16px 18px;background:#fbf7f1;border:1px solid #d9c3a0;border-radius:8px;text-align:left;color:#2b2116;' + FONT);
    var b0 = bar();                                              // Showit's new system: the bar's box is wider than a phone, so keep the card on the screen
    if (b0 && b0.closest('.shwt-element')) card.style.width = 'min(calc(100% - 28px), calc(100vw - 28px))';
    card.id = 'nook-share-card'; card.setAttribute('role', 'region'); card.setAttribute('aria-label', title);
    if (over) card.appendChild(el('div', 'font-size:14px;line-height:1.4;margin:0 0 4px;color:#6b5d4d;', over));
    card.appendChild(el('div', 'font-family:"Roboto Slab",Georgia,serif;font-size:20px;line-height:1.35;margin:0 0 8px;', title));
    card.appendChild(el('div', 'font-size:15px;line-height:1.5;margin:0 0 14px;color:#4a4036;', body));
    var r = el('div'); r.className = 'nook-row';
    buttons.forEach(function (b) { r.appendChild(b); });
    card.appendChild(r);
    if (gift && showGift) {
      var g = el('a', 'display:block;margin:12px 0 2px;font-size:14px;line-height:1.5;text-align:center;color:#4a4036;text-decoration:underline;', gift);
      g.id = 'nook-share-gift'; g.href = HOME + 'gift-certificate';
      g.addEventListener('click', function () { send('gift', s); });
      card.appendChild(g);
    }
    var other = el('button', 'display:block;width:100%;min-height:36px;margin:6px 0 -8px;background:none;border:0;font:inherit;font-size:14px;color:#6b5d4d;text-decoration:underline;cursor:pointer;', 'Choose other dates');
    other.type = 'button'; other.id = 'nook-share-other';
    other.addEventListener('click', function () { closeCard(s); });
    card.appendChild(other);
    put(card);
    bar().classList.add('nook-share-away');                      // last, so the bar is only hidden once the card is in place
  }
  function backCard(s) {
    price(s, function (p) {
      if (!p || !p.ok || card) return;
      show(s, '', 'Still thinking it over?', words(s, true) + ' is still free. Send the dates to whoever you\u2019re coming with, or to yourself for later.', [
        shareButton('nook-share-go', 'background:#2b2116;color:#fbf7f1;border:1px solid #2b2116;border-radius:6px;font-size:15px;', 'Send these dates', function () { return s; }),
        link('nook-share-book', 'Go back to booking', bookUrl(s), true)],
        'Is it a present? Give a gift certificate and let them choose the dates.');
      send('back_card', s);
    });
  }
  function sharedCard(s) {
    price(s, function (p) {
      if (card) return;
      var over = 'These dates were sent to you', gone = p && !p.ok, first;
      if (gone) {
        var alert = typeof window.__nookAlertsOpen === 'function' && s.n <= 14;
        first = plain('nook-share-alert', alert ? 'Email me if they come free' : 'See the Nook', true);
        first.addEventListener('click', function () { if (!alert) { location.href = HOME; return; } closeCard(s); window.__nookAlertsOpen(s.a, s.d, 'shared_link'); });
        show(s, over, words(s, true), 'Sorry, these dates can\u2019t be booked any more.', [first]);
        return send('opened_gone', s);
      }
      first = link('nook-share-book', p ? 'Book these dates' : 'Check these dates', bookUrl(s));
      first.addEventListener('click', function () { send('book', s); });
      var look = link('nook-share-look', 'See the Nook first', HOME, true);
      show(s, over, words(s, true), p ? s.n + ' nights for ' + money(p.total) + ', and still free right now.' : s.n + ' nights at Nook On The Hill in the Grampians.', [first, look]);
      send('opened', s);
    });
  }

  // Which card, if any, belongs on this visit.
  function arrive() {
    if (card) return;
    var q = null, m = null;
    try { q = new URLSearchParams(location.search); m = (q.get('dates') || '').match(/^(\d{4}-\d{2}-\d{2})_(\d{4}-\d{2}-\d{2})$/); } catch (e) {}
    var s = m && stay(m[1], m[2], q.get('guests')), l;
    if (s && sess(CLOSED) !== s.key) return sharedCard(s);
    try { l = JSON.parse(sess(LAST) || 'null'); } catch (e) {}
    s = l && stay(l.a, l.d, l.g);
    if (s && sess(CLOSED) !== s.key) backCard(s);
  }
  // Remember the dates when a guest heads to the checkout with them.
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('a[href*="lodgify.com"]');
    if (!a) return;
    try {
      var u = new URL(a.href), s = stay(u.searchParams.get('arrival'), u.searchParams.get('departure'), u.searchParams.get('adults'));
      if (s) { sess(LAST, JSON.stringify({ a: s.a, d: s.d, g: s.g })); if (sess(CLOSED) === s.key) sess(CLOSED, ''); }
    } catch (e) {}
  }, true);

  var timer = null;
  function soon() { if (!timer) timer = setTimeout(function () { timer = null; check(); }, 80); }
  function start() {
    if (!bar()) return false;
    new MutationObserver(soon).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href', 'class'] });
    check(); arrive();
    window.addEventListener('pageshow', function (e) { if (e.persisted) arrive(); });   // back button, page kept as it was
    return true;
  }
  var tries = 0;
  (function wait() { if (start() || ++tries > 60) return; setTimeout(wait, 500); })();
  window.__nookShare = isPreview ? 'preview' : 'live';
})();
