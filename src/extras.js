// Sahnenin sürprizleri: çalan telefon, hatıra rafı, oyuncunun posteri, takvim süsleri ve Çılgın Saat çeşitleri.
import * as THREE from 'three';
import { Kit } from './kit.js';
import * as M from './models.js';
import * as T from './textures.js';
import { decodeArt, drawArt } from './art.js';
import { STAGES, X_MAX } from './data.js';
import { FRIENDS, SEASONS } from './story.js';
import { PHONE } from './util.js';

const W = '#fbf8f0', INK = '#2b2330', YEL = '#ffc61a', O = new THREE.Object3D(), C = new THREE.Color(), lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
// Çılgın Saat renkleri: yerdeki ışıklar ve odanın rengi
const SPOT = { disko: i => [i / 26 * 3 % 1, 1, .55], kafa: i => [i / 26 * 5 % 1, 1, .5], halay: i => [[0, .12, .04][i % 3], 1, .55], uzay: i => [.56 + (i % 5) * .07, 1, .46], retro: i => [i % 2 ? .38 : .88, 1, .55], kopuk: i => [i % 2 ? .53 : .9, 1, .52] };
const HUE = { disko: t => t * .35 % 1, kafa: t => t * .22 % 1, halay: t => .04 + Math.sin(t * 7) * .04, uzay: t => .68 + Math.sin(t * .8) * .08, retro: t => Math.floor(t * 2) % 2 ? .4 : .86, kopuk: t => .7 + Math.sin(t * 1.4) * .2 };
export const SHELF = { z: -4.5, y: [1.12, 1.62] };

export class Extras {
  constructor(v) {
    this.v = v; this.g = v.g; this.o = new THREE.Group(); v.scene.add(this.o); this.tel = v.mk(M.telefon); this.ahi = v.mk(M.ahize); this.tel.visible = this.ahi.visible = true; this.mas = {}; this.bulbs = []; this.boomT = 0;
    const c = document.createElement('canvas'); c.width = 192; c.height = 256; this.artT = new THREE.CanvasTexture(c); this.artT.colorSpace = THREE.SRGBColorSpace; this.artT.anisotropy = 4; this.art();
    const k = new Kit(); k.ball(1, '#ffffff', 0, 0, 0, { seg: 10, ol: 0 }); this.foam = new THREE.InstancedMesh(k.geo('lit'), v.mats.lit, 110); this.foam.frustumCulled = false; this.foam.visible = false; v.scene.add(this.foam);
    this.fm = [...Array(110)].map((_, i) => [rnd(-4.4, 4.4), rnd(-5.4, 3.4), rnd(.12, .42), i * 1.7]);
  }

  // ---------- oyuncunun posteri ----------
  art() {
    const s = this.g.s, c = this.artT.image, x = c.getContext('2d'); x.textAlign = 'center';
    if (s.art) drawArt(x, decodeArt(s.art), 0, 0, 192, 256);
    else { x.fillStyle = '#fff8ec'; x.fillRect(0, 0, 192, 256); x.strokeStyle = '#d9c7a4'; x.lineWidth = 6; x.setLineDash([14, 10]); x.strokeRect(14, 14, 164, 228); x.setLineDash([]); x.fillStyle = '#f0432e'; x.font = '400 92px "Paytone One",sans-serif'; x.fillText('?', 96, 122); x.fillStyle = INK; x.font = '400 27px "Paytone One",sans-serif'; x.fillText('Posterini', 96, 172); x.fillText('buraya çiz', 96, 204); }
    this.artT.needsUpdate = true; T.idleCell(this.v.atlas, s.art ? c : null); this.v.scrDirty = true;
  }

