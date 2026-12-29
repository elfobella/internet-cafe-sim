// Müdavimler, telefon konuşmaları, radyo yarışması, Çılgın Saat çeşitleri ve takvim süsleri.
// Seçim yazımı: [düğme, sonuç metni, etki]. Etkiler:
//   m: para (seviyeyle büyür), h: coşku, r: ün, ev: olay başlat, box: sürpriz kutu, cust: [tür, adet] müşteri gelsin,
//   stock: her üründen adet, calm: sıradakiler rahatlasın, mini: mini oyun aç, luck: [şans, tutarsa, tutmazsa] (her biri [metin, etki])

export const FRIENDS = {
  cemal: {
    name: 'Cemal Amca', about: 'Torunu Almanya’da, kendisi ekran başında.', from: 2, base: 'amca',
    gift: { name: 'Cemal Amca’nın demliği', text: 'Çay artık iki kat para getirir.', icon: 'gift:cemal' },
    bye: ['Torun selam söyledi evladım!', 'Bugün torunu yine yendim!'],
    ch: [
      { say: 'Evladım, torunum Almanya’da. Bu aletle yüzünü görürmüşüm, doğru mu?',
        a: ['Gel, beraber açalım', 'Mouse’u ekrana tuttu, sonra kulağına götürdü. Sonunda oldu!', { r: .1, h: 15 }], b: ['Önce bir çay iç', 'Üç çay içti, heyecanı geçti. Hesabı da fazla fazla ödedi.', { m: 2 }] },
      { say: 'Bana mektup geldi! Uzak bir ülkenin prensi bütün servetini bana bırakmış.',
        a: ['Aman sil, dolandırıcı', 'Sildi, sonra bütün mahalleye anlattı. Sayende kimse kanmadı.', { r: .15 }], b: ['Prense biz yazalım', 'Prense menemen tarifi yolladınız. Dükkân gülmekten kırıldı.', { h: 35 }] },
      { say: 'Torun “dede bir lig at” diyor. Bu lig nereye atılıyor?',
        a: ['Otur, öğreteyim', 'İlk maçta takımı taşıdı. Takma adı: PamukDede52.', { h: 30 }], b: ['Torun seni yener', 'Hırs yaptı, kapanışa kadar çalıştı. Masa ücreti tıkır tıkır işledi.', { m: 4 }] },
      { say: 'Bu akşam torun kamerada olacak. Bütün dükkân bir el sallar mı?',
        a: ['Herkes toplansın!', 'Kırk kişi kameraya el salladı. Torun “dede sen ünlü müsün?” dedi.', { r: .2, h: 40 }], b: ['Baş başa konuşun', 'Köşede yarım saat güldüler. Çıkarken gözleri doluydu, sana sarıldı.', { r: .3 }] },
    ],
  },
  zeynep: {
    name: 'Zeynep', about: 'Liseli, kendi oyununu yazıyor.', from: 3, base: 'ogrenci',
    gift: { name: '{oyun} posteri', text: 'Oyuncular masada daha uzun kalır.', icon: 'gift:zeynep' },
    bye: ['Yeni bölümü burada deneyeceğim!', 'Oyunum on bin kez indirildi!'],
    ch: [
      { say: 'Usta, ben oyun yapıyorum ama evde bilgisayar yok. Burada kod yazabilir miyim?',
        a: ['Masan hazır, para istemem', 'Sevinçten klavyeye sarıldı. Klavye de memnun göründü.', { r: .15 }], b: ['Olur, ilk deneyen ben olurum', 'İlk sürümde karakter duvardan geçip gitti, bir daha gelmedi.', { h: 25 }] },
      { say: 'Oyunun her şeyi hazır, adı yok. Hangisi daha iyi?', key: 'oyun',
        a: ['Kedi Fırtınası', 'Tuttu! Başrole de senin kediyi koydu. Kedi telif istiyor.', { h: 25 }, 'Kedi Fırtınası'], b: ['Süpür Kaç', 'Tuttu! Başrolde paspaslı biri var. Sana benziyor ama daha uzun.', { h: 25 }, 'Süpür Kaç'] },
      { say: '{oyun} açılmıyor! Yarışmaya iki gün var, hatayı bulamıyorum.',
        a: ['Birlikte arayalım', 'Kodun içi virüs dolu çıktı. Hadi, avlayın!', { mini: 'virus' }], b: ['Kapatıp açtın mı?', 'Kapatıp açtı. Çalıştı. Kimse nedenini bilmiyor, kimse de sormadı.', { h: 30 }] },
      { say: 'Yarışmayı kazandım usta! Bu ödülde senin de emeğin var.',
        a: ['Posterini duvara asalım', '{oyun} artık duvarda. Önünden geçen fotoğraf çekiyor.', { r: .25 }], b: ['Bütün dükkân oynasın', 'Herkes {oyun} oynadı. Rekor hâlâ Zeynep’te.', { h: 60 }] },
    ],
  },
  melike: {
    name: 'Melike Teyze', about: 'Kahve falı, çay falı, ekran falı.', from: 4, base: 'ofis',
    gift: { name: 'Melike Teyze’nin küresi', text: 'Her sabah günün olaylarını önceden görürsün.', icon: 'gift:melike' },
    bye: ['Fincanın bugün pek parlak yavrum', 'Üç vakte kadar bir tost görüyorum'],
    ch: [
      { say: 'Kahven var mı yavrum? Yoksa çaya da bakarım, ekrana da.',
        a: ['Ekran falıma bak', 'Ekranda bir virüs, bir de kısmet gördü. Kısmet doğru çıktı.', { m: 3 }], b: ['Ben fala inanmam', '“İnanma ama falsız da kalma” deyip masaya nazar boncuğu bıraktı.', { h: 25 }] },
      { say: 'Fincanda kalabalık görüyorum. Ya düğün ya da öğrenci. Hangisi olsun?',
        a: ['Düğün olsun', 'Daha sözü bitmeden sokaktan korna sesi geldi!', { ev: 'konvoy' }], b: ['Öğrenci olsun', 'Kapı açıldı, içeri yarım okul girdi. Teyze göz kırptı.', { ev: 'okul' }] },
      { say: 'Şu masada bir uğursuzluk var. Oturan hep yeniliyor.',
        a: ['Tütsü yakalım', 'Duman alarmı çaldı ama uğursuzluk gitti. Alarm da gitti.', { h: 30 }], b: ['Onun mouse’u bozuk', '“Ben de onu diyordum” dedi, muayene ücretini yine de aldı.', { m: -1, r: .1 }] },
      { say: 'Son falın: Dükkân büyüyecek, sen yorulacaksın, kedi hiç yorulmayacak.',
        a: ['Kediye de bak', 'Kedinin falında üç öğün balık çıktı. Kedi buna inandı.', { h: 45 }], b: ['Her sabah bekleriz', 'Kristal küresini tezgâha bıraktı: “Sabahları buna bir bak.”', { r: .2 }] },
    ],
  },
  deniz: {
    name: 'Deniz', about: 'Sessiz sakin, ama nişanı şaşmaz.', from: 5, base: 'oyuncu',
    gift: { name: 'Deniz’in kupası', text: 'Oyuncular ve e-sporcular daha sık gelir.', icon: 'gift:deniz' },
    bye: ['Şey… merhaba. Kupa duruyor mu?', 'Antrenmana geldim, buranın masası uğurlu'],
    ch: [
      { say: 'Şey… en arkadaki masa boş mu? Kimse ekranımı görmesin de.',
        a: ['Köşe masa senin', 'Köşeye geçti, tek başına beş kişilik takımı yendi. Kimse görmedi, sen gördün.', { h: 20 }], b: ['Burada kimse karışmaz', 'Ortaya oturdu. On dakika sonra arkasında yirmi kişi vardı.', { cust: ['ogrenci', 3] }] },
      { say: 'Bir takım beni denemeye çağırdı. Mikrofonda konuşmam lazımmış. Ben konuşamam ki.',
        a: ['Benimle prova yap', 'Yarım saat sipariş aldı. Artık mikrofona “iki çay bir tost” diye giriyor.', { h: 30 }], b: ['Önce yaz, sonra oku', 'Kâğıda “merhaba” yazdı, okudu, takıma girdi. Bu kadar basitmiş.', { r: .15 }] },
      { say: 'Takımdan biri hile açmamı istedi. Açmazsam beni çıkaracaklarmış.',
        a: ['O takımı bırak', 'Bıraktı. Ertesi gün dürüst bir takım aradı, hem de forması güzel.', { r: .2 }], b: ['Hileciyi bildir', 'Bildirdi. Hileci banlandı, kaptanlık Deniz’e kaldı.', { h: 40 }] },
      { say: 'Turnuvayı kazandık! Kupayı nereye koyacağımı bilemedim.',
        a: ['Bizim rafa koyalım', 'Kupa rafta. Deniz artık ortadaki masaya oturuyor.', { r: .3 }], b: ['Bu gece kutlama var', 'Dükkân sabaha kadar tezahürat yaptı. Deniz bile bağırdı.', { h: 80 }] },
    ],
  },
  elif: {
    name: 'Elif ile Murat', about: 'Aynı oyunda, aynı dükkânda, birbirinden habersiz.', from: 5, base: 'ofis', look: 'elif',
    gift: { name: 'Düğün fotoğrafı', text: 'Düğün konvoyu daha sık geçer, iki kat para saçar.', icon: 'gift:elif' },
    bye: ['Yıl dönümümüzde yine buradayız!', 'Bize her zamanki iki masadan'],
    ch: [
      { who: 'elif', say: 'Her gece “KaraŞövalye” diye biriyle oynuyorum. Kim bilmiyorum ama çok komik.',
        a: ['Buluşun bence', 'Yazdı, sildi, yazdı, sildi. Sonunda bir gülen surat attı.', { h: 20 }], b: ['Gizemli kalsın', '“Haklısın, büyüsü bozulmasın” dedi ve on saat oynadı.', { m: 3 }] },
      { who: 'murat', say: 'Usta, “AyÇöreği” diye biriyle oynuyorum. Galiba âşık oldum. Takma ada.',
        a: ['Arkana bir bak', 'Döndü baktı. Elif iki saniye önce çıkmıştı. Kapı hâlâ sallanıyordu.', { h: 30 }], b: ['Ona bir çay yolla', 'Elif’in masasına isimsiz bir çay gitti. İki şekerli, tam sevdiği gibi.', { r: .1, m: 1 }] },
      { who: 'elif', say: 'KaraŞövalye bu akşam buraya geliyormuş! Kırmızı montlu olacakmış.',
        a: ['Işıkları kısayım', 'Işık fazla kısıldı, ikisi de yanlış masaya oturdu. Sonra güldüler.', { h: 40 }], b: ['Kapıya dön, bak', 'Kapıda kırmızı montuyla Murat vardı. Dükkânda çıt çıkmadı.', { r: .2 }] },
      { who: 'elif', with: 'murat', say: 'Biz bu dükkânda tanıştık. Nikâh şahidimiz olur musun?',
        a: ['Şeref duyarım', 'İmzayı klavyeyle atmaya kalktın. Konvoy da kapıda!', { ev: 'konvoy', r: .2 }], b: ['Pasta da benden', 'Pasta üç katlı, en üstte iki minik oyun kolu var. Konvoy kapıda!', { ev: 'konvoy', h: 40 }] },
    ],
  },
  nuri: {
    name: 'Kral Nuri', about: 'Kral Net’in sahibi. Asla kabul etmez.', from: 6, base: 'amca',
    gift: { name: 'Kral Nuri’nin tacı', text: 'Bütün bilgisayar parçaları %10 ucuz.', icon: 'gift:nuri' },
    bye: ['Teftişe geldim. Yani çaya', 'Emeklilik zor, bana bir masa aç'],
    ch: [
      { who: 'gizli', say: 'Ben sıradan bir müşteriyim. Kesinlikle rakip kafe sahibi değilim. Kaç bilgisayarın var?',
        a: ['Bıyığın düştü', 'Bıyığı cebine koydu, çayını içti, ıslık çalarak çıktı.', { h: 30 }], b: ['Dört yüz tane', 'Defterine yazarken rengi attı. Kral Net o gün erken kapandı.', { cust: ['oyuncu', 3] }] },
      { say: 'Tamam, ben Nuri. Kral Net’in sahibiyim. Çayının sırrı ne, söyle, parası neyse vereyim.',
        a: ['Sır yok, demini bekle', 'Beklemeyi hiç düşünmemiş. Not aldı, teşekkür etti.', { r: .15 }], b: ['Sırrım satılık', '“İçine çay koyuyorum” dedin. Parayı ödedi, bir de alkışladı.', { m: 6 }] },
      { say: 'Bizde elektrik gitti, bütün müşteri sokakta kaldı. Bu akşamlık sana göndersem?',
        a: ['Gönder gelsin', 'Kapıda kuyruk oldu. Nuri uzaktan gururla baktı.', { ev: 'okul' }], b: ['Benim ustayı yollayayım', 'Usta sigortayı kaldırdı, elektrik geldi. Nuri sana borçlandı.', { r: .25 }] },
      { say: 'Ben artık emekli oluyorum. Toptancıdaki indirimimi sana bıraksam, kabul eder misin?',
        a: ['Ederim, arada uğra', 'Tacını rafa bıraktı: “Mahallenin kralı artık sensin.”', { r: .3 }], b: ['Gel, müdürüm ol', '“Müdür olmam, müşteri olurum” dedi. Tacı yine de bıraktı.', { h: 60 }] },
    ],
  },
};

