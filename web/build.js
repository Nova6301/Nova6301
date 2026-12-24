// Writes the website into ../site, in Turkish and English. Run: node web/build.js
// Texts: home.js (home page), projects.js (the projects), khub.js (the long Khub page). Drawings: art.js. The 3D world: world.js (boot.js decides if it runs). Behaviour: app.js. Look: style.css
const fs = require('fs'), path = require('path'), { HOME, PROJECTS } = require('./projects.js'), { tr, en, GH, DL } = require('./khub.js'), { LIVE } = require('./home.js'), { defs, scene, box } = require('./art.js');
const OUT = path.join(__dirname, '..', 'site'), BASE = 'https://klydo-hub.vercel.app', ME = 'https://github.com/Nova6301';
const MARK = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#ffc53d"/><path fill="#17131f" d="M19 17h9v30h-9zM31 32l12-15h11L42 32l12 15H43z"/></svg>';
const THEMES = ['classic', 'classiclight', 'win', 'light', 'amber', 'green'], IDS = ['kovuki', ...PROJECTS.map(p => p.id)];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), strip = s => s.replace(/<[^>]+>/g, '');
const clean = s => s || '/', abs = (l, id) => BASE + clean((l === 'en' ? '/en' : '') + (id ? '/' + id : ''));
const lazy = 'loading="lazy" decoding="async"', img = (l, n, alt, o) => `<img src="/img/${l}/${n}.webp" width="1600" height="1136" alt="${esc(alt)}" ${o || lazy}>`;
const pic = (p, l, o) => `<img src="/img/${p.pic[l]}.webp" width="${p.size[0]}" height="${p.size[1]}" alt="${esc(p[l].alt)}" ${o || lazy}>`;

