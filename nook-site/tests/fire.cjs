// Checks the guest fire and emergency page (/fire). Run: node tests/fire.cjs
// It guards what must never go wrong: the numbers, the address, the approved rules, no private details, and that it opens offline.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const dir = path.join(__dirname, '..', '..', 'fire');
const results = []; const test = (n, ok, info) => { results.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : '  ' + (info || ''))); };
const types = { '.html': 'text/html', '.js': 'application/javascript', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const server = http.createServer((q, r) => {
  let p = q.url.split('?')[0]; if (p === '/fire') { r.writeHead(301, { location: '/fire/' }); return r.end(); }
  const f = path.join(dir, p.replace(/^\/fire\//, '') || 'index.html');
  if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f));
});
(async () => {
  await new Promise(res => server.listen(0, res)); const base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch(process.env.NOOK_CHROME ? { executablePath: process.env.NOOK_CHROME } : {});
  const ctx = await browser.newContext({ viewport: { width: 360, height: 720 }, timezoneId: 'Australia/Melbourne' }); const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.goto(base + '/fire'); await page.waitForTimeout(500);
  const text = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  const links = await page.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map(a => ({ h: a.getAttribute('href'), t: a.textContent.replace(/\s+/g, ' ').trim() })));
  const has = s => text.includes(s);
  test('No script errors', !errors.length, errors.join());
  test('Address is right everywhere', (text.match(/32 Pioneer Lane, Halls Gap, Victoria 3381/g) || []).length >= 2);
  test('Every call link matches the number people read', links.filter(l => l.h.startsWith('tel:') && /\d{4}/.test(l.t)).every(l => l.h.replace(/^tel:(\+61)?/, (m, i) => i ? '0' : '') === (l.t.match(/[\d ]{8,}/) || [''])[0].replace(/ /g, '')), JSON.stringify(links.filter(l => l.h.startsWith('tel:'))));
  test('000 can be tapped at the top and in the bottom bar', links.filter(l => l.h === 'tel:000').length >= 2);
  test('VicEmergency, CFA rating and VicTraffic are linked', ['https://www.emergency.vic.gov.au/', 'wimmera-fire-district', 'https://traffic.transport.vic.gov.au/'].every(u => links.some(l => l.h.includes(u))));
  test('Fire pit rule covers all three', has('Never on Total Fire Ban, Extreme or Catastrophic days.'));
  test('Closed to arrivals on Catastrophic days', has("We don't take arrivals on a Catastrophic day."));
  test('Both places of last resort', has('Halls Gap Picnic Reserve') && has('Cato Park'));
  test('Sprinklers are never a reason to stay', has('They are never a reason to stay.'));
  test('No private details (key, WiFi)', !/doormat|under the mat|tinyhouse|password|wi-?fi|key is|the key\b/i.test(fs.readFileSync(path.join(dir, 'index.html'), 'utf8')));
  test('The PDF it links to is there', fs.existsSync(path.join(dir, 'nook-fire-and-emergency-plan.pdf')));
  test('Phone width: no sideways scroll', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  test('Tap targets in the top buttons and bar are 48px or taller', await page.evaluate(() => Array.from(document.querySelectorAll('.btns a, .bar a, .sos')).every(a => a.getBoundingClientRect().height >= 47)));
  if (process.env.NOOK_SHOT_FIRE) await page.screenshot({ path: process.env.NOOK_SHOT_FIRE, fullPage: true });
  await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(800);
  await new Promise(res => { server.closeAllConnections(); server.close(res); });
  await page.goto(base + '/fire/').catch(() => {}); await page.waitForTimeout(300);
  test('Opens again with no signal', (await page.evaluate(() => document.body.innerText)).includes('In a bushfire emergency'));
  await browser.close();
  const bad = results.filter(x => !x).length; console.log(bad ? bad + ' FAILED' : 'All ' + results.length + ' passed'); process.exit(bad ? 1 : 0);
})();
