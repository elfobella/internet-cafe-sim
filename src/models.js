// Oyundaki bütün 3B modeller. Birimler metre, masa üstü y = 0.74.
const K = { black: '#1d1f24', dark: '#2c2f36', mid: '#4a4f59', grey: '#8b919b', light: '#cfd3d8', white: '#f3f2ee', beige: '#d8caa6', beigeD: '#b8a981', red: '#e5341f', yellow: '#ffc61a', steel: '#aeb6bf', wood: '#a8713f', woodL: '#cf9a5f', brown: '#6b4428', green: '#3f8f4a', gold: '#e8b33a', pcb: '#1f6b46' };

// ---------- bilgisayar parçaları ----------
function fan(k, r, x, y, z, o = {}) {
  k.g(x, y, z, o.ry || 0, () => {
    k.tor(r, r * .12, o.rgb ? '#fff' : K.dark, 0, 0, 0, { rgb: o.rgb, seg: 16 });
    k.cyl(r * .28, r * .28, r * .2, o.hub || K.mid, 0, 0, 0, { rx: Math.PI / 2, seg: 10 });
    const n = k.lo ? 5 : 7; for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.box(r * .34, r * .6, .006, o.blade || K.mid, Math.cos(a) * r * .58, Math.sin(a) * r * .58, 0, { rz: a - 1.57, ry: .4, b: .002 }); }
  }, 1, o.rx || 0);
}
export function gpu(k, t) { // merkez, uzunluk x boyunca, fanlar +z
  const L = [.15, .2, .26, .32, .36][t], H = [.07, .11, .12, .135, .15][t], c = ['#37694a', K.dark, '#3a3f49', '#e9e7e1', K.black][t], n = [1, 1, 2, 3, 3][t];
  k.box(L, H, .008, t ? K.black : K.pcb, 0, 0, -.018, { b: .002 });
  k.box(L * .97, H * .92, .034, c, 0, .003, .004, { b: .01 });
  k.box(.006, H * 1.2, .05, K.steel, -L / 2 - .004, .005, -.004, { b: .002 });
  const r = Math.min(H * .38, L / n * .42);
  for (let i = 0; i < n; i++) fan(k, r, (i - (n - 1) / 2) * L * .31, .003, .024, { rgb: t === 4, blade: t === 3 ? '#b9bcc2' : K.mid });
  if (t === 0) k.box(.03, .02, .012, K.steel, .05, -.02, .02);
  if (t === 2) k.box(L * .9, .008, .036, K.red, 0, H * .44, .006, { b: .002 });
  if (t === 3) { k.box(L * .9, .01, .03, '#59d7ff', 0, H * .5, .004, { glow: 1, b: .003 }); }
  if (t === 4) { k.box(L * .95, .014, .03, '#fff', 0, H * .52, .004, { rgb: 1, b: .003 }); k.box(L * .97, .012, .037, K.gold, 0, -H * .43, .004, { b: .003 }); }
  k.box(L * .4, .012, .006, K.gold, -.02, -H / 2 - .008, -.018, { b: .001 });
}
export function cpu(k, t) { // yatık, üstü +y
  const s = [.09, .1, .11, .115, .125][t], lid = ['#b9b19c', '#c3c7cc', '#d3d6da', '#e6e8ea', '#e8b33a'][t];
  k.box(s, .01, s, t < 1 ? '#7a6a3a' : t === 4 ? K.black : K.pcb, 0, 0, 0, { b: .002 });
  k.box(s * .72, .014, s * .72, lid, 0, .011, 0, { b: .005 });
  if (t >= 2) for (const a of [-1, 1]) k.box(s * .16, .014, s * .3, lid, a * s * .4, .009, 0, { b: .003 });
  k.box(s * .4, .001, s * .05, K.mid, 0, .0186, -s * .12, { b: .0003 }); k.box(s * .28, .001, s * .04, K.mid, 0, .0186, 0, { b: .0003 });
  if (t === 4) k.box(s * .16, .002, s * .16, '#fff', 0, .019, s * .18, { rgb: 1, b: .0005 });
  for (let i = 0; i < 6; i++) for (const a of [-1, 1]) k.box(s * .06, .004, s * .06, K.gold, (i - 2.5) * s * .15, .005, a * s * .43, { b: .001 });
}
export function ram(k, t) {
  const n = [1, 1, 2, 2, 4][t], c = [K.pcb, '#2d5fa8', '#c8372a', '#e9e7e1', K.black][t];
  for (let i = 0; i < n; i++) k.g(0, 0, (i - (n - 1) / 2) * .024, 0, () => {
    k.box(.16, .034, .004, t ? K.black : K.pcb, 0, -.004, 0, { b: .001 });
    if (t) { k.box(.158, .036, .012, c, 0, .004, 0, { b: .003 }); for (let j = 0; j < 4; j++) k.box(.012, .02, .014, t === 3 ? '#c9ccd1' : K.mid, -.055 + j * .036, .002, 0, { b: .001 }); }
    else for (let j = 0; j < 6; j++) k.box(.016, .018, .008, K.black, -.063 + j * .025, 0, 0, { b: .002 });
    if (t === 3) k.box(.15, .008, .01, '#59d7ff', 0, .026, 0, { glow: 1, b: .003 });
    if (t === 4) k.box(.156, .012, .012, '#fff', 0, .028, 0, { rgb: 1, b: .004 });
    k.box(.15, .006, .003, K.gold, 0, -.022, 0, { b: .001 });
  });
}
export function disk(k, t) {
  if (t === 0) { k.box(.12, .03, .17, K.steel, 0, 0, 0, { b: .006 }); k.cyl(.042, .042, .004, '#dfe3e7', 0, .016, -.03, { seg: 20 }); k.cyl(.012, .012, .007, K.mid, 0, .017, -.03); k.box(.012, .005, .075, K.mid, .034, .018, .02, { ry: .5, b: .002 }); k.box(.09, .002, .03, K.white, 0, .016, .062, { b: .0005 }); }
  else if (t === 1) { k.box(.12, .014, .16, '#30343c', 0, 0, 0, { b: .005 }); k.box(.1, .002, .06, K.red, 0, .007, -.03, { b: .0005 }); k.box(.06, .002, .02, K.white, 0, .0085, -.03, { b: .0005 }); }
  else {
    k.box(.05, .006, .19, t === 2 ? K.pcb : K.black, 0, 0, 0, { b: .001 });
    if (t === 2) for (const z of [-.05, 0, .055]) k.box(.036, .008, .036, K.black, 0, .005, z, { b: .002 });
    else { k.box(.05, .012, .17, t === 3 ? '#d5d8dc' : K.black, 0, .008, -.005, { b: .003 }); for (let i = 0; i < 9; i++) k.box(.05, .012, .008, t === 3 ? '#eceef0' : '#3a3f49', 0, .018, -.078 + i * .018, { b: .002 }); }
    if (t === 4) k.box(.014, .004, .15, '#fff', 0, .027, -.005, { rgb: 1, b: .001 });
    k.box(.04, .003, .01, K.gold, 0, .002, .092, { b: .001 });
  }
}
export function cooler(k, t) { // taban y=0
  if (t === 0) { k.cyl(.055, .06, .03, K.steel, 0, .015, 0, { seg: 18 }); fan(k, .05, 0, .04, 0, { rx: -Math.PI / 2 }); return; }
  if (t < 3) {
    for (let m = 0; m < t; m++) { const z = t === 2 ? (m ? -.042 : .042) : 0; for (let i = 0; i < 9; i++) k.box(.12, .004, t === 2 ? .05 : .055, i === 8 ? K.black : '#c9ced4', 0, .035 + i * .0135, z, { b: .001 }); for (const x of [-.035, 0, .035]) k.cyl(.005, .005, .15, '#c77a45', x, .075, z, { seg: 6 }); }
    k.box(.05, .02, .05, K.steel, 0, .012, 0); fan(k, .055, 0, .09, t === 2 ? .078 : .04, { blade: t === 2 ? '#a88d63' : K.mid, hub: t === 2 ? '#7d6543' : K.dark }); return;
  }
  const n = t - 1; // sıvı: radyatör + pompa
  k.box(n * .11 + .02, .12, .028, K.black, 0, .13, -.03, { b: .004 }); for (let i = 0; i < n; i++) fan(k, .047, (i - (n - 1) / 2) * .11, .13, -.008, { rgb: t === 4, blade: t === 4 ? '#dfe3e7' : K.mid });
  k.cyl(.034, .036, .03, K.black, 0, .016, .05, { seg: 18 }); k.cyl(.026, .026, .004, t === 4 ? '#fff' : '#59d7ff', 0, .033, .05, { [t === 4 ? 'rgb' : 'glow']: 1, seg: 18 });
  for (const x of [-.02, .02]) { k.cyl(.007, .007, .08, K.dark, x, .045, .015, { rx: .8, seg: 7 }); }
}
// Monitör: taban y=0, ekran +z'ye bakar
export function monitor(k, t) {
  if (t === 0) {
    k.box(.24, .03, .24, K.beigeD, 0, .015, -.04, { b: .01 }); k.cyl(.07, .09, .04, K.beigeD, 0, .045, -.04);
    k.box(.42, .36, .16, K.beige, 0, .24, .02, { b: .02 }); k.box(.35, .29, .12, K.beige, 0, .24, -.1, { b: .04 }); k.box(.24, .2, .1, K.beigeD, 0, .24, -.19, { b: .04 });
    k.box(.35, .28, .01, '#3b3a35', 0, .255, .099, { b: .004 }); k.screen(.33, .25, 0, .255, .106);
    k.box(.02, .012, .01, '#8be06a', .16, .083, .1, { glow: 1, b: .002 }); for (let i = 0; i < 3; i++) k.box(.018, .01, .01, K.beigeD, .05 + i * .03, .083, .1, { b: .002 }); return;
  }
  const W = [0, .5, .55, .62, .82][t], H = [0, .3, .32, .35, .35][t], y = .3, c = t === 1 ? K.dark : K.black, cu = [0, 0, 0, .025, .06][t], bz = t === 1 ? .018 : .008;
  if (t <= 2) { k.box(.2, .014, .15, c, 0, .007, -.05, { b: .006 }); k.box(.05, .2, .03, c, 0, .1, -.06); }
  else { for (const a of [-1, 1]) k.box(.24, .014, .03, c, a * .09, .008, -.02, { ry: a * .5, b: .005 }); k.box(.05, .26, .035, t === 4 ? K.steel : K.mid, 0, .14, -.075); }
  if (cu) { const n = 6; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1; k.box(W / n + .012, H + bz * 2, .022, c, u * W / 2, y, cu * u * u - .016, { ry: -Math.atan(4 * cu * u / W), b: .005 }); } }
  else { k.box(W + bz * 2, H + bz * 2 + (t === 1 ? .012 : 0), .024, c, 0, y - (t === 1 ? .006 : 0), -.014, { b: .008 }); k.box(W * .6, H * .6, .03, c, 0, y, -.032, { b: .012 }); }
  k.screen(W, H, 0, y, .001, cu);
  if (t === 2) k.box(.1, .006, .006, K.red, 0, y - H / 2 - .008, .001, { b: .002 });
  if (t === 3) { k.box(W * .5, .008, .008, '#ff4d2e', 0, y - H / 2 - .012, -.01, { glow: 1, b: .002 }); }
  if (t === 4) { k.box(W * .8, .012, .01, '#fff', 0, y - H / 2 - .012, -.012, { rgb: 1, b: .003 }); k.box(W * .84, .014, .012, '#fff', 0, y + H / 2 + .012, -.012, { rgb: 1, b: .003 }); }
}
export function keyboard(k, t) {
  const W = [.42, .42, .36, .42, .3][t], D = [.15, .14, .13, .14, .115][t], c = [K.beige, K.dark, K.black, K.black, '#eceae4'][t], kc = [['#efe4c4'], ['#565c67'], ['#3a3f49'], ['#2b2e35'], ['#ffffff']][t][0], cols = [14, 14, 12, 14, 10][t];
  k.box(W, .02, D, c, 0, .012, 0, { b: .006, rx: .06 });
  if (t >= 3) k.box(W * 1.01, .006, D * 1.02, '#fff', 0, .008, 0, { rgb: 1, b: .002 });
  const rows = 5, kw = (W - .016) / cols, kd = (D - .014) / rows;
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i += (r === 4 && i === 3 ? 5 : 1)) {
    const sp = r === 4 && i === 3, w = sp ? kw * 5 : kw; let cc = kc;
    if (t === 2 && ((r === 1 && i === 2) || (r === 2 && i > 0 && i < 4))) cc = K.red; if (t === 4 && (i === 0 || i === cols - 1)) cc = '#ff8a3d'; if (t === 4 && r === 0 && i === 0) cc = K.red;
    if (t === 0 && r === 1 && i === 2) continue; // kayıp W tuşu
    k.box(w * .86, .012, kd * .84, cc, -W / 2 + .008 + i * kw + w / 2, .027 - (r - 2) * kd * -.06 * -1, -D / 2 + .007 + (r + .5) * kd, { b: .003 });
  }
}
export function mouse(k, t) {
  const c = [K.beige, K.dark, K.black, '#f3f2ee', K.black][t], s = [1, 1, 1.08, 1, 1.02][t];
  if (t >= 2) k.box(t === 4 ? .34 : .26, .004, t === 4 ? .28 : .22, t === 4 ? '#22252c' : K.dark, 0, .002, 0, { b: .001 }); if (t === 4) k.box(.345, .003, .285, '#fff', 0, .001, 0, { rgb: 1, b: .001 });
  k.ball(.032 * s, c, 0, .012, 0, { sx: 1, sy: .85, sz: 1.7, seg: 14 }); k.box(.003, .008, .03, t ? K.black : K.beigeD, 0, .036, -.026, { rx: .35, b: .001 });
  k.cyl(.007, .007, .008, t === 3 ? '#ff4d2e' : t === 4 ? '#fff' : K.grey, 0, .036, -.024, { rz: Math.PI / 2, seg: 8, glow: t === 3, rgb: t === 4 });
  if (t === 2) k.box(.04, .006, .006, K.red, 0, .014, .05, { glow: 1, b: .002 }); if (t === 4) k.ball(.012, '#fff', 0, .034, .024, { rgb: 1, sy: .4, seg: 8 });
  if (t < 4) k.cyl(.0025, .0025, .12, t ? K.black : K.beigeD, 0, .006, -.11, { rx: Math.PI / 2, seg: 5 });
}
export function headset(k, t, stand = true) {
  const c = [K.mid, K.dark, K.black, K.black, '#eceae4'][t], pad = [K.dark, K.mid, K.red, K.mid, '#b88a5a'][t], y = stand ? .17 : 0;
  if (stand) { k.cyl(.05, .055, .012, K.dark, 0, .006, 0); k.cyl(.008, .008, .25, K.mid, 0, .13, -.012, { seg: 8 }); k.box(.05, .012, .03, K.mid, 0, .262, -.005); }
  k.tor(.085, t < 2 ? .006 : .012, t === 0 ? K.beigeD : c, 0, y + .01, 0, { arc: Math.PI, seg: 14 });
  if (t === 0) k.box(.02, .022, .02, '#d9c98f', .05, y + .078, 0, { rz: -.7 });
  for (const a of [-1, 1]) {
    k.cyl(.036, .036, .024, c, a * .09, y - .012, 0, { rz: Math.PI / 2, seg: 14 }); k.cyl(.034, .03, .02, pad, a * .072, y - .012, 0, { rz: Math.PI / 2 * a, seg: 14 });
    if (t === 3) k.cyl(.02, .02, .004, '#59d7ff', a * .103, y - .012, 0, { glow: 1, rz: Math.PI / 2, seg: 12 }); if (t === 4) k.tor(.026, .004, '#fff', a * .103, y - .012, 0, { rgb: 1, ry: Math.PI / 2, seg: 14 });
  }
  if (t >= 1) { k.cyl(.004, .004, .07, c, -.1, y - .045, .03, { rx: -.9, seg: 5 }); k.ball(.009, K.black, -.1, y - .066, .058, { seg: 7 }); }
}
// Koltuk: taban y=0, oturan -z'ye bakar (masa -z tarafında), sırtlık +z'de
export function chair(k, t) {
  if (t === 0) {
    const c = '#e8e6df'; k.box(.42, .035, .42, c, 0, .44, 0, { b: .015 }); k.box(.4, .36, .03, c, 0, .66, .2, { rx: .12, b: .012 }); for (const x of [-.08, 0, .08]) k.box(.03, .22, .034, '#b9b6ab', x, .67, .2, { rx: .12, b: .005 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(.018, .014, .44, c, x * .18, .22, z * .18, { rx: -z * .07, rz: x * .07, seg: 7 }); for (const x of [-1, 1]) k.box(.03, .02, .36, c, x * .21, .62, 0, { b: .008 }); return;
  }
  const base = t === 1 ? K.dark : t === 4 ? K.steel : K.black;
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; k.box(.24, .025, .04, base, Math.cos(a) * .12, .07, Math.sin(a) * .12, { ry: -a, b: .01 }); k.ball(.028, K.black, Math.cos(a) * .24, .03, Math.sin(a) * .24, { seg: 8 }); }
  k.cyl(.025, .025, .3, K.steel, 0, .24, 0, { seg: 9 });
  if (t === 1) { k.box(.44, .07, .42, '#35507a', 0, .44, 0, { b: .03 }); k.box(.4, .42, .06, '#35507a', 0, .76, .21, { rx: .1, b: .028 }); k.box(.05, .2, .03, K.dark, 0, .52, .24); for (const x of [-1, 1]) { k.box(.05, .02, .24, K.dark, x * .25, .62, .01, { b: .008 }); k.box(.03, .16, .04, K.dark, x * .25, .54, .03, { b: .005 }); } return; }
  if (t === 4) {
    k.box(.48, .06, .46, '#23262d', 0, .44, 0, { b: .028 }); k.box(.44, .58, .025, '#3d434e', 0, .82, .23, { rx: .1, b: .012 });
    for (let i = 0; i < 6; i++) k.box(.4, .012, .03, '#ff8a3d', 0, .6 + i * .085, .208 + i * .0085, { b: .004, rx: .1 });
    k.box(.05, .56, .03, K.steel, 0, .74, .26, { rx: .1 }); k.box(.28, .12, .05, '#3d434e', 0, 1.2, .27, { b: .02, rx: .1 });
    for (const x of [-1, 1]) { k.box(.08, .025, .26, K.dark, x * .28, .65, 0, { b: .01 }); k.cyl(.016, .016, .2, K.steel, x * .28, .55, .04, { seg: 8 }); } return;
  }
  const a = t === 2 ? K.red : '#f3f2ee', m = t === 2 ? K.black : '#23262d';
  k.box(.48, .08, .46, m, 0, .44, 0, { b: .03 }); for (const x of [-1, 1]) k.box(.09, .1, .44, a, x * .21, .46, 0, { b: .03 });
  k.box(.4, .66, .07, m, 0, .82, .22, { rx: .1, b: .03 }); for (const x of [-1, 1]) { k.box(.08, .5, .1, a, x * .2, .82, .21, { rx: .1, b: .03 }); k.box(.06, .06, .08, K.dark, x * .1, 1.08, .24, { b: .02 }); }
  k.box(.26, .09, .06, a, 0, 1.1, .2, { b: .025, rx: .1 }); k.box(.28, .12, .06, a, 0, .58, .17, { b: .025, rx: .1 });
  if (t === 3) { k.box(.3, .012, .012, '#fff', 0, 1.18, .265, { rgb: 1, b: .004 }); for (const x of [-1, 1]) k.box(.012, .5, .012, '#fff', x * .245, .82, .21, { rgb: 1, b: .004, rx: .1 }); }
  for (const x of [-1, 1]) { k.box(.07, .025, .26, K.dark, x * .28, .64, 0, { b: .01 }); k.box(.03, .18, .05, K.dark, x * .28, .55, .02, { b: .008 }); }
}
// Kasa: içindeki parçalar camdan görünür
export function tower(k, p) {
  const t = Math.round((p.gpu + p.cpu + p.ram + p.cooler) / 4);
  if (t === 0) { k.box(.19, .4, .4, K.beige, 0, .2, 0, { b: .012 }); k.box(.15, .035, .01, K.beigeD, 0, .34, .2, { b: .003 }); k.box(.15, .035, .01, K.beigeD, 0, .29, .2, { b: .003 }); k.box(.08, .012, .012, K.dark, 0, .235, .2, { b: .002 }); k.cyl(.016, .016, .012, '#eadfbd', .04, .13, .2, { rx: Math.PI / 2 }); k.box(.012, .008, .01, '#8be06a', -.03, .13, .2, { glow: 1, b: .002 }); for (let i = 0; i < 5; i++) k.box(.13, .005, .01, K.beigeD, 0, .03 + i * .013, .2, { b: .001 }); return; }
  const c = t === 3 ? '#eceae4' : t === 1 ? K.dark : K.black, W = .21, H = .44, L = .42;
  if (t === 1) { k.box(W, H, L, c, 0, H / 2, 0, { b: .01 }); for (let i = 0; i < 12; i++) k.box(W * .8, .008, .01, K.mid, 0, .06 + i * .026, L / 2, { b: .002 }); k.box(.02, .02, .01, '#59d7ff', .06, .41, L / 2, { glow: 1, b: .004 }); return; }
  k.box(W, .02, L, c, 0, .01, 0); k.box(W, .02, L, c, 0, H - .01, 0); k.box(.014, H, L, c, W / 2 - .007, H / 2, 0); k.box(W, H, .014, c, 0, H / 2, -L / 2 + .007);
  for (const z of [-1, 1]) k.box(.014, H, .014, c, -W / 2 + .007, H / 2, z * (L / 2 - .007)); k.box(W * .95, .09, L * .95, c, 0, .065, 0);
  k.box(.006, H * .7, L * .8, '#2b3038', W / 2 - .018, H * .58, -.01);
  k.g(W / 2 - .06, H * .4, -.02, 0, () => gpu(k, p.gpu), .95, -Math.PI / 2 * 0, 0);
  k.g(W / 2 - .02, H * .68, -.06, 0, () => k.g(0, 0, 0, 0, () => cooler(k, Math.min(p.cooler, 2)), .7, 0, Math.PI / 2)); k.g(W / 2 - .03, H * .7, .07, Math.PI / 2, () => ram(k, p.ram), .55, 0, Math.PI / 2);
  for (const y of [.16, .29]) fan(k, .055, 0, y, L / 2 - .004, { rgb: t >= 3, blade: t === 2 ? '#c8372a' : '#dfe3e7' }); if (t === 2) k.box(.01, H * .7, .01, K.red, -W / 2 + .012, H * .55, L / 2, { glow: 1, b: .003 });
  if (t === 4) for (const y of [.02, H - .02]) k.box(W * 1.01, .008, L * 1.01, '#fff', 0, y, 0, { rgb: 1, b: .003 });
}
export function desk(k, style) {
  const c = { eski: '#b98d5a', beyaz: '#f1efe9', karbon: '#24272e', led: '#1d1f24' }[style], leg = { eski: '#8a6338', beyaz: '#b9bec5', karbon: '#c8372a', led: '#3a3f49' }[style];
  k.box(1.4, .035, .7, c, 0, .722, 0, { b: .01 });
  if (style === 'eski') { for (const x of [-1, 1]) k.box(.03, .7, .62, leg, x * .66, .35, 0, { b: .006 }); k.box(1.3, .3, .02, leg, 0, .53, -.28, { b: .005 }); for (const x of [-1, 1]) k.box(.02, .34, .66, leg, x * .69, .9, -.02, { b: .006 }); return; }
  for (const x of [-1, 1]) { k.box(.05, .7, .05, leg, x * .6, .36, -.05, { rx: style === 'beyaz' ? 0 : .12 }); k.box(.05, .03, .6, leg, x * .6, .02, 0); k.box(.05, .03, .6, leg, x * .6, .695, 0); } k.box(1.2, .06, .03, leg, 0, .6, -.2);
  if (style === 'karbon') k.box(1.36, .01, .012, '#ff4d2e', 0, .722, .35, { glow: 1, b: .003 }); if (style === 'led') { k.box(1.41, .014, .71, '#fff', 0, .722, 0, { rgb: 1, b: .004 }); }
}
// Tam istasyon: masa + bütün ekipman, kökü masanın merkezinde
export function station(k, parts, style, tag = 0) {
  desk(k, style); k.tag = tag; const y = .74;
  k.g(-.17, y, -.13, 0, () => monitor(k, parts.monitor)); k.g(-.2, y, .17, 0, () => keyboard(k, parts.keyboard)); k.g(.19, y, .19, 0, () => mouse(k, parts.mouse));
  k.g(.5, y, -.08, .55, () => tower(k, parts), .92); k.g(-.6, y, .12, .4, () => headset(k, parts.headset), .95); k.g(0, 0, .74, 0, () => chair(k, parts.chair));
}
export const PART_MODEL = { gpu, cpu, ram, disk, cooler, monitor, keyboard, mouse, headset, chair };

// ---------- yiyecek ----------
export function food(k, f) {
  if (f === 'cay') { k.cyl(.075, .08, .01, '#c8372a', 0, .005, 0, { seg: 20 }); k.cyl(.06, .05, .008, K.white, 0, .012, 0, { seg: 18 }); k.cyl(.027, .034, .03, '#b8340f', 0, .03, 0); k.cyl(.033, .027, .045, '#c4400f', 0, .066, 0); k.cyl(.035, .033, .012, '#f4e6d8', 0, .094, 0); k.box(.018, .014, .018, K.white, .055, .024, .02, { ry: .4 }); k.box(.05, .003, .008, K.steel, -.055, .02, .02, { ry: .6, b: .001 }); }
  if (f === 'kola') { k.cyl(.033, .033, .1, '#d9241c', 0, .055, 0, { seg: 18 }); k.cyl(.0335, .0335, .022, K.white, 0, .055, 0, { seg: 18 }); k.cyl(.027, .033, .01, K.steel, 0, .11, 0, { seg: 18 }); k.cyl(.033, .027, .008, K.steel, 0, .004, 0, { seg: 18 }); k.box(.02, .003, .01, K.grey, 0, .117, .004, { b: .001 }); }
  if (f === 'enerji') { k.cyl(.027, .027, .13, K.black, 0, .07, 0, { seg: 16 }); k.box(.012, .05, .01, '#9dff3a', .004, .085, .025, { rz: -.35, glow: 1, b: .002 }); k.box(.012, .05, .01, '#9dff3a', -.004, .055, .025, { rz: -.35, glow: 1, b: .002 }); k.cyl(.022, .027, .008, K.steel, 0, .139, 0, { seg: 16 }); }
  if (f === 'tost') { k.cyl(.1, .09, .01, K.white, 0, .005, 0, { seg: 20 }); for (const [x, r] of [[-.032, .1], [.036, -.15]]) k.g(x, .035, 0, r, () => { k.box(.062, .018, .12, '#c98842', 0, -.014, 0, { b: .007 }); k.box(.068, .01, .126, '#ffc94a', 0, 0, 0, { b: .004 }); k.box(.062, .018, .12, '#d6954b', 0, .013, 0, { b: .007 }); for (const z of [-.03, 0, .03]) k.box(.056, .003, .007, '#7a4a20', 0, .022, z, { b: .001 }); }); }
  if (f === 'cips') { k.box(.12, .15, .045, '#ffb514', 0, .085, 0, { b: .022 }); k.box(.125, .014, .012, '#e0920a', 0, .163, 0, { b: .003 }); k.box(.125, .014, .012, '#e0920a', 0, .008, 0, { b: .003 }); k.cyl(.036, .036, .05, K.red, 0, .1, 0, { rx: Math.PI / 2, seg: 16 }); k.cyl(.024, .024, .053, '#ffe08a', 0, .1, 0, { rx: Math.PI / 2, seg: 9 }); }
  if (f === 'kahve') { k.cyl(.04, .03, .1, '#f3f2ee', 0, .05, 0, { seg: 16 }); k.cyl(.039, .034, .04, '#a8713f', 0, .052, 0, { seg: 16 }); k.cyl(.036, .042, .014, '#5a3a24', 0, .106, 0, { seg: 16 }); k.cyl(.03, .034, .01, '#5a3a24', 0, .117, 0, { seg: 16 }); }
  if (f === 'burger') { k.cyl(.11, .1, .01, K.white, 0, .005, 0, { seg: 20 }); k.cyl(.06, .055, .022, '#d08a3c', 0, .022, 0, { seg: 18 }); k.cyl(.068, .066, .012, '#5cb338', 0, .038, 0, { seg: 11 }); k.cyl(.063, .063, .02, '#5a3018', 0, .053, 0, { seg: 18 }); k.box(.105, .006, .105, '#ffc423', 0, .066, 0, { ry: .6, b: .002 }); k.cyl(.058, .058, .008, '#e0402a', 0, .073, 0, { seg: 16 }); k.dome(.062, '#d9933f', 0, .076, 0, { sy: .8 }); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = .012 + i * .004; k.ball(.004, '#fff0cf', Math.cos(a) * r, .124 - i * .0018, Math.sin(a) * r, { seg: 5 }); } }
}
// ---------- mutfak ve tezgâh ----------
export const equipM = {
  semaver(k) { k.cyl(.14, .16, .05, '#8a5a1c', 0, .025, 0); k.cyl(.13, .1, .26, '#d9a441', 0, .18, 0, { seg: 18 }); k.tor(.13, .012, '#b57f24', 0, .28, 0, { rx: Math.PI / 2 }); k.cyl(.09, .12, .04, '#d9a441', 0, .32, 0); k.cyl(.07, .08, .09, K.white, 0, .38, 0); k.cyl(.02, .06, .03, K.white, 0, .44, 0); k.ball(.014, K.red, 0, .465, 0); k.cyl(.012, .014, .1, '#b57f24', -.15, .12, 0, { rz: Math.PI / 2, seg: 7 }); for (const a of [-1, 1]) k.tor(.035, .008, K.brown, 0, .22, a * .14, { ry: Math.PI / 2 }); },
  dolap(k) { k.box(.56, 1.75, .6, '#d9241c', 0, .875, 0, { b: .03 }); k.box(.02, 1.3, .5, '#eaf6ff', -.275, .85, 0, { glow: 1, i: .82, b: .004 }); for (let s = 0; s < 4; s++) { k.box(.06, .012, .48, K.steel, -.27, .28 + s * .32, 0); for (let i = 0; i < 5; i++) k.cyl(.034, .034, .16, ['#d9241c', K.black, '#2d8a3e', '#ffb514'][(s + (i > 2 ? 1 : 0)) % 4], -.295, .37 + s * .32, -.18 + i * .09, { seg: 9 }); } k.box(.03, .2, .52, K.white, -.27, 1.62, 0); k.box(.036, .09, .36, '#d9241c', -.275, 1.62, 0, { b: .03 }); k.box(.03, .3, .03, K.steel, -.31, .85, .24); },
  tost(k) { k.box(.3, .08, .36, K.steel, 0, .05, 0, { b: .02 }); k.box(.28, .02, .32, K.dark, 0, .1, 0); k.box(.3, .07, .36, K.dark, 0, .17, 0, { b: .02, rz: .12 }); k.box(.03, .03, .22, K.black, -.19, .16, 0, { b: .01 }); k.box(.01, .02, .02, '#ff4d2e', -.152, .05, .1, { glow: 1, b: .003 }); },
  kahve(k) { k.box(.32, .4, .42, '#c8372a', 0, .22, 0, { b: .03 }); k.box(.16, .16, .36, K.dark, -.1, .17, 0, { b: .01 }); k.box(.34, .05, .44, K.steel, 0, .43, 0); k.cyl(.03, .03, .05, K.steel, -.12, .23, -.08); k.cyl(.03, .03, .05, K.steel, -.12, .23, .08); k.box(.1, .015, .02, K.black, -.19, .22, -.08); k.box(.1, .015, .02, K.black, -.19, .22, .08); for (let i = 0; i < 4; i++) k.cyl(.03, .024, .05, K.white, .02, .48, -.13 + i * .085); },
  izgara(k) { k.box(.4, .14, .44, K.steel, 0, .08, 0, { b: .015 }); k.box(.36, .015, .4, K.black, 0, .158, 0); for (let i = 0; i < 7; i++) k.box(.34, .01, .014, K.mid, 0, .17, -.16 + i * .054, { b: .003 }); for (const [x, z] of [[-.08, -.1], [.08, -.02], [-.06, .11]]) k.cyl(.05, .05, .02, '#5a3018', x, .185, z); k.box(.012, .03, .3, '#ff6a2a', -.2, .05, 0, { glow: 1, b: .004 }); k.box(.44, .1, .48, K.light, .02, .9, 0, { b: .02 }); k.box(.2, .3, .2, K.light, .08, 1.1, 0); },
};
// Tezgâh: x 1.2-1.9, z -3.2..-0.7
export function counter(k, lvl) {
  const top = lvl ? '#24272e' : '#c98f52', body = lvl ? '#0d7a72' : '#a86f3c';
  k.box(.5, 1.0, 2.5, body, 1.55, .5, -1.95, { b: .02 }); k.box(.68, .05, 2.6, top, 1.55, 1.02, -1.95, { b: .015 }); for (let i = 0; i < 6; i++) k.box(.02, .8, .33, lvl ? '#0f8d84' : '#bb8048', 1.3, .52, -3 + i * .42, { b: .01 }); k.box(.03, .08, 2.45, K.yellow, 1.3, .06, -1.95);
  // yazarkasa, ekran, zil
  k.g(1.62, 1.045, -1.6, Math.PI / 2, () => { k.box(.34, .1, .32, K.dark, 0, .05, 0, { b: .015 }); k.box(.3, .06, .14, K.mid, 0, .12, .06, { rx: .35 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.box(.036, .012, .026, i === 4 ? K.red : K.light, -.1 + i * .05, .153 - r * .014, .03 + r * .036, { rx: .35, b: .004 }); k.box(.3, .2, .03, K.dark, 0, .27, -.08, { rx: -.15, b: .01 }); k.box(.26, .15, .006, '#7dffb0', 0, .275, -.063, { rx: -.15, glow: 1, i: .75, b: .002 }); });
  k.cyl(.05, .055, .012, K.dark, 1.42, 1.05, -2.2); k.dome(.045, K.gold, 1.42, 1.058, -2.2); k.ball(.008, K.gold, 1.42, 1.108, -2.2, { seg: 7 });
  k.box(.2, .02, .28, K.white, 1.5, 1.055, -2.75, { ry: .2, b: .002 }); k.box(.21, .015, .29, '#2d5fa8', 1.52, 1.072, -2.72, { ry: -.1, b: .002 }); k.cyl(.04, .034, .09, K.white, 1.66, 1.09, -1.05); for (let i = 0; i < 4; i++) k.cyl(.005, .005, .14, [K.red, '#2d5fa8', K.black, '#2d8a3e'][i], 1.65 + (i % 2) * .02, 1.14, -1.06 + i * .012, { rz: .15 - i * .1, seg: 5 });
}
export function kitchenShelf(k) { k.box(.56, .9, 2.0, '#8c939c', 3.7, .45, -2.0, { b: .015 }); k.box(.62, .04, 2.06, '#d5d9dd', 3.68, .92, -2.0, { b: .01 }); for (let i = 0; i < 4; i++) { k.box(.02, .7, .44, '#a3aab3', 3.41, .46, -2.72 + i * .49, { b: .01 }); k.box(.03, .02, .16, K.dark, 3.39, .74, -2.72 + i * .49); } }
export function modem(k, t) { k.box(.1, .05, .26, t > 1 ? K.white : K.black, 0, .03, 0, { b: .012 }); for (let i = 0; i < 2 + Math.min(t, 2); i++) k.cyl(.008, .006, .2 + t * .03, t > 1 ? K.white : K.black, .03, .15, -.1 + i * .2 / (1 + Math.min(t, 2)), { seg: 6 }); for (let i = 0; i < 4; i++) k.box(.01, .01, .016, i % 2 ? '#8be06a' : '#59d7ff', -.05, .035, -.07 + i * .04, { glow: 1, b: .002 }); }
export function fuse(k) { k.box(.1, .42, .3, '#aab1b9', 0, 0, 0, { b: .01 }); k.box(.02, .36, .25, '#c5cbd1', -.05, 0, 0, { b: .005 }); k.box(.05, .1, .05, K.red, -.07, .04, 0); k.box(.01, .08, .08, K.yellow, -.062, -.1, 0, { rx: .78, b: .002 }); }

// ---------- süs ----------
export function plant(k, s = 0) { k.cyl(.17, .12, .28, ['#c8623a', '#f1efe9', '#0d7a72'][s % 3], 0, .14, 0); k.cyl(.155, .155, .02, '#4a3020', 0, .275, 0); k.cyl(.02, .025, .3, '#5b7a35', 0, .4, 0, { seg: 6 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, h = .42 + (i % 4) * .13, r = .16 - (i % 4) * .025; k.ball(.15, i % 2 ? '#3f8f4a' : '#58a84c', Math.cos(a) * r, h, Math.sin(a) * r, { sx: .42, sy: 1.1, sz: .16, ry: -a, rz: Math.cos(a) * -.4, rx: .5, seg: 7 }); } }
export function bin(k) { k.cyl(.14, .11, .36, '#3a3f49', 0, .18, 0); k.cyl(.145, .145, .03, K.yellow, 0, .37, 0); k.cyl(.12, .12, .02, K.black, 0, .385, 0); k.ball(.05, K.white, .03, .39, .02, { seg: 6 }); }
export function sebil(k) { k.box(.3, .9, .3, K.white, 0, .45, 0, { b: .03 }); k.box(.2, .16, .02, K.dark, 0, .68, .145); k.box(.03, .04, .04, K.red, -.05, .72, .165); k.box(.03, .04, .04, '#2d78d0', .05, .72, .165); k.cyl(.12, .12, .3, '#7cc4ee', 0, 1.1, 0, { seg: 16 }); k.cyl(.06, .12, .06, '#7cc4ee', 0, .93, 0); k.dome(.12, '#9bd6f5', 0, 1.25, 0, { sy: .4 }); }
export function arcade(k) { k.box(.56, .9, .66, '#c8372a', 0, .45, 0, { b: .015 }); k.box(.56, .85, .4, '#c8372a', 0, 1.3, -.13, { b: .015 }); k.box(.5, .5, .02, K.black, 0, 1.22, .08, { rx: -.2 }); k.box(.42, .36, .012, '#3affc0', 0, 1.23, .094, { rx: -.2, glow: 1, i: .55, b: .002 }); for (const [x, y] of [[-.1, 1.3], [0, 1.3], [.1, 1.3], [-.05, 1.24], [.05, 1.24]]) k.box(.05, .035, .012, '#ffe14a', x, y, .1 - (y - 1.23) * -.2, { rx: -.2, glow: 1, b: .002 }); k.box(.06, .03, .012, '#fff', .02, 1.11, .075, { rx: -.2, glow: 1, b: .002 }); k.box(.56, .06, .28, K.dark, 0, .92, .2, { rx: .2 }); k.cyl(.01, .01, .09, K.steel, -.14, .99, .22, { seg: 6 }); k.ball(.026, K.yellow, -.14, 1.04, .22); for (let i = 0; i < 3; i++) k.cyl(.02, .02, .02, [K.red, '#2d78d0', '#3f8f4a'][i], .02 + i * .07, .96, .22); k.box(.54, .16, .3, K.yellow, 0, 1.64, -.04, { glow: 1, b: .01 }); k.box(.4, .06, .31, K.red, 0, 1.64, -.038, { glow: 1, b: .003 }); }
export function trophy(k) { k.box(.96, 1.46, .03, '#4a2d1a', 0, .75, -.14, { b: .005 }); for (const x of [-1, 1]) k.box(.05, 1.5, .34, '#6b4428', x * .48, .75, 0); k.box(1.0, .05, .34, '#6b4428', 0, 1.48, 0); k.box(1.0, .08, .34, '#6b4428', 0, .04, 0); for (let s = 0; s < 3; s++) { k.box(.9, .02, .3, '#8a5a34', 0, .1 + s * .44, .04); k.box(.86, .01, .01, '#ffe9b0', 0, .52 + s * .44 - .02, .16, { glow: 1, b: .003 }); for (let i = 0; i < 3; i++) { const x = -.28 + i * .28, y = .12 + s * .44, c = [K.gold, '#c9ced4', '#c77a45'][(i + s) % 3]; k.box(.08, .05, .08, K.black, x, y + .025, .06); k.cyl(.012, .025, .07, c, x, y + .08, .06); k.cyl(.055, .02, .1, c, x, y + .16, .06); for (const a of [-1, 1]) k.tor(.025, .006, c, x + a * .055, y + .17, .06, { seg: 8 }); } } }
export function aquarium(k) { k.box(1.3, .6, .42, K.black, 0, .3, 0); k.box(1.26, .5, .38, '#1fa3d6', 0, .87, 0, { glow: 1, i: .7, b: .01 }); k.box(1.3, .05, .42, K.black, 0, 1.15, 0); k.box(1.27, .06, .39, '#e0b878', 0, .64, 0, { b: .02 }); for (let i = 0; i < 7; i++) { const x = -.5 + i * .165, y = .76 + (i * 7 % 5) * .065; k.ball(.036, ['#ff7a1f', '#ffe14a', '#ff4d6a'][i % 3], x, y, .2, { sx: 1.3, sz: .3, glow: 1, seg: 8 }); k.box(.02, .035, .006, ['#ff7a1f', '#ffe14a', '#ff4d6a'][i % 3], x - .055, y, .2, { glow: 1, b: .002 }); } for (let i = 0; i < 6; i++) k.box(.018, .16 + (i % 3) * .06, .008, '#43c463', -.55 + i * .21, .74 + (i % 3) * .03, .196, { glow: 1, i: .9, b: .003, rz: (i % 2 - .5) * .2 }); }
export function ac(k, t) { if (t === 0) { k.cyl(.16, .18, .03, K.white, 0, .015, 0); k.cyl(.015, .015, .95, K.light, 0, .5, 0, { seg: 8 }); fan(k, .2, 0, 1.05, .05, { blade: '#8fc7e8', hub: K.white }); k.tor(.21, .008, K.light, 0, 1.05, .07); return; } if (t === 2) { k.box(.48, 1.7, .36, K.white, 0, .85, 0, { b: .03 }); for (let i = 0; i < 7; i++) k.box(.38, .02, .02, K.grey, 0, 1.3 + i * .045, .18); k.box(.1, .04, .01, '#59d7ff', 0, 1.12, .18, { glow: 1, b: .003 }); } }
export function acWall(k) { k.box(.9, .28, .22, K.white, 0, 0, 0, { b: .04 }); k.box(.76, .03, .04, K.dark, 0, -.1, .1); k.box(.06, .02, .01, '#8be06a', .32, .02, .11, { glow: 1, b: .003 }); }
export function camera(k) { k.box(.05, .1, .05, K.white, 0, 0, -.04); k.cap(.045, .1, K.white, 0, -.02, .05, { rx: Math.PI / 2 + .4 }); k.cyl(.034, .034, .02, K.black, 0, -.055, .13, { rx: Math.PI / 2 + .4 }); k.ball(.008, '#ff2a1a', 0, -.01, .12, { glow: 1, seg: 6 }); }
export function gate(k) { for (const x of [-1, 1]) { k.box(.05, 1.35, .3, K.white, x * .62, .68, 0, { b: .02 }); k.box(.054, .9, .06, '#59d7ff', x * .62, .75, 0, { glow: 1, i: .8, b: .01 }); } }

// ---------- kir ----------
export const dirtM = {
  mud(k) { const c = '#5a3c22'; for (const [x, z, r] of [[-.1, .12, .2], [.1, -.1, -.15]]) { k.ball(.075, c, x, .006, z - .05, { sy: .09, sz: 1.5, ry: r, seg: 9 }); k.ball(.055, c, x, .006, z + .11, { sy: .1, ry: r, seg: 8 }); } },
  wrapper(k) { k.box(.16, .025, .12, '#ffb514', 0, .02, 0, { ry: .3, rz: .12, b: .01 }); k.box(.07, .03, .06, K.red, .02, .032, 0, { ry: .5, rz: .2 }); k.ball(.055, K.white, -.17, .045, .1, { seg: 5 }); k.box(.1, .012, .08, '#2d78d0', .14, .014, .14, { ry: -.7, rz: .15 }); },
  spill(k) { const c = '#6b3317'; k.ball(.26, c, 0, .004, 0, { sy: .035, sz: .75, seg: 14 }); k.ball(.13, c, .24, .004, .1, { sy: .05, seg: 10 }); k.ball(.08, c, -.25, .004, -.12, { sy: .07, seg: 9 }); k.cyl(.04, .03, .1, K.white, -.05, .04, .02, { rz: 1.45, ry: .6 }); },
  can(k) { k.cyl(.033, .033, .11, '#d9241c', 0, .035, 0, { rz: Math.PI / 2, ry: .5 }); k.cyl(.034, .034, .025, K.white, 0, .035, 0, { rz: Math.PI / 2, ry: .5 }); k.cyl(.03, .03, .11, '#2d8a3e', .13, .032, .12, { rz: Math.PI / 2, ry: -.8 }); k.ball(.06, '#6b3317', -.09, .003, .05, { sy: .06 }); },
  crumbs(k) { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .03 + i * .013; k.box(.028, .014, .022, ['#ffc94a', '#d6954b', '#f2d58a'][i % 3], Math.cos(a) * r, .008, Math.sin(a) * r, { ry: a, b: .004 }); } },
  desk(k) { k.g(-.4, .74, .24, 0, () => { k.cyl(.033, .033, .1, '#d9241c', 0, .05, 0); k.cyl(.034, .034, .02, K.white, 0, .05, 0); }); k.g(-.33, .74, -.1, 0, () => { k.cyl(.036, .028, .09, K.white, .02, .034, 0, { rz: 1.4 }); }); k.g(.33, .74, .27, 0, () => { k.box(.13, .025, .09, '#ffb514', 0, .014, 0, { ry: .5, rz: .1, b: .01 }); k.ball(.045, K.white, -.1, .035, -.02, { seg: 5 }); }); k.ball(.09, '#6b3317', .02, .742, .28, { sy: .05 }); for (let i = 0; i < 7; i++) k.box(.02, .01, .018, '#ffc94a', -.1 + i * .05, .746, .3 + Math.sin(i * 3) * .03, { b: .003 }); },
};

// ---------- karakterler: kemikli tek mesh ----------
export const BONES = [ // ad, ebeveyn, x, y
  ['hip', -1, 0, .74], ['spine', 0, 0, .8], ['head', 1, 0, 1.2],
  ['uaL', 1, -.2, 1.13], ['faL', 3, -.23, .92], ['uaR', 1, .2, 1.13], ['faR', 5, .23, .92],
  ['thL', 0, -.09, .72], ['shL', 7, -.09, .4], ['thR', 0, .09, .72], ['shR', 9, .09, .4],
];
const SKIN = ['#f3c9a5', '#e8b48a', '#d39a6c', '#a86f47', '#f7d6b8'], HAIR = ['#2a1d14', '#4a2f1a', '#1b1b1f', '#7a4a22', '#b98440', '#8d8d90'];
export function person(k, seed, type) { // yüzü +z
  const r = n => { seed = (seed * 16807 + 11) % 2147483647; return seed % n; };
  const skin = SKIN[r(5)]; let hair = HAIR[r(5)], top = ['#d9483b', '#2d78d0', '#3f9a5a', '#f0a52a', '#7a4f9a', '#e8e4da', '#0d7a72', '#e06a92'][r(8)], bot = ['#2f4468', '#3a3f49', '#6b5a45', '#24272e', '#4b6a8a'][r(5)], shoe = ['#f3f2ee', '#24272e', '#c8372a'][r(3)];
  let style = r(5); const o = { amca: 0, glasses: r(4) === 0 };
  if (type === 'amca') { hair = '#a9a9ac'; style = 5; top = ['#7a6a4a', '#5a6b5a', '#6a4a4a'][r(3)]; bot = '#4a4438'; o.mus = 1; }
  if (type === 'ofis') { top = '#e9edf2'; bot = '#2b3340'; shoe = '#1d1f24'; o.tie = 1; }
  if (type === 'yayinci') { hair = ['#ff5a9a', '#4ad0e8', '#8be06a'][r(3)]; top = '#24272e'; o.phones = 1; o.logo = '#ffc61a'; }
  if (type === 'espor') { top = '#e5341f'; bot = '#1d1f24'; o.jersey = 1; o.phones = 1; }
  if (type === 'oyuncu') { o.hood = 1; }
  if (type === 'ogrenci') o.bag = 1;
  if (type === 'cocuk') { o.cap = 1; }
  if (type === 'hirsiz') { top = '#1d1f24'; bot = '#1d1f24'; hair = '#1d1f24'; o.mask = 1; style = 4; shoe = '#111'; }
  if (type === 'memur') { top = '#3a4a63'; bot = '#2b3340'; o.tie = 1; o.board = 1; style = 0; }
  if (type === 'player') { top = '#ffc61a'; bot = '#2f4468'; hair = '#2a1d14'; style = 1; o.apron = 1; shoe = '#f3f2ee'; o.glasses = 0; }
  if (type === 'kasiyer') { top = '#0d7a72'; o.badge = 1; } if (type === 'temizlikci') { top = '#59b6e8'; bot = '#59b6e8'; o.band = '#ffc61a'; }
  if (type === 'garson') { top = '#f3f2ee'; bot = '#1d1f24'; o.apron2 = 1; } if (type === 'teknisyen') { top = '#ff8a3d'; bot = '#2f4468'; o.cap = 1; o.belt = 1; }
  const B = i => { k.bone = i; };
  B(0); k.box(.3, .16, .2, bot, 0, .74, 0, { b: .06 }); if (o.belt) { k.box(.32, .05, .22, '#6b4428', 0, .79, 0); k.box(.07, .1, .05, '#8a5a34', .15, .75, .06); k.box(.02, .12, .02, K.steel, .16, .82, .07); }
  B(1); k.box(.36, .4, .23, top, 0, .98, 0, { b: .075 }); k.box(.3, .1, .2, top, 0, 1.14, 0, { b: .05 }); k.cyl(.05, .06, .08, skin, 0, 1.2, 0, { seg: 9 });
  if (o.apron) { k.box(.28, .34, .02, '#c8372a', 0, .9, .112, { b: .008 }); k.box(.13, .1, .02, '#a82a1f', 0, .84, .122, { b: .006 }); k.box(.3, .3, .02, '#c8372a', 0, .72, .108, { b: .008 }); } if (o.apron2) k.box(.3, .3, .02, '#1d1f24', 0, .78, .112, { b: .008 });
  if (o.tie) { k.box(.05, .24, .02, '#c8372a', 0, 1.02, .118, { b: .006 }); k.box(.12, .05, .02, '#fff', 0, 1.15, .1, { b: .006 }); } if (o.logo) k.cyl(.05, .05, .012, o.logo, 0, 1.04, .114, { rx: Math.PI / 2 }); if (o.jersey) { k.box(.37, .05, .235, '#f3f2ee', 0, .95, 0, { b: .02 }); k.box(.08, .09, .012, '#ffc61a', 0, 1.06, .115, { b: .003 }); }
  if (o.hood) { k.tor(.1, .04, top, 0, 1.17, -.03, { rx: Math.PI / 2 - .3, seg: 12 }); k.box(.22, .09, .02, '#00000055'.slice(0, 7), 0, .86, .113, { b: .008 }); } if (o.bag) { k.box(.26, .32, .13, ['#c8372a', '#2d5fa8', '#f0a52a'][r(3)], 0, 1, -.17, { b: .05 }); k.box(.18, .13, .05, '#24272e', 0, .93, -.24, { b: .02 }); for (const a of [-1, 1]) k.box(.035, .3, .02, '#24272e', a * .11, 1.02, .112, { b: .005 }); } if (o.badge) k.box(.06, .04, .012, '#fff', .08, 1.06, .116, { b: .003 }); if (o.band) k.box(.37, .04, .235, o.band, 0, .92, 0, { b: .015 });
  B(2); k.box(.3, .29, .28, skin, 0, 1.37, 0, { b: .1 }); k.ball(.03, skin, 0, 1.35, .145, { seg: 8 }); for (const a of [-1, 1]) { k.ball(.024, '#1b1b1f', a * .065, 1.385, .137, { sz: .5, sy: 1.25, seg: 8 }); k.ball(.007, '#ffffff', a * .065 + .008, 1.396, .149, { seg: 5, glow: 1 }); k.box(.06, .014, .012, hair, a * .065, 1.435, .138, { rz: a * -.12, b: .004 }); k.ball(.035, skin, a * .155, 1.36, 0, { sx: .5, seg: 7 }); }
  k.box(.06, .012, .01, '#a34a3a', 0, 1.3, .139, { b: .004 }); if (o.mus) k.box(.12, .03, .03, hair, 0, 1.322, .142, { b: .012 });
  if (o.mask) k.box(.305, .08, .02, '#f3f2ee', 0, 1.385, .13, { b: .005 }), [-1, 1].forEach(a => k.ball(.02, '#111', a * .065, 1.385, .145, { seg: 7 }));
  if (o.glasses || type === 'ofis') { for (const a of [-1, 1]) k.tor(.036, .006, '#1d1f24', a * .068, 1.383, .152, { seg: 12 }); k.box(.04, .008, .008, '#1d1f24', 0, 1.387, .154, { b: .002 }); }
  if (o.cap) { const c = type === 'teknisyen' ? '#2f4468' : ['#e5341f', '#2d78d0', '#ffc61a'][r(3)]; k.dome(.17, c, 0, 1.42, 0, { sy: .75, sz: .97 }); k.box(.22, .02, .15, c, 0, 1.43, .19, { b: .009, rx: .1 }); k.box(.3, .07, .1, hair, 0, 1.38, -.1, { b: .03 }); }
  else if (o.mask) k.dome(.175, '#1d1f24', 0, 1.4, 0, { t: .55 });
  else if (style === 5) { for (const a of [-1, 1]) k.box(.05, .12, .2, hair, a * .145, 1.4, -.03, { b: .02 }); k.box(.28, .13, .06, hair, 0, 1.39, -.12, { b: .025 }); }
  else {
    k.box(.33, .13, .31, hair, 0, 1.5, -.015, { b: .055 }); k.box(.33, .2, .1, hair, 0, 1.41, -.115, { b: .045 }); for (const a of [-1, 1]) k.box(.04, .12, .17, hair, a * .15, 1.43, -.03, { b: .018 });
    if (style === 1) k.box(.26, .07, .1, hair, -.03, 1.53, .1, { b: .03, rz: .15 }); if (style === 2) { k.box(.34, .34, .12, hair, 0, 1.31, -.12, { b: .05 }); k.box(.32, .06, .06, hair, 0, 1.485, .12, { b: .025 }); } if (style === 3) { k.ball(.09, hair, 0, 1.6, -.06, { seg: 10 }); } if (style === 4) for (let i = 0; i < 6; i++) k.ball(.075, hair, -.1 + (i % 3) * .1, 1.55, -.07 + (i > 2 ? .13 : 0), { seg: 7 });
  }
  if (o.phones) { k.tor(.17, .018, '#24272e', 0, 1.4, 0, { arc: Math.PI, seg: 14 }); for (const a of [-1, 1]) { k.cyl(.055, .055, .05, '#24272e', a * .17, 1.37, 0, { rz: Math.PI / 2 }); k.cyl(.03, .03, .006, '#ff4d2e', a * .197, 1.37, 0, { rz: Math.PI / 2, glow: 1 }); } }
  const long = o.hood || o.tie || type === 'kasiyer';
  for (const [a, u, f] of [[-1, 3, 4], [1, 5, 6]]) {
    B(u); k.cap(.058, .14, top, a * .215, 1.03, 0, { rz: a * .1 }); B(f); k.cap(.048, .13, long ? top : skin, a * .23, .85, 0); k.ball(.055, skin, a * .23, .75, 0, { seg: 8 });
    if (o.board && a > 0) { k.box(.2, .28, .015, '#8a5a34', .16, .78, .08, { b: .004 }); k.box(.17, .24, .01, '#fff', .16, .775, .09, { b: .002 }); }
  }
  for (const [a, t, s] of [[-1, 7, 8], [1, 9, 10]]) { B(t); k.cap(.072, .2, bot, a * .09, .56, 0); B(s); k.cap(.062, .2, bot, a * .09, .25, 0); k.box(.115, .09, .21, shoe, a * .09, .045, .035, { b: .035 }); }
}
export function mop(k) { k.cyl(.012, .012, 1.15, '#c98f52', 0, .6, 0, { seg: 7 }); k.box(.26, .05, .07, K.red, 0, .05, 0); k.box(.28, .04, .1, K.white, 0, .02, 0); }
export function tray(k) { k.cyl(.15, .14, .015, K.steel, 0, 0, 0, { seg: 18 }); }
