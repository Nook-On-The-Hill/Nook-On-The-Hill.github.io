// ---------- The garden edges by the entry bridge, matched to the owner's videos of 15 September 2026 ----------
{ const lim = (v, a, b) => Math.min(b, Math.max(a, v)); let q = 143; const f = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  const plant = (x, z, r, h, c, k) => bushes[k].push([x, hill(x, z) + 0.03, z, r, h, r, new THREE.Color(c).multiplyScalar(0.98 + f() * 0.1).getHex(), f() * 6.3]);
  const keepBuds = r => { const l = bushes[0]; l[l.length - 1].n0 = r; };   // its old size, so the flowers on every other shrub stay as they were
  const clear = (x, z, d) => bushes.forEach(l => { for (let i = l.length - 1; i >= 0; i--) if (l[i].length > 5 && Math.hypot(l[i][0] - x, l[i][2] - z) < d) l.splice(i, 1); });

  // The bed beside the parking area: mulch right up to the bridge, held by a dark sleeper edge
  flat([[-11.3, -9.3], [-10.6, -8.75], [-10.75, -8.35], [-11.5, -8.15], [-12.5, -8.25], [-12.4, -9.2]], M.mulch, 0.05);
  const dark = mat(0x57493D), line = [[-10.55, -8.78], [-11.3, -9.3], [-11.72, -10.4], [-11.52, -12.2], [-11.66, -13.6], [-11.95, -14.8]];
  line.slice(1).forEach((b, i) => { const a = line[i], dx = b[0] - a[0], dz = b[1] - a[1]; box(0.17, 0.24, Math.hypot(dx, dz) + 0.08, dark, (a[0] + b[0]) / 2, 0.02, (a[1] + b[1]) / 2, {ry: Math.atan2(dx, dz)}); });
  clear(-12.55, -9.1, 0.3); clear(-12.75, -10.55, 0.3);
  plant(-11.75, -8.95, 0.85, 1.25, 0x3F5E33, 0);    // the big dark one on the bridge corner
  plant(-12.95, -7.35, 0.85, 1.6, 0x587440, 0);     // the round one behind it
  plant(-12.3, -10.45, 0.4, 0.68, 0xB5AE3C, 0);     // the little yellow one on the edge
  youngOnes.push([-12.6, -11.35, 0.38, 0xE6EDDA]); bushes[0].push([-12.6, 0, -11.35, 0.12]);
  [[-15.25, -12.75, 0.47, 0xffffff], [-14.85, -9.6, 0.43, 0xE6EDDA], [-13.95, -13.35, 0.42, 0xffffff], [-13.15, -11.1, 0.37, 0xCBD9CC], [-15.4, -10.9, 0.5, 0xffffff], [-12.35, -13.5, 0.4, 0xE6EDDA]].forEach(t => { youngOnes.push(t); bushes[0].push([t[0], 0, t[1], 0.12]); });   // a thicker row in front of the tank and the arch

  // Between the bridge and the house
  clear(-4.1, -8.4, 0.3); clear(-3.7, -7.7, 0.3); clear(-3.3, -5.6, 0.3); clear(-4.2, -5.2, 0.3); clear(-7, -5.6, 0.2); clear(-9, -3.6, 0.2);
  plant(-3.9, -8.2, 0.85, 0.44, 0x4C6A3C, 2);       // low and spreading, at the driveway edge
  plant(-3.75, -5.55, 0.85, 1.75, 0x6E7440, 0); keepBuds(0.68);      // tall and feathery, beside the pergola
  plant(-6.85, -5.45, 0.8, 0.85, 0x8296A0, 0); keepBuds(0.6);      // blue-grey
  plant(-9, -3.6, 1, 1.3, 0x47502F, 0); keepBuds(0.72);         // the dark reddish one past the bridge

  // Chunky pale stones along the driveway side of the garden
  const run = new THREE.CatmullRomCurve3([[-7.75, -8.62], [-7.2, -8.98], [-5, -9.12], [-2.8, -9.12], [-0.8, -8.45], [1, -7.72], [2.3, -6.55], [3.2, -5.5]].map(p => V3(p[0], 0, p[1])), false, 'centripetal');
  const tones = [0xF1E6CF, 0xE9D3AB, 0xD9B98A, 0xCFC7B8, 0xF6EFE2, 0xC99A66].map(c => new THREE.Color(c)), n = 270, st = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(0xffffff), n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const t = f(), p = run.getPointAt(t), d = run.getTangentAt(t), k = f() * 0.55 - 0.05, x = p.x - d.z * k, z = p.z + d.x * k, r = 0.062 + f() * 0.07;
    o.position.set(x, hill(x, z) + 0.07 + r * 0.45 + 0.1 * Math.sin(Math.PI * lim(k / 0.5, 0, 1)), z); o.rotation.set(f() * 0.6, f() * 6.3, f() * 0.6); o.scale.set(r * (1 + f() * 0.5), r * 0.8, r); o.updateMatrix(); st.setMatrixAt(i, o.matrix); st.setColorAt(i, tones[Math.floor(f() * 6)]); }
  st.castShadow = st.receiveShadow = true; scene.add(st);

  // The orange gravel in front of the bridge, fading into the grey of the parking area
  const X0 = -12.4, X1 = -4.6, Z0 = -17, Z1 = -8.2, S = 256;
  const t = skin(S, S, (c, w, h) => { const im = c.createImageData(w, h), g = new THREE.Color(0xD9A05A);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + (X1 - X0) * i / w, z = Z0 + (Z1 - Z0) * j / h, e = (j * w + i) * 4, wob = 0.5 * Math.sin(x * 1.9 + z * 0.8) + 0.35 * Math.sin(z * 2.3 - x * 1.1), d = Math.hypot((x + 9.9) / 3.5, (z + 8.6) / 6.3) + wob * 0.12, a = inside(x, z, driveP) || z > -9.4 ? lim((1.06 - d) / 0.42, 0, 1) : 0, s = 0.82 + f() * 0.3;
      im.data[e] = lim(g.r * 255 * s, 0, 255); im.data[e + 1] = lim(g.g * 255 * s, 0, 255); im.data[e + 2] = lim(g.b * 255 * s, 0, 255); im.data[e + 3] = 235 * a * (0.8 + f() * 0.2); }
    c.putImageData(im, 0, 0); });
  const N = 30, ps = [], uv = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N, z = Z0 + (Z1 - Z0) * j / N; ps.push(x, hill(x, z) + 0.083, z); uv.push(i / N, 1 - j / N); if (i < N && j < N) { const e = j * (N + 1) + i; ix.push(e, e + N + 1, e + 1, e + 1, e + N + 1, e + N + 2); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  M.apron = mat(0xffffff, {map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}); const ap = new THREE.Mesh(geo, M.apron); ap.receiveShadow = true; ap.renderOrder = 1; scene.add(ap); }
