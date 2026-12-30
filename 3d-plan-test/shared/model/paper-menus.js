// ===== every menu on torn paper =====
// On phones the paper runs right to both sides and the bottom of the screen. On bigger screens it is a loose page, torn top and bottom.
// Loads last, after the button guide, so it can put a gum blossom on the welcome card.
{ const {tear, GRAIN} = paper, P = 'body.paper', T = tear(4711, true), B = tear(1234, false), T3 = tear(2718, true), B3 = tear(3141, false);
  // a tear down the left side, for panels on a phone held sideways
  const side = (() => { let s = 808, x = 9, p = ''; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let y = 0; y <= 500; y += 3 + r() * 6) { x += (r() - 0.5) * 4.2 + (9 - x) * 0.12; x = Math.min(Math.max(x, 1), 17); p += `L${x.toFixed(1)} ${y.toFixed(1)}`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 500' preserveAspectRatio='none'><path d='M20 0${p}L9 500L20 500Z'/></svg>`)}")`; })();
  const set = v => `-webkit-mask:${v};mask:${v}`, FULL = 'linear-gradient(#000,#000)', top = t => set(`${t} 0 0/100% 18px no-repeat,${FULL} 0 17px/100% calc(100% - 17px) no-repeat`), both = (t, b) => set(`${t} 0 0/100% 18px no-repeat,${FULL} 0 17px/100% calc(100% - 34px) no-repeat,${b} 0 100%/100% 18px no-repeat`);
  const leaf = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 18'><path d='M2 13C10 1 26 0 38 6C28 15 13 18 2 13Z' fill='#7f9a6a'/><path d='M1 14C12 9 24 7 37 6' stroke='#4f6239' stroke-width='1.300' fill='none' stroke-linecap='round'/></svg>")}")`;
  const css = `
${P} .gd,${P} .viewList,${P} .dayBar{color:var(--ink);background:${GRAIN},linear-gradient(#FBF3E1,#F6EAD0)}
${P} .gd,${P} .viewList,${P} .dayBar{--pg:#FBF3E1;--pg2:#F6EAD0;--ink:#1c1a18;--ink2:#4a423b;--rule:#c49a70;border:0;border-radius:0;box-shadow:none}
/* loose pages, on bigger screens */
${P} .card,${P} .sheet{border-radius:0;${both(T, B)}}${P} .card{padding-bottom:30px}${P} .sheet #sheetIn{padding-bottom:20px}
/* the welcome and the button cards */
${P} .gd{${both(T3, B3)};padding:28px 24px 26px}
${P} .gd h2{font-family:var(--tilt);font-style:italic;font-weight:600;font-size:27px;line-height:1.12;color:var(--ink)}${P} .gd small{color:var(--ink2)}${P} .gd p{color:var(--ink)}
#gdNat{display:none}${P} .gd.hello #gdNat{display:block;position:absolute;right:18px;top:20px;width:96px;pointer-events:none}#gdNat svg{display:block;width:96px;height:62px;overflow:visible}${P} .gd.hello h2,${P} .gd.hello p{padding-right:112px}
/* the list of views, hanging from its button */
${P} .viewList{${both(T3, B3)};padding:20px 0 20px;width:204px}
${P} .viewList button{color:var(--ink);height:45px;padding:0 18px 0 48px;background:none}${P} .viewList button+button{border-top:1px dashed rgba(150,105,65,.38)}
${P} .viewList button[aria-pressed=true]{color:var(--ink);font-family:var(--tilt);font-style:italic;font-weight:600;font-size:18px;background:${leaf} 14px 50%/27px 13px no-repeat}
/* the time bar in Watch a day */
${P} .dayBar{${both(T3, B3)};padding:22px 14px 20px}
/* the trophies: words on the left, a sprig of wattle on the right, ink arrows underneath */
${P} .awards{padding:0 24px 24px;color:#1c1a18;--fo:#1c1a18}${P} .awCap{position:relative;width:min(640px,100%);padding:30px 34px 22px;text-align:left;border-radius:0;background:${GRAIN},linear-gradient(#FBF3E1,#F6EAD0);${both(T, B)}}
${P} .awCap p{font-size:16px;line-height:1.48;margin:2px 0 0}${P} .awCap .gold{color:inherit}${P} .awCap #awN,${P} .awTip{color:#4a423b}
#awNat{float:right;width:98px;margin:0 0 4px 14px}#awNat svg{width:94px;height:80px}
${P} .awRow{clear:both;justify-content:flex-start;margin:10px 0 0 -4px}${P} .awTip{position:absolute;right:34px;bottom:34px;margin:0;font-size:14px;letter-spacing:0;opacity:1}
${P} #awDots button::before{border-color:#1c1a18}${P} #awDots button[aria-pressed=true]::before{background:#1c1a18;border-color:#1c1a18}
@media (max-width:759px) and (min-height:521px){${P} .sheet{left:0;right:0;bottom:0;width:auto;${top(T)}}${P} .sheet #sheetIn{padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}${P} .sheet.find{top:66px;bottom:0;max-height:none}}
@media (max-width:619px) and (min-height:521px){
${P} .card{left:0;right:0;bottom:0;max-width:none;margin:0;box-sizing:border-box;${top(T)};padding:28px 20px calc(20px + env(safe-area-inset-bottom,0px))}${P} .card #close{right:10px}
${P} .gd{left:0;right:0;width:auto;transform:none;bottom:70px}${P} .gd.hello{bottom:0;${top(T3)};padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))}
${P} .dayBar{left:0;right:0;bottom:0;width:auto;transform:none;${top(T3)};padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
${P} .awards{padding:0}${P} .awCap{width:100%;padding:28px 20px calc(16px + env(safe-area-inset-bottom,0px));${top(T)}}${P} .awTip{right:20px;bottom:calc(28px + env(safe-area-inset-bottom,0px))}}
/* a phone on its side */
@media (max-height:520px){${P} .card,${P} .pivoted .card,${P}.pivoted .card,${P} .card.item{bottom:0;${top(T)};padding-bottom:calc(16px + env(safe-area-inset-bottom,0px))}${P}.pivoted .card,${P} .card.item{right:0;width:330px}
${P} .sheet,${P} .sheet.find{top:0;right:0;bottom:0;width:348px;max-height:none;padding-left:10px;box-sizing:border-box;${set(`${side} 0 0/18px 100% no-repeat,${FULL} 17px 0/calc(100% - 17px) 100% no-repeat`)}}
${P} .awards{padding:0}${P} .awCap{width:min(680px,100%);padding:20px 28px calc(20px + env(safe-area-inset-bottom,0px));${top(T)}}${P} .awCap h2{padding-right:12px}${P} .awCap .gold{padding-right:200px;font-size:15px}#awNat{display:none}${P} .awRow{right:22px;bottom:calc(6px + env(safe-area-inset-bottom,0px));margin:0}
${P} .gd{padding:22px 22px 20px}${P} .gd.hello{bottom:0;${top(T3)}}${P} .viewList{max-height:calc(calc(var(--vh)*100) - var(--h) - 82px)}${P} .dayBar{padding:18px 14px 14px}
${P} .tour{right:0;bottom:0;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}${P} .tour::after{display:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  { const d = document.createElement('div'); d.id = 'awNat'; d.className = 'native'; d.innerHTML = paper.art('wattle') + '<b>Golden wattle</b><i>Acacia pycnantha</i>'; el('awards').firstChild.prepend(d); }
  const box = document.querySelector('.gd'); if (box) { const d = document.createElement('div'); d.id = 'gdNat'; d.innerHTML = paper.art('gum'); d.setAttribute('aria-hidden', 'true'); box.prepend(d); } }
