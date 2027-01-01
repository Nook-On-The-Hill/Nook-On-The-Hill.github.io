// ===== The guest's own link =====
// Two kinds of code can follow nookonthehill.com.au/guide#. Both are read here on the guest's phone. Nothing about a guest is in this code or on the website.
// "2" codes hold only a random secret. An ID and a key are made from it. The ID asks NookOS for that guest's scrambled details, and the key, which never leaves the phone, unlocks them. So one link stays right when names or dates change.
// "1" codes hold the names and dates themselves: "1", then YYMMDD|nights|name|name in base64url. Made up: 1MjcwMTA0fDN8U2FtfEFsZXg is Sam and Alex, arriving 4 January 2027 for 3 nights.
// NookOS answers in one of three ways. Found: unlock, show and keep. Not found: no names, and what was kept is cleared, but the code stays in case it was a mistake. Anything else is a fault: use what was kept and clear nothing.
// What is kept is the last good reply still scrambled, never the names in plain words. It all goes 14 days after they leave.
// On /guide the guide sits in a frame and can't see the # part, so that page keeps the code and hands it over when asked (showit-pages/guide-code-names.txt).
// With no code or a bad one, stay.who is null and the guide works as it always has.
const melb = ms => { const q = {}; new Intl.DateTimeFormat('en-AU', {timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(ms).forEach(p => { q[p.type] = p.value; }); return {day: q.year + '-' + q.month + '-' + q.day, hour: +q.hour + q.minute / 60}; };
const dayPlus = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10), daysTo = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);
const stay = (() => {
  const KEY = 'nookStay', LAST = 'nookStayLast', GONE = 'nookStayGone', KEEP = 14, WAIT = 12000, LIKE = /^(1[A-Za-z0-9_-]{8,160}|2[A-Za-z0-9_-]{22})$/, SAVED = /^[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{40,2000}$/, DAY = /^\d{4}-\d\d-\d\d$/;
  const PAGES = ['https://nookonthehill.com.au', 'https://www.nookonthehill.com.au', location.origin], framed = parent !== window, api = {who: null, now: () => Date.now(), read, forget, phase, on: null, state: ''};
  // letters and accents, hyphens, spaces and either kind of apostrophe. Anything without a letter in it isn't a name
  const tidy = l => l.map(n => n.normalize('NFC').replace(/[^\p{L}\p{M}'\u2019 -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim()).filter(n => /\p{L}/u.test(n)).slice(0, 2);
  const dates = (arrival, nights) => { const d = new Date(arrival + 'T00:00:00Z'); return DAY.test(arrival) && !isNaN(d) && d.toISOString().slice(0, 10) === arrival && Number.isInteger(nights) && nights >= 1 && nights <= 30; };
  const guest = (arrival, nights, names, real) => ({arrival: real ? arrival : null, nights: real ? nights : 0, leave: real ? dayPlus(arrival, nights) : null, names, name: names.join(' & ')});
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), to64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), bytes = t => new TextEncoder().encode(t);
  // ---- "1" codes
  function read(code) {
    try {
      if (typeof code !== 'string' || !/^1[A-Za-z0-9_-]{8,160}$/.test(code)) return null;
      const p = new TextDecoder('utf-8', {fatal: true}).decode(un64(code.slice(1))).split('|');
      if (!/^\d{6}$/.test(p[0]) || !/^\d{1,2}$/.test(p[1])) return null;
      const names = tidy(p.slice(2, 4)), arrival = `20${p[0].slice(0, 2)}-${p[0].slice(2, 4)}-${p[0].slice(4)}`, nights = Number(p[1]), real = dates(arrival, nights);
      return real || names.length ? guest(arrival, nights, names, real) : null;
    } catch (e) { return null; }
  }
  // ---- "2" codes. The recipe is NookOS's, agreed 28 December 2026: notes/guest-link-recipe.md. Change it only on both sides at once
  async function guideKeys(code) {
    const mac = await crypto.subtle.importKey('raw', un64(code.slice(1)), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']), make = async t => new Uint8Array(await crypto.subtle.sign('HMAC', mac, bytes(t)));
    return {id: to64((await make('nook-guide:id:2')).slice(0, 16)), key: await crypto.subtle.importKey('raw', await make('nook-guide:key:2'), 'AES-GCM', false, ['decrypt'])};
  }
  // throws unless it unlocks and makes sense
  async function unlock(keys, saved) {
    const [iv, data] = saved.split('.'), j = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: un64(iv), additionalData: bytes(keys.id)}, keys.key, un64(data))));
    if (!j || j.v !== 1 || !dates(j.arrive, j.nights) || !Array.isArray(j.names) || !j.names.every(n => typeof n === 'string')) throw new Error('not in the agreed shape');
    return guest(j.arrive, j.nights, tidy(j.names), true);
  }
  // one plain ask, with the ID and nothing else. Gives the scrambled details, null for not found, or throws for a fault. Google always answers 200, so only the words count
  async function askFor(id) {
    let t; if (NOOK.guestTry) t = await NOOK.guestTry(id); else if (NOOK.guestLink) { const stop = new AbortController(), late = setTimeout(() => stop.abort(), WAIT); try { t = await (await fetch(NOOK.guestLink + '?g=' + id, {credentials: 'omit', signal: stop.signal})).text(); } finally { clearTimeout(late); } } else throw new Error('no address yet');
    const j = JSON.parse(t); if (!j || typeof j !== 'object' || !('guest' in j)) throw new Error('fault'); if (j.guest === null) return null;
    const saved = j.guest.iv + '.' + j.guest.data; if (typeof j.guest.iv !== 'string' || typeof j.guest.data !== 'string' || !SAVED.test(saved)) throw new Error('fault'); return saved;
  }
  // ---- what is kept, here or by the /guide page when this is in its frame. home is the page that handed the code over
  let home = null, turn = 0; const store = f => { try { return f(localStorage); } catch (e) { return null; } };
  const tell = m => { if (home) try { parent.postMessage(m, home); } catch (e) {} };
  const keep = saved => { if (framed) return tell({nookStay: 'save', last: saved}); store(s => { s.setItem(LAST, saved); s.removeItem(GONE); }); };
  const gone = day => { if (framed) return tell({nookStay: 'gone', day}); store(s => { s.removeItem(LAST); s.setItem(GONE, day); }); };
  function forget() { turn++; set(null); if (framed) return tell({nookStay: 'forget'}); store(s => { [KEY, LAST, GONE].forEach(k => s.removeItem(k)); }); }
  function set(w) { if (JSON.stringify(w) === JSON.stringify(api.who)) return; api.who = w; if (api.on) api.on(); }
  const today = () => melb(api.now()).day, over = w => !!w.leave && daysTo(w.leave, today()) > KEEP;
  // before, here, leaving (their last morning) or after. By Melbourne's clock, whatever the phone says. '' when there are no dates
  function phase() { const w = api.who; if (!w || !w.arrival) return ''; const t = melb(api.now()); return t.day < w.arrival ? 'before' : t.day < w.leave ? 'here' : t.day === w.leave && t.hour < 12 ? 'leaving' : 'after'; }
  function take(code, last, since) {
    if (code[0] === '1') { turn++; const w = read(code); if (!w || over(w)) return forget(); return set(w); }
    follow(code, SAVED.test(last || '') ? last : null, DAY.test(since || '') ? since : null);
  }
  async function follow(code, last, since) {
    const mine = ++turn, off = () => mine !== turn; let keys, busy = false, asked = 0; try { keys = await guideKeys(code); } catch (e) { api.state = 'fault'; return; }
    if (last) try { const w = await unlock(keys, last); if (off()) return; if (over(w)) return forget(); set(w); } catch (e) { last = null; }
    const check = async () => { if (busy || off()) return; busy = true; asked = Date.now(); try {
      const saved = await askFor(keys.id); if (off()) return;
      if (saved === null) { since = since || today(); if (daysTo(since, today()) > KEEP) return forget(); gone(since); api.state = 'not found'; return set(null); }
      const w = await unlock(keys, saved); if (off()) return; if (over(w)) return forget(); since = null; keep(saved); api.state = 'found'; set(w);
    } catch (e) { if (!off()) api.state = 'fault'; } finally { busy = false; } };
    await check();
    // a guide left open asks again when they come back to it: after an hour, or 5 minutes if the last ask failed
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - asked > (api.state === 'fault' ? 3e5 : 36e5)) check(); });
    // While the Nook is building, a slow phone can be too busy to read an answer before the time runs out. So a failed ask is tried again a few times once things have settled
    for (const wait of [4, 10, 30, 60]) { if (off() || api.state !== 'fault') return; await new Promise(r => setTimeout(r, wait * 1000)); if (off() || api.state !== 'fault') return; await check(); }
  }
  // Takes a code out of the address bar, even a damaged one, or one with a full stop or bracket that a message app stuck on the end
  function fromBar() { const h = location.hash.slice(1); if (!/^[12][A-Za-z0-9_-]{6}/.test(h)) return ''; try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} const c = /^[A-Za-z0-9_-]*/.exec(h)[0]; return LIKE.test(c) ? c : ''; }
  if (!NOOK.stay) return api;
  api.start = () => {
    const c = fromBar();
    if (!framed) { const k = store(s => s.getItem(KEY)) || ''; if (c && c !== k) store(s => { s.setItem(KEY, c); s.removeItem(LAST); s.removeItem(GONE); }); const use = c || k; if (LIKE.test(use)) take(use, store(s => s.getItem(LAST)), store(s => s.getItem(GONE))); }
    // a second link opened in the same tab
    addEventListener('hashchange', () => { const n = fromBar(); if (!n) return; if (!framed) store(s => { if (s.getItem(KEY) !== n) { s.setItem(KEY, n); s.removeItem(LAST); s.removeItem(GONE); } }); location.reload(); });
    if (framed) { addEventListener('message', e => { if (e.source !== parent || !PAGES.includes(e.origin) || !e.data || typeof e.data.nookStayCode !== 'string' || !LIKE.test(e.data.nookStayCode)) return; home = e.origin; take(e.data.nookStayCode, e.data.last, e.data.gone); }); try { parent.postMessage({nookStay: 'ask'}, '*'); } catch (e) {} }   // the ask holds nothing, so it may go to any page
  };
  if (!NOOK.parts.includes('stay-samples')) api.start();   // the test copy's made-up clock goes first
  return api; })();
