// Three.js sahnesi: oyun durumunu okur, ekrana çizer.
import * as THREE from 'three';
import { Kit, makeMats, toon } from './kit.js';
import * as M from './models.js';
import * as T from './textures.js';
import { Fx, FACE } from './fx.js';
import { Chars } from './chars.js';
import { Street, ufo, vehicle } from './street.js';
import { Thumbs } from './thumbs.js';
import { DESKS, STAGES, X_MAX, GAMES } from './data.js';
import { SERVE, FUSE, MODEM, DOOR, PHONE } from './util.js';
import { Extras, SHELF } from './extras.js';

const lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * Math.max(0, dt))), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const V = new THREE.Vector3(), O = new THREE.Object3D(), C1 = new THREE.Color(), C2 = new THREE.Color();
const INK = '#2b2330', W = '#fbf8f0', RED = '#f0432e', YEL = '#ffc61a', LAMPS = [-2, -5.4, -8.6, -11.8];
const LIGHT = { floresan: ['#f2fff6', 1.2], sicak: ['#ffe4ba', 1.36], serit: ['#fff0d6', 1.36], rgb: ['#f3ecff', 1.38] };
export const ZOOMS = [13, 19.5, 26];
const LOW = .36;

// Aynı satırdaki masalar tek geometride toplanır
function mergeGeos(gs, scr) {
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; }
  const out = new THREE.BufferGeometry(), add = (name, size) => { const a = new Float32Array(nv * size); let o = 0; for (const g of gs) { const s = g.attributes[name].array; a.set(s, o); o += s.length; } out.setAttribute(name, new THREE.BufferAttribute(a, size)); };
  add('position', 3); add('normal', 3); if (scr) { add('uv', 2); out.userData = { uv: gs.flatMap(g => g.userData.uv), tag: gs.flatMap(g => g.userData.tag) }; } else add('color', 3);
  const ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, b = 0; for (const g of gs) { const s = g.index.array; for (let i = 0; i < s.length; i++) ix[o++] = s[i] + b; b += g.attributes.position.count; }
  out.setIndex(new THREE.BufferAttribute(ix, 1)); return out;
}

