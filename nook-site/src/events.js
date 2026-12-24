/* Nook website events v1.5 (24 Dec 2026: ready for Showit's new publishing system as well as the current one. There, galleries are
   .shwt-gallery, a section's name is in data-slug instead of its id, and the contact form's SUBMIT is a role="button" box, not a
   link; without this, gallery use, sections read and contact form enquiries would stop being counted after the switch.)
   v1.4 (24 Dec 2026: a "Go back to booking" link (data-nook-again, share.js) still counts as a Book click but not
   as another date search, for Google Analytics or Meta, because it is the same guest's same dates.)
   v1.3 (5 Dec 2026: newsletter sign-ups also counted from the Flodesk footer form, which replaces MailerLite.
   Flodesk's boxes have random names and no email type, so the sign-up counts when any box in the form holds an email address.)
   v1.2 (4 Dec 2026: the /book Search click also sends Meta a standard "Search" event, marketing consent
   only, with nights, arrival day, how far ahead, guests, stay month and whether it is a valid stay (2+ nights, not a
   Saturday or Sunday check-in), never the exact dates. Trial beside the codeless Initiate checkout rule, which the ad set
   still optimises for; v1.1 (3 Dec): exact arrival and departure on nook_date_search.)
   v1.0 (25 Nov 2026)
   Small Google Analytics events that show what visitors do on the way to booking. Sent only when the visitor
   has allowed analytics cookies. Nothing personal: no names, emails, phone numbers or message text, only which
   button, which kind of enquiry, which section and the dates searched (month, nights, guests, how far ahead).
   - nook_book_click   any Book button: to the book page (nook_stage book_page) or to Lodgify (checkout).
                       Google Analytics stopped counting clicks to Lodgify once the two sites were linked.
   - nook_date_search  the Search button on the book page, with the dates chosen in Lodgify's search bar
                       (exact arrival and departure too, so the vault can judge each search against bookings as they stood then).
   - nook_enquiry      contact form sent (form), Instagram or Facebook link, email or phone link.
   - nook_signup       newsletter form sent (Flodesk footer form; MailerLite still recognised until it is removed).
   - nook_engage       (also sent by share.js with nook_what share) first use of the gallery slideshow, the YouTube video link, and the key sections read
                       (seen for 2 seconds): what's included, reviews, awards, press, the end of the page. */
