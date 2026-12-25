
// ===== The share button =====
// Opens the phone's or computer's own share menu. Where there isn't one, it copies the link instead
{ const b = el('shareB'), msg = el('shareMsg'), S = NOOK.share; let t;
  if (!S || !S.link) b.hidden = true;
  const tell = words => { msg.textContent = words; msg.classList.add('on'); clearTimeout(t); t = setTimeout(() => msg.classList.remove('on'), 2600); };
  const copy = async () => { try { await navigator.clipboard.writeText(S.link); tell('Link copied'); if (NOOK.track) NOOK.track('3d_share', 'copied'); } catch (e) { tell(S.link.replace('https://', '')); } };
  b.onclick = async () => { closePanel(); if (!navigator.share) return copy(); try { await navigator.share({title: S.title, text: S.words, url: S.link}); if (NOOK.track) NOOK.track('3d_share', 'sent'); } catch (e) { if (e.name !== 'AbortError') copy(); } }; }
