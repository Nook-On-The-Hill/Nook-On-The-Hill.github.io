// ===== The Nook Story, in the Book Nook =====
// Opens the whole online book over the guide. It is the copy at /story on the same site, not a second one, so the two can never differ. Nothing loads until it is opened.
// Tap the book on the throw, or the button on the Book Nook card. In the guest guide it can be searched for too.
const storyBook = (() => {
  const URL_ = '../story/index.html', hb = hikesBook.book; let box = null, frame = null, on = false, from = null;
  const flip = () => typeof flipbook === 'undefined' ? null : flipbook;   // the little flipbook in the corner (flipbook.js)
  function build() { box = document.createElement('div'); box.id = 'storyFull'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'The Nook Story'); box.innerHTML = '<button type="button" class="tourX" aria-label="Close the book">&times;</button><p>Opening the book</p>'; box.firstChild.onclick = shut; document.body.append(box); }
  // replace() keeps the phone's Back button for closing the book. The book's own link to the website would open inside the guide, so it is hidden here
  function open() { if (on) return; if (!box) build(); on = true; from = document.activeElement; box.hidden = false; document.body.classList.add('reading'); box.firstChild.focus({preventScroll: true});
    if (frame) { if (flip()) flip().begin(box, frame); return; } frame = document.createElement('iframe'); frame.title = 'The Nook Story'; frame.onload = () => { try { const d = frame.contentDocument, h = d.getElementById('home'); if (h) h.style.display = 'none'; d.addEventListener('keydown', e => { if (e.key === 'Escape' && !d.querySelector('dialog[open]')) { e.preventDefault(); shut(); } }); } catch (e) {} }; frame.src = URL_; box.append(frame); if (flip()) flip().begin(box, frame); }
  function shut() { if (!on) return; if (flip()) flip().end(); on = false; box.hidden = true; document.body.classList.remove('reading'); if (from && from.isConnected) from.focus({preventScroll: true}); }
  addEventListener('keydown', e => { if (!on) return; if (flip() && flip().key(e)) e.stopImmediatePropagation(); else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!(flip() && flip().lower())) shut(); } else if (/^(Arrow|w$|a$|s$|d$)/i.test(e.key)) e.stopImmediatePropagation(); }, true);
  // the red safety button closes the book, then does its own job
  { const s = document.getElementById('safe'); if (s) s.addEventListener('click', shut, true); }

  // ---- the book itself, on the throw beside the hikes book
  const g = new THREE.Group(), leaves = new THREE.MeshLambertMaterial({color: 0xf3ece0}), brown = new THREE.MeshLambertMaterial({color: 0xa7602f}), face = new THREE.MeshLambertMaterial({color: 0xa7602f});
  { const b = (w, t, d, m, y, x = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), m); o.position.set(x, y, 0); o.castShadow = o.receiveShadow = true; g.add(o); }; b(.2, .003, .25, brown, .0015); b(.194, .016, .243, leaves, .011); b(.2, .003, .25, [brown, brown, face, brown, brown, brown], .0205); b(.003, .022, .25, brown, .011, -.0985); }
  g.position.set(1.25, U + .563, .03); g.rotation.y = -1.45; hb.parent.add(g);
  let dressed = false; const dress = () => { if (dressed) return; dressed = true; new THREE.TextureLoader().load('shared/hikes/story-small.jpg', t => { t.encoding = renderer.outputEncoding; t.anisotropy = 4; face.map = t; face.color.set(0xffffff); face.needsUpdate = true; if (window.__frame) window.__frame(); }); };
  { const was = setView; setView = v => { was(v); if (v === 'up') dress(); }; }
  // how far a tap is from a book on the screen, and how near counts. The hikes book asks here too, so one tap opens only the nearer one
  const c = new THREE.Vector3(), off = (o, x, y) => { const r = renderer.domElement.getBoundingClientRect(); o.getWorldPosition(c); const far = c.distanceTo(camera.position); c.project(camera); return {d: c.z < 1 ? Math.hypot((c.x + 1) / 2 * r.width + r.left - x, (1 - c.y) / 2 * r.height + r.top - y) : 1e9, near: Math.max(24, .15 / far / Math.tan(camera.fov * Math.PI / 360) * r.height / 2)}; };
  const nearer = (x, y) => off(g, x, y).d < off(hb, x, y).d, hit = (x, y) => { if (on || hikesBook.on || fly || tourRun || panelOpen() || !(view === 'up' || (walk && camera.position.y > U + .5))) return false; const q = off(g, x, y); return q.d < q.near && nearer(x, y) && !(typeof natureBook !== 'undefined' && natureBook.nearer(x, y)); };
  { let d = null; const cv = renderer.domElement; cv.addEventListener('pointerdown', e => { d = e.isPrimary && !e.button ? [e.clientX, e.clientY, performance.now()] : null; }); cv.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 7 && performance.now() - d[2] < 400 && hit(e.clientX, e.clientY)) open(); d = null; }); }

  // ---- the button on the Book Nook card, and the guest's search
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'storyB'; btn.className = 'visit'; btn.textContent = 'Open the Nook Story'; btn.onclick = open; el('hikeB').after(btn);
  { const was = openSpot; openSpot = i => { was(i); if (i >= 0 && spots[i].id === 'Reading sofa') dress(); }; }
  { const was = fillItem; fillItem = k => { was(k); if (k.k !== 'nookbook') return; const b = put2(el('cItem'), '<button type="button" class="visit">Open the book</button>'); b.onclick = open; }; }

  const css = document.createElement('style'); css.textContent = `#storyB{display:none}.card.hikes:not(.bird):not(.item) #storyB{display:block;margin-top:10px}
#storyFull{position:fixed;inset:0;z-index:25;background:#0f3218;padding-top:calc(env(safe-area-inset-top,0px) + 68px);box-sizing:border-box}#storyFull[hidden]{display:none}#storyFull iframe{position:relative;display:block;width:100%;height:100%;border:0}#storyFull p{position:absolute;left:0;right:0;top:50%;margin:0;text-align:center;font-size:20px;color:#fbf3e1}#storyFull .tourX{left:max(12px,env(safe-area-inset-left,0px));right:auto;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:2}`; document.head.append(css);
  return {open, close: shut, nearer, get on() { return on; }, book: g}; })();
