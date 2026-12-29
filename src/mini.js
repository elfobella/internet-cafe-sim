// Mini oyunlar: hepsi 5-12 saniyelik, tek parmakla oynanan 2B tuval oyunları.
// Her tarif: { title, hint, T, setup(m), draw(m, x, dt), down(m, p), move(m, p), up(m, p) }. m.end(puan 0..1) oyunu bitirir.
import { sfx, vibe } from './audio.js';
import { own } from './util.js';

const INK = '#2b1a2b', RED = '#f0432e', YEL = '#ffc61a', TEAL = '#18a79b', BLUE = '#3b8cf0', W = '#fffaf0', TAU = Math.PI * 2, S = 360;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- çizim yardımcıları ----------
const rr = (x, a, b, w, h, r, f, lw = 4, st = INK) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (f) { x.fillStyle = f; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
const ci = (x, a, b, r, f, lw = 4, st = INK) => { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
const tx = (x, t, a, b, z, f = '#fff', o = 0, al = 'center') => { x.font = `400 ${z}px "Paytone One",sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; if (o) { x.lineWidth = o; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, a, b); } x.fillStyle = f; x.fillText(t, a, b); };
const pl = (x, pts, f, lw = 4) => { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath(); x.fillStyle = f; x.fill(); if (lw) { x.lineWidth = lw; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(); } };
const im = (x, i, a, b, s, rot = 0) => { if (!i?.complete) return; x.save(); x.translate(a, b); x.rotate(rot); x.drawImage(i, -s / 2, -s / 2, s, s); x.restore(); };
const timed = (left, T) => .72 + .28 * clamp(left / T * 2.4, 0, 1); // erken bitirene tam puan

const virus = (x, v, s) => { // dikenli, sinirli bir top
  x.save(); x.translate(v.x, v.y); x.scale(s, s); x.rotate(Math.sin(v.age * 9) * .12); const r = 27;
  x.strokeStyle = INK; x.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; x.beginPath(); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a) * (r + 11), Math.sin(a) * (r + 11)); x.stroke(); }
  x.strokeStyle = v.c; x.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i * TAU / 8; x.beginPath(); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10)); x.stroke(); ci(x, Math.cos(a) * (r + 12), Math.sin(a) * (r + 12), 5, v.c, 3); }
  ci(x, 0, 0, r, v.c); ci(x, -9, -11, 7, 'rgba(255,255,255,.45)', 0); for (const a of [-1, 1]) { ci(x, a * 10, -3, 8, '#fff', 3); ci(x, a * 9, -2, 3.6, INK, 0); x.lineWidth = 5; x.strokeStyle = INK; x.beginPath(); x.moveTo(a * 19, -16); x.lineTo(a * 4, -9); x.stroke(); }
  x.beginPath(); x.arc(0, 10, 9, 0, Math.PI); x.closePath(); x.fillStyle = INK; x.fill(); x.fillStyle = '#fff'; x.fillRect(-5, 10, 4, 4); x.fillRect(2, 10, 4, 4); x.restore();
};

const G = {
  // Açılan virüslere vur, dosyalara dokunma
  virus: {
    title: 'Virüs avı', hint: 'Virüslere dokun. Kedi klasörüne dokunma!', T: 7.6,
    setup(m) { m.n = 9; m.out = 0; m.hit = 0; m.list = []; m.next = .25; },
    draw(m, x, dt) {
      rr(x, 0, 0, S, S, 0, '#1a8f98', 0); for (let i = 0; i < 6; i++) rr(x, 18 + (i % 2) * 0, 18 + i * 48, 26, 22, 4, ['#ffd45a', '#8fdcff', '#ffd45a', '#fff'][i % 4], 3);
      rr(x, 0, S - 34, S, 34, 0, '#dcd6c8', 0); rr(x, 6, S - 29, 78, 24, 6, '#3aa04a', 3); tx(x, 'Başlat', 45, S - 16, 14); rr(x, S - 66, S - 29, 60, 24, 6, '#eee9dc', 3); tx(x, '%' + Math.min(99, Math.round(40 + (m.n - m.hit) * 6)), S - 36, S - 16, 14, INK);
      m.next -= dt; if (m.next <= 0 && m.out < m.n + 2) { m.next = .56; m.out++; const good = m.out === 4 || m.out === 8; let px, py, k = 0; do { px = rnd(74, S - 46); py = rnd(48, S - 86); } while (k++ < 12 && m.list.some(v => !v.dead && Math.hypot(v.x - px, v.y - py) < 82)); m.list.push({ x: px, y: py, age: 0, good, life: 1.55, c: pick(['#7be36a', '#ff6fa8', '#a06bff', '#ff8a1f']) }); if (!good) m.sfx('pop'); }
      for (const v of m.list) {
        v.age += dt; if (v.dead) continue; if (v.age > v.life) { v.dead = 1; if (!v.good) m.text(v.x, v.y, 'Kaçtı', '#ff9a8a'); continue; }
        const s = Math.min(1, v.age * 7) * (1 + Math.max(0, .25 - v.age) * 1.4) * Math.min(1, (v.life - v.age) * 6);
        if (v.good) { x.save(); x.translate(v.x, v.y); x.scale(s, s); rr(x, -32, -26, 30, 14, 5, '#e6a92a'); rr(x, -32, -18, 64, 46, 7, YEL); im(x, m.img('cat'), 0, 4, 46); x.restore(); } else virus(x, v, s);
      }
      if (m.out >= m.n + 2 && m.list.every(v => v.dead)) m.end(m.hit / m.n);
    },
    down(m, p) {
      const v = m.list.filter(v => !v.dead).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!v || Math.hypot(v.x - p.x, v.y - p.y) > 48) return; v.dead = 1;
      if (v.good) { m.hit = Math.max(0, m.hit - 1); m.shake = 1; m.text(v.x, v.y, 'Miyav!', '#ffb0a0'); m.sfx('meow'); } else { m.hit++; m.burst(v.x, v.y, v.c, 14); m.text(v.x, v.y - 20, '+1', '#fff'); m.sfx('combo', m.hit); vibe(12); }
    },
  },
  // Parmağınla tozu sil
  toz: {
    title: 'Toz al', hint: 'Parmağını sürterek kasadaki tozu sil', T: 7,
    setup(m) {
      const d = m.dust = document.createElement('canvas'); d.width = d.height = S; const x = d.getContext('2d'); x.fillStyle = '#a99a8c'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 240; i++) { x.fillStyle = pick(['rgba(196,182,166,.5)', 'rgba(140,124,112,.4)', 'rgba(220,208,194,.35)']); x.beginPath(); x.ellipse(rnd(0, S), rnd(0, S), rnd(10, 40), rnd(8, 24), rnd(0, 3), 0, TAU); x.fill(); }
      m.cell = new Set(); m.spin = 0; m.K = 15;
    },
    draw(m, x, dt) {
      const k = m.cell.size / (m.K * m.K); m.spin += dt * (1 + k * 22); rr(x, 0, 0, S, S, 0, '#1f6b5c', 0); x.strokeStyle = '#2f9a80'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(20 + i * 30, 0); x.lineTo(20 + i * 30, 90 + (i * 53) % 120); x.lineTo(50 + i * 30, 130 + (i * 53) % 120); x.lineTo(50 + i * 30, S); x.stroke(); }
      rr(x, 34, 34, 158, 158, 18, '#c5cbd9', 6); ci(x, 113, 113, 66, '#4a4458', 6); x.save(); x.translate(113, 113); x.rotate(m.spin); for (let i = 0; i < 7; i++) { x.rotate(TAU / 7); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(26, -34, 8, -60); x.quadraticCurveTo(-18, -44, 0, 0); x.fillStyle = k > .9 ? '#46d3ff' : '#8a84a0'; x.fill(); } x.restore(); ci(x, 113, 113, 17, YEL, 5);
      for (let i = 0; i < 4; i++) { rr(x, 218 + i * 30, 34, 20, 158, 5, i % 2 ? '#3b8cf0' : RED, 4); rr(x, 222 + i * 30, 44, 12, 34, 2, '#fff3', 0); } rr(x, 34, 224, 292, 92, 16, '#57506e', 6); rr(x, 52, 242, 150, 56, 10, '#3a3450', 4); for (const a of [262, 296]) ci(x, a, 270, 15, '#8a84a0', 4); tx(x, 'GX', 126, 271, 30, k > .9 ? '#7dff9a' : '#fff');
      x.drawImage(m.dust, 0, 0); if (m.p) { im(x, m.img('skill:temizlik'), m.p.x + 26, m.p.y - 26, 84); }
      tx(x, '%' + Math.round(Math.min(1, k / .93) * 100), S - 44, S - 24, 26, '#fff', 7);
      if (k >= .93) m.end(timed(m.T - m.t, m.T));
    },
    wipe(m, a, b) {
      const x = m.dust.getContext('2d'); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 66; x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x + .1, b.y); x.stroke(); const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 12) + 1, q = S / m.K, was = m.cell.size;
      for (let i = 0; i <= n; i++) { const X = a.x + (b.x - a.x) * i / n, Y = a.y + (b.y - a.y) * i / n; for (let u = 0; u < m.K; u++) for (let v = 0; v < m.K; v++) if (Math.hypot((u + .5) * q - X, (v + .5) * q - Y) < 36) m.cell.add(u * 99 + v); }
      if (m.cell.size > was) { m.burst(b.x, b.y, '#cbbfb0', 2); m.sfx('clean'); }
    },
    down(m, p) { m.p = p; G.toz.wipe(m, p, p); }, move(m, p) { if (m.p) { G.toz.wipe(m, m.p, p); m.p = p; } }, up(m) { m.p = null; },
    late: m => clamp(m.cell.size / (m.K * m.K) / .93, 0, 1) * .8,
  },
  // Harfleri sırayla bas
  klavye: {
    title: 'Klavye tamiri', hint: 'Kelimeyi harf harf yaz', T: 9,
    setup(m) { m.word = pick(['KLAVYE', 'OYUNCU', 'EKRAN', 'MOUSE', 'KABLO', 'SEMAVER', 'ÇAYCI', 'ONLINE', 'REKOR', 'KEDİ']); m.i = 0; const L = [...m.word], extra = mix('ABDEGHIKLMNOPRSTUVYZ').filter(c => !L.includes(c)); m.keys = mix([...L, ...extra.slice(0, 9 - L.length)]).map((c, i) => ({ c, x: 66 + (i % 3) * 114, y: 160 + (i / 3 | 0) * 76, p: 0 })); },
    draw(m, x, dt) {
      rr(x, 0, 0, S, S, 0, '#7a5fd0', 0); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) ci(x, i * 52, j * 52, 5, '#ffffff1c', 0);
      const n = m.word.length, w = Math.min(52, 320 / n); [...m.word].forEach((c, i) => { const X = S / 2 + (i - (n - 1) / 2) * w, on = i < m.i, now = i === m.i, up = now ? Math.sin(m.t * 8) * 4 : 0; rr(x, X - w / 2 + 3, 28 + up, w - 6, 56, 10, on ? '#5fd06a' : now ? YEL : W, 4); tx(x, c, X, 57 + up, 30, on ? '#fff' : INK); });
      const next = m.word[m.i]; rr(x, 8, 112, S - 16, 240, 20, '#3a3450', 5);
      for (const k of m.keys) { k.p = Math.max(0, k.p - dt * 5); const y = k.y + k.p * 7, hot = !k.used && k.c === next && m.t - (m.last || 0) > 1.6; rr(x, k.x - 48, y - 28, 96, 64, 14, k.used ? '#6a6480' : '#c3b9a4', 4); rr(x, k.x - 48, y - 32, 96, 58, 14, k.used ? '#8a84a0' : hot ? YEL : W, 4); tx(x, k.c, k.x, y - 2, 32, k.used ? '#5a5470' : INK); }
    },
    down(m, p) {
      const k = m.keys.find(k => Math.abs(k.x - p.x) < 55 && Math.abs(k.y - p.y) < 38); if (!k || k.used) return; k.p = 1;
      if (k.c === m.word[m.i]) { k.used = 1; m.i++; m.last = m.t; m.sfx('combo', m.i * 2); m.burst(k.x, k.y, YEL, 7); vibe(10); if (m.i >= m.word.length) m.end(timed(m.T - m.t, m.T)); } else { m.shake = 1; m.sfx('no'); m.t += .5; }
    },
    late: m => m.i / m.word.length * .7,
  },
  // Aynı renkleri birbirine bağla
  kablo: {
    title: 'Kabloları bağla', hint: 'Fişi aynı renkteki yuvaya sürükle', T: 9,
    setup(m) { const C = [RED, YEL, BLUE, '#4fc95a'], y = i => 62 + i * 80; m.L = mix(C).map((c, i) => ({ c, y: y(i) })); m.R = mix(C).map((c, i) => ({ c, y: y(i) })); m.ok = 0; },
    draw(m, x) {
      rr(x, 0, 0, S, S, 0, '#ffe2b0', 0); for (let i = 0; i < 7; i++) rr(x, i * 56 - 10, 0, 26, S, 0, '#ffd798', 0); rr(x, -20, 18, 76, S - 36, 16, '#57506e', 5); rr(x, S - 56, 18, 76, S - 36, 16, '#57506e', 5);
      const cab = (a, b, c) => { const d = Math.max(50, (b.x - a.x) * .5); for (const [w, s] of [[24, INK], [15, c], [4, 'rgba(255,255,255,.45)']]) { x.strokeStyle = s; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y - (w === 4 ? 3 : 0)); x.bezierCurveTo(a.x + d, a.y, b.x - d, b.y, b.x, b.y - (w === 4 ? 3 : 0)); x.stroke(); } };
      for (const r of m.R) { rr(x, S - 62, r.y - 24, 50, 48, 9, r.c, 5); rr(x, S - 54, r.y - 13, 22, 26, 5, INK, 0); ci(x, S - 22, r.y, 5, r.on ? '#7dff6a' : '#4a4458', 3); }
      for (const l of m.L) { if (l.to) cab({ x: 40, y: l.y }, { x: S - 62, y: l.to.y }, l.c); else if (m.drag === l) cab({ x: 40, y: l.y }, m.p, l.c); rr(x, 6, l.y - 21, 44, 42, 9, l.c, 5); const e = l.to ? { x: S - 56, y: l.to.y } : m.drag === l ? m.p : { x: 62, y: l.y }; if (!l.to) { rr(x, e.x - 12, e.y - 15, 30, 30, 7, l.c, 5); for (const a of [-6, 6]) rr(x, e.x + 18, e.y + a - 3, 11, 6, 2, '#e8edf4', 3); } }
    },
    down(m, p) { if (p.x < 130) { const l = m.L.filter(l => !l.to).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0]; if (l && Math.abs(l.y - p.y) < 46) { m.drag = l; m.p = p; m.sfx('tap'); } } }, move(m, p) { if (m.drag) m.p = p; const l = m.drag; if (l && p.x > S - 70) { const r = m.R.find(r => !r.on && Math.abs(r.y - p.y) < 40 && r.c === l.c); if (r) G.kablo.plug(m, l, r); } },
    up(m, p) { const l = m.drag; if (!l) return; m.drag = null; if (p.x > S - 130) { const r = m.R.filter(r => !r.on).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0]; if (r && r.c === l.c) G.kablo.plug(m, l, r); else { m.shake = 1; m.sfx('no'); m.text(p.x - 40, p.y, 'Yanlış', '#ff8a78'); } } },
    plug(m, l, r) { l.to = r; r.on = 1; m.drag = null; m.ok++; m.burst(S - 50, r.y, l.c, 14); m.sfx('combo', m.ok * 2); vibe(14); if (m.ok === 4) m.end(timed(m.T - m.t, m.T)); },
    late: m => m.ok / 4 * .7,
  },
  // İbre yeşildeyken dokun
  sigorta: {
    title: 'Sigortayı kaldır', hint: 'İbre yeşile gelince dokun', T: 12,
    setup(m) { m.r = 0; m.pts = []; G.sigorta.zone(m); m.a0 = 0; },
    zone(m) { m.zc = rnd(-.85, .85); m.zw = [.42, .32, .24][m.r]; m.sp = [2.1, 2.7, 3.3][m.r]; },
    draw(m, x, dt) {
      m.a0 += dt * m.sp; m.ang = Math.sin(m.a0) * 1.25; rr(x, 0, 0, S, S, 0, '#4a5a8a', 0); rr(x, 16, 14, S - 32, S - 28, 26, '#c5cbd9', 6); rr(x, 30, 28, S - 60, 206, 18, '#fff6e0', 5);
      const cx = S / 2, cy = 206, R = 138; const arc = (a, b, c, w) => { x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2 + a, -Math.PI / 2 + b); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'butt'; x.stroke(); };
      arc(-1.32, 1.32, INK, 44); arc(-1.29, 1.29, '#ff8a78', 34); arc(m.zc - m.zw - .16, m.zc + m.zw + .16, YEL, 34); arc(m.zc - m.zw, m.zc + m.zw, '#4fc95a', 34);
      x.save(); x.translate(cx, cy); x.rotate(m.ang); pl(x, [[-8, 0], [0, -R - 8], [8, 0]], RED, 4); x.restore(); ci(x, cx, cy, 18, INK, 0); ci(x, cx, cy, 8, YEL, 0);
      for (let i = 0; i < 3; i++) { const X = 84 + i * 96, v = m.pts[i], up = v > 0; rr(x, X - 33, 250, 66, 84, 12, '#57506e', 5); rr(x, X - 15, up ? 258 : 288, 30, 38, 7, v == null ? '#fff' : up ? '#4fc95a' : RED, 4); ci(x, X, up ? 316 : 268, 6, up ? '#7dff6a' : '#2b1a2b', 0); }
      if (m.pts.length >= 3) { m.wait = (m.wait || 0) + dt; if (m.wait > .35) m.end(m.pts.reduce((a, b) => a + b, 0) / 3); }
    },
    down(m) {
      if (m.pts.length >= 3) return; const d = Math.abs(m.ang - m.zc), v = d < m.zw * .55 ? 1 : d < m.zw + .03 ? .85 : d < m.zw + .18 ? .4 : 0; m.pts.push(v); m.text(S / 2, 120, v === 1 ? 'Tam isabet!' : v > .8 ? 'Güzel' : v ? 'Az kaldı' : 'Kaçtı', v > .8 ? '#7dff6a' : v ? YEL : '#ff8a78');
      if (v > .8) { m.sfx('combo', 4 + m.pts.length * 2); m.burst(84 + (m.pts.length - 1) * 96, 290, '#7dff6a', 12); vibe(16); } else { m.sfx(v ? 'tap' : 'no'); if (!v) m.shake = 1; } m.r = Math.min(2, m.pts.length); if (m.pts.length < 3) G.sigorta.zone(m);
    },
    late: m => m.pts.reduce((a, b) => a + b, 0) / 3,
  },
  // Boya savaşı: rakibi görür görmez vur, 5 olan kazanır
  duello: {
    title: 'Boya savaşı', hint: 'Rakip çıkınca vur, kediye dokunma. 5 olan kazanır', T: 0,
    setup(m, info) { m.me = 0; m.he = 0; m.wait = 1; m.hard = info.final ? .84 : 1; m.sp = []; if (info.final) m.titleEl.textContent = 'Turnuva finali'; m.box = [[40, 250, 92], [146, 214, 84], [244, 262, 96]]; },
    draw(m, x, dt) {
      const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#8fdcff'); g.addColorStop(.55, '#ffe9b8'); x.fillStyle = g; x.fillRect(0, 0, S, S); rr(x, -10, 96, 150, 130, 0, '#e8b778', 5); rr(x, 212, 78, 170, 150, 0, '#d9a262', 5); for (const [a, b] of [[30, 124], [84, 124], [244, 108], [304, 108]]) rr(x, a, b, 30, 40, 4, '#5b4a6a', 4); rr(x, -10, 222, S + 20, 150, 0, '#f0cc92', 5);
      for (const s of m.sp) { x.globalAlpha = .85; for (let i = 0; i < 6; i++) { const a = i * 1.05 + s.r; ci(x, s.x + Math.cos(a) * 15 * (1 + i % 3 * .3), s.y + Math.sin(a) * 13 * (1 + i % 2 * .5), 6 + (i % 3) * 3, s.c, 0); } ci(x, s.x, s.y, 15, s.c, 0); x.globalAlpha = 1; }
      const t = m.tgt; if (t) { t.age += dt; const u = Math.min(1, t.age * 7) * (t.hit ? Math.max(0, 1 - (t.age - t.hit) * 5) : 1); im(x, m.img(t.cat ? 'cat' : 'person:rakip'), t.x, t.y + 74 - u * 78, 118, Math.sin(t.age * 8) * .06); }
      for (const [a, b, w] of m.box) { rr(x, a, b, w, 74, 8, '#c98a4b', 5); x.lineWidth = 5; x.strokeStyle = '#8f5c2c'; x.beginPath(); x.moveTo(a + 10, b + 10); x.lineTo(a + w - 10, b + 64); x.moveTo(a + w - 10, b + 10); x.lineTo(a + 10, b + 64); x.stroke(); }
      if (t && !t.hit) { x.beginPath(); x.arc(t.x, t.y - 4, 52, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(1 - t.age / t.life, 0, 1)); x.lineWidth = 7; x.strokeStyle = t.cat ? '#fff' : RED; x.stroke(); if (t.age > t.life) { if (!t.cat) { m.he++; m.shake = 1; m.sfx('no'); m.splash = .5; m.text(S / 2, 150, 'Vuruldun!', '#ff8a78'); vibe(40); } m.tgt = null; m.wait = rnd(.35, .8); } }
      if (t?.hit && t.age - t.hit > .22) { m.tgt = null; m.wait = rnd(.35, .85); }
      if (!m.tgt && m.me < 5 && m.he < 5 && (m.wait -= dt) <= 0) { const b = pick(m.box), n = m.me + m.he; m.tgt = { x: b[0] + b[2] / 2, y: b[1] - 34, age: 0, cat: n > 1 && Math.random() < .2, life: Math.max(.62, 1.15 - n * .05) * m.hard }; if (m.tgt.cat) m.tgt.life = .8; m.sfx('pop'); }
      if (m.splash > 0) { m.splash -= dt; x.globalAlpha = clamp(m.splash * 3, 0, 1); for (const [a, b, r] of [[90, 90, 60], [270, 140, 74], [150, 270, 66], [60, 230, 40], [300, 280, 48]]) ci(x, a, b, r, '#ff7a1f', 0); x.globalAlpha = 1; }
      rr(x, 82, 12, 196, 50, 14, INK, 0); tx(x, 'SEN', 116, 38, 17, '#8fdcff'); tx(x, m.me + ' : ' + m.he, S / 2, 38, 30); tx(x, 'RAKİP', 250, 38, 15, '#ffb08a');
      if ((m.me >= 5 || m.he >= 5) && !m.over) { m.over = 1; m.end(m.me >= 5 ? 1 : 0); }
    },
    down(m, p) {
      const t = m.tgt; m.sp.push({ x: p.x, y: p.y, r: rnd(0, 6), c: BLUE }); if (m.sp.length > 14) m.sp.shift(); m.sfx('splat'); if (!t || t.hit || Math.hypot(t.x - p.x, t.y - 4 - p.y) > 58) return; t.hit = t.age;
      if (t.cat) { m.he++; m.shake = 1; m.text(t.x, t.y - 40, 'Kedi o!', '#ff8a78'); m.sfx('meow'); } else { m.me++; m.burst(t.x, t.y, BLUE, 18); m.text(t.x, t.y - 46, t.age < .45 ? 'Süper hızlı!' : 'Vurdun!', '#fff'); m.sfx('combo', m.me * 2); vibe(18); }
    },
    res: k => k ? ['KAZANDIN!', 3] : ['KAYBETTİN', 0],
  },
  // Yeni bilgisayarı topla: parçaları yuvalarına sürükle
  kur: {
    title: 'Hızlı kurulum', hint: 'Parçaları yerine sürükle, bedava yükseltme kap', T: 12,
    setup(m) { const P = [['cpu:1', 'İşlemci', 96, 70, 62], ['ram:1', 'RAM', 196, 70, 62], ['cooler:1', 'Fan', 290, 88, 74], ['gpu:1', 'Ekran kartı', 130, 158, 84], ['disk:1', 'Disk', 246, 172, 60]]; m.slots = P.map(([k, n, x, y, s]) => ({ k, n, x, y, s })); m.parts = mix(m.slots).map((s, i) => ({ s, hx: 40 + i * 70, hy: 300, x: 40 + i * 70, y: 300 })); m.ok = 0; },
    draw(m, x, dt) {
      rr(x, 0, 0, S, S, 0, '#ffd45a', 0); rr(x, 22, 14, S - 44, 220, 20, '#57506e', 6); rr(x, 36, 28, S - 72, 192, 12, '#1f7a68', 4); x.strokeStyle = '#2f9a80'; x.lineWidth = 4; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(60 + i * 40, 32); x.lineTo(60 + i * 40, 216); x.stroke(); } rr(x, 8, 252, S - 16, 98, 18, '#c98a4b', 5);
      for (const s of m.slots) { const on = s.on; x.save(); x.setLineDash(on ? [] : [9, 7]); rr(x, s.x - s.s / 2, s.y - s.s / 2, s.s, s.s, 10, on ? '#7be36a55' : '#ffffff2e', 4, on ? '#7dff6a' : '#fff'); x.restore(); if (!on) tx(x, s.n, s.x, s.y, s.n.length > 8 ? 13 : 15); else im(x, m.img(s.k), s.x, s.y, s.s * 1.12); }
      for (const p of m.parts) { if (p.done) continue; if (m.drag !== p) { p.x += (p.hx - p.x) * Math.min(1, dt * 14); p.y += (p.hy - p.y) * Math.min(1, dt * 14); } im(x, m.img(p.s.k), p.x, p.y, m.drag === p ? 92 : 68, m.drag === p ? Math.sin(m.t * 12) * .05 : 0); }
    },
    down(m, p) { const q = m.parts.filter(q => !q.done).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (q && Math.hypot(q.x - p.x, q.y - p.y) < 56) { m.drag = q; m.sfx('tap'); } }, move(m, p) { if (m.drag) { m.drag.x = p.x; m.drag.y = p.y - 26; } },
    up(m) { const q = m.drag; if (!q) return; m.drag = null; const s = q.s; if (Math.hypot(q.x - s.x, q.y - s.y) < s.s * .8) { q.done = s.on = 1; m.ok++; m.burst(s.x, s.y, '#7dff6a', 14); m.sfx('combo', m.ok * 2); vibe(14); if (m.ok === 5) m.end(timed(m.T - m.t, m.T)); } else if (q.y < 240) { m.shake = .7; m.sfx('no'); } },
    late: m => m.ok / 5 * .7,
  },
};

// Kedi Koşusu: atari makinesindeki sonsuz koşu
const run = {
  title: 'Kedi Koşusu', hint: 'Dokun zıpla, havada bir daha dokun', T: 0,
  setup(m) { m.y = 0; m.vy = 0; m.j = 0; m.d = 0; m.sp = 190; m.obs = []; m.fish = []; m.nx = 340; m.pts = 0; m.live = true; },
  draw(m, x, dt) {
    const GY = 292; if (m.live) { m.d += m.sp * dt; m.sp = Math.min(430, m.sp + dt * 7.5); m.pts += m.sp * dt / 24; }
    const g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#3a2a78'); g.addColorStop(1, '#ff7aa8'); x.fillStyle = g; x.fillRect(0, 0, S, S); ci(x, 280, 78, 34, '#fff0b0', 0); for (let i = 0; i < 26; i++) ci(x, (i * 83 + 20) % S, (i * 37) % 130, 1.8, '#ffffffaa', 0);
    for (const [sp, c, h, w] of [[.18, '#54409a', 120, 64], [.42, '#7a4fa8', 74, 86]]) for (let i = -1; i < S / w + 1; i++) { const k = Math.floor(m.d * sp / w) + i, X = i * w - (m.d * sp) % w, H = h * (.6 + ((k * 7919) % 10 + 10) % 10 / 18); x.fillStyle = c; x.fillRect(X, GY - H, w - 5, H); x.fillStyle = '#ffd45a88'; for (let q = 0; q < 3; q++) if ((k + q) % 2) x.fillRect(X + 9 + q * 16, GY - H + 13 + q * 11, 8, 9); }
    rr(x, -10, GY, S + 20, 90, 0, '#c98a4b', 5); for (let i = 0; i < 9; i++) { const X = i * 52 - m.d % 52; rr(x, X, GY + 16, 40, 12, 5, '#a86c34', 0); }
    // engeller ve balıklar
    m.nx -= m.live ? m.sp * dt : 0; if (m.nx < 0) { const n = m.pts > 60 && Math.random() < .3 ? 2 : 1, k = pick(['bardak', 'kaktus', 'mouse', 'kitap']); for (let i = 0; i < n; i++) m.obs.push({ x: S + 30 + i * 34, k }); m.nx = rnd(.95, 1.5) * m.sp * (n > 1 ? 1.1 : .95) + 50; if (Math.random() < .7) for (let i = 0; i < 3; i++) m.fish.push({ x: S + 90 + i * 30 + m.nx * .35, y: rnd(150, 170) + Math.abs(i - 1) * 12 }); }
    for (const o of m.obs) { if (m.live) o.x -= m.sp * dt; const X = o.x; if (o.k === 'bardak') { rr(x, X - 14, GY - 34, 28, 34, 5, '#fff'); rr(x, X - 10, GY - 30, 20, 10, 3, '#8a4a26', 0); } if (o.k === 'kaktus') { rr(x, X - 9, GY - 44, 18, 34, 9, '#4fae4a'); rr(x, X + 6, GY - 36, 11, 16, 5, '#4fae4a', 3); rr(x, X - 14, GY - 14, 28, 14, 3, RED); } if (o.k === 'mouse') { rr(x, X - 21, GY - 21, 42, 21, 10, '#3b8cf0'); ci(x, X + 6, GY - 15, 4, '#fff', 0); } if (o.k === 'kitap') { rr(x, X - 18, GY - 14, 36, 14, 3, RED); rr(x, X - 15, GY - 28, 32, 14, 3, YEL); } if (!o.ok && X < 60) { o.ok = 1; m.pts += 4; } }
    const cy = GY - 24 - m.y; for (const f of m.fish) { if (m.live) f.x -= m.sp * dt; if (f.got) continue; const b = Math.sin(m.t * 6 + f.x * .05) * 4; x.beginPath(); x.ellipse(f.x, f.y + b, 12, 7, 0, 0, TAU); x.fillStyle = '#59d7ff'; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke(); pl(x, [[f.x + 10, f.y + b], [f.x + 19, f.y + b - 8], [f.x + 19, f.y + b + 8]], '#59d7ff', 3); ci(x, f.x - 5, f.y + b - 1, 2, INK, 0); if (Math.hypot(f.x - 84, f.y + b - cy) < 32) { f.got = 1; m.pts += 10; m.text(f.x, f.y - 14, '+10', '#8fe9ff'); m.sfx('coin'); m.burst(f.x, f.y, '#59d7ff', 7); } }
    m.obs = m.obs.filter(o => o.x > -40); m.fish = m.fish.filter(f => f.x > -40 && !f.got);
    // kedi
    if (m.live || m.y > 0) { m.vy -= 1750 * dt; m.y += m.vy * dt; if (m.y <= 0) { if (m.vy < -300) m.burst(76, GY - 4, '#ffe2b0', 4); m.y = 0; m.vy = 0; m.j = 0; } }
    x.save(); x.translate(82, cy); x.rotate(m.live ? clamp(-m.vy / 1500, -.35, .35) : 1.3); const r = m.y > 0 ? 1.1 : m.d / 17; x.lineCap = 'round'; for (const [w, c] of [[13, INK], [7, '#ff9a3a']]) { x.strokeStyle = c; x.lineWidth = w; for (const [a, p] of [[-15, 0], [-9, 1.4], [11, 3.1], [17, 4.5]]) { x.beginPath(); x.moveTo(a, 8); x.lineTo(a + Math.sin(r + p) * 11, 20); x.stroke(); } x.beginPath(); x.moveTo(-22, -4); x.quadraticCurveTo(-42, -8, -40, -28 + Math.sin(m.t * 9) * 5); x.stroke(); }
    x.beginPath(); x.ellipse(0, 0, 27, 15, 0, 0, TAU); x.fillStyle = '#ff9a3a'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); for (const a of [-10, 0, 10]) { x.strokeStyle = '#d96f1a'; x.lineWidth = 4; x.beginPath(); x.moveTo(a, -13); x.lineTo(a + 2, -5); x.stroke(); }
    pl(x, [[14, -20], [15, -38], [27, -27]], '#ff9a3a'); pl(x, [[28, -27], [41, -37], [41, -18]], '#ff9a3a'); ci(x, 28, -14, 16, '#ff9a3a'); ci(x, 33, -8, 8, '#fff3e0', 0); ci(x, 24, -16, 2.6, INK, 0); ci(x, 36, -16, 2.6, INK, 0); ci(x, 32, -10, 2, '#ff6a8a', 0); x.restore();
    if (m.live) for (const o of m.obs) if (Math.abs(o.x - 84) < 29 && m.y < ({ kaktus: 38, bardak: 28, kitap: 22, mouse: 15 }[o.k])) { m.live = false; m.vy = 330; m.shake = 1.4; m.sfx('meow'); m.burst(84, cy, '#fff', 18); vibe(70); m.dead = 0; break; }
    tx(x, Math.floor(m.pts), 18, 32, 34, '#fff', 8, 'left'); tx(x, 'REKOR ' + Math.max(m.best || 0, Math.floor(m.pts)), S - 14, 26, 15, '#ffe9a0', 5, 'right'); if (m.t < 2.4) tx(x, 'Dokun, zıpla!', S / 2, 128, 26, '#fff', 7);
    if (!m.live && (m.dead += dt) > .8) m.end(Math.floor(m.pts));
  },
  down(m) { if (!m.live || m.j > 1) return; m.vy = m.j ? 520 : 600; m.j++; m.sfx('jump'); m.burst(76, 290 - m.y, '#ffe2b0', 5); },
};

export class Mini {
  constructor(img) { this.src = img; this.imgs = {}; this.el = document.querySelector('#mini'); this.on = false; }
  img(k) { let i = this.imgs[k]; if (!i) { i = this.imgs[k] = new Image(); i.src = this.src(k); } return i; }
  // Oyunu açar, puanı (0..1) ya da geçildiyse null döndürür
  open(kind, info = {}) {
    const def = kind === 'kosu' ? run : G[kind]; if (!def || this.on) return Promise.resolve(null); this.on = true; document.body.classList.add('mg');
    return new Promise(done => {
      const el = this.el; el.innerHTML = `<div class="box mb"><header class="sign"><h1>${kind === 'kablo' && info.modem ? 'Modemi bağla' : def.title}</h1><p>${def.hint}</p></header><div class="tb"${def.T ? '' : ' hidden'}><i></i></div><div class="cw"><canvas></canvas><div class="mres" hidden></div></div><button class="skip" data-m="skip">${kind === 'duello' ? 'Pes et' : kind === 'kosu' ? 'Bırak' : 'Oynamadan geç'}</button></div>`; el.hidden = false;
      const cv = el.querySelector('canvas'), x = cv.getContext('2d'), bar = el.querySelector('.tb i'), k = Math.min(2, devicePixelRatio || 1) * 1.1; cv.width = cv.height = Math.round(S * k); const pops = [], txts = []; let last = performance.now(), fin = null, raf;
      const m = { t: 0, T: def.T, shake: 0, img: k => this.img(k), titleEl: el.querySelector('h1'), best: info.best, sfx, text: (a, b, t, c) => txts.push({ x: clamp(a, 50, S - 50), y: b, t, c, a: 0 }), burst: (a, b, c, n) => { for (let i = 0; i < n; i++) { const q = rnd(0, TAU), v = rnd(60, 220); pops.push({ x: a, y: b, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 60, r: rnd(3, 8), c, a: 0, l: rnd(.3, .6) }); } }, end: s => { if (fin != null) return; fin = s; finish(); } };
      const close = v => { cancelAnimationFrame(raf); this.on = false; document.body.classList.remove('mg'); el.hidden = true; el.innerHTML = ''; done(v); };
      const finish = () => {
        const [t, n] = kind === 'kosu' ? [fin + ' puan', fin > 150 ? 3 : fin > 70 ? 2 : 1] : def.res ? def.res(fin) : fin >= .95 ? ['MÜKEMMEL!', 3] : fin >= .6 ? ['GÜZEL!', 2] : ['İDARE EDER', 1];
        const r = el.querySelector('.mres'); r.innerHTML = `<b>${t}</b>${n ? `<span>${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}" style="animation-delay:${i * .11}s"></i>`).join('')}</span>` : ''}`; r.hidden = false; el.querySelector('.skip').style.visibility = 'hidden'; sfx(n > 2 ? 'win' : n > 1 ? 'good' : n ? 'tap' : 'sad'); vibe(n > 2 ? [20, 40, 30] : 15); setTimeout(() => close(fin), kind === 'kosu' ? 1200 : 1000);
      };
      const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * S, y: (e.clientY - r.top) / r.height * S }; };
      own(cv); cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture?.(e.pointerId); if (fin == null) def.down?.(m, at(e)); }); cv.addEventListener('pointermove', e => { if (fin == null) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) def.move?.(m, at(q)); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (fin == null) def.up?.(m, at(e)); });
      el.querySelector('.skip').addEventListener('click', () => { if (fin != null) return; fin = -1; close(kind === 'duello' ? 0 : kind === 'kosu' ? Math.floor(m.pts || 0) : null); });
      def.setup(m, info); this.m = m;
      const loop = now => {
        raf = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (fin == null) m.t += dt; if (document.hidden) return;
        x.setTransform(k, 0, 0, k, 0, 0); if (m.shake > 0) { m.shake = Math.max(0, m.shake - dt * 4); x.translate(Math.sin(now * .09) * m.shake * 7, Math.cos(now * .07) * m.shake * 5); } def.draw(m, x, fin == null ? dt : 0);
        for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.a += dt; if (p.a > p.l) { pops.splice(i, 1); continue; } p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ci(x, p.x, p.y, p.r * (1 - p.a / p.l), p.c, 2); }
        for (let i = txts.length - 1; i >= 0; i--) { const q = txts[i]; q.a += dt; if (q.a > .8) { txts.splice(i, 1); continue; } x.globalAlpha = clamp((.8 - q.a) * 4, 0, 1); tx(x, q.t, q.x, q.y - q.a * 50, 24, q.c, 6); x.globalAlpha = 1; }
        if (def.T && fin == null) { const u = clamp(1 - m.t / def.T, 0, 1); bar.style.transform = `scaleX(${u})`; bar.style.background = u < .3 ? RED : u < .55 ? YEL : '#4fc95a'; if (m.t >= def.T) m.end(def.late ? def.late(m) : m.hit != null ? m.hit / m.n : 0); }
      }; raf = requestAnimationFrame(loop);
    });
  }
}
