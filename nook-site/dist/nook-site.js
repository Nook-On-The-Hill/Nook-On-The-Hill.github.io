/* Nook On The Hill website scripts. Built from src/ by build.cjs: edit the files in src/, not this one. */
(function () {
  if (window.__nookSite) return;
  if (document.getElementById('nook-cookie-banner')) { console.warn('Nook: old cookie banner code is still pasted in Showit; remove it so only the loader line remains.'); return; }
  window.__nookSite = 22;

try {
/* Nook cookie consent v4.1 (4 Dec 2026: turning Marketing off after the Meta Pixel has loaded on the page now stops it
   straight away (fbq consent revoke), not just from the next page; turning it back on grants it again.)
   v4 (18 Nov 2026): Google Consent Mode v2, with a notice-and-opt-out mode for Australia
   Who sees what:
   - Visitors whose browser timezone is Australia/*: a notice. Analytics and Marketing are ON by default and
     they can switch anything off with "Choose" (or "Turn all off"). Australia has no cookie-consent law.
   - Everyone else (Europe, UK, anywhere unknown): the v3 opt-in banner. Nothing is on until they agree.
   - Anyone who has already chosen (v3 or v4) keeps their choice for a year, whichever country.
   Google's tag always loads, but starts with ALL storage denied, then is updated to match the visitor's
   choice (so for notice-mode visitors, granted straight away). The Meta Pixel loads only when Marketing
   is allowed. Counts, with no personal data: nook_consent_shown, _accept, _decline, _custom, _ack.
   window.nookConsent() returns the effective choice ({analytics, marketing}) for the gift certificate and ad
   click ID code. In notice mode before any click it returns {analytics:true, marketing:true, implied:true}.
   v4 loads from GitHub (nook-site repo) instead of being pasted into Showit, and builds its own banner. */
(function () {
  var CONSENT_KEY  = 'nook_consent';
  var CONSENT_DATE = 'nook_consent_date';
  var EXPIRY_DAYS  = 365;
  var GA_IDS = ['AW-11103955582', 'G-DGMBTL7S96'];
  var LINKER = { domains: ['nookonthehill.lodgify.com', 'checkout.lodgify.com'] };
  var gaLoaded = false, metaLoaded = false, metaRevoked = false;

  function isAustralia() {
    try { return /^Australia\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) { return false; }
  }
  var NOTICE_MODE = isAustralia();
  var IMPLIED = { analytics: true, marketing: true, implied: true };

  function storedConsent() {
    try {
      var raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      var saved = JSON.parse(raw);
      var age = (Date.now() - new Date(localStorage.getItem(CONSENT_DATE)).getTime()) / 864e5;
      return age < EXPIRY_DAYS ? saved : null;
    } catch (e) { return null; }
  }
  function getConsent() { return storedConsent() || (NOTICE_MODE ? IMPLIED : null); }
  window.nookConsent = getConsent;

  function saveConsent(prefs) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(prefs));
      localStorage.setItem(CONSENT_DATE, new Date().toISOString());
    } catch (e) {}
  }

  function el(id) { return document.getElementById(id); }
  // The two 3D pages get a slim strip with short words, and the 3D shrinks to sit above it so nothing is covered (1 Jan 2027).
  var SLIM = /^\/(explore|guide)\/?$/.test(location.pathname);
  function slimRoom() {
    var b = el('nook-cookie-banner'); if (!SLIM || !b) return;
    document.documentElement.style.setProperty('--nook-strip', b.offsetHeight + 'px');   // 0px once it is hidden
  }
  function slimWords() {
    el('nook-cookie-banner').querySelector('p').innerHTML = 'We use cookies to see how guests find us and to measure our ads. '
      + (NOTICE_MODE ? 'They\'re on by default.' : 'Is that okay with you?') + ' <a href="/privacy-policy">Privacy policy</a>';
  }
  function hideBanner() { var b = el('nook-cookie-banner'); if (b) b.classList.remove('visible'); slimRoom(); }
  function hideModal()  { var m = el('nook-cookie-modal');  if (m) m.classList.remove('visible'); }

  // Consent Mode v2: everything denied until the visitor says otherwise. Runs before Google's tag loads.
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', wait_for_update: 500
  });
  window.gtag('set', 'url_passthrough', true);      // keeps ad click info in the page address for this visit only, no cookie
  window.gtag('set', 'ads_data_redaction', true);   // while ad_storage is denied, Google strips ad click IDs from its pings

  function updateGoogleConsent(prefs) {
    var a = prefs && prefs.analytics ? 'granted' : 'denied';
    var m = prefs && prefs.marketing ? 'granted' : 'denied';
    window.gtag('consent', 'update', { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m });
  }

  function loadGA() {
    if (gaLoaded) return;
    gaLoaded = true;
    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
      // Google's tag is already loaded elsewhere (for example Showit's Google Analytics integration).
      // Don't load it twice: just add Google Ads and the Lodgify cross-domain setting, with no second page view.
      console.warn('Nook: Google tag already on the page elsewhere; adding Google Ads and cross-domain settings only.');
      window.gtag('config', GA_IDS[0], { linker: LINKER });
      window.gtag('config', GA_IDS[1], { linker: LINKER, send_page_view: false });
      window.__nookGaConfigured = true;
      return;
    }
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_IDS[0];
    document.head.appendChild(s);
    window.gtag('js', new Date());
    GA_IDS.forEach(function (id) { window.gtag('config', id, { linker: LINKER }); });
    window.__nookGaConfigured = true;          // lets the ad click ID code wait until Google's tag is set up
  }

  function countChoice(name) { try { window.gtag('event', name, { transport_type: 'beacon' }); } catch (e) {} }

  function loadMeta(marketing) {
    if (!marketing || metaLoaded) return;
    metaLoaded = true;
    if (window.fbq) {
      console.warn('Nook: Meta Pixel already on the page elsewhere, so the cookie banner did not load a second copy.');
      return;
    }
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ?
      n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
      n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', '144319778505490');
    window.fbq('track', 'PageView');
  }

  function applyConsent(prefs) {
    updateGoogleConsent(prefs);
    // v4.1: the pixel can't be unloaded, so tell it to stop (and to start again if Marketing comes back on)
    try {
      if (!prefs.marketing && metaLoaded && typeof window.fbq === 'function') { window.fbq('consent', 'revoke'); metaRevoked = true; }
      else if (prefs.marketing && metaRevoked && typeof window.fbq === 'function') { window.fbq('consent', 'grant'); metaRevoked = false; }
    } catch (e) {}
    loadMeta(!!prefs.marketing);
  }

  window.nookAcceptAll = function () {
    var prefs = { analytics: true, marketing: true };
    saveConsent(prefs); applyConsent(prefs); countChoice('nook_consent_accept'); hideBanner(); hideModal();
  };

  window.nookDecline = function () {
    var prefs = { analytics: false, marketing: false };
    saveConsent(prefs); applyConsent(prefs); countChoice('nook_consent_decline'); hideBanner(); hideModal();
  };

  // Notice mode only: "Got it" keeps the defaults and stops the notice showing again for a year.
  window.nookAcknowledge = function () {
    saveConsent(IMPLIED); countChoice('nook_consent_ack'); hideBanner();
  };

  window.nookShowModal = function () {
    var existing = getConsent();
    if (existing) {
      el('nook-pref-analytics').checked = !!existing.analytics;
      el('nook-pref-marketing').checked = !!existing.marketing;
    }
    el('nook-cookie-modal').classList.add('visible');
  };

  window.nookSavePreferences = function () {
    var prefs = { analytics: el('nook-pref-analytics').checked, marketing: el('nook-pref-marketing').checked };
    saveConsent(prefs); applyConsent(prefs); countChoice('nook_consent_custom'); hideBanner(); hideModal();
  };

  function build() {
    if (el('nook-cookie-banner')) return;
    var style = document.createElement('style');
    style.textContent = ' #nook-cookie-banner { display: none; position: fixed; bottom: 0; left: 0; right: 0; z-index: 99999; background: #F3E4D0; border-top: 1px solid rgba(35,29,25,0.18); padding: 18px 32px; font-family: \'Roboto Slab\', serif; font-weight: 300; box-sizing: border-box; align-items: center; gap: 24px; flex-wrap: wrap; animation: nookSlideUp 0.4s ease; } #nook-cookie-banner.visible { display: flex; } @keyframes nookSlideUp { from { transform: translateY(100%); opacity: 0; } to   { transform: translateY(0);   opacity: 1; } } #nook-cookie-banner p { flex: 1; min-width: 240px; font-size: 12px; color: #38312B; line-height: 1.8; margin: 0; letter-spacing: 0.03em; } #nook-cookie-banner p a { color: #B26E3F; text-decoration: none; border-bottom: 1px solid rgba(178,110,63,0.35); } .nook-cookie-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; flex-wrap: wrap; } .nook-cookie-manage { font-family: \'Roboto Slab\', serif; font-weight: 300; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #B26E3F; background: none; border: none; padding: 0; cursor: pointer; border-bottom: 1px solid rgba(178,110,63,0.3); white-space: nowrap; } .nook-cookie-decline { font-family: \'Roboto Slab\', serif; font-weight: 300; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #38312B; background: transparent; border: 1px solid rgba(35,29,25,0.35); border-radius: 6px; padding: 9px 18px; cursor: pointer; white-space: nowrap; transition: border-color 0.2s; } .nook-cookie-decline:hover { border-color: rgba(35,29,25,0.65); } .nook-cookie-accept { font-family: \'Roboto Slab\', serif; font-weight: 300; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #F3E4D0; background: #231D19; border: 1px solid #231D19; border-radius: 6px; padding: 9px 18px; cursor: pointer; white-space: nowrap; transition: opacity 0.2s; } .nook-cookie-accept:hover { opacity: 0.85; } #nook-cookie-modal { display: none; position: fixed; inset: 0; z-index: 100000; background: rgba(35,29,25,0.55); align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; } #nook-cookie-modal.visible { display: flex; } .nook-modal-box { background: #F3E4D0; border-radius: 10px; max-width: 460px; width: 100%; padding: 32px; font-family: \'Roboto Slab\', serif; font-weight: 300; } .nook-modal-box h2 { font-size: 11px; letter-spacing: 0.3em; text-transform: uppercase; color: #38312B; margin: 0 0 16px; font-weight: 300; } .nook-modal-box p { font-size: 12px; color: #58514B; line-height: 1.8; margin: 0 0 24px; } .nook-pref-row { display: flex; justify-content: space-between; align-items: flex-start; padding: 16px 0; border-top: 1px solid rgba(35,29,25,0.1); gap: 16px; } .nook-pref-label { font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #38312B; margin: 0 0 4px; } .nook-pref-desc { font-size: 11px; color: #58514B; line-height: 1.6; margin: 0; } .nook-toggle { position: relative; flex-shrink: 0; width: 40px; height: 22px; } .nook-toggle input { opacity: 0; width: 0; height: 0; position: absolute; } .nook-toggle-slider { position: absolute; inset: 0; background: rgba(35,29,25,0.2); border-radius: 22px; cursor: pointer; transition: background 0.25s; } .nook-toggle-slider:before { content: \'\'; position: absolute; width: 16px; height: 16px; left: 3px; top: 3px; background: #F3E4D0; border-radius: 50%; transition: transform 0.25s; } .nook-toggle input:checked + .nook-toggle-slider { background: #B26E3F; } .nook-toggle input:checked + .nook-toggle-slider:before { transform: translateX(18px); } .nook-toggle input:disabled + .nook-toggle-slider { opacity: 0.6; cursor: default; } .nook-modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px; flex-wrap: wrap; } @media (max-width: 540px) { #nook-cookie-banner { padding: 16px 20px; } #nook-cookie-banner p { font-size: 11px; } .nook-cookie-actions { width: 100%; justify-content: flex-end; } .nook-modal-box { padding: 24px 20px; } } #nook-cookie-banner.nook-notice .nook-only-optin, #nook-cookie-modal.nook-notice .nook-only-optin { display: none !important; } #nook-cookie-banner.nook-optin .nook-only-notice, #nook-cookie-modal.nook-optin .nook-only-notice { display: none !important; } #nook-cookie-banner { padding-right: 56px; } .nook-cookie-close { position: absolute; top: 6px; right: 10px; width: 40px; height: 40px; font-size: 24px; line-height: 1; color: #38312B; background: none; border: none; cursor: pointer; opacity: 0.6; } .nook-cookie-close:hover { opacity: 1; } #nook-cookie-banner.nook-slim { padding: 8px 16px; padding-bottom: calc(8px + env(safe-area-inset-bottom, 0px)); gap: 14px; flex-wrap: nowrap; animation: none; } #nook-cookie-banner.nook-slim p { min-width: 0; font-size: 12px; line-height: 1.4; letter-spacing: 0; } #nook-cookie-banner.nook-slim .nook-cookie-close { display: none; } #nook-cookie-banner.nook-slim .nook-cookie-actions { width: auto; flex-wrap: nowrap; gap: 8px; } #nook-cookie-banner.nook-slim .nook-cookie-actions button { min-height: 40px; font-size: 12px; letter-spacing: 0.02em; text-transform: none; } #nook-cookie-banner.nook-slim .nook-cookie-decline, #nook-cookie-banner.nook-slim .nook-cookie-accept { padding: 0 12px; } @media (max-width: 540px) { #nook-cookie-banner.nook-slim.nook-optin { flex-wrap: wrap; gap: 6px 14px; } #nook-cookie-banner.nook-slim.nook-optin p { flex: 1 0 100%; } #nook-cookie-banner.nook-slim.nook-optin .nook-cookie-actions { width: 100%; gap: 14px; } } #nook3d { height: calc(100% - var(--nook-strip, 0px)) !important; } ';
    document.head.appendChild(style);
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div id="nook-cookie-banner" role="dialog" aria-label="Cookie preferences"> <p> <span class="nook-only-optin">We want your online experience to be as cosy and inviting as our little house on the hill. We use cookies to make that happen. If that\'s okay with you, click \'Accept All\'. If not, please adjust your preferences.</span> <span class="nook-only-notice">We want your online experience to be as cosy and inviting as our little house on the hill. We use cookies to understand how guests find us and to measure our ads, and they\'re switched on by default here in Australia. If you\'d rather they weren\'t, tap \'Choose\'.</span> <a href="/privacy-policy">Privacy policy</a>. </p> <div class="nook-cookie-actions"> <button class="nook-cookie-manage nook-only-optin" onclick="nookShowModal()">Manage</button> <button class="nook-cookie-decline nook-only-optin" onclick="nookDecline()">Decline</button> <button class="nook-cookie-accept nook-only-optin" onclick="nookAcceptAll()">Accept All</button> <button class="nook-cookie-decline nook-only-notice" onclick="nookShowModal()">Choose</button> <button class="nook-cookie-accept nook-only-notice" onclick="nookAcknowledge()">Got it</button> </div> <button class="nook-cookie-close nook-only-notice" onclick="nookAcknowledge()" aria-label="Close">&times;</button> </div> <div id="nook-cookie-modal" role="dialog" aria-label="Manage cookie preferences"> <div class="nook-modal-box"> <h2>Cookie preferences</h2> <p> <span class="nook-only-optin">Choose which cookies you\'d like to allow. Strictly necessary cookies keep the site running and cannot be turned off.</span> <span class="nook-only-notice">Here in Australia these are on by default. Switch off anything you\'d rather we didn\'t use. Strictly necessary cookies keep the site running and cannot be turned off.</span> </p> <div class="nook-pref-row"> <div> <p class="nook-pref-label">Strictly necessary</p> <p class="nook-pref-desc">Required for the site to function. Always on.</p> </div> <label class="nook-toggle"> <input type="checkbox" checked disabled> <span class="nook-toggle-slider"></span> </label> </div> <div class="nook-pref-row"> <div> <p class="nook-pref-label">Analytics</p> <p class="nook-pref-desc">Google Analytics: helps us understand how guests find and use the site. If you decline, Google receives only anonymous, cookie-free counts.</p> </div> <label class="nook-toggle"> <input type="checkbox" id="nook-pref-analytics" checked> <span class="nook-toggle-slider"></span> </label> </div> <div class="nook-pref-row"> <div> <p class="nook-pref-label">Marketing</p> <p class="nook-pref-desc">Google Ads and Meta Pixel: let us measure our ads and show relevant ads to people who\'ve visited the site.</p> </div> <label class="nook-toggle"> <input type="checkbox" id="nook-pref-marketing" checked> <span class="nook-toggle-slider"></span> </label> </div> <div class="nook-modal-actions"> <button class="nook-cookie-decline nook-only-notice" onclick="nookDecline()">Turn all off</button> <button class="nook-cookie-decline" onclick="nookSavePreferences()">Save preferences</button> <button class="nook-cookie-accept nook-only-optin" onclick="nookAcceptAll()">Accept All</button> <button class="nook-cookie-accept nook-only-notice" onclick="nookAcceptAll()">Keep all on</button> </div> </div> </div> ';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    var cls = NOTICE_MODE ? 'nook-notice' : 'nook-optin';
    el('nook-cookie-banner').classList.add(cls);
    el('nook-cookie-modal').classList.add(cls);
    if (SLIM) { el('nook-cookie-banner').classList.add('nook-slim'); slimWords(); window.addEventListener('resize', slimRoom); }
  }

  // Any link to #cookie-settings (for example in the privacy policy or footer) reopens the choices.
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href$="#cookie-settings"]') : null;
    if (a) { ev.preventDefault(); window.nookShowModal(); }
  });

  function start() {
    build();
    var existing = getConsent();
    if (existing) applyConsent(existing);            // an earlier choice, or the Australian default, before the tag loads
    loadGA();                                         // Google's tag always loads, but only as consent allows
    if (!storedConsent()) { var b = el('nook-cookie-banner'); if (b) { b.classList.add('visible'); slimRoom(); countChoice('nook_consent_shown'); } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

} catch (e) { try { console.warn('Nook: consent script failed', e); } catch (x) {} }

try {
/* Nook gift certificate source tracking v1.1 (28 Oct 2026)
   Notes how each visit arrived (Google ad, Meta ad, Instagram, Visit Grampians...). When someone clicks a
   gift certificate (any buy.stripe.com link) it adds that to the Stripe link as client_reference_id, so
   the Data Vault's Gift Vouchers tab can show what sold each voucher ("Bought via").
   No personal details. This visit's source lives in session storage only (gone when the tab closes); the
   "first found via" source is kept longer only if the visitor allowed analytics cookies.
   Also sends a "gift_click" event to Google Analytics, when the visitor has allowed it. */
(function () {
  function clean(v, n) {
    return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').substring(0, n || 30);
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function arrival() {
    var p = new URLSearchParams(location.search);
    if (p.get('utm_source')) return { s: p.get('utm_source'), m: p.get('utm_medium') || 'none', c: p.get('utm_campaign') || '' };
    if (p.get('gclid') || p.get('gbraid') || p.get('wbraid')) return { s: 'google', m: 'cpc', c: '' };
    var r = host(document.referrer);
    if (!r || /nookonthehill/.test(r) || /lodgify\.com$|stripe\.com$/.test(r)) return null;   // own pages: keep what we had
    if (/(^|\.)google\.|bing\.com$|duckduckgo\.com$|yahoo\.|ecosia\.org$/.test(r)) return { s: /(^|\.)google\./.test(r) ? 'google' : r, m: 'organic', c: '' };
    if (/facebook\.com$|instagram\.com$|fb\.me$/.test(r)) return { s: r, m: 'social', c: '' };
    return { s: r, m: 'referral', c: '' };
  }
  function analyticsAllowed() {
    try { var c = window.nookConsent && window.nookConsent(); return !!(c && c.analytics); } catch (e) { return false; }
  }

  var now = arrival(), visit = null, first = null;
  try {
    if (now) sessionStorage.setItem('nook_src', JSON.stringify(now));
    visit = JSON.parse(sessionStorage.getItem('nook_src') || 'null');
    if (!visit) { visit = { s: 'direct', m: 'none', c: '' }; sessionStorage.setItem('nook_src', JSON.stringify(visit)); }
  } catch (e) { visit = now || { s: 'direct', m: 'none', c: '' }; }
  function firstTouch() {
    if (!analyticsAllowed()) return visit;
    try {
      first = first || JSON.parse(localStorage.getItem('nook_first') || 'null');
      if (!first) { first = { s: visit.s, m: visit.m }; localStorage.setItem('nook_first', JSON.stringify(first)); }
      return first;
    } catch (e) { return visit; }
  }
  firstTouch();

  // nk1__<source>__<medium>__<campaign>__<first source>__<first medium>  (Stripe allows a-z 0-9 - _ , up to 200)
  function ref() {
    var f = firstTouch();
    return ['nk1', clean(visit.s), clean(visit.m), clean(visit.c, 60), clean(f.s), clean(f.m)].join('__');
  }
  function tag(a) {
    try {
      var u = new URL(a.href);
      if (!/(^|\.)buy\.stripe\.com$/.test(u.hostname)) return false;
      u.searchParams.set('client_reference_id', ref());
      a.href = u.toString();
      return true;
    } catch (e) { return false; }
  }
  function onPress(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="buy.stripe.com"]') : null;
    if (!a || !tag(a) || ev.type !== 'click') return;
    try {
      if (window.gtag && analyticsAllowed()) {
        window.gtag('event', 'gift_click', { link_url: a.href.split('?')[0], nook_source: visit.s + '/' + visit.m, nook_campaign: visit.c || '' });
      }
    } catch (e) {}
  }
  document.addEventListener('pointerdown', onPress, true);
  document.addEventListener('click', onPress, true);
})();

} catch (e) { try { console.warn('Nook: gift script failed', e); } catch (x) {} }

try {
/* Nook ad click ID v1.5 (4 Dec 2026: links to Lodgify also carry the Meta click ID as fbclid, marketing consent only, so the
   pixel on Lodgify can tie payment-page visits and bookings to the ad click; Meta's own pixel there sets its cookie from it.)
   v1.4 (24 Nov 2026, code review: a Meta click is flagged as paid only when the landing link carries
   our Meta ads' utm_medium=paid_social (Facebook and Instagram add the same fbclid to organic links); the backup click
   message on the way to Lodgify now goes for Meta and gbraid/wbraid visitors too; the gbraid/wbraid click time no longer
   resets when the landing page is reopened; stored click IDs with a time in the future are ignored, and are deleted if
   the visitor turns marketing or analytics cookies off; Meta click IDs up to 500 characters.
   v1.3 (23 Nov 2026, outside review round 2: each click message now says where the ID was read
   (url, cookie, saved = this tab's session storage, stored = browser storage from an earlier visit) and when the ad
   was clicked; consenting visitors' click IDs are also kept in browser storage for up to 90 days, so a return visit
   after Safari has cleared Google's cookie (and the GA client ID) still links to the ad click; links to Lodgify
   carry the cookie choice as nook_c=a1m1 (analytics, marketing) to test whether it reaches the confirmation page.
   v1.2 and earlier: 6 Nov 2026, v1.1 13 Nov 2026: needs Marketing as well as Analytics;
   v1.2 22 Nov 2026: also tells the Nook Beacon (a tiny Apps Script web app that writes to the Data Vault)
   which ad click IDs this browser arrived with: gclid, gbraid, wbraid (Google), fbc and fbp (Meta), with the
   Google Analytics client ID. The Lodgify confirmation page sends the same client ID with the booking, so
   NookOS can join a booking to its ad click exactly instead of guessing by time. Same consent rule; no names,
   emails or phone numbers; gbraid, wbraid and the Meta click are kept in session storage only.)
   When a visitor arrives from a Google ad, Google adds a click ID (gclid) to the link. Lodgify's
   checkout can't carry it through to the booking, so this sends it to Google Analytics as a
   "nook_click_id" event: once on each page they view, and again when they click through to Lodgify.
   The Data Vault then matches it to the booking by time (only bookings already credited to Google
   Ads, and only when exactly one click ID is near the booking) and sends it to Google Ads, so the
   ads can learn which clicks became bookings.
   Only runs if the visitor allowed BOTH analytics and marketing cookies (uses window.nookConsent
   from the cookie consent code), because the click ID is used for advertising. The click ID is not personal information. It is kept in session storage only
   (gone when the tab closes), or read from Google's own _gcl_aw cookie, which Google sets only
   with consent.
   Paste below the gift certificate source tracking code, in the same place. */
(function () {
  var MAX_AGE_DAYS = 90;                                    // Google only accepts click IDs up to 90 days old
  function valid(id) { return /^[A-Za-z0-9_-]{10,200}$/.test(String(id || '')); }
  function validFb(id) { return /^[A-Za-z0-9_-]{10,500}$/.test(String(id || '')); }   // v1.4: newer fbclids run long
  function adsAllowed() {
    try { var c = window.nookConsent && window.nookConsent(); return !!(c && c.analytics && c.marketing); } catch (e) { return false; }
  }
  function fromUrl() {
    try { var id = new URLSearchParams(location.search).get('gclid'); return valid(id) ? id : ''; } catch (e) { return ''; }
  }
  function fromCookie() {
    // Google's conversion linker cookie: _gcl_aw=GCL.<seconds>.<gclid>
    var m = document.cookie.match(/(?:^|;\s*)_gcl_aw=GCL\.(\d+)\.([^;]+)/);
    if (!m || !valid(m[2])) return '';
    var ageDays = (Date.now() / 1000 - Number(m[1])) / 86400;
    return ageDays >= 0 && ageDays <= MAX_AGE_DAYS ? m[2] : '';
  }
  function clickId() { return clickInfo().id; }
  // v1.3: the gclid with where it came from and when the ad was clicked (Unix seconds).
  function clickInfo() {
    var id = fromUrl(), src = 'url', at = Math.floor(Date.now() / 1000);
    try {
      if (id) {
        if (sessionStorage.getItem('nook_gclid') === id) at = Number(sessionStorage.getItem('nook_gclid_at')) || at;   // same click, page reloaded
        else { sessionStorage.setItem('nook_gclid', id); sessionStorage.setItem('nook_gclid_at', String(at)); }
      }
      else { id = sessionStorage.getItem('nook_gclid') || ''; src = 'saved'; at = Number(sessionStorage.getItem('nook_gclid_at')) || 0; }
    } catch (e) {}
    if (valid(id)) return { id: id, src: src, at: at };
    var m = document.cookie.match(/(?:^|;\s*)_gcl_aw=GCL\.(\d+)\.([^;]+)/);
    if (fromCookie()) return { id: m[2], src: 'cookie', at: Number(m[1]) };
    return { id: '', src: '', at: 0 };
  }

  // v1.3: browser storage copy (consenting visitors only, 90 days). {g: {gclid, gbraid, wbraid, at}, m: {fbc}}
  var KEEP = 'nook_click';
  function kept() {
    try {
      var k = JSON.parse(localStorage.getItem(KEEP) || 'null');
      if (!k || !k.g && !k.m) return null;
      var old = function (t) { var age = Date.now() / 1000 - t; return !t || age > MAX_AGE_DAYS * 86400 || age < -600; };   // v1.4: not from the future either
      if (k.g && old(k.g.at)) k.g = null;
      if (k.m && old(Number((String(k.m.fbc).match(/^fb\.\d\.(\d{13})\./) || [])[1]) / 1000)) k.m = null;
      return k.g || k.m ? k : null;
    } catch (e) { return null; }
  }
  function keep(p) {
    try {
      var k = kept() || {};
      if ((p.gclid || p.gbraid || p.wbraid) && p.clickSrc !== 'stored') k.g = { gclid: p.gclid, gbraid: p.gbraid, wbraid: p.wbraid, at: p.clickAt };
      if (p.fbc && p.clickSrc !== 'stored') k.m = { fbc: p.fbc, pid: p.metaPaid ? fbclidOf(p.fbc) : (k.m && k.m.fbc === p.fbc ? k.m.pid || '' : '') };
      localStorage.setItem(KEEP, JSON.stringify(k));
    } catch (e) {}
  }
  // v1.4: the visitor turned marketing or analytics cookies off: forget the stored click IDs.
  function forgetIfWithdrawn() {
    try { var c = window.nookConsent && window.nookConsent(); if (c && (!c.marketing || !c.analytics)) localStorage.removeItem(KEEP); } catch (e) {}
  }

  // v1.2: the beacon.
  var BEACON = 'https://script.google.com/macros/s/AKfycbwzKneqmQGj6vO0p8qVPC8_wzbgkPPORdja6a8-LigkNpP4yIpcj3on9dCoqfOF1hTR_g/exec';
  function param(n) { try { var v = new URLSearchParams(location.search).get(n); return valid(v) ? v : ''; } catch (e) { return ''; } }
  function sess(k, v) { try { if (v) sessionStorage.setItem(k, v); else v = sessionStorage.getItem(k) || ''; } catch (e) {} return v || ''; }
  function cookie(n) { var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + n + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : ''; }
  function gaClientId() { var m = cookie('_ga').match(/^GA\d\.\d\.(\d+\.\d+)$/); return m ? m[1] : ''; }
  function fbclidOf(fbc) { var m = String(fbc || '').match(/^fb\.\d\.\d{10,13}\.([A-Za-z0-9_-]{10,500})$/); return m ? m[1] : ''; }
  function metaClick() {
    var c = cookie('_fbc'), f = '';
    try { f = new URLSearchParams(location.search).get('fbclid') || ''; } catch (e) {}
    if (!validFb(f)) f = '';
    if (f) {                                                    // v1.4: this visit's click wins over an older cookie
      try { var um = new URLSearchParams(location.search).get('utm_medium') || ''; if (um === 'paid_social') sess('nook_meta_paid', f); } catch (e) {}
      if (fbclidOf(c) === f) return c;
      var made = sess('nook_fbc');
      if (fbclidOf(made) !== f) made = sess('nook_fbc', 'fb.1.' + Date.now() + '.' + f);   // Meta's own format, made once
      return made;
    }
    if (fbclidOf(c)) return c;
    return sess('nook_fbc');
  }
  // v1.4: was this Meta click one of our ads? (utm_medium=paid_social on the landing link, this tab or remembered)
  function metaPaid(fbc) {
    var id = fbclidOf(fbc); if (!id) return false;
    if (sess('nook_meta_paid') === id) return true;
    var k = kept(); return !!(k && k.m && k.m.pid && k.m.pid === id);
  }
  var beaconSent = '', lastBeacon = 0;
  function sendBeacon(trigger) {
    if (/__NOOK/.test(BEACON) || !adsAllowed()) { forgetIfWithdrawn(); return false; }
    var cid = gaClientId();
    if (!cid) return false;                                   // Google's tag hasn't set its cookie yet
    var ci = clickInfo(), urlBraid = param('gbraid') || param('wbraid');
    var p = { kind: 'click', gaClientId: cid, gclid: ci.id, gbraid: valid(sess('nook_gbraid', param('gbraid'))) ? sess('nook_gbraid') : '',
              wbraid: valid(sess('nook_wbraid', param('wbraid'))) ? sess('nook_wbraid') : '', fbc: metaClick(), fbp: cookie('_fbp'), note: trigger,
              clickSrc: ci.src, clickAt: ci.at };
    if (!p.gclid && (p.gbraid || p.wbraid)) {                // v1.3: gbraid/wbraid: from the URL now, or saved this session
      if (urlBraid && urlBraid !== sess('nook_braid_id')) { p.clickSrc = 'url'; p.clickAt = Math.floor(Date.now() / 1000); sess('nook_braid_id', urlBraid); sess('nook_braid_at', String(p.clickAt)); }
      else { p.clickSrc = urlBraid ? 'url' : 'saved'; p.clickAt = Number(sess('nook_braid_at')) || 0; }   // v1.4: same braid reopened keeps its time
    }
    if (p.fbc) p.metaPaid = metaPaid(p.fbc);                   // v1.4
    if (!p.gclid && !p.gbraid && !p.wbraid && !p.fbc) {      // v1.3: nothing on this visit: an earlier ad click kept in browser storage?
      var k = kept();
      if (!k) return true;                                   // not from an ad: nothing to tell
      if (k.g) { p.gclid = k.g.gclid || ''; p.gbraid = k.g.gbraid || ''; p.wbraid = k.g.wbraid || ''; p.clickAt = k.g.at || 0; }
      if (k.m) { p.fbc = k.m.fbc; p.metaPaid = !!(k.m.pid && fbclidOf(k.m.fbc) === k.m.pid); }
      p.clickSrc = 'stored';
    } else keep(p);
    if (!p.clickAt) delete p.clickAt;
    var key = [p.gclid, p.gbraid, p.wbraid, p.fbc].join('|');
    if (trigger === 'page' && (key === beaconSent || sess('nook_beacon_key') === key)) return true;   // once per set of IDs
    if (trigger === 'book_click' && Date.now() - lastBeacon < 30000) return true;                       // one per click burst
    try {
      var s = JSON.stringify(p);
      if (navigator.sendBeacon) navigator.sendBeacon(BEACON, new Blob([s], { type: 'text/plain' }));
      beaconSent = key; sess('nook_beacon_key', key); if (trigger === 'book_click') lastBeacon = Date.now();
    } catch (e) {}
    return true;
  }

  var lastSent = 0;
  function send(trigger) {
    if (!window.__nookGaConfigured) return false;   // wait until the consent code has set up Google's tag
    if (!adsAllowed()) return false;               // check first: nothing is read, stored or sent without both choices
    var id = clickId();
    if (!id || !window.gtag) return false;
    if (trigger === 'book_click' && Date.now() - lastSent < 30000) return true;   // one per click burst
    try {
      window.gtag('event', 'nook_click_id', { nook_gclid: id, nook_trigger: trigger, transport_type: 'beacon' });
      lastSent = Date.now();
    } catch (e) {}
    return true;
  }

  // Once per page, as soon as Google's tag is loaded (the consent code loads it after the visitor agrees).
  var tries = 0;
  var gaDone = false, beaconDone = false;
  (function waitForTag() {
    if (!gaDone) gaDone = send('page');
    if (!beaconDone) beaconDone = sendBeacon('page');
    if ((gaDone && beaconDone) || ++tries > 40) return;     // up to about 20 seconds
    setTimeout(waitForTag, 500);
  })();

  // Again when they head to Lodgify to book.
  function onPress(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href*="lodgify.com"]') : null;
    if (!a) return;
    mark(a);
    send('book_click');                                       // Google Analytics event (gclid visitors only)
    sendBeacon('book_click');                                 // v1.4: the beacon backup for every ad visitor (its own 30 s guard)
  }
  // v1.3: the cookie choice on the link (no IDs, nothing personal), to test whether Lodgify carries it through.
  function mark(a) {
    try {
      var c = window.nookConsent && window.nookConsent(); if (!c) return;
      var u = new URL(a.href, location.href);
      u.searchParams.set('nook_c', 'a' + (c.analytics ? 1 : 0) + 'm' + (c.marketing ? 1 : 0));
      if (c.marketing && !u.searchParams.get('fbclid')) {          // v1.5
        var k = kept(), id = fbclidOf(metaClick()) || (k && k.m ? fbclidOf(k.m.fbc) : '');
        if (id) u.searchParams.set('fbclid', id);
      }
      a.href = u.toString();
    } catch (e) {}
  }
  document.addEventListener('pointerdown', onPress, true);
  document.addEventListener('click', onPress, true);
})();

} catch (e) { try { console.warn('Nook: clickid script failed', e); } catch (x) {} }

