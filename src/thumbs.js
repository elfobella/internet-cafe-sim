// Mağaza ve arayüz simgeleri: hepsi oyunun kendi 3B modellerinden. Küçükler hazır dosyadır (npm run icons), konuşma portreleri o anda çizilir.
import * as THREE from 'three';
import { Kit } from './kit.js';
import * as M from './models.js';
import * as T from './textures.js';
import { person, cat } from './people.js';
import { Fx, FACE } from './fx.js';
import { Street, ufo, PLACES } from './street.js';
import { iconFile } from './icons.js';

const FILES = import.meta.glob('./icons/*.webp', { eager: true, query: '?url', import: 'default' });

const Y = '#ffc61a', RED = '#f0432e', INK = '#2b2330', W = '#fbf8f0', PARTS = ['cpu', 'gpu', 'ram', 'disk', 'cooler', 'monitor', 'keyboard', 'mouse', 'headset', 'chair'];
const coin = (k, x, y, z, o = {}) => { k.cyl(.12, .12, .035, Y, x, y, z, { seg: 18, ...o }); k.cyl(.085, .085, .042, '#ffe06a', x, y, z, { seg: 18, ol: 0, ...o }); };

const ICON = {
  coin(k) { k.cyl(.4, .4, .13, Y, 0, 0, 0, { rx: Math.PI / 2, seg: 26 }); k.cyl(.29, .29, .15, '#ffe06a', 0, 0, 0, { rx: Math.PI / 2, seg: 26, ol: 0 }); k.box(.07, .32, .04, '#c98a00', -.02, 0, .07, { b: .01, ol: 0 }); for (const y of [.03, .11]) k.box(.2, .04, .04, '#c98a00', .01, y, .07, { rz: .45, b: .01, ol: 0 }); k.box(.05, .16, .04, '#c98a00', .09, -.1, .07, { rz: -.6, b: .01, ol: 0 }); return { yaw: -.35, pitch: .08 }; },
  yildiz(k) { k.slab([...Array(10)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .23 : .5; return [Math.cos(a) * r, Math.sin(a) * r]; }), .2, Y, 0, 0, 0); for (const a of [-1, 1]) k.ball(.045, INK, a * .1, .06, .12, { sz: .5, seg: 8, ol: 0 }); k.tor(.1, .022, INK, 0, -.02, .11, { arc: Math.PI, rz: Math.PI, seg: 12, ol: 0 }); return { yaw: -.3, pitch: .08 }; },
  telefon(k) { M.telefon(k); k.g(0, .27, 0, 0, () => M.ahize(k), 1, 0, -.22); return { yaw: -.35, pitch: .3 }; },
  radyo(k) { k.box(.72, .44, .24, '#a06bff', 0, .22, 0, { b: .07 }); k.cyl(.14, .14, .04, W, -.17, .22, .12, { rx: Math.PI / 2, seg: 18 }); for (const r of [.1, .06, .025]) k.cyl(r, r, .05, INK, -.17, .22, .12 + (.1 - r) * .05, { rx: Math.PI / 2, seg: 14, ol: 0 }); k.box(.26, .1, .03, '#ffe9a0', .17, .31, .12, { b: .01 }); k.box(.02, .09, .04, RED, .2, .31, .13, { b: .005, ol: 0 }); for (const x of [.09, .25]) k.cyl(.04, .04, .05, Y, x, .15, .13, { rx: Math.PI / 2, seg: 12 }); k.cyl(.012, .012, .42, '#bcc6d8', .26, .6, -.04, { rz: -.35, seg: 6 }); k.ball(.03, RED, .335, .8, -.04, { seg: 7 }); return { yaw: -.35, pitch: .15 }; },
  palet(k) { k.ball(.46, '#e3a566', 0, 0, 0, { sx: 1.1, sz: .12, sy: .85, seg: 20 }); [[-.28, .1, RED], [-.12, .24, Y], [.1, .25, '#4fbf5a'], [.29, .12, '#3b8cf0'], [.3, -.1, '#ff6fb5']].forEach(([x, y, c]) => k.ball(.075, c, x, y, .055, { sz: .5, seg: 9 })); k.ball(.07, INK, -.1, -.16, .05, { sz: .3, seg: 9, ol: 0 }); k.g(.12, -.2, .16, 0, () => { k.cyl(.025, .02, .62, '#8a5226', 0, 0, 0, { seg: 7 }); k.cyl(.04, .03, .1, '#bcc6d8', 0, .33, 0, { seg: 9 }); k.cyl(.012, .045, .16, RED, 0, .45, 0, { seg: 8 }); }, 1, .2, -.9); return { yaw: -.3, pitch: .12 }; },
  davul(k) { k.cyl(.34, .34, .36, RED, 0, 0, 0, { rx: Math.PI / 2, seg: 22 }); k.cyl(.3, .3, .38, W, 0, 0, 0, { rx: Math.PI / 2, seg: 22, ol: 0 }); for (const z of [-.18, .18]) k.tor(.335, .03, Y, 0, 0, z, { seg: 24 }); for (let i = 0; i < 8; i++) { const a = i * .785; k.box(.02, .02, .36, Y, Math.cos(a) * .35, Math.sin(a) * .35, 0, { rz: a + .5, ol: 0 }); } k.cyl(.02, .03, .6, '#b97d45', .3, .28, .3, { rz: .8, rx: .3 }); k.ball(.055, '#e3a566', .07, .48, .38); return { yaw: -.55, pitch: .25 }; },
  fare(k) { M.fare(k); return { yaw: .6, pitch: .35 }; },
  sigorta(k) { k.box(.5, .7, .16, '#c5cbd9', 0, 0, 0, { b: .04 }); k.box(.38, .56, .06, '#e3e9f2', 0, 0, .08, { b: .02, ol: 0 }); k.box(.12, .22, .12, RED, 0, .08, .14, { b: .03 }); k.box(.05, .12, .05, W, 0, .13, .22, { b: .01 }); for (const x of [-.12, 0, .12]) k.ball(.03, x ? '#5dff9a' : Y, x, -.18, .12, { glow: 1, seg: 8 }); return { yaw: -.45, pitch: .2 }; },
  ufo(k) { ufo(k); return { yaw: .4, pitch: .32 }; },
  simsek(k) { k.slab([[.12, .56], [-.32, -.06], [-.05, -.06], [-.16, -.56], [.32, .12], [.05, .12], [.24, .56]].map(q => [q[0], q[1]]), .16, Y, 0, 0, 0); return { yaw: -.35, pitch: .1 }; },
  disko(k) { M.disko(k); return { yaw: .3, pitch: .1, clip: [-.48, .62] }; },
  para(k) { [[0, 0, 5], [.25, .06, 3], [.1, .25, 2]].forEach(([x, z, n], j) => { for (let i = 0; i < n; i++) coin(k, x + (i % 2) * .012 * (j + 1), i * .038, z); }); return { yaw: .3, pitch: .55 }; },
  kutu(k) { M.gift(k, true); return { yaw: .5, pitch: .4 }; },
  ay(k) { k.ball(.4, '#ffe9a0', 0, 0, 0, { seg: 22 }); for (const [x, y, r] of [[.12, .14, .08], [-.12, -.08, .1], [.16, -.16, .06]]) k.ball(r, '#f3cf6a', x, y, .33, { sz: .5, seg: 10, ol: 0 }); k.ball(.05, W, .46, .34, .1, { glow: 1, seg: 6 }); k.ball(.035, W, -.45, .3, .1, { glow: 1, seg: 6 }); return { yaw: 0, pitch: 0 }; },
  kasa(k) { k.box(.7, .36, .5, '#c98a4b', 0, .18, 0, { b: .03 }); k.box(.72, .06, .52, '#a56c36', 0, .1, 0, { b: .01, ol: 0 }); for (const [f, x, z] of [['kola', -.2, .1], ['enerji', 0, .12], ['cips', .2, .02], ['kahve', -.1, -.1], ['kola', .08, -.12]]) k.g(x, .33, z, x, () => M.food(k, f), 1.5); return { yaw: .5, pitch: .5 }; },
  dukkan(k) { k.box(1.1, .7, .7, '#ffd59a', 0, .35, 0, { b: .03 }); k.box(.32, .5, .05, '#8a5226', .28, .25, .36, { b: .02 }); k.box(.4, .3, .05, '#8fdcff', -.22, .36, .36, { b: .02 }); for (let i = 0; i < 6; i++) k.box(1.2 / 6, .04, .34, i % 2 ? W : RED, -.5 + i * .2, .68, .46, { rx: .45, b: .01, size: .2 }); k.box(1.0, .2, .08, Y, 0, .86, .3, { b: .03 }); return { yaw: .4, pitch: .25 }; },
  kupa(k) { k.box(.3, .1, .3, INK, 0, .05, 0, { b: .03 }); k.cyl(.04, .1, .18, Y, 0, .18, 0); k.cyl(.24, .1, .36, Y, 0, .44, 0, { seg: 20 }); for (const a of [-1, 1]) k.tor(.11, .028, Y, a * .24, .46, 0, { seg: 14 }); k.ball(.07, W, 0, .46, .19, { sz: .4, seg: 10 }); return { yaw: .3, pitch: .25 }; },
  hedef(k) { [[.4, W, .06], [.31, RED, .08], [.21, W, .1], [.11, RED, .12]].forEach(([r, c, d], i) => k.cyl(r, r, d, c, 0, 0, 0, { rx: Math.PI / 2, seg: 24, ol: i ? 0 : undefined })); k.cyl(.018, .018, .5, '#b97d45', .16, .16, .24, { rx: Math.PI / 2 - .6, ry: .7, seg: 6, size: .2 }); k.box(.12, .12, .02, Y, .3, .33, .42, { ry: .7, b: .005 }); return { yaw: -.3, pitch: .1 }; },
  market(k) { k.box(.62, .5, .3, RED, 0, .25, 0, { b: .06 }); k.tor(.15, .03, W, 0, .5, .08, { arc: Math.PI, seg: 14 }); k.cyl(.14, .14, .04, Y, 0, .25, .15, { rx: Math.PI / 2, seg: 18 }); return { yaw: .35, pitch: .2 }; },
  gardirop(k) { person(k, 110, 'player', 'korsan'); return { yaw: .35, pitch: .1, face: FACE.happy, clip: [.72, 1.5] }; },
  takvim(k) { k.box(.6, .6, .08, W, 0, 0, 0, { b: .03 }); k.box(.62, .16, .09, RED, 0, .23, 0, { b: .03 }); for (const x of [-.16, .16]) k.cyl(.025, .025, .14, INK, x, .32, 0); for (let i = 0; i < 9; i++) k.box(.1, .09, .03, i === 4 ? Y : '#cfd6e2', -.16 + (i % 3) * .16, .06 - (i / 3 | 0) * .13, .04, { b: .01, ol: 0 }); return { yaw: -.35, pitch: .15 }; },
};
const SKILL = {
  hiz(k) { for (const a of [-.12, .12]) k.g(a, 0, a * .6, .3, () => { k.box(.16, .05, .38, W, 0, .025, 0, { b: .02 }); k.box(.15, .13, .27, RED, 0, .11, -.05, { b: .05 }); k.box(.14, .08, .14, RED, 0, .08, .11, { b: .035 }); k.box(.155, .025, .14, W, 0, .13, .0, { b: .01, ol: 0 }); for (const s of [-1, 1]) k.box(.02, .1, .16, Y, s * .085, .14, -.12, { rx: .5, b: .008 }); }); return { yaw: .7, pitch: .35 }; },
  temizlik(k) { k.g(-.12, 0, 0, 0, () => M.mop(k), .8); k.cyl(.2, .15, .28, '#3b8cf0', .2, .14, .05, { seg: 16 }); k.cyl(.185, .185, .02, '#bfe9ff', .2, .275, .05, { seg: 16, ol: 0 }); for (const [x, y, z, r] of [[.14, .31, .08, .05], [.24, .32, .02, .06], [.22, .33, .12, .04]]) k.ball(r, W, x, y, z, { seg: 9 }); return { yaw: .4, pitch: .2, clip: [0, .62] }; },
  tamir(k) { k.box(.56, .26, .3, RED, 0, .14, 0, { b: .03 }); k.box(.58, .07, .32, '#c4281a', 0, .29, 0, { b: .02 }); k.tor(.11, .024, INK, 0, .33, 0, { arc: Math.PI, seg: 12 }); k.box(.1, .08, .03, Y, 0, .24, .155, { b: .01 }); k.g(.34, .24, .16, .3, () => { k.box(.06, .42, .04, '#bcc6d8', 0, 0, 0, { b: .015, rz: -.4 }); k.tor(.075, .03, '#bcc6d8', .1, .23, 0, { arc: 4.6, rz: 1.2, seg: 12 }); }); return { yaw: .45, pitch: .3 }; },
  dil(k) { M.food(k, 'cay'); for (let i = 0; i < 3; i++) k.cyl(.035, .035, .012, Y, -.1 + i * .003, .008 + i * .013, .06, { seg: 14 }); return { yaw: -.4, pitch: .45 }; },
  tepsi(k) { k.cyl(.26, .24, .025, '#bcc6d8', 0, 0, 0, { seg: 22 }); k.g(-.1, .012, .04, 0, () => M.food(k, 'cay'), 1.2); k.g(.1, .012, .08, .4, () => M.food(k, 'burger')); k.g(.03, .012, -.11, .4, () => M.food(k, 'kola'), 1.1); return { yaw: .4, pitch: .5 }; },
  miknatis(k) { k.tor(.24, .085, RED, 0, 0, 0, { arc: Math.PI, rz: Math.PI, seg: 20 }); for (const a of [-1, 1]) { k.box(.17, .16, .17, RED, a * .24, .07, 0, { b: .03 }); k.box(.18, .12, .18, W, a * .24, .2, 0, { b: .03 }); } coin(k, -.02, .36, 0, { rx: 1.2 }); coin(k, .24, .42, 0, { rx: 1.5, rz: .4 }); return { yaw: .35, pitch: .1 }; },
};
const DECOR = {
  bitki: k => M.plant(k, 0), cop: k => M.bin(k), sebil: k => M.sebil(k), atari: k => M.arcade(k), kupa: k => M.trophy(k), akvaryum: k => M.aquarium(k),
  tv(k) { k.box(1.7, 1, .09, INK, 0, 0, 0, { b: .04 }); k.screen(1.56, .87, 0, 0, .05); },
  poster(k) { k.box(.9, 1.2, .04, RED, 0, 0, 0, { b: .02 }); k.tor(.25, .045, Y, 0, .12, .03, { seg: 22, ol: 0 }); k.box(.05, .74, .03, Y, 0, .12, .02, { ol: 0 }); k.box(.74, .05, .03, Y, 0, .12, .02, { ol: 0 }); k.box(.6, .12, .03, W, 0, -.44, .02, { ol: 0 }); },
  neon(k) { k.box(1.1, .72, .05, INK, 0, 0, -.06, { b: .04 }); k.tor(.24, .035, '#ff5a28', -.2, 0, 0, { glow: 1, seg: 28 }); k.box(.05, .5, .05, Y, .16, 0, 0, { glow: 1 }); for (const y of [-.22, 0, .22]) k.box(.24, .05, .05, Y, .28, y, 0, { glow: 1 }); },
};

