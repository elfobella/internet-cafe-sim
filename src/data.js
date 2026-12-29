// Oyunun bütün sayısal içeriği burada: denge ayarı yapmak için yalnızca bu dosyayı değiştir.

export const HOUR_SEC = 11;      // 1 oyun saati kaç gerçek saniye (bir gün yaklaşık 2,5 dakika)
export const OPEN_HOUR = 10;
export const CLOSE_HOUR = 24;
export const LAST_ENTRY = 23;
export const PLAYER_SPEED = 4.3; // m/sn
export const COMBO_T = 6;        // kombo kaç saniye bekler (uzadıkça kısalır)
export const FEVER_T = 12;       // Çılgın Saat kaç saniye sürer
export const QUEUE_T = 25;       // sırada bekleme sabrı (sn)
export const ORDER_T = 22;       // sipariş sabrı (sn)

const T = (name, price, stat, watt = 0) => ({ name, price, stat, watt });

// stat: cpu/gpu = göreli güç, ram = GB, disk = yükleme hızı, cooler = soğutma, diğerleri = konfor (0-1)
export const PARTS = {
  gpu: { label: 'Ekran kartı', group: 'ic', desc: 'FPS’i en çok bu belirler.', tiers: [
    T('GX 710', 0, 1, 30), T('GX 1050', 500, 1.7, 75), T('GX 2060', 1300, 2.8, 160), T('RTZ 4070', 3200, 4.4, 220), T('RTZ 5090 Ti', 7500, 7, 450)] },
  cpu: { label: 'İşlemci', group: 'ic', desc: 'Zayıf kalırsa ekran kartını da yavaşlatır.', tiers: [
    T('Pentik G4', 0, 1, 65), T('Core-X 3', 350, 1.7, 65), T('Ryzor 5', 900, 2.8, 95), T('Ryzor 7 X3', 2200, 4.4, 120), T('Core-X 9 Ultra', 5200, 7, 170)] },
  ram: { label: 'RAM', group: 'ic', desc: 'Oyunun istediğinden azsa oyun takılır.', tiers: [
    T('4 GB DDR3', 0, 4, 4), T('8 GB DDR4', 180, 8, 5), T('16 GB DDR4', 450, 16, 8), T('32 GB DDR5', 1100, 32, 10), T('64 GB DDR5 RGB', 2400, 64, 14)] },
  disk: { label: 'Disk', group: 'ic', desc: 'Hızlı açılış ve daha az virüs.', tiers: [
    T('HDD 320 GB', 0, .1, 8), T('SATA SSD 240 GB', 200, .45, 3), T('NVMe 500 GB', 480, .7, 5), T('NVMe Gen4 1 TB', 1000, .88, 6), T('NVMe Gen5 2 TB', 2100, 1, 8)] },
  cooler: { label: 'Soğutma', group: 'ic', desc: 'Aşırı ısınıp kapanmayı önler.', tiers: [
    T('Stok fan', 0, .1, 3), T('Tek kule', 150, .4, 4), T('Çift kule', 400, .65, 6), T('240 mm sıvı', 950, .85, 10), T('360 mm RGB sıvı', 2000, 1, 14)] },
  monitor: { label: 'Monitör', group: 'dis', desc: 'Yüksek Hz olmadan yüksek FPS görünmez.', tiers: [
    T('17" tüplü 60 Hz', 0, .08, 80), T('22" 75 Hz', 400, .35, 25), T('24" 144 Hz', 1000, .62, 30), T('27" kavisli 240 Hz', 2400, .84, 45), T('34" ultra geniş 360 Hz', 5500, 1, 60)] },
  keyboard: { label: 'Klavye', group: 'dis', desc: 'Oyuncular mekanik ister.', tiers: [
    T('Sarı membran', 0, .08), T('Ofis klavyesi', 120, .35), T('Mekanik TKL', 350, .62), T('RGB mekanik', 850, .84), T('Manyetik %60 Pro', 1800, 1)] },
  mouse: { label: 'Mouse', group: 'dis', desc: 'Nişan almak buna bakar.', tiers: [
    T('Toplu mouse', 0, .08), T('Optik mouse', 90, .35), T('Oyuncu mouse’u', 280, .62), T('Ultra hafif', 700, .84), T('Kablosuz Pro 8K', 1500, 1)] },
  headset: { label: 'Kulaklık', group: 'dis', desc: 'Kafe gürültüsünü keser.', tiers: [
    T('Bantlı kulaklık', 0, .08), T('Basit kulaklık', 100, .35), T('Stereo oyuncu', 300, .62), T('7.1 surround', 750, .84), T('ANC stüdyo', 1600, 1)] },
  chair: { label: 'Koltuk', group: 'dis', desc: 'Rahat koltuk uzun oturtur.', tiers: [
    T('Plastik sandalye', 0, .05), T('Ofis koltuğu', 200, .35), T('Oyuncu koltuğu', 550, .62), T('Premium oyuncu', 1300, .84), T('Ergonomik Pro', 2800, 1)] },
};
export const PART_KEYS = Object.keys(PARTS);
export const TIER_LEVEL = [1, 1, 3, 6, 9];
export const MONITOR_HZ = [60, 75, 144, 240, 360];
export const TIER_NAMES = ['Hurda', 'Giriş', 'Oyuncu', 'Üst seviye', 'Efsane'];
export const REFUND = .35;