// Telefonu açınca çıkanlar. who: ekrandaki portre
export const CALLS = {
  pizza: { who: 'amca', name: 'Bilinmeyen numara', say: 'Alo, pizzacı mı? İki karışık, bir de ayran.',
    a: ['Hemen geliyor!', 'Kaşarlı tosta domates koyup yolladın. “Hayatımın en iyi pizzası” dedi.', { m: 2 }], b: ['Burası internet kafe', '“O zaman iki karışık internet” dedi ve geldi.', { cust: ['amca', 2] }] },
  anne: { who: 'anne', name: 'Bir anne', day: 2, say: 'Benim oğlan orada mı? Doğru söyle!',
    a: ['Burada yok abla', '', { luck: [.5, ['İnandı. Masanın altından bir el çıkıp teşekkür etti.', { m: 2 }], ['“Arkadan sesi geliyor!” dedi ve yola çıktı.', { ev: 'anne' }]] }], b: ['Burada, yolluyorum', 'Çocuk söylene söylene kalktı. Annesi mahalleye seni övdü.', { r: .15 }] },
  sifre: { who: 'hacker', name: 'Güya banka', say: 'Bankadan arıyorum. Güvenlik için şifrenizi söyler misiniz?',
    a: ['Önce sen kendininkini söyle', 'Söyledi! Sonra ne yaptığını anladı, telefonu kapattı.', { h: 25 }], b: ['Polise bağlıyorum', 'Daha cümlen bitmeden hat kesildi. Alkış kıyamet.', { r: .1 }] },
  hali: { who: 'oyuncu', name: 'Halı saha ekibi', say: 'Maça bir kişi eksik kaldık. On dakikaya kaleye geçer misin?',
    a: ['Eldivenleri hazırla', 'Yedi gol yedin ama iki takım birden maçtan sonra dükkâna geldi.', { cust: ['oyuncu', 3], h: 10 }], b: ['Tezgâh boş kalmaz', 'Sıradakiler bu sözü duydu, sabırları tazelendi.', { calm: 1, r: .05 }] },
  toptanci: { who: 'kurye', name: 'Toptancı', say: 'Depoda fazla mal kaldı. Bir kısmını sana bıraksam olur mu?',
    a: ['Bırak gelsin', 'Mutfağın bütün rafları doldu. Kedi kolinin birine yerleşti.', { stock: 8 }], b: ['Yerine para ver', '“Sende ne pazarlık varmış” dedi ve verdi.', { m: 3 }] },
  elektrik: { who: 'memur', name: 'Elektrik idaresi', day: 2, say: 'Sizin sokakta çalışma var. Elektriği biraz kesiyoruz.',
    a: ['Etmeyin, final maçı var!', '', { luck: [.6, ['“Final mi?” dediler, onlar da izlemeye geldi.', { cust: ['ofis', 2] }], ['“Biz öbür takımı tutuyoruz” dediler. Çat!', { ev: 'elektrik' }]] }], b: ['Buyurun, kesin', 'Kestiler. Zararı da peşin ödediler.', { m: 4, ev: 'elektrik' }] },
  odev: { who: 'cocuk', name: 'Bir çocuk', say: 'Abi Blok Dünya var mı? Bir de yedi kere sekiz kaç?',
    a: ['Elli altı', 'Ödevi bitti, soluğu dükkânda aldı. Sınıfı da peşinde.', { cust: ['cocuk', 3] }], b: ['Elli dört', 'Yarın sözlüden sonra biri seninle konuşmak isteyecek.', { h: 25 }] },
  unlu: { who: 'unlu', name: 'Ünlü yayıncı', day: 4, say: 'Kafeni yayında göstereyim. Karşılığında bir masa isterim.',
    a: ['Masan hazır', 'Kapıda flaşlar patladı. Geliyor!', { ev: 'unlu' }], b: ['Burada herkes öder', '“Vay, ilk kez biri hayır dedi” diye bunu yayında anlattı.', { r: .2 }] },
  rakip: { who: 'nuri', name: 'Kral Net', day: 3, say: 'Fiyatları birlikte ikiye katlayalım. Mahalle mecbur öder.',
    a: ['Hayatta olmaz', 'Konuşmayı herkes duydu. Mahalle seni omuzlarda taşıdı.', { r: .2 }], b: ['Yanlış numara', '“Yanlış mı?” deyip kendi dükkânını aradı. Meşgul çaldı.', { h: 20 }] },
  kargo: { who: 'kurye', name: 'Kargocu', say: 'Paketiniz var. Adreste “kedinin yanındaki dükkân” yazıyor.',
    a: ['Kedi bizde!', 'Kedi kapıda imza attı. Patiyle.', { box: 1 }], b: ['Kedi bugün izinli', 'Kargocu kediyi balkonda gördü, paketi yine de bıraktı.', { box: 1 }] },
  nine: { who: 'nine', name: 'Bir nine', say: 'Evladım, interneti kapattın mı? Torun evde hâlâ oynuyor.',
    a: ['Kapattım teyzem', 'Torun oyundan düştü, koşa koşa sana geldi.', { cust: ['cocuk', 2] }], b: ['Kumandayı sakla', '“İnternetin kumandası mı var?” dedi. Üç saattir arıyor.', { h: 25 }] },
  konvoy: { who: 'dayi', name: 'Damadın dayısı', day: 2, say: 'Düğün konvoyu hangi sokaktan geçsin, karar veremedik.',
    a: ['Bizim sokaktan!', 'Kornalar duyuldu bile. Dışarı koş!', { ev: 'konvoy' }], b: ['Bize çay içmeye gelin', 'Damat papyonuyla masaya oturdu. Fotoğraf çektirdiler.', { cust: ['ofis', 2], r: .05 }] },
  saka: { who: 'ogrenci', name: 'Şakacı', say: 'İyi günler, dükkânınızda duvar var mı?',
    a: ['Var', '“O zaman dayanın da çok gülmeyin!” deyip kapattılar. Bütün dükkân güldü.', { h: 25 }], b: ['Kapı da var, buyurun', 'Şakacılar beş dakika sonra kapıdan mahcup mahcup girdi.', { cust: ['ogrenci', 2] }] },
  uzay: { who: 'uzayli', name: '…', day: 5, say: 'Blip. Blop. Çay… var?',
    a: ['Var, buyurun', 'Gökyüzünde bir ışık yaklaşmaya başladı.', { ev: 'ufo' }], b: ['Yanlış gezegen', '“Blop” dedi, kapattı. Bütün ekranlar bir an yeşil yandı.', { h: 30 }] },
  tartisma: { who: 'espor', name: 'İki arkadaş', say: 'Ustam bizi ayır: Enter’a basınca mı girilir, girince mi basılır?',
    a: ['Basınca girilir', 'Tartışma bitti. Yeni tartışma: Hangi Enter’a?', { h: 20 }], b: ['Gelin, burada deneyin', 'Geldiler, denediler, sonuç alamadılar. Hesabı ödediler ama.', { m: 2, cust: ['ogrenci', 2] }] },
};
// Radyo yarışması: doğru bilene para ve coşku. ok: 0 = a, 1 = b
export const QUIZ = [
  ['Klavyede en uzun tuş hangisi?', 'Boşluk', 'Enter', 0], ['Okey takımında kaç taş vardır?', '96', '106', 1], ['Satranç tahtasında kaç kare var?', '64', '72', 0],
  ['Ctrl ile Z ne yapar?', 'Bilgisayarı kapatır', 'Son işi geri alır', 1], ['Bir bayt kaç bittir?', '8', '10', 0], ['FPS ne demek?', 'Saniyedeki kare', 'Fazla para savurma', 0],
  ['Hangisi daha çok yer tutar?', '500 GB', '1 TB', 1], ['İlk e-postada hangi işaret kullanıldı?', '@', '#', 0], ['Dünyanın en büyük okyanusu?', 'Atlas Okyanusu', 'Büyük Okyanus', 1],
  ['Türkiye’nin en kalabalık şehri?', 'İstanbul', 'Ankara', 0], ['Everest Dağı kaç metre?', '6.849', '8.849', 1], ['Halkalarıyla ünlü gezegen?', 'Satürn', 'Mars', 0],
  ['İnce belli çay bardağı neye benzetilir?', 'Laleye', 'Kaktüse', 0], ['Ping yükselirse ne olur?', 'Oyun hızlanır', 'Oyun gecikir', 1], ['RAM ne işe yarar?', 'Geçici hafızadır', 'Ekranı soğutur', 0],
  ['Bir yılda kaç hafta var?', '52', '48', 0], ['Kapadokya’da sabah gökyüzünde ne uçar?', 'Denizaltı', 'Balon', 1], ['Bir düzine kaç eder?', '12', '10', 0],
];