(function () {
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SECTIONS = { 'what-s-included': 'whats_included', 'testimonial': 'reviews', 'testimonial-1': 'reviews',
                   'awards-and-accreditations': 'awards', 'recommendations': 'press', 'footer-10': 'page_end' };
  var sent = {};

  function allowed() {
    try { var c = window.nookConsent && window.nookConsent(); return !!(c && c.analytics) && typeof window.gtag === 'function'; }
    catch (e) { return false; }
  }
  function send(name, params, once) {
    if (!allowed()) return false;
    if (once) { if (sent[once]) return false; sent[once] = 1; }
    params = params || {};
    params.transport_type = 'beacon';
    try { window.gtag('event', name, params); } catch (e) { return false; }
    return true;
  }
  // v1.2: Meta trial event. Marketing consent and the pixel only; nothing personal and no exact dates.
  function metaSearch(s) {
    try {
      var c = window.nookConsent && window.nookConsent();
      if (!(c && c.marketing) || typeof window.fbq !== 'function') return false;
      var valid = s.nook_nights >= 2 && s.nook_arrival_day !== 'Sat' && s.nook_arrival_day !== 'Sun';
      window.fbq('track', 'Search', { content_category: 'stay', nights: s.nook_nights, arrival_day: s.nook_arrival_day,
        lead: s.nook_lead, adults: s.nook_adults, stay_month: s.nook_stay_month, valid_stay: valid ? 'yes' : 'no' });
      return true;
    } catch (e) { return false; }
  }
  function clean(v, n) { return String(v || '').replace(/\s+/g, ' ').trim().substring(0, n || 40); }
  function label(a) { return clean(a.innerText || a.getAttribute('aria-label') || a.getAttribute('title') || '', 40) || '(image)'; }
  function url(a) { try { return new URL(a.getAttribute('href'), location.href); } catch (e) { return null; } }

  // Dates from a Lodgify link: ?arrival=YYYY-MM-DD&departure=YYYY-MM-DD&adults=n
  function stay(u) {
    var a = u.searchParams.get('arrival'), d = u.searchParams.get('departure');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a || '') || !/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return null;
    var A = new Date(a + 'T12:00:00'), D = new Date(d + 'T12:00:00'), today = new Date(); today.setHours(12, 0, 0, 0);
    var nights = Math.round((D - A) / 864e5), ahead = Math.round((A - today) / 864e5);
    if (!(nights > 0 && nights < 60)) return null;
    return { nook_arrival: a, nook_departure: d, nook_stay_month: a.substring(0, 7), nook_nights: nights, nook_adults: Number(u.searchParams.get('adults')) || 0,
             nook_arrival_day: DAYS[A.getDay()],
             nook_lead: ahead < 0 ? 'past' : ahead <= 7 ? '0-7' : ahead <= 30 ? '8-30' : ahead <= 90 ? '31-90' : '91+' };
  }

  function onClick(ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var a = t.closest('a');
    var g = !a && t.closest('.cycle-slide, [class*="sib-gallery"], [class*="sig-gallery"], .shwt-gallery');
    if (g) return send('nook_engage', { nook_what: 'gallery' }, 'gallery');
    if (!a) {                                                  // Showit's new system: SUBMIT is a role="button" box
      var b = t.closest('.shwt-element [role="button"]');
      if (b && isSubmit(b) && formHasEmail()) send('nook_enquiry', { nook_method: 'form' }, 'form');
      return;
    }
    var u = url(a), href = a.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) return send('nook_enquiry', { nook_method: 'email' });
    if (/^tel:/i.test(href)) return send('nook_enquiry', { nook_method: 'phone' });
    if (!u) return;
    var host = u.hostname.replace(/^www\./, '');
    if (/(^|\.)lodgify\.com$/.test(host)) {
      send('nook_book_click', { nook_stage: 'checkout', nook_button: label(a) });
      var s = stay(u);
      if (s && !a.hasAttribute('data-nook-again')) { metaSearch(s); s.nook_where = 'book_page'; s.nook_result = 'searched'; send('nook_date_search', s); }
      return;
    }
    if (/nookonthehill\.com\.au$/.test(host) && /^\/book\/?$/.test(u.pathname) && !/^\/book\/?$/.test(location.pathname)) {
      return send('nook_book_click', { nook_stage: 'book_page', nook_button: label(a) });
    }
    if (/(^|\.)instagram\.com$/.test(host)) return send('nook_enquiry', { nook_method: 'instagram' });
    if (/(^|\.)facebook\.com$|(^|\.)fb\.me$/.test(host)) return send('nook_enquiry', { nook_method: 'facebook' });
    if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(host)) return send('nook_engage', { nook_what: 'video' }, 'video');
    // Showit's contact form: a "Submit" link next to the form boxes, sent only once an email address is filled in.
    if (isSubmit(a) && formHasEmail()) return send('nook_enquiry', { nook_method: 'form' }, 'form');
  }
  function isSubmit(el) { return /^\s*submit\s*$/i.test(el.innerText || ''); }
  function formHasEmail() {
    var boxes = document.querySelectorAll('textarea, input[type="text"], input[type="email"]');
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (b.closest && b.closest('.ml-block-form, [id^="fd-form-"], #nook-cookie-modal')) continue;
      if (/e-?mail/i.test(b.placeholder || b.name || '') && /\S+@\S+\.\S+/.test(b.value || '')) return true;
    }
    return false;
  }
  function onSubmit(ev) {
    var f = ev.target;
    if (!f || !f.matches) return;
    var flodesk = !!(f.closest && f.closest('[id^="fd-form-"]'));
    if (!flodesk && !f.matches('form.ml-block-form, form[action*="mailerlite"]')) return;
    var boxes = f.querySelectorAll('input[type="email"], input[name*="email"], input[type="text"]');
    for (var i = 0; i < boxes.length; i++) {
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((boxes[i].value || '').trim())) { send('nook_signup', { nook_form: flodesk ? 'flodesk' : 'mailerlite' }, 'signup'); return; }
    }
  }

  // Sections read: half the section, or half the screen for tall sections, in view for 2 seconds, once per page.
  function sectionId(el) { return SECTIONS[el.id] ? el.id : el.getAttribute('data-slug') || ''; }   // current Showit | new Showit
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    var timers = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = sectionId(en.target), name = SECTIONS[id];
        var need = Math.min(en.boundingClientRect.height, window.innerHeight || 800) * 0.5;
        if (en.isIntersecting && en.intersectionRect.height >= need) {
          if (!timers[id]) timers[id] = setTimeout(function () { send('nook_engage', { nook_what: 'section', nook_section: name }, 's_' + name); io.unobserve(en.target); }, 2000);
        } else if (timers[id]) { clearTimeout(timers[id]); timers[id] = null; }
      });
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1] });
    Object.keys(SECTIONS).forEach(function (id) {
      var el = document.getElementById(id) || document.querySelector('.shwt-canvas[data-slug="' + id + '"]');
      if (el) io.observe(el);
    });
  }

  document.addEventListener('click', onClick, true);
  document.addEventListener('submit', onSubmit, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchSections); else watchSections();
  window.__nookEvents = 1;
})();
