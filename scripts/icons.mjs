// Simgeleri oyunun kendi 3B modellerinden üretir: npm run icons
// Bir model, renk ya da simge listesi (src/icons.js) değişince çalıştır, çıkan dosyaları kaydet. Playwright ve Chromium gerekir.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { iconKeys, iconFile, ICON_IDS } from '../src/icons.js';

const S = 192, OUT = new URL('../src/icons/', import.meta.url), { chromium } = createRequire(import.meta.url)('playwright');
const srv = await createServer({ server: { port: 0 }, logLevel: 'error' }); await srv.listen();
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 400, height: 800 }, deviceScaleFactor: 1 }); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.goto(srv.resolvedUrls.local[0] + '?test&sezon=yok'); await p.waitForFunction(() => window.__, null, { timeout: 60000 });
  const ids = await p.evaluate(async () => (await import('/src/thumbs.js')).ICON_NAMES), miss = ids.filter(i => !ICON_IDS.includes(i)); if (miss.length) throw new Error('src/icons.js listesinde olmayan simge: ' + miss);
  const keys = iconKeys(), all = new Map();
  for (let i = 0; i < keys.length; i += 12) for (const [k, u] of await p.evaluate(async ([ks, S]) => { const out = []; for (const k of ks) { const im = new Image(); im.src = __.v.thumbs.live(k, S); await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); out.push([k, c.toDataURL('image/webp', .88)]); } return out; }, [keys.slice(i, i + 12), S])) all.set(k, Buffer.from(u.split(',')[1], 'base64'));
  if (err.length) throw new Error(err.join('\n'));
  mkdirSync(OUT, { recursive: true }); const want = new Set(keys.map(iconFile)); for (const f of readdirSync(OUT)) if (f.endsWith('.webp') && !want.has(f)) rmSync(new URL(f, OUT));
  let sum = 0; for (const [k, d] of all) { writeFileSync(new URL(iconFile(k), OUT), d); sum += d.length; } console.log(`${all.size} simge, ${(sum / 1024).toFixed(0)} KB`);
} finally { await b.close(); await srv.close(); }
