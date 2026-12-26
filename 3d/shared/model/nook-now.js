// ===== Live Weather (called Nook now in the code) =====
// The guide always opens on a beautiful spring day. This button swaps it for the real light and weather at the Nook, and back again.
// The light comes from the date and time: where the sun and moon really are. The weather comes from the weather link.
const RAD = Math.PI / 180, sinD = a => Math.sin(a * RAD), cosD = a => Math.cos(a * RAD);
let nowAt = null; const nowMs = () => nowAt === null ? Date.now() : nowAt;   // nowAt is only for testing another time
// Height above the horizon and compass direction, in degrees, for the Grampians area
function skySpot(ra, dec, d) { const H = 280.46062 + 360.98564737 * d + 142.6 - ra, la = -37.2, alt = Math.asin(sinD(la) * sinD(dec) + cosD(la) * cosD(dec) * cosD(H)) / RAD, az = Math.atan2(-cosD(dec) * sinD(H), sinD(dec) * cosD(la) - cosD(dec) * cosD(H) * sinD(la)) / RAD; return {alt, az: (az + 360) % 360}; }
const fromEcliptic = (lon, lat, d) => { const e = 23.4393 - 3.6e-7 * d, dec = Math.asin(sinD(lat) * cosD(e) + cosD(lat) * sinD(e) * sinD(lon)) / RAD, ra = Math.atan2(sinD(lon) * cosD(e) - Math.tan(lat * RAD) * sinD(e), cosD(lon)) / RAD; return skySpot(ra, dec, d); };
const days2000 = ms => ms / 864e5 - 10957.5;
function sunAt(ms) { const d = days2000(ms), g = 357.528 + 0.9856003 * d; return fromEcliptic(280.46 + 0.9856474 * d + 1.915 * sinD(g) + 0.02 * sinD(2 * g), 0, d); }
function moonAt(ms) { const d = days2000(ms), T = d / 36525, lon = 218.32 + 481267.881 * T + 6.29 * sinD(135 + 477198.87 * T) - 1.27 * sinD(259.3 - 413335.36 * T) + 0.66 * sinD(235.7 + 890534.22 * T) + 0.21 * sinD(269.9 + 954397.74 * T) - 0.19 * sinD(357.5 + 35999.05 * T) - 0.11 * sinD(186.5 + 966404.03 * T), lat = 5.13 * sinD(93.3 + 483202.02 * T) + 0.28 * sinD(228.2 + 960400.89 * T) - 0.28 * sinD(318.3 + 6003.15 * T) - 0.17 * sinD(217.6 - 407332.21 * T), p = fromEcliptic(lon, lat, d); p.alt -= 0.95 * cosD(p.alt); return p; }
// Into the model's own directions, where north is -SOUTH and east is -RIGHT
const towards = p => SOUTH.clone().multiplyScalar(-cosD(p.az) * cosD(p.alt)).addScaledVector(RIGHT, -sinD(p.az) * cosD(p.alt)).add(V3(0, sinD(p.alt), 0));
// Cloud, from how much sunlight reaches the station compared with a clear sky. Only while the sun is well up. Otherwise it is not known, so it is left out.
function cloudNow(q) { const s = sunAt(q.at); if (!has(q.solar) || s.alt < 12) return null; const c = sinD(s.alt), clear = 1098 * c * Math.exp(-0.057 / c); return lim((0.85 - q.solar / clear) / 0.6, 0, 1); }
// ---- the colour of the light at each height of the sun
const PURE = Object.assign({}, LIGHT), PAIR = Object.assign({}, AIR), cA = new THREE.Color(), cB = new THREE.Color(), mixC = (a, b, k) => cA.set(a).lerp(cB.set(b), k).getHex(), mixN = (a, b, k) => a + (b - a) * k;
const mixLight = (a, b, k) => Object.assign({}, a, {hemi: [mixN(a.hemi[0], b.hemi[0], k), mixC(a.hemi[1], b.hemi[1], k), mixC(a.hemi[2], b.hemi[2], k)], sun: [mixN(a.sun[0], b.sun[0], k), mixC(a.sun[1], b.sun[1], k)], fill: mixN(a.fill, b.fill, k), near0: mixN(a.near0 || 70, b.near0 || 70, k), far0: mixN(a.far0 || 260, b.far0 || 260, k), glint: mixC(a.glint, b.glint, k), fog: mixC(a.fog, b.fog, k), far: mixC(a.far, b.far, k), near: mixC(a.near, b.near, k), foot: mixC(a.foot, b.foot, k), haze: mixC(a.haze, b.haze, k), sky: a.sky.map((v, i) => v.map((n, j) => mixN(n, b.sky[i][j], k)))});
// sky: colour at the horizon, a little higher, overhead, on the clouds, then the glow round the sun
const STEPS = (() => { const day = Object.assign({}, PURE.day, {sky: [[0.985, 0.90, 0.77], [0.74, 0.875, 0.91], [0.42, 0.69, 0.86], [1, 0.975, 0.925], [1, 0.80, 0.48]]}), dusk = Object.assign({}, PURE.dusk, {sky: [[0.99, 0.61, 0.40], [0.88, 0.63, 0.54], [0.38, 0.48, 0.64], [1, 0.70, 0.50], [1, 0.52, 0.20]]}), night = Object.assign({}, PURE.night, {sky: [[0.20, 0.26, 0.36], [0.10, 0.18, 0.30], [0.03, 0.09, 0.18], [0.16, 0.2, 0.28], [0.1, 0.1, 0.12]]});
  const high = Object.assign({}, day, {hemi: [0.70, 0xF7F6F0, 0xE9D3B0], sun: [0.50, 0xFFF0D6], fog: 0xEEE6D2, haze: 0xC6CEC6, sky: [[0.93, 0.92, 0.86], [0.70, 0.86, 0.93], [0.36, 0.64, 0.86], [1, 0.99, 0.97], [1, 0.92, 0.74]]});
  const low = Object.assign(mixLight(day, dusk, 0.4), {sun: [0.66, 0xFFB46A]}), set = Object.assign(mixLight(day, dusk, 0.85), {sun: [0.34, 0xFF8748]}), gone = mixLight(dusk, night, 0.4); low.hemi[1] = 0xF0DAC4; set.hemi[1] = mixC(set.hemi[1], 0xE8C4AC, 0.45); [[low, 0.13], [set, 0.31], [gone, 0.13]].forEach(p => { p[0].hemi = [p[0].hemi[0] + p[1], p[0].hemi[1], p[0].hemi[2]]; }); gone.sun = [0, 0xFF8748]; gone.sky = [[0.62, 0.45, 0.42], [0.36, 0.38, 0.48], [0.12, 0.21, 0.36], [0.44, 0.38, 0.44], [0.7, 0.36, 0.24]];
  return [[-12, night], [-5, gone], [-0.8, Object.assign({}, set, {sun: [0, 0xFF8748]})], [1, set], [6, low], [18, day], [50, high]]; })();
