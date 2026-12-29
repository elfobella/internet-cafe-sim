// Mini oyunların ortak 2B kalemi: kalın kontur, düz renk. S, tuvalin birim genişliği.
export const INK = '#2b1a2b', RED = '#f0432e', YEL = '#ffc61a', TEAL = '#18a79b', BLUE = '#3b8cf0', W = '#fffaf0', TAU = Math.PI * 2, S = 360;
export const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const rr = (x, a, b, w, h, r, f, lw = 4, st = INK) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (f) { x.fillStyle = f; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
export const ci = (x, a, b, r, f, lw = 4, st = INK) => { x.beginPath(); x.arc(a, b, Math.max(0, r), 0, TAU); if (f) { x.fillStyle = f; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
export const tx = (x, t, a, b, z, f = '#fff', o = 0, al = 'center') => { x.font = `400 ${z}px "Paytone One",sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; if (o) { x.lineWidth = o; x.strokeStyle = INK; x.lineJoin = 'round'; x.strokeText(t, a, b); } x.fillStyle = f; x.fillText(t, a, b); };
export const pl = (x, pts, f, lw = 4) => { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath(); x.fillStyle = f; x.fill(); if (lw) { x.lineWidth = lw; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(); } };
export const im = (x, i, a, b, s, rot = 0) => { if (!i?.complete) return; x.save(); x.translate(a, b); x.rotate(rot); x.drawImage(i, -s / 2, -s / 2, s, s); x.restore(); };
export const timed = (left, T) => .72 + .28 * clamp(left / T * 2.4, 0, 1); // erken bitirene tam puan
// Eski usul bir masaüstü: gökyüzü, tepeler, görev çubuğu. gece = 1 ise yıldızlı hâli
export const desk = (x, t, gece = 0) => {
  const g = x.createLinearGradient(0, 0, 0, S), [a, b, h1, h2] = gece ? ['#25235c', '#8a55a8', '#2c6e63', '#23574f'] : ['#58b4f5', '#d5f0ff', '#5fb83c', '#7ccf4e']; g.addColorStop(0, a); g.addColorStop(.78, b); x.fillStyle = g; x.fillRect(0, 0, S, S);
  if (gece) { for (let i = 0; i < 26; i++) { const h = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; ci(x, h(1) * S, h(2) * 200, 1.3 + (Math.sin(t * 3 + i) + 1) * .7, '#ffffffbb', 0); } ci(x, 300, 62, 27, '#ffe9a8', 0); ci(x, 288, 55, 24, '#3a2f6e', 0); }
  else { x.fillStyle = '#ffffffcc'; for (const [a, b, r] of [[60, 60, 26], [90, 52, 34], [124, 64, 24], [262, 118, 22], [290, 110, 28], [318, 120, 20]]) { x.beginPath(); x.ellipse(a + t * 3, b, r * 1.3, r * .7, 0, 0, TAU); x.fill(); } }
  for (const [a, b, r, c] of [[330, 400, 230, h1], [80, 380, 260, h2]]) { x.beginPath(); x.ellipse(a, b, r, 130, 0, 0, TAU); x.fillStyle = c; x.fill(); }
  rr(x, -6, S - 34, S + 12, 40, 0, gece ? '#4a3a8a' : '#3a6fd8', 4); rr(x, -12, S - 34, 100, 40, 12, '#4fc95a', 4); tx(x, 'Başlat', 42, S - 15, 17, '#fff', 5);
};
