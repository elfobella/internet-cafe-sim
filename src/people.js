// Karakterler: kısa boylu, kocaman kafalı insanlar ve kedi. Yüzler ayrı bir atlastan gelir (fx.js).
// Yüzleri +z yönüne bakar, ayak tabanı y = 0.
import { Kit, skinGeo } from './kit.js';

export const BONES = [
  ['hip', -1, 0, .4], ['spine', 0, 0, .47], ['head', 1, 0, .79],
  ['uaL', 1, -.185, .72], ['faL', 3, -.22, .57], ['uaR', 1, .185, .72], ['faR', 5, .22, .57],
  ['thL', 0, -.085, .37], ['shL', 7, -.085, .2], ['thR', 0, .085, .37], ['shR', 9, .085, .2],
];
export const HEAD = { y: 1.03, r: .255, sx: 1.08, sy: .97 }; // yüz çıkartması buna göre oturur
const SKIN = ['#ffd2ae', '#f4bd92', '#dda274', '#b57a50', '#ffdcc2'], HAIR = ['#3a2418', '#5b3820', '#26222c', '#8a5226', '#d79a45', '#a8452a'];
const INK = '#2b2330', W = '#fbf8f0';

// Kıyafet ve saç: her müşteri türü uzaktan ve tepeden tanınsın
function outfit(type, r) {
  const o = { skin: SKIN[r(5)], hair: HAIR[r(6)], top: ['#ff5a4a', '#3b8cf0', '#36b06a', '#ffb12e', '#9a5fd0', '#ff7fae', '#18a79b'][r(7)], bot: ['#3a5688', '#4a4f5e', '#7a6248', '#2f3340', '#5a7fae'][r(5)], shoe: [W, '#ff5a4a', '#ffc61a', '#2f3340'][r(4)], style: ['kisa', 'dag', 'uzun', 'topuz', 'kivir', 'kure'][r(6)], face: 1, s: 1 };
  const set = {
    ogrenci: { bag: ['#ff5a4a', '#3b8cf0', '#ffb12e', '#36b06a'][r(4)] },
    cocuk: { s: .82, cap: ['#ff5a4a', '#3b8cf0', '#36b06a'][r(3)], propeller: 1, stripes: 1, bot: '#3b6fb8', shorts: 1 },
    amca: { hair: '#c9c6c2', style: 'kel', top: ['#8a6f4a', '#5f7a62', '#7a5560'][r(3)], bot: '#5b5148', flat: ['#6b5a45', '#4a4f5e'][r(2)], mus: '#c9c6c2', vest: 1, belly: 1.16, shoe: '#4a3428' },
    ofis: { top: '#eef3fa', bot: '#33405c', shoe: INK, tie: ['#e5341f', '#3b8cf0', '#36b06a'][r(3)], glasses: 1, style: ['kisa', 'topuz', 'uzun'][r(3)] },
    oyuncu: { top: ['#2f3340', '#3d2f5a', '#1f4a4a'][r(3)], hood: 1, phones: ['#5dff9a', '#ff5ad0', '#4ad8ff'][r(3)], bot: '#2f3340' },
    yayinci: { hair: ['#ff5aa8', '#46d3ff', '#a06bff', '#7dff9a'][r(4)], style: ['uzun', 'topuz', 'dag'][r(3)], top: '#fbf8f0', phones: '#ffffff', ears: 1, logo: '#ff5aa8', bot: '#3a2f55' },
    espor: { top: '#e5341f', bot: '#24242c', jersey: 1, band: '#ffc61a', phones: '#24242c', shoe: W, style: ['dag', 'kisa'][r(2)] },
    anne: { style: 'esarp', scarf: '#e0528a', top: '#7a4fb0', bot: '#7a4fb0', skirt: '#7a4fb0', flowers: 1, slipper: 1, skin: SKIN[0], shoe: '#8a5226', belly: 1.12 },
    hirsiz: { top: '#f4f1ea', bot: '#24242c', thief: 1, style: 'bere', shoe: '#24242c', stripes: '#24242c' },
    memur: { top: '#2f5fa8', bot: '#263a5c', police: 1, tie: '#24242c', board: 1, style: 'kisa', mus: '#3a2418', shoe: '#24242c' },
    uzayli: { skin: '#7be36a', style: 'yok', top: '#d9dfe8', bot: '#aeb8c8', shoe: '#8b95a8', alien: 1, face: 0, logo: '#ff5ad0' },
    unlu: { hair: '#ffd24a', style: 'dag', top: '#ffc61a', bot: '#24242c', jacket: '#ff4f9a', shades: 1, stick: 1, shoe: W },
    dayi: { hair: '#8f8b88', style: 'kisa', top: '#fbf8f0', bot: '#fbf8f0', jacket: '#fbf8f0', fedora: 1, mus: '#4a3428', chain: 1, belly: 1.2, shoe: '#8a5226' },
    rakip: { hair: '#26222c', style: 'dag', top: '#ff7a1f', bot: '#24242c', jacket: '#24242c', shades: 1, band: '#e5341f', shoe: '#e5341f' },
    kurye: { top: '#ff7a1f', bot: '#33405c', helmet: '#ffc61a', shoe: '#24242c', vestline: 1 },
    nine: { skin: SKIN[4], hair: '#e9e4ee', style: 'topuz', glasses: 1, top: ['#c98ae0', '#5fc0a8', '#ff9a6a'][r(3)], bot: '#6a5a86', skirt: '#6a5a86', cardi: '#fff3dc', phones: ['#ff5ad0', '#4ad8ff', '#5dff9a'][r(3)], shoe: '#8a5226', belly: 1.1, s: .92 },
    turist: { skin: '#ffc0a0', hair: ['#ffd24a', '#d9713a', '#f0e0b0'][r(3)], style: ['kisa', 'uzun'][r(2)], top: ['#18a79b', '#ff7fae', '#3b8cf0'][r(3)], flowers: 1, bot: '#e8d2a0', shorts: 1, straw: '#ffe08a', shades: r(2), camera: 1, shoe: '#c98a4b' },
    // müdavimler (story.js)
    cemal: { skin: SKIN[1], hair: '#e6e2dc', style: 'kel', flat: '#3f7a5a', mus: '#e6e2dc', top: '#e8893a', bot: '#5b5148', knit: 1, belly: 1.18, glasses: 1, shoe: '#4a3428' },
    zeynep: { skin: SKIN[0], hair: '#4a2a5a', style: 'uzun', top: '#8a5fe0', hood: 1, glasses: 1, bag: '#ffc61a', logo: '#5dff9a', bot: '#3a5688', shoe: W, clip: '#ffc61a' },
    melike: { skin: SKIN[1], style: 'esarp', scarf: '#6a3fb8', top: '#e0528a', bot: '#c23f74', skirt: '#c23f74', chain: 1, coins: 1, belly: 1.14, shoe: '#4a3428' },
    deniz: { skin: SKIN[4], hair: '#26222c', style: 'kure', fringe: 1, top: '#18a79b', hood: 1, hoodUp: 1, phones: '#ffffff', bot: '#2f3340', shoe: W, s: .96 },
    elif: { skin: SKIN[0], hair: '#a8452a', style: 'topuz', top: '#ffc61a', bot: '#ff8a3d', skirt: '#ff8a3d', bow: '#ff5a8a', shoe: '#ff5a4a' },
    murat: { skin: SKIN[2], hair: '#26222c', style: 'dag', top: W, jacket: '#e5341f', bot: '#33405c', shoe: '#24242c', phones: '#24242c' },
    nuri: { skin: SKIN[1], hair: '#26222c', style: 'kisa', top: '#ffffff', jacket: '#5a3fb8', bot: '#3d2a80', tie: '#ffc61a', mus: '#26222c', bigmus: 1, belly: 1.26, chain: 1, hat: 'tac', shoe: '#24242c' },
    gizli: { skin: SKIN[1], hair: '#26222c', style: 'kisa', top: '#8a6a45', jacket: '#c9a26a', bot: '#5b4a38', shades: 1, mus: '#8a4a20', bigmus: 1, belly: 1.26, detective: '#8a6a45', shoe: '#24242c' },
    player: { skin: '#ffd2ae', hair: '#3a2418', top: '#ffc61a', bot: '#3a5688', apron: '#e5341f', shoe: W, style: 'dag' },
    kasiyer: { top: '#18a79b', bot: '#33405c', style: 'topuz', hair: '#8a5226', badge: 1, bow: '#ffc61a', skin: '#f4bd92' },
    temizlikci: { top: '#4ab4f0', bot: '#3b8cf0', bandana: '#ffc61a', hair: '#3a2418', style: 'kel', overall: '#3b8cf0', skin: '#dda274' },
    garson: { top: W, bot: '#24242c', apron: '#24242c', bow: '#e5341f', style: 'kisa', hair: '#26222c', skin: '#ffd2ae' },
    teknisyen: { top: '#ff8a3d', bot: '#3a5688', cap: '#3a5688', belt: 1, glasses: 1, skin: '#b57a50', hair: '#26222c' },
  }[type];
  return Object.assign(o, set);
}

