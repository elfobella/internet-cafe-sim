// Küçük yardımcılar ve dükkândaki sabit noktalar
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rnd = (a, b) => a + Math.random() * (b - a);
export const pick = a => a[(Math.random() * a.length) | 0];
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const DOOR = { x: -2.2, z: 0 };
export const SERVE = { x: 2.45, z: -1.6 };
export const CHECKIN = { x: .75, z: -1.6 };
export const PAYSPOT = { x: .75, z: -2.5 };
export const MODEM = { x: 3.4, z: -2.9 };
export const FUSE = { x: 3.4, z: -3.5 };
export const PHONE = { x: 1.55, z: -3.02 };
export const STATION = { semaver: { x: 3.1, z: -1.9 }, dolap: { x: 3.1, z: -.55 }, tost: { x: 3.1, z: -1.25 }, kahve: { x: 3.1, z: -2.35 }, izgara: { x: 3.1, z: -2.6 } };
export const ATARI = { x: 1.15, z: -1.05 }; // x: sol duvardan uzaklık
// Tuval dokunuşu baştan sahiplenir. Yoksa tarayıcı hızlı biten sürüklemeyi "savurma" sayıp bir sonraki dokunuşun tıklamasını yutar.
export const own = cv => cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