function lightFor(alt) { if (alt <= STEPS[0][0]) return STEPS[0][1]; for (let i = 1; i < STEPS.length; i++) if (alt < STEPS[i][0]) return mixLight(STEPS[i - 1][1], STEPS[i][1], (alt - STEPS[i - 1][0]) / (STEPS[i][0] - STEPS[i - 1][0])); return STEPS[STEPS.length - 1][1]; }
// ---- the moon, lit from where the sun really is, so its shape is right too
const moonBall = (() => { const u = {uS: {value: V3(0, 1, 0)}}, m = new THREE.Mesh(new THREE.SphereGeometry(4.6, 32, 20), new THREE.ShaderMaterial({transparent: true, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 vN; void main(){ vN = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = vec4(p.xy, p.w * .99997, p.w); }', fragmentShader: 'varying vec3 vN; uniform vec3 uS; void main(){ vec3 n = normalize(vN); float l = smoothstep(-.04, .22, dot(n, uS)), k = .95 + .05 * sin(n.x * 2.3 + 1.) * cos(n.y * 2.9 + n.z * 1.7); gl_FragColor = vec4(vec3(1., .96, .87) * k, .05 + .95 * l); }'})); m.renderOrder = -4.5; m.frustumCulled = false; m.raycast = () => {}; m.visible = false; m.dir = V3(0, 1, 0); m.sun = u.uS.value; m.onBeforeRender = () => {}; scene.add(m); return m; })();
{ const was = nightSky; nightSky = ms => { was(ms); if (moonBall.visible) moonBall.position.copy(camera.position).addScaledVector(moonBall.dir, 270); }; }
// ---- the Dusk button: the peach sky from just before sunset in Watch a day, with the lamps already on. It stays the same all year
const DUSK = (() => { const q = lightFor(0.8); Object.assign(PURE.dusk, {hemi: q.hemi, sun: [0.42, q.sun[1], ...PURE.dusk.sun.slice(2)], fog: q.fog, far: q.far, near: q.near, foot: q.foot, haze: q.haze}); LIGHT.dusk = PURE.dusk; const warm = [[1, 0.62, 0.42], [0.92, 0.66, 0.56], [0.44, 0.53, 0.68], [1, 0.74, 0.55], [1, 0.54, 0.22]]; return {sky: q.sky.map((c, i) => c.map((v, j) => (v + 2 * warm[i][j]) / 3))}; })();
// ---- switching
let mineNow = false; const plainSky = ['uLo', 'uMi', 'uHi', 'uCl', 'uGl'].map(k => spring.sky[k].value.clone());
function skyColours(l) { ['uLo', 'uMi', 'uHi', 'uCl', 'uGl'].forEach((k, i) => { const v = spring.sky[k].value; if (l) v.fromArray(l[i]); else v.copy(plainSky[i]); }); }
function putBack() { Object.assign(LIGHT, PURE); Object.assign(AIR, PAIR); skyColours(null); spring.sky.uSun.value = sunShow = 1; skyM.uniforms.uAu.value = AURORA; skyM.uniforms.uV.value = skyM.uniforms.uB.value = 1; moonBall.visible = false; }
// Lamps, glass and fire come up gently between day and dusk, and again between dusk and night
const LAMPS = ['glass', 'fire', 'lamp', 'salt', 'candle', 'water', 'halo', 'glow', 'inside', 'house', 'bath'], mixLamps = (a, b, k) => { const q = {}; LAMPS.forEach(n => { q[n] = LAMPS.indexOf(n) < 6 ? mixC(a[n], b[n], k) : mixN(a[n], b[n], k); }); return q; };
// Paint the sky, sun, moon and lamps for any moment. swap is how to change between day, dusk and night
function paintSky(ms, swap) {
  const s = sunAt(ms), mo = moonAt(ms), m = s.alt > 3 ? 'day' : s.alt > -7 ? 'dusk' : 'night', sd = towards(s), md = towards(mo), lit = (1 - sd.dot(md)) / 2, dark = step01(-7, -12, s.alt), moonlight = Math.pow(lit, 1.5) * step01(0, 14, mo.alt) * dark;
  const q = Object.assign({}, PURE[m], lightFor(s.alt), m === 'day' ? mixLamps(PURE.day, PURE.day, 0) : m === 'dusk' ? mixLamps(PURE.day, PURE.dusk, step01(3, 0, s.alt)) : mixLamps(PURE.dusk, PURE.night, dark));
  // the light falls from the real sun, or from the real moon once it is dark
  const from = towards(m === 'night' ? {alt: Math.max(mo.alt, 12), az: mo.az} : {alt: Math.max(s.alt, -5), az: s.az}).multiplyScalar(m === 'night' ? 60 : 70);
  q.sun = m === 'night' ? [0.26 * moonlight, 0x8fa8ea, from.x, from.y, from.z] : [q.sun[0], q.sun[1], from.x, from.y, from.z]; if (m === 'night') q.hemi = [q.hemi[0] * (1 + (0.3 * moonlight - 0.22) * dark), q.hemi[1], q.hemi[2]];
  Object.assign(LIGHT, PURE); LIGHT[m] = q; const k = m === 'day' ? step01(12, 3, s.alt) * 0.6 : m === 'dusk' ? step01(0, -7, s.alt) * 0.7 : 0, to = m === 'day' ? 'dusk' : 'night'; Object.assign(AIR, PAIR); AIR[m] = PAIR[m].map((c, i) => mixC(c, PAIR[to][i], k));
  const u = skyM.uniforms; skyColours(q.sky); spring.sky.uSun.value = step01(-0.8, 0.6, s.alt); u.uAu.value = 0; u.uV.value = step01(-6, -14, s.alt) * (1 - 0.65 * moonlight); u.uB.value = step01(-7, -13, s.alt); u.uLo.value.fromArray(q.sky[0]); u.uMi.value.fromArray(q.sky[1]); u.uHi.value.fromArray(q.sky[2]);
  const top = s.az > 180 ? ranges.crest(298.4 - s.az) : 0.5; sunShow = step01(top - 1.1, top + 1.3, s.alt);   // the ranges are to the west, so the sun is gone sooner in the evening, and soonest behind the high part in summer
  moonBall.visible = mo.alt > 0 && s.alt < 0; moonBall.dir.copy(md); moonBall.sun.copy(sd);
  if (m !== mode) { mineNow = true; swap(m); mineNow = false; } else paintLight(q); return s;
}
function nowTick() { if (dayRun || tourRun) return; if (!wxOn || zoomed || document.hidden) { nowWords(); return; } paintSky(nowMs(), setMode); nowWords(); }
// The weather button shows the temperature. No reading, or one over an hour old, and it goes back to the cloud.
function nowWords() { const t = wxNow && wxFresh() && has(wxNow.t) ? Math.round(wxNow.t) + '\u00b0' : ''; el('wxDeg').textContent = t; TOOLB.classList.toggle('warm', !!t); TOOLB.setAttribute('aria-label', PANELS.weather[0] + (t ? ', ' + t : '') + (wxOn ? '. Live Weather is on' : '')); marks(); }
function nookNow(on) { if (on === wxOn) return; if (dayRun) dayStop(false); wxOn = on; setAir(); if (on) nowTick(); else { putBack(); mineNow = true; setMode('day'); mineNow = false; nowWords(); } showWeather(); }
// Choosing day, dusk or night by hand, or going to see a bird, turns Live Weather off
{ const was = setMode; setMode = m => { const left = wxOn && !mineNow; if (left) { wxOn = false; putBack(); setAir(); } was(m); if (!mineNow) skyColours(m === 'dusk' ? DUSK.sky : null); if (left) { nowWords(); showWeather(); } }; }
setInterval(nowTick, 60000); document.addEventListener('visibilitychange', nowTick); nowWords();
