// ===== A two-day plan someone was sent =====
// The plan travels in the link after a # sign: which moments, on which day, when they might go, and two first names if the sender added them. That part of a link never reaches any website.
// It is read here before anything else loads, then taken out of the address bar. It is kept only until the tab is closed, so a refresh still works. Anything that isn't a real plan is ignored.
const planLink = (() => { const KEY = 'nookPlanIn', MINE = 'nookPlanMine', LIKE = /^3[A-Za-z0-9_-]{4,400}$/, IDS = ['wake', 'tea', 'binos', 'pond', 'picnic', 'rainy', 'bath', 'fire', 'skylight', 'stars'];
  // first names only: letters, spaces and the marks names use, and never longer than a name
  const name = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{M} '\u2019&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
  // when: w for a weekend, m for midweek, and a month from 1 to 12 if they chose one
  const stay = v => v === 'w' || v === 'm' ? v : '', month = v => v > 0 && v < 13 ? String(v | 0) : '';
  const write = p => { const t = [p.days[0].join('.'), p.days[1].join('.'), name(p.to), name(p.from), p.back ? '1' : '', stay(p.stay) + month(p.month)].join('|'); return '3' + btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const read = c => { if (!LIKE.test(c || '')) return null; try { const t = new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(atob(c.slice(1).replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0))).split('|'); if (t.length !== 5 && t.length !== 6) return null; const q = /^([wm]?)(\d{0,2})$/.exec(t[5] || '') || []; const seen = new Set(), day = s => s.split('.').filter(i => IDS.includes(i) && !seen.has(i) && seen.add(i)), days = [day(t[0]), day(t[1])]; return seen.size ? {days, to: name(t[2]), from: name(t[3]), back: t[4] === '1', stay: stay(q[1]), month: +month(+q[2]) || 0} : null; } catch (e) { return null; } };
  const kept = v => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch (e) { return v || ''; } };
  const bar = /^#(3[A-Za-z0-9_-]+)/.exec(location.hash), fresh = bar && read(bar[1]) ? bar[1] : '';
  if (fresh) try { sessionStorage.removeItem(MINE); } catch (e) {}
  if (bar) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
  // what they were changing, if they had started, so a refresh or a look at the booking page doesn't lose it
  const got = read(kept(fresh)); let mine = null; try { mine = got && read(sessionStorage.getItem(MINE) || ''); } catch (e) {}
  if (got && NOOK.guide) NOOK.guide.steps = [];   // the envelope is their welcome, so the button cards stay away
  addEventListener('hashchange', () => { if (/^#3/.test(location.hash)) location.reload(); });   // a second link, opened while this page is up
  return {IDS, name, write, read, got, mine, keepMine(p) { try { sessionStorage.setItem(MINE, write(p)); } catch (e) {} }, forget() { try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(MINE); } catch (e) {} }}; })();