// need: cpu, gpu gücü (60 FPS için), ram GB
export const GAMES = {
  okey:   { name: 'Okey 101', cpu: .5, gpu: .4, ram: 2, cell: 0 },
  sosyal: { name: 'Video ve sohbet', cpu: .6, gpu: .4, ram: 4, cell: 1 },
  blok:   { name: 'Blok Dünya', cpu: .8, gpu: .7, ram: 4, cell: 2 },
  lig:    { name: 'Lig Destanı', cpu: .9, gpu: .9, ram: 4, cell: 3 },
  kontra: { name: 'Kontra Vuruş', cpu: 1.3, gpu: 1.1, ram: 8, cell: 4 },
  futbol: { name: 'Futbol 27', cpu: 1.4, gpu: 1.7, ram: 8, cell: 5 },
  soygun: { name: 'Büyük Soygun', cpu: 2.2, gpu: 2.8, ram: 16, cell: 6 },
  neon:   { name: 'Neon Kent 2099', cpu: 3.2, gpu: 4.4, ram: 16, cell: 7 },
};

// fps: beklenen, gear: beklenen ekipman seviyesi, mess: kirletme, pay: ücret toleransı, w: ağırlık, lvl: hangi kafe seviyesinden sonra gelir
export const CUSTOMERS = {
  ogrenci: { name: 'Öğrenci', games: ['lig', 'blok', 'kontra'], fps: 50, gear: .12, mess: .55, pay: .9, dur: [1, 2.2], w: 5, lvl: 1 },
  amca:    { name: 'Okeyci amca', games: ['okey', 'sosyal'], fps: 30, gear: .06, mess: .4, pay: 1, dur: [1.2, 2.6], w: 3, lvl: 1 },
  cocuk:   { name: 'Afacan', games: ['blok', 'futbol'], fps: 40, gear: .08, mess: 1, pay: .8, dur: [.8, 1.6], w: 3, lvl: 1 },
  ofis:    { name: 'Ofis çalışanı', games: ['sosyal', 'okey'], fps: 30, gear: .3, mess: .2, pay: 1.2, dur: [.7, 1.5], w: 2, lvl: 2 },
  oyuncu:  { name: 'Oyuncu', games: ['kontra', 'futbol', 'lig', 'soygun'], fps: 90, gear: .45, mess: .5, pay: 1.2, dur: [1.6, 3.2], w: 4, lvl: 3 },
  nine:    { name: 'Oyuncu nine', games: ['lig', 'blok'], fps: 55, gear: .35, mess: .15, pay: 1.35, dur: [1.4, 2.8], w: 1.6, lvl: 4 },
  turist:  { name: 'Turist', games: ['sosyal', 'futbol'], fps: 35, gear: .25, mess: .3, pay: 1.9, dur: [.6, 1.3], w: 1.6, lvl: 5 },
  yayinci: { name: 'Yayıncı', games: ['soygun', 'neon'], fps: 75, gear: .7, mess: .35, pay: 1.6, dur: [1.8, 3.4], w: 2, lvl: 6 },
  espor:   { name: 'E-sporcu', games: ['kontra', 'lig'], fps: 200, gear: .78, mess: .2, pay: 1.7, dur: [2, 3.6], w: 2, lvl: 8 },
};

// Olay kahramanları: kendi başlarına gelmezler, src/events.js çağırır
export const GUESTS = {
  memur:   { name: 'Denetim memuru' },
  hirsiz:  { name: 'Hırsız' },
  anne:    { name: 'Kızgın anne' },
  hacker:  { name: 'Hacker' },
  uzayli:  { name: 'Uzaylı', games: ['neon'], fps: 30, gear: .1, mess: 0, pay: 3, dur: [1.1, 1.3] },
  unlu:    { name: 'Ünlü yayıncı', games: ['neon', 'soygun'], fps: 50, gear: .3, mess: .2, pay: 2, dur: [3, 3] },
  dayi:    { name: 'Zengin dayı' },
  rakip:   { name: 'Meydan okuyan' },
  kurye:   { name: 'Kurye' },
};
export const who = type => CUSTOMERS[type] || GUESTS[type] || { name: 'Müşteri' };

