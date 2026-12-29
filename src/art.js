// Oyuncunun kendi çizdiği poster: 24 x 32 nokta, her nokta bir harf (palet sırası, 16'lık taban).
export const AW = 24, AH = 32;
export const INKS = ['#fff8ec', '#2b1a2b', '#9a93a8', '#a5693a', '#ffcfa0', '#e5341f', '#ff8a1f', '#ffc61a', '#4fbf5a', '#18a79b', '#4ab4f0', '#2f5fd0', '#a06bff', '#ff6fb5'];
const KEY = { W: 0, K: 1, A: 2, N: 3, S: 4, R: 5, O: 6, Y: 7, G: 8, T: 9, B: 10, D: 11, P: 12, M: 13 };

export const STAMPS = {
  kedi: ['O.........O', 'OO.......OO', 'OMO.NNN.OMO', 'OOOONONOOOO', 'OOOOOOOOOOO', 'OOKKOOOKKOO', 'OOWKOOOWKOO', 'OOOOOMOOOOO', 'KKOOKOKOOKK', '.OOOOOOOOO.', '..OOOOOOO..'],
  kalp: ['.RR...RR.', 'RWWR.RRRR', 'RWRRRRRRR', 'RRRRRRRRR', '.RRRRRRR.', '..RRRRR..', '...RRR...', '....R....'],
  yildiz: ['....Y....', '....Y....', '...YYY...', 'YYYYWYYYY', '.YYYYYYY.', '..YYYYY..', '..YYYYY..', '.YYY.YYY.', '.Y.....Y.'],
  kol: ['..KK.....KK..', '.KKKKKKKKKKK.', 'KKKWKKKKKRKKK', 'KKWWWKKKYKBKK', 'KKKWKKKKKGKKK', 'KKKKKKKKKKKKK', 'KKK.......KKK', '.K.........K.'],
  cay: ['WWWWWWWW', 'WRRRRRRW', '.WRRRRW.', '..WRRW..', '.WRRRRW.', 'WRRRRRRW', 'WRRRRRRW', '.WRRRRW.', '..WWWW..', 'TTTTTTTT', '.TTTTTT.'],
  simsek: ['...YYY.', '..YYY..', '..YYY..', '.YYY...', '.YYYYY.', '..YYYY.', '...YYY.', '...YY..', '..YY...', '..Y....', '.Y.....'],
  gulen: ['..YYYYY..', '.YYYYYYY.', 'YYKYYYKYY', 'YYKYYYKYY', 'YYYYYYYYY', 'YKYYYYYKY', 'YYKKKKKYY', '.YYYYYYY.', '..YYYYY..'],
  tac: ['Y...Y...Y', 'YY.YYY.YY', 'YYYYYYYYY', 'YRYYBYYGY', 'YYYYYYYYY', 'OOOOOOOOO'],
  cicek: ['..MM.MM..', '.MMMMMMM.', '.MMYYYMM.', 'MMMYYYMMM', '.MMYYYMM.', '.MMMMMMM.', '..MMGMM..', '.G..G..G.', '..G.G.G..', '...GGG...', '....G....'],
  ufo: ['....BBBBB....', '...BWBBBBB...', '..BBBBBBBBB..', '.AAAAAAAAAAA.', 'AAYAAMAAYAAMA', '.AAAAAAAAAAA.', '...G..G..G...'],
};
export const stampSize = id => [STAMPS[id][0].length, STAMPS[id].length];

export const blank = (c = 0) => new Uint8Array(AW * AH).fill(c);
export const encodeArt = a => Array.from(a, v => v.toString(16)).join('');
export function decodeArt(s) { const a = blank(); if (typeof s === 'string') for (let i = 0; i < Math.min(s.length, a.length); i++) a[i] = Math.min(INKS.length - 1, parseInt(s[i], 16) || 0); return a; }

// Damgayı ortası (x, y) olacak şekilde basar
export function stamp(a, id, x, y, k = 1) {
  const S = STAMPS[id], w = S[0].length * k, h = S.length * k, X = Math.round(x - w / 2), Y = Math.round(y - h / 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = S[j / k | 0][i / k | 0], p = X + i, q = Y + j; if (c !== '.' && p >= 0 && q >= 0 && p < AW && q < AH) a[q * AW + p] = KEY[c]; }
}
export function flood(a, x, y, c) {
  const from = a[y * AW + x]; if (from === c) return false; const st = [[x, y]];
  while (st.length) { const [p, q] = st.pop(); if (p < 0 || q < 0 || p >= AW || q >= AH || a[q * AW + p] !== from) continue; a[q * AW + p] = c; st.push([p + 1, q], [p - 1, q], [p, q + 1], [p, q - 1]); } return true;
}
// Çizmek istemeyene hazır poster: desenli zemin, ortada büyük bir damga, köşelerde küçükler
export function randomArt(R = Math.random) {
  const pick = l => l[(R() * l.length) | 0], [p, q] = pick([[7, 6], [10, 11], [13, 12], [8, 9], [5, 6], [0, 7], [12, 11], [9, 10]]), kind = (R() * 5) | 0, a = blank(p), cx = AW / 2 - .5, cy = AH / 2 - .5;
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const t = Math.atan2(y - cy, x - cx), on = [Math.floor((t + 3.2) / .3927) % 2, (x >> 2) + (y >> 2) & 1, (x + y >> 2) & 1, y > AH * .62, Math.hypot(x - cx, y - cy) / 3.4 & 1][kind]; if (on) a[y * AW + x] = q;
    if (x < 1 || y < 1 || x > AW - 2 || y > AH - 2) a[y * AW + x] = 1;
  }
  const big = pick(['kedi', 'yildiz', 'gulen', 'kalp', 'cay', 'tac', 'simsek']), k = Math.min(2, Math.floor(20 / stampSize(big)[0])) || 1; stamp(a, big, AW / 2, AH / 2 - 1, k);
  const s = pick(['kalp', 'yildiz'].filter(x => x !== big)); stamp(a, s, AW / 2, AH - 6); return a;
}
// 2B tuvale çizer: (x, y) sol üst köşe, w x h boyut
export function drawArt(ctx, a, x, y, w, h) { for (let j = 0; j < AH; j++) for (let i = 0; i < AW; i++) { const X = Math.round(x + i * w / AW), Y = Math.round(y + j * h / AH); ctx.fillStyle = INKS[a[j * AW + i]]; ctx.fillRect(X, Y, Math.round(x + (i + 1) * w / AW) - X, Math.round(y + (j + 1) * h / AH) - Y); } }