export const ICON_NAMES = Object.keys(ICON);
export class Thumbs {
  constructor(view) { this.v = view; this.map = new Map(); }
  // S verilmezse küçük simge. Dosyası yoksa o anda çizilir.
  get(key, S) { return (!S && FILES['./icons/' + iconFile(key)]) || this.live(key, S); }
  // Dosyalar boş zamanda önbelleğe alınır ki sayfalar ve baloncuklar anında dolsun
  preload() { const q = Object.values(FILES), next = () => { const u = q.shift(); if (!u) return; const i = new Image(); i.onload = i.onerror = next; i.src = u; }; for (let i = 0; i < 4; i++) next(); }
  // Modeli kur, bakış açısını döndür
  model(k, key) {
    const [kind, id, mood] = key.split(':'), t = +id; let v = { yaw: -.6, pitch: .42 };
    if (kind === 'cat') { cat(k); return { yaw: .5, pitch: .18 }; }
    if (kind === 'icon') return ICON[id](k); if (kind === 'skill') return SKILL[id](k); if (kind === 'gift') { M.giftM[id](k); return { yaw: id === 'zeynep' || id === 'elif' ? .3 : .45, pitch: .2 }; }
    if (kind === 'hat') { person(k, 110, 'player', id); return { yaw: .4, pitch: .12, face: FACE.happy, clip: [.74, 1.62] }; }
    if (kind === 'ride') { if (id === 'yok') return SKILL.hiz(k); M.rideM[id](k); return { yaw: .9, pitch: .35 }; }
    if (kind === 'person') { person(k, 110, id); return { yaw: .38, pitch: .1, face: FACE[mood] ?? { hirsiz: -1, uzayli: -1, anne: FACE.angry, rakip: FACE.smirk, dayi: FACE.money, unlu: FACE.laugh, hacker: FACE.mask, espor: FACE.focus, oyuncu: FACE.smirk, memur: FACE.bored, cocuk: FACE.laugh, zeynep: FACE.laugh, melike: FACE.smirk, deniz: FACE.normal, elif: FACE.love, nuri: FACE.smirk, gizli: FACE.smirk, turist: FACE.laugh }[id] ?? FACE.happy, clip: [.62, 1.46] }; }
    if (M.PART_MODEL[kind]) { M.PART_MODEL[kind](k, t); return { ...v, ...{ cpu: { pitch: .95 }, disk: { pitch: .85 }, keyboard: { pitch: .8 }, mouse: { pitch: .8 }, chair: { yaw: Math.PI - .6 }, gpu: { yaw: -.45, pitch: .3 }, ram: { yaw: -.45, pitch: .3 }, cooler: { pitch: .35 }, monitor: { yaw: -.4, pitch: .2 } }[kind] }; }
    if (kind === 'food') { M.food(k, id); return v; } if (kind === 'equip') { M.equipM[id](k); return { yaw: -Math.PI / 2 + .5, pitch: id === 'izgara' ? .5 : .3, clip: id === 'izgara' ? [0, .3] : 0 }; } if (kind === 'desk') { M.desk(k, id); return { yaw: .5, pitch: .4 }; }
    if (kind === 'decor') { DECOR[id](k); return { yaw: -.5, pitch: .22 }; } if (kind === 'pc') { M.station(k, Object.fromEntries(PARTS.map(p => [p, t])), ['eski', 'eski', 'beyaz', 'karbon', 'led'][t]); return { yaw: .45, pitch: .5 }; }
    if (kind === 'light') {
      if (id === 'floresan') { k.box(1.3, .08, .2, '#d8deea', 0, .06, 0, { b: .02 }); k.box(1.24, .07, .08, '#ffffff', 0, 0, 0, { glow: 1 }); return { yaw: -.5, pitch: -.35 }; }
      if (id === 'sicak') { k.cyl(.012, .012, .3, INK, 0, .24, 0); k.cyl(.05, .2, .18, RED, 0, 0, 0, { open: 1 }); k.dome(.052, RED, 0, .09, 0); k.ball(.08, '#ffdf9a', 0, -.07, 0, { glow: 1 }); return { yaw: .3, pitch: .06 }; }
      if (id === 'serit') { for (let i = 0; i < 3; i++) k.tor(.32 - i * .09, .028, '#ffb45a', 0, 0, 0, { glow: 1, seg: 30 }); k.cyl(.06, .06, .05, W, 0, 0, 0, { rx: Math.PI / 2 }); return { yaw: .3, pitch: .3 }; }
      for (let i = 0; i < 3; i++) { k.box(1, .06, .06, '#fff', 0, 0, -.33 + i * .33, { rgb: 1 }); k.box(.06, .06, 1, '#fff', -.33 + i * .33, 0, 0, { rgb: 1 }); } return { yaw: .5, pitch: .7 };
    }
    if (kind === 'infra') {
      if (id === 'net') { M.modem(k, 2); return { yaw: -Math.PI / 2 + .5, pitch: .3 }; } if (id === 'ac') { M.acWall(k); return { yaw: .4, pitch: -.05 }; } if (id === 'guvenlik') { M.camera(k); return { yaw: .6, pitch: .1 }; } if (id === 'robot') { M.robot(k, 1); return { yaw: .5, pitch: .6 }; }
      k.box(.9, .5, .5, Y, 0, .35, 0, { b: .05 }); for (const z of [-.24, .24]) k.box(1, .07, .07, INK, 0, .66, z); for (const a of [-.47, .47]) for (const z of [-.24, .24]) k.box(.06, .7, .06, INK, a, .33, z); k.box(.3, .24, .03, '#57536c', -.2, .38, .25); k.cyl(.11, .11, .05, '#bcc6d8', .22, .38, .26, { rx: Math.PI / 2 }); return { yaw: .45, pitch: .3 };
    }
    if (kind === 'place') { // semtin gerçek bir köşesi
      const s = Object.assign(Object.create(Street.prototype), { o: new THREE.Group(), signs: [], movers: [], seaMat: new THREE.MeshBasicMaterial(), mats: this.v.mats, sign() {}, mesh: () => new THREE.Group() }), ground = { mahalle: '#efd9b8', sahil: '#ffe3a8', kis: '#ffffff', gece: '#3a3a70', uzay: '#b9b3cc' }[id];
      s[id](k); k.box(5.4, .3, 3.4, ground, 6.6, -.14, 1.9, { b: .1 }); return { yaw: -.25, pitch: .42, box: [4.6, 9, 0, 2.6, -.4, 3.4] };
    }
    k.box(.4, .4, .4, Y, 0, 0, 0); return v;
  }
  live(key, S = 160) {
    const name = S === 160 ? key : key + '@'; if (this.map.has(name)) return this.map.get(name); const [kind, id] = key.split(':');
    if (this.v.lo) { this.v.lowRes(false); const u = this.live(key, S); this.v.lowRes(true); return u; } S = Math.min(S, this.v.r.domElement.width, this.v.r.domElement.height);
    if (kind === 'floor' || kind === 'wall') { const u = T.swatch(kind, id); this.map.set(key, u); return u; }
    const v = this.v, r = v.r, box = new THREE.Box3(), size = new THREE.Vector3(), ctr = new THREE.Vector3(); let k = new Kit(), o = this.model(k, key), rad = 1;
    const p = k.b, all = Object.values(p).flatMap(b => b.pos.length ? [b.pos] : []); // ilk kurulum yalnızca ölçü almak için
    if (o.box) box.set(new THREE.Vector3(o.box[0], o.box[2], o.box[4]), new THREE.Vector3(o.box[1], o.box[3], o.box[5]));
    else for (const a of all) for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; if (o.clip && (y < o.clip[0] || y > o.clip[1])) continue; box.expandByPoint(size.set(a[i], y, a[i + 2])); }
    box.getCenter(ctr); rad = box.getSize(size).length() / 2 || 1; if (o.clip && kind !== 'icon') rad *= .92;
    k = new Kit({ ol: rad * .021, min: rad * .09 }); o = this.model(k, key);
    const sc = this.sc ||= (() => { const s = new THREE.Scene(), d = new THREE.DirectionalLight('#fff4de', 1.5); d.position.set(-1.6, 3.2, 4.4); s.add(d, new THREE.HemisphereLight('#ffffff', '#dccdf2', 2.25)); return s; })();
    const g = k.build(v.mats, { cast: false, receive: false }), scr = g.children.find(m => m.name === 'scr'); if (scr) v.setUV(scr.geometry, () => id === 'tv' ? 5 : [2, 3, 4, 6, 7][+id] ?? 9, 0); sc.add(g);
    let face; if (o.face >= 0) { face = this.fc ||= Fx.face(); face.set(o.face); sc.add(face.mesh); }
    const cam = this.cam ||= new THREE.PerspectiveCamera(24, 1, .01, 80), d = rad / Math.sin(12 * Math.PI / 180) * .98, c = Math.cos(o.pitch); cam.position.set(ctr.x + Math.sin(o.yaw) * c * d, ctr.y + Math.sin(o.pitch) * d, ctr.z + Math.cos(o.yaw) * c * d); cam.lookAt(ctr);
    const pr = r.getPixelRatio(), sh = r.shadowMap.enabled; r.shadowMap.enabled = false; r.setClearColor(0, 0); r.setViewport(0, 0, S / pr, S / pr); r.setScissor(0, 0, S / pr, S / pr); r.setScissorTest(true); r.clear(); r.render(sc, cam); r.shadowMap.enabled = sh;
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); if (kind === 'place') { const sky = PLACES[id].sky, q = x.createLinearGradient(0, 0, 0, S); q.addColorStop(0, sky[0]); q.addColorStop(1, PLACES[id].base); x.fillStyle = q; x.fillRect(0, 0, S, S); } x.drawImage(r.domElement, 0, r.domElement.height - S, S, S, 0, 0, S, S); const url = cv.toDataURL('image/png');
    r.setScissorTest(false); r.setViewport(0, 0, v.w, v.h); sc.remove(g); if (face) sc.remove(face.mesh); g.traverse(m => m.geometry?.dispose()); this.map.set(name, url); return url;
  }
}
