// Karakterlerin ekrandaki hâli: iskelet pozları, yüz ifadeleri, ellerindeki eşyalar, kedi.
import * as THREE from 'three';
import { Kit, skinMesh } from './kit.js';
import { BONES, CAT_BONES, personGeo, catGeo } from './people.js';
import { FACE } from './fx.js';
import { who } from './data.js';
import { SEASONS } from './story.js';
import * as M from './models.js';

const ARMS = [['uaL', 'faL', 'thL', 'shL'], ['uaR', 'faR', 'thR', 'shR']], TAU = Math.PI * 2;
const turn = (from, to) => { const d = to - from; return Math.atan2(Math.sin(d), Math.cos(d)); };
const NOFACE = new Set(['uzayli', 'hirsiz']), BARE = new Set(['melike', 'nuri', 'gizli', 'deniz', 'nine', 'turist', 'cemal']); // sezon şapkası takmayanlar

// Çılgın Saat dansları. s: oturuyor, u: kişiye özel faz (halayda herkes aynı anda oynar)
function dance(P, kind, t, u, s) {
  const b = Math.sin(t * 7 + u), h = Math.sin(t * 3.5 + u);
  if (kind === 'halay') { P.ua = [-.25, -.25]; P.uz = [-1.35 + b * .12, 1.35 + b * .12]; P.fa = [-.12, -.12]; P.y += Math.abs(b) * .07; P.sz = h * .16; P.hz = -h * .2; P.th = [-Math.max(0, h) * 1.0, -Math.max(0, -h) * 1.0]; P.sh = [Math.max(0, h) * .5, Math.max(0, -h) * .5]; }
  else if (kind === 'uzay') { const f = Math.sin(t * 1.4 + u), e = Math.cos(t * 1.1 + u * 1.7); P.y += .42 + f * .16; P.bx = e * .45; P.bz = Math.sin(t * .8 + u) * .5; P.ua = [-1.2 + f * .4, -1.1 - e * .4]; P.uz = [-.9, .9]; P.fa = [-.5, -.5]; P.th = [-.6 + e * .3, -.4 - e * .3]; P.sh = [.7, .9]; P.sx = 0; P.hx = -.2; }
  else if (kind === 'retro') { const q = Math.floor(t * 4 + u) % 4; P.ua = q % 2 ? [-1.57, 0] : [0, -1.57]; P.fa = q > 1 ? [-1.57, 0] : [0, -1.57]; P.uz = q % 2 ? [0, 1.2] : [-1.2, 0]; P.hy = [-.6, 0, .6, 0][q]; P.sz = q % 2 ? .12 : -.12; P.y += q % 2 ? .04 : 0; }
  else if (kind === 'kafa') { P.hz = h * .32; P.hx = b * .1; P.sz = -h * .1; P.ua = [-1.9 + b * .5, -1.9 - b * .5]; P.fa = [-1.6, -1.6]; P.uz = [-.5, .5]; P.y += Math.abs(b) * .035; }
  else { P.ua = h > 0 ? [-2.85, -.5] : [-.5, -2.85]; P.uz = h > 0 ? [-.55, .5] : [-.5, .55]; P.fa = [-.25, -.25]; P.sz = h * .22; P.hz = -h * .2; P.y += Math.abs(b) * .05; if (!s) P.th = [-Math.max(0, b) * .3, -Math.max(0, -b) * .3]; }
}

// Gölge kalıbı: ayrıntılı gövdeyi gölge haritasına ikinci kez çizmek yerine kemiklere oturan basit yuvarlaklar gölge düşürür.
// Kalabalık günde karedeki üçgenlerin üçte birini kurtarır. [kemik, kemiğe göre yeri, yarıçapları]
const SHADE = [['head', [0, .25, 0], [.3, .28, .29]], ['spine', [0, .14, 0], [.2, .2, .16]], ['hip', [0, 0, 0], [.18, .11, .15]],
  ...['L', 'R'].flatMap(k => [['ua' + k, [0, -.07, 0], [.07, .12, .07]], ['fa' + k, [0, -.08, 0], [.065, .13, .065]], ['th' + k, [0, -.08, 0], [.085, .13, .09]], ['sh' + k, [0, -.1, .02], [.08, .12, .11]]])
].map(([b, o, r]) => [b, new THREE.Matrix4().makeTranslation(...o).scale(new THREE.Vector3(...r))]);
const MX = new THREE.Matrix4(), CROWD = 60;