/* id: '' for the home page, otherwise the project; without a title it is the 404 page */
function head(t, id, title, desc, ld) {
  const meta = title ? `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${abs(t.lang, id)}">
<link rel="alternate" hreflang="tr" href="${abs('tr', id)}"><link rel="alternate" hreflang="en" href="${abs('en', id)}"><link rel="alternate" hreflang="x-default" href="${abs('en', id)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="google-site-verification" content="vFsb7puAIoa29sbzz-UjhWCdhtkSgpvbGrwnwEKN01U">
<meta property="og:type" content="website"><meta property="og:site_name" content="Kovuki"><meta property="og:url" content="${abs(t.lang, id)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}/og/${id || 'home'}-${t.lang}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${t.lang === 'tr' ? 'tr_TR' : 'en_US'}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>
` : `<title>${t.nfT} · Kovuki</title><meta name="robots" content="noindex">\n`;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${meta}<meta name="theme-color" content="${{ khub: '#0b57c4', kadraj: '#07584c', kcord: '#26106b', 'k-music': '#8f1238' }[id] || '#103c4d'}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192"><link rel="icon" href="/favicon.png" type="image/png" sizes="48x48"><link rel="apple-touch-icon" href="/icon-180.png">
<link rel="stylesheet" href="/style.css"><script src="/boot.js"></script><script src="/world.js" defer></script><script src="/app.js" defer></script>
</head>`;
}
const header = (t, id) => `<a class="skip" href="#main">${t.skip}</a>
<header class="top"><nav aria-label="${HOME[t.lang].projects}">${[['', 'Kovuki'], ...PROJECTS.map(p => [p.id, p.name])].map(p => `<a href="${clean(t.dir + (p[0] ? '/' + p[0] : ''))}"${p[0] === id ? ' aria-current="page"' : ''}>${p[1]}</a>`).join('')}</nav><a class="gh" href="${ME}">GitHub</a><a class="lang" href="${clean((t.other === 'en' ? '/en' : '') + (id ? '/' + id : ''))}" hreflang="${t.other}" lang="${t.other}" aria-label="${t.otherAria}">${t.otherName}</a></header>`;
const person = { '@type': 'Person', '@id': BASE + '/#kovuki', name: 'Kovuki', url: BASE + '/', sameAs: [ME] };
const crumb = (t, p) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kovuki', item: abs(t.lang, '') }, { '@type': 'ListItem', position: 2, name: p.name, item: abs(t.lang, p.id) }] });
const faqLd = list => ({ '@type': 'FAQPage', mainEntity: list.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: strip(f[1]) } })) });

function homePage(t) {
  const h = HOME[t.lang], v = LIVE[t.lang], url = id => t.dir + '/' + id;
  const ld = [{ '@type': 'WebSite', name: 'Kovuki', alternateName: 'klydo-hub.vercel.app', url: BASE + '/', inLanguage: ['tr', 'en'], publisher: { '@id': person['@id'] } }, person,
    { '@type': 'ItemList', itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: abs(t.lang, p.id) })) }];
  const stop = (id, inner, extra = '') => `<section class="stop scene c-${id}" id="${id}" data-now="${id}" data-say="${v.say[id]}">${scene(id, v.say[id])}<div class="hold"><div class="intro">${inner}</div>${extra}</div></section>`;
  /* the round map: the islands stand on a ring, the pointer goes around with the flight */
  const map = `<nav class="map" aria-label="${v.map}"><i aria-hidden="true"></i>${[['kovuki', 'Kovuki'], ...PROJECTS.map(p => [p.id, p.name]), ['who', v.whoMap]].map(m => `<a class="m-${m[0]}" href="#${m[0]}"><span>${m[1]}</span></a>`).join('')}</nav>`;
  return head(t, '', h.title, h.desc, ld) + `
<body class="c-kovuki home">
${defs(IDS)}
${header(t, '')}
<main class="world" id="main" data-world="home">
${stop('kovuki', `<h1><span class="vh">${v.title}. </span>${v.lead}</h1>`, `<div class="shelf"><p class="pick">${v.pick}</p><div class="boxes">${PROJECTS.map((p, i) => box(p, t.lang, 'r' + (i + 1), '#' + p.id)).join('')}</div></div>`)}
${PROJECTS.map(p => stop(p.id, `<h2 class="big"><span class="vh">${p.name}: </span>${p[t.lang].line}</h2><p>${p[t.lang].text.replace(/Wi-Fi/g, 'Wi\u2011Fi')}</p><p class="cta"><a class="go" href="${p.href}">${p[t.lang].go}</a><a class="more" href="${url(p.id)}">${v.all}</a></p>`)).join('\n')}
<section class="stop last" id="who" data-now="kovuki" data-say="${v.say.who}"><div class="hold"><div class="intro"><h2 class="big">${v.whoT}</h2>${h.about.map(p => `<p>${p}</p>`).join('')}<p class="cta"><a class="go" href="${ME}">${v.github}</a><a class="more" href="#kovuki">${v.top}</a></p><p class="small">${h.foot}</p></div></div></section>
${map}
</main>
</body>
</html>
`;
}
/* top of a project page: the same landscape in the colours of the project, with its box on the shelf */
const hero = (t, p, lead, cta, small) => `<div class="scene hero" data-world="${p.id.replace('k-', '')}" data-say="${LIVE[t.lang].say[p.id]}">
${scene(p.id)}
<div class="intro"><h1 class="big"><span class="vh">${p.name}: </span>${p[t.lang].line}</h1><p>${lead.replace(/Wi-Fi/g, 'Wi\u2011Fi')}</p><p class="cta">${cta}</p><p class="small">${small}</p></div>
<div class="shelf"><button type="button" class="turn" hidden>${t.lang === 'tr' ? 'Kutuyu çevir' : 'Turn the box'}</button><div class="boxes">${box(p, t.lang, 'large', '', t.lang === 'tr' ? 'Kutunun içinden çıkanlar' : 'What is in the box')}</div></div>
</div>`;
const faq = (t, list, id) => `<section class="band wrap split" id="${id}"><h2>${t.faqT}</h2><div>${list.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></section>`;
const end = (t, p, links, note) => `<section class="rest"><div class="wrap"><h2>${t.lang === 'tr' ? 'Rafta başka ne var?' : 'What else is on the shelf?'}</h2></div><div class="shelf"><div class="boxes">${PROJECTS.filter(x => x !== p).map((x, i) => box(x, t.lang, 'r' + (i + 1 + (i > 1)), t.dir + '/' + x.id)).join('')}</div></div></section>
<footer class="wrap"><p><a href="${clean(t.dir)}">Kovuki</a>${links.map(f => `<a href="${f[1]}">${f[0]}</a>`).join('')}</p><p class="small">${note}</p></footer>`;
const page = (t, p, headHtml, top, body, tail) => headHtml + `
<body class="c-${p.id} page" data-now="${p.id}">
${defs(IDS)}
${header(t, p.id)}
<main id="main">
${top}
${body}
</main>
${tail}
</body>
</html>
`;

/* programs that are downloaded from this site: site/download/<file> */
const sum = p => require('crypto').createHash('sha256').update(fs.readFileSync(path.join(OUT, p.href))).digest('hex');
function projectPage(t, p) {
  const own = p.href.startsWith('/'), x = own ? { ...p[t.lang], notes: p[t.lang].notes.map(n => [n[0], n[1].replace('%SUM%', () => sum(p))]) } : p[t.lang], n = t.lang === 'tr' ? ['ozellikler', 'sorular'] : ['features', 'questions'];
  const app = { '@type': p.type, name: p.name, url: abs(t.lang, p.id), description: x.desc, image: BASE + '/img/' + p.pic[t.lang] + '.webp', author: { '@id': person['@id'] } };
  if (p.type === 'SoftwareSourceCode') Object.assign(app, { codeRepository: p.repo, programmingLanguage: 'Python', license: p.repo + '/blob/main/LICENSE' });
  else Object.assign(app, { applicationCategory: p.cat, operatingSystem: p.os, ...(own ? { downloadUrl: BASE + p.href, isAccessibleForFree: true } : { sameAs: p.href }), offers: { '@type': 'Offer', price: '0', priceCurrency: t.lang === 'tr' ? 'TRY' : 'USD' } });
  return page(t, p, head(t, p.id, x.title, x.desc, [person, app, crumb(t, p), faqLd(x.notes)]),
    hero(t, p, x.text, `<a class="go" href="${p.href}">${x.go}</a><a class="more" href="${own || p.repo === p.href ? '#' + n[0] : p.repo}">${own || p.repo === p.href ? t.nav[0][1] : x.repoName}</a>`, x.sub),
    `<section class="band wrap shot">${pic(p, t.lang)}</section>
${x.stories ? `<section class="band wrap stories">${x.stories.map(s => `<article><div><h2>${s[1]}</h2>${s[2].map(q => `<p>${q}</p>`).join('')}</div><img src="/img/${t.lang}/${s[0]}.webp" width="${p.size[0]}" height="${p.size[1]}" alt="${esc(s[3])}" ${lazy}></article>`).join('\n')}</section>\n` : ''}<section class="band field" id="${n[0]}"><div class="wrap feats">${x.groups.map(g => `<div><h2>${g[0]}</h2><ul>${g[1].map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div></section>
${p.install ? `<section class="band wrap split"><h2>${x.installT}</h2><div><pre tabindex="0"><code>${p.install}</code></pre><p>${x.installP}</p></div></section>` : ''}
${faq(t, x.notes, n[1])}`, end(t, p, own ? [] : [[x.repoName, p.repo]], HOME[t.lang].foot));
}
function khubPage(t, p) {
  const id = t.nav.map(n => n[0]);
  const ld = [person, { '@type': 'SoftwareApplication', name: 'Khub', url: abs(t.lang, 'khub'), description: t.desc, author: { '@id': person['@id'] }, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows 10, Windows 11', downloadUrl: DL + 'Khub-Setup.exe', softwareHelp: GH, license: GH + '/blob/main/LICENSE', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: t.lang === 'tr' ? 'TRY' : 'USD' }, image: BASE + '/og/khub-' + t.lang + '.png', screenshot: BASE + '/img/' + t.lang + '/theme-classic.webp', featureList: t.groups.map(g => g[1].map(x => x[0]).join(', ')).join(', ') }, crumb(t, p), faqLd(t.faq)];
  return page(t, p, head(t, 'khub', t.title, t.desc, ld),
    hero(t, p, t.lead, `<a class="go" href="${DL}Khub-Setup.exe">${t.get}</a><a class="more" href="${DL}Khub.exe">${t.portable}</a>`, t.getSub),
    `<section class="themes"><div class="wrap"><fieldset><legend>${t.lang === 'tr' ? 'Altı teması var, birini seç' : 'It has six themes, pick one'}</legend>${THEMES.map((k, i) => `<label class="sw sw-${k}"><input type="radio" name="theme" id="t-${k}" autocomplete="off"${i ? '' : ' checked'}><i aria-hidden="true"></i>${t.themes[i]}</label>`).join('')}</fieldset>
<div class="shots">${THEMES.map((k, i) => img(t.lang, 'theme-' + k, t.shotAlt + t.themes[i], `class="t-${k}" ` + lazy)).join('')}</div></div></section>
<section class="band wrap stories" id="${id[0]}">${t.stories.map(s => `<article><div><h2>${s[2]}</h2>${s[3].map(p => `<p>${p}</p>`).join('')}</div>${img(t.lang, s[0], s[4])}</article>`).join('\n')}</section>
<section class="band field"><div class="wrap"><h2>${t.allT}</h2><p class="lead">${t.allP}</p><div class="groups">${t.groups.map(g => `<div><h3>${g[0]}</h3><dl>${g[1].map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl></div>`).join('\n')}</div></div></section>
<section class="gal"><div class="wrap"><h2>${t.galT}</h2><p class="small">${t.galP}</p></div><div class="strip" tabindex="0" role="region" aria-label="${t.galT}">${Object.keys(t.gal).map(k => `<figure>${img(t.lang, k, 'Khub: ' + t.gal[k])}<figcaption>${t.gal[k]}</figcaption></figure>`).join('')}</div></section>
<section class="band yellow" id="${id[1]}"><div class="wrap"><h2>${t.secT}</h2><p class="lead">${t.secP}</p><table><thead><tr>${t.secH.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.sec.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="two">${t.sec2.map(s => `<div><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('')}</div></div></section>
<section class="band wrap split" id="${id[2]}"><h2>${t.insT}</h2><div><ol>${t.ins.map(s => `<li>${s}</li>`).join('')}</ol><p>${t.insN}</p></div></section>
${faq(t, t.faq, id[3])}`, end(t, p, t.foot, t.footP));
}
const put = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
/* Kadraj reads this to find and check a new version of itself */
put('download/kadraj.json', JSON.stringify({ version: PROJECTS.find(p => p.id === 'kadraj').version, sha256: sum(PROJECTS.find(p => p.id === 'kadraj')) }) + '\n');
for (const t of [tr, en]) {
  const d = t.dir.slice(1);
  put(path.join(d, 'index.html'), homePage(t));
  for (const p of PROJECTS) put(path.join(d, p.id + '.html'), p.own ? khubPage(t, p) : projectPage(t, p));
}
put('404.html', head(tr) + `\n<body class="c-kovuki page nf" data-now="kovuki">\n${defs(['kovuki'])}\n${header(tr, null)}\n<main class="scene hero" id="main" data-world="kovuki">\n${scene('kovuki')}\n<div class="intro"><h1 class="big">${tr.nfT}</h1><p>${tr.nfP}</p><p class="cta"><a class="go" href="/">${tr.nfB}</a><a class="more" href="/en" lang="en">${en.nfT}. ${en.nfB}</a></p></div>\n</main>\n</body>\n</html>\n`);
put('favicon.svg', MARK);
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
const day = new Date().toISOString().slice(0, 10), pages = ['', ...PROJECTS.map(p => p.id)];
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.flatMap(id => ['tr', 'en'].map(l => `<url><loc>${abs(l, id)}</loc><lastmod>${day}</lastmod><xhtml:link rel="alternate" hreflang="tr" href="${abs('tr', id)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs('en', id)}"/></url>`)).join('\n')}\n</urlset>\n`);
const exp = new Date(); exp.setFullYear(exp.getFullYear() + 1, exp.getMonth(), 1);
put('.well-known/security.txt', `Contact: ${ME}\nExpires: ${exp.toISOString().slice(0, 10)}T00:00:00.000Z\nPreferred-Languages: tr, en\nCanonical: ${BASE}/.well-known/security.txt\n`);
/* only the site's own script and style files may run; nothing inline, nothing from outside, and nothing may be sent anywhere */
const csp = "default-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; upgrade-insecure-requests";
put('vercel.json', JSON.stringify({ $schema: 'https://openapi.vercel.sh/vercel.json', framework: null, buildCommand: null, installCommand: null, outputDirectory: '.', cleanUrls: true, trailingSlash: false,
  /* the earlier addresses of the site lead to the new one */
  redirects: ['klydo-dev.vercel.app', 'kovuki.vercel.app'].flatMap(value => ['/', '/:path*'].map(source => ({ source, has: [{ type: 'host', value }], destination: BASE + source, permanent: true }))),
  headers: [{ source: '/(.*)', headers: [['Content-Security-Policy', csp], ['Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload'], ['X-Content-Type-Options', 'nosniff'], ['X-Frame-Options', 'DENY'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'], ['Cross-Origin-Opener-Policy', 'same-origin'], ['Cross-Origin-Resource-Policy', 'same-site'], ['Access-Control-Allow-Origin', BASE]].map(h => ({ key: h[0], value: h[1] })) },
    { source: '/download/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' }] },
    { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] }] }, null, 2) + '\n');
for (const f of ['style.css', 'boot.js', 'world.js', 'app.js']) fs.copyFileSync(path.join(__dirname, f), path.join(OUT, f));
/* the one address that does something on the server: suggestions from Khub */
fs.mkdirSync(path.join(OUT, 'api'), { recursive: true }); fs.copyFileSync(path.join(__dirname, 'feedback.js'), path.join(OUT, 'api', 'feedback.js'));
console.log('site written');
