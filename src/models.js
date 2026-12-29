// Oyundaki bütün 3B modeller. Birimler metre, masa üstü y = 0.74.
const INK = '#2b2330', K = { black: INK, dark: '#403c52', mid: '#666a84', grey: '#98a0b4', light: '#d8deea', white: '#fbf8f0', beige: '#f5e2b0', beigeD: '#dcc288', red: '#f0432e', yellow: '#ffc61a', steel: '#bcc6d8', wood: '#d4945a', woodL: '#ebb87a', brown: '#8f5c36', green: '#4bb05e', gold: '#ffc23a', pcb: '#2ca06a' };

// ---------- bilgisayar parçaları ----------
function fan(k, r, x, y, z, o = {}) {
  k.g(x, y, z, o.ry || 0, () => {
    k.tor(r, r * .12, o.rgb ? '#fff' : K.dark, 0, 0, 0, { rgb: o.rgb, seg: 16 });
    k.cyl(r * .28, r * .28, r * .2, o.hub || K.mid, 0, 0, 0, { rx: Math.PI / 2, seg: 10 });
    const n = k.lo ? 5 : 7; for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.box(r * .34, r * .6, .006, o.blade || K.mid, Math.cos(a) * r * .58, Math.sin(a) * r * .58, 0, { rz: a - 1.57, ry: .4, b: .002 }); }
  }, 1, o.rx || 0);
}
export function gpu(k, t) { // merkez, uzunluk x boyunca, fanlar +z
  const L = [.15, .2, .26, .32, .36][t], H = [.07, .11, .12, .135, .15][t], c = ['#3aa873', K.dark, '#57536c', '#e9e7e1', K.black][t], n = [1, 1, 2, 3, 3][t];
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
  const n = [1, 1, 2, 2, 4][t], c = [K.pcb, '#2d5fa8', '#f0432e', '#e9e7e1', K.black][t];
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
  else if (t === 1) { k.box(.12, .014, .16, '#403c52', 0, 0, 0, { b: .005 }); k.box(.1, .002, .06, K.red, 0, .007, -.03, { b: .0005 }); k.box(.06, .002, .02, K.white, 0, .0085, -.03, { b: .0005 }); }
  else {
    k.box(.05, .006, .19, t === 2 ? K.pcb : K.black, 0, 0, 0, { b: .001 });
    if (t === 2) for (const z of [-.05, 0, .055]) k.box(.036, .008, .036, K.black, 0, .005, z, { b: .002 });
    else { k.box(.05, .012, .17, t === 3 ? '#d5d8dc' : K.black, 0, .008, -.005, { b: .003 }); for (let i = 0; i < 9; i++) k.box(.05, .012, .008, t === 3 ? '#eceef0' : '#57536c', 0, .018, -.078 + i * .018, { b: .002 }); }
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
  const W = [.42, .42, .36, .42, .3][t], D = [.15, .14, .13, .14, .115][t], c = [K.beige, K.dark, K.black, K.black, '#eceae4'][t], kc = [['#efe4c4'], ['#6f7390'], ['#57536c'], ['#403c52'], ['#ffffff']][t][0], cols = [14, 14, 12, 14, 10][t];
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
  if (t >= 2) k.box(t === 4 ? .34 : .26, .004, t === 4 ? .28 : .22, t === 4 ? '#383449' : K.dark, 0, .002, 0, { b: .001 }); if (t === 4) k.box(.345, .003, .285, '#fff', 0, .001, 0, { rgb: 1, b: .001 });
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
  if (t === 1) { k.box(.44, .07, .42, '#3b6fd0', 0, .44, 0, { b: .03 }); k.box(.4, .42, .06, '#3b6fd0', 0, .76, .21, { rx: .1, b: .028 }); k.box(.05, .2, .03, K.dark, 0, .52, .24); for (const x of [-1, 1]) { k.box(.05, .02, .24, K.dark, x * .25, .62, .01, { b: .008 }); k.box(.03, .16, .04, K.dark, x * .25, .54, .03, { b: .005 }); } return; }
  if (t === 4) {
    k.box(.48, .06, .46, '#383449', 0, .44, 0, { b: .028 }); k.box(.44, .58, .025, '#57536c', 0, .82, .23, { rx: .1, b: .012 });
    for (let i = 0; i < 6; i++) k.box(.4, .012, .03, '#ff8a3d', 0, .6 + i * .085, .208 + i * .0085, { b: .004, rx: .1 });
    k.box(.05, .56, .03, K.steel, 0, .74, .26, { rx: .1 }); k.box(.28, .12, .05, '#57536c', 0, 1.2, .27, { b: .02, rx: .1 });
    for (const x of [-1, 1]) { k.box(.08, .025, .26, K.dark, x * .28, .65, 0, { b: .01 }); k.cyl(.016, .016, .2, K.steel, x * .28, .55, .04, { seg: 8 }); } return;
  }
  const a = t === 2 ? K.red : '#f3f2ee', m = t === 2 ? K.black : '#383449';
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
  k.box(.006, H * .7, L * .8, '#403c52', W / 2 - .018, H * .58, -.01);
  k.g(W / 2 - .06, H * .4, -.02, 0, () => gpu(k, p.gpu), .95, -Math.PI / 2 * 0, 0);
  k.g(W / 2 - .02, H * .68, -.06, 0, () => k.g(0, 0, 0, 0, () => cooler(k, Math.min(p.cooler, 2)), .7, 0, Math.PI / 2)); k.g(W / 2 - .03, H * .7, .07, Math.PI / 2, () => ram(k, p.ram), .55, 0, Math.PI / 2);
  for (const y of [.16, .29]) fan(k, .055, 0, y, L / 2 - .004, { rgb: t >= 3, blade: t === 2 ? '#f0432e' : '#dfe3e7' }); if (t === 2) k.box(.01, H * .7, .01, K.red, -W / 2 + .012, H * .55, L / 2, { glow: 1, b: .003 });
  if (t === 4) for (const y of [.02, H - .02]) k.box(W * 1.01, .008, L * 1.01, '#fff', 0, y, 0, { rgb: 1, b: .003 });
}
export function desk(k, style) {
  const c = { eski: '#e0a463', beyaz: '#f1efe9', karbon: '#383449', led: '#2b2330' }[style], leg = { eski: '#b97d45', beyaz: '#b9bec5', karbon: '#f0432e', led: '#57536c' }[style];
  k.box(1.4, .035, .7, c, 0, .722, 0, { b: .01 });
  if (style === 'eski') { for (const x of [-1, 1]) k.box(.03, .7, .62, leg, x * .66, .35, 0, { b: .006 }); k.box(1.3, .3, .02, leg, 0, .53, -.28, { b: .005 }); for (const x of [-1, 1]) k.box(.02, .34, .66, leg, x * .69, .9, -.02, { b: .006 }); return; }
  for (const x of [-1, 1]) { k.box(.05, .7, .05, leg, x * .6, .36, -.05, { rx: style === 'beyaz' ? 0 : .12 }); k.box(.05, .03, .6, leg, x * .6, .02, 0); k.box(.05, .03, .6, leg, x * .6, .695, 0); } k.box(1.2, .06, .03, leg, 0, .6, -.2);
  if (style === 'karbon') k.box(1.36, .01, .012, '#ff4d2e', 0, .722, .35, { glow: 1, b: .003 }); if (style === 'led') { k.box(1.41, .014, .71, '#fff', 0, .722, 0, { rgb: 1, b: .004 }); }
}
// Tam istasyon: masa + bütün ekipman, kökü masanın merkezinde
export function station(k, parts, style, tag = 0) {
  desk(k, style); k.tag = tag; const y = .74;
  k.g(-.14, y, -.12, 0, () => monitor(k, parts.monitor), 1.26, -.1); k.g(-.2, y, .2, 0, () => keyboard(k, parts.keyboard), 1.1); k.g(.17, y, .22, 0, () => mouse(k, parts.mouse), 1.25);
  k.g(.55, y, -.1, .5, () => tower(k, parts), 1.02); k.g(-.6, y, .16, .4, () => headset(k, parts.headset), 1.05); k.g(0, 0, .72, 0, () => chair(k, parts.chair), .96);
}
export const PART_MODEL = { gpu, cpu, ram, disk, cooler, monitor, keyboard, mouse, headset, chair };

// ---------- yiyecek ----------
export function food(k, f) {
  if (f === 'cay') { k.cyl(.075, .08, .01, '#f0432e', 0, .005, 0, { seg: 20 }); k.cyl(.06, .05, .008, K.white, 0, .012, 0, { seg: 18 }); k.cyl(.027, .034, .03, '#b8340f', 0, .03, 0); k.cyl(.033, .027, .045, '#c4400f', 0, .066, 0); k.cyl(.035, .033, .012, '#f4e6d8', 0, .094, 0); k.box(.018, .014, .018, K.white, .055, .024, .02, { ry: .4 }); k.box(.05, .003, .008, K.steel, -.055, .02, .02, { ry: .6, b: .001 }); }
  if (f === 'kola') { k.cyl(.033, .033, .1, '#f0332a', 0, .055, 0, { seg: 18 }); k.cyl(.0335, .0335, .022, K.white, 0, .055, 0, { seg: 18 }); k.cyl(.027, .033, .01, K.steel, 0, .11, 0, { seg: 18 }); k.cyl(.033, .027, .008, K.steel, 0, .004, 0, { seg: 18 }); k.box(.02, .003, .01, K.grey, 0, .117, .004, { b: .001 }); }
  if (f === 'enerji') { k.cyl(.027, .027, .13, K.black, 0, .07, 0, { seg: 16 }); k.box(.012, .05, .01, '#9dff3a', .004, .085, .025, { rz: -.35, glow: 1, b: .002 }); k.box(.012, .05, .01, '#9dff3a', -.004, .055, .025, { rz: -.35, glow: 1, b: .002 }); k.cyl(.022, .027, .008, K.steel, 0, .139, 0, { seg: 16 }); }
  if (f === 'tost') { k.cyl(.1, .09, .01, K.white, 0, .005, 0, { seg: 20 }); for (const [x, r] of [[-.032, .1], [.036, -.15]]) k.g(x, .035, 0, r, () => { k.box(.062, .018, .12, '#c98842', 0, -.014, 0, { b: .007 }); k.box(.068, .01, .126, '#ffc94a', 0, 0, 0, { b: .004 }); k.box(.062, .018, .12, '#d6954b', 0, .013, 0, { b: .007 }); for (const z of [-.03, 0, .03]) k.box(.056, .003, .007, '#7a4a20', 0, .022, z, { b: .001 }); }); }
  if (f === 'cips') { k.box(.12, .15, .045, '#ffb514', 0, .085, 0, { b: .022 }); k.box(.125, .014, .012, '#e0920a', 0, .163, 0, { b: .003 }); k.box(.125, .014, .012, '#e0920a', 0, .008, 0, { b: .003 }); k.cyl(.036, .036, .05, K.red, 0, .1, 0, { rx: Math.PI / 2, seg: 16 }); k.cyl(.024, .024, .053, '#ffe08a', 0, .1, 0, { rx: Math.PI / 2, seg: 9 }); }
  if (f === 'kahve') { k.cyl(.04, .03, .1, '#f3f2ee', 0, .05, 0, { seg: 16 }); k.cyl(.039, .034, .04, '#a8713f', 0, .052, 0, { seg: 16 }); k.cyl(.036, .042, .014, '#5a3a24', 0, .106, 0, { seg: 16 }); k.cyl(.03, .034, .01, '#5a3a24', 0, .117, 0, { seg: 16 }); }
  if (f === 'burger') { k.cyl(.11, .1, .01, K.white, 0, .005, 0, { seg: 20 }); k.cyl(.06, .055, .022, '#d08a3c', 0, .022, 0, { seg: 18 }); k.cyl(.068, .066, .012, '#5cb338', 0, .038, 0, { seg: 11 }); k.cyl(.063, .063, .02, '#7a4426', 0, .053, 0, { seg: 18 }); k.box(.105, .006, .105, '#ffc423', 0, .066, 0, { ry: .6, b: .002 }); k.cyl(.058, .058, .008, '#e0402a', 0, .073, 0, { seg: 16 }); k.dome(.062, '#d9933f', 0, .076, 0, { sy: .8 }); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = .012 + i * .004; k.ball(.004, '#fff0cf', Math.cos(a) * r, .124 - i * .0018, Math.sin(a) * r, { seg: 5 }); } }
}
// ---------- mutfak ve tezgâh ----------
export const equipM = {
  semaver(k) { k.cyl(.14, .16, .05, '#8a5a1c', 0, .025, 0); k.cyl(.13, .1, .26, '#d9a441', 0, .18, 0, { seg: 18 }); k.tor(.13, .012, '#b57f24', 0, .28, 0, { rx: Math.PI / 2 }); k.cyl(.09, .12, .04, '#d9a441', 0, .32, 0); k.cyl(.07, .08, .09, K.white, 0, .38, 0); k.cyl(.02, .06, .03, K.white, 0, .44, 0); k.ball(.014, K.red, 0, .465, 0); k.cyl(.012, .014, .1, '#b57f24', -.15, .12, 0, { rz: Math.PI / 2, seg: 7 }); for (const a of [-1, 1]) k.tor(.035, .008, K.brown, 0, .22, a * .14, { ry: Math.PI / 2 }); },
  dolap(k) { k.box(.56, 1.75, .6, '#f0332a', 0, .875, 0, { b: .03 }); k.box(.02, 1.3, .5, '#eaf6ff', -.275, .85, 0, { glow: 1, i: .82, b: .004 }); for (let s = 0; s < 4; s++) { k.box(.06, .012, .48, K.steel, -.27, .28 + s * .32, 0); for (let i = 0; i < 5; i++) k.cyl(.034, .034, .16, ['#f0332a', K.black, '#2d8a3e', '#ffb514'][(s + (i > 2 ? 1 : 0)) % 4], -.295, .37 + s * .32, -.18 + i * .09, { seg: 9 }); } k.box(.03, .2, .52, K.white, -.27, 1.62, 0); k.box(.036, .09, .36, '#f0332a', -.275, 1.62, 0, { b: .03 }); k.box(.03, .3, .03, K.steel, -.31, .85, .24); },
  tost(k) { k.box(.3, .08, .36, K.steel, 0, .05, 0, { b: .02 }); k.box(.28, .02, .32, K.dark, 0, .1, 0); k.box(.3, .07, .36, K.dark, 0, .17, 0, { b: .02, rz: .12 }); k.box(.03, .03, .22, K.black, -.19, .16, 0, { b: .01 }); k.box(.01, .02, .02, '#ff4d2e', -.152, .05, .1, { glow: 1, b: .003 }); },
  kahve(k) { k.box(.32, .4, .42, '#f0432e', 0, .22, 0, { b: .03 }); k.box(.16, .16, .36, K.dark, -.1, .17, 0, { b: .01 }); k.box(.34, .05, .44, K.steel, 0, .43, 0); k.cyl(.03, .03, .05, K.steel, -.12, .23, -.08); k.cyl(.03, .03, .05, K.steel, -.12, .23, .08); k.box(.1, .015, .02, K.black, -.19, .22, -.08); k.box(.1, .015, .02, K.black, -.19, .22, .08); for (let i = 0; i < 4; i++) k.cyl(.03, .024, .05, K.white, .02, .48, -.13 + i * .085); },
  izgara(k) { k.box(.4, .14, .44, K.steel, 0, .08, 0, { b: .015 }); k.box(.36, .015, .4, K.black, 0, .158, 0); for (let i = 0; i < 7; i++) k.box(.34, .01, .014, K.mid, 0, .17, -.16 + i * .054, { b: .003 }); for (const [x, z] of [[-.08, -.1], [.08, -.02], [-.06, .11]]) k.cyl(.05, .05, .02, '#7a4426', x, .185, z); k.box(.012, .03, .3, '#ff6a2a', -.2, .05, 0, { glow: 1, b: .004 }); k.box(.44, .1, .48, K.light, .02, .9, 0, { b: .02 }); k.box(.2, .3, .2, K.light, .08, 1.1, 0); },
};
// Tezgâh: x 1.2-1.9, z -3.2..-0.7
export function counter(k, lvl) {
  const top = lvl ? '#383449' : '#ebb87a';
  k.box(.5, 1.0, 2.5, lvl ? '#18a79b' : '#f0432e', 1.55, .5, -1.95, { b: .03 }); k.box(.7, .07, 2.64, top, 1.55, 1.02, -1.95, { b: .025 });
  for (let i = 0; i < 8; i++) k.box(.025, .72, .15, lvl ? '#23bdb0' : K.white, 1.298, .54, -3.03 + i * .31, { b: .008, ol: 0 });
  k.box(.03, .1, 2.45, K.yellow, 1.3, .08, -1.95, { ol: 0 }); k.box(.03, .07, 2.45, K.yellow, 1.3, .95, -1.95, { ol: 0 });
  // yazarkasa, ekran, zil
  k.g(1.62, 1.045, -1.6, Math.PI / 2, () => { k.box(.34, .1, .32, K.dark, 0, .05, 0, { b: .015 }); k.box(.3, .06, .14, K.mid, 0, .12, .06, { rx: .35 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.box(.036, .012, .026, i === 4 ? K.red : K.light, -.1 + i * .05, .153 - r * .014, .03 + r * .036, { rx: .35, b: .004 }); k.box(.3, .2, .03, K.dark, 0, .27, -.08, { rx: -.15, b: .01 }); k.box(.26, .15, .006, '#7dffb0', 0, .275, -.063, { rx: -.15, glow: 1, i: .75, b: .002 }); });
  k.cyl(.05, .055, .012, K.dark, 1.42, 1.05, -2.2); k.dome(.045, K.gold, 1.42, 1.058, -2.2); k.ball(.008, K.gold, 1.42, 1.108, -2.2, { seg: 7 });
  k.box(.2, .02, .28, K.white, 1.5, 1.055, -2.75, { ry: .2, b: .002 }); k.box(.21, .015, .29, '#2d5fa8', 1.52, 1.072, -2.72, { ry: -.1, b: .002 }); k.cyl(.04, .034, .09, K.white, 1.66, 1.09, -1.05); for (let i = 0; i < 4; i++) k.cyl(.005, .005, .14, [K.red, '#2d5fa8', K.black, '#2d8a3e'][i], 1.65 + (i % 2) * .02, 1.14, -1.06 + i * .012, { rz: .15 - i * .1, seg: 5 });
}
export function kitchenShelf(k) { k.box(.56, .9, 2.0, '#7fb4c8', 3.7, .45, -2.0, { b: .03 }); k.box(.64, .06, 2.08, K.white, 3.68, .92, -2.0, { b: .02 }); for (let i = 0; i < 4; i++) { k.box(.02, .7, .44, '#a4d3e2', 3.41, .46, -2.72 + i * .49, { b: .01 }); k.box(.03, .02, .16, K.dark, 3.39, .74, -2.72 + i * .49); } }
export function modem(k, t) { k.box(.1, .05, .26, t > 1 ? K.white : K.black, 0, .03, 0, { b: .012 }); for (let i = 0; i < 2 + Math.min(t, 2); i++) k.cyl(.008, .006, .2 + t * .03, t > 1 ? K.white : K.black, .03, .15, -.1 + i * .2 / (1 + Math.min(t, 2)), { seg: 6 }); for (let i = 0; i < 4; i++) k.box(.01, .01, .016, i % 2 ? '#8be06a' : '#59d7ff', -.05, .035, -.07 + i * .04, { glow: 1, b: .002 }); }
export function fuse(k) { k.box(.1, .42, .3, '#aab1b9', 0, 0, 0, { b: .01 }); k.box(.02, .36, .25, '#c5cbd1', -.05, 0, 0, { b: .005 }); k.box(.05, .1, .05, K.red, -.07, .04, 0); k.box(.01, .08, .08, K.yellow, -.062, -.1, 0, { rx: .78, b: .002 }); }

// ---------- süs ----------
export function plant(k, s = 0) { k.cyl(.17, .12, .28, ['#c8623a', '#f1efe9', '#18a79b'][s % 3], 0, .14, 0); k.cyl(.155, .155, .02, '#4a3020', 0, .275, 0); k.cyl(.02, .025, .3, '#5b7a35', 0, .4, 0, { seg: 6 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, h = .42 + (i % 4) * .13, r = .16 - (i % 4) * .025; k.ball(.15, i % 2 ? '#4bb05e' : '#74cf62', Math.cos(a) * r, h, Math.sin(a) * r, { sx: .42, sy: 1.1, sz: .16, ry: -a, rz: Math.cos(a) * -.4, rx: .5, seg: 7 }); } }
export function bin(k) { k.cyl(.14, .11, .36, '#57536c', 0, .18, 0); k.cyl(.145, .145, .03, K.yellow, 0, .37, 0); k.cyl(.12, .12, .02, K.black, 0, .385, 0); k.ball(.05, K.white, .03, .39, .02, { seg: 6 }); }
export function sebil(k) { k.box(.3, .9, .3, K.white, 0, .45, 0, { b: .03 }); k.box(.2, .16, .02, K.dark, 0, .68, .145); k.box(.03, .04, .04, K.red, -.05, .72, .165); k.box(.03, .04, .04, '#2d78d0', .05, .72, .165); k.cyl(.12, .12, .3, '#7cc4ee', 0, 1.1, 0, { seg: 16 }); k.cyl(.06, .12, .06, '#7cc4ee', 0, .93, 0); k.dome(.12, '#9bd6f5', 0, 1.25, 0, { sy: .4 }); }
export function arcade(k) { k.box(.56, .9, .66, '#f0432e', 0, .45, 0, { b: .015 }); k.box(.56, .85, .4, '#f0432e', 0, 1.3, -.13, { b: .015 }); k.box(.5, .5, .02, K.black, 0, 1.22, .08, { rx: -.2 }); k.box(.42, .36, .012, '#3affc0', 0, 1.23, .094, { rx: -.2, glow: 1, i: .55, b: .002 }); for (const [x, y] of [[-.1, 1.3], [0, 1.3], [.1, 1.3], [-.05, 1.24], [.05, 1.24]]) k.box(.05, .035, .012, '#ffe14a', x, y, .1 - (y - 1.23) * -.2, { rx: -.2, glow: 1, b: .002 }); k.box(.06, .03, .012, '#fff', .02, 1.11, .075, { rx: -.2, glow: 1, b: .002 }); k.box(.56, .06, .28, K.dark, 0, .92, .2, { rx: .2 }); k.cyl(.01, .01, .09, K.steel, -.14, .99, .22, { seg: 6 }); k.ball(.026, K.yellow, -.14, 1.04, .22); for (let i = 0; i < 3; i++) k.cyl(.02, .02, .02, [K.red, '#2d78d0', '#4bb05e'][i], .02 + i * .07, .96, .22); k.box(.54, .16, .3, K.yellow, 0, 1.64, -.04, { glow: 1, b: .01 }); k.box(.4, .06, .31, K.red, 0, 1.64, -.038, { glow: 1, b: .003 }); }
export function trophy(k) { k.box(.96, 1.46, .03, '#6b4028', 0, .75, -.14, { b: .005 }); for (const x of [-1, 1]) k.box(.05, 1.5, .34, '#8f5c36', x * .48, .75, 0); k.box(1.0, .05, .34, '#8f5c36', 0, 1.48, 0); k.box(1.0, .08, .34, '#8f5c36', 0, .04, 0); for (let s = 0; s < 3; s++) { k.box(.9, .02, .3, '#b5753a', 0, .1 + s * .44, .04); k.box(.86, .01, .01, '#ffe9b0', 0, .52 + s * .44 - .02, .16, { glow: 1, b: .003 }); for (let i = 0; i < 3; i++) { const x = -.28 + i * .28, y = .12 + s * .44, c = [K.gold, '#c9ced4', '#c77a45'][(i + s) % 3]; k.box(.08, .05, .08, K.black, x, y + .025, .06); k.cyl(.012, .025, .07, c, x, y + .08, .06); k.cyl(.055, .02, .1, c, x, y + .16, .06); for (const a of [-1, 1]) k.tor(.025, .006, c, x + a * .055, y + .17, .06, { seg: 8 }); } } }
export function aquarium(k) { k.box(1.3, .6, .42, K.black, 0, .3, 0); k.box(1.26, .5, .38, '#1fa3d6', 0, .87, 0, { glow: 1, i: .7, b: .01 }); k.box(1.3, .05, .42, K.black, 0, 1.15, 0); k.box(1.27, .06, .39, '#e0b878', 0, .64, 0, { b: .02 }); for (let i = 0; i < 7; i++) { const x = -.5 + i * .165, y = .76 + (i * 7 % 5) * .065; k.ball(.036, ['#ff7a1f', '#ffe14a', '#ff4d6a'][i % 3], x, y, .2, { sx: 1.3, sz: .3, glow: 1, seg: 8 }); k.box(.02, .035, .006, ['#ff7a1f', '#ffe14a', '#ff4d6a'][i % 3], x - .055, y, .2, { glow: 1, b: .002 }); } for (let i = 0; i < 6; i++) k.box(.018, .16 + (i % 3) * .06, .008, '#43c463', -.55 + i * .21, .74 + (i % 3) * .03, .196, { glow: 1, i: .9, b: .003, rz: (i % 2 - .5) * .2 }); }
export function ac(k, t) { if (t === 0) { k.cyl(.16, .18, .03, K.white, 0, .015, 0); k.cyl(.015, .015, .95, K.light, 0, .5, 0, { seg: 8 }); fan(k, .2, 0, 1.05, .05, { blade: '#8fc7e8', hub: K.white }); k.tor(.21, .008, K.light, 0, 1.05, .07); return; } if (t === 2) { k.box(.48, 1.7, .36, K.white, 0, .85, 0, { b: .03 }); for (let i = 0; i < 7; i++) k.box(.38, .02, .02, K.grey, 0, 1.3 + i * .045, .18); k.box(.1, .04, .01, '#59d7ff', 0, 1.12, .18, { glow: 1, b: .003 }); } }
export function acWall(k) { k.box(.9, .28, .22, K.white, 0, 0, 0, { b: .04 }); k.box(.76, .03, .04, K.dark, 0, -.1, .1); k.box(.06, .02, .01, '#8be06a', .32, .02, .11, { glow: 1, b: .003 }); }
export function camera(k) { k.box(.05, .1, .05, K.white, 0, 0, -.04); k.cap(.045, .1, K.white, 0, -.02, .05, { rx: Math.PI / 2 + .4 }); k.cyl(.034, .034, .02, K.black, 0, -.055, .13, { rx: Math.PI / 2 + .4 }); k.ball(.008, '#ff2a1a', 0, -.01, .12, { glow: 1, seg: 6 }); }
export function gate(k) { for (const x of [-1, 1]) { k.box(.05, 1.35, .3, K.white, x * .62, .68, 0, { b: .02 }); k.box(.054, .9, .06, '#59d7ff', x * .62, .75, 0, { glow: 1, i: .8, b: .01 }); } }

// ---------- kir ----------
export const dirtM = {
  mud(k) { const c = '#7a4c2a'; for (const [x, z, r] of [[-.1, .12, .2], [.1, -.1, -.15]]) { k.ball(.075, c, x, .006, z - .05, { sy: .09, sz: 1.5, ry: r, seg: 9 }); k.ball(.055, c, x, .006, z + .11, { sy: .1, ry: r, seg: 8 }); } },
  wrapper(k) { k.box(.16, .025, .12, '#ffb514', 0, .02, 0, { ry: .3, rz: .12, b: .01 }); k.box(.07, .03, .06, K.red, .02, .032, 0, { ry: .5, rz: .2 }); k.ball(.055, K.white, -.17, .045, .1, { seg: 5 }); k.box(.1, .012, .08, '#2d78d0', .14, .014, .14, { ry: -.7, rz: .15 }); },
  spill(k) { const c = '#8a4a26'; k.ball(.26, c, 0, .004, 0, { sy: .035, sz: .75, seg: 14 }); k.ball(.13, c, .24, .004, .1, { sy: .05, seg: 10 }); k.ball(.08, c, -.25, .004, -.12, { sy: .07, seg: 9 }); k.cyl(.04, .03, .1, K.white, -.05, .04, .02, { rz: 1.45, ry: .6 }); },
  can(k) { k.cyl(.033, .033, .11, '#f0332a', 0, .035, 0, { rz: Math.PI / 2, ry: .5 }); k.cyl(.034, .034, .025, K.white, 0, .035, 0, { rz: Math.PI / 2, ry: .5 }); k.cyl(.03, .03, .11, '#2d8a3e', .13, .032, .12, { rz: Math.PI / 2, ry: -.8 }); k.ball(.06, '#8a4a26', -.09, .003, .05, { sy: .06 }); },
  crumbs(k) { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .03 + i * .013; k.box(.028, .014, .022, ['#ffc94a', '#d6954b', '#f2d58a'][i % 3], Math.cos(a) * r, .008, Math.sin(a) * r, { ry: a, b: .004 }); } },
  desk(k) { k.g(-.4, .74, .24, 0, () => { k.cyl(.033, .033, .1, '#f0332a', 0, .05, 0); k.cyl(.034, .034, .02, K.white, 0, .05, 0); }); k.g(-.33, .74, -.1, 0, () => { k.cyl(.036, .028, .09, K.white, .02, .034, 0, { rz: 1.4 }); }); k.g(.33, .74, .27, 0, () => { k.box(.13, .025, .09, '#ffb514', 0, .014, 0, { ry: .5, rz: .1, b: .01 }); k.ball(.045, K.white, -.1, .035, -.02, { seg: 5 }); }); k.ball(.09, '#8a4a26', .02, .742, .28, { sy: .05 }); for (let i = 0; i < 7; i++) k.box(.02, .01, .018, '#ffc94a', -.1 + i * .05, .746, .3 + Math.sin(i * 3) * .03, { b: .003 }); },
};

export function mop(k) { k.cyl(.012, .012, 1.15, '#ebb87a', 0, .6, 0, { seg: 7 }); k.box(.26, .05, .07, K.red, 0, .05, 0); k.box(.28, .04, .1, K.white, 0, .02, 0); }
export function tray(k) { k.cyl(.15, .14, .015, K.steel, 0, 0, 0, { seg: 18 }); }

// ---------- hayvanlar, robot, kutular, araçlar ----------
export function fare(k) {
  const c = '#a9aec6'; k.ball(.11, c, 0, .1, 0, { sz: 1.45, sy: .9, seg: 12 }); k.ball(.08, c, 0, .12, .15, { sz: 1.15, seg: 10 }); k.ball(.022, '#ff6a8a', 0, .115, .245, { seg: 7 });
  for (const a of [-1, 1]) { k.ball(.055, c, a * .07, .2, .1, { sz: .4, seg: 9 }); k.ball(.036, '#ffb8c8', a * .07, .2, .118, { sz: .3, seg: 8, ol: 0 }); k.ball(.018, K.black, a * .04, .145, .215, { seg: 6 }); k.ball(.026, '#ffb8c8', a * .06, .02, .06, { seg: 6 }); }
  for (let i = 0; i < 5; i++) k.cyl(.014 - i * .002, .016 - i * .002, .07, '#ffb8c8', Math.sin(i * .9) * .03, .06 + i * .012, -.18 - i * .055, { rx: Math.PI / 2, seg: 5 });
}
export function robot(k, t = 1) {
  const c = t > 1 ? '#383449' : K.white; k.cyl(.27, .27, .1, c, 0, .08, 0, { seg: 20 }); k.cyl(.285, .285, .035, t > 1 ? '#ff4fc8' : K.yellow, 0, .07, 0, { seg: 20, ol: 0 }); k.cyl(.11, .11, .03, t > 1 ? K.yellow : '#4ab4f0', 0, .145, -.05, { seg: 14 });
  k.box(.2, .05, .02, K.black, 0, .1, .262, { b: .01, ol: 0 }); for (const a of [-1, 1]) k.ball(.02, t > 1 ? '#ff4fc8' : '#5dffc8', a * .045, .1, .272, { glow: 1, seg: 7 }); for (const a of [-1, 1]) for (let i = 0; i < 3; i++) k.box(.13, .008, .02, K.yellow, a * .2, .02, .17, { ry: i * 1.05, b: .002 });
}
export function gift(k, gold) {
  const a = gold ? K.yellow : '#4ab4f0', r = gold ? '#f0432e' : K.yellow; k.box(.46, .34, .46, a, 0, .17, 0, { b: .03 }); k.box(.5, .1, .5, a, 0, .37, 0, { b: .03 }); for (const q of [0, Math.PI / 2]) k.box(.09, .45, .515, r, 0, .21, 0, { b: .02, ry: q, ol: 0 });
  for (const q of [-1, 1]) k.tor(.075, .028, r, q * .075, .49, 0, { ry: q * .5, seg: 12 }); k.ball(.04, r, 0, .45, 0, { seg: 7 });
}
export function karton(k) { // annesinden saklanan çocuğun kafasına geçirdiği kutu
  k.box(.62, .5, .58, '#d9a066', 0, 0, 0, { b: .02 }); k.box(.63, .06, .2, '#f0d2a0', 0, .23, 0, { b: .005, ol: 0 }); for (const a of [-1, 1]) { k.box(.13, .06, .02, K.black, a * .12, -.02, .29, { b: .01, ol: 0 }); k.box(.3, .02, .2, '#c98f52', a * .42, .26, 0, { rz: a * -.5, b: .005, size: .2 }); }
}
export function koli(k) { k.box(.46, .36, .4, '#d9a066', 0, 0, 0, { b: .02 }); k.box(.47, .37, .08, '#f0d2a0', 0, 0, 0, { b: .01, ol: 0 }); k.box(.16, .1, .02, K.white, .1, 0, .2, { b: .004, ol: 0 }); }
export function terlik(k) { k.box(.13, .04, .3, '#ff4f7a', 0, 0, 0, { b: .02 }); k.box(.14, .08, .1, K.yellow, 0, .04, .05, { b: .03 }); }
export function parasut(k) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.g(0, 1.35, 0, a, () => { k.ball(.34, i % 2 ? K.white : K.red, .34, 0, 0, { sy: .55, sz: .72, seg: 8 }); }); k.cyl(.008, .008, 1.05, K.black, Math.cos(a) * .3, .9, Math.sin(a) * .3, { rz: Math.cos(a) * -.42, rx: Math.sin(a) * .42, seg: 4 }); } k.ball(.42, K.red, 0, 1.44, 0, { sy: .55, seg: 12 }); }
export function disko(k) {
  k.cyl(.012, .012, 1.4, K.light, 0, 1.1, 0, { seg: 5 }); k.ball(.4, '#8f8fb8', 0, 0, 0, { seg: 16 });
  for (let j = 1; j < 8; j++) { const p = j / 8 * Math.PI, n = Math.round(Math.sin(p) * 15); for (let i = 0; i < n; i++) { const a = i / n * 6.283; k.box(.115, .11, .02, (i + j) % 3 ? '#ffffff' : '#cfd8ff', Math.sin(a) * Math.sin(p) * .4, Math.cos(p) * .4, Math.cos(a) * Math.sin(p) * .4, { ry: a, rx: p - Math.PI / 2, rgb: (i + j) % 3 === 0, glow: (i + j) % 3 !== 0, i: .9, b: .003 }); } }
}
export const rideM = { // tabanı yerde, +z yönüne gider
  paten(k) { for (const a of [-1, 1]) { k.box(.1, .03, .24, '#ff4fc8', a * .087, .075, .035, { b: .012 }); for (const z of [-.06, .02, .1]) k.cyl(.034, .034, .035, '#5dffc8', a * .087, .034, z + .02, { rz: Math.PI / 2, seg: 10 }); } },
  kaykay(k) { k.box(.26, .035, .78, '#f0432e', 0, .1, 0, { b: .016 }); for (const a of [-1, 1]) { k.box(.25, .035, .18, '#f0432e', 0, .13, a * .44, { rx: a * -.42, b: .015 }); for (const x of [-1, 1]) k.cyl(.046, .046, .06, K.yellow, x * .11, .046, a * .25, { rz: Math.PI / 2, seg: 10 }); } k.box(.2, .01, .5, K.black, 0, .12, 0, { b: .003, ol: 0 }); },
  scooter(k) { k.box(.24, .06, .82, '#18a79b', 0, .13, 0, { b: .025 }); for (const z of [-.42, .48]) { k.cyl(.105, .105, .07, K.black, 0, .105, z, { rz: Math.PI / 2, seg: 14 }); k.cyl(.05, .05, .08, K.yellow, 0, .105, z, { rz: Math.PI / 2, seg: 8, ol: 0 }); } k.cyl(.028, .032, .86, K.light, 0, .56, .43, { rx: -.12, seg: 8, size: .2 }); k.cyl(.022, .022, .5, K.black, 0, .98, .38, { rz: Math.PI / 2, seg: 7, size: .2 }); k.ball(.055, '#fff6c8', 0, .84, .45, { glow: 1, seg: 8 }); },
  hover(k) { k.box(.32, .06, .86, '#ff4fc8', 0, .17, 0, { b: .03 }); for (const a of [-1, 1]) { k.box(.3, .05, .2, '#ff4fc8', 0, .2, a * .46, { rx: a * -.35, b: .02 }); k.cyl(.1, .13, .05, K.light, 0, .115, a * .24, { seg: 12 }); k.cyl(.1, .1, .02, '#46d3ff', 0, .085, a * .24, { glow: 1, seg: 12 }); } k.box(.24, .01, .5, K.yellow, 0, .205, 0, { b: .003, ol: 0 }); },
};
// ---------- duvar süsleri ----------
export function saat(k) { k.cyl(.3, .3, .06, K.red, 0, 0, 0, { rx: Math.PI / 2, seg: 24 }); k.cyl(.25, .25, .07, K.white, 0, 0, 0, { rx: Math.PI / 2, seg: 24, ol: 0 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; k.box(i % 3 ? .014 : .024, .045, .01, K.black, Math.sin(a) * .205, Math.cos(a) * .205, .037, { rz: -a, b: .002 }); } }
// Tezgâhtaki eski tip telefon: ahize ayrı çizilir, çalarken zıplar
export function telefon(k) { k.box(.3, .1, .24, '#e5341f', 0, .05, 0, { b: .04 }); k.box(.2, .07, .16, '#e5341f', 0, .12, -.01, { b: .03 }); k.cyl(.075, .08, .03, K.white, 0, .135, .055, { rx: .5, seg: 14 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.ball(.013, K.black, Math.cos(a) * .052, .155 - Math.sin(a) * -.02, .07 - Math.sin(a) * .045, { seg: 5 }); } for (const a of [-1, 1]) k.box(.04, .05, .08, '#e5341f', a * .1, .17, -.02, { b: .012 }); }
export function ahize(k) { k.box(.3, .045, .06, '#e5341f', 0, .035, 0, { b: .022 }); for (const a of [-1, 1]) k.cyl(.05, .055, .055, '#e5341f', a * .14, .01, 0, { seg: 12 }); }
// Müdavimlerin bıraktığı hatıralar (tabanı y = 0, önü +z)
export const giftM = {
  cemal(k) { k.cyl(.13, .15, .16, '#c9ced4', 0, .1, 0, { seg: 16 }); k.cyl(.15, .15, .03, '#e5341f', 0, .035, 0, { seg: 16, ol: 0 }); k.cyl(.02, .035, .16, '#c9ced4', .17, .14, 0, { rz: -.9, seg: 7 }); k.tor(.07, .018, '#2b2330', -.16, .11, 0, { seg: 12 }); k.cyl(.09, .11, .1, '#f0432e', 0, .235, 0, { seg: 14 }); k.dome(.085, '#f0432e', 0, .28, 0, { sy: .6 }); k.ball(.025, K.yellow, 0, .34, 0, { seg: 7 }); k.cyl(.012, .02, .1, '#f0432e', .11, .26, 0, { rz: -.9, seg: 6 }); },
  zeynep(k) { k.box(.42, .56, .05, '#8a5226', 0, .29, 0, { b: .02 }); k.box(.35, .49, .04, '#3a2a78', 0, .29, .012, { b: .01, ol: 0 }); k.box(.35, .14, .012, '#5dff9a', 0, .11, .03, { b: .004, ol: 0 }); k.ball(.075, '#ff9a3d', 0, .27, .035, { sz: .3, seg: 9 }); for (const a of [-1, 1]) { k.cyl(.002, .03, .05, '#ff9a3d', a * .045, .35, .035, { seg: 4, rz: a * -.25 }); k.ball(.012, INK, a * .028, .285, .058, { seg: 5 }); } for (const [x, y] of [[-.11, .44], [.1, .47], [.13, .38]]) k.ball(.014, '#ffe14a', x, y, .034, { seg: 5 }); },
  melike(k) { k.cyl(.1, .14, .07, '#c98a00', 0, .035, 0, { seg: 14 }); k.tor(.1, .02, K.yellow, 0, .08, 0, { rx: Math.PI / 2, seg: 16 }); k.ball(.15, '#a06bff', 0, .22, 0, { seg: 16 }); k.ball(.09, '#ff9af0', .02, .23, .075, { sz: .6, seg: 10, ol: 0 }); for (const [x, y] of [[-.06, .3], [.07, .28], [0, .17]]) k.ball(.015, '#ffffff', x, y, .13, { glow: 1, seg: 6 }); },
  deniz(k) { k.box(.2, .07, .2, INK, 0, .035, 0, { b: .02 }); k.cyl(.03, .06, .11, K.yellow, 0, .12, 0, { seg: 10 }); k.cyl(.15, .06, .2, K.yellow, 0, .26, 0, { seg: 16 }); for (const a of [-1, 1]) k.tor(.065, .018, K.yellow, a * .155, .28, 0, { seg: 12 }); k.box(.12, .06, .03, '#18a79b', 0, .26, .115, { b: .02 }); for (const a of [-1, 1]) k.ball(.012, K.white, a * .03, .265, .135, { seg: 5 }); },
  elif(k) { k.box(.44, .36, .05, K.yellow, 0, .19, 0, { b: .02, rx: -.12 }); k.g(0, .19, .03, 0, () => { k.box(.36, .28, .02, '#8fdcff', 0, 0, 0, { b: .006, ol: 0 }); k.box(.36, .08, .022, '#7ad66f', 0, -.1, .001, { b: .004, ol: 0 }); for (const [x, c, h] of [[-.065, '#24242c', '#3a2418'], [.065, '#ffffff', '#a8452a']]) { k.box(.1, .13, .03, c, x, -.06, .012, { b: .025, ol: 0 }); k.ball(.05, '#ffd2ae', x, .045, .016, { sz: .5, seg: 9, ol: 0 }); k.dome(.054, h, x, .055, .012, { sz: .5, ol: 0 }); } heartM(k, .035, 0, .115, .02); }, 1, -.12); },
  nuri(k) { k.box(.34, .1, .34, '#5a3fb8', 0, .05, 0, { b: .045 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball(.025, K.yellow, a * .16, .06, b * .16, { seg: 6 }); k.cyl(.15, .135, .1, K.yellow, 0, .16, 0, { seg: 16 }); k.cyl(.12, .12, .07, '#d42a5a', 0, .175, 0, { seg: 14, ol: 0 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .26; k.cyl(.002, .045, .1, K.yellow, Math.sin(a) * .14, .25, Math.cos(a) * .14, { seg: 4 }); k.ball(.022, ['#e5341f', '#4ad8ff', '#5dff9a'][i % 3], Math.sin(a) * .14, .305, Math.cos(a) * .14, { seg: 6 }); } },
};
const heartM = (k, s, x, y, z) => { for (const a of [-1, 1]) k.ball(s * .58, '#ff3f62', x + a * s * .42, y + s * .2, z, { sz: .5, seg: 7, ol: 0 }); k.box(s * .9, s * .9, s * .5, '#ff3f62', x, y - s * .1, z, { rz: .785, b: s * .15, ol: 0 }); };

// ---------- takvim süsleri ----------
export function cam(k, s = 1) { // yılbaşı ağacı
  k.cyl(.07, .09, .24, '#8a5226', 0, .12, 0, { seg: 8 }); for (const [y, r, h] of [[.42, .46, .46], [.72, .37, .42], [1.0, .27, .38]]) k.cyl(.02, r, h, '#2f9a52', 0, y, 0, { seg: 12 });
  const C = ['#ff5a4a', '#ffc61a', '#4ab4ff', '#ff6fc0']; for (let i = 0; i < 20; i++) { const u = i / 20, y = .3 + u * .8, r = .44 * (1 - u * .72), a = i * 2.4; k.ball(.042, C[i % 4], Math.cos(a) * r, y, Math.sin(a) * r, { seg: 7, ...(i % 3 ? {} : { glow: 1 }) }); }
  k.slab([...Array(10)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .05 : .12; return [Math.cos(a) * r, Math.sin(a) * r]; }), .05, '#ffe14a', 0, 1.27, 0);
  for (const [x, z, c, r, q] of [[-.4, .3, '#4ab4f0', '#ffc61a', .5], [.36, .36, '#e5341f', '#ffffff', .62], [.05, .5, '#a06bff', '#ffc61a', .42]]) k.g(x, 0, z, x, () => { k.box(.46, .42, .46, c, 0, .21, 0, { b: .03 }); for (const p of [0, 1.571]) k.box(.09, .44, .475, r, 0, .215, 0, { b: .02, ry: p, ol: 0 }); for (const p of [-1, 1]) k.tor(.075, .028, r, p * .075, .49, 0, { ry: p * .5, seg: 10 }); }, q);
}
export function celenk(k) { k.tor(.2, .062, '#2f9a52', 0, 0, 0, { seg: 18 }); const C = ['#ffc61a', '#ff5a4a', '#4ab4ff']; for (let i = 0; i < 9; i++) { const a = i * .698 + .3; k.ball(.028, C[i % 3], Math.cos(a) * .2, Math.sin(a) * .2, .055, { seg: 6, ol: 0 }); } for (const a of [-1, 1]) { k.box(.15, .09, .05, '#e5341f', a * .075, .2, .06, { b: .02, rz: a * .35 }); k.box(.05, .15, .03, '#e5341f', a * .05, .1, .055, { b: .012, rz: a * -.3 }); } k.ball(.035, '#c4281a', 0, .19, .085, { seg: 7 }); }
export function sekerlik(k) { k.cyl(.13, .07, .08, '#8fdcff', 0, .04, 0, { seg: 16 }); const C = ['#ff6fc0', '#ffc61a', '#4ad8ff', '#8be06a', '#ff5a4a']; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i ? .035 + (i % 3) * .025 : 0; k.g(Math.cos(a) * r, .09 + (i % 4) * .014, Math.sin(a) * r, a, () => { k.ball(.028, C[i % 5], 0, 0, 0, { seg: 7 }); for (const b of [-1, 1]) k.cyl(.003, .018, .025, C[i % 5], b * .036, 0, 0, { rz: b * 1.57, seg: 5, ol: 0 }); }); } }
export function balon(k, c = '#ff4f7a') { for (const a of [-1, 1]) k.ball(.13, c, a * .09, .05, 0, { sz: .7, seg: 11 }); k.box(.2, .2, .15, c, 0, -.03, 0, { rz: .785, b: .05 }); k.cyl(.004, .004, .7, '#ffffff', 0, -.5, 0, { seg: 4 }); }

// ---------- Çılgın Saat'in tavandan inen yıldızları (merkez y = 0) ----------
export const feverM = {
  halay(k) { k.cyl(.46, .46, .5, '#e5341f', 0, 0, 0, { rx: Math.PI / 2, seg: 22 }); k.cyl(.41, .41, .52, K.white, 0, 0, 0, { rx: Math.PI / 2, seg: 22, ol: 0 }); for (const z of [-.25, .25]) k.tor(.455, .04, K.yellow, 0, 0, z, { seg: 24 }); for (let i = 0; i < 10; i++) { const a = i * .628; k.box(.025, .025, .5, K.yellow, Math.cos(a) * .475, Math.sin(a) * .475, 0, { rz: a + .5, ol: 0 }); } k.cyl(.02, .02, 1.6, INK, 0, 1.25, 0, { seg: 5 }); },
  uzay(k) { k.ball(.46, '#ff9a5a', 0, 0, 0, { seg: 20 }); for (const [y, r] of [[.17, .437], [-.12, .452]]) k.tor(r, .035, '#ffd28a', 0, y, 0, { rx: Math.PI / 2, seg: 22, ol: 0 }); k.g(0, 0, 0, 0, () => { k.tor(.78, .07, '#ffe9a0', 0, 0, 0, { seg: 30 }); k.tor(.94, .045, '#c98af0', 0, 0, 0, { seg: 30, ol: 0 }); }, 1, Math.PI / 2 - .35); },
  retro(k) { const A = ['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], s = .115; A.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') k.box(s, s, s * 1.4, '#5dff9a', (i - 5) * s, (3.5 - j) * s, 0, { b: .008, ol: .03 }); })); },
  kopuk(k) { k.ball(.42, '#ffd21a', 0, -.1, 0, { sx: 1.15, sy: .8, sz: 1.3, seg: 16 }); k.ball(.29, '#ffd21a', 0, .32, .28, { seg: 14 }); k.box(.22, .07, .2, '#ff8a1f', 0, .28, .58, { b: .03 }); for (const a of [-1, 1]) { k.ball(.045, INK, a * .13, .4, .5, { seg: 7 }); k.ball(.015, '#ffffff', a * .12, .42, .54, { seg: 5 }); k.ball(.2, '#ffc200', a * .44, -.05, -.08, { sx: .4, sy: .8, sz: 1.2, seg: 9 }); } k.cyl(.02, .16, .24, '#ffd21a', 0, .06, -.56, { rx: -.9, seg: 8 }); },
};
export function nazar(k) { [['#1f4fd0', .16, .03], [K.white, .11, .036], ['#59c7ff', .078, .042], [K.black, .042, .048]].forEach(([c, r, d], i) => k.cyl(r, r, d, c, 0, 0, 0, { rx: Math.PI / 2, seg: 18, ol: i ? 0 : undefined })); k.tor(.03, .01, K.yellow, 0, .18, 0, { seg: 8 }); }
