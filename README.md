# İnternet Kafe Simülasyonu

Telefonda oynanan, 3 boyutlu, Türkçe internet kafe işletme oyunu. Reklamsız, internetsiz de çalışır.

## Oyunda neler var

**Dükkân**

- Her masada 10 parça, her parçada 5 kademe. Taktığın parça masanın üstünde görünür, FPS ve darboğaz parçalara göre hesaplanır.
- 6 zemin, 6 duvar, 4 masa, 4 aydınlatma, 9 süs, 28 masaya kadar büyüme ve 5 mekân (mahalle arası, sahil, karlı köy, neon şehir, Ay üssü).
- Poster atölyesi: dükkânın posterini parmağınla kendin çizersin.
- 7 ürünlük mutfak, 4 çalışan, 15 şapka, paten ve kaykay.

**Müşteriler**

- 9 tip. Sıraya girer, oynar, sipariş verir, gaz ister, uyuyakalır, etrafı kirletir, puan bırakır.
- 6 müdavim. Her birinin dört bölümlük hikâyesi var; hikâyesi biten rafa bir hatıra ve kalıcı bir avantaj bırakır.
- Tezgâhtaki telefon: 15 arama ve canlı radyo yarışması. Seçimlerin sonucu var.

**Tempo**

- Üst üste iş yaptıkça kombo büyür, Coşku dolunca Çılgın Saat başlar. 6 çeşidi var: disko, halay, dev kafa, yerçekimsiz, retro, köpük partisi.
- 14 olay: düğün konvoyu, kızgın anne, fare, hırsız, hacker, UFO, belediye denetimi ve diğerleri.
- 13 mini oyun. Her arızanın iki oyunu var, aynısı üst üste gelmez.
- Her sabah 16 günlük karttan biri, her gün üç hedef, sürpriz kutular.
- Yılbaşı, Sevgililer Günü, bayram ve bayrak haftasında dükkân kendiliğinden süslenir.

## Kontroller

| Dokunuş | Ne yapar |
| --- | --- |
| Tek parmak sürükle | Koş |
| Müşteriye, kire, baloncuğa dokun | Karakter gidip işi yapar, en çok 6 iş sıraya girer |
| Bilgisayara dokun | Parça ekranını açar |
| İki parmak | Yakınlaştır, döndür |

Bilgisayarda: WASD veya oklar, boşluk tuşuyla Çılgın Saat, Q/E ile döndür, tekerlekle yakınlaştır.

## iPhone

APK iPhone'da çalışmaz. `dist/` klasörü bir HTTPS adresine konur, adres Safari'de açılır, Paylaş > Ana Ekrana Ekle denir. İlk açılıştan sonra internetsiz çalışır. Kayıt, Safari ile ana ekrandaki uygulama arasında ortak değildir; taşımak için Ayarlar'daki kayıt kodu kullanılır.

## Geliştirme

```bash
npm install
npm run dev       # telefondan denemek için aynı ağdaki adresi aç
npm test          # oyun mantığı, hikâye metinleri ve denge testi
npm run build     # dist/ klasörü
npm run apk       # Android paketi (JDK 21 ve Android SDK gerekir)
npm run icons     # simgeleri 3B modellerden yeniden üretir
```

`npm run icons` yalnızca bir model ya da `src/icons.js` listesi değişince gerekir ve Playwright ister (`npm install --no-save playwright && npx playwright install chromium`). Unutulursa `npm test` eksik simgeyi söyler.

Adrese eklenen `?test`, konsolda `__.g` (oyun) ve `__.v` (sahne) nesnelerini açar. `?sezon=yilbasi`, `sevgili`, `bayram`, `ulusal` ya da `yok` takvim süsünü zorlar.

| Dosya | İçerik |
| --- | --- |
| `src/data.js` | Fiyatlar, parçalar, müşteriler, olaylar, kartlar, görevler. Denge ayarı buradan yapılır. |
| `src/story.js` | Müdavimlerin hikâyeleri, telefonlar, radyo soruları, sezonlar |
| `src/game.js`, `src/events.js`, `src/social.js` | Oyun mantığı, ekrandan bağımsız |
| `src/nav.js` | Yol bulma |
| `src/kit.js`, `src/models.js`, `src/people.js` | Modelleme kiti, eşya ve karakter modelleri (hepsi kodla üretilir) |
| `src/textures.js`, `src/art.js` | Zemin, duvar, ekran dokuları ve poster damgaları |
| `src/view.js`, `src/chars.js`, `src/critters.js`, `src/street.js`, `src/extras.js`, `src/fx.js` | Three.js sahnesi, animasyon, sokak, süsler, parçacıklar |
| `src/ui.js`, `src/pages.js`, `src/paint.js` | Arayüz, mağaza sayfaları, poster atölyesi |
| `src/mini.js`, `src/mini2.js`, `src/ink.js` | Mini oyunlar ve 2B çizim kalemi |
| `src/icons.js`, `src/thumbs.js`, `scripts/icons.mjs` | Simge listesi, canlı çizim, dosyaya yazma |
| `src/input.js`, `src/audio.js`, `src/save.js` | Dokunma, ses ve müzik (hepsi üretilir), kayıt |
