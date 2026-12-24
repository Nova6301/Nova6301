// Every drawing of the site: the letters, the landscape, the boxes. All of it is SVG written by hand, no fonts or pictures are loaded for it.

/* The letters follow the K of the icon: capital height 100, stem 27, round parts drawn as thick strokes. [width, shape] */
const s = (d, w = 27) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/>`, f = d => `<path d="${d}"/>`;
const ring = x => `<circle cx="${x}" cy="63" r="24" fill="none" stroke="currentColor" stroke-width="27"/>`;
const G = {
  K: [100, f('M0 0h27v100H0zM34 50 68 0h32L65 50l35 50H68z')],
  l: [27, f('M0 0h27v100H0z')],
  v: [84, f('M0 26h30l12 36 12-36h30L56 100H28z')],
  k: [86, f('M0 0h27v100H0zM32 62 56 26h30L61 62l25 38H56z')],
  d: [75, ring(37.5) + f('M48 0h27v100H48z')],
  o: [75, ring(37.5)],
  h: [71, f('M0 0h27v100H0z') + s('M13.500 62a22 22 0 0 1 44 0v38')],
  u: [71, s('M13.500 26v38a22 22 0 0 0 44 0') + f('M44 26h27v74H44z')],
  b: [75, f('M0 0h27v100H0z') + ring(37.5)],
  c: [63, s('M55.300 46.900a24 24 0 1 0 0 32.200')],
  r: [50, f('M0 26h27v74H0z') + s('M13.500 68c0-18 10-28.500 29-28.500h7')],
  a: [75, ring(37.5) + f('M48 26h27v74H48z')],
  j: [50, s('M36.500 32v32a22.500 22.500 0 0 1-22.500 22.500H2') + '<circle cx="36.500" cy="11" r="14" fill="#ff3b30"/>'],
  M: [112, f('M0 100V0h30l26 46L82 0h30v100H85V48L62 88H50L27 48v52z')],
  s: [59, s('M56 35.500H23.500a13.750 13.750 0 0 0 0 27.500H35a13.750 13.750 0 0 1 0 27.500H2', 19.5)],
  i: [27, f('M0 32h27v68H0zM0 0h27v23H0z')],
};
const WORDS = { k: 'K', kovuki: 'ovuki', khub: 'hub', kadraj: 'adraj', kcord: 'cord', 'k-music': ' Music' };
const wide = {};
/* one hidden svg on each page holds the shapes, the rest of the page points to them */
const defs = ids => `<svg class="defs" width="0" height="0" aria-hidden="true"><defs>${['k', ...ids].map(id => {
  let x = 0; const g = [...WORDS[id]].map(c => { if (c === ' ') { x += 20; return ''; } const t = `<g transform="translate(${x} 0)">${G[c][1]}</g>`; x += G[c][0] + 5; return t; }).join('');
  wide[id] = x - 5; return `<g id="n-${id}" fill="currentColor">${g}</g>`;
}).join('')}</defs></svg>`;
/* solid letters: the same shape pushed back in small steps, then the face on top */
const solid = (id, cls) => `<svg class="${cls}" viewBox="0 0 ${wide[id] + 12} 134" width="${wide[id] + 12}" height="134" aria-hidden="true"><g class="side">${Array.from({ length: 20 }, (_, i) => 10 - i / 2).map(i => `<use href="#n-${id}" x="${i}" y="${+(i * .7).toFixed(2)}"/>`).join('')}</g><use href="#n-${id}"/></svg>`;
const flat = (id, cls = '') => { const W = 106 + wide[id]; return `<svg class="${cls}" viewBox="0 0 ${W} 100" width="${W}" height="100" aria-hidden="true"><use href="#n-k"/><use href="#n-${id}" x="106"/></svg>`; };

const blades = (r, c) => `<g class="spin">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path transform="rotate(${(i * 51.43).toFixed(1)})" d="M0 ${-r * .14}C${r * .3} ${-r * .3} ${r * .44} ${-r * .62} ${r * .18} ${-r * .84}C${-r * .1} ${-r * .74} ${-r * .12} ${-r * .3} 0 ${-r * .14}Z" fill="${c}"/>`).join('')}</g>`;
const fan = (x, y, r, c) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#0c1220"/><circle r="${r - 5}" fill="none" stroke="${c}" stroke-width="6"/>${blades(r * .92, c)}<circle r="${r * .2}" fill="#e9f3ff"/></g>`;
const lines = [178, 160, 142, 124, 106].map(r => `<circle cx="204" cy="204" r="${r}" fill="none" stroke="#3a3040" stroke-width="3"/>`).join('');
const disc = `<g class="spin slow"><circle cx="204" cy="204" r="196" fill="#17121c"/>${lines}<path d="M204 204 110 40a190 190 0 0 1 90-27ZM204 204l94 164a190 190 0 0 1-90 27Z" fill="#fff" opacity=".1"/><circle cx="204" cy="204" r="80" fill="#ffc53d"/><path d="M204 124a80 80 0 0 1 0 160Z" fill="#ff8a3d"/><path fill="#17121c" d="M172 176h15v56h-15zM191 204l19-28h18l-20 28 20 28h-18z"/></g>`;
const ART = {
  ghost: `<svg viewBox="0 0 400 420" aria-hidden="true"><g class="float"><path d="M70 330V190C70 100 128 44 200 44s130 56 130 146v140c0 26-20 40-40 26-14-10-24-12-36 0-16 18-36 20-54 0-16-16-34-16-50 0-16 18-36 14-50 0-12-8-30 0-30-26Z" fill="#fff"/><path d="M330 330V190c0-90-58-146-130-146 50 24 84 76 84 150 0 70-8 120-32 164 14-12 24-12 38-2 20 14 40 0 40-26Z" fill="#ddd6ff"/><path d="M62 210C56 90 120 20 200 20s144 70 138 190" fill="none" stroke="#2a1c6e" stroke-width="24" stroke-linecap="round"/><rect x="26" y="180" width="58" height="104" rx="27" fill="#2a1c6e"/><rect x="38" y="194" width="34" height="76" rx="16" fill="#ff5c8a"/><rect x="316" y="180" width="58" height="104" rx="27" fill="#2a1c6e"/><rect x="328" y="194" width="34" height="76" rx="16" fill="#ff5c8a"/><g class="blink"><ellipse cx="158" cy="196" rx="19" ry="25" fill="#2a1c6e"/><ellipse cx="242" cy="196" rx="19" ry="25" fill="#2a1c6e"/><circle cx="165" cy="187" r="6.500" fill="#fff"/><circle cx="249" cy="187" r="6.500" fill="#fff"/></g><path d="M178 242q22 24 44 0" fill="none" stroke="#2a1c6e" stroke-width="10" stroke-linecap="round"/><ellipse cx="122" cy="240" rx="18" ry="11" fill="#ffb3d1"/><ellipse cx="278" cy="240" rx="18" ry="11" fill="#ffb3d1"/></g></svg>`,
  tower: `<svg viewBox="0 0 400 460" aria-hidden="true"><path d="M300 30 374 62v352l-74 32Z" fill="#071d3d"/><rect x="40" y="30" width="262" height="416" rx="16" fill="#12315f"/><rect x="58" y="48" width="226" height="380" rx="9" fill="#0a1a33"/><path d="M58 57q0-9 9-9h92L58 236Z" fill="#fff" opacity=".07"/><rect x="66" y="56" width="5" height="364" rx="2" fill="#41e0ff"/><rect x="271" y="56" width="5" height="364" rx="2" fill="#41e0ff"/>${fan(134, 126, 50, '#41e0ff')}<rect x="206" y="78" width="12" height="96" rx="3" fill="#ff5c8a"/><rect x="224" y="78" width="12" height="96" rx="3" fill="#ffc53d"/><rect x="242" y="78" width="12" height="96" rx="3" fill="#41e0ff"/><rect x="80" y="206" width="184" height="92" rx="11" fill="#dbeaff"/><rect x="80" y="280" width="184" height="18" rx="9" fill="#8fb6e8"/>${fan(126, 245, 34, '#ff7a59')}${fan(214, 245, 34, '#ff7a59')}<rect x="80" y="326" width="184" height="84" rx="9" fill="#17335f"/><path d="M96 350h70M96 368h104M96 386h50" stroke="#5f8fce" stroke-width="7" stroke-linecap="round"/><circle cx="240" cy="386" r="8" fill="#5dffa0"/></svg>`,
  camera: `<svg viewBox="0 0 440 420" aria-hidden="true"><path d="M176 316 96 420M196 316l10 104M216 316l84 104" stroke="#17181f" stroke-width="18" stroke-linecap="round"/>${[[118, 88, 74], [262, 98, 64]].map(([x, y, q]) => `<g transform="translate(${x} ${y})"><g class="spin slow"><circle r="${q}" fill="#ffb52e"/>${[0, 72, 144, 216, 288].map(a => `<circle transform="rotate(${a})" cy="${-q * .58}" r="${(q * .24).toFixed(1)}" fill="#17181f"/>`).join('')}<circle r="${(q * .16).toFixed(1)}" fill="#fff"/></g></g>`).join('')}<rect x="50" y="162" width="250" height="160" rx="18" fill="#17181f"/><path d="M300 204 392 164v156l-92-40Z" fill="#2f323f"/><path d="M392 158h16v168h-16z" fill="#ffb52e"/><rect x="74" y="188" width="132" height="84" rx="8" fill="#ff8a5c"/><path d="M74 232l34-22 30 18 32-26 36 28v34a8 8 0 0 1-8 8H82a8 8 0 0 1-8-8Z" fill="#5a3f9c"/><path d="M84 212v-14h16M196 212v-14h-16M84 248v14h16M196 248v14h-16" fill="none" stroke="#fff" stroke-width="5"/><circle class="blink" cx="252" cy="208" r="16" fill="#ff3b30"/><path d="M232 250h40M232 268h40M74 296h196" stroke="#5b6072" stroke-width="7" stroke-linecap="round"/></svg>`,
  record: `<svg viewBox="0 0 440 420" aria-hidden="true">${disc}<path d="M414 34v150l-96 96" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="414" cy="34" r="25" fill="#fff"/><circle cx="414" cy="34" r="10" fill="#7d0f2c"/><rect x="288" y="256" width="52" height="34" rx="7" transform="rotate(-45 314 273)" fill="#ffc53d"/></svg>`,
};