export class Chars {
  constructor(view) { this.v = view; this.g = view.g; this.map = new Map(); this.geo = new Map(); this.foods = new Map(); this.t = 0;
    const m = this.sh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshBasicMaterial(), CROWD * SHADE.length); m.castShadow = true; m.frustumCulled = false; m.count = m.n = 0; view.scene.add(m);
    m.onBeforeShadow = () => { m.count = m.n; }; m.onAfterShadow = () => { m.count = 0; }; // yalnızca gölge haritasında var, ekranda hiç çizilmez
  }

  person(type, seed, hat = '') { const key = type + seed + hat; if (!this.geo.has(key)) this.geo.set(key, personGeo(type, seed, hat)); return this.geo.get(key); }
  make(type, seed, hat) {
    const { m, B } = skinMesh(this.person(type, seed, hat), this.v.mats.lit, BONES, 1.4), root = new THREE.Group(), tilt = new THREE.Group();
    tilt.add(m); root.add(tilt); this.v.scene.add(root);
    return { root, tilt, m, B, type, ph: Math.random() * 6, props: {}, ry: 0, hop: 0, sq: 0, em: Math.random(), blink: Math.random() * 4, look: 0 };
  }
  drop(ch) { this.v.scene.remove(ch.root); ch.m.skeleton.dispose(); }

  // ---------- eldeki eşyalar ----------
  prop(ch, name, make) { return ch.props[name] ||= (() => { const k = new Kit({ lo: true, ol: .012, min: .05 }); make(k); const o = k.build(this.v.mats, { receive: false }); ch.tilt.add(o); return o; })(); }
  food(f) { if (!this.foods.has(f)) { const k = new Kit({ lo: true, ol: .008, min: .04 }); M.food(k, f); this.foods.set(f, k.build(this.v.mats, { cast: false, receive: false })); } return this.foods.get(f).clone(); }
  tray(ch, items) {
    const sig = items.map(i => i.food).join(), o = this.prop(ch, 'tray', k => { k.cyl(.23, .21, .02, '#bcc6d8', 0, 0, 0, { seg: 18 }); k.tor(.225, .014, '#e3e9f2', 0, .012, 0, { rx: Math.PI / 2, seg: 18, ol: 0 }); }); o.visible = true;
    if (o.sig !== sig) { o.sig = sig; for (const c of [...o.children]) if (c.isGroup) o.remove(c); const n = Math.min(items.length, 7); for (let i = 0; i < n; i++) { const f = this.food(items[i].food), a = i / Math.max(1, n - (n > 4 ? 1 : 0)) * TAU, r = n === 1 || (n > 4 && i === n - 1) ? 0 : .12; f.position.set(Math.cos(a) * r, .012, Math.sin(a) * r); f.scale.setScalar(n > 3 ? 1.05 : 1.35); o.add(f); } }
    return o;
  }

  // ---------- poz ----------
  pose(ch, a, dt) {
    const g = this.g, B = ch.B, t = this.t, an = a.anim, pl = a.role === 'player', fever = g.fever > 0, kind = fever ? g.feverKind : '', tray = a.tray?.length > 0, box = an === 'carrybox';
    const moved = Math.hypot(a.x - (ch.px ?? a.x), a.z - (ch.pz ?? a.z)); ch.px = a.x; ch.pz = a.z; ch.v = ch.v == null ? 0 : ch.v + (Math.min(8, moved / Math.max(dt, .001)) - ch.v) * Math.min(1, dt * 12);
    const run = an === 'run' || (pl && ch.v > 2.4) || (a.state === 'dash'), walk = an === 'walk' || run || an === 'carry' || box, ride = pl && g.s.ride !== 'yok' ? g.s.ride : null, glide = ride && walk;
    if (walk) ch.ph += dt * (run ? 17 : 10.5);
    const s = Math.sin(ch.ph), c = Math.cos(ch.ph), P = { y: 0, bx: 0, bz: 0, sx: 0, sy: 0, sz: 0, hx: 0, hy: 0, hz: 0, ua: [0, 0], uz: [-.12, .12], fa: [-.2, -.2], th: [0, 0], sh: [0, 0], tz: [0, 0] };
    let fast = 11, dz = 0, ry = a.ry;
    if (glide) { // kaykay, scooter, paten: ayaklar yerinde, gövde eğilir
      if (ride === 'paten') { P.th = [s * .35 - .1, -s * .35 - .1]; P.sh = [.3, .3]; P.tz = [-.12, .12]; P.ua = [-s * .6, s * .6]; P.uz = [-.6, .6]; }
      else if (ride === 'scooter') { P.ua = [-1.1, -1.1]; P.fa = [-.35, -.35]; P.uz = [.05, -.05]; P.th = [-.08, .12]; P.sh = [.1, .1]; }
      else { P.sy = .7; P.hy = -.6; P.th = [-.3, .3]; P.sh = [.35, .35]; P.uz = [-1.1 + s * .1, 1.1 + s * .1]; P.ua = [.1, -.1]; }
      P.sx = .16; fast = 12;
    } else if (walk) {
      const k = run ? 1.05 : .72; P.th = [s * k, -s * k]; P.sh = [Math.max(0, -c) * k * 1.3 + .05, Math.max(0, c) * k * 1.3 + .05]; P.ua = [-s * k, s * k]; P.fa = run ? [-1.5, -1.5] : [-.5, -.5]; P.y = Math.abs(c) * (run ? .055 : .035); P.sx = run ? .2 : .05; P.sz = s * .07; P.hz = -s * .05; P.sy = s * .12; fast = 24;
    }
    if (tray) { P.ua = [-.75, -.75]; P.fa = [-.95, -.95]; P.uz = [-.18, .18]; P.sx = Math.min(P.sx, .04); }
    if (box) { P.ua = [-1.05, -1.05]; P.fa = [-.5, -.5]; P.uz = [-.1, .1]; P.sx = -.06; }
    if (an === 'idle' || an === 'look') {
      const b = Math.sin(t * 2.2 + ch.ph); P.sx = b * .02; P.y = b * .004; P.hy = Math.sin(t * .7 + a.id) * .35; P.hx = Math.sin(t * .9 + a.id * 2) * .05;
      if (pl) { if ((a.idleT || 0) > .5 && !tray) ry = .25; P.uz = [-.16, .16]; }
      if (a.state === 'queue') {
        P.hy = -.75 + Math.sin(t * .5 + a.id) * .35; // yüzü bize dönük dursun
        if (fever) { P.y = Math.abs(Math.sin(t * 7 + a.id)) * .07; P.sz = Math.sin(t * 7 + a.id) * .2; P.ua = [-2.7, -2.7]; P.uz = [-.35 + Math.sin(t * 7) * .3, .35 + Math.sin(t * 7) * .3]; P.fa = [-.3, -.3]; }
        else if (a.patience < .4) { P.ua = [-.75, -.75]; P.fa = [-1.55, -1.55]; P.uz = [.35, -.35]; P.sh = [Math.max(0, Math.sin(t * 11)) * .3, 0]; P.th = [-Math.max(0, Math.sin(t * 11)) * .22, 0]; P.hz = .08; }
        else if (a.patience < .7) { P.ua = [-.1, -.55]; P.fa = [-.2, -1.9]; P.uz = [-.12, -.25]; P.hx = .18; } // telefona bakar
      }
      if (an === 'look') { P.hy = Math.sin(t * 2.2) * .9; P.ua = [-.8, -.35]; P.fa = [-1.2, -.6]; }
      if (pl && fever && !tray) dance(P, kind, t, 0, false); if (a.state === 'queue' && kind && kind !== 'disko') dance(P, kind, t, kind === 'halay' ? 0 : a.id, false);
      if (a.special === 'anne') { P.uz = [-.75, .75]; P.ua = [.1, .1]; P.fa = [-1.5, -1.2]; P.sx = .1; }
      if (a.state === 'duel') { P.ua = [-1.25 + Math.sin(t * 6) * .15, 0]; P.fa = [-.2, -.2]; P.uz = [-.1, .6]; }
    }
    if (an === 'sit') {
      const u = a.id * 1.7, j = Math.sin(t * 15 + u * 3), n = a.need, bad = a.pc?.fault || !g.power, lag = !bad && a.fps < who(a.type).fps * .6;
      P.y = .135; P.th = [-1.5, -1.5]; P.sh = [1.4, 1.4]; P.tz = [-.09, .09]; dz = -.05; P.ua = [-.95, -.88]; P.fa = [-.42 + j * .07, -.46 - j * .06]; P.uz = [.02, -.1]; P.sx = .13 + Math.sin(t * .8 + u) * .04; P.hy = Math.sin(t * .8 + u) * .14; P.hx = .05 + Math.sin(t * 1.3 + u) * .04;
      if (fever) { P.y += Math.abs(Math.sin(t * 7 + u)) * .035; P.hz = Math.sin(t * 7 + u) * .22; P.sz = Math.sin(t * 7 + u) * .1; if (Math.sin(t * 1.1 + u) > .1) { P.ua = [-2.8, -2.8]; P.fa = [-.3, -.3]; P.uz = [-.3 + Math.sin(t * 7) * .25, .3 + Math.sin(t * 7) * .25]; } }
      else if (bad) { P.ua = [-2.5, -2.5]; P.fa = [-1.5 + Math.sin(t * 9) * .15, -1.5 - Math.sin(t * 9) * .15]; P.uz = [.1, -.1]; P.sx = -.05; P.hx = -.15; P.sy = Math.sin(t * 3) * .15; }
      else if (a.eatT > 0) { P.ua = [-.9, -1.3]; P.fa = [-.5, -1.9 + Math.sin(t * 10) * .15]; P.hx = -.08; }
      else if (n?.k === 'order') { P.sy = -.95; P.hy = -1.2; P.uz = [-.1, .35]; P.ua = [-.3, -2.75]; P.fa = [-.4, -.25 + Math.sin(t * 9) * .3]; P.sx = 0; P.hx = -.12; } // bize dönüp el kaldırır
      else if (n?.k === 'sure') { P.sy = -.9; P.hy = -1.2; P.ua = [-1.2, -1.2]; P.fa = [-1.5, -1.5]; P.uz = [.35, -.35]; P.sx = 0; P.hx = -.05; P.y += Math.abs(Math.sin(t * 6)) * .02; } // yalvarır
      else if (n?.k === 'gaz') { P.sx = .32; P.hx = -.1; P.y += Math.abs(Math.sin(t * 13)) * .02; }
      else if (lag && Math.sin(t * .9 + u) > .55) { P.ua = [-1 + Math.max(0, Math.sin(t * 14)) * -.8, -.88]; P.fa = [-.6, -.46]; P.sx = .2; } // masaya vurur
      else if (Math.sin(t * .53 + u) > .95 && a.type !== 'amca') { P.ua = [-2.9, -2.9]; P.fa = [-.2, -.2]; P.uz = [-.3, .3]; P.sx = -.1; } // kazandı
      if (kind && kind !== 'disko' && !a.mom && !bad) { const up = kind === 'halay'; if (up) { P.th = [0, 0]; P.sh = [0, 0]; P.tz = [0, 0]; P.y = .46; P.sx = P.sy = P.hx = P.hy = 0; ry = 0; } dance(P, kind, t, up ? 0 : u, !up); } // halayda sandalyenin üstüne çıkılır
      else if (a.talk && !fever) { P.sy = -.95; P.hy = -1.15; P.uz = [-.1, .3]; P.ua = [-.3, -2.6]; P.fa = [-.4, -.3 + Math.sin(t * 6) * .35]; P.sx = 0; P.hx = -.1; P.hz = Math.sin(t * 2) * .12; }
      if (a.mom && !a.hidden) { P.sx = .55; P.hx = .2; P.ua = [-2.4, -2.4]; P.fa = [-2, -2]; }
    }
    if (an === 'hide') { P.y = .1; P.th = [-1.5, -1.5]; P.sh = [1.4, 1.4]; P.ua = [-.9, -.9]; P.fa = [-.5, -.5]; P.sx = .3; P.hx = .15; dz = -.05; P.hz = Math.sin(t * 22) * .015; }
    if (an === 'sleep') { P.y = .12; P.th = [-1.5, -1.5]; P.sh = [1.4, 1.4]; P.sx = .5 + Math.sin(t * 1.6) * .03; P.hx = .3; P.hz = .3; P.ua = [-.8, -.8]; P.fa = [-1.2, -1.2]; P.uz = [.3, -.3]; dz = -.05; fast = 5; }
    if (an === 'shock') { P.y = .2; P.th = [-1.2, -1.2]; P.sh = [1, 1]; P.ua = [-2.6, -2.6]; P.fa = [-.2, -.2]; P.uz = [-.6, .6]; P.sx = -.15; fast = 30; }
    if (an === 'cheer') { const sit = !!a.pc && a.state === 'play', w = Math.sin(t * 13 + a.id); P.y = (sit ? .16 : 0) + Math.abs(w) * .06; if (sit) { P.th = [-1.5, -1.5]; P.sh = [1.4, 1.4]; dz = -.05; } P.ua = [-2.8, -2.8]; P.uz = [-.35 + w * .25, .35 + w * .25]; P.fa = [-.25, -.25]; P.hz = w * .1; }
    if (an === 'work') { const j = Math.sin(t * 13); P.ua = [-1.15 + j * .2, -1.15 - j * .2]; P.fa = [-.6 - j * .25, -.6 + j * .25]; P.uz = [.05, -.05]; P.sx = .26; P.hx = .1; }
    if (an === 'mop') { const j = Math.sin(t * 11); P.ua = [-1.0 + j * .4, -.75 + j * .4]; P.fa = [-.5, -.75]; P.uz = [.35, .05]; P.sx = .26; P.sy = j * .3; P.hx = .15; P.th = [.14, -.14]; }
    if (an === 'pet') { const j = Math.sin(t * 9); P.y = -.12; P.th = [-1.1, -.5]; P.sh = [1.5, 1.2]; P.sx = .55; P.ua = [-1.3, -.2]; P.fa = [-.3 + j * .25, -.4]; P.uz = [.2, .1]; P.hx = -.2; }

    const k = 1 - Math.exp(-dt * fast), L = (o, p, v) => { o[p] += (v - o[p]) * k; }, H = ch.hop > 0 ? Math.sin(Math.min(1, ch.hop) * Math.PI) * .26 : 0; ch.hop = Math.max(0, ch.hop - dt * 2.6);
    B.hip.position.y += (.4 + P.y - B.hip.position.y) * Math.max(k, .35); L(B.hip.rotation, 'x', P.bx); L(B.hip.rotation, 'z', P.bz); ch.hs = (ch.hs || 1) + ((kind === 'kafa' ? 1.9 + Math.sin(t * 7 + a.id) * .08 : 1) - (ch.hs || 1)) * Math.min(1, dt * 6); B.head.scale.setScalar(ch.hs);
    L(B.spine.rotation, 'x', P.sx); L(B.spine.rotation, 'y', P.sy); L(B.spine.rotation, 'z', P.sz); L(B.head.rotation, 'x', P.hx); L(B.head.rotation, 'y', P.hy); L(B.head.rotation, 'z', P.hz);
    ARMS.forEach(([ua, fa, th, sh], i) => { L(B[ua].rotation, 'x', P.ua[i]); L(B[ua].rotation, 'z', P.uz[i]); L(B[fa].rotation, 'x', P.fa[i]); L(B[th].rotation, 'x', P.th[i]); L(B[th].rotation, 'z', P.tz[i]); L(B[sh].rotation, 'x', P.sh[i]); });
    ch.dz = (ch.dz || 0) + (dz - (ch.dz || 0)) * Math.min(1, dt * 10); const lift = ride ? { paten: .05, kaykay: .12, scooter: .15, hover: .2 + Math.sin(t * 4) * .025 }[ride] : 0;
    ch.root.position.set(a.x, .014 + lift + H, a.z + ch.dz); const d = turn(ch.ry, ry); ch.ry += d * Math.min(1, dt * 15); ch.root.rotation.y = ch.ry;
    ch.bank = (ch.bank || 0) + (Math.max(-.3, Math.min(.3, glide ? d * .8 : 0)) - (ch.bank || 0)) * Math.min(1, dt * 8); ch.tilt.rotation.z = -ch.bank;
    ch.sq = Math.max(0, ch.sq - dt * 3.4); const q = Math.sin(ch.sq * 9) * ch.sq * .22; ch.root.scale.set(1 - q * .6, 1 + q, 1 - q * .6); // yaylanma

    // eşyalar
    for (const n in ch.props) ch.props[n].visible = false;
    if (tray) this.tray(ch, a.tray).position.set(0, .56 + P.y, .34);
    else if (an === 'mop') { const o = this.prop(ch, 'mop', M.mop), j = Math.sin(t * 11); o.visible = true; o.scale.setScalar(.8); o.position.set(.04 + j * .16, 0, .42); o.rotation.set(-.35, 0, j * .16); }
    if (box) { const o = this.prop(ch, 'koli', M.koli); o.visible = true; o.position.set(0, .66, .36); }
    if (a.hidden) { const o = this.prop(ch, 'karton', M.karton); o.visible = true; o.position.set(0, 1.06 + P.y + Math.sin(t * 22) * .004, .12); o.rotation.y = Math.PI + Math.sin(t * 1.4) * .15; }
    if (kind === 'kopuk' && !a.hidden) { const o = this.prop(ch, 'foam', k => { for (const [x, y, z, r] of [[0, .09, -.02, .17], [-.13, .03, .04, .12], [.14, .02, .02, .12], [.03, .2, 0, .1], [-.02, .02, .15, .1]]) k.ball(r, '#ffffff', x, y, z, { seg: 9 }); }); if (o.parent !== B.head) { B.head.add(o); o.position.set(0, .43, -.01); } o.visible = true; }
    if (ride) { const o = this.prop(ch, 'r' + ride, M.rideM[ride]); o.visible = true; o.position.y = -lift + (ride === 'hover' ? Math.sin(t * 4) * .025 : 0); o.rotation.y = ride === 'kaykay' || ride === 'hover' ? 0 : 0; }
  }

  // ---------- yüz ----------
  react(id, face, sec = 1.2, hop) { const c = this.map.get(id); if (!c) return; c.mood = face; c.moodT = sec; if (hop) c.hop = 1; }
  faceOf(ch, a) {
    const g = this.g, F = FACE; if (ch.moodT > 0) return ch.mood;
    if (a.role === 'player') return a.busy || a.anim === 'work' ? F.focus : g.fever > 0 ? F.laugh : ['elektrik', 'internet', 'hacker'].includes(g.eventActive) ? F.shock : g.combo >= 4 || a.tray.length ? F.happy : F.normal;
    if (a.role) return g.fever > 0 ? F.laugh : a.anim === 'work' ? F.focus : F.normal;
    if (a.hack && g.ev?.found) return F.mask;
    switch (a.special) { case 'anne': return a.state === 'leave' && a.told ? F.happy : F.angry; case 'dayi': return F.money; case 'unlu': return F.laugh; case 'rakip': return a.state === 'leave' ? F.sad : F.smirk; case 'memur': return F.bored; case 'yakalandi': return F.dizzy; }
    if (a.state === 'dash') return F.laugh; if (a.state === 'leave') return { angry: F.angry, full: F.sad, mom: F.cry }[a.leaveHow] ?? (a.sat > 75 ? F.love : a.sat < 50 ? F.sad : F.happy); if (a.state === 'toPay') return a.sat > 65 ? F.happy : a.sat < 45 ? F.angry : F.normal;
    if (a.state === 'queue') return g.fever > 0 ? F.laugh : a.patience < .3 ? F.angry : a.patience < .55 ? F.bored : F.normal;
    if (a.state === 'play') {
      const n = a.need?.k; if (a.mom) return F.shock; if (a.pc?.fault || !g.power) return a.faultT > 8 ? F.angry : F.shock; if (a.wokeT > 0) return F.shock; if (n === 'uyku') return F.sleep; if (a.cheerT > 0 || g.fever > 0) return F.laugh; if (a.eatT > 0) return F.love;
      if (a.talk) return a.who === 'elif' || a.who === 'murat' ? F.love : F.happy; if (n === 'sure') return F.sad; if (n === 'gaz') return F.focus; if (n === 'order') return a.need.t > a.need.T * .6 ? F.sad : F.happy; const r = a.fps / who(a.type).fps; return r < .6 ? F.angry : r > .95 ? F.smirk : F.focus;
    }
    return F.normal;
  }

  // Takvim günlerinde müşterilerin üçte biri de şapkalı gelir
  partyHat(a, type) { const s = this.g.season; return s && !a.role && !a.special && a.seed % 3 === 0 && !BARE.has(type) ? SEASONS[s].hat : ''; }

  // ---------- kare ----------
  sync(dt) {
    this.t += dt; const g = this.g, v = this.v, seen = new Set(), fx = v.fx; let n = 0;
    for (const a of [g.player, ...g.staff, ...g.customers]) {
      seen.add(a.id); const type = a.role || (a.special === 'yakalandi' ? 'hirsiz' : a.special) || a.who || a.type, hat = a.role === 'player' ? g.s.hat : this.partyHat(a, type); let ch = this.map.get(a.id);
      if (ch && ch.hat !== hat) { ch.m.geometry = this.person(type, 1, hat); ch.hat = hat; ch.sq = 1; }
      if (!ch) { ch = this.make(type, a.role || a.special || a.who ? 1 : a.seed % 7, hat); ch.hat = hat; ch.ry = a.ry; this.map.set(a.id, ch); }
      ch.moodT = Math.max(0, (ch.moodT || 0) - dt); this.pose(ch, a, dt);
      const R = v.rig, hide = v.hidePc && (a.pc === v.hidePc || (a.state !== 'play' && Math.hypot(a.x - R.x, a.z - R.z) < 1.9)); ch.root.visible = !hide; if (hide) continue;
      v.blobAt(n++, a.x, ch.root.position.z, a.role === 'player' ? 1.15 : 1); this.emote(ch, a, dt, fx);
    }
    for (const [id, ch] of this.map) if (!seen.has(id)) { this.drop(ch); this.map.delete(id); }
    n = this.catSync(dt, n); return n;
  }
  shade() {
    const m = this.sh; m.n = 0; if (!this.v.r.shadowMap.enabled) return; let k = 0;
    for (const ch of this.map.values()) { if (!ch.root.visible || !ch.tilt.visible || k >= CROWD * SHADE.length) continue; for (const [b, l] of SHADE) m.setMatrixAt(k++, MX.multiplyMatrices(ch.B[b].matrixWorld, l)); }
    m.n = k; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, k * 16); m.instanceMatrix.needsUpdate = true;
  }
  faces(dt) {
    this.shade(); const F = this.v.fx.faces; F.begin();
    for (const a of [this.g.player, ...this.g.staff, ...this.g.customers]) {
      const ch = this.map.get(a.id); if (!ch?.root.visible || a.hidden || NOFACE.has(ch.type)) continue;
      let f = this.faceOf(ch, a); ch.blink -= dt; if (ch.blink < 0) ch.blink = 2 + Math.random() * 4; if (ch.blink < .13 && [0, 2, 3, 7, 12].includes(f)) f = FACE.blink; F.put(ch.B.head, f);
    }
    F.end();
  }
  // Kafanın üstünden çıkan küçük işaretler
  emote(ch, a, dt, fx) {
    if ((ch.em -= dt) > 0) return; ch.em = .7 + Math.random() * .5; const g = this.g, x = a.x, y = 1.45, z = a.z; if (a.role) { if (g.fever > 0) fx.burst('note', x, y, z, 1); return; }
    if (a.state === 'queue') { if (a.patience < .3) fx.burst('anger', x + .15, y, z, 1); } else if (a.state === 'dash') { fx.burst('dust', x, .1, z, 2); ch.em = .12; }
    else if (a.special === 'anne' && a.state !== 'leave') fx.burst('anger', x + .2, y, z, 1); else if (a.state === 'leave' && a.leaveHow === 'mom') fx.burst('drop', x, 1.1, z, 3);
    else if (a.state === 'play') {
      const n = a.need?.k; if (n === 'uyku') fx.burst('zzz', x + .1, 1.35, z, 1); else if (n === 'gaz') { fx.burst('drop', x, 1.3, z, 2); ch.em = .35; } else if (g.fever > 0) fx.burst('note', x, 1.4, z, 1); else if (a.hack && g.ev) { fx.burst('hack', x, 1.2, z - .5, 2, { w: .25 }); ch.em = .3; }
      else if (a.special === 'unlu') fx.burst('heart', x, 1.4, z, 1); else if (a.fps < who(a.type).fps * .5 && Math.random() < .3) fx.burst('anger', x, y, z, 1);
    }
  }

  // ---------- kedi ----------
  catSync(dt, n) {
    const a = this.g.cat, v = this.v, t = this.t; if (!a) { if (this.cat) this.cat.root.visible = false; return n; }
    if (!this.cat) { const { m, B } = skinMesh(catGeo(), v.mats.lit, CAT_BONES, .7); m.castShadow = true; const root = new THREE.Group(); root.add(m); v.scene.add(root); this.cat = { root, m, B, ry: 0, y: 0, ph: 0, em: 1 }; }
    const c = this.cat, B = c.B, an = a.anim, go = an === 'walk' || an === 'run'; c.root.visible = !v.hidePc || Math.hypot(a.x - v.rig.x, a.z - v.rig.z) > 1.6; if (go) c.ph += dt * (an === 'run' ? 20 : 12);
    const s = Math.sin(c.ph), k = 1 - Math.exp(-dt * 12), L = (o, p, q) => { o[p] += (q - o[p]) * k; }, sit = an === 'sit' || an === 'love', nap = an === 'sleep';
    L(B.body.rotation, 'x', sit ? -.5 : 0); L(B.body.position, 'y', nap ? .13 : sit ? .22 : .24 + (go ? Math.abs(s) * .02 : 0)); L(B.head.rotation, 'x', sit ? .5 : nap ? .45 : 0); L(B.head.rotation, 'z', an === 'love' ? Math.sin(t * 5) * .3 : nap ? .5 : Math.sin(t * .8) * .08); L(B.head.rotation, 'y', sit ? Math.sin(t * .6) * .4 : 0);
    const leg = go ? .85 : 0; L(B.fl.rotation, 'x', nap ? -1.4 : sit ? .5 : s * leg); L(B.fr.rotation, 'x', nap ? -1.4 : sit ? .5 : -s * leg); L(B.bl.rotation, 'x', nap || sit ? -1.2 : -s * leg); L(B.br.rotation, 'x', nap || sit ? -1.2 : s * leg);
    B.t1.rotation.y = Math.sin(t * (an === 'love' ? 7 : 2.4)) * .35; B.t2.rotation.y = Math.sin(t * (an === 'love' ? 7 : 2.4) - .8) * .5; L(B.t1.rotation, 'x', nap ? -1.2 : sit ? -.4 : 0);
    c.y += ((a.y || 0) - c.y) * Math.min(1, dt * 10); const jump = Math.abs((a.y || 0) - c.y) > .1 ? .12 : 0; c.ry += turn(c.ry, a.ry) * Math.min(1, dt * 12); const kind = this.g.fever > 0 ? this.g.feverKind : ''; c.fl = (c.fl || 0) + ((kind === 'uzay' ? .5 + Math.sin(t * 1.6) * .15 : 0) - (c.fl || 0)) * Math.min(1, dt * 4); c.hs = (c.hs || 1) + ((kind === 'kafa' ? 1.8 : 1) - (c.hs || 1)) * Math.min(1, dt * 6); B.head.scale.setScalar(c.hs); c.root.position.set(a.x, .014 + c.y + jump + c.fl, a.z); c.root.rotation.y = c.ry; c.root.scale.setScalar(1.12);
    if (!a.y) v.blobAt(n++, a.x, a.z, .7); if ((c.em -= dt) < 0) { c.em = .9; if (nap) v.fx.burst('zzz', a.x, .55 + c.y, a.z, 1, { size: .7 }); if (an === 'love') { v.fx.burst('heart', a.x, .7, a.z, 2); c.em = .35; } }
    return n;
  }
}
