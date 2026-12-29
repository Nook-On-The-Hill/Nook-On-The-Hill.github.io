// ---------- The drawing that comes to life: while the Nook is being built, a pen sketch of it draws itself, then watercolour washes in, then it becomes the real thing ----------
// It sits inside #poster, over the plain picture, so it goes when the picture goes (shared/model/poster.js) and never makes anyone wait. If any of it can't work, it takes itself away and the picture shows as before.
// On phones it is a painting of the same view (made by nook-3d-tools/painting.cjs), started in the page's head. It has its own pen lines, so the colour goes over ours, and it stays whole until it has melted into the live view.
// The drawing is done by sketch-pen.js on its own thread, so it keeps moving while the page is busy building. nook-3d-tools/sketch.cjs traces the lines each time we publish.
(() => { const root = document.documentElement, box = document.getElementById('poster'), label = document.getElementById('load'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ---- the notebook line under "Building the Nook". A different one each visit. Benj's own words from his animal notes, or from the guide
  const LINES = ['Look up. We see a wedge-tailed eagle circling most weeks.', 'You could hear a kookaburra at any time of day.', 'We hear a boobook now and then, after dark.', 'The frogs are loudest after rain, and in winter and spring.', 'We see kangaroos at any time of day.', 'Emus come by now and then.', 'Look up into the gums at night.'];
  if (label) { let last = -1; try { last = +(localStorage.getItem('nookLine') ?? -1); } catch (e) {} let n = Math.floor(Math.random() * LINES.length); if (n === last) n = (n + 1) % LINES.length; try { localStorage.setItem('nookLine', n); } catch (e) {}
    const b = document.createElement('b'), s = document.createElement('span'); b.textContent = label.textContent; s.textContent = LINES[n]; label.textContent = ''; label.append(b, s);
    // torn all round
    const P = [], R = () => Math.random(), side = (n, f) => { for (let i = 0; i < n; i++) P.push(f(i / n)); }, px = (v, far) => far ? `calc(100% - ${v.toFixed(1)}px)` : v.toFixed(1) + 'px', pc = v => (v * 100).toFixed(1) + '%', t = () => R() * 3.4;
    side(26, u => pc(u) + ' ' + px(t())); side(8, u => px(t(), true) + ' ' + pc(u)); side(26, u => pc(1 - u) + ' ' + px(t(), true)); side(8, u => px(t()) + ' ' + pc(1 - u)); label.style.clipPath = 'polygon(' + P.join(',') + ')';
    // shown once the handwriting is here, or after a moment without it
    const show = () => label.classList.add('ready'); try { const f = new FontFace('Nook Note', 'url(shared/fonts/NookHand.ttf)'); document.fonts.add(f); f.load().then(show, show); } catch (e) { show(); } setTimeout(show, 1500); }
  // ---- the drawing
  const pic = getComputedStyle(root).getPropertyValue('--poster').trim().replace(/^url\(["']?|["']?\)$/g, ''); if (!box || !pic || calm || /-real\.webp/.test(pic) || /[?&]nosketch\b/.test(location.search) || !window.Worker || !HTMLCanvasElement.prototype.transferControlToOffscreen) return;
  const paint = window.NOOK_PAINT; let pen = null; const away = () => { root.classList.remove('painted'); box.classList.remove('sketch'); box.textContent = ''; if (pen) pen.terminate(); pen = null; };
  try { if (paint && paint.bad) { pen = paint.pen; throw 0; } const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h))), mk = () => { const c = document.createElement('canvas'); c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); box.appendChild(c); return c.transferControlToOffscreen(); };
    pen = paint ? paint.pen : new Worker('shared/sketch-pen.js'); pen.onerror = away; pen.onmessage = e => { if (e.data === 'cannot') away(); };
    box.classList.add('sketch'); let wash, ink; if (paint) { ink = mk(); wash = mk(); } else { wash = mk(); ink = mk(); } pen.postMessage(paint ? {wash, ink, paint: true} : {wash, ink, pic: new URL(pic, document.baseURI).href, lines: new URL(pic.replace(/\.webp.*/, '.ink'), document.baseURI).href}, [wash, ink]);
    // how far along the real thing is, so the colour keeps step with it
    const tell = () => { if (!pen) return; if (!box.isConnected) return away(); const N = window.NOOK, p = N && N.times ? N.times.length / N.parts.length : 0, done = !document.getElementById('load'); pen.postMessage(done ? 1 : Math.min(p, 1) * .9); if (done && paint) { const gone = () => box.isConnected ? setTimeout(gone, 200) : away(); gone(); } else if (done) { box.classList.add('dry'); setTimeout(away, 1600); } else setTimeout(tell, 90); }; tell();
    addEventListener('resize', () => { if (Math.abs(innerWidth - w) > 2) away(); });   // turned on its side: the plain picture fits any shape
  } catch (e) { away(); } })();
