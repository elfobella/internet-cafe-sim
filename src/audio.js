// Bütün sesler WebAudio ile üretilir: ses dosyası yok.
let ac, master, sfxG, mus, comp, set = { sound: true, music: true, haptic: true }, timer, next = 0, step = 0, mode = 'day', place = 'mahalle', noiseBuf;
export function initAudio(s) {
  set = s; if (ac) { ac.resume?.(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  graph(ac); timer = setInterval(schedule, 60);
}
function graph(c) {
  comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(c.destination); master = c.createGain(); master.gain.value = 1.7; master.connect(comp);
  sfxG = c.createGain(); sfxG.gain.value = 1.7; sfxG.connect(master); mus = c.createGain(); mus.gain.value = .27; mus.connect(master);
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
}
// iPhone arama ya da kilit ekranından sonra sesi kapalı bırakır, ilk dokunuşta geri gelir
addEventListener('pointerup', () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); });
export const suspend = () => ac?.suspend?.();
export const resume = () => ac?.resume?.();
export const vibe = p => { if (set.haptic) try { navigator.vibrate?.(p); } catch { /* desteklenmiyor */ } };

const F = m => 440 * 2 ** ((m - 69) / 12);
function tone(f, t, d, o = {}) { // f: Hz ya da [başlangıç, bitiş, ...]
  const v = ac.createGain(), s = ac.createOscillator(), fs = Array.isArray(f) ? f : [f]; s.type = o.w || 'triangle'; s.frequency.setValueAtTime(fs[0], t); fs.slice(1).forEach((x, i) => s.frequency.exponentialRampToValueAtTime(x, t + d * (i + 1) / (fs.length - 1)));
  const g = o.g ?? .2, a = o.a ?? .006; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); if (o.hold) v.gain.setValueAtTime(g, t + d * o.hold); v.gain.exponentialRampToValueAtTime(.0006, t + d); let n = s;
  if (o.lp || o.bp) { const q = ac.createBiquadFilter(); q.type = o.bp ? 'bandpass' : 'lowpass'; const p = [].concat(o.bp || o.lp); q.frequency.setValueAtTime(p[0], t); p.slice(1).forEach((x, i) => q.frequency.linearRampToValueAtTime(x, t + d * (i + 1) / (p.length - 1))); q.Q.value = o.q ?? 1; s.connect(q); n = q; }
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(s.frequency); l.start(t); l.stop(t + d); }
  n.connect(v).connect(o.out || sfxG); s.start(t); s.stop(t + d + .03);
}
function hiss(t, d, f, g, o = {}) {
  const s = ac.createBufferSource(), p = ac.createBiquadFilter(), v = ac.createGain(), fs = [].concat(f); s.buffer = noiseBuf; s.loop = true; p.type = o.type || 'bandpass'; p.frequency.setValueAtTime(fs[0], t); fs.slice(1).forEach((x, i) => p.frequency.exponentialRampToValueAtTime(x, t + d * (i + 1) / (fs.length - 1))); p.Q.value = o.q ?? 1;
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + (o.a ?? .004)); v.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(p).connect(v).connect(o.out || sfxG); s.start(t, Math.random() * .5); s.stop(t + d + .02);
}

