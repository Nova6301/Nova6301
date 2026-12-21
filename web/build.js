// Writes the website into ../site, in Turkish and English. Run: node web/build.js
// The home page and the smaller projects are in projects.js, the Khub page is here.
const fs = require('fs'), path = require('path'), { HOME, PROJECTS } = require('./projects.js');
const OUT = path.join(__dirname, '..', 'site'), BASE = 'https://klydo-dev.vercel.app', GH = 'https://github.com/Nova6301/Khub', DL = GH + '/releases/latest/download/';
const MARK = '<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#6e5cf0"/><path fill="#fff" d="M19 17h9v30h-9zM31 32l12-15h11L42 32l12 15H43z"/></svg>';
const KHUB_LOGO = '<svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="1" width="62" height="62" rx="14" fill="#0b6fb8"/><path fill="#fff" d="M17 14h10v36H17zM30 32l14-18h12L42 32l14 18H44z"/></svg>';
const THEMES = ['classic', 'classiclight', 'win', 'light', 'amber', 'green'];

const tr = {
  lang: 'tr', dir: '', other: 'en', otherName: 'English', otherAria: 'Switch to English',
  title: 'Khub: Windows için ücretsiz sürücü güncelleme, sıcaklık ve temizlik programı',
  desc: 'Khub sürücülerini günceller, işlemci ve ekran kartı sıcaklığını gösterir, gereksiz dosyaları temizler, donanımını test eder. Ücretsiz, Türkçe ve açık kaynak.',
  nav: [['ozellikler', 'Özellikler'], ['guvenlik', 'Güvenlik'], ['kurulum', 'Kurulum'], ['sorular', 'Sorular']],
  h1: 'Bilgisayarının bütün bakımı tek programda',
  lead: 'Khub sürücülerini günceller, sıcaklıkları gösterir, gereksiz dosyaları temizler ve donanımını test eder. Ücretsiz, reklamsız ve Türkçe.',
  get: 'Khub’ı indir', getSub: 'Windows 10 ve 11 (64 bit), yaklaşık 5 MB', portable: 'Kurulumsuz sürümü indir',
  pick: 'Bir tema seç, site de değişsin', themes: ['Klasik mor', 'Klasik açık', 'Windows koyu', 'Windows açık', 'Amber', 'Yeşil açık'], shotAlt: 'Khub genel bakış sayfası, tema: ',
  stories: [
    ['drivers', 'Sürücü güncelleme', 'Eski sürücüleri bulur, tek tuşla günceller', ['Khub her aygıtı Microsoft’un sürücü kataloğunda arar. Windows Update’in kendiliğinden sunmadığı yeni sürümleri de bulur.', 'Ekran kartı sürücüsünü AMD, NVIDIA ya da Intel’in kendi sitesinden kontrol eder. İmzası tutmayan dosyayı siler, çalıştırmaz.'], 'Khub sürücüler sayfası: eski sürücüler, kurulu ve yeni sürüm tarihleri'],
    ['fan-control', 'Sıcaklık ve fan', 'Ekran kartın ısınınca fanı sen yönet', ['İşlemci, ekran kartı, hotspot ve VRAM sıcaklığını canlı gösterir. 90 günlük geçmişi tutar, aynı yükte daha çok ısınmaya başlarsa haber verir.', 'Sessiz, dengeli, performans ya da sabit fan hızı seçersin. Hangi modda olursan ol, kart 85 °C’ye gelince fan tam hıza çıkar.'], 'Khub fan kontrolü sayfası: fan eğrisi ve ekran kartı sıcaklığı'],
    ['game-reports', 'Oyunlar', 'Oyunun neden takıldığını söyler', ['Oyunu kapatınca rapor çıkar: ortalama FPS, %1 düşük, takılmalar ve en yüksek sıcaklıklar.', 'Takıldığın anda arka planda ne çalıştığını da yazar. Mesela “21:43’te Windows Update diski kullanıyordu”.'], 'Khub oyun raporu: FPS, takılma sayısı ve takılmaların sebebi'],
    ['cleanup', 'Temizlik', 'Diskini ne doldurmuş, gör ve boşalt', ['Geçici dosyaları, tarayıcı önbelleklerini ve eski güncelleme indirmelerini bulur. Neyin silineceğini dosya dosya sen seçersin.', 'Büyük ve kopya dosyaları, en çok yer kaplayan klasörleri ve programları da gösterir. Windows klasörleri korunur.'], 'Khub temizlik sayfası: silinebilecek dosyalar ve boyutları'],
  ],
  allT: 'Khub’da neler var?', allP: 'Hepsi ücretsiz sürümde. Ücretli sürüm yok.',
  groups: [
    ['Sistem', [['Sorun bulucu', 'Donanımı, Windows’u, sıcaklıkları ve son çökmeleri tarar, ne yapman gerektiğini düz bir dille yazar.'], ['Sistem bilgisi', 'Anakart, BIOS, bellek ve işlemci bilgisini doğrudan BIOS’tan okur.'], ['Disk sağlığı', 'SMART verisinden sağlık yüzdesi, sıcaklık, aşınma ve bozuk sektörler.'], ['Sürücüler', 'Bütün aygıtlar için yeni sürüm arar ve kurar.'], ['Sıcaklık geçmişi', 'Günlük, haftalık ve aylık grafikler.']]],
    ['Testler', [['Sensörler', 'Sıcaklık, hız, güç ve kullanım değerleri, açıklamalarıyla.'], ['Dayanıklılık testi', 'İşlemci, ekran kartı, RAM, VRAM ve diski yükler, hata arar.'], ['Performans testi', 'İşlemci ve ekran kartı puanı, önceki sonuçlarınla karşılaştırmalı.'], ['İnternet testi', 'Hız, gecikme, dalgalanma ve paket kaybı.'], ['Ekran testi', 'Ölü piksel, UFO hareket testi, gölgelenme ve renk geçişleri.'], ['Klavye, fare ve ses', 'Çift basan tuşu, çift tıklayan fareyi ve bozuk hoparlörü bulur.']]],
    ['Araçlar', [['Oyun göstergesi', 'Oyunun üstünde FPS, sıcaklık ve grafikler. Oyuna hiçbir şey eklemez.'], ['Fan kontrolü', 'AMD ve NVIDIA ekran kartları için.'], ['Ses', 'Aynı anda iki yerden çalar, sesi %500’e kadar yükseltir.'], ['Makro', 'Fare ve klavye hareketlerini kaydeder, tekrarlar.'], ['Auto clicker', 'Saniyede 500 tıklamaya kadar.']]],
    ['Temizlik ve hız', [['Temizlik', 'Gereksiz dosyalar; istersen her gün, hafta ya da ay kendiliğinden.'], ['Hızlandırıcı', 'Bilgisayarı yoran programlar ve açılışta çalışanlar.'], ['Yer kullanımı', 'Klasör klasör gez, neyin yer kapladığını gör.'], ['Dosya bulucu', 'En büyük ve birbirinin aynısı olan dosyalar.'], ['Uygulamalar', 'Boyutuna göre sırala, kaldır.']]],
    ['Ekstralar', [['3D kasa', 'Parçalar sıcaklığına göre renk alır, RGB ışıkları var.'], ['Bilgisayar kartı', 'Parçaların ve seviyen tek resimde.'], ['Oyun raporu', 'Her oyundan sonra kendiliğinden.'], ['Telefon paneli', 'QR kodu okut, FPS ve sıcaklık telefonunda.']]],
  ],
  galT: 'Ekran görüntüleri', galP: 'Görüntülerdeki veriler örnektir.', gal: { '3d-case': '3D kasa', 'stress-tests': 'Dayanıklılık testi', sensors: 'Sensörler', 'problem-finder': 'Sorun bulucu', 'disk-health': 'Disk sağlığı', 'internet-test': 'İnternet testi', 'phone-panel': 'Telefon paneli', 'pc-card': 'Bilgisayar kartı', sound: 'Ses', 'space-usage': 'Yer kullanımı', 'input-tests': 'Klavye, fare ve ses', settings: 'Ayarlar' },
  secT: 'Güvenlik ve gizlilik', secP: 'Khub hesap istemez, reklam göstermez ve kullanımını izlemez. İnternete yalnızca şu durumlarda bağlanır:',
  secH: ['Ne zaman?', 'Nereye?', 'Neden?'],
  sec: [['Khub açıkken, 10 dakikada bir', 'GitHub', 'Yeni sürüm var mı diye bakar. Ayarlar’dan kapatılır.'], ['Sürücüler sayfasını açınca', 'Microsoft ve ekran kartının üreticisi', 'Yeni sürücü arar.'], ['İnternet testini başlatınca', 'Cloudflare, Google DNS ve modemin', 'Hızı ve gecikmeyi ölçer.']],
  sec2: [['Kaynak kodu açık', 'Her satırı <a href="' + GH + '">GitHub’da</a> okuyabilirsin. Lisansı MIT.'], ['Neden yönetici izni istiyor?', 'Sürücü kurmak, FPS ölçmek ve işlemci sıcaklığını okumak için Windows bunu şart koşuyor. İzin vermesen de Khub’ın diğer bölümleri çalışır.'], ['İndirdiğin dosyayı doğrula', 'Her sürümün SHA-256 özeti <a href="' + DL + 'SHA256SUMS.txt">SHA256SUMS.txt</a> dosyasında. Khub kendini güncellerken bu özeti kendisi kontrol eder.'], ['Site de temiz', 'Bu sitede çerez, izleyici, form ya da JavaScript yok.']],
  insT: 'Kurulum', ins: ['<a href="' + DL + 'Khub-Setup.exe">Khub-Setup.exe</a> dosyasını indir ve aç.', 'Windows “bilgisayarınızı korudu” diye uyarırsa <b>Ek bilgi</b>’ye, sonra <b>Yine de çalıştır</b>’a bas. Khub’ın ücretli bir imza sertifikası henüz yok, uyarı bundan.', 'Khub açılınca Genel bakış sayfasındaki <b>Yapılacaklar</b> listesinden başla.'], insN: 'Kurmak istemezsen tek dosyalık <a href="' + DL + 'Khub.exe">Khub.exe</a> kurulumsuz çalışır.',
  faqT: 'Sık sorulan sorular',
  faq: [
    ['Khub ücretsiz mi?', 'Evet, tamamen. Ücretli sürümü, reklamı ya da kilitli özelliği yok.'],
    ['Khub virüs mü? Windows neden uyarıyor?', 'Hayır. Windows, ücretli imza sertifikası olmayan ve henüz az indirilen her programda bu uyarıyı gösterir. Kaynak kodu GitHub’da açık, dosyanın SHA-256 özetini de kendin karşılaştırabilirsin.'],
    ['Sürücü güncellemek güvenli mi?', 'Khub sürücüleri yalnızca Microsoft’un ve ekran kartı üreticilerinin kendi sunucularından alır, imzalarını kontrol eder. Kurmadan önce geri yükleme noktası oluşturmayı dener; Windows’ta Sistem Koruması kapalıysa bunu sana söyler.'],
    ['Hangi ekran kartlarıyla çalışır?', 'AMD, NVIDIA ve Intel. Fan kontrolü AMD Radeon RX 5000 ve sonrası ile NVIDIA RTX 30 ve sonrası için. AMD tarafı RX 6750 XT üzerinde denendi; NVIDIA desteği yeni ve henüz az denendi.'],
    ['Oyunlarda ban yer miyim?', 'Oyun göstergesi oyuna hiçbir şey eklemez, FPS’i Windows’un kendi ölçümünden okur. Ama makro ve auto clicker birçok çevrimiçi oyunda yasaktır, onları oyunlarda kullanma.'],
    ['Hangi Windows sürümleri destekleniyor?', '64 bit Windows 10 ve Windows 11. Khub Windows 11 üzerinde geliştiriliyor.'],
    ['Khub nasıl güncellenir?', 'Yeni sürüm çıkınca Khub haber verir. Sol alttaki sürüm düğmesine basman yeterli.'],
  ],
  endT: 'Dene, beğenmezsen kaldır', foot: [['Kaynak kodu', GH], ['Sürüm notları', GH + '/releases'], ['Sorun bildir', GH + '/issues'], ['Lisans (MIT)', GH + '/blob/main/LICENSE']], footP: 'Khub bağımsız bir projedir. Windows, AMD, NVIDIA ve Intel adları sahiplerine aittir.',
  nfT: 'Bu sayfa yok', nfP: 'Adres değişmiş ya da yanlış yazılmış olabilir.', nfB: 'Ana sayfaya dön', skip: 'İçeriğe geç',
};
const en = {
  lang: 'en', dir: '/en', other: 'tr', otherName: 'Türkçe', otherAria: 'Türkçeye geç',
  title: 'Khub: free driver updater, temperature monitor and cleaner for Windows',
  desc: 'Khub updates your drivers, shows CPU and GPU temperatures, removes files you do not need and tests your hardware. Free, no ads, open source.',
  nav: [['features', 'Features'], ['security', 'Security'], ['install', 'Install'], ['questions', 'Questions']],
  h1: 'Everything your PC needs, in one program',
  lead: 'Khub updates your drivers, shows temperatures, removes files you do not need and tests your hardware. Free, no ads, open source.',
  get: 'Download Khub', getSub: 'Windows 10 and 11 (64-bit), about 5 MB', portable: 'Download without installer',
  pick: 'Pick a theme and the site changes too', themes: ['Classic purple', 'Classic light', 'Windows dark', 'Windows light', 'Amber', 'Green light'], shotAlt: 'Khub overview page, theme: ',
  stories: [
    ['drivers', 'Driver updates', 'Finds old drivers and updates them in one click', ['Khub looks up every device in Microsoft’s driver catalog. It also finds newer versions that Windows Update does not offer by itself.', 'The graphics driver is checked on AMD’s, NVIDIA’s or Intel’s own site. A file with a wrong signature is deleted and never run.'], 'Khub drivers page with outdated drivers, installed and available dates'],
    ['fan-control', 'Temperature and fan', 'Take over the fan when your graphics card gets hot', ['See CPU, graphics card, hot spot and video memory temperatures live. Khub keeps 90 days of history and tells you when the PC runs hotter at the same load.', 'Choose quiet, balanced, performance or a fixed fan speed. In every mode the fan goes to full speed at 85 °C.'], 'Khub fan control page with a fan curve and the graphics card temperature'],
    ['game-reports', 'Games', 'Tells you why your game stuttered', ['Close a game and get a report: average FPS, 1% low, stutters and the highest temperatures.', 'It also names what was running at the moment of each stutter, for example “Windows Update was using the disk at 21:43”.'], 'Khub game report with FPS, stutters and what caused them'],
    ['cleanup', 'Cleanup', 'See what fills your drive and clear it', ['Finds temporary files, browser caches and old update downloads. You choose what goes, file by file.', 'It also shows large and duplicate files, the biggest folders and programs. Windows folders are protected.'], 'Khub cleanup page with files that can be removed and their sizes'],
  ],
  allT: 'What is in Khub?', allP: 'All of it is free. There is no paid version.',
  groups: [
    ['System', [['Problem finder', 'Checks hardware, Windows, temperatures and recent crashes, and says in plain words what to do.'], ['System info', 'Board, BIOS, memory and processor, read straight from the BIOS.'], ['Disk health', 'Health percentage from SMART data, temperature, wear and bad sectors.'], ['Drivers', 'Looks for newer versions for every device and installs them.'], ['Temperature history', 'Graphs for a day, a week and a month.']]],
    ['Tests', [['Sensors', 'Temperature, clock, power and load, each explained.'], ['Stress tests', 'Loads CPU, graphics card, RAM, video memory and disks and looks for errors.'], ['Benchmark', 'CPU and graphics scores, compared with your earlier results.'], ['Internet test', 'Speed, delay, jitter and packet loss.'], ['Display tests', 'Dead pixels, UFO motion test, ghosting and gradients.'], ['Input and sound', 'Finds keys that press twice, faulty mouse buttons and broken speakers.']]],
    ['Tools', [['Game overlay', 'FPS, temperatures and graphs over your game. Nothing is added to the game.'], ['Fan control', 'For AMD and NVIDIA graphics cards.'], ['Sound', 'Plays on two devices at once and boosts up to 500%.'], ['Macro', 'Records mouse and keyboard and repeats them.'], ['Auto clicker', 'Up to 500 clicks a second.']]],
    ['Clean and speed', [['Cleanup', 'Files you do not need; every day, week or month if you like.'], ['Speed up', 'Programs that slow the PC and what starts with Windows.'], ['Space usage', 'Walk through folders and see what takes space.'], ['File finder', 'The biggest files and identical copies.'], ['Apps', 'Sort by size and uninstall.']]],
    ['Extras', [['3D case', 'Parts take the colour of their temperature, with RGB lights.'], ['PC card', 'Your parts and level in one picture.'], ['Game reports', 'Made by themselves after each game.'], ['Phone panel', 'Scan a QR code and see FPS and temperatures on your phone.']]],
  ],
  galT: 'Screenshots', galP: 'The data in the pictures is made up.', gal: { '3d-case': '3D case', 'stress-tests': 'Stress tests', sensors: 'Sensors', 'problem-finder': 'Problem finder', 'disk-health': 'Disk health', 'internet-test': 'Internet test', 'phone-panel': 'Phone panel', 'pc-card': 'PC card', sound: 'Sound', 'space-usage': 'Space usage', 'input-tests': 'Input and sound', settings: 'Settings' },
  secT: 'Security and privacy', secP: 'Khub needs no account, shows no ads and does not track you. It goes online only in these cases:',
  secH: ['When?', 'Where?', 'Why?'],
  sec: [['Every 10 minutes while open', 'GitHub', 'Looks for a new version. Can be turned off in Settings.'], ['When you open the Drivers page', 'Microsoft and the maker of your graphics card', 'Looks for new drivers.'], ['When you start the internet test', 'Cloudflare, Google DNS and your router', 'Measures speed and delay.']],
  sec2: [['Open source', 'Read every line on <a href="' + GH + '">GitHub</a>. MIT license.'], ['Why does it ask for administrator rights?', 'Windows requires them to install drivers, measure FPS and read the CPU temperature. If you say no, the rest of Khub still works.'], ['Check your download', 'The SHA-256 of every version is in <a href="' + DL + 'SHA256SUMS.txt">SHA256SUMS.txt</a>. Khub checks it by itself when it updates.'], ['A clean site too', 'This site has no cookies, trackers, forms or JavaScript.']],
  insT: 'Install', ins: ['Download <a href="' + DL + 'Khub-Setup.exe">Khub-Setup.exe</a> and open it.', 'If Windows says it “protected your PC”, choose <b>More info</b> and then <b>Run anyway</b>. Khub does not have a paid signing certificate yet, which is why the warning appears.', 'Start with the <b>To do</b> list on the Overview page.'], insN: 'If you would rather not install it, the single file <a href="' + DL + 'Khub.exe">Khub.exe</a> runs on its own.',
  faqT: 'Questions',
  faq: [
    ['Is Khub free?', 'Yes, all of it. There is no paid version, no ads and no locked feature.'],
    ['Is Khub a virus? Why does Windows warn me?', 'No. Windows shows this for every program that has no paid signing certificate and few downloads so far. The source code is open on GitHub and you can compare the SHA-256 of your file.'],
    ['Is it safe to update drivers?', 'Khub takes drivers only from Microsoft’s and the graphics card makers’ own servers and checks their signatures. It tries to create a restore point first, and tells you if System Protection is off in Windows.'],
    ['Which graphics cards work?', 'AMD, NVIDIA and Intel. Fan control is for AMD Radeon RX 5000 and newer and NVIDIA RTX 30 and newer. AMD was tested on an RX 6750 XT; NVIDIA support is new and has seen little testing.'],
    ['Can I get banned in games?', 'The overlay adds nothing to the game; it reads FPS from Windows’ own measurements. Macros and auto clickers are forbidden in many online games, so do not use those there.'],
    ['Which Windows versions are supported?', '64-bit Windows 10 and Windows 11. Khub is developed on Windows 11.'],
    ['How do I update Khub?', 'Khub tells you when a new version is out. Click the version button at the bottom left.'],
  ],
  endT: 'Try it, remove it if you do not like it', foot: [['Source code', GH], ['Release notes', GH + '/releases'], ['Report a problem', GH + '/issues'], ['License (MIT)', GH + '/blob/main/LICENSE']], footP: 'Khub is an independent project. Windows, AMD, NVIDIA and Intel are names of their owners.',
  nfT: 'This page does not exist', nfP: 'The address may have changed or been mistyped.', nfB: 'Back to the start', skip: 'Skip to content',
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const strip = s => s.replace(/<[^>]+>/g, '');
const img = (l, n, alt, o = '') => `<img src="/img/${l}/${n}.webp" width="1600" height="1136" alt="${esc(alt)}" ${o || 'loading="lazy" decoding="async"'}>`;
const clean = s => s || '/';
const abs = (l, id) => BASE + clean((l === 'en' ? '/en' : '') + (id ? '/' + id : ''));
/* id: '' for the home page, otherwise the project */
function head(t, id, title, desc, ld) {
  const meta = title ? `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${abs(t.lang, id)}">
<link rel="alternate" hreflang="tr" href="${abs('tr', id)}"><link rel="alternate" hreflang="en" href="${abs('en', id)}"><link rel="alternate" hreflang="x-default" href="${abs('en', id)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="google-site-verification" content="vFsb7puAIoa29sbzz-UjhWCdhtkSgpvbGrwnwEKN01U">
<meta property="og:type" content="website"><meta property="og:site_name" content="Klydo"><meta property="og:url" content="${abs(t.lang, id)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${BASE}/og/${id || 'home'}-${t.lang}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="${t.lang === 'tr' ? 'tr_TR' : 'en_US'}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>
` : `<title>${t.nfT} · Klydo</title><meta name="robots" content="noindex">\n`;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${meta}<meta name="theme-color" content="#0b0d11">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.png" sizes="48x48"><link rel="apple-touch-icon" href="/icon-180.png">
<link rel="stylesheet" href="/style.css">
</head>`;
}
const header = (t, id, nav) => `<a class="skip" href="#main">${t.skip}</a>
<header class="wrap top"><div class="brand"><a href="${clean(t.dir)}">${MARK}Klydo</a>${id ? `<span aria-hidden="true">/</span><b>${PROJECTS.find(p => p.id === id).name}</b>` : ''}</div><nav aria-label="${t.lang === 'tr' ? 'Bölümler' : 'Sections'}">${nav.map(n => `<a href="#${n[0]}">${n[1]}</a>`).join('')}</nav><a class="lang" href="${clean((t.other === 'en' ? '/en' : '') + (id ? '/' + id : ''))}" hreflang="${t.other}" lang="${t.other}" aria-label="${t.otherAria}">${t.otherName}</a></header>`;
const others = (t, id) => `<section class="wrap others"><h2>${HOME[t.lang].others}</h2><div class="two">${PROJECTS.filter(p => p.id !== id).map(p => `<div><h3><a href="${t.dir}/${p.id}">${p.name}</a></h3><p>${p[t.lang].line}</p></div>`).join('')}</div></section>`;
const footer = (t, links, note) => `<footer class="wrap"><p><a href="${clean(t.dir)}">${HOME[t.lang].projects}</a>${links.map(f => `<a href="${f[1]}">${f[0]}</a>`).join('')}</p><p class="small">${note}</p></footer>`;
const person = { '@type': 'Person', '@id': BASE + '/#klydo', name: 'Klydo', url: BASE + '/', sameAs: ['https://github.com/Nova6301'] };
const pic = (p, l, o) => `<img src="/img/${p.pic[l]}.webp" width="${p.size[0]}" height="${p.size[1]}" alt="${esc(p[l].alt)}" ${o || 'loading="lazy" decoding="async"'}>`;
const crumb = (t, p) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Klydo', item: abs(t.lang, '') }, { '@type': 'ListItem', position: 2, name: p.name, item: abs(t.lang, p.id) }] });
const faqLd = list => ({ '@type': 'FAQPage', mainEntity: list.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: strip(f[1]) } })) });

function homePage(t) {
  const h = HOME[t.lang], n = t.lang === 'tr' ? ['projeler', 'hakkimda'] : ['projects', 'about'];
  const ld = [{ '@type': 'WebSite', name: 'Klydo', url: BASE + '/', inLanguage: ['tr', 'en'], publisher: { '@id': person['@id'] } }, person,
    { '@type': 'ItemList', itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: abs(t.lang, p.id) })) }];
  return head(t, '', h.title, h.desc, ld) + `
<body>
${header(t, '', [[n[0], h.projects], [n[1], h.aboutNav]])}
<main id="main">
<section class="wrap hero"><h1>${h.h1}</h1><p class="lead">${h.lead}</p></section>
<section class="wrap work" id="${n[0]}" aria-label="${h.projects}">${PROJECTS.map((p, i) => `<article class="p-${p.id}"><a class="shot" href="${t.dir}/${p.id}" tabindex="-1" aria-hidden="true">${pic(p, t.lang, i ? '' : 'fetchpriority="high"')}</a><div class="cap"><div><h2><a href="${t.dir}/${p.id}">${p.name}</a></h2><p class="small">${p[t.lang].kind}</p></div><div><h3>${p[t.lang].line}</h3><p>${p[t.lang].text}</p></div><p class="cta"><a class="btn" href="${p.href}">${p[t.lang].go}</a><a class="alt" href="${t.dir}/${p.id}" aria-label="${p.name}: ${h.more}">${h.more}</a></p></div></article>`).join('\n')}</section>
<section class="wrap ins about" id="${n[1]}"><h2>${h.aboutT}</h2><div>${h.about.map(x => `<p>${x}</p>`).join('')}</div></section>
</main>
${footer(t, [['GitHub', 'https://github.com/Nova6301']], h.foot)}
</body>
</html>
`;
}
function projectPage(t, p) {
  const x = p[t.lang], n = t.lang === 'tr' ? ['ozellikler', 'sorular'] : ['features', 'questions'];
  const app = { '@type': p.type, name: p.name, url: abs(t.lang, p.id), description: x.desc, image: BASE + '/img/' + p.pic[t.lang] + '.webp', author: { '@id': person['@id'] } };
  if (p.type === 'SoftwareSourceCode') Object.assign(app, { codeRepository: p.repo, programmingLanguage: 'Python', license: p.repo + '/blob/main/LICENSE' });
  else Object.assign(app, { applicationCategory: p.cat, operatingSystem: p.os, sameAs: p.href, offers: { '@type': 'Offer', price: '0', priceCurrency: t.lang === 'tr' ? 'TRY' : 'USD' } });
  return head(t, p.id, x.title, x.desc, [person, app, crumb(t, p), faqLd(x.notes)]) + `
<body>
${header(t, p.id, [[n[0], t.nav[0][1]], [n[1], t.nav[3][1]]])}
<main id="main">
<section class="wrap hero"><h1>${x.line}</h1><div><p class="lead">${x.text}</p><p class="cta"><a class="btn" href="${p.href}">${x.go}</a>${p.repo === p.href ? '' : `<a class="alt" href="${p.repo}">${x.repoName}</a>`}</p><p class="small">${x.sub}</p></div></section>
<section class="wrap big">${pic(p, t.lang, 'fetchpriority="high"')}</section>
<section class="wrap feats" id="${n[0]}">${x.groups.map(g => `<div><h2>${g[0]}</h2><ul>${g[1].map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</section>
${p.install ? `<section class="wrap ins"><h2>${x.installT}</h2><div><pre tabindex="0"><code>${p.install}</code></pre><p>${x.installP}</p></div></section>` : ''}
<section class="wrap faq" id="${n[1]}"><h2>${t.faqT}</h2><div>${x.notes.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></section>
${others(t, p.id)}
</main>
${footer(t, [[x.repoName, p.repo]], HOME[t.lang].foot)}
</body>
</html>
`;
}
const buttons = t => `<p class="cta"><a class="btn" href="${DL}Khub-Setup.exe">${t.get}</a><a class="alt" href="${DL}Khub.exe">${t.portable}</a></p><p class="small">${t.getSub}</p>`;
function khubPage(t) {
  const id = t.nav.map(n => n[0]), khub = PROJECTS[0];
  const ld = [person, { '@type': 'SoftwareApplication', name: 'Khub', url: abs(t.lang, 'khub'), description: t.desc, author: { '@id': person['@id'] }, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows 10, Windows 11', downloadUrl: DL + 'Khub-Setup.exe', softwareHelp: GH, license: GH + '/blob/main/LICENSE', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: t.lang === 'tr' ? 'TRY' : 'USD' }, image: BASE + '/og/khub-' + t.lang + '.png', screenshot: BASE + '/img/' + t.lang + '/theme-classic.webp', featureList: t.groups.map(g => g[1].map(x => x[0]).join(', ')).join(', ') }, crumb(t, khub), faqLd(t.faq)];
  return head(t, 'khub', t.title, t.desc, ld) + `
<body>
${header(t, 'khub', t.nav)}
<main id="main">
<section class="wrap hero"><h1>${t.h1}</h1><div><p class="lead">${t.lead}</p>${buttons(t)}</div></section>
<section class="wrap show"><fieldset><legend>${t.pick}</legend>${THEMES.map((k, i) => `<label class="sw sw-${k}"><input type="radio" name="theme" id="t-${k}" autocomplete="off"${i ? '' : ' checked'}><i aria-hidden="true"></i>${t.themes[i]}</label>`).join('')}</fieldset>
<div class="shots">${THEMES.map((k, i) => img(t.lang, 'theme-' + k, t.shotAlt + t.themes[i], `class="s-${k}"` + (i ? ' loading="lazy"' : ' fetchpriority="high"'))).join('')}</div></section>
<section class="wrap stories" id="${id[0]}">${t.stories.map(s => `<article><div><h2>${s[2]}</h2>${s[3].map(p => `<p>${p}</p>`).join('')}</div>${img(t.lang, s[0], s[4])}</article>`).join('\n')}</section>
<section class="band"><div class="wrap"><h2>${t.allT}</h2><p class="lead">${t.allP}</p><div class="groups">${t.groups.map(g => `<div><h3>${g[0]}</h3><dl>${g[1].map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl></div>`).join('\n')}</div></div></section>
<section class="gal"><div class="wrap"><h2>${t.galT}</h2><p class="small">${t.galP}</p></div><div class="strip" tabindex="0" role="region" aria-label="${t.galT}">${Object.keys(t.gal).map(k => `<figure>${img(t.lang, k, 'Khub: ' + t.gal[k])}<figcaption>${t.gal[k]}</figcaption></figure>`).join('')}</div></section>
<section class="wrap sec" id="${id[1]}"><h2>${t.secT}</h2><p class="lead">${t.secP}</p><table><thead><tr>${t.secH.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.sec.map(r => `<tr>${r.map((c, i) => `<td data-h="${t.secH[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="two">${t.sec2.map(s => `<div><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('')}</div></section>
<section class="wrap ins" id="${id[2]}"><h2>${t.insT}</h2><div><ol>${t.ins.map(s => `<li>${s}</li>`).join('')}</ol><p>${t.insN}</p></div></section>
<section class="wrap faq" id="${id[3]}"><h2>${t.faqT}</h2><div>${t.faq.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></section>
<section class="band end"><div class="wrap"><h2>${t.endT}</h2>${buttons(t)}</div></section>
${others(t, 'khub')}
</main>
${footer(t, t.foot, t.footP)}
</body>
</html>
`;
}
const put = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
for (const t of [tr, en]) {
  const d = t.dir.slice(1);
  put(path.join(d, 'index.html'), homePage(t));
  for (const p of PROJECTS) put(path.join(d, p.id + '.html'), p.own ? khubPage(t) : projectPage(t, p));
}
put('404.html', head(tr) + `\n<body><main class="wrap nf">${MARK}<h1>${tr.nfT}</h1><p class="lead">${tr.nfP}</p><p class="cta"><a class="btn" href="/">${tr.nfB}</a></p><p lang="en">${en.nfT}. <a href="/en">${en.nfB}</a></p></main></body>\n</html>\n`);
const file = s => s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(' aria-hidden="true"', '');
put('favicon.svg', file(MARK)); put('khub.svg', file(KHUB_LOGO));
put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
const day = new Date().toISOString().slice(0, 10), pages = ['', ...PROJECTS.map(p => p.id)];
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.flatMap(id => ['tr', 'en'].map(l => `<url><loc>${abs(l, id)}</loc><lastmod>${day}</lastmod><xhtml:link rel="alternate" hreflang="tr" href="${abs('tr', id)}"/><xhtml:link rel="alternate" hreflang="en" href="${abs('en', id)}"/></url>`)).join('\n')}\n</urlset>\n`);
const exp = new Date(); exp.setFullYear(exp.getFullYear() + 1, exp.getMonth(), 1);
put('.well-known/security.txt', `Contact: https://github.com/Nova6301\nExpires: ${exp.toISOString().slice(0, 10)}T00:00:00.000Z\nPreferred-Languages: tr, en\nCanonical: ${BASE}/.well-known/security.txt\n`);
const csp = "default-src 'none'; img-src 'self'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests";
put('vercel.json', JSON.stringify({ $schema: 'https://openapi.vercel.sh/vercel.json', framework: null, buildCommand: null, installCommand: null, outputDirectory: '.', cleanUrls: true, trailingSlash: false,
  headers: [{ source: '/(.*)', headers: [['Content-Security-Policy', csp], ['Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload'], ['X-Content-Type-Options', 'nosniff'], ['X-Frame-Options', 'DENY'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()'], ['Cross-Origin-Opener-Policy', 'same-origin'], ['Cross-Origin-Resource-Policy', 'same-site'], ['Access-Control-Allow-Origin', BASE]].map(h => ({ key: h[0], value: h[1] })) },
    { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] }] }, null, 2) + '\n');
fs.copyFileSync(path.join(__dirname, 'style.css'), path.join(OUT, 'style.css'));
console.log('site written');
