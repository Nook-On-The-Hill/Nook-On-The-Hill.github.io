// ---------- Loose paper is torn on all four sides. A side that runs off the edge of the screen stays straight ----------
// Paper also keeps clear of every button and label, and leaves its writing room to breathe.
const tornAllRound = (() => {
  // the bits torn off, drawn as shapes and taken away from a whole sheet, so the corners tear properly too. They repeat and never stretch
  const off = (seed, side, deep) => { let s = seed, y = .5; const P = [], N = 420, up = side === 't' || side === 'b', r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let x = 0; x < N; x += 2.5 + r() * 5) { y += (r() - .5) * .34 + (.5 - y) * .14; if (r() < .06) y += (r() - .5) * .6; y = Math.min(Math.max(y, .05), .96); P.push([x, x < 6 || x > N - 6 ? .5 : y]); } P.push([N, .5]);
    const at = ([x, q]) => { const d = q * deep; return side === 't' ? [x, d] : side === 'b' ? [x, deep - d] : side === 'l' ? [d, x] : [deep - d, x]; }, end = {t: [[N, 0], [0, 0]], b: [[N, deep], [0, deep]], l: [[0, N], [0, 0]], r: [[deep, N], [deep, 0]]}[side];
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${up ? N : deep}' height='${up ? deep : N}'><path d='M${P.map(at).concat(end).map(q => q.map(n => n.toFixed(1)).join(' ')).join('L')}Z'/></svg>`)}")`; };
  const WHERE = {t: '0 0 repeat-x', b: '0 100% repeat-x', l: '0 0 repeat-y', r: '100% 0 repeat-y'};
  const torn = (seed, deep, sides = 'tblr') => { const S = [...sides], m = ['linear-gradient(#000,#000)'].concat(S.map((q, i) => `${off(seed + i * 17, q, deep)} ${WHERE[q]}`)).join(','), more = S.length - 1; return `-webkit-mask:${m}!important;-webkit-mask-composite:source-out${',source-over'.repeat(more)},source-over!important;mask:${m}!important;mask-composite:subtract${',add'.repeat(more)},add!important;border-radius:0!important`; };
  const P = 'body.paper', big = torn(977, 14), mid = torn(433, 12), small = torn(311, 10), UP = 'calc(env(safe-area-inset-bottom,0px) + 14px + var(--h) + 20px)';
  const st = document.createElement('style'); st.textContent = `
#slideH,#sgStrip,#bnStrip,#rvStrip{${small}}
${P} .viewList{${mid};padding:18px 6px}
@media (min-width:620px) and (min-height:521px){
${P} .card,${P} .card.item,${P} .card.bird,${P}.pivoted .card{${big};left:auto;right:24px;bottom:${UP};margin:0;box-sizing:border-box;width:min(484px,calc(100vw - 48px));max-width:none;max-height:calc(calc(var(--vh)*100) - 14px - var(--h) - 34px - 14px - var(--h));overflow:auto;padding:32px 34px 36px}
${P} .card #close{top:20px;right:20px}
${P} .gd{${big};width:min(456px,calc(100vw - 48px));padding:32px 34px 30px}
${P} .dayBar{${mid};width:min(560px,calc(100vw - 48px));padding:22px 24px 20px}
${P} .tour{-webkit-mask:none!important;mask:none!important;width:min(680px,calc(100vw - 48px));padding:32px 34px;background:none!important;box-shadow:none!important}${P} .tour::after{display:none}${P} .tour::before{content:'';display:block!important;position:absolute;inset:0!important;height:auto!important;z-index:-1;transform:none;background:${paper.GRAIN},linear-gradient(var(--pg),var(--pg2))!important;${big}}
${P} .awCap{${big}}
#rvCard::before{${big}}#td{${big}}}
@media (min-width:760px) and (min-height:521px){${P} .sheet{${big};width:416px;box-sizing:border-box;padding:0 12px}body.paper.site .sheet{top:104px;max-height:calc(100vh - 188px);max-height:calc(calc(var(--vh)*100) - 188px)}}
/* a tall card on a phone stops below the top row, so its cross never sits under another button */
@media (max-width:619px) and (min-height:521px){${P} .card:not(.bird):not(.item){max-height:calc(calc(var(--vh)*100) - 14px - var(--h) - 16px);overflow:auto}}
@media (max-height:520px){${P} .card,${P} .pivoted .card,${P}.pivoted .card,${P} .card.item{${torn(977, 14, 'tl')};padding-left:28px}${P} .card #cNat.in{display:none!important}.papered .tools{visibility:hidden!important}}
${P} .card:not(.bird):not(.item) #cNat.in{width:98px;margin-left:10px}${P} .card #cNat svg{width:94px;height:80px}${P} .gd h2,${P} .card h2,${P} .tour h2{text-wrap:balance}
.under{visibility:hidden!important}`; document.head.append(st);
  // dots and names out in the scene step aside while paper is lying over them
  const PAPERS = '.card.open,.sheet.open,#rvCard,.gd,.viewList,#slideH.on,.laid.on'; let hid = [];
  const seen = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .05; };
  // the welcome steps sit just above the bottom buttons and circle them, so those stay
  function tidy() { const R = [...document.querySelectorAll(PAPERS)].filter(seen).map(e => { const r = e.getBoundingClientRect(); r.above = e.matches('.gd:not(.hello)'); return r; }).filter(r => r.width && r.height && r.top < innerHeight - 4), now = []; document.body.classList.toggle('papered', R.some(r => !r.above && r.bottom > innerHeight - 70)); if (R.length) document.querySelectorAll('#dots>*,.birdtag').forEach(d => { const q = d.getBoundingClientRect(); if (q.width && R.some(r => q.right > r.left - 4 && q.left < r.right + 4 && q.bottom > r.top - 4 && q.top < r.bottom + 4)) now.push(d); }); hid.forEach(d => now.includes(d) || d.classList.remove('under')); now.forEach(d => d.classList.add('under')); hid = now; }
  setInterval(() => { if (!document.hidden) tidy(); }, 150);
  return {torn, tidy}; })();
