/* Nook review count v1.0 (24 Dec 2026; Benj: update the review count on the website by itself when a new Google review comes in)
   Finds the line "Rated 5.0 from 117 reviews" anywhere on the page and puts in Google's current average rating and number of
   reviews. Today that is only the book page; the same wording typed on any other Showit page is kept current too.
   NookOS asks Google every hour and saves the two numbers; the public Nook Beacon hands them over (?reviews=1). Pages without
   the line ask for nothing. If the numbers don't arrive or make no sense, the text typed in Showit stays as it is.
   Both numbers are Google's own totals, so a review under five stars changes the rating shown as well as the count.
   Sends nothing about the visitor and stores nothing in their browser, so it doesn't depend on the cookie choice. */
(function () {
  var FEED = 'https://script.google.com/macros/s/AKfycbwzKneqmQGj6vO0p8qVPC8_wzbgkPPORdja6a8-LigkNpP4yIpcj3on9dCoqfOF1hTR_g/exec?reviews=1';
  var LINE = /(\bRated\s+)\d(?:\.\d)?(\s+from\s+)\d{1,5}(\s+(?:Google\s+)?reviews\b)/i;
  var now = null, asked = false;

  function spots() {
    var out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (LINE.test(n.nodeValue) && !/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(n.parentNode.nodeName)) out.push(n);
    return out;
  }
  function good(d) {
    return !!d && typeof d.count === 'number' && d.count > 0 && d.count % 1 === 0 && typeof d.rating === 'number' && d.rating >= 1 && d.rating <= 5;
  }
  function run() {
    var at = spots();
    if (!at.length) return;
    if (now) {
      at.forEach(function (n) {
        var t = n.nodeValue.replace(LINE, function (m, a, b, c) { return a + now.rating.toFixed(1) + b + now.count + c; });
        if (t !== n.nodeValue) n.nodeValue = t;
      });
      return;
    }
    if (asked || typeof window.fetch !== 'function') return;
    asked = true;
    fetch(FEED, { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (good(d)) { now = d; run(); } })
      .catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  if (document.readyState !== 'complete') window.addEventListener('load', run);   // in case Showit adds the text late
  window.__nookReviews = 1;
})();
