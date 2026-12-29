# İnternet Kafe Simülasyonu

Telefonda oynanan, 3 boyutlu, Türkçe internet kafe işletme oyunu. Reklamsız, internetsiz de çalışır.

## Oyunda neler var

- **Bilgisayar parçaları:** Her masada 10 parça (ekran kartı, işlemci, RAM, disk, soğutma, monitör, klavye, mouse, kulaklık, koltuk), her birinde 5 kademe. Taktığın parça masanın üstünde görünür. FPS ve darboğaz parçalara göre hesaplanır.
- **Müşteriler:** 7 tip, hepsinin beklentisi farklı. Sıraya girer, oynar, sipariş verir, kirletir, puan bırakır, bazen ödemeden kaçar.
- **Temizlik:** Çamur, dökülen içecek, çöp, kirli masa. Temizlik düşerse puanlar da düşer.
- **Dükkân:** Zemin, duvar, masa, aydınlatma, süs eşyaları, tabela adı ve üç aşamalı büyüme (28 masaya kadar).
- **Mutfak, çalışanlar, olaylar:** 7 ürün, 4 çalışan, elektrik ve internet kesintisi, denetim, hırsız, turnuva, yağmur.

## Kontroller

| Dokunuş | Ne yapar |
| --- | --- |
| Tek parmak sürükle | Yürü |
| Müşteriye, kire, balona dokun | Karakter gidip işi yapar, en çok 6 iş sıraya girer |
| Bilgisayara dokun | Parça ekranını açar |
| İki parmak | Yakınlaştır, döndür |

Bilgisayarda: WASD veya oklar, Q/E ile döndür, tekerlekle yakınlaştır.

## Geliştirme

```bash
npm install
npm run dev       # telefondan denemek için aynı ağdaki adresi aç
npm test          # oyun mantığı ve 40 günlük denge testi
npm run build     # dist/ klasörü
npm run apk       # Android paketi (JDK 21 ve Android SDK gerekir)
```

| Dosya | İçerik |
| --- | --- |
| `src/data.js` | Fiyatlar, parçalar, müşteriler, görevler. Denge ayarı buradan yapılır. |
| `src/game.js` | Oyun mantığı, ekrandan bağımsız |
| `src/nav.js` | Yol bulma |
| `src/kit.js`, `src/models.js` | Modelleme kiti ve bütün 3B modeller (kodla üretilir) |
| `src/textures.js` | Zemin, duvar, ekran ve tabela dokuları |
| `src/view.js` | Three.js sahnesi, kamera, animasyon |
| `src/ui.js`, `src/input.js`, `src/audio.js`, `src/save.js` | Arayüz, dokunma, ses, kayıt |