// Çılgın Saat her seferinde başka bir çeşit çıkar
export const FEVERS = {
  disko: { name: 'DİSKO!', text: 'Bütün kazanç katlandı' },
  halay: { name: 'HALAY!', text: 'Bahşiş yağıyor, topla' },
  kafa:  { name: 'DEV KAFA!', text: 'Bahşişler de büyüdü' },
  uzay:  { name: 'YERÇEKİMİ YOK!', text: 'Paralar sana uçuyor' },
  retro: { name: 'RETRO!', text: 'Kombo da iki katı' },
  kopuk: { name: 'KÖPÜK PARTİSİ!', text: 'Bütün kir gitti' },
};

// Her müşteri türünün kendi lafları
export const TALK_BY = {
  ogrenci: ['Sınavdan çıktık geldik', 'Yarın sözlü var ama olsun', 'Kantinden iyi burası', 'Cüzdan ağlıyor'],
  amca: ['Taş geldi taş!', 'Okeye dönüyorum', 'Gözlüğüm nerede?', 'Bu mouse kaçıyor evladım'],
  cocuk: ['Bir el daha nolur', 'Ödev mi? O ne?', 'Abim gelmeden bitireyim', 'Büyüyünce yayıncı olacağım'],
  ofis: ['Müdür sorarsa hastayım', 'Toplantıdayım desene', 'Bu tablo niye büyümüyor?', 'Öğle arası bitmesin'],
  oyuncu: ['Arkamı kolla!', 'Rush at rush!', 'Takım nerede takım?', 'Kafadan!'],
  yayinci: ['Selam millet!', 'Abone olmayı unutmayın', 'Mikrofon açık mıydı?', 'Bu kafe efsane chat!'],
  espor: ['Reflekse bak', 'Bu eli ben taşıdım', '360 Hz’in altı kurtarmaz', 'Koç arıyor, sessiz olun'],
  nine: ['Boss’a ben girerim evladım', 'Şifacı arkada dursun', 'Torun beni gruptan attı', 'Örgü yarım, boss yarım'],
  turist: ['Merhaba! Çay süper!', 'Very nice dükkân', 'Selfie lütfen!', 'Wi-Fi çok güzel, teşekkür!'],
};
export const TALK_ART = ['Bu resmi kim çizdi?', 'Duvardaki tablo kaç para?', 'Şu resme bak, sanat eseri']; // duvarda oyuncunun çizimi varsa

