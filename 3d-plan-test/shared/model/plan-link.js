// ===== A two-day plan someone was sent =====
// The plan travels in the link after a # sign: which moments, on which day, and two first names if the sender added them. That part of a link never reaches any website.
// It is read here before anything else loads, then taken out of the address bar. It is kept only until the tab is closed, so a refresh still works. Anything that isn't a real plan is ignored.
const planLink = (() => { const KEY = 'nookPlanIn', LIKE = /^3[A-Za-z0-9_-]{4,400}$/, IDS = ['wake', 'tea', 'binos', 'pond', 'picnic', 'rainy', 'bath', 'fire', 'skylight', 'stars'];
  // first names only: letters, spaces and the marks names use, and never longer than a name
  const name = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{M} '\u2019&-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24).trim();
  const write = p => { const t = [p.days[0].join('.'), p.days[1].join('.'), name(p.to), name(p.from), p.back ? '1' : ''].join('|'); return '3' + btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const read = c => { if (!LIKE.test(c || '')) return null; try { const t = new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(atob(c.slice(1).replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0))).split('|'); if (t.length !== 5) return null; const seen = new Set(), day = s => s.split('.').filter(i => IDS.includes(i) && !seen.has(i) && seen.add(i)), days = [day(t[0]), day(t[1])]; return seen.size ? {days, to: name(t[2]), from: name(t[3]), back: t[4] === '1'} : null; } catch (e) { return null; } };
  const kept = v => { try { if (v) sessionStorage.setItem(KEY, v); return sessionStorage.getItem(KEY) || ''; } catch (e) { return v || ''; } };
  const bar = /^#(3[A-Za-z0-9_-]+)/.exec(location.hash), fresh = bar && read(bar[1]) ? bar[1] : '';
  if (bar) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
  const got = read(kept(fresh));
  if (got && NOOK.guide) NOOK.guide.steps = [];   // the envelope is their welcome, so the button cards stay away
  addEventListener('hashchange', () => { if (/^#3/.test(location.hash)) location.reload(); });   // a second link, opened while this page is up
  return {IDS, name, write, read, got, forget() { try { sessionStorage.removeItem(KEY); } catch (e) {} }}; })();
