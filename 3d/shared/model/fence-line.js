// ---------- The planting between the Nook's driveway and next door's, matched to the March 2024 and May 2026 drone footage ----------
// Next door's driveway and garden. Nothing wild grows on it, and nobody can walk there.
const theirDrive = smooth([[13.9, -9], [16.2, -4.3], [19.7, -0.2], [22, 5], [25.6, 15], [25.4, 24], [23.2, 34], [21.6, 44]]).concat(smooth([[25.2, 44], [27.2, 34], [29.4, 24], [30.4, 14], [28.3, 4.7], [25, -3], [24.4, -6.5], [26.4, -12.6], [27, -19]]), [[20, -21], [14.6, -16.5]]);
const nextDoor = (x, z) => inside(x, z, theirDrive) || (x > 24 && x < 72 && z > -30 && z < 16);
// Shrubs traced from the footage: x, z, half width, height, colour and habit
const fenceLine = [
  [14.9, 3.1, 1.3, 2.7, 0x5F8034, 0], [16, 5.7, 1.35, 2.8, 0x7F9448, 0], [17.3, 8.3, 1.6, 3.1, 0x8C8A3A, 0], [13.6, 5.6, 0.95, 1.6, 0x74773C, 0], [15.4, 11.2, 0.95, 2, 0x5F8034, 1], [19.7, 11.7, 1.6, 3, 0x8C8A3A, 0], [16.9, 13.7, 1.1, 2.3, 0x5F8034, 0], [20.6, 13.9, 0.95, 1.4, 0x97633C, 0], [20, 16.9, 1.15, 2.1, 0x8FA25A, 0], [18.7, 18.3, 0.75, 1.4, 0x3F5C2C, 0], [21, 19, 1.15, 2, 0xA0452F, 0], [23.6, 15.9, 1.5, 2.4, 0x4E6E3A, 1], [18.4, 16.6, 0.65, 1, 0x8FB04F, 0], [22.2, 20.3, 0.55, 1.1, 0x5C6B4A, 0], [22.4, 22.5, 0.9, 1.7, 0x5F8034, 0],
  [12.7, -4.6, 1.15, 2.4, 0x8E9E8C, 1], [13.3, 1.9, 0.9, 2, 0x74773C, 0], [18.1, 10.9, 1, 2.4, 0x9AA79A, 1], [17.9, 5.6, 1, 2.3, 0x7F9A78, 1], [12.4, -9.3, 1.1, 2.2, 0x5F8034, 0], [16.9, 1.9, 1.05, 2.8, 0x62806C, 0], [14.7, -4.2, 1.3, 3.2, 0x748A5A, 0], [16.4, -1.9, 1.1, 3, 0x6B8258, 0], [13.9, -7.3, 1.1, 2.9, 0x667C4C, 0]];
{ // what was there before was about half its real height
  bushes.forEach(l => { for (let i = l.length - 1; i >= 0; i--) { const b = l[i], x = b[0], z = b[2]; if (x < 8.5 || z < -13) continue; if (inside(x, z, theirDrive) || x > 21.6 || (z > 12 && x > 15.2 && z < 23) || fenceLine.some(f => Math.hypot(f[0] - x, f[1] - z) < 0.95)) { l.splice(i, 1); continue; } if (z < 12.5) { const k = b[3]; b[3] = b[5] = k * (k > 0.6 ? 1.08 : 1.1); b[4] = k > 1.1 ? Math.max(b[4], k * 1.75) : k > 0.6 ? b[4] * 1.55 : b[4] * 1.25; } else if (z > 22) b[4] *= 1.5; } });
  let q = 61; const f = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  fenceLine.forEach(b => bushes[b[5]].push([b[0], hill(b[0], b[1]), b[1], b[2], b[3], b[2], new THREE.Color(b[4]).multiplyScalar(0.98 + f() * 0.14).getHex(), f() * 6.3])); }

// The mulched bed between the parking area and the rusty arch: young gums, clumpy shrubs and one red one, from the same footage. It stops short of the creek stones, which came later.
flat([[-11.35, -8.9], [-11.85, -10.4], [-11.6, -12.2], [-11.75, -13.6], [-12, -14.7], [-14.4, -14.9], [-15.3, -14.4], [-15.7, -12.8], [-15.6, -11], [-15.1, -9.4], [-14, -8.4], [-12.4, -8.3]], M.mulch, 0.045);
{ let q = 87; const f = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  [[-12.55, -9.1, 0.72, 1.2, 0x4E7332, 0], [-13.9, -9, 0.42, 0.75, 0x5F8034, 1], [-12.75, -10.55, 0.52, 0.85, 0x74773C, 0], [-12.6, -11.8, 0.32, 0.5, 0x4E7332, 0], [-13.75, -11.4, 0.36, 0.6, 0x8E9A86, 1], [-12.55, -12.75, 0.42, 0.7, 0x8E9A86, 1], [-13.75, -12.7, 0.34, 0.6, 0x7F9448, 1], [-12.75, -14, 0.5, 0.75, 0xA8432C, 0], [-13.75, -13.9, 0.62, 1.05, 0x5F8034, 0], [-14.9, -13.3, 0.5, 0.95, 0x5F8034, 1], [-14.75, -10.3, 0.55, 1, 0x7F9448, 1], [-13.4, -10, 0.3, 0.45, 0x74773C, 2]].forEach(b => bushes[b[5]].push([b[0], hill(b[0], b[1]) + 0.03, b[1], b[2], b[3], b[2], new THREE.Color(b[4]).multiplyScalar(0.98 + f() * 0.14).getHex(), f() * 6.3])); }
const youngOnes = [[-14.7, -11.9, 0.44, 0xffffff], [-14.4, -10.9, 0.36, 0xE6EDDA], [-13.2, -12.2, 0.33, 0xffffff], [-15.5, -8.9, 0.5, 0xCBD9CC], [-14.6, -14.1, 0.4, 0xffffff]];   // x, z, size, tint
youngOnes.forEach(t => bushes[0].push([t[0], 0, t[1], 0.12]));