export const EQUIP = {
  semaver:  { name: 'Semaver', price: 0, lvl: 1, desc: 'Çay demler.' },
  dolap:    { name: 'İçecek dolabı', price: 650, lvl: 2, desc: 'Kola ve enerji içeceği satarsın.' },
  tost:     { name: 'Tost makinesi', price: 1100, lvl: 3, desc: 'Kaşarlı tost ve cips satarsın.' },
  kahve:    { name: 'Espresso makinesi', price: 2200, lvl: 5, desc: 'Ofisçiler ve yayıncılar bayılır.' },
  izgara:   { name: 'Hamburger ızgarası', price: 4500, lvl: 7, desc: 'En kârlı sipariş.' },
};
export const FOOD = {
  cay:    { name: 'Çay', equip: 'semaver', cost: 3, sell: 12, prep: .7, trash: .15 },
  kola:   { name: 'Kola', equip: 'dolap', cost: 10, sell: 28, prep: .4, trash: .5 },
  enerji: { name: 'Enerji içeceği', equip: 'dolap', cost: 18, sell: 45, prep: .4, trash: .5 },
  tost:   { name: 'Kaşarlı tost', equip: 'tost', cost: 18, sell: 55, prep: 1.4, trash: .5 },
  cips:   { name: 'Cips', equip: 'tost', cost: 9, sell: 26, prep: .4, trash: .8 },
  kahve:  { name: 'Latte', equip: 'kahve', cost: 16, sell: 65, prep: 1.2, trash: .3 },
  burger: { name: 'Hamburger', equip: 'izgara', cost: 38, sell: 120, prep: 1.8, trash: .8 },
};

export const LOOKS = {
  floor: { label: 'Zemin', items: {
    eski:   { name: 'Çatlak karo', price: 0, amb: 0, lvl: 1 },
    lamine: { name: 'Meşe laminat', price: 450, amb: 3, lvl: 1 },
    dama:   { name: 'Damalı karo', price: 700, amb: 4, lvl: 2 },
    hali:   { name: 'Petek halı', price: 1400, amb: 6, lvl: 4 },
    mermer: { name: 'İtalyan mermeri', price: 3600, amb: 9, lvl: 6 },
    neon:   { name: 'Neon ızgara', price: 7500, amb: 13, lvl: 8 } } },
  wall: { label: 'Duvar', items: {
    eski:   { name: 'Dökülen sıva', price: 0, amb: 0, lvl: 1 },
    krem:   { name: 'Krem boya', price: 350, amb: 3, lvl: 1 },
    tugla:  { name: 'Tuğla', price: 800, amb: 4, lvl: 2 },
    petrol: { name: 'Petrol şeritli', price: 1500, amb: 6, lvl: 4 },
    akustik:{ name: 'Akustik panel', price: 3400, amb: 9, lvl: 6 },
    devre:  { name: 'Işıklı devre', price: 7000, amb: 13, lvl: 8 } } },
  desk: { label: 'Masalar', items: {
    eski:   { name: 'Sunta masa', price: 0, amb: 0, lvl: 1 },
    beyaz:  { name: 'Beyaz masa', price: 600, amb: 3, lvl: 2 },
    karbon: { name: 'Karbon oyuncu masası', price: 1800, amb: 6, lvl: 4 },
    led:    { name: 'LED kenarlı masa', price: 5200, amb: 10, lvl: 7 } } },
  light: { label: 'Aydınlatma', items: {
    floresan: { name: 'Titrek floresan', price: 0, amb: 0, lvl: 1 },
    sicak:  { name: 'Sarkıt lambalar', price: 500, amb: 3, lvl: 2 },
    serit:  { name: 'LED şerit', price: 1600, amb: 6, lvl: 4 },
    rgb:    { name: 'RGB tavan ızgarası', price: 5000, amb: 10, lvl: 7 } } },
  place: { label: 'Semt', items: {
    mahalle: { name: 'Mahalle arası', price: 0, amb: 0, lvl: 1 },
    sahil:  { name: 'Sahil kasabası', price: 3500, amb: 5, lvl: 4 },
    kis:    { name: 'Karlı köy', price: 9000, amb: 8, lvl: 6 },
    gece:   { name: 'Neon şehir', price: 22000, amb: 12, lvl: 8 },
    uzay:   { name: 'Ay üssü', price: 60000, amb: 18, lvl: 10 } } },
};

