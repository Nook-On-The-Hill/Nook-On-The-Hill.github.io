// ---------- Fly up to one thing in the house or garden and show its card ----------
let ear = null;   // the microphone, only used by the guest guide
ITEMS.forEach(q => { if (q.at) q.p = q.at(); });
const byKey = k => ITEMS.find(q => q.k === k), pin = document.createElement('div'); pin.className = 'pin'; pin.setAttribute('aria-hidden', 'true'); dots.appendChild(pin);
let pendItem = null, asked = '';
// ----- Fly to a thing -----
function goItem(q) { closePanel(); if (!q.p) { openAnswer(q); return; } controls.autoRotate = false; openSpot(-1); if (mode === 'night') setMode('day'); if (zoomed) leaveBird(); pendItem = q; }
function guestTick() { if (pendItem && !fly && !zoomed) { const q = pendItem; if (view !== q.v) { setView(q.v); return; } pendItem = null; showItem(q); }
  const on = zoomed && zoomed.item; pin.style.display = on ? 'block' : 'none'; if (on) { const s = V3(...on.p).project(camera); pin.style.transform = 'translate(' + ((s.x + 1) / 2 * stage.clientWidth).toFixed(1) + 'px,' + ((1 - s.y) / 2 * stage.clientHeight).toFixed(1) + 'px)'; } }
function itemView(q) { const a = q.az * Math.PI / 180, e = q.el * Math.PI / 180, d = q.d * (stage.clientWidth < stage.clientHeight ? 1.12 : 1), t = V3(...q.p); return {t, d, p: V3(t.x + Math.sin(a) * Math.cos(e) * d, t.y + Math.sin(e) * d, t.z + Math.cos(a) * Math.cos(e) * d)}; }
function showItem(q) { const s = itemView(q); goClose(null, s.p, s.t, s.d, q.v === 'out' ? 0.2 : 0.06); zoomed.item = q; fillItem(q); el('back').focus({preventScroll: true}); }
function openAnswer(q) { openSpot(-1); fillItem(q); }
function fillItem(q) { card.classList.remove('bird'); card.classList.add('item'); el('cSci').hidden = true; el('cTitle').textContent = q.t; el('cText').textContent = q.w; const box = el('cItem'); box.innerHTML = ''; if (q.how) put2(box, '<ol>' + q.how.map(h => '<li>' + h + '</li>').join('') + '</ol>'); if (q.say) put2(box, '<p>' + q.say + '</p>'); if (q.link) put2(box, '<p><a href="' + q.link[1] + '" target="_blank" rel="noopener">' + q.link[0] + '</a></p>'); if (q.k === 'defib') put2(box, '<p><a class="call" href="tel:000">Call 000</a></p>'); if (TESTING && q.chk) put2(box, '<p class="chk"><b>Benj to confirm:</b> ' + q.chk + '</p>'); card.classList.add('open'); card.scrollTop = 0; el('hint').style.display = 'none'; }
{ const was = fillCard; fillCard = b => { card.classList.remove('item'); was(b); }; const spot = openSpot; openSpot = i => { if (i >= 0) card.classList.remove('item'); spot(i); }; const tap = tapScene; tapScene = (x, y) => { if (!(zoomed && zoomed.item)) tap(x, y); }; }
// Tonight's sky, under the weather
{ const was = weatherPanel; PANELS.weather[1] = to => { was(to); const age = moonAge(new Date()), lit = Math.round((1 - Math.cos(age / 29.530588853 * 2 * Math.PI)) * 50), st = sunTimes(new Date()); put2(to, '<h3>Tonight\u2019s sky</h3>'); put2(to, '<div class="now">' + moonPic(age) + '<div><b>' + moonWord(age) + ', ' + lit + '% lit</b><small>' + (lit < 35 ? 'Dark skies, good for the Milky Way.' : lit > 80 ? 'Bright enough to walk by.' : 'Some moonlight, still plenty of stars.') + ' Sunset ' + st.dn + ', sunrise about ' + st.up + '.</small></div></div>'); }; }
