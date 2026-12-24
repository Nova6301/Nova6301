// The letters of the site, shaped after the K of the icon: 100 high, stem 27. They are not scaled, they grow: every point knows how much it follows
// when a letter gets wider (dx) or taller (dy), so the thickness of the strokes never changes. Used by build.js for the still picture and by motion.js for the movement.
'use strict';
(root => {
  /* a point: [x, y, share of dx, share of dy]; an arc: [radius, direction, x, y, share of dx, share of dy] */
  const stem = (x, a, b, fx = 0) => [[x, a, fx, 0], [x + 27, a, fx, 0], [x + 27, b, fx, 1], [x, b, fx, 1]];
  const bowl = [[37.5, 39, 0, 0], [24, 0, 13.5, 63, 0, 0], [13.5, 63, 0, 1], [24, 0, 37.5, 87, 0, 1], [37.5, 87, 1, 1], [24, 0, 61.5, 63, 1, 1], [61.5, 63, 1, 0], [24, 0, 37.5, 39, 1, 0], [37.5, 39, 0, 0]];
  /* w: width, s: how gladly it gets wider, f: filled shapes, l: lines, d: a round dot */
  const G = {
    K: { w: 100, s: .9, f: [stem(0, 0, 100), [[34, 50, 0, .5], [68, 0, 1, 0], [100, 0, 1, 0], [65, 50, 0, .5], [100, 100, 1, 1], [68, 100, 1, 1]]] },
    M: { w: 112, s: .8, f: [[[0, 100, 0, 1], [0, 0, 0, 0], [30, 0, 0, 0], [56, 46, .5, .5], [82, 0, 1, 0], [112, 0, 1, 0], [112, 100, 1, 1], [85, 100, 1, 1], [85, 48, 1, .3], [62, 88, .5, .8], [50, 88, .5, .8], [27, 48, 0, .3], [27, 100, 0, 1]]] },
    a: { w: 75, s: 1, f: [stem(48, 26, 100, 1)], l: bowl }, b: { w: 75, s: 1, f: [stem(0, 0, 100)], l: bowl }, d: { w: 75, s: 1, f: [stem(48, 0, 100, 1)], l: bowl }, o: { w: 75, s: 1.1, l: bowl },
    c: { w: 66, s: 1, l: [[55.3, 46.9, 1, 0], [24, 0, 37.5, 39, 1, 0], [37.5, 39, 0, 0], [24, 0, 13.5, 63, 0, 0], [13.5, 63, 0, 1], [24, 0, 37.5, 87, 0, 1], [37.5, 87, 1, 1], [24, 0, 55.3, 79.1, 1, 1]] },
    h: { w: 71, s: 1, f: [stem(0, 0, 100)], l: [[13.5, 62, 0, 0], [22, 1, 35.5, 40, 0, 0], [35.5, 40, 1, 0], [22, 1, 57.5, 62, 1, 0], [57.5, 100, 1, 1]] },
    i: { w: 27, s: 0, f: [stem(0, 32, 100), [[0, 0, 0, 0], [27, 0, 0, 0], [27, 23, 0, 0], [0, 23, 0, 0]]] },
    j: { w: 50, s: .5, l: [[36.5, 32, 1, 0], [36.5, 64, 1, 1], [22.5, 1, 14, 86.5, 1, 1], [0, 86.5, 0, 1]], d: [36.5, 11, 14] },
    l: { w: 27, s: 0, f: [stem(0, 0, 100)] }, y: { w: 86, s: .8, f: [[[57, 26, 1, 0], [86, 26, 1, 0], [52, 126, .5, 1], [23, 126, .5, 1]], [[0, 26, 0, 0], [30, 26, 0, 0], [46, 68, .3, .5], [31.5, 104, .4, .9]]] },
    k: { w: 86, s: .8, f: [stem(0, 0, 100), [[32, 62, 0, .5], [56, 26, 1, 0], [86, 26, 1, 0], [61, 62, 0, .5], [86, 100, 1, 1], [56, 100, 1, 1]]] },
    r: { w: 50, s: .5, f: [stem(0, 26, 100)], l: [[13.5, 68, 0, 0], [28.5, 1, 42, 39.5, 0, 0], [50, 39.5, 1, 0]] },
    s: { w: 59, s: .8, t: 19.5, l: [[56, 35.5, 1, 0], [23.5, 35.5, 0, 0], [13.75, 0, 9.75, 49.25, 0, 0], [9.75, 49.25, 0, .5], [13.75, 0, 23.5, 63, 0, .5], [35, 63, 1, .5], [13.75, 1, 48.75, 76.75, 1, .5], [48.75, 76.75, 1, 1], [13.75, 1, 35, 90.5, 1, 1], [2, 90.5, 0, 1]] },
    u: { w: 71, s: 1, f: [stem(44, 26, 100, 1)], l: [[13.5, 26, 0, 0], [13.5, 64.5, 0, 1], [22, 0, 35.5, 86.5, 0, 1], [35.5, 86.5, 1, 1], [22, 0, 57.5, 64.5, 1, 1], [57.5, 26, 1, 0]] },
    v: { w: 84, s: .8, f: [[[0, 26, 0, 0], [30, 26, 0, 0], [42, 62, .5, .486], [54, 26, 1, 0], [84, 26, 1, 0], [56, 100, .5, 1], [28, 100, .5, 1]]] },
    ' ': { w: 14, s: 0 },
  };
  const n = v => Math.round(v * 100) / 100, at = (p, dx, dy) => n(p[0] + p[2] * dx) + ' ' + n(p[1] + p[3] * dy);
  const line = (l, dx, dy) => l.map((p, i) => p.length === 6 ? `A${p[0]} ${p[0]} 0 0 ${p[1]} ${at(p.slice(2), dx, dy)}` : (i ? 'L' : 'M') + at(p, dx, dy)).join('');
  /* the drawing of one letter: a filled path, a stroked path and the dot */
  const draw = (c, dx = 0, dy = 0) => { const g = G[c]; return { fill: (g.f || []).map(f => line(f, dx, dy) + 'Z').join(''), line: g.l ? line(g.l, dx, dy) : '', dot: g.d ? [n(g.d[0] + dx), g.d[1], g.d[2]] : null }; };
  const GAP = 5, width = text => [...text].reduce((a, c) => a + G[c].w + GAP, -GAP);
  const letter = (c, dx, dy) => { const d = draw(c, dx, dy); return `${d.fill ? `<path d="${d.fill}"/>` : ''}${d.line ? `<path class="ln" stroke-width="${G[c].t || 27}" d="${d.line}"/>` : ''}${d.dot ? `<circle class="dot" cx="${d.dot[0]}" cy="${d.dot[1]}" r="${d.dot[2]}"/>` : ''}`; };
  /* a whole word as a still picture */
  const word = (text, cls = '', dy = 0) => { let x = 0; const W = width(text); return `<svg class="${cls}" viewBox="0 0 ${W} ${100 + dy}" width="${W}" height="${100 + dy}" data-text="${text}" aria-hidden="true">${[...text].map(c => { const g = `<g transform="translate(${x} 0)">${letter(c, 0, dy)}</g>`; x += G[c].w + GAP; return c === ' ' ? '' : g; }).join('')}</svg>`; };
  const TYPE = { G, GAP, width, draw, word };
  if (typeof module !== 'undefined') module.exports = TYPE; else root.TYPE = TYPE;
})(this);