export const DECOR = {
  bitki:   { name: 'Saksı bitkileri', price: 180, amb: 2, lvl: 1, desc: 'Dört köşeye yeşillik.' },
  poster:  { name: 'Oyun posterleri', price: 250, amb: 2, lvl: 1, desc: 'Çıplak duvarları kapatır.' },
  cop:     { name: 'Çöp kutuları', price: 220, amb: 1, lvl: 1, desc: 'Yere atılan çöpü %35 azaltır.' },
  sebil:   { name: 'Su sebili', price: 400, amb: 2, lvl: 2, desc: 'Müşteriler daha sabırlı olur.' },
  tv:      { name: 'Maç ekranı', price: 900, amb: 4, lvl: 3, desc: 'Sıradakiler sıkılmaz, sabır artar.' },
  neon:    { name: 'Neon yazı', price: 1200, amb: 5, lvl: 4, desc: 'Arka duvarda kafenin adı parlar.' },
  atari:   { name: 'Atari makinesi', price: 1200, amb: 5, lvl: 3, desc: 'Üstüne dokun, Kedi Koşusu oyna. Her sabah da para bırakır.' },
  kupa:    { name: 'Kupa vitrini', price: 3000, amb: 6, lvl: 7, desc: 'E-sporcular daha sık gelir.' },
  akvaryum:{ name: 'Akvaryum', price: 5200, amb: 8, lvl: 8, desc: 'Işıl ışıl, görenin aklı kalır.' },
};

export const INFRA = {
  net: { name: 'İnternet', tiers: [
    { name: '16 Mbps ADSL', price: 0, lvl: 1, desc: 'Akşamları ping fırlar.' },
    { name: '100 Mbps VDSL', price: 600, lvl: 2, desc: 'Online oyunlar düzelir.' },
    { name: '1 Gbps fiber', price: 2400, lvl: 4, desc: 'Kesinti yarıya iner.' },
    { name: '10 Gbps yedekli', price: 8000, lvl: 7, desc: 'Kesinti yok, ping 5.' }] },
  ac: { name: 'Klima', tiers: [
    { name: 'Vantilatör', price: 0, lvl: 1, desc: 'Bilgisayarlar çabuk ısınır.' },
    { name: 'Duvar tipi klima', price: 900, lvl: 2, desc: 'Arızalar %25 azalır.' },
    { name: 'Salon tipi klima', price: 3200, lvl: 5, desc: 'Arızalar %50 azalır.' }] },
  jenerator: { name: 'Elektrik', tiers: [
    { name: 'Eski sigorta', price: 0, lvl: 1, desc: 'Elektrik gidince herkes kalkar.' },
    { name: 'Jeneratör', price: 1800, lvl: 3, desc: 'Kesintileri fark etmezsin.' }] },
  robot: { name: 'Robot süpürge', tiers: [
    { name: 'Yok', price: 0, lvl: 1, desc: 'Bütün yerler sana bakar.' },
    { name: 'Robot süpürge', price: 900, lvl: 3, desc: 'Yerleri kendi kendine süpürür. Kedi üstüne biner.' },
    { name: 'Turbo robot', price: 3600, lvl: 6, desc: 'İki kat hızlı, yerdeki paraları da toplar.' }] },
  guvenlik: { name: 'Güvenlik', tiers: [
    { name: 'Yok', price: 0, lvl: 1, desc: 'Hırsız ve kaçak müşteri gelebilir.' },
    { name: 'Kamera', price: 700, lvl: 2, desc: 'Hırsız yavaşlar, kaçak azalır.' },
    { name: 'Kamera ve alarmlı kapı', price: 2600, lvl: 5, desc: 'Kimse borcunu ödemeden çıkamaz.' }] },
};

export const STAFF = {
  kasiyer:   { name: 'Kasiyer', hire: 900, wage: 110, lvl: 2, desc: 'Sıradakilere masa açar.' },
  temizlikci:{ name: 'Temizlikçi', hire: 800, wage: 100, lvl: 2, desc: 'Çöpleri ve masaları temizler.' },
  garson:    { name: 'Garson', hire: 1300, wage: 130, lvl: 4, desc: 'Siparişleri götürür.' },
  teknisyen: { name: 'Teknisyen', hire: 1800, wage: 170, lvl: 5, desc: 'Bozulan bilgisayarları onarır.' },
};
export const STAFF_MAX = 3;
export const staffUpCost = (key, lv) => Math.round(STAFF[key].hire * (lv + .4) / 10) * 10;

