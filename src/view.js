// Three.js sahnesi: oyun durumunu okur, ekrana çizer.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Kit, makeMats } from './kit.js';
import * as M from './models.js';
import * as T from './textures.js';
import { DESKS, STAGES, X_MAX, GAMES, DECOR } from './data.js';
import { SERVE, FUSE, MODEM, STATION } from './game.js';

const lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * Math.max(0, dt)));
const V = new THREE.Vector3(), O = new THREE.Object3D(), C1 = new THREE.Color(), C2 = new THREE.Color();
const PLACE = { // süs konumları
  sebil: [.3, -2.5, Math.PI / 2], atari: [.36, -1.05, Math.PI / 2], // x: sol duvardan uzaklık
};

export class View {
  constructor(canvas, game) {
    this.g = game; this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .98; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2); r.setPixelRatio(this.dpr);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1, .5, 90);
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(new RoomEnvironment(), .04).texture; this.scene.environment = this.env; this.scene.environmentIntensity = .3;
    this.mats = makeMats(); this.atlas = T.screenAtlas(); this.mats.scr.map = this.atlas;
    this.out = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 }); this.outMats = { ...this.mats, lit: this.out };
    this.hemi = new THREE.HemisphereLight('#fff6e6', '#8a7a68', 1.0); this.sun = new THREE.DirectionalLight('#fff1d8', 2.3);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); const c = this.sun.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 34; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.rig = { x: 0, z: -3, yaw: .24, pitch: .92, dist: 17.5, tYaw: .24, tDist: 17.5, off: 0, tOff: 0, focus: null };
    this.chars = new Map(); this.geoCache = new Map(); this.t = 0; this.frame = 0; this.thumbs = new Map();
    this.signT = T.signTex(game.s.name); this.neonT = T.signTex(game.s.name, true); this.postT = T.posters();
    this.shell = new THREE.Group(); this.street = new THREE.Group(); this.decor = new THREE.Group(); this.pcs = new THREE.Group(); this.scene.add(this.shell, this.street, this.decor, this.pcs);
    this.buildStreet(); this.buildDirt(); this.buildMarks(); this.rebuildAll(); this.resize();
  }
  clear(g) { g.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); g.clear(); }
  rebuildAll() { this.buildShell(); this.buildDecor(); this.buildPCs(); }
  plane(w, h, map, x, y, z, rx = 0, ry = 0, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.lit ? new THREE.MeshStandardMaterial({ map, roughness: .8 }) : new THREE.MeshBasicMaterial({ map, transparent: !!o.tr, toneMapped: false, depthWrite: !o.tr })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.userData.own = !o.keep; return m; }

  // ---------- dükkân kabuğu ----------
  buildShell() {
    this.clear(this.shell); const s = this.g.s, st = STAGES[s.stage], W = X_MAX - st.xMin, L = -st.zMin, H = 2.7;
    const ft = T.surface('floor', s.looks.floor); const f = new THREE.PlaneGeometry(W, L); const uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W / 2, uv.getY(i) * L / 2);
    const rough = { mermer: .18, neon: .3, hali: .95, lamine: .45 }[s.looks.floor] ?? .6;
    this.floorMat?.dispose(); this.floorMat = new THREE.MeshStandardMaterial({ map: ft, roughness: rough, envMapIntensity: rough < .4 ? 1.6 : 1 });
    if (s.looks.floor === 'neon') { this.floorMat.emissiveMap = ft; this.floorMat.emissive.set('#fff'); this.floorMat.emissiveIntensity = .75; }
    const fm = new THREE.Mesh(f, this.floorMat); fm.rotation.x = -Math.PI / 2; fm.position.set((X_MAX + st.xMin) / 2, .012, -L / 2); fm.receiveShadow = true; this.shell.add(fm);
    const wt = T.surface('wall', s.looks.wall); this.wallMat?.dispose(); this.wallMat = new THREE.MeshStandardMaterial({ map: wt, roughness: .85, side: THREE.FrontSide }); if (s.looks.wall === 'devre') { this.wallMat.emissiveMap = wt; this.wallMat.emissive.set('#fff'); this.wallMat.emissiveIntensity = .7; }
    this.walls = [];
    const wall = (len, x, z, ry, nx, nz) => { // tam boy + kesik boy
      const full = new THREE.Group(), g = new THREE.PlaneGeometry(len, H), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * len / 2.7);
      const m = new THREE.Mesh(g, this.wallMat); m.position.y = H / 2; m.receiveShadow = true; full.add(m);
      const k = new Kit(); k.box(len + .3, .08, .16, '#3a3f49', 0, H + .03, -.08, { b: .01 }); k.box(len + .3, H, .12, '#6f6a60', 0, H / 2, -.085, { b: .004 }); k.box(len, .1, .03, '#4a4037', 0, .05, .012, { b: .006 }); if (s.looks.light === 'serit') k.box(len - .1, .035, .03, '#ffb45a', 0, H - .06, .02, { glow: 1, b: .004 }); if (s.looks.light === 'rgb') { k.box(len - .1, .04, .03, '#fff', 0, H - .06, .02, { rgb: 1, b: .004 }); k.box(len - .1, .02, .02, '#fff', 0, .12, .02, { rgb: 1, b: .004 }); }
      full.add(k.build(this.mats, { cast: false }));
      const lk = new Kit(); lk.box(len + .3, .34, .14, '#4a4037', 0, .17, -.075, { b: .01 }); lk.box(len + .3, .03, .16, '#ffc61a', 0, .35, -.075, { b: .006 }); const low = lk.build(this.mats, { cast: false });
      const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; o.add(full, low); this.shell.add(o); const w = { full, low, nx, nz, g: full }; this.walls.push(w); return w;
    };
    const cx = (X_MAX + st.xMin) / 2; const back = this.wBack = wall(W, cx, st.zMin, 0, 0, 1); const left = this.wLeft = wall(L, st.xMin, -L / 2, Math.PI / 2, 1, 0); const right = this.wRight = wall(L, X_MAX, -L / 2, -Math.PI / 2, -1, 0);
    // ön cephe: alçak vitrin + tabela
    const k = new Kit(), a = st.xMin, seg = (x0, x1) => { const w = x1 - x0, c = (x0 + x1) / 2; k.box(w, .5, .16, '#a8322a', c, .25, 0, { b: .015 }); k.box(w, .04, .2, '#f3f2ee', c, .52, 0, { b: .01 }); };
    seg(a - .1, -2.85); seg(-1.55, X_MAX + .1); for (const x of [-2.85, -1.55]) k.box(.09, 2.15, .14, '#f3f2ee', x, 1.07, 0, { b: .015 }); k.box(1.39, .09, .14, '#f3f2ee', -2.2, 2.12, 0, { b: .015 });
    k.box(1.1, .02, .7, '#4a4f59', -2.2, .02, .5, { b: .008 }); for (let i = 0; i < 5; i++) k.box(1.0, .008, .03, '#6b717c', -2.2, .034, .26 + i * .12, { b: .002 });
    k.g(-2.78, 1.05, .32, 0, () => { k.box(.035, 2, .55, '#f3f2ee', 0, 0, 0, { b: .012 }); k.box(.04, 1.6, .4, '#a9dcee', 0, .05, 0, { b: .005 }); k.cyl(.012, .012, .3, '#aeb6bf', .05, 0, .2, { seg: 6 }); });
    k.g(1.35, .78, .2, 0, () => k.box(4.7, .86, .1, '#7a1408', 0, 0, -.06, { b: .02 }), 1, -.62); for (const x of [-.6, 3.3]) k.box(.05, .7, .05, '#3a3f49', x, .35, .2); k.box(.9, .24, .06, '#0f8d3e', -2.2, 1.95, .09, { b: .02 });
    this.shell.add(k.build(this.mats)); const sg = this.plane(4.6, .8, this.signT, 1.35, .78 + .006, .206, -.62, 0, { keep: 1 }); this.shell.add(sg);
    const ac = this.plane(.8, .19, this.openT ||= T.label('AÇIK', '#0f8d3e', '#fff', 512, 128), -2.2, 1.95, .125, 0, 0, { keep: 1 }); this.shell.add(ac);
    this.buildLots(s.stage);
    this.wallProps();
  }
  buildLots(stage) {
    const k = new Kit(), lot = (x0, x1, z0, z1) => { k.box(x1 - x0, .02, z1 - z0, '#8f887c', (x0 + x1) / 2, 0, (z0 + z1) / 2, { b: .002 }); for (const [w, d, x, z] of [[x1 - x0, .14, (x0 + x1) / 2, z0], [.14, z1 - z0, x0, (z0 + z1) / 2]]) k.box(w, .34, d, '#6b655a', x, .17, z); };
    const crate = (x, z, s2, r) => k.g(x, 0, z, r, () => { k.box(s2, s2, s2, '#b98544', 0, s2 / 2, 0, { b: .015 }); for (const y of [.12, .88]) k.box(s2 + .02, s2 * .14, s2 + .02, '#96682f', 0, s2 * y, 0, { b: .008 }); });
    const sign = (x, z, t) => { for (const a of [-.7, .7]) k.box(.06, 1.2, .06, '#6b4428', x + a, .6, z); this.shell.add(this.plane(1.9, .6, T.label(t), x, 1.15, z + .05, -.45)); };
    if (stage < 1) { lot(-4, 4, -14, -9.8); crate(-2.8, -12.6, .8, .2); crate(-1.8, -13, .6, .6); crate(-2.7, -12.6, .0001, 0); k.g(-2.7, .8, -12.7, .5, () => k.box(.5, .4, .5, '#c9975a', 0, .2, 0)); crate(2.7, -12.8, .7, -.3); sign(.4, -12, 'DEPO'); }
    if (stage < 2) { lot(-8.6, -4.2, -14, 0); crate(-7.6, -10, .7, .4); crate(-6.8, -10.6, .55, .1); crate(-5.4, -4.2, .6, .8); k.box(4.4, .5, .16, '#77705f', -6.4, .25, 0); sign(-6.4, -3.2, 'KİRALIK'); for (let i = 0; i < 4; i++) k.box(.5, .02, .5, '#a39b8c', -7.6 + (i * 1.3) % 3.2, .015, -6 - i * 1.4, { ry: i }); }
    const m = k.build(this.outMats, { cast: false }); this.shell.add(m);
  }
  wallProps() { // duvara asılanlar: duvar gizlenince birlikte gizlenir
    const s = this.g.s, st = STAGES[s.stage], W = X_MAX - st.xMin, L = -st.zMin; const has = d => s.decor.includes(d);
    if (has('poster')) { const add = (w, x, i) => { const m = this.plane(.9, 1.2, null, x, 1.62, .03, 0, 0, { keep: 1 }); m.material.map = this.postT; m.material.toneMapped = true; const u = m.geometry.attributes.uv; for (let j = 0; j < 4; j++) u.setX(j, (u.getX(j) + i) / 4); w.full.add(m); }; add(this.wLeft, L / 2 - 4.6, 0); add(this.wLeft, L / 2 - 6.4, 1); add(this.wLeft, L / 2 - 8.3, 3); add(this.wBack, -W / 2 + .8, 2); if (!has('neon')) add(this.wBack, W / 2 - .8, 1); }
    if (has('neon')) { const w = Math.min(5, W - 2); const m = this.plane(w, w / 4, this.neonT, 0, 1.85, .05, 0, 0, { keep: 1, tr: 1 }); m.material.blending = THREE.NormalBlending; this.wBack.full.add(m); }
    if (has('tv')) { const k = new Kit(); k.box(1.7, 1.0, .07, '#1d1f24', 0, 1.75, .05, { b: .02 }); k.tag = 'tv'; k.screen(1.6, .9, 0, 1.75, .092); const o = k.build(this.mats); this.wLeft.full.add(o); o.position.x = L / 2 - 2.4; const g = o.children.find(m => m.name === 'scr').geometry; this.setUV(g, () => GAMES.futbol.cell, 0); this.tvGeo = g; } else this.tvGeo = null;
    if (s.infra.ac >= 1) { const k = new Kit(); k.g(-W / 2 + (has('poster') ? 2.4 : 1.4), 2.25, .12, 0, () => M.acWall(k)); this.wBack.full.add(k.build(this.mats)); }
    if (s.infra.guvenlik >= 1) { const k = new Kit(); k.g(W / 2 - .3, 2.4, .15, -.6, () => M.camera(k)); this.wBack.full.add(k.build(this.mats)); }
  }

  // ---------- sokak ----------
  buildStreet() {
    const k = new Kit(); const gt = T.ground(); gt.repeat.set(20, 2); this.walkMat = new THREE.MeshStandardMaterial({ map: gt, roughness: .9 });
    const walk = new THREE.Mesh(new THREE.PlaneGeometry(40, 4), this.walkMat); walk.rotation.x = -Math.PI / 2; walk.position.set(-2, -.005, 1.6); walk.receiveShadow = true; this.street.add(walk);
    k.box(70, .04, 60, '#6f6b63', -2, -.06, -14, { b: .01 }); k.box(60, .1, 9, '#4a4c52', -2, -.12, 8.1, { b: .01 }); k.box(40, .12, .16, '#d5d0c4', -2, -.02, 3.62, { b: .02 }); for (let i = 0; i < 14; i++) k.box(1.2, .012, .14, '#e9e4d2', -20 + i * 2.8, -.064, 7.6, { b: .003 }); for (let i = 0; i < 6; i++) k.box(.34, .012, 2.6, '#e9e4d2', -5.2 + i * .62, -.064, 5.2, { b: .003 });
    // komşu dükkânlar (kesik)
    const shop = (x, w, c, aw, t) => { k.box(w, 1.05, 13.8, c, x, .52, -7, { b: .03 }); k.box(w - .3, .03, 13.5, '#4a453d', x, 1.05, -7); k.box(w * .8, .62, .05, '#8fc3d6', x, .52, .02, { b: .01 }); const n = Math.round(w / .45); for (let i = 0; i < n; i++) k.box(w / n, .04, .75, i % 2 ? '#f3f2ee' : aw, x - w / 2 + (i + .5) * w / n, 1.02, .3, { rx: .42, b: .006 }); const p = this.plane(Math.min(3.2, w * .7), .5, T.label(t, aw, '#fff', 640, 104), x, 1.32, .1, -.5); this.street.add(p); };
    shop(7.2, 5.6, '#c9a06a', '#2d5fa8', 'BAKKAL'); shop(-11.6, 5.4, '#a9b39a', '#0d7a72', 'BERBER'); shop(13.4, 6, '#b88a7a', '#c8372a', 'FIRIN'); shop(-17.6, 6, '#c4b59a', '#a86f1c', 'KIRAATHANE');
    k.box(40, 1, .5, '#8a8172', -2, .5, -15.2);
    // ağaç, lamba, bank, araba, bisiklet, kedi
    const tree = (x, z, r) => { k.box(.8, .1, .8, '#8a8172', x, .03, z); k.box(.62, .1, .62, '#4a3020', x, .05, z); k.cyl(.06, .09, 1.1, '#6b4428', x, .55, z, { seg: 7 }); for (const [a, b, c, s] of [[0, 1.45, 0, .55], [.3, 1.2, .15, .4], [-.3, 1.25, -.1, .42], [.05, 1.8, -.05, .38]]) k.ball(s * r, ['#4f9a48', '#5fae52', '#458c42'][Math.round(s * 10) % 3], x + a, b, z + c, { seg: 8, sy: .85 }); };
    tree(5.6, 2.8, 1); tree(-6.6, 2.8, 1.1); tree(-13, 2.8, .9);
    for (const x of [-4.5, 9]) { k.cyl(.04, .06, 2.9, '#2c2f36', x, 1.45, 3.1, { seg: 8 }); k.box(.06, .05, .7, '#2c2f36', x, 2.88, 2.8); k.box(.16, .06, .34, '#ffe9b0', x, 2.84, 2.5, { glow: 1, b: .02 }); }
    k.g(3.2, 0, 2.6, 0, () => { k.box(1.5, .05, .4, '#a8713f', 0, .42, 0); k.box(1.5, .28, .05, '#a8713f', 0, .7, .2, { rx: .15 }); for (const x of [-.6, .6]) k.box(.06, .42, .36, '#2c2f36', x, .21, 0); });
    const car = (x, z, ry, c) => k.g(x, -.07, z, ry, () => { k.box(3.5, .5, 1.5, c, 0, .5, 0, { b: .14 }); k.box(1.9, .5, 1.32, c, -.1, .95, 0, { b: .2 }); k.box(1.94, .3, 1.2, '#2b3a45', -.1, .95, 0, { b: .1 }); k.box(1.5, .3, 1.35, '#2b3a45', -.1, .95, 0, { b: .08 }); for (const a of [-1.1, 1.1]) for (const b of [-.7, .7]) { k.cyl(.3, .3, .2, '#1d1f24', a, .3, b, { rx: Math.PI / 2 }); k.cyl(.16, .16, .22, '#aeb6bf', a, .3, b, { rx: Math.PI / 2, seg: 10 }); } for (const b of [-.5, .5]) { k.box(.05, .13, .28, '#fff2c0', 1.74, .56, b, { glow: 1, i: .9 }); k.box(.05, .1, .26, '#d9241c', -1.74, .58, b); } k.box(.05, .1, .9, '#c9ced4', 1.75, .36, 0); });
    car(6.4, 5, 0, '#e9e4d8'); car(-9.5, 5, Math.PI, '#c8372a'); car(1, 9.6, 0, '#2d78d0');
    k.g(.55, 0, 1.35, .8, () => { const c = '#e0913a'; k.ball(.12, c, 0, .14, -.02, { sz: 1.35, sy: 1 }); k.ball(.085, c, 0, .29, .1); k.ball(.05, '#f7ead6', 0, .16, .11); for (const a of [-1, 1]) { k.cyl(.001, .028, .05, c, a * .045, .37, .1, { seg: 4 }); k.ball(.012, '#1d1f24', a * .032, .3, .178, { seg: 5 }); k.ball(.03, '#f7ead6', a * .05, .03, .12, { seg: 6 }); } k.ball(.01, '#e06a6a', 0, .28, .187, { seg: 5 }); k.cap(.024, .22, c, .12, .05, -.16, { rx: 1.5, ry: .7, }); });
    const m = k.build(this.outMats, { cast: true }); this.street.add(m);
    const g = new THREE.BufferGeometry(), n = 260, p = new Float32Array(n * 6); this.rainN = n; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#cfe6f2', transparent: true, opacity: .5 })); this.rain.frustumCulled = false; this.rain.visible = false; this.rs = [...Array(n)].map(() => [Math.random() * 26 - 15, Math.random() * 7, Math.random() * 6 + .3]); this.scene.add(this.rain);
  }

  // ---------- mutfak, tezgâh, süsler ----------
  buildDecor() {
    this.clear(this.decor); const k = new Kit(), s = this.g.s, st = STAGES[s.stage], has = d => s.decor.includes(d);
    M.counter(k, s.level >= 6 ? 1 : 0); M.kitchenShelf(k); const E = M.equipM, on = e => s.equip.includes(e);
    k.g(3.68, .94, -1.85, 0, () => E.semaver(k)); if (on('dolap')) k.g(3.68, 0, -.56, 0, () => E.dolap(k)); if (on('tost')) k.g(3.68, .94, -1.3, 0, () => E.tost(k)); if (on('kahve')) k.g(3.68, .94, -2.28, 0, () => E.kahve(k)); if (on('izgara')) k.g(3.7, .94, -2.76, 0, () => E.izgara(k));
    k.g(3.86, 1.5, -3.2, 0, () => { k.box(.3, .03, .5, '#8a5a34', 0, -.02, 0); M.modem(k, s.infra.net); }); k.g(3.93, 1.5, -3.75, 0, () => M.fuse(k));
    if (has('bitki')) [[3.6, -9.2 < st.zMin ? st.zMin + .4 : st.zMin + .4], [st.xMin + .4, st.zMin + .4], [st.xMin + .4, -.45], [-.95, -.4]].forEach(([x, z], i) => k.g(x, 0, z, i, () => M.plant(k, i), 1.1));
    if (has('cop')) for (const [x, z] of [[-1.15, -.5], [-.2, st.zMin + .3], [3.7, -4.6]]) k.g(x + (has('bitki') && x === -1.15 ? .6 : 0), 0, z, 0, () => M.bin(k));
    if (has('sebil')) k.g(...[st.xMin + PLACE.sebil[0], 0, PLACE.sebil[1], PLACE.sebil[2]], () => M.sebil(k)); if (has('atari')) k.g(st.xMin + PLACE.atari[0], 0, PLACE.atari[1], PLACE.atari[2], () => M.arcade(k));
    if (has('kupa')) k.g(.7, 0, st.zMin + .2, 0, () => M.trophy(k), .92); if (has('akvaryum')) k.g(-1.0, 0, st.zMin + .28, 0, () => M.aquarium(k), .8);
    if (s.infra.ac === 0) k.g(3.55, 0, -5.4, -1.1, () => M.ac(k, 0)); if (s.infra.ac === 2) k.g(3.72, 0, -5.3, -Math.PI / 2, () => M.ac(k, 2)); if (s.infra.guvenlik === 2) k.g(-2.2, 0, -.4, 0, () => M.gate(k));
    if (s.looks.light === 'sicak') for (const z of [-2, -5.4, -8.6, -11.8]) if (z > st.zMin) for (const x of [-2.4, 2.1, -7]) if (x > st.xMin) { k.cyl(.006, .006, .5, '#1d1f24', x, 2.85, z, { seg: 5 }); k.cyl(.05, .17, .14, '#c8372a', x, 2.56, z, { open: 1 }); k.ball(.06, '#ffdf9a', x, 2.5, z, { glow: 1, seg: 8 }); }
    if (s.looks.light === 'floresan') for (const z of [-3, -7.4, -11.6]) if (z > st.zMin) { k.box(1.3, .04, .12, '#d5d9dd', -.2, 2.76, z); k.box(1.24, .03, .05, '#eafff4', -.2, 2.735, z, { glow: 1 }); }
    if (s.looks.light === 'rgb') { const w = X_MAX - st.xMin; k.box(w - .1, .02, .03, '#fff', (X_MAX + st.xMin) / 2, .025, -.12, { rgb: 1, b: .004 }); for (const x of [st.xMin + .06, X_MAX - .06]) k.box(.03, .02, -st.zMin - .1, '#fff', x, .025, st.zMin / 2, { rgb: 1, b: .004 }); }
    this.decor.add(k.build(this.mats)); this.lampTint = { floresan: ['#f1fff2', 2.0], sicak: ['#ffe3b5', 2.35], serit: ['#ffeed2', 2.45], rgb: ['#f4f0ff', 2.5] }[s.looks.light];
  }

  // ---------- bilgisayarlar ----------
  buildPCs() {
    this.clear(this.pcs); const k = new Kit(); k.lo = true; const s = this.g.s; for (const p of s.pcs) { const d = DESKS[p.slot]; k.g(d.x, 0, d.z, 0, () => M.station(k, p.parts, s.looks.desk, p.slot)); }
    const free = this.g.freeSlots(); for (const d of free) { for (const [w, l, x, z] of [[1.3, .035, 0, -.3], [1.3, .035, 0, .9], [.035, 1.2, -.63, .3], [.035, 1.2, .63, .3]]) k.box(w, .006, l, '#ffc61a', d.x + x, .018, d.z + z, { b: .001 }); k.box(.3, .006, .07, '#ffc61a', d.x, .018, d.z + .3, { b: .001 }); k.box(.07, .006, .3, '#ffc61a', d.x, .018, d.z + .3, { b: .001 }); }
    const o = k.build(this.mats); this.pcs.add(o); this.scrGeo = o.children.find(m => m.name === 'scr')?.geometry; this.scrDirty = true;
  }
  cellOf(slot) { const g = this.g, pc = g.pcAt(slot); if (!pc || !g.power) return T.CELL.off; if (pc.fault) return { virus: T.CELL.virus, isi: T.CELL.isi }[pc.fault] ?? T.CELL.bad; const u = g.userOf(pc); if (u?.state === 'play') return g.online || ['blok', 'soygun', 'neon'].includes(u.game) ? GAMES[u.game].cell : T.CELL.nonet; return T.CELL.idle; }
  setUV(geo, cell, frame) { const { uv, tag } = geo.userData, a = geo.attributes.uv; for (let i = 0; i < tag.length; i++) { const [u, v] = T.atlasUV(cell(tag[i]), frame, uv[i * 2], uv[i * 2 + 1]); a.setXY(i, u, v); } a.needsUpdate = true; }

  // ---------- kir ----------
  buildDirt() { this.dirtI = {}; for (const kind of Object.keys(M.dirtM)) { const k = new Kit(); M.dirtM[kind](k); const m = new THREE.InstancedMesh(k.geo('lit'), this.mats.lit, 40); m.count = 0; m.receiveShadow = true; m.frustumCulled = false; this.dirtI[kind] = m; this.scene.add(m); } }
  syncDirt() { const n = {}; for (const d of this.g.dirt) { const m = this.dirtI[d.kind], i = n[d.kind] = (n[d.kind] ?? -1) + 1; const a = d.born === undefined ? (d.born = this.t) : d.born, s = Math.min(1, (this.t - a) * 4 + .2); O.position.set(d.x, d.kind === 'desk' ? 0 : .016, d.z); O.rotation.set(0, d.kind === 'desk' ? 0 : d.ry, 0); O.scale.setScalar(d.kind === 'desk' ? 1 : s * 1.25); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } for (const [k, m] of Object.entries(this.dirtI)) { m.count = (n[k] ?? -1) + 1; m.instanceMatrix.needsUpdate = true; } }

  // ---------- işaretler ----------
  buildMarks() {
    this.ring = new THREE.InstancedMesh(new THREE.RingGeometry(.3, .38, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc61a', transparent: true, opacity: .95, depthWrite: false }), 12); this.ring.count = 0; this.ring.frustumCulled = false; this.ring.renderOrder = 2; this.scene.add(this.ring);
    const k = new Kit(); k.cyl(.0001, .2, .34, '#ffc61a', 0, 0, 0, { rx: Math.PI, seg: 4, glow: 1 }); k.box(.12, .26, .12, '#ffc61a', 0, .28, 0, { glow: 1, ry: .785 }); this.arrow = k.build(this.mats, { cast: false }); this.arrow.visible = false; this.scene.add(this.arrow);
    const [c, x] = [document.createElement('canvas')].map(c => { c.width = c.height = 64; return [c, c.getContext('2d')]; })[0]; const g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(.75, .75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }), 60); this.blob.count = 0; this.blob.frustumCulled = false; this.blob.renderOrder = 1; this.scene.add(this.blob);
  }

  // ---------- karakterler ----------
  personGeo(type, seed) {
    const key = type + seed; if (this.geoCache.has(key)) return this.geoCache.get(key);
    const k = new Kit(), put = k.put; k.lo = true; k.put = function (t, c, x, y, z, o = {}, s) { return put.call(this, t, c, x, y, z, { ...o, glow: 0, rgb: 0 }, s); }; M.person(k, seed * 97 + 13, type);
    const g = k.geo('lit'), b = k.b.lit.bone, si = new Uint16Array(b.length * 4), sw = new Float32Array(b.length * 4); b.forEach((v, i) => { si[i * 4] = v; sw[i * 4] = 1; });
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); this.geoCache.set(key, g); return g;
  }
  makeChar(type, seed) {
    const m = new THREE.SkinnedMesh(this.personGeo(type, seed), this.mats.lit), bones = M.BONES.map(([n]) => { const b = new THREE.Bone(); b.name = n; b.rotation.order = 'YXZ'; return b; });
    M.BONES.forEach(([, p, x, y], i) => { const q = p < 0 ? [0, 0] : [M.BONES[p][2], M.BONES[p][3]]; bones[i].position.set(x - q[0], y - q[1], 0); if (p >= 0) bones[p].add(bones[i]); });
    const root = new THREE.Group(); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones), new THREE.Matrix4()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .8, 0), 1.3); m.castShadow = true; m.receiveShadow = true; root.add(m); root.userData.keep = 1;
    const B = Object.fromEntries(M.BONES.map(([n], i) => [n, bones[i]])); this.scene.add(root); return { root, m, B, ph: Math.random() * 6, props: {}, ry: 0, hop: 0 };
  }
  prop(ch, name) { if (ch.props[name]) return ch.props[name]; const k = new Kit(); if (name === 'mop') M.mop(k); else if (name === 'loot') { k.box(.3, .3, .24, '#8a7a5a', 0, 0, 0, { b: .1 }); k.cyl(.03, .07, .12, '#8a7a5a', 0, .18, 0); } else { M.tray(k); k.g(0, .01, 0, 0, () => M.food(k, name)); } const o = k.build(this.mats); this.scene.remove(o); ch.root.add(o); ch.props[name] = o; return o; }
  pose(ch, a, dt) {
    const B = ch.B, an = a.anim, run = an === 'run', walk = an === 'walk' || run || an === 'carry', carry = !!a.carry; ch.ph += dt * (walk ? (run ? 15 : (a.role ? 11 : 8.4)) : 1);
    const s = Math.sin(ch.ph), c = Math.cos(ch.ph), T0 = { hipY: 0, hipRx: 0, spRx: 0, spRy: 0, hdRx: 0, hdRy: 0, ua: [0, 0], uz: [-.08, .08], fa: [-.15, -.15], th: [0, 0], sh: [0, 0] }, P = T0;
    if (walk) { const k = run ? 1 : .62; P.th = [s * k, -s * k]; P.sh = [Math.max(0, -c) * k * 1.5 + .05, Math.max(0, c) * k * 1.5 + .05]; P.ua = [-s * k * .9, s * k * .9]; P.fa = run ? [-1.4, -1.4] : [-.35, -.35]; P.hipY = Math.abs(c) * .035 - .02; P.spRx = run ? .25 : .06; P.spRy = s * .08; }
    if (carry) { P.ua = [-.55, -.55]; P.fa = [-1.0, -1.0]; }
    if (an === 'idle') { P.spRx = Math.sin(this.t * 1.7 + ch.ph) * .015; P.hdRy = Math.sin(this.t * .6 + a.id) * .35; if (a.state === 'queue' && a.patience < .45) { P.ua = [-.5, -.5]; P.fa = [-1.7, -1.7]; P.uz = [.25, -.25]; P.hdRx = -.05; P.th = [0, 0]; } }
    if (an === 'sit') { const j = Math.sin(this.t * 13 + a.id * 3), hit = Math.sin(this.t * .9 + a.id) > .93; P.hipY = -.18; P.th = [-1.48, -1.48]; P.sh = [1.45, 1.45]; P.ua = [-.72, -.66]; P.fa = [-.82 + j * .05, -.86 - j * .04]; P.uz = [.12, .02]; P.spRx = .1 + Math.sin(this.t * .7 + a.id) * .04; P.hdRy = Math.sin(this.t * .8 + a.id * 2) * .12; P.hdRx = .02; if (a.pc?.fault) { P.ua = [-2.6, -2.6]; P.fa = [-1.2 + Math.sin(this.t * 9) * .2, -1.2 - Math.sin(this.t * 9) * .2]; P.uz = [.2, -.2]; P.hdRx = -.2; } else if (hit && a.type !== 'amca') { P.ua = [-2.7, -.7]; P.fa = [-.3, -.8]; } }
    if (an === 'work') { const j = Math.sin(this.t * 11); P.ua = [-1 + j * .14, -1 - j * .14]; P.fa = [-.75 - j * .2, -.75 + j * .2]; P.spRx = .24; P.hdRx = .12; }
    if (an === 'mop') { const j = Math.sin(this.t * 8); P.ua = [-.85 + j * .3, -.6 + j * .3]; P.fa = [-.7, -.9]; P.uz = [.35, -.1]; P.spRx = .26; P.spRy = j * .22; P.hdRx = .2; P.th = [.12, -.12]; }
    const k = 1 - Math.exp(-dt * (walk ? 22 : 11)), L = (o, p, v) => { o[p] += (v - o[p]) * k; };
    ch.hop = Math.max(0, ch.hop - dt * 2); B.hip.position.y += (.74 + P.hipY + Math.sin(ch.hop * Math.PI) * .18 - B.hip.position.y) * Math.max(k, .3);
    L(B.spine.rotation, 'x', P.spRx); L(B.spine.rotation, 'y', P.spRy); L(B.head.rotation, 'x', P.hdRx); L(B.head.rotation, 'y', P.hdRy);
    [['L', 0], ['R', 1]].forEach(([n, i]) => { L(B['ua' + n].rotation, 'x', P.ua[i]); L(B['ua' + n].rotation, 'z', P.uz[i]); L(B['fa' + n].rotation, 'x', P.fa[i]); L(B['th' + n].rotation, 'x', P.th[i]); L(B['sh' + n].rotation, 'x', P.sh[i]); });
    ch.root.position.set(a.x, .014, a.z); let d = a.ry - ch.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); ch.ry += d * Math.min(1, dt * 14); ch.root.rotation.y = ch.ry;
    const want = a.carry || (an === 'mop' ? 'mop' : a.loot ? 'loot' : null); for (const n in ch.props) ch.props[n].visible = n === want;
    if (want) { const o = this.prop(ch, want); o.visible = true; if (want === 'mop') { const j = Math.sin(this.t * 8); o.position.set(.05 + j * .12, .02, .42); o.rotation.set(-.32, 0, j * .12); } else if (want === 'loot') o.position.set(0, 1.0, -.26); else o.position.set(0, .93, .36); }
  }
  syncChars(dt) {
    const g = this.g, all = [g.player, ...g.staff, ...g.customers], seen = new Set(); let n = 0;
    for (const a of all) {
      seen.add(a.id); const type = a.role || a.special || a.type; let ch = this.chars.get(a.id);
      if (!ch) { ch = this.makeChar(type, a.role ? 1 : a.seed % 6); ch.ry = a.ry; this.chars.set(a.id, ch); }
      this.pose(ch, a, dt); ch.root.visible = !(this.hidePc && (a.pc === this.hidePc || (a.state !== 'play' && Math.hypot(a.x - this.rig.x, a.z - this.rig.z) < 2.2))); if (n < 60) { O.position.set(a.x, .02, a.z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.blob.setMatrixAt(n++, O.matrix); }
    }
    this.blob.count = this.r.shadowMap.enabled ? 0 : n; this.blob.instanceMatrix.needsUpdate = true;
    for (const [id, ch] of this.chars) if (!seen.has(id)) { this.scene.remove(ch.root); ch.m.skeleton.dispose(); for (const n in ch.props) this.clear(ch.props[n]); this.chars.delete(id); }
  }
  hop(id) { const c = this.chars.get(id); if (c) c.hop = 1; }

  // ---------- kamera ----------
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 44 : 32; this.cam.updateProjectionMatrix(); }
  zoom(f) { this.rig.tDist = Math.max(6.5, Math.min(27, this.rig.tDist * f)); }
  rotate(a) { this.rig.tYaw = Math.max(-1.25, Math.min(1.25, this.rig.tYaw + a)); }
  focus(o) { this.rig.focus = o; } // {x,y,z,dist,yaw,pitch} ya da null
  camera(dt, first) {
    const R = this.rig, p = this.g.player, f = R.focus, st = STAGES[this.g.s.stage], k = first ? 1e3 : f ? 5 : 4;
    const tx = f ? f.x : Math.max(st.xMin + 2, Math.min(X_MAX - 2, p.x)) * .8, tz = f ? f.z : Math.max(st.zMin + 2, Math.min(-3.2, p.z - 2.3)), ty = f ? f.y : .6;
    R.x = damp(R.x, tx, k, dt); R.z = damp(R.z, tz, k, dt); R.y = damp(R.y ?? .6, ty, k, dt); R.yaw = damp(R.yaw, f ? f.yaw : R.tYaw, 6, dt); R.pitch = damp(R.pitch, f ? f.pitch : .9, 6, dt); R.dist = damp(R.dist, f ? f.dist : R.tDist, 6, dt); R.off = damp(R.off, R.tOff, 8, dt);
    const c = Math.cos(R.pitch); this.cam.position.set(R.x + Math.sin(R.yaw) * c * R.dist, R.y + Math.sin(R.pitch) * R.dist, R.z + Math.cos(R.yaw) * c * R.dist); this.cam.lookAt(R.x, R.y, R.z);
    if (Math.abs(R.off) > .5) this.cam.setViewOffset(this.w, this.h, 0, R.off, this.w, this.h); else if (this.cam.view) this.cam.clearViewOffset(); this.cam.updateMatrixWorld();
    for (const w of this.walls) { const wp = V.setFromMatrixPosition(w.full.parent.matrixWorld); const inside = (this.cam.position.x - wp.x) * w.nx + (this.cam.position.z - wp.z) * w.nz > .3; w.full.visible = inside; w.low.visible = !inside; }
  }
  project(x, y, z, out = {}) { V.set(x, y, z).project(this.cam); out.x = (V.x * .5 + .5) * this.w; out.y = (-V.y * .5 + .5) * this.h; out.ok = V.z < 1; return out; }
  floorAt(px, py) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / this.w * 2 - 1, -(py / this.h) * 2 + 1), this.cam); const o = r.ray.origin, d = r.ray.direction; if (d.y > -.05) return null; const t = -o.y / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t }; }

  // ---------- kare ----------
  render(dt, sim) {
    this.t += dt; const g = this.g, t = this.t; this.mats.time.value = t; this.syncChars(sim); this.syncDirt(); this.camera(this.started ? dt : 1, !this.started); this.started = true;
    const fr = Math.floor(t * 2.6) % 2; if (this.scrGeo && (fr !== this.fr || this.scrDirty)) { this.setUV(this.scrGeo, s => this.cellOf(s), fr); if (this.tvGeo) this.setUV(this.tvGeo, () => g.power ? GAMES.futbol.cell : T.CELL.off, fr); this.fr = fr; this.scrDirty = false; }
    // gün ışığı: iç mekân lambayla sabit, sokak kararır
    const h = g.s.hour, night = Math.max(0, Math.min(1, (h - 17.5) / 3)), grey = g.rain ? .72 : 1; C1.set('#ffffff').lerp(C2.set('#4d5f8c'), night).multiplyScalar(grey); this.out.color.copy(C1); this.walkMat.color.copy(C1);
    const sky = C1.set(g.rain ? '#8fa3ad' : '#a9d3e0').lerp(C2.set('#17233a'), night); if (!g.rain && h > 16 && h < 20) sky.lerp(C2.set('#f2a26a'), .8 * (1 - Math.abs(h - 18) / 2)); this.scene.background = (this.bg ||= new THREE.Color()).copy(sky); this.scene.fog ||= new THREE.Fog('#fff', 26, 60); this.scene.fog.color.copy(sky);
    const dark = g.power ? 1 : .32, [tint, I] = this.lampTint, flick = g.s.looks.light === 'floresan' && Math.sin(t * 31) > .97 && Math.sin(t * 1.3) > .4 ? .82 : 1; this.sun.color.set(tint); this.sun.intensity = I * dark * flick * (1.12 - night * .1); this.hemi.intensity = (.82 - night * .1) * (g.power ? 1 : .5); this.scene.environmentIntensity = .3 * (g.power ? 1 : .45);
    const sx = Math.round(this.rig.x * 4) / 4, sz = Math.round((this.rig.z - 1) * 4) / 4; this.sun.target.position.set(sx, 0, sz); this.sun.position.set(sx - 4.5, 15, sz + 5.5);
    // işaretler
    const Q = [g.player.task, ...g.queueTasks].filter(q => q && !q.auto && q.type !== 'walk'); let n = 0; for (const q of Q) { const p = this.taskPos(q); if (!p || n >= 12) continue; O.position.set(p.x, .03, p.z); O.rotation.set(0, 0, 0); O.scale.setScalar((n ? .8 : 1) + Math.sin(t * 6 - n) * .06); O.updateMatrix(); this.ring.setMatrixAt(n++, O.matrix); } this.ring.count = n; this.ring.instanceMatrix.needsUpdate = true;
    if (this.hint) { this.arrow.visible = true; this.arrow.position.set(this.hint.x, this.hint.y + .25 + Math.sin(t * 5) * .12, this.hint.z); this.arrow.rotation.y = t * 1.6; } else this.arrow.visible = false;
    this.rain.visible = !!g.rain; if (g.rain) { const a = this.rain.geometry.attributes.position; this.rs.forEach((r, i) => { r[1] -= dt * 11; if (r[1] < 0) r[1] += 7; a.setXYZ(i * 2, r[0], r[1], r[2]); a.setXYZ(i * 2 + 1, r[0] + .02, r[1] + .28, r[2]); }); a.needsUpdate = true; }
    this.r.info.reset(); this.r.setClearAlpha(1); this.r.render(this.scene, this.cam);
  }
  taskPos(q) { if (q.type === 'serve') return SERVE; if (q.type === 'fuse') return FUSE; if (q.type === 'modem') return MODEM; if (q.type === 'repair') { const d = DESKS[q.target.slot]; return { x: d.x, z: d.z + .8 }; } return q.target; }

  // ---------- küçük resimler ----------
  thumb(key, S = 176) {
    if (S === 176 && this.thumbs.has(key)) return this.thumbs.get(key);
    const [kind, id, x] = key.split(':'), k = new Kit(), t = +id; let url;
    if (kind === 'floor' || kind === 'wall') { url = T.swatch(kind, id); this.thumbs.set(key, url); return url; }
    const view = { yaw: -.6, pitch: .42 };
    if (M.PART_MODEL[kind]) { M.PART_MODEL[kind](k, t); if (kind === 'cpu') view.pitch = .95; if (kind === 'disk' || kind === 'keyboard' || kind === 'mouse') view.pitch = .8; if (kind === 'chair') view.yaw = Math.PI - .6; if (kind === 'gpu' || kind === 'ram') { view.yaw = -.45; view.pitch = .3; } if (kind === 'cooler') view.pitch = .35; }
    else if (kind === 'food') M.food(k, id); else if (kind === 'equip') { M.equipM[id](k); view.yaw = -Math.PI / 2 + .5; }
    else if (kind === 'desk') { M.desk(k, id); view.yaw = .5; }
    else if (kind === 'light') { if (id === 'floresan') { k.box(1.3, .06, .16, '#d5d9dd', 0, .05, 0); k.box(1.24, .05, .06, '#fff', 0, 0, 0, { glow: 1 }); view.pitch = -.4; } if (id === 'sicak') { k.cyl(.006, .006, .3, '#1d1f24', 0, .22, 0); k.cyl(.05, .17, .14, '#c8372a', 0, 0, 0, { open: 1 }); k.ball(.06, '#ffdf9a', 0, -.05, 0, { glow: 1 }); view.pitch = .1; } if (id === 'serit') for (let i = 0; i < 3; i++) k.tor(.3 - i * .08, .02, '#ffb45a', 0, 0, 0, { glow: 1, seg: 28 }); if (id === 'rgb') for (let i = 0; i < 3; i++) { k.box(1, .04, .04, '#fff', 0, 0, -.33 + i * .33, { rgb: 1 }); k.box(.04, .04, 1, '#fff', -.33 + i * .33, 0, 0, { rgb: 1 }); } if (id !== 'floresan' && id !== 'sicak') view.pitch = .7; }
    else if (kind === 'decor') { const m = { bitki: () => M.plant(k, 0), cop: () => M.bin(k), sebil: () => M.sebil(k), atari: () => M.arcade(k), kupa: () => M.trophy(k), akvaryum: () => M.aquarium(k) }[id]; if (m) m(); if (id === 'tv') { k.box(1.7, 1, .07, '#1d1f24', 0, 0, 0); k.screen(1.6, .9, 0, 0, .04); } if (id === 'poster') { k.box(.9, 1.2, .02, '#e5341f', 0, 0, 0); k.tor(.24, .035, '#ffc61a', 0, .1, .02); k.box(.04, .7, .02, '#ffc61a', 0, .1, .02); k.box(.7, .04, .02, '#ffc61a', 0, .1, .02); k.box(.6, .1, .02, '#fff', 0, -.42, .02); } if (id === 'neon') { k.tor(.3, .04, '#ff5a28', 0, 0, 0, { glow: 1, seg: 28 }); k.tor(.12, .035, '#ffc61a', 0, 0, 0, { glow: 1 }); k.box(.06, .3, .06, '#ffc61a', .16, -.02, 0, { glow: 1 }); } view.yaw = -.5; view.pitch = .25; }
    else if (kind === 'infra') { if (id === 'net') { M.modem(k, 2); view.yaw = -Math.PI / 2 + .5; } if (id === 'ac') { M.acWall(k); view.pitch = -.05; } if (id === 'jenerator') { k.box(.9, .5, .5, '#ffc61a', 0, .35, 0, { b: .04 }); k.box(1, .06, .06, '#1d1f24', 0, .66, .24); k.box(1, .06, .06, '#1d1f24', 0, .66, -.24); for (const a of [-.47, .47]) for (const z of [-.24, .24]) k.box(.05, .7, .05, '#1d1f24', a, .33, z); k.box(.3, .24, .02, '#2c2f36', -.2, .38, .25); k.cyl(.11, .11, .04, '#aeb6bf', .22, .38, .26, { rx: Math.PI / 2 }); } if (id === 'guvenlik') M.camera(k); }
    else if (kind === 'pc') { M.station(k, Object.fromEntries(['cpu', 'gpu', 'ram', 'disk', 'cooler', 'monitor', 'keyboard', 'mouse', 'headset', 'chair'].map(p => [p, t])), ['eski', 'eski', 'beyaz', 'karbon', 'led'][t]); view.yaw = .5; view.pitch = .55; }
    else if (kind === 'person') { M.person(k, 110, id); view.yaw = .35; view.pitch = .08; }
    else if (kind === 'skill') { if (id === 'hiz') { for (const a of [-.1, .1]) k.g(a, 0, a * .5, .2, () => { k.box(.14, .05, .34, '#fff', 0, .025, 0, { b: .02 }); k.box(.13, .12, .24, '#e5341f', 0, .1, -.05, { b: .05 }); k.box(.12, .07, .12, '#e5341f', 0, .07, .1, { b: .03 }); k.box(.08, .02, .12, '#fff', 0, .15, .02); }); } if (id === 'temizlik') M.mop(k), k.cyl(.2, .16, .3, '#2d78d0', .35, .15, 0), view.pitch = .2; if (id === 'tamir') { k.box(.5, .24, .26, '#e5341f', 0, .12, 0, { b: .02 }); k.box(.5, .06, .26, '#a8231a', 0, .26, 0); k.tor(.1, .018, '#1d1f24', 0, .3, 0, { arc: Math.PI }); k.box(.08, .06, .02, '#aeb6bf', 0, .22, .13); } if (id === 'dil') { M.food(k, 'cay'); k.cyl(.04, .04, .012, '#ffc61a', -.09, .01, .06); k.cyl(.04, .04, .012, '#ffc61a', -.088, .022, .062); } }
    const sc = this.ts ||= (() => { const s = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = .6; const d = new THREE.DirectionalLight('#fff', 2.4); d.position.set(-2, 4, 3); s.add(d, new THREE.HemisphereLight('#fff', '#998', .9)); return s; })();
    const o = k.build(this.mats, { cast: false, receive: false }); const sg = o.children.find(m => m.name === 'scr'); if (sg) this.setUV(sg.geometry, () => id === 'tv' ? 5 : [2, 3, 4, 6, 7][t] ?? 9, 0); sc.add(o);
    const bb = new THREE.Box3().setFromObject(o), ctr = bb.getCenter(new THREE.Vector3()), rad = bb.getSize(new THREE.Vector3()).length() / 2 || 1, cam = new THREE.PerspectiveCamera(26, 1, .01, 50), d = rad / Math.sin(13 * Math.PI / 180) * 1.02;
    cam.position.set(ctr.x + Math.sin(view.yaw) * Math.cos(view.pitch) * d, ctr.y + Math.sin(view.pitch) * d, ctr.z + Math.cos(view.yaw) * Math.cos(view.pitch) * d); cam.lookAt(ctr);
    const r = this.r, pr = this.dpr; r.setClearAlpha(0); r.setViewport(0, 0, S / pr, S / pr); r.setScissor(0, 0, S / pr, S / pr); r.setScissorTest(true); r.clear(); const sh = r.shadowMap.enabled; r.render(sc, cam); r.shadowMap.enabled = sh;
    const c = document.createElement('canvas'); c.width = c.height = S; c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - S, S, S, 0, 0, S, S); url = c.toDataURL('image/png'); r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); sc.remove(o); this.clear(o); if (S === 176) this.thumbs.set(key, url); return url;
  }
}
