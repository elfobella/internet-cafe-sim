// Dükkânın dışı. Her semtin kendi zemini, komşuları, süsleri ve hareketlileri var.
import * as THREE from 'three';
import { Kit, toon } from './kit.js';
import * as T from './textures.js';

const INK = '#2b2330', W = '#fbf8f0';
// sky: gündüz, akşam, gece gökyüzü. night: gece dışarının rengi. dark: semt hep gece
export const PLACES = {
  mahalle: { sky: ['#a8e0e6', '#ffb27a', '#2b2f66'], night: '#7f86c8', base: '#cfe0a8', road: '#6d6a80', far: '#a8e0e6', cars: ['araba', 'dolmus', 'taksi', 'moto'] },
  sahil: { sky: ['#8fe3ee', '#ffb08a', '#2a3a78'], night: '#8a92d8', base: '#ffe3a8', cars: ['tekne', 'tekne', 'balon'] },
  kis: { sky: ['#cfe6fa', '#f7c6d8', '#3a4584'], night: '#9aa4e0', base: '#eef5fc', road: '#a9b7cf', cars: ['araba', 'kizak', 'dolmus'], snow: 1 },
  gece: { sky: ['#3a2a78', '#3a2a78', '#2a1c60'], night: '#a8a0f0', base: '#2f2f5c', road: '#24244a', cars: ['ucan', 'ucan', 'taksi'], dark: 1 },
  uzay: { sky: ['#1c1840', '#1c1840', '#1c1840'], night: '#c8c0f0', base: '#a8a2c0', cars: ['rover', 'ufo2'], dark: 1, stars: 1 },
};

