// The film of the site: the camera goes from instrument to instrument by itself, opens them and points at their parts. The visitor can choose one, stop the film or turn the instrument by hand.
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
    khub: { make: 'cooler', pos: [-5.3, 0, -1.5], ry: .42, bg: '#b9c0c8', A: p([0, 1.95, .1], .16, .13, 13.4, [.46, -.03], 0, .02), A2: p([0, 1.95, .1], -.06, .17, 12.8, [.46, -.03], 0, .02), B: p([0, 2.5, 1.25], .92, .2, 19, [0, 0], 1, .008), B2: p([0, 2.5, 1.25], .62, .14, 18.4, [0, 0], 1, .008), C: p([0, 1.95, .1], -.75, .2, 16, [-.62, .02]) },
    kadraj: { make: 'lens', pos: [-1.75, 0, 1.35], ry: 0, bg: '#c2c0bc', A: p([0, 1.42, 0], .35, .5, 10.6, [.44, 0], 0, .028), A2: p([0, 1.42, 0], .1, .42, 9.8, [.44, 0], 0, .028), B: p([0, 2.7, 0], -.42, .13, 21, [0, 0], 1, .008), B2: p([0, 2.7, 0], -.12, .08, 20.4, [0, 0], 1, .008), C: p([0, 1.42, 0], .5, .62, 12, [-.62, 0], 0, .02), tallB: p([0, 4.6, 0], .3, .16, 45, [0, .36], 1, .004), tallB2: p([0, 4.6, 0], -.2, .1, 44, [0, .36], 1, .004) },
    kcord: { make: 'phones', pos: [1.75, 0, -.7], ry: -.3, bg: '#bebdc4', A: p([0, 1.95, 0], -.28, .1, 11.4, [.44, .0], 0, .02), A2: p([0, 1.95, 0], -.5, .14, 11, [.44, .0], 0, .02), B: p([0, 2.25, .3], .34, .12, 19, [0, 0], 1, .008), B2: p([0, 2.25, .3], .08, .09, 18.6, [0, 0], 1, .008), C: p([0, 1.95, 0], .62, .16, 15, [-.62, .0]) },
    'k-music': { make: 'deck', pos: [6.0, 0, .3], ry: -.36, bg: '#c2bdbb', A: p([0, .7, .1], .3, .42, 14.6, [.38, .04], 0, .02), A2: p([-.1, .75, .1], .08, .34, 13.6, [.38, .04], 0, .02), B: p([.1, 2.1, 0], .3, .17, 18, [0, 0], 1, .008), B2: p([.1, 2.1, 0], .06, .22, 17.6, [0, 0], 1, .008), C: p([0, .55, 0], .5, .62, 16.5, [-.60, .02]) },
  };
  /* the opening: one slow half turn around all four */
  const OPEN = [p([.75, 1.35, 0], -.52, .2, 27, [0, .17], 0, .02, { bg: '#bfc2c6' })];
  const HERO = p([.75, 1.35, 0], .0, .115, 23.6, [0, .17], 0, .02, { bg: '#bfc2c6' });
  const LAMPS = [{ d: [-.8, .85, .6], s: [.6, .6], c: '#fff1de', k: 4.2 }, { d: [1, .22, -.1], s: [.2, 1.2], c: '#e3ebff', k: 5 }, { d: [-1, .12, -.5], s: [.16, 1.3], c: '#ffffff', k: 4.4 }, { d: [.1, 1, -.35], s: [1.2, .34], c: '#ffffff', k: 2.6 }, { d: [.55, .22, 1], s: [.45, .7], c: '#fff4e6', k: .9 }];
  const ids = film.dataset.film === 'home' ? Object.keys(SET) : [film.dataset.film], home = ids.length > 1, OB = ids.map(id => ({ id, ...SET[id], pos: home ? SET[id].pos : [0, 0, 0], ry: home ? SET[id].ry : 0, lit: 1, away: 0, e: 0, k: { spin: 0, play: 0, iris: .35, focus: 0, arm: -.2 } }));
  const acts = all('.act').map((e, i) => ({ e, o: OB[i], say: e.querySelector('.say'), tags: all('.tag', e).map(t => ({ t, m: t.dataset.part })), svg: e.querySelector('svg.wires') })), lead = document.querySelector('.lead1'), index = all('.index a'), stop = document.querySelector('.hold2'), bar = document.querySelector('.index'), track = document.querySelector('.seek'), knob = track && track.firstElementChild;

  /* ---------- time line: a list of poses at times, in seconds ---------- */
  const FIRST = 6.6, PART = 11, END = FIRST + PART * 4; let W = 0, H = 0, keys = [], tall = false; const world = (o, q) => { const c = cos(o.ry), n = sin(o.ry), l = q.look; return { ...q, look: [o.pos[0] + l[0] * c + l[2] * n, l[1], o.pos[2] - l[0] * n + l[2] * c], az: q.az + o.ry, id: o.id, bg: q.bg || o.bg }; };
  const measure = () => {
    W = film.clientWidth; H = film.clientHeight; tall = W / H < 1; const fit = (q, w) => { if (!tall) return { ...q, d: q.d * clamp(1.6 / (W / H), 1, 1.5) * (home ? 1.12 : 1), sh: [q.sh[0], q.sh[1] + (home ? .09 : 0)] }; return { ...q, d: q.d * w * (home ? 1 : 1.22) * max(1.12, (.62 / (W / H)) ** .85), sh: [0, !q.el || q.d > 22 ? .22 : q.e ? .24 : home ? .34 : .41], ap: q.ap * .8 }; };
    keys = []; const K = (y, o, q, w = 1) => keys.push({ y, ...(o ? world(o, fit(q, w)) : fit(q, w)) });
    if (!home) { const o = OB[0]; K(0, o, o.A, 1.25); K(9, o, o.A2, 1.25); K(18, o, o.A, 1.25); return; }
    K(0, null, OPEN[0], 2.35); K(FIRST - 1.2, null, HERO, 2.35); K(FIRST, null, { ...HERO }, 2.35); OB.forEach((o, i) => { const t = FIRST + i * PART; K(t + 1.7, o, o.A, 1.25); K(t + 4.1, o, o.A2, 1.25); if (tall && o.tallB) { const k = max(1, .46 / (W / H)); keys.push({ y: t + 5.7, ...world(o, { ...o.tallB, d: o.tallB.d * k }) }, { y: t + 10.3, ...world(o, { ...o.tallB2, d: o.tallB2.d * k }) }); } else { K(t + 5.7, o, o.B, 1.62); K(t + 10.3, o, o.B2, 1.62); } K(t + PART, o, { ...(tall && o.tallB2 || o.B2), e: .7 }, tall && o.tallB2 ? 1 : 1.62); }); K(END + 2, null, HERO, 2.35); K(END + 4.5, null, HERO, 2.35);
  };

  /* ---------- drawing ---------- */
  let last = null, y = 0, jump = null, seek = false, aim = null, night = root.classList.contains('dark') ? 1 : 0, held = false, over = false, turnA = 0, turnV = 0, grab = null, phase = -2, time = 0, before = 0, mx = 0, my = 0, lx = 0, ly = 0, px = 0, py = 0, scale = min(devicePixelRatio || 1, small ? 1.5 : 1.25), slow = 0, since = 0, built = 0, seen = true, hot = null, intro = 0, moving = 0, skip = 0;
  const lerpHex = (a, b, t) => { a = hex(a); b = hex(b); return a.map((v, i) => mix(v, b[i], t)); };
  const dom = q => q.t < .5 ? q.a.id : q.b.id, pose = () => { if (jump) { const a = jump.from, b = jump.to, t = smooth(0, 1, jump.t); return blendPose(a, b, t); } let i = 0; while (i < keys.length - 2 && y > keys[i + 1].y) i++; const a = keys[i], b = keys[min(i + 1, keys.length - 1)], t = b === a ? 0 : (a.id && a.id === b.id && a.e === b.e ? clamp : (v => smooth(0, 1, v)))((y - a.y) / max(.01, b.y - a.y)); return blendPose(a, b, t); }, blendPose = (a, b, t) => { const m = k => mix(a[k], b[k], t), far = a.id !== b.id ? sin(t * PI) : 0; return { a, b, t, look: a.look.map((v, j) => mix(v, b.look[j], t)), az: m('az'), el: m('el') + far * .06, d: m('d') * (1 + far * .16), sh: [mix(a.sh[0], b.sh[0], t), mix(a.sh[1], b.sh[1], t)], e: m('e'), ap: m('ap'), bg: lerpHex(a.bg, b.bg, t) }; };
  const frame = now => {
    requestAnimationFrame(frame); if (!seen || document.hidden || built < OB.length) { before = now; return; } const raw = now - before; if (raw < 1) return;
    /* more than 120 pictures a second would only make the computer warm */
    if (raw < 7) return; before = now; const dt = min(raw / 1000, .05); time += dt; if (!s.compile()) return;
    since += raw; if (root.classList.contains('ready') && raw < 400) { slow = mix(slow, raw, .06); if (since > 1100) { if (slow > 24 && scale > .5) { scale *= .82; since = 0; skip++; } else if (slow > 70 && scale <= .5) return flat(); } }
    if (!grab) { turnA += turnV * dt; turnV *= exp(-dt * 3); turnA *= exp(-dt * .5); } if (aim !== null) { const d = aim - y; y += clamp(d * (1 - exp(-dt * 11)), -dt * 26, dt * 26); if (abs(aim - y) < .02 && !seek) { y = aim; aim = null; } } else if (jump) { jump.t += dt / 1.7; if (jump.t >= 1) { y = jump.y; jump = null; } } else if (!held && !grab && intro > .2) { y += dt * (over ? 0 : 1); if (home ? y > END + 4.4 : y > 18) y = home ? FIRST + .01 : 0; }
    const e1 = 1 - exp(-dt * 4); lx = mix(lx, mx, e1); ly = mix(ly, my, e1); intro = min(1, intro + dt / 2.2);
    s.size(max(2, Math.round(W * scale)), max(2, Math.round(H * scale))); const q = last = pose(), list = [], open = 1 - (1 - intro) ** 3;
    const on = id => (q.a.id === id ? 1 - q.t : 0) + (q.b.id === id ? q.t : 0), any = OB.reduce((v, o) => v + on(o.id), 0);
    /* in the group the camera stays in front, so it cannot run into an instrument */ const hand = turnA * (home ? mix(.08, 1, min(1, any)) : 1), az = q.az + hand + lx * .16 + (1 - open) * .5, el = clamp(q.el - ly * .06, .03, 1.3), d = q.d * (1 + (1 - open) * .25), eye = add(q.look, [sin(az) * cos(el), sin(el), cos(az) * cos(el)], d), rig = (q.az + hand * .5) * .72, turn = v => dir(RY(rig), v);
    for (const [i, o] of OB.entries()) {
      const w = on(o.id), e0 = (q.a.id === o.id ? q.a.e * (1 - q.t) : 0) + (q.b.id === o.id ? q.b.e * q.t : 0); o.e = mix(o.e, e0, 1 - exp(-dt * 9)); if (o.e < .001) o.e = 0; const ev = o.e; const lone = any - w, want = home ? (hot ? (hot === o.id ? 1.12 : .30) : 1) : 1; o.lit = mix(o.lit, want, 1 - exp(-dt * 7));
      const k = o.k, fast = 2.6; k.spin += dt * (o.id === 'khub' ? fast * (1 - ev * .75) : 0); k.play += dt * 3.49 * (1 - ev * .6); k.iris = mix(k.iris, clamp(.42 + .42 * sin(time * .7) * .6 + lx * .3, 0, 1), 1 - exp(-dt * 3)); k.focus = mix(k.focus, lx * .8 + ev * .6, 1 - exp(-dt * 2)); k.arm = mix(-.13, -.30, (time * .012) % 1);
      const go = home ? smooth(.25, 1, lone) * (1 - w) : 0; o.gone = go > .5; if (go > .995) continue; const side = Math.sign(o.pos[0] - (OB.find(z => on(z.id) > .5) || o).pos[0]) || (i % 2 ? 1 : -1), g0 = M(T(o.pos[0] + side * go * 13, 0, o.pos[2] - go * 3), RY(o.ry)), r = smooth(0, 1, ev), g = o.id === 'kadraj' && tall ? M(g0, T(0, max(2.75 * r, 2.55 * ev), 0)) : o.id === 'kadraj' ? M(g0, T(0, max(2.7 * r, cos(PI / 2 * r) * (2.5 * ev + 1.9 * r) + sin(PI / 2 * r) * 1.42 + .06 * min(1, ev * 9)), 0), RZ(PI / 2 * r), T(0, -1.9 * r, 0)) : o.id === 'khub' ? g0 : M(g0, T(0, 0, 0)); o.g = g;
      for (const part of o.model.parts) list.push({ mesh: part.mesh, mat: part.mat, m: STAGE.mul(g, part.f(ev, time, k)), lit: o.lit });
    }
    night = mix(night, root.classList.contains('dark') ? 1 : 0, 1 - exp(-dt * 6)); const n = night, wall = q.bg.map(v => v * mix(1, .135, n)), L = { night: n, bg: wall, amb: lerpHex('#a9adb3', '#83898f', n), gnd: lerpHex(lerpHex('#6b6d70', q.bg, .5), lerpHex('#2c2f34', wall, .5), n), expo: mix(1.16, .92, n), polish: mix(.8, 1.15, n), vig: mix(.10, .5, n), air: mix(1.62, 1, n), box: LAMPS.map((b, i) => ({ ...b, d: turn(b.d), k: b.k * mix(1, .86, n) })) };
    if (s.draw(list, { eye, look: q.look, fov: .42, shift: q.sh, ap: q.ap, focus: d - .6, lens: inspect(dt), mid: [q.look[0], 1.2, q.look[2]], range: home && !any ? 11 : mix(11, 6.6, home ? smooth(.3, 1, any) : 1) }, L, time, smooth(0, .5, intro)) && !root.classList.contains('ready')) { root.classList.add('ready'); performance.mark('film'); }
    words();
  };

  /* ---------- the inspection lens: shows the technical drawing under it. It follows the mouse; left alone, it goes from part to part ---------- */
  const lens = { x: .5, y: .5, on: 0, mouse: null, at: -9, by: '' };
  /* is there an instrument under this point? */
  const under = (x, y, r) => OB.some(o => { if (!o.g || o.gone) return false; const [a, b] = o.model.box, q = a.map((v, i) => mix(v, b[i], o.e)); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { const [u, v, w] = s.project(at(o.g, [q[i & 1 ? 3 : 0], q[i & 2 ? 4 : 1], q[i & 4 ? 5 : 2]])); if (w <= 0) continue; x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, 1 - v); y1 = max(y1, 1 - v); } const k = r * .35; return x > x0 - k * H / W && x < x1 + k * H / W && y > y0 - k && y < y1 + k; });
  const inspect = dt => {
    if (!s.draw.VP) return [0, 0, 0, 0]; const R = tall ? .1 : .165, t = y - FIRST, now = floor(t / PART), u = t - now * PART, spot = (o, p) => { const [a, b] = s.project(at(o.g, p)); return [a, 1 - b]; }; let to = null, by = 'auto';
    if (time - lens.at < 5) { by = 'mouse'; if (lens.mouse && under(...lens.mouse, R)) to = lens.mouse; }
    else if (seek || jump) to = null; else if (home) { if (y > .9 && t < -.4) { const o = OB[min(3, floor((y - .9) / 1.25))]; if (o.g) to = spot(o, [0, o.id === 'k-music' ? .8 : 1.9, .6]); } else if (now >= 0 && now < 4 && u > 5.1 && u < 9.9) { const a = acts[now], i = min(3, floor((u - 5.1) / 1.1)); if (a.o.g) to = spot(a.o, a.o.model.marks[a.tags[i].m](a.o.e)); } } else if (OB[0].g) { const a = time * .5; to = spot(OB[0], [sin(a) * 1.0, OB[0].model.h * (.52 + .3 * sin(a * .73)), 1]); }
    /* it never flies across the picture between the hand and the film: it closes, then opens at the new place */
    if (by !== lens.by) { if (lens.on > .01) to = null; else lens.by = by; }
    if (to) { if (lens.on < .02) { lens.x = to[0]; lens.y = to[1]; } const k = 1 - exp(-dt * (by === 'mouse' ? 22 : 5)); lens.x = mix(lens.x, to[0], k); lens.y = mix(lens.y, to[1], k); } lens.on = clamp(lens.on + (to ? dt * 4 : -dt * 7)); return [lens.x, lens.y, R, smooth(0, 1, lens.on)];
  };

  /* ---------- the words that belong to the pictures ---------- */
  const show = (e, v) => { if (!e) return; e.style.opacity = v.toFixed(3); e.style.visibility = v < .01 ? 'hidden' : 'visible'; e.style.setProperty('--v', v.toFixed(3)); };
  const words = () => {
    if (!home) return; const t = jump ? jump.y : y, now = floor((t - FIRST) / PART), u = jump ? (jump.t > .6 ? t - FIRST - now * PART : -1) : t - FIRST - now * PART; if (now !== phase) { phase = now; if (track && now >= 0 && now < 4) track.setAttribute('aria-valuetext', index[now].firstElementChild.textContent); index.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
    index.forEach((a, i) => a.style.setProperty('--p', i === now ? clamp((t - FIRST - now * PART) / PART).toFixed(4) : 0)); if (track) { const n = clamp((t - FIRST) / (PART * 4)), b = index[clamp(now, 0, 3)]; track.setAttribute('aria-valuenow', Math.round(n * 100)); knob.style.translate = `${(b.offsetLeft + b.offsetWidth * clamp((t - FIRST - clamp(now, 0, 3) * PART) / PART)).toFixed(1)}px`; knob.style.opacity = now >= 0 && now < 4 ? 1 : 0; } const inH = jump ? (jump.to.id ? 1 - smooth(0, .3, jump.t) : 1) * (phase < 0 || phase > 3 ? 1 : 0) : t < FIRST ? smooth(.3, 1.6, t) * (1 - smooth(FIRST - .2, FIRST + .6, t)) : t > END ? smooth(END + .9, END + 1.8, t) : 0; show(lead, inH);
    acts.forEach((a, n) => { const on = n === now, w = on ? u : -1; show(a.say, on ? smooth(.9, 1.7, w) * (1 - smooth(4.0, 4.5, w)) : 0); const box = a.svg.getBoundingClientRect(); a.tags.forEach(({ t, m }, i) => {
        const v = on ? smooth(5.3 + i * 1.1, 5.8 + i * 1.1, w) * (1 - smooth(10.2, 10.6, w)) : 0; show(t, v); const c = a.svg.children[i]; c.style.opacity = v.toFixed(3); if (v < .01 || !a.o.g) return; const [sx, sy] = s.project(at(a.o.g, a.o.model.marks[m](a.o.e))), X = sx * W, Y = sy * H, r = t.getBoundingClientRect(), left = r.left + r.width / 2 < W / 2, ex = left ? r.right - box.left + 14 : r.left - box.left - 14, ey = r.top - box.top + 13, k = v; const [l, d] = c.children, over = X > r.left - 26 && X < r.right + 26, y0 = r.top - box.top, up = Y < y0, z = up ? y0 - 12 : y0 + r.height + 12; l.setAttribute('d', tall ? '' : over ? `M${X.toFixed(1)} ${z.toFixed(1)}V${mix(z, Y, k).toFixed(1)}` : `M${ex} ${ey}H${mix(ex, mix(ex, X, .45), k).toFixed(1)}L${mix(ex, X, k).toFixed(1)} ${mix(ey, Y, k).toFixed(1)}`); d.setAttribute('cx', X.toFixed(1)); d.setAttribute('cy', Y.toFixed(1));
      }); });
  };

  /* ---------- the visitor ---------- */
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true }); addEventListener('resize', () => measure()); addEventListener('load', () => measure());
  /* go to a program: the camera flies there from wherever it is */
  const fly = i => { if (!last) return; aim = null; const q = last, to = FIRST + i * PART + 1.7, k = keys.find(k => k.id === OB[i].id); jump = { from: { ...q, id: dom(q) }, to: k, y: to, t: 0 }; turnV = 0; turnA = 0; intro = 1; };
  index.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); fly(i); }));
  if (stop) { stop.hidden = false; const [pause, play] = [stop.getAttribute('aria-label'), stop.dataset.play]; stop.addEventListener('click', () => { held = !held; stop.classList.toggle('off', held); stop.setAttribute('aria-label', held ? play : pause); }); }
  /* the film waits while somebody reads or is about to press a button */
  for (const e of all('.say .cta, .tag')) { e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') over = true; }); e.addEventListener('pointerleave', () => { over = false; }); } film.addEventListener('focusin', e => { if (e.target.matches('.say a:focus-visible')) over = true; }); film.addEventListener('focusout', () => { over = false; });
  film.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = film.getBoundingClientRect(), low = bar ? bar.getBoundingClientRect().top - 26 : 1e9; lens.at = time; lens.mouse = grab || seek || e.clientY > low || e.target.closest('a,button,.tag,.say,.seek') ? null : [(e.clientX - r.left) / W, 1 - (e.clientY - r.top) / H]; }); film.addEventListener('pointerleave', () => { lens.mouse = null; lens.at = min(lens.at, time - 4.4); });
  /* the time line: pull it back and forth like a video */
  if (track) {
    track.hidden = false; const boxes = () => index.map(a => a.getBoundingClientRect()), go = x => { const b = boxes(); let i = 0; while (i < 3 && x > (b[i].right + b[i + 1].left) / 2) i++; const f = clamp((x - b[i].left) / b[i].width, 0, .999); jump = null; intro = 1; aim = FIRST + (i + f) * PART; };
    track.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); e.stopPropagation(); track.setPointerCapture(e.pointerId); seek = true; if (y > END) y = FIRST; go(e.clientX); }); track.addEventListener('pointermove', e => { if (seek) go(e.clientX); }); const end = () => { seek = false; }; track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
    track.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: PART, PageDown: -PART }[e.key]; if (d) aim = clamp((aim ?? max(y, FIRST)) + d, FIRST, END - .01); else if (e.key === 'Home') aim = FIRST; else if (e.key === 'End') aim = END - .01; else return; e.preventDefault(); jump = null; });
  }
  /* turn the instrument by hand */
  film.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; grab = { x: e.clientX, at: performance.now() }; film.classList.add('held'); }); addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab.x, n = performance.now(), v = -d / min(W, 900) * 3.4; turnA = clamp(turnA + v, -3, 3); turnV = clamp(v / max(.008, (n - grab.at) / 1000), -4, 4) * .6; grab = { x: e.clientX, at: n }; }); const drop = () => { grab = null; film.classList.remove('held'); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); }); new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; }).observe(canvas);
  /* the instruments are made one after the other, so the page never stands still for long */
  const make = () => { const o = OB[built]; if (!o) return; o.model = MODELS[o.make](s); built++; setTimeout(make, 0); }; measure(); setTimeout(make, 30); requestAnimationFrame(t => { before = t; frame(t); });
})();
