// ===== A two-day plan someone was sent =====
// The plan travels in the link after a # sign: which moments, on which day, when they might go, and two first names if the sender added them. That part of a link never reaches any website.
// It can carry up to four photos from the instant camera too: never the pictures, only where the camera stood, which way it faced, the light and the few words written on each (see shot below).
// It is read here before anything else loads, then taken out of the address bar. It is kept only until the tab is closed, so a refresh still works. Anything that isn't a real plan is ignored.
const planLink = (() => { const KEY = 'nookPlanIn', MINE = 'nookPlanMine', LIKE = /^3[A-Za-z0-9_-]{4,1100}$/, IDS = ['wake', 'tea', 'binos', 'pond', 'picnic', 'rainy', 'bath', 'fire', 'skylight', 'stars'];
  // first names only: letters, spaces and the marks names use, and never longer than a name
  const name = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{M} '\u2019&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
  // when: w for a weekend, m for midweek, and a month from 1 to 12 if they chose one
  const stay = v => v === 'w' || v === 'm' ? v : '', month = v => v > 0 && v < 13 ? String(v | 0) : '';
  // ---- one photo in 16 letters: [name, how many bits, smallest value, size of one step]. Every number has a floor and a ceiling simply by how many bits it gets, and the last few are checked as well
  const SHOT = [['x', 15, -163.84, .01], ['z', 15, -163.84, .01], ['y', 14, -10, .01], ['turn', 12, -180, 360 / 4096], ['tip', 11, -90, 180 / 2047], ['lean', 8, -45, 90 / 255], ['lens', 8, 5, .5], ['near', 5, 0, 1], ['mood', 3, 0, 1], ['view', 2, 0, 1], ['walk', 1, 0, 1], ['moment', 1, 0, 1], ['spare', 1, 0, 1]], AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const shot = {LONG: 16, MOST: 4,
    // null if any of it is out of reach, so a photo that can't be made again is never sent
    write(q) { let bits = ''; for (const [k, n, low, step] of SHOT) { const v = Math.round(((q[k] === undefined ? 0 : q[k]) - low) / step); if (!(v >= 0 && v < 2 ** n)) return null; bits += v.toString(2).padStart(n, '0'); } return bits.match(/.{6}/g).map(b => AZ[parseInt(b, 2)]).join(''); },
    read(c) { if (!/^[A-Za-z0-9_-]{16}$/.test(c)) return null; const bits = [...c].map(l => AZ.indexOf(l).toString(2).padStart(6, '0')).join(''), q = {}; let i = 0; for (const [k, n, low, step] of SHOT) { q[k] = low + parseInt(bits.slice(i, i + n), 2) * step; i += n; } return q.mood < 6 && q.view < 3 && q.lens <= 110 && !q.spare && Math.hypot(q.x, q.z) < 130 ? q : null; }};
  // the few words on a photo: letters, numbers and everyday marks. Nothing that means anything to a web page, and never longer than the strip
  const words = t => [...String(t || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '\u2019&.,!?()+\/-]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trimStart()].slice(0, 28).join('');
  const write = p => { const pics = (p.photos || []).slice(0, shot.MOST).filter(q => shot.read(q.s)).map(q => q.s + words(q.c).trim()).join('~'), t = [p.days[0].join('.'), p.days[1].join('.'), name(p.to), name(p.from), p.back ? '1' : '', stay(p.stay) + month(p.month)].concat(pics || []).join('|'); return '3' + btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const read = c => { if (!LIKE.test(c || '')) return null; try { const t = new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(atob(c.slice(1).replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0))).split('|'); if (t.length < 5 || t.length > 7) return null; const photos = (t[6] || '').split('~').slice(0, shot.MOST).map(v => { const q = shot.read(v.slice(0, shot.LONG)); return q && {s: v.slice(0, shot.LONG), q, c: words(v.slice(shot.LONG)).trim()}; }).filter(Boolean); const q = /^([wm]?)(\d{0,2})$/.exec(t[5] || '') || []; const seen = new Set(), day = s => s.split('.').filter(i => IDS.includes(i) && !seen.has(i) && seen.add(i)), days = [day(t[0]), day(t[1])]; return seen.size ? {days, to: name(t[2]), from: name(t[3]), back: t[4] === '1', stay: stay(q[1]), month: +month(+q[2]) || 0, photos} : null; } catch (e) { return null; } };
  const kept = v => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch (e) { return v || ''; } };
  const bar = /^#(3[A-Za-z0-9_-]+)/.exec(location.hash), fresh = bar && read(bar[1]) ? bar[1] : '';
  if (fresh) try { sessionStorage.removeItem(MINE); } catch (e) {}
  if (bar) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
  // what they were changing, if they had started, so a refresh or a look at the booking page doesn't lose it
  const got = read(kept(fresh)); let mine = null; try { mine = got && read(sessionStorage.getItem(MINE) || ''); } catch (e) {}
  if (got && NOOK.guide) NOOK.guide.steps = [];   // the envelope is their welcome, so the button cards stay away
  addEventListener('hashchange', () => { if (/^#3/.test(location.hash)) location.reload(); });   // a second link, opened while this page is up
  return {IDS, name, words, shot, write, read, got, mine, keepMine(p) { try { sessionStorage.setItem(MINE, write(p)); } catch (e) {} }, forget() { try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(MINE); } catch (e) {} }}; })();