  // ---------- dükkâna eklenenler: süsler değişince yeniden kurulur ----------
  build() {
    const v = this.v, g = this.g, s = g.s, st = STAGES[s.stage], X = st.xMin, Z = st.zMin, L = -Z, WD = X_MAX - X; v.clear(this.o); this.bulbs = [];
    const k = new Kit({ lo: true, ol: .013, min: .08 }), S = SEASONS[g.season];
    // hatıra rafı: her müdavimin hikâyesi bitince bir köşesi dolar
    const got = Object.keys(FRIENDS).filter(id => g.perk(id));
    if (got.length) {
      for (const y of SHELF.y) { k.box(.34, .05, 1.36, '#b5753a', X_MAX - .19, y - .025, SHELF.z, { b: .015 }); for (const z of [-.5, .5]) k.box(.24, .05, .05, '#8f5c36', X_MAX - .15, y - .08, SHELF.z + z, { b: .012 }); }
      Object.keys(FRIENDS).forEach((id, i) => { if (got.includes(id)) k.g(X_MAX - .2, SHELF.y[i / 3 | 0], SHELF.z + .44 - (i % 3) * .44, -.75, () => M.giftM[id](k), id === 'zeynep' || id === 'elif' ? .78 : .95); });
    }
    if (s.art) k.g(-4.0, 0, 1.2, .16, () => { for (const r of [-1, 1]) k.box(.86, 1.16, .05, '#a5693a', 0, .56, r * .13, { rx: r * -.2, b: .02 }); });
    if (S) this.season(k, S, X, Z);
    this.o.add(k.build(v.mats, { cast: false }));
    if (s.art) { const m = v.plane(.74, .99, this.artT, -4.0 + Math.sin(.16) * .165, .58, 1.2 + Math.cos(.16) * .165, -.2, .16, { keep: 1 }); this.o.add(m); }
    if (S) { this.signT?.dispose(); this.signT = T.label(S.sign, S.bg, '#ffffff', 640, 128); const m = v.plane(1.9, .38, this.signT, 2.6, 1.35, -.16, -.62, 0, { keep: 1 }); this.o.add(m); }
    if (g.season === 'ulusal') this.o.add(v.plane(.96, .64, this.flagT ||= T.bayrak(), -.8, 2.2, .3, -.25, .1, { keep: 1 }));
    // çerçeve sol duvarda, ön tarafta: duvar gizlenince o da gizlenir
    const f = new Kit({ ol: .016, min: .06 }), x = 3.35 - L / 2; f.box(1.26, 1.62, .06, YEL, x, 1.42, .03, { b: .025 }); f.box(1.12, 1.48, .07, W, x, 1.42, .03, { b: .015, ol: 0 }); for (const a of [-1, 1]) for (const b of [-1, 1]) f.ball(.06, '#ff8a1f', x + a * .6, 1.42 + b * .78, .06, { seg: 7 });
    v.wLeft.full.add(f.build(v.mats, { cast: false, receive: false }), v.plane(1.05, 1.4, this.artT, x, 1.42, .07, 0, 0, { keep: 1 }));
    if (S) this.garland(S, X, Z, L, WD);
  }
  get frame() { const st = STAGES[this.g.s.stage]; return { x: st.xMin + .1, y: 1.42, z: -3.35 }; }

