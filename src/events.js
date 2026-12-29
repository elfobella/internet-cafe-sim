// Olaylar ve olay kahramanları.
// EV[tip].start false dönerse (uygun müşteri yoksa) olay bir süre sonra yeniden denenir.
import * as D from './data.js';
import { planSocial, visit, ring } from './social.js';
import { rnd, pick, shuffle, clamp, DOOR, PAYSPOT } from './util.js';

const { DESKS, EVENTS } = D;
const players = g => g.customers.filter(c => c.state === 'play' && !c.special && !c.hack && !c.mom);
const kids = g => players(g).filter(c => c.type === 'cocuk' || c.type === 'ogrenci');
const watch = (g, e) => { if (e.c?.gone) g.endEvent(e.won); }; // kahraman çıkınca olay biter

export const EV = {
  kedi: { quick: 1, start(g) { g.adoptCat(true); } },
  kargo: { quick: 1, start(g) { g.spawn('kurye', { speed: 3.8 }); } },
  dost: { quick: 1, start(g, e, p) { return visit(g, p.who); } },
  telefon: { quick: 1, start(g, e, p) { return ring(g, p.id); } },
  okul: { start(g) { for (let i = 0; i < 4; i++) g.spawn(pick(['ogrenci', 'cocuk', 'ogrenci'])); } },
  konvoy: {
    start(g, e) { e.n = 16; e.out = 0; },
    step(g, e) { // arabalar soldan sağa geçer (saniyede 3 m), paralar hizalarına düşer
      while (e.out < e.n && e.t > 1.5 + e.out * .27) {
        e.out++; const x = clamp(-12 + 3 * e.t + rnd(-.9, .9), -7.6, 5.2);
        g.dropCoins(x, 4.9, (4 + g.s.level * 1.6) * (g.perk('elif') ? 2 : 1), 1, { x, z: rnd(.7, 2.9), life: 14 });
      }
    },
  },
  fare: {
    start(g) { const n = 1 + (g.s.level > 4) + (g.s.card === 'fare'); for (let i = 0; i < n; i++) g.addMouse(); },
    step(g) { if (!g.mice.length) g.endEvent(true); },
    timeout(g) { g.mice = []; g.emit('toast', { text: 'Fare deliğine kaçtı', bad: 1 }); g.s.rep = Math.max(.5, g.s.rep - .05); },
  },
  elektrik: { start() {} },
  internet: { start() {} },
  anne: {
    start(g, e) {
      const k = pick(kids(g)); if (!k) return false;
      k.mom = true; k.need = null; e.kid = k;
      const other = shuffle(g.s.pcs.filter(p => p !== k.pc && g.userOf(p))).slice(0, 2);
      e.c = g.spawn('anne', { speed: 2.1, list: [...other, k.pc] }); g.say(k, 'mom', 1);
    },
    step: watch,
    end(g, e) { if (e.kid) { e.kid.mom = e.kid.hidden = false; } },
  },
  hirsiz: { start(g, e) { e.c = g.spawn('hirsiz', { state: 'steal', speed: g.s.infra.guvenlik ? 1.9 : 2.4 }); }, step: watch },
  denetim: { start(g, e) { e.c = g.spawn('memur', { speed: 2 }); }, step: watch },
  dayi: {
    start(g, e) { if (players(g).length < 2) return false; e.done = 0; e.c = g.spawn('dayi', { speed: 2.2 }); },
    step(g, e) { if (e.c.gone) return g.endEvent(true); if (e.on && !e.paid && !g.customers.some(c => c.need?.free)) payDayi(g, e); },
    timeout(g, e) { for (const c of g.customers) if (c.need?.free) c.need = null; if (!e.paid) payDayi(g, e); return 'wait'; },
  },
  duello: {
    start(g, e) { e.c = g.spawn('rakip', { speed: 2.4, final: false }); },
    step: watch,
    timeout(g, e) { if (e.c.state !== 'leave' && g.player.task?.type !== 'duel') { g.say(e.c, null, 1, 'Korktun mu?'); g.leave(e.c, 'ok'); } return 'wait'; },
  },
  final: {
    start(g, e) { e.c = g.spawn('rakip', { speed: 2.4, final: true }); }, step: watch,
    timeout(g, e) { return EV.duello.timeout(g, e); },
  },
  hacker: {
    start(g, e) { const l = players(g); if (l.length < 2) return false; const c = pick(l); c.hack = true; c.need = null; e.c = c; e.lost = 0; e.dt = 0; },
    step(g, e, dt) {
      if (e.c.gone) return g.endEvent(e.won);
      if (e.found || (e.dt += dt) < .9) return;
      e.dt = 0; const n = Math.min(Math.max(0, g.s.money), 2 + g.s.level * 2); g.s.money -= n; e.lost += n; g.today.hacker = (g.today.hacker || 0) - n; g.emit('drain', { n });
    },
    timeout(g, e) { if (e.found) return 'wait'; e.c.hack = false; g.emit('toast', { text: `Hacker ₺${e.lost} çaldı ve kayboldu`, bad: 1 }); g.leave(e.c, 'dash'); return 'wait'; },
  },
  unlu: { start(g, e) { e.c = g.spawn('unlu', { speed: 2.3, vip: 1, view: 900, req: 0 }); }, step: watch },
  ufo: {
    start() {},
    step(g, e, dt) {
      if (!e.c && e.t > 2.8) e.c = g.spawn('uzayli', { speed: 1.9, vip: 1, x: DOOR.x, z: 3.2 });
      if (e.c?.gone) { e.up = (e.up || 0) + dt; if (e.up > 2.4) g.endEvent(true); }
    },
  },
};

