// Bütün dokular tuvalde çizilir, dışarıdan görsel dosyası yüklenmez.
import * as THREE from 'three';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const noise = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${R() < .5 ? 0 : 255},${R() < .5 ? 20 : 235},${R() < .5 ? 0 : 220},${R() * a})`; const r = 1 + R() * 3; x.fillRect(R() * w, R() * h, r, r); } };

export const FLOOR = { // bir döşeme = 2 m
  eski(x) { // eski apartman karosu: soluk ama desenli, birkaç çatlağı var
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const X = i * 128, Y = j * 128, k = R() * 8; x.fillStyle = `rgb(${240 - k},${226 - k},${196 - k})`; x.fillRect(X, Y, 128, 128);
      x.save(); x.beginPath(); x.rect(X, Y, 128, 128); x.clip();
      for (const [a, b] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { x.fillStyle = '#e3bd92'; x.beginPath(); x.arc(X + a, Y + b, 46, 0, 7); x.fill(); x.fillStyle = '#f0e2c4'; x.beginPath(); x.arc(X + a, Y + b, 33, 0, 7); x.fill(); x.fillStyle = '#dba277'; x.beginPath(); x.arc(X + a, Y + b, 13, 0, 7); x.fill(); }
      x.translate(X + 64, Y + 64); x.rotate(Math.PI / 4); x.fillStyle = '#b5cdb8'; x.fillRect(-21, -21, 42, 42); x.fillStyle = '#f0e2c4'; x.fillRect(-10, -10, 20, 20); x.restore();
      x.strokeStyle = 'rgba(150,115,80,.35)'; x.lineWidth = 2; x.strokeRect(X, Y, 128, 128);
    }
    x.strokeStyle = 'rgba(110,78,52,.6)'; x.lineWidth = 2.5; for (const [a, b] of [[150, 40], [300, 350]]) { x.beginPath(); x.moveTo(a, b); let p = a, q = b; for (let i = 0; i < 4; i++) x.lineTo(p += R() * 30 - 4, q += R() * 26 - 4); x.stroke(); }
    noise(x, 512, 512, 260, .05);
  },
  lamine(x) { for (let r = 0; r < 8; r++) { let p = -((r * 97) % 200); while (p < 512) { const k = R() * 26; x.fillStyle = `rgb(${214 + k},${152 + k},${92 + k * .8})`; x.fillRect(p + 1, r * 64 + 1, 198, 62); x.strokeStyle = 'rgba(120,75,35,.2)'; for (let i = 0; i < 3; i++) { const y = r * 64 + 12 + i * 18; x.beginPath(); x.moveTo(p, y); x.bezierCurveTo(p + 60, y + R() * 12 - 6, p + 130, y + R() * 12 - 6, p + 198, y); x.stroke(); } p += 200; } } },
  dama(x) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#fbf3e0' : '#e2574a'; x.fillRect(i * 128, j * 128, 128, 128); } x.strokeStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i <= 4; i++) { x.strokeRect(i * 128, -5, 128, 530); x.strokeRect(-5, i * 128, 530, 128); } noise(x, 512, 512, 400, .04); },
  hali(x) {
    x.fillStyle = '#4a78bd'; x.fillRect(0, 0, 512, 512); const h = 512 / 6, w = 512 / 6;
    for (let j = -1; j < 8; j++) for (let i = -1; i < 7; i++) {
      const cx = i * w + (j % 2 ? w / 2 : 0), cy = j * h, k = (((i * 7 + (j % 6) * 5) % 9) + 9) % 9; x.beginPath(); for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3 + Math.PI / 6; x.lineTo(cx + Math.cos(t) * 43, cy + Math.sin(t) * 43); } x.closePath();
      x.fillStyle = k === 4 ? '#7fdcc4' : k === 1 ? '#ffd166' : ['#6c9fe0', '#5f92d6', '#7aabe8'][((i + j) % 3 + 3) % 3]; x.fill();
    }
    noise(x, 512, 512, 1600, .035);
  },
  mermer(x) { // açık mermer, altın derz, köşelerde koyu baklava
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const X = i * 256, Y = j * 256; x.fillStyle = (i + j) % 2 ? '#e8e0ee' : '#fbf6f0'; x.fillRect(X, Y, 256, 256); x.save(); x.beginPath(); x.rect(X, Y, 256, 256); x.clip();
      for (let k = 0; k < 5; k++) { let p = X + R() * 256, q = Y - 10; for (const [lw, a] of [[9, .1], [2.2, .3]]) { x.strokeStyle = `rgba(150,130,175,${a})`; x.lineWidth = lw; x.beginPath(); x.moveTo(p, q); for (let m = 0; m < 6; m++) x.lineTo(p + Math.sin(k * 3 + m * 1.7) * 46, q + (m + 1) * 48); x.stroke(); } } x.restore();
    }
    x.strokeStyle = '#e2b95a'; x.lineWidth = 5; for (const p of [0, 256, 512]) { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 512); x.moveTo(0, p); x.lineTo(512, p); x.stroke(); }
    for (const a of [0, 256, 512]) for (const b of [0, 256, 512]) { x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillStyle = '#e2b95a'; x.fillRect(-29, -29, 58, 58); x.fillStyle = '#5b4a72'; x.fillRect(-23, -23, 46, 46); x.restore(); }
  },
  neon(x) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#6a5cc0' : '#5d4fb0'; x.fillRect(i * 128, j * 128, 128, 128); } for (const [w, a] of [[18, .16], [9, .35], [3.5, 1]]) { x.strokeStyle = `rgba(90,250,230,${a})`; x.lineWidth = w; for (const p of [0, 256, 512]) { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 512); x.moveTo(0, p); x.lineTo(512, p); x.stroke(); } x.strokeStyle = `rgba(255,140,210,${a})`; x.strokeRect(80, 80, 96, 96); x.strokeRect(336, 336, 96, 96); } },
};
export const WALL = { // 512 = 2.7 m yükseklik, 2.7 m genişlik
  eski(x) { // üstü krem, altı resmî daire yeşili, yer yer dökülmüş
    x.fillStyle = '#f6e8c8'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#8fc9ae'; x.fillRect(0, 300, 512, 212); x.fillStyle = '#b5744a'; x.fillRect(0, 292, 512, 12);
    for (let i = 0; i < 6; i++) { const a = R() * 512, b = 30 + R() * 420, z = 16 + R() * 24, low = b > 300; for (const [g, c] of [[4, low ? '#74ad92' : '#dcc79c'], [0, low ? '#cfe6d6' : '#e9dcc0']]) { x.fillStyle = c; x.beginPath(); for (let j = 0; j < 10; j++) { const t = j / 10 * 6.28, r = (z + g) * (.7 + ((i * 7 + j * 5) % 7) / 14); x.lineTo(a + Math.cos(t) * r * 1.3, b + Math.sin(t) * r); } x.fill(); } }
    noise(x, 512, 512, 260, .035);
  },
  krem(x) { x.fillStyle = '#fff0d2'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 16; i++) if (i % 2) { x.fillStyle = '#ffe3b4'; x.fillRect(i * 32, 0, 32, 512); } x.fillStyle = '#ffffff'; x.fillRect(0, 326, 512, 14); x.fillStyle = '#ff9f5a'; x.fillRect(0, 340, 512, 172); x.fillStyle = '#f28a42'; for (let i = 0; i < 4; i++) x.fillRect(i * 128 + 14, 362, 100, 124); noise(x, 512, 512, 300, .03); },
  tugla(x) { x.fillStyle = '#ecd5bc'; x.fillRect(0, 0, 512, 512); for (let r = 0; r < 16; r++) for (let i = -1; i < 6; i++) { const k = R() * 40; x.fillStyle = `rgb(${196 + k},${92 + k * .7},${66 + k * .6})`; x.fillRect(i * 102.4 + (r % 2 ? 51 : 0) + 2, r * 32 + 2, 98, 28); } noise(x, 512, 512, 1100, .05); },
  petrol(x) { x.fillStyle = '#12877d'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#ffc61a'; x.fillRect(0, 210, 512, 34); x.fillStyle = '#e5341f'; x.fillRect(0, 252, 512, 34); x.fillStyle = '#f3f2ee'; x.fillRect(0, 294, 512, 12); x.fillStyle = '#0d6a62'; x.fillRect(0, 430, 512, 82); },
  akustik(x) { x.fillStyle = '#24272e'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X = i * 128, Y = j * 128, red = (i * 3 + j * 5) % 7 === 0; for (let k = 0; k < 4; k++) { x.fillStyle = red ? ['#e5341f', '#a82314', '#c92c1a', '#87190d'][k] : ['#474d58', '#2d3138', '#3a3f49', '#23262c'][k]; x.beginPath(); x.moveTo(X + 64, Y + 64); const c = [[0, 0], [128, 0], [128, 128], [0, 128]]; x.lineTo(X + 3 + c[k][0] * .955, Y + 3 + c[k][1] * .955); const n = c[(k + 1) % 4]; x.lineTo(X + 3 + n[0] * .955, Y + 3 + n[1] * .955); x.fill(); } } },
  devre(x) { x.fillStyle = '#12202a'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { let p = Math.round(R() * 16) * 32, q = Math.round(R() * 16) * 32; const pts = [[p, q]]; for (let j = 0; j < 4; j++) { const d = 32 * (1 + (R() * 3 | 0)); if (j % 2) q += R() < .5 ? d : -d; else p += R() < .5 ? d : -d; pts.push([p, q]); } const c = i % 5 === 0 ? '255,130,40' : '46,230,205'; for (const [w, a] of [[9, .12], [2.5, .95]]) { x.strokeStyle = x.fillStyle = `rgba(${c},${a})`; x.lineWidth = w; x.beginPath(); pts.forEach((k, m) => m ? x.lineTo(...k) : x.moveTo(...k)); x.stroke(); x.beginPath(); x.arc(p, q, w * .8 + 3, 0, 7); x.fill(); } } },
};
const store = {};
export function surface(kind, id) { const key = kind + id; if (!store[key]) { const [c, x] = cv(512, 512); (kind === 'floor' ? FLOOR : WALL)[id](x); store[key] = tex(c, true); } return store[key]; }
export function swatch(kind, id) { const src = surface(kind, id).image, [c, x] = cv(160, 160); x.drawImage(src, 0, 0, 512, 512, 0, 0, 160, 160); return c.toDataURL('image/jpeg', .85); }

// ---------- ekran atlası: 8 sütun x 4 satır, her oyunun 2 karesi ----------
export const CELL = { off: 8, idle: 9, virus: 10, isi: 11, nonet: 12, bad: 13, hack: 14, live: 15 };
export function screenAtlas() {
  const S = 256, [c, x] = cv(S * 8, S * 4);
  const rect = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); }, circ = (a, b, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, poly = (p, f) => { x.fillStyle = f; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.fill(); };
  const txt = (t, a, b, z, f, al = 'center') => { x.fillStyle = f; x.font = `700 ${z}px "Rubik Variable",sans-serif`; x.textAlign = al; x.fillText(t, a, b); };
  const draw = [
    f => { rect(0, 0, S, S, '#1d6b3c'); rect(18, 18, 220, 220, '#23814a'); for (let i = 0; i < 12; i++) { rect(28 + (i % 6) * 34, 172 + (i / 6 | 0) * 38, 30, 34, '#f7f0dc'); txt(1 + (i * 5 + f) % 13, 43 + (i % 6) * 34, 197 + (i / 6 | 0) * 38, 20, ['#d9241c', '#1d1f24', '#2d5fa8', '#d98f1a'][i % 4]); } rect(20, 164, 216, 5, '#8a5a34'); for (const [a, b] of [[128, 44], [44, 100], [212, 100]]) { circ(a, b, 20, '#ffc61a'); circ(a, b - 4, 9, '#6b4428'); } rect(100, 84, 26, 32, '#f7f0dc'); rect(130, 84 + f * 5, 26, 32, '#f7f0dc'); txt('9', 143, 108 + f * 5, 20, '#d9241c'); },
    f => { rect(0, 0, S, S, '#f3f2ee'); rect(0, 0, S, 30, '#d9241c'); circ(16, 15, 8, '#fff'); rect(60, 8, 130, 14, '#fff'); rect(10, 42, 160, 100, '#2b3340'); poly([[70 + f * 6, 68], [70 + f * 6, 116], [112 + f * 6, 92]], '#fff'); rect(10, 146, 60 + f * 40, 5, '#d9241c'); for (let i = 0; i < 4; i++) { rect(180, 42 + i * 48, 66, 38, ['#ffc61a', '#0d7a72', '#e06a92', '#2d78d0'][i]); } for (let i = 0; i < 5; i++) rect(10, 164 + i * 17, 90 + (i * 37 + f * 20) % 60, 9, '#c4c8ce'); },
    f => { rect(0, 0, S, S, '#7ec8f2'); circ(210, 40, 20, '#fff3b0'); for (let i = 0; i < 10; i++) { const h = [3, 4, 4, 2, 2, 3, 5, 5, 4, 3][(i + f) % 10]; for (let j = 0; j < h; j++) { rect(i * 26, 230 - j * 26, 26, 26, j === h - 1 ? '#5cb338' : '#8a5a34'); rect(i * 26 + 4, 236 - j * 26, 8, 8, j === h - 1 ? '#78cf50' : '#a06f45'); } } rect(110, 80, 20, 60, '#6b4428'); rect(84, 40, 72, 50, '#3f8f4a'); rect(190, 158, 40, 98, '#d9b48a'); rect(196, 140 - f * 4, 28, 30, '#e8b48a'); },
    f => { rect(0, 0, S, S, '#2f6b3a'); poly([[0, 256], [256, 0], [256, 44], [44, 256]], '#c9a86a'); poly([[0, 90], [170, 256], [140, 256], [0, 120]], '#3aa0c8'); for (let i = 0; i < 14; i++) circ((i * 71) % 256, (i * 113) % 256, 13, '#1f4d29'); for (let i = 0; i < 5; i++) { circ(90 + i * 18 + f * 4, 170 - i * 18, 7, '#2d78d0'); circ(170 + i * 12, 86 - i * 14 + f * 4, 7, '#e5341f'); } circ(128, 128, 16, '#ffc61a'); circ(128, 128, 30 + f * 8, 'rgba(255,240,140,.25)'); rect(60, 226, 136, 26, '#1d1f24'); for (let i = 0; i < 5; i++) rect(68 + i * 25, 230, 19, 18, ['#ff8a3d', '#59d7ff', '#8be06a', '#ffc61a', '#e06a92'][i]); rect(200, 200, 52, 52, '#14301a'); },
    f => { rect(0, 0, S, 110, '#d9c79a'); rect(0, 110, S, 146, '#b89a62'); rect(0, 40, 80, 110, '#a88a55'); rect(176, 60, 80, 90, '#c2a468'); rect(100, 76, 46, 60, '#6b5a3a'); rect(118, 96, 12, 36, '#24272e'); circ(124, 90, 7, '#24272e'); poly([[150, 256], [178, 170], [200, 170], [236, 256]], '#2c2f36'); poly([[160, 176], [168, 150], [178, 150], [190, 190]], '#3a3f49'); if (f) { circ(170, 146, 18, '#ffe14a'); circ(170, 146, 9, '#fff'); } x.strokeStyle = '#7dff6a'; x.lineWidth = 3; x.beginPath(); for (const [a, b, d, e] of [[124, 74, 124, 86], [124, 106, 124, 118], [102, 96, 114, 96], [134, 96, 146, 96]]) { x.moveTo(a, b); x.lineTo(d, e); } x.stroke(); txt('+87', 34, 244, 26, '#fff'); txt('24', 226, 30, 24, '#fff'); },
    f => { for (let i = 0; i < 8; i++) rect(i * 32, 60, 32, 196, i % 2 ? '#3a9a48' : '#44a852'); rect(0, 0, S, 60, '#2b3340'); for (let i = 0; i < 60; i++) circ((i * 47) % 256, 10 + (i * 13) % 44, 4, ['#e5341f', '#ffc61a', '#f3f2ee'][i % 3]); x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(-4, 90, 60, 110); x.beginPath(); x.arc(200, 150, 44, 0, 7); x.stroke(); for (let i = 0; i < 6; i++) { const a = 40 + (i * 61) % 190 + f * 5, b = 92 + (i * 43) % 120; rect(a - 6, b, 12, 18, i % 2 ? '#e5341f' : '#ffc61a'); circ(a, b - 5, 6, '#e8b48a'); rect(a - 5, b + 18, 10, 9, '#fff'); } circ(128 + f * 12, 170, 6, '#fff'); rect(70, 6, 116, 22, '#1d1f24'); txt('GS 2-1 FB'.replace('GS', 'EV').replace('FB', 'DEP'), 128, 23, 17, '#fff'); },
    f => { const g = x.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, '#ff8a3d'); g.addColorStop(1, '#ffd9a0'); x.fillStyle = g; x.fillRect(0, 0, S, 140); for (let i = 0; i < 7; i++) rect(i * 38, 50 + (i * 37) % 50, 34, 100, '#6b5468'); poly([[90, 130], [166, 130], [256, 256], [0, 256]], '#3a3f49'); for (let i = 0; i < 3; i++) rect(125 - i, 144 + i * 36 + f * 14, 6 + i * 2, 18, '#ffe14a'); rect(92, 176, 72, 40, '#d9241c'); rect(102, 158, 52, 22, '#2b3340'); rect(94, 196, 14, 9, '#ffe9a0'); rect(148, 196, 14, 9, '#ffe9a0'); circ(34, 222, 26, '#1d3a2a'); circ(34, 222, 5, '#59d7ff'); for (let i = 0; i < 4; i++) poly([[190 + i * 15, 12], [197 + i * 15, 26], [183 + i * 15, 26]], '#ffc61a'); },
    f => { rect(0, 0, S, S, '#0f1c26'); for (let i = 0; i < 9; i++) { const h = 90 + (i * 53) % 100; rect(i * 29, 190 - h, 26, h, i % 2 ? '#1c3442' : '#234354'); for (let j = 0; j < h / 14 - 1; j++) if ((i * j + f) % 3) rect(i * 29 + 5 + (j % 2) * 9, 196 - h + j * 14, 6, 6, ['#2ee6cd', '#ff7a2a', '#ffe14a'][(i + j) % 3]); } rect(0, 190, S, 66, '#15262f'); for (let i = 0; i < 6; i++) rect(i * 48 + f * 8, 206 + (i % 3) * 14, 34, 3, '#2ee6cd'); rect(116, 130, 26, 60, '#0a0d10'); circ(129, 122, 12, '#0a0d10'); rect(112, 138, 34, 6, '#ff7a2a'); rect(20, 20, 64, 26, '#ff7a2a'); txt('2099', 52, 40, 20, '#0f1c26'); },
    () => rect(0, 0, S, S, '#15171b'),
    f => { const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#0d7a72'); g.addColorStop(1, '#0a4a55'); x.fillStyle = g; x.fillRect(0, 0, S, S); circ(128, 108, 42, '#ffc61a'); poly([[116, 86], [116, 130], [152, 108]], '#1d1f24'); txt('MASA BOŞ', 128, 184, 26, '#fff'); if (f) rect(80, 200, 96, 5, '#ffc61a'); rect(0, 236, S, 20, '#08343b'); },
    f => { rect(0, 0, S, S, '#2a0c14'); for (let i = 0; i < 6; i++) { const a = 10 + (i * 47 + f * 9) % 130, b = 14 + i * 34; rect(a, b, 116, 54, '#f3f2ee'); rect(a, b, 116, 14, '#e5341f'); txt('VİRÜS!', a + 58, b + 40, 20, '#e5341f'); } },
    f => { rect(0, 0, S, S, '#1440c8'); txt(':(', 58, 100, 72, '#fff'); txt('AŞIRI ISINMA', 128, 160, 27, '#fff'); if (f) rect(36, 190, 184, 8, '#fff'); },
    f => { rect(0, 0, S, S, '#e9e7e1'); for (let i = 0; i < 3; i++) { x.strokeStyle = i <= f ? '#8b919b' : '#cfd3d8'; x.lineWidth = 12; x.beginPath(); x.arc(128, 140, 24 + i * 24, -2.3, -.84); x.stroke(); } circ(128, 138, 10, '#8b919b'); rect(60, 30, 14, 150, '#e5341f'); x.save(); x.translate(128, 110); x.rotate(.8); rect(-90, -6, 180, 12, '#e5341f'); x.restore(); txt('İNTERNET YOK', 128, 214, 25, '#1d1f24'); },
    f => { rect(0, 0, S, S, '#ffc61a'); for (let i = -2; i < 9; i++) poly([[i * 44, 0], [i * 44 + 22, 0], [i * 44 - 22, 44], [i * 44 - 44, 44]], '#1d1f24'); txt('EKİPMAN', 128, 132, 34, '#1d1f24'); txt('BOZUK', 128, 172, 34, f ? '#e5341f' : '#1d1f24'); },
    f => { rect(0, 0, S, S, '#021a0a'); x.font = '700 22px monospace'; x.textAlign = 'center'; for (let i = 0; i < 12; i++) for (let j = 0; j < 11; j++) { const h = (i * 5 + f * 3) % 11, d = (j - h + 11) % 11; x.fillStyle = d === 10 ? '#e8ffe8' : `rgba(60,255,110,${.15 + d * .07})`; x.fillText('01₺#$%&@?!7X'[(i * 7 + j * 3 + f) % 12], 12 + i * 21, 24 + j * 23); } rect(48, 98, 160, 60, '#021a0a'); x.strokeStyle = '#3cff6e'; x.lineWidth = 4; x.strokeRect(48, 98, 160, 60); txt('HACK %' + (f ? 87 : 64), 128, 137, 26, '#3cff6e'); },
    f => { const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#7a2fd0'); g.addColorStop(1, '#ff4f9a'); x.fillStyle = g; x.fillRect(0, 0, S, S); circ(128, 118, 54, '#ffd2ae'); circ(128, 92, 58, '#ffd24a'); rect(78, 92, 100, 40, '#ffd2ae'); for (const a of [-1, 1]) circ(128 + a * 24, 116, 8, '#24242c'); x.strokeStyle = '#24242c'; x.lineWidth = 5; x.beginPath(); x.arc(128, 132, 16 + f * 4, .3, 2.84); x.stroke(); rect(14, 14, 92, 32, '#e5341f'); txt('CANLI', 60, 38, 24, '#fff'); for (let i = 0; i < 4; i++) rect(14, 206 + i * 11, 60 + (i * 43 + f * 30) % 80, 7, 'rgba(255,255,255,.7)'); },
  ];
  draw.forEach((d, i) => { for (const f of [0, 1]) { const n = i * 2 + f; x.save(); x.translate((n % 8) * S, (n / 8 | 0) * S); x.beginPath(); x.rect(0, 0, S, S); x.clip(); d(f); x.restore(); } });
  const t = tex(c); t.generateMipmaps = true; return t;
}
export function atlasUV(cell, frame, u, v) { const n = cell * 2 + frame, a = n % 8, b = n / 8 | 0, m = .006; return [(a + m + u * (1 - 2 * m)) / 8, 1 - (b + m + (1 - v) * (1 - 2 * m)) / 4]; }

// Boş ekranlar: oyuncunun çizimi varsa ekran koruyucu gibi gezinir. Poster 3:4, ekran geniş olduğundan dokuda dar çizilir.
let idle0;
export function idleCell(t, art) {
  const S = 256, x = t.image.getContext('2d'), X = (CELL.idle * 2 % 8) * S, Y = (CELL.idle * 2 >> 3) * S;
  if (!idle0) { const [k, y] = cv(S * 2, S); y.drawImage(t.image, X, Y, S * 2, S, 0, 0, S * 2, S); idle0 = k; }
  x.save(); x.imageSmoothingEnabled = false;
  for (const f of [0, 1]) { const a = X + f * S; if (!art) { x.drawImage(idle0, f * S, 0, S, S, a, Y, S, S); continue; } x.fillStyle = f ? '#6a3fb8' : '#18a79b'; x.fillRect(a, Y, S, S); x.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 5; i++) x.fillRect(a, Y + 10 + i * 52, S, 20); x.fillStyle = '#2b1a2b'; x.fillRect(a + 18 + f * 106, Y + 9, 114, 238); x.drawImage(art, a + 23 + f * 106, Y + 16, 104, 224); }
  x.restore(); t.needsUpdate = true;
}
// Ay yıldızlı bayrak, resmî ölçülerle (G = boy)
export function bayrak() {
  const G = 256, [c, x] = cv(G * 1.5, G); x.fillStyle = '#e30a17'; x.fillRect(0, 0, G * 1.5, G); const o = (a, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(a * G, G / 2, r * G, 0, 7); x.fill(); };
  o(.5, .25, '#fff'); o(.5625, .2, '#e30a17'); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = (i % 2 ? .0477 : .125) * G, a = Math.PI + i * Math.PI / 5; x.lineTo(.8208 * G + Math.cos(a) * r, G / 2 + Math.sin(a) * r); } x.fill(); return tex(c);
}

export function signTex(name, neon) {
  const [c, x] = cv(1024, neon ? 256 : 192), h = c.height; const t = tex(c);
  t.userData = { draw(n) {
    x.clearRect(0, 0, 1024, h); x.textAlign = 'center'; x.textBaseline = 'middle';
    let z = neon ? 130 : 112; const font = k => `400 ${k}px "Paytone One","Rubik Variable",sans-serif`; x.font = font(z); while (x.measureText(n).width > (neon ? 940 : 800) && z > 30) x.font = font(z -= 4);
    if (neon) { for (const [w, a] of [[34, .1], [20, .18], [9, .5]]) { x.strokeStyle = `rgba(255,90,40,${a})`; x.lineWidth = w; x.lineJoin = 'round'; x.strokeText(n, 512, h / 2); } x.fillStyle = '#fff0dc'; x.fillText(n, 512, h / 2); }
    else { x.fillStyle = '#e5341f'; x.fillRect(0, 0, 1024, h); x.fillStyle = '#ffc61a'; x.fillRect(0, 0, 1024, 14); x.fillRect(0, h - 14, 1024, 14); x.fillStyle = '#7a1408'; x.fillText(n, 516, h / 2 + 8); x.fillStyle = '#fff'; x.fillText(n, 512, h / 2 + 2); for (const a of [54, 970]) { x.fillStyle = '#ffc61a'; x.beginPath(); x.arc(a, h / 2, 34, 0, 7); x.fill(); x.fillStyle = '#e5341f'; x.font = font(48); x.fillText('@', a, h / 2 + 1); } }
    t.needsUpdate = true;
  } }; t.userData.draw(name); return t;
}
export function posters() {
  const [c, x] = cv(768, 256); const P = [['#e5341f', '#ffc61a', 'KONTRA', 'VURUŞ'], ['#0d7a72', '#f3f2ee', 'LİG', 'DESTANI'], ['#1d1f24', '#ff8a3d', 'NEON', '2099'], ['#ffc61a', '#1d1f24', 'OKEY', '101']];
  P.forEach(([a, b, t, u], i) => { const X = i * 192; x.fillStyle = a; x.fillRect(X, 0, 192, 256); x.fillStyle = b; x.beginPath(); if (i === 0) { x.arc(X + 96, 104, 60, 0, 7); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(X + 96, 104, 44, 0, 7); x.fill(); x.fillStyle = b; x.fillRect(X + 92, 30, 8, 148); x.fillRect(X + 22, 100, 148, 8); } if (i === 1) { x.moveTo(X + 96, 20); x.lineTo(X + 124, 120); x.lineTo(X + 104, 170); x.lineTo(X + 88, 170); x.lineTo(X + 68, 120); x.fill(); x.fillRect(X + 50, 128, 92, 12); } if (i === 2) for (let k = 0; k < 7; k++) x.fillRect(X + 14 + k * 24, 170 - (k * 47) % 110 - 30, 18, (k * 47) % 110 + 30); if (i === 3) for (let k = 0; k < 3; k++) { x.fillStyle = b; x.fillRect(X + 24 + k * 50, 50 + k * 18, 44, 62); x.fillStyle = a; x.font = '700 34px sans-serif'; x.textAlign = 'center'; x.fillText([1, 0, 1][k], X + 46 + k * 50, 93 + k * 18); } x.fillStyle = i === 3 ? '#1d1f24' : '#fff'; x.font = '400 34px "Paytone One",sans-serif'; x.textAlign = 'center'; x.fillText(t, X + 96, 210); x.fillText(u, X + 96, 242); });
  return tex(c);
}
export function label(text, bg = '#ffc61a', fg = '#1d1f24', w = 512, h = 160) { const [c, x] = cv(w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 84; x.font = `400 ${z}px "Paytone One",sans-serif`; while (x.measureText(text).width > w - 60) x.font = `400 ${z -= 4}px "Paytone One",sans-serif`; x.fillText(text, w / 2, h / 2 + 4); return tex(c); }
export function ground(place = 'mahalle') {
  const [c, x] = cv(512, 512), fill = f => { x.fillStyle = f; x.fillRect(0, 0, 512, 512); };
  if (place === 'mahalle') { fill('#d8c4a8'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const k = R() * 14, odd = (i + j) % 2; x.fillStyle = odd ? `rgb(${238 - k},${220 - k},${192 - k})` : `rgb(${230 - k},${204 - k},${172 - k})`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }
  if (place === 'sahil') for (let i = 0; i < 8; i++) { const k = R() * 16; x.fillStyle = `rgb(${236 - k},${204 - k},${156 - k})`; x.fillRect(0, i * 64, 512, 64); x.fillStyle = 'rgba(150,100,60,.45)'; x.fillRect(0, i * 64, 512, 4); for (const a of [((i * 197) % 512)]) { x.fillRect(a, i * 64, 4, 64); x.beginPath(); x.arc(a + 16, i * 64 + 32, 4, 0, 7); x.arc(a - 12, i * 64 + 32, 4, 0, 7); x.fill(); } }
  if (place === 'kis') { fill('#eef5fc'); for (let i = 0; i < 60; i++) { x.fillStyle = i % 3 ? 'rgba(190,212,236,.35)' : 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(R() * 512, R() * 512, 14 + R() * 40, 6 + R() * 14, R() * .6, 0, 7); x.fill(); } }
  if (place === 'gece') { fill('#2f2f5c'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#3a3a70' : '#353566'; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } x.strokeStyle = 'rgba(255,79,200,.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 128); x.lineTo(512, 128); x.stroke(); x.strokeStyle = 'rgba(70,211,255,.55)'; x.beginPath(); x.moveTo(0, 384); x.lineTo(512, 384); x.stroke(); }
  if (place === 'uzay') { fill('#b9b3cc'); for (let i = 0; i < 26; i++) { const a = R() * 512, b = R() * 512, r = 8 + R() * 30; x.fillStyle = 'rgba(120,112,150,.5)'; x.beginPath(); x.ellipse(a, b, r, r * .8, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(214,208,230,.8)'; x.beginPath(); x.ellipse(a + r * .12, b + r * .16, r * .8, r * .62, 0, 0, 7); x.fill(); } }
  noise(x, 512, 512, 400, .035); return tex(c, true);
}

// ---------- yüz ifadeleri: 8 sütun x 2 satır ----------
export const FACE = { normal: 0, blink: 1, happy: 2, sad: 3, angry: 4, shock: 5, sleep: 6, smirk: 7, love: 8, dizzy: 9, money: 10, laugh: 11, focus: 12, cry: 13, mask: 14, bored: 15 };
export function faceAtlas() {
  const S = 160, [c, x] = cv(S * 8, S * 2), K = '#2b2330'; x.lineCap = x.lineJoin = 'round';
  const dot = (a, b, r, f = K) => { x.fillStyle = f; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, line = (p, w = 6, f = K) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.stroke(); };
  const arc = (a, b, r, s0, s1, w = 6, f = K) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(a, b, r, s0, s1); x.stroke(); }, P = Math.PI;
  const L = 46, Q = 114, Y = 70; // göz merkezleri
  const eye = (a, r = 13) => { x.fillStyle = K; x.beginPath(); x.ellipse(a, Y, r, r * 1.35, 0, 0, 7); x.fill(); dot(a + 4, Y - 6, 5, '#fff'); dot(a - 4, Y + 7, 2.5, '#fff'); }, eyes = r => { eye(L, r); eye(Q, r); };
  const brow = (l, r, y = 42) => { line([[L - 13, y + l], [L + 13, y - l]], 7); line([[Q - 13, y - r], [Q + 13, y + r]], 7); }, cheek = (f = 'rgba(255,110,110,.5)') => { for (const a of [24, 136]) { x.fillStyle = f; x.beginPath(); x.ellipse(a, 100, 14, 9, 0, 0, 7); x.fill(); } };
  const smile = (w = 15, y = 104) => arc(80, y, w, .25, P - .25), open = (w = 20, h = 20, y = 104) => { x.fillStyle = '#7a1f2e'; x.beginPath(); x.moveTo(80 - w, y); x.quadraticCurveTo(80, y + h * 2, 80 + w, y); x.closePath(); x.fill(); x.fillStyle = '#ff8f9a'; x.beginPath(); x.ellipse(80, y + h * .72, w * .5, h * .3, 0, 0, 7); x.fill(); };
  const heart = (a, b, r) => { x.fillStyle = '#ff3f62'; x.beginPath(); x.moveTo(a, b + r); x.bezierCurveTo(a - r * 1.7, b - r * .2, a - r * .8, b - r * 1.3, a, b - r * .4); x.bezierCurveTo(a + r * .8, b - r * 1.3, a + r * 1.7, b - r * .2, a, b + r); x.fill(); };
  const D = [
    () => { cheek(); eyes(); smile(); },
    () => { cheek(); line([[L - 13, Y + 2], [L + 13, Y + 2]], 7); line([[Q - 13, Y + 2], [Q + 13, Y + 2]], 7); smile(); },
    () => { cheek(); arc(L, Y + 8, 14, P + .2, -.2, 8); arc(Q, Y + 8, 14, P + .2, -.2, 8); open(); },
    () => { eyes(12); brow(6, 6); arc(80, 122, 15, P + .3, -.3); },
    () => { eyes(12); brow(-9, -9, 48); line([[62, 112], [74, 106], [86, 112], [98, 106]], 6); cheek('rgba(255,60,40,.55)'); },
    () => { for (const a of [L, Q]) { dot(a, Y, 19, K); dot(a, Y, 15, '#fff'); dot(a, Y, 6); } brow(0, 0, 36); x.fillStyle = '#7a1f2e'; x.beginPath(); x.ellipse(80, 116, 10, 14, 0, 0, 7); x.fill(); },
    () => { cheek(); arc(L, Y - 2, 13, .2, P - .2, 7); arc(Q, Y - 2, 13, .2, P - .2, 7); dot(80, 112, 7); },
    () => { cheek(); eyes(); brow(-5, 5, 44); x.strokeStyle = K; x.lineWidth = 6; x.beginPath(); x.moveTo(66, 108); x.quadraticCurveTo(84, 120, 100, 102); x.stroke(); },
    () => { cheek(); heart(L, Y, 16); heart(Q, Y, 16); open(18, 18); },
    () => { for (const a of [L, Q]) { line([[a - 11, Y - 11], [a + 11, Y + 11]], 7); line([[a + 11, Y - 11], [a - 11, Y + 11]], 7); } line([[58, 110], [69, 104], [80, 110], [91, 104], [102, 110]], 6); },
    () => { cheek(); for (const a of [L, Q]) { dot(a, Y, 17, '#ffc61a'); x.fillStyle = '#7a4a00'; x.font = '700 26px sans-serif'; x.textAlign = 'center'; x.fillText('₺', a, Y + 9); } open(20, 20); },
    () => { cheek(); for (const [a, d] of [[L, 1], [Q, -1]]) line([[a - 11 * d, Y - 10], [a + 9 * d, Y], [a - 11 * d, Y + 10]], 8); open(24, 26, 98); },
    () => { cheek(); eyes(11); brow(-6, -6, 48); line([[70, 108], [90, 108]], 6); },
    () => { arc(L, Y + 8, 14, P + .2, -.2, 8); arc(Q, Y + 8, 14, P + .2, -.2, 8); for (const a of [L, Q]) { x.fillStyle = '#59c7ff'; x.fillRect(a - 7, Y + 8, 14, 56); } x.fillStyle = '#7a1f2e'; x.beginPath(); x.ellipse(80, 112, 15, 12, 0, 0, 7); x.fill(); },
    () => { x.fillStyle = '#fbf8f0'; x.beginPath(); x.ellipse(80, 82, 72, 76, 0, 0, 7); x.fill(); arc(L, Y + 4, 16, P + .3, -.3, 7); arc(Q, Y + 4, 16, P + .3, -.3, 7); line([[52, 104], [80, 98], [108, 104]], 7); smile(24, 104); line([[80, 126], [80, 144]], 7); cheek('rgba(255,90,110,.7)'); },
    () => { for (const a of [L, Q]) { eye(a, 12); x.fillStyle = '#e8b896'; x.fillRect(a - 16, Y - 22, 32, 18); line([[a - 14, Y - 4], [a + 14, Y - 4]], 6); } line([[66, 110], [94, 110]], 6); },
  ];
  D.forEach((f, i) => { x.save(); x.translate((i % 8) * S, (i / 8 | 0) * S); f(); x.restore(); });
  const t = tex(c); t.colorSpace = THREE.NoColorSpace; return t;
}

// ---------- parçacık simgeleri: 8 x 4, renkle çarpılır ----------
export const SP = { soft: 0, star: 1, heart: 2, spark: 3, paper: 4, puff: 5, note: 6, note2: 7, zzz: 8, anger: 9, drop: 10, bolt: 11, snow: 12, coin: 13, bang: 14, ask: 15, ring: 16, zero: 17, one: 18, ribbon: 19, leaf: 20, paw: 21, flame: 22, tl: 23, smile: 24, sad: 25, crown: 26, cross: 27 };
export function spriteAtlas() {
  const S = 96, [c, x] = cv(S * 8, S * 4), K = '#2b1a2b', H = S / 2; x.lineCap = x.lineJoin = 'round';
  const shape = (f, fill = '#fff', w = 8) => { x.beginPath(); f(); x.closePath(); x.strokeStyle = K; x.lineWidth = w; x.stroke(); x.fillStyle = fill; x.fill(); };
  const starP = (n, R0, r0, rot = -Math.PI / 2) => () => { for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r0 : R0; x.lineTo(H + Math.cos(a) * r, H + Math.sin(a) * r); } };
  const text = (t, z = 78, fill = '#fff') => { x.font = `400 ${z}px "Paytone One",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = K; x.lineWidth = 12; x.strokeText(t, H, H + 4); x.fillStyle = fill; x.fillText(t, H, H + 4); };
  const rad = (stops, r = H) => { const g = x.createRadialGradient(H, H, 0, H, H, r); stops.forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, S, S); };
  const D = [
    () => rad([[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]),
    () => shape(starP(5, 40, 18)), () => shape(() => { x.moveTo(H, 82); x.bezierCurveTo(-8, 48, 18, 4, H, 30); x.bezierCurveTo(78, 4, 104, 48, H, 82); }),
    () => { x.fillStyle = '#fff'; x.beginPath(); starP(4, 46, 9)(); x.fill(); }, () => { x.fillStyle = '#fff'; x.fillRect(22, 30, 52, 36); },
    () => { x.fillStyle = 'rgba(255,255,255,.92)'; for (const [a, b, r] of [[48, 52, 26], [28, 56, 17], [68, 56, 18], [40, 34, 17], [60, 36, 15]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } },
    () => { x.strokeStyle = K; x.lineWidth = 18; const p = () => { x.beginPath(); x.moveTo(44, 68); x.lineTo(44, 20); x.quadraticCurveTo(52, 34, 70, 34); x.stroke(); }; p(); shape(() => x.ellipse(34, 70, 15, 11, -.3, 0, 7), '#fff', 9); x.strokeStyle = '#fff'; x.lineWidth = 9; p(); },
    () => { const p = () => { x.beginPath(); x.moveTo(32, 70); x.lineTo(32, 26); x.lineTo(74, 18); x.lineTo(74, 60); x.stroke(); }; x.strokeStyle = K; x.lineWidth = 18; p(); for (const [a, b] of [[23, 72], [65, 62]]) shape(() => x.ellipse(a, b, 13, 10, -.3, 0, 7), '#fff', 9); x.strokeStyle = '#fff'; x.lineWidth = 9; p(); },
    () => text('Z', 66), () => { for (let i = 0; i < 4; i++) { x.save(); x.translate(H, H); x.rotate(i * Math.PI / 2 + .3); for (const [f, w] of [[K, 20], ['#fff', 11]]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(10, 36); x.quadraticCurveTo(10, 10, 36, 10); x.stroke(); } x.restore(); } },
    () => shape(() => { x.moveTo(H, 8); x.quadraticCurveTo(82, 56, H, 86); x.quadraticCurveTo(14, 56, H, 8); }), () => shape(() => { for (const p of [[56, 6], [22, 54], [44, 54], [36, 90], [76, 38], [52, 38]]) x.lineTo(...p); }),
    () => { x.strokeStyle = '#fff'; x.lineWidth = 7; for (let i = 0; i < 3; i++) { x.save(); x.translate(H, H); x.rotate(i * Math.PI / 3); x.beginPath(); x.moveTo(0, -36); x.lineTo(0, 36); for (const s of [-1, 1]) { x.moveTo(-11, s * 34); x.lineTo(0, s * 22); x.lineTo(11, s * 34); } x.stroke(); x.restore(); } },
    () => { shape(() => x.arc(H, H, 38, 0, 7)); x.strokeStyle = 'rgba(43,26,43,.35)'; x.lineWidth = 5; x.beginPath(); x.arc(H, H, 28, 0, 7); x.stroke(); x.font = '700 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(43,26,43,.6)'; x.fillText('₺', H, H + 3); },
    () => text('!'), () => text('?'), () => { x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(H, H, 38, 0, 7); x.stroke(); }, () => text('0', 60), () => text('1', 60),
    () => { x.strokeStyle = '#fff'; x.lineWidth = 13; x.beginPath(); x.moveTo(20, 74); x.bezierCurveTo(20, 30, 56, 80, 50, 40); x.bezierCurveTo(46, 16, 74, 20, 78, 24); x.stroke(); },
    () => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(12, 84); x.quadraticCurveTo(10, 16, 84, 12); x.quadraticCurveTo(82, 84, 12, 84); x.fill(); },
    () => { shape(() => x.ellipse(H, 62, 24, 19, 0, 0, 7)); for (const [a, b] of [[18, 40], [37, 24], [60, 24], [78, 40]]) shape(() => x.ellipse(a, b, 9, 12, 0, 0, 7)); },
    () => shape(() => { x.moveTo(H, 6); x.bezierCurveTo(90, 44, 86, 88, H, 90); x.bezierCurveTo(10, 88, 6, 52, 34, 34); x.bezierCurveTo(36, 48, 48, 40, H, 6); }), () => text('₺', 74),
    ...[1, -1].map(m => () => { shape(() => x.arc(H, H, 38, 0, 7)); x.fillStyle = K; for (const a of [-13, 13]) { x.beginPath(); x.ellipse(H + a, 40, 5, 8, 0, 0, 7); x.fill(); } x.strokeStyle = K; x.lineWidth = 6; x.beginPath(); m > 0 ? x.arc(H, 50, 18, .3, 2.84) : x.arc(H, 76, 16, 3.5, 5.9); x.stroke(); }),
    () => shape(() => { for (const p of [[14, 76], [10, 28], [32, 48], [48, 16], [64, 48], [86, 28], [82, 76]]) x.lineTo(...p); }), () => { for (const [f, w] of [[K, 26], ['#fff', 15]]) { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.moveTo(24, 24); x.lineTo(72, 72); x.moveTo(72, 24); x.lineTo(24, 72); x.stroke(); } },
  ];
  D.forEach((f, i) => { x.save(); x.translate((i % 8) * S, (i / 8 | 0) * S); x.beginPath(); x.rect(0, 0, S, S); x.clip(); x.beginPath(); f(); x.restore(); });
  const t = tex(c); t.colorSpace = THREE.NoColorSpace; return t;
}

