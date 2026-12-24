/* Nook date alerts card v1.7 (24 Dec 2026, Benj: "let's implement these": under No thanks the card adds "Is it a present? A gift
   certificate lets them choose their own dates.", linking to the gift page. Counted as nook_engage share, Detail gift_alert.
   Behind its own switch, GIFT_LIVE, off until Benj has tried it.)
   v1.6 (24 Dec 2026: the card also lifts above the page text on Showit's new publishing system, which names
   its elements .shwt-element instead of .se; without it the text below shows through the card. That system also
   strips plain tick boxes to nothing, so the "Email me" tick asks for the browser's own look. No change on the current one.)
   v1.5 (11 Dec 2026; Benj's yes to the plan "Date alerts: plan for approval"; v1.1, Benj: guests may
   never tap a booked date, so the calendar now says so: while it shows booked dates (Lodgify crosses them out), a note sits
   just under it, "Crossed-out dates are booked. Tap one and we'll email you if it comes free." (tapping the note opens the card with no dates yet), and on a
   computer, pointing at a booked date shows "Booked. Tap to get an email if it comes free."
   v1.2, Benj: Lodgify shows its own "Not available for check-in/check-out" tooltip on the same dates, so the two boxes
   overlapped. While our tooltip shows, Lodgify's is hidden; on free weekend days ours doesn't show, so Lodgify's stays.
   Also v1.2: on an iPhone the date boxes were taller than the other boxes and the check-out box ran past the card's edge;
   all boxes are now 42px high with no browser styling, and 16px text on touch screens so Safari doesn't zoom in.
   v1.3, Benj: guests could change the card's dates to a weekend check-in or a Friday or Saturday check-out. A Saturday or
   Sunday check-in now moves to that weekend's Friday at once, with a note (or to the Monday after, if that Friday is today or
   past), and check-out is a list of the allowed days only, "Sun 14 Feb (2 nights)": 2 to 14 nights, never a Friday or
   Saturday. Check-in and check-out sit one under the other so the list fits a phone. Tapping a booked day of a weekend
   whose Friday is today or past opens the card with no dates, rather than a check-in that can't be watched.
   v1.4, Benj: a short line above the dates says the rules up front: "Check-in is Monday to Friday and check-out Sunday to
   Thursday, with a two-night minimum.")
   On the book page, a guest who taps a crossed-out (taken) date in Lodgify's calendar, before picking a check-in, gets a card
   under the search bar: "These nights are taken. Cancellations do happen..." with check-in (the tapped date, moved back to
   the Friday if it was a weekend), check-out (the end of that block), first name, email and a tick to agree.
   The card checks the house rules (2 to 14 nights, no Saturday or Sunday check-in, no Friday or Saturday check-out, check-in
   tomorrow or later, within 400 days), then "Let me know" posts to the public Nook Beacon (kind "alert"). NookOS sends one
   confirmation email, watches Lodgify every hour, and only Benj's Yes in the Decide tab of the NookOS app sends the alert.
   Name and email go only to the beacon (the Date Alerts tab), never to Google Analytics. A hidden field catches bots.
   Taps are found by position, so this works even if Lodgify ignores taps on taken dates.
   Visitors who allow analytics send nook_date_alert with nook_result shown or signed_up, plus the stay month, nights and
   arrival day of the dates in the card (no exact dates, nothing personal).
   v1.5: LIVE since 11 Dec 2026 (Benj: "Just switch it on now please"), after the privacy policy line went up: every
   visitor sees the note, the hover message and the card. Before that the card showed only in a browser that had opened
   a page with ?nook_preview=alerts (still remembered, and harmless, until ?nook_preview=off). */