// ---------- müzik ----------
// Her semtin akoru, temposu ve tınısı ayrı. chords: MIDI notaları, mel: sekizlikler (0 = sus)
const SONG = {
  mahalle: { bpm: 104, w: 'triangle', ch: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], mel: [[76, 0, 74, 72, 0, 74, 72, 69], [72, 0, 69, 0, 72, 74, 0, 72], [71, 0, 74, 0, 71, 67, 0, 71], [68, 0, 71, 74, 0, 71, 68, 0]] },
  sahil: { bpm: 112, w: 'sine', ch: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], mel: [[79, 0, 76, 0, 79, 81, 0, 79], [76, 0, 72, 0, 76, 0, 74, 72], [77, 0, 76, 74, 0, 72, 0, 69], [74, 0, 71, 0, 74, 76, 74, 0]] },
  kis: { bpm: 96, w: 'sine', bell: 1, ch: [[62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 61, 64]], mel: [[81, 0, 77, 0, 74, 0, 77, 0], [82, 0, 77, 0, 74, 0, 0, 0], [79, 0, 76, 0, 72, 0, 76, 0], [81, 0, 76, 0, 73, 0, 0, 0]] },
  gece: { bpm: 108, w: 'sawtooth', lp: 1500, ch: [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], mel: [[69, 72, 76, 72, 69, 72, 76, 81], [69, 72, 77, 72, 69, 72, 77, 81], [67, 72, 76, 72, 67, 72, 76, 79], [67, 71, 74, 71, 67, 71, 74, 79]] },
  uzay: { bpm: 84, w: 'sine', bell: 1, ch: [[57, 64, 71], [53, 60, 67], [50, 57, 64], [55, 62, 69]], mel: [[83, 0, 0, 79, 0, 0, 76, 0], [84, 0, 0, 79, 0, 0, 0, 0], [81, 0, 0, 76, 0, 0, 74, 0], [86, 0, 0, 83, 0, 0, 0, 0]] },
};
// Çılgın Saat: 9/8 roman havası (2+2+2+3), La hicaz
const ROM = [[81, 0, 82, 81, 79, 0, 77, 76, 73], [74, 0, 76, 77, 76, 0, 74, 73, 70], [81, 81, 82, 85, 82, 81, 79, 77, 76], [77, 76, 74, 73, 74, 0, 69, 69, 0]];
// Her çeşidin kendi parçası. d: davul (D kik, T tek, S trampet, h zil, p baloncuk), b: bas (x kök, o oktav), len: nota uzunluğu
const FEV = {
  disko: { u: .125, n: 8, d: 'D.h.D.hh', b: 'x.o.x.oo', blp: 900, len: 1.6, o: { g: .13, w: 'sawtooth', lp: 2600 }, bass: [45, 41, 43, 40], mel: [[81, 0, 0, 81, 0, 79, 81, 84], [81, 0, 77, 0, 81, 0, 77, 76], [79, 0, 0, 79, 0, 77, 79, 83], [80, 0, 76, 0, 80, 83, 80, 76]] },
  kafa: { u: .135, n: 9, d: 'D.T.D.TT.', b: 'x...x....', blp: 800, len: 1.25, o: { g: .17, w: 'square', lp: 2100, vib: [7, 7] }, bass: [45, 45, 46, 45], mel: ROM },
  halay: { u: .15, n: 8, d: 'D.TDD.TT', b: 'x..xx...', blp: 500, len: 1.15, o: { g: .3, w: 'sawtooth', bp: 1900, q: 1.1, vib: [6, 10] }, bass: [45, 43, 41, 38], mel: [[81, 0, 81, 83, 84, 83, 81, 0], [79, 0, 79, 81, 83, 81, 79, 0], [77, 79, 81, 79, 77, 76, 77, 0], [74, 76, 77, 76, 74, 0, 74, 0]] },
  uzay: { u: .19, n: 8, d: 'D...h...', b: 'x...o...', blp: 500, len: 3.4, o: { g: .15, w: 'sine', vib: [5, 14], a: .05 }, bass: [40, 36, 43, 38], mel: [[76, 0, 83, 0, 0, 81, 0, 79], [84, 0, 0, 79, 0, 76, 0, 0], [83, 0, 86, 0, 0, 84, 0, 83], [81, 0, 0, 78, 0, 74, 0, 0]] },
  retro: { u: .11, n: 8, d: 'D.S.D.Sh', b: 'xoxoxoxo', blp: 1400, bw: 'square', len: .9, o: { g: .1, w: 'square', hold: .7 }, bass: [45, 41, 36, 43], arp: 1, mel: [[81, 0, 84, 81, 88, 0, 84, 0], [77, 0, 81, 77, 84, 0, 81, 0], [79, 0, 84, 79, 88, 0, 84, 0], [79, 83, 86, 83, 91, 0, 86, 0]] },
  kopuk: { u: .135, n: 8, d: 'D.pTD.pp', b: 'x..o..x.', blp: 700, len: 1.5, o: { g: .24, w: 'sine' }, bass: [48, 45, 41, 43], mel: [[84, 0, 88, 91, 0, 88, 84, 0], [81, 0, 84, 88, 0, 84, 81, 0], [77, 0, 81, 84, 0, 86, 84, 81], [79, 0, 83, 86, 0, 88, 86, 83]] },
};
let fk = 'disko';
function barF(i, t, u) {
  const X = FEV[fk], n = i % X.n, b = Math.floor(i / X.n) % 4, d = X.d[n], q = X.b[n], m = X.mel[b][n], r = X.bass[b];
  if (d === 'D') kick(t, .7); if (d === 'T') tek(t, .3); if (d === 'S') hiss(t, .09, 1800, .3, { out: mus }); if (d === 'h' || (X.n === 9 && n % 2)) hiss(t, .03, 7800, .07, { out: mus, type: 'highpass' }); if (d === 'p') tone([320, 820], t, .07, { w: 'sine', g: .26, out: mus });
  if (X.n === 9 && n === 8 && b % 2) { tek(t, .2); tek(t + u / 2, .2); }
  if (q !== '.') tone(F(r + (q === 'o' ? 12 : 0)), t, u * 1.8, { g: X.bw ? .16 : .5, w: X.bw || 'triangle', lp: X.blp, out: mus }); if (m) tone(F(m), t, u * X.len, { out: mus, ...X.o }); if (X.arp) tone(F(r + 24 + [0, 7, 12, 16][i % 4]), t + u / 2, u * .5, { w: 'square', g: .045, out: mus });
}
const kick = (t, g) => tone([130, 42], t, .16, { w: 'sine', g, out: mus }), tek = (t, g) => { hiss(t, .06, 2600, g, { out: mus, q: 1.4 }); tone([420, 300], t, .05, { g: g * .5, out: mus }); };
function bar8(S, i, t, u) { // i: sekizlik sayacı
  const b = (i >> 3) % 4, n = i % 8, c = S.ch[b], late = mode === 'closing' ? .55 : 1, part = (i >> 5) % 4; // dört turda bir ezgi değişir
  if (n === 0 || n === 5) tone(F(c[0] - 24 + (n ? 12 : 0)), t, u * 2.4, { g: .5, out: mus, w: 'triangle', lp: 700 }); if (n === 2 || n === 6) for (const m of c) tone(F(m), t, u * 1.3, { g: .1, out: mus, w: S.w, lp: S.lp || 2400 });
  const m = S.mel[b][n]; if (m && part !== 0 && !(part === 2 && n % 2)) { tone(F(m), t, u * (S.bell ? 3 : 1.5), { g: .2 * late, out: mus, w: S.w, lp: S.lp || 3200 }); if (S.bell) tone(F(m + 12), t, u * 2, { g: .05, out: mus, w: 'sine' }); }
  if (mode !== 'closing') { if (n === 0 || n === 4) kick(t, .34); if (n === 2 || n === 6) hiss(t, .1, 1900, .11, { out: mus }); if (part > 1 || S.lp) hiss(t, .03, 8200, .045, { out: mus, type: 'highpass' }); }
}
function schedule() {
  if (!ac || ac.state !== 'running') return; const now = ac.currentTime; if (next < now) next = now + .05;
  while (next < now + .2) {
    const S = SONG[place] || SONG.mahalle, fev = mode === 'fever', u = fev ? FEV[fk].u : 60 / S.bpm / 2;
    if (set.music) { if (fev) barF(step, next, u); else bar8(S, step, next, u); }
    next += u; step++;
  }
}
export function music(m, p, k) { if (FEV[k]) fk = k; if (p && p !== place) { place = p; step = 0; } if (m === mode) return; mode = m; step = 0; if (ac) next = Math.max(ac.currentTime + .04, Math.min(next, ac.currentTime + .1)); }

