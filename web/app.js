// Small behaviour of the pages: turning the big box, and keyboard help for the flight. The 3D world is in world.js. Nothing is sent or stored.
'use strict';
const all = q => [...document.querySelectorAll(q)];

/* the big box of a project page: drag it, or use the button */
for (const box of all('div.box')) {
  let r = -28, x = null;
  const set = v => { r = v; box.style.setProperty('--r', v + 'deg'); }, btn = document.querySelector('.turn');
  box.onpointerdown = e => { x = e.clientX; box.setPointerCapture(e.pointerId); box.classList.add('drag'); };
  box.onpointermove = e => { if (x === null) return; set(r + (e.clientX - x) * .7); x = e.clientX; };
  box.onpointerup = box.onpointercancel = () => { x = null; box.classList.remove('drag'); };
  btn.hidden = false;
  btn.onclick = () => { const back = Math.cos(r * Math.PI / 180) < 0, turn = Math.round((r + 28) / 360) * 360; set(back ? turn - 28 : turn + 172); };
}

/* home page: when the Tab key reaches a link of another island, fly there */
for (const s of all('.stop')) s.addEventListener('focusin', e => { if (document.documentElement.classList.contains('gl') && e.target.matches(':focus-visible') && s.classList.contains('off')) s.scrollIntoView(); });
