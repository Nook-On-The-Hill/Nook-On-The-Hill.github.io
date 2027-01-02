// ===== A guest's own words, in each Nook moment =====
// Partway through a moment, one line from a public Google review comes up and fades again, the way Lisa's does over breakfast. Every line is copied exactly, with a first name only. All of them are in shared/review-stars.json.
// Making a pizza has none: its bench is full of labels the whole way.
// It shows once each time, clear of the moment's own buttons and words, and waits if a card, a book or the camera is open.
const momentQuotes = (() => { const SAID = {
    wake: ['Waking up in the morning to that incredible view was amazing, you feel like you\u2019re nestled up in the treetops.', 'Claire'],
    tea: ['I found myself sitting with a cup of coffee and looking for all the tiny details that I\u2019ve missed.', 'Charlie'],
    bath: ['The peace and quiet from the bathtub with spectacular views of the mountains was something else!', 'Hayley'],
    fire: ['the starry night sky and camp fire', 'Hilo'],
    pond: ['I let my phone battery go flat and switched off for a couple of heavenly days with the birds and the big skies at Gariwerd.', 'Catherine'],
    picnic: ['We were spoilt from the start with lots of wine, cheese and fresh bread from the Bakery that morning.', 'Zach'],
    rainy: ['Even though one day of our weekend was rainy, there was still plenty to enjoy', 'Cameron'],
    binos: ['all the roos, emus and birds just outside the fence line', 'Harley'],
    stars: ['We cooked, read, stargazed, and truly slowed down.', 'Alexandra'],
    skylight: ['stunning views for sunrises, sunsets and stargazing at night', 'Jacinta'],
    build: ['We felt privileged to stay in a home that had been built with so much love', 'Phoebe'] },
    WHO = {wake: () => wakeUp, tea: () => teaWalk, bath: () => bathRun, fire: () => lightFire, pond: () => pondFeet, picnic: () => picnic, binos: () => binos, stars: () => stargazing, skylight: () => skylight, build: () => seeBuilt, rainy: () => rainyDay},
    AT = {wake: 24, tea: 9, bath: 9, build: 12, pond: 24, picnic: 31, rainy: 26}, HOLD = 11500   // where a moment says something of its own, the guest speaks after it
  ;
  const run = k => { try { const m = WHO[k](), r = k === 'bath' ? m : k === 'binos' ? m && m.up : m && m.run; return r && !r.ending && !r.shut ? r : null; } catch (e) { return null; } }, which = () => Object.keys(WHO).find(run);
  const q = document.createElement('p'); q.id = 'momQ'; q.setAttribute('aria-live', 'polite'); document.body.append(q);
  const css = document.createElement('style'); css.textContent = `#momQ{position:fixed;z-index:20;left:50%;width:min(560px,calc(100vw - 48px));transform:translateX(-50%);margin:0;padding:20px 28px;box-sizing:border-box;text-align:center;text-wrap:balance;color:#FFF6E4;font:400 clamp(20px,5.2vw,27px)/1.35 var(--pen,"Iowan Old Style"),Palatino,Georgia,serif;text-shadow:0 1px 3px rgba(8,20,34,.6),0 1px 16px rgba(8,20,34,.9);background:radial-gradient(closest-side,rgba(24,34,44,.5),rgba(24,34,44,.34) 55%,transparent);opacity:0;visibility:hidden;pointer-events:none;transition:opacity 1.4s,visibility 1.4s}#momQ.on{opacity:1;visibility:visible}#momQ small{display:block;margin-top:6px;font-size:17px}@media(max-height:500px){#momQ{width:min(640px,calc(100vw - 260px));font-size:19px;padding:12px 30px}#momQ small{margin-top:2px;font-size:15px}}@media(prefers-reduced-motion:reduce){#momQ{transition:none}}`; document.head.append(css);
  let on = null, since = 0, done = false, t1 = 0, tick = 0;
  // the clear stretch of the screen: under the top buttons, above whatever the moment keeps along the bottom
  const room = () => { let top = 74, foot = innerHeight - 12; document.querySelectorAll('body > *').forEach(o => { if (o === q || o.tagName === 'CANVAS' || o.tagName === 'SCRIPT' || o.tagName === 'STYLE') return; [o, ...o.querySelectorAll('button,p,input,b,h2,h3')].forEach(e => { if (e.id === 'momQ' || !e.offsetWidth || (e.children.length && e !== o) && e.tagName !== 'BUTTON') return; const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.height > innerHeight * .4 || r.width < 8 || s.visibility === 'hidden' || +s.opacity < .05 || (e === o && !e.textContent.trim())) return; if (r.top > innerHeight * .5) foot = Math.min(foot, r.top); else if (r.bottom > 0) top = Math.max(top, r.bottom); }); }); return [top, foot]; };
  const busy = () => document.hidden || (typeof quietSlips !== 'undefined' && !!quietSlips.up) || panelOpen() || card.classList.contains('open') || document.body.classList.contains('reading') || document.body.classList.contains('paging') || (typeof instantCamera !== 'undefined' && (instantCamera.on || instantCamera.reading));
  function show() { const [w, by] = SAID[on]; q.textContent = '\u201c' + w + '\u201d'; const s = document.createElement('small'); s.textContent = by; q.append(s); const [top, foot] = room(); if (foot - top < q.offsetHeight) return false; q.classList.add('on');   /* quiet-slips.js seats it near the bottom */ clearTimeout(t1); t1 = setTimeout(hide, HOLD); return true; }
  function hide() { clearTimeout(t1); q.classList.remove('on'); }
  // looked at twice a second, and only while a moment is on
  function look() { const k = which(); if (k !== on) { hide(); on = k || null; since = 0; done = false; } if (!on) { clearInterval(tick); tick = 0; return; } if (busy()) { hide(); return; } since += .5; if (!done && since >= (AT[on] || 7)) done = show() || since > 90; }
  const wake = () => { if (!tick && !document.hidden) tick = setInterval(look, 500); }; let c = 0; new MutationObserver(() => { clearTimeout(c); c = setTimeout(() => { if (which()) wake(); }, 400); }).observe(document.body, {attributes: true, attributeFilter: ['class']});
  return {SAID, get on() { return on; }, get shown() { return q.classList.contains('on'); }, room}; })();