export class View {
  constructor(canvas, game) {
    this.g = game; this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.debug.checkShaderErrors = !!import.meta.env.DEV; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2); r.setPixelRatio(this.dpr);
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.cam = new THREE.PerspectiveCamera(38, 1, 1, 90);
    this.mats = makeMats(); this.atlas = T.screenAtlas(); this.mats.scr.map = this.atlas;
    this.hemi = new THREE.HemisphereLight('#ffffff', '#bfa6e0', 1.95); this.sun = new THREE.DirectionalLight('#fff2da', 1.32);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.radius = 2; const c = this.sun.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 34; this.sun.shadow.bias = -.0008; this.sun.shadow.normalBias = .03;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.rig = { x: -1, z: -1, y: .6, yaw: .24, pitch: .94, dist: 26, tYaw: .24, zoom: 1, tDist: ZOOMS[1], off: 0, tOff: 0, offX: 0, tOffX: 0, focus: null, shake: 0 };
    this.t = 0; this.fx = new Fx(this.scene, this.mats); this.chars = new Chars(this); this.thumbs = new Thumbs(this); this.stations = new Map(); this.rows = new Map(); this.shots = [];
    this.signT = T.signTex(game.s.name); this.neonT = T.signTex(game.s.name, true); this.postT = T.posters();
    this.shell = new THREE.Group(); this.decor = new THREE.Group(); this.pcs = new THREE.Group(); this.scene.add(this.shell, this.decor, this.pcs); this.street = new Street(this);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(.35, 1.0, 1, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#7bffcf', transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.beam.frustumCulled = this.beam.visible = false; this.scene.add(this.beam); // UFO ışını
    this.buildDirt(); this.buildMarks(); this.buildProps(); this.buildWeather(); this.extras = new Extras(this); this.rebuildAll(); this.resize();
  }
  // Gizli nesnelerin gölgelendiricileri de açılışta derlenir: ilk Çılgın Saat, UFO ve akşam ışığı takılmasın
  prime() { return this.r.compileAsync(this.scene, this.cam).catch(() => {}); }
  clear(g) { g.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.userData.own) { if (!o.userData.map) o.material.map?.dispose(); o.material.dispose(); } }); g.clear(); }
  rebuildAll() { this.street.build(this.g.s.looks.place); this.buildShell(); this.buildDecor(); this.buildPCs(); }
  plane(w, h, map, x, y, z, rx = 0, ry = 0, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: !!o.tr, toneMapped: false, depthWrite: !o.tr })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.userData.own = 1; m.userData.map = !!o.keep; return m; }
  thumb(key, S) { return this.thumbs.get(key, S); }
  setName(n) { this.signT.userData.draw(n); this.neonT.userData.draw(n); }

  // ---------- dükkân kabuğu ----------
  buildShell() {
    this.clear(this.shell); const s = this.g.s, st = STAGES[s.stage], WD = X_MAX - st.xMin, L = -st.zMin, H = 2.45, L0 = s.looks, tone = { eski: '#e7d3ac', krem: '#ffe2b0', tugla: '#d98a6a', petrol: '#1aa093', akustik: '#8f86b0', devre: '#4a4fa0' }[L0.wall];
    const ft = T.surface('floor', L0.floor), f = new THREE.PlaneGeometry(WD, L), uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * WD / 2, uv.getY(i) * L / 2);
    this.floorMat?.dispose(); this.floorMat = toon({ map: ft }, { rim: 0, gloss: 0 }); if (L0.floor === 'neon') { this.floorMat.emissiveMap = ft; this.floorMat.emissive.set('#fff'); this.floorMat.emissiveIntensity = .3; }
    const fm = new THREE.Mesh(f, this.floorMat); fm.rotation.x = -Math.PI / 2; fm.position.set((X_MAX + st.xMin) / 2, .012, -L / 2); fm.receiveShadow = true; this.shell.add(fm);
    const wt = T.surface('wall', L0.wall); this.wallMat?.dispose(); this.wallMat = toon({ map: wt }, { rim: 0, gloss: 0 }); if (L0.wall === 'devre') { this.wallMat.emissiveMap = wt; this.wallMat.emissive.set('#fff'); this.wallMat.emissiveIntensity = .6; }
    this.walls = [];
    const wall = (len, x, z, ry, nx, nz) => { // tam boy ve kesik boy: kameranın önüne düşen duvar kesilir
      const full = new THREE.Group(), g = new THREE.PlaneGeometry(len, H), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * len / 2.7, u.getY(i) * H / 2.7);
      const m = new THREE.Mesh(g, this.wallMat); m.position.y = H / 2; m.receiveShadow = true; full.add(m);
      const k = new Kit({ ol: .018, min: .08 }); k.box(len + .4, .1, .24, W, 0, H + .04, -.1, { b: .04 }); k.box(len + .34, H, .18, tone, 0, H / 2, -.1, { b: .02, ol: 0 }); k.box(len, .13, .05, '#8f5c36', 0, .065, .02, { b: .015, ol: 0 });
      if (L0.light === 'serit') k.box(len - .1, .05, .04, '#ffb45a', 0, H - .08, .02, { glow: 1, b: .01 }); if (L0.light === 'rgb') { k.box(len - .1, .05, .04, '#fff', 0, H - .08, .02, { rgb: 1, b: .01 }); k.box(len - .1, .03, .03, '#fff', 0, .15, .03, { rgb: 1, b: .008 }); }
      full.add(k.build(this.mats, { cast: false })); const lk = new Kit({ ol: .018, min: .08 }); lk.box(len + .34, .3, .2, tone, 0, .15, -.1, { b: .03 }); lk.box(len + .4, .07, .24, W, 0, .33, -.1, { b: .03 }); const low = lk.build(this.mats, { cast: false });
      const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry; o.add(full, low); this.shell.add(o); const w = { full, low, nx, nz, x, z }; this.walls.push(w); return w;
    };
    const cx = (X_MAX + st.xMin) / 2; this.wBack = wall(WD, cx, st.zMin, 0, 0, 1); this.wLeft = wall(L, st.xMin, -L / 2, Math.PI / 2, 1, 0); this.wRight = wall(L, X_MAX, -L / 2, -Math.PI / 2, -1, 0);
    // ön cephe: alçak vitrin, tabela, kapı
    const k = new Kit({ ol: .018, min: .07 }), a = st.xMin, seg = (x0, x1) => { const w = x1 - x0, c = (x0 + x1) / 2; k.box(w, .46, .2, RED, c, .23, 0, { b: .03 }); k.box(w - .2, .2, .02, '#ff7a5e', c, .22, .105, { b: .008, ol: 0 }); k.box(w + .04, .08, .28, W, c, .5, 0, { b: .03 }); };
    seg(a - .15, -2.85); seg(-1.55, X_MAX + .15); for (const x of [-2.87, -1.53]) k.box(.12, 2.1, .16, W, x, 1.05, 0, { b: .03 }); k.box(1.5, .13, .18, W, -2.2, 2.12, 0, { b: .03 });
    k.box(1.15, .03, .72, '#e0603f', -2.2, .02, .52, { b: .01 }); for (let i = 0; i < 5; i++) k.box(1.0, .008, .05, '#ffd28a', -2.2, .038, .28 + i * .12, { b: .002, ol: 0 });
    k.g(-2.82, 1.02, .34, 0, () => { k.box(.05, 1.96, .6, W, 0, 0, 0, { b: .02 }); k.box(.055, 1.5, .42, '#a9e2f5', 0, .05, 0, { b: .01, ol: 0 }); k.cyl(.02, .02, .3, YEL, .06, 0, .2, { seg: 6 }); });
    k.g(1.35, .8, .22, 0, () => k.box(4.86, 1.0, .12, '#c4281a', 0, 0, -.075, { b: .04 }), 1, -.62); for (const x of [-.6, 3.3]) k.box(.07, .74, .07, INK, x, .37, .2, { ol: 0 }); k.box(1.0, .3, .08, YEL, -2.2, 2.0, .11, { b: .04 });
    k.g(1.35, .8, .22, 0, () => { for (let i = 0; i < 17; i++) for (const y of [-.455, .455]) k.ball(.042, i % 2 ? '#fff6c8' : '#ffd24a', -2.3 + i * .2875, y, 0, { glow: 1, seg: 7 }); }, 1, -.62);
    for (const [x, i] of [[-3.35, 0], [-1.05, 1]]) k.g(x, 0, .5, i, () => M.plant(k, i + 1), .95); // kapının iki yanı
    k.g(-.35, 0, 1.05, -.12, () => { for (const r of [-1, 1]) k.box(.62, .84, .04, '#a5693a', 0, .41, r * .1, { rx: r * -.2, b: .015 }); });
    this.shell.add(k.build(this.mats, { cast: false })); this.shell.add(this.plane(4.66, .82, this.signT, 1.35, .806, .228, -.62, 0, { keep: 1 }));
    this.openT ||= [T.label('AÇIK', '#1c9a4e', '#fff', 512, 128), T.label('KAPALI', '#e5341f', '#fff', 512, 128)]; this.openM = this.plane(.88, .22, this.openT[0], -2.2, 2.0, .155, 0, 0, { keep: 1 }); this.shell.add(this.openM);
    this.priceM = this.plane(.5, .68, this.priceT ||= (() => { const c = document.createElement('canvas'); c.width = 192; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), -.35 + .015, .44, 1.05 + .125, -.2, -.12, { keep: 1 }); this.shell.add(this.priceM); this.pv = null;
    this.buildLots(s.stage); this.wallProps(); this.extras.build(); this.phaseT = null;
  }
  // Tahtaya güncel saat ücreti yazılır
  priceBoard() { const p = this.g.s.price; if (this.pv === p) return; this.pv = p; const c = this.priceT.image, x = c.getContext('2d'); x.fillStyle = '#2f4a40'; x.fillRect(0, 0, 192, 256); x.textAlign = 'center'; x.fillStyle = '#ffe9a0'; x.font = '400 42px "Paytone One",sans-serif'; x.fillText('SAATİ', 96, 66); x.fillStyle = '#fff'; x.font = `400 ${p > 99 ? 72 : 84}px "Paytone One",sans-serif`; x.fillText('₺' + p, 96, 158); x.font = '400 30px "Paytone One",sans-serif'; x.fillStyle = '#ffb0a0'; x.fillText('ÇAY VAR', 96, 220); this.priceT.needsUpdate = true; }
  buildLots(stage) { // henüz alınmamış bölümler
    const k = new Kit({ ol: .016, min: .1 }), lot = (x0, x1, z0, z1) => { k.box(x1 - x0, .03, z1 - z0, '#d9c6a8', (x0 + x1) / 2, 0, (z0 + z1) / 2, { b: .002, ol: 0 }); for (const [w, d, x, z] of [[x1 - x0, .16, (x0 + x1) / 2, z0], [.16, z1 - z0, x0, (z0 + z1) / 2]]) k.box(w, .34, d, '#b89a78', x, .17, z, { b: .03 }); };
    const crate = (x, z, q, r) => k.g(x, 0, z, r, () => { k.box(q, q, q, '#d9a066', 0, q / 2, 0, { b: .025 }); for (const y of [.12, .88]) k.box(q + .03, q * .14, q + .03, '#b57c44', 0, q * y, 0, { b: .012, ol: 0 }); });
    const sign = (x, z, t) => { for (const a of [-.7, .7]) k.box(.08, 1.2, .08, '#8f5c36', x + a, .6, z, { size: .1 }); k.box(2.05, .74, .06, INK, x, 1.15, z, { rx: -.45, b: .03 }); this.shell.add(this.plane(1.9, .6, T.label(t), x, 1.17, z + .045, -.45)); };
    if (stage < 1) { lot(-4, 4, -14, -9.85); crate(-2.8, -12.6, .8, .2); crate(-1.8, -13, .6, .6); k.g(-2.7, .8, -12.7, .5, () => M.koli(k)); crate(2.7, -12.8, .7, -.3); sign(.4, -12, 'DEPO'); }
    if (stage < 2) { lot(-8.6, -4.25, -14, 0); crate(-7.6, -10, .7, .4); crate(-6.8, -10.6, .55, .1); crate(-5.4, -4.2, .6, .8); k.box(4.4, .4, .2, '#b89a78', -6.4, .2, 0, { b: .03 }); sign(-6.4, -3.2, 'KİRALIK'); for (let i = 0; i < 4; i++) k.ball(.14, '#8fb46a', -7.6 + (i * 1.3) % 3.2, .04, -6 - i * 1.4, { sy: .7, seg: 7 }); }
    this.shell.add(k.build(this.street.mats, { cast: false }));
  }
  wallProps() { // duvara asılanlar: duvar gizlenince birlikte gizlenir
    const s = this.g.s, st = STAGES[s.stage], WD = X_MAX - st.xMin, L = -st.zMin, has = d => s.decor.includes(d), kit = () => new Kit({ ol: .014, min: .06 }), put = (w, k) => { const o = k.build(this.mats, { cast: false, receive: false }); w.full.add(o); return o; };
    if (has('poster')) { const add = (w, x, i) => { const k = kit(); k.box(1.0, 1.3, .03, W, x, 1.42, .02, { b: .01 }); put(w, k); const m = this.plane(.9, 1.2, this.postT, x, 1.42, .04, 0, 0, { keep: 1 }), u = m.geometry.attributes.uv; for (let j = 0; j < 4; j++) u.setX(j, (u.getX(j) + i) / 4); w.full.add(m); }; add(this.wLeft, L / 2 - 4.6, 0); if (L > 12) add(this.wLeft, L / 2 - 6.4, 1); /* küçük dükkânda burada oyuncunun çerçevesi durur */ add(this.wLeft, L / 2 - 8.3, 3); add(this.wBack, -WD / 2 + .8, 2); if (!has('neon')) add(this.wBack, WD / 2 - .8, 1); }
    if (has('neon')) { const w = Math.min(5, WD - 2); this.wBack.full.add(this.plane(w, w / 4, this.neonT, 0, 1.6, .05, 0, 0, { keep: 1, tr: 1 })); }
    else { const k = kit(); k.box(1.75, .5, .04, W, 0, 1.62, .02, { b: .015 }); put(this.wBack, k); this.wBack.full.add(this.plane(1.65, .41, this.noT ||= T.label('VERESİYE YOKTUR', W, '#c4281a', 512, 128), 0, 1.62, .045, 0, 0, { keep: 1 })); }
    if (has('tv')) { const k = kit(); k.box(1.7, 1.0, .09, INK, 0, 1.66, .05, { b: .03 }); k.tag = 'tv'; k.screen(1.58, .88, 0, 1.66, .1); const o = put(this.wLeft, k); o.position.x = L / 2 - 2.4; const g = o.children.find(m => m.name === 'scr').geometry; this.setUV(g, () => GAMES.futbol.cell, 0); this.tvGeo = g; } else this.tvGeo = null;
    if (s.infra.ac >= 1) { const k = kit(); k.g(-WD / 2 + (has('poster') ? 2.4 : 1.4), 2.1, .12, 0, () => M.acWall(k)); put(this.wBack, k); } if (s.infra.guvenlik >= 1) { const k = kit(); k.g(WD / 2 - .3, 2.2, .15, -.6, () => M.camera(k), 1.3); put(this.wBack, k); }
    // saat gerçekten oyun saatini gösterir
    const k = kit(); k.g(WD / 2 - (has('poster') && !has('neon') ? 2 : 1.1), 1.72, .06, 0, () => M.saat(k), 1.25); k.g(-1.35, 1.7, .04, 0, () => M.nazar(k)); put(this.wBack, k);
    this.hands = [.13, .19].map((h, i) => { const g = new THREE.Group(), q = new Kit(); q.box(i ? .022 : .032, h, .012, i ? RED : INK, 0, h / 2, 0, { b: .004 }); g.add(q.build(this.mats, { cast: false, receive: false })); g.position.set(WD / 2 - (has('poster') && !has('neon') ? 2 : 1.1), 1.72, .11 + i * .012); g.scale.setScalar(1.25); this.wBack.full.add(g); return g; });
  }

  // ---------- mutfak, tezgâh, süsler ----------
  buildDecor() {
    this.clear(this.decor); const k = new Kit({ lo: true, ol: .012, min: .1 }), s = this.g.s, st = STAGES[s.stage], has = d => s.decor.includes(d), X = st.xMin, Z = st.zMin;
    M.counter(k, s.level >= 6 ? 1 : 0); M.kitchenShelf(k); const E = M.equipM, on = e => s.equip.includes(e);
    k.g(3.68, .94, -1.85, 0, () => E.semaver(k), 1.12); if (on('dolap')) k.g(3.68, 0, -.56, 0, () => E.dolap(k)); if (on('tost')) k.g(3.68, .94, -1.3, 0, () => E.tost(k)); if (on('kahve')) k.g(3.68, .94, -2.28, 0, () => E.kahve(k)); if (on('izgara')) k.g(3.7, .94, -2.76, 0, () => E.izgara(k));
    k.g(3.86, 1.5, -3.2, 0, () => { k.box(.34, .04, .56, '#b5753a', 0, -.02, 0); M.modem(k, s.infra.net); }, 1.15); k.g(3.93, 1.45, -3.8, 0, () => M.fuse(k), 1.2);
    if (has('bitki')) [[3.6, Z + .4], [X + .4, Z + .4], [X + .4, -.45], [-.95, -.4]].forEach(([x, z], i) => k.g(x, 0, z, i, () => M.plant(k, i), 1.15));
    if (has('cop')) for (const [x, z] of [[-1.15, -.5], [-.2, Z + .3], [3.7, -4.6]]) k.g(x + (has('bitki') && x === -1.15 ? .6 : 0), 0, z, 0, () => M.bin(k), 1.1);
    if (has('sebil')) k.g(X + .3, 0, -2.5, Math.PI / 2, () => M.sebil(k)); if (has('atari')) k.g(X + .36, 0, -1.05, Math.PI / 2, () => M.arcade(k));
    if (has('kupa')) k.g(.7, 0, Z + .2, 0, () => M.trophy(k), .92); if (has('akvaryum')) k.g(-1.0, 0, Z + .28, 0, () => M.aquarium(k), .8);
    if (s.infra.ac === 0) k.g(3.55, 0, -5.4, -1.1, () => M.ac(k, 0)); if (s.infra.ac === 2) k.g(3.72, 0, -5.3, -Math.PI / 2, () => M.ac(k, 2)); if (s.infra.guvenlik === 2) k.g(-2.2, 0, -.4, 0, () => M.gate(k));
    if (s.looks.light === 'sicak') for (const z of LAMPS) if (z > Z) for (const x of [-2.4, 2.1, -7]) if (x > X) { k.cyl(.012, .012, .5, INK, x, 2.85, z, { seg: 5 }); k.cyl(.06, .24, .2, RED, x, 2.52, z, { open: 1 }); k.dome(.065, RED, x, 2.61, z); k.ball(.09, '#ffe6b0', x, 2.44, z, { glow: 1, seg: 9 }); }
    if (s.looks.light === 'rgb') { k.box(X_MAX - X - .1, .03, .04, '#fff', (X_MAX + X) / 2, .03, -.14, { rgb: 1, b: .006 }); }
    this.decor.add(k.build(this.mats, { cast: false })); this.tint = LIGHT[s.looks.light]; this.buildShade();
  }
  buildShade() { // eşya gölgeleri ve ışık havuzları tek dokuda
    const s = this.g.s, st = STAGES[s.stage], X = st.xMin, Z = st.zMin, r = [[1.2, 1.95, -3.25, -.65], [3.4, 4, -3.05, -.95]], p = [], li = s.looks.light, dark = s.looks.floor === 'neon' ? 1.15 : 1;
    for (const c of s.pcs) { const d = DESKS[c.slot]; r.push([d.x - .7, d.x + .7, d.z - .34, d.z + .33, .55 * dark], [d.x - .26, d.x + .26, d.z + .46, d.z + .98, .45 * dark]); }
    if (s.equip.includes('dolap')) r.push([3.4, 4, -.9, -.2]); if (s.decor.includes('atari')) r.push([X, X + .7, -1.35, -.75]); if (s.decor.includes('sebil')) r.push([X + .1, X + .5, -2.7, -2.3]); if (s.decor.includes('kupa')) r.push([.2, 1.2, Z, Z + .4]); if (s.decor.includes('akvaryum')) r.push([-1.6, -.4, Z, Z + .5]);
    if (li === 'sicak') for (const z of LAMPS) if (z > Z) for (const x of [-2.4, 2.1, -7]) if (x > X) p.push([x, z, 2.1, 'rgba(255,214,120,.42)']);
    if (li === 'serit') for (let z = -1.5; z > Z; z -= 2.2) for (const x of [X + .2, X_MAX - .2]) p.push([x, z, 2, 'rgba(255,190,110,.34)']);
    if (li === 'rgb') { let i = 0; for (let z = -1.6; z > Z; z -= 2.4) for (const x of [X + 1, 0, X_MAX - 1]) p.push([x, z, 2.1, ['rgba(255,80,200,.3)', 'rgba(70,200,255,.32)', 'rgba(120,255,170,.24)', 'rgba(170,110,255,.32)'][i++ % 4]]); }
    if (li === 'floresan') for (const z of [-3, -7.4, -11.6]) if (z > Z) p.push([-.2, z, 2.6, 'rgba(240,255,250,.3)']);
    p.push([DOOR.x, -.2, 1.7, 'rgba(255,244,200,.45)']); const WD = X_MAX - X; if (this.shade) { this.scene.remove(this.shade); this.shade.geometry.dispose(); this.shade.material.map.dispose(); this.shade.material.dispose(); }
    const m = this.shade = new THREE.Mesh(new THREE.PlaneGeometry(WD, -Z), new THREE.MeshBasicMaterial({ map: T.floorShade(X, X_MAX, Z, r, p), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(X + WD / 2, .018, Z / 2); m.renderOrder = -1; this.scene.add(m);
  }

  // ---------- bilgisayarlar ----------
  buildPCs() {
    const s = this.g.s, want = new Map(), rowKey = new Map();
    for (const p of s.pcs) { const key = Object.values(p.parts).join('') + s.looks.desk; want.set(p.slot, key); const z = DESKS[p.slot].z; rowKey.set(z, (rowKey.get(z) || '') + `|${p.slot}:${key}`); }
    for (const [slot, o] of this.stations) if (want.get(slot) !== o.key) { for (const g of Object.values(o.geo)) g?.dispose(); this.stations.delete(slot); }
    for (const [slot, key] of want) if (!this.stations.has(slot)) { const k = new Kit({ lo: true, ol: .011, min: .11 }), d = DESKS[slot]; k.g(d.x, 0, d.z, 0, () => M.station(k, this.g.pcAt(slot).parts, s.looks.desk, slot)); this.stations.set(slot, { key, geo: Object.fromEntries(['lit', 'glow', 'rgb', 'scr'].map(n => [n, k.geo(n)])) }); }
    for (const [z, r] of this.rows) if (rowKey.get(z) !== r.key) { this.pcs.remove(r.o); this.clear(r.o); this.rows.delete(z); }
    for (const [z, key] of rowKey) if (!this.rows.has(z)) {
      const o = new THREE.Group(), list = s.pcs.filter(p => DESKS[p.slot].z === z).map(p => this.stations.get(p.slot).geo); let scr = null;
      for (const n of ['lit', 'glow', 'rgb', 'scr']) { const gs = list.map(g => g[n]).filter(Boolean); if (!gs.length) continue; const g = mergeGeos(gs, n === 'scr'), m = new THREE.Mesh(g, this.mats[n]); if (n === 'lit') m.receiveShadow = true; if (n === 'scr') scr = g; o.add(m); }
      this.pcs.add(o); this.rows.set(z, { key, o, scr });
    }
    // boş masa yerleri
    if (this.freeO) { this.pcs.remove(this.freeO); this.clear(this.freeO); } const k = new Kit();
    for (const d of this.g.freeSlots()) { for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(.3, .008, .05, W, d.x + a * .5, .02, d.z + .28 + b * .6, { b: .002 }); k.box(.05, .008, .3, W, d.x + a * .63, .02, d.z + .28 + b * .47, { b: .002 }); } k.box(.36, .008, .09, W, d.x, .02, d.z + .28, { b: .002 }); k.box(.09, .008, .36, W, d.x, .02, d.z + .28, { b: .002 }); }
    this.freeO = k.build(this.mats, { cast: false, receive: false }); this.pcs.add(this.freeO); this.scrDirty = true; this.pcDirty = false;
  }
  cellOf(slot) {
    const g = this.g, pc = g.pcAt(slot), C = T.CELL; if (!pc || !g.power) return C.off; if (pc.fault) return { virus: C.virus, isi: C.isi }[pc.fault] ?? C.bad;
    const u = g.userOf(pc); if (u?.state !== 'play') return C.idle; if (u.hack && g.ev) return C.hack; if (u.special === 'unlu') return C.live; return g.online || ['blok', 'soygun', 'neon'].includes(u.game) ? GAMES[u.game].cell : C.nonet;
  }
  setUV(geo, cell, frame) { const { uv, tag } = geo.userData, a = geo.attributes.uv; for (let i = 0; i < tag.length; i++) { const [u, v] = T.atlasUV(cell(tag[i]), frame, uv[i * 2], uv[i * 2 + 1]); a.setXY(i, u, v); } a.needsUpdate = true; }

  // ---------- kir ----------
  buildDirt() { this.dirtI = {}; for (const kind of Object.keys(M.dirtM)) { const k = new Kit({ lo: true, ol: .01, min: .05 }); M.dirtM[kind](k); const m = new THREE.InstancedMesh(k.geo('lit'), this.mats.lit, 40); m.count = 0; m.receiveShadow = true; m.frustumCulled = false; this.dirtI[kind] = m; this.scene.add(m); } }
  syncDirt() {
    const n = {}; for (const d of this.g.dirt) {
      const m = this.dirtI[d.kind], i = n[d.kind] = (n[d.kind] ?? -1) + 1, desk = d.kind === 'desk', a = d.born ??= this.t, u = Math.min(1, (this.t - a) * 3.5), pop = u < 1 ? Math.sin(u * 2.2) * 1.23 : 1;
      O.position.set(d.x, desk ? 0 : .02, d.z); O.rotation.set(0, desk ? 0 : d.ry, 0); O.scale.setScalar(desk ? 1 : pop * 1.5 * (1 - (d.w || 0) * .5)); O.updateMatrix(); m.setMatrixAt(i, O.matrix);
    }
    for (const [k, m] of Object.entries(this.dirtI)) { m.count = (n[k] ?? -1) + 1; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }
  }

  // ---------- işaretler ----------
  buildMarks() {
    const flat = (geo, o, n) => { const m = new THREE.InstancedMesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o }), n); m.count = 0; m.frustumCulled = false; this.scene.add(m); return m; };
    this.ring = flat(new THREE.RingGeometry(.3, .4, 28), { color: YEL }, 12); this.ring.renderOrder = 2; this.blob = flat(new THREE.PlaneGeometry(.95, .95), { map: T.soft(), color: '#3a1842', opacity: .4 }, 70); this.blob.renderOrder = 1;
    this.me = new THREE.Mesh(new THREE.RingGeometry(.36, .44, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: YEL, transparent: true, opacity: .9, depthWrite: false })); this.me.renderOrder = 2; this.scene.add(this.me);
    const k = new Kit({ ol: .03 }); k.cyl(.0001, .22, .32, YEL, 0, 0, 0, { rx: Math.PI, seg: 4 }); k.box(.14, .26, .14, YEL, 0, .28, 0, { ry: .785 }); this.arrow = k.build(this.mats, { cast: false, receive: false }); this.arrow.visible = false; this.scene.add(this.arrow);
    this.spots = flat(new THREE.PlaneGeometry(1, 1), { map: T.glow(), blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, 26); this.spots.renderOrder = 1; for (let i = 0; i < 26; i++) this.spots.setColorAt(i, C1.setHSL(i / 26 * 3 % 1, 1, .55)); this.spots.visible = false;
  }
  blobAt(i, x, z, s) { if (i >= 70) return; O.position.set(x, .024, z); O.rotation.set(0, 0, 0); O.scale.setScalar(s); O.updateMatrix(); this.blob.setMatrixAt(i, O.matrix); }

  // ---------- hareketli eşyalar ----------
  buildProps() {
    const mk = (fn, o = {}) => { const k = new Kit({ lo: true, ol: .014, min: .05, ...o }); fn(k); const m = k.build(this.mats, { receive: false }); m.visible = false; this.scene.add(m); return m; };
    this.mk = mk; this.miceO = [0, 1, 2].map(() => mk(M.fare)); for (const m of this.miceO) m.scale.setScalar(1.25); this.boxO = new Map(); this.disco = mk(M.disko, { min: 9 }); this.coinO = new THREE.Object3D();
  }
  syncProps(dt) {
    const g = this.g, t = this.t, fx = this.fx, C = fx.coins; let n = 0;
    for (const c of g.coins) {
      if (n >= 60) break; const u = Math.min(1, c.t / .45), left = c.life - c.t, y = u < 1 ? .3 + Math.sin(u * Math.PI) * (c.oz > 3 ? 1.6 : .8) + (c.oz > 3 ? (1 - u) * .8 : 0) : .24 + Math.abs(Math.sin(t * 3 + c.id)) * .09;
      const o = this.coinO; o.position.set(lerp(c.ox, c.x, u), y, lerp(c.oz, c.z, u)); o.rotation.y = t * 3.4 + c.id; o.scale.setScalar(left < 5 && Math.sin(t * 16) > .2 ? .001 : 1.15); o.updateMatrix(); C.setMatrixAt(n++, o.matrix); if (Math.random() < dt * .25) fx.burst('spark', o.position.x, y + .1, o.position.z, 1);
    }
    C.count = n; C.visible = n > 0; C.instanceMatrix.needsUpdate = true;
    this.miceO.forEach((o, i) => { const m = g.mice[i]; o.visible = !!m; if (!m) return; o.position.set(m.x, .014 + Math.abs(Math.sin(t * 22)) * (m.path?.length ? .03 : 0), m.z); o.rotation.y = m.ry; o.rotation.z = m.path?.length ? Math.sin(t * 22) * .1 : 0; if (m.panic > 0 && Math.random() < dt * 8) fx.burst('dust', m.x, .06, m.z, 1); });
    // kutular: kurye bırakır ya da paraşütle iner
    const live = new Set(); for (const b of g.boxes) {
      live.add(b.id); let o = this.boxO.get(b.id); if (!o) { const box = this.mk(k => M.gift(k, b.sky)), par = b.sky ? this.mk(M.parasut) : null; o = { box, par, land: !b.sky }; this.boxO.set(b.id, o); }
      const u = b.sky ? Math.min(1, b.t / 1.9) : 1, y = (1 - u) * 5.5; o.box.visible = true; if (u >= 1 && !o.land) { o.land = true; o.sq = 1; fx.burst('puff', b.x, .1, b.z, 8); } o.sq = Math.max(0, (o.sq ?? 1) - dt * 2.5); const q = Math.sin(o.sq * 12) * o.sq * .3 + (o.land ? Math.max(0, Math.sin(t * 3 + b.id)) * .05 : 0);
      o.box.position.set(b.x, .014 + y, b.z); o.box.scale.set(1.1 - q, 1.1 + q, 1.1 - q); o.box.rotation.y = .4 + (u < 1 ? Math.sin(t * 3) * .2 : 0); if (o.par) { o.par.visible = b.t < 2.5; o.par.position.set(b.x, .4 + y, b.z); o.par.rotation.z = Math.sin(t * 2.4) * .1; o.par.scale.setScalar(u < 1 ? 1 : Math.max(.01, 1 - (b.t - 1.9) / .6)); } if (o.land && Math.random() < dt * 2) fx.burst('spark', b.x, .4, b.z, 1, { w: .3, h: .3 });
    }
    for (const [id, o] of this.boxO) if (!live.has(id)) { for (const m of [o.box, o.par]) if (m) { this.scene.remove(m); this.clear(m); } this.boxO.delete(id); }
    const r = g.robot; if (r) { const lv = g.s.infra.robot; if (this.robLv !== lv) { if (this.rob) { this.scene.remove(this.rob); this.clear(this.rob); } this.rob = this.mk(k => M.robot(k, lv)); this.rob.visible = true; this.robLv = lv; } this.rob.position.set(r.x, .014, r.z); this.rob.rotation.y = r.ry; if (r.anim === 'work' && Math.random() < dt * 9) fx.burst('dust', r.x, .1, r.z, 1); } else if (this.rob) this.rob.visible = false;
    // havada uçanlar (terlik)
    for (const p of [...this.shots]) { p.t += dt * 2.3; const u = Math.min(1, p.t); p.o.visible = true; p.o.position.set(lerp(p.a.x, p.b.x, u), 1.0 + Math.sin(u * Math.PI) * .5, lerp(p.a.z, p.b.z, u)); p.o.rotation.set(p.t * 14, 0, p.t * 9); if (u >= 1) { fx.burst('star', p.b.x, 1.1, p.b.z, 8); this.rig.shake = .5; this.scene.remove(p.o); this.clear(p.o); this.shots.splice(this.shots.indexOf(p), 1); } }
    this.stage(dt);
  }
  stage(dt) { // olay sahneleri: düğün konvoyu, UFO, Çılgın Saat
    const g = this.g, t = this.t, e = g.ev, fx = this.fx;
    if (e?.type === 'konvoy') {
      this.convoy ||= [['gelin', RED], ['araba', '#36b06a'], ['dolmus'], ['araba', '#a06bff']].map(([a, c]) => this.mk(k => vehicle(k, a, c), { lo: true, ol: .02, min: .16 }));
      this.convoy.forEach((o, i) => { const x = -12 + 3 * e.t - i * 3.3; o.visible = true; o.position.set(x, -.07 + Math.abs(Math.sin(t * 10 + i)) * .03, 5.3); if (x > -13 && x < 9 && Math.random() < dt * 5) fx.burst(Math.random() < .5 ? 'confetti' : 'note', x, 1.3, 5.3, 2); });
    } else if (this.convoy?.[0].visible) for (const o of this.convoy) o.visible = false;
    if (e?.type === 'ufo') {
      this.ship ||= this.mk(ufo);
      const s = this.ship, d = Math.min(1, e.t / 2.4), park = Math.max(0, Math.min(1, (e.t - 4.2) / 1.6)), up = (e.up || 0) / 2.4; s.visible = true;
      const y = lerp(14, 3.1, 1 - (1 - d) ** 3) + park * 1.4 + up * up * 16, x = DOOR.x - park * 2.6, z = 3.2 + park * 2; s.position.set(x, y + Math.sin(t * 2.4) * .08, z); s.rotation.y = t * 1.6; s.rotation.z = Math.sin(t * 1.7) * .06;
      const on = (d > .85 && park < .15) || (e.up > .1 && up < .5); this.beam.visible = on; if (on) { this.beam.position.set(x, y / 2, z); this.beam.scale.set(1 + Math.sin(t * 20) * .04, y, 1); } if (Math.random() < dt * 6) fx.burst('spark', x + (Math.random() - .5) * 2, y, z, 1);
    } else if (this.ship?.visible) { this.ship.visible = this.beam.visible = false; }
    this.dk = damp(this.dk || 0, g.fever > 0 ? 1 : 0, 4, dt); this.extras.fever(dt); this.extras.update(dt);
  }
  buildWeather() {
    const n = 240, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); this.rs = [...Array(n)].map(() => [Math.random() * 26 - 15, Math.random() * 7, Math.random() * 6 + .5, Math.random() * 6]);
    this.rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#e6f6ff', transparent: true, opacity: .6 })); const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.snow = new THREE.Points(p, new THREE.PointsMaterial({ map: T.soft(), color: '#ffffff', size: .17, transparent: true, depthWrite: false })); for (const o of [this.rain, this.snow]) { o.frustumCulled = false; o.visible = false; this.scene.add(o); }
  }
  weather(dt) {
    const g = this.g, P = this.street.P, snow = !!P.snow || (g.season === 'yilbasi' && !P.stars), stars = !!P.stars, rain = g.rain && !snow && !stars; this.rain.visible = rain; this.snow.visible = snow || stars;
    if (rain) { const a = this.rain.geometry.attributes.position; this.rs.forEach((r, i) => { r[1] -= dt * 11; if (r[1] < 0) r[1] += 7; a.setXYZ(i * 2, r[0], r[1], r[2]); a.setXYZ(i * 2 + 1, r[0] + .03, r[1] + .3, r[2]); }); a.needsUpdate = true; }
    if (snow || stars) { const a = this.snow.geometry.attributes.position, t = this.t; this.rs.forEach((r, i) => { if (stars) { if (!this.starSet) a.setXYZ(i, Math.random() * 60 - 32, 1 + Math.random() * 12, -16 - Math.random() * 8); return; } r[1] -= dt * (g.rain ? 1.7 : .8); if (r[1] < 0) r[1] += 7; a.setXYZ(i, r[0] + Math.sin(t + r[3]) * .3, r[1], r[2]); }); this.starSet = stars; a.needsUpdate = true; } else this.starSet = false;
  }

  // ---------- oyun olaylarına tepki ----------
  on(type, d) {
    const fx = this.fx, g = this.g, p = g.player, C = this.chars, party = (x, z, n = 30) => fx.burst('confetti', x, 1.4, z, n, { w: .4 });
    switch (type) {
      case 'pcs': this.pcDirty = true; if (d.pc) { const k = DESKS[d.pc.slot]; fx.burst(d.isNew ? 'puff' : 'spark', k.x, d.isNew ? .3 : 1.1, k.z, d.isNew ? 14 : 10, { w: .5 }); if (d.isNew) { party(k.x, k.z, 20); this.shadeDirty = true; } else fx.burst('star', k.x, 1.2, k.z, 5); } break;
      case 'set': { const k = DESKS[d.pc.slot]; party(k.x, k.z, 40); fx.burst('star', k.x, 1.4, k.z, 14); break; }
      case 'look': { if (d.kind === 'desk') { this.pcDirty = true; } else if (d.kind === 'place') { this.street.build(g.s.looks.place); this.buildShell(); } else if (d.kind === 'decor' || d.kind === 'infra' || d.kind === 'equip') { this.buildDecor(); this.buildShell(); } else { this.buildShell(); this.buildDecor(); } party(this.rig.x, this.rig.z, 26); break; }
      case 'stage': this.rebuildAll(); party(this.rig.x, this.rig.z, 60); break;
      case 'level': party(p.x, p.z, 44); fx.burst('star', p.x, 1.3, p.z, 12); C.react(p.id, FACE.laugh, 2, 1); if (d.level === 6) this.buildDecor(); break;
      case 'goal': fx.burst('star', p.x, 1.5, p.z, 8); break; case 'goalsAll': party(p.x, p.z, 30); break;
      case 'coin': fx.burst('spark', d.c.x, .5, d.c.z, 3); if (d.w === p && d.n > 60) C.react(p.id, FACE.money, .8); break;
      case 'cleaned': { const z = d.d.kind === 'desk' ? d.d.z + .2 : d.d.z, y = d.d.kind === 'desk' ? .85 : .15; fx.burst('spark', d.d.x, y, z, 7, { w: .35 }); break; }
      case 'art': this.extras.art(); this.buildShell(); { const f = this.extras.frame; party(f.x + .4, f.z, 30); fx.burst('star', f.x + .3, 1.6, f.z, 10); } break;
      case 'friend': fx.burst('heart', d.c.x, 1.5, d.c.z, 5); fx.burst('star', d.c.x, 1.5, d.c.z, 6); break; case 'hello': fx.burst('heart', d.c.x, 1.5, d.c.z, 8); C.react(d.c.id, FACE.love, 2, 1); break; case 'talk': fx.burst('note', d.c.x, 1.5, d.c.z, 3); C.react(d.c.id, FACE.shock, .8, 1); break;
      case 'perk': this.buildShell(); party(3.3, SHELF.z, 46); fx.burst('star', 3.6, 1.5, SHELF.z, 16); break;
      case 'served': C.react(d.c.id, FACE.happy, 1.4, 1); break; case 'enter': if (this.chars.map.get(d.c.id)) this.chars.map.get(d.c.id).sq = .5; break;
      case 'food': fx.burst('heart', d.c.x, 1.4, d.c.z, 4); break; case 'cheer': fx.burst(d.hits < 3 ? 'spark' : 'star', d.c.x, 1.4, d.c.z, d.hits < 3 ? 4 : 10); if (d.hits >= 3) fx.burst('heart', d.c.x, 1.5, d.c.z, 3); break; case 'extend': fx.burst('heart', d.c.x, 1.4, d.c.z, 5); C.react(d.c.id, FACE.love, 1.5); break;
      case 'orderLost': fx.burst('anger', d.c.x, 1.5, d.c.z, 3); break; case 'giveUp': fx.burst('anger', d.c.x, 1.5, d.c.z, 4); break; case 'dash': fx.burst('bang', d.c.x, 1.6, d.c.z, 1); fx.burst('puff', d.c.x, .2, d.c.z, 6); break;
      case 'fault': { const k = DESKS[d.pc.slot]; fx.burst('smoke', k.x, 1.1, k.z, 6); fx.burst('bolt', k.x, 1.1, k.z, 4); break; } case 'fixed': { const k = DESKS[d.pc.slot]; fx.burst('spark', k.x, 1.1, k.z, 14, { w: .5 }); break; }
      case 'fever': this.rig.shake = .6; for (const c of g.customers) C.react(c.id, FACE.laugh, 1, 1); party(this.rig.x, this.rig.z, 60); break; case 'feverEnd': party(this.rig.x, this.rig.z, 20); break;
      case 'unbox': { const b = d.b; party(b.x, b.z, 36); fx.burst('star', b.x, .6, b.z, 12); fx.burst('puff', b.x, .2, b.z, 8); if (d.rare) fx.burst('coin', b.x, .5, b.z, 14); break; } case 'box': if (!d.b.sky) fx.burst('puff', d.b.x, .1, d.b.z, 4); break;
      case 'pet': fx.burst('heart', d.c.x, .7, d.c.z, 10); C.react(p.id, FACE.love, 1.4); break; case 'gift': fx.burst('heart', d.c.x, .6, d.c.z, 4); break; case 'mouse': fx.burst('puff', d.m.x, .2, d.m.z, 8); fx.burst('star', d.m.x, .5, d.m.z, 8); break;
      case 'caught': fx.burst('star', d.c.x, 1.3, d.c.z, 14); fx.burst('puff', d.c.x, .4, d.c.z, 8); C.react(d.c.id, FACE.dizzy, 3, 1); this.rig.shake = .5; break; case 'slipper': this.shots.push({ o: this.mk(M.terlik), a: { x: d.c.x, z: d.c.z }, b: { x: d.to.x, z: d.to.z }, t: 0 }); break;
      case 'alien': { const k = DESKS[d.pc.slot]; party(k.x, k.z, 40); fx.burst('bolt', k.x, 1.2, k.z, 14); break; } case 'duel': d.won ? party(d.c.x, d.c.z, 40) : fx.burst('sad', d.c.x, 1.6, d.c.z, 1); C.react(p.id, d.won ? FACE.laugh : FACE.sad, 2, d.won); break;
      case 'review': fx.burst(d.stars >= 4 ? 'smile' : d.stars <= 2 ? 'sad' : 'spark', d.c.x, 1.55, d.c.z, 1); break; case 'money': if (d.at && d.n >= 20 && !d.quiet) fx.burst('coin', d.at.x, 1.1, d.at.z, Math.min(12, 3 + d.n / 40)); break; case 'paid': fx.burst('coin', d.c.x, 1.1, d.c.z, Math.min(9, 3 + d.c.total / 40)); break;
      case 'drain': fx.burst('sad', SERVE.x - .8, 1.6, SERVE.z, 1); break; case 'stolen': fx.burst('bang', d.c.x, 1.7, d.c.z, 1); break; case 'poor': C.react(p.id, FACE.sad, 1); break; case 'hat': case 'ride': party(p.x, p.z, 24); fx.burst('star', p.x, 1.4, p.z, 8); C.react(p.id, FACE.love, 1.6, 1); break;
      case 'day': this.rig.dist = 26; break; case 'found': fx.burst('bang', d.c.x, 1.7, d.c.z, 1); break; case 'hidden': fx.burst('puff', d.c.x, 1.1, d.c.z, 8); break; case 'eventEnd': if (d.won) party(p.x, p.z, 24); break;
    }
  }
  // Masaların üstünde ve kafalarda duran göstergeler
  gauges(dt) {
    const g = this.g, fx = this.fx, hide = !!this.hidePc || this.quiet;
    if (!hide) for (const c of g.customers) {
      if (c.state === 'queue' && c.qi >= 0) fx.low.bar(c.x, 1.52, c.z, .52, c.patience, c.patience > .55 ? '#4fd66a' : c.patience > .28 ? '#ffc61a' : '#ff4a32');
      else if (c.state === 'play' && !c.special && !c.hidden) { const d = DESKS[c.pc.slot]; fx.low.bar(d.x - .14, 1.44, d.z - .1, .56, clamp(1 - c.playedH / c.stayH, 0, 1), '#46c8ff', .95); }
    }
    for (const p of g.s.pcs) if (p.fault && Math.random() < dt * 5) { const d = DESKS[p.slot]; if (p.fault === 'isi') { fx.burst('smoke', d.x + .5, 1.2, d.z - .1, 1); if (Math.random() < .4) fx.burst('flame', d.x + .5, 1.2, d.z - .1, 1); } else if (p.fault === 'virus') fx.burst('bolt', d.x - .1, 1.2, d.z, 1); else if (Math.random() < .4) fx.burst('smoke', d.x - .1, .85, d.z + .2, 1); }
    if (g.power && Math.random() < dt * 2.5) fx.burst('steam', 3.68, 1.52, -1.85, 1); const c = g.cat; if (c?.gift > 0 && c.gift < 1.2) fx.burst('spark', c.x, .5, c.z, 1);
    if (g.player.anim === 'run' && g.s.ride !== 'yok' && Math.random() < dt * 14) fx.burst(g.s.ride === 'hover' ? 'spark' : 'dust', g.player.x, .1, g.player.z, 1);
  }

  // ---------- kamera ----------
  resize() { this.blank = true; const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.w = w; this.h = h; this.r.setPixelRatio(this.lo ? LOW : this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 44 : 32; this.cam.updateProjectionMatrix(); }
  // Retro Çılgın Saat: ekran iri piksellerle çizilir
  lowRes(on) { on = !!on; if (on === !!this.lo) return; this.lo = on; this.canvas.classList.toggle('px', on); this.resize(); }
  zoom(f) { this.rig.tDist = clamp(this.rig.tDist * f, 7, 30); }
  cycleZoom() { const R = this.rig; R.zoom = (R.zoom + 1) % ZOOMS.length; R.tDist = ZOOMS[R.zoom]; return R.zoom; }
  rotate(a) { this.rig.tYaw = clamp(this.rig.tYaw + a, -1.25, 1.25); }
  focus(o) { this.rig.focus = o; } // {x,y,z,dist,yaw,pitch} ya da null
  peek(x, z, t = 1.6) { this.rig.peek = { x, z, t }; } // kısa süre başka bir yere bak
  camera(dt, first) {
    const R = this.rig, p = this.g.player, f = R.focus, st = STAGES[this.g.s.stage], k = first ? 1e3 : f ? 5 : 4.5, out = p.z > -.3;
    if (R.peek && (f || (R.peek.t -= dt) <= 0)) R.peek = null; const pk = R.peek;
    const tx = f ? f.x : pk ? pk.x : clamp(p.x, out ? -7 : st.xMin + 2, out ? 4.5 : X_MAX - 2) * (out ? .95 : .82), tz = f ? f.z : pk ? pk.z : Math.max(st.zMin + 2, Math.min(out ? 1.2 : -2.9, p.z - (out ? 1.4 : 2))), ty = f ? f.y : .6;
    R.x = damp(R.x, tx, k, dt); R.z = damp(R.z, tz, k, dt); R.y = damp(R.y, ty, k, dt); R.yaw = damp(R.yaw, f ? f.yaw : R.tYaw, 6, dt); R.pitch = damp(R.pitch, f ? f.pitch : .94, 6, dt); R.dist = damp(R.dist, f ? f.dist : R.tDist, first ? 1 : f ? 6 : 3.4, first ? 0 : dt); R.off = damp(R.off, R.tOff, 8, dt); R.offX = damp(R.offX, R.tOffX, 8, dt); R.shake = Math.max(0, R.shake - dt * 1.8);
    const c = Math.cos(R.pitch), q = R.shake * R.shake * .3, a = this.t * 40; this.cam.position.set(R.x + Math.sin(R.yaw) * c * R.dist + Math.sin(a) * q, R.y + Math.sin(R.pitch) * R.dist + Math.cos(a * 1.3) * q, R.z + Math.cos(R.yaw) * c * R.dist); this.cam.lookAt(R.x, R.y, R.z);
    if (Math.abs(R.off) + Math.abs(R.offX) > .5) this.cam.setViewOffset(this.w, this.h, R.offX, R.off, this.w, this.h); else if (this.cam.view) this.cam.clearViewOffset(); this.cam.updateMatrixWorld();
    for (const w of this.walls) { const inside = (this.cam.position.x - w.x) * w.nx + (this.cam.position.z - w.z) * w.nz > .3; w.full.visible = inside; w.low.visible = !inside; }
  }
  project(x, y, z, out = {}) { V.set(x, y, z).project(this.cam); out.x = (V.x * .5 + .5) * this.w; out.y = (-V.y * .5 + .5) * this.h; out.ok = V.z < 1; return out; }
  floorAt(px, py) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(px / this.w * 2 - 1, -(py / this.h) * 2 + 1), this.cam); const o = r.ray.origin, d = r.ray.direction; if (d.y > -.05) return null; const t = -o.y / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t }; }

  // ---------- kare ----------
  render(dt, sim) {
    this.t += dt; const g = this.g, t = this.t, R = this.rig, P = this.street.P; this.mats.time.value = t; if (this.pcDirty) this.buildPCs(); if (this.shadeDirty) { this.buildShade(); this.shadeDirty = false; }
    this.fx.update(sim || dt * .3); const blobs = this.chars.sync(sim); this.blob.count = Math.min(70, blobs); this.blob.instanceMatrix.needsUpdate = true; this.blob.material.opacity = this.r.shadowMap.enabled ? .28 : .5;
    this.syncDirt(); this.syncProps(sim); this.gauges(sim); this.street.update(sim, t, g); this.weather(dt); this.camera(this.started ? dt : 1, !this.started); this.started = true; this.priceBoard();
    if (this.phaseT !== g.phase) { this.phaseT = g.phase; this.openM.material.map = this.openT[g.phase === 'open' ? 0 : 1]; }
    const fr = Math.floor(t * 2.6) % 2; if (fr !== this.fr || this.scrDirty) { for (const r of this.rows.values()) if (r.scr) this.setUV(r.scr, s => this.cellOf(s), fr); if (this.tvGeo) this.setUV(this.tvGeo, () => g.power ? GAMES.futbol.cell : T.CELL.off, fr); this.fr = fr; this.scrDirty = false; }
    const hr = g.s.hour; if (this.hands) { this.hands[0].rotation.z = -hr / 12 * Math.PI * 2; this.hands[1].rotation.z = -(hr % 1) * Math.PI * 2; }
    // gün ışığı: içerisi hep aydınlık, sokak akşama döner
    const night = P.dark ? 1 : clamp((hr - 17.6) / 2.8, 0, 1), dusk = P.dark ? 0 : clamp(1 - Math.abs(hr - 18.2) / 1.9, 0, 1), grey = g.rain && !P.dark ? .85 : 1; C1.set('#ffffff').lerp(C2.set(P.night), P.dark ? .35 : night).multiplyScalar(grey); if (dusk > 0) C1.lerp(C2.set('#ffc9a0'), dusk * .45);
    this.street.mats.lit.color.copy(C1); this.street.walkMat.color.copy(C1); this.street.seaMat.color.copy(C1); this.street.setNight(P.dark ? .8 : night);
    const sky = C1.set(P.sky[0]).lerp(C2.set(P.sky[2]), night); if (dusk > 0) sky.lerp(C2.set(P.sky[1]), dusk * .85); if (g.rain && !P.dark) sky.lerp(C2.set('#9fb0c4'), .5); this.scene.background = (this.bg ||= new THREE.Color()).copy(sky); this.scene.fog ||= new THREE.Fog('#fff', 24, 52); this.scene.fog.color.copy(sky); this.scene.fog.near = Math.max(22, R.dist + 9); this.scene.fog.far = this.scene.fog.near + 26;
    const on = g.power ? 1 : 0, [tint, I] = this.tint, fk = g.s.looks.light === 'floresan' && Math.sin(t * 31) > .97 && Math.sin(t * 1.3) > .4 ? .88 : 1, dk = this.dk || 0; this.pw = damp(this.pw ?? 1, on, 9, dt); this.sun.color.set(tint).lerp(C2.set('#7f8cff'), 1 - this.pw); this.sun.intensity = lerp(.35, I, this.pw) * fk * (1 - dk * .32); this.hemi.intensity = lerp(.75, 1.95, this.pw) * (1 - dk * .3); this.hemi.color.set('#ffffff').lerp(C2.set('#8a9aff'), 1 - this.pw); if (dk > .02) { C2.setHSL(this.extras.hue(t), .9, .7); this.sun.color.lerp(C2, dk * .6); this.hemi.color.lerp(C2, dk * .3); } this.fx.faces.dim.value = lerp(.6, 1, this.pw);
    const sx = Math.round(R.x * 4) / 4, sz = Math.round((R.z - 1) * 4) / 4; this.sun.target.position.set(sx, 0, sz); this.sun.position.set(sx - 4.5, 15, sz + 5.5);
    // işaretler
    const p = g.player, Q = [p.task, ...g.queueTasks].filter(q => q && !q.auto && q.type !== 'walk'); let n = 0; for (const q of Q) { const a = this.taskPos(q); if (!a || n >= 12) continue; O.position.set(a.x, .03, a.z); O.rotation.set(0, 0, 0); O.scale.setScalar((n ? .85 : 1.05) + Math.sin(t * 6 - n) * .07); O.updateMatrix(); this.ring.setMatrixAt(n++, O.matrix); } this.ring.count = n; this.ring.instanceMatrix.needsUpdate = true;
    this.me.position.set(p.x, .028, p.z); this.me.scale.setScalar(1 + Math.sin(t * 3) * .05); this.me.visible = !this.hidePc; if (g.fever > 0) this.me.material.color.setHSL(t % 1, 1, .6); else this.me.material.color.set(YEL);
    if (this.hint) { this.arrow.visible = true; this.arrow.position.set(this.hint.x, this.hint.y + .3 + Math.abs(Math.sin(t * 4)) * .22, this.hint.z); this.arrow.rotation.y = t * 1.8; } else this.arrow.visible = false;
    this.scene.updateMatrixWorld(); this.chars.faces(sim); this.fx.end();
    this.r.info.reset(); this.r.setClearAlpha(1); this.r.render(this.scene, this.cam); this.blank = false;
  }
  taskPos(q) { switch (q.type) { case 'serve': return SERVE; case 'fuse': return FUSE; case 'modem': return MODEM; case 'atari': return this.g.atariSpot; case 'phone': return PHONE; case 'repair': { const d = DESKS[q.target.slot]; return { x: d.x, z: d.z + .9 }; } case 'deliver': case 'hide': case 'wake': case 'talk': return q.target.pc ? { x: q.target.x, z: q.target.z + .3 } : null; } return q.target; }
}
