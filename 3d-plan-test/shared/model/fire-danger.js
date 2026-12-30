// ===== Fire danger =====
// The staying guests' guide shows all of it, and hides "Light the fire" on a "No fires today" day.
// The website (fireSite: true) never shows a rating or the line. Someone on Live Weather who tries to light the fire on a ban day is told why they can't. Under any other sky the fire plays as usual.
// Today's fire danger rating sits at the top of the weather card. On a Total Fire Ban day a short line also shows on the main screen.
// The address is fireLink in each version's settings. Empty means nothing is asked for and nothing is shown.
// at is CFA's own time. checked, if NookOS sends it, is when it last read CFA, and decides whether a reply is too old. Without it, at decides
// The link returns {fire: {at, ok, days: [{date, rating, ban, fires}]}}, today first. rating: Catastrophic, Extreme, High, Moderate, No rating, or null (not rated yet). ban: true, false, or null (not declared yet). fires: "no" or "check".
// Not knowing is never shown as safe and never hidden: ok false, {fire: null}, a failed link, the wrong shape or a reply too old all say the rating can't be loaded. A day marked "no" still says "No fires today" through all of that. It never says fires are fine.
const fireDanger = (() => {
  const LINK = NOOK.fireLink || '', SITE = !!NOOK.fireSite, SAMPLE = LINK ? null : NOOK.fireTry || null;   // made-up replies, in the test copy only, and never once there is a real address
  const EVERY = 600000, OLD = 180, api = {state: '', read, now: null, asked: 0}; if (!LINK && !SAMPLE) return api;
  // name, the official few words, and a colour close to the official one
  const RATINGS = {'no rating': ['No rating', 'Fires can still start', ''], moderate: ['Moderate', 'Plan and prepare', '#6FA84B'], high: ['High', 'Be ready to act', '#F2C530'], extreme: ['Extreme', 'Take action now to protect your life and property', '#E9812B'], catastrophic: ['Catastrophic', 'For your survival, leave bushfire risk areas', '#96201C']}, STEPS = ['moderate', 'high', 'extreme', 'catastrophic'];
  // ---- the date at the Nook, whatever the phone is set to
  const melbDay = ms => { const q = {}; new Intl.DateTimeFormat('en-AU', {timeZone: 'Australia/Melbourne', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(ms).forEach(p => { q[p.type] = p.value; }); return q.year + '-' + q.month + '-' + q.day; }, after = s => new Date(Date.parse(s + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
  // The whole reply is in the agreed shape, or none of it is used
  function good(j) {
    const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), realDay = s => { if (typeof s !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(s)) return false; const d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
    if (!obj(j) || !obj(j.fire)) return false; const f = j.fire;
    if (typeof f.at !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(f.at) || isNaN(Date.parse(f.at)) || typeof f.ok !== 'boolean' || !Array.isArray(f.days) || f.days.length > 10) return false;
    return f.days.every((d, i) => obj(d) && realDay(d.date) && (d.rating === null || typeof d.rating === 'string' && Object.keys(RATINGS).includes(d.rating.toLowerCase())) && (d.ban === null || typeof d.ban === 'boolean') && (d.fires === 'no' || d.fires === 'check') && (!i || d.date > f.days[i - 1].date));
  }
  // What may be shown at this moment. sure is false when the ratings can't be relied on, and then only a "no" or a ban is kept, which is the careful way to be wrong. A day only counts on its own date
  function read(j, ms) { if (!good(j)) return null; const at = Date.parse(j.fire.at), seen = typeof j.fire.checked === 'string' ? Date.parse(j.fire.checked) : at, age = (ms - (isNaN(seen) ? at : seen)) / 60000, sure = j.fire.ok && age <= OLD && age > -10, day = melbDay(ms), on = s => { const d = j.fire.days.find(d => d.date === s); return !d ? null : {rating: sure && d.rating ? d.rating.toLowerCase() : null, ban: d.ban === true || (sure ? d.ban : null), no: d.fires === 'no' || d.ban === true}; }; return {at, sure, today: on(day), tomorrow: sure ? on(after(day)) : null}; }
  // ---- the drawings. Four gum leaves, one for each rating, with today's one painted. And the steel fire bowl, crossed out
  const INK = 'stroke="#1c1a18" stroke-linecap="round" stroke-linejoin="round"';
  const leaves = k => `<svg class="fdL" viewBox="0 0 84 54" fill="none" ${INK} aria-hidden="true">${STEPS.map((s, i) => { const me = s === k; return `<g transform="translate(42 50) rotate(${[-66, -22, 22, 66][i]})"><path d="M0 -9C-7.500 -18 -8.200 -31 .6 -46C8 -32 7.600 -18 0 -9Z" stroke-width="${me ? 1.9 : 1.1}" ${me ? `fill="${RATINGS[s][2]}"` : 'opacity=".55"'}/><path d="M0 -2C.8 -14 -.4 -27 .4 -39M0 -18L3.600 -23M.2 -25L-3.700 -30" stroke-width="${me ? 1.3 : .9}" ${me ? '' : 'opacity=".55"'}/></g>`; }).join('')}</svg>`;
  const NOFIRE = `<svg class="fdF" viewBox="0 0 44 44" fill="none" ${INK} aria-hidden="true"><path d="M22.400 6C24.500 12.500 31.500 15.500 30.500 23.500C29.900 28.300 26.500 30.800 22 30.800C17.300 30.800 13.900 28 13.700 23.300C13.500 19.400 16.300 17.600 17.200 14.200C18.600 15.700 19.200 17 19.500 18.700C21.900 15.300 23.100 11.200 22.400 6Z" fill="#E9A23B" fill-opacity=".55" stroke-width="1.500"/><path d="M5.500 29.500C15 31.500 29 31.500 38.500 29.500C36.500 36.500 30.500 39.800 22 39.800C13.500 39.800 7.500 36.500 5.500 29.500Z" fill="#A4532B" stroke-width="1.700"/><path d="M5.500 6.500Q21 20.500 38.800 38.400" stroke="#B3261E" stroke-width="3"/></svg>`;
  let place = () => {}; const noFires = () => !!(api.now && api.now.today && api.now.today.no), banned = () => !!(api.now && api.now.today && api.now.today.ban === true);
  if (!SITE) {
  // ---- the weather card
  const NOTE = SAMPLE ? 'Test sample, not real. ' : '', name = d => RATINGS[d.rating][0];
  // couldn't be loaded, so say so
  const LOST = '<p>Today\u2019s fire danger rating can\u2019t be loaded.</p>', LATEST = 'Check <a href="https://emergency.vic.gov.au" target="_blank" rel="noopener">VicEmergency</a> for the latest, always before lighting any fire.';
  function box(to) { if (!api.state) return; const q = api.now || {sure: false, today: null, tomorrow: null}, t = q.today, m = q.tomorrow, hot = t && (t.rating === 'extreme' || t.rating === 'catastrophic'); let h = '<h3>Fire danger today</h3>';
    if (t && t.no) h += `<div class="fdRow">${NOFIRE}<div><b class="fdB">No fires today</b><small>${t.ban ? 'It\u2019s a Total Fire Ban day. ' : ''}Please leave the fire pit unlit</small></div></div>`;
    if (t && t.rating) h += `<div class="fdRow">${leaves(t.rating)}<div><b>${name(t)}</b><small>${RATINGS[t.rating][1]}</small></div></div>`;
    else h += q.sure && t ? '<p>Today hasn\u2019t been rated yet.</p>' : LOST;
    if (q.sure && t && !t.no && t.ban === null) h += '<p>We don\u2019t know yet if there\u2019s a Total Fire Ban today.</p>';
    if (m && (m.rating || m.no)) h += `<p>Tomorrow: ${[m.rating && name(m), m.ban && 'Total Fire Ban', m.no && 'no fires'].filter(Boolean).join(', ')}</p>`;
    h += `<p class="fine">${NOTE}${q.sure ? `As at ${wxTime(q.at)}. ` : ''}${LATEST}</p>`;
    const s = put2(to, `<section class="fd" aria-label="Fire danger">${h}</section>`); if (hot) { const b = document.createElement('button'); b.type = 'button'; b.className = 'act alt'; b.textContent = 'See the bushfire steps'; b.onclick = () => openPanel('safety'); s.insertBefore(b, s.lastElementChild); } }
  { const was = PANELS.weather[1]; PANELS.weather[1] = to => { box(to); was(to); }; }
  // ---- a ban day is said first on the fire pit, firewood and firelighters cards
  { const was = fillItem; fillItem = q => { was(q); if (!noFires() || !['firepit', 'firewood', 'firelighters'].includes(q.k)) return; const d = document.createElement('div'); d.className = 'fdRow fdC'; d.innerHTML = `${NOFIRE}<div><b class="fdB">No fires today</b><small>${banned() ? 'It\u2019s a Total Fire Ban day. ' : ''}Please leave the fire pit unlit</small></div>`; el('cItem').prepend(d); }; }
  // ---- the line on the main screen, and the same words said once to a screen reader
  const st = document.createElement('style'); st.textContent = `
body.noFire #card.kindles #fireB{display:none}.fd{padding-bottom:12px;margin-bottom:12px;border-bottom:1px dashed rgba(150,105,65,.5)}#sheetIn .fd h3{margin:2px 0 6px}.fdRow{display:flex;align-items:center;gap:14px;margin:0 0 10px}.fdRow svg{flex:none}.fdL{width:84px;height:54px}.fdF{width:44px;height:44px;margin:0 20px}.fdC{margin:12px 0 4px}.fdC .fdF{margin:0}.fdRow b{display:block;font-size:24px;line-height:1.2}.fdRow b.fdB{font-size:20px}.fdRow small{display:block;font-size:15px;line-height:1.35}#sheetIn .fd p{margin:0 0 8px}#sheetIn .fd .act{margin:2px 0 12px}#sheetIn .fd .fine{margin:0}
#banL{position:fixed;z-index:1;left:var(--edge);top:calc(14px + var(--h) + 12px);display:none;align-items:center;gap:10px;box-sizing:border-box;min-height:52px;max-width:calc(100vw - var(--edge)*2);padding:9px 20px 9px 14px;border:0;color:#1c1a18;font:inherit;line-height:1.2;text-align:left;cursor:pointer;background:${paper.GRAIN},#FBF3E1;${tornAllRound.torn(311, 10)}}#banL.on{display:flex}.guiding #banL{z-index:10}#banL .fdF{flex:none;width:34px;height:34px;margin:0}#banL b{display:block;font-size:18px;font-weight:400}#banL small{display:block;font-size:14px;color:#4a423b}#banL:focus-visible b{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}`; document.head.append(st);
  const line = document.createElement('button'), told = document.createElement('div'); line.type = 'button'; line.id = 'banL'; line.className = 'laid'; line.innerHTML = `${NOFIRE}<span><b>No fires today</b><small></small></span>`; line.onclick = () => { if (panel !== 'weather') openPanel('weather'); };
  told.className = 'vh'; told.setAttribute('role', 'status'); el('tools').before(line, told);
  // it steps aside whenever the everyday buttons do: a moment, the tour, a bird, Watch a day. It comes back with them
  const AWAY = ['bathing', 'waking', 'byFire', 'toasting', 'glassing', 'cupping', 'paddling', 'building', 'stargazing', 'lookingup', 'reviewing', 'daying', 'touring', 'picnicking', 'showering', 'rainyin', 'birding', 'showing', 'reading', 'paging', 'leafing'], cl = document.body.classList;
  place = () => { const ban = noFires(), why = SAMPLE ? 'Test sample, not real' : banned() ? 'It\u2019s a Total Fire Ban day' : 'Check VicEmergency for the latest', w = line.querySelector('small'); if (w.textContent !== why) w.textContent = why; if (cl.contains('noFire') !== ban) { cl.toggle('noFire', ban); if (typeof stay !== 'undefined' && stay.fresh) stay.fresh(); } let on = ban && !AWAY.some(c => cl.contains(c)); if (on) { const s = getComputedStyle(tools); on = s.display !== 'none' && (s.visibility !== 'hidden' || cl.contains('papered')); } if (line.classList.contains('on') !== on) line.classList.toggle('on', on); const say = ban ? 'No fires today. ' + (banned() ? 'It\u2019s a Total Fire Ban day. ' : '') + 'Check VicEmergency for the latest.' : ''; if (told.textContent !== say) told.textContent = say; };
  new MutationObserver(place).observe(document.body, {attributes: true, attributeFilter: ['class']});
  // the pretend fire is put away for the day: its line in the moments list, the button on its card and a tap on the bowl
  fireStop.off = fireStop.ask = noFires; { const m = (window.MOMENTS || []).find(q => q.id === 'fire'); if (m) m.when = () => !noFires(); }
  } else {
  // ---- the website: one short page, only on Live Weather
  PANELS.fireBan = ['Total Fire Ban today', to => put2(to, `<div class="fbRow">${NOFIRE}<p>It\u2019s a Total Fire Ban day at the Nook today, so the fire can\u2019t be lit.</p></div>${SAMPLE ? '<p class="fine">Test sample, not real.</p>' : ''}`)];
  const st = document.createElement('style'); st.textContent = '.fbRow{display:flex;align-items:center;gap:18px}.fbRow svg{flex:none;width:52px;height:52px}#sheetIn .fbRow p{margin:0}'; document.head.append(st);
  fireStop.ask = () => { if (!wxOn || !banned()) return false; if (panel !== 'fireBan') openPanel('fireBan'); return true; };
  { const m = (window.MOMENTS || []).find(q => q.id === 'fire'); if (m) { const go = m.go; m.go = () => { if (!fireStop.ask()) go(); }; } }
  }
  // ---- asking. A reply that arrives always counts, right or wrong. If the phone just can't get through, the last good reply stays until it is too old
  let reply, turn = 0, was = '';
  function show() { if (reply === undefined) return; api.now = read(reply, Date.now()); api.state = api.now && api.now.sure ? 'ok' : 'lost'; const k = api.state + JSON.stringify(api.now); if (k !== was) { was = k; showWeather(); } place(); }
  function get() { const t = ++turn, GONE = {}; api.asked = Date.now();
    Promise.race([SAMPLE ? Promise.resolve(SAMPLE()) : fetch(LINK, {credentials: 'omit'}).then(q => q.ok ? q.json().catch(() => null) : GONE, () => GONE), new Promise(ok => setTimeout(ok, 15000, GONE))]).then(j => { if (t !== turn) return; if (j !== GONE) reply = j; else if (reply === undefined) reply = null; show(); }); }
  const check = () => { if (document.hidden) return; if (Date.now() - api.asked >= EVERY) get(); show(); };
  get(); setInterval(check, 20000); document.addEventListener('visibilitychange', check); return api; })();