function payDayi(g, e) {
  e.paid = true; const n = e.done * (30 + g.s.level * 6);
  if (n) { g.gain(n, 'ödül', e.c); g.addHype(20); } g.say(e.c, null, 1, n ? 'Aferin, hepsi sıcacık!' : 'Çay nerede evladım?'); g.leave(e.c, 'ok');
}

// Bugünün olayları: en az görülenler önce gelir, böylece günler birbirine benzemez
export function planDay(g) {
  const s = g.s, plan = [];
  if (s.day === 1) return planSocial(g, [{ type: 'kedi', hour: 12.4 }, { type: 'okul', hour: 15.2 }, { type: 'konvoy', hour: 18.6 }]);
  plan.push({ type: 'kargo', hour: 10.8 });
  if (s.card === 'kargo') plan.push({ type: 'kargo', hour: 14.2 }, { type: 'kargo', hour: 17.8 });
  if (s.tournament === 1) plan.push({ type: 'final', hour: 20.6 });
  const ok = k => EVENTS[k].day <= s.day && !(k === 'elektrik' && s.infra.jenerator) && !(k === 'internet' && s.infra.net >= 3) && !(k === 'duello' && s.tournament === 1);
  if (s.card === 'fare') for (const h of [12, 15, 18, 21]) plan.push({ type: 'fare', hour: h });
  const want = s.card === 'fare' ? 0 : s.day < 4 ? 2 : 3, seen = s.seen || {};
  const list = shuffle(Object.keys(EVENTS).filter(ok)).sort((a, b) => (seen[a] || 0) - (seen[b] || 0)).slice(0, want).sort((a, b) => EVENTS[a].to - EVENTS[b].to);
  let last = 9.5;
  for (const k of list) { const E = EVENTS[k], h = Math.max(last + 2.4, rnd(E.from, E.to)); if (h > 22.2) continue; plan.push({ type: k, hour: h }); last = h; }
  if (g.perk('elif') && !plan.some(p => p.type === 'konvoy') && Math.random() < .5) plan.push({ type: 'konvoy', hour: rnd(11.6, 21) });
  return planSocial(g, plan);
}

// ---------- kahramanların davranışı: true dönerse normal müşteri akışı atlanır ----------
const walkIn = (g, c, dt) => { if (g.move(c, dt, c.speed)) return false; c.anim = 'walk'; return true; };
const vip = (g, c, dt) => { // sıraya girmez, boşalan ilk masaya oturur
  if (c.state === 'enter') { if (walkIn(g, c, dt)) return true; c.state = 'vip'; c.gt = 0; }
  if (c.state !== 'vip') return false;
  const pc = g.bestPC(c); if (pc) { g.seatAt(c, pc); return true; }
  c.anim = 'idle'; c.gt += dt; if (c.gt > 22) { g.say(c, null, 1, 'Yer yokmuş…'); g.leave(c, 'angry'); } return true;
};

