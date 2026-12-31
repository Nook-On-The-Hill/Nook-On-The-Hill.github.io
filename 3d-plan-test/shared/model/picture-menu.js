// ===== The Menu as a page of little watercolours =====
// The lines other parts put in the Menu stay exactly as they are and do what they always did. This only sets them out: a picture over each name, and the settings in a small row of pen and ink at the foot.
{ const list = el('menuList'), PIC = 'shared/menu/', say = q => q && !q.hidden && q.offsetParent !== null;
  { const l = [...list.children]; l.find(q => q.textContent === 'Nook moments').id = 'menuMom'; l.find(q => q.textContent === 'Take the tour').id = 'menuTour'; }
  // the pictures, in the order they are laid out. Your stay is only there for a guest who came from their own link
  const PICS = [['menuStay', 'stay'], ['menuTour', 'tour'], ['menuMom', 'moments'], ['menuPlan', 'plan'], ['menuNature', 'nature'], ['menuMap', 'map'], ['menuSnap', 'photos'], ['menuBenj', 'benj']];
  const I = d => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#1c1a18" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`) + '")';
  const HORN = '<path d="M4 9.500h3.500l5-4.300v13.600l-5-4.300H4z', INK = {menuSnd: I(HORN + 'M16 9q1.800 3 0 6M18.500 6.800q3.500 5.200 0 10.400"/>'), shareL: I('<path d="M12 14.500V4M8.300 7.500L12 3.800l3.700 3.700M8 11H5.500v9h13v-9H16"/>'), fullL: I('<path d="M4 9V4.200h5M15 4.200h5V9M20 15v4.800h-5M9 19.800H4V15"/>'), menuDetail: I('<path d="M12 4l1.800 6.200L20 12l-6.200 1.800L12 20l-1.800-6.200L4 12l6.200-1.800z"/>'), menuExit: I('<path d="M13 4H5v16h8M10 12h10M16.500 8.500L20 12l-3.500 3.500"/>')};
  // one line for photos: the camera until there is one to look at, then the album, which has the camera in it
  const snap = el('menuSnap'), prints = el('menuPrints'), names = () => { if (snap) { const own = prints && !prints.hidden; snap.textContent = own ? 'Your photos' : 'Take a photo'; if (own) snap.setAttribute('aria-label', prints.textContent); else snap.removeAttribute('aria-label'); }
    const s = el('menuSnd'); s.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on'); if (s.textContent !== 'Sound') s.textContent = 'Sound'; s.classList.toggle('off', !soundOn); const x = el('menuExit'); if (x.textContent !== 'Exit') { x.textContent = 'Exit'; x.setAttribute('aria-label', 'Exit to the website'); }
    const h = el('shareL'); if (h && h.parentNode === list && h.textContent !== 'Share') { h.setAttribute('aria-label', h.textContent); h.textContent = 'Share'; } };
  if (snap) { const take = snap.onclick; snap.onclick = e => prints && !prints.hidden ? prints.onclick(e) : take(e); }
  const rule = document.createElement('i'); rule.id = 'menuRule'; rule.setAttribute('aria-hidden', 'true');
  // set out afresh each time it opens, since what is on offer changes: with a stay, without a plan, with or without full screen
  function lay() { names(); const all = [...PICS.map(p => el(p[0])), rule, ...Object.keys(INK).map(el)].filter(q => q && (q === rule || q.parentNode === list)); if (all.some((q, i) => list.children[i] !== q)) { const f = document.activeElement; list.prepend(...all); if (list.contains(f)) f.focus({preventScroll: true}); }
    const stay = say(el('menuStay')); list.classList.toggle('withStay', stay); const l = PICS.slice(2).map(p => el(p[0])).filter(say), n = l.length, last = n % 3; l.forEach((q, i) => { q.style.gridColumn = n === 4 || n === 2 ? 'span 30' : last === 2 && i === n - 2 ? '11 / span 20' : last === 1 && i === n - 1 ? '21 / span 20' : 'span 20'; }); }
  el('menuB').addEventListener('click', () => { if (!list.hidden) lay(); }); el('menuSnd').addEventListener('click', names);
  // the pictures come down once the 3D has settled, so they are there before anyone opens the Menu
  { const t = setInterval(() => { if (el('load')) return; clearInterval(t); setTimeout(() => PICS.forEach(p => { if (el(p[0])) new Image().src = PIC + p[1] + '.webp'; }), 2500); }, 300); }
  const st = document.createElement('style'), L = 'body #menuPick #menuList'; st.textContent = `${L}:not([hidden]){width:min(400px,calc(100vw - 24px));box-sizing:border-box;padding:20px 16px 18px;display:grid;grid-template-columns:repeat(60,1fr);gap:12px 0;align-items:start}
${L}>*+*{border:0!important}${L}>:is(button,a):not([hidden]){all:unset;box-sizing:border-box;grid-column:span 20;display:flex!important;flex-direction:column;align-items:center;gap:5px;font-family:inherit;font-size:15px;line-height:1.15;text-align:center;color:var(--ink,#1c1a18);cursor:pointer;min-height:44px;padding:0!important;-webkit-tap-highlight-color:transparent;border-radius:10px}
${L}>:is(button,a)[hidden],${L}>#menuPrints{display:none!important}${L}>:is(button,a):focus-visible{outline:2px solid var(--ink,#1c1a18)!important;outline-offset:3px}
${L}>:is(button,a)::before{content:'';display:block;width:92px;aspect-ratio:1;flex:none;background:center/contain no-repeat}
${PICS.map(([i, p]) => `${L}>#${i}::before{background-image:url(${PIC}${p}.webp)}`).join('')}
${L}>#menuTour:not([hidden]){grid-column:1/-1;flex-direction:row;justify-content:center;gap:16px;font-size:19px}${L}>#menuTour::before{width:118px}
${L}.withStay>:is(#menuTour,#menuStay):not([hidden]){grid-column:span 30;flex-direction:column;gap:5px;font-size:17px}${L}.withStay>:is(#menuTour,#menuStay)::before{width:108px}
${L}>#menuRule{grid-column:1/-1;height:0;border-top:1px solid rgba(28,26,24,.5)!important;margin:2px 0 0}
${L}>:is(${Object.keys(INK).map(i => '#' + i).join()}):not([hidden]){font-size:12.5px;gap:3px}${L}>:is(${Object.keys(INK).map(i => '#' + i).join()})::before{width:24px}
${Object.entries(INK).map(([i, u]) => `${L}>#${i}::before{background-image:${u}}`).join('')}${L}>#menuSnd.off::before{background-image:${I(HORN + 'M16.500 9.500l5 5M21.500 9.500l-5 5"/>')}}
${L}:not(.withStay)>#menuTour{margin-bottom:-14px}
@media (max-width:699px){body:has(#menuList:not([hidden])) #rated{opacity:0!important;pointer-events:none}}
@media (max-width:359px){${L}>:is(button,a)::before{width:76px}${L}>:is(button,a):not([hidden]){font-size:14px}}
@media (max-height:520px){${L}:not([hidden]){width:min(620px,calc(100vw - 24px));grid-template-columns:repeat(var(--across),1fr);gap:8px 0;padding:16px 14px 12px}${L}>:is(${PICS.map(p => '#' + p[0]).join()}):not([hidden]){grid-column:span 60!important;flex-direction:column!important;gap:3px!important;font-size:13px!important}${L}>:is(${PICS.map(p => '#' + p[0]).join()})::before{width:64px!important}}`; document.head.append(st);
  // the settings share one row evenly, however many are on show. On a phone on its side the pictures sit in one row too
  { const was = lay; lay = () => { was(); const flat = innerHeight <= 520, p = PICS.map(q => el(q[0])).filter(say).length, l = Object.keys(INK).map(el).filter(q => q && q.parentNode === list && say(q)); list.style.setProperty('--across', p * 60); l.forEach(q => { q.style.gridColumn = 'span ' + (flat ? p : 1) * 60 / l.length; });
    // under its button, but never off the side of a phone
    list.style.right = '0px'; const x = 12 - list.getBoundingClientRect().left; if (x > 0) list.style.right = -x + 'px'; }; }
}
