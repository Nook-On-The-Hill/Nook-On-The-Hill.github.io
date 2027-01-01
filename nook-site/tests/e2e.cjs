// End-to-end test of dist/nook-site.js in real Chromium with Google/Meta stubbed. Run: node tests/e2e.cjs
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const bundle = fs.readFileSync(path.join(__dirname, '..', 'dist', 'nook-site.js'), 'utf8').replace('__NOOK_BEACON_ID__', 'TESTBEACON');
const PAGE = extra => `<!doctype html><html><body>${extra || ''}<a id="gift" href="https://buy.stripe.com/abc" onclick="return false">Gift</a><a id="cs" href="/privacy-policy#cookie-settings">Cookie settings</a><a id="book" href="https://nookonthehill.lodgify.com/x" onclick="return false">Book</a><script src="https://cdn.jsdelivr.net/gh/x/nook-site.js"></script></body></html>`;
const results = []; const test = (n, ok, info) => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  ' + (info || ''))); };

// Lodgify price service stand-in: Mon to Thu with the Midweek Reset is $1,300, other stays $650 a night.
let priceFn = null; const priceCalls = [];
const defaultPrice = (a, d) => { const n = Math.round((new Date(d) - new Date(a)) / 864e5); return n === 3 && new Date(a + 'T12:00:00Z').getUTCDay() === 1 ? 1300 : n * 650; };
async function visit(browser, tz, { url = 'http://nook.test/', storage, html, after, cookies, js, clock, viewport, touch, feed } = {}) {
  const ctx = await browser.newContext(Object.assign({ timezoneId: tz }, viewport ? { viewport } : {}, touch ? { hasTouch: true, isMobile: true } : {})); const page = await ctx.newPage(); const hits = [], beacons = [];
  if (clock) await page.clock.setFixedTime(new Date(clock));
  if (cookies) await page.addInitScript(c => { c.forEach(x => { document.cookie = x + '; path=/'; }); }, cookies);
  await page.route('**/*', r => {
    const u = r.request().url(); hits.push(u);
    // Stand-in for the 3D Nook and two frames that must be ignored. /book answers "nothing to show" (204) so the page stays put and its events can be read.
    if (/^https:\/\/(nook-on-the-hill\.github\.io|other\.test)\//.test(u)) return r.fulfill({ contentType: 'text/html', body: '<script>window.got = []; addEventListener("message", e => got.push(e.origin + " " + e.data.ok)); window.say = (kind, detail) => parent.postMessage({ nook3d: 1, kind, detail }, "*");</script>' });
    if (/^https:\/\/nookonthehill\.com\.au\/book/.test(u)) return r.fulfill({ status: 204 });
    if (/script\.google\.com.*\?reviews=1$/.test(u)) return r.fulfill(feed === undefined ? { status: 500, body: '' } : { headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: feed });
    if (/script\.google\.com/.test(u)) { beacons.push(r.request().postData() || ''); return r.fulfill({ contentType: 'text/plain', body: 'ok' }); }
    if (u.startsWith('http://nook.test/')) return r.fulfill({ contentType: 'text/html', body: PAGE(html) });
    if (/jsdelivr/.test(u)) return r.fulfill({ contentType: 'application/javascript', body: js || bundle });
    if (/checkout\.lodgify\.com\/api\/v2\/websites\/nookonthehill\/rentals\/449094\/price\?/.test(u)) {
      const q = new URL(u).searchParams; priceCalls.push(q.get('arrival') + '|' + q.get('departure'));
      let v = (priceFn || defaultPrice)(q.get('arrival'), q.get('departure')); const delay = v && typeof v === 'object' ? v.delay : 0; if (v && typeof v === 'object') v = v.value;
      const res = v === null ? { status: 400, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' } : { headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ propertyId: 449094, rentalPrice: { totalWithPromotions: v, total: v } }) };
      return delay ? setTimeout(() => r.fulfill(res).catch(() => {}), delay) : r.fulfill(res);
    }
    return r.fulfill({ contentType: 'application/javascript', body: '' });
  });
  if (storage) await page.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, storage);
  await page.goto(url); await page.waitForTimeout(300);
  if (after) await after(page);
  const state = async () => ({
    banner: await page.evaluate(() => !!document.querySelector('#nook-cookie-banner.visible')),
    mode: await page.evaluate(() => (document.getElementById('nook-cookie-banner') || {}).className || ''),
    dl: await page.evaluate(() => Array.from(window.dataLayer || []).map(a => Array.from(a).map(x => (x && typeof x === 'object' && !(x instanceof Date)) ? JSON.stringify(x) : String(x)).join(' '))),
    meta: hits.some(u => /fbevents/.test(u)), gtag: hits.some(u => /googletagmanager/.test(u)), consent: await page.evaluate(() => window.nookConsent && JSON.stringify(window.nookConsent())), page, ctx, hits, beacons
  });
  return state();
}
const upd = s => s.dl.filter(l => /^consent update/.test(l)).pop() || '';
const vis = (page, sel) => page.evaluate(sel => { const e = document.querySelector(sel); return !!e && getComputedStyle(e).display !== 'none'; }, sel);

(async () => {
  const browser = await chromium.launch();
  // 1. Australia, first visit
  let s = await visit(browser, 'Australia/Melbourne');
  test('AU first visit: notice shown with Got it/Choose, not Accept All', s.banner && /nook-notice/.test(s.mode) && await vis(s.page, '.nook-cookie-accept.nook-only-notice') && !await vis(s.page, '.nook-cookie-accept.nook-only-optin'));
  test('AU first visit: Google granted straight away, Meta pixel and gtag load', /granted/.test(upd(s)) && !/denied/.test(upd(s)) && s.meta && s.gtag, upd(s));
  test('AU first visit: nookConsent says implied yes', /"implied":true/.test(s.consent) && /"marketing":true/.test(s.consent), s.consent);
  test('AU first visit: shown event counted', s.dl.some(l => /nook_consent_shown/.test(l)));
  // 2. Got it, then reload
  await s.page.click('.nook-cookie-accept.nook-only-notice'); await s.page.waitForTimeout(100);
  test('AU Got it: hides notice, counts nook_consent_ack', !await vis(s.page, '#nook-cookie-banner.visible') && (await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a).join(' ')))).some(l => /nook_consent_ack/.test(l)));
  const kept = await s.page.evaluate(() => ({ k: localStorage.getItem('nook_consent'), d: localStorage.getItem('nook_consent_date') })); await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { storage: { nook_consent: kept.k, nook_consent_date: kept.d } });
  test('AU returning after Got it: no notice, tracking still on', !s.banner && /granted/.test(upd(s)) && s.meta);
  await s.ctx.close();
  // 2b. The X closes the Australian notice like Got it, and Europe has no X
  s = await visit(browser, 'Australia/Melbourne');
  test('AU: X is visible and closes the notice like Got it (tracking stays on, stored, not shown again)', await vis(s.page, '.nook-cookie-close') && (await s.page.click('.nook-cookie-close'), await s.page.waitForTimeout(100), !await vis(s.page, '#nook-cookie-banner.visible')) && /"implied":true/.test(await s.page.evaluate(() => localStorage.getItem('nook_consent'))) && (await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a).join(' ')))).some(l => /nook_consent_ack/.test(l)));
  await s.ctx.close();
  s = await visit(browser, 'Europe/London');
  test('Europe: no X, banner stays until they choose', !await vis(s.page, '.nook-cookie-close') && s.banner);
  await s.ctx.close();
  // 3. Australia, Choose then Turn all off
  s = await visit(browser, 'Australia/Sydney', { after: async p => { await p.click('.nook-cookie-decline.nook-only-notice'); await p.waitForTimeout(100); } });
  test('AU Choose opens modal with notice wording and Turn all off', await vis(s.page, '#nook-cookie-modal.visible') && await vis(s.page, '#nook-cookie-modal .nook-modal-actions .nook-only-notice') && !await vis(s.page, '#nook-cookie-modal .nook-modal-actions .nook-cookie-accept.nook-only-optin'));
  await s.page.click('#nook-cookie-modal .nook-modal-actions .nook-cookie-decline.nook-only-notice'); await s.page.waitForTimeout(100);
  const dl = (await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a).map(x => typeof x === 'object' ? JSON.stringify(x) : x).join(' '))));
  test('AU Turn all off: Google updated to denied, banner and modal closed, choice stored', /denied/.test(dl.filter(l => /^consent update/.test(l)).pop()) && !await vis(s.page, '#nook-cookie-modal.visible') && /"analytics":false/.test(await s.page.evaluate(() => localStorage.getItem('nook_consent'))));
  const off = await s.page.evaluate(() => ({ k: localStorage.getItem('nook_consent'), d: localStorage.getItem('nook_consent_date') })); await s.ctx.close();
  s = await visit(browser, 'Australia/Perth', { storage: { nook_consent: off.k, nook_consent_date: off.d } });
  test('AU returning after opt-out: stays off, no Meta pixel, no notice', !s.banner && /denied/.test(upd(s)) && !/granted/.test(upd(s)) && !s.meta && /"analytics":false/.test(s.consent));
  await s.ctx.close();
  // 4. Europe and unknown regions keep opt-in
  for (const tz of ['Europe/London', 'Europe/Berlin', 'America/New_York', 'UTC']) {
    s = await visit(browser, tz);
    test(tz + ': opt-in banner, nothing on until they agree', s.banner && /nook-optin/.test(s.mode) && await vis(s.page, '.nook-cookie-accept.nook-only-optin') && !await vis(s.page, '.nook-cookie-accept.nook-only-notice') && !/granted/.test(upd(s)) && !s.meta && s.consent === 'null', upd(s) + ' ' + s.consent);
    if (tz === 'Europe/London') {
      await s.page.click('.nook-cookie-accept.nook-only-optin'); await s.page.waitForTimeout(300);
      const l2 = await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a).map(x => typeof x === 'object' ? JSON.stringify(x) : x).join(' ')));
      test('Europe Accept All: Google granted and Meta pixel loads', /granted/.test(l2.filter(l => /^consent update/.test(l)).pop()) && s.hits.some(u => /fbevents/.test(u)) || (await s.page.evaluate(() => !!window.fbq)));
    }
    await s.ctx.close();
  }
  // 4b. Cookie settings link reopens the choices after the notice is gone
  s = await visit(browser, 'Australia/Melbourne', { after: async p => { await p.click('.nook-cookie-accept.nook-only-notice'); await p.click('#cs'); await p.waitForTimeout(100); } });
  test('A #cookie-settings link reopens the modal after the notice is dismissed', await vis(s.page, '#nook-cookie-modal.visible') && !s.hits.some(u => /#cookie-settings/.test(u)));
  await s.ctx.close();
  // 5. Earlier v3 choices are respected in Australia
  s = await visit(browser, 'Australia/Melbourne', { storage: { nook_consent: '{"analytics":true,"marketing":false}', nook_consent_date: new Date().toISOString() } });
  test('AU visitor who earlier chose analytics only: respected (no Meta, Google ad storage denied)', !s.banner && /analytics_storage":"granted"/.test(upd(s)) && /ad_storage":"denied"/.test(upd(s)) && !s.meta, upd(s));
  await s.ctx.close();
  // 6. Expired choice (over a year) shows the notice again
  s = await visit(browser, 'Australia/Melbourne', { storage: { nook_consent: '{"analytics":false,"marketing":false}', nook_consent_date: new Date(Date.now() - 400 * 864e5).toISOString() } });
  test('Choice older than a year expires: notice shows and defaults apply again', s.banner && /granted/.test(upd(s)));
  await s.ctx.close();
  // 7. Old banner still pasted: bundle stands down
  s = await visit(browser, 'Australia/Melbourne', { html: '<div id="nook-cookie-banner"></div>' });
  test('Old v3 markup present: bundle does nothing (no double banner, no tags)', !s.gtag && !s.meta && s.dl.length === 0, JSON.stringify(s.dl));
  await s.ctx.close();
  // 8. Gift link tagging and click ID event in Australia
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?gclid=Cj0KCQiAabcdefghijk&utm_source=x' });
  await s.page.waitForFunction(() => Array.from(window.dataLayer || []).some(a => a[1] === 'nook_click_id'), null, { timeout: 5000 });
  await s.page.click('#gift'); const href = await s.page.getAttribute('#gift', 'href'); await s.page.click('#book'); await s.page.waitForTimeout(100);
  const dl3 = await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a).map(x => typeof x === 'object' ? JSON.stringify(x) : x).join(' ')));
  test('Gift link gets client_reference_id', /client_reference_id=nk1__/.test(href), href);
  test('Ad click ID sent to GA4 in Australia by default (page view)', dl3.some(l => /nook_click_id/.test(l) && /Cj0KCQiAabcdefghijk/.test(l) && /page/.test(l)), JSON.stringify(dl3));
  const ci = dl3.findIndex(l => /nook_click_id/.test(l)), cf = dl3.findIndex(l => /^config G-/.test(l));
  test('Click ID event is sent only after Google tag is configured', ci > cf && cf > -1, ci + ' ' + cf);
  test('Gift click event sent (analytics on)', dl3.some(l => /gift_click/.test(l)));
  await s.ctx.close();
  // 9. Europe, declined: click ID NOT sent
  s = await visit(browser, 'Europe/Paris', { url: 'http://nook.test/?gclid=Cj0KCQiAabcdefghijk', after: async p => { await p.click('.nook-cookie-decline.nook-only-optin'); await p.waitForTimeout(300); } });
  const dl4 = await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a).map(x => typeof x === 'object' ? JSON.stringify(x) : x).join(' ')));
  test('Europe declined: no click ID event, no gift event', !dl4.some(l => /nook_click_id|gift_click/.test(l)));
  await s.ctx.close();
  // 9b. v1.2 beacon: Australia (notice, tracking on) with a GA cookie and Google and Meta click IDs
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?gclid=Cj0KCQiAabcdefghijk&fbclid=IwAR0abcdefghijklmn&gbraid=GBRAIDabcdefghij', cookies: ['_ga=GA1.1.387258230.1795229525', '_fbp=fb.1.1795229525123.555666777'] });
  await s.page.waitForTimeout(700);
  let bc = s.beacons.map(b => { try { return JSON.parse(b); } catch (e) { return {}; } });
  test('Beacon: sent once on the page with GA client ID, gclid, gbraid, Meta click (fb.1. format) and fbp', bc.length === 1 && bc[0].kind === 'click' && bc[0].gaClientId === '387258230.1795229525' && bc[0].gclid === 'Cj0KCQiAabcdefghijk' && bc[0].gbraid === 'GBRAIDabcdefghij' && /^fb\.1\.\d+\.IwAR0abcdefghijklmn$/.test(bc[0].fbc) && /^fb\.1\./.test(bc[0].fbp), JSON.stringify(s.beacons));
  await s.page.click('#book'); await s.page.waitForTimeout(200);
  test('Beacon: sent again when they click through to Lodgify', s.beacons.length === 2, JSON.stringify(s.beacons));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?utm_source=x', cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(500);
  test('Beacon: nothing sent for a visitor who did not come from an ad', s.beacons.length === 0, JSON.stringify(s.beacons));
  await s.ctx.close();
  s = await visit(browser, 'Europe/Paris', { url: 'http://nook.test/?gclid=Cj0KCQiAabcdefghijk', cookies: ['_ga=GA1.1.387258230.1795229525'], after: async p => { await p.click('.nook-cookie-decline.nook-only-optin'); await p.waitForTimeout(400); } });
  test('Beacon: Europe declined, nothing sent', s.beacons.length === 0, JSON.stringify(s.beacons));
  await s.ctx.close();
  // 9c. v1.3: click source and time, browser storage copy, re-send on a later visit, consent marker on Lodgify links
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?gclid=Cj0KCQiAstoredstored1', cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  bc = s.beacons.map(b => JSON.parse(b));
  test('v1.3: click message says the gclid came from the URL, with a click time', bc.length === 1 && bc[0].clickSrc === 'url' && Math.abs(bc[0].clickAt - Date.now() / 1000) < 60, JSON.stringify(bc));
  const keptNow = await s.page.evaluate(() => localStorage.getItem('nook_click'));
  test('v1.3: click IDs copied to browser storage for consenting visitors', /Cj0KCQiAstoredstored1/.test(keptNow || ''), keptNow);
  await s.page.evaluate(() => { document.getElementById('book').addEventListener('click', e => e.preventDefault()); });
  await s.page.click('#book'); await s.page.waitForTimeout(200);
  const href13 = await s.page.evaluate(() => document.getElementById('book').href);
  test('v1.3: link to Lodgify carries the cookie choice (nook_c=a1m1)', /nook_c=a1m1/.test(href13), href13);
  // a later visit in a new tab, no ad ID in the address, Google cookie gone, new GA client ID: the stored click is re-sent
  const pg2 = await s.ctx.newPage(); const later = [];
  await pg2.route('**/*', r => { const u = r.request().url(); if (/script\.google\.com/.test(u)) { later.push(r.request().postData()); return r.fulfill({ body: 'ok' }); }
    r.fulfill(u.startsWith('http://nook.test/') ? { contentType: 'text/html', body: PAGE() } : /jsdelivr/.test(u) ? { contentType: 'application/javascript', body: bundle } : { contentType: 'application/javascript', body: '' }); });
  await s.ctx.clearCookies(); await s.ctx.addCookies([{ name: '_ga', value: 'GA1.1.111111111.1795300000', url: 'http://nook.test/' }]);
  await pg2.goto('http://nook.test/about'); await pg2.waitForTimeout(900);
  const lb = later.filter(Boolean).map(b => { try { return JSON.parse(b); } catch (e) { return {}; } });
  test('v1.3: later visit re-sends the stored click with the new GA client ID and its original click time', lb.length === 1 && lb[0].clickSrc === 'stored' && lb[0].gaClientId === '111111111.1795300000' && lb[0].gclid === 'Cj0KCQiAstoredstored1' && lb[0].clickAt === bc[0].clickAt, JSON.stringify(later));
  await s.ctx.close();
  s = await visit(browser, 'Europe/Paris', { url: 'http://nook.test/?gclid=Cj0KCQiAabcdefghijk', cookies: ['_ga=GA1.1.387258230.1795229525'], after: async p => { await p.click('.nook-cookie-decline.nook-only-optin'); await p.waitForTimeout(400); } });
  test('v1.3: Europe declined: nothing kept in browser storage', !(await s.page.evaluate(() => localStorage.getItem('nook_click'))));
  await s.ctx.close();
  // 9d. v1.4: Meta paid flag, backup click message for Meta visitors, braid time kept on reload, forget on withdrawal
  const FB = 'IwAR1abcdefghijklmnopqrstuvwxyz';
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?fbclid=' + FB + '&utm_source=meta&utm_medium=paid_social', cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  let mb = s.beacons.map(b => JSON.parse(b));
  test('v1.4: Meta ad landing (utm_medium=paid_social): click message says metaPaid true', mb.length === 1 && mb[0].metaPaid === true && mb[0].fbc.endsWith('.' + FB), JSON.stringify(mb));
  await s.page.click('#book'); await s.page.waitForTimeout(300);
  mb = s.beacons.map(b => JSON.parse(b));
  test('v1.4: a Meta visitor heading to Lodgify also sends the backup click message', mb.length === 2 && mb[1].note === 'book_click' && mb[1].metaPaid === true, JSON.stringify(mb));
  const hrefFb = await s.page.evaluate(() => document.getElementById('book').href);
  test('v1.5: link to Lodgify carries the Meta click ID (fbclid) for a marketing-consent visitor', new URL(hrefFb).searchParams.get('fbclid') === FB, hrefFb);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?fbclid=' + FB, storage: { nook_consent: '{"analytics":true,"marketing":false}', nook_consent_date: new Date().toISOString() } });
  await s.page.click('#book'); await s.page.waitForTimeout(200);
  const hrefNo = await s.page.evaluate(() => document.getElementById('book').href);
  test('v1.5: marketing off: no fbclid on the Lodgify link', !/fbclid=/.test(hrefNo) && /nook_c=a1m0/.test(hrefNo), hrefNo);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?fbclid=' + FB, cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  mb = s.beacons.map(b => JSON.parse(b));
  test('v1.4: organic Facebook/Instagram link (fbclid, no paid_social): metaPaid false', mb.length === 1 && mb[0].metaPaid === false, JSON.stringify(mb));
  await s.ctx.close();
  const LONG = 'IwZXh0bgNhZW0CMTAAAR' + 'a'.repeat(200) + '_aem_' + 'b'.repeat(20);
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?fbclid=' + LONG + '&utm_medium=paid_social', cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  mb = s.beacons.map(b => JSON.parse(b));
  test('v1.4: a 245-character fbclid is kept, not dropped', mb.length === 1 && mb[0].fbc.endsWith('.' + LONG), JSON.stringify(mb).slice(0, 200));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?gbraid=GbraidGbraidGbraid01', cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  const firstAt = (JSON.parse(s.beacons[0] || '{}')).clickAt;
  await s.page.waitForTimeout(1200); await s.page.reload(); await s.page.waitForTimeout(500);
  await s.page.click('#book'); await s.page.waitForTimeout(300);
  const lastB = JSON.parse(s.beacons[s.beacons.length - 1] || '{}');
  test('v1.4: reopening the same gbraid landing page keeps the original click time', firstAt && lastB.gbraid === 'GbraidGbraidGbraid01' && lastB.clickAt === firstAt, firstAt + ' vs ' + JSON.stringify(lastB));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/?gclid=Cj0KCQiAforgetforget1', cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  const had = await s.page.evaluate(() => localStorage.getItem('nook_click'));
  await s.page.click('.nook-cookie-decline.nook-only-notice'); await s.page.waitForTimeout(150);
  await s.page.click('#nook-cookie-modal .nook-modal-actions .nook-cookie-decline.nook-only-notice'); await s.page.waitForTimeout(150);
  await s.page.goto('http://nook.test/about'); await s.page.waitForTimeout(900);
  const gone = await s.page.evaluate(() => localStorage.getItem('nook_click'));
  test('v1.4: turning cookies off deletes the stored click IDs', /forgetforget/.test(had || '') && !gone, had + ' -> ' + gone);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { cookies: ['_ga=GA1.1.387258230.1795229525'], storage: { nook_click: JSON.stringify({ g: { gclid: 'Cj0KCQiAfuturefuture1', at: Math.floor(Date.now() / 1000) + 86400 * 30 } }) } });
  await s.page.waitForTimeout(700);
  test('v1.4: a stored click with a time in the future is ignored', s.beacons.length === 0, JSON.stringify(s.beacons));
  await s.ctx.close();
  // 9b. Website events v1.0 (25 Nov 2026)
  const EV_HTML = `<a id="tobook" href="https://nookonthehill.com.au/book" onclick="return false">Book the Nook</a>
<a id="search" href="https://checkout.lodgify.com/en/nookonthehill/449094/reservation?currency=AUD&arrival=2027-03-15&departure=2027-03-18&adults=2" onclick="return false">Search</a>
<a id="ig" href="https://www.instagram.com/nook_on_the_hill/" onclick="return false"><span>ig</span></a>
<a id="fb" href="https://www.facebook.com/profile.php?id=1" onclick="return false">f</a>
<a id="yt" href="https://www.youtube.com/watch?v=x" onclick="return false">video</a>
<textarea placeholder="email" id="em"></textarea><textarea placeholder="your message" id="msg"></textarea><a id="submit" href="#" onclick="return false">SUBMIT</a>
<form class="ml-block-form" action="https://assets.mailerlite.com/jsonp/1/forms/2/subscribe" onsubmit="return false"><input type="email" name="fields[email]" id="mlemail"></form>
<div id="fd-form-abc123"><div class="ff-abc123"><form class="ff-abc123__form" novalidate onsubmit="return false"><input type="text" name="H0bAMW4" id="fdemail"><input type="text" name="Mmpsd" id="fdname"><button type="submit" id="fdsub">Subscribe</button></form></div></div>
<div class="se-img cycle-slide" id="gal" style="width:50px;height:50px">pic</div>
<div style="height:1500px">spacer</div><div id="what-s-included" style="height:3000px">included</div><div id="footer-10" style="height:200px">end</div>`;
  const evs = async p => (await p.evaluate(() => Array.from(window.dataLayer || []).filter(a => a[0] === 'event' && /^nook_(book_click|date_search|enquiry|signup|engage)$/.test(a[1])).map(a => Object.assign({ e: a[1] }, a[2] || {}))));
  s = await visit(browser, 'Australia/Melbourne', { html: EV_HTML, clock: '2026-12-01T10:00:00+11:00' });   // pinned: 15 Mar 2027 has to stay 91+ days ahead
  await s.page.click('#tobook'); await s.page.click('#search'); await s.page.waitForTimeout(100);
  let E = await evs(s.page);
  test('Events: Book the Nook link counts nook_book_click (book_page) with the button text', E.some(x => x.e === 'nook_book_click' && x.nook_stage === 'book_page' && x.nook_button === 'Book the Nook'), JSON.stringify(E));
  const ds = E.find(x => x.e === 'nook_date_search') || {};
  const fbq = await s.page.evaluate(() => Array.from((window.fbq && window.fbq.queue) || []).map(a => Array.from(a)));
  const ms = fbq.filter(a => a[0] === 'track' && a[1] === 'Search');
  test('v1.2: Search to Lodgify also sends Meta one standard Search event with the stay details, no exact dates', ms.length === 1 && ms[0][2].nights === 3 && ms[0][2].arrival_day === 'Mon' && ms[0][2].valid_stay === 'yes' && ms[0][2].lead === '91+' && !/2027-03-1/.test(JSON.stringify(ms[0][2])), JSON.stringify(fbq));
  test('Events: Search to Lodgify counts a checkout book click and the dates searched (month, nights, guests, day, lead)', E.some(x => x.e === 'nook_book_click' && x.nook_stage === 'checkout' && x.nook_button === 'Search') && ds.nook_stay_month === '2027-03' && /^2027-03-\d{2}$/.test(ds.nook_arrival || '') && /^2027-03-\d{2}$/.test(ds.nook_departure || '') && ds.nook_nights === 3 && ds.nook_adults === 2 && ds.nook_arrival_day === 'Mon' && ds.nook_lead === '91+' && ds.nook_where === 'book_page' && ds.nook_result === 'searched', JSON.stringify(E));
  await s.page.click('#ig'); await s.page.click('#fb'); await s.page.click('#yt'); await s.page.click('#yt');
  await s.page.click('#submit');                                  // no email typed yet: not counted
  await s.page.fill('#em', 'guest@example.com'); await s.page.fill('#msg', 'Hello there'); await s.page.click('#submit');
  await s.page.click('#fdsub');                                   // Flodesk form, nothing typed: not counted
  await s.page.fill('#fdname', 'Sam'); await s.page.fill('#fdemail', 'fd@example.com'); await s.page.click('#fdsub');
  await s.page.fill('#mlemail', 'sub@example.com'); await s.page.evaluate(() => document.querySelector('.ml-block-form').requestSubmit());
  await s.page.click('#gal'); await s.page.click('#gal'); await s.page.waitForTimeout(100);
  E = await evs(s.page);
  const cnt = (e, k, v) => E.filter(x => x.e === e && (!k || x[k] === v)).length;
  test('Events: Instagram and Facebook links count as enquiries', cnt('nook_enquiry', 'nook_method', 'instagram') === 1 && cnt('nook_enquiry', 'nook_method', 'facebook') === 1, JSON.stringify(E));
  test('Events: YouTube link counted once per page', cnt('nook_engage', 'nook_what', 'video') === 1, JSON.stringify(E));
  test('Events: contact form counted only once an email is filled in', cnt('nook_enquiry', 'nook_method', 'form') === 1, JSON.stringify(E));
  test('Events: newsletter sign-up counted', cnt('nook_signup') === 1, JSON.stringify(E));
  test('v1.3: Flodesk footer form sign-up counted (only once an email is typed), marked flodesk', cnt('nook_signup', 'nook_form', 'flodesk') === 1, JSON.stringify(E));
  test('Events: gallery use counted once per page', cnt('nook_engage', 'nook_what', 'gallery') === 1, JSON.stringify(E));
  test('Events: nothing personal is sent (no email address or message text)', !/example\.com|Hello there/.test(JSON.stringify(await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a))))));
  await s.page.evaluate(() => document.getElementById('what-s-included').scrollIntoView()); await s.page.waitForTimeout(2400);
  E = await evs(s.page);
  test('Events: a tall section seen for 2 seconds counts once (whats_included)', cnt('nook_engage', 'nook_section', 'whats_included') === 1, JSON.stringify(E));
  await s.ctx.close();
  s = await visit(browser, 'Europe/London', { html: EV_HTML });
  await s.page.click('#tobook'); await s.page.click('#search'); await s.page.click('#ig'); await s.page.waitForTimeout(100);
  test('Events: Europe before agreeing, nothing sent', (await evs(s.page)).length === 0);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { html: EV_HTML, storage: { nook_consent: '{"analytics":false,"marketing":false}', nook_consent_date: new Date().toISOString() } });
  await s.page.click('#tobook'); await s.page.click('#search'); await s.page.waitForTimeout(100);
  test('Events: analytics turned off, nothing sent', (await evs(s.page)).length === 0);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { html: EV_HTML, storage: { nook_consent: '{"analytics":true,"marketing":false}', nook_consent_date: new Date().toISOString() } });
  await s.page.click('#search'); await s.page.waitForTimeout(100);
  test('v1.2: marketing off: no Meta Search event (Google date search still counted)', !(await s.page.evaluate(() => !!window.fbq)) && (await evs(s.page)).some(x => x.e === 'nook_date_search'));
  await s.ctx.close();
  // v4.1 consent: turning Marketing off after the pixel loaded revokes it on the page; back on grants it again
  s = await visit(browser, 'Australia/Melbourne');
  await s.page.evaluate(() => window.nookDecline()); await s.page.waitForTimeout(100);
  let q = await s.page.evaluate(() => Array.from((window.fbq && window.fbq.queue) || []).map(a => Array.from(a).join(' ')));
  test('v4.1: decline after the pixel loaded sends fbq consent revoke', q.includes('consent revoke'), JSON.stringify(q));
  await s.page.evaluate(() => window.nookAcceptAll()); await s.page.waitForTimeout(100);
  q = await s.page.evaluate(() => Array.from((window.fbq && window.fbq.queue) || []).map(a => Array.from(a).join(' ')));
  test('v4.1: accepting again grants it, and the pixel is not set up twice', q.includes('consent grant') && q.filter(x => /^init /.test(x)).length === 1, JSON.stringify(q));
  await s.ctx.close();
  // 9c. Nearest-block prompt v1.0 (8 Dec 2026): preview only until LIVE is set
  const LBASE = 'https://checkout.lodgify.com/en/nookonthehill/449094/reservation?currency=AUD';
  const BLK_HTML = `<div class="se" id="se8" style="position:absolute;transform:scale(1)"><div class="si-embed"><div id="lodgify-search-bar"><section id="portable-search-bar"><a class="primary" id="lsearch" href="${LBASE}" onclick="return false">Search</a></section></div></div></div><div id="pop"></div>`;
  const pick = async (p, a, d) => { await p.evaluate(([b, a, d]) => document.getElementById('lsearch').setAttribute('href', b + '&arrival=' + a + '&departure=' + d + '&adults=2'), [LBASE, a, d]); await p.waitForTimeout(300); };
  const prompt = p => p.evaluate(() => { const c = document.getElementById('nook-block-prompt'); const g = document.getElementById('nook-block-go'); return c ? { text: c.innerText, href: g && g.href, go: g && g.innerText } : null; });
  const cells = (p, list) => p.evaluate(list => { document.getElementById('pop').innerHTML = list.map(([l, c], i) => '<div data-testid="calendar-calendar-cell-' + i + '" aria-label="' + l + '" class="' + c + ' css-x"></div>').join(''); }, list);
  const bpe = p => p.evaluate(() => Array.from(window.dataLayer || []).filter(a => a[0] === 'event' && a[1] === 'nook_block_prompt').map(a => a[2]));
  const blkOff = bundle.replace('var LIVE = true;', 'var LIVE = false;'), live = bundle;
  test('Blocks: the prompt is live in the built file (LIVE true), and the off copy differs', /var LIVE = true;/.test(bundle) && blkOff !== bundle);
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: blkOff });
  await pick(s.page, '2027-02-08', '2027-02-10');
  test('Blocks: without the preview link, no card (live is off)', !(await prompt(s.page)) && !(await s.page.evaluate(() => window.__nookBlocks)));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=blocks', html: BLK_HTML, js: blkOff });
  await pick(s.page, '2027-02-08', '2027-02-10');
  let P = await prompt(s.page);
  test('Blocks: preview, Mon to Wed shows the card offering Wednesday night, same price, Mon 8 to Thu 11', !!P && /Midweek stays run Monday to Thursday/.test(P.text) && /3 nights for \$1,300, the same as the 2 nights you picked\. Stay Wednesday night too\?/.test(P.text) && P.go === 'Book Mon 8 Feb to Thu 11 Feb', JSON.stringify(P));
  const gu = P && new URL(P.href);
  test('Blocks: the button opens the Lodgify checkout for the block, keeping guests and currency', !!gu && gu.hostname === 'checkout.lodgify.com' && gu.searchParams.get('arrival') === '2027-02-08' && gu.searchParams.get('departure') === '2027-02-11' && gu.searchParams.get('adults') === '2' && gu.searchParams.get('currency') === 'AUD', P && P.href);
  test('Blocks: preview remembered on this device, and preview sends no prompt events', (await s.page.evaluate(() => localStorage.getItem('nook_preview_blocks'))) === '1' && (await bpe(s.page)).length === 0);
  await pick(s.page, '2027-02-09', '2027-02-11'); P = await prompt(s.page);
  test('Blocks: Tue to Thu offers Monday night, Mon 8 to Thu 11', !!P && /Stay Monday night too\?/.test(P.text) && /arrival=2027-02-08&departure=2027-02-11/.test(P.href), JSON.stringify(P));
  let none = true;
  for (const [a, d] of [['2027-02-08', '2027-02-11'], ['2027-02-12', '2027-02-14'], ['2027-02-11', '2027-02-14'], ['2027-02-12', '2027-02-15'], ['2027-02-10', '2027-02-12'], ['2027-02-08', '2027-02-09']]) { await pick(s.page, a, d); if (await prompt(s.page)) none = a + ' ' + d; }
  test('Blocks: no card for blocks, extra-night stays, Wed to Fri or one night', none === true, String(none));
  priceFn = (a, d) => (a === '2027-03-15' && d === '2027-03-18') ? 1950 : defaultPrice(a, d);
  await pick(s.page, '2027-03-15', '2027-03-17'); const dear = await prompt(s.page);
  priceFn = (a, d) => (a === '2027-03-22' && d === '2027-03-25') ? null : defaultPrice(a, d);
  await pick(s.page, '2027-03-23', '2027-03-25'); const noBlock = await prompt(s.page);
  priceFn = (a, d) => (a === '2027-04-06' && d === '2027-04-08') ? null : defaultPrice(a, d);
  await pick(s.page, '2027-04-06', '2027-04-08'); const noPicked = await prompt(s.page);
  test('Blocks v1.2: no card when Mon to Thu costs more (Midweek Reset not set up that week), or Lodgify says either stay cannot be booked', !dear && !noBlock && !noPicked, JSON.stringify([dear, noBlock, noPicked]));
  priceFn = (a, d) => (a === '2027-04-12' && d === '2027-04-15') ? 1400 : (a === '2027-04-12' ? 1400 : defaultPrice(a, d));
  await pick(s.page, '2027-04-12', '2027-04-14'); P = await prompt(s.page);
  test('Blocks v1.2: the card quotes the price Lodgify gives for the block', !!P && /3 nights for \$1,400, the same as the 2 nights you picked/.test(P.text), JSON.stringify(P));
  priceFn = (a, d) => (a === '2027-04-20' && d === '2027-04-22') ? 1500 : defaultPrice(a, d);
  await pick(s.page, '2027-04-20', '2027-04-22'); P = await prompt(s.page);
  test('Blocks v1.2: a block cheaper than the dates picked says less than', !!P && /3 nights for \$1,300, less than the 2 nights you picked/.test(P.text), JSON.stringify(P));
  priceFn = (a, d) => (a === '2027-05-03' && d === '2027-05-06') ? { value: 1300, delay: 5500 } : defaultPrice(a, d);
  await pick(s.page, '2027-05-03', '2027-05-05'); await s.page.waitForTimeout(5000); const slow = await prompt(s.page);
  priceFn = null;
  test('Blocks v1.2: no card when Lodgify takes longer than 4 seconds to answer', !slow, JSON.stringify(slow));
  const calls = priceCalls.length; await pick(s.page, '2027-02-08', '2027-02-10'); await pick(s.page, '2027-05-10', '2027-05-12'); await pick(s.page, '2027-02-08', '2027-02-10');
  test('Blocks v1.2: prices asked once per stay, then remembered', !!(await prompt(s.page)) && priceCalls.length - calls === 2, String(priceCalls.length - calls));
  await cells(s.page, [['Monday, 15 February 2027', 'unavailable'], ['Tuesday, 16 February 2027', ''], ['Wednesday, 17 February 2027', '']]); await s.page.waitForTimeout(200);
  await pick(s.page, '2027-02-16', '2027-02-18'); const bk = await prompt(s.page);
  await cells(s.page, [['Monday, 22 February 2027', 'disabled unavailable'], ['Tuesday, 23 February 2027', 'selected selection-start']]); await s.page.waitForTimeout(200);
  await pick(s.page, '2027-02-23', '2027-02-25'); const sel = await prompt(s.page);
  test('Blocks: no card when the calendar showed the extra night booked; days greyed after a check-in is picked are ignored', !bk && !!sel, JSON.stringify([bk, sel]));
  await pick(s.page, '2027-03-02', '2027-03-04'); const zOn = await s.page.evaluate(() => document.getElementById('se8').style.zIndex);
  await s.page.click('#nook-block-keep'); await s.page.waitForTimeout(150);
  const gone1 = !(await prompt(s.page));
  test('Blocks: the search bar element is lifted above the text below while the card shows, then put back', zOn === '30' && (await s.page.evaluate(() => document.getElementById('se8').style.zIndex)) === '', zOn);
  await pick(s.page, '2027-05-17', '2027-05-19'); const back = await prompt(s.page);
  await pick(s.page, '2027-03-02', '2027-03-04'); const stillKept = !(await prompt(s.page));
  test('Blocks: Keep my dates hides it for those dates; other dates still get it', gone1 && !!back && stillKept);
  await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(300); await pick(s.page, '2027-02-08', '2027-02-10');
  const kept2 = !!(await prompt(s.page));
  await s.page.goto('http://nook.test/book?nook_preview=off'); await s.page.waitForTimeout(300); await pick(s.page, '2027-02-08', '2027-02-10');
  test('Blocks: preview stays on across pages until ?nook_preview=off', kept2 && !(await prompt(s.page)) && (await s.page.evaluate(() => localStorage.getItem('nook_preview_blocks'))) === null);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=blocks', html: BLK_HTML, js: blkOff, clock: '2027-02-09T10:00:00+11:00' });
  await pick(s.page, '2027-02-09', '2027-02-11'); const past = await prompt(s.page);
  await pick(s.page, '2027-02-15', '2027-02-17'); const next = await prompt(s.page);
  test('Blocks: no card when the Monday is already past (Tue 9 Feb picked on Tue 9 Feb)', !past && !!next);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: live });
  await pick(s.page, '2027-02-08', '2027-02-10'); await s.page.waitForTimeout(100);
  await s.page.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('#nook-block-go')) e.preventDefault(); }, true));
  await s.page.click('#nook-block-go'); await s.page.waitForTimeout(150);
  let B = await bpe(s.page);
  const dsb = (await evs(s.page)).filter(x => x.e === 'nook_date_search').pop() || {};
  test('Blocks live: shown and switched sent once each, with month, nights and day only', B.filter(x => x.nook_result === 'shown').length === 1 && B.filter(x => x.nook_result === 'switched').length === 1 && B[0].nook_arrival_day === 'Mon' && B[0].nook_nights === 2 && B[0].nook_stay_month === '2027-02' && !/2027-02-1/.test(JSON.stringify(B)), JSON.stringify(B));
  test('Blocks live: the switch also counts as a book-page date search for the block', dsb.nook_arrival === '2027-02-08' && dsb.nook_departure === '2027-02-11' && dsb.nook_where === 'book_page', JSON.stringify(dsb));
  await pick(s.page, '2027-02-16', '2027-02-18'); await s.page.click('#nook-block-keep'); await s.page.waitForTimeout(100);
  B = await bpe(s.page);
  test('Blocks live: Keep my dates sent as kept', B.filter(x => x.nook_result === 'kept').length === 1 && B.filter(x => x.nook_result === 'shown').length === 2, JSON.stringify(B));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: live, storage: { nook_consent: '{"analytics":false,"marketing":false}', nook_consent_date: new Date().toISOString() } });
  await pick(s.page, '2027-02-08', '2027-02-10');
  test('Blocks live: analytics off, card still shows but nothing is sent', !!(await prompt(s.page)) && (await bpe(s.page)).length === 0);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=blocks', html: BLK_HTML, js: blkOff, viewport: { width: 375, height: 700 } });
  await s.page.evaluate(() => { document.cookie = 'x=1'; const b = document.querySelector('#nook-cookie-banner'); if (b) b.remove(); }); await pick(s.page, '2027-02-08', '2027-02-10');
  test('Blocks: card fits a phone screen', !!(await prompt(s.page)) && await s.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await s.page.locator('#nook-block-prompt').screenshot({ path: process.env.NOOK_BLOCK_SHOT || '/tmp/nook-block-phone.png' });
  await s.ctx.close();
  const pv = fs.readFileSync(path.join(__dirname, '..', 'preview', 'book.html'), 'utf8');
  test('Blocks: test copy of the book page has the real Lodgify bar, the prompt from src, and is kept out of search engines', /id="lodgify-search-bar"/.test(pv) && /data-website-id="414082"/.test(pv) && /src="\.\.\/src\/blocks\.js/.test(pv) && /noindex/.test(pv) && /nook_preview_blocks/.test(pv));
  // 9d. Date alerts card v1.0 (11 Dec 2026): preview only until LIVE is set. Today is pinned to Fri 11 Dec 2026.
  const ALR_CLOCK = '2026-12-11T10:00:00+11:00';
  // v1.5: the built file is live; the preview-only behaviour is still tested on an off copy.
  const alrOn = bundle, alrOff = bundle.replace("var LIVE = true;\n  var KEY = 'nook_preview_alerts';", "var LIVE = false;\n  var KEY = 'nook_preview_alerts';");
  const sized = (p, list) => p.evaluate(list => { document.getElementById('pop').innerHTML = list.map(([l, c], i) => '<div data-testid="calendar-calendar-cell-' + i + '" aria-label="' + l + '" class="' + c + ' css-x" style="display:inline-block;width:40px;height:40px;' + (/unavailable/.test(c) ? 'pointer-events:none;' : '') + '"></div>').join(''); }, list);
  const tapCell = async (p, i) => { const b = await p.locator('[data-testid="calendar-calendar-cell-' + i + '"]').boundingBox(); await p.mouse.click(b.x + 20, b.y + 20); await p.waitForTimeout(250); };
  const acard = p => p.evaluate(() => { const c = document.getElementById('nook-alert-card'); if (!c) return null; const v = id => (document.getElementById(id) || {}).value; return { text: c.innerText, arr: v('nook-alert-arr'), dep: v('nook-alert-dep'), msg: (document.getElementById('nook-alert-msg') || {}).textContent }; });
  const fill = async (p, o) => { for (const [id, v] of Object.entries(o)) { if ((await p.$eval('#' + id, e => e.tagName)) === 'SELECT') await p.selectOption('#' + id, v); else await p.fill('#' + id, v); } };
  const deps = p => p.evaluate(() => Array.from(document.querySelectorAll('#nook-alert-dep option')).map(o => [o.value, o.textContent]));
  const note = p => p.evaluate(() => { const n = document.getElementById('nook-alert-note'); return n && n.style.display !== 'none' ? n.textContent : ''; });
  const ade = p => p.evaluate(() => Array.from(window.dataLayer || []).filter(a => a[0] === 'event' && a[1] === 'nook_date_alert').map(a => a[2]));
  test('Alerts v1.5: live in the built file (LIVE true, Benj 11 Dec 2026), and the off copy differs', /var LIVE = true;\n  var KEY = 'nook_preview_alerts';/.test(bundle) && alrOff !== bundle);
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: alrOff, clock: ALR_CLOCK });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  test('Alerts: without the preview link, tapping a taken date does nothing', !(await acard(s.page)) && !(await s.page.evaluate(() => window.__nookAlerts)));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=alerts', html: BLK_HTML, js: alrOff, clock: ALR_CLOCK });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable'], ['Tuesday, 16 February 2027', 'unavailable'], ['Monday, 22 February 2027', ''], ['Thursday, 10 December 2026', 'unavailable']]);
  await tapCell(s.page, 0); let A = await acard(s.page);
  test('Alerts: preview, tapping a taken Saturday (even one Lodgify ignores) opens the card for Fri 12 to Sun 14 Feb', !!A && /These nights are taken/.test(A.text) && /Cancellations do happen\. Leave your details and we’ll email you if your dates come free\./.test(A.text) && A.arr === '2027-02-12' && A.dep === '2027-02-14' && /Email me if these dates come free\. I can unsubscribe any time\./.test(A.text), JSON.stringify(A));
  await tapCell(s.page, 1); A = await acard(s.page);
  test('Alerts v1.4: the card says the check-in and check-out days up front', /Check-in is Monday to Friday and check-out Sunday to Thursday, with a two-night minimum\./.test(A.text), A.text);
  test('Alerts: a taken Tuesday fills Tue to Thu', !!A && A.arr === '2027-02-16' && A.dep === '2027-02-18', JSON.stringify(A));
  await s.page.click('#nook-alert-close');
  await sized(s.page, [['Sunday, 13 December 2026', 'disabled unavailable']]); await tapCell(s.page, 0); A = await acard(s.page);
  test('Alerts v1.3: tapping this weekend when its Friday is today opens the card with no dates (that weekend can\'t be watched)', !!A && /Dates already booked\?/.test(A.text) && A.arr === '' && A.dep === '', JSON.stringify(A));
  await s.page.click('#nook-alert-close');
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable'], ['Tuesday, 16 February 2027', 'unavailable'], ['Monday, 22 February 2027', ''], ['Thursday, 10 December 2026', 'unavailable']]);
  await tapCell(s.page, 2); const freeTap = await acard(s.page);
  await tapCell(s.page, 3); const pastTap = await acard(s.page);
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable'], ['Friday, 19 February 2027', 'selected selection-start']]); await tapCell(s.page, 0); const selTap = await acard(s.page);
  test('Alerts: no card for a free day, a past day, or once a check-in is picked (grey then means something else)', !freeTap && !pastTap && !selTap, JSON.stringify([freeTap, pastTap, selTap]));
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  // v1.3 (Benj): the card's own dates can't break the house rules.
  const D0 = await deps(s.page);
  test('Alerts v1.3: check-out is a list of allowed days only (2 to 14 nights, never a Friday or Saturday), with the nights shown',
    D0.length === 10 && D0[0][0] === '2027-02-14' && D0[0][1] === 'Sun 14 Feb 2027 (2 nights)' && D0.every(([v]) => ![5, 6].includes(new Date(v + 'T12:00:00Z').getUTCDay())) && D0[D0.length - 1][0] === '2027-02-25' && (await acard(s.page)).dep === '2027-02-14', JSON.stringify(D0));
  await fill(s.page, { 'nook-alert-arr': '2027-02-13' }); await s.page.waitForTimeout(50);
  let A13 = await acard(s.page), N13 = await note(s.page);
  test('Alerts v1.3: picking a Saturday check-in moves it to that Friday at once and says why', A13.arr === '2027-02-12' && N13 === 'Weekend stays start on a Friday, so check-in is now Fri 12 Feb 2027.' && A13.dep === '2027-02-14', JSON.stringify([A13.arr, A13.dep, N13]));
  await fill(s.page, { 'nook-alert-dep': '2027-02-16' }); await fill(s.page, { 'nook-alert-arr': '2027-02-15' }); await s.page.waitForTimeout(50);
  A13 = await acard(s.page);
  test('Alerts v1.3: a new check-in drops a check-out that no longer fits and offers the usual block (Mon to Thu); the note clears', A13.arr === '2027-02-15' && A13.dep === '2027-02-18' && (await note(s.page)) === '', JSON.stringify(A13));
  await fill(s.page, { 'nook-alert-dep': '2027-02-21' }); await fill(s.page, { 'nook-alert-arr': '2027-02-17' }); await s.page.waitForTimeout(50);
  test('Alerts v1.3: a check-out that still fits is kept when check-in changes', (await acard(s.page)).dep === '2027-02-21');
  await fill(s.page, { 'nook-alert-arr': '2026-12-13' }); await s.page.waitForTimeout(50);
  A13 = await acard(s.page);
  test('Alerts v1.3: a Sunday check-in in a weekend whose Friday is today moves to the Monday', A13.arr === '2026-12-14' && A13.dep === '2026-12-17' && (await note(s.page)) === 'Weekend check-ins are on Fridays, so the next check-in is Mon 14 Dec.', JSON.stringify([A13, await note(s.page)]));
  const msgFor = async o => { await fill(s.page, Object.assign({ 'nook-alert-arr': '2027-02-12', 'nook-alert-dep': '2027-02-14', 'nook-alert-name': 'Sarah', 'nook-alert-email': 'sarah@example.com' }, o)); await s.page.click('#nook-alert-go'); await s.page.waitForTimeout(80); return (await acard(s.page)).msg; };
  const msgs = [await msgFor({ 'nook-alert-arr': '2026-12-10', 'nook-alert-dep': '2026-12-13' }), await msgFor({ 'nook-alert-name': '' }), await msgFor({ 'nook-alert-email': 'sarah@' }), await msgFor({})];
  test('Alerts: details checked in the card, in plain words', msgs[0] === 'Check-in needs to be tomorrow or later.' && msgs[1] === 'Add your first name.' && msgs[2] === 'Check your email address.' && msgs[3] === 'Tick the box so we can email you.' && s.beacons.length === 0, JSON.stringify(msgs));
  await s.page.check('#nook-alert-ok'); await s.page.click('#nook-alert-go'); await s.page.waitForTimeout(300);
  const sentA = s.beacons.map(b => { try { return JSON.parse(b); } catch (e) { return {}; } }).filter(b => b.kind === 'alert');
  A = await acard(s.page);
  test('Alerts: Let me know posts one alert to the beacon with the dates, first name, email, consent and an empty bot trap', sentA.length === 1 && sentA[0].arrival === '2027-02-12' && sentA[0].departure === '2027-02-14' && sentA[0].firstName === 'Sarah' && sentA[0].email === 'sarah@example.com' && sentA[0].consent === true && sentA[0].hp === '' && sentA[0].page === '/book', JSON.stringify(sentA));
  test('Alerts: then says Done in the card; preview sends no analytics events', !!A && /Done\. If those nights come free, you’ll hear from us\./.test(A.text) && (await ade(s.page)).length === 0, JSON.stringify(A));
  test('Alerts: the bot trap is hidden from people', await s.page.evaluate(() => { const h = document.getElementById('nook-alert-hp'); return !h || h.closest('[aria-hidden="true"]') !== null; }));
  await s.page.goto('http://nook.test/book?nook_preview=off'); await s.page.waitForTimeout(300);
  test('Alerts: ?nook_preview=off turns the preview off on this device', (await s.page.evaluate(() => localStorage.getItem('nook_preview_alerts'))) === null && !(await s.page.evaluate(() => window.__nookAlerts)));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: alrOn, clock: ALR_CLOCK });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  await fill(s.page, { 'nook-alert-name': 'Sarah', 'nook-alert-email': 'sarah@example.com' }); await s.page.check('#nook-alert-ok'); await s.page.click('#nook-alert-go'); await s.page.waitForTimeout(300);
  const AE = await ade(s.page), dlAll = JSON.stringify(await s.page.evaluate(() => Array.from(window.dataLayer || []).map(a => Array.from(a))));
  test('Alerts live: shown and signed_up sent once each with month, nights and day only; no name, email or exact dates in analytics', AE.filter(x => x.nook_result === 'shown').length === 1 && AE.filter(x => x.nook_result === 'signed_up').length === 1 && AE[0].nook_stay_month === '2027-02' && AE[0].nook_nights === 2 && AE[0].nook_arrival_day === 'Fri' && !/sarah|2027-02-1/i.test(dlAll), JSON.stringify(AE));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: alrOn, clock: ALR_CLOCK, storage: { nook_consent: '{"analytics":false,"marketing":false}', nook_consent_date: new Date().toISOString() } });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  await fill(s.page, { 'nook-alert-name': 'Sarah', 'nook-alert-email': 'sarah@example.com' }); await s.page.check('#nook-alert-ok'); await s.page.click('#nook-alert-go'); await s.page.waitForTimeout(300);
  test('Alerts live: with analytics off the card still works (it is something the guest asked for) but sends no analytics', s.beacons.some(b => /"kind":"alert"/.test(b)) && (await ade(s.page)).length === 0);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=alerts', html: BLK_HTML, js: alrOff, clock: ALR_CLOCK, viewport: { width: 375, height: 700 }, touch: true });
  await s.page.evaluate(() => { const b = document.querySelector('#nook-cookie-banner'); if (b) b.remove(); });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  const boxes = await s.page.evaluate(() => ['nook-alert-arr', 'nook-alert-dep', 'nook-alert-name', 'nook-alert-email'].map(id => { const e = document.getElementById(id); return [Math.round(e.getBoundingClientRect().height), getComputedStyle(e).fontSize]; }));
  test('Alerts v1.2: on a phone all four boxes are the same height, with 16px text so Safari doesn\'t zoom in', boxes.every(b => b[0] === 42 && b[1] === '16px'), JSON.stringify(boxes));
  test('Alerts: card fits a phone screen, date boxes inside the card', !!(await acard(s.page)) && await s.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth) &&
    await s.page.evaluate(() => { const c = document.getElementById('nook-alert-card').getBoundingClientRect(); return ['nook-alert-arr', 'nook-alert-dep'].every(id => document.getElementById(id).getBoundingClientRect().right <= c.right - 10); }));
  await s.page.locator('#nook-alert-card').screenshot({ path: process.env.NOOK_ALERT_SHOT || '/tmp/nook-alert-phone.png' });
  await s.ctx.close();
  // v1.1 (Benj): the calendar says booked dates can be watched: a note under it, and a tooltip on a computer.
  const dlg = (p, list) => p.evaluate(list => { document.getElementById('pop').innerHTML = '<div role="dialog" id="dlg" style="position:fixed;top:60px;left:20px;width:320px;background:#fff">' + list.map(([l, c], i) => '<div data-testid="calendar-calendar-cell-' + i + '" aria-label="' + l + '" class="' + c + ' css-x" style="display:inline-block;width:40px;height:40px"></div>').join('') + '</div>'; }, list);
  const hintText = p => p.evaluate(() => { const h = document.getElementById('nook-alert-hint'); return h ? h.innerText : null; });
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=alerts', html: BLK_HTML, js: alrOff, clock: ALR_CLOCK });
  await dlg(s.page, [['Saturday, 12 December 2026', 'disabled unavailable'], ['Monday, 14 December 2026', 'unavailable'], ['Friday, 18 December 2026', '']]); await s.page.waitForTimeout(450);
  const H1 = await hintText(s.page), hb = await s.page.evaluate(() => { const h = document.getElementById('nook-alert-hint').getBoundingClientRect(), d = document.getElementById('dlg').getBoundingClientRect(); return [Math.round(h.top - d.bottom), Math.round(h.width - d.width)]; });
  test('Alerts v1.1: while the calendar shows a booked date, a note sits just under it', H1 === 'Crossed-out dates are booked. Tap one and we’ll email you if it comes free.' && hb[0] >= 0 && hb[0] <= 10 && hb[1] === 0, JSON.stringify([H1, hb]));
  await s.page.evaluate(() => { const t = document.createElement('div'); t.id = 'lodgify-tip'; t.setAttribute('role', 'tooltip'); t.setAttribute('data-testid', 'calendar-calendar-tooltip-14-12'); t.style.cssText = 'position:absolute;z-index:100000;top:10px;left:10px'; t.textContent = 'Not available for check-in/check-out'; document.body.appendChild(t); });
  const lodgifyTip = p => p.evaluate(() => getComputedStyle(document.getElementById('lodgify-tip')).display !== 'none');
  await s.page.hover('[data-testid="calendar-calendar-cell-1"]'); await s.page.waitForTimeout(100);
  const tipT = await s.page.evaluate(() => { const t = document.getElementById('nook-alert-tip'); return t ? t.textContent : null; }), lodgifyHidden = !(await lodgifyTip(s.page));
  await s.page.hover('[data-testid="calendar-calendar-cell-2"]'); await s.page.waitForTimeout(100);
  const tipGone = await s.page.evaluate(() => !document.getElementById('nook-alert-tip')), lodgifyBack = await lodgifyTip(s.page);
  test('Alerts v1.1: pointing at a booked date shows "Booked. Tap to get an email if it comes free."; a free date shows nothing', tipT === 'Booked. Tap to get an email if it comes free.' && tipGone, String(tipT));
  test('Alerts v1.2: Lodgify\'s own tooltip is hidden while ours shows, and comes back on other dates', lodgifyHidden && lodgifyBack, JSON.stringify([lodgifyHidden, lodgifyBack]));
  await s.page.evaluate(() => document.getElementById('lodgify-tip').remove());
  await s.page.click('#nook-alert-hint'); await s.page.waitForTimeout(250); A = await acard(s.page);
  test('Alerts v1.1: tapping the note opens the card with no dates yet', !!A && /Dates already booked\?/.test(A.text) && A.arr === '' && A.dep === '' && !(await hintText(s.page)), JSON.stringify(A));
  await s.page.click('#nook-alert-close');
  await dlg(s.page, [['Thursday, 10 December 2026', 'disabled unavailable'], ['Saturday, 19 December 2026', 'disabled'], ['Friday, 18 December 2026', '']]); await s.page.waitForTimeout(450);
  const noneFree = await hintText(s.page);
  await dlg(s.page, [['Monday, 14 December 2026', 'unavailable'], ['Friday, 18 December 2026', 'selected selection-start']]); await s.page.waitForTimeout(450);
  const noneSel = await hintText(s.page);
  await s.page.evaluate(() => { document.getElementById('pop').innerHTML = ''; }); await s.page.waitForTimeout(450);
  test('Alerts v1.1: no note when only past or free days show, once a check-in is picked, or when the calendar closes', noneFree === null && noneSel === null && (await hintText(s.page)) === null, JSON.stringify([noneFree, noneSel]));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: alrOn, clock: ALR_CLOCK });
  await dlg(s.page, [['Monday, 14 December 2026', 'unavailable']]); await s.page.waitForTimeout(450); await s.page.click('#nook-alert-hint'); await s.page.waitForTimeout(200);
  const AE2 = await ade(s.page);
  test('Alerts v1.1 live: a card opened from the note says so in analytics (nook_where calendar_note)', AE2.length === 1 && AE2[0].nook_result === 'shown' && AE2[0].nook_where === 'calendar_note', JSON.stringify(AE2));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=alerts', html: BLK_HTML, js: alrOff, clock: ALR_CLOCK, viewport: { width: 375, height: 700 } });
  await s.page.evaluate(() => { const b = document.querySelector('#nook-cookie-banner'); if (b) b.remove(); });
  await s.page.evaluate(() => { document.getElementById('pop').innerHTML = '<div role="dialog" id="dlg" style="position:fixed;top:0;left:0;width:375px;height:640px;background:#fff"><div data-testid="calendar-calendar-cell-0" aria-label="Monday, 14 December 2026" class="unavailable" style="width:40px;height:40px"></div></div>'; }); await s.page.waitForTimeout(450);
  const ph = await s.page.evaluate(() => { const h = document.getElementById('nook-alert-hint').getBoundingClientRect(); return [h.left >= 0, h.right <= innerWidth, h.bottom <= innerHeight, h.top >= 0]; });
  test('Alerts v1.1: on a phone with a near full-screen calendar the note still fits on screen', ph.every(Boolean), JSON.stringify(ph));
  await s.page.locator('#nook-alert-hint').screenshot({ path: process.env.NOOK_HINT_SHOT || '/tmp/nook-alert-hint.png' });
  await s.ctx.close();
  test('Alerts: the test copy of the book page loads the card from src with the preview on', /src="\.\.\/src\/alerts\.js/.test(pv) && /nook_preview_alerts/.test(pv));
  // 9e. Share dates v1.0 (live 24 Dec 2026); the preview-only behaviour is still tested on an off copy. Today is pinned to Thu 24 Dec 2026.
  const SHR_CLOCK = '2026-12-24T10:00:00+11:00', SHR_OFF = "var LIVE = false;\n  var KEY = 'nook_preview_share';";
  const shrOff = bundle.replace("var LIVE = true;\n  var KEY = 'nook_preview_share';", SHR_OFF), shrOn = shrOff.replace(SHR_OFF, SHR_OFF.replace('false', 'true'));
  const SP = 'http://nook.test/book?nook_preview=share';
  const has = (p, id) => p.evaluate(id => !!document.getElementById(id), id);
  const scard = p => p.evaluate(() => { const c = document.getElementById('nook-share-card'), b = document.getElementById('nook-share-book'), bar = document.getElementById('lodgify-search-bar'); return c ? { text: c.innerText, book: b && b.href, bookText: b && b.innerText, barHidden: getComputedStyle(bar).display === 'none' } : null; });
  const stubShare = (p, how) => p.evaluate(how => { window.__shared = []; window.__copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: how === 'none' ? undefined : { writeText: t => { window.__copied.push(t); return Promise.resolve(); } } });
    Object.defineProperty(navigator, 'share', { configurable: true, value: how === 'menu' ? d => { window.__shared.push(d); return Promise.resolve(); } : how === 'cancel' ? () => Promise.reject(Object.assign(new Error('x'), { name: 'AbortError' })) : undefined }); if (how === 'none') document.execCommand = () => false; }, how);
  test('Share: live in the built file (LIVE true, Benj 24 Dec 2026), and the off copy differs', shrOn === bundle && shrOff !== bundle);
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?dates=2027-02-12_2027-02-14', html: BLK_HTML, js: shrOff, clock: SHR_CLOCK });
  await pick(s.page, '2027-02-12', '2027-02-14'); await s.page.waitForTimeout(400);
  test('Share: without the preview link, no button and no card', !(await has(s.page, 'nook-share-go')) && !(await scard(s.page)) && !(await s.page.evaluate(() => window.__nookShare)));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: SP + '&gclid=Cj0KCQiAabcdefghijk&fbclid=IwAR0abcdefghijklmn&utm_medium=paid_social&utm_campaign=x', html: BLK_HTML, js: shrOff, clock: SHR_CLOCK, cookies: ['_ga=GA1.1.387258230.1795229525'] });
  await s.page.waitForTimeout(700);
  test('Share: no button until dates are picked', !(await has(s.page, 'nook-share-go')));
  await pick(s.page, '2027-02-12', '2027-02-14'); await stubShare(s.page, 'menu');
  const liftOn = await s.page.evaluate(() => getComputedStyle(document.getElementById('se8')).zIndex);
  await s.page.click('#nook-share-go'); await s.page.waitForTimeout(50);
  let sh = (await s.page.evaluate(() => window.__shared))[0] || {}, su = new URL(sh.url || 'http://x/');
  test('Share: Fri to Sun picked, the button opens the phone\'s share menu with the dates in words', sh.text === 'Fri 12 to Sun 14 Feb at Nook On The Hill in the Grampians. What do you think?' && liftOn === '30', JSON.stringify([sh, liftOn]));
  test('Share: the link has the dates, guests and utm_source=share, says it came from a Meta ad visit, and carries no click IDs', su.searchParams.get('dates') === '2027-02-12_2027-02-14' && su.searchParams.get('guests') === '2' && su.searchParams.get('utm_source') === 'share' && su.searchParams.get('utm_content') === 'meta' && !/gclid|fbclid|_gl|nook_c|nook_preview/.test(sh.url), sh.url);
  await stubShare(s.page, 'cancel'); await s.page.click('#nook-share-go'); await s.page.waitForTimeout(50);
  test('Share: closing the share menu copies nothing and shows no error', (await s.page.evaluate(() => window.__copied.length)) === 0 && (await s.page.innerText('#nook-share-go')) === 'Send these dates to someone');
  await stubShare(s.page, 'copy'); await s.page.click('#nook-share-go'); await s.page.waitForTimeout(50);
  const cp = (await s.page.evaluate(() => window.__copied))[0] || '';
  test('Share: with no share menu (Android in-app browsers) the message and link are copied and the button says so', /What do you think\? http:\/\/nook\.test\/book\?dates=2027-02-12_2027-02-14/.test(cp) && (await s.page.innerText('#nook-share-go')) === 'Copied. Paste it into a message', cp);
  await pick(s.page, '2027-01-29', '2027-02-01');
  test('Share: new dates reset the button, and a stay across two months names both', (await s.page.innerText('#nook-share-go')) === 'Send these dates to someone' && (await stubShare(s.page, 'menu'), await s.page.click('#nook-share-go'), await s.page.waitForTimeout(50), /^Fri 29 Jan to Mon 1 Feb at/.test((await s.page.evaluate(() => window.__shared))[0].text)));
  await stubShare(s.page, 'none'); await s.page.click('#nook-share-go'); await s.page.waitForTimeout(80);
  test('Share: if copying is blocked too, the message appears in a box to copy by hand', /Fri 29 Jan to Mon 1 Feb .*dates=2027-01-29_2027-02-01/.test(await s.page.evaluate(() => (document.getElementById('nook-share-text') || {}).value || '')));
  await pick(s.page, '2027-02-08', '2027-02-10'); await s.page.waitForTimeout(300);
  const under = [await has(s.page, 'nook-block-prompt'), await has(s.page, 'nook-share-go')];
  await s.page.click('#nook-block-keep'); await s.page.waitForTimeout(300);
  test('Share: steps aside for the midweek prompt, and comes back after Keep my dates', under[0] && !under[1] && await has(s.page, 'nook-share-go'), JSON.stringify(under));
  await s.page.evaluate(() => window.__nookAlertsOpen('2027-02-12', '2027-02-14')); await s.page.waitForTimeout(300);
  test('Share: steps aside for the date alerts card', await has(s.page, 'nook-alert-card') && !(await has(s.page, 'nook-share-go')));
  await s.page.click('#nook-alert-close'); await s.page.evaluate(b => document.getElementById('lsearch').setAttribute('href', b), LBASE); await s.page.waitForTimeout(300);
  test('Share: goes when the dates are cleared, and leaves the page as it was', !(await has(s.page, 'nook-share-row')) && !(await s.page.evaluate(() => document.getElementById('se8').classList.contains('nook-share-lift'))));
  test('Share: preview sends no share events', !(await evs(s.page)).some(e => e.nook_what === 'share'));
  // Back from the checkout, same tab
  await pick(s.page, '2027-02-12', '2027-02-14'); await s.page.click('#lsearch'); await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(500);
  let C = await scard(s.page);
  test('Share: back from the checkout shows Still thinking it over? in the search bar\'s place', !!C && /Still thinking it over\?/.test(C.text) && /Fri 12 to Sun 14 February is still free/.test(C.text) && C.barHidden && C.bookText === 'Go back to booking', JSON.stringify(C));
  let bu = new URL((C || {}).book || 'http://x/');
  test('Share: Go back to booking opens the checkout for the same dates and guests', bu.hostname === 'checkout.lodgify.com' && bu.searchParams.get('arrival') === '2027-02-12' && bu.searchParams.get('departure') === '2027-02-14' && bu.searchParams.get('adults') === '2', bu.href);
  await s.page.click('#nook-share-other'); await s.page.waitForTimeout(150);
  const barBack = await vis(s.page, '#lodgify-search-bar') && !(await scard(s.page));
  await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(500);
  test('Share: Choose other dates brings the search bar back, and the card stays away for those dates', barBack && !(await scard(s.page)));
  priceFn = () => null;
  await pick(s.page, '2027-02-19', '2027-02-21'); await s.page.click('#lsearch'); await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(500);
  test('Share: no Still thinking card once Lodgify can no longer take the dates', !(await scard(s.page)) && await vis(s.page, '#lodgify-search-bar'));
  priceFn = null; await s.ctx.close();

  // The gift line on the two cards (GIFT_LIVE, off until Benj says go)
  const GIFT_OFF = 'var GIFT_LIVE = false, GIFT_KEY', giftOn = js0 => js0.split(GIFT_OFF).join(GIFT_OFF.replace('false', 'true'));
  const gline = (p, id) => p.evaluate(id => { const a = document.getElementById(id); return a ? { text: a.innerText, href: a.href, inCard: !!a.closest('#nook-share-card, #nook-alert-card') } : null; }, id);
  test('Gift line: off in the built file, in both places', bundle.split(GIFT_OFF).length === 3 && giftOn(bundle) !== bundle);
  s = await visit(browser, 'Australia/Melbourne', { url: SP, html: BLK_HTML, js: shrOff, clock: SHR_CLOCK });
  await pick(s.page, '2027-02-12', '2027-02-14'); await s.page.click('#lsearch'); await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(500);
  test('Gift line: while off, the Still thinking card has no gift line', !!(await scard(s.page)) && !(await gline(s.page, 'nook-share-gift')));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?nook_preview=gift', html: BLK_HTML, js: shrOn, clock: SHR_CLOCK }); await s.page.waitForTimeout(300);
  await pick(s.page, '2027-02-12', '2027-02-14'); await s.page.click('#lsearch'); await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(500);
  let G = await gline(s.page, 'nook-share-gift');
  test('Gift line: with the preview link, Still thinking it over? ends with the gift line to the gift page', !!G && G.text === 'Is it a present? Give a gift certificate and let them choose the dates.' && G.href === 'https://nookonthehill.com.au/gift-certificate' && G.inCard, JSON.stringify(G));
  test('Gift line: the card still fits a phone screen', await s.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await s.page.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('#nook-share-gift')) e.preventDefault(); })); await s.page.click('#nook-share-gift'); await s.page.waitForTimeout(100);
  test('Gift line: a tap is counted as nook_engage share, Detail gift, with no exact dates', (await evs(s.page)).filter(e => e.nook_what === 'share' && e.nook_section === 'gift').length === 1 && !JSON.stringify(await evs(s.page)).includes('2027-02-12'));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: giftOn(bundle), clock: ALR_CLOCK });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  G = await gline(s.page, 'nook-alert-gift');
  test('Gift line: once live, the date alerts card ends with it too', !!G && G.text === 'Is it a present? A gift certificate lets them choose their own dates.' && /\/gift-certificate$/.test(G.href) && G.inCard, JSON.stringify(G));
  await s.page.click('#nook-alert-close'); await tapCell(s.page, 0); await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: bundle, clock: ALR_CLOCK });
  await sized(s.page, [['Saturday, 13 February 2027', 'unavailable']]); await tapCell(s.page, 0);
  test('Gift line: while off, the date alerts card is as it was', !!(await acard(s.page)) && !(await gline(s.page, 'nook-alert-gift')));
  await s.ctx.close();
  // Opening a shared link
  const LINK = SP + '&dates=2027-02-12_2027-02-14&guests=2&utm_source=share';
  s = await visit(browser, 'Australia/Melbourne', { url: LINK, html: BLK_HTML, js: shrOff, clock: SHR_CLOCK }); await s.page.waitForTimeout(300); C = await scard(s.page);
  test('Share: a shared link shows the dates and Lodgify\'s own price, with Book these dates', !!C && /These dates were sent to you/.test(C.text) && /Fri 12 to Sun 14 February/.test(C.text) && /2 nights for \$1,300, and still free right now\./.test(C.text) && C.bookText === 'Book these dates' && /arrival=2027-02-12&departure=2027-02-14/.test(C.book) && C.barHidden, JSON.stringify(C));
  await s.ctx.close();
  priceFn = () => null;
  s = await visit(browser, 'Australia/Melbourne', { url: LINK, html: BLK_HTML, js: shrOff, clock: SHR_CLOCK }); await s.page.waitForTimeout(300); C = await scard(s.page);
  await s.page.click('#nook-share-alert'); await s.page.waitForTimeout(300); A = await acard(s.page);
  test('Share: when the dates have gone it says so and offers a date alert with them filled in', !!C && /can’t be booked any more/.test(C.text) && !/\$/.test(C.text) && !!A && A.arr === '2027-02-12' && A.dep === '2027-02-14' && await vis(s.page, '#lodgify-search-bar'), JSON.stringify([C, A]));
  await s.ctx.close();
  priceFn = () => ({ value: 1300, delay: 6000 });
  s = await visit(browser, 'Australia/Melbourne', { url: LINK, html: BLK_HTML, js: shrOff, clock: SHR_CLOCK }); await s.page.waitForTimeout(4300); C = await scard(s.page);
  test('Share: no answer from Lodgify in 4 seconds: no price and no claim that it is free', !!C && C.bookText === 'Check these dates' && !/\$|free/.test(C.text), JSON.stringify(C));
  await s.ctx.close(); priceFn = null;
  let odd = [];
  for (const q of ['2026-12-01_2026-12-03', '2027-02-14_2027-02-12', '2027-02-12_2027-02-13', '2027-13-40_2027-13-42', '<b>x</b>']) { s = await visit(browser, 'Australia/Melbourne', { url: SP + '&dates=' + encodeURIComponent(q), html: BLK_HTML, js: shrOff, clock: SHR_CLOCK }); if (await scard(s.page) || !await vis(s.page, '#lodgify-search-bar')) odd.push(q); await s.ctx.close(); }
  test('Share: past, backwards, one-night or broken dates in a link just show the normal page', !odd.length, odd.join(', '));
  // Live: what is measured
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: shrOn, clock: SHR_CLOCK });
  await pick(s.page, '2027-02-12', '2027-02-14'); await stubShare(s.page, 'menu'); await s.page.click('#nook-share-go'); await s.page.waitForTimeout(50);
  await stubShare(s.page, 'copy'); await s.page.click('#nook-share-go'); await s.page.waitForTimeout(50);
  const E1 = (await evs(s.page)).filter(e => e.nook_what === 'share');
  test('Share live: sent and copied counted as nook_engage share, with month, nights and day but no exact dates', E1.map(e => e.nook_section).join() === 'sent,copied' && E1[0].nook_stay_month === '2027-02' && E1[0].nook_nights === 2 && E1[0].nook_arrival_day === 'Fri' && !/2027-02-1/.test(JSON.stringify(E1)), JSON.stringify(E1));
  await s.page.click('#lsearch'); await s.page.goto('http://nook.test/book'); await s.page.waitForTimeout(600);
  await s.page.evaluate(() => { document.addEventListener('click', e => { if (e.target.closest('#nook-share-book')) e.preventDefault(); }); window.__fbq = []; const f = window.fbq; window.fbq = function () { window.__fbq.push(Array.from(arguments)); return f && f.apply(this, arguments); }; });
  await s.page.click('#nook-share-book'); await s.page.waitForTimeout(100);
  const E2 = await evs(s.page), fb = await s.page.evaluate(() => window.__fbq.filter(a => a[1] === 'Search').length);
  test('Share live: Go back to booking is a Book click but not a second date search, for Google or Meta', E2.some(e => e.nook_section === 'back_card') && E2.some(e => e.e === 'nook_book_click' && e.nook_button === 'Go back to booking') && !E2.some(e => e.e === 'nook_date_search') && fb === 0, JSON.stringify([E2, fb]));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?dates=2027-02-12_2027-02-14&guests=2&utm_source=share', html: BLK_HTML, js: shrOn, clock: SHR_CLOCK }); await s.page.waitForTimeout(500);
  await s.page.evaluate(() => document.addEventListener('click', e => { if (e.target.closest('#nook-share-book')) e.preventDefault(); })); await s.page.click('#nook-share-book'); await s.page.waitForTimeout(100);
  const E3 = await evs(s.page);
  test('Share live: opening a link and booking from it are counted, and Book these dates counts as that person\'s date search', E3.some(e => e.nook_section === 'opened') && E3.some(e => e.nook_section === 'book') && E3.filter(e => e.e === 'nook_date_search').length === 1, JSON.stringify(E3));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: BLK_HTML, js: shrOn, clock: SHR_CLOCK, storage: { nook_consent: '{"analytics":false,"marketing":false}', nook_consent_date: '2026-12-01T00:00:00.000Z' } });
  await pick(s.page, '2027-02-12', '2027-02-14'); await stubShare(s.page, 'copy'); await s.page.click('#nook-share-go'); await s.page.waitForTimeout(50);
  test('Share live: with analytics off the button still works and nothing is sent', (await s.page.evaluate(() => window.__copied.length)) === 1 && !(await evs(s.page)).length);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: LINK, html: BLK_HTML, js: shrOff, clock: SHR_CLOCK, viewport: { width: 375, height: 700 }, touch: true }); await s.page.waitForTimeout(300);
  test('Share: the card fits a phone screen', !!(await scard(s.page)) && await s.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await s.ctx.close();
  test('Share: the test copy of the book page loads it from src with the preview on', /src="\.\.\/src\/share\.js/.test(pv) && /nook_preview_share/.test(pv));
  // 9f. Showit's new publishing system (24 Dec 2026): same page, new names. Markup copied from the preview of the Nook's own site:
  // elements are .shwt-element with a fixed z-index in the stylesheet, and the text below the search bar sits above it (13 over 9).
  const V2_BOOK = `<style>.sbar{position:absolute;left:10px;top:10px;width:320px;z-index:9;transform:matrix(1,0,0,1,0,0)}.stxt{position:absolute;left:10px;top:120px;width:320px;height:400px;z-index:13}input,textarea,select,button{-webkit-appearance:none;appearance:none;margin:0;padding:0;border:0;background:transparent}</style>
<main><div class="shwt-canvas shwt-design-width s5r hero-canvas" data-id="s5r" data-slug="hero-canvas" style="position:relative;z-index:0;height:900px"><div class="shwt-element shwt-text stxt" id="v2txt"><div class="shwt-element-content">The Weekend Sanctuary</div></div>
<div class="shwt-element shwt-codeembed sbar" id="v2bar"><div class="shwt-element-content shwt-std-mode"><div id="lodgify-search-bar"><section id="portable-search-bar"><a class="primary" id="lsearch" href="${LBASE}" onclick="return false">Search</a></section></div></div></div></div></main><div id="pop"></div>`;
  const onTop = (p, id) => p.evaluate(id => { const c = document.getElementById(id); if (!c) return 'no card'; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); let under = 0, n = 0;
    for (let y = r.top + 6; y < r.bottom - 4; y += 12) { if (y < 0 || y > innerHeight) continue; n++; const e = document.elementFromPoint(r.left + r.width / 2, y); if (!e || !c.contains(e)) under++; } return n && !under ? 'top' : under + ' of ' + n + ' covered'; }, id);
  const v2z = p => p.evaluate(() => getComputedStyle(document.getElementById('v2bar')).zIndex);
  const quiet = { nook_consent: '{"analytics":true,"marketing":true}', nook_consent_date: '2026-12-10T00:00:00.000Z' };   // no cookie notice over the card
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: V2_BOOK, clock: ALR_CLOCK, storage: quiet });
  await sized(s.page, [['Tuesday, 29 December 2026', 'unavailable'], ['Wednesday, 30 December 2026', 'unavailable']]); await s.page.evaluate(() => { document.getElementById('pop').style.cssText = 'position:absolute;left:600px;top:10px'; }); await s.page.waitForTimeout(300);
  await tapCell(s.page, 0); const v2a = await onTop(s.page, 'nook-alert-card'), v2az = await v2z(s.page);
  test('New Showit: the date alerts card sits above the page text', v2a === 'top' && v2az === '30', v2a + ', z ' + v2az);
  const v2t = await s.page.evaluate(() => { const r = document.getElementById('nook-alert-ok').getBoundingClientRect(); return [r.width, r.height]; }); await s.page.click('#nook-alert-ok');
  test('New Showit: the Email me tick box can be seen and ticked', v2t[0] >= 12 && v2t[1] >= 12 && await s.page.isChecked('#nook-alert-ok'), JSON.stringify(v2t));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: V2_BOOK, clock: ALR_CLOCK, storage: quiet });
  await pick(s.page, '2027-02-08', '2027-02-10'); const v2b = await onTop(s.page, 'nook-block-prompt');
  await s.page.click('#nook-block-keep'); await pick(s.page, '', ''); await s.page.waitForTimeout(400); const v2bz = await v2z(s.page);
  test('New Showit: the midweek prompt sits above the page text, and the search bar goes back to its own level after', v2b === 'top' && v2bz === '9', v2b + ', z after ' + v2bz);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?dates=2027-02-12_2027-02-14&guests=2&utm_source=share', html: V2_BOOK, clock: SHR_CLOCK, storage: quiet }); await s.page.waitForTimeout(500);
  const v2c = await onTop(s.page, 'nook-share-card');
  test('New Showit: the shared dates card sits above the page text', v2c === 'top', v2c);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book?dates=2027-02-12_2027-02-14&guests=2&utm_source=share', html: V2_BOOK.replace('<style>', '<style>body{margin:0}').replace('left:10px;top:10px;width:320px', 'left:-29px;top:10px;width:437px').replace('position:relative;z-index:0;height:900px', 'position:relative;z-index:0;height:900px;overflow:clip'), clock: SHR_CLOCK, storage: quiet, viewport: { width: 375, height: 812 } }); await s.page.waitForTimeout(500);
  const v2w = await s.page.evaluate(() => { const c = document.getElementById('nook-share-card'); if (!c) return null; const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; });
  test('New Showit: the shared dates card keeps a margin on a phone', !!v2w && v2w[0] >= 8 && v2w[1] <= 367, JSON.stringify(v2w));
  await s.ctx.close();
  const V2_EV = `<div class="shwt-canvas contact-nook-on-the-hill" data-slug="contact-nook-on-the-hill"><form id="f1" class="shwt-form" action=""></form><div class="shwt-element shwt-text"><textarea class="shwt-element-content" name="EMAIL" placeholder="email" form="f1" id="v2em"></textarea></div>
<div class="shwt-element shwt-text"><div class="shwt-element-content shwt-subheading" data-form-submit="{}" form="f1" role="button" tabindex="0" id="v2sub">SUBMIT</div></div><div class="shwt-element shwt-text"><div class="shwt-element-content" role="button" tabindex="0" id="v2top">Scroll to top</div></div></div>
<div class="shwt-canvas gallery-of-images" data-slug="gallery-of-images"><div class="shwt-element shwt-gallery"><shwt-widget-tiled-gallery class="shwt-element-content"><img id="v2pic" alt="" style="display:block;width:60px;height:60px"></shwt-widget-tiled-gallery></div></div>
<div style="height:1500px">spacer</div><div class="shwt-canvas testimonial" data-slug="testimonial" id="" style="height:900px">reviews</div><div style="height:1500px">spacer</div><footer class="shwt-canvas footer-10" data-slug="footer-10" style="height:300px">end</footer>`;
  s = await visit(browser, 'Australia/Melbourne', { html: V2_EV });
  await s.page.evaluate(() => { const b = document.getElementById('nook-cookie-banner'); if (b) b.remove(); });
  await s.page.click('#v2sub'); await s.page.click('#v2top'); const v2none = (await evs(s.page)).length;   // no email typed yet, and not a submit button: not counted
  await s.page.fill('#v2em', 'guest@example.com'); await s.page.click('#v2top'); await s.page.click('#v2sub'); await s.page.click('#v2sub'); await s.page.click('#v2pic'); await s.page.click('#v2pic');
  await s.page.evaluate(() => document.querySelector('[data-slug="testimonial"]').scrollIntoView()); await s.page.waitForTimeout(2400);
  await s.page.evaluate(() => scrollTo(0, 1e6)); await s.page.waitForTimeout(2400);
  const V2E = await evs(s.page), v2n = (e, k, v) => V2E.filter(x => x.e === e && x[k] === v).length;
  test('New Showit: contact form counted once, only when an email is filled in and SUBMIT is pressed', v2none === 0 && v2n('nook_enquiry', 'nook_method', 'form') === 1, JSON.stringify([v2none, V2E]));
  test('New Showit: gallery use counted once per page', v2n('nook_engage', 'nook_what', 'gallery') === 1, JSON.stringify(V2E));
  test('New Showit: sections read are found by their new name (reviews, end of page)', v2n('nook_engage', 'nook_section', 'reviews') === 1 && v2n('nook_engage', 'nook_section', 'page_end') === 1, JSON.stringify(V2E));
  test('New Showit: nothing personal is sent', !/example\.com/.test(JSON.stringify(await s.page.evaluate(() => Array.from(window.dataLayer).map(a => Array.from(a))))));
  // 9z. Review count: "Rated 5.0 from 117 reviews" follows Google. The markup is the real book page's.
  const RV = '<div data-sid="hero-canvas_11" class="sie-hero-canvas_11 se"><p id="rv" class="se-t"><b>&#9733;&#9733;&#9733;&#9733;&#9733;<br>Rated 5.0 from 117 reviews&nbsp;</b><br></p></div><p id="other">Read more reviews. 117 nights. Rated highly by guests.</p>';
  const asks = s => s.hits.filter(u => /reviews=1/.test(u)).length, rv = (s, id) => s.page.evaluate(i => document.getElementById(i).innerHTML, id || 'rv');
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/book', html: RV, feed: '{"count":118,"rating":5}' }); await s.page.waitForTimeout(200);
  test('Review count: a new Google review shows on the book page, with the stars, bold and spacing untouched', await rv(s) === '<b>★★★★★<br>Rated 5.0 from 118 reviews&nbsp;</b><br>' && asks(s) === 1, await rv(s));
  test('Review count: other wording and numbers are left alone', await rv(s, 'other') === 'Read more reviews. 117 nights. Rated highly by guests.');
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { html: RV + RV.replace('id="rv"', 'id="rv2"').replace('id="other"', 'id="o2"') + '<div class="shwt-element shwt-text"><div class="shwt-element-content" id="rv3">Rated 5.0 from 117 Google reviews</div></div>', feed: '{"count":116,"rating":5}' }); await s.page.waitForTimeout(200);
  test('Review count: every copy on any page is updated from one request, in current and new Showit, and the count can go down', /from 116 reviews/.test(await rv(s)) && /from 116 reviews/.test(await rv(s, 'rv2')) && await rv(s, 'rv3') === 'Rated 5.0 from 116 Google reviews' && asks(s) === 1);
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { html: RV, feed: '{"count":119,"rating":4.93}' }); await s.page.waitForTimeout(200);
  test('Review count: the rating is Google\'s real one too', /Rated 4\.9 from 119 reviews/.test(await rv(s)), await rv(s));
  await s.ctx.close();
  for (const [name, feed] of [['service down', undefined], ['no numbers yet', '{}'], ['not JSON', 'Nook beacon OK'], ['zero', '{"count":0,"rating":5}'], ['text instead of a number', '{"count":"<b>1</b>","rating":5}'], ['impossible rating', '{"count":118,"rating":9}']]) {
    s = await visit(browser, 'Australia/Melbourne', { html: RV, feed }); const errs = []; s.page.on('pageerror', e => errs.push(e.message)); await s.page.waitForTimeout(200);
    test('Review count: ' + name + ', so the text typed in Showit stays', await rv(s) === '<b>★★★★★<br>Rated 5.0 from 117 reviews&nbsp;</b><br>' && !errs.length, await rv(s) + errs);
    await s.ctx.close();
  }
  s = await visit(browser, 'Australia/Melbourne', { feed: '{"count":118,"rating":5}' }); await s.page.waitForTimeout(200);
  test('Review count: a page without the line asks for nothing', asks(s) === 0); await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { feed: '{"count":118,"rating":5}', js: bundle.replace("if (document.readyState !== 'complete') window.addEventListener('load', run);", "setTimeout(function () { document.body.insertAdjacentHTML('beforeend', '<p id=\"rv\">Rated 5.0 from 117 reviews</p>'); run(); }, 50);") }); await s.page.waitForTimeout(300);
  test('Review count: works when Showit adds the text late', await rv(s) === 'Rated 5.0 from 118 reviews'); await s.ctx.close();
  s = await visit(browser, 'Europe/London', { html: RV, feed: '{"count":118,"rating":5}' }); await s.page.waitForTimeout(200);
  test('Review count: works before any cookie choice, stores nothing and sends nothing about the visitor', /from 118 reviews/.test(await rv(s)) && !s.meta && await s.page.evaluate(() => !Object.keys(localStorage).concat(Object.keys(sessionStorage)).some(k => /review/i.test(k))) && s.hits.filter(u => /reviews=1/.test(u)).every(u => /\/exec\?reviews=1$/.test(u)));
  await s.ctx.close();
  // 9y. Search bar on tablets. Lodgify's own rule: stacked under 1240px. Showit's desktop layout starts at 769px.
  const BAR = '<style>#lodgify-search-bar section{display:flex;flex-direction:column}@media (min-width:1240px){#lodgify-search-bar section{flex-direction:row}}</style><div id="lodgify-search-bar"><div><section><button>Dates</button><button class="styled-override">Guests</button><a>Search</a></section></div></div><section id="own">x</section>';
  const dirs = {};
  for (const w of [390, 768, 769, 820, 1024, 1180, 1239, 1240, 1440]) {
    s = await visit(browser, 'Australia/Melbourne', { html: BAR, viewport: { width: w, height: 800 } });
    dirs[w] = await s.page.evaluate(() => getComputedStyle(document.querySelector('#lodgify-search-bar section')).flexDirection); await s.ctx.close();
  }
  test('Search bar: one row on tablets and small windows, stacked on phones, full-size screens unchanged', JSON.stringify(dirs) === JSON.stringify({ 390: 'column', 768: 'column', 769: 'row', 820: 'row', 1024: 'row', 1180: 'row', 1239: 'row', 1240: 'row', 1440: 'row' }), JSON.stringify(dirs));
  // 9z. The 3D tour (src/tour.js)
  const HOME3D = 'https://nook-on-the-hill.github.io/';
  const T3D = '<iframe id="t" src="' + HOME3D + '3d/website.html"></iframe><iframe id="o" src="' + HOME3D + 'other.html"></iframe><iframe id="x" src="https://other.test/3d/website.html"></iframe>';
  const fr = (p, id) => p.$('#' + id).then(h => h.contentFrame()), say = async (p, id, list) => { const f = await fr(p, id); await f.evaluate(l => l.forEach(m => window.say(m[0], m[1])), list); await p.waitForTimeout(120); };
  s = await visit(browser, 'Australia/Melbourne', { html: T3D });
  await say(s.page, 't', [['hello', 'page'], ['3d_open', 'loaded'], ['3d_tour', 'started'], ['3d_tour', 'stop_9'], ['3d_tour', 'stop_9'], ['3d_spot', 'loft_bed'], ['3d_bird', 'galah'], ['3d_view', 'moments'], ['3d_moment', 'stargazing'], ['3d_reviews', 'read_5']]);
  let T = await evs(s.page);
  test('3D tour: listed words count once each as nook_engage, in order', T.map(e => e.e + ' ' + e.nook_what + ' ' + e.nook_section).join() === 'nook_engage 3d_open loaded,nook_engage 3d_tour started,nook_engage 3d_tour stop_9,nook_engage 3d_spot loft_bed,nook_engage 3d_bird galah,nook_engage 3d_view moments,nook_engage 3d_moment stargazing,nook_engage 3d_reviews read_5' && T.every(e => e.transport_type === 'beacon'), JSON.stringify(T));
  test('3D tour: says it is listening when the 3D says hello', (await (await fr(s.page, 't')).evaluate(() => got.join())) === 'http://nook.test ready');
  await say(s.page, 't', [['3d_tour', 'stop_10'], ['3d_tour', 'jo@example.com'], ['3d_other', 'started'], ['3d_moment', 'galah'], ['3d_reviews', 'Amy'], ['constructor', 'name'], ['3d_tour', ['started']], ['3d_tour', ''], [null, null], ['3d_tour', 'started finished'], ['book', 'stop_10'], ['book', 'https://other.test']]);
  await say(s.page, 'o', [['hello', 'page'], ['3d_day', 'started'], ['book', 'page']]); await say(s.page, 'x', [['hello', 'page'], ['3d_day', 'started'], ['book', 'page']]);
  await s.page.evaluate(() => window.postMessage({ nook3d: 1, kind: '3d_day', detail: 'started' }, '*')); await s.page.waitForTimeout(100);
  test('3D tour: anything not on the list, or from another frame, site or this page, is ignored', (await evs(s.page)).length === T.length && !s.hits.some(u => /\/book/.test(u)) && (await (await fr(s.page, 'x')).evaluate(() => got.length)) === 0 && (await (await fr(s.page, 'o')).evaluate(() => got.length)) === 0, JSON.stringify(await evs(s.page)));
  await say(s.page, 't', [['book', 'stop_3'], ['book', 'stop_3']]); await s.page.waitForTimeout(200); T = (await evs(s.page)).filter(e => e.e === 'nook_book_click');
  test('3D tour: Book counts one nook_book_click with the stop, and opens a plain /book', T.length === 1 && T[0].nook_stage === 'book_page' && T[0].nook_button === '3D: Book, stop 3' && s.hits.filter(u => /\/book/.test(u)).join() === 'https://nookonthehill.com.au/book', JSON.stringify(T) + s.hits.filter(u => /\/book/.test(u)));
  test('3D tour: Book tells the 3D it has been dealt with', /nook\.test book/.test(await (await fr(s.page, 't')).evaluate(() => got.join())));
  await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { html: T3D }); await say(s.page, 't', [['book', 'page']]);
  test('3D tour: Book outside the tour is "3D: Book"', (await evs(s.page)).map(e => e.nook_button).join() === '3D: Book', JSON.stringify(await evs(s.page))); await s.ctx.close();
  for (const [name, tz, storage] of [['Europe before a choice', 'Europe/London', undefined], ['Australia with tracking turned off', 'Australia/Melbourne', { nook_consent: '{"analytics":false,"marketing":false}', nook_consent_date: new Date().toISOString() }]]) {
    s = await visit(browser, tz, { html: T3D, storage }); await say(s.page, 't', [['hello', 'page'], ['3d_open', 'loaded'], ['book', 'page']]); await s.page.waitForTimeout(150);
    test('3D tour: ' + name + ', nothing is counted and Book still opens /book', (await evs(s.page)).length === 0 && s.hits.some(u => /\/book$/.test(u)), JSON.stringify(await evs(s.page))); await s.ctx.close();
  }
  // 9b. The two 3D pages: a slim strip with short words, and the 3D sits above it. Every other page keeps the full notice
  const N3D = '<iframe id="nook3d" src="https://nook-on-the-hill.github.io/3d/website.html" style="position:fixed;top:0;left:0;width:100%;height:100%;border:0"></iframe>';
  const strip = p => p.evaluate(() => { const b = document.getElementById('nook-cookie-banner'), f = document.getElementById('nook3d'); return { slim: b.classList.contains('nook-slim'), h: b.offsetHeight, gap: Math.round(f ? innerHeight - f.getBoundingClientRect().bottom : 0), words: b.innerText }; });
  for (const at of ['explore', 'guide/']) {
    s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/' + at, html: N3D, viewport: { width: 390, height: 660 } }); let r = await strip(s.page);
    test('3D page /' + at + ': slim strip, under 80px, nothing covered, says on by default with Choose', s.banner && r.slim && r.h > 30 && r.h < 80 && r.gap === r.h && /on by default/.test(r.words) && /Choose/.test(r.words) && /Privacy policy/.test(r.words), JSON.stringify(r));
    await s.page.click('.nook-cookie-accept.nook-only-notice'); await s.page.waitForTimeout(100); r = await strip(s.page);
    test('3D page /' + at + ': Got it gives the 3D the whole screen back', r.h === 0 && r.gap === 0, JSON.stringify(r)); await s.ctx.close();
  }
  s = await visit(browser, 'Europe/London', { url: 'http://nook.test/explore', html: N3D, viewport: { width: 390, height: 660 } }); let r3 = await strip(s.page);
  test('3D page in Europe: still asks first, nothing on, Decline as easy as Accept', s.banner && !s.meta && !/granted/.test(upd(s)) && r3.slim && r3.gap === r3.h && /Is that okay with you/.test(r3.words) && await vis(s.page, '.nook-cookie-decline.nook-only-optin') && await vis(s.page, '.nook-cookie-accept.nook-only-optin'), JSON.stringify(r3));
  await s.page.click('.nook-cookie-decline.nook-only-optin'); await s.page.waitForTimeout(100); test('3D page in Europe: Decline closes it, still nothing on', (await strip(s.page)).gap === 0 && !s.hits.some(u => /fbevents/.test(u))); await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { storage: { nook_consent: kept.k, nook_consent_date: kept.d }, url: 'http://nook.test/explore', html: N3D });
  test('3D page, already chosen: no strip, full screen', !s.banner && (await strip(s.page)).gap === 0); await s.ctx.close();
  s = await visit(browser, 'Australia/Melbourne', { url: 'http://nook.test/explore-the-area' });
  test('Other pages keep the full notice', s.banner && !(await strip(s.page)).slim && /switched on by default here in Australia/.test((await strip(s.page)).words)); await s.ctx.close();
  // 10. Phone width: banner fits
  const ctx = await browser.newContext({ timezoneId: 'Australia/Melbourne', viewport: { width: 375, height: 700 } }); const pg = await ctx.newPage();
  await pg.route('**/*', r => { const u = r.request().url(); r.fulfill(u.startsWith('http://nook.test/') ? { contentType: 'text/html', body: PAGE() } : /jsdelivr/.test(u) ? { contentType: 'application/javascript', body: bundle } : { contentType: 'application/javascript', body: '' }); });
  await pg.goto('http://nook.test/'); await pg.waitForTimeout(600);
  test('Phone width: no horizontal scroll', await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await pg.screenshot({ path: process.env.NOOK_SHOT || '/tmp/nook-phone.png' }); await ctx.close();
  await browser.close();
  const bad = results.filter(x => !x).length; console.log(bad ? bad + ' FAILED' : 'All ' + results.length + ' passed'); process.exit(bad ? 1 : 0);
})();
