// ===== One menu on the top row =====
// The view selector stays on the left. Moments, the tour, sound, sharing, full screen and the way out sit in one drop-down list, as words.
// The old buttons are still in the page, just not shown, so everything that presses them works as before.
{ const ids = ['momB', 'tourB', 'sndB'], pick = document.createElement('div'); pick.id = 'menuPick';
  pick.innerHTML = '<button type="button" class="viewB" id="menuB" aria-expanded="false" aria-controls="menuList"><span>Menu</span></button><div class="viewList" id="menuList" role="group" aria-label="Menu" hidden></div>';
  document.querySelector('.top').after(pick); const b = el('menuB'), list = el('menuList'), snd = document.createElement('button');
  const line = (t, go) => { const q = document.createElement('button'); q.type = 'button'; q.textContent = t; q.onclick = () => { open(false); go(); }; list.append(q); return q; };
  { const mine = line('Your stay', () => { if (PANELS.stay) openPanel('stay'); }); mine.id = 'menuStay'; mine.hidden = true; }   // your-stay.js, for a guest who came from their own link
  line('Nook moments', () => el('momB').click()); line('Take the tour', () => el('tourB').click());
  const name = () => { snd.textContent = soundOn ? 'Turn sound off' : 'Turn sound on'; }; snd.type = 'button'; snd.id = 'menuSnd'; snd.onclick = () => { el('sndB').click(); name(); }; list.append(snd);
  const out = document.createElement('a'); out.textContent = 'Exit to the website'; out.id = 'menuExit'; out.href = el('exitB').href; out.target = '_top'; out.onclick = e => { e.preventDefault(); el('exitB').click(); }; list.append(out);
  // sharing and full screen used to sit at the end of the views. They move across once every part has loaded, so they are never seen in two places
  const gather = () => ['shareL', 'fullL'].forEach(i => { const q = el(i); if (q && q.parentNode !== list) { list.insertBefore(q, out); q.addEventListener('click', () => open(false)); } });
  { const t = setInterval(() => { if (el('load')) return; clearInterval(t); gather(); }, 100); }
  function open(on) { if (on) { gather(); name(); el('menuStay').hidden = !PANELS.stay; } list.hidden = !on; b.setAttribute('aria-expanded', String(on)); }
  b.onclick = () => { const on = list.hidden; if (on) { closePanel(); if (card.classList.contains('open')) el('close').click(); } open(on); };
  addEventListener('pointerdown', e => { if (!list.hidden && !e.target.closest('#menuPick')) open(false); }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !list.hidden) { open(false); b.focus(); } });
  // the keyboard's place goes back to the menu, since the buttons it came from aren't on show
  ids.forEach(i => { const was = el(i).focus.bind(el(i)); el(i).focus = o => el(i).offsetWidth ? was(o) : b.focus(o); });
  // Moments keep their own sound button beside Back
  const BUSY = ':is(.daying,.touring,.birding,.showing,.glassing,.paddling,.cupping,.byFire,.trying,.picnicking,.rainyin,.reviewing,.bathing,.lookingup,.stargazing,.showering,.waking,.building)';
  // Stop walking takes exactly the view picker's place, and each has a layer of its own. Otherwise an iPhone can leave the torn edge of the hidden one behind
  const st = document.createElement('style'); st.textContent = `body #exitB,body #momB,body #tourB,body .play.share,body:not(${BUSY}) #sndB{display:none!important}body${BUSY} #menuPick{display:none}
#menuPick{position:fixed;z-index:4;top:14px;right:calc(var(--edge) + var(--h) + var(--gap));transition:opacity .25s}.site #menuPick{right:calc(var(--edge) + var(--bookW) + var(--gap))}
body #menuB{width:86px;max-width:none;padding:0;justify-content:center}body #viewB{width:153px;max-width:none;padding:0 13px 0 17px}body #above{width:153px;box-sizing:border-box;padding:0;justify-content:center;text-align:center}body #viewB,body #above{will-change:transform}
body #menuList{left:auto;right:0;width:214px}#menuList a{box-sizing:border-box;display:flex;align-items:center;height:46px;padding:0 18px;color:var(--steel);font:inherit;font-size:15px;text-decoration:none}#menuList button{padding:0 18px!important}#menuList #menuStay[hidden]{display:none!important}#menuList>*+*{border-top:1px dashed rgba(150,105,65,.38)!important}#menuList a:focus-visible{outline:3px solid var(--glow);outline-offset:-3px}#menuList #shareL:not([hidden]){display:block!important}
.guideDots #menuPick{opacity:.3}@media (max-width:899px){#menuPick{top:12px}}@media (max-width:389px){.site{--h:40px;--gap:6px;--edge:12px;--bookW:60px}body #viewB,body #above{width:138px}}@media (max-width:350px){.site{--h:38px;--gap:4px;--edge:10px;--bookW:54px}body #viewB{width:118px;padding:0 9px 0 12px}body #above{width:118px}body #menuB{width:70px}.site .viewB svg{display:block}}
#menuList button:not([hidden]),#menuList a:not([hidden]){height:auto;min-height:46px;padding-block:6px!important;line-height:1.2}/* bigger writing makes a line taller, never on top of the next */
@media (max-height:520px){body.paneled #menuPick{display:none}#menuList button:not([hidden]),#menuList a:not([hidden]){min-height:40px;padding-block:4px!important}#menuList:not([hidden]){width:min(400px,72vw);display:grid;grid-template-columns:1fr 1fr}#menuList>*+*{min-width:0}}/* on its side, two columns, so no line is out of sight */`; document.head.append(st); }
