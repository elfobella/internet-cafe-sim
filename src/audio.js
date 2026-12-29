// Bütün sesler WebAudio ile üretilir.
let ac, master, mus, on = { sound: true, music: true }, timer, step = 0;
export function initAudio(set) {
  on = set; if (ac) { ac.resume?.(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .13; mus.connect(master);
  timer = setInterval(tick, 260);
}
export const suspend = () => ac?.suspend?.();
export const resume = () => ac?.resume?.();
function note(f, t, d, type = 'triangle', g = .2, out = master, to) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .008); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, f, g, q = 1) { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), p = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f; p.Q.value = q; v.gain.value = g; s.connect(p).connect(v).connect(master); s.start(t); }
const CH = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 196, 246.9]], MEL = [0, 2, 1, 2, 0, 1, 2, 1];
function tick() { if (!on.music || !ac || ac.state !== 'running') return; const c = CH[(step >> 4) % 4], t = ac.currentTime + .03, i = step % 16; if (i % 8 === 0) note(c[0] / 2, t, .7, 'triangle', .55, mus); if (i % 2 === 0) note(c[MEL[(i / 2) % 8]] * (step % 64 > 47 ? 2 : 1), t, .34, 'sine', .4, mus); if (i === 4 || i === 12) for (const f of c) note(f, t, .22, 'triangle', .13, mus); step++; }
const S = {
  tap: t => note(620, t, .05, 'square', .05), cash: t => { note(1318, t, .09, 'square', .09); note(1760, t + .07, .22, 'square', .09); }, buy: t => { [523, 659, 784].forEach((f, i) => note(f, t + i * .06, .16, 'triangle', .2)); hiss(t, .06, 3000, .2); },
  clean: t => { hiss(t, .16, 2400, .35); hiss(t + .13, .16, 3200, .3); }, no: t => note(190, t, .16, 'square', .08, master, 130), bell: t => { note(1568, t, .35, 'sine', .14); note(2093, t + .09, .4, 'sine', .1); },
  fault: t => { note(440, t, .14, 'square', .1); note(330, t + .15, .2, 'square', .1); }, fix: t => { hiss(t, .05, 1800, .4); note(700, t + .06, .12, 'triangle', .2, master, 1200); }, level: t => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t + i * .09, .3, 'triangle', .22)),
  alarm: t => { for (let i = 0; i < 4; i++) note(i % 2 ? 660 : 880, t + i * .14, .13, 'square', .11); }, order: t => { note(988, t, .08, 'sine', .15); note(1175, t + .08, .12, 'sine', .15); }, sad: t => note(330, t, .3, 'triangle', .14, master, 220),
};
const last = {};
export function sfx(n) { if (!on.sound || !ac || ac.state !== 'running') return; const t = ac.currentTime; if (last[n] && t - last[n] < .07) return; last[n] = t; S[n]?.(t); }
