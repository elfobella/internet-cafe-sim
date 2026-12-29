// İkinci mini oyun takımı: reklam yağmuru, fan çevirme, klavye silkeleme, ses testi, düğüm çözme.
// Tarif biçimi mini.js ile aynı; her arızanın iki oyunu olsun diye var, böylece aynı oyun üst üste gelmez.
import { vibe } from './audio.js';
import { INK, RED, YEL, TEAL, BLUE, W, TAU, S, rnd, pick, clamp, mix, rr, ci, tx, pl, im, timed, desk } from './ink.js';

const GRN = '#4fc95a', PUR = '#8a5be0', ORG = '#f08a1f';
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lerp = (a, b, k) => { const B = hex(b); return `rgb(${hex(a).map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const heat = (a, k) => { const n = Math.min(a.length - 2, Math.floor(k * (a.length - 1))); return lerp(a[n], a[n + 1], k * (a.length - 1) - n); }; // çok duraklı geçiş: arada çamur rengi çıkmasın
const line = (x, pts, c, w) => { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(); };

// ---------- reklam ----------
const ADS = [
  ['Tebrikler!', ['1.000.000.', 'ziyaretçi sensin'], RED], ['Hızlan.exe', ['Bedava RAM', 'indir'], BLUE], ['Kontör Baba', ['500 kontör', 'kazandın'], PUR],
  ['Fal Köşesi', ['Falında bir reset', 'görünüyor'], TEAL], ['Dikkat!', ['Kedin bu siteyi', 'beğendi'], ORG], ['Süper Fırsat', ['Az kullanılmış', 'mouse topu'], '#3f9e4a'],
  ['Araç Çubuğu', ['Bir çubuk daha', 'ister misin?'], BLUE], ['Akvaryum', ['3 balık hediyeli', 'ekran koruyucu'], TEAL], ['Çok Acil', ['Tıkla, nedenini', 'öğren'], RED],
  ['Zengin Prens', ['Mirasımı sana', 'bıraktım'], PUR], ['Uyarı', ['Bu bir uyarı', 'değildir'], ORG], ['Zil Sesi', ['Polifonik melodi', 'yükle'], '#e0559a'],
  ['Anket', ['Anket sever', 'misin? (3 saat)'], '#3f9e4a'], ['Saat Kaç?', ['Saat programı', 'yükle'], BLUE],
];
const cross = w => [w.x + (w.left ? 21 : w.w - 21), w.y + 17]; // kapatma çarpısının yeri

// ---------- klavyeden dökülenler ----------
const crumb = (x, i) => {
  x.save(); x.translate(i.x, i.y); x.rotate(i.r); x.scale(i.s, i.s); const el = (a, b, f, lw) => { x.beginPath(); x.ellipse(0, 0, a, b, 0, 0, TAU); x.fillStyle = f; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); };
  if (i.k === 'susam') el(7, 4.5, '#ffe9b0', 2.5); if (i.k === 'cekirdek') { el(12, 6.5, '#4a4458', 2.5); for (const a of [-3, 0, 3]) line(x, [[-7, a * .8], [7, a * .8]], '#f4efe4', 1.4); } if (i.k === 'leblebi') el(7, 6.5, '#e6b15a', 2.5);
  if (i.k === 'para') { ci(x, 0, 0, 12, YEL, 3); tx(x, '₺', 0, 1, 14, INK); } if (i.k === 'dugme') { ci(x, 0, 0, 10, PUR, 3); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) ci(x, a, b, 1.7, INK, 0); }
  if (i.k === 'tus') { rr(x, -13, -13, 26, 26, 6, W, 3); tx(x, i.c, 0, 1, 15, INK); } if (i.k === 'simit') { for (const [w, c] of [[13, INK], [8, '#d08a3a']]) { x.beginPath(); x.arc(0, 0, 11, .3, 3.6); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.stroke(); } }
  x.restore();
};

// ---------- düğüm: kendini kesen kablo parçaları ----------
const crosses = q => {
  const o = []; for (let i = 0; i < q.length - 1; i++) for (let j = i + 2; j < q.length - 1; j++) {
    const a = q[i], b = q[i + 1], c = q[j], d = q[j + 1], D = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x); if (!D) continue;
    const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / D, u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / D; if (t > 0 && t < 1 && u > 0 && u < 1) o.push({ i, j, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  } return o;
};

const FC = [150, 168], PADS = [[RED, '#ff9a86'], [YEL, '#fff0a8'], [BLUE, '#a8d4ff'], [GRN, '#b8f7ae']], padAt = i => [18 + (i % 2) * 166, 112 + (i >> 1) * 122];
const shape = (x, i, s) => { x.lineJoin = 'round'; if (i === 0) ci(x, 0, 0, s * .8, '#fff', 5); if (i === 1) pl(x, [[0, -s], [s, s * .75], [-s, s * .75]], '#fff', 5); if (i === 2) rr(x, -s * .75, -s * .75, s * 1.5, s * 1.5, 6, '#fff', 5); if (i === 3) pl(x, Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * .48 : s * 1.08; return [Math.cos(a) * r, Math.sin(a) * r]; }), '#fff', 5); };

export const MORE = {
  // Reklam pencerelerini çarpısından kapat, ortasına basarsan çoğalır
  reklam: {
    title: 'Reklam yağmuru', hint: 'Çarpıya bas, kapat. Reklama basarsan çoğalır!', T: 11,
    setup(m) { m.n = 10; m.hit = m.bad = m.made = 0; m.ad = mix(ADS); m.w = []; m.next = .5; for (let i = 0; i < 4; i++) MORE.reklam.add(m); },
    add(m, X, Y) { const [head, text, c] = m.ad[m.made % m.ad.length], w = rnd(176, 204), i = ++m.made; if (X == null) { let best = -1; for (let k = 0; k < 9; k++) { const a = rnd(4, S - w - 4), b = rnd(6, S - 160), d = Math.min(999, ...m.w.map(o => Math.hypot(o.x - a, (o.y - b) * 1.3))); if (d > best) { best = d; X = a; Y = b; } } } // birbirini tam örtmesinler
      m.w.push({ id: i, x: clamp(X, 4, S - w - 4), y: clamp(Y, 6, S - 160), w, h: 116, head, text, c, age: 0, left: i % 4 === 0, run: i === 5 || i === 9 }); },
    draw(m, x, dt) {
      desk(x, m.t); tx(x, m.w.length + ' pencere açık', S - 12, S - 15, 15, '#fff', 4, 'right');
      if (m.made < m.n && (m.next -= dt * (m.w.length ? 1 : 6)) <= 0) { m.next = .55; MORE.reklam.add(m); m.sfx('pop'); }
      for (const w of m.w) {
        w.age += dt; const s = Math.min(1, w.age * 8) * (1 + Math.max(0, .2 - w.age) * .8), X = cross(w)[0] - w.x; x.save(); x.translate(w.x + w.w / 2, w.y + w.h / 2); x.scale(s, s); x.translate(-w.w / 2, -w.h / 2); rr(x, 6, 8, w.w, w.h, 12, 'rgba(43,26,43,.28)', 0);
        rr(x, 0, 0, w.w, w.h, 12, W, 5); rr(x, 0, 0, w.w, 34, [12, 12, 0, 0], w.c, 5); tx(x, w.head, w.left ? w.w - 12 : 12, 18, 17, '#fff', 5, w.left ? 'right' : 'left'); w.text.forEach((t, i) => tx(x, t, w.w / 2, 51 + i * 19, 16, INK));
        const on = Math.sin(m.t * 10 + w.id) > 0; rr(x, w.w / 2 - 42, 84, 84, 25, 9, on ? YEL : '#ffe48a', 3); tx(x, 'TIKLA', w.w / 2, 97, 15, INK); rr(x, X - 14, 5, 28, 24, 7, '#fff', 3); for (const k of [-1, 1]) line(x, [[X - 6, 17 - 6 * k], [X + 6, 17 + 6 * k]], RED, 5); x.restore();
      }
    },
    down(m, p) {
      for (let i = m.w.length - 1; i >= 0; i--) {
        const w = m.w[i], [cx, cy] = cross(w);
        if (Math.hypot(p.x - cx, p.y - cy) < 27) {
          m.w.splice(i, 1); if (w.run) { w.run = 0; w.age = .02; w.x = w.x > 80 ? rnd(4, 40) : S - w.w - rnd(4, 30); w.y = w.y > 90 ? rnd(8, 60) : rnd(130, 196); m.w.push(w); m.text(cx, cy, 'Kaçtı!', YEL); m.sfx('squeak'); return; }
          m.hit++; m.burst(cx, cy, w.c, 12); m.sfx('combo', m.hit); vibe(10); if (!m.w.length && m.made >= m.n) m.end(timed(m.T - m.t, m.T) - Math.min(.3, m.bad * .1)); return;
        }
        if (p.x > w.x && p.x < w.x + w.w && p.y > w.y && p.y < w.y + w.h) { m.shake = .8; m.sfx('no'); m.text(p.x, p.y - 10, 'Çoğaldı!', '#ff9a8a'); if (m.bad++ < 3) { m.n++; MORE.reklam.add(m, w.x + rnd(-60, 60), w.y + rnd(-50, 50)); } return; }
      }
    },
  },
  // Parmağı daire çizerek fanı döndür, sıcaklığı düşür
  fan: {
    title: 'Fanı çevir', hint: 'Parmağınla daire çiz, işlemciyi soğut', T: 9,
    setup(m) { m.a = m.w = m.sum = m.tick = 0; m.need = 46; m.k = 0; },
    draw(m, x, dt) {
      m.k += (clamp(m.sum / m.need, 0, 1) - m.k) * Math.min(1, dt * 12); const k = m.k, hot = 1 - k, [X, Y] = FC, deg = Math.round(98 - k * 62), V = Math.abs(m.w); m.w *= Math.pow(.25, dt); if (!m.hold) m.a += m.w * dt;
      x.fillStyle = heat(['#ff8a4a', '#ffc24a', '#a6e58a', '#8fdcff'], k); x.fillRect(0, 0, S, S); x.fillStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + m.t * .2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 420, Y + Math.sin(a) * 420); x.lineTo(X + Math.cos(a + .35) * 420, Y + Math.sin(a + .35) * 420); x.fill(); }
      const fl = Math.max(0, hot - .25) / .75; if (fl > .08) for (const [r, c, z] of [[1, RED, 0], [.62, YEL, 9]]) for (let i = 0; i < 9; i++) { const a = 24 + i * 32, h = (44 + Math.sin(m.t * 12 + i * 2.1) * 13) * fl * r; x.beginPath(); x.moveTo(a - 17 * r, 46 + z); x.quadraticCurveTo(a - 12 * r, 40 - h * .4, a + Math.sin(m.t * 9 + i) * 5, 42 - h); x.quadraticCurveTo(a + 14 * r, 40 - h * .4, a + 17 * r, 46 + z); x.fillStyle = c; x.fill(); if (!z) { x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); } }
      rr(x, X - 128, Y - 128, 256, 256, 30, '#6a6284', 6); for (const a of [-1, 1]) for (const b of [-1, 1]) { ci(x, X + a * 108, Y + b * 108, 9, '#c5cbd9', 4); } ci(x, X, Y, 117, '#2f2a42', 6);
      x.save(); x.translate(X, Y); x.rotate(m.a); for (let i = 0; i < 7; i++) { x.rotate(TAU / 7); x.beginPath(); x.moveTo(6, -30); x.quadraticCurveTo(62, -62, 30, -108); x.quadraticCurveTo(-8, -112, -30, -98); x.quadraticCurveTo(6, -70, -14, -34); x.closePath(); x.fillStyle = heat(['#ff9a3a', '#ffd23a', '#7fdc6a', '#59d7ff'], k); x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); } x.restore();
      if (V > 7) for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(X, Y, 58 + i * 20, m.a * .6 + i * 2, m.a * .6 + i * 2 + 1.5); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = `rgba(255,255,255,${Math.min(.5, V / 34)})`; x.stroke(); }
      ci(x, X, Y, 45, heat(['#ff5a3a', '#ff9a4a', '#ffe08a', '#a8ecff'], k), 6); // yüz: önce ter döker, soğuyunca gözlük takar
      if (k < .6) { const j = Math.sin(m.t * 40) * 1.6 * hot; for (const a of [-1, 1]) { ci(x, X + a * 15, Y - 8, 9, '#fff', 3.5); ci(x, X + a * 15 + j, Y - 7, 3.6, INK, 0); line(x, [[X + a * 25, Y - 18 - 5 * hot], [X + a * 8, Y - 22]], INK, 4); } x.beginPath(); x.ellipse(X, Y + 17, 11, 4 + 7 * hot, 0, 0, TAU); x.fillStyle = INK; x.fill(); for (const a of [-1, 1]) { const q = (m.t * 1.3 + (a > 0 ? .5 : 0)) % 1; x.beginPath(); x.ellipse(X + a * 37, Y - 14 + q * 34, 5, 7.5, 0, 0, TAU); x.fillStyle = '#8fdcff'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); } }
      else { rr(x, X - 32, Y - 17, 28, 18, 6, INK, 0); rr(x, X + 4, Y - 17, 28, 18, 6, INK, 0); line(x, [[X - 8, Y - 13], [X + 8, Y - 13]], INK, 5); for (const a of [-25, 11]) line(x, [[X + a, Y - 12], [X + a + 6, Y - 7]], '#fff', 3); x.beginPath(); x.arc(X, Y + 6, 15, .25, Math.PI - .25); x.lineWidth = 5; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); }
      const c = heat([RED, '#ff9a1f', '#4fc95a', BLUE], k), h = 178 * (deg - 26) / 72; rr(x, 300, 40, 38, 214, 19, W, 5); rr(x, 309, 236 - h, 20, h + 10, 9, c, 0); for (let i = 0; i < 5; i++) line(x, [[329, 66 + i * 36], [336, 66 + i * 36]], INK, 3); ci(x, 319, 256, 27, c, 5); ci(x, 311, 248, 7, '#ffffff88', 0); tx(x, deg + '°', 319, 312, 32, '#fff', 8);
      if (m.sum < 5) { const a = m.t * 5; x.beginPath(); x.arc(X, Y, 84, a - 1.9, a); x.lineWidth = 12; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.65)'; x.stroke(); ci(x, X + Math.cos(a) * 84, Y + Math.sin(a) * 84, 17, '#fff', 5); }
    },
    down(m, p) { m.hold = 1; m.la = Math.atan2(p.y - FC[1], p.x - FC[0]); }, up(m) { m.hold = 0; },
    move(m, p) {
      if (!m.hold || Math.hypot(p.x - FC[0], p.y - FC[1]) < 18) return; const a = Math.atan2(p.y - FC[1], p.x - FC[0]); let d = a - m.la; d = Math.atan2(Math.sin(d), Math.cos(d)); m.la = a; m.a += d; m.w = clamp(m.w * .82 + d * 8, -26, 26); m.sum += Math.min(1.2, Math.abs(d));
      if (m.sum - m.tick > 2.6) { m.tick = m.sum; m.sfx('blip', 230 + 620 * m.sum / m.need); vibe(8); } if (m.sum >= m.need) { m.k = 1; m.burst(FC[0], FC[1], '#a8ecff', 26); m.end(timed(m.T - m.t, m.T)); }
    },
    late: m => clamp(m.sum / m.need, 0, 1) * .8,
  },
  // Ters çevrilmiş klavyeyi salla, içindekiler dökülsün
  silkele: {
    title: 'Klavyeyi silkele', hint: 'Klavyeyi tut, sağa sola hızlı hızlı salla', T: 8,
    setup(m) { m.x = m.tx = S / 2; m.n = 0; m.need = 14; m.dir = 0; m.it = []; m.lab = mix(['Susam!', 'Çekirdek!', '25 kuruş!', 'Kayıp F5 tuşu!', 'Yarım simit!', 'Uğurlu düğme!', 'Geçen yazdan leblebi!']); },
    draw(m, x, dt) {
      rr(x, 0, 0, S, S, 0, '#7fd3c0', 0); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) ci(x, i * 46 + (j % 2) * 23, j * 46, 6, '#ffffff2a', 0);
      pl(x, [[20, 268], [340, 268], [356, 350], [4, 350]], '#fffaf0', 5); tx(x, 'PASAJ POSTASI', 104, 286, 17, INK); for (let i = 0; i < 4; i++) { line(x, [[24 - i * 3, 304 + i * 12], [150, 304 + i * 12]], '#c9c0b0', 4); line(x, [[196, 292 + i * 14], [336 + i * 3, 292 + i * 14]], '#c9c0b0', 4); } line(x, [[172, 274], [170, 344]], '#c9c0b0', 3);
      for (const i of m.it) { if (!i.on) { i.vy += 950 * dt; i.x += i.vx * dt; i.y += i.vy * dt; i.r += i.vr * dt; if (i.y > i.fy) { i.y = i.fy; if (i.vy > 170) { i.vy *= -.34; i.vx *= .5; } else i.on = 1; } } crumb(x, i); }
      m.x += (m.tx - m.x) * Math.min(1, dt * 20); const lag = clamp(m.tx - m.x, -40, 40), k = m.n / m.need, idle = m.hold ? 0 : Math.sin(m.t * 5) * 5; x.save(); x.translate(m.x + idle, 118 + Math.abs(lag) * .3); x.rotate(clamp(-lag * .009, -.3, .3) + idle * .008);
      for (const [w, c] of [[13, INK], [6, '#57506e']]) { x.beginPath(); x.moveTo(110, -40); x.bezierCurveTo(124, -90, 60 - lag, -92, 96 - lag * 2, -150); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
      for (let i = 0; i < 10; i++) rr(x, -127 + i * 25.6, 18, 23, 24, 5, i === 3 && k > .5 ? '#57506e' : W, 4); rr(x, -138, -52, 276, 78, 18, '#e2d8c4', 6); rr(x, -126, -44, 252, 18, 9, '#ffffff66', 0); rr(x, 76, -16, 48, 26, 5, '#fff', 3); for (let i = 0; i < 7; i++) line(x, [[82 + i * 6, -11], [82 + i * 6, 4]], INK, i % 3 ? 2 : 3.4);
      for (const a of [-1, 1]) { const X = a * 26 - 20; ci(x, X, -14, 14, '#fff', 4); if (k > .45 && k < 1) { x.beginPath(); for (let t = 0; t < 15; t += .5) x.lineTo(X + Math.cos(t + m.t * 9) * t * .75, -14 + Math.sin(t + m.t * 9) * t * .75); x.lineWidth = 2.6; x.strokeStyle = INK; x.stroke(); } else ci(x, X - lag * .15, -13, 5.5, INK, 0); }
      x.beginPath(); for (let i = 0; i <= 8; i++) x.lineTo(-32 + i * 3, 12 + (k > .45 ? Math.sin(i * 1.6 + m.t * 12) * 3 : Math.sin(i / 8 * Math.PI) * 5)); x.lineWidth = 4.5; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.restore();
      if (m.n < 2) for (const a of [-1, 1]) { const o = Math.sin(m.t * 6) * 7; pl(x, [[S / 2 + a * (158 + o), 190], [S / 2 + a * (128 + o), 172], [S / 2 + a * (128 + o), 208]], '#fff', 5); }
      rr(x, 84, 226, 192, 26, 13, INK, 0); rr(x, 89, 231, Math.max(16, 182 * k), 16, 8, k < 1 ? YEL : GRN, 0);
    },
    down(m, p) { m.hold = 1; m.px = p.x; m.sx = m.tx; m.ext = p.x; m.dir = 0; }, up(m) { m.hold = 0; },
    move(m, p) {
      if (!m.hold) return; const X = p.x; m.tx = clamp(m.sx + X - m.px, 108, 252);
      if (!m.dir) { if (Math.abs(X - m.ext) > 22) { m.dir = Math.sign(X - m.ext); m.ext = X; } } else if ((X - m.ext) * m.dir > 0) m.ext = X; else if ((m.ext - X) * m.dir > 34) { m.dir *= -1; m.ext = X; MORE.silkele.hit(m); }
    },
    hit(m) {
      m.n++; for (let i = 0; i < 2 + (m.n % 3 === 0); i++) m.it.push({ k: pick(['susam', 'susam', 'cekirdek', 'cekirdek', 'leblebi', 'para', 'tus', 'simit', 'dugme']), c: pick([...'QWAEFZ']), x: clamp(m.x + rnd(-115, 115), 20, S - 20), y: 150, vx: rnd(-80, 80), vy: rnd(-60, 100), r: rnd(0, 6), vr: rnd(-9, 9), fy: rnd(286, 338), s: rnd(.95, 1.35) });
      if (m.n % 3 === 1) m.text(S / 2 + rnd(-70, 70), 206, m.lab.pop() || 'Temiz!', '#fff'); m.sfx('combo', m.n); m.sfx('clean'); vibe(14); if (m.n >= m.need) m.end(timed(m.T - m.t, m.T));
    },
    late: m => m.n / m.need * .8,
  },
  // Kulaklıktan gelen melodiyi aynı sırayla bas
  melodi: {
    title: 'Ses testi', hint: 'Yanan düğmeleri izle, aynı sırayla bas', T: 17,
    setup(m) { let q = -1; m.seq = Array.from({ length: 5 }, () => { let k; do k = (Math.random() * 4) | 0; while (k === q); return q = k; }); m.len = 3; m.i = m.pi = m.you = m.bad = 0; m.at = .7; m.lit = [9, 9, 9, 9]; },
    draw(m, x, dt) {
      x.fillStyle = '#6a4fc0'; x.fillRect(0, 0, S, S); for (let j = 0; j < 5; j++) { x.beginPath(); for (let i = 0; i <= 24; i++) x.lineTo(i * 15, 40 + j * 76 + Math.sin(i * .6 + m.t * 3 + j) * (9 + 14 * Math.max(0, 1 - Math.min(...m.lit) * 3))); x.lineWidth = 7; x.strokeStyle = '#ffffff1f'; x.stroke(); }
      if (!m.you && (m.at -= dt) <= 0) { if (m.pi < m.len) { const k = m.seq[m.pi++]; m.lit[k] = 0; m.sfx('nota', k); m.at = m.len > 3 ? .4 : .46; } else { m.you = 1; m.last = m.t; } }
      rr(x, 12, 10, S - 24, 88, 22, '#3f2f82', 5); ci(x, 62, 54, 37, '#b7a4ff', 4); im(x, m.img('headset:2'), 62, 54, 78, Math.sin(m.t * 10) * .07 * (m.you ? .3 : 1)); tx(x, m.you ? 'Sıra sende!' : 'Dinle', 226, 38, 26, m.you ? '#b8f7ae' : YEL, 7); for (let i = 0; i < m.len; i++) ci(x, 226 + (i - (m.len - 1) / 2) * 30, 74, 10, i < m.i ? GRN : !m.you && i < m.pi ? YEL : '#2b1a4a', 4);
      for (let i = 0; i < 4; i++) {
        const [X, Y] = padAt(i), g = Math.max(0, 1 - (m.lit[i] += dt) / .34), tip = m.you && m.t - m.last > 2.4 && m.seq[m.i] === i ? .4 + Math.sin(m.t * 9) * .4 : 0; rr(x, X - g * 4, Y + 7, 158 + g * 8, 112, 24, INK, 0); rr(x, X - g * 5, Y - g * 5, 158 + g * 10, 110 + g * 10, 24, PADS[i][g > .1 || tip > .4 ? 1 : 0], 6);
        if (g > 0) { x.globalAlpha = g; ci(x, X + 79, Y + 55, 34 + (1 - g) * 70, null, 7, '#fff'); x.globalAlpha = 1; } x.save(); x.translate(X + 79, Y + 55); shape(x, i, 25 * (1 + g * .35)); x.restore();
      }
    },
    down(m, p) {
      if (!m.you) return; const i = [0, 1, 2, 3].find(i => { const [X, Y] = padAt(i); return p.x > X - 4 && p.x < X + 162 && p.y > Y - 6 && p.y < Y + 116; }); if (i == null) return; const [X, Y] = padAt(i), again = t => { m.you = m.i = m.pi = 0; m.at = t; }; m.last = m.t;
      if (i !== m.seq[m.i]) { m.bad++; m.shake = 1; m.sfx('no'); vibe(40); m.text(S / 2, 214, 'Olmadı, tekrar dinle', '#ff9a8a'); return again(.8); }
      m.lit[i] = 0; m.sfx('nota', i); m.burst(X + 79, Y + 55, PADS[i][0], 9); vibe(10); if (++m.i < m.len) return; if (m.len === 5) return m.end(Math.max(.4, 1 - m.bad * .2)); m.len = 5; m.text(S / 2, 214, 'Süper, bir tur daha!', '#fff'); again(.8);
    },
    late: m => ((m.len === 5 ? 3 : 0) + m.i) / 8 * .7,
  },
  // Kabloyu kendini kesmeyecek şekilde aç
  dugum: {
    title: 'Düğümü çöz', hint: 'Sarı topuzları sürükle, kablo kendini kesmesin', T: 17,
    setup(m) { const P = [[96, 100], [180, 86], [266, 98], [92, 182], [182, 190], [270, 180], [92, 268], [180, 276], [262, 262]]; let n = 0; do { m.q = [{ x: 44, y: 40, fix: 1 }, ...mix(P).slice(0, 5).map(([x, y]) => ({ x: x + rnd(-12, 12), y: y + rnd(-12, 12) })), { x: 314, y: 312, fix: 1 }]; m.cr = crosses(m.q); } while (n++ < 200 && (m.cr.length < 3 || m.cr.length > 6 || m.cr.some(c => m.q.some(p => Math.hypot(p.x - c.x, p.y - c.y) < 34)))); // düğüm topuzun altında gizlenmesin
      m.c0 = Math.max(1, m.cr.length); m.z = 0; },
    draw(m, x, dt) {
      rr(x, 0, 0, S, S, 0, '#ffcf87', 0); for (let i = 0; i < 6; i++) { rr(x, -10, i * 64 - 4, S + 20, 34, 0, '#ffc574', 0); } rr(x, 14, 14, S - 28, S - 28, 26, '#3f9e86', 6); for (let i = 1; i < 8; i++) { line(x, [[14 + i * 41, 20], [14 + i * 41, S - 20]], '#ffffff14', 3); line(x, [[20, 14 + i * 41], [S - 20, 14 + i * 41]], '#ffffff14', 3); }
      const bad = new Set(m.cr.flatMap(c => [c.i, c.j])), q = m.q, free = !m.cr.length; for (let i = 0; i < q.length - 1; i++) { const a = [q[i].x, q[i].y], b = [q[i + 1].x, q[i + 1].y]; line(x, [a, b], INK, 22); line(x, [a, b], bad.has(i) ? '#ff6a55' : free ? '#8dff7a' : '#7fd8ff', 12); x.save(); x.translate(-2, -3); line(x, [a, b], '#ffffff80', 3); x.restore(); }
      for (const c of m.cr) { const r = 13 + Math.sin(m.t * 9 + c.i) * 3; pl(x, Array.from({ length: 12 }, (_, k) => { const a = k / 12 * TAU + m.t * 2, R = k % 2 ? r * .55 : r * 1.25; return [c.x + Math.cos(a) * R, c.y + Math.sin(a) * R]; }), YEL, 4); }
      rr(x, 12, 12, 62, 56, 14, '#57506e', 6); rr(x, 26, 26, 34, 28, 7, INK, 0); ci(x, 66, 22, 5, free ? '#7dff6a' : RED, 3); x.save(); x.translate(312, 306); x.rotate(-.7); rr(x, -25, -36, 50, 72, 25, INK, 0); rr(x, -21, -32, 42, 64, 21, W, 0); rr(x, -21, -32, 42, 27, [21, 21, 0, 0], RED, 0); line(x, [[0, -31], [0, -5]], INK, 4); rr(x, -5, -24, 10, 16, 5, YEL, 3); x.restore();
      for (const p of q) if (!p.fix) { const on = m.drag === p; ci(x, p.x, p.y + 4, on ? 27 : 23, INK, 0); ci(x, p.x, p.y, on ? 26 : 22, on ? '#fff' : YEL, 5); ci(x, p.x - 7, p.y - 7, 5, '#ffffffcc', 0); }
      tx(x, free ? 'Çözüldü!' : m.cr.length + ' düğüm kaldı', 30, S - 34, 22, free ? '#b8f7ae' : '#fff', 7, 'left'); m.z = free ? m.z + dt : 0; if (m.z > .16) { m.burst(S / 2, S / 2, '#8dff7a', 30); m.end(timed(m.T - m.t, m.T)); }
    },
    down(m, p) { const q = m.q.filter(q => !q.fix).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (Math.hypot(q.x - p.x, q.y - p.y) < 56) { m.drag = q; m.sfx('tap'); } }, up(m) { m.drag = null; },
    move(m, p) { const q = m.drag; if (!q) return; q.x = clamp(p.x, 34, S - 34); q.y = clamp(p.y, 34, S - 34); const n = m.cr.length; m.cr = crosses(m.q); if (m.cr.length < n) { m.sfx('combo', 1 + 2 * Math.max(0, m.c0 - m.cr.length)); m.burst(q.x, q.y, '#8dff7a', 8); vibe(10); } },
    late: m => .15 + (1 - Math.min(1, m.cr.length / m.c0)) * .5,
  },
};
