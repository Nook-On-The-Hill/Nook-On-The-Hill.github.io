// ===== Bird cards as pages of a field guide =====
// The drawn plate large at the top, the common name over the scientific name, the call, the facts, then the photo as a small pasted print with its credit.
{ const pl = document.createElement('div'); pl.id = 'bPlate'; pl.innerHTML = '<img alt=""><small></small>'; card.insertBefore(pl, el('cTitle')); const img = pl.firstChild, tag = pl.lastChild;
  const was = fillCard; fillCard = b => { was(b); const u = birdPlates.url(b.S.key); pl.hidden = !u; if (!u) return; img.src = u.src; img.width = u.w; img.height = u.h; img.alt = 'Pen and watercolour drawing of ' + (/^[AEIOU]/.test(b.S.name) ? 'an ' : 'a ') + b.S.name; tag.textContent = 'Plate ' + (paper.PLATES + 1 + birdPlates.keys.indexOf(b.S.key)); };
  const C = 'body.paper .card.bird', css = document.createElement('style'); css.textContent = `
#bPlate{display:none}
${C}{display:grid;grid-template-columns:96px minmax(0,1fr);gap:0 18px;align-content:start;padding:30px 20px 20px}
${C}>*,${C} #cBird>*{grid-column:1/-1;min-width:0}${C} #cBird{display:contents}
${C} #cNat,${C} #cItem{display:none}
${C} #bPlate:not([hidden]){display:block;position:relative;pointer-events:none;order:1;margin:0 0 6px}
${C} #close{z-index:2}
@media (min-width:760px) and (min-height:521px){${C}{box-sizing:border-box;max-height:calc(calc(var(--vh)*100) - 104px)!important;bottom:24px!important}}
${C} #bPlate img{display:block;width:100%;height:clamp(150px,25vh,212px);height:clamp(150px,calc(var(--vh)*25),212px);object-fit:contain}
${C} #bPlate small{position:absolute;left:0;top:-2px;font-size:13px;line-height:1.2;color:var(--ink2,#4a423b)}
${C} #cTitle{order:2;margin:0;text-align:center;font-size:26px}
${C} #cSci{order:3;margin:2px 0 0;text-align:center;font-size:15px;color:var(--ink2,#4a423b)}
${C} #hear{order:4;justify-self:center;margin:12px 0 0}
${C} #sWhen{order:5;margin:6px 0 0;text-align:center}
${C} #cText{order:6;margin-top:12px;font-size:15px}
${C} .nums{order:7;margin-top:14px}${C} .hours{order:8}${C} .scale{order:9}
${C} #shot{order:10;grid-column:1;grid-row:20/23;float:none;align-self:start;width:92px;aspect-ratio:1;margin:18px 0 6px 2px;transform:rotate(-2.4deg)}
${C} #sSize{order:11;grid-column:2;grid-row:20;margin-top:16px}${C} #sFrom{order:12;grid-column:2;grid-row:21;margin-top:4px}${C} #cBy{order:13;grid-column:2;grid-row:22;margin-top:4px}
${C} .recorded,${C} #cBy{font-size:13px;line-height:1.4}${C} .nums span,${C} .scale{font-size:12.5px}
@media (max-height:520px){${C} #bPlate img{height:112px}}
@media (max-height:520px){.birding #rated{display:none!important}}
@media (max-height:520px) and (max-width:759px){body.paper .card.bird,body.paper .card.item{left:auto;right:0;margin:0;width:min(340px,48vw);box-sizing:border-box}}`; document.head.append(css); }
