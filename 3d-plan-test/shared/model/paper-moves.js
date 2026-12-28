// ===== How the paper moves, and the small sounds it makes =====
// One way for every page: it slides up from the edge and slides all the way off again, never see-through. The drop-down lists slip down like a note on a pin.
// Tapping away from an open list only closes the list. It used to start a walk as well.
// The sounds are made here from noise, like the rain, at a level of their own, so they stay just as quiet indoors. ?paper=0 leaves them out.
const paperMoves = (() => { const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, lists = [...document.querySelectorAll('.viewList')], narrow = () => innerWidth < 760 && innerHeight > 520;
  // ---- sounds. Pages, notes, a pencil on a heart, an envelope and the cork when a plan is on its way
  const QUIET = /[?&]paper=0/.test(location.search), KIND = {page: [.56, .13], cork: [.12, .16], letter: [1, .11], heart: [.28, .07], menu: [.3, .085], shut: [.28, .055]}, ORDER = Object.keys(KIND), made = {}; let want = null, last = -1e9;
  const inMoment = () => document.body.matches('.daying,.touring,.glassing,.paddling,.cupping,.byFire,.trying,.picnicking,.rainyin,.reviewing,.bathing,.lookingup,.stargazing,.showering,.waking,.building');
  // Paper sliding over a bench, or stirred by a little wind: one smooth breath of soft noise that swells and fades. Nothing sudden in it. Benj found the first ones crunchy, so there is no crackle
  function make(ctx, k) { const rate = ctx.sampleRate, N = Math.round(KIND[k][0] * rate), b = ctx.createBuffer(1, N, rate), d = b.getChannelData(0), part = f => 1 - Math.exp(-2 * Math.PI * f / rate), swell = (u, top) => { const v = u < top ? u / top : (1 - u) / (1 - top); return v * v * (3 - 2 * v); }; let l1 = 0, l2 = 0, h1 = 0, h2 = 0;
    const flutter = Math.random() * 6.28, low = part(k === 'heart' ? 900 : 320);
    for (let i = 0; i < N; i++) { const u = i / N, t = i / rate, n = Math.random() * 2 - 1; let env, tone;
      if (k === 'cork') { d[i] = Math.exp(-t * 60) * Math.sin(2 * Math.PI * (330 + 500 * t) * t) + .18 * n * Math.exp(-t * 260); continue; }
      if (k === 'heart') { env = u < .46 ? swell(u / .46, .5) * .8 : swell((u - .46) / .54, .4); tone = 3000; }   // two soft strokes of a pencil
      else if (k === 'letter') { env = .4 * swell(Math.min(1, u / .42), .5) + swell(Math.max(0, (u - .25) / .75), .45); tone = 1500 + 900 * u; }   // the flap, then the page drawn out
      else if (k === 'page') { env = swell(u, .38) * (1 + .16 * Math.sin(2 * Math.PI * 6 * t + flutter)); tone = 1300 + 1300 * Math.sin(Math.PI * u); }
      else { env = swell(u, k === 'menu' ? .35 : .3); tone = k === 'menu' ? 1500 + 700 * u : 1900 - 800 * u; }
      const a = part(tone); l1 += a * (n - l1); l2 += a * (l1 - l2); h1 += low * (l2 - h1); h2 += low * (l2 - h1 - h2); d[i] = (l2 - h1 - h2) * env; }
    let s = 0; for (let i = 0; i < N; i++) s += d[i] * d[i]; const g = .1 / Math.sqrt(s / N || 1); for (let i = 0; i < N; i++) d[i] = Math.max(-.9, Math.min(.9, d[i] * g)) * Math.min(1, i / 60, (N - i) / 200); return b; }
  function play() { const k = want; want = null; const now = performance.now(); if (!k || QUIET || now - last < 150 || !soundOn || ear || !hum || hum.ctx.state !== 'running' || document.hidden) return; if ((birdSound && !birdSound.paused) || (quiz && !quiz.a.paused) || (inMoment() && !document.body.classList.contains('paging'))) return;
    last = now; try { const c = hum.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = made[k] || (made[k] = make(c, k)); s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = KIND[k][1]; s.connect(g); g.connect(c.destination); s.onended = () => g.disconnect(); s.start(); api.played.push(k); if (api.played.length > 40) api.played.shift(); } catch (e) {} }
  // when one tap closes one paper and opens another, only the more important of the two is heard
  function sound(k) { if (!want) setTimeout(play, 0); if (!want || ORDER.indexOf(k) < ORDER.indexOf(want)) want = k; }
  const watch = (e, name, yes, no) => { let was = e.classList.contains(name); new MutationObserver(() => { const on = e.classList.contains(name); if (on === was) return; was = on; const k = on ? yes : no; if (k) sound(k); }).observe(e, {attributes: true, attributeFilter: ['class']}); };
  watch(sheet, 'open', 'page', 'shut'); watch(card, 'open', 'page', 'shut'); watch(document.body, 'paging', 'page');
  // the first card asks for the sound to be turned up for the creek, so the creek comes close while it is being read
  { const g = NOOK.guide, step = g && (g.steps || []).find(s => s.sound); if (step) { let near = false; const t = setInterval(() => { const w = el('gdW'); if (w && w.offsetWidth && (w.textContent === step.w || w.textContent === step.old)) { near = true; tryK = 'creek'; tryEnd = performance.now() + 900; } else if (near) clearInterval(t); }, 300); setTimeout(() => clearInterval(t), 180000); } }
  // ---- lists
  let away = -1e9; const openList = () => lists.find(l => !l.hidden);   // away: when a list last closed. The press that closed it must not also be a tap on the garden
  let shown = null; lists.forEach(l => new MutationObserver(() => { const on = !l.hidden; if (on === (shown === l)) return; if (on) { shown = l; l.classList.remove('going'); sound('menu'); return; } shown = openList() || null; away = performance.now(); sound('shut'); if (calm) return; l.classList.add('going'); setTimeout(() => l.classList.remove('going'), 150); }).observe(l, {attributes: true, attributeFilter: ['hidden']}));
  { const was = tapScene; tapScene = (x, y) => { if (performance.now() - away < 600) { away = -1e9; return; } was(x, y); }; }
  // ---- pages. The page keeps its height while it leaves, and grows or shrinks smoothly when one page follows another
  let held = 0, byKey = false; const free = () => { clearTimeout(held); held = 0; sheet.style.height = sheet.style.maxHeight = ''; };
  addEventListener('keydown', () => { byKey = true; }, true); addEventListener('pointerdown', () => { byKey = false; }, true);
  { const was = closePanel; closePanel = () => { if (!panel) return was(); const h = sheet.offsetHeight; was(); if (panel) return; free(); sheet.style.height = h + 'px'; sheet.style.maxHeight = 'none'; held = setTimeout(free, 700); }; el('sheetX').onclick = () => closePanel(); }
  { const was = openPanel; openPanel = (k, q) => { const from = panel, h = from ? sheet.offsetHeight : 0, me = document.activeElement; free(); was(k, q); if (!panel) return;
      if (from && from !== panel && !calm && narrow() && sheet.animate) { const to = sheet.offsetHeight; if (Math.abs(to - h) > 8) sheet.animate(to > h ? [{transform: `translateY(${to - h}px)`}, {transform: 'none'}] : [{height: h + 'px', maxHeight: 'none'}, {height: to + 'px', maxHeight: 'none'}], {duration: 260, easing: 'cubic-bezier(.2,.75,.3,1)'}); }
      if (byKey && (document.activeElement === me || document.activeElement === document.body)) el('sheetX').focus({preventScroll: true}); }; }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !panel && !zoomed && !shown && card.classList.contains('open') && !inMoment()) el('close').click(); });
  const st = document.createElement('style'), P = 'body.paper'; st.textContent = `
${P} .sheet{opacity:1;transition:transform .25s cubic-bezier(.5,.05,.8,.5),visibility 0s .25s}${P} .sheet.open{transform:none;transition:transform .3s cubic-bezier(.2,.75,.3,1),visibility 0s}
${P} .sheet:not(.open){transform:translateX(calc(100% + 40px))}@media (max-width:759px) and (min-height:521px){${P} .sheet:not(.open){transform:translateY(calc(100% + 90px))}}
${P}.paging .sheet{z-index:0}${P}.paging .sheet:not(.open){transition:transform .01s .32s,visibility 0s .33s}
${P} .card:not(.open){visibility:hidden;transition:transform .3s,visibility 0s .3s}
${P} .viewList{transform-origin:50% 0}${P} #viewList{transform-origin:20% 0}${P} #menuList{transform-origin:80% 0}
@media (prefers-reduced-motion:no-preference){${P} .viewList:not([hidden]){animation:noteDown .2s cubic-bezier(.2,.75,.3,1)}${P} .viewList.going[hidden]{display:block!important;pointer-events:none;animation:noteUp .15s ease-in forwards}${P} :is(.viewB,.book,.mom,.viewList button,.tools button,.sheet .act,.gd button,.tourGo button,.card button):active{translate:0 1px}}
@keyframes noteDown{from{opacity:0;transform:translateY(-12px) rotate(-1.5deg)}}@keyframes noteUp{to{opacity:0;transform:translateY(-10px) rotate(-1deg)}}
${P} :is(button,a,summary,label,select){-webkit-tap-highlight-color:transparent}
@media (prefers-reduced-motion:reduce){#momPg.off{transition:opacity .3s linear!important}}`; document.head.append(st);
  const api = {sound, played: [], make}; return api; })();
