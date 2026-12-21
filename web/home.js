// Words of the home page: the greeting, the small programs in the windows and what the ghost answers.
// In "talk" the first part is a pattern the message is compared with, the second part is the answer.
exports.LIVE = {
  tr: {
    title: 'Klydo: ücretsiz programlar ve uygulamalar', lead: 'Program ve uygulama yapıyorum. Rafta üçü duruyor: birine tıkla, hemen burada dene.', who: 'Ben kimim?',
    say: { klydo: 'Selam! Kutulardan birini aç.', khub: 'Fanı hızlandır, güneşe bak.', kcord: 'Bana bir şey yazsana!', 'k-music': 'Bir melodi seç, dans edeyim.' },
    file: 'ben-kimim.txt', close: 'Kapat', all: 'Hepsini gör', demo: 'Deneme, değerler örnek', tunes: 'Örnek melodiler', github: 'GitHub’ım',
    cpu: 'İşlemci', ram: 'Bellek', gpu: 'Ekran kartı', fan: 'Fan hızı', junk: '4,8 GB gereksiz dosya var', left: ' GB kaldı', clean: '4,8 GB yer açıldı', doClean: 'Temizle', again: 'Başa al', dot: ',', pct: '%#',
    room: 'Kcord, #genel', ghost: 'Hayalet', you: 'Sen', write: 'Hayalet’e bir şey yaz', msg: 'Mesaj', play: 'Çal', stop: 'Durdur', songs: ['Gece Sürüşü', 'Sahil', 'Piksel'],
    hello: ['Hoş geldin! Burası Kcord’un küçük bir denemesi.', 'Bana yaz, cevap vereyim. Yazdıkların bu sayfadan çıkmaz.'], chips: ['Kcord ne?', 'Ücretli mi?', 'Klydo kim?'],
    talk: [['khub|temiz|sürücü|sıcak|bilgisayar|kasma', 'Khub bilgisayarının bakımını yapar: sürücü, sıcaklık, temizlik, test. Kutusunu açarsan fanı çevirebilirsin.'], ['müzik|muzik|music|şarkı|sarki|melodi', 'K Music kutusunu aç, bir melodiye bas. Güneş plağa dönüyor.'], ['ses|görüntü|kamera|ekran|konuş', 'Gerçek Kcord’da sesli konuşurken kameranı ve ekranını aynı anda paylaşabilirsin.'], ['ücret|para|kaç|bedava|plus', 'Programlar ücretsiz. Kcord’da isteğe bağlı, ücretli bir Plus var.'], ['kim|klydo|adın', 'Ben Hayalet, Kcord’un maskotuyum. Siteyi ve programları Klydo yaptı.'], ['kcord|discord|bu ne', 'Kcord, arkadaş grupları için sohbet uygulaması. Yazı, ses, görüntü, hepsi tarayıcıda.'], ['^(s\\.?a|selam|merhaba|slm|naber|nbr|hey)', 'Selam! Ne merak ediyorsan yaz, ya da öbür kutuları kurcala.'], ['teşekkür|sağ ?ol|eyvallah|tşk', 'Ne demek, her zaman.'], ['görüşürüz|bay|hoşça', 'Görüşürüz! Gerçek Kcord’da da beklerim.']],
    dunno: 'Onu bilmiyorum, küçük bir deneme botuyum. Khub’ı, Kcord’u ya da müziği sorabilirsin.',
  },
  en: {
    title: 'Klydo: free programs and apps', lead: 'I make programs and apps. Three of them are on the shelf: click one and try it right here.', who: 'Who am I?',
    say: { klydo: 'Hi! Open one of the boxes.', khub: 'Speed up the fan and watch the sun.', kcord: 'Write me something!', 'k-music': 'Pick a tune and I will dance.' },
    file: 'who-am-i.txt', close: 'Close', all: 'See everything', demo: 'Demo with sample values', tunes: 'Sample tunes', github: 'My GitHub',
    cpu: 'CPU', ram: 'Memory', gpu: 'Graphics', fan: 'Fan speed', junk: '4.8 GB of junk files', left: ' GB left', clean: '4.8 GB freed', doClean: 'Clean', again: 'Start over', dot: '.', pct: '#%',
    room: 'Kcord, #general', ghost: 'Ghost', you: 'You', write: 'Write to the ghost', msg: 'Message', play: 'Play', stop: 'Stop', songs: ['Night Drive', 'Seaside', 'Pixel'],
    hello: ['Welcome! This is a small demo of Kcord.', 'Write to me and I will answer. Your words never leave this page.'], chips: ['What is Kcord?', 'Is it paid?', 'Who is Klydo?'],
    talk: [['khub|clean|driver|temperature|computer|\\bpc\\b', 'Khub takes care of your PC: drivers, temperature, cleanup, tests. Open its box and play with the fan.'], ['music|song|tune', 'Open the K Music box and press a tune. The sun turns into a record.'], ['voice|video|camera|screen|talk', 'In the real Kcord you can share your camera and your screen at the same time while you talk.'], ['paid|cost|money|free|plus|price', 'The programs are free. Kcord has an optional paid Plus.'], ['who|klydo|your name', 'I am Ghost, the mascot of Kcord. Klydo made this site and the programs.'], ['kcord|discord|what is this', 'Kcord is a chat app for friend groups. Text, voice and video, all in the browser.'], ['^(hi|hello|hey|yo|sup)\\b', 'Hi! Ask me anything, or open the other boxes.'], ['thank|thx', 'You are welcome.'], ['bye|see you', 'See you! Come and visit the real Kcord too.']],
    dunno: 'I do not know that one, I am only a small demo bot. Ask me about Khub, Kcord or the music.',
  },
};
