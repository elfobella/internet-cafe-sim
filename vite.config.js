import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Ana ekrana eklenen oyun ilk açılıştan sonra internetsiz de çalışsın: servis işçisine bütün dosyaların listesi yazılır.
// Önbellek adı içerikten türer, her yeni derleme eskisinin yerini kendiliğinden alır.
const offline = { name: 'offline', apply: 'build', closeBundle() {
  const f = readdirSync('dist/assets').filter(n => !/arabic|cyrillic|hebrew|rubik-extra/.test(n)).sort().map(n => './assets/' + n), all = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', ...f];
  const sw = readFileSync('public/sw.js', 'utf8'), h = createHash('sha256').update(sw + readFileSync('dist/index.html') + all.join()).digest('hex').slice(0, 10);
  writeFileSync('dist/sw.js', sw.replace('ikafe-dev', 'ikafe-' + h).replace("['./']", JSON.stringify(all)));
} };
export default defineConfig({ base: './', plugins: [offline], build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 }, server: { port: 5173 } });