export const SKILLS = {
  hiz:     { name: 'Koşu ayakkabısı', desc: 'Daha hızlı yürürsün.', base: 250 },
  temizlik:{ name: 'Profesyonel paspas', desc: 'Daha hızlı temizlersin.', base: 200 },
  tamir:   { name: 'Tamir çantası', desc: 'Daha hızlı ve ucuza onarırsın.', base: 300 },
  dil:     { name: 'Esnaf dili', desc: 'Bahşişler artar.', base: 350 },
  tepsi:   { name: 'Büyük tepsi', desc: 'Tek seferde daha çok sipariş taşırsın.', base: 300 },
  miknatis:{ name: 'Para mıknatısı', desc: 'Bahşişler uzaktan sana uçar.', base: 200 },
};
export const SKILL_MAX = 5;
export const skillCost = (key, lv) => Math.round(SKILLS[key].base * Math.pow(1.9, lv) / 10) * 10;

// Genişleme: oda sınırları (sağ ve ön duvar sabit, sol ve arka büyür)
export const STAGES = [
  { name: 'Mahalle dükkânı', price: 0, lvl: 1, xMin: -4, zMin: -9.6 },
  { name: 'Arka depo dahil', price: 6000, lvl: 4, xMin: -4, zMin: -14 },
  { name: 'Yan dükkân dahil', price: 26000, lvl: 7, xMin: -8.6, zMin: -14 },
];
export const X_MAX = 4;

// Masa yuvaları: satır z, sütun x
const rows = [-4.3, -6.5, -8.7, -10.9, -13.1];
export const DESKS = [];
for (const [r, z] of rows.entries()) {
  const xs = r === 0 ? [-3.2, -1.7] : [-3.2, -1.7, 1.35, 2.85];
  for (const x of xs) DESKS.push({ x, z, stage: r < 3 ? 0 : 1 });
}
for (const z of rows) for (const x of [-7.8, -6.3]) DESKS.push({ x, z, stage: 2 });
DESKS.sort((a, b) => a.stage - b.stage);

export const pcCost = owned => Math.round((700 + 110 * owned) / 50) * 50;

export const LEVEL_XP = lv => Math.round(65 * Math.pow(lv, 1.95));

// day: ilk görüleceği gün, from/to: hangi saatler arasında çıkar, T: kaç saniye sürer
export const EVENTS = {
  kedi:     { name: 'Kapıda bir kedi var', text: 'İçeri girdi. Dokun, sev.', day: 99, icon: 'cat' },
  okul:     { name: 'Okul dağıldı!', text: 'Kapıda öğrenci kuyruğu var.', day: 1, from: 15, to: 16.5, T: 15, icon: 'person:ogrenci' },
  konvoy:   { name: 'Düğün konvoyu!', text: 'Dışarı koş, saçılan paraları topla.', day: 1, from: 12.5, to: 20, T: 15, icon: 'icon:davul' },
  fare:     { name: 'Dükkânda fare var!', text: 'Fareye dokun, yakala.', day: 2, from: 12, to: 21, T: 26, icon: 'icon:fare' },
  elektrik: { name: 'Elektrik gitti!', text: 'Sigortaya koş, yoksa herkes kalkacak.', day: 2, from: 17, to: 22, icon: 'icon:sigorta' },
  anne:     { name: 'Kızgın anne geliyor!', text: 'Çocuğu sakla ya da annesine söyle.', day: 3, from: 13, to: 21, icon: 'person:anne' },
  hirsiz:   { name: 'Hırsız içeride!', text: 'Maskeliye dokun, kapıdan çıkmadan yakala.', day: 3, from: 13, to: 22, icon: 'person:hirsiz' },
  internet: { name: 'İnternet gitti!', text: 'Modeme koş, kabloları tak.', day: 3, from: 12, to: 21, icon: 'infra:net' },
  dayi:     { name: 'Çaylar dayıdan!', text: 'Herkese çay dağıt, dayı üç katını öder.', day: 3, from: 14, to: 21, T: 32, icon: 'person:dayi' },
  denetim:  { name: 'Belediye denetimi', text: 'Memur geliyor. Temizlik %70 üstü olsun.', day: 4, from: 12, to: 18, icon: 'person:memur' },
  duello:   { name: 'Meydan okuma!', text: 'Biri seninle 1’e 1 atmak istiyor.', day: 4, from: 13, to: 21, T: 24, icon: 'person:rakip' },
  hacker:   { name: 'Sistem hacklendi!', text: 'Kasa boşalıyor. Hacker’ı bul, üstüne dokun.', day: 5, from: 13, to: 22, T: 26, icon: 'person:hacker' },
  unlu:     { name: 'Ünlü yayıncı geldi!', text: 'Canlı yayında. İsteklerini hemen karşıla.', day: 5, from: 13, to: 19, icon: 'person:unlu' },
  ufo:      { name: 'Gökten bir şey iniyor', text: 'Uzaylı müşteri çay istiyor.', day: 4, from: 19, to: 21, icon: 'icon:ufo' },
};

