// The 3D world of the site: five floating islands, drawn with WebGL. Everything here is written for this site, no library is used.
// The page works without it: when WebGL is missing or the visitor wants less motion, the drawn landscape of art.js stays.
'use strict';
(() => {
  const root = document.documentElement, host = document.querySelector('[data-world]');
  if (!host) return;
  const flat = () => { root.classList.remove('gl', 'ready'); };
  if (!root.classList.contains('gl')) return;
  const canvas = document.createElement('canvas'); canvas.id = 'gl'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl) return flat();

  /* ---------- numbers ---------- */
  const { sin, cos, PI, abs, max, min, sqrt, floor } = Math, TAU = PI * 2;
  const clamp = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (x, y) => { const h = sin(x * 127.1 + y * 311.7) * 43758.5453; return h - floor(h); };
  const noise = (x, y) => { const X = floor(x), Y = floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(X, Y), hash(X + 1, Y), u), mix(hash(X, Y + 1), hash(X + 1, Y + 1), u), v) * 2 - 1; };
  const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r++) o[c + r] = a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3]; return o; };
  const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
  const RX = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }, RY = a => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }, RZ = a => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const M = (...m) => m.reduce(mul), norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const HEX = {}, hex = c => typeof c !== 'string' ? c : HEX[c] || (HEX[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), blend = (a, b, t) => { a = hex(a); b = hex(b); return a.map((x, i) => mix(x, b[i], t)); }, shade = (c, k) => hex(c).map(x => clamp(x * k, 0, 255)), lin = c => hex(c).map(x => (x / 255) ** 2.2);

  /* ---------- meshes: triangles with a flat or a given normal, a colour, a glow and a kind (1 rainbow, 2 flowing water, 3 cloud) ---------- */
  const FACES = (() => { const t = (1 + sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm); let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(a => a.map(i => v[i])); const all = [f], h = (a, b) => norm(a.map((x, i) => x + b[i])); for (let k = 0; k < 3; k++) { f = f.flatMap(([a, b, c]) => { const p = h(a, b), q = h(b, c), r = h(c, a); return [[a, p, r], [p, b, q], [r, q, c], [p, q, r]]; }); all.push(f); } return all; })();
  const build = fn => {
    let m = S(1), size = 1024, used = 0, F = new Float32Array(size * 15), I = new Int8Array(F.buffer), U = new Uint8Array(F.buffer);
    const room = () => { if (used === size) { const old = F; size *= 2; F = new Float32Array(size * 15); F.set(old); I = new Int8Array(F.buffer); U = new Uint8Array(F.buffer); } return used++ * 15; };
    const b = {
      in(mat, f) { const old = m; m = mul(m, mat); f(b); m = old; return b; },
      /* h: a direction that points out of the body, so the order of the corners does not matter */
      tri(x, y, z, col, h, o = {}) {
        const g = room(), a = m, c = hex(col), glow = (o.g || 0) * 255, k = o.k || 0, v = [x, y, z];
        for (let i = 0; i < 3; i++) { const p = v[i], q = g + i * 5; F[q] = a[0] * p[0] + a[4] * p[1] + a[8] * p[2] + a[12]; F[q + 1] = a[1] * p[0] + a[5] * p[1] + a[9] * p[2] + a[13]; F[q + 2] = a[2] * p[0] + a[6] * p[1] + a[10] * p[2] + a[14]; }
        const ax = F[g + 5] - F[g], ay = F[g + 6] - F[g + 1], az = F[g + 7] - F[g + 2], bx = F[g + 10] - F[g], by = F[g + 11] - F[g + 1], bz = F[g + 12] - F[g + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        for (let i = 0; i < 3; i++) {
          if (o.n) { const p = o.n[i]; nx = a[0] * p[0] + a[4] * p[1] + a[8] * p[2]; ny = a[1] * p[0] + a[5] * p[1] + a[9] * p[2]; nz = a[2] * p[0] + a[6] * p[1] + a[10] * p[2]; }
          else if (h && !i && nx * (a[0] * h[0] + a[4] * h[1] + a[8] * h[2]) + ny * (a[1] * h[0] + a[5] * h[1] + a[9] * h[2]) + nz * (a[2] * h[0] + a[6] * h[1] + a[10] * h[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const l = 127 / (sqrt(nx * nx + ny * ny + nz * nz) || 1), q = (g + i * 5) * 4 + 12; I[q] = nx * l; I[q + 1] = ny * l; I[q + 2] = nz * l; I[q + 3] = k; U[q + 4] = c[0]; U[q + 5] = c[1]; U[q + 6] = c[2]; U[q + 7] = glow;
        }
      },
      quad(x, y, z, w, col, h, o) { b.tri(x, y, z, col, h, o); b.tri(x, z, w, col, h, o); },
      box(x, y, z, w, h, d, col, o = {}) { const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2], v = (i, j, k) => [X[i], Y[j], Z[k]]; for (const s of [0, 1]) { const e = s * 2 - 1; b.quad(v(s, 0, 0), v(s, 1, 0), v(s, 1, 1), v(s, 0, 1), col, [e, 0, 0], o); b.quad(v(0, s, 0), v(1, s, 0), v(1, s, 1), v(0, s, 1), s && o.top || col, [0, e, 0], o); b.quad(v(0, 0, s), v(1, 0, s), v(1, 1, s), v(0, 1, s), s && o.front || col, [0, 0, e], o); } },
      cyl(x, y, z, r0, r1, h, n, col, o = {}) { for (let i = 0; i < n; i++) { const a = i / n * TAU, c = (i + 1) / n * TAU, p = (r, t, v) => [x + cos(t) * r, y + v, z + sin(t) * r], q = (a + c) / 2, u = t => [cos(t), 0, sin(t)]; const s = typeof col === 'function' ? col(i) : col; b.quad(p(r0, a, 0), p(r0, c, 0), p(r1, c, h), p(r1, a, h), s, [cos(q), .01, sin(q)], o); if (r1 > 0) b.tri([x, y + h, z], p(r1, a, h), p(r1, c, h), o.top || s, [0, 1, 0], o); if (r0 > 0 && !o.open) b.tri([x, y, z], p(r0, a, 0), p(r0, c, 0), s, [0, -1, 0], o); } },
      ball(x, y, z, r, lv, col, o = {}) { const s = o.s || [1, 1, 1], q = o.j ? v => 1 + o.j * noise(v[0] * 2.3 + x, v[1] * 2.3 + v[2] * 1.7 + z) : () => 1; for (const f of FACES[lv]) { const v = f.map(p => { const k = r * q(p); return [x + p[0] * k * s[0], y + p[1] * k * s[1], z + p[2] * k * s[2]]; }); b.tri(...v, typeof col === 'function' ? col(f[0]) : col, f[0], o.soft ? { ...o, n: f.map(p => [p[0] / s[0], p[1] / s[1], p[2] / s[2]]) } : o); } },
      /* a profile [radius, height] turned around the upright axis */
      lathe(prof, n, col, o = {}) {
        const w = o.warp || ((r, y) => [r, y]), nr = prof.map((p, i) => { const a = prof[max(0, i - 1)], c = prof[min(prof.length - 1, i + 1)], t = [c[0] - a[0], c[1] - a[1]]; return [-t[1], t[0]]; });
        for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < n; j++) { const A = [j, j + 1].map(k => k / n * TAU), v = (q, a) => { const [r, y] = w(prof[q][0], prof[q][1], a, q); return [sin(a) * r, y, cos(a) * r]; }, u = (q, a) => { const s = nr[q][0] * (o.inv ? 1 : -1) , t = nr[q][1] * (o.inv ? 1 : -1); return [sin(a) * -s, -t, cos(a) * -s]; }, c = typeof col === 'function' ? col(j, i) : col; b.tri(v(i, A[0]), v(i, A[1]), v(i + 1, A[1]), c, 0, { ...o, n: [u(i, A[0]), u(i, A[1]), u(i + 1, A[1])] }); b.tri(v(i, A[0]), v(i + 1, A[1]), v(i + 1, A[0]), c, 0, { ...o, n: [u(i, A[0]), u(i + 1, A[1]), u(i + 1, A[0])] }); }
      },
      /* a bent tube in the x-y plane */
      tube(R, r, a0, a1, n, col, o = {}) { const k = 8, v = (i, j) => { const a = mix(a0, a1, i / n), t = j / k * TAU, u = [cos(a) * cos(t), sin(a) * cos(t), sin(t)]; return [[cos(a) * R + u[0] * r, sin(a) * R + u[1] * r, u[2] * r], u]; }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const q = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)]; b.tri(q[0][0], q[1][0], q[2][0], col, 0, { ...o, n: [q[0][1], q[1][1], q[2][1]] }); b.tri(q[0][0], q[2][0], q[3][0], col, 0, { ...o, n: [q[0][1], q[2][1], q[3][1]] }); } },
      /* a thick band between two lines, with a slanted front edge: this is what the letters are made of */
      band(L, R, z0, z1, face, side, o = {}) {
        const n = L.length, e = o.bev ?? 2.2, d = o.closed, mv = (a, c, k) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [a[0] + (c[0] - a[0]) / l * k, a[1] + (c[1] - a[1]) / l * k]; };
        const l = L.map((p, i) => mv(p, R[i], e)), r = R.map((p, i) => mv(p, L[i], e)); if (!d) { l[0] = mv(l[0], l[1], e); r[0] = mv(r[0], r[1], e); l[n - 1] = mv(l[n - 1], l[n - 2], e); r[n - 1] = mv(r[n - 1], r[n - 2], e); }
        const p = (v, z) => [v[0], v[1], z], lip = blend(face, side, .35);
        for (let i = 0; i < (d ? n : n - 1); i++) { const j = (i + 1) % n; b.quad(p(l[i], z1), p(l[j], z1), p(r[j], z1), p(r[i], z1), face, [0, 0, 1], o); b.quad(p(L[i], z0), p(L[j], z0), p(R[j], z0), p(R[i], z0), side, [0, 0, -1], o); for (const [A, a, B] of [[L, l, R], [R, r, L]]) { const h = [A[i][0] - B[i][0] + A[j][0] - B[j][0], A[i][1] - B[i][1] + A[j][1] - B[j][1], .01]; b.quad(p(A[i], z0), p(A[j], z0), p(A[j], z1 - e), p(A[i], z1 - e), side, h, o); b.quad(p(A[i], z1 - e), p(A[j], z1 - e), p(a[j], z1), p(a[i], z1), lip, [h[0], h[1], 20], o); } }
        if (!d) for (const [i, j] of [[0, 1], [n - 1, n - 2]]) { const h = [L[i][0] - L[j][0] + R[i][0] - R[j][0], L[i][1] - L[j][1] + R[i][1] - R[j][1], .01]; b.quad(p(L[i], z0), p(R[i], z0), p(R[i], z1 - e), p(L[i], z1 - e), side, h, o); b.quad(p(L[i], z1 - e), p(R[i], z1 - e), p(r[i], z1), p(l[i], z1), lip, [h[0], h[1], 20], o); }
      },
      line(pts, w, z0, z1, face, side, o = {}) { const n = pts.length, d = o.closed, k = (i, s) => { const a = pts[d ? (i - 1 + n) % n : max(0, i - 1)], c = pts[d ? (i + 1) % n : min(n - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [pts[i][0] - (c[1] - a[1]) / l * w / 2 * s, pts[i][1] + (c[0] - a[0]) / l * w / 2 * s]; }; b.band(pts.map((_, i) => k(i, 1)), pts.map((_, i) => k(i, -1)), z0, z1, face, side, o); },
      ring(x, y, r, w, z0, z1, face, side, o) { b.line(Array.from({ length: 44 }, (_, i) => [x + cos(i / 44 * TAU) * r, y + sin(i / 44 * TAU) * r]), w, z0, z1, face, side, { ...o, closed: true }); },
      /* a flat plate with any convex outline */
      plate(pts, z0, z1, face, side, o) { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; b.tri([...c, z1], [...p, z1], [...q, z1], face, [0, 0, 1], o); b.tri([...c, z0], [...p, z0], [...q, z0], side, [0, 0, -1], o); b.quad([...p, z0], [...q, z0], [...q, z1], [...p, z1], side, [p[0] + q[0] - 2 * c[0], p[1] + q[1] - 2 * c[1], 0], o); }); },
    };
    fn(b);
    const n = used * 3, buf = F.subarray(0, used * 15);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 20, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16); gl.bindVertexArray(null);
    return { vao, n };
  };

  /* ---------- letters, the same shapes as in art.js: 100 high, stem 27 ---------- */
  const arc = (x, y, r, a, c, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, c, i / n); return [x + cos(t) * r, y + sin(t) * r]; });
  const GLYPH = {
    K: [100, (r, l, b) => { r(0, 0, 27, 100); b([[68, 0], [34, 50], [68, 100]], [[100, 0], [65, 50], [100, 100]]); }],
    l: [27, r => r(0, 0, 27, 100)], i: [27, r => { r(0, 32, 27, 68); r(0, 0, 27, 23); }],
    y: [84, (r, l, b) => { b([[0, 26], [29.8, 106]], [[30, 26], [44, 64]]); b([[57, 26], [23, 126]], [[86, 26], [52, 126]]); }],
    v: [84, (r, l, b) => { b([[0, 26], [28, 100]], [[30, 26], [42, 62]]); b([[54, 26], [28, 100]], [[84, 26], [56, 100]]); }],
    k: [86, (r, l, b) => { r(0, 0, 27, 100); b([[56, 26], [32, 62], [56, 100]], [[86, 26], [61, 62], [86, 100]]); }],
    d: [75, (r, l, b, o) => { o(37.5); r(48, 0, 27, 100); }], o: [75, (r, l, b, o) => o(37.5)], b: [75, (r, l, b, o) => { r(0, 0, 27, 100); o(37.5); }],
    h: [71, (r, l) => { r(0, 0, 27, 100); l([...arc(35.5, 62, 22, PI, TAU), [57.5, 100]]); }], u: [71, (r, l) => { l([[13.5, 26], ...arc(35.5, 64, 22, PI, 0)]); r(44, 26, 27, 74); }],
    c: [63, (r, l) => l(arc(37.5, 63, 24, -.735, .735 - TAU, 34))], r: [50, (r, l) => { r(0, 26, 27, 74); l([...arc(42.5, 68, 28.5, PI, PI * 1.5, 14), [50, 39.5]]); }],
    s: [59, (r, l) => l([[56, 35.5], ...arc(23.5, 49.25, 13.75, PI * 1.5, PI * .5, 12), ...arc(35, 76.75, 13.75, -PI / 2, PI / 2, 12), [2, 90.5]], 19.5)],
    a: [75, (r, l, b, o) => { o(37.5); r(48, 26, 27, 74); }], j: [50, (r, l) => l([[36.5, 32], ...arc(14, 64, 22.5, 0, PI / 2, 14), [2, 86.5]])],
    M: [112, (r, l, b) => { b([[28, 0], [56, 46], [56.1, 46], [84, 0]], [[27, 48], [50, 88], [62, 88], [85, 48]]); r(0, 0, 27, 100); r(85, 0, 27, 100); }],
  };
  const DEEP = 34, glyph = (b, c, face, side, z0 = -DEEP / 2, z1 = DEEP / 2, o = {}) => GLYPH[c][1]((x, y, w, h) => b.band([[x, y], [x, y + h]], [[x + w, y], [x + w, y + h]], z0, z1, face, side, o), (p, w = 27) => b.line(p, w, z0, z1, face, side, o), (L, R) => b.band(L, R, z0, z1, face, side, o), x => b.ring(x, 63, 24, 27, z0, z1, face, side, o));
  const word = (text, face, side, g = 0) => { let x = 0; const out = []; for (const c of text) { if (c === ' ') { x += 20; continue; } const w = GLYPH[c][0]; out.push({ c, x: x + w / 2, w, y: 0, v: 0, q: 0, wait: 0, mesh: build(b => b.in(M(S(.1, -.1, .1), T(-w / 2, -100, 0)), () => { glyph(b, c, face, side, undefined, undefined, { g }); if (c === 'j') b.plate(arc(36.5, 11, 14, 0, TAU, 28).slice(1), -DEEP / 2, DEEP / 2, '#ff3b30', '#b3201c', { g: .55 }); })) }); x += w + 6; } for (const l of out) l.x = (l.x - (x - 6) / 2) / 10; return out; };

  /* ---------- things that stand on the islands ---------- */
  const pine = (b, x, y, z, s, c, r) => b.in(M(T(x, y, z), RY(r() * 6), S(s, s * mix(.9, 1.25, r()), s)), () => { b.cyl(0, -.3, 0, .16, .13, .9, 5, '#6b4030'); for (let i = 0; i < 3; i++) b.cyl(0, .5 + i * .75, 0, 1.05 - i * .25, i === 2 ? 0 : .25, 1.15, 7, shade(c, .84 + i * .13 + r() * .06)); });
  const tree = (b, x, y, z, s, c, r) => b.in(M(T(x, y, z), S(s)), () => { b.cyl(0, -.3, 0, .15, .11, 1.3, 5, '#6b4030'); b.ball(0, 1.7, 0, .95, 1, c, { j: .22 }); b.ball(.5, 1.3, .2, .6, 1, shade(c, .9), { j: .22 }); });
  const rock = (b, x, y, z, s, c, r) => b.in(M(T(x, y, z), RY(r() * 6), S(s, s * .75, s)), () => b.ball(0, .25, 0, .8, 1, () => shade(c, .85 + r() * .3), { j: .55 }));
  const peak = (b, x, z, rad, h, c, snow, r) => { const n = 9, rows = 6, v = Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: n }, (_, j) => { const t = i / rows, a = (j + i % 2 * .5) / n * TAU, R = rad * (1 - t) ** 1.12 * (.82 + r() * .4); return [x + cos(a) * R, h * t * (t < 1 ? .93 + r() * .14 : 1) - .5, z + sin(a) * R]; })); for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, o = i % 2, A = v[i][j], B = v[i][k], D = v[i + 1][j], E = v[i + 1][k], c1 = (q) => shade(i >= rows - 2 ? snow : c, .88 + r() * .2 - (i === rows - 3 && r() > .5 ? -.0 : 0)), h1 = [A[0] + B[0] - 2 * x, rad * .5, A[2] + B[2] - 2 * z]; if (o) { b.tri(A, B, E, c1(), h1); b.tri(A, E, D, c1(), h1); } else { b.tri(A, B, D, c1(), h1); b.tri(B, E, D, c1(), h1); } } };
  const house = (b, x, y, z, s, rot, wall, roof, r) => b.in(M(T(x, y, z), RY(rot), S(s)), () => { b.box(0, -.4, 0, 3, 2.4, 2.4, wall); b.in(T(0, 2, 0), () => { for (const e of [1, -1]) { b.quad([-1.8, -.15, 1.5 * e], [1.8, -.15, 1.5 * e], [1.8, 1.5, 0], [-1.8, 1.5, 0], roof, [0, 1, e]); b.quad([-1.8, -.35, 1.5 * e], [1.8, -.35, 1.5 * e], [1.8, -.15, 1.5 * e], [-1.8, -.15, 1.5 * e], shade(roof, .8), [0, 0, e]); b.tri([1.5 * e, 0, 1.2], [1.5 * e, 0, -1.2], [1.5 * e, 1.3, 0], wall, [e, 0, 0]); } b.box(.8, .5, -.4, .45, 1.5, .45, shade(wall, .75)); }); b.box(-.75, .0, 1.22, .7, 1.35, .06, '#5a2f28'); for (const p of [[.45, .7, 1.22, 0], [1.52, .7, 0, 1], [-1.52, .7, 0, 1]]) b.in(M(T(p[0], p[1], p[2]), RY(p[3] * PI / 2)), () => { b.box(0, 0, 0, .8, .75, .05, '#ffd98a', { g: 1 }); b.box(0, .33, .02, .84, .07, .05, wall); b.box(0, 0, .02, .07, .75, .05, wall); }); });
  const ghostMesh = tint => build(b => {
    const prof = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI / 2; prof.push([sin(a) * 1.3, 1.75 + cos(a) * 1.35]); } prof.push([1.33, 1.2], [1.36, .7], [1.42, .2], [1.2, .08], [0, .4]);
    b.lathe(prof, 40, tint, { warp: (r, y, a, q) => [q === 13 || q === 14 ? r * (1 + .05 * cos(a * 6)) : r, q >= 13 && q < 15 ? y + .17 * cos(a * 6) : y] });
    for (const s of [-1, 1]) { b.in(RY(s * .36), () => { b.ball(0, 1.98, 1.22, .21, 2, '#2a1c6e', { s: [1, 1.35, .45], soft: 1 }); b.ball(.07, 2.1, 1.31, .065, 1, '#ffffff', { g: 1 }); }); b.in(RY(s * .72), () => b.ball(0, 1.6, 1.29, .18, 2, '#ff9cc4', { s: [1.1, .65, .22], soft: 1 })); b.in(M(T(s * 1.42, 1.9, 0), RZ(PI / 2)), () => { b.cyl(0, -.2, 0, .5, .5, .4, 20, '#2a1c6e'); b.cyl(0, -s * .12 - .17, 0, .36, .36, .34, 20, '#ff5c8a'); }); }
    b.in(T(0, 1.72, 1.24), () => b.tube(.2, .045, PI * 1.12, PI * 1.88, 10, '#2a1c6e')); b.in(M(T(0, 1.95, 0), S(1, .98, 1)), () => b.tube(1.44, .13, -.05, PI + .05, 26, '#35259a'));
  });
  const bladeMesh = (c, hub) => build(b => { for (let i = 0; i < 7; i++) b.in(RZ(i / 7 * TAU), () => { b.quad([-.1, .16, .06], [.13, .18, -.04], [.42, .72, -.09], [.1, .9, .07], c, [0, 0, 1]); b.tri([.1, .9, .07], [.42, .72, -.09], [.36, .88, -.05], c, [0, 0, 1]); }); b.in(RX(PI / 2), () => b.cyl(0, -.08, 0, .2, .17, .22, 14, hub, { g: .25 })); });

  const island = (b, o) => {
    const seg = 72, rings = 18, under = 10, r = rng(o.seed), edge = a => 1 + .1 * noise(cos(a) * 1.7 + o.seed, sin(a) * 1.7) + .05 * noise(cos(a) * 5, sin(a) * 5 + o.seed);
    const top = (i, j) => { const q = i / rings, a = (j % seg + (i % 2) * .5) / seg * TAU, R = q * edge(a), x = cos(a) * o.rx * R, z = sin(a) * o.rz * R; return [x, o.h(x, z) * (1 - smooth(.84, 1, q)) - .7 * smooth(.9, 1, q), z]; };
    const low = (k, j) => { const a = (j % seg + ((rings + k) % 2) * .5) / seg * TAU, t = k / under, e = edge(a), R = e * (1 - t) ** .66 * (1 + (k ? .16 * noise(cos(a) * 4 + k * .7, sin(a) * 4 + o.seed) : 0)) * (k === 1 ? 1.03 : 1); return [cos(a) * o.rx * R, -.7 - o.depth * t ** 1.25 * (1 + (k && k < under ? .3 * noise(cos(a) * 3 + o.seed, sin(a) * 3) : 0)), sin(a) * o.rz * R]; };
    const row = (A, B, odd, f, h) => { for (let j = 0; j < seg; j++) { const a = A(j), c = A(j + 1), d = B(j), e = B(j + 1); if (odd) { b.tri(a, c, e, f(a, c, e), h(a)); b.tri(a, e, d, f(a, e, d), h(a)); } else { b.tri(a, c, d, f(a, c, d), h(a)); b.tri(c, e, d, f(c, e, d), h(a)); } } };
    for (let i = 0; i < rings; i++) row(j => top(i, j), j => top(i + 1, j), i % 2, (x, y, z) => o.top((x[0] + y[0] + z[0]) / 3, (x[2] + y[2] + z[2]) / 3, (x[1] + y[1] + z[1]) / 3, r), () => [0, 1, 0]);
    for (let k = 0; k < under; k++) row(j => k ? low(k, j) : top(rings, j), j => low(k + 1, j), (rings + k) % 2, () => shade(k < 1 ? o.dirt : blend(o.rock, o.deep, (k - 1) / under * 1.3 > 1 ? 1 : (k - 1) / under * 1.3), .82 + r() * .34), v => [v[0], -4, v[2]]);
  };
  /* places on the island that are free: not under the word, not over the edge, not in "no" */
  const scatter = (r, n, o, no, f) => { for (let i = 0, k = 0; k < n && i < n * 30; i++) { const a = r() * TAU, q = sqrt(r()) * .88, x = cos(a) * o.rx * q, z = sin(a) * o.rz * q; if (z > -3.4 && z < 7.5 && abs(x) < o.free || no.some(c => Math.hypot(x - c[0], z - c[1]) < c[2])) continue; k++; f(x, o.h(x, z) * (1 - smooth(.84, 1, q)), z); } };

  /* ---------- the five worlds ---------- */
  const plain = (z, a = 3.2, c = 8) => smooth(a, c, abs(z));
  const FACTS = {
    kovuki: { text: 'Kovuki', face: '#ffffff', side: '#e8834a', ghost: [27.6, 0, 2.4, 1.5, -.25] },
    khub: { text: 'Khub', face: '#ffffff', side: '#4aa3ff', ghost: [21.8, 0, 6.2, 1.35, -.35] },
    kadraj: { text: 'Kadraj', face: '#ffffff', side: '#ffb52e', glow: .12, ghost: [20.8, 0, 7.4, 1.3, -.3] },
    kcord: { text: 'Kcord', face: '#ffffff', side: '#a37bff', glow: .34, ghost: [25.4, 0, -4, 5, -.28] },
    music: { text: 'K Music', face: '#ffffff', side: '#ffb53d', ghost: [-4, 3.1, 13.6, 1.2, 0], dance: true },
  };
  const WORLDS = {
    kovuki(add, dyn) {
      const o = { rx: 32, rz: 21, depth: 30, seed: 3, free: 24, dirt: '#a5623f', rock: '#8a5a58', deep: '#3b4660', h: (x, z) => plain(z) * (.9 * noise(x * .15, z * .15 + 5) + .5) + smooth(-6, -15, z) * (2.2 + 2 * noise(x * .1, 9)) - 2.9 * (1 - smooth(1.6, 5.2, Math.hypot((x + 2.6) * .8, z - 1.6))), top: (x, z, y, r) => shade(blend('#2fa07f', '#8fc85a', clamp(.35 + .6 * noise(x * .12, z * .12) + y * .07)), .9 + r() * .18) };
      add(b => {
        const r = rng(8); island(b, o); peak(b, 20, -12, 9.5, 19, '#c0705f', '#fff0dd', r); peak(b, 11, -15, 6.5, 12, '#a85d5a', '#ffe6cf', r); peak(b, -22, -11, 7, 13, '#b56a5c', '#fff0dd', r);
        scatter(r, 74, o, [[-4, 13, 6.5], [18, 8, 5.5], [15, 13.5, 5], [20, -12, 8.5], [11, -15, 6], [-22, -11, 6], [23.5, 5, 3.5], [27.6, 2.4, 3], [-23, 5, 3]], (x, y, z) => r() < .74 ? pine(b, x, y, z, mix(1, 1.75, r()) * (z > 3 && x > -26 ? .62 : 1), r() < .5 ? '#1f7a66' : '#2b8f6a', r) : tree(b, x, y, z, mix(.9, 1.4, r()), ['#ff9d5c', '#ffc53d', '#f0785a'][floor(r() * 3)], r)); scatter(r, 26, o, [[-4, 13, 5]], (x, y, z) => rock(b, x, y, z, mix(.4, 1, r()), '#b08b80', r));
        house(b, 17.5, o.h(17.5, 13), 13, 1.1, -.45, '#fff0dc', '#d8543f', r); house(b, 11.6, o.h(11.6, 14.6), 14.6, .85, .2, '#ffe2bd', '#3f8f8a', r);
        /* pond and waterfall */
        b.cyl(-4, .32, 12.5, 5.2, 5.2, .22, 24, '#5fd0e6', { k: 2 }); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; if (sin(a) < .7) rock(b, -4 + cos(a) * 5.4, .1, 12.5 + sin(a) * 5.2, .75, '#c09a8c', r); }
        const f = [[17.4, .5], [20.4, .45], [21.6, -.6], [22.2, -4], [22.6, -12], [22.8, -24], [22.9, -38]]; for (let i = 0; i < f.length - 1; i++) { const w = [2.1 + i * .16, 2.1 + (i + 1) * .16]; b.quad([-4 - w[0], f[i][1], f[i][0]], [-4 + w[0], f[i][1], f[i][0]], [-4 + w[1], f[i + 1][1], f[i + 1][0]], [-4 - w[1], f[i + 1][1], f[i + 1][0]], '#8fe6f5', [0, .3, 1], { k: 2, g: .25 }); }
      });
      const bal = build(b => { const p = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * PI; p.push([sin(a) * 3.4 * (i > 9 ? 1 - (i - 9) * .035 : 1), 7 + cos(a) * 3.8 - (i > 9 ? (i - 9) * .12 : 0)]); } b.lathe(p, 32, j => floor(j / 4) % 2 ? '#ffc53d' : '#f0365a'); b.box(0, .1, 0, 1.3, 1, 1.3, '#8a5232'); for (const x of [-.55, .55]) for (const z of [-.55, .55]) b.box(x, 1, z, .07, 2.2, .07, '#5a3524'); b.ball(0, 1.9, 0, .3, 1, '#ffb347', { g: 1 }); b.in(M(T(0, 7.3, 3.35), S(.026, -.026, .02), T(-50, -50, 0)), () => glyph(b, 'K', '#ffffff', '#ffffff', 0, 14)); });
      dyn(bal, t => M(T(-31 + sin(t * .13) * 3, 5.5 + sin(t * .5) * .9, 3 + cos(t * .13) * 3), RY(.25 + sin(t * .2) * .25), S(1.05)));
      const bird = build(b => { b.quad([0, 0, .5], [0, 0, -.5], [1.5, .1, -.7], [1.3, .1, 0], '#fff4e2', [0, 1, 0]); b.box(0, -.08, .1, .2, .18, 1.2, '#fff4e2'); }); for (let i = 0; i < 5; i++) for (const s of [1, -1]) dyn(bird, t => { const a = t * .22 + i * .23; return M(T(cos(a) * (30 + i * 1.5), 17 + i * .9 + sin(t + i), sin(a) * 22 - 4), RY(-a), S(s * .75, .75, .75), RZ(sin(t * 7 + i * 2) * .55)); });
    },
    khub(add, dyn) {
      const o = { rx: 32, rz: 21, depth: 28, seed: 11, free: 21, dirt: '#1d5fc0', rock: '#174a9c', deep: '#0b2459', h: () => 0, top: (x, z, y, r) => shade(blend('#0c4aa8', '#1668d8', clamp(.5 + noise(x * .2, z * .2))), .95 + r() * .09) };
      const blade = bladeMesh('#8fe9ff', '#ffffff'), hot = bladeMesh('#ffb09a', '#ffffff');
      const fan = (x, y, z, r, rot, m, sp) => dyn(m, t => M(T(x, y, z), RY(rot), S(r), RZ(-t * sp)));
      const P = [22.5, -5, -.38], at = (u, v, w) => { const c = cos(P[2]), s = sin(P[2]); return [P[0] + u * c + w * s, v, P[1] - u * s + w * c]; };
      add(b => {
        const r = rng(5); island(b, o);
        /* printed circuit: glowing lines that meet at the chips */
        const lit = ['#59e6ff', '#7af0ff', '#ffc53d']; for (let i = 0; i < 46; i++) { const a = r() * TAU, q = .3 + r() * .55; let x = cos(a) * o.rx * q, z = sin(a) * o.rz * q; const c = lit[r() < .82 ? floor(r() * 2) : 2]; for (let k = 0; k < 3; k++) { const h = r() < .5, l = 2 + r() * 5, s = r() < .5 ? 1 : -1, nx = x + (h ? l * s : 0), nz = z + (h ? 0 : l * s); if ((nx / o.rx) ** 2 + (nz / o.rz) ** 2 > .78) break; b.box((x + nx) / 2, .0, (z + nz) / 2, h ? l + .16 : .16, .07, h ? .16 : l + .16, c, { g: .85 }); x = nx; z = nz; } b.cyl(x, 0, z, .3, .3, .1, 10, c, { g: .85 }); }
        const chip = (x, z, w, d, h) => { b.box(x, 0, z, w, h, d, '#0a1730', { top: '#132548' }); for (let i = 0; i < floor(w / .55); i++) for (const s of [1, -1]) b.box(x - w / 2 + .4 + i * .55, 0, z + s * (d / 2 + .16), .2, h * .5, .4, '#dfe9f7'); b.cyl(x - w / 2 + .5, h, z + d / 2 - .5, .14, .14, .02, 8, '#59e6ff', { g: 1 }); };
        chip(-9, 9.5, 6.5, 4.6, .8); chip(4, 12, 4.4, 3.4, .7); chip(13, 9.5, 5, 3.6, .8); chip(-19, 8, 4, 4, .7); chip(-2, 6.4, 2.6, 2, .5); b.in(M(T(-9, .82, 9.5), RX(-PI / 2), S(.026, -.026, .01), T(-50, -50, 0)), () => glyph(b, 'K', '#59e6ff', '#59e6ff', 0, 6, { g: .9 }));
        scatter(r, 34, o, [[-9, 9.5, 5], [4, 12, 3.8], [13, 9.5, 4], [-19, 8, 3.6], [-2, 6.4, 2.6], [P[0], P[1], 10], [-22, -5, 7], [22.5, 5.5, 3], [0, -10, 8], [-9, -10, 6], [9, -10, 6]], (x, y, z) => { const s = mix(.7, 1.3, r()), c = r() < .5 ? '#dfeaff' : '#ffc53d'; b.cyl(x, 0, z, .62 * s, .62 * s, 1.7 * s, 14, c, { top: '#f7fbff' }); b.cyl(x, 0, z, .7 * s, .7 * s, .25 * s, 14, '#0a1f45'); b.box(x, 1.71 * s, z, .9 * s, .03, .12 * s, '#8fa9cf'); });
        /* memory sticks as towers, their upper edge runs through all colours */
        for (let i = 0; i < 8; i++) { const x = -15 + i * 3.6 + (i > 3 ? 2 : 0), h = 11.5 + (i % 3) * 1.6; b.box(x, 0, -11 - (i % 2), 2.7, h, .7, i % 2 ? '#14366f' : '#0f2c5e'); b.box(x, h, -11 - (i % 2), 2.7, .8, .8, '#ffffff', { k: 1, g: 1 }); for (let k = 0; k < 4; k++) b.box(x, 1.4 + k * 2.5, -10.6 - (i % 2), 1.9, 1.7, .12, '#0a1730'); }
        /* cooler */
        b.in(M(T(-23, 0, -5), RY(.4)), () => { b.box(0, 0, 0, 5, 1.2, 5, '#c9d8ee'); for (let i = 0; i < 15; i++) b.box(0, 1.9 + i * .72, 0, 8, .24, 5.4, i % 2 ? '#e8f1ff' : '#b9cbe6'); for (const x of [-2.6, -.9, .9, 2.6]) b.cyl(x, .6, 0, .32, .32, 12.6, 10, '#ffb27a'); b.in(T(0, 7.1, 3.1), () => b.ring(0, 0, 4, .9, -.6, .6, '#0f2c5e', '#0a1f45', { bev: .1 })); });
        /* the big PC case */
        b.in(M(T(P[0], 0, P[1]), RY(P[2])), () => {
          b.box(0, .4, -6, 12, 19, 12, '#0b1d3f', { top: '#17386f' }); for (const x of [-5.6, 5.6]) { b.box(x, .4, .2, .8, 19, .8, '#1d4688'); b.box(x * .925, .9, .42, .22, 18, .3, '#ffffff', { k: 1, g: 1 }); } b.box(0, .4, .2, 12, .8, .8, '#1d4688'); b.box(0, 18.6, .2, 12, .8, .8, '#1d4688'); for (const x of [-4.6, 4.6]) for (const z of [-1, -11]) b.box(x, 0, z, 1.4, .5, 1.4, '#081530');
          b.box(0, 1.2, .02, 10.4, 17.4, .1, '#0e2750'); b.in(T(-1.9, 14.6, .5), () => b.ring(0, 0, 2.75, .5, -.4, .4, '#4fd6ff', '#2a8fd0', { bev: .08, g: .7 })); for (let i = 0; i < 3; i++) b.box(2.5 + i * .95, 12.2, .4, .55, 4.9, .6, ['#ff5c8a', '#ffc53d', '#59e6ff'][i], { g: .75 });
          b.box(0, 6.4, .9, 9.6, 4.4, 1.7, '#eaf2ff', { top: '#ffffff' }); b.box(0, 6.4, .95, 9.6, .7, 1.75, '#8fb6e8'); for (const x of [-2.3, 2.3]) b.in(T(x, 8.9, 1.8), () => b.ring(0, 0, 1.65, .3, -.2, .15, '#ff7a59', '#c9502f', { bev: .05 })); b.box(0, 1.7, .5, 9.6, 3.6, .9, '#17335f'); for (let i = 0; i < 3; i++) b.box(-2.4 + i * .5, 4.2 - i * .75, .98, 3.6 + i, .26, .05, '#7fb0f0', { g: .4 }); b.ball(3.8, 2.6, 1, .32, 1, '#5dffa0', { g: 1 });
        });
      });
      let q = at(-1.9, 14.6, .55); fan(...q, 2.55, P[2], blade, 4); for (const x of [-2.3, 2.3]) { q = at(x, 8.9, 1.85); fan(...q, 1.55, P[2], hot, 6); }
      { const c = cos(.4), s = sin(.4); fan(-23 + 3.1 * s, 7.1, -5 + 3.1 * c, 3.7, .4, blade, 3); }
    },
    kadraj(add, dyn) {
      const o = { rx: 35, rz: 22, depth: 30, seed: 47, free: 24.5, dirt: '#0e6b48', rock: '#12523f', deep: '#06262a', h: (x, z) => smooth(-13, -19, z) * 1.6, top: (x, z, y, r) => shade(blend('#149455', '#3cc274', clamp(.45 + .8 * noise(x * .12, z * .12))), .93 + r() * .13) };
      const CAM = M(T(-28.6, 9.2, 3.8), RY(.72), S(1.2)), CLAP = M(T(11.6, .2, 16.2), RY(-.22), RX(-.14), S(.84)), INK = '#17181f';
      /* the big picture behind the word: an evening at the lake */
      const W = 38, H = 17.4, Y = 3, Z = -10.5;
      add(b => {
        const r = rng(23); island(b, o);
        b.in(T(0, Y, Z), () => {
          b.box(0, -.7, -.6, W + 1.6, H + 1.4, 1, INK, { top: '#2b2d38' }); const P = (pts, z, c, g = .8) => { const m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); pts.forEach((p, i) => b.tri([...m, z], [...p, z], [...pts[(i + 1) % pts.length], z], c, [0, 0, 1], { g })); }, w = W / 2;
          const sky = ['#ffb35c', '#ff9566', '#f0757a', '#c25a92', '#8a4aa3', '#5a3f9c', '#38307f', '#262664']; sky.forEach((c, i) => P([[-w, 6 + i * H * .087], [w, 6 + i * H * .087], [w, min(H, 6 + (i + 1) * H * .087)], [-w, min(H, 6 + (i + 1) * H * .087)]], .1, c));
          P(arc(7.5, 8.4, 3.3, 0, TAU, 30).slice(1), .16, '#fff0c0', 1);
          const hill = (z, c, base, a, s, y0 = 0) => { let x = -w, p = base; while (x < w) { const n = min(w, x + 1.6 + r() * 2.6), q = base + noise(n * .19 + s, s) * a; P([[x, y0], [n, y0], [n, q], [x, p]], z, shade(c, .95 + r() * .1)); x = n; p = q; } };
          hill(.2, '#a4508f', 9.4, 2.4, 3, 6); hill(.26, '#6b3a86', 7.9, 1.7, 9, 6); P([[-w, 0], [w, 0], [w, 6.1], [-w, 6.1]], .3, '#f59a5f'); for (let i = 0; i < 26; i++) { const x = (r() - .5) * 11 + 7.5, y = .6 + r() * 5, l = .7 + r() * 2.6; P([[x - l, y], [x + l, y], [x + l, y + .13], [x - l, y + .13]], .34, '#ffe0a0', 1); }
          for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (w - .6 - r() * 8.5), k = 2.4 + r() * 3.4; for (let j = 0; j < 3; j++) { const u = k * (.34 - j * .08), y = 1.2 + k * (.3 + j * .55); const L = max(-w, x - u), R = min(w, x + u); P([[L, y], [R, y], [clamp(x, L, R), y + k * .9]], .4 + i * .004, i % 3 ? '#251a4a' : '#321f5c', .7); } } P([[-w, 0], [w, 0], [w, 1.3], [5, .5], [-5, .5], [-w, 1.5]], .52, '#1c143c', .7);
          b.in(T(-w + 1.9, H - 1.9, .5), () => { b.ball(0, 0, 0, .62, 2, '#ff3b30', { g: 1, s: [1, 1, .4] }); for (let i = 0; i < 3; i++) b.box(1.7 + i * .95, -.5, 0, .55, 1, .1, '#ffffff', { g: 1 }); });
          for (const x of [-14.5, 14.5]) { b.box(x, -4.2, -1.3, 1, H + 2, .8, '#6b4a33'); b.in(M(T(x, -4, -1.4), RX(-.42)), () => b.box(0, 0, 0, .7, 14, .6, '#7d583d')); b.box(x, -3.7, -3.4, 2.6, 1.1, 2.4, '#d8c7a0'); }
        });
        /* camera stand */
        for (const a of [.4, 2.5, 4.6]) b.in(M(T(-28.6, 8.4, 3.8), RY(a), RX(.36)), () => { b.box(0, -9, 0, .5, 9, .5, '#2b2d38'); b.box(0, -5.2, 0, .8, 1.1, .8, '#ffb52e'); }); b.cyl(-28.6, 8, 3.8, 1, 1.2, 1, 14, INK);
        /* a film strip runs over the grass and falls off the edge like a river */
        { const N = 64, at = i => { const t = i / N, a = min(1, t / .72), d = max(0, (t - .72) / .28); return [mix(-9, 2.4, a) + sin(a * 5.2) * 5.4 * (1 - a * .35) + d * 1.2, d ? .3 - 26 * d ** 1.5 : .16, mix(7.2, 21.6, a) + (d ? 1.7 * sqrt(d) : 0)]; }, sd = i => { const p = at(max(0, i - 1)), q = at(min(N, i + 1)), l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; return i > N * .72 ? [1, 0] : [(q[2] - p[2]) / l, -(q[0] - p[0]) / l]; }, sides = Array.from({ length: N + 1 }, (_, i) => sd(i)), v = (i, u, h = 0) => { const p = at(i), s = sides[floor(i)] || sides[N], e = sides[min(N, floor(i) + 1)], f = i - floor(i), up = i > N * .72; return [p[0] + mix(s[0], e[0], f) * u, p[1] + (up ? h * .3 : h), p[2] + mix(s[1], e[1], f) * u + (up ? h : 0)]; }, col = ['#ffb52e', '#ff6b4a', '#59d3e6', '#fff0d0', '#b48cff'], up = [0, 1, .6];
          for (let i = 0; i < N; i++) { b.quad(v(i, -2), v(i, 2), v(i + 1, 2), v(i + 1, -2), INK, up); for (const s of [-1.68, 1.68]) for (const k of [.12, .62]) b.quad(v(i + k, s - .17, .07), v(i + k, s + .17, .07), v(i + k + .26, s + .17, .07), v(i + k + .26, s - .17, .07), '#fff6e0', up, { g: .35 }); if (i % 3 < 2) b.quad(v(i + (i % 3 ? 0 : .2), -1.28, .08), v(i + (i % 3 ? 0 : .2), 1.28, .08), v(i + 1, 1.28, .08), v(i + 1, -1.28, .08), col[floor(i / 3) % 5], up, { g: .3 }); } }
        /* lights */
        for (const [x, z, h, a] of [[-31, -5, 12.5, .75], [30.5, -5.5, 13.5, -.7], [-20.5, -14.5, 9, .3]]) { b.cyl(x, o.h(x, z), z, .2, .16, h, 8, '#2b2d38'); for (let i = 0; i < 3; i++) b.in(M(T(x, o.h(x, z) + 2.4, z), RY(i * TAU / 3), RX(.85)), () => b.box(0, -3.4, 0, .22, 3.4, .22, '#2b2d38')); b.in(M(T(x, h + 1 + o.h(x, z), z), RY(a), RX(.3)), () => { b.in(RX(PI / 2), () => { b.cyl(0, -1.6, 0, 1.1, 1.7, 2.6, 18, INK); b.cyl(0, 1, 0, 1.5, 1.5, .12, 18, '#fff3c4', { g: 1 }); }); for (const [px, py, w, l] of [[0, 1.75, 3, 1.6], [0, -1.75, 3, 1.6]]) b.in(M(T(px, py, 1), RX(py > 0 ? -.45 : .45)), () => b.box(0, 0, l / 2, w, .1, l, '#2b2d38')); for (const s of [-1, 1]) b.in(M(T(s * 1.75, 0, 1), RY(s * .45)), () => b.box(0, -1.4, .8, .1, 2.8, 1.6, '#2b2d38')); }); }
        /* the clapperboard, its upper arm moves */
        b.in(CLAP, () => { b.box(0, 0, 0, 7.4, 4.7, .5, INK, { top: '#2b2d38' }); for (let i = 0; i < 7; i++) b.plate([[-3.7 + i * 1.06, 4.75], [-3.1 + i * 1.06, 4.75], [-2.7 + i * 1.06, 5.55], [-3.3 + i * 1.06, 5.55]], -.27, .27, i % 2 ? INK : '#ffffff', i % 2 ? INK : '#dddddd'); for (const [x, y, w] of [[0, 3.3, 6.6], [0, 1.75, 6.6]]) b.box(x, y, .27, w, .09, .05, '#ffffff', { g: .3 }); for (const x of [-1.2, 1.3]) b.box(x, .35, .27, .09, 1.4, .05, '#ffffff', { g: .3 }); b.in(M(T(-2.6, 3.97, .28), S(.0085, -.0085, .01), T(-50, -50, 0)), () => glyph(b, 'K', '#ffb52e', '#ffb52e', 0, 6, { g: .5 })); for (const [x, w] of [[.3, 3.4], [2.8, .8]]) b.box(x, 3.82, .27, w, .28, .06, '#8d90a0'); b.ball(-2.4, 1.05, .28, .42, 2, '#ff3b30', { g: .9, s: [1, 1, .3] }); b.box(.05, .9, .27, 1.6, .3, .06, '#8d90a0'); b.box(2.5, .9, .27, 1.5, .3, .06, '#8d90a0'); b.in(M(T(0, 4.2, -.3), RX(.42)), () => b.box(0, -4.6, -.2, 1, 4.6, .3, '#2b2d38')); });
        /* chair of the director */
        b.in(M(T(-18.6, 0, 14.2), RY(.55), S(.92)), () => { for (const s of [-1, 1]) { b.in(M(T(0, 0, s * 1.05), RZ(.62)), () => b.box(0, -.2, 0, .25, 3.6, .22, '#c9824e')); b.in(M(T(0, 0, s * 1.05), RZ(-.62)), () => b.box(0, -.2, 0, .25, 3.6, .22, '#b06f40')); } b.in(RY(PI / 2), () => { b.box(0, 2.35, 0, 2.7, .22, 2.6, '#ff4b3a'); for (const s of [-1, 1]) { b.box(s * 1.35, 2.4, -1, .24, 3.3, .24, '#c9824e'); b.box(s * 1.35, 3.5, 0, .3, .2, 2.5, '#c9824e'); } b.box(0, 4.35, -1, 2.6, 1.3, .16, '#ff4b3a'); }); });
        /* the big microphone */
        b.in(M(T(28.6, 0, 6.8), RY(-.4)), () => { b.cyl(0, 0, 0, 1.9, 1.7, .5, 26, INK, { top: '#2b2d38' }); b.cyl(0, .4, 0, .24, .24, 5, 10, '#c4c8d4'); b.in(T(0, 7.6, 0), () => { b.tube(1.95, .16, PI, TAU, 22, '#c4c8d4'); b.cyl(0, -1.35, 0, 1.15, 1.25, 1.3, 26, INK); b.cyl(0, -.1, 0, 1.36, 1.36, .28, 26, '#ffb52e'); b.ball(0, .75, 0, 1.36, 3, '#cfd4e2', { s: [1, 1.15, 1] }); for (const y of [.35, .95, 1.5]) b.cyl(0, y, 0, 1.39 * sqrt(1 - ((y - .7) / 1.56) ** 2), 1.39 * sqrt(1 - ((y - .7) / 1.56) ** 2), .1, 26, '#8d93a6'); b.ball(0, -.75, 1.18, .17, 1, '#ff3b30', { g: 1 }); }); });
        /* boxes, reels and trees around the set */
        for (const [x, z, s, a] of [[21.6, 13, 1.7, .3], [23.8, 11.4, 1.5, -.2], [22.6, 12.4, 1.2, .7]]) b.in(M(T(x, s === 1.2 ? 1.62 : 0, z), RY(a)), () => { b.box(0, 0, 0, s, s * .95, s, INK, { top: '#2b2d38' }); for (const k of [-1, 1]) b.box(k * s * .46, 0, 0, s * .12, s * .97, s * 1.03, '#c4c8d4'); });
        const no = [[-28.6, 3.8, 5], [11.6, 16.2, 5], [-18.6, 14.2, 3.6], [28.6, 6.8, 4], [22.6, 12.4, 3], [-31, -5, 3], [30.5, -5.5, 3], [-20.5, -14.5, 2.5], [-4, 11, 7.5], [0, 17, 6], [21, 5.5, 3.6], [0, -11, 6], [-9, -11, 7], [9, -11, 7], [-15, -11, 5], [15, -11, 5]];
        scatter(r, 40, o, no, (x, y, z) => r() < .7 ? pine(b, x, y, z, mix(1, 1.7, r()) * (z > 3 ? .6 : 1), r() < .5 ? '#0c6b4d' : '#0f7d55', r) : tree(b, x, y, z, mix(.8, 1.2, r()), ['#ffb52e', '#ff8a4a'][floor(r() * 2)], r)); scatter(r, 16, o, no, (x, y, z) => rock(b, x, y, z, mix(.35, .8, r()), '#8fb8a2', r));
      });
      /* the film camera, it follows the word with its two reels turning */
      const body = build(b => { b.box(0, 0, 0, 3.2, 3.6, 5.2, INK, { top: '#2b2d38' }); b.box(1.63, .5, .2, .08, 2.6, 3.8, '#2f323f'); b.box(1.68, 1.2, 1.2, .08, .35, 1.4, '#ffb52e', { g: .4 }); b.ball(1.66, 2.6, -1.2, .27, 1, '#ff3b30', { g: 1 }); b.in(M(T(0, 1.8, 2.6), RX(PI / 2)), () => { b.cyl(0, 0, 0, 1.35, 1.35, .9, 24, '#2f323f'); b.cyl(0, .9, 0, 1.15, 1.15, .9, 24, INK); b.cyl(0, 1.3, 0, 1.22, 1.22, .22, 24, '#ffb52e'); b.cyl(0, 1.8, 0, 1.3, 1.6, .7, 24, '#2f323f'); b.cyl(0, 2.51, 0, 1.4, 1.4, .02, 24, '#7fd8f2', { g: .55 }); b.cyl(0, 2.54, 0, .75, .75, .02, 24, '#2a5a9a', { g: .5 }); b.cyl(.55, 2.57, -.55, .24, .24, .02, 12, '#ffffff', { g: 1 }); }); b.box(0, 3.7, 2.4, 2.9, .16, 1.9, '#2f323f'); b.box(-.9, 2.6, -3.1, .9, .9, 1.6, INK); b.box(0, 3.6, -.2, .7, .9, 3.6, '#2f323f'); });
      const film = build(b => { b.in(RY(PI / 2), () => { b.ring(0, 0, 1.75, .5, -.35, .35, '#ffb52e', '#c9851a', { bev: .06 }); b.ring(0, 0, .5, .45, -.35, .35, '#ffb52e', '#c9851a', { bev: .06 }); for (let i = 0; i < 5; i++) b.in(RZ(i * TAU / 5), () => b.box(0, .6, 0, .42, 1, .5, '#ffc95e')); b.ring(0, 0, 1.2, .9, -.2, .2, '#3a2a22', '#3a2a22', { bev: 0 }); }); });
      const pan = t => mul(CAM, M(RY(1.05 + sin(t * .45) * .16), RX(sin(t * .7) * .035))); dyn(body, pan); for (const [z, y, s] of [[1.55, 6.35, 1], [-2.1, 6.05, .88]]) dyn(film, t => M(pan(t), T(0, y, z), RX(t * 1.5), S(s)));
      const arm = build(b => { for (let i = 0; i < 7; i++) b.plate([[.0 + i * 1.06, 0], [.6 + i * 1.06, 0], [.2 + i * 1.06, .8], [-.4 + i * 1.06, .8]], -.27, .27, i % 2 ? INK : '#ffffff', i % 2 ? INK : '#dddddd'); b.cyl(0, .1, 0, .3, .3, .1, 10, '#c4c8d4'); });
      dyn(arm, t => { const q = t % 4.2, a = q < 2.9 ? .5 * smooth(.35, 1.2, q) : q < 3.02 ? .5 * (1 - (q - 2.9) / .12) : .06 * max(0, sin((q - 3.02) * 26)) * Math.exp(-(q - 3.02) * 7); return mul(CLAP, M(T(-3.7, 5.6, 0), RZ(a))); });
      /* four corners that keep the word in the picture, like the sign of the program */
      const corner = build(b => { b.band([[0, 0], [0, 6.2]], [[.95, .95], [.95, 6.2]], -.4, .4, '#ffc247', '#c9851a', { bev: .12, g: .5 }); b.band([[0, 0], [6.2, 0]], [[.95, .95], [6.2, .95]], -.4, .4, '#ffc247', '#c9851a', { bev: .12, g: .5 }); });
      for (const x of [-1, 1]) for (const y of [0, 1]) dyn(corner, t => { const q = t % 5, k = 1.5 * Math.exp(-q * 1.6) * cos(q * 7), w = (y ? 23 : 25.2) + k + sin(t * 1.3) * .25; return M(T(x * w, y ? 22.6 + k * .6 : .7 - k * .3, y ? -7.4 : 6.4), S(-x * 1.02, y ? -1.02 : 1.02, 1)); });
    },
    kcord(add, dyn) {
      const o = { rx: 34, rz: 22, depth: 30, seed: 21, free: 21, dirt: '#5a2fb4', rock: '#46258f', deep: '#1c0d4d', h: (x, z) => plain(z) * (.9 * noise(x * .14 + 3, z * .14) + .4) + smooth(-6, -15, z) * (2 + 2 * noise(x * .1, 4)), top: (x, z, y, r) => shade(blend('#5b35d6', '#8c5cff', clamp(.4 + .6 * noise(x * .13, z * .13) + y * .06)), .9 + r() * .17) };
      add(b => {
        const r = rng(14); island(b, o); const H = [[-24, -5, 1.5, .5], [-17, -9, 1.35, .25], [-9.5, -11, 1.5, -.1], [-1.5, -12.5, 1.3, .15], [6, -11, 1.4, -.2], [-26, 4, 1.25, .9], [-19, 9, 1.2, .5]];
        H.forEach((h, i) => house(b, h[0], o.h(h[0], h[1]), h[1], h[2], h[3], ['#efe4ff', '#ffe3f0', '#e2ecff'][i % 3], ['#ff5c8a', '#ffc53d', '#3b1f9e', '#5dd6ff'][i % 4], r));
        scatter(r, 62, o, [...H.map(h => [h[0], h[1], 4]), [1, 12.5, 6.5], [1, 18, 6], [23, -3, 8], [-31, -3, 2]], (x, y, z) => pine(b, x, y, z, mix(1, 1.7, r()) * (z > 3 ? .7 : 1), r() < .5 ? '#3a1f9c' : '#4b2bc0', r)); scatter(r, 20, o, [[1, 12.5, 5]], (x, y, z) => rock(b, x, y, z, mix(.4, .9, r()), '#8f74dc', r));
        /* fire that the friends sit around */
        const y = o.h(1, 12.5) + .1; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; rock(b, 1 + cos(a) * 1.25, y - .1, 12.5 + sin(a) * 1.25, .42, '#b9a3f0', r); } for (let i = 0; i < 4; i++) b.in(M(T(1, y + .2, 12.5), RY(i * .8), RX(1.25)), () => b.cyl(0, -.9, 0, .16, .16, 1.8, 6, '#7a4636'));
        /* lamps along the word */
        for (let i = 0; i < 7; i++) { const x = -21 + i * 6.4, z = 4.6 + (i % 2) * .7, g = o.h(x, z); b.cyl(x, g - .3, z, .09, .09, 3, 6, '#2a1c6e'); b.ball(x, g + 2.95, z, .42, 1, '#ffe08a', { g: 1 }); }
        /* mast with rings of sound */
        b.in(T(-30.5, o.h(-30.5, -3) - .2, -3), () => { b.cyl(0, 0, 0, .4, .12, 10.5, 6, '#e9ddff'); b.ball(0, 10.8, 0, .5, 1, '#ff5c8a', { g: 1 }); });
      });
      const flame = build(b => { b.cyl(0, 0, 0, .75, 0, 2.3, 7, '#ff8a3d', { g: 1 }); b.cyl(0, .05, .1, .45, 0, 1.5, 7, '#ffe08a', { g: 1 }); }), fy = o.h(1, 12.5) + .1; dyn(flame, t => M(T(1, fy, 12.5), RY(t * 2), S(1 + .08 * sin(t * 13), 1 + .16 * sin(t * 9) + .08 * sin(t * 23), 1)));
      const wave = build(b => b.ring(0, 0, 1, .09, -.04, .04, '#ff9cc4', '#ff9cc4', { g: 1, bev: 0 })); for (let i = 0; i < 3; i++) dyn(wave, t => { const q = (t * .45 + i / 3) % 1; return M(T(-30.5, o.h(-30.5, -3) + 10.6, -3), RX(PI / 2), S(.3 + q * 4.4, .3 + q * 4.4, 1 - q)); });
      ['#ffd3e6', '#d3e8ff', '#fff0c4', '#d9ffe6'].forEach((c, i) => { const m = ghostMesh(c), a = [2.5, 3.9, 5.5, .7][i], x = 1 + cos(a) * 4.2, z = 12.5 + sin(a) * 3.4; dyn(m, t => M(T(x, o.h(x, z) + .2 + abs(sin(t * 2.2 + i * 1.3)) * .45, z), RY(Math.atan2(1 - x, 12.5 - z) * .55 + sin(t + i) * .12), S(.92))); });
      const say = (face, dots) => build(b => { const p = []; for (const [x, y, a] of [[2.2, .9, 0], [-2.2, .9, 1], [-2.2, -.9, 2], [2.2, -.9, 3]]) for (let i = 0; i <= 6; i++) { const t = (a + i / 6) * PI / 2; p.push([x + cos(t) * .9, y + sin(t) * .9]); } b.plate(p, -.35, .35, face, shade(face, .72)); b.plate([[-1.8, -1.7], [-.5, -1.7], [-2.2, -3]], -.3, .3, face, shade(face, .72)); if (dots) for (let i = -1; i < 2; i++) b.ball(i * 1.25, 0, .4, .36, 2, dots, { soft: 1, s: [1, 1, .6] }); else { b.in(M(T(0, .1, .36), S(.9)), () => { b.ball(-.42, .3, 0, .55, 2, '#ff3d73', { s: [1, 1, .4] }); b.ball(.42, .3, 0, .55, 2, '#ff3d73', { s: [1, 1, .4] }); b.plate([[-.92, .12], [.92, .12], [0, -1.05]], -.2, .2, '#ff3d73', '#ff3d73'); }); } });
      dyn(say('#ffffff', '#6a3ff2'), t => M(T(-13, 15.4 + sin(t * 1.1) * .6, -2), RY(.18 + sin(t * .6) * .1), S(1.15))); dyn(say('#ff5c8a', '#ffffff'), t => M(T(-24, 12.6 + sin(t * 1.1 + 2) * .6, 0), RY(.3), S(.85))); dyn(say('#ffc53d'), t => M(T(4.5, 14.6 + sin(t * 1.1 + 4) * .6, -3), RY(-.1), S(.95)));
    },
    music(add, dyn) {
      const DECK = M(T(-1, 1.5, 14), RX(.28), S(.94));
      const o = { rx: 38, rz: 24, depth: 30, seed: 34, free: 28, dirt: '#8f1a45', rock: '#74153a', deep: '#33071c', h: () => 0, top: (x, z, y, r) => shade(blend('#a31c4c', '#d92f5e', clamp(.5 + noise(x * .16, z * .16))), .94 + r() * .1) };
      add(b => {
        const r = rng(9); island(b, o);
        /* the deck, tilted to the visitor */
        b.in(M(DECK), () => { b.box(0, -3.2, 0, 27, 4.2, 14.5, '#2a0f1d', { top: '#ffd9a0', front: '#3b1428' }); b.box(0, .99, 0, 26, .1, 13.6, '#fff0d8'); b.cyl(-3.2, 1.05, 0, 6.6, 6.6, .22, 56, '#3b1428'); b.cyl(10.4, 1, -4.4, 1.2, 1.1, 1, 24, '#ffffff'); b.cyl(10.4, 1, -4.4, .5, .5, 1.7, 16, '#d6284c'); for (let i = 0; i < 3; i++) b.cyl(7.4 + i * 2.2, 1, 5, .6, .55, .55, 16, ['#d6284c', '#ffc53d', '#17131f'][i]); b.box(11.9, 1, 1.6, .5, .12, 4.4, '#17131f'); b.box(11.9, 1.05, 1.2, 1.1, .5, .6, '#d6284c'); b.cyl(-11.3, 1, 5.2, .75, .75, .3, 18, '#17131f'); b.ball(-11.3, 1.35, 5.2, .26, 1, '#5dffa0', { g: 1 });
          b.in(M(T(10.4, 2.45, -4.4), RY(-.42)), () => { b.box(0, 0, 4.2, .3, .3, 8.2, '#ffffff'); b.box(0, -.1, -1.4, 1, .75, 1.4, '#c9c2d0'); b.in(M(T(0, 0, 8.2), RY(-.5)), () => { b.box(0, 0, .8, .28, .28, 1.9, '#ffffff'); b.box(0, -.35, 1.9, .8, .55, 1.4, '#ffc53d'); }); }); });
        /* loudspeakers */
        const cone = (x, y, z, q) => b.in(M(T(x, y, z), RX(PI / 2)), () => { b.cyl(0, -.1, 0, q * 1.16, q * 1.16, .3, 28, '#ffc53d'); b.cyl(0, .1, 0, q, q, .15, 28, '#17131f'); });
        for (const [x, z, rot, s] of [[-28, -4, .35, 1], [29.5, -5, -.35, 1], [-21, -11, .15, 1.15], [22, -12, -.15, 1.15]]) b.in(M(T(x, 0, z), RY(rot), S(s)), () => { b.box(0, 0, 0, 7, 8.6, 5.6, '#3b1428', { top: '#5a1e3a', front: '#2a0f1d' }); b.box(0, 8.7, 0, 6.2, 5.4, 5, '#4a1931', { top: '#6b2444', front: '#33111f' }); cone(0, 3.6, 2.85, 2.7); cone(0, 11.3, 2.55, 1.75); b.ball(-2.5, 7.6, 2.8, .3, 1, '#ff5c7c', { g: 1 }); b.ball(2.5, 7.6, 2.8, .3, 1, '#59e6ff', { g: 1 }); });
        /* palms */
        for (const [x, z, s] of [[-33, 5, 1.2], [33.5, 5, 1.25], [-27, 11, 1], [27, 12, 1.05], [-15, -17, 1.5], [14, -17.5, 1.5]]) b.in(M(T(x, 0, z), RY(r() * 6), S(s)), () => { let p = [0, 0]; for (let i = 0; i < 6; i++) { b.cyl(p[0], p[1], 0, .34 - i * .03, .3 - i * .03, 1.35, 6, i % 2 ? '#b0623f' : '#96502f'); p = [p[0] + .12 + i * .06, p[1] + 1.25]; } for (let i = 0; i < 8; i++) b.in(M(T(p[0], p[1], 0), RY(i / 8 * TAU)), () => { const L = [[0, .1], [1.3, .75], [2.6, .5], [3.6, -.7]]; for (let k = 0; k < 3; k++) for (const s of [1, -1]) { const w = [.5, .75, .5, 0]; b.quad([L[k][0], L[k][1], 0], [L[k + 1][0], L[k + 1][1], 0], [L[k + 1][0], L[k + 1][1] - .25, w[k + 1] * s], [L[k][0], L[k][1] - .25, w[k] * s], shade(s > 0 ? '#ff8a5c' : '#ffb347', .9 + k * .06), [0, 1, .3 * s]); } }); });
        for (let i = 0; i < 28; i++) { const x = -26 + i * 1.93; b.box(x, 0, -14.6 - 3 * cos((i - 13.5) / 14), 1.5, .5, 1.5, '#17131f'); }
      });
      const rec = build(b => { for (let i = 0; i < 13; i++) for (let j = 0; j < 72; j++) { const r0 = 2.4 + i * .3, r1 = r0 + .3, a = j / 72 * TAU, c = (j + 1) / 72 * TAU, gl2 = max(0, cos(a * 2)) ** 14, p = (q, t) => [cos(t) * q, .3, sin(t) * q]; b.quad(p(r0, a), p(r0, c), p(r1, c), p(r1, a), blend(i % 3 === 2 ? '#3d3044' : '#1b151f', '#9a86a4', gl2 * .6), [0, 1, 0]); } b.cyl(0, 0, 0, 6.3, 6.3, .28, 72, '#1b151f'); b.cyl(0, .2, 0, 2.4, 2.4, .16, 48, i => i < 24 ? '#ffc53d' : '#ff8a3d'); b.in(M(T(0, .37, 0), RX(-PI / 2), S(.021, -.021, .01), T(-50, -50, 0)), () => glyph(b, 'K', '#17131f', '#17131f', 0, 4)); });
      dyn(rec, t => M(DECK, T(-3.2, 1.28, 0), RY(-t * 1.3)));
      const beat = t => { const q = t * 1.9 % 1; return Math.exp(-q * 5); };
      const dome = build(b => { b.ball(0, 0, 0, 1, 2, '#ff5c7c', { s: [1, 1, .45], soft: 1 }); b.ring(0, 0, .82, .22, -.1, .12, '#6b2444', '#6b2444', { bev: .02 }); }); for (const [x, z, rot, s] of [[-28, -4, .35, 1], [29.5, -5, -.35, 1], [-21, -11, .15, 1.15], [22, -12, -.15, 1.15]]) for (const [y, d, q] of [[3.6, 3.05, 1.7], [11.3, 2.75, 1.05]]) dyn(dome, t => M(T(x, 0, z), RY(rot), S(s), T(0, y, d), S(q * (1 + beat(t) * .13), q * (1 + beat(t) * .13), 1 + beat(t) * 1.1)));
      for (let i = 0; i < 28; i++) { const c = blend(blend('#ffc53d', '#ff5c7c', clamp(i / 14)), '#8a5cff', clamp(i / 14 - 1)), m = build(b => b.box(0, 0, 0, 1.3, 1, 1.3, c, { g: .55 })); dyn(m, t => M(T(-26 + i * 1.93, .5, -14.6 - 3 * cos((i - 13.5) / 14)), S(1, 4 + 9 * (.5 + .5 * sin(t * 3.1 + i * .9)) * (.55 + .45 * sin(t * 1.7 + i * 2.3)) + beat(t) * 4.5, 1))); }
      const tone = build(b => { b.ball(0, 0, 0, .62, 2, '#ffffff', { s: [1.2, .85, .5], soft: 1 }); b.box(.62, 0, 0, .2, 3.1, .25, '#ffffff'); b.in(M(T(.62, 2.5, 0), RZ(-.5)), () => b.box(.55, 0, 0, 1.3, .5, .25, '#ffffff')); }); for (let i = 0; i < 7; i++) dyn(tone, t => { const q = (t * .09 + i / 7) % 1, a = i * 2.4; return M(T(-1 + sin(a) * (6 + q * 16), 5 + q * 24, 11 - q * 15), RY(sin(t + i) * .4), RZ(sin(t * 1.6 + i) * .25), S(smooth(0, .12, q) * (1 - smooth(.8, 1, q)) * 1.05)); });
    },
  };

  /* ---------- light and colour of each stop ---------- */
  const LOOK = {
    kovuki: { s: ['#123f78', '#3aa0b4', '#ffcb8a', '#d9718a'], key: ['#ffe2bb', 2.7], up: ['#86c6d8', 1.05], down: ['#a8606e', .95], sun: ['#ffe2a6', .5], star: .5, dot: ['#ffe9a8', .8] },
    khub: { s: ['#0a43a6', '#1f86ec', '#c6eeff', '#2f7fe0'], key: ['#ffffff', 2.3], up: ['#8cc4ff', 1.15], down: ['#0b3c8c', .9], sun: ['#e9f8ff', .45], star: .15, dot: ['#8ff2ff', 1] },
    kadraj: { s: ['#05474a', '#12a07c', '#d8f59a', '#1f9d6c'], key: ['#fff0c8', 2.45], up: ['#8fe0c0', 1.05], down: ['#0c5a48', .95], sun: ['#f6ffc4', .45], star: .3, dot: ['#ffd36b', 1.1] },
    kcord: { s: ['#170a4a', '#5a2fe0', '#ff9fe0', '#5a2bd0'], key: ['#efe6ff', 2.3], up: ['#8f6bff', 1.1], down: ['#3a1a9c', .9], sun: ['#d9c6ff', .5], star: 1, dot: ['#ffd98a', 1.2] },
    music: { s: ['#6f0c33', '#ee3560', '#ffcf86', '#d02c5c'], key: ['#ffe0bd', 2.3], up: ['#ff9aa0', .95], down: ['#7a1038', .9], sun: ['#ffc27a', .4], star: .25, dot: ['#ffd36b', 1.2] },
    end: { s: ['#1b2a6e', '#cf5a92', '#ffd79a', '#a8508f'], key: ['#ffe3c4', 2.3], up: ['#c79ad0', 1.05], down: ['#4a3570', .9], sun: ['#ffdca6', .6], star: .7, dot: ['#ffe9a8', .6] },
  };
  for (const k in LOOK) { const L = LOOK[k], f = c => lin(c[0]).map(x => x * c[1]); L.v = [...L.s.flatMap(lin), ...f(L.key), ...f(L.up), ...f(L.down), ...f(L.sun), ...f(L.dot), L.star]; }

  /* ---------- shaders ---------- */
  const SKY = `uniform vec3 s1,s2,s3,s4,sunc;uniform vec4 disc;uniform vec2 res;
vec3 sky(vec2 f){float y=f.y/res.y;vec3 c=mix(s4,s3,smoothstep(.12,.47,y));c=mix(c,s2,smoothstep(.45,.70,y));c=mix(c,s1,smoothstep(.66,1.08,y));vec2 q=(2.*f-res)/res.y-disc.xy;float d=length(q);return c+sunc*(exp(-d*1.7)*.75);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  let solid, back, depth, dots;
  try {
    solid = prog(`layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec4 c;uniform mat4 V,M,L;out vec3 w,nn;out vec4 cc,sh;flat out float kd;void main(){vec4 q=M*vec4(p,1);w=q.xyz;nn=mat3(M)*n.xyz;cc=c;kd=floor(n.w*127.+.5);sh=L*vec4(w+normalize(nn+1e-5)*.12,1);gl_Position=V*q;}`,
      `in vec3 w,nn;in vec4 cc,sh;flat in float kd;uniform vec3 cam,ld,key,up,down;uniform vec3 fog;uniform float t,shade;uniform sampler2DShadow map;out vec4 o;${SKY}
