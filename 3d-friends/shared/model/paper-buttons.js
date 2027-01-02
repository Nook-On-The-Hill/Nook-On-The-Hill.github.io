// ===== handmade buttons =====
// A button floating over the view is a little scrap of torn paper. A button that sits on a page is drawn there in ink, and the main one is solid ink with a sprig of wattle.
// Every shape is drawn here once as a stretchy picture frame, so any button of any width can wear it. The emergency button and Call 000 stay solid red.
{ const {GRAIN} = paper; let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, uri = (w, h, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${b}</svg>`)}")`;
  // points round a rounded box. rough: how far they wander
  const ring = (w, h, rough, step, inset, r) => { const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset, a = [], sides = [[x0 + r, y0, x1 - r, y0, 0, -1], [x1 - r, y0 + r, -Math.PI / 2], [x1, y0 + r, x1, y1 - r, 1, 0], [x1 - r, y1 - r, 0], [x1 - r, y1, x0 + r, y1, 0, 1], [x0 + r, y1 - r, Math.PI / 2], [x0, y1 - r, x0, y0 + r, -1, 0], [x0 + r, y0 + r, Math.PI]];
    sides.forEach(s => { if (s.length === 6) { const l = Math.hypot(s[2] - s[0], s[3] - s[1]), n = Math.max(1, Math.round(l / step)); for (let i = 0; i < n; i++) { const o = (R() - 0.5) * rough; a.push([s[0] + (s[2] - s[0]) * i / n + s[4] * o, s[1] + (s[3] - s[1]) * i / n + s[5] * o]); } } else { const n = Math.max(2, Math.round(r * 1.57 / step)); for (let i = 0; i < n; i++) { const t = s[2] + Math.PI / 2 * i / n, q = r + (R() - 0.5) * rough; a.push([s[0] + Math.cos(t) * q, s[1] + Math.sin(t) * q]); } } }); return a; };
  const f = v => v.toFixed(1), jag = p => 'M' + p.map(q => q.map(f).join(' ')).join('L') + 'Z', mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // a pen line runs a little past where it began, as a hand would
  const hand = p => { const n = p.length; let s = 'M' + mid(p[0], p[1]).map(f).join(' '); for (let i = 1; i <= n + 1; i++) s += `Q${p[i % n].map(f).join(' ')} ${mid(p[i % n], p[(i + 1) % n]).map(f).join(' ')}`; return s; };
  const speck = '<filter id="s" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .28 0 0 0 0 .15 0 0 0 .3 -.06"/></filter>';
  const X = c => `<g stroke="${c}" stroke-linecap="round" fill="none"><path d="M5 5.600Q12 11.500 19.400 18.600M18.800 4.800Q12.500 12 5.400 19.200" stroke-width="1.500"/><path d="M5.800 5Q13 12.500 18.600 19.200M19.400 5.600Q11.500 12.500 4.800 18.400" stroke-width="1" opacity=".6"/></g>`;
  const scrap = (w, h, c, r, on = '') => { const p = jag(ring(w, h, 3.4, 3.3, 3, r)), q = jag(ring(w, h, 2.2, 3.3, 4.7, r - 2)); return uri(w, h, `<defs>${speck}<clipPath id="c"><path d="${p}"/></clipPath></defs><path d="${p}" fill="#fffaf0"/><path d="${q}" fill="${c}"/><g clip-path="url(#c)"><rect width="${w}" height="${h}" filter="url(#s)"/></g>${on && `<g transform="translate(12.500 12.500) scale(.96)">${on}</g>`}`); };
  const pencil = (w, h, line, shade, r) => { let fill = ''; if (shade) { const [c, o] = shade; for (let x = -h; x < w; x += 2.5) fill += `<path d="M${f(x + R() * 2)} ${f(h - 4 - R() * 2)}Q${f(x + h * 0.5 + R() * 2)} ${f(h * 0.5)} ${f(x + h * 0.86 + R() * 3)} ${f(4 + R() * 2)}" stroke="${c}" stroke-width="${f(1.7 + R() * 1.1)}" opacity="${(o * (0.75 + R() * 0.5)).toFixed(2)}" fill="none" stroke-linecap="round"/>`; }
    return uri(w, h, `<defs><clipPath id="c"><path d="${jag(ring(w, h, 0.8, 6, 4, r))}"/></clipPath></defs><g><g clip-path="url(#c)">${fill}</g>${line && `<path d="${hand(ring(w, h, 1.3, w > 60 ? 13 : 7, 3.6, r))}" stroke="${line}" stroke-width="1.200" fill="none" stroke-linecap="round"/><path d="${hand(ring(w, h, w > 60 ? 2.2 : 1.6, w > 60 ? 17 : 9, 4.2, r))}" stroke="${line}" stroke-width=".6" opacity=".7" fill="none" stroke-linecap="round"/>`}</g>`); };
  const cross = c => uri(24, 24, `${X(c)}`);
  const rule = (c, w = 1.8) => { let d = 'M0 6', e = 'M0 6.500'; for (let x = 20; x <= 300; x += 20) { d += `L${x} ${f(6 + (R() - 0.5) * 1.2)}`; e += `L${x} ${f(6 + (R() - 0.5) * 2)}`; } return uri(300, 12, `<g stroke="${c}" fill="none"><path d="${d}" stroke-width="${w}"/><path d="${e}" stroke-width="1" opacity=".6"/></g>`); };
  let puff = ''; for (let i = 0; i < 80; i++) { const a = R() * 6.283, q = Math.sqrt(R()) * 12.6; puff += `<circle cx="${f(16 + Math.cos(a) * q)}" cy="${f(16 + Math.sin(a) * q)}" r="1.900" fill="${['#F2C230', '#DFA31C', '#FFDD66'][i % 3]}"/>`; } const WATTLE = uri(32, 32, `<circle cx="16" cy="16" r="13" fill="#DFA31C"/>${puff}`), BUD = uri(32, 32, `<circle cx="16" cy="16" r="12" fill="#A9B58C"/>${puff.replace(/#F2C230/g, '#B9C59C').replace(/#DFA31C/g, '#94A277').replace(/#FFDD66/g, '#D3DBB6')}`);   // in flower when on, a green bud when off
  const G = '#1c1a18', CH = '#fbeed6', OCH = '#1c1a18', P = 'body.paper ', all = (list, end = '') => list.split(',').map(s => P + s.trim() + end).join(',');
  const tint = (w, h, c, r) => `background:${pencil(w, h, '', c, r)} center/100% 100% no-repeat border-box!important`;   // shading is one whole picture, since Safari shows the joins in a frame
  const frame = (img, s, out) => `border-image:${img} ${s} fill/${s}px/${out}px stretch!important`;
  const SMALL = '.snd,.play,.safe,.tools .round,.tourX', LONG = '.exit,#tryX,.viewB,.above,.back,.askPill,.book:not(#tourBook),#wakeX,#tryX,#bathX,#fireX,#cupX,#pondX,#picX,#shwX,#cupP button,#cupG,#fireS,.hint,.nowB,.shareMsg,.bnBtn', DRAW = '.gdGo button:not(#gdSkip),.tourGo button,.sheet .act,.gd .act,.card #hear,#runB,#tryB,#wakeB,#fireB,#cupB,#binoB,.visit,.hkGo button', MAIN = '.gdGo #gdTour:not(#gdSkip),.gdGo #gdNext:not(#gdSkip),#tourNext,#tourBook,.sheet .act:not(.alt),.card #hear,#runB,#tryB,#wakeB,#fireB,#cupB,#binoB,.visit,.hkGo .nx', BOX = '.sheet .birdList button,.sheet .ask';
  const S = {cream: '#FBF3E1', red: '#B3261E'}, sm = c => scrap(48, 48, c, 15), lg = c => scrap(168, 50, c, 15);
  // solid ink, with a sprig of wattle tucked over the corner. Two plain bars behind the frame hide the joins Safari would show
  const blot = c => { const p = ring(180, 48, 1.4, 9, 3.6, 16); return uri(180, 48, `<path d="${hand(p)}Z" fill="${c}"/><path d="${hand(ring(180, 48, 2, 15, 3.4, 16))}" fill="none" stroke="${c}" stroke-width="1"/>`); };
  const solid = c => `background:linear-gradient(${c},${c}) center/calc(100% - 36px) calc(100% - 9px) no-repeat border-box,linear-gradient(${c},${c}) center/calc(100% - 9px) calc(100% - 38px) no-repeat border-box!important;${frame(blot(c), 20, 1)}`;
  const SPRIG = (() => { const L = (x, y, a, c, l = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${l})"><path d="M0 0Q7 -5.500 17 0Q7 4.500 0 0Z" fill="${c}" stroke="#fbf1dc" stroke-width=".9"/><path d="M0 0Q7 -5.500 17 0Q7 4.500 0 0Z" fill="none" stroke="#2c3a20" stroke-width=".5"/><path d="M2 0H13" stroke="#2c3a20" stroke-width=".5" opacity=".7"/></g>`, B = (x, y, r) => { let t = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; t += `M${f(x + Math.cos(a) * r * .8)} ${f(y + Math.sin(a) * r * .8)}L${f(x + Math.cos(a) * r * 1.16)} ${f(y + Math.sin(a) * r * 1.16)}`; } return `<circle cx="${x}" cy="${y}" r="${r}" fill="#F0B92F"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .4}" fill="#FBDD78"/><path d="${t}" stroke="#A8700F" stroke-width=".6"/>`; }; return uri(48, 42, `<g transform="translate(28 16)"><path d="M-19 -5Q-3 -5 9 13" fill="none" stroke="#5b7043" stroke-width="1.200"/>${L(-15, -5, 176, '#9DB183', .8)}${L(-9, -5, -128, '#7F9767', .75)}${L(4, 3, -32, '#9DB183', .8)}${L(9, 12, 78, '#7F9767', .85)}${B(-10, -3, 4.6)}${B(-1, -3.5, 5)}${B(5, 4, 4.8)}${B(-4, 4, 4)}</g>`); })();
  // a small arrow, as a pen would make it
  const arrow = (c, left) => uri(24, 24, `<g ${left ? 'transform="matrix(-1 0 0 1 24 0)"' : ''} stroke="${c}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M3.500 12.600Q11 11.200 20 12"/><path d="M13.600 5.800Q16.600 9.800 20.400 12Q16.400 14 14 18.400"/></g>`);
  // hatching for the bars in a chart, and the heavier frame a box gets while you type in it
  const hatch = (() => { let d = ''; for (let i = -24; i < 24; i += 4) d += `M${f(i + R())} ${f(24.500 + R())}L${f(i + 24 + R())} ${f(-0.500 - R())}`; return uri(24, 24, `<path d="${d}" stroke="${G}" stroke-width="1" opacity=".55" fill="none"/>`); })();
  const heavy = uri(180, 64, [2.4, 1.6, 1].map((w, i) => `<path d="${hand(ring(180, 64, 1.4 + i * 0.5, 14, 3.4 + i * 0.7, 8))}" stroke="${G}" stroke-width="${w}" opacity="${1 - i * 0.2}" fill="none" stroke-linecap="round"/>`).join(''));
  const HALO = 'filter:drop-shadow(0 0 1px #fffaf0) drop-shadow(0 0 1.500px #fffaf0) drop-shadow(0 2px 3px rgba(60,38,20,.36))!important';
  const css = `
/* where you are with the keyboard: a loose ink line, with a pale edge when it sits over the view */
${P}:is(a,button,select,input:not(#askIn),[tabindex]):focus-visible,${P}.switch input:focus-visible+i{outline:2.200px solid var(--fo,var(--ink,#1c1a18))!important;outline-offset:3px!important;border-radius:19px 14px 21px 13px/14px 20px 13px 18px}
${P}:is(.viewList button,.thing,.bar,.mom):focus-visible{outline-offset:-2px!important}${P}.big,.glassing{--fo:#fbeed6}
${all(SMALL + ',' + LONG + ',.dot,.birdtag,.askPill button', ':focus-visible')}{${HALO}}
${P}.sheet .ask:focus-within{outline:0;${frame(heavy, 14, 2)}}
${all(SMALL + ',' + LONG)}{background:none!important;border:1px solid transparent!important;border-radius:14px;box-shadow:none!important;color:#1c1a18!important;filter:drop-shadow(0 2px 3px rgba(60,38,20,.36))}
${all(SMALL)}{${frame(sm(S.cream), 16, 4)}}${all(LONG)}{${frame(lg(S.cream), 18, 4)}}
${P}.exit{${frame(sm(S.cream), 16, 4)}}${P}.play:not(.share){rotate:-3deg}${P}.play.tourB{rotate:2.4deg}${P}.snd{rotate:2deg}${P}.safe{rotate:-1.6deg}${P}#birdB{rotate:-2.6deg}${P}#skyB{rotate:2.8deg}${P}.tools .share{rotate:-2deg}
${P}.safe{${frame(sm(S.red), 16, 4)};color:#fff!important}${P}.tools .round[aria-expanded=true],${P}#momB[aria-expanded=true]{${frame(sm(G), 16, 4)};color:#fbf1dc!important}
${P}.book:not(#tourBook){${frame(sm('#A04E24'), 16, 4)};color:#fff!important}
${P}.askPill{overflow:visible}${P}.askPill button{background:none!important;color:inherit!important}${P}.askPill #findB[aria-expanded=true]{text-decoration:underline;text-decoration-thickness:1.500px;text-underline-offset:5px}
${P}.rated{background:${lg(S.cream)} center/100% 100% no-repeat;border-radius:0}
${all('.exit,.viewB,.above,.back,.book,.tools .round b,#wakeX,#bathX,#fireX,#cupX,#pondX,#picX,#shwX,#cupP button,#cupG,#fireS,.gdGo button,.tourGo button,.sheet .act,.gd .act,.card #hear,#runB,#tryB,#wakeB,#fireB,#cupB,#binoB,.visit,.bnBtn')}{font-family:var(--tilt);letter-spacing:0}
${P}.exit{font-size:16px;text-transform:lowercase}${all('.viewB,.above,.back,.book')}{font-size:16px}${all('.gdGo button,.tourGo button,.card #hear,#runB,#tryB,#wakeB,#fireB,#cupB,#binoB,#wakeX,#bathX,#fireX,#cupX,#pondX,#picX,#shwX,#cupP button,#cupG')}{font-size:18px}${all('.sheet .act,.gd .act,.visit,#fireS')}{font-size:16px}${P}.tools .round b{font-size:18px;padding-left:3px}
@media (max-width:420px){${all('.viewB,.above')}{font-size:15px}${P}.exit{font-size:15px}}@media (max-width:389px){${all('.viewB,.above,.book')}{font-size:14px}${P}.exit{font-size:14px}}
/* drawn on the page in ink */
${all(DRAW)}{background:none!important;border:1px solid transparent!important;border-radius:12px;box-shadow:none!important;color:var(--ink,#1c1a18)!important;${frame(pencil(180, 48, G, null, 15), 20, 1)}}
${all(MAIN)}{${solid(G)};color:#fbf1dc!important;position:relative!important;inset:auto!important;overflow:visible!important}
${all(MAIN, '::after')}{content:"";position:absolute;right:-13px;top:-15px;width:42px;height:37px;background:${SPRIG} center/100% 100% no-repeat;pointer-events:none}
${all('.gdGo #gdNext,#tourNext,#tourBook,.visit', '::after')}{right:-11px;top:-12px;width:33px;height:29px}
${P}.gdGo #gdSkip{color:var(--ink2,#4a423b)}${P}.tourGo button:disabled{opacity:.35}
${P}.sheet .act.alt[disabled]{opacity:.55}
${P}.back span{display:inline-block;width:19px;height:19px;margin:-3px 3px 0 -2px;vertical-align:middle;font-size:0;background:${arrow(G, true)} center/100% no-repeat}
${P}.card .mbar .mgo{font-size:0;background:${arrow(G, false)} center/21px 21px no-repeat;border:1px solid transparent;border-radius:12px;color:var(--ink,#1c1a18);${frame(pencil(48, 48, G, null, 18), 18, 1)}}
${all(BOX)}{background:none;border:1px solid transparent!important;box-shadow:none;border-radius:8px;${frame(pencil(180, 64, '#4a423b', null, 7), 14, 1)}}
${P}.paper.night .tourGo button,${P.trim()}.night .tourGo button{${frame(pencil(180, 48, CH, null, 15), 20, 1)}}${P.trim()}.night .tourGo #tourNext,${P.trim()}.night .tourGo #tourBook{${solid(CH)};color:#1c1a18!important}
${P}.card .mbar .mgo:first-child{background-image:${arrow(G, true)}}${P}#cItem .maker .has{color:var(--ink2,#4a423b)}
/* the bird tags: little scraps too */
${P}.birdtag{height:28px;padding:0 12px 0 9px;border-radius:0;box-shadow:none;color:${G};font-size:14px;background:${lg(S.cream)} center/100% 100% no-repeat;will-change:transform}
@media (max-width:759px){${P}.birdtag{width:32px;height:32px;padding:0;background-image:${sm(S.cream)}}${P}.birdtag svg{width:17px;height:17px}${P}.birdtag.named{width:auto;height:24px;padding:0 8px;font-size:12px;background-image:${lg(S.cream)}}}
/* charts: ink hatching, with a wash of wattle on the one that matters */
${P}.bar i{border:1.200px solid ${G};border-bottom:0;border-radius:4px 2px 0 0/2px 5px 0 0;background:${hatch} 0 100%/24px 24px}${P}.bar.hi i{background:#F0B92F}${P}.bar.at i{background:${G}}${P}.bar{color:var(--ink2,#4a423b)}
${P}.hours i{border-radius:0;background:${hatch} 0 100%/24px 24px,rgba(28,26,24,.16)}${P}.hours i.peak{background:#F0B92F!important;outline:1.200px solid ${G}}
/* the safety steps: an ink box, and Call 000 as solid as ever */
${P}.sos{background:none;border:1px solid transparent;border-radius:0;padding:16px;${frame(pencil(180, 64, G, null, 7), 14, 1)}}
${P}a.call{border:1px solid transparent;border-radius:0;${solid(S.red)}}
${P}.tour.end .tourRated{white-space:nowrap}${P.trim()}.night .tourRated svg{fill:#F0B92F}
/* crosses */
${all('.tourX')}{font-size:0!important;border-image-source:${scrap(48, 48, S.cream, 15, X(G))}!important}
${P}.dayBar{grid-template-columns:46px minmax(0,1fr) auto}${P}.dayBar #dayX{width:auto;padding:0 10px;font-size:18px}
${all('.card #close,#sheetX')}{font-size:0!important;background:${cross(G)} center/22px 22px no-repeat!important}
/* the time bar, the sliders and the switch */
${P}.dayBar #dayGo{background:none;color:${G};border:1px solid transparent;border-radius:14px;rotate:-2deg;filter:drop-shadow(0 2px 3px rgba(60,38,20,.36));${frame(sm(S.cream), 16, 2)}}
${P}.dayBar input::-webkit-slider-runnable-track{height:8px;border-radius:0;background:${rule(OCH, 3)} 0 50%/var(--v,0%) 12px no-repeat,${rule(G)} 0 50%/100% 12px no-repeat}${P}.dayBar input::-moz-range-track{height:8px;border-radius:0;background:${rule(G)} 0 50%/100% 12px no-repeat}
${P}.dayBar input::-webkit-slider-thumb{width:28px;height:28px;margin-top:-10px;border:0;border-radius:0;box-shadow:none;background:${WATTLE} center/100% no-repeat}${P}.dayBar input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:0;box-shadow:none;background:${WATTLE} center/100% no-repeat}
${P}.switch i{height:30px;width:56px;box-sizing:border-box;border:1px solid transparent;border-radius:0;background:none;${frame(pencil(56, 30, G, null, 11), 12, 0)}}${P}.switch input:checked+i{${tint(56, 30, ['#6f8a4c', 0.5], 11)}}${P}.switch i::after{left:0;top:0;width:28px;height:28px;border-radius:0;background:${BUD} center/100% no-repeat}${P}.switch input:checked+i::after{transform:translateX(26px);background:${WATTLE} center/100% no-repeat}
${P}.tourGo i{height:8px;border-radius:0;background:${rule(OCH, 3)} 0 50%/var(--v,0%) 12px no-repeat,${rule('#8d8175', 1.1)} 0 50%/100% 12px no-repeat!important;position:relative}${P}.tourGo i::after{content:"";position:absolute;left:calc(var(--v,0%) - 9px);top:-5px;width:18px;height:18px;background:${WATTLE} center/100% no-repeat}${P.trim()}.night .tourGo i{background:${rule(CH, 2.4)} 0 50%/var(--v,0%) 12px no-repeat,${rule('#a99fb4', 1.1)} 0 50%/100% 12px no-repeat!important}
@media (hover:hover){${all(SMALL + ',' + LONG + ',' + DRAW, ':hover')}{filter:drop-shadow(0 2px 3px rgba(60,38,20,.36)) brightness(1.04)}${all(DRAW, ':hover')}{filter:brightness(.82)}}`;
  // one solid ink button to a card. The first stays as it is and any others are drawn in outline
  const ONE = `${P}.card .also:not(#x):not(#y)`, extra = `
${ONE}{background:none!important;color:var(--ink,#1c1a18)!important;${frame(pencil(180, 48, G, null, 15), 20, 1)}}${ONE}::after{display:none!important}
${P}:is(#awPrev,#awNext){font-size:0;border:1px solid transparent;background:${arrow(G, false)} center/21px 21px no-repeat;${frame(pencil(48, 48, G, null, 18), 18, 1)}}${P}#awPrev{background-image:${arrow(G, true)}}`;
  { const solids = MAIN.split(',').map(s => s.trim()).filter(s => /^(#|\.visit|\.card)/.test(s) && !/^#tour/.test(s)).map(s => s.replace('.card ', '')).join(','), one = () => { if (card.classList.contains('open')) [...card.querySelectorAll(solids)].filter(b => b.offsetWidth).forEach((b, i) => { if (b.classList.contains('also') !== i > 0) b.classList.toggle('also', i > 0); }); };
    const see = new MutationObserver(one); see.observe(card, {attributes: true, attributeFilter: ['class']}); see.observe(el('cItem'), {childList: true}); }
  const st = document.createElement('style'); st.textContent = css + extra; document.head.append(st); }