// ---------- araçlar: x yönüne giderler ----------
export function vehicle(k, type, c = '#ff5a4a') {
  const wheel = (x, z, r = .28) => { k.cyl(r, r, .2, INK, x, r, z, { rx: Math.PI / 2, seg: 12 }); k.cyl(r * .5, r * .5, .22, '#d9dfe8', x, r, z, { rx: Math.PI / 2, seg: 8, ol: 0 }); };
  const lamps = (x, y, z) => { for (const a of [-1, 1]) { k.ball(.1, '#fff6c8', x, y, a * z, { glow: 1, sx: .5, seg: 8 }); k.box(.05, .12, .2, '#ff3a2a', -x, y, a * z, { b: .02, ol: 0 }); } };
  if (['araba', 'taksi', 'gelin'].includes(type)) {
    const b = type === 'taksi' ? '#ffc61a' : c; k.box(2.5, .5, 1.25, b, 0, .52, 0, { b: .18 }); k.box(1.45, .48, 1.1, type === 'gelin' ? W : b, -.1, .95, 0, { b: .18 }); k.box(1.48, .3, .92, '#8fdcff', -.1, .97, 0, { b: .08, ol: 0 }); k.box(1.1, .3, 1.13, '#8fdcff', -.1, .97, 0, { b: .08, ol: 0 });
    for (const x of [-.78, .78]) for (const z of [-.6, .6]) wheel(x, z); lamps(1.23, .56, .42); k.box(.1, .12, 1.2, '#e3e7ee', 1.22, .34, 0, { b: .04, ol: 0 });
    if (type === 'taksi') { k.box(.2, .14, .5, INK, -.1, 1.25, 0, { b: .04 }); k.box(.21, .1, .42, '#fff6c8', -.1, 1.25, 0, { glow: 1, b: .02 }); for (let i = 0; i < 8; i++) k.box(.13, .12, 1.27, i % 2 ? INK : W, -.52 + i * .13, .52, 0, { b: .01, ol: 0 }); }
    if (type === 'gelin') { for (const a of [-1, 1]) k.box(1.1, .03, .08, '#ff4f9a', .82, .79, a * .26, { ry: a * .4, b: .01, ol: 0 }); k.ball(.14, '#ff4f9a', 1.1, .84, 0, { seg: 8 }); for (let i = 0; i < 5; i++) k.ball(.09, ['#ff4f9a', '#ffc61a', W][i % 3], -.1 + Math.cos(i * 1.26) * .32, 1.24, Math.sin(i * 1.26) * .3, { seg: 7 }); for (let i = 0; i < 3; i++) k.cyl(.05, .05, .1, '#c9ced4', -1.5 - i * .16, .06, (i - 1) * .2, { rz: 1.4, seg: 7 }); }
  }
  if (type === 'dolmus') { k.box(3.1, 1.15, 1.35, '#4ab4f0', 0, .92, 0, { b: .22 }); k.box(3.12, .3, 1.37, W, 0, .56, 0, { b: .1, ol: 0 }); k.box(3.0, .4, 1.37, '#dff6ff', -.05, 1.14, 0, { b: .06, ol: 0 }); for (let i = 0; i < 5; i++) k.box(.08, .42, 1.38, '#4ab4f0', -1.15 + i * .56, 1.14, 0, { b: .02, ol: 0 }); k.box(.04, .42, 1.1, '#dff6ff', 1.55, 1.12, 0, { b: .02, ol: 0 }); k.box(.5, .16, .8, '#ffc61a', .9, 1.55, 0, { b: .05 }); for (const x of [-1, 1]) for (const z of [-.64, .64]) wheel(x, z, .3); lamps(1.54, .6, .45); }
  if (type === 'moto') { for (const x of [-.5, .5]) wheel(x, 0, .26); k.box(.7, .2, .26, c, 0, .5, 0, { b: .08 }); k.box(.4, .1, .24, INK, -.2, .66, 0, { b: .04 }); k.cyl(.03, .03, .5, '#c9ced4', .42, .62, 0, { rz: .4, seg: 6 }); k.box(.06, .05, .5, INK, .32, .86, 0, { b: .02 }); k.box(.4, .36, .4, '#ff7a1f', -.52, .86, 0, { b: .05 }); k.cap(.15, .24, '#3b8cf0', -.05, .95, 0, { rz: -.2 }); k.ball(.2, '#ffc61a', .02, 1.32, 0, { seg: 10 }); k.box(.12, .1, .26, '#8fdcff', .16, 1.32, 0, { b: .04, ol: 0 }); }
  if (type === 'kizak') { for (const z of [-.3, .3]) { k.box(1.7, .06, .08, '#8a5226', 0, .08, z, { b: .03 }); k.tor(.16, .035, '#8a5226', .85, .22, z, { arc: 2.4, rz: -1.6 }); } k.box(1.4, .16, .7, '#e5341f', -.05, .3, 0, { b: .05 }); k.box(.2, .5, .7, '#e5341f', -.7, .55, 0, { b: .06 }); for (const [x, c2] of [[-.35, '#3b8cf0'], [.2, '#36b06a']]) { k.cap(.16, .16, c2, x, .62, 0); k.ball(.2, '#ffd2ae', x, .98, 0, { seg: 10 }); k.dome(.215, c2, x, 1.02, 0); k.ball(.06, W, x, 1.25, 0, { seg: 6 }); } }
  if (type === 'tekne') { k.box(2.3, .4, .95, W, 0, .22, 0, { b: .16 }); k.box(2.32, .1, .97, c, 0, .36, 0, { b: .05, ol: 0 }); k.box(.8, .5, .6, '#4ab4f0', -.4, .65, 0, { b: .08 }); k.box(.9, .07, .7, W, -.4, .94, 0, { b: .03 }); k.cyl(.03, .03, 1.5, '#8a5226', .4, 1.05, 0, { seg: 6 }); k.box(.02, .3, .46, '#e5341f', .16, 1.6, 0, { b: .005, ry: Math.PI / 2 }); }
  if (type === 'balon') { k.box(.7, .3, .5, '#ffc61a', 0, .25, 0, { b: .12 }); k.ball(.15, '#ffd2ae', 0, .62, 0, { seg: 9 }); k.tor(.42, .13, '#ff4f9a', 0, .16, 0, { rx: Math.PI / 2, seg: 16 }); }
  if (type === 'ucan') { k.box(2.3, .34, 1.1, c, 0, 1.6, 0, { b: .16 }); k.box(1.2, .36, .86, '#8fdcff', -.1, 1.86, 0, { b: .16 }); for (const x of [-.8, .8]) k.box(.5, .08, 1.3, '#46d3ff', x, 1.42, 0, { glow: 1, b: .03 }); lamps(1.14, 1.62, .36); k.box(1.6, .02, .8, '#46d3ff', 0, .03, 0, { glow: 1, i: .35, b: .005 }); }
  if (type === 'rover') { k.box(1.8, .26, 1.2, W, 0, .62, 0, { b: .08 }); k.dome(.5, '#8fdcff', .2, .74, 0); k.box(.5, .3, .8, '#ffc61a', -.65, .86, 0, { b: .06 }); for (const x of [-.7, 0, .7]) for (const z of [-.68, .68]) wheel(x, z, .26); k.cyl(.02, .02, .6, INK, -.8, 1.2, .3, { seg: 5 }); k.dome(.24, W, -.8, 1.5, .3, { rx: 2.4 }); lamps(.9, .6, .4); }
  if (type === 'ufo2') ufo(k, .55, 2.4);
}
export function ufo(k, s = 1, y = 0) {
  k.g(0, y, 0, 0, () => {
    k.ball(1.25, '#c9d2e4', 0, 0, 0, { sy: .26, seg: 18 }); k.ball(1.0, '#98a5c4', 0, -.1, 0, { sy: .28, seg: 16, ol: 0 }); k.dome(.62, '#7bffcf', 0, .2, 0, { sy: .85, ol: 0 }); k.tor(1.22, .07, '#8b95c0', 0, .02, 0, { rx: Math.PI / 2, seg: 22 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; k.ball(.09, ['#ff5ad0', '#ffe14a', '#4ad8ff'][i % 3], Math.cos(a) * 1.03, .15, Math.sin(a) * 1.03, { glow: 1, seg: 7 }); }
    k.cyl(.34, .5, .12, '#4ad8ff', 0, -.34, 0, { glow: 1, seg: 14 });
  }, s);
}

// ---------- ortak süsler ----------
const tree = (k, x, z, s = 1, cs = ['#5fc46a', '#7ad66f', '#4bb05e']) => {
  k.box(.8, .1, .8, W, x, .04, z, { b: .03 }); k.box(.62, .1, .62, '#7a4c30', x, .07, z, { ol: 0 }); k.cyl(.07, .1, 1.0 * s, '#8a5a34', x, .5 * s, z, { seg: 7 });
  for (const [a, b, c, r] of [[0, 1.4, 0, .52], [.32, 1.16, .14, .36], [-.3, 1.2, -.1, .38], [.06, 1.76, -.05, .36]]) k.ball(r * s, cs[Math.round(r * 50) % 3], x + a * s, b * s, z + c * s, { seg: 10, sy: .9 });
};
const lamp = (st, k, x, z, c = INK, l = '#fff0b8') => { st.lamps?.push([x, z - .6]); k.cyl(.05, .08, 2.7, c, x, 1.35, z, { seg: 8, size: .11 }); k.box(.07, .06, .7, c, x, 2.7, z - .28); k.cyl(.1, .2, .16, c, x, 2.62, z - .6, { seg: 10 }); k.ball(.12, l, x, 2.52, z - .6, { glow: 1, seg: 8 }); };
const bench = (k, x, z, c = '#c98a4b') => { k.box(1.5, .07, .44, c, x, .42, z, { b: .02 }); k.box(1.5, .28, .07, c, x, .7, z + .22, { rx: .15, b: .02 }); for (const a of [-.6, .6]) k.box(.08, .42, .4, INK, x + a, .21, z); };
const flag = (k, x0, x1, y, z) => { const n = Math.round((x1 - x0) / .34), cs = ['#ff5a4a', '#ffc61a', '#36b06a', '#3b8cf0', W]; for (let i = 0; i < n; i++) { const u = (i + .5) / n, yy = y - Math.sin(u * Math.PI) * .3; k.cyl(.14, .001, .22, cs[i % 5], x0 + (x1 - x0) * u, yy - .1, z, { seg: 3, ry: .5, ol: 0 }); } };

// Komşu dükkân: basık, çatısı görünen minik bina
function house(S, k, x, w, o) {
  const h = o.h || 1.25, L = 9.4; k.box(w, h, L, o.wall, x, h / 2, -L / 2 - .05, { b: .06 }); k.box(w + .16, .12, L + .16, o.trim || W, x, h + .04, -L / 2 - .05, { b: .04 }); k.box(w - .2, .04, L - .2, o.roof, x, h + .1, -L / 2 - .05, { b: .02, ol: 0 });
  if (o.tiles) for (let i = 0; i < 12; i++) k.box(w - .25, .05, .3, i % 2 ? o.roof : o.tiles, x, h + .13, -.7 - i * .74, { b: .02, ol: 0, rx: .12 });
  k.box(w * .34, .82, .06, '#8fdcff', x - w * .22, .56, .01, { b: .02 }); k.box(w * .24, .98, .06, o.door || '#8a5226', x + w * .26, .49, .01, { b: .02 }); k.ball(.03, '#ffc61a', x + w * .2, .5, .06, { seg: 6 });
  const n = Math.max(4, Math.round(w / .5)); for (let i = 0; i < n; i++) k.box(w / n, .05, .8, i % 2 ? W : o.aw, x - w / 2 + (i + .5) * w / n, h - .02, .34, { rx: .42, b: .01, size: .2 });
  if (o.sign) S.sign(o.sign, x, h + .42, .1, Math.min(2.8, w * .7), o.aw);
}
const extras = {
  dish(k, x, y, z) { k.cyl(.02, .02, .4, INK, x, y + .2, z, { seg: 5 }); k.dome(.34, '#e3e7ee', x, y + .5, z, { rx: 2.2, sy: .5 }); },
  heater(k, x, y, z) { k.box(1.1, .05, .8, '#2f4270', x, y + .28, z, { rx: .5, b: .01 }); for (let i = 0; i < 5; i++) k.box(.03, .055, .8, '#6f8ad0', x - .44 + i * .22, y + .285, z, { rx: .5, ol: 0 }); k.cyl(.17, .17, 1.2, '#e3e7ee', x, y + .62, z - .42, { rz: Math.PI / 2 }); },
  laundry(k, x, y, z) { for (const a of [-1, 1]) k.cyl(.02, .02, .8, INK, x + a * 1.1, y + .4, z, { seg: 5 }); k.box(2.2, .015, .015, INK, x, y + .76, z); ['#ff5a4a', W, '#3b8cf0', '#ffc61a', '#36b06a'].forEach((c, i) => k.box(.32, .42, .02, c, x - .8 + i * .4, y + .55, z, { b: .01, rx: .1 })); },
};

export class Street {
  constructor(view) { this.v = view; this.o = new THREE.Group(); view.scene.add(this.o); this.mats = { ...view.mats, lit: toon({ vertexColors: true }, { rim: .35, gloss: .2 }) }; this.walkMat = toon({ map: null }, { rim: 0, gloss: 0 }); this.seaMat = toon({ map: null }, { rim: 0, gloss: 0 }); this.signs = []; this.movers = []; }
  sign(text, x, y, z, w, bg = '#e5341f', fg = '#fff') { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .2), new THREE.MeshBasicMaterial({ map: T.label(text, bg, fg, 640, 128), toneMapped: false })); m.position.set(x, y, z); m.rotation.x = -.6; this.o.add(m); this.signs.push(m); }
  mesh(fn, o = {}) { const k = new Kit({ ol: .02, min: .16, lo: true }); fn(k); const g = k.build(this.mats, { cast: false, receive: false, ...o }); return g; }
  clear() { this.o.traverse(m => { m.geometry?.dispose(); }); for (const s of this.signs) { s.material.map.dispose(); s.material.dispose(); } this.o.clear(); this.signs = []; this.movers = []; this.walkMat.map?.dispose(); this.walkMat.map = null; this.seaMat.map?.dispose(); this.seaMat.map = null; }

  build(place) {
    this.clear(); this.place = place; const P = this.P = PLACES[place] || PLACES.mahalle, k = new Kit({ ol: .016, min: .2, lo: true });
    const gt = T.ground(place); gt.repeat.set(17, 1.7); this.walkMat.map = gt; this.walkMat.needsUpdate = true; const walk = new THREE.Mesh(new THREE.PlaneGeometry(36, 3.6), this.walkMat); walk.rotation.x = -Math.PI / 2; walk.position.set(-2, 0, 1.8); walk.receiveShadow = true; this.o.add(walk);
    k.box(80, .04, 40, P.base, -2, -.06, -20.1, { ol: 0 });
    if (P.road) { k.box(80, .1, 7.2, P.road, -2, -.12, 7.3, { ol: 0 }); k.box(40, .12, .2, W, -2, -.02, 3.66, { b: .03, ol: 0 }); for (let i = 0; i < 14; i++) k.box(1.3, .012, .16, place === 'gece' ? '#ff4fc8' : W, -20 + i * 2.8, -.064, 7.2, { b: .003, ol: 0, glow: place === 'gece' }); for (let i = 0; i < 6; i++) k.box(.34, .012, 2.6, W, -3.75 + i * .62, -.064, 5.2, { b: .003, ol: 0 }); k.box(80, .06, 14, P.base, -2, -.06, 18, { ol: 0 }); }
    this.lamps = []; this[place](k); this.o.add(k.build(this.mats, { cast: false, receive: true })); this.glow(P);
    P.cars.forEach((type, i) => this.addCar(type, i));
  }
  // Gece yanan ışık havuzları: lambalar, kapı ve tabela
  glow(P) {
    const L = [...this.lamps.map(([x, z]) => [x, z, 3.6, 2.6]), [-2.2, 1.2, 3.4, 2.4], [1.4, 1.35, 6.4, 2.2]], pos = [], uv = [], col = [], ix = [], c = new THREE.Color();
    const quad = (pts, hue) => { const b = pos.length / 3; c.set(hue); pts.forEach((q, i) => { pos.push(...q); uv.push(i === 1 || i === 2 ? 1 : 0, i > 1 ? 1 : 0); col.push(c.r, c.g, c.b); }); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    L.forEach(([x, z, w, d], i) => quad([[x - w / 2, .02, z + d / 2], [x + w / 2, .02, z + d / 2], [x + w / 2, .02, z - d / 2], [x - w / 2, .02, z - d / 2]], i === L.length - 1 ? '#ff9a6a' : '#ffe2a0'));
    for (const [x, z] of this.lamps) quad([[x - .75, 1.8, z + .02], [x + .75, 1.8, z + .02], [x + .75, 3.2, z - .5], [x - .75, 3.2, z - .5]], '#fff0b8');
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix);
    this.glowMat ||= new THREE.MeshBasicMaterial({ map: T.soft(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); this.glowO = new THREE.Mesh(g, this.glowMat); this.glowO.renderOrder = 1; this.glowO.visible = false; this.o.add(this.glowO);
  }
  setNight(n) { this.glowO.visible = n > .03; this.glowMat.opacity = n * .62; }
  addCar(type, i) {
    const c = ['#ff5a4a', '#36b06a', '#a06bff', '#ff8a3d'][i % 4], o = this.mesh(k => vehicle(k, type, c)), dir = i % 2 ? -1 : 1; o.rotation.y = dir > 0 ? 0 : Math.PI;
    const sea = ['tekne', 'balon'].includes(type), z = sea ? 8.4 + i * 1.5 : type === 'ufo2' ? 9 : dir > 0 ? 5.3 : 8.7;
    this.o.add(o); this.movers.push({ o, type, dir, z, sea, sp: sea ? .5 + i * .16 : type === 'kizak' ? 3.4 : type === 'rover' ? 1.8 : 4 + (i * 1.3) % 2, x: -20 + ((i * 17) % 34), wait: i * 2 });
    o.position.set(-99, 0, z);
  }
  update(dt, t, g) {
    const busy = g.ev?.type === 'konvoy';
    for (const m of this.movers) {
      if (m.wait > 0) { m.wait -= dt; m.o.visible = false; continue; } if (busy && m.dir > 0 && !m.sea) { m.o.visible = false; continue; }
      m.x += m.dir * m.sp * dt; if (Math.abs(m.x + 2) > 21) { m.x = -2 - m.dir * 20.5; m.wait = m.sea ? 1 : 2 + Math.random() * 7; } m.o.visible = true;
      const y = m.sea ? -.16 + Math.sin(t * 1.7 + m.z) * .06 : m.type === 'ucan' || m.type === 'ufo2' ? Math.sin(t * 2 + m.z) * .12 : Math.abs(Math.sin(t * 9 + m.z)) * .018 - .07; m.o.position.set(m.x, y, m.z); if (m.sea) m.o.rotation.z = Math.sin(t * 1.4 + m.z) * .05;
    }
    if (this.seaMat.map) this.seaMat.map.offset.set(t * .012, Math.sin(t * .5) * .04);
    this.anim?.(t);
  }

  // ---------- semtler ----------
  mahalle(k) {
    house(this, k, 7.15, 5.2, { wall: '#ffd59a', roof: '#d9714a', tiles: '#c9603c', aw: '#3b8cf0', sign: 'BAKKAL' }); extras.dish(k, 5.6, 1.35, -1.2); extras.laundry(k, 7.4, 1.36, -5.4);
    house(this, k, -11.7, 5.6, { wall: '#bfe3c8', roof: '#c9603c', tiles: '#d9714a', aw: '#18a79b', sign: 'BERBER' }); extras.heater(k, -11.8, 1.36, -4); extras.dish(k, -9.6, 1.35, -1.4);
    house(this, k, 13.2, 5.6, { wall: '#ffb8a8', roof: '#8a7bb8', aw: '#e5341f', sign: 'FIRIN' }); house(this, k, -17.8, 5.6, { wall: '#ffe7b8', roof: '#b8643c', aw: '#8a5226', sign: 'KIRAATHANE' });
    // bakkalın kasaları
    for (const [x, c] of [[5.3, '#ff7a1f'], [6.05, '#36b06a'], [6.8, '#e5341f']]) { k.box(.66, .3, .5, '#c98a4b', x, .3, .75, { rx: .3, b: .02 }); for (let i = 0; i < 8; i++) k.ball(.085, c, x - .22 + (i % 4) * .145, .48 - (i > 3 ? .06 : 0), .66 + (i > 3 ? .17 : 0), { seg: 7, ol: 0 }); }
    tree(k, 4.9, 2.75); tree(k, -7.4, 2.8, 1.1); tree(k, -13.4, 2.8, .95); lamp(this, k, -5.1, 3.2); lamp(this, k, 8.4, 3.2); bench(k, 2.9, 2.95);
    // simit arabası
    k.g(-9.4, 0, 1.7, .25, () => { k.box(1.1, .5, .62, '#e5341f', 0, .62, 0, { b: .04 }); k.box(1.0, .42, .52, '#dff6ff', 0, 1.06, 0, { b: .03, ol: .012 }); k.box(1.14, .06, .66, '#ffc61a', 0, 1.3, 0, { b: .02 }); for (let i = 0; i < 6; i++) k.tor(.1, .035, '#d98a34', -.36 + (i % 3) * .36, .95 + (i > 2 ? .16 : 0), .2, { seg: 12, ol: 0 }); for (const a of [-1, 1]) k.cyl(.24, .24, .06, INK, a * .36, .24, .3, { rx: Math.PI / 2 }); k.cyl(.03, .03, 1.2, W, .5, 1.9, -.2, { seg: 6 }); k.cyl(.02, .8, .3, '#ffc61a', .3, 2.5, 0, { seg: 8 }); });
    flag(k, -7.2, -3.4, 2.7, .5); flag(k, 4.3, 8.3, 2.7, 1.6);
  }
  sahil(k) {
    k.box(80, .06, 3.4, '#ffe3a8', -2, -.06, 5.3, { ol: 0 }); k.box(80, .05, .5, '#ffffff', -2, -.07, 7.1, { ol: 0 });
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#35c5dd'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 6; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = (i * 83) % 256, b = (i * 57) % 256; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 18, b - 12, a + 36, b); x.quadraticCurveTo(a + 54, b - 12, a + 72, b); x.stroke(); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(20, 5); this.seaMat.map = map; this.seaMat.needsUpdate = true; const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 18), this.seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(-2, -.07, 16.2); this.o.add(sea);
    const o = { roof: '#ffffff', trim: '#3b8cf0', wall: '#ffffff' }; house(this, k, 7.15, 5.2, { ...o, aw: '#3b8cf0', door: '#3b8cf0', sign: 'BALIKÇI' }); house(this, k, -11.7, 5.6, { ...o, wall: '#fff0d2', aw: '#ff7fae', door: '#ff7fae', sign: 'DONDURMA' }); house(this, k, 13.2, 5.6, { ...o, aw: '#18a79b', sign: 'ÇAY BAHÇESİ' }); house(this, k, -17.8, 5.6, { ...o, aw: '#ffb12e', sign: 'PANSİYON' }); extras.heater(k, 7, 1.36, -4);
    const palm = (x, z, s, r) => { for (let i = 0; i < 6; i++) k.cyl(.09, .12, .42 * s, i % 2 ? '#c98a4b' : '#b5753a', x + Math.sin(r) * i * .07, (.2 + i * .4) * s, z, { rz: -r * .2, seg: 8 }); const X = x + Math.sin(r) * .42, Y = 2.5 * s; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.g(X, Y, z, a, () => { k.ball(.4, i % 2 ? '#4bb05e' : '#6fd06a', .42, -.02, 0, { sx: 1.25, sy: .12, sz: .38, rz: -.35, seg: 8 }); }); } for (const a of [0, 2, 4]) k.ball(.09, '#8a5226', X + Math.cos(a) * .12, Y - .1, z + Math.sin(a) * .12, { seg: 7 }); };
    palm(4.7, 2.8, 1, .5); palm(-7.2, 2.9, 1.15, -.5); palm(-13, 3, 1, .4); bench(k, 2.4, 3, '#ffffff'); lamp(this, k, -5.1, 3.25, '#ffffff');
    const umb = (x, z, c) => { k.cyl(.03, .03, 1.5, W, x, .75, z, { seg: 6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.g(x, 1.5, z, a, () => k.box(.62, .03, .42, i % 2 ? W : c, .36, -.09, 0, { rz: -.28, b: .01, size: .2 })); } k.ball(.05, c, x, 1.58, z, { seg: 6 }); k.box(1.4, .08, .5, c, x + .9, .22, z + .2, { b: .03 }); k.box(.5, .08, .5, c, x + .36, .36, z + .2, { b: .03, rz: -.7 }); }; umb(-1.4, 5.2, '#ff5a4a'); umb(3.4, 5.5, '#3b8cf0'); umb(-6.4, 5.4, '#ffc61a'); umb(8.4, 5.2, '#36b06a');
    k.ball(.2, '#ff5a4a', .9, .12, 4.8, { seg: 10 }); k.tor(.24, .09, W, -4, .06, 4.6, { rx: Math.PI / 2, seg: 14 });
    const gull = this.mesh(q => { q.ball(.16, W, 0, 0, 0, { sz: 1.6, seg: 8 }); for (const a of [-1, 1]) q.box(.5, .03, .2, '#e3e7ee', a * .32, .06, 0, { rz: a * .3, b: .01, size: .2 }); q.cyl(.001, .04, .1, '#ff9a2e', 0, 0, .3, { rx: Math.PI / 2, seg: 5 }); }), gulls = [0, 1, 2].map(i => { const m = i ? gull.clone() : gull; this.o.add(m); return m; });
    this.anim = t => { gulls.forEach((m, i) => { const a = t * .35 + i * 2.1; m.position.set(-1 + Math.cos(a) * (6 + i), 5 + Math.sin(t * .8 + i) * .5, 6 + Math.sin(a) * 3); m.rotation.y = -a; m.rotation.z = Math.sin(t * 5 + i) * .12; }); };
  }
  kis(k) {
    const o = { wall: '#b5753a', roof: '#ffffff', trim: '#ffffff', h: 1.35 }; house(this, k, 7.15, 5.2, { ...o, aw: '#e5341f', sign: 'SALEPÇİ' }); house(this, k, -11.7, 5.6, { ...o, wall: '#9a5f3a', aw: '#3b8cf0', sign: 'KIZAK KİRALA' }); house(this, k, 13.2, 5.6, { ...o, aw: '#36b06a', sign: 'SOBACI' }); house(this, k, -17.8, 5.6, { ...o, aw: '#ffb12e', sign: 'DAĞ EVİ' });
    for (const [x, z] of [[6, -2], [8.6, -5], [-10.4, -3], [-13, -6]]) { k.box(.5, .7, .5, '#c9603c', x, 1.7, z); k.box(.62, .14, .62, W, x, 2.08, z, { b: .05 }); k.ball(.6, W, x - 1.2, 1.4, z - .6, { sy: .3, seg: 10 }); }
    const pine = (x, z, s) => { k.cyl(.1, .12, .5 * s, '#8a5a34', x, .2 * s, z, { seg: 7 }); for (let i = 0; i < 3; i++) { k.cyl(.04, (.72 - i * .17) * s, .62 * s, '#3f9a6a', x, (.65 + i * .44) * s, z, { seg: 10 }); k.cyl(.02, (.5 - i * .13) * s, .34 * s, W, x, (.83 + i * .45) * s, z, { seg: 10, ol: 0 }); } k.ball(.09, '#ffc61a', x, 1.98 * s, z, { seg: 7, glow: 1 }); };
    pine(4.8, 2.7, 1.05); pine(-7.3, 2.8, 1.2); pine(-13.2, 2.8, 1); pine(9.6, 2.8, .9); lamp(this, k, -5.1, 3.2, '#3a4584'); bench(k, 9.2, 1.5);
    k.g(2.6, 0, 2.7, -.3, () => { k.ball(.42, W, 0, .36, 0, { seg: 14 }); k.ball(.3, W, 0, .92, 0, { seg: 12 }); k.ball(.22, W, 0, 1.32, 0, { seg: 12 }); k.cyl(.001, .05, .24, '#ff7a1f', 0, 1.32, .3, { rx: Math.PI / 2, seg: 6 }); for (const a of [-1, 1]) { k.ball(.03, INK, a * .08, 1.4, .2, { seg: 6 }); k.cyl(.02, .03, .5, '#8a5a34', a * .42, 1.02, 0, { rz: a * -1.1, seg: 5 }); } for (const y of [.8, .95]) k.ball(.03, INK, 0, y, .29, { seg: 6 }); k.tor(.21, .06, '#e5341f', 0, 1.12, 0, { rx: Math.PI / 2, seg: 14 }); k.cyl(.17, .17, .2, INK, 0, 1.62, 0); k.cyl(.27, .27, .03, INK, 0, 1.53, 0, { seg: 14 }); });
    for (let i = 0; i < 9; i++) k.ball(.5 + (i % 3) * .2, W, -14 + i * 2.9, 0, 3.75, { sy: .35, seg: 10, ol: 0 }); const L = ['#ff5a4a', '#ffc61a', '#4ab4ff', '#5dff9a']; for (let i = 0; i < 24; i++) k.ball(.06, L[i % 4], 4.7 + i * .21, 1.32 - Math.abs(Math.sin(i * .8)) * .12, .78, { glow: 1, seg: 6 }); for (let i = 0; i < 26; i++) k.ball(.06, L[i % 4], -14.4 + i * .21, 1.32 - Math.abs(Math.sin(i * .8)) * .12, .78, { glow: 1, seg: 6 }); this.anim = null;
  }
  gece(k) {
    const o = { trim: '#6a4fd0', roof: '#2f2a5e', h: 1.5 }; house(this, k, 7.15, 5.2, { ...o, wall: '#5a3f9a', aw: '#ff4fc8', sign: 'KARAOKE' }); house(this, k, -11.7, 5.6, { ...o, wall: '#3a4a9a', aw: '#18c7d0', sign: '7/24 ÇORBA' }); house(this, k, 13.2, 5.6, { ...o, wall: '#7a3f8a', aw: '#ffb12e', sign: 'RAMEN' }); house(this, k, -17.8, 5.6, { ...o, wall: '#3f3a80', aw: '#ff5a4a', sign: 'ROBOT TAMİR' });
    for (const [x, z, c] of [[5.4, -3, '#46d3ff'], [8.6, -6, '#ff4fc8'], [-10, -3, '#ffe14a'], [-13.4, -6, '#5dff9a']]) { k.box(.9, .5, .9, '#4a4590', x, 1.8, z, { b: .05 }); k.box(.94, .08, .94, c, x, 2.0, z, { glow: 1, b: .02 }); k.cyl(.03, .03, .9, '#4a4590', x + .2, 2.4, z, { seg: 5 }); k.ball(.07, '#ff3a5a', x + .2, 2.9, z, { glow: 1, seg: 7 }); }
    for (const [x0, x1, c] of [[4.55, 9.75, '#ff4fc8'], [-14.5, -8.9, '#46d3ff']]) { k.box(x1 - x0, .06, .06, c, (x0 + x1) / 2, 1.62, .06, { glow: 1, b: .02 }); for (const x of [x0 + .05, x1 - .05]) k.box(.06, 1.5, .06, c, x, .8, .06, { glow: 1, b: .02 }); }
    const holo = (x, z, c) => { k.cyl(.3, .36, .14, '#4a4590', x, .07, z); k.cyl(.24, .24, .04, c, x, .16, z, { glow: 1, seg: 16 }); for (let i = 0; i < 4; i++) k.tor(.5 - i * .1, .03, c, x, .7 + i * .34, z, { rx: Math.PI / 2, glow: 1, seg: 18 }); k.ball(.18, W, x, 1.9, z, { glow: 1, seg: 10 }); }; holo(4.8, 2.7, '#46d3ff'); holo(-7.3, 2.8, '#ff4fc8');
    const post = (x, c) => { k.box(.1, 2.6, .1, '#4a4590', x, 1.3, 3.2, { b: .02, size: .3 }); k.box(.12, 1.6, .12, c, x, 1.4, 3.2, { glow: 1, b: .03 }); k.box(.5, .12, .2, '#4a4590', x, 2.65, 3.1); }; post(-5.1, '#ffe14a'); post(9.4, '#5dff9a'); post(-13, '#ff4fc8'); bench(k, 2.7, 2.95, '#46d3ff');
    k.g(-9.4, 0, 1.7, .2, () => { k.box(1.2, .7, .7, '#ff4f7a', 0, .5, 0, { b: .06 }); k.box(1.3, .06, .8, W, 0, .9, 0, { b: .02 }); for (const x of [-.55, .55]) k.box(.05, .9, .05, INK, x, 1.35, -.3); for (let i = 0; i < 4; i++) k.box(.33, .05, .9, i % 2 ? W : '#ff4f7a', -.5 + i * .33, 1.85, 0, { b: .02, rx: .2 }); k.cyl(.16, .12, .14, W, -.2, 1.0, .1); k.ball(.13, '#ffe08a', -.2, 1.06, .1, { sy: .5, seg: 8 }); }); this.anim = null;
  }
  uzay(k) {
    const crater = (x, z, r) => { k.tor(r, r * .22, '#c8c2de', x, 0, z, { rx: Math.PI / 2, seg: 20 }); k.cyl(r * .9, r * .9, .02, '#8f88ad', x, 0, z, { seg: 18, ol: 0 }); }; crater(1.6, 6.4, 1); crater(-6, 7.6, 1.5); crater(6.8, 8.4, 1.2); crater(-11, 5.4, .8); crater(3.4, 11, 1.4); crater(-2, 10.4, .9); k.box(80, .05, 20, '#b0aac8', -2, -.07, 13.5, { ol: 0 });
    for (let i = 0; i < 16; i++) k.ball(.16 + (i % 4) * .08, i % 2 ? '#9d96ba' : '#c8c2de', -15 + (i * 5.3) % 27, .04, 4.4 + (i * 2.7) % 6, { sy: .7, seg: 7 });
    const dome = (x, r, c, s) => { k.cyl(r, r * 1.06, .5, '#e9edf3', x, .25, -2.6, { seg: 24 }); k.dome(r * .97, '#a8e4ff', x, .5, -2.6, { sy: .7 }); for (let i = 0; i < 6; i++) k.tor(r * .98, .045, W, x, .5, -2.6, { arc: Math.PI, ry: i * Math.PI / 6, seg: 20, size: .3 }); k.box(r * 1.5, .16, .3, c, x, .5, r - 2.62, { b: .05 }); k.box(.9, 1.1, .3, c, x, .55, r - 2.7, { b: .08 }); k.box(.6, .8, .32, '#5a5f7a', x, .5, r - 2.68, { b: .04, ol: 0 }); this.sign(s, x, 1.45, r - 2.5, 2.6, c); }; dome(7.3, 2.6, '#ff7a1f', 'OKSİJEN BAR'); dome(-11.7, 2.7, '#a06bff', 'ROKET TAMİR'); dome(13.6, 2.6, '#18a79b', 'MARS TOSTU');
    k.g(4.9, 0, 2.6, 0, () => { for (let i = 0; i < 3; i++) { const a = i * 2.09; k.box(.5, .5, .07, '#e5341f', Math.cos(a) * .34, .3, Math.sin(a) * .34, { ry: -a, b: .03 }); } k.cyl(.3, .3, 1.3, W, 0, .95, 0, { seg: 16 }); k.cyl(.02, .3, .7, '#e5341f', 0, 1.95, 0, { seg: 16 }); k.ball(.13, '#59c7ff', 0, 1.25, .25, { sz: .5, seg: 10 }); k.cyl(.2, .26, .16, '#5a5f7a', 0, .24, 0); });
    k.cyl(.03, .03, 2, '#e9edf3', -5.4, 1, 2.8, { seg: 6 }); k.box(1.0, .6, .03, '#e5341f', -4.9, 1.7, 2.8, { b: .01 }); k.cyl(.16, .16, .04, W, -5.0, 1.7, 2.82, { rx: Math.PI / 2, ol: 0 }); k.cyl(.13, .13, .045, '#e5341f', -4.955, 1.7, 2.823, { rx: Math.PI / 2, ol: 0 }); extras.dish(k, -7.4, 0, 2.6); k.dome(.9, '#e3e7ee', -7.4, 1.1, 2.6, { rx: 2.3, sy: .5 }); bench(k, 2.6, 3, '#e9edf3');
    const earth = this.mesh(q => { q.ball(2.4, '#3b9cf0', 0, 0, 0, { seg: 24, ol: .06 }); for (const [a, b, r] of [[.5, .4, .9], [-.8, .1, .8], [.3, -.8, .7], [1.6, .2, .8], [-2, -.4, .9], [2.9, .5, .8]]) q.ball(r, '#5fc46a', Math.sin(a) * Math.cos(b) * 1.75, Math.sin(b) * 1.75, Math.cos(a) * Math.cos(b) * 1.75, { seg: 10, ol: 0 }); for (const [a, b] of [[0, 1], [1.2, -.5], [-1.4, .7], [2.4, -.2]]) q.ball(.55, W, Math.sin(a) * Math.cos(b) * 2.1, Math.sin(b) * 2.1, Math.cos(a) * Math.cos(b) * 2.1, { sy: .4, seg: 8, ol: 0 }); }); earth.position.set(-7, 1.5, -21); this.o.add(earth); this.anim = t => { earth.rotation.y = t * .08; };
  }
}