float lit(){vec3 q=sh.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.||shade<.5)return 1.;float s=0.;vec2 e=1./vec2(textureSize(map,0));for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*1.6*e;s+=texture(map,vec3(q.xy+d,q.z-.0012));}return s*.25;}
void main(){vec3 n=normalize(nn),a=pow(cc.rgb,vec3(2.2)),v=normalize(cam-w);float g=cc.a;
if(kd==1.)a=pow(.55+.45*cos(6.283*(w.y*.045+w.x*.02+w.z*.02-t*.35+vec3(0,.33,.67))),vec3(1.6));
if(kd==2.){float r=fract(sin(floor(w.x*2.6)*12.9)*437.);float f=n.y>.7?smoothstep(.90,.97,sin(w.z*1.7+w.x*.6+sin(w.x*.9-w.z*.5+t)*1.3+t*1.4))*.7:smoothstep(.62,.7,fract(w.y*.11+t*(.55+.3*r)+r));a=mix(a,vec3(1),f*.75);}
float s=lit(),d=max(dot(n,ld),0.);vec3 c;
if(kd==3.)c=a*(mix(down,up,n.y*.5+.5)*.85+key*(.16+.3*max(dot(n,ld)*.6+.4,0.)));
else c=a*(mix(down,up,n.y*.5+.5)*.62+key*d*s*.62)+up*pow(1.-max(dot(n,v),0.),4.)*.12;
c=mix(c,a*1.5,g);float z=distance(cam,w);float f=1.-exp(-max(0.,z-fog.x)*fog.y);f=max(f,smoothstep(fog.z,fog.z-34.,w.y)*.92);
c=mix(c,sky(gl_FragCoord.xy),clamp(f,0.,1.));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.08);o=vec4(pow(max(c,0.),vec3(.4545)),1);}`);
    back = prog(`void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,.99999,1);}`,
      `uniform float t,star,iris;uniform vec4 kind;uniform vec2 turn;out vec4 o;${SKY}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}vec3 l(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
void main(){vec2 f=gl_FragCoord.xy;vec3 c=sky(f);float y=f.y/res.y;
vec2 g=(f/res.y+turn)*26.,i=floor(g),q=fract(g)-.5;float r=h(i);if(r>.86){vec2 b=vec2(h(i+7.),h(i+3.))-.5;float e=length(q-b*.7);c+=star*smoothstep(.42,.75,y)*smoothstep(.09+.05*h(i+1.),.0,e)*(.6+.4*sin(t*2.+r*90.));}
vec2 u=((2.*f-res)/res.y-disc.xy)/disc.z;float d=length(u);if(d<1.05){float w=fwidth(d)*1.2,a=atan(u.y,u.x);vec3 A=l(255.,229.,176.),B=l(243.,250.,255.),C=l(238.,229.,255.),D=l(24.,18.,28.);
B=mix(B,l(150.,196.,242.),smoothstep(.02+w,.02,abs(d-.88)-.035));float b=fract((a-t*.7)/6.2832*7.+d*.42);float bl=smoothstep(0.,.05,b)*smoothstep(.62,.57,b)*smoothstep(.2,.24,d)*smoothstep(.8,.76,d);B=mix(B,l(96.,164.,238.),bl);B=mix(B,l(13.,111.,224.),smoothstep(.2+w,.2,d));
vec3 k[4];k[0]=vec3(-.32,.36,.2);k[1]=vec3(.36,-.12,.29);k[2]=vec3(-.36,-.4,.13);k[3]=vec3(.3,.52,.1);for(int j=0;j<4;j++)C=mix(C,l(201.,184.,255.),smoothstep(k[j].z+w,k[j].z,distance(u,k[j].xy)));
D=mix(D,l(66.,54.,74.),smoothstep(.62,.8,fract(d*13.))*step(.42,d));D+=.16*pow(abs(cos(a*1.-.6)),26.)*step(.41,d);float lb=smoothstep(.41+w,.41,d);D=mix(D,cos(a+t*1.3)>0.?l(255.,197.,61.):l(255.,138.,61.),lb);D=mix(D,l(24.,18.,28.),smoothstep(.05+w,.05,d));
float ia=mod(a+t*.12,.8976)-.4488,op=.50+.13*sin(t*.55),hx=d*cos(ia);vec3 E=mix(l(20.,30.,36.),l(52.,70.,78.),fract((a+t*.12+hx*1.5)/.8976));E=mix(l(255.,244.,196.),E,smoothstep(op,op+w,hx));E=mix(E,l(255.,181.,46.),smoothstep(.03+w,.03,abs(d-.9)-.03));E=mix(E,l(14.,20.,26.),smoothstep(.93,.93+w,d));
c=mix(c,A*kind.x+B*kind.y+C*kind.z+D*kind.w+E*iris,smoothstep(1.,1.-w,d));}
o=vec4(pow(max(c,0.),vec3(.4545)),1);}`);
    depth = prog(`layout(location=0)in vec3 p;uniform mat4 L,M;void main(){gl_Position=L*M*vec4(p,1);}`, `void main(){}`);
    dots = prog(`layout(location=0)in vec4 a;uniform mat4 V,M;uniform float t,px;out float al;void main(){float s=a.w;vec3 p=a.xyz;p.y=mod(p.y+t*(.35+s*.8),26.)-2.;p.x+=sin(t*.5+s*50.)*1.6;p.z+=cos(t*.4+s*70.)*1.6;gl_Position=V*M*vec4(p,1);gl_PointSize=px*(.35+s*s)/gl_Position.w;al=(.45+.55*sin(t*(1.+s*2.)+s*99.))*smoothstep(-2.,1.,p.y)*smoothstep(24.,17.,p.y);}`, `in float al;uniform vec3 c;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(c*al*(pow(max(0.,1.-d),2.)*.55+smoothstep(.34,.2,d)),0);}`);
  } catch (e) { console.warn(e); return flat(); }

  /* ---------- put the archipelago together: the islands stand on a ring and look outwards ---------- */
  const RING = 90, only = host.dataset.world, NAMES = ['kovuki', 'khub', 'kadraj', 'kcord', 'music'], SUN = { kovuki: 0, khub: 1, kcord: 2, music: 3, kadraj: 4 }, ORDER = only === 'home' ? NAMES : [only];
  const isles = ORDER.map((id, i) => { const f = FACTS[id]; let wide = -6; for (const c of f.text) wide += c === ' ' ? 20 : GLYPH[c][0] + 6; return { ...f, id, a: i * TAU / ORDER.length, y: [0, -7, 1, 4, -4][i], st: [], dy: [], letters: [], half: wide / 20, up: 1 }; });
  /* the island the visitor looks at comes first, the others rise out of the clouds while the picture already moves */
  const raise = (i, first) => { const s = isles[i]; WORLDS[s.id](f => s.st.push(build(f)), (mesh, f) => s.dy.push({ mesh, f })); s.letters = word(s.text, s.face, s.side, s.glow); s.letters.forEach((l, k) => { l.wait = first ? .3 + k * .1 : 0; l.y = first ? 27 : 0; }); s.up = first ? 0 : 1; };
  const buddy = ghostMesh('#ffffff'), jump = { y: 0, v: 0, r: 0 }, clouds = [1, 2, 3].map(s => build(b => { const r = rng(s * 7); for (let i = 0; i < 8; i++) { const q = i / 7 - .5; b.ball(q * 13, (.25 - q * q) * 5 + r() * .8, (r() - .5) * 4, 1.9 + (.25 - q * q) * 7 + r() * .8, 2, '#ffffff', { k: 3, soft: 1, s: [1.15, .8, 1] }); } }));
  const rc = rng(77), sea = []; for (let i = 0; i < (only === 'home' ? 96 : 40); i++) { const a = rc() * TAU, q = only === 'home' ? 18 + rc() * 190 : 34 + rc() * 120, up = rc() < .16 && only === 'home'; sea.push({ m: clouds[i % 3], a, q, y: up ? 16 + rc() * 22 : -30 - rc() * 16, s: mix(1, 2.6, rc()) * (up ? .62 : 1.25), r: rc() * 6, v: mix(.3, 1, rc()) }); }
  if (only === 'home') for (const [i, c] of sea.entries()) if (c.y > 0) { c.q = i % 2 ? c.q % 45 : 215 + c.q % 60; if (i % 2) c.y += 17; }
  let far = null; const small = () => build(b => { const r = rng(5); for (let i = 0; i < 11; i++) { const a = r() * TAU, mid = i < 3 && only === 'home', q = mid ? 12 + r() * 22 : 215 + r() * 60, s = mid ? mix(2.6, 4.4, r()) : mix(7, 12, r()), o = { rx: s, rz: s * .8, depth: s * 1.3, seed: i + 50, h: () => 0, dirt: '#8a5a78', rock: '#6f4a78', deep: '#3a2a5a', top: (x, z, y, k) => shade('#4f9a8a', .9 + k() * .2), free: 0 }; b.in(T(sin(a) * q, mid ? 9 + r() * 8 : -8 + r() * 34, cos(a) * q), () => { island(b, o); scatter(r, 9, o, [], (x, y, z) => pine(b, x, y, z, 1.1, '#2f7a72', r)); }); } });
  const sparks = (() => { const r = rng(4), n = 150, d = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = r() * TAU, q = sqrt(r()); d.set([cos(a) * 36 * q, r() * 26, sin(a) * 24 * q, r()], i * 4); } const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return { vao, n }; })();

  const SIZE = innerWidth < 800 ? 1024 : 2048, tex = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SIZE, SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  /* ---------- the flight ---------- */
  host.prepend(canvas);
  const stops = [...document.querySelectorAll('.stop')], last = only === 'home' ? stops.length - 1 : 0;
  const says = last ? stops.map(s => s.dataset.say || '') : [host.dataset.say || ''], say = document.createElement('p'); say.className = 'say'; say.setAttribute('aria-hidden', 'true'); say.style.opacity = 0; host.append(say); let told = '';
  let buddyAt = null, since = 0, W = 0, H = 0, scale = min(devicePixelRatio || 1, 2), slow = 0, shadeOn = 1, p = 0, spin = 0, spinV = 0, drag = null, mx = 0, my = 0, lx = 0, ly = 0, before = 0, time = 0, view = null, seen = true, here = 0, down = 0;
  const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; const w = max(1, Math.round(W * scale)), h = max(1, Math.round(H * scale)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  const goal = () => { if (!last) return 0; const y = scrollY; for (let i = 0; i < last; i++) { const a = stops[i].offsetTop, b = stops[i + 1].offsetTop; if (y < b) return i + smooth(.22, .98, (y - a) / (b - a)); } return last; };
  const pose = i => { const asp = W / H, tall = asp < 1, fov = tall ? .82 : .56, k = Math.tan(fov / 2); if (last && i === last) return { a: TAU + .5, f: [0, tall ? -6 : -2, 0], d: (tall ? 118 / (k * asp) : max(128 / (k * asp), 118 / k * .62) * 1.12) * 1.18, pitch: .36, ox: tall ? 0 : .19, oy: tall ? .28 : .16, fov }; const s = isles[i], R = last ? RING : 0; return { a: s.a, R, y: s.y + 5.6, d: max((s.half + 7) / (k * asp * (tall ? .96 : .8)), 15.5 / (k * .62)), pitch: .2, ox: 0, oy: tall ? .3 : .2, fov }; };
  const camera = () => {
    const i = min(floor(p), max(0, last - 1)), e = last ? p - i : 0, A = pose(i), B = last ? pose(i + 1) : A, hump = sin(PI * e), at = q => q.f || [sin(q.a) * q.R, q.y, cos(q.a) * q.R], a = mix(A.a, B.a, e);
    let f; if (A.f || B.f) { const x = at(A), y = at(B); f = x.map((v, k) => mix(v, y[k], e)); } else { const R = mix(A.R, B.R, e) * (1 - .32 * hump); f = [sin(a) * R, mix(A.y, B.y, e) + 5 * hump, cos(a) * R]; }
    const d = mix(A.d, B.d, e) * (1 + .22 * hump), pitch = mix(A.pitch, B.pitch, e) + .14 * hump + ly * .05, yaw = a + spin + lx * .16, fov = A.fov * (1 + .1 * hump), ox = mix(A.ox, B.ox, e), oy = mix(A.oy, B.oy, e) * (1 - .35 * hump);
    const cam = [f[0] + sin(yaw) * cos(pitch) * d, f[1] + sin(pitch) * d, f[2] + cos(yaw) * cos(pitch) * d], z = norm(sub(cam, f)), x = norm(cross([0, 1, 0], z)), y = cross(z, x), k = 1 / Math.tan(fov / 2), n = 2, r = 900;
    const P = [k / (W / H), 0, 0, 0, 0, k, 0, 0, -ox, -oy, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], Q = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, cam), -dot(y, cam), -dot(z, cam), 1];
    return { cam, f, d, yaw, e, i, V: mul(P, Q), k };
  };
  const lightView = (f, l) => { const z = l, x = norm(cross([0, 1, 0], z)), y = cross(z, x), s = 1 / 50, c = 1 / 95; const Q = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, f), -dot(y, f), -dot(z, f), 1]; return mul([s, 0, 0, 0, 0, s, 0, 0, 0, 0, -c, 0, 0, 0, 0, 1], Q); };
  const project = v => { const m = view, w = m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15]; return [(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12]) / w, (m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13]) / w, w]; };

  let built = false, over = false; const stop = () => { over = true; flat(); canvas.remove(); say.remove(); };
  const frame = now => {
    if (over) return; requestAnimationFrame(frame);
    if (!seen || document.hidden) { before = now; return; }
    const raw = now - before; before = now; const dt = min(raw / 1000, .05); time += dt;
    /* when the machine cannot keep up, first the picture gets a little coarser, then the shadows go */
    if (built && raw < 900) { slow = mix(slow, min(raw, 130), 1 - Math.exp(-raw / 500)); down = slow > 24 ? down + raw : 0; if (down > 1200) { down = 0; if (scale > .7) scale *= .8; else if (shadeOn) shadeOn = 0; else if (slow > 80) return stop(); } }
    size(); if (!W || !H) return;
    const g = goal(); p += (g - p) * (1 - Math.exp(-dt * 5.5)); if (abs(g - p) < .0004) p = g;
    lx += (mx - lx) * (1 - Math.exp(-dt * 4)); ly += (my - ly) * (1 - Math.exp(-dt * 4)); if (!drag) { spin += spinV * dt; spinV *= Math.exp(-dt * 2.5); spin *= Math.exp(-dt * .9); }
    const c = camera(); view = c.V; const near = Math.round(p);
    if (near !== here) { here = near; if (isles[near]) isles[near].letters.forEach((l, k) => { l.hop = .1 + k * .09; }); }
    stops.forEach((s, i) => { const o = 1 - smooth(.02, .14, abs(p - i)); s.style.setProperty('--o', o.toFixed(3)); s.classList.toggle('off', o < .05); });
    const names = only === 'home' ? [...NAMES, 'end'] : [only], a = LOOK[names[c.i]].v, b = LOOK[names[min(c.i + 1, names.length - 1)]].v, L = a.map((x, i) => mix(x, b[i], c.e)), v3 = i => L.slice(i, i + 3);
    const kind = [0, 0, 0, 0, 0], show = c.e < .5 ? c.i : c.i + 1, side = W / H < 1 ? .28 : .62 * min(1, W / H / 1.6); kind[SUN[only === 'home' ? NAMES[show % NAMES.length] : only]] = 1;
    const off = c.e < .5 ? -c.e : 1 - c.e, disc = [side + off * 7 - (lx * .05 + spin * .8), W / H < 1 ? .5 : .42, W / H < 1 ? .27 : .43, 0];
    const la = c.yaw - spin - .62, ld = norm([sin(la) * .8, .86, cos(la) * .8]), LV = lightView(c.f, ld), fog = [c.d + (only === 'home' ? 34 : 60), only === 'home' && show === last ? .0022 : .0085, -16];
    const finale = last ? smooth(.25, .95, p - last + 1) : 0, turnBy = a => { const q = (.5 - a) % TAU; return q < -PI ? q + TAU : q; };
    const list = []; for (const [i, s] of isles.entries()) { if (s.st.length) s.up = max(0, s.up - dt * .55);
      const base = M(T(sin(s.a) * (last ? RING : 0), s.y - s.up * s.up * 75 + sin(time * .55 + i * 2) * .45, cos(s.a) * (last ? RING : 0)), RY(s.a + turnBy(s.a) * finale)); s.base = base;
      for (const m of s.st) list.push([m, base]); for (const d of s.dy) list.push([d.mesh, mul(base, d.f(time))]);
      for (const l of s.letters) { if (l.wait > 0) { l.wait -= dt; continue; } if (l.hop > 0) { l.hop -= dt; if (l.hop <= 0) l.v = 11; } l.v -= 46 * dt; l.y += l.v * dt; if (l.y < 0) { l.y = 0; if (l.v < -6) { l.q = min(.32, -l.v * .009); l.v *= -.3; } else l.v = 0; } l.q *= Math.exp(-dt * 7); const k = 1 - l.q * cos(l.q * 30 + 0); l.m = mul(base, M(T(l.x, l.y + (l.c === 'y' ? 1.5 : 0), l.c === 'y' ? 1 : 0), RZ(sin(l.y * .7) * .03), S(1 + l.q * .35, k, 1 + l.q * .35))); list.push([l.mesh, l.m]); }
    }
    { const seat = i => { const s = isles[i]; if (!s) return { at: [2, 9 + sin(time) * .8, 4], k: 6, r: .5 }; const [x, y, z, k, r] = s.ghost, m = mul(s.base, T(x, y + (k > 3 ? .6 + sin(time * 1.2) * .7 : s.dance ? abs(sin(time * 6)) * .5 : .12 + sin(time * 2) * .1), z)); return { at: [m[12], m[13], m[14]], k, r: s.a + r, dance: s.dance }; };
      const A = seat(c.i), B = last ? seat(c.i + 1) : A, e = smooth(.05, .95, c.e), up = sin(PI * e), mid = c.f.map((v, i) => mix(v, c.cam[i], .42)), near = c.e < .5 ? A : B, calm = 1 - up; mid[1] -= 3;
      if (jump.v || jump.y) { jump.v -= 40 * dt; jump.y += jump.v * dt; jump.r += dt * 9; if (jump.y <= 0) jump.y = jump.v = jump.r = 0; }
      const k = mix(mix(A.k, B.k, e), 1.9, up * .8), at = A.at.map((v, i) => mix(mix(v, B.at[i], e), mid[i], up * .9)); buddyAt = { at: [at[0], at[1] + jump.y * sqrt(k), at[2]], k };
      const turn = mix(A.r, last && c.i === last - 1 ? B.r + TAU : B.r, e) + (last ? TAU * e : 0) + min(jump.r, TAU);
      list.push([buddy, M(T(at[0], at[1] + jump.y * sqrt(k), at[2]), RY(turn + (near.dance ? sin(time * 3) * .5 : sin(time * .8) * .12) * calm), RZ((near.dance ? sin(time * 6) * .14 : sin(time * 1.4) * .04) * calm - up * .3), S(k))]); }
    const draw = u => { for (const [m, x] of list) { gl.uniformMatrix4fv(u, false, x); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); } };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    if (shadeOn) { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SIZE, SIZE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth.p); gl.uniformMatrix4fv(depth.u.L, false, LV); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); for (const [m, x] of list) { if (Math.hypot(x[12] - c.f[0], x[14] - c.f[2]) > 80) continue; gl.uniformMatrix4fv(depth.u.M, false, x); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT);
    const skyU = u => { gl.uniform3fv(u.s1, v3(0)); gl.uniform3fv(u.s2, v3(3)); gl.uniform3fv(u.s3, v3(6)); gl.uniform3fv(u.s4, v3(9)); gl.uniform3fv(u.sunc, v3(21)); gl.uniform4fv(u.disc, disc); gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform1f(u.t, time); };
    let u = solid.u; gl.useProgram(solid.p); skyU(u); gl.uniformMatrix4fv(u.V, false, c.V); gl.uniformMatrix4fv(u.L, false, LV); gl.uniform3fv(u.cam, c.cam); gl.uniform3fv(u.ld, ld); gl.uniform3fv(u.key, v3(12)); gl.uniform3fv(u.up, v3(15)); gl.uniform3fv(u.down, v3(18)); gl.uniform3fv(u.fog, fog); gl.uniform1f(u.shade, shadeOn); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.map, 0);
    draw(u.M); gl.uniform1f(u.shade, 0); gl.uniformMatrix4fv(u.M, false, S(1)); if (far) { gl.bindVertexArray(far.vao); gl.drawArrays(gl.TRIANGLES, 0, far.n); }
    const look = norm(sub(c.f, c.cam)); for (const k of sea) { const q = k.a + time * .004 * k.v, x = sin(q) * k.q, z = cos(q) * k.q; if ((x - c.cam[0]) * look[0] + (k.y - c.cam[1]) * look[1] + (z - c.cam[2]) * look[2] < -12) continue; gl.uniformMatrix4fv(u.M, false, M(T(x, k.y, z), RY(k.r), S(k.s, k.s * .8, k.s))); gl.bindVertexArray(k.m.vao); gl.drawArrays(gl.TRIANGLES, 0, k.m.n); }
    u = back.u; gl.useProgram(back.p); skyU(u); gl.uniform1f(u.star, L[27]); gl.uniform4fv(u.kind, kind.slice(0, 4)); gl.uniform1f(u.iris, kind[4]); gl.uniform2f(u.turn, (c.yaw - spin * .6) * 1.2, 0); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(sparks.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LESS);
    u = dots.u; gl.useProgram(dots.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniformMatrix4fv(u.V, false, c.V); gl.uniform1f(u.t, time); gl.uniform1f(u.px, canvas.height * .62 * c.k / 2); gl.uniform3fv(u.c, v3(24)); gl.bindVertexArray(sparks.vao); for (const s of isles) { if (s.up > .5) continue; gl.uniformMatrix4fv(u.M, false, s.base); gl.drawArrays(gl.POINTS, 0, sparks.n); } gl.depthMask(true); gl.bindVertexArray(null);
    /* the ghost talks */
    { const text = says[near] || ''; if (text && text !== told) { say.textContent = told = text; since = 0; } if (time > 1.4 && abs(p - near) < .08) since += dt; const on = text ? (1 - smooth(.06, .2, abs(p - near))) * smooth(0, .3, since) * (1 - smooth(6.5, 7, since)) : 0; say.style.opacity = on.toFixed(2);
      if (on) { const { at, k } = buddyAt, tight = W < 700, low = !tight && isles[near] && isles[near].dance, q = project([at[0], at[1] + k * (low ? 1.3 : 3.5), at[2]]), x = (q[0] * .5 + .5) * W + (low ? k * 1.75 / q[2] * c.k * H / 2 + 20 : 0), top = isles[near] && tight ? (.5 - project([isles[near].base[12], isles[near].base[13] + 12, isles[near].base[14]])[1] * .5) * H : H, y = max(104, min(top, (.5 - q[1] * .5) * H)), w = say.offsetWidth, slide = low ? 0 : last && near === last ? .9 : clamp((x + w - W + 12) / w, .1, .9), left = slide > .5; say.classList.toggle('left', left); say.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${(-slide * 100).toFixed(1)}%,${low ? -50 : -100}%)`; } }
    host.style.setProperty('--p', p.toFixed(3));
    if (!root.classList.contains('ready')) { root.classList.add('ready'); performance.mark('world'); }
  };

  /* ---------- the visitor: looking around, turning the island, touching the letters ---------- */
  const touch = (x, y) => { const s = isles[Math.round(p)]; if (!s || !view) return null; const r = canvas.getBoundingClientRect(), nx = (x - r.left) / W * 2 - 1, ny = 1 - (y - r.top) / H * 2; for (const l of s.letters) { if (!l.m) continue; const at = v => project([l.m[0] * v[0] + l.m[4] * v[1] + l.m[8] * v[2] + l.m[12], l.m[1] * v[0] + l.m[5] * v[1] + l.m[9] * v[2] + l.m[13], l.m[2] * v[0] + l.m[6] * v[1] + l.m[10] * v[2] + l.m[14]]), a = at([-l.w / 20, 0, 0]), b = at([l.w / 20, 10, 0]); if (nx > min(a[0], b[0]) && nx < max(a[0], b[0]) && ny > min(a[1], b[1]) && ny < max(a[1], b[1])) return l; } return null; };
  const poke = (x, y) => { if (!buddyAt) return false; const r = canvas.getBoundingClientRect(), { at, k } = buddyAt, a = project([at[0], at[1], at[2]]), b = project([at[0], at[1] + k * 3.3, at[2]]), h = abs(b[1] - a[1]) / 2 * H, cx = (a[0] * .5 + .5) * W, cy = (.5 - (a[1] + b[1]) / 4) * H; return Math.hypot(x - r.left - cx, y - r.top - cy) < h * .5; };
  const free = e => !e.target.closest('a,button,input,label,.shelf,.box');
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2;
    if (drag) { const d = e.clientX - drag.x; drag.x = e.clientX; drag.far += abs(d); spin -= d * .0065; spinV = -d * .0065 / .016 * .35; return; }
    if (e.pointerType === 'mouse' && host.contains(e.target)) { const l = free(e) ? touch(e.clientX, e.clientY) : null; host.style.cursor = l || free(e) && poke(e.clientX, e.clientY) ? 'pointer' : ''; if (l && l !== touch.last && !l.y) l.v = 13; touch.last = l; }
  }, { passive: true });
  host.addEventListener('pointerdown', e => { if (e.button || !free(e)) return; drag = { x: e.clientX, far: 0 }; host.classList.add('held'); });
  const drop = e => { if (!drag) return; if (drag.far < 6) { if (poke(e.clientX, e.clientY)) { if (!jump.v) { jump.v = 15; since = .3; } } else { const l = touch(e.clientX, e.clientY); if (l) l.v = 21; } } drag = null; host.classList.remove('held'); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', () => { drag = null; host.classList.remove('held'); });
  canvas.addEventListener('webglcontextlost', stop);
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(canvas);
  p = goal(); here = Math.round(p); const start = min(here, isles.length - 1); raise(start, true); requestAnimationFrame(t => { before = t; frame(t); });
  const queue = isles.map((_, i) => i).filter(i => i !== start), next = () => { if (over) return; if (queue.length) raise(queue.shift()); else if (!far) far = small(); else { built = true; return; } setTimeout(next, 60); }; setTimeout(next, 120);
})();
