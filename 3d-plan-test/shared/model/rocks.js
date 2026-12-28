// ===== Weathered rocks =====
// The big rocks around the pond and creek get the look of the real ones (photos/pond.jpg and creek.jpg): honey sandstone with dark rust stains across the top, pale crusts and fine pits, and a few rough orange ones. Each keeps its own colour underneath, so honey stays honey.
// (This kind of material is never told where the camera is, so eyeAt passes it in.) It is worked out as the rocks are painted, so nothing is added to the scene. The fine grain fades out with distance, where it would only shimmer.
const rocks = (() => { const U = {rkK: {value: 1}, eyeAt: {value: camera.position}}, done = []; M.stone.concat([M.redrock]).forEach(m => { const key = m.customProgramCacheKey; if (!/nook-stone/.test(key.call(m))) return; done.push(m); const was = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was.call(m, s, r); Object.assign(s.uniforms, U); s.fragmentShader = 'uniform float rkK; uniform vec3 eyeAt;\n' + s.fragmentShader.replace('#include <fog_fragment>', `if (rkK > .01) { float d = length(eyeAt - vPw), near = 1. - smoothstep(5., 16., d); vec3 q = vPw, n = normalize(vPn), c = gl_FragColor.rgb; float l = dot(c, vec3(.3, .59, .11)), up = smoothstep(-.15, .65, n.y);
      float a = pn(q * 1.7 + 4.), b = pn(q * 6.1 + a * 3.), e = smoothstep(.22, .78, pn(q * 21.)), g = near > .01 ? smoothstep(.25, .75, pn(q * 47.) * .6 + pn(q * 90.) * .4) : .5, kind = pn(floor(q * .8 + a) * 1.7 + 9.);
      float rough = smoothstep(.56, .66, kind) * .6;
      c = mix(c, l * vec3(1.42, .93, .50), .30 + .25 * rough);
      float stain = smoothstep(.50, .60, a * .56 + b * .32 + e * .12 + .16 * (g - .5) * near) * up; c = mix(c, l * vec3(.80, .42, .27), stain * .72);
      float rust = smoothstep(.54, .64, b * .55 + e * .30 + g * .15) * (1. - stain); c = mix(c, l * vec3(1.42, .74, .30), rust * (.40 + .35 * rough));
      float crust = smoothstep(.56, .64, pn(q * 3.3 + 31.) * .60 + e * .25 + g * .15) * (.35 + .65 * up); c = mix(c, l * vec3(1.26, 1.12, .86), crust * .50);
      c *= 1. + (b - .5) * .34 + (e - .5) * (.15 + .16 * rough) + near * (g - .5) * (.34 + .20 * rough);
      c *= 1. - near * (.20 + .22 * rough) * smoothstep(.60, .82, pn(q * 71. + 5.) * .75 + b * .25) - .30 * smoothstep(.030, .0, abs(pn(q * 2.4 + 17.) - .5)) * smoothstep(.45, .6, b);
      c *= mix(.80, 1., smoothstep(-.7, .1, n.y)); gl_FragColor.rgb = mix(gl_FragColor.rgb, c, rkK); }\n#include <fog_fragment>`); }; m.customProgramCacheKey = () => key.call(m) + '-weathered'; m.needsUpdate = true; });
  return {U, done, show(on) { U.rkK.value = on ? 1 : 0; }}; })();