const GUEST = {
  kurye(g, c, dt) {
    if (c.state === 'leave') return false; if (walkIn(g, c, dt)) { c.anim = 'carrybox'; return true; }
    if (!c.wp) { c.wp = 1; g.goto(c, -1.1, -1.3); return true; }
    g.addBox(c.x + .5, c.z - .1); g.leave(c, 'ok'); c.speed = 3.8; return true;
  },
  memur(g, c, dt) {
    if (c.state === 'leave') return false; if (walkIn(g, c, dt)) return true;
    c.anim = 'look'; c.gt = (c.gt || 0) + dt;
    if (!c.wp) { c.wp = 1; c.gt = 0; g.goto(c, -.2, -3.2); }
    else if (c.wp === 1 && c.gt > 1.4) { c.wp = 2; c.gt = 0; g.goto(c, -.2, -7); }
    else if (c.wp === 2 && c.gt > 1.8) {
      const cl = g.cleanliness, s = g.s;
      if (cl >= 70) { const p = 120 + s.level * 50; g.gain(p, 'ödül', c); s.rep = Math.min(5, s.rep + .15); g.addHype(25); g.ev.won = true; g.emit('toast', { text: `Denetim geçti: temizlik %${cl}. Teşvik +₺${p}`, good: 1 }); }
      else { const p = Math.min(Math.max(0, s.money), 80 + s.level * 40); s.money -= p; g.today.ceza = (g.today.ceza || 0) - p; s.rep = Math.max(.5, s.rep - .2); g.emit('toast', { text: `Denetim kaldı: temizlik %${cl}. Ceza ₺${p}`, bad: 1 }); }
      g.leave(c, 'ok');
    }
    return true;
  },
  hirsiz(g, c, dt) {
    if (c.state !== 'steal') return false; if (walkIn(g, c, dt)) return true;
    if (!c.mark) {
      const p = g.s.pcs.filter(p => !g.userOf(p)).sort((a, b) => b.parts.mouse + b.parts.keyboard - a.parts.mouse - a.parts.keyboard)[0] || pick(g.s.pcs);
      c.mark = p; const a = g.approach(p); g.goto(c, a.x, a.z); c.gt = 0; return true;
    }
    c.anim = 'work'; c.gt += dt; c.ry = Math.PI;
    if (c.gt > 2) { const p = c.mark.parts, k = p.mouse >= p.keyboard ? 'mouse' : 'keyboard'; c.loot = { slot: c.mark.slot, key: k, tier: p[k] }; p[k] = 0; g.emit('pcs', {}); g.emit('stolen', { c, key: k }); g.leave(c, 'dash'); }
    return true;
  },
  anne(g, c, dt) {
    if (c.state === 'leave') return false; if (walkIn(g, c, dt)) return true;
    const kid = g.ev?.kid; c.gt = (c.gt || 0) + dt; c.anim = 'look';
    if (!kid || kid.state !== 'play') { g.say(c, null, 1, 'Eve mi gitti bu çocuk?'); g.leave(c, 'ok'); return true; }
    if (c.at === kid.pc) {
      c.ry = Math.PI;
      if (c.told) { if (c.gt < .8) return true; g.gain(kid.price * kid.playedH * 2 + 30, 'masa', c); g.s.rep = Math.min(5, g.s.rep + .12); g.addHype(25); g.say(c, null, 1, 'Sağ olasın evladım'); kid.pc = null; kid.mom = false; kid.x = c.x + .6; g.leave(kid, 'mom'); g.leave(c, 'ok'); g.ev.won = true; return true; }
      if (kid.hidden) { if (c.gt < 1.7) return true; g.say(c, null, 1, 'Allah Allah, burada da yok'); g.leave(c, 'ok'); kid.mom = kid.hidden = false; kid.mood += 25; g.say(kid, null, 1, 'Kralsın usta!'); g.dropCoins(kid.x, kid.z + .7, 40 + g.s.level * 12, 5); g.addHype(25); g.ev.won = true; return true; }
      if (c.gt < .6) return true;
      g.emit('slipper', { c, to: kid }); g.say(c, null, 1, 'Eve geç çabuk!'); kid.pc = null; kid.mom = false; kid.x = c.x + .7; kid.z = c.z; g.leave(kid, 'mom'); kid.speed = 3.8; g.s.rep = Math.max(.5, g.s.rep - .05); g.leave(c, 'ok'); c.speed = 2.8; return true;
    }
    if (c.at ? c.gt > 1.1 : true) { c.at = c.told ? kid.pc : c.list.shift(); if (!c.at) c.at = kid.pc; c.gt = 0; const a = g.approach(c.at); g.goto(c, a.x, a.z); if (Math.random() < .6) g.say(c, null, 1, pick(['Nerede bu çocuk?', 'Ödevini yaptı mı bakalım', 'Ben ona gösteririm'])); }
    return true;
  },
  dayi(g, c, dt) {
    if (c.state === 'leave') return false; if (walkIn(g, c, dt)) return true;
    if (!c.wp) { c.wp = 1; g.goto(c, PAYSPOT.x, PAYSPOT.z - .5); return true; }
    c.anim = 'cheer'; c.ry = -Math.PI / 2;
    if (c.wp === 1) { c.wp = 2; g.ev.on = true; g.say(c, null, 1, 'Çaylar benden!'); g.ev.n = 0; for (const u of players(g)) { u.need = { k: 'order', food: 'cay', t: 0, T: 30, free: true }; g.ev.n++; } g.ev.t = 0; }
    return true;
  },
  rakip(g, c, dt) {
    if (c.state === 'leave') return false; if (walkIn(g, c, dt)) return true;
    if (!c.wp) { c.wp = 1; g.goto(c, -.2, -2.9); return true; }
    if (c.state !== 'duel') { c.state = 'duel'; c.bet = c.final ? 300 + g.s.level * 90 : 40 + g.s.level * 30; g.say(c, null, 1, c.final ? 'Final için geldim!' : 'Bire bir atalım mı?'); }
    c.anim = 'idle'; c.ry = 0; return true;
  },
  uzayli: vip,
  unlu(g, c, dt) {
    if (vip(g, c, dt)) return true;
    if (c.state === 'play') {
      c.view *= 1 + dt * .05; c.reqT = (c.reqT ?? 1.5) - (c.need ? 0 : dt);
      if (!c.need && c.reqT <= 0) { if (c.req >= 3) c.playedH = c.stayH; else { c.req++; g.ask(c, c.req === 2 ? 'gaz' : 'order', 15); c.reqT = 2; } }
    }
    return false;
  },
};
export const stepGuest = (g, c, dt) => GUEST[c.special]?.(g, c, dt) || false;

