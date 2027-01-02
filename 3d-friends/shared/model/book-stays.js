// ===== Book stays in its corner =====
// The website only. Seven moments used to put their Back button where Book sits. Here Back goes to the left and Book stays put, as in the other moments. A Notebook button moves down under Back.
{ const L = 'left:calc(env(safe-area-inset-left,0px) + var(--edge,14px))', T = 'top:calc(env(safe-area-inset-top,0px) + var(--edge,14px)', IN = ['waking', 'bathing', 'byFire', 'cupping', 'glassing', 'stargazing', 'building'], on = s => IN.map(c => `body.site.${c} ${s}`).join(',');
  const css = document.createElement('style'); css.textContent = `${on('#bookB')}{display:grid!important;z-index:30}${on('.snd')}{right:calc(var(--edge) + var(--bookW) + var(--gap))!important}
body.site :is(#wakeX,#bathX,#fireX,#cupX,#bnDone,#sgX,#tdX){right:auto!important;${L}!important}body.site :is(#bnBook,#sgBook){${T} + 60px)}`; document.head.append(css); }