const iris = `<g class="spin slow"><circle cx="100" cy="100" r="96" fill="#0e141a"/><circle cx="100" cy="100" r="88" fill="#fff4c4"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<path transform="rotate(${(i * 51.43).toFixed(1)} 100 100)" d="M78 54.500 124 54.500 160 32A92 92 0 0 0 62 16Z" fill="${i % 2 ? '#24323a' : '#2f4049'}"/>`).join('')}<circle cx="100" cy="100" r="90" fill="none" stroke="#ffb52e" stroke-width="7"/></g>`;
/* The drawn landscape. It shows where the 3D world of world.js cannot run, or when the visitor wants less motion. */
const scene = (id, bubble) => `<div class="art" aria-hidden="true"><div class="sky"></div>
<svg class="stars" viewBox="0 0 1600 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="#fff">${[[130, 150], [310, 70], [455, 210], [640, 110], [790, 40], [905, 190], [1060, 90], [1215, 170], [1330, 60], [1480, 210], [1555, 110], [560, 300], [1130, 280]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${2 + i % 3 * .8}"/>`).join('')}</g></svg>
<div class="sun" aria-hidden="true"><svg class="sun-fan" viewBox="-100 -100 200 200"><circle r="93" fill="none" stroke="#0d6fe0" stroke-opacity=".28" stroke-width="7"/><g opacity=".5">${blades(86, '#0d6fe0')}</g><circle r="17" fill="#0d6fe0"/></svg><svg class="sun-moon" viewBox="0 0 200 200"><circle cx="70" cy="66" r="19" fill="#c9b8ff"/><circle cx="132" cy="112" r="28" fill="#c9b8ff"/><circle cx="66" cy="136" r="12" fill="#c9b8ff"/><circle cx="128" cy="52" r="9" fill="#c9b8ff"/></svg><svg class="sun-disc" viewBox="8 8 392 392">${disc}</svg><svg class="sun-iris" viewBox="0 0 200 200">${iris}</svg></div>
<svg class="peaks" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true"><path class="m1" d="M0 190 150 90l130 80L470 20l220 190 150-90 200 110 190-80 170 70 200-110v210H0Z"/><path class="snow" d="M470 20l70 60-44 18-32-20-38 28-26-30Z"/><path class="m2" d="M0 240l210-80 260 90 230-70 300 80 260-90 340 90v40H0Z"/></svg>
<div class="word">${solid('k', 'big-k')}${solid(id, 'end')}</div>
<div class="pal" aria-hidden="true">${bubble ? `<p class="bubble">${bubble}</p>` : ''}${ART.ghost}</div>
<svg class="hills" viewBox="0 0 1600 600" preserveAspectRatio="none" aria-hidden="true"><path class="h1" d="M0 38Q220 8 520 30t560 6 520-22v586H0Z"/><path class="h2" d="M0 190q300-70 640 20t960-60v450H0Z"/></svg>
<svg class="trees" viewBox="0 0 300 170" aria-hidden="true"><path d="M60 0l36 62H80l30 54H10l30-54H24ZM54 116h12v22H54ZM168 34l28 48h-12l24 42h-80l24-42h-12ZM163 124h10v18h-10ZM248 60l22 38h-10l19 34h-62l19-34h-10ZM244 132h8v16h-8Z"/></svg></div>`;

/* A software box. tag 'a' on the shelves, 'div' for the big one that can be turned by hand */
const box = (p, l, cls, href, back) => `<${href ? 'a href="' + href + '"' : 'div'} class="box c-${p.id} ${cls}" data-box="${p.id}">
<span class="f"><span class="vh">${p.name}: </span>${flat(p.id, 'bw')}<small>${p[l].kind}</small><span class="pic pic-${p.id}">${ART[p.art]}</span></span>
<span class="s l">${flat(p.id)}</span><span class="s r">${flat(p.id)}</span>${back ? `<span class="bk"><b>${back}</b>${p[l].items.map(x => `<span>${x}</span>`).join('')}<em>${p[l].need}</em></span>` : ''}</${href ? 'a' : 'div'}>`;

module.exports = { defs, solid, flat, scene, box, ART, WORDS };