// Zeminde yumuşak gölgeler ve ışık havuzları: mobilyanın gölgesi her karede hesaplanmaz, bir kez buraya çizilir.
// rects: [x0, x1, z0, z1, koyuluk], pools: [x, z, yarıçap, renk]
export function floorShade(x0, x1, z0, rects, pools) {
  const P = 48, w = Math.round((x1 - x0) * P), h = Math.round(-z0 * P), [c, x] = cv(w, h), px = a => (a - x0) * P, pz = a => (a - z0) * P;
  for (const [a, b, r, f] of pools) { const g = x.createRadialGradient(px(a), pz(b), 0, px(a), pz(b), r * P); g.addColorStop(0, f); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  const FAR = 20000; x.shadowOffsetX = FAR; x.fillStyle = '#000';
  const soft = (a, b, d, e, blur, k) => { x.shadowBlur = blur; x.shadowColor = `rgba(58,24,66,${k})`; x.fillRect(px(a) - FAR, pz(d), (b - a) * P, (e - d) * P); };
  soft(x0 - 1, x1 + 1, z0 - 1, z0 + .1, 34, .6); soft(x0 - 1, x0 + .1, z0 - 1, 1, 34, .6); soft(x1 - .08, x1 + 1, z0 - 1, 1, 26, .4);
  for (const [a, b, d, e, k = .5] of rects) { soft(a, b, d, e, 16, k); soft(a + .06, b - .06, d + .06, e - .06, 6, k * .6); }
  return tex(c);
}

let softT; // yumuşak yuvarlak leke: gölge, ışık havuzu, kar
export const soft = () => softT ||= (() => { const [c, x] = cv(64, 64), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
// Sahne ışığı lekesi: rengi de saydamlığıyla birlikte söner (önceden çarpılmış), böylece zemini hem karartıp hem boyar
let glowT; export const glow = () => glowT ||= (() => { const [c, x] = cv(64, 64), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); for (const [k, a] of [[0, 1], [.3, .62], [.6, .2], [.85, .03], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; return t; })();