try {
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

} catch (e) { try { console.warn('Nook: events script failed', e); } catch (x) {} }

try {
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

} catch (e) { try { console.warn('Nook: 3D tour script failed', e); } catch (x) {} }

try {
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

} catch (e) { try { console.warn('Nook: blocks script failed', e); } catch (x) {} }

try {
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

} catch (e) { try { console.warn('Nook: alerts script failed', e); } catch (x) {} }

try {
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

} catch (e) { try { console.warn('Nook: share script failed', e); } catch (x) {} }

try {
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

} catch (e) { try { console.warn('Nook: reviews script failed', e); } catch (x) {} }

try {
/* Nook search bar on tablets v1.0 (24 Dec 2026)
   Lodgify stacks its search bar on screens narrower than 1240px, but Showit keeps the desktop layout down to 769px, where only
   one row of space is left for the bar. In between (an iPad, or a small laptop window) the stacked bar covered the stars and
   "Rated 5.0 from ... reviews". This keeps the bar in one row at those sizes, as on a full-size screen. Phones are unchanged. */
(function () {
  if (document.getElementById('nook-bar-css')) return;
  var s = document.createElement('style');
  s.id = 'nook-bar-css';
  s.textContent = '@media (min-width:769px) and (max-width:1239.98px){#lodgify-search-bar section{flex-direction:row!important}' +
    '#lodgify-search-bar section>button.styled-override{max-width:250px}}';
  document.head.appendChild(s);
})();

} catch (e) { try { console.warn('Nook: bar script failed', e); } catch (x) {} }
})();
