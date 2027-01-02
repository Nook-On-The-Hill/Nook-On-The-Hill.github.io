// ===== Live weather =====
// The address comes from the version's own settings. Empty means no weather is shown at all.
const WEATHER_URL = NOOK.weatherLink || '';
// The link returns {now: {at, t, f, h, w, g, d, rr, solar, uv}, days: [{date, max, min, hum, rain, gust, wind}]}. days is a record, newest first, not a forecast.
// Any value can be missing. A missing value is left out, never shown as 0 and never guessed.
const WX_EVERY = 600000, WX_OLD = 60, wxNum = v => typeof v === 'number' && isFinite(v) ? v : null, has = v => v !== null;
// the day before today at the Nook, as 2027-01-01
const wxYesterday = () => { const d = new Date(new Date().toLocaleDateString('en-CA', {timeZone: 'Australia/Melbourne'}) + 'T12:00:00Z'); return new Date(d - 864e5).toISOString().slice(0, 10); };
const dayName = s => new Date(s + 'T12:00:00Z').toLocaleDateString('en-AU', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'}), min12 = s => { const m = /(\d+):(\d+) (am|pm)/.exec(s); return (m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2]; };
const windWord = w => w < 6 ? 'barely a breeze' : w < 20 ? 'a light breeze' : w < 39 ? 'a good wind' : 'blowing hard', COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], fromWord = d => COMPASS[Math.round(((d % 360) + 360) % 360 / 45) % 8];
let wxNow = null, wxDays = [], wxOn = false,   // wxOn: false is the spring day the guide opens on, true is Live Weather
  dayRun = null,   // set while Watch a day is playing
  tourRun = null,  // set during the website's tour
  wxAsked = 0, wxTurn = 0, wxWas = '';
const wxAny = () => !!(wxNow || wxDays.length), wxAge = () => (Date.now() - wxNow.at) / 60000, wxFresh = () => !!wxNow && wxAge() <= WX_OLD && wxAge() > -10;
// The reply must be in the agreed shape, or it counts as a failed load, even with a 200 status. Every field must be there, as a number or null. Extra fields are ignored.
const WX_NOW = ['t', 'f', 'h', 'w', 'g', 'd', 'rr', 'solar', 'uv'], WX_DAY = ['max', 'min', 'hum', 'rain', 'gust', 'wind'];
function goodWeather(j) {
  const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), nums = (o, l) => l.every(k => o[k] === null || wxNum(o[k]) !== null);
  const realDay = s => { const d = typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) ? new Date(s + 'T00:00:00Z') : null; return !!d && !isNaN(d) && d.toISOString().slice(0, 10) === s; };
  const realAt = s => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(s) && realDay(s.slice(0, 10)) && !isNaN(Date.parse(s));
  if (!obj(j) || !('now' in j) || !Array.isArray(j.days) || j.days.length > 7) return false;
  if (j.now !== null && !(obj(j.now) && (j.now.at === null || realAt(j.now.at)) && nums(j.now, WX_NOW))) return false;
  return j.days.every((d, i) => obj(d) && realDay(d.date) && nums(d, WX_DAY) && (!i || d.date < j.days[i - 1].date));
}
function readWeather(j) {
  if (!goodWeather(j)) throw new Error('weather reply is not in the agreed shape');
  const n = j && j.now, at = n && typeof n.at === 'string' ? Date.parse(n.at) : NaN; let q = null;
  if (!isNaN(at)) { q = {at}; let any = false; ['t', 'f', 'h', 'w', 'g', 'd', 'rr', 'solar', 'uv'].forEach(k => { q[k] = wxNum(n[k]); if (has(q[k]) && k !== 'd' && k !== 'solar') any = true; }); if (!any) q = null; }
  wxNow = q; wxDays = (j && Array.isArray(j.days) ? j.days : []).filter(d => d && /^\d{4}-\d\d-\d\d$/.test(d.date)).slice(0, 7).map(d => { const o = {date: d.date}; ['max', 'min', 'rain', 'gust'].forEach(k => { o[k] = wxNum(d[k]); }); return o; }).filter(o => has(o.max) || has(o.min) || has(o.rain) || has(o.gust));
}
// Melbourne time, whatever the phone is set to, with the date added if it was not today
const wxTime = at => { const f = o => new Intl.DateTimeFormat('en-AU', Object.assign({timeZone: 'Australia/Melbourne'}, o)), day = q => f({day: 'numeric', month: 'long'}).format(q), p = f({hour: 'numeric', minute: '2-digit', hour12: true}).format(at).replace(/\s/g, '').toLowerCase(); return p + (day(at) === day(Date.now()) ? '' : ', ' + day(at)); };
// Leaves and rain move towards d + 180, where north is -SOUTH and east is -RIGHT
const AIR0 = airU.uD.value.clone();
function setAir() {
  const q = wxNow, go = wxOn && wxFresh(); Object.assign(wxTo, CALM); airU.uD.value.copy(AIR0); if (!go) return;
  if (has(q.w) && (has(q.d) || q.w === 0)) { wxTo.wind = lim(Math.pow((has(q.g) ? q.w * 0.6 + q.g * 0.4 : q.w) / 34, 1.25), 0, 2.1); if (has(q.d)) { const a = (q.d + 180) * Math.PI / 180; airU.uD.value.set(-SOUTH.x * Math.cos(a) - RIGHT.x * Math.sin(a), -SOUTH.z * Math.cos(a) - RIGHT.z * Math.sin(a)); } }
  if (has(q.rr) && q.rr > 0) { wxTo.rain = lim(0.18 + q.rr * 0.13, 0.18, 1); wxTo.cloud = 0.88; } else { const c = cloudNow(q); if (has(c)) wxTo.cloud = c; if (has(q.t)) wxTo.heat = lim((q.t - 28) / 9, 0, 1) * (1 - (c || 0)); }
}
function getWeather() {
  if (!WEATHER_URL) return; const turn = ++wxTurn; wxAsked = Date.now();
  Promise.race([fetch(WEATHER_URL, {credentials: 'omit'}).then(q => { if (!q.ok) throw 0; return q.json(); }), new Promise((_, no) => setTimeout(no, 15000))]).then(j => { if (turn === wxTurn) readWeather(j); }).catch(() => { if (turn === wxTurn) { wxNow = null; wxDays = []; } }).then(() => { if (turn === wxTurn) { setAir(); showWeather(); nowTick(); } });
}
// Every 10 minutes while the page is on screen. In between, a reading can also pass its hour.
function wxCheck() { if (!WEATHER_URL || document.hidden) return; if (Date.now() - wxAsked >= WX_EVERY) getWeather(); const k = String(wxFresh()); if (k !== wxWas) { wxWas = k; setAir(); showWeather(); } nowTick(); }
function startWeather() { showWeather(); if (!WEATHER_URL) return; getWeather(); setInterval(wxCheck, 20000); document.addEventListener('visibilitychange', wxCheck); }