// Masadan kalkınca olanlar
export const FINISH = {
  uzayli(g, c, pc) {
    const up = shuffle(D.PART_KEYS.filter(k => pc.parts[k] < 4)).slice(0, 2); for (const k of up) pc.parts[k]++;
    g.dropCoins(c.x, c.z, 80 + g.s.level * 25, 8); if (!g.s.hats.includes('uzay')) { g.s.hats.push('uzay'); g.emit('hat', { id: 'uzay' }); }
    g.emit('pcs', { pc }); g.emit('alien', { pc, up }); g.addHype(40); g.say(c, null, 1, 'Blip blop! Güzel çay.'); g.leave(c, 'ok');
  },
  unlu(g, c) {
    const fans = clamp(Math.round(Math.log10(c.view) * 2 - 4), 1, 6); g.s.rep = Math.min(5, g.s.rep + clamp((Math.log10(c.view) - 3) * .15, 0, .3));
    g.gain(c.price * 3, 'masa', c); g.addHype(30); g.ev && (g.ev.won = true); g.emit('toast', { text: `Yayını ${Math.round(c.view).toLocaleString('tr-TR')} kişi izledi. Hayranlar kapıda!`, good: 1 });
    for (let i = 0; i < fans; i++) g.spawn(pick(['oyuncu', 'ogrenci'])); g.leave(c, 'ok');
  },
};
