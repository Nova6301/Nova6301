// The only script of the site. It opens the windows of the home page and turns the boxes. Nothing is sent or stored;
// text typed by the visitor is only ever added with textContent, so it can never become part of the page's code.
'use strict';
const $ = q => document.querySelector(q), all = q => [...document.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, B = document.body;

/* the big box of a project page: drag it, or use the button */
for (const box of all('div.box')) {
  let r = -28, x = null;
  const set = v => { r = v; box.style.setProperty('--r', v + 'deg'); }, btn = $('.turn');
  box.onpointerdown = e => { x = e.clientX; box.setPointerCapture(e.pointerId); box.classList.add('drag'); };
  box.onpointermove = e => { if (x === null) return; set(r + (e.clientX - x) * .7); x = e.clientX; };
  box.onpointerup = box.onpointercancel = () => { x = null; box.classList.remove('drag'); };
  btn.hidden = false;
  btn.onclick = () => { const back = Math.cos(r * Math.PI / 180) < 0, turn = Math.round((r + 28) / 360) * 360; set(back ? turn - 28 : turn + 172); };
}

if ($('#words')) {
  const T = JSON.parse($('#words').textContent), IDS = ['khub', 'kcord', 'k-music', 'note'], pct = n => T.pct.replace('#', Math.round(n));
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let opener = null, open = '';

  /* which window is open is kept in the address (#khub), so the back button closes it */
  const show = () => {
    const id = IDS.find(i => '#' + i === location.hash) || '';
    if (id === open) return;
    stop();
    for (const i of IDS) { const w = $('#w-' + i); w.hidden = i !== id; w.style.translate = ''; }
    for (const b of all('.box')) b.setAttribute('aria-expanded', b.dataset.box === id);
    B.dataset.now = !id || id === 'note' ? 'klydo' : id;
    $('#bubble').textContent = T.say[B.dataset.now];
    $('.intro').style.visibility = id ? 'hidden' : '';
    open = id;
    if (id) $('#w-' + id).focus({ preventScroll: true }); else if (opener) opener.focus({ preventScroll: true });
  };
  const close = () => { history.replaceState(null, '', location.pathname); show(); };
  const go = (e, id) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); opener = e.currentTarget; if (id === open) return close(); if (open) { history.replaceState(null, '', '#' + id); show(); } else location.hash = id; };
  for (const b of all('.box')) { b.setAttribute('aria-expanded', false); b.onclick = e => go(e, b.dataset.box); }
  $('#who').onclick = e => go(e, 'note');
  addEventListener('hashchange', show); addEventListener('popstate', show);
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });
  for (const w of all('.w')) {
    w.tabIndex = -1; w.querySelector('.x').onclick = close;
    const bar = w.querySelector('.bar'); let d = null, at = [0, 0];
    bar.onpointerdown = e => { if (innerWidth <= 820 || e.target.closest('button')) return; if (!w.style.translate) at = [0, 0]; const r = w.getBoundingClientRect(); d = [e.clientX - at[0], e.clientY - at[1], r.left - at[0], r.top - at[1], r.width]; bar.setPointerCapture(e.pointerId); };
    bar.onpointermove = e => { if (!d) return; at = [Math.max(90 - d[4] - d[2], Math.min(innerWidth - 90 - d[2], e.clientX - d[0])), Math.max(-d[3], Math.min(innerHeight - 60 - d[3], e.clientY - d[1]))]; w.style.translate = at[0] + 'px ' + at[1] + 'px'; };
    bar.onpointerup = bar.onpointercancel = () => { d = null; };
  }

  /* Khub: sample values that move, the fan (the sun turns with it) and the cleanup */
  const M = [22, 46, 38].map((mid, k) => ({ mid, h: Array.from({ length: 40 }, (_, i) => mid + Math.sin(i / 3 + mid) * 6), box: all('.g>div')[k] })); let boost = 0;
  const draw = () => {
    M.forEach((x, i) => {
      const v = x.h[39] + (Math.random() - .5) * 9 + (x.mid - x.h[39]) * .12 + (i ? 0 : boost); x.h.push(Math.max(4, Math.min(98, v))); x.h.shift();
      const l = x.h.map((v, j) => j * 4 + ',' + (41 - v * .4).toFixed(1)).join(' L'), p = x.box.querySelectorAll('path');
      x.box.querySelector('b').textContent = pct(x.h[39]); p[0].setAttribute('d', 'M0,42 L' + l + ' L156,42Z'); p[1].setAttribute('d', 'M' + l);
    }); boost *= .8;
  };
  draw(); if (!calm) setInterval(() => { if (!document.hidden && open === 'khub') draw(); }, 700);
  const fr = $('#fr'), fan = () => { const v = +fr.value; $('#fs').textContent = pct(v); $('#ft').textContent = Math.round(86 - v * .48) + ' °C'; $('#ft').classList.toggle('hot', v < 32); B.style.setProperty('--sp', (90 / v).toFixed(2) + 's'); };
  fr.oninput = fan; fan();
  const cl = $('#cl'), bar = $('#cb'), ct = $('#ct'); let done = false;
  cl.onclick = () => {
    if (done) { done = false; ct.textContent = T.junk; bar.style.width = ''; bar.className = ''; cl.textContent = T.doClean; return; }
    cl.disabled = true; boost = 9; const t0 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 1800); ct.textContent = k < 1 ? (4.8 * (1 - k)).toFixed(1).replace('.', T.dot) + T.left : T.clean; bar.style.width = k < 1 ? 62 * (1 - k) + '%' : '100%'; if (k < 1) return setTimeout(step, 40); bar.className = 'ok'; cl.disabled = false; done = true; cl.textContent = T.again; };
    step();
  };

  /* Kcord: a small bot with ready answers */
  const say = (me, text, wait) => {
    const m = make('div', 'm' + (me ? ' me' : '')), av = make('span', 'av', me ? T.you[0] : ''), d = make('div'), b = make('b', '', me ? T.you : T.ghost), p = make('p', wait ? 'wait' : '', text);
    if (!me) { av.append($('.pal svg').cloneNode(true)); b.append(make('em', '', 'BOT')); }
    d.append(b, p); m.append(av, d); $('#msgs').append(m); $('#scr').scrollTop = 1e6; return p;
  };
  const RULES = T.talk.map(r => [new RegExp(r[0]), r[1]]);
  const ask = t => {
    t = t.trim(); if (!t) return; say(true, t);
    const low = t.toLocaleLowerCase(document.documentElement.lang), a = (RULES.find(r => r[0].test(low)) || [0, T.dunno])[1], p = say(false, '...', true);
    setTimeout(() => { p.className = ''; p.textContent = a; $('#scr').scrollTop = 1e6; }, calm ? 0 : 900);
  };
  for (const h of T.hello) say(false, h);
  for (const b of all('#chips button')) b.onclick = () => ask(b.textContent);
  $('#f').onsubmit = e => { e.preventDefault(); ask($('#q').value); $('#q').value = ''; };

  /* K Music: the tunes are made on the spot with Web Audio, no sound file is loaded */
  const S = [[112, [57, 60, 64, 69, 64, 60, 55, 59, 62, 67, 62, 59, 53, 57, 60, 65, 60, 57, 52, 56, 59, 64, 59, 56], 'sawtooth'], [84, [60, 64, 67, 71, 72, 71, 67, 64, 57, 60, 64, 67, 69, 67, 64, 60], 'triangle'], [140, [72, 0, 76, 79, 0, 76, 72, 0, 69, 0, 72, 76, 0, 72, 69, 0], 'square']];
  let ac, an, out, timer, cur = -1; const rows = all('.tr'), bars = all('#eq i');
  const ui = () => { rows.forEach((b, i) => { b.setAttribute('aria-pressed', i === cur); b.lastChild.textContent = i === cur ? T.stop : T.play; }); B.classList.toggle('playing', cur >= 0); };
  function stop() { if (cur < 0) return; clearInterval(timer); out.gain.setTargetAtTime(0, ac.currentTime, .05); cur = -1; ui(); }
  const note = (f, t, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = type; o.frequency.value = 440 * 2 ** ((f - 69) / 12); l.frequency.value = 1700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
  const viz = () => { if (cur < 0) { for (const b of bars) b.style.height = ''; return; } const a = new Uint8Array(64); an.getByteFrequencyData(a); bars.forEach((b, i) => { b.style.height = Math.max(8, a[i + 1] / 2.55) + '%'; }); requestAnimationFrame(viz); };
  const start = i => {
    const was = cur >= 0; ac = ac || new AudioContext(); ac.resume(); if (out) out.disconnect(); clearInterval(timer);
    out = ac.createGain(); out.gain.value = .3; an = an || ac.createAnalyser(); an.fftSize = 128; out.connect(an).connect(ac.destination);
    cur = i; const [bpm, s, type] = S[i], d = 30 / bpm; let n = 0, next = ac.currentTime + .06;
    const run = () => { while (next < ac.currentTime + 1.2) { const f = s[n % s.length]; if (f) note(f, next, d * 2.2, type, .22); if (n % 4 === 0) note((f || 60) - 24, next, d * 3.6, 'sine', .5); n++; next += d; } };
    run(); timer = setInterval(run, 200); ui(); if (!calm && !was) viz();
  };
  rows.forEach((b, i) => { b.onclick = () => i === cur ? stop() : start(i); });
  show();
}
