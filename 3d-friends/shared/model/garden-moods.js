// ===== three more lights for the garden: first light, after rain and golden hour =====
// Each one borrows day or dusk for its lamps, birds and sounds, and brings its own sun, sky, mist and colour.
const moods = (() => { const T = THREE, D = PURE.day, K = PURE.dusk;
  const MOOD = {
    first: {base: 'dusk', name: 'First light', light: Object.assign({}, K, {hemi: [.62, 0xEBDCDD, 0xE6C4A4], sun: [.50, 0xFFB79A, -24, 11, -40], fill: .16, near0: 9, far0: 150, halo: .4, house: .45, inside: .7, fog: 0xF1D6C6, far: 0x584A4C, near: 0x4A3B26, foot: 0x453C28, haze: 0xCFA58E}),
      sky: [[1, .83, .74], [.94, .84, .82], [.62, .74, .86], [1, .90, .86], [1, .66, .50]], look: [[1.02, .985, .95], [.060, .044, .046], .96, [.55, .34, .27], .35]},
    rain: {base: 'day', name: 'After rain', wet: .85, bow: 1, light: Object.assign({}, D, {hemi: [.80, 0xE6EEEE, 0xD5CDB4], sun: [.60, 0xFFEBC4, -22, 13, -40], near0: 20, far0: 175, fog: 0xD3DDD8, far: 0x4F646E, near: 0x41513F, foot: 0x4A5C3C, haze: 0xA9BABB}),
      sky: [[.90, .91, .85], [.66, .77, .81], [.46, .60, .70], [.97, .97, .95], [1, .93, .76]], look: [[.95, 1, .98], [.018, .028, .030], 1.18, [.18, .17, .12], 0]},
    gold: {base: 'day', name: 'Golden hour', light: Object.assign({}, D, {hemi: [.64, 0xFBE3CC, 0xE8BE90], sun: [.86, 0xFFC27A, -16, 15, 40], near0: 30, far0: 210, fog: 0xF3D3A4, far: 0x6A6872, near: 0x54503A, foot: 0x54502E, haze: 0xD2A983}),
      sky: [[1, .84, .58], [.90, .84, .74], [.48, .68, .82], [1, .92, .78], [1, .70, .34]], look: [[1.06, .965, .90], [.058, .032, .034], .98, [.62, .42, .18], 0]}};
  const ORDER = ['day', 'rain', 'gold', 'dusk', 'night', 'storm', 'first'], NAME = {day: 'Day', dusk: 'Dusk', night: 'Night', storm: 'Storm'}; Object.keys(MOOD).forEach(k => { NAME[k] = MOOD[k].name; });
  let now = mode, mine = false, bowK = 0; const felt = v => { if (gardenFelt) gardenFelt.mood = v; };
  // the rainbow sits opposite the sun, as a real one does, so it is only there when the sun is behind you
  const bU = {uS: {value: V3(0, 1, 0)}, uK: {value: 0}}, bow = new T.Mesh(new T.SphereGeometry(390, 40, 24), new T.ShaderMaterial({side: T.BackSide, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: bU, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = vec4(p.xy, p.w * .99998, p.w); }',
    fragmentShader: 'varying vec3 vD; uniform vec3 uS; uniform float uK; vec3 band(float t){ return clamp(vec3(1. - abs(t - .82) * 3.2, 1. - abs(t - .50) * 3., 1. - abs(t - .20) * 3.2), 0., 1.) + vec3(.35, 0., .5) * smoothstep(.22, 0., t) * step(0., t); } void main(){ vec3 d = normalize(vD); float a = degrees(acos(clamp(dot(d, -uS), -1., 1.))), t = (a - 39.6) / 3.2, u = (54.2 - a) / 3.6; vec3 c = band(t) * smoothstep(-.12, .15, t) * smoothstep(1.12, .85, t) * .19 + band(u) * smoothstep(-.12, .15, u) * smoothstep(1.12, .85, u) * .035; c += vec3(.045) * smoothstep(40., 30., a); gl_FragColor = vec4(c * uK * smoothstep(-.01, .05, d.y), 1.); }'})); bow.renderOrder = -4; bow.frustumCulled = false; bow.raycast = () => {}; bow.visible = false; scene.add(bow);
  // ---- moving between them
  const leave = () => { if (!MOOD[now]) return; if (!mineNow) { Object.assign(LIGHT, PURE); setAir(); } felt(null); };
  function choose(k) { const q = MOOD[k]; leave(); if (!q) { setMode(k); return; }
    mine = true; setMode(q.base); mine = false; now = k; Object.assign(LIGHT, PURE); LIGHT[q.base] = q.light; paintLight(q.light); skyColours(q.sky); felt(q.look); show(); }
  { const was = setMode; setMode = m => { if (!mine) { leave(); now = m; } was(m); if (!mine) show(); }; }
  // Live Weather, the tour and Watch a day paint their own sky, so the mood steps aside
  { const was = paintSky; paintSky = (...a) => { if (MOOD[now]) { now = mode; felt(null); show(); } return was(...a); }; }
  { const was = weather; weather = ms => { const q = MOOD[now]; if (q && q.wet) wet = Math.max(wet, still ? q.wet : Math.min(wet + .02, q.wet)); was(ms); const to = q && q.bow || 0; bowK += (to - bowK) * (still ? 1 : q && q.ease || .03); if (bowK < .004) bowK = 0; bow.visible = bowK > 0; if (bow.visible) { bU.uK.value = bowK; bU.uS.value.copy(sun.position).normalize(); bow.position.copy(camera.position); } }; }
  // ---- the light button steps through all six, and says the name for a moment
  const ICON = {storm: '<path d="M7 14.500a3.700 3.700 0 0 1-.3-7.400 5.300 5.300 0 0 1 10-1.200A4.300 4.300 0 0 1 17 14.500M12.800 10.500L9.800 15.500h4L10.800 21"/>', first: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 10V4M9.500 6.500L12 4l2.500 2.500M4.500 11.500l1.500 1.200M19.500 11.500L18 12.700"/>', rain: '<path d="M3.500 18a8.500 8.500 0 0 1 17 0M7 18a5 5 0 0 1 10 0M10.300 18a1.700 1.700 0 0 1 3.400 0"/>', gold: '<circle cx="12" cy="11" r="4"/><path d="M12 3.500v1.500M4.500 11H6M18 11h1.500M6.700 5.700l1 1M17.300 5.700l-1 1M3 19h18M7 22h10"/>'};
  const b = el('skyB'), say = document.createElement('div'); say.className = 'moodSay'; say.setAttribute('aria-hidden', 'true'); document.body.appendChild(say);
  { const s = document.createElement('style'); s.textContent = '.moodSay{position:fixed;transform:translate(-50%,-100%);z-index:30;padding:7px 14px;border-radius:99px;background:#FBF3E4;color:#3d2f25;font:600 15px/1.2 inherit;font-family:inherit;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .35s}.moodSay.on{opacity:1}'; document.head.appendChild(s); }
  const next = () => ORDER[(ORDER.indexOf(now) + 1) % ORDER.length];
  function show() { if (ICON[now]) b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[now] + '</svg>'; b.setAttribute('aria-label', NAME[now] + ' now. Change to ' + NAME[next()].toLowerCase()); }
  b.onclick = () => { choose(next()); const r = b.getBoundingClientRect(); say.textContent = NAME[now]; say.style.left = r.left + r.width / 2 + 'px'; say.style.top = r.top - 10 + 'px'; say.classList.add('on'); clearTimeout(show.t); show.t = setTimeout(() => say.classList.remove('on'), 1600); };
  show(); return {choose, get now() { return now; }, MOOD, ORDER}; })();
