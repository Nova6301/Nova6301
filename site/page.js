// The film of the site: moves the camera from instrument to instrument with the scroll, opens them and points at their parts.
// Without WebGL 2, or when the visitor wants less motion, the page shows still pictures of the same instruments. Nothing is sent or stored.
'use strict';
(() => {
  const root = document.documentElement, all = (q, e = document) => [...e.querySelectorAll(q)], { clamp, mix, smooth, T, S, RX, RY, RZ, M, at, dir, add, hex, mat, Mesh } = STAGE, { sin, cos, PI, min, max, abs, exp, floor } = Math;
  /* lists and pictures below come in when they are reached */
  const come = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.add('in'); come.unobserve(x.target); } }, { rootMargin: '0px 0px -10% 0px' }); for (const e of all('.rv')) come.observe(e);
  const film = document.querySelector('[data-film]'); if (!film || !root.classList.contains('gl')) return; const canvas = document.createElement('canvas'); canvas.id = 'film'; canvas.setAttribute('aria-hidden', 'true');
  const small = min(innerWidth, innerHeight) < 600, flat = () => { root.classList.remove('gl', 'ready'); canvas.remove(); }; let s; try { s = STAGE.start(canvas, { shadow: small ? 1024 : 2048, samples: small ? 2 : 4, keep: !!root.dataset.keep }); } catch (e) { console.warn(e); } if (!s) return flat(); film.prepend(canvas);

  /* ---------- the set: where the instruments stand, and the poses of the camera around each one ---------- */
  /* a pose: look at, az (around), el (height), d (distance), sh (picture moved right, up), e (open), ap (blur) */
  const p = (look, az, el, d, sh, e = 0, ap = .02, x = {}) => ({ look, az, el, d, sh, e, ap, ...x });
  const SET = {
    khub: { make: 'cooler', pos: [-5.3, 0, -1.5], ry: .42, bg: '#3c4f66', A: p([0, 1.95, .1], .16, .13, 13.4, [.46, -.03], 0, .02, { w: 1 }), A2: p([0, 1.95, .1], -.06, .17, 12.8, [.46, -.03], 0, .02, { w: 1 }), B: p([0, 2.5, 1.25], .92, .2, 19, [0, 0], 1, .008), B2: p([0, 2.5, 1.25], .62, .14, 18.4, [0, 0], 1, .008), C: p([0, 1.95, .1], -.75, .2, 16, [-.62, .02]) },
    kadraj: { make: 'lens', pos: [-1.75, 0, 1.35], ry: 0, bg: '#5d4524', A: p([0, 1.42, 0], .35, .5, 10.6, [.44, 0], 0, .028, { w: 1 }), A2: p([0, 1.42, 0], .1, .42, 9.8, [.44, 0], 0, .028, { w: 1 }), B: p([0, 2.7, 0], -.42, .13, 21, [0, 0], 1, .008), B2: p([0, 2.7, 0], -.12, .08, 20.4, [0, 0], 1, .008), C: p([0, 1.42, 0], .5, .62, 12, [-.62, 0], 0, .02), tallB: p([0, 4.6, 0], .3, .16, 37, [0, .22], 1, .004), tallB2: p([0, 4.6, 0], -.2, .1, 36, [0, .22], 1, .004) },
    kcord: { make: 'phones', pos: [1.75, 0, -.7], ry: -.3, bg: '#48405f', A: p([0, 1.95, 0], -.28, .1, 11.4, [.44, .0], 0, .02, { w: 1 }), A2: p([0, 1.95, 0], -.5, .14, 11, [.44, .0], 0, .02, { w: 1 }), B: p([0, 2.25, .3], .34, .12, 19, [0, 0], 1, .008), B2: p([0, 2.25, .3], .08, .09, 18.6, [0, 0], 1, .008), C: p([0, 1.95, 0], .62, .16, 15, [-.62, .0]) },
    'k-music': { make: 'deck', pos: [6.0, 0, .3], ry: -.36, bg: '#5e2e29', A: p([0, .7, .1], .3, .42, 14.6, [.38, .04], 0, .02, { w: 1 }), A2: p([-.1, .75, .1], .08, .34, 13.6, [.38, .04], 0, .02, { w: 1 }), B: p([.1, 2.1, 0], .3, .17, 18, [0, 0], 1, .008), B2: p([.1, 2.1, 0], .06, .22, 17.6, [0, 0], 1, .008), C: p([0, .55, 0], .5, .62, 16.5, [-.60, .02]) },
  };
  const HERO = p([.75, 1.35, 0], .0, .115, 23.6, [0, .17], 0, .02, { bg: '#75706a' }), END = p([.6, 1.3, 0], .42, .3, 30, [.0, .22], 0, .012, { bg: '#34363b' });
  const LAMPS = [{ d: [-.8, .85, .6], s: [.6, .6], c: '#fff1de', k: 4.2 }, { d: [1, .22, -.1], s: [.2, 1.2], c: '#e3ebff', k: 5 }, { d: [-1, .12, -.5], s: [.16, 1.3], c: '#ffffff', k: 4.4 }, { d: [.1, 1, -.35], s: [1.2, .34], c: '#ffffff', k: 2.6 }, { d: [.55, .22, 1], s: [.45, .7], c: '#fff4e6', k: .9 }];
  const ids = film.dataset.film === 'home' ? Object.keys(SET) : [film.dataset.film], home = ids.length > 1, OB = ids.map(id => ({ id, ...SET[id], pos: home ? SET[id].pos : [0, 0, 0], ry: home ? SET[id].ry : 0, lit: 1, away: 0, e: 0, k: { spin: 0, play: 0, iris: .35, focus: 0, arm: -.2 } }));
  const acts = all('.act').map((e, i) => ({ e, o: OB[i], say: e.querySelector('.say'), tags: all('.tag', e).map(t => ({ t, m: t.dataset.part })), svg: e.querySelector('svg.wires'), more: e.querySelector('.more3') })), hero = document.querySelector('.hero3'), who = document.querySelector('.who');

  /* the name of the program, painted on the wall behind it */
  const wall = o => { const t = document.querySelector(`[data-name="${o.id}"]`); if (!t) return; const name = t.textContent, W0 = TYPE.width(name), h = 512, pad = 40, k = (h - pad * 2) / 100, w = Math.ceil(W0 * k + pad * 2); const pic = s.print(w, h, x => { x.translate(pad, pad); x.scale(k, k); x.fillStyle = x.strokeStyle = '#fff'; let px = 0; for (const c of name) { const d = TYPE.draw(c); x.save(); x.translate(px, 0); if (d.fill) x.fill(new Path2D(d.fill)); if (d.line) { x.lineWidth = TYPE.G[c].t || 27; x.stroke(new Path2D(d.line)); } if (d.dot) { x.beginPath(); x.arc(...d.dot, 0, 7); x.fill(); } x.restore(); px += TYPE.G[c].w + TYPE.GAP; } }); const ww = 10.4, hh = ww * h / w; o.wall = { mesh: s.bake(new Mesh().grid(1, 1, (u, v) => [[mix(-ww / 2, ww / 2, v), mix(hh, 0, u), 0], [0, 0, 1], [1, 0, 0], v, u])), mat: mat('#ffffff', { kind: 8, alpha: true, rough: .8, pic, op: 0 }), h: hh }; };

  /* ---------- time line: a list of poses at scroll positions ---------- */
  let W = 0, H = 0, vh = 1, keys = [], tall = false; const world = (o, q) => { const c = cos(o.ry), n = sin(o.ry), l = q.look; return { ...q, look: [o.pos[0] + l[0] * c + l[2] * n, l[1], o.pos[2] - l[0] * n + l[2] * c], az: q.az + o.ry * .999, id: o.id, bg: q.bg || o.bg }; };
  const measure = () => {
    vh = innerHeight; W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; tall = W / H < 1; const top = e => e.getBoundingClientRect().top + scrollY, fit = (q, w) => { if (!tall) { const a = clamp(1.6 / (W / H), 1, 1.5); return { ...q, d: q.d * a }; } return { ...q, d: q.d * w * max(1.12, (.62 / (W / H)) ** .85), sh: q === HERO || q === END ? [0, .28] : [0, q.e ? .22 : .34], ap: q.ap * .8 }; };
    keys = []; const K = (y, o, q, w = 1) => keys.push({ y, ...(o ? world(o, fit(q, w)) : fit(q, w)) }); if (home) K(0, null, HERO, 2.35);
    for (const a of acts) { const t = top(a.e); a.top = t; const o = a.o; if (!home) { const f = a.e.dataset.short !== undefined; K(t, o, o.A, 1.25); if (f) { K(t + vh, o, o.A2, 1.25); continue; } } else K(t, o, o.A, 1.25); K(t + vh * .5, o, o.A2, 1.25); if (tall && o.tallB) { const k = .46 / (W / H); keys.push({ y: t + vh * 1.15, ...world(o, { ...o.tallB, d: o.tallB.d * max(1, k) }) }, { y: t + vh * 2.05, ...world(o, { ...o.tallB2, d: o.tallB2.d * max(1, k) }) }); } else { K(t + vh * 1.15, o, o.B, 1.62); K(t + vh * 2.05, o, o.B2, 1.62); } K(t + vh * 2.7, o, o.C, 1.2); K(t + vh * 3.1, o, o.C, 1.2); }
    if (who) K(top(who) + vh * .1, null, END, 1.9);
  };

  /* ---------- drawing ---------- */
  let y = scrollY, time = 0, before = 0, mx = 0, my = 0, lx = 0, ly = 0, px = 0, py = 0, scale = min(devicePixelRatio || 1, small ? 1.5 : 1.25), slow = 0, since = 0, built = 0, seen = true, hot = null, intro = 0, moving = 0, lastY = -1, skip = 0; const lamp = {};
  const lerpHex = (a, b, t) => { a = hex(a); b = hex(b); return a.map((v, i) => mix(v, b[i], t)); };
  const pose = () => { let i = 0; while (i < keys.length - 2 && y > keys[i + 1].y) i++; const a = keys[i], b = keys[min(i + 1, keys.length - 1)], t = b === a ? 0 : smooth(0, 1, (y - a.y) / max(1, b.y - a.y)), m = k => mix(a[k], b[k], t), far = a.id !== b.id ? sin(t * PI) : 0; return { a, b, t, look: a.look.map((v, j) => mix(v, b.look[j], t)), az: m('az'), el: m('el') + far * .10, d: m('d') * (1 + far * .22), sh: [mix(a.sh[0], b.sh[0], t), mix(a.sh[1], b.sh[1], t)], e: m('e'), ap: m('ap'), bg: lerpHex(a.bg, b.bg, t) }; };
  const frame = now => {
    requestAnimationFrame(frame); if (!seen || document.hidden || built < OB.length) { before = now; return; } const raw = now - before; if (raw < 1) return;
    /* when nothing but the instruments moves, 60 pictures a second are plenty */
    moving = abs(scrollY - y) > .5 || abs(mx - lx) + abs(my - ly) > .004 ? 1 : max(0, moving - raw / 400); if (!moving && raw < 15) return; before = now; const dt = min(raw / 1000, .05); time += dt; if (!s.compile()) return;
    since += raw; if (root.classList.contains('ready') && raw < 400) { slow = mix(slow, raw, .06); if (since > 1100) { if (slow > 24 && scale > .5) { scale *= .82; since = 0; skip++; } else if (slow > 70 && scale <= .5) return flat(); } }
    y = mix(y, scrollY, 1 - exp(-dt * 9)); if (abs(y - scrollY) < .3) y = scrollY; const e1 = 1 - exp(-dt * 4); lx = mix(lx, mx, e1); ly = mix(ly, my, e1); intro = min(1, intro + dt / 2.2);
    s.size(max(2, Math.round(W * scale)), max(2, Math.round(H * scale))); const q = pose(), near = q.t < .5 ? q.a : q.b, list = [], open = 1 - (1 - intro) ** 3;
    const on = id => (q.a.id === id ? 1 - q.t : 0) + (q.b.id === id ? q.t : 0), any = OB.reduce((v, o) => v + on(o.id), 0);
    const az = q.az + lx * .16 + (1 - open) * .5, el = clamp(q.el - ly * .06, .03, 1.3), d = q.d * (1 + (1 - open) * .25), eye = add(q.look, [sin(az) * cos(el), sin(el), cos(az) * cos(el)], d), rig = q.az * .72, turn = v => dir(RY(rig), v);
    for (const [i, o] of OB.entries()) {
      const w = on(o.id), ev = (q.a.id === o.id ? q.a.e * (1 - q.t) : 0) + (q.b.id === o.id ? q.b.e * q.t : 0); o.e = ev; const lone = any - w, want = home ? (hot ? (hot === o.id ? 1.12 : .30) : 1) : 1; o.lit = mix(o.lit, want, 1 - exp(-dt * 7));
      const k = o.k, fast = mix(2.4, 9, clamp(abs(scrollY - lastY) / 60)); k.spin += dt * (o.id === 'khub' ? fast * (1 - ev * .75) : 0); k.play += dt * 3.49 * (1 - ev * .6); k.iris = mix(k.iris, clamp(.42 + .42 * sin(time * .7) * .6 + lx * .3, 0, 1), 1 - exp(-dt * 3)); k.focus = mix(k.focus, lx * .8 + ev * .6, 1 - exp(-dt * 2)); k.arm = mix(-.13, -.30, (time * .012) % 1);
      const go = home ? smooth(.25, 1, lone) * (1 - w) : 0; if (go > .995) continue; const side = Math.sign(o.pos[0] - (OB.find(z => on(z.id) > .5) || o).pos[0]) || (i % 2 ? 1 : -1), g0 = M(T(o.pos[0] + side * go * 13, 0, o.pos[2] - go * 3), RY(o.ry)), r = smooth(0, 1, ev), g = o.id === 'kadraj' && tall ? M(g0, T(0, 2.75 * r, 0)) : o.id === 'kadraj' ? M(g0, T(0, 2.7 * r, 0), RZ(PI / 2 * r), T(0, -1.9 * r, 0)) : o.id === 'khub' ? g0 : M(g0, T(0, 0, 0)); o.g = g;
      for (const part of o.model.parts) list.push({ mesh: part.mesh, mat: part.mat, m: STAGE.mul(g, part.f(ev, time, k)), lit: o.lit });
      if (o.wall) { const v = max(0, (q.a.id === o.id && q.a.w ? 1 - q.t : 0) + (q.b.id === o.id && q.b.w ? q.t : 0) - ev * 1.6); o.wv = mix(o.wv || 0, v, 1 - exp(-dt * 5)); if (o.wv > .01) { const a = o.A.az + o.ry, b = 3.6, kw = (o.A.d + 3.6) / 17.6, sx = tall ? 0 : -2.45 * kw, el = o.A.el, up = o.A.look[1] - b * Math.tan(el) + (tall ? .30 : .52) * (o.A.d + b) * .213; o.wall.mat.op = o.wv * .62; o.wall.mat.c = q.bg.map(c => min(1, c * 2.3 + .05)); list.push({ mesh: o.wall.mesh, mat: o.wall.mat, m: M(T(o.pos[0] - sin(a) * b + cos(a) * sx, up, o.pos[2] - cos(a) * b - sin(a) * sx), RY(a), RX(-el), T(0, -o.wall.h / 2, 0), S(tall ? .62 : kw)) }); } }
    }
    const L = { bg: q.bg, amb: '#a9adb3', gnd: lerpHex('#3b3937', q.bg.map(v => v * .7), .5), expo: 1.02, polish: 1.1, box: LAMPS.map((b, i) => ({ ...b, d: turn(b.d), k: b.k * (i ? 1 : 1) })) };
    if (s.draw(list, { eye, look: q.look, fov: .42, shift: q.sh, ap: q.ap, focus: d - .6, mid: [q.look[0], 1.2, q.look[2]], range: home && !any ? 11 : mix(11, 6.6, home ? smooth(.3, 1, any) : 1) }, L, time, smooth(0, .5, intro)) && !root.classList.contains('ready')) { root.classList.add('ready'); performance.mark('film'); }
    words(q); lastY = scrollY;
  };

  /* ---------- the words that belong to the pictures ---------- */
  const show = (e, v) => { if (!e) return; e.style.opacity = v.toFixed(3); e.style.visibility = v < .01 ? 'hidden' : 'visible'; e.style.setProperty('--v', v.toFixed(3)); };
  const words = () => {
    if (hero) { const v = 1 - smooth(.05, .5, y / vh); show(hero.firstElementChild, v); }
    for (const a of acts) {
      if (a.e.dataset.short !== undefined) continue; const u = (y - a.top) / vh; if (u < -1.1 || u > 4.2) { continue; } show(a.say, smooth(-.42, -.06, u) * (1 - smooth(.5, .74, u))); const m = smooth(2.36, 2.66, u); show(a.more, m); const box = a.svg.getBoundingClientRect(); a.tags.forEach(({ t, m, line, dot }, i) => {
        const v = smooth(1.0 + i * .1, 1.16 + i * .1, u) * (1 - smooth(2.02, 2.2, u)); show(t, v); const c = a.svg.children[i]; c.style.opacity = v.toFixed(3); if (v < .01 || !a.o.g) return; const [sx, sy] = s.project(at(a.o.g, a.o.model.marks[m](a.o.e))), X = sx * W, Y = sy * H, r = t.getBoundingClientRect(), left = r.left + r.width / 2 < W / 2, ex = left ? r.right - box.left + 14 : r.left - box.left - 14, ey = r.top - box.top + 13, k = v; const [l, d] = c.children, over = X > r.left - 26 && X < r.right + 26, up = Y < r.top; l.setAttribute('d', tall ? '' : over ? `M${X.toFixed(1)} ${(up ? r.top - box.top - 12 : r.bottom - box.top + 12).toFixed(1)}V${mix(up ? r.top - box.top - 12 : r.bottom - box.top + 12, Y, k).toFixed(1)}` : `M${ex} ${ey}H${mix(ex, mix(ex, X, .45), k).toFixed(1)}L${mix(ex, X, k).toFixed(1)} ${mix(ey, Y, k).toFixed(1)}`); d.setAttribute('cx', X.toFixed(1)); d.setAttribute('cy', Y.toFixed(1));
      });
    }
  };

  /* ---------- the visitor ---------- */
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true }); addEventListener('resize', () => measure()); addEventListener('load', () => measure());
  for (const a of all('.index a')) { const on = () => { hot = a.dataset.id; }, off = () => { hot = null; }; a.addEventListener('pointerenter', on); a.addEventListener('pointerleave', off); a.addEventListener('focus', on); a.addEventListener('blur', off); }
  /* Tab key: bring the words of a hidden part of the film into the picture first */
  for (const a of acts) a.e.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible') || a.e.dataset.short !== undefined) return; const u = a.more?.contains(e.target) ? 2.85 : .05; if (abs((scrollY - a.top) / vh - u) > .3) scrollTo({ top: a.top + u * vh, behavior: 'instant' }); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); }); new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; }).observe(canvas);
  /* the instruments are made one after the other, so the page never stands still for long */
  const make = () => { const o = OB[built]; if (!o) return; o.model = MODELS[o.make](s); wall(o); built++; setTimeout(make, 0); }; measure(); setTimeout(make, 30); requestAnimationFrame(t => { before = t; frame(t); });
})();
