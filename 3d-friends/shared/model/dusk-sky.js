// ---------- Dusk, from the owner's photos: gold and orange along the ridge where the sun has gone down ----------
// About one visit in eight, dusk is the full pink and purple one instead. It is chosen once per visit. ?pinksky in the address always shows it, and ?goldsky never does
const duskSky = (() => { const T = THREE, S = spring.sky, tint = (hex, to, k) => mixC(hex, to, k), low = V3(0, 0, 0);
  const pink = (() => { if (/[?&]pinksky\b/.test(location.search)) return true; if (/[?&]goldsky\b/.test(location.search)) return false; let v = null; try { v = sessionStorage.getItem('nookSky'); } catch (e) {} if (!v) { v = Math.random() < 1 / 8 ? 'pink' : 'gold'; try { sessionStorage.setItem('nookSky', v); } catch (e) {} } return v === 'pink'; })();
  // sky, as in nook-now: at the horizon, a little higher, overhead, on the clouds, round the sun. Then the band along the ridge, and the light under the clouds
  const SKY = pink ? [[.95, .56, .54], [.82, .54, .62], [.47, .44, .64], [.94, .58, .62], [1, .46, .40]] : null, BAND = pink ? [1, .46, .38] : [1, .45, .22], UNDER = pink ? [1, .50, .52] : [1, .55, .38];
  // how much of the evening glow there is, from the height of the sun
  const eve = alt => step01(9, 2.5, alt) * step01(-9.5, -4, alt); let west = true;
  function dress(q, alt) { const k = eve(alt), back = step01(13, 4, alt) * .55;
    // in the morning the sun is behind the house, so the ranges catch it first
    if (!west) { const up = step01(-.4, 1.4, alt) * step01(16, 7, alt); return up ? Object.assign({}, q, {near: tint(q.near, 0x52442E, up), far: tint(q.far, 0x5E5350, up), foot: tint(q.foot, 0x4A4430, up), sun: [Math.max(q.sun[0], .5 * up), ...q.sun.slice(1)]}) : q; }
    if ( (!k && !back)) return q; q = Object.assign({}, q);
    // with the sun behind them the ranges go dark
    q.near = tint(q.near, PURE.dusk.near, back); q.far = tint(q.far, PURE.dusk.far, back); q.foot = tint(q.foot, PURE.dusk.foot, back);
    if (pink) { const fade = step01(-7, -1, alt) * .6 + .4; q.sky = q.sky.map((c, i) => c.map((v, j) => v + (SKY[i][j] * fade - v) * k * .92)); q.hemi = [q.hemi[0], tint(q.hemi[1], 0xD79AC0, .28 * k), tint(q.hemi[2], 0xC98BA0, .18 * k)]; q.sun = [q.sun[0], tint(q.sun[1], 0xFF7F74, .35 * k), ...q.sun.slice(2)]; q.fog = tint(q.fog, 0xC07F98, .6 * k); q.haze = tint(q.haze, 0x7D4668, .7 * k); q.near = tint(q.near, 0x2A1626, .6 * k); q.far = tint(q.far, 0x3A2450, .7 * k); q.foot = tint(q.foot, 0x22141F, .5 * k); }
    return q; }
  // the Dusk button: the sun has just gone behind the second range
  const GONE = 1.6; { PURE.dusk.sun[0] = .31; const q = dress(Object.assign({}, PURE.dusk, {sky: DUSK.sky}), GONE); DUSK.sky = q.sky; delete q.sky; Object.assign(PURE.dusk, q); LIGHT.dusk = PURE.dusk; }
  // Live Weather, Watch a day, the bath, the campfire and the tour all paint their sky from the time of day
  { const was = lightFor; lightFor = alt => dress(was(alt), alt); }
  let glow = 0, hand = false; { const was = paintSky; paintSky = (ms, ...a) => { const s = sunAt(ms); west = s.az > 180; hand = false; const r = was(ms, ...a); west = true; deep = step01(-1, -6.5, s.alt); morn = s.az < 180 ? step01(-6, -1, s.alt) * step01(14, 5, s.alt) : 0; glow = west && s.az > 180 ? eve(s.alt) * (s.alt > 0 ? step01(9, 1, s.alt) * .4 + .6 : 1) : 0; return r; }; }
  { const was = skyColours; skyColours = l => { was(l); deep = 0; if (!l) glow = 0; hand = l === DUSK.sky; if (hand) glow = 1; else if (l && (l === moods0('first') || l === moods0('gold') || l === moods0('rain'))) glow = l === moods0('gold') ? .62 : l === moods0('first') ? .4 : 0; else if (l && l.gold) glow = .3 * l.gold; morn = l && l === moods0('first') ? 1 : 0; }; }
  function moods0(k) { return typeof moods !== 'undefined' && moods.MOOD[k].sky; }
  // the land under it: see eve in garden-felt.js. It comes on with the glow and fades as night settles in. First light only gets a soft warm band above the ridge
  let morn = 0, deep = 0, F = null, begun = false; { const was = showHouse;   // the plants' part loads after this one, so it is looked up on the first picture
    showHouse = () => { was(); const k = begun ? .07 : 1; if (!begun) { begun = true; F = typeof gardenFelt !== 'undefined' && gardenFelt ? gardenFelt.U : null; if (F) { F.gEvC.value.set(...(pink ? [1, .52, .50] : [1, .62, .34])); const fire = spots.find(q => q.id === 'Creekside bench'); if (fire) F.gFire.value.set(...fire.p); } }
      if (F) F.gEv.value += ((mode === 'dusk' ? step01(.35, .95, glow) * (1 - .65 * deep) : 0) - F.gEv.value) * k; U.uMo.value += (morn - U.uMo.value) * k; }; }
  // the band and the streaks are drawn by the same sky as always, so there is nothing extra to draw
  const U = {uEv: {value: 0}, uMo: {value: 0}, uBd: {value: V3(...BAND)}, uUn: {value: V3(...UNDER)}, uDn: {value: V3(0, 0, 1)}}, m = (() => { let o = null; scene.traverse(q => { if (q.isMesh && q.material.uniforms && q.material.uniforms.uGl === S.uGl) o = q.material; }); return o; })(); Object.assign(m.uniforms, U);
  m.fragmentShader = 'uniform float uEv, uMo; uniform vec3 uBd, uUn, uDn;\n' + m.fragmentShader.replace('cl * .85', 'cl * .85 * (1. - .8 * uEv)').replace('gl_FragColor = vec4(c, 1.);', `if (uMo > .002) c = mix(c, vec3(1., .76, .47), uMo * .62 * exp(-max(h - .06, 0.) * 7.));
if (uEv > .002) { float n = max(dot(normalize(d.xz + 1e-5), uDn.xz), 0.), near = n * n * n, up = max(h - .05, 0.);
  // long, thin cloud: mauve grey inside, lit from underneath, and brighter towards the sun
  float az = atan(d.x, d.z) / 6.28318, y1 = .13 + h * 1.3 + .010 * sin(az * 50.), s1 = texture2D(tC, vec2(az * .8 + .34 + h * .25 + uT * .0005, y1)).a, s2 = texture2D(tC, vec2(az * 1.7 + .6 - h * .4 + uT * .0008, .06 + h * 2.6)).a, dn = s1 * .75 + s2 * .55, st = smoothstep(.12, .6, dn) * smoothstep(.07, .16, h) * smoothstep(.6, .25, h), lit = clamp(1.25 - smoothstep(.35, .95, dn) * 1.1, 0., 1.);
  c = mix(c, uBd, uEv * exp(-up * 9.) * (.16 + .74 * near)); c = mix(c, mix(c * vec3(.72, .66, .74), mix(uUn * .62 + c * .34, uUn, near), lit), uEv * st * (.42 + .4 * near)); c += uBd * uEv * .16 * pow(n, 14.) * exp(-up * 14.); }
gl_FragColor = vec4(c, 1.);`); m.needsUpdate = true;
  { const was = spring.tick; spring.tick = (ms, gap) => { if (hand && mode === 'dusk') sunShow = 0; was(ms, gap); U.uEv.value = glow; if (hand && mode === 'dusk') { S.uSun.value = 0; const d = S.uS.value; d.y = 0; d.normalize().multiplyScalar(Math.cos(.055)); d.y = Math.sin(.055); } low.copy(S.uS.value); low.y = 0; if (low.lengthSq() > 1e-6) U.uDn.value.copy(low.normalize()); }; }
  return {pink, eve, get glow() { return glow; }, get hand() { return hand; }}; })();