export const COMMENTS = {
  fps: ['Oyun slayt gösterisi gibiydi.', 'FPS yok, sabır var.', 'Kasıyor abi bu bilgisayar.'],
  gear: ['Mouse elimde kaldı.', 'Klavyede W tuşu yok.', 'Bu ekipmanla rank atılmaz.'],
  dirt: ['Yerler yapış yapış.', 'Masada geçen haftanın bardağı vardı.', 'Temizlik sıfır.'],
  wait: ['Çok bekledim.', 'Sırada kök saldım.'],
  price: ['Fiyatlar uçmuş.', 'Bu paraya konsol alırım.'],
  net: ['Ping 300, teşekkürler.', 'İnternet kağnı gibi.'],
  look: ['Dükkân biraz bakımsız.', 'İçerisi iç karartıyor.'],
  broken: ['Tam maçta kapandı!', 'Bilgisayar bozuldu, kimse bakmadı.'],
  good: ['Fena değil, yine gelirim.', 'Fiyatına göre iyi.', 'Çayı güzel.'],
  great: ['Mahallenin en iyisi!', 'Yağ gibi akıyor.', 'Arkadaşları da getireceğim.', 'Koltuktan kalkamadım.'],
};

// Müşterilerin baloncukta söyledikleri
export const TALK = {
  queue: ['Usta bir masa açsana', 'Boş yer var mı?', 'Sıra bende!', 'Yarım saat girip çıkacağım', 'Arkadaşlar bekliyor'],
  wait: ['Kök saldım burada', 'Daha çok var mı?', 'Yan dükkâna mı gitsem', 'Ağaç oldum'],
  good: ['Yağ gibi akıyor!', 'Bu nasıl FPS böyle', 'Koltuk uçak koltuğu gibi', 'Buradan çıkmam'],
  lag: ['Kasıyor yaa', 'Slayt izliyorum', 'Mouse nereye ben nereye', 'Tuş basmıyor!'],
  play: ['Arkamı kolla!', 'Rush at rush!', 'Ping kaç?', 'Son el, vallahi son', 'Taş geldi taş!', 'Lagdan öldüm', 'Hile var hile!', 'İyi oyundu'],
  dirt: ['Bu yerler yapışıyor', 'Koku nereden geliyor?'],
  fault: ['Usta bu dondu!', 'Kapandı bu!', 'Ekran mavi oldu'],
  dark: ['Kaydetmemiştim!', 'Karanlıkta kaldık', 'Tam boss ölüyordu!'],
  net: ['Bağlantı koptu!', 'Ping 999', 'Ranktan düştüm!'],
  fever: ['Oooooo!', 'Kopuyoruz!', 'Dükkân yıkılıyor!', 'Aç sesi aç!'],
  cat: ['Kedi klavyeye oturdu', 'asdfghjkl', 'Oyuna kedi katıldı'],
  bye: ['Eyvallah usta', 'Yarın yine geliriz', 'Eline sağlık'],
  mom: ['Annem duymasın!', 'Beni görmedin usta!'],
};

