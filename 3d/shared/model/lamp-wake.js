// ---------- TEST: the lamps coming on, one at a time ----------
// When day turns to dusk the house wakes up over about six seconds, as if someone is walking through it: kitchen, lounge, the wall lights, upstairs, the string lights, the candles, then the path lights.
// Nothing here is ever switched off. For those six seconds each light is only turned down while the picture is drawn, then given back, so however quickly someone taps through the lights none can be left dark. Night, and anyone who prefers less movement, get every lamp at once
const lampWake = (() => { const T = THREE, LONG = 6.4, zone = new T.Vector3(1, 1, 1), kept = [], lampDay = new T.Color(PURE.day.lamp), saltDay = new T.Color(PURE.day.salt), black = new T.Color(0); let from = -1, was = mode, hold = null;
  // [when it starts, how long it takes to warm up]
  const AT = {kitchen: [.4, .6], lounge: [1.4, .6], wall: [2.3, .5], up: [3, .6], string: [3.8, .5], pergola: [4.3, .5], jars: [4.5, .5], path: [4.7, .4], bath: [5.7, .6]}, at = (k, s, on = 0) => step01(AT[k][0] + on, AT[k][0] + on + AT[k][1], s);
  // the rooms' light was painted ahead of time, so each room swaps from a dim version of its daylight to its lamplight
  if (nestSoft) { const seen = new Set(), wk = {value: zone}, one = m => { if (!m || seen.has(m) || !m.isShaderMaterial || !m.uniforms.mixer) return; seen.add(m); m.uniforms.wake = wk; const fs = m.fragmentShader, cut = fs.lastIndexOf('void main(){'), body = fs.slice(cut + 12).replace(/\bmixer\b/g, 'mx').replace(/\bglowK\b/g, 'gk'), glow = /uniform[^;]*glowK/.test(fs) ? ' float gk = glowK * wk;' : '';
      m.fragmentShader = fs.slice(0, cut) + 'uniform vec3 wake; void main(){ float wk = P.y > 2.8 ? wake.z : mix(wake.x, wake.y, smoothstep(-1.1, .5, P.z)); vec3 mx = vec3(mixer.x + mixer.y * (1. - wk) * .48, mixer.y * wk, mixer.z);' + glow + body;
      const vs = m.vertexShader; if (/uniform[^;]*mixer/.test(vs)) { const v = vs.indexOf('void main(){'); m.vertexShader = vs.slice(0, v) + 'uniform vec3 wake; ' + vs.slice(v).replace(/\bmixer\b/g, 'mx').replace('N = normal;', 'N = normal; float wk = P.y > 2.8 ? wake.z : mix(wake.x, wake.y, smoothstep(-1.1, .5, P.z)); vec3 mx = vec3(mixer.x + mixer.y * (1. - wk) * .48, mixer.y * wk, mixer.z);'); } m.needsUpdate = true; };
    nestSoft.made.forEach(o => one(o.material)); treats.forEach(g => g.traverse(o => one(o.material))); one.seen = seen; }
  // turn something down for one picture. It is given back before the next one, unless something else has changed it since
  const num = (o, k, v) => { if (o[k] === v) return; kept.push([o, k, o[k], v]); o[k] = v; }, col = (c, a, k) => { const raw = c.clone(); c.copy(a).lerp(raw, k); kept.push([c, null, raw, c.clone()]); };
  const back = () => { while (kept.length) { const [o, k, raw, v] = kept.pop(); if (k === null) { if (o.equals(v)) o.copy(raw); } else if (o[k] === v) o[k] = raw; } };
  const deck = bathLight.parent, flames = [], strings = []; deck.children.forEach(o => { if (o.isSprite && o.material.blending === T.AdditiveBlending) flames.push(o); }); scene.traverse(o => { if (o.isPoints && o.parent.isInstancedMesh && o.parent.material === M.fairy) strings.push(o.material); });
  const busy = () => tourRun || ['bathing', 'waking', 'byFire', 'cupping', 'stargazing'].some(c => document.body.classList.contains(c));
  // evening only. Watch a day and Live Weather also pass through dusk at dawn, when the lamps are on their way off
  const evening = () => moods.now !== 'first' && !busy() && (dayRun ? dayRun.s > 13 : !wxOn || sunAt(nowMs() + 6e5).alt < sunAt(nowMs()).alt);
  function dim(s) { const k = at('kitchen', s), l = at('lounge', s), w = at('wall', s), u = at('up', s), f = at('string', s), pg = at('pergola', s), b = at('bath', s), mean = (k + l + u) / 3; zone.set(k, l, u);
    col(M.glass.emissive, black, mean); num(inLights[0], 'intensity', inLights[0].intensity * (k + l) / 2); num(inLights[1], 'intensity', inLights[1].intensity * u); num(houseLight, 'intensity', houseLight.intensity * l); col(M.lamp.emissive, lampDay, w); num(M.halo, 'opacity', M.halo.opacity * w); num(M.glow, 'opacity', M.glow.opacity * (.62 + .38 * l)); col(M.salt.emissive, saltDay, u);
    new Set(strings).forEach(m => num(m, 'opacity', m.opacity * f)); if (M.fairy.color) col(M.fairy.color, black, .5 + .5 * f);
    // the path lights come on one after another
    const g = extras.glow, n = g.pool.count, on = Math.round(n * lim((s - AT.path[0]) / 1.3, 0, 1)), p = on / (n || 1); num(g.pool, 'count', on); num(g.halo.geometry.drawRange, 'count', on); col(g.lit.emissive, black, p); g.fest.forEach(q => num(q.material, 'opacity', q.material.opacity * pg));
    if (gardenFelt) num(gardenFelt.U.gLamp, 'value', gardenFelt.U.gLamp.value * (w + pg + p) / 3);
    if (jars) jars.list.forEach((q, i) => { const j = at('jars', s, i * .3); num(q.lick.material, 'opacity', q.lick.material.opacity * j); num(q.glow.material, 'opacity', q.glow.material.opacity * j); num(nestSoft.uni.ck.value, i, nestSoft.uni.ck.value[i] * j); });
    num(bathLight, 'intensity', bathLight.intensity * b); num(M.candleGlow, 'opacity', M.candleGlow.opacity * b); flames.forEach(q => num(q.material, 'opacity', q.material.opacity * b)); }
  { const h = birdLife; birdLife = ms => { back(); h(ms); }; }
  { const h = extras.lamps; extras.lamps = () => { back(); h(); const now = performance.now() / 1000; if (mode !== was) { from = was === 'day' && mode === 'dusk' && !still && evening() ? now : -1; was = mode; } if (from < 0) { zone.set(1, 1, 1); return; } const s = hold === null ? now - from : hold; if (s >= LONG || busy()) { from = -1; zone.set(1, 1, 1); return; } dim(s); }; }
  { const h = paintLight; paintLight = q => { back(); h(q); if (mode !== 'dusk') zone.set(1, 1, 1); }; }
  return {AT, zone, get on() { return from >= 0; }, get kept() { return kept.length; }, at(s) { hold = s; if (s !== null) from = performance.now() / 1000; }}; })();
