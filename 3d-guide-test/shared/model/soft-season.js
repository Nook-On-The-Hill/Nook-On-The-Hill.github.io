// ---------- TEST ONLY: door sounds (switch in soft-test.js) ----------
// Indoors with the glass doors shut, everything from outside goes quieter and duller, and it opens up as the doors swing open.
// The doors stand open everywhere in the guide except in the little moment "Open the doors", so this reads how far they really are open. The side door isn't counted.
const softDoors = !softTest.asked ? null : (() => { const SHUT = {hz: 520, gain: .34}, T0 = .16;   // T0: about half a second to settle
  let leaves = null, open = 1, node = null, seen = 0; const find = () => leaves || (leaves = G.wL.children.filter(o => o.type === 'Group' && Math.abs(o.position.z - 2.93) < .03 && Math.abs(Math.abs(o.position.x) - .91) < .03));
  // 0 shut, 1 open as far as they go
  const doors = () => find().length ? lim(Math.max(...find().map(o => Math.abs(o.rotation.y))) / DOOR_OPEN, 0, 1) : 1;
  // everything from outside already runs through one filter, the wall. One volume is added after it, and only while this is switched on
  const put = h => { node = h.ctx.createGain(); h.wall.disconnect(h.lv.master); h.wall.connect(node); node.connect(h.lv.master); };
  const top = () => whereAmI() === 'out' ? 18000 : 3000, rest = h => { api.busy = false; h.wall.frequency.setTargetAtTime(top(), h.ctx.currentTime, .1); };
  const away = h => { if (!node) return; if (api.busy) rest(h); h.wall.disconnect(node); node.disconnect(); h.wall.connect(h.lv.master); node = null; open = 1; };
  function tick(h) { if (!softTest.on('doors')) { away(h); return; } if (!node) put(h); const t = h.ctx.currentTime, dt = lim(t - seen, 0, .1); seen = t; const want = underRoof() ? doors() : 1; open += (want - open) * (1 - Math.exp(-dt / T0));
    if (open > .995 && want > .995) { open = 1; if (api.busy) { rest(h); node.gain.setTargetAtTime(1, t, .05); } return; }
    // takes the place of the usual wall setting and of the moment's own, so nothing is muffled twice
    api.busy = true; h.wall.frequency.setTargetAtTime(SHUT.hz * Math.pow(top() / SHUT.hz, open), t, .02); node.gain.setTargetAtTime(SHUT.gain + (1 - SHUT.gain) * open, t, .02); }
  const api = {doors, busy: false, SHUT, get open() { return open; }, get node() { return node; }};
  // after the usual sound settings each frame. It only ever adjusts sound that a tap has already started
  { const was = birdLife; birdLife = ms => { was(ms); const h = hum; if (h && !h.softly) { h.softly = true; const set = h.set; h.set = () => { set.call(h); tick(h); }; } }; } return api; })();
