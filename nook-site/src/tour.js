/* Nook 3D tour v1.1 (27 Dec 2026)
   Listens to the 3D Nook (nook-on-the-hill.github.io/3d/website.html) when it sits in a frame on a page of this website, and counts what
   visitors use in it. The 3D has no tracking code of its own: it sends short fixed words, and this decides whether they count.
   Accepted only from the 3D's own address, from a 3D frame on this page, and only the words listed in KINDS. Anything else is ignored, so
   no free text can reach Google Analytics. Nothing personal. Sent only when the visitor allows analytics cookies, each word once per page.
   - nook_engage      nook_what = the kind (3d_open, 3d_tour...), nook_section = the detail (loaded, stop_3...)
   - nook_book_click  the Book buttons in the 3D: nook_stage book_page, nook_button "3D: Book", or "3D: Book, stop 3" during the tour.
                      Then this opens /book, a plain link with nothing added. If this script is blocked, the 3D opens /book itself.
   A new dot, bird or Nook moment in the 3D needs its short name added here and in the 3D's shared/model/track-taps.js. */
(function () {
  var HOME = 'https://nook-on-the-hill.github.io', PLACE = HOME + '/3d/';
  var KINDS = {
    '3d_open': 'loaded loaded_slow',
    '3d_help': 'started finished skipped used',
    '3d_tour': 'started stop_1 stop_2 stop_3 stop_4 stop_5 stop_6 stop_7 stop_8 stop_9 skipped finished replay',
    '3d_day': 'started finished',
    '3d_view': 'explore upstairs downstairs walk muted dusk night live_weather moments',
    '3d_moment': 'wake_up cuppa bath fire binoculars watch_a_day marshmallow stargazing pond picnic skylight review_stars see_it_built sunshower',
    '3d_reviews': 'read_1 read_5 read_10 read_25 shape_bath shape_ranges shape_loaf shape_book shape_wren shape_flame',
    '3d_spot': 'hamper painting_lounge painting_stairs bath southern_lights pergola view front_door solar garden pond creek bench old_gum ' +
               'water_tank car_charger loft_bed reading_sofa stairs loft_rail lounge kitchen table bathroom stairs_up',
    '3d_bird': 'galah magpie cockatoo fairywren rosella kookaburra black_cockatoo spinebill',
    '3d_share': 'sent copied',
    '3d_error': 'no_3d load_failed crashed'
  };
  var sent = {}, leaving = false;

  function known(kind, detail) {
    return typeof kind === 'string' && typeof detail === 'string' && Object.prototype.hasOwnProperty.call(KINDS, kind) &&
      KINDS[kind].split(' ').indexOf(detail) > -1;
  }
  function count(name, params) {
    try {
      var c = window.nookConsent && window.nookConsent();
      if (!(c && c.analytics) || typeof window.gtag !== 'function') return false;
      params.transport_type = 'beacon';
      window.gtag('event', name, params); return true;
    } catch (e) { return false; }
  }
  // The message has to come from a frame on this page that was opened on the 3D's address
  function fromTour(ev) {
    if (ev.origin !== HOME || !ev.source) return false;
    var f = document.getElementsByTagName('iframe');
    for (var i = 0; i < f.length; i++) if (f[i].contentWindow === ev.source && String(f[i].src).indexOf(PLACE) === 0) return true;
    return false;
  }
  function answer(ev, ok) { try { ev.source.postMessage({ nook3d: 1, ok: ok }, HOME); } catch (e) {} }

  function book(ev, detail) {
    var stop = /^stop_([1-9])$/.exec(detail);
    if ((!stop && detail !== 'page') || leaving) return;
    leaving = true; setTimeout(function () { leaving = false; }, 2000);       // a double tap is one click
    count('nook_book_click', { nook_stage: 'book_page', nook_button: '3D: Book' + (stop ? ', stop ' + stop[1] : '') });
    answer(ev, 'book');
    var www = /(^|\.)nookonthehill\.com\.au$/.test(location.hostname);
    location.href = (www ? location.origin : 'https://nookonthehill.com.au') + '/book';
  }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (!m || typeof m !== 'object' || m.nook3d !== 1 || !fromTour(ev)) return;
    if (m.kind === 'hello') return answer(ev, 'ready');
    if (m.kind === 'book') return book(ev, m.detail);
    if (!known(m.kind, m.detail)) return;
    var k = m.kind + ' ' + m.detail;
    if (!sent[k] && count('nook_engage', { nook_what: m.kind, nook_section: m.detail })) sent[k] = 1;
  });
})();