// ---------- takvim ----------
// Gerçek tarihe göre dükkân süslenir. hat: sezon hediyesi
export const SEASONS = {
  yilbasi: { name: 'Yılbaşı', hello: 'Dükkân yılbaşına hazır!', sign: 'MUTLU YILLAR', hat: 'noel', bg: '#1c8a4a', cols: ['#ff5a4a', '#ffc61a', '#4ab4ff', '#5dff9a'] },
  sevgili: { name: 'Sevgililer Günü', hello: 'Bugünlerde herkes çift geliyor.', sign: 'SEVGİYLE', hat: 'kalp', bg: '#ff4f7a', cols: ['#ff4f7a', '#ffffff', '#ff8fb0'] },
  bayram:  { name: 'Bayram', hello: 'İyi bayramlar! Şekerler tezgâhta.', sign: 'İYİ BAYRAMLAR', hat: 'seker', bg: '#18a79b', cols: ['#ffc61a', '#ff6fc0', '#4ad8ff', '#8be06a'] },
  ulusal:  { name: 'Bayrak haftası', hello: 'Bayraklar asıldı, dükkân kırmızı beyaz.', sign: 'KUTLU OLSUN', hat: 'kirmizi', bg: '#e30a17', cols: ['#e30a17', '#ffffff'] },
};
export function seasonOf(d = new Date()) {
  const m = d.getMonth() + 1, g = d.getDate(), in_ = (a, b, c) => m === a && g >= b && g <= c;
  if (in_(12, 10, 31) || in_(1, 1, 7)) return 'yilbasi'; if (in_(2, 9, 14)) return 'sevgili';
  if (in_(4, 20, 23) || in_(5, 17, 19) || in_(8, 28, 30) || in_(10, 26, 29)) return 'ulusal';
  try { // dinî bayramlar hicri takvimden: 1-3 Şevval ve 10-13 Zilhicce, bir gün önceden başlar
    const p = x => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', day: 'numeric' }).formatToParts(x).map(q => [q.type, +q.value]));
    for (const x of [d, new Date(+d + 864e5)]) { const h = p(x); if ((h.month === 10 && h.day <= 3) || (h.month === 12 && h.day >= 10 && h.day <= 13)) return 'bayram'; }
  } catch { /* takvim desteği yok */ }
  return null;
}
export const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
