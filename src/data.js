// Oyunun bütün sayısal içeriği burada: denge ayarı yapmak için yalnızca bu dosyayı değiştir.

export const HOUR_SEC = 18;      // 1 oyun saati kaç gerçek saniye
export const OPEN_HOUR = 10;
export const CLOSE_HOUR = 24;
export const LAST_ENTRY = 22.75;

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
  yayinci: { name: 'Yayıncı', games: ['soygun', 'neon'], fps: 75, gear: .7, mess: .35, pay: 1.6, dur: [1.8, 3.4], w: 2, lvl: 6 },
  espor:   { name: 'E-sporcu', games: ['kontra', 'lig'], fps: 200, gear: .78, mess: .2, pay: 1.7, dur: [2, 3.6], w: 2, lvl: 8 },
};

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
    mermer: { name: 'Siyah mermer', price: 3600, amb: 9, lvl: 6 },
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
};

export const DECOR = {
  bitki:   { name: 'Saksı bitkileri', price: 180, amb: 2, lvl: 1, desc: 'Dört köşeye yeşillik.' },
  poster:  { name: 'Oyun posterleri', price: 250, amb: 2, lvl: 1, desc: 'Çıplak duvarları kapatır.' },
  cop:     { name: 'Çöp kutuları', price: 220, amb: 1, lvl: 1, desc: 'Yere atılan çöpü %35 azaltır.' },
  sebil:   { name: 'Su sebili', price: 400, amb: 2, lvl: 2, desc: 'Müşteriler daha sabırlı olur.' },
  tv:      { name: 'Maç ekranı', price: 900, amb: 4, lvl: 3, desc: 'Sıradakiler sıkılmaz, sabır artar.' },
  neon:    { name: 'Neon yazı', price: 1200, amb: 5, lvl: 4, desc: 'Arka duvarda kafenin adı parlar.' },
  atari:   { name: 'Atari makinesi', price: 2400, amb: 5, lvl: 5, desc: 'Her gün kendi kendine para kazandırır.' },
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

export const LEVEL_XP = lv => Math.round(95 * Math.pow(lv, 1.62));

export const EVENTS = {
  elektrik: { name: 'Elektrik kesildi', text: 'Sigortayı kaldır, yoksa herkes gidecek.' },
  internet: { name: 'İnternet gitti', text: 'Modemi yeniden başlat.' },
  denetim:  { name: 'Belediye denetimi', text: 'Memur geliyor. Temizlik %70 üstü olsun.' },
  hirsiz:   { name: 'Hırsız içeride', text: 'Maskeliye dokun, kapıdan çıkmadan yakala.' },
  okul:     { name: 'Okul dağıldı', text: 'Kapıda öğrenci kuyruğu var.' },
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

// Sıralı görevler. test(g) doğruysa biter. hint: görünümde ok gösterilecek hedef.
export const QUESTS = [
  { text: 'Kasaya git ve ilk müşteriye masa aç', n: 1, stat: 'served', reward: 100, hint: 'counter' },
  { text: 'Yerdeki 3 pisliği temizle', n: 3, stat: 'cleaned', reward: 120, hint: 'dirt' },
  { text: 'Bir parça yükselt', n: 1, stat: 'upgrades', reward: 150, hint: 'pc', tab: 'pc' },
  { text: '2 çay siparişi götür', n: 2, stat: 'delivered', reward: 150, hint: 'order' },
  { text: 'Üçüncü bilgisayarı kur', n: 3, stat: 'pcs', reward: 250, hint: 'slot', tab: 'pc' },
  { text: 'Duvar ya da zemini yenile', n: 1, stat: 'looks', reward: 250, tab: 'kafe' },
  { text: '15 müşteriye masa aç', n: 15, stat: 'served', reward: 300 },
  { text: 'Bozulan bir bilgisayarı onar', n: 1, stat: 'repaired', reward: 250, hint: 'fault' },
  { text: 'İlk çalışanını işe al', n: 1, stat: 'staff', reward: 400, tab: 'ekip' },
  { text: '5 bilgisayara ulaş', n: 5, stat: 'pcs', reward: 500, tab: 'pc' },
  { text: 'Bir bilgisayarda Oyuncu seviyesi ekran kartı tak', n: 2, stat: 'bestGpu', reward: 500, tab: 'pc' },
  { text: 'İçecek dolabı al', n: 1, stat: 'dolap', reward: 400, tab: 'mutfak' },
  { text: '3 süs eşyası al', n: 3, stat: 'decor', reward: 600, tab: 'kafe' },
  { text: '4 yıldıza ulaş', n: 4, stat: 'rep', reward: 1000 },
  { text: '10 bilgisayara ulaş', n: 10, stat: 'pcs', reward: 1200, tab: 'pc' },
  { text: 'Arka depoyu dükkâna kat', n: 1, stat: 'stage', reward: 2000, tab: 'kafe' },
  { text: '150 müşteriye masa aç', n: 150, stat: 'served', reward: 2500 },
  { text: 'Efsane seviye bir ekran kartı tak', n: 4, stat: 'bestGpu', reward: 3000, tab: 'pc' },
  { text: 'Yan dükkânı satın al', n: 2, stat: 'stage', reward: 6000, tab: 'kafe' },
  { text: '28 bilgisayarla salonu doldur', n: 28, stat: 'pcs', reward: 15000, tab: 'pc' },
];
