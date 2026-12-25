// ===== The button guide =====
// A few quick cards when the page opens, each lighting up the buttons it talks about. Runs every visit, and Skip closes it at once.
// The cards are in the version's own settings. "lit" is a list of groups, and each group of buttons gets one ring around it.
// A card with "hello" is the welcome: that is its heading, and it offers the tour or a look around. The numbering starts after it
// Nothing is blocked while it shows: using any button, dot or bird just closes the guide
{ const G = NOOK.guide, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), steps = ((G && G.steps) || []).filter(s => !s.sound || soundOn).map(s => apple && s.old && !navigator.audioSession ? {...s, w: s.old} : s), say = d => { if (NOOK.track) NOOK.track('3d_help', d); };
  if (steps.length) {
    let at = -1; const dim = document.createElement('div'), box = document.createElement('div'); dim.className = 'gdDim'; dim.setAttribute('aria-hidden', 'true');
    box.className = 'gd'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'What the buttons do');
    box.innerHTML = '<div aria-live="polite"><small id="gdN"></small><h2 id="gdT"></h2><p id="gdW"></p></div><div class="gdGo gdPick"><button type="button" id="gdTour">Take the tour</button><button type="button" id="gdLook">Look around</button></div><div class="gdGo"><button type="button" id="gdSkip">Skip</button><button type="button" id="gdBack">Back</button><button type="button" id="gdNext">Next</button></div>';
    document.body.append(dim, box);
    // One rounded shape around a group of buttons, or nothing if none of them is on the page
    const round = (ids, pad) => { const r = ids.map(el).filter(Boolean).map(b => b.getBoundingClientRect()).filter(b => b.width); if (!r.length) return null; const x = Math.min(...r.map(b => b.left)) - pad, y = Math.min(...r.map(b => b.top)) - pad, w = Math.max(...r.map(b => b.right)) + pad - x, h = Math.max(...r.map(b => b.bottom)) + pad - y; return `x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"`; };
    const draw = () => { const s = steps[at]; if (!s) return; if (!s.lit) { dim.innerHTML = ''; return; }
      const lit = s.lit.map(g => round(g, 5)).filter(Boolean), keep = (G.keep || []).map(k => round([k], 1)).filter(Boolean);
      dim.innerHTML = `<svg width="100%" height="100%"><mask id="gdM"><rect width="100%" height="100%" fill="#fff"/>${lit.concat(keep).map(r => `<rect ${r} fill="#000"/>`).join('')}</mask><rect width="100%" height="100%" fill="#F3E4D0" fill-opacity=".45" mask="url(#gdM)"/>${lit.map(r => `<rect ${r} fill="none" stroke="#B35B29" stroke-width="2.500"/>`).join('')}</svg>`; };
    const end = how => { if (at < 0) return; at = -1; say(how); document.body.classList.remove('guiding', 'guideDots'); dim.remove(); box.remove(); removeEventListener('resize', draw); removeEventListener('keydown', keys, true); removeEventListener('click', other, true); };
    const go = i => { if (i >= steps.length) return end('finished'); if (i < 0) return; at = i; const s = steps[i], last = i === steps.length - 1; const hi = steps[0].hello ? 1 : 0; box.classList.toggle('hello', !!s.hello); el('gdT').textContent = s.hello || ''; el('gdN').textContent = s.hello ? '' : (i + 1 - hi) + ' of ' + (steps.length - hi); el('gdW').textContent = s.w; el('gdBack').style.visibility = i ? '' : 'hidden'; el('gdSkip').style.visibility = last ? 'hidden' : ''; el('gdNext').textContent = last ? 'Done' : 'Next';
      if (document.activeElement === document.body || !box.contains(document.activeElement)) { /* leave the focus where the visitor has it */ } else if (!document.activeElement.offsetParent && getComputedStyle(document.activeElement).position !== 'fixed' || getComputedStyle(document.activeElement).visibility === 'hidden') el(s.hello ? 'gdLook' : 'gdNext').focus({preventScroll: true});
      document.body.classList.toggle('guideDots', !s.lit && !s.hello); draw(); };
    const keys = e => { if (e.key === 'Escape') { e.stopPropagation(); end('skipped'); } else if (box.contains(document.activeElement) && e.key === 'ArrowRight') go(at + 1); else if (box.contains(document.activeElement) && e.key === 'ArrowLeft') go(at - 1); };
    const other = e => { if (!box.contains(e.target) && e.target.closest && e.target.closest('button,a')) end('used'); };
    el('gdLook').onclick = () => go(at + 1); el('gdTour').onclick = () => el('tourB').click();   // pressing a real button closes the cards by itself
    el('gdNext').onclick = () => go(at + 1); el('gdBack').onclick = () => go(at - 1); el('gdSkip').onclick = () => end('skipped');
    { const was = tapScene; tapScene = (x, y) => { was(x, y); if (at >= 0 && (zoomed || walk || fly)) end('used'); }; }
    addEventListener('resize', draw); addEventListener('keydown', keys, true); addEventListener('click', other, true); if (document.fonts) document.fonts.ready.then(draw);
    document.body.classList.add('guiding'); say('started'); go(0); } }
