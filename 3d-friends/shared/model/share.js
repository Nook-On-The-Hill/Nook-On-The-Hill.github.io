
// ===== The share button =====
// Opens the phone's or computer's own share menu. Where there isn't one, it copies the link instead
// The newer way to copy is refused on some phones and inside some pages, so the older way is tried as well. True if it worked
const copyWords = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) {} const i = document.createElement('textarea'), was = document.activeElement; i.value = t; i.readOnly = true; i.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px'; document.body.append(i); i.select(); i.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} i.remove(); if (was && was.focus) was.focus({preventScroll: true}); return ok; };
{ const b = el('shareB'), msg = el('shareMsg'), S = NOOK.share; let t;
  if (!S || !S.link) b.hidden = true;
  const tell = (words, ms) => { msg.textContent = words; msg.classList.add('on'); clearTimeout(t); t = setTimeout(() => msg.classList.remove('on'), ms || 2600); };
  const copy = async () => { if (!await copyWords(S.link)) { tell('Our address is ' + S.link.replace('https://', ''), 9000); return; } tell('Link copied'); if (NOOK.track) NOOK.track('3d_share', 'copied'); };
  b.onclick = async () => { closePanel(); if (!navigator.share) return copy(); try { await navigator.share({title: S.title, text: S.words, url: S.link}); if (NOOK.track) NOOK.track('3d_share', 'sent'); } catch (e) { if (e.name !== 'AbortError') copy(); } }; }
