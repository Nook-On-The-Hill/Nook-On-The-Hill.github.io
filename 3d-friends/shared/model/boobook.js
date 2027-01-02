// ---------- After dark: a boobook calling from the trees ----------
// Australian boobook (Ninox boobook): "boo-book", the second note lower than the first, over and over at an easy pace, then a long quiet. Benj has heard one at the Nook. Heard, never seen.
// Made here from tones, no recording. It calls all year. Softer with distance, faint indoors, and it follows the sound button and the wildlife slider
const boobook = (() => { const AT = [[-34, -14], [-30, 24]].map(p => V3(p[0], 9 + hill(p[0], p[1]), p[1])); let kit = null, next = 0, seen = 0, tree = 0;
  function make(ctx) { const rate = ctx.sampleRate, b = ctx.createBuffer(1, Math.round(rate * .95), rate), d = b.getChannelData(0);
    // one hoot: a round, breathy note that swells and sinks a little in pitch
    const hoot = (at, secs, f, v) => { let p = 0, low = 0; const a = Math.round(at * rate), n = Math.round(secs * rate); for (let i = 0; i < n; i++) { const k = i / n, e = Math.min(1, k / .16) * Math.pow(Math.min(1, (1 - k) / .42), 1.4), hz = f * (.965 + .05 * Math.sin(Math.PI * Math.min(1, k * 1.25)) - .03 * k); p += 2 * Math.PI * hz / rate; low += .10 * (Math.random() * 2 - 1 - low); d[a + i] += v * e * (Math.sin(p) + .10 * Math.sin(2 * p) + .035 * Math.sin(3 * p) + .10 * low); } };
    hoot(.02, .27, 790, .8); hoot(.42, .36, 655, .72);
    // a soft bounce off the trees, so it sits back in the dark
    const ir = ctx.createBuffer(2, Math.round(rate * 1.3), rate); for (let c = 0; c < 2; c++) { const e = ir.getChannelData(c); let s = 0; for (let i = 0; i < e.length; i++) { s += .35 * (Math.random() * 2 - 1 - s); e[i] = s * Math.pow(1 - i / e.length, 3); } }
    const out = ctx.createGain(), echo = ctx.createConvolver(), wet = ctx.createGain(); out.gain.value = 0; wet.gain.value = .55; echo.buffer = ir; echo.connect(wet); wet.connect(out); out.connect(hum.wall); return kit = {ctx, b, out, echo, live: []}; }
  const right = V3(0, 0, 0), to = V3(0, 0, 0), pan = p => { right.set(1, 0, 0).applyQuaternion(camera.quaternion); to.copy(p).sub(camera.position).normalize(); return lim(to.dot(right) * .65, -.65, .65); };
  // one turn: six to eleven calls about two and a half seconds apart, then half a minute or more of nothing
  function turn() { const k = kit, n = 6 + Math.floor(Math.random() * 6), t0 = k.ctx.currentTime + .1, x = pan(AT[tree]); let t = t0; for (let i = 0; i < n; i++) { const s = k.ctx.createBufferSource(), g = k.ctx.createGain(), p = side(k.ctx, x, k.out); s.buffer = k.b; s.playbackRate.value = .992 + Math.random() * .016; g.gain.value = (i === 0 ? .6 : i === 1 ? .8 : 1) * (.9 + Math.random() * .1); s.connect(g); g.connect(p); g.connect(k.echo); s.start(t); k.live.push(s); s.onended = () => { g.disconnect(); k.live.splice(k.live.indexOf(s), 1); }; t += 2.35 + Math.random() * .5; }
    api.last = {n, from: t0, to: t}; if (Math.random() < .35) tree = 1 - tree; return t - t0 + 28 + Math.random() * 45; }
  const may = () => mode === 'night' && soundOn && !!mix.wild && !dayRun && !quiz && !ear && !document.hidden && wx.storm < .3 && wx.rain < .3;
  const level = () => { const d = Math.min(...AT.map(p => p.distanceTo(camera.position))); return .05 * loud('wild') * lim(1.5 / (1 + d * .03), .5, 1) * (whereAmI() !== 'out' ? .16 : underRoof() ? .38 : 1); };
  function tick(ms) { if (ms - seen < 200) return; seen = ms; if (!hum || !hum.wall || hum.ctx.state !== 'running') return; if (!may()) { if (kit) { kit.out.gain.setTargetAtTime(0, hum.ctx.currentTime, .15); kit.live.forEach(s => { try { s.stop(hum.ctx.currentTime + .6); } catch (e) {} }); } next = 0; return; }
    if (!kit) make(hum.ctx); kit.out.gain.setTargetAtTime(level(), hum.ctx.currentTime, .4); if (!next) next = ms + 9000 + Math.random() * 8000; if (ms > next) next = ms + turn() * 1000; }
  const api = {tick, make, turn, level, may, last: null, get kit() { return kit; }}; { const h = extras.lamps; extras.lamps = () => { h(); tick(performance.now()); }; } return api; })();