  // ---------- takvim ----------
  season(k, S, X, Z) {
    const id = this.g.season, along = (z, x0, x1, y, dip) => { // odanın iki duvarı arasında sarkan ip
      const n = Math.round((x1 - x0) / .42); let p = null; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), q = y - Math.sin(u * Math.PI) * dip; if (p) { const dx = x - p[0], dy = q - p[1]; k.box(Math.hypot(dx, dy) + .02, .014, .014, INK, (x + p[0]) / 2, (q + p[1]) / 2, z, { rz: Math.atan2(dy, dx), ol: 0 }); } p = [x, q]; if (i && i < n) this.hang(k, S, i, x, q, z); }
    };
    for (const z of [-2.3, -5.4, -8.6, -11.9]) if (z > Z + .4) along(z, X + .05, X_MAX - .05, 2.62, .34);
    along(.32, -1.45, 3.95, 1.75, .22); for (const x of [-1.45, 3.95]) { k.cyl(.035, .045, 1.8, W, x, .9, .32, { seg: 7, size: .11 }); k.ball(.07, YEL, x, 1.84, .32, { seg: 8 }); }
    k.g(2.6, 1.35, -.16, 0, () => k.box(2.0, .46, .06, W, 0, 0, -.04, { b: .03 }), 1, -.62);
    if (id === 'yilbasi') { k.g(-5.1, 0, 1.0, 0, () => M.cam(k), 1.35); k.g(1.5, 1.05, -1.02, 0, () => M.cam(k), .4); k.g(1.55, .56, -.6, 0, () => M.celenk(k), 1.15); }
    if (id === 'bayram') { k.g(1.46, 1.055, -1.0, 0, () => M.sekerlik(k), 1.25); k.g(4.7, .5, 1.1, .3, () => { k.box(.9, .06, .6, W, 0, 0, 0, { b: .02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.05, .5, .05, '#8f5c36', a * .38, -.25, b * .22); M.sekerlik(k); }, 1.3); }
    if (id === 'sevgili') for (const [x, z, y, c, r] of [[-3.1, .3, 2.5, '#ff4f7a', .1], [-2.95, .35, 2.85, '#ff9ac0', -.12], [-1.35, .3, 2.6, '#ff4f7a', -.1], [-1.5, .36, 2.92, W, .14], [4.4, .8, 1.9, '#ff4f7a', 0], [4.65, .9, 2.2, '#ff9ac0', .15]]) k.g(x, y, z, 0, () => M.balon(k, c), 1.25, 0, r);
    if (id === 'ulusal') { k.cyl(.03, .035, 2.75, W, -1.33, 1.37, .28, { seg: 7, size: .11 }); k.ball(.06, YEL, -1.33, 2.78, .28, { seg: 8 }); }
  }
  hang(k, S, i, x, y, z) { // ipe asılan: ampul, kalp ya da flama
    const c = S.cols[i % S.cols.length], id = this.g.season; this.bulbs.push([x, y - .08, z]);
    if (id === 'yilbasi') { k.cyl(.02, .02, .05, INK, x, y - .03, z, { seg: 5, ol: 0 }); k.ball(.062, c, x, y - .1, z, { glow: 1, sy: 1.25, seg: 7 }); }
    else if (id === 'sevgili') { for (const a of [-1, 1]) k.ball(.055, c, x + a * .04, y - .07, z, { sz: .5, seg: 7, ol: 0 }); k.box(.088, .088, .05, c, x, y - .105, z, { rz: .785, b: .015, ol: 0 }); }
    else k.slab([[-.12, 0], [0, -.26], [.12, 0]], .02, c, x, y - .01, z, { ol: .012 });
  }
  garland(S, X, Z, L, WD) { // duvarların üst kenarı boyunca
    for (const [w, len] of [[this.v.wBack, WD], [this.v.wLeft, L], [this.v.wRight, L]]) { const k = new Kit({ lo: true, ol: .012, min: .1 }), n = Math.round(len / .5), keep = this.bulbs.length; for (let i = 0; i < n; i++) this.hang(k, S, i, -len / 2 + (i + .5) * len / n, 2.32 - Math.abs(Math.sin(i * .785)) * .07, .07); this.bulbs.length = keep; w.full.add(k.build(this.v.mats, { cast: false, receive: false })); }
  }

  // ---------- her kare ----------
  update(dt) {
    const g = this.g, t = this.v.t, fx = this.v.fx, p = g.phone, r = p && p.t % 2.3 < 1.25 ? 1 : 0; this.tel.position.set(PHONE.x, 1.055, PHONE.z); this.tel.rotation.set(0, -.35, r * Math.sin(t * 60) * .07); this.tel.scale.setScalar(1.15);
    this.ahi.visible = !(g.dialog?.kind === 'telefon' || g.dialog?.kind === 'radyo'); this.ahi.position.set(PHONE.x, 1.27 + r * Math.abs(Math.sin(t * 34)) * .09, PHONE.z); this.ahi.rotation.set(0, -.35, r * Math.sin(t * 47) * .3); this.ahi.scale.setScalar(1.15); if (r && Math.random() < dt * 5) fx.burst('note', PHONE.x, 1.6, PHONE.z, 1, { w: .25 });
    if (g.season && this.bulbs.length && Math.random() < dt * 7) { const b = this.bulbs[(Math.random() * this.bulbs.length) | 0]; fx.burst('spark', b[0], b[1], b[2], 1, { v: .1, up: .1 }); }
    // havai fişek: yılbaşı ve millî bayram akşamları, kapı kapanınca
    if (g.phase === 'closing' && (g.season === 'yilbasi' || g.season === 'ulusal') && (this.boomT -= dt) <= 0) { this.boomT = rnd(.35, .8); const S = SEASONS[g.season], x = clamp(this.v.rig.x + rnd(-3, 3), -7, 5), y = rnd(2.6, 4.4), z = rnd(.8, 2.4); fx.burst('fire', x, y, z, 26, { col: S.cols[(Math.random() * S.cols.length) | 0] }); fx.burst('spark', x, y, z, 6); this.v.boom?.(); }
  }
  // Çılgın Saat sahnesi. dk: 0..1 açılma miktarı
  fever(dt) {
    const g = this.g, v = this.v, t = v.t, on = g.fever > 0, dk = v.dk, id = g.feverKind, show = dk > .02, R = v.rig, cx = clamp(R.x, STAGES[g.s.stage].xMin + 2, 2), cz = Math.min(-3, R.z - .6); v.spots.visible = show; v.lowRes(on && id === 'retro');
    v.disco.visible = show && (id === 'disko' || id === 'kafa'); for (const [k, m] of Object.entries(this.mas)) m.visible = show && k === id; this.foam.visible = show && id === 'kopuk'; if (!show) { this.kind = null; return; }
    if (this.kind !== id) { this.kind = id; for (let i = 0; i < 26; i++) v.spots.setColorAt(i, C.setHSL(...SPOT[id](i))); v.spots.instanceColor.needsUpdate = true; if (M.feverM[id]) this.mas[id] ||= v.mk(M.feverM[id]); if (this.mas[id]) this.mas[id].visible = true; }
    const y = lerp(6.5, 2.75, dk), m = this.mas[id] || v.disco; m.position.set(cx, y, cz); m.rotation.set(0, t * 1.5, 0); m.scale.setScalar(1);
    if (id === 'halay') { const b = Math.max(0, Math.sin(t * 14)); m.rotation.set(Math.sin(t * 7) * .12, .35 + Math.sin(t * 3.5) * .4, 0); m.scale.setScalar(1.05 + b * .1); if (on && b > .97 && Math.random() < .5) fx2(v, 'note', cx, y, cz); }
    if (id === 'uzay') { m.rotation.set(.3, t * .5, .25); if (on && Math.random() < dt * 14) v.fx.burst('spark', cx + rnd(-5, 5), rnd(.3, 2.6), cz + rnd(-6, 5), 1, { up: .3 }); }
    if (id === 'retro') { const q = Math.floor(t * 4); m.position.x = cx + [0, .5, 1, .5, 0, -.5, -1, -.5][q % 8]; m.position.y = y + (q % 2 ? .12 : 0); m.rotation.y = 0; m.rotation.x = -.35; }
    if (id === 'kopuk') {
      m.position.set(cx + Math.cos(t * .6) * 1.7, lerp(-1, .62, dk) + Math.sin(t * 3) * .07, cz + .6 + Math.sin(t * .6) * 1.9); m.rotation.set(0, -t * .6, Math.sin(t * 2.4) * .1); m.scale.setScalar(1.25);
      this.fm.forEach((f, i) => { const X = clamp(cx + f[0], STAGES[g.s.stage].xMin + .3, X_MAX - .3), q = f[2] * dk * (1 + Math.sin(t * 2 + f[3]) * .12); O.position.set(X, q * .35, Math.min(-.5, cz + f[1])); O.rotation.set(0, 0, 0); O.scale.set(q, q * .8, q); O.updateMatrix(); this.foam.setMatrixAt(i, O.matrix); }); this.foam.instanceMatrix.needsUpdate = true;
      if (on && Math.random() < dt * 16) v.fx.burst('bubble', cx + rnd(-4, 4), rnd(.2, 1), cz + rnd(-5, 4), 1);
    } else if (on && Math.random() < dt * 9 && id !== 'uzay') v.fx.burst('confetti', cx + rnd(-3, 3), 3, cz + rnd(-3.5, 3.5), 1, { up: .1 });
    v.spots.material.opacity = .7 * dk; v.spots.material.color.setScalar(.85 * dk); v.spots.count = 26; const w = id === 'retro' ? Math.floor(t * 3) / 3 : t;
    for (let i = 0; i < 26; i++) { const a = i * 2.4 + w * (i % 2 ? .7 : -.55), r = .8 + (i * .77) % 4.4; O.position.set(cx + Math.cos(a) * r, .034, cz + Math.sin(a) * r * 1.25); O.rotation.set(0, 0, 0); O.scale.setScalar(.9 + (i % 4) * .28); O.updateMatrix(); v.spots.setMatrixAt(i, O.matrix); } v.spots.instanceMatrix.needsUpdate = true;
  }
  hue(t) { return (HUE[this.g.feverKind] || HUE.disko)(t); }
}
const fx2 = (v, k, x, y, z) => v.fx.burst(k, x, y, z + .4, 2, { w: .4 });
