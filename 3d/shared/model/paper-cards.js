// ===== field notebook cards =====
// Torn paper cards with a native plant or animal from the area on each tour stop. All drawn here, so there is nothing extra to load.
const paper = (() => {
  // tour stop: drawing, common name, scientific name
  const NATIVE = {gum: ['Gum blossom', 'Eucalyptus', () => plants('gum')], wattle: ['Golden wattle', 'Acacia pycnantha', () => plants('wattle')], banksia: ['Desert banksia', 'Banksia ornata', () => plants('banksia')], thrypt: ['Grampians thryptomene', 'Thryptomene calycina', () => plants('thrypt')], correa: ['Common correa', 'Correa reflexa', () => plants('correa')], glider: ['Sugar glider', 'Petaurus notatus', () => plants('glider')], wren: ['Superb fairywren', 'Malurus cyaneus', () => plants('wren')], roo: ['Eastern grey kangaroo', 'Macropus giganteus', () => plants('roo')],
    frogmouth: ['Tawny frogmouth', 'Podargus strigoides', () => plants('frogmouth')]};
  const ORDER = ['glider', 'thrypt', 'correa', 'banksia', 'wattle', 'gum', 'wren', 'roo', 'frogmouth'], DOTS = {'Loft bed': 'glider', 'Outdoor bath': 'frogmouth', 'Kitchen': 'thrypt'}, made = {};
  // each drawing is measured once, so it always fills its space
  function art(k) { if (made[k]) return made[k]; const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.style.cssText = 'position:fixed;left:-999px;top:0;width:10px;height:10px'; s.innerHTML = '<g>' + NATIVE[k][2]() + '</g>'; document.body.appendChild(s); const b = s.firstChild.getBBox(), h = s.innerHTML; s.remove(); return made[k] = `<svg viewBox="${[b.x - 3, b.y - 3, b.width + 6, b.height + 6].map(v => v.toFixed(0)).join(' ')}" aria-hidden="true">${h}</svg>`; }
  // a drawing can be on two cards at once, so each copy gets its own names inside. Just the drawing: the plant and animal names live in the Nature guide (Benj, 2 Jan 2027)
  let copy = 0; const label = k => { const n = ++copy; return `${paper.art(k).replace(/(id="|url\(#)(\w+)/g, `$1$2x${n}`)}`; };
  // ---- the torn edge: one wandering line, the same every visit
  const tear = (seed, up) => { let s = seed, y = 9, p = ''; const r = () => (s = s * 16807 % 2147483647) / 2147483647, W = 900; for (let x = 0; x <= W; x += 3 + r() * 6) { y += (r() - 0.5) * 4.2 + (9 - y) * 0.12; if (r() < 0.035) y += (r() - 0.5) * 9; y = Math.min(Math.max(y, 1), 17); p += `L${x.toFixed(1)} ${(up ? y : 20 - y).toFixed(1)}`; } const e = up ? 20 : 0; return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} 20' preserveAspectRatio='none'><path d='M0 ${e}${p}L${W} 9L${W} ${e}Z'/></svg>`)}")`; };
  const T1 = tear(4711, true), T2 = tear(911, true), B1 = tear(77, false), B2 = tear(1234, false);
  const GRAIN = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .32 0 0 0 0 .18 0 0 0 .17 -.03'/></filter><rect width='220' height='220' filter='url(#g)'/></svg>")}")`;
  const css = `
.paper{--pg:#FBF3E1;--pg2:#F6EAD0;--ink:#1c1a18;--ink2:#4a423b;--rule:#c49a70;--tilt:"Iowan Old Style","Palatino Nova",Palatino,"Palatino Linotype","Book Antiqua",Georgia,serif}
.paper .tour,.paper .card,.paper .sheet{color:var(--ink);background:${GRAIN},linear-gradient(var(--pg),var(--pg2))}
.paper.night .tour{--pg:#3a3150;--pg2:#2c2542;--ink:#f9ead0;--ink2:#dccbb4;--rule:#8d7a9c}
.paper .tour h2,.paper .card h2,.paper .sheetTop h2{font-family:var(--tilt);font-style:italic;font-weight:600;letter-spacing:0;text-transform:none;color:var(--ink)}
/* dot cards and side panels: torn along the top */
.paper .card,.paper .sheet{border-radius:0 0 14px 14px;box-shadow:none;-webkit-mask:${T1} 0 0/100% 18px no-repeat,linear-gradient(#000,#000) 0 17px/100% calc(100% - 17px) no-repeat;mask:${T1} 0 0/100% 18px no-repeat,linear-gradient(#000,#000) 0 17px/100% calc(100% - 17px) no-repeat}
.paper .card{padding-top:28px}.paper .card h2,.paper .card.item h2{font-size:23px;line-height:1.15;margin-bottom:8px}.paper .card #close{top:16px;color:var(--ink)}
.paper .sheetTop{padding-top:18px;background:var(--pg)}.paper .sheetTop h2{font-size:22px}.paper .card .by{color:var(--ink2)}
.paper .card .shot{border-radius:3px;border:5px solid #fffdf6;box-shadow:0 1px 5px rgba(70,45,20,.3);box-sizing:border-box}
.native{text-align:center;color:var(--ink);font-family:var(--tilt);font-style:italic;pointer-events:none}.native svg{display:block;margin:0 auto 4px;overflow:visible}.native b{display:block;font-size:14px;line-height:1.12;font-weight:600}.native i{display:block;font-size:12px;line-height:1.3;color:var(--ink2,#4a423b)}
/* the plate number, written small above the names */
.native small{display:block;font-size:12.5px;line-height:1.2;margin-bottom:2px;color:var(--ink2,#4a423b)}
#cNat{display:none}.paper .card:not(.bird):not(.item) #cNat.in{display:block;float:right;width:112px;margin:2px 0 4px 12px}#cNat svg{width:104px;height:88px}
.paper .card:not(.bird):not(.item) #shot{clear:both}
/* the tour card */
#tNat{display:none;position:relative;z-index:1}.paper .tour{box-shadow:none;border-radius:0;transition:background-color .6s}
.paper .tour::before,.paper .tour::after{content:"";position:absolute;left:0;right:0;height:19px;pointer-events:none;background:${GRAIN},var(--pg);-webkit-mask:${T2} 0 0/100% 100% no-repeat;mask:${T2} 0 0/100% 100% no-repeat}
.paper .tour::before{bottom:calc(100% - 1px)}.paper .tour::after{top:calc(100% - 1px);background:${GRAIN},var(--pg2);-webkit-mask-image:${B1};mask-image:${B1}}
.paper .tourSay small,.paper .tourSay .by{color:var(--ink2)}.paper .tourSay h2{font-size:24px;line-height:1.12;margin:2px 0 6px}
.paper .tour .tourPic{border:5px solid #fffdf6;border-radius:3px;box-shadow:0 1px 5px rgba(70,45,20,.35);transform:rotate(-1.6deg)}
.paper .tourGo button,.paper .tourGo .book{border-radius:255px 215px 240px 225px/225px 250px 215px 245px}.paper .tourGo button{border:1.5px solid var(--rule);color:var(--ink)}.paper .tourGo #tourNext{border-color:var(--main);color:#fff}
.paper.night .tourGo i{background:linear-gradient(to right,#e08a4c var(--v,0%),rgba(249,234,208,.25) var(--v,0%))}
.paper .tour:not(.moving) #tNat{display:block;animation:tourIn .45s ease-out}
@media (min-width:620px) and (min-height:521px){.paper .tour{bottom:30px;width:min(720px,calc(100vw - 24px));grid-template-columns:168px minmax(0,1fr) 132px;padding:12px 20px 10px 18px}.paper .tour.moving{grid-template-columns:minmax(0,1fr)}.paper .tour.nopic{grid-template-columns:minmax(0,1fr) 132px}.paper #tNat{grid-row:1/3;grid-column:3;margin-top:-34px;padding-top:0}.paper .tour.nopic #tNat{grid-column:2}#tNat svg{width:132px;height:124px}.paper .tourX{top:-58px;right:4px;background:var(--pg);border-radius:50%}}
@media (max-width:619px) and (min-height:521px){.paper .tour{left:0;right:0;bottom:0;width:auto;transform:none;grid-template-columns:minmax(0,1fr) 116px;gap:0 14px;padding:10px 20px calc(16px + env(safe-area-inset-bottom,0px))}.paper .tour::after{display:none}.paper .tour.moving{grid-template-columns:minmax(0,1fr)}
.paper .tour .tourSay{grid-column:1;grid-row:1/3;min-height:0}.paper .tour #tNat{grid-column:2;grid-row:1;margin-top:-38px}#tNat svg{width:116px;height:104px}.paper .tour .tourPic{grid-column:2;grid-row:2;width:116px;height:80px;min-height:0;margin-top:8px;align-self:end}.paper .tour.nopic{grid-template-columns:minmax(0,1fr) 116px}.paper .tour .tourGo,.paper .tour.nopic .tourGo{grid-column:1/-1;grid-row:3;margin-top:14px}.paper .tour.moving .tourSay{grid-row:1}.paper .tour.moving .tourGo{grid-row:2;grid-column:1}
.paper .tourX{top:-72px;right:8px;background:var(--pg);border-radius:50%}}
@media (max-height:520px){.paper .tour #tNat,.paper .tour:not(.moving) #tNat{display:none}.paper .tour{bottom:26px}.paper .tourSay h2{font-size:20px;margin-right:34px}}
@media (min-width:620px) and (min-height:521px){body.paper .tour.noplate:not(.moving):not(.end) .tourGo{margin-right:150px}body.paper .tour.moving .tourGo{margin-right:166px}.paper .tour.noplate:not(.moving){grid-template-columns:168px minmax(0,1fr)}}@media (prefers-reduced-motion:reduce){.paper .tour:not(.moving) #tNat{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  // ---- the tour
  const tn = document.createElement('div'); tn.id = 'tNat'; tn.className = 'native'; tourEl.insertBefore(tn, el('tourX')); let at = -1;
  spots.forEach(s => { if (s.id === 'Loft bed') s.t = 'The Nest'; });
  { const was = tourCard; tourCard = () => { was(); const i = tourRun.i; if (i !== at) { at = i; const k = STOPS[i].plate; tn.innerHTML = k ? label(k) : ''; tourEl.classList.toggle('noplate', !k); } }; }
  // ---- the dots that share a place with a tour stop
  const cn = document.createElement('div'); cn.id = 'cNat'; cn.className = 'native'; card.insertBefore(cn, el('cText'));
  { const was = openSpot; openSpot = i => { was(i); const k = i >= 0 && DOTS[spots[i].id]; if (k) cn.innerHTML = label(k); if (i >= 0) cn.classList.toggle('in', !!k); }; }
  const show = on => document.body.classList.toggle('paper', on); show(!!nestSoft); return {show, NATIVE, art, tear, GRAIN, PLATES: ORDER.length}; })();