export function person(k, seed, type, hat) {
  const r = n => { seed = (seed * 16807 + 11) % 2147483647; return seed % n; }; r(3);
  const o = outfit(type, r), { skin, hair, top, bot, shoe } = o, B = i => { k.bone = i; }, H = HEAD.y, R = HEAD.r, belly = o.belly || 1;
  if (hat && hat !== 'yok') { o.hat = hat; if (type !== 'player') o.cap = o.flat = o.straw = o.propeller = null; } // sezon şapkaları müşterilere de takılır

  // ---------- gövde ----------
  B(0); k.box(.31 * belly, .17, .25 * belly, bot, 0, .4, 0, { b: .07 });
  if (o.skirt) k.cyl(.15, .24, .3, o.skirt, 0, .32, 0, { seg: 12 });
  if (o.belt) { k.box(.34, .05, .28, '#8a5a34', 0, .46, 0, { b: .02 }); k.box(.07, .11, .06, '#a8713f', .17, .42, .06); k.cyl(.012, .012, .12, '#c9ced4', .18, .5, .06, { seg: 6 }); }
  B(1); k.box(.34 * belly, .34, .26 * belly, top, 0, .61, 0, { b: .11 });
  if (o.stripes) for (const y of [.54, .64]) k.box(.345 * belly, .045, .265 * belly, o.stripes === 1 ? W : o.stripes, 0, y, 0, { b: .1, ol: 0 });
  if (o.vest) { for (const a of [-1, 1]) k.box(.13, .3, .28 * belly, '#4a3a30', a * .125, .6, 0, { b: .06, ol: 0 }); }
  if (o.cardi) for (const a of [-1, 1]) k.box(.13, .33, .285 * belly, o.cardi, a * .13 * belly, .6, -.002, { b: .06 });
  if (o.knit) for (const y of [.52, .6, .68]) for (let i = -2; i < 3; i++) k.box(.035, .035, .015, '#ffe0a8', i * .062, y, .148, { b: .004, rz: .785, ol: 0 });
  if (o.coins) for (let i = 0; i < 7; i++) k.cyl(.02, .02, .012, '#ffc61a', (i - 3) * .045, .5 - Math.abs(i - 3) * -.008, .16, { rx: Math.PI / 2, seg: 7, ol: 0 });
  if (o.camera) { k.box(.15, .1, .08, INK, 0, .58, .17, { b: .02 }); k.cyl(.035, .035, .05, '#57536c', 0, .575, .22, { rx: Math.PI / 2, seg: 10 }); k.cyl(.022, .022, .052, '#8fdcff', 0, .575, .222, { rx: Math.PI / 2, seg: 8, ol: 0 }); k.box(.03, .02, .02, '#ffc61a', .045, .635, .17, { b: .005, ol: 0 }); for (const a of [-1, 1]) k.box(.02, .2, .015, INK, a * .08, .69, .135, { rz: a * -.12, b: .004, ol: 0 }); }
  if (o.jacket) { for (const a of [-1, 1]) k.box(.15, .36, .3 * belly, o.jacket, a * .125 * belly, .6, -.005, { b: .07 }); k.box(.3, .3, .1, o.jacket, 0, .61, -.1, { b: .05, ol: 0 }); }
  if (o.overall) { k.box(.24, .2, .02, o.overall, 0, .56, .13, { b: .01 }); for (const a of [-1, 1]) k.box(.05, .26, .285, o.overall, a * .1, .67, 0, { b: .02, ol: 0 }); }
  if (o.apron) { k.box(.26, .24, .025, o.apron, 0, .6, .135, { b: .012 }); k.box(.3, .2, .025, o.apron, 0, .4, .135, { b: .012 }); k.box(.14, .08, .02, '#ffffff', 0, .44, .152, { b: .008, ol: 0 }); k.box(.36, .035, .28, o.apron, 0, .5, 0, { b: .015, ol: 0 }); }
  if (o.tie) { k.box(.055, .2, .02, o.tie, 0, .62, .138, { b: .008, ol: 0 }); k.box(.16, .05, .06, W, 0, .75, .1, { b: .02, ol: 0 }); }
  if (o.bow) for (const a of [-1, 1]) k.box(.06, .05, .03, o.bow, a * .035, .745, .13, { b: .012, rz: a * .3, ol: 0 });
  if (o.logo) k.cyl(.055, .055, .02, o.logo, 0, .63, .132, { rx: Math.PI / 2, ol: 0 });
  if (o.badge) k.box(.07, .045, .02, W, .08, .68, .128, { b: .005, ol: 0 });
  if (o.chain) { k.tor(.075, .014, '#ffc61a', 0, .69, .12, { rx: .25, seg: 14 }); k.ball(.03, '#ffc61a', 0, .61, .155, { seg: 8 }); }
  if (o.vestline) k.box(.35, .045, .27, '#eaffb0', 0, .58, 0, { b: .02, ol: 0 });
  if (o.jersey) { k.box(.35, .06, .27, W, 0, .52, 0, { b: .03, ol: 0 }); k.box(.05, .13, .02, '#ffc61a', -.05, .66, .132, { b: .005, ol: 0 }); k.box(.05, .13, .02, '#ffc61a', .05, .66, .132, { b: .005, ol: 0 }); k.box(.09, .12, .02, '#ffc61a', 0, .64, -.132, { b: .005, ol: 0 }); }
  if (o.flowers) for (let i = 0; i < 9; i++) { const a = i * 2.4; k.ball(.026, ['#ffd24a', '#ff9ac0', W][i % 3], Math.sin(a) * .17, .42 + (i * .043), Math.cos(a) * .13, { seg: 6, sz: .5 }); }
  if (o.hood) { k.tor(.13, .05, top, 0, .77, -.05, { rx: Math.PI / 2 - .35, seg: 14 }); k.box(.2, .09, .03, INK, 0, .53, .128, { b: .015, ol: 0 }); }
  if (o.bag) { k.box(.28, .32, .16, o.bag, 0, .61, -.2, { b: .06 }); k.box(.2, .13, .06, INK, 0, .54, -.29, { b: .025, ol: 0 }); k.ball(.026, '#ffc61a', .07, .72, -.28, { seg: 6 }); for (const a of [-1, 1]) k.box(.045, .3, .02, INK, a * .11, .64, .13, { b: .008, ol: 0 }); }
  if (o.thief) { k.ball(.17, '#a8865a', .06, .66, -.24, { sy: 1.1 }); k.cyl(.05, .1, .09, '#a8865a', .04, .84, -.2, { seg: 8 }); k.box(.1, .1, .02, W, .07, .66, -.4, { b: .01, ol: 0 }); }

  // ---------- kafa ----------
  B(2); k.ball(R, skin, 0, H, 0, { sx: HEAD.sx, sy: HEAD.sy, seg: 16 });
  if (!o.alien) { for (const a of [-1, 1]) k.ball(.055, skin, a * R * 1.05, H - .02, 0, { sx: .6, seg: 8 }); k.ball(.026, skin, 0, H - .035, R + .004, { seg: 8 }); }
  if (o.alien) {
    k.ball(R * 1.02, skin, 0, H + .07, -.01, { sx: 1.16, sy: .8, seg: 14 });
    for (const a of [-1, 1]) { k.ball(.085, '#1a1a2a', a * .105, H + .02, R - .055, { sx: .72, sy: 1.15, sz: .55, rz: a * -.45, seg: 10 }); k.ball(.02, '#ffffff', a * .115, H + .065, R + .008, { seg: 6 }); k.cyl(.012, .016, .2, skin, a * .1, H + .34, 0, { rz: a * -.35, seg: 6, size: .11 }); k.ball(.045, '#ff5ad0', a * .14, H + .44, 0, { glow: 1, seg: 8 }); }
    k.box(.07, .014, .02, '#2f7a34', 0, H - .13, R - .025, { b: .005, ol: 0 });
  }
  if (o.mus) for (const a of [-1, 1]) { k.box(o.bigmus ? .13 : .09, o.bigmus ? .06 : .04, .045, o.mus, a * (o.bigmus ? .06 : .042), H - .085, R - .005, { b: .02, rz: a * -.22, ol: 0 }); if (o.bigmus) k.ball(.025, o.mus, a * .125, H - .085, R - .03, { seg: 6 }); }
  if (o.glasses) { for (const a of [-1, 1]) k.tor(.058, .011, INK, a * .092, H + .015, R - .012, { seg: 14, ry: a * .28 }); k.box(.05, .012, .012, INK, 0, H + .022, R + .012, { b: .004 }); }
  if (o.shades) { for (const a of [-1, 1]) k.box(.13, .075, .03, INK, a * .085, H + .02, R - .012, { b: .025, ry: a * .3, ol: 0 }); k.box(.08, .02, .02, INK, 0, H + .04, R + .008, { b: .006 }); }
  if (o.thief) { k.box(.42, .1, .06, '#24242c', 0, H + .015, R - .05, { b: .03, ol: 0 }); for (const a of [-1, 1]) { k.ball(.036, W, a * .09, H + .018, R - .012, { seg: 8, sz: .5 }); k.ball(.018, INK, a * .09, H + .016, R + .008, { seg: 6 }); } }

  // ---------- saç ve başlık ----------
  const cap = (c, y = .02) => { k.dome(R * 1.1, c, 0, H + y, -.012, { sy: .95 }); };
  const covered = o.hat && !['yok', 'kulak', 'tac', 'parti'].includes(o.hat) || o.cap || o.flat || o.police || o.fedora || o.helmet || o.straw || o.detective || o.hoodUp;
  if (o.style !== 'yok' && o.style !== 'kel' && o.style !== 'esarp' && o.style !== 'bere') {
    // Kafanın arkasını ve üstünü örten ana kütle, önde alın açık kalır
    k.ball(R * 1.07, hair, 0, H + .045, -.05, { sx: 1.06, sy: .98, seg: 14 });
    for (const a of [-1, 1]) k.box(.07, .16, .15, hair, a * R * 1.03, H + .03, -.02, { b: .03, ol: 0 });
    if (!covered) {
      if (o.style === 'kisa') k.box(.36, .1, .16, hair, -.02, H + .2, .12, { b: .045, rx: .35, rz: .08 });
      if (o.style === 'dag') for (const [x, y, z, s] of [[-.12, .22, .1, .1], [.02, .25, .12, .12], [.14, .2, .08, .1], [-.08, .28, -.06, .11], [.1, .28, -.05, .1]]) k.ball(s, hair, x, H + y, z, { seg: 8, sy: .8 });
      if (o.style === 'uzun') { k.box(.38, .09, .14, hair, 0, H + .19, .14, { b: .04, rx: .3 }); }
      if (o.style === 'topuz') { k.ball(.12, hair, 0, H + .33, -.08, { seg: 10 }); k.tor(.075, .022, '#ff5a8a', 0, H + .25, -.075, { rx: Math.PI / 2 - .3, seg: 12 }); k.box(.34, .08, .13, hair, .02, H + .19, .13, { b: .035, rx: .3 }); }
      if (o.style === 'kivir') for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI * 2, q = i === 8 ? 0 : 1; k.ball(.105, hair, Math.cos(a) * .19 * q, H + .2 + (q ? Math.sin(a) * -.02 : .09), Math.sin(a) * .16 * q - .03, { seg: 7 }); }
      if (o.style === 'kure') k.box(.4, .12, .12, hair, 0, H + .17, .15, { b: .05, rx: .25 });
    }
    if (o.style === 'uzun') { k.box(.44, .36, .16, hair, 0, H - .1, -.17, { b: .07 }); }
  }
  if (o.style === 'kel') { for (const a of [-1, 1]) k.box(.07, .13, .22, hair, a * R * 1.04, H + .01, -.04, { b: .03 }); k.box(.4, .14, .08, hair, 0, H - .01, -R * .95, { b: .035 }); }
  if (o.style === 'esarp') { k.ball(R * 1.13, o.scarf, 0, H + .02, -.045, { sx: 1.05, seg: 14 }); k.box(.2, .1, .1, o.scarf, 0, H - .22, .16, { b: .04 }); for (let i = 0; i < 7; i++) { const a = i * 1.1 - 3.2; k.ball(.03, ['#ffd24a', W][i % 2], Math.sin(a) * R * 1.08, H + .16 - (i % 3) * .09, -.05 - Math.cos(a) * R * .9, { seg: 6 }); } }
  if (o.style === 'bere') { cap('#24242c', .035); k.tor(R * 1.06, .035, '#3a3a46', 0, H + .05, -.012, { rx: Math.PI / 2, seg: 16 }); }
  if (o.cap) { cap(o.cap); k.box(.3, .03, .2, o.cap, 0, H + .055, R + .06, { b: .014, rx: .12 }); k.ball(.03, W, 0, H + .27, -.01, { seg: 7 }); if (o.propeller) { k.cyl(.01, .01, .07, INK, 0, H + .3, -.01, { seg: 5 }); for (const a of [-1, 1]) k.box(.14, .012, .05, a > 0 ? '#ffc61a' : '#ffffff', a * .075, H + .335, -.01, { b: .005, rx: a * .3 }); } }
  if (o.flat) { k.cyl(R * 1.08, R * 1.16, .09, o.flat, 0, H + .16, -.01, { seg: 14 }); k.dome(R * 1.08, o.flat, 0, H + .2, -.01, { sy: .32 }); k.box(.32, .03, .16, o.flat, 0, H + .125, R + .05, { b: .014, rx: .2 }); }
  if (o.police) { k.cyl(R * 1.2, R * 1.06, .12, '#263a5c', 0, H + .2, 0, { seg: 16 }); k.cyl(R * 1.09, R * 1.09, .06, INK, 0, H + .13, 0, { seg: 16, ol: 0 }); k.box(.32, .025, .14, INK, 0, H + .11, R + .04, { b: .01, rx: .25 }); k.cyl(.04, .04, .03, '#ffc61a', 0, H + .19, R * 1.1, { rx: Math.PI / 2, seg: 8 }); }
  if (o.straw) { k.cyl(R * 1.6, R * 1.62, .035, o.straw, 0, H + .13, -.01, { seg: 18 }); k.cyl(R * .82, R * 1.02, .16, o.straw, 0, H + .21, -.01, { seg: 16 }); k.cyl(R * 1.035, R * 1.045, .05, '#ff5a8a', 0, H + .16, -.01, { seg: 16, ol: 0 }); }
  if (o.detective) { k.cyl(R * 1.4, R * 1.4, .03, o.detective, 0, H + .13, 0, { seg: 18 }); k.cyl(R * .84, R * 1.02, .19, o.detective, 0, H + .22, 0, { seg: 16 }); k.cyl(R * 1.035, R * 1.045, .05, INK, 0, H + .165, 0, { seg: 16, ol: 0 }); }
  if (o.hoodUp) { k.ball(R * 1.16, top, 0, H + .05, -.075, { sx: 1.04, sy: 1, seg: 14 }); k.tor(R * 1.02, .045, top, 0, H + .03, .07, { rx: -.12, seg: 18 }); for (const a of [-1, 1]) k.box(.012, .13, .012, W, a * .07, .7, .15, { b: .004, ol: 0 }); }
  if (o.fringe) k.box(.34, .12, .09, hair, -.02, H + .125, R - .05, { b: .04, rx: .12, rz: .06 });
  if (o.clip) k.box(.09, .035, .03, o.clip, .17, H + .17, R - .075, { b: .01, rz: -.5, ry: .5 });
  if (o.fedora) { k.cyl(R * 1.45, R * 1.45, .03, '#fbf8f0', 0, H + .13, 0, { seg: 18 }); k.cyl(R * .86, R * 1.02, .18, '#fbf8f0', 0, H + .22, 0, { seg: 16 }); k.cyl(R * 1.035, R * 1.045, .05, '#e5341f', 0, H + .165, 0, { seg: 16, ol: 0 }); }
  if (o.helmet) { k.ball(R * 1.17, o.helmet, 0, H + .035, -.03, { sx: 1.02, seg: 14 }); k.box(.38, .13, .05, '#59c7ff', 0, H + .02, R + .01, { b: .03, ol: 0 }); k.box(.05, .3, .42, W, 0, H + .22, -.03, { b: .02, ol: 0, rx: .1 }); }
  if (o.bandana) { k.dome(R * 1.13, o.bandana, 0, H + .045, -.012, { sx: 1.06, sy: .98, rx: -.12 }); k.tor(R * 1.12, .026, '#ff8a1f', 0, H + .06, -.012, { rx: Math.PI / 2 - .12, seg: 18 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = .3 + (i % 4) * .3; k.ball(.026, W, Math.sin(a) * Math.sin(q) * R * 1.19, H + .05 + Math.cos(q) * R * 1.1, Math.cos(a) * Math.sin(q) * R * 1.13 - .012, { seg: 6, ol: 0 }); } k.box(.07, .16, .03, o.bandana, .05, H + .02, -R * 1.12, { rz: .4, b: .012 }); k.box(.07, .16, .03, o.bandana, -.05, H + .02, -R * 1.12, { rz: -.4, b: .012 }); }
  if (o.band) k.tor(R * 1.07, .028, o.band, 0, H + .1, -.015, { rx: Math.PI / 2 + .12, seg: 18 });
  if (o.phones) { k.tor(R * 1.12, .03, o.phones, 0, H + .02, -.02, { arc: Math.PI, seg: 16 }); for (const a of [-1, 1]) { k.cyl(.085, .085, .07, INK, a * R * 1.13, H - .02, -.02, { rz: Math.PI / 2 }); k.cyl(.05, .05, .02, o.phones, a * (R * 1.13 + .04), H - .02, -.02, { rz: Math.PI / 2, ol: 0 }); if (o.ears) k.cyl(.002, .07, .12, '#ff5aa8', a * .15, H + .33, -.02, { seg: 4, rz: a * -.3 }); } }
  if (o.hat) HAT[o.hat]?.(k, H, R);

  // ---------- kol ve bacak ----------
  const sleeve = o.jacket || o.cardi || top, long = o.hood || o.tie || o.jacket || o.vest || o.skirt || o.thief || o.knit || o.cardi || ['kasiyer', 'garson', 'uzayli', 'kurye'].includes(type);
  for (const [a, u, f] of [[-1, 3, 4], [1, 5, 6]]) {
    B(u); k.cap(.062, .09, sleeve, a * .2, .645, 0, { rz: a * .16 }); B(f); k.cap(.054, .07, long ? sleeve : skin, a * .222, .52, 0, { ol: .013 }); k.ball(.064, skin, a * .225, .445, .005, { seg: 8 });
    if (o.board && a < 0) { k.box(.22, .28, .02, '#a8713f', -.2, .46, .1, { b: .006 }); k.box(.18, .23, .012, W, -.2, .45, .113, { b: .003, ol: 0 }); }
    if (o.slipper && a > 0) { k.box(.1, .035, .24, '#ff4f7a', .225, .44, .13, { b: .016 }); k.box(.11, .06, .08, '#ffd24a', .225, .47, .17, { b: .025, ol: 0 }); }
    if (o.stick && a > 0) { k.cyl(.012, .012, .5, INK, .23, .45, .26, { rx: Math.PI / 2 - .5, seg: 6, size: .11 }); k.box(.1, .17, .02, INK, .23, .6, .47, { b: .008 }); k.box(.08, .14, .006, '#59d7ff', .23, .6, .457, { b: .003, ol: 0 }); }
  }
  for (const [a, t, s] of [[-1, 7, 8], [1, 9, 10]]) {
    B(t); k.cap(.074, .08, bot, a * .087, .28, 0); B(s); k.cap(.064, .06, o.shorts ? skin : bot, a * .087, .15, 0, { ol: .013 }); k.box(.135, .1, .22, shoe, a * .087, .05, .035, { b: .045 });
  }
}