// ---------- efektler ----------
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100, 103], arp = (t, l, d, o) => l.forEach((m, i) => tone(F(m), t + i * d, o?.d || .2, { g: .16, ...o }));
const S = {
  tap: t => tone(640, t, .06, { w: 'square', g: .1 }),
  combo: (t, n = 1) => { const m = PENTA[Math.min(PENTA.length - 1, n - 1)]; tone(F(m), t, .16, { g: .17 }); tone(F(m + 12), t + .03, .14, { w: 'sine', g: .1 }); if (n > 8) tone(F(m + 7), t + .06, .16, { g: .1 }); },
  coin: t => { tone(1319, t, .06, { w: 'square', g: .07 }); tone(1976, t + .05, .16, { w: 'square', g: .07 }); },
  cash: t => { tone(1318, t, .09, { w: 'square', g: .07 }); tone(1760, t + .07, .22, { w: 'square', g: .07 }); hiss(t, .05, 5200, .1); },
  buy: t => { arp(t, [72, 76, 79, 84], .055, { d: .16 }); hiss(t, .06, 3000, .16); },
  clean: t => { hiss(t, .13, [1800, 3600], .22); hiss(t + .1, .13, [3400, 2200], .16); },
  no: t => tone([200, 130], t, .18, { w: 'square', g: .13 }),
  bell: t => { tone(1568, t, .35, { w: 'sine', g: .1 }); tone(2093, t + .09, .4, { w: 'sine', g: .07 }); },
  fault: t => { tone(440, t, .13, { w: 'square', g: .07 }); tone(330, t + .14, .2, { w: 'square', g: .07 }); hiss(t, .2, 900, .12); },
  fix: t => { hiss(t, .05, 1800, .3); tone([700, 1200], t + .06, .12, { g: .16 }); },
  level: t => { arp(t, [72, 76, 79, 84, 88], .085, { d: .32, g: .18 }); arp(t + .42, [84, 88, 91], 0, { d: .7, g: .1 }); },
  win: t => { arp(t, [76, 79, 84, 88], .07, { d: .26, g: .16 }); hiss(t + .28, .5, [2000, 5000], .08); }, good: t => arp(t, [74, 79], .09, { d: .22 }),
  alarm: t => { for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, t + i * .13, .12, { w: 'square', g: .07 }); },
  order: t => { tone(988, t, .08, { w: 'sine', g: .11 }); tone(1175, t + .08, .12, { w: 'sine', g: .11 }); },
  sad: t => { tone([392, 330], t, .2, { g: .12 }); tone([330, 220], t + .18, .34, { g: .12 }); },
  pop: t => tone([300, 760], t, .09, { w: 'sine', g: .28 }), splat: t => { hiss(t, .1, [1400, 400], .3); tone([260, 90], t, .09, { w: 'sine', g: .2 }); }, jump: t => tone([320, 780], t, .15, { w: 'square', g: .11 }),
  meow: t => { tone([520, 860, 780, 430], t, .46, { w: 'sawtooth', g: .15, bp: [900, 1900, 1300, 700], q: 3, a: .05, hold: .5 }); },
  purr: t => { for (let i = 0; i < 9; i++) tone(52, t + i * .055, .05, { w: 'sawtooth', g: .12, lp: 260 }); S.meow(t + .1); },
  squeak: t => { for (const k of [0, .1, .17]) tone([2300, 3100, 2500], t + k, .07, { w: 'sine', g: .09 }); },
  horn: t => { for (const [k, d] of [[0, .16], [.2, .16], [.42, .42]]) for (const f of [392, 494]) tone(f, t + k, d, { w: 'sawtooth', g: .07, lp: 1800, hold: .8 }); },
  davul: t => { for (const [k, g] of [[0, .7], [.2, .3], [.3, .3], [.45, .7], [.68, .4], [.9, .7], [1.1, .3], [1.2, .3], [1.35, .7]]) { tone([120, 50], t + k, .2, { w: 'sine', g: g * .5 }); hiss(t + k, .04, 500, g * .16); } [81, 82, 81, 79, 77, 79, 81].forEach((m, i) => tone(F(m), t + i * .2, .22, { w: 'sawtooth', g: .055, bp: 1900, q: 1.2, vib: [6, 9] })); },
  ufo: t => tone([300, 900, 420, 1100, 500], t, 1.7, { w: 'sine', g: .12, vib: [9, 40], a: .1, hold: .7 }), dial: t => { [697, 1209, 852, 1336, 941].forEach((f, i) => tone(f, t + i * .07, .06, { w: 'sine', g: .08 })); tone([1100, 2100, 1200], t + .4, .5, { w: 'square', g: .035 }); hiss(t + .85, .5, [1800, 2600], .1, { q: 3 }); },
  power: t => { tone([420, 34], t, .8, { w: 'sawtooth', g: .13, lp: [1800, 160] }); }, slap: t => { hiss(t, .16, [500, 2400], .1); hiss(t + .3, .07, 1700, .5); tone([300, 120], t + .3, .08, { g: .3 }); },
  box: t => { for (const k of [0, .09, .2]) tone([210, 150], t + k, .07, { w: 'square', g: .07 }); }, unbox: t => { hiss(t, .22, [600, 5200], .16); arp(t + .16, [79, 84, 88, 91, 96], .05, { d: .28, g: .13 }); },
  hype: t => { tone([220, 880], t, .5, { w: 'sawtooth', g: .08, lp: [600, 4000] }); arp(t + .4, [81, 85, 88], .06, { d: .3 }); }, fever: t => { hiss(t, .9, [400, 7000], .2, { a: .5 }); arp(t + .1, [69, 73, 76, 81, 85, 88, 93], .06, { d: .3, w: 'square', g: .07 }); },
  crowd: t => { hiss(t, 1.1, [900, 1500, 1000], .16, { a: .2, q: .7 }); for (let i = 0; i < 5; i++) tone([500 + i * 90, 760 + i * 100], t + i * .07, .4, { w: 'sine', g: .025, a: .1 }); }, stamp: t => { tone([160, 50], t, .2, { w: 'sine', g: .6 }); hiss(t, .08, 900, .35); }, whoosh: t => hiss(t, .26, [400, 2600], .28, { a: .08 }),
  ring: t => { for (const k of [0, .46]) for (let i = 0; i < 9; i++) tone(i % 2 ? 1480 : 1175, t + k + i * .042, .055, { w: 'square', g: .06, lp: 3600 }); },
  open: t => { tone([240, 420], t, .07, { w: 'square', g: .12, lp: 1400 }); hiss(t, .05, 2200, .14); }, talk: t => arp(t, [72, 76, 74, 81], .075, { d: .13, g: .15, w: 'sine' }), friend: t => { arp(t, [76, 79, 84], .09, { d: .3, g: .13 }); tone(F(88), t + .3, .5, { w: 'sine', g: .1 }); },
  blip: (t, f = 240) => tone([f, f * 1.14], t, .05, { w: 'triangle', g: .13, lp: 1700 }), pen: t => hiss(t, .045, [2600, 3600], .07), boom: t => { tone([700, 2100], t, .22, { w: 'sine', g: .03 }); hiss(t + .2, .8, [1100, 140], .32, { type: 'lowpass', q: .4 }); tone([110, 38], t + .2, .3, { w: 'sine', g: .22 }); for (let i = 0; i < 7; i++) hiss(t + .34 + i * .07 + Math.random() * .04, .04, 4200 + Math.random() * 3000, .07); },
  nota: (t, i = 0) => { tone(F([72, 76, 79, 84][i & 3]), t, .32, { w: 'triangle', g: .26 }); tone(F([84, 88, 91, 96][i & 3]), t, .22, { w: 'sine', g: .07 }); },
  serve: t => { tone(880, t, .05, { w: 'square', g: .09 }); tone(1175, t + .05, .1, { w: 'square', g: .09 }); }, food: t => { tone(1047, t, .1, { w: 'sine', g: .2 }); hiss(t, .05, 3800, .12); }, drain: t => tone([500, 260], t, .12, { w: 'square', g: .1 }), extend: t => arp(t, [79, 83, 86], .05, { d: .15, g: .1 }),
};
const last = {}, GAP = { blip: .03, pen: .06, boom: .18, cash: .09, clean: .1, drain: .5, coin: .045, enter: .4, order: .15 };
export function sfx(n, a) { if (!set.sound || !ac || ac.state !== 'running') return; const t = ac.currentTime; if (last[n] && t - last[n] < (GAP[n] || .05)) return; last[n] = t; S[n]?.(t + .002, a); }