// Sıralı görevler. hint: sahnede okla gösterilecek hedef, tab: dokununca açılacak sayfa.
export const QUESTS = [
  { text: 'Sıradaki müşteriye dokun, masa aç', n: 1, stat: 'served', reward: 60, hint: 'front' },
  { text: 'Yerdeki 3 pisliği temizle', n: 3, stat: 'cleaned', reward: 80, hint: 'dirt' },
  { text: 'Yere düşen 3 bahşişi topla', n: 3, stat: 'coins', reward: 80, hint: 'coin' },
  { text: 'Bir bilgisayar parçası yükselt', n: 1, stat: 'upgrades', reward: 150, hint: 'pc', tab: 'pc' },
  { text: '2 siparişi masaya götür', n: 2, stat: 'delivered', reward: 120, hint: 'order' },
  { text: 'İşleri peş peşe yap: 5’li kombo', n: 5, stat: 'bestCombo', reward: 150 },
  { text: 'Kediyi sev', n: 1, stat: 'pets', reward: 100, hint: 'cat' },
  { text: 'Yeni bir bilgisayar kur', n: 4, stat: 'pcs', reward: 250, hint: 'slot', tab: 'pc' },
  { text: 'Dükkânın posterini kendin çiz', n: 1, stat: 'art', reward: 250, act: 'art' },
  { text: 'Barı doldur, Çılgın Saat’i başlat', n: 1, stat: 'fever', reward: 250 },
  { text: 'Tezgâhta çalan telefonu aç', n: 1, stat: 'calls', reward: 200, hint: 'phone' },
  { text: 'Duvar ya da zemini yenile', n: 1, stat: 'looks', reward: 250, tab: 'kafe' },
  { text: 'Bir müdavimin derdini dinle', n: 1, stat: 'talks', reward: 250, hint: 'friend' },
  { text: 'Oynayan 3 müşteriye gaz ver', n: 3, stat: 'cheers', reward: 250 },
  { text: 'Bozulan 2 bilgisayarı onar', n: 2, stat: 'repaired', reward: 300, hint: 'fault' },
  { text: 'İlk çalışanını işe al', n: 1, stat: 'staff', reward: 400, tab: 'ekip' },
  { text: '6 bilgisayara ulaş', n: 6, stat: 'pcs', reward: 500, tab: 'pc' },
  { text: 'Oyuncu seviyesi ekran kartı tak', n: 2, stat: 'bestGpu', reward: 500, tab: 'pc' },
  { text: 'İçecek dolabı al', n: 1, stat: 'dolap', reward: 400, tab: 'mutfak' },
  { text: '15’li kombo yap', n: 15, stat: 'bestCombo', reward: 600 },
  { text: '3 süs eşyası al', n: 3, stat: 'decor', reward: 600, tab: 'kafe' },
  { text: 'Bir müdavimin hikâyesini bitir', n: 1, stat: 'gifts', reward: 900, tab: 'isletme' },
  { text: 'Bir masada parça setini tamamla', n: 1, stat: 'sets', reward: 700, tab: 'pc' },
  { text: 'Robot süpürge al', n: 1, stat: 'robot', reward: 500, tab: 'kafe' },
  { text: '4 yıldıza ulaş', n: 4, stat: 'rep', reward: 1000 },
  { text: '10 bilgisayara ulaş', n: 10, stat: 'pcs', reward: 1200, tab: 'pc' },
  { text: 'Arka depoyu dükkâna kat', n: 1, stat: 'stage', reward: 2000, tab: 'kafe' },
  { text: 'Atari makinesinde 300 puan yap', n: 300, stat: 'arcade', reward: 1000 },
  { text: 'Başka bir semte taşın', n: 1, stat: 'places', reward: 2000, tab: 'kafe' },
  { text: '250 müşteriye masa aç', n: 250, stat: 'served', reward: 2500 },
  { text: 'Mahalle sıralamasında ilk 3’e gir', n: 1, stat: 'top3', reward: 3000, tab: 'isletme' },
  { text: 'Efsane seviye bir ekran kartı tak', n: 4, stat: 'bestGpu', reward: 3000, tab: 'pc' },
  { text: 'Yan dükkânı satın al', n: 2, stat: 'stage', reward: 6000, tab: 'kafe' },
  { text: 'Altı müdavimin hatırasını da topla', n: 6, stat: 'gifts', reward: 6000, tab: 'isletme' },
  { text: 'Mahallenin bir numarası ol', n: 1, stat: 'top1', reward: 8000, tab: 'isletme' },
  { text: '28 bilgisayarla salonu doldur', n: 28, stat: 'pcs', reward: 15000, tab: 'pc' },
];

// Her sabah üçünden biri seçilir. rare: altın kart, daha seyrek çıkar.
export const CARDS = {
  cay:    { name: 'Çay günü', text: 'Herkes çay ister, çay üç kat para getirir.', icon: 'food:cay' },
  turbo:  { name: 'Turbo tabanlık', text: 'Bugün %40 daha hızlı koşarsın.', icon: 'skill:hiz' },
  okul:   { name: 'Öğrenci indirimi', text: 'Öğrenciler akın eder, bahşişleri iki katı.', icon: 'person:ogrenci' },
  mac:    { name: 'Derbi gecesi', text: 'Saat 19’dan sonra müşteri ikiye katlanır.', icon: 'decor:tv' },
  kedi:   { name: 'Kedi uğuru', text: 'Kedi gün boyu sana para taşır.', icon: 'cat' },
  paspas: { name: 'Altın paspas', text: 'Temizlediğin her kirin altından para çıkar.', icon: 'skill:temizlik' },
  sabir:  { name: 'Sabır taşı', text: 'Sıradakiler iki kat bekler.', icon: 'decor:bitki' },
  kombo:  { name: 'Kombo ustası', text: 'Kombo süresi uzar, coşku çabuk dolar.', icon: 'icon:simsek' },
  cosku:  { name: 'Hazır gaz', text: 'Güne coşku barı dolu başlarsın.', icon: 'icon:disko', rare: 1 },
  bahsis: { name: 'Bonkör müşteriler', text: 'Bütün bahşişler iki katı.', icon: 'icon:para' },
  sira:   { name: 'Kapalı gişe', text: '%60 fazla müşteri, %50 fazla kir.', icon: 'person:oyuncu' },
  usta:   { name: 'Sağlam gün', text: 'Bugün hiçbir bilgisayar bozulmaz.', icon: 'skill:tamir' },
  kargo:  { name: 'Kargo günü', text: 'Kapıya üç sürpriz kutu gelir.', icon: 'icon:kutu', rare: 1 },
  fare:   { name: 'Fare istilası', text: 'Yakaladığın her fare bir mouse yükseltir.', icon: 'icon:fare' },
  gece:   { name: 'Gece tarifesi', text: 'Saat ücreti %35 artar, kimse fark etmez.', icon: 'icon:ay', rare: 1 },
  duble:  { name: 'Duble Çılgın Saat', text: 'Çılgın Saat iki kat uzun sürer.', icon: 'icon:disko', rare: 1 },
};

