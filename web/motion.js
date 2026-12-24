// Everything that moves. The big words are drawn anew for each picture: their letters get wider under the pointer, taller with the scroll, and each program has its own way of moving.
// Runs only when boot.js allows it (class "mv"); without it the pages stand still and show the same things. Nothing is sent or stored.
'use strict';
(() => {
  const root = document.documentElement, all = (q, e = document) => [...e.querySelectorAll(q)]; if (!root.classList.contains('mv')) return;
  const { G, GAP, width, draw } = TYPE, NS = 'http://www.w3.org/2000/svg', { sin, cos, PI, max, min, exp, abs, floor } = Math;
  const clamp = (x, a = 0, b = 1) => max(a, min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2; }, el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const noise = x => sin(x) * .5 + sin(x * 2.3 + 1.3) * .3 + sin(x * 4.1 + .7) * .2;

  /* how the letters of each word move by themselves: [wish to be wide, extra height] for letter i at time t */
  const LIFE = {
    kovuki: (i, t) => [.9 * max(0, sin(t * .8 - i * .9)), 0],
    /* load bars of a computer */
    khub: (i, t) => [0, 12 * (1 + noise(floor(t * 1.4 + i * .37) * 7.3 + i * 3.1))],
    /* a lens that looks for sharpness */
    kadraj: (i, t) => { const q = (t * .5) % 7 - .5; return [5 * exp(-((i - q) ** 2) * 1.4), 0]; },
    /* somebody talks, then somebody else */
    kcord: (i, t, n) => { const k = floor(t / 1.6), who = (k * 3 + 1) % n; return who === i ? [2.2 + 1.6 * sin(t * 15), 9 + 9 * abs(sin(t * 9.5))] : [0, 0]; },
    /* the beat of a song */
    'k-music': (i, t) => { const b = exp(-((t * 1.9) % 1) * 4.5); return [0, 6 * (1 + sin(t * 2.6 + i * 1.7)) + b * (i % 2 ? 16 : 10)]; },
  };

  /* how far they may jump, so that room is left above */
  const ROOM = { kovuki: 0, khub: 24, kadraj: 0, kcord: 18, 'k-music': 28 };

  class Word {
    constructor(svg) { this.svg = svg; this.life = svg.dataset.life; this.base = this.life; this.slack = .17; this.g = el('g'); this.t = Math.random() * 9; this.spell(svg.dataset.text); this.want = 0; this.high = 0; this.mouse = null; svg.replaceChildren(this.g); svg.removeAttribute('viewBox'); svg.removeAttribute('width'); svg.removeAttribute('height'); }
    /* new letters come up from below the line they stand on */
    spell(text) { this.text = text; this.W = width(text); this.g.replaceChildren(); this.l = [...text].map((c, i) => { const g = el('g'), o = { c, g, w: G[c].w, s: G[c].s, dx: 0, vx: 0, h: 0, vh: 0, y: 1, wait: i * .045, x: 0 }; if (c !== ' ') { const d = draw(c); if (d.fill) g.append(o.f = el('path')); if (d.line) g.append(o.p = el('path', { class: 'ln', 'stroke-width': G[c].t || 27 })); if (d.dot) g.append(o.d = el('circle', { r: d.dot[2], cy: 0, class: 'dot' })); } this.g.append(g); return o; }); }
    swap(text, life) { this.next = [text, life]; this.gone = 0; }
    kick(x) { for (const l of this.l) { const d = abs(l.px - x) / (this.w || 1); l.vh += 1500 * exp(-d * d * 60); } }
    /* w, h: size in pixels the word should have; the line it stands on is the lower edge of the picture */
    step(dt, w, h, full) {
      this.w = w; this.t += dt; /* on a low window short words get wider letters instead of higher ones */ const s = min(w / (this.W * (1 + this.slack)), vh * .0036), extra = w / s - this.W, n = this.l.length, tall = max(0, h / s - 100);
      if (this.next) { this.gone += dt; if (this.gone > .2) { this.spell(this.next[0]); this.svg.classList.remove('c-' + this.life); this.life = this.next[1]; this.svg.classList.add('c-' + this.life); this.next = null; return this.step(0, w, h, full); } }
      let sum = 0; const wish = this.l.map((l, i) => { const f = LIFE[this.life](i, this.t, n), m = this.mouse === null ? 0 : exp(-((((l.px || 0) - this.mouse) / (w * .085)) ** 2)); l.up = f[1]; const v = l.s * (1 + (this.mouse === null ? f[0] : 0) + m * 14); sum += v; return v; });
      let got = 0; for (const [i, l] of this.l.entries()) {
        const k = 1 - exp(-dt * 60), to = extra * wish[i] / sum; l.vx += ((to - l.dx) * 130 - l.vx * 15) * dt; l.dx = max(0, l.dx + l.vx * dt); got += l.dx;
        const up = tall + l.up * (1 - full * .6); l.vh += ((up - l.h) * (170 - i * 9) - l.vh * 17) * dt; l.h = max(0, l.h + l.vh * dt); if (l.h === 0 && l.vh < 0) l.vh *= -.25;
        if (this.next) l.y = min(1, l.y + dt * 7); else if (l.wait > 0) l.wait -= dt; else l.y = l.y < .001 ? 0 : l.y * exp(-dt * 9);
      }
      const fit = got > 0 ? extra / got : 1; let x = 0; for (const l of this.l) {
        const dx = l.dx * fit, dy = l.h; if (l.c !== ' ') { const d = draw(l.c, dx, dy); if (l.f) l.f.setAttribute('d', d.fill); if (l.p) l.p.setAttribute('d', d.line); if (l.d) { l.d.setAttribute('cx', d.dot[0]); l.d.setAttribute('cy', d.dot[1]); } l.g.setAttribute('transform', `translate(${x.toFixed(2)} ${(-100 - dy + l.y * (104 + dy)).toFixed(2)})`); }
        l.px = (x + (l.w + dx) / 2) * s; x += l.w + dx + GAP;
      }
      this.g.setAttribute('transform', `translate(0 ${this.box}) scale(${s.toFixed(5)})`); this.natural = 100 * s; this.room = ROOM[this.life] * s; let m = 0; for (const l of this.l) if (l.c !== ' ') m = max(m, l.h - l.up * (1 - full * .6)); this.now = (100 + m) * s;
    }
  }

  let vh = innerHeight, sy = scrollY, before = 0, stop = false; const words = new Map(), word = e => { let w = words.get(e); if (!w) words.set(e, w = new Word(e)); return w; };
  const sheets = all('.sheet').map(e => ({ e, hold: e.querySelector('.hold'), svg: e.querySelector('svg.word'), kind: e.dataset.kind, seen: false, q: 0 })), strips = all('.strip2 a').map(e => ({ e, svg: e.querySelector('svg.word'), seen: false }));
  const head = document.querySelector('.top'), size = () => { vh = innerHeight; for (const s of sheets) { s.top = s.e.offsetTop; s.box = null; } for (const s of strips) s.box = null; }; addEventListener('resize', size); size(); addEventListener('load', size);
  const eye = new IntersectionObserver(l => { for (const x of l) { const s = [...sheets, ...strips].find(s => s.e === x.target); s.seen = x.isIntersecting; } }); for (const s of [...sheets, ...strips]) eye.observe(s.e);

  let clock = 0; const frame = now => {
    if (stop) return; requestAnimationFrame(frame); const dt = min((now - before) / 1000, .034); before = now; if (document.hidden) return; clock += dt; sy = mix(sy, scrollY, 1 - exp(-dt * 16)); if (abs(sy - scrollY) < .3) sy = scrollY; let lit = null;
    for (const [i, s] of sheets.entries()) {
      const y = sy - s.top; if (scrollY - s.top > -head.offsetHeight / 2) lit = s; if (!s.seen) continue; const w = word(s.svg); if (!s.box) { s.box = s.svg.getBoundingClientRect(); w.box = s.box.height; s.rest = parseFloat(getComputedStyle(s.e).getPropertyValue('--rest')) / 100 * vh || 0; }
      const W = s.box.width, full = s.box.height - 2, small = max(w.natural || 0, s.rest); let q;
      if (s.kind === 'home') { q = clamp(y / (vh * .6)); w.step(dt, W, mix(small, full, ease(q)), q); s.hold.style.setProperty('--q', ease(clamp(q * 1.5)).toFixed(4)); }
      else if (s.kind === 'last') { q = s.e.classList.contains('first') ? clamp(clock - .4) : clamp((y / vh + .7) / .7); w.step(dt, W, mix(full, small, ease(q)), 0); }
      else { const room = w.room || 0; if (s.kind === 'page') q = clamp((clock - .45) / 1.1); else q = clamp(y / (vh * .56)); const e = ease(q); w.step(dt, W, mix(full - room, small, e), 1 - e); s.e.style.setProperty('--q', e.toFixed(4)); s.e.style.setProperty('--h', (small + room).toFixed(1) + 'px'); s.svg.style.transform = `translateY(${min(0, w.now + room - s.box.height).toFixed(1)}px)`; s.e.classList.toggle('in', q > .62); }
      const nx = sheets[i + 1]; if (nx && s.kind !== 'page' && s.kind !== 'last') s.hold.style.setProperty('--away', clamp((sy + vh - nx.top) / vh).toFixed(4));
    }
    if (lit) head.classList.toggle('light', lit.e.classList.contains('dark')); for (const s of strips) if (s.seen) { const w = word(s.svg); if (!s.box) { s.box = s.svg.getBoundingClientRect(); w.box = s.box.height; } w.step(dt, s.box.width, s.hot ? s.box.height - 2 : 0, 0); }
    if (!root.classList.contains('ready')) root.classList.add('ready');
  };
  requestAnimationFrame(t => { before = t; frame(t); });

  /* the pointer pulls the letters */
  const near = e => { if (e.pointerType !== 'mouse') return; for (const s of [...sheets, ...strips]) { const w = s.seen && words.get(s.svg); if (!w) continue; const r = s.svg.getBoundingClientRect(), on = s.e.contains(e.target) && e.clientY < r.bottom + 40 && e.clientY > r.bottom - max(w.natural, s.rest || 0) - 90; w.mouse = on ? e.clientX - r.left : null; } };
  addEventListener('pointermove', e => { near(e); if (e.pointerType === 'mouse') { root.style.setProperty('--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)); root.style.setProperty('--my', (e.clientY / innerHeight * 2 - 1).toFixed(3)); } }, { passive: true }); document.addEventListener('pointerleave', () => { for (const w of words.values()) w.mouse = null; });
  addEventListener('pointerdown', e => { if (e.target.closest('a,button,input,label,summary')) return; for (const s of sheets) { const w = s.seen && s.e.contains(e.target) && words.get(s.svg); if (!w) continue; const r = s.svg.getBoundingClientRect(); if (e.clientY > r.bottom - max(w.natural, s.rest) - 60 && e.clientY < r.bottom + 30) w.kick(e.clientX - r.left); } });

  /* home: a row of the list floods the poster with its colour and the big word becomes its name */
  const home = sheets.find(s => s.kind === 'home'); if (home && matchMedia('(hover:hover)').matches) {
    const flood = home.e.querySelector('.flood'), own = home.svg.dataset.text; let back = 0; const far = '150vmax';
    for (const a of all('.list a', home.e)) {
      const go = (x, y) => { clearTimeout(back); if (home.now === a) return; home.now = a; const lay = document.createElement('i'); lay.className = 'c-' + a.dataset.id; lay.style.clipPath = `circle(0px at ${x}px ${y}px)`; flood.append(lay); lay.getBoundingClientRect(); lay.style.clipPath = `circle(${far} at ${x}px ${y}px)`; setTimeout(() => { while (flood.firstChild !== lay && lay.isConnected) flood.firstChild.remove(); }, 900); word(home.svg).swap(a.dataset.text, a.dataset.id); };
      const leave = () => { back = setTimeout(() => { home.now = null; for (const l of flood.children) l.classList.add('out'); const old = [...flood.children]; setTimeout(() => old.forEach(l => l.remove()), 500); word(home.svg).swap(own, home.svg.dataset.life); }, 90); };
      a.addEventListener('pointerenter', e => { const r = home.hold.getBoundingClientRect(); go(e.clientX - r.left, e.clientY - r.top); }); a.addEventListener('pointerleave', leave); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { const r = a.getBoundingClientRect(); go(r.left, r.top); } }); a.addEventListener('blur', leave);
    }
  }
  /* the other programs at the end of a page: the strip under the pointer opens */
  for (const s of strips) { s.e.addEventListener('pointerenter', () => { s.hot = true; const t0 = performance.now(), f = () => { s.box = null; if (performance.now() - t0 < 600) requestAnimationFrame(f); }; f(); }); s.e.addEventListener('pointerleave', () => { s.hot = false; const t0 = performance.now(), f = () => { s.box = null; if (performance.now() - t0 < 600) requestAnimationFrame(f); }; f(); }); }
  /* a poster that is only half open opens fully when the Tab key reaches it */
  for (const s of sheets) if (s.kind === 'poster') s.e.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && abs(scrollY - s.top - vh * .62) > vh * .4) scrollTo({ top: s.top + vh * .62, behavior: 'instant' }); });
  /* pictures and lists below come in when they are reached */
  const come = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.add('in'); come.unobserve(x.target); } }, { rootMargin: '0px 0px -12% 0px' }); for (const e of all('.rv')) come.observe(e);
})();