(function () {
  var LIVE = true;
  var KEY = 'nook_preview_alerts';
  var BEACON = 'https://script.google.com/macros/s/AKfycbwzKneqmQGj6vO0p8qVPC8_wzbgkPPORdja6a8-LigkNpP4yIpcj3on9dCoqfOF1hTR_g/exec';
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function preview() {
    try {
      var p = new URLSearchParams(location.search).get('nook_preview');
      if (p === 'alerts') localStorage.setItem(KEY, '1');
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
  function ymd(d) { return d.toISOString().substring(0, 10); }
  function add(d, n) { return new Date(d.getTime() + n * 864e5); }
  function today() { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12)); }

  // House rules for the card's dates (v1.3): check-in Monday to Friday, check-out never a Friday or Saturday, 2 to 14 nights.
  var BLOCK_NIGHTS = { 1: 3, 2: 2, 3: 4, 4: 3, 5: 2 };       // the usual block: Mon-Thu, Tue-Thu, Wed-Sun, Thu-Sun, Fri-Sun
  // A Saturday or Sunday check-in moves to that weekend's Friday, or to the Monday after once that Friday is today or past.
  function fixArr(A) {
    var w = A.getUTCDay();
    if (w !== 6 && w !== 0) return A;
    var fri = add(A, w === 6 ? -1 : -2);
    return fri > today() ? fri : add(A, w === 6 ? 2 : 1);
  }
  function short(d) {
    var s = DAY[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].substring(0, 3);
    return d.getUTCFullYear() === today().getUTCFullYear() ? s : s + ' ' + d.getUTCFullYear();
  }
  function depChoices(A) {
    var out = [];
    for (var n = 2; n <= 14; n++) { var D = add(A, n), w = D.getUTCDay(); if (w !== 5 && w !== 6) out.push({ v: ymd(D), t: short(D) + ' (' + n + ' nights)' }); }
    return out;
  }
  // The block around a tapped date: weekends start on the Friday, then check-out at the end of that block. Null when the
  // tapped day is in a weekend whose Friday is today or past (that weekend can't be watched).
  function around(d) {
    var a = fixArr(d);
    if ((d.getUTCDay() === 6 || d.getUTCDay() === 0) && a.getUTCDay() !== 5) return null;
    return { arr: a, dep: add(a, BLOCK_NIGHTS[a.getUTCDay()]) };
  }

  // What's wrong with the dates and details ('' if nothing). Matches the beacon's and NookOS's checks.
  function problem(f) {
    var A = day(f.arr), D = day(f.dep), t = today();
    if (!A || !D) return 'Choose a check-in and a check-out date.';
    var n = Math.round((D - A) / 864e5);
    if (A <= t) return 'Check-in needs to be tomorrow or later.';
    if (Math.round((A - t) / 864e5) > 400) return 'We can only take dates up to about a year ahead.';
    if (n < 2) return 'Stays are 2 nights or more.';
    if (n > 14) return 'Alerts are for stays of up to 14 nights.';
    if (A.getUTCDay() === 6 || A.getUTCDay() === 0) return 'Check-in can\u2019t be a Saturday or Sunday.';
    if (D.getUTCDay() === 5 || D.getUTCDay() === 6) return 'Check-out can\u2019t be a Friday or Saturday.';
    if (!/^[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF' \-]{0,39}$/.test(f.name)) return 'Add your first name.';
    if (f.email.length > 120 || !/^[^\s@<>"',;:()\[\]\\]{1,64}@[A-Za-z0-9.\-]{1,190}\.[A-Za-z]{2,24}$/.test(f.email)) return 'Check your email address.';
    if (!f.ok) return 'Tick the box so we can email you.';
    return '';
  }

  function send(result, arr, dep, where) {
    if (!LIVE) { try { console.info('[Nook] date alert (preview, not sent):', result); } catch (e) {} return; }
    try {
      var c = window.nookConsent && window.nookConsent();
      if (!(c && c.analytics) || typeof window.gtag !== 'function') return;
      var A = day(arr), D = day(dep), p = { nook_result: result, nook_where: where || 'tapped_date', transport_type: 'beacon' };
      if (A && D) { p.nook_stay_month = arr.substring(0, 7); p.nook_nights = Math.round((D - A) / 864e5); p.nook_arrival_day = DAY[A.getUTCDay()]; }
      window.gtag('event', 'nook_date_alert', p);
    } catch (e) {}
  }

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  var card = null, lifted = null, shownFor = {};
  // Showit scales each page element with a transform, which traps the card's z-index inside the search bar's element.
  function lift(bar) { var se = bar.closest && bar.closest('.se, .shwt-element'); if (se && !lifted) { lifted = { el: se, z: se.style.zIndex }; se.style.zIndex = '30'; } }
  function remove() {
    if (card && card.parentNode) card.parentNode.removeChild(card);
    card = null;
    if (lifted) { lifted.el.style.zIndex = lifted.z; lifted = null; }
  }
  // v1.2: a fixed height and no browser styling, so iPhone date boxes match the other fields and stay inside the card
  // (Safari draws its own taller date box that ignores the card's width otherwise).
  var INPUT = 'box-sizing:border-box;width:100%;height:42px;padding:9px 10px;border:1px solid #cdb995;border-radius:6px;background:#fff;color:#2b2116;' +
    'font:inherit;font-size:14px;line-height:22px;-webkit-appearance:none;appearance:none;';
  function cardCss() {
    if (document.getElementById('nook-alert-css')) return;
    var st = document.createElement('style'); st.id = 'nook-alert-css';
    st.textContent = '#nook-alert-card input[type="date"]{min-width:0;text-align:left}' +
      '#nook-alert-card input[type="date"]::-webkit-date-and-time-value{text-align:left;margin:0;min-height:22px}' +
      '#nook-alert-card input[type="date"]::-webkit-datetime-edit{padding:0}' +
      '@media (pointer:coarse){#nook-alert-card input,#nook-alert-card select{font-size:16px!important}}';   // 16px stops iPhones zooming in when a box is tapped
    (document.head || document.documentElement).appendChild(st);
  }
  function field(label, input) {
    var w = el('label', 'display:block;font-size:12px;color:#6b5d4d;margin:0 0 8px;', label);
    input.style.cssText = INPUT + 'margin-top:3px;display:block;min-width:0;max-width:100%;';
    w.appendChild(input);
    return w;
  }

  function open(arr, dep, where) {
    var bar = document.getElementById('lodgify-search-bar');
    if (!bar) return;
    remove(); cardCss();
    card = el('div', 'position:relative;z-index:5;box-sizing:border-box;max-width:600px;margin:12px auto 0;padding:16px;' +
      'background:#fbf7f1;border:1px solid #d9c3a0;border-radius:8px;text-align:left;font-family:"Plus Jakarta Sans",Arial,sans-serif;color:#2b2116;');
    card.id = 'nook-alert-card';
    var btn = bar.querySelector('a[href*="lodgify.com"]');      // as wide as Lodgify's Search button
    if (btn && btn.offsetWidth > 200) card.style.maxWidth = btn.offsetWidth + 'px';
    card.appendChild(el('div', 'font-family:"Roboto Slab",Georgia,serif;font-size:16px;line-height:1.35;margin:0 0 6px;', arr ? 'These nights are taken' : 'Dates already booked?'));
    var body = el('div');
    body.appendChild(el('div', 'font-size:14px;line-height:1.5;margin:0 0 12px;color:#4a4036;',
      'Cancellations do happen. Leave your details and we\u2019ll email you if your dates come free.'));
    var ai = el('input'), di = el('select'), ni = el('input'), ei = el('input'), hp = el('input');
    ai.type = 'date'; ai.id = 'nook-alert-arr'; di.id = 'nook-alert-dep';
    ai.min = ymd(add(today(), 1)); ai.max = ymd(add(today(), 400)); ai.value = arr || '';
    var rules = el('div', 'font-size:12px;line-height:1.4;color:#6b5d4d;margin:-4px 0 10px;',
      'Check-in is Monday to Friday and check-out Sunday to Thursday, with a two-night minimum.');
    rules.id = 'nook-alert-rules'; body.appendChild(rules);
    body.appendChild(field('Check-in', ai));
    var note = el('div', 'display:none;font-size:12px;line-height:1.4;color:#6b5d4d;margin:-4px 0 8px;'); note.id = 'nook-alert-note'; note.setAttribute('role', 'status');
    body.appendChild(note);
    body.appendChild(field('Check-out', di));
    di.style.background = '#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\'%3E%3Cpath d=\'M1 1l5 5 5-5\' fill=\'none\' stroke=\'%236b5d4d\' stroke-width=\'1.5\'/%3E%3C/svg%3E") no-repeat right 12px center';
    di.style.paddingRight = '32px'; di.style.cursor = 'pointer';
    // Check-out offers only the days the house rules allow; it keeps the guest's choice when it still fits.
    var fillDep = function (A, want) {
      var keep = want || di.value, pick = '', list = A ? depChoices(A) : [];
      di.textContent = '';
      if (!A) { var o0 = el('option', '', 'Choose check-in first'); o0.value = ''; di.appendChild(o0); di.value = ''; return; }
      for (var i = 0; i < list.length; i++) { var o = el('option', '', list[i].t); o.value = list[i].v; di.appendChild(o); if (list[i].v === keep) pick = keep; }
      di.value = pick || ymd(add(A, BLOCK_NIGHTS[A.getUTCDay()] || 2));
    };
    var lastArr = arr || '';                                  // the 'input' and 'change' events both fire for one pick
    var onArr = function () {
      if (ai.value === lastArr) return;
      var A = day(ai.value);
      note.textContent = ''; note.style.display = 'none';
      if (!A) { lastArr = ai.value; fillDep(null); return; }
      var F = fixArr(A);
      if (F.getTime() !== A.getTime()) {
        ai.value = ymd(F);
        note.textContent = F.getUTCDay() === 5 ? 'Weekend stays start on a Friday, so check-in is now ' + short(F) + '.'
                                               : 'Weekend check-ins are on Fridays, so the next check-in is ' + short(F) + '.';
        note.style.display = 'block';
      }
      lastArr = ai.value;
      fillDep(F);
    };
    ai.addEventListener('change', onArr); ai.addEventListener('input', onArr);
    fillDep(day(arr || ''), dep || '');
    ni.type = 'text'; ni.id = 'nook-alert-name'; ni.autocomplete = 'given-name'; ni.maxLength = 40;
    ei.type = 'email'; ei.id = 'nook-alert-email'; ei.autocomplete = 'email'; ei.maxLength = 120;
    body.appendChild(field('First name', ni)); body.appendChild(field('Email', ei));
    var trap = el('div', 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;');   // bots fill this in, people never see it
    trap.setAttribute('aria-hidden', 'true');
    hp.type = 'text'; hp.name = 'company'; hp.id = 'nook-alert-hp'; hp.tabIndex = -1; hp.autocomplete = 'off';
    trap.appendChild(hp); body.appendChild(trap);
    var tick = el('label', 'display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.45;color:#4a4036;margin:4px 0 12px;cursor:pointer;');
    var ok = el('input'); ok.type = 'checkbox'; ok.id = 'nook-alert-ok'; ok.style.cssText = 'margin:2px 0 0;flex:none;-webkit-appearance:checkbox;appearance:auto;';   // Showit's new system hides plain tick boxes
    tick.appendChild(ok); tick.appendChild(el('span', '', 'Email me if these dates come free. I can unsubscribe any time.'));
    body.appendChild(tick);
    var msg = el('div', 'font-size:13px;color:#9a3b1e;min-height:0;margin:0 0 8px;'); msg.id = 'nook-alert-msg'; msg.setAttribute('role', 'status');
    body.appendChild(msg);
    var go = el('button', 'display:block;width:100%;text-align:center;background:#2b2116;color:#fbf7f1;border:0;padding:11px 12px;border-radius:6px;font:inherit;font-size:14px;margin:0 0 8px;cursor:pointer;', 'Let me know');
    go.type = 'button'; go.id = 'nook-alert-go';
    var no = el('button', 'display:block;width:100%;background:none;border:0;padding:4px;font:inherit;font-size:13px;color:#6b5d4d;text-decoration:underline;cursor:pointer;', 'No thanks');
    no.type = 'button'; no.id = 'nook-alert-close';
    no.addEventListener('click', remove);
    go.addEventListener('click', function () {
      var f = { arr: ai.value, dep: di.value, name: ni.value.replace(/\s+/g, ' ').trim(), email: ei.value.trim(), ok: ok.checked };
      var bad = problem(f);
      msg.style.color = '#9a3b1e'; msg.textContent = bad;
      if (bad) return;
      go.disabled = true; go.textContent = 'Sending\u2026';
      var payload = JSON.stringify({ kind: 'alert', arrival: f.arr, departure: f.dep, firstName: f.name, email: f.email, consent: true,
                                     hp: hp.value, page: location.pathname.substring(0, 60), v: '1' });
      var done = function () {
        send('signed_up', f.arr, f.dep, where);
        body.textContent = '';
        var t = el('div', 'font-size:14px;line-height:1.5;margin:0 0 10px;color:#4a4036;', 'Done. If those nights come free, you\u2019ll hear from us.');
        t.id = 'nook-alert-done'; body.appendChild(t);
        no.textContent = 'Close'; body.appendChild(no);
      };
      try {
        fetch(BEACON, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: payload, keepalive: true })
          .then(done, function () { go.disabled = false; go.textContent = 'Let me know'; msg.textContent = 'That didn\u2019t go through. Please try again.'; });
      } catch (e) { go.disabled = false; go.textContent = 'Let me know'; msg.textContent = 'That didn\u2019t go through. Please try again.'; }
    });
    body.appendChild(go); body.appendChild(no);
    if (showGift) {
      var gift = el('a', 'display:block;margin:10px 0 0;padding-top:10px;border-top:1px solid #e6d7bd;font-size:13px;line-height:1.5;text-align:center;color:#4a4036;text-decoration:underline;',
        'Is it a present? A gift certificate lets them choose their own dates.');
      gift.id = 'nook-alert-gift'; gift.href = 'https://nookonthehill.com.au/gift-certificate';
      gift.addEventListener('click', function () {
        if (!LIVE) return;
        try {
          var c = window.nookConsent && window.nookConsent();
          if (c && c.analytics && typeof window.gtag === 'function') window.gtag('event', 'nook_engage', { nook_what: 'share', nook_section: 'gift_alert', transport_type: 'beacon' });
        } catch (e) {}
      });
      card.appendChild(gift);
    }
    card.appendChild(body);
    bar.parentNode.insertBefore(card, bar.nextSibling);
    lift(bar);
    var k = (arr || '') + '|' + (dep || '');
    if (!shownFor[k]) { shownFor[k] = 1; send('shown', arr, dep, where); }
    setTimeout(function () { try { card && card.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }, 150);
  }

  // A tap on a taken date, found by position (Lodgify may ignore taps on disabled days). Only before a check-in is picked:
  // once one is, Lodgify greys out other days too, so grey no longer means taken.
  function cellAt(x, y) {
    var cells = document.querySelectorAll('[data-testid^="calendar-calendar-cell-"]');
    for (var i = 0; i < cells.length; i++) {
      var r = cells[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return { cell: cells[i], all: cells };
    }
    return null;
  }
  function onTap(e) {
    var p = e.touches && e.touches[0] ? e.touches[0] : e, hit = cellAt(p.clientX, p.clientY);
    if (!hit) return;
    for (var i = 0; i < hit.all.length; i++) if (/(^|\s)selected(\s|$)/.test(hit.all[i].className)) return;
    if (!/(^|\s)unavailable(\s|$)/.test(hit.cell.className)) return;
    var m = /(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(hit.cell.getAttribute('aria-label') || ''), mi = m ? MONTHS.indexOf(m[2]) : -1;
    if (mi < 0) return;
    var d = new Date(Date.UTC(+m[3], mi, +m[1], 12));
    if (d <= today()) return;                                  // past days are greyed too
    var b = around(d);
    setTimeout(function () {
      try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (x) {}
      open(b ? ymd(b.arr) : '', b ? ymd(b.dep) : '', 'tapped_date');
    }, 0);
  }
  document.addEventListener('pointerdown', onTap, true);

  // v1.1: tell guests the crossed-out dates can be watched. Only before a check-in is picked, and only while the calendar shows
  // a booked date after today. Both pieces sit on the page itself (not inside Lodgify's calendar), placed by its position.
  function booked(c) {
    if (!/(^|\s)unavailable(\s|$)/.test(c.className) || /outside-visible-range/.test(c.className)) return false;
    var m = /(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(c.getAttribute('aria-label') || ''), mi = m ? MONTHS.indexOf(m[2]) : -1;
    return mi >= 0 && new Date(Date.UTC(+m[3], mi, +m[1], 12)) > today();
  }
  var hint = null, tip = null;
  function hideHint() { if (hint && hint.parentNode) hint.parentNode.removeChild(hint); hint = null; }
  var TIP_ON = 'nook-alert-tip-on';                         // v1.2: hides Lodgify's own tooltip while ours shows
  function hideTip() { if (tip && tip.parentNode) tip.parentNode.removeChild(tip); tip = null; document.documentElement.classList.remove(TIP_ON); }
  function update() {
    var cells = document.querySelectorAll('[data-testid^="calendar-calendar-cell-"]'), any = false;
    for (var i = 0; i < cells.length; i++) {
      if (/(^|\s)selected(\s|$)/.test(cells[i].className)) { any = false; break; }
      if (!any && booked(cells[i])) any = true;
    }
    if (!any || card) { hideHint(); if (!cells.length) hideTip(); return; }   // not while the card is already open
    var box = cells[0].closest('[role="dialog"]') || cells[0].closest('[data-testid="calendar-range-calendar"]') || cells[0].parentNode, r = box.getBoundingClientRect();
    if (!r.width) { hideHint(); return; }
    if (!hint) {
      hint = el('div', 'position:fixed;z-index:1001;box-sizing:border-box;padding:10px 12px;background:#fbf7f1;border:1px solid #d9c3a0;border-radius:8px;' +
        'box-shadow:0 4px 14px rgba(43,33,22,.15);font-family:"Plus Jakarta Sans",Arial,sans-serif;font-size:13px;line-height:1.4;color:#2b2116;cursor:pointer;text-align:left;');
      hint.id = 'nook-alert-hint'; hint.setAttribute('role', 'button'); hint.tabIndex = 0;
      hint.appendChild(document.createTextNode('Crossed-out dates are booked. '));
      hint.appendChild(el('span', 'text-decoration:underline;', 'Tap one and we\u2019ll email you if it comes free.'));
      var go = function (e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        hideHint(); hideTip();
        try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (x) {}
        open('', '', 'calendar_note');
      };
      hint.addEventListener('pointerdown', go);               // pointerdown: Lodgify closes its calendar on a tap outside it, which would take the note away before a click
      hint.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
      document.body.appendChild(hint);
    }
    hint.style.left = Math.max(8, r.left) + 'px';
    hint.style.width = Math.min(r.width, window.innerWidth - 16) + 'px';
    var h = hint.offsetHeight || 40, below = r.bottom + 6, above = r.top - h - 6;
    hint.style.top = (below + h <= window.innerHeight - 4 ? below : above >= 4 ? above : r.bottom - h - 6) + 'px';
  }
  setInterval(update, 300);
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    var css = document.createElement('style');
    css.textContent = 'html.' + TIP_ON + ' [data-testid^="calendar-calendar-tooltip-"]{display:none!important}';
    (document.head || document.documentElement).appendChild(css);
    document.addEventListener('mouseover', function (e) {
      var c = e.target && e.target.closest && e.target.closest('[data-testid^="calendar-calendar-cell-"]');
      if (!c || !booked(c) || document.querySelector('[data-testid^="calendar-calendar-cell-"].selected')) { hideTip(); return; }
      var r = c.getBoundingClientRect();
      if (!tip) {
        tip = el('div', 'position:fixed;z-index:1002;pointer-events:none;box-sizing:border-box;max-width:240px;padding:6px 9px;background:#2b2116;color:#fbf7f1;' +
          'border-radius:6px;font-family:"Plus Jakarta Sans",Arial,sans-serif;font-size:12px;line-height:1.35;text-align:center;');
        tip.id = 'nook-alert-tip';
        tip.textContent = 'Booked. Tap to get an email if it comes free.';
        document.body.appendChild(tip);
      }
      document.documentElement.classList.add(TIP_ON);
      var w = tip.offsetWidth || 220;
      tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      tip.style.top = Math.max(4, r.top - (tip.offsetHeight || 30) - 6) + 'px';
    }, true);
  }
  window.__nookAlerts = isPreview ? 'preview' : 'live';
  window.__nookAlertsOpen = open;                              // for the test page
})();