// Oyuncunun şapkaları
const HAT = {
  kasket(k, H, R) { k.dome(R * 1.13, '#3b8cf0', 0, H + .03, -.012); k.box(.32, .03, .2, '#3b8cf0', 0, H + .065, R + .07, { b: .014, rx: .12 }); k.cyl(.05, .05, .02, '#ffffff', 0, H + .16, R * .98, { rx: Math.PI / 2 - .5, ol: 0 }); },
  parti(k, H, R) { k.cyl(.004, .15, .34, '#ff4f9a', 0, H + .4, -.02, { seg: 12 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, y = i * .038; k.ball(.022, ['#ffc61a', '#4ad8ff', '#ffffff'][i % 3], Math.cos(a) * (.14 - y * .42), H + .27 + y, -.02 + Math.sin(a) * (.14 - y * .42), { seg: 6 }); } k.ball(.055, '#ffc61a', 0, H + .58, -.02, { seg: 7 }); },
  fes(k, H) { k.cyl(.14, .18, .22, '#d42a20', 0, H + .32, -.02, { seg: 16 }); k.cyl(.006, .006, .1, '#24242c', 0, H + .45, -.02, { seg: 5 }); k.cyl(.012, .012, .16, '#24242c', -.15, H + .36, -.02, { seg: 6, rz: .15 }); k.cyl(.012, .03, .08, '#24242c', -.17, H + .25, -.02, { seg: 7 }); },
  kulak(k, H, R) { for (const a of [-1, 1]) { k.cyl(.004, .095, .17, '#ff9a3d', a * .16, H + .31, -.02, { seg: 4, rz: a * -.32 }); k.cyl(.003, .05, .1, '#ffc0c8', a * .155, H + .3, .025, { seg: 4, rz: a * -.32, ol: 0 }); } },
  asci(k, H, R) { k.cyl(R * .92, R * .92, .12, '#ffffff', 0, H + .24, -.01, { seg: 16 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; k.ball(.13, '#ffffff', Math.cos(a) * .13, H + .38, -.01 + Math.sin(a) * .13, { seg: 9 }); } k.ball(.15, '#ffffff', 0, H + .43, -.01, { seg: 9 }); },
  sihir(k, H, R) { k.cyl(R * 1.5, R * 1.5, .03, '#5a3fb8', 0, H + .16, -.01, { seg: 18 }); k.cyl(.1, .21, .22, '#5a3fb8', 0, H + .28, -.01, { seg: 14 }); k.cyl(.01, .1, .24, '#5a3fb8', .04, H + .5, -.03, { seg: 12, rz: -.35 }); k.cyl(.206, .214, .05, '#ffc61a', 0, H + .2, -.01, { seg: 14, ol: 0 }); for (const [x, y] of [[-.08, .3], [.07, .38]]) k.ball(.024, '#ffe14a', x, H + y, .15, { seg: 6 }); },
  korsan(k, H, R) { k.dome(R * 1.12, '#24242c', 0, H + .04, -.01); k.box(.62, .2, .07, '#24242c', 0, H + .23, R * .75, { b: .06, rx: -.12 }); k.box(.56, .16, .07, '#24242c', 0, H + .22, -R * .85, { b: .06 }); k.ball(.055, '#ffffff', 0, H + .25, R * .95, { seg: 9 }); k.box(.05, .03, .02, '#ffffff', 0, H + .195, R * .97, { b: .008 }); for (const a of [-1, 1]) { k.ball(.014, '#24242c', a * .02, H + .255, R * 1.145, { seg: 5 }); k.box(.16, .02, .02, '#ffffff', 0, H + .165, R * .95, { rz: a * .4, b: .006, ol: 0 }); } },
  tavuk(k, H) { k.ball(.17, '#ffffff', 0, H + .36, -.03, { sz: 1.25, seg: 12 }); k.ball(.1, '#ffffff', 0, H + .53, .12, { seg: 10 }); k.cyl(.002, .035, .08, '#ff9a2e', 0, H + .53, .23, { rx: Math.PI / 2, seg: 6 }); for (const z of [.08, .13, .17]) k.ball(.032, '#e5341f', 0, H + .63 - Math.abs(z - .13) * .3, z, { seg: 6 }); for (const a of [-1, 1]) { k.ball(.014, '#24242c', a * .055, H + .56, .195, { seg: 5 }); k.ball(.1, '#f1ece0', a * .15, H + .37, -.05, { sx: .45, sz: 1.2, seg: 8 }); } k.box(.05, .16, .12, '#ffffff', 0, H + .47, -.23, { b: .02, rx: -.5 }); },
  uzay(k, H, R) { k.tor(R * 1.2, .05, '#e9edf3', 0, H - .21, 0, { rx: Math.PI / 2, seg: 18 }); k.dome(R * 1.42, '#e9edf3', 0, H, -.05, { t: .62, rx: -.95 }); for (const a of [-1, 1]) k.cyl(.07, .07, .06, '#e5341f', a * R * 1.4, H + .02, -.04, { rz: Math.PI / 2 }); k.cyl(.01, .01, .16, '#aeb6bf', .24, H + .4, -.1, { seg: 5, size: .11 }); k.ball(.035, '#ff4d2e', .24, H + .49, -.1, { seg: 7 }); },
  // sezon şapkaları
  noel(k, H, R) { k.tor(R * 1.0, .06, '#ffffff', 0, H + .13, -.012, { rx: Math.PI / 2, seg: 16 }); k.dome(R * 1.02, '#e5341f', 0, H + .13, -.012, { sy: .82 }); k.cyl(.05, .15, .2, '#e5341f', .07, H + .37, -.04, { rz: -.75, seg: 12 }); k.cyl(.03, .055, .14, '#e5341f', .19, H + .39, -.05, { rz: -1.9, seg: 9 }); k.ball(.06, '#ffffff', .25, H + .33, -.05, { seg: 9 }); },
  kalp(k, H, R) { k.tor(R * 1.05, .02, '#ff4f7a', 0, H + .06, -.02, { arc: Math.PI, seg: 16 }); for (const a of [-1, 1]) { k.cyl(.007, .007, .16, '#ffd0dc', a * .13, H + .35, -.02, { rz: a * -.25, seg: 5 }); k.g(a * .16, H + .47, -.02, 0, () => heart(k, .085, '#ff3f62')); } },
  seker(k, H, R) { k.tor(R * 1.0, .03, '#ffc61a', 0, H + .13, -.012, { rx: Math.PI / 2, seg: 16 }); k.ball(.17, '#ff6fc0', 0, H + .33, -.02, { seg: 14 }); for (let i = 0; i < 5; i++) k.tor(.172, .014, i % 2 ? '#ffffff' : '#ffe14a', 0, H + .33, -.02, { ry: i * .628, seg: 18, ol: 0 }); for (const a of [-1, 1]) k.cyl(.012, .1, .13, '#ff6fc0', a * .22, H + .33, -.02, { rz: a * 1.57, seg: 8 }); },
  kirmizi(k, H, R) { k.dome(R * 1.13, '#e30a17', 0, H + .03, -.012); for (const a of [-1, 1]) k.dome(R * 1.137, '#ffffff', a * .001, H + .03, -.012, { sx: .24 }); k.box(.32, .03, .2, '#ffffff', 0, H + .065, R + .07, { b: .014, rx: .12 }); k.ball(.035, '#ffffff', 0, H + .32, -.012, { seg: 7 }); },
  tac(k, H, R) { k.cyl(R * .86, R * .82, .1, '#ffc61a', 0, H + .27, -.02, { seg: 16, open: 1 }); k.cyl(R * .8, R * .8, .06, '#d42a5a', 0, H + .26, -.02, { seg: 16, ol: 0 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .26; k.cyl(.002, .055, .12, '#ffc61a', Math.sin(a) * R * .84, H + .37, -.02 + Math.cos(a) * R * .84, { seg: 4 }); k.ball(.026, ['#e5341f', '#4ad8ff', '#5dff9a'][i % 3], Math.sin(a) * R * .84, H + .44, -.02 + Math.cos(a) * R * .84, { seg: 6 }); } },
};

// Kabarık kalp: iki top ve sivri alt
export function heart(k, s, c) { for (const a of [-1, 1]) k.ball(s * .58, c, a * s * .42, s * .2, 0, { sz: .62, seg: 9 }); k.box(s * .92, s * .92, s * .6, c, 0, -s * .1, 0, { rz: .785, b: s * .2 }); }

export function personGeo(type, seed, hat) { const k = new Kit({ lo: true, ol: .017, min: .1 }); k.flat = true; person(k, seed * 97 + 13, type, hat); return skinGeo(k); }

// ---------- kedi ----------
export const CAT_BONES = [
  ['body', -1, 0, .24, 0], ['head', 0, 0, .34, .2], ['t1', 0, 0, .3, -.24], ['t2', 2, 0, .42, -.34],
  ['fl', 0, -.075, .18, .14], ['fr', 0, .075, .18, .14], ['bl', 0, -.075, .18, -.17], ['br', 0, .075, .18, -.17],
];
export function cat(k) {
  const c = '#ff9a3d', d = '#e07a1c', w = '#fff3df', B = i => { k.bone = i; };
  B(0); k.ball(.155, c, 0, .27, -.02, { sz: 1.7, sy: .95, seg: 12 }); k.ball(.115, w, 0, .235, .08, { sz: 1.3, sy: .85, seg: 10, ol: 0 }); for (const z of [-.18, -.06, .06]) k.box(.2, .1, .045, d, 0, .37, z, { b: .02, ol: 0 });
  B(1); k.ball(.165, c, 0, .43, .25, { sx: 1.12, sy: .95, seg: 14 }); k.ball(.07, w, 0, .385, .375, { sx: 1.4, sy: .8, seg: 9, ol: 0 }); k.ball(.02, '#ff6a8a', 0, .415, .435, { seg: 6 });
  for (const a of [-1, 1]) {
    k.cyl(.003, .08, .14, c, a * .115, .585, .23, { seg: 4, rz: a * -.25 }); k.cyl(.002, .045, .09, '#ffb8c0', a * .112, .575, .265, { seg: 4, rz: a * -.25, ol: 0 });
    k.ball(.034, '#2b2330', a * .075, .45, .385, { sy: 1.25, sz: .6, seg: 8 }); k.ball(.011, '#ffffff', a * .075 + .01, .468, .408, { seg: 5 });
    for (const y of [0, 1]) k.box(.12, .006, .006, w, a * .15, .39 + y * .022, .38, { b: .001, rz: a * (y ? .15 : -.1), ry: a * .3 });
  }
  for (const x of [-.045, 0, .045]) k.box(.022, .07, .03, d, x, .575, .29, { b: .008, rx: -.5, ol: 0 });
  B(2); k.cap(.04, .12, c, 0, .37, -.3, { rx: -.7, ol: .012 }); B(3); k.cap(.038, .12, c, 0, .5, -.37, { rx: -.2, ol: .012 }); k.ball(.045, w, 0, .59, -.385, { seg: 7 });
  for (const [i, x, z] of [[4, -.075, .14], [5, .075, .14], [6, -.075, -.17], [7, .075, -.17]]) { B(i); k.cap(.042, .09, c, x, .12, z, { ol: .012 }); k.ball(.048, w, x, .04, z + .02, { seg: 7, sz: 1.2, sy: .8 }); }
}
export function catGeo() { const k = new Kit({ lo: true, ol: .014, min: .07 }); k.flat = true; cat(k); return skinGeo(k); }
