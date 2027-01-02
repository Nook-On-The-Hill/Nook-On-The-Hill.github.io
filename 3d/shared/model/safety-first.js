// ===== Safety first, in the staying guests' guide =====
// Three small things. The pretend fire says "Check the fire pit rules first" the whole time it is on show, with today's fire danger, and a tap opens the Fire pit card. The red Safety card starts with a way straight to each part. The red button says what it is whenever there is room.
// None of the safety advice is written here. It lives in guest-help.js and finder-list.js, in Benj's words.
{ const st = document.createElement('style'); st.textContent = `
#fireW{position:fixed;z-index:31;left:calc(env(safe-area-inset-left,0px) + var(--edge));top:calc(env(safe-area-inset-top,0px) + 14px + var(--h) + 12px);display:none;box-sizing:border-box;min-height:52px;max-width:calc(100vw - var(--edge)*2);padding:11px 22px 13px 20px;border:0;color:#1c1a18;font:inherit;line-height:1.2;text-align:left;cursor:pointer;background:${paper.GRAIN},#FBF3E1;${tornAllRound.torn(311, 10)}}
.byFire:not(.toasting) #fireW{display:block}#fireW b{display:block;font-size:18px;font-weight:400;text-decoration:underline;text-decoration-thickness:1.4px;text-underline-offset:4px}#fireW small{display:block;margin-top:3px;font-size:15px;color:#4a423b}#fireW:focus-visible b{text-decoration-thickness:3px}
#sheetIn .jumps{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 4px}#sheetIn .jumps .act,#sheetIn a.act.ring{margin:0;min-height:46px;font-size:17px}#sheetIn a.act.ring{display:inline-flex;align-items:center;margin:0 0 14px;text-decoration:none;color:inherit}#sheetIn h3[tabindex]{outline:0;scroll-margin-top:96px}
#safe b{display:none;font-weight:400;font-size:16px;line-height:1}@media (min-width:351px){.safeWord{--safeW:88px}.safeWord .snd{right:calc(var(--edge) + var(--safeW) + var(--gap))!important}.safeWord #menuPick{right:calc(var(--edge) + var(--safeW) + var(--gap))}.safeWord #safe b{display:block}.safeWord #safe svg{width:15px;height:15px;flex:none}}`; document.head.append(st);

  // ---- the line on the pretend fire
  const w = document.createElement('button'); w.type = 'button'; w.id = 'fireW'; w.className = 'laid'; w.innerHTML = '<b>Check the fire pit rules first</b><small></small>'; el('tools').before(w);
  const today = () => { const q = fireDanger.now, t = q && q.today; return !fireDanger.state ? 'Checking today\u2019s fire danger\u2026' : t && t.rating ? 'Fire danger today: ' + t.rating[0].toUpperCase() + t.rating.slice(1) : q && q.sure && t ? 'Today\u2019s fire danger hasn\u2019t been rated yet' : 'Today\u2019s fire danger rating can\u2019t be loaded'; };
  const said = () => { const s = w.lastChild, x = today(); if (s.textContent !== x) { s.textContent = x; s.hidden = !x; } };
  w.onclick = () => { lightFire.finish(); lightFire.finish(); let n = 0; const t = setInterval(() => { if (!lightFire.run && !document.body.classList.contains('byFire')) { clearInterval(t); setTimeout(() => goItem(byKey('firepit')), 400); } else if (++n > 60) clearInterval(t); }, 100); };

  // ---- the Safety card
  const was = PANELS.safety[1]; PANELS.safety[1] = to => { was(to); const heads = [...to.querySelectorAll('h3')], part = s => heads.find(h => h.textContent === s), jumps = document.createElement('div'); jumps.className = 'jumps';
    const b = (say, go) => { const q = document.createElement('button'); q.type = 'button'; q.className = 'act alt'; q.textContent = say; q.onclick = go; jumps.append(q); }, to1 = s => { const h = part(s); h.tabIndex = -1; b(s, () => { h.scrollIntoView({block: 'start', behavior: still ? 'auto' : 'smooth'}); h.focus({preventScroll: true}); }); };
    to1('Fire or smoke in the house'); to1('Bushfire'); b('Fire pit rules', () => goItem(byKey('firepit'))); { const p = document.createElement('p'); p.className = 'smell'; p.textContent = 'Smell smoke and not sure? Check the VicEmergency app. If you see flames or feel unsafe, call 000.'; to.querySelector('.sos').after(p, jumps); }
    // the two numbers in the steps, as buttons that say who answers. The steps themselves are untouched
    const ring = (s, tel, say) => { const a = document.createElement('a'); a.className = 'act alt ring'; a.href = 'tel:' + tel; a.textContent = say; let n = part(s).nextElementSibling; while (n && n.tagName !== 'OL') n = n.nextElementSibling; n.after(a); };
    ring('Fire or smoke in the house', '0402240939', 'Call Benj'); ring('Bushfire', '1800226226', 'Call the VicEmergency Hotline'); };

  // ---- the red button: a word beside the cross on the everyday screens, where the top row has room for it. In the moments it stays a small cross
  const red = el('safe'), b = document.createElement('b'); b.textContent = 'Safety'; red.append(b); el('menuPick').after(red);   // next after the Menu for anyone on a keyboard too
  const cl = document.body.classList, seen = q => q && getComputedStyle(q).display !== 'none', place = () => { said(); const on = !cl.contains('byFire') && (seen(el('menuPick')) || seen(el('back'))); if (cl.contains('safeWord') !== on) cl.toggle('safeWord', on); };
  new MutationObserver(place).observe(document.body, {attributes: true, attributeFilter: ['class']}); setInterval(said, 5000); place(); }

// ===== The red cross keeps its corner =====
// In the moments it used to jump to the top left, with Back on the right, the other way round from every other screen. Now Back is on the left and the red cross stays top right, so there is one place to look for help.
{ const IN = '.stargazing,.trying,.reviewing,.waking,.lookingup,.cupping,.paddling,.bathing,.picnicking,.byFire,.showering,.glassing,.rainyin,.building', at = `body:not(.site):not(.leafing):is(${IN})`, side = s => `calc(env(safe-area-inset-${s},0px) + var(--edge,14px))`, st = document.createElement('style');
  st.textContent = `${at}:not(#x#x) #safe{left:auto!important;right:${side('right')}!important;top:calc(env(safe-area-inset-top,0px) + var(--edge,14px))!important}
${at}:not(#x#x) :is(#wakeX,#bathX,#fireX,#cupX,#bnDone,#sgX,#tdX,#tryX,#rvX,#skX,#pondX,#picX,#shwX,#rnyX){right:auto!important;left:${side('left')}!important}
${at} :is(#sndB,#icB){translate:38px 0}body:not(.site):is(.glassing,.stargazing) :is(#bnBook,#sgBook){top:calc(env(safe-area-inset-top,0px) + var(--edge,14px) + 60px)!important}`; document.head.append(st); }