// Günün hedefleri. max: en yüksek değere bakılır (kombo gibi), diğerleri sayılır.
export const GOALS = {
  served:   { text: n => `${n} müşteriye masa aç`, base: g => 6 + g.s.pcs.length * 1.1 },
  cleaned:  { text: n => `${n} pislik temizle`, base: g => 6 + g.s.pcs.length * .5 },
  delivered:{ text: n => `${n} sipariş götür`, base: g => 4 + g.s.pcs.length * .5 },
  coins:    { text: n => `${n} bahşiş topla`, base: g => 8 + g.s.pcs.length * .7 },
  combo:    { text: n => `x${n} kombo yap`, base: g => 7 + Math.min(12, g.s.level), max: 1 },
  fever:    { text: () => 'Çılgın Saat başlat', base: () => 1 },
  cheers:   { text: n => `${n} kişiye gaz ver`, base: () => 3 },
  star5:    { text: n => `${n} kez 5 yıldız al`, base: g => 2 + g.s.pcs.length * .3 },
  pets:     { text: n => `Kediyi ${n} kez sev`, base: () => 2 },
  perfect:  { text: n => `${n} mini oyunu mükemmel bitir`, base: () => 1, lvl: 2 },
};

export const HATS = {
  yok:    { name: 'Şapkasız', price: 0 },
  kasket: { name: 'Kasket', price: 250 },
  parti:  { name: 'Parti külahı', price: 400 },
  fes:    { name: 'Fes', price: 700 },
  kulak:  { name: 'Kedi kulağı', price: 0, how: 'Kediyi 15 kez sev' },
  asci:   { name: 'Aşçı şapkası', price: 1200 },
  sihir:  { name: 'Büyücü şapkası', price: 0, how: 'Sürpriz kutudan çıkar' },
  korsan: { name: 'Korsan şapkası', price: 0, how: 'Sürpriz kutudan çıkar' },
  tavuk:  { name: 'Tavuk', price: 0, how: 'Sürpriz kutudan çıkar' },
  uzay:   { name: 'Astronot kaskı', price: 0, how: 'Uzaylı müşteriyi memnun et' },
  noel:   { name: 'Noel Baba şapkası', price: 0, how: 'Yılbaşında oyna' },
  kalp:   { name: 'Kalpli taç', price: 0, how: 'Sevgililer Günü’nde oyna' },
  seker:  { name: 'Bayram şekeri', price: 0, how: 'Bayramda oyna' },
  kirmizi:{ name: 'Kırmızı beyaz kasket', price: 0, how: 'Millî bayramda oyna' },
  tac:    { name: 'Kral tacı', price: 12000 },
};
export const RIDES = {
  yok:    { name: 'Yaya', price: 0, lvl: 1, speed: 1 },
  paten:  { name: 'Paten', price: 700, lvl: 3, speed: 1.14 },
  kaykay: { name: 'Kaykay', price: 2200, lvl: 5, speed: 1.26 },
  scooter:{ name: 'Elektrikli scooter', price: 6500, lvl: 7, speed: 1.4 },
  hover:  { name: 'Uçan kaykay', price: 18000, lvl: 9, speed: 1.58 },
};

// Mahalledeki rakipler: [ad, başlangıç puanı, günlük artış]
export const RIVALS = [['Gala İnternet', 14, .5], ['Turbo Net', 22, .7], ['Byte Bahçesi', 32, .9], ['Level Cafe', 44, 1.1], ['Ping 5', 58, 1.2], ['Kral Net', 82, 1.5], ['Mega Net', 116, 1.6]];

export const SET_BONUS = [0, .1, .2, .35, .6]; // bütün parçaları aynı kademeye çıkan masanın ücret artışı
