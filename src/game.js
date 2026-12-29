// Oyunun mantığı. Ekrandan bağımsız çalışır (testler ve bot da bunu kullanır).
import * as D from './data.js';
import { Nav } from './nav.js';

const { PARTS, PART_KEYS, GAMES, CUSTOMERS, FOOD, EQUIP, LOOKS, DECOR, INFRA, STAFF, SKILLS, STAGES, DESKS, QUESTS } = D;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const DOOR = { x: -2.2, z: 0 };
export const SERVE = { x: 2.45, z: -1.6 };
export const CHECKIN = { x: .75, z: -1.6 };
export const PAYSPOT = { x: .75, z: -2.5 };
export const MODEM = { x: 3.4, z: -2.9 };
export const FUSE = { x: 3.4, z: -3.5 };
export const STATION = { semaver: { x: 3.1, z: -1.9 }, dolap: { x: 3.1, z: -.55 }, tost: { x: 3.1, z: -1.25 }, kahve: { x: 3.1, z: -2.35 }, izgara: { x: 3.1, z: -2.6 } };
const QUEUE_MAX = 5;
const SAVE_VERSION = 1;

export function newState() {
  const parts = () => Object.fromEntries(PART_KEYS.map(k => [k, 0]));
  return {
    v: SAVE_VERSION, name: 'Pasaj İnternet Cafe', money: 800, day: 1, hour: D.OPEN_HOUR, xp: 0, level: 1, rep: 2.6,
    price: 40, stage: 0,
    pcs: [{ slot: 2, parts: parts(), fault: null }, { slot: 3, parts: parts(), fault: null }],
    looks: { floor: 'eski', wall: 'eski', desk: 'eski', light: 'floresan' },
    owned: { floor: ['eski'], wall: ['eski'], desk: ['eski'], light: ['floresan'] },
    decor: [], infra: { net: 0, ac: 0, jenerator: 0, guvenlik: 0 },
    equip: ['semaver'], stock: { cay: 20 }, autoStock: false,
    staff: {}, skills: { hiz: 0, temizlik: 0, tamir: 0, dil: 0 },
    quest: 0, stats: { served: 0, cleaned: 0, upgrades: 0, delivered: 0, repaired: 0, looks: 0, caught: 0, earned: 0 },
    dirt: [], reviews: [], history: [], tournament: 0, tourCool: 0, opened: true,
    set: { sound: true, music: true, shadows: true, speed: 1 },
  };
}

export function loadState(raw) {
  // Eksik alanları varsayılanla tamamla: eski kayıtlar yeni sürümde de açılsın.
  const base = newState();
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pcs)) return base;
  const s = { ...base, ...raw };
  for (const k of ['looks', 'owned', 'infra', 'skills', 'stats', 'set', 'stock']) s[k] = { ...base[k], ...raw[k] };
  s.stage = clamp(s.stage | 0, 0, STAGES.length - 1);
  const used = new Set();
  s.pcs = raw.pcs.filter(p => DESKS[p.slot] && DESKS[p.slot].stage <= s.stage && !used.has(p.slot) && used.add(p.slot))
    .map(p => ({ slot: p.slot, fault: p.fault || null, parts: { ...base.pcs[0].parts, ...p.parts } }));
  for (const p of s.pcs) for (const k of PART_KEYS) p.parts[k] = clamp(p.parts[k] | 0, 0, 4);
  if (!Number.isFinite(s.money)) s.money = base.money;
  return s;
}

let uid = 1;

export class Game {
  constructor(state = newState()) {
    this.s = state;
    this.on = () => {};
    this.nav = new Nav();
    this.customers = []; this.staff = []; this.dirt = [];
    this.phase = 'open'; // open | closing | summary
    this.spawnT = 2; this.eventActive = null; this.reachT = 0;
    this.player = this.worker('player', SERVE.x, SERVE.z);
    this.queueTasks = [];
    this.joy = null;
    this.layout();
    for (const d of state.dirt) this.addDirt(d.kind, d.x, d.z, d.pc, true);
    if (state.day === 1 && !state.stats.cleaned && !this.dirt.length) {
      this.addDirt('wrapper', -1.2, -3.1); this.addDirt('spill', .3, -5.4); this.addDirt('can', -2.6, -1.5);
    }
    this.syncStaff();
    // Gün özeti açıkken çıkıldıysa giderler zaten ödendi: doğrudan ertesi güne geç
    this.beginDay(state.hour < D.CLOSE_HOUR);
  }

  // ---------- yardımcılar ----------
  emit(type, data = {}) { this.on(type, data); }
  worker(role, x, z) { return { id: uid++, role, x, z, ry: 0, path: null, task: null, step: 0, workT: 0, workMax: 0, anim: 'idle', carry: null }; }
  pcAt(slot) { return this.s.pcs.find(p => p.slot === slot); }
  freeSlots() { return DESKS.map((d, i) => ({ ...d, i })).filter(d => d.stage <= this.s.stage && !this.pcAt(d.i)); }
  seat(pc) { const d = DESKS[pc.slot]; return { x: d.x, z: d.z + .78 }; }
  approach(pc) { const d = DESKS[pc.slot]; return { x: d.x, z: d.z + 1.36 }; }
  userOf(pc) { return this.customers.find(c => c.pc === pc); }
  get roomArea() { const s = STAGES[this.s.stage]; return (D.X_MAX - s.xMin) * -s.zMin; }
  get minutes() { return this.s.hour * 60; }

  layout() {
    const s = this.s, r = [
      [1.2, 1.9, -3.2, -.7],       // tezgâh
      [3.4, 4, -3.0, -.2],         // mutfak rafı
    ];
    for (const pc of s.pcs) { const d = DESKS[pc.slot]; r.push([d.x - .7, d.x + .7, d.z - .35, d.z + 1.0]); }
    if (s.decor.includes('atari')) { const x = STAGES[s.stage].xMin; r.push([x, x + .65, -1.4, -.7]); }
    this.nav.rebuild(s.stage, r);
  }

  syncStaff() {
    const spots = { kasiyer: SERVE, temizlikci: { x: -.2, z: -3 }, garson: { x: 2.7, z: -2.2 }, teknisyen: { x: -.2, z: -3.4 } };
    for (const k of Object.keys(this.s.staff)) if (this.s.staff[k] && !this.staff.find(w => w.role === k)) {
      const w = this.worker(k, DOOR.x, 1.4); w.home = spots[k]; this.staff.push(w);
    }
  }

  // ---------- puanlar ----------
  fps(pc, gk) {
    const g = GAMES[gk], p = pc.parts, cpu = PARTS.cpu.tiers[p.cpu].stat / g.cpu, gpu = PARTS.gpu.tiers[p.gpu].stat / g.gpu;
    const ram = PARTS.ram.tiers[p.ram].stat >= g.ram ? 1 : .55;
    return Math.round(60 * Math.min(cpu, gpu) * ram);
  }
  bottleneck(pc) {
    const d = pc.parts.cpu - pc.parts.gpu;
    return d >= 2 ? 'gpu' : d <= -2 ? 'cpu' : pc.parts.ram + 1 < Math.max(pc.parts.cpu, pc.parts.gpu) ? 'ram' : null;
  }
  gear(pc) {
    const v = k => PARTS[k].tiers[pc.parts[k]].stat;
    return v('monitor') * .3 + v('keyboard') * .18 + v('mouse') * .2 + v('headset') * .12 + v('chair') * .2;
  }
  avgTier(pc) { return PART_KEYS.reduce((a, k) => a + pc.parts[k], 0) / PART_KEYS.length; }
  pcScore(pc) { return Math.round(this.avgTier(pc) * 25); }
  get cleanliness() {
    const w = { mud: 5, wrapper: 6, spill: 9, can: 6, crumbs: 5, desk: 5 };
    return Math.round(clamp(100 - this.dirt.reduce((a, d) => a + w[d.kind], 0) * 72 / this.roomArea, 0, 100));
  }
  get ambience() {
    const s = this.s; let a = 0;
    for (const k of Object.keys(LOOKS)) a += LOOKS[k].items[s.looks[k]].amb;
    for (const d of s.decor) a += DECOR[d].amb;
    return a;
  }
  get fairPrice() {
    const n = this.s.pcs.length || 1, avg = this.s.pcs.reduce((a, p) => a + this.avgTier(p), 0) / n;
    return Math.round(36 + avg * 19 + Math.min(18, this.ambience * .26) + this.s.infra.net * 3);
  }
  get netQuality() { return [.25, .65, .92, 1][this.s.infra.net]; }
  get power() { return this.eventActive !== 'elektrik'; }
  get online() { return this.eventActive !== 'internet'; }

  satisfaction(c) {
    const t = CUSTOMERS[c.type], pc = c.pc, why = [];
    const cap = D.MONITOR_HZ[pc.parts.monitor];
    const want = t.fps, seen = Math.min(c.fps, Math.max(cap, want * .62));
    const perf = clamp(seen / want, 0, 1.15);
    const gear = clamp(.45 + (this.gear(pc) - t.gear) * 1.25, 0, 1);
    const clean = (this.cleanliness * .6 + (this.dirt.some(d => d.pc === pc.slot) && c.dirtySeat ? 0 : 40)) / 100;
    const look = clamp(this.ambience / (12 + this.s.level * 5), 0, 1);
    const wait = clamp(1 - c.waited / 34, 0, 1);
    const online = ['kontra', 'lig', 'futbol', 'sosyal', 'okey'].includes(c.game);
    const net = online ? this.netQuality : 1;
    let v = perf * 34 + gear * 20 + clean * 17 + look * 9 + wait * 8 + net * 8 + 10;
    const over = c.price / (this.fairPrice * t.pay);
    if (over > 1) v -= (over - 1) * 55; else v += Math.min(5, (1 - over) * 14);
    v += c.mood;
    if (perf < .75) why.push(['fps', 1.2 - perf]);
    if (gear < .4) why.push(['gear', .9 - gear]);
    if (clean < .6) why.push(['dirt', 1 - clean]);
    if (wait < .5) why.push(['wait', .9 - wait]);
    if (net < .5) why.push(['net', .45]);
    if (look < .35) why.push(['look', .4]);
    if (over > 1.12) why.push(['price', over]);
    if (c.broke) why.push(['broken', 2]);
    why.sort((a, b) => b[1] - a[1]);
    return { v: clamp(v, 0, 100), why: why[0]?.[0] };
  }

  // ---------- para, seviye, görev ----------
  gain(n, kind, at) { n = Math.round(n); this.s.money += n; this.s.stats.earned += n; this.today[kind] = (this.today[kind] || 0) + n; this.emit('money', { n, at }); }
  spend(n, kind) {
    if (this.s.money < n) { this.emit('poor', { n }); return false; }
    this.s.money -= n; this.today[kind] = (this.today[kind] || 0) - n; this.emit('spend', { n }); return true;
  }
  xp(n) {
    const s = this.s; s.xp += n;
    while (s.xp >= D.LEVEL_XP(s.level)) { s.xp -= D.LEVEL_XP(s.level); s.level++; this.emit('level', { level: s.level }); }
  }
  questValue(q) {
    const s = this.s;
    switch (q.stat) {
      case 'pcs': return s.pcs.length;
      case 'staff': return Object.values(s.staff).filter(Boolean).length;
      case 'bestGpu': return Math.max(0, ...s.pcs.map(p => p.parts.gpu));
      case 'dolap': return s.equip.includes('dolap') ? 1 : 0;
      case 'decor': return s.decor.length;
      case 'rep': return Math.floor(s.rep * 10) / 10;
      case 'stage': return s.stage;
      default: return s.stats[q.stat] || 0;
    }
  }
  get quest() {
    const q = QUESTS[this.s.quest]; if (!q) return null;
    const have = this.questValue(q);
    return { ...q, have: Math.min(have, q.n), done: have >= q.n };
  }
  claimQuest() {
    const q = this.quest; if (!q?.done) return false;
    this.s.quest++; this.gain(q.reward, 'görev'); this.xp(15 + this.s.quest * 5); this.emit('quest', q); return true;
  }

  // ---------- satın alma ----------
  buyPC(slot) {
    const s = this.s, free = this.freeSlots(), cost = D.pcCost(s.pcs.length);
    const f = slot == null ? free[0] : free.find(d => d.i === slot);
    if (!f || !this.spend(cost, 'yatırım')) return false;
    const pc = { slot: f.i, parts: Object.fromEntries(PART_KEYS.map(k => [k, 0])), fault: null };
    s.pcs.push(pc); this.layout(); this.repath(); this.xp(20); this.emit('pcs', { pc }); return pc;
  }
  upgradeCost(pc, key, tier) { return Math.round(PARTS[key].tiers[tier].price - PARTS[key].tiers[pc.parts[key]].price * D.REFUND); }
  upgrade(pc, key, tier) {
    if (tier <= pc.parts[key] || D.TIER_LEVEL[tier] > this.s.level) return false;
    if (!this.spend(this.upgradeCost(pc, key, tier), 'yatırım')) return false;
    pc.parts[key] = tier; this.s.stats.upgrades++; this.xp(6 + tier * 5);
    if (pc.fault && (pc.fault === key || (pc.fault === 'isi' && key === 'cooler') || (pc.fault === 'virus' && key === 'disk'))) pc.fault = null;
    const u = this.userOf(pc); if (u?.state === 'play') u.fps = this.fps(pc, u.game);
    this.emit('pcs', { pc, key }); return true;
  }
  // Bir parçayı bu seviyenin altındaki bütün bilgisayarlara tak
  bulkCost(key, tier) { return this.s.pcs.filter(p => p.parts[key] < tier).reduce((a, p) => a + this.upgradeCost(p, key, tier), 0); }
  upgradeAll(key, tier) {
    const list = this.s.pcs.filter(p => p.parts[key] < tier);
    if (!list.length || D.TIER_LEVEL[tier] > this.s.level) return false;
    if (this.s.money < this.bulkCost(key, tier)) { this.emit('poor', {}); return false; }
    for (const p of list) this.upgrade(p, key, tier);
    return true;
  }
  buyLook(kind, id) {
    const s = this.s, it = LOOKS[kind].items[id];
    if (!s.owned[kind].includes(id)) {
      if (it.lvl > s.level || !this.spend(it.price, 'dekor')) return false;
      s.owned[kind].push(id); s.stats.looks++; this.xp(15 + it.amb * 3);
    }
    s.looks[kind] = id; this.emit('look', { kind }); return true;
  }
  buyDecor(id) {
    const d = DECOR[id]; if (this.s.decor.includes(id) || d.lvl > this.s.level || !this.spend(d.price, 'dekor')) return false;
    this.s.decor.push(id); this.xp(20); this.layout(); this.repath(); this.emit('look', { kind: 'decor' }); return true;
  }
  buyInfra(k) {
    const t = INFRA[k].tiers[this.s.infra[k] + 1]; if (!t || t.lvl > this.s.level || !this.spend(t.price, 'yatırım')) return false;
    this.s.infra[k]++; this.xp(25); this.emit('look', { kind: 'infra' });
    if ((k === 'jenerator' && this.eventActive === 'elektrik') || (k === 'net' && this.eventActive === 'internet' && this.s.infra.net === 3)) this.endEvent();
    return true;
  }
  buyEquip(k) {
    const e = EQUIP[k]; if (this.s.equip.includes(k) || e.lvl > this.s.level || !this.spend(e.price, 'yatırım')) return false;
    this.s.equip.push(k); for (const f of Object.keys(FOOD)) if (FOOD[f].equip === k) this.s.stock[f] = (this.s.stock[f] || 0) + 5;
    this.xp(25); this.emit('look', { kind: 'equip' }); return true;
  }
  buyStock(f, n = 10) { if (!this.spend(FOOD[f].cost * n, 'malzeme')) return false; this.s.stock[f] = (this.s.stock[f] || 0) + n; this.emit('stock', { f }); return true; }
  buyStage() {
    const n = STAGES[this.s.stage + 1]; if (!n || n.lvl > this.s.level || !this.spend(n.price, 'yatırım')) return false;
    this.s.stage++; this.layout(); this.repath(); this.xp(80); this.emit('stage'); return true;
  }
  hire(k) { const c = STAFF[k]; if (this.s.staff[k] || c.lvl > this.s.level || !this.spend(c.hire, 'yatırım')) return false; this.s.staff[k] = 1; this.syncStaff(); this.xp(25); this.emit('staff', { k }); return true; }
  train(k) { const lv = this.s.staff[k]; if (!lv || lv >= D.STAFF_MAX || !this.spend(D.staffUpCost(k, lv), 'yatırım')) return false; this.s.staff[k]++; this.xp(20); this.emit('staff', { k }); return true; }
  fire(k) { delete this.s.staff[k]; const i = this.staff.findIndex(w => w.role === k); if (i >= 0) { this.release(this.staff[i]); this.staff.splice(i, 1); } this.emit('staff', { k }); }
  learn(k) { const lv = this.s.skills[k]; if (lv >= D.SKILL_MAX || !this.spend(D.skillCost(k, lv), 'yatırım')) return false; this.s.skills[k]++; this.xp(15); this.emit('skill', { k }); return true; }
  tournamentCost() { return 300 + this.s.pcs.length * 60; }
  startTournament() {
    if (this.s.tourCool > 0 || this.s.level < 4 || !this.spend(this.tournamentCost(), 'reklam')) return false;
    this.s.tournament = 2; this.s.tourCool = 4; this.emit('toast', { text: 'Turnuva başladı! İki gün boyunca kapı oyuncu dolacak.' }); return true;
  }

  // ---------- gün döngüsü ----------
  beginDay(resume = false) {
    const s = this.s;
    this.today = {}; this.dayStats = { served: 0, lost: 0, ratings: [], cleaned: 0 };
    if (!resume) { s.day++; s.hour = D.OPEN_HOUR; if (s.tournament) s.tournament--; if (s.tourCool) s.tourCool--; }
    this.phase = 'open'; this.spawnT = 1.5; this.eventActive = null;
    this.rain = s.day > 1 && Math.random() < .22;
    this.plan = null;
    if (s.day > 2 && Math.random() < .72) {
      const o = ['okul', 'denetim', 'hirsiz'];
      if (!s.infra.jenerator) o.push('elektrik'); if (s.infra.net < 3) o.push('internet');
      this.plan = { type: pick(o), hour: rnd(Math.max(12, s.hour + .5), 21) };
      if (this.plan.hour <= s.hour) this.plan = null;
    }
    if (!resume) {
      if (s.decor.includes('atari')) this.gain(60 + s.level * 15, 'atari');
      if (s.autoStock) for (const f of Object.keys(FOOD)) if (s.equip.includes(FOOD[f].equip)) { const n = 15 - (s.stock[f] || 0); if (n > 0 && s.money > FOOD[f].cost * n + 200) this.buyStock(f, n); }
      this.emit('day', { rain: this.rain });
    }
  }
  bills() {
    const s = this.s, watt = s.pcs.reduce((a, p) => a + PART_KEYS.reduce((b, k) => b + (PARTS[k].tiers[p.parts[k]].watt || 0), 0), 0);
    return {
      kira: [120, 260, 520][s.stage],
      elektrik: Math.round(watt * .055 + s.infra.ac * 25 + s.equip.length * 6),
      maaş: Object.keys(s.staff).reduce((a, k) => a + (s.staff[k] ? Math.round(STAFF[k].wage * (1 + (s.staff[k] - 1) * .35)) : 0), 0),
      internet: [15, 30, 60, 130][s.infra.net],
    };
  }
  endDay() {
    this.phase = 'summary';
    const b = this.bills(), s = this.s;
    for (const k of Object.keys(b)) if (b[k]) { s.money -= b[k]; this.today[k] = -b[k]; }
    const r = this.dayStats.ratings, avg = r.length ? r.reduce((a, x) => a + x, 0) / r.length : 0;
    const running = ['yatırım', 'dekor'];
    const net = Object.entries(this.today).filter(([k]) => !running.includes(k)).reduce((a, [, v]) => a + v, 0);
    s.history.push({ day: s.day, net }); if (s.history.length > 14) s.history.shift();
    // Batma yok: borca girersen esnaf dayanışması devreye girer, ün düşer.
    let bail = 0; if (s.money < 0) { bail = 150 - s.money; s.money = 150; s.rep = Math.max(1, s.rep - .3); }
    this.queueTasks = []; this.release(this.player);
    this.emit('summary', { day: s.day, items: { ...this.today }, net, avg, bail, ...this.dayStats });
  }

  // ---------- müşteriler ----------
  timeCurve(h) { return h < 12 ? .65 : h < 15 ? .9 : h < 18 ? 1.25 : h < 21.5 ? 1.35 : .8; }
  rate() {
    const s = this.s, over = s.price / this.fairPrice;
    let r = (.75 + s.pcs.length * .5) * (.42 + s.rep / 5 * .95) * this.timeCurve(s.hour) * clamp(1.75 - over * .8, .08, 1.35);
    if (s.tournament) r *= 1.6; if (this.rain) r *= .85; if (this.eventActive === 'okul') r *= 2.6;
    return r;
  }
  pickType() {
    const s = this.s, list = Object.entries(CUSTOMERS).filter(([, c]) => c.lvl <= s.level);
    const w = ([k, c]) => {
      let v = c.w; const best = Math.max(0, ...s.pcs.map(p => p.parts.gpu));
      if (['oyuncu', 'yayinci', 'espor'].includes(k)) v *= .35 + best * .4;
      if (k === 'espor' && s.decor.includes('kupa')) v *= 2;
      if (s.tournament && ['oyuncu', 'espor'].includes(k)) v *= 2;
      if (this.eventActive === 'okul' && ['ogrenci', 'cocuk'].includes(k)) v *= 5;
      return v;
    };
    let t = Math.random() * list.reduce((a, e) => a + w(e), 0);
    for (const e of list) { t -= w(e); if (t <= 0) return e[0]; }
    return 'ogrenci';
  }
  spawn(type = this.pickType(), extra = {}) {
    const side = Math.random() < .5 ? -1 : 1, t = CUSTOMERS[type];
    const c = {
      id: uid++, type, seed: (Math.random() * 1e6) | 0, x: DOOR.x + side * rnd(6, 8), z: rnd(1.4, 2.2), ry: 0, state: 'enter', anim: 'walk', path: null,
      speed: rnd(1.5, 1.9), waited: 0, mood: 0, price: this.s.price, game: pick(t?.games || ['okey']), order: null, orderT: rnd(7, 16), patience: 0, trashT: rnd(6, 14), ate: 0, ...extra,
    };
    c.path = [[DOOR.x, 1.1], [DOOR.x, -.6]];
    this.customers.push(c); return c;
  }
  get lineup() { return this.customers.filter(c => c.state === 'enter' || c.state === 'queue'); }
  usable(pc) { return !pc.fault && !this.userOf(pc) && this.power; }
  goto(a, x, z) { a.path = this.nav.path(a.x, a.z, x, z) || [[x, z]]; }
  repath() { for (const a of [...this.customers, ...this.staff, this.player]) if (a.path?.length) { const [x, z] = a.path.at(-1); if (a.z < 0) this.goto(a, x, z); } }

  bestPC(c) {
    let best = null, bs = -1;
    for (const pc of this.s.pcs) if (this.usable(pc)) {
      const t = CUSTOMERS[c.type], f = Math.min(1.1, this.fps(pc, c.game) / t.fps) * 2 + this.gear(pc) * (.4 + t.gear) - this.avgTier(pc) * (t.gear < .3 ? .22 : 0) - (this.dirt.some(d => d.pc === pc.slot) ? .5 : 0) + Math.random() * .1;
      if (f > bs) { bs = f; best = pc; }
    }
    return best;
  }
  canServe() { const f = this.front(); return f && this.s.pcs.some(p => this.usable(p)) ? f : null; }
  front() { return this.customers.find(c => c.state === 'queue' && c.qi === 0 && !c.path?.length); }
  checkin() {
    const c = this.canServe(); if (!c) return false;
    const pc = this.bestPC(c); c.pc = pc; c.state = 'toSeat'; c.qi = null; c.price = this.s.price;
    c.dirtySeat = this.dirt.some(d => d.pc === pc.slot); c.fps = this.fps(pc, c.game);
    const a = this.approach(pc); this.goto(c, a.x, a.z);
    this.s.stats.served++; this.dayStats.served++; this.xp(7); this.emit('served', { c }); return true;
  }
  leave(c, how) {
    c.pc = null; c.order = null; c.fault = false; c.state = how === 'dash' ? 'dash' : 'leave'; c.leaveHow = how;
    if (how === 'dash') { c.speed = this.s.infra.guvenlik ? 1.9 : 2.3; this.emit('dash', { c }); } else c.speed = 1.7;
    this.goto(c, DOOR.x, -.5); c.path.push([DOOR.x, 1.3], [DOOR.x + (Math.random() < .5 ? -8 : 8), 1.8]);
  }
  rate_(c, v, why) {
    const s = this.s, stars = clamp(Math.round(v / 20 + .15), 1, 5);
    s.rep = clamp(s.rep + (clamp(v / 20, .5, 5) - s.rep) * (s.stats.served < 20 ? .05 : .035), .5, 5);
    this.dayStats.ratings.push(stars);
    const text = pick(D.COMMENTS[v >= 82 ? 'great' : v >= 62 ? 'good' : why || 'good']);
    s.reviews.unshift({ who: CUSTOMERS[c.type]?.name || 'Müşteri', stars, text, day: s.day }); s.reviews.length = Math.min(s.reviews.length, 20);
    this.emit('review', { c, stars, text });
  }
  giveUp(c, why) { this.dayStats.lost++; if (why !== 'wait' || Math.random() < .4) this.rate_(c, 20 + Math.random() * 14, why); this.leave(c, 'angry'); }

  finish(c) {
    const { v, why } = this.satisfaction(c), pc = c.pc, t = CUSTOMERS[c.type]; c.sat = v; c.why = why;
    c.bill = Math.round(c.price * c.playedH);
    // masa kirliliği
    if (Math.random() < t.mess * .5 + (c.ate ? .3 : 0) && !this.dirt.some(d => d.pc === pc.slot)) { const d = DESKS[pc.slot]; this.addDirt('desk', d.x, d.z, pc.slot); }
    c.order = null; c.pc = null;
    const a = { x: DESKS[pc.slot].x, z: DESKS[pc.slot].z + 1.36 }; c.x = a.x; c.z = a.z;
    const g = this.s.infra.guvenlik;
    if (g < 2 && this.s.day > 1 && v < 55 && Math.random() < (g ? .06 : .16)) { c.pc = null; this.rate_(c, v, why); this.leave(c, 'dash'); return; }
    c.state = 'toPay'; c.speed = 1.8; this.goto(c, PAYSPOT.x + rnd(-.15, .1), PAYSPOT.z + rnd(-.25, .35));
  }
  pay(c) {
    const tip = c.sat > 72 ? c.bill * (c.sat - 72) / 100 * (.6 + this.s.skills.dil * .35) : 0;
    this.gain(c.bill, 'masa'); if (tip >= 1) this.gain(tip, 'bahşiş'); c.total = c.bill + (tip >= 1 ? Math.round(tip) : 0);
    this.rate_(c, c.sat, c.why); this.xp(5 + c.sat / 15); this.emit('paid', { c }); this.leave(c, 'ok');
  }

  // ---------- kir ----------
  addDirt(kind, x, z, pc = null, silent) {
    if (this.dirt.length >= 40) return;
    const s = STAGES[this.s.stage];
    if (kind !== 'desk') { x = clamp(x, s.xMin + .4, D.X_MAX - .7); z = clamp(z, s.zMin + .4, -.4); if (!this.nav.free(x, z)) return; }
    const d = { id: uid++, kind, x, z, pc: kind === 'desk' ? pc : null, ry: Math.random() * 6.28, by: null };
    this.dirt.push(d); if (!silent) this.emit('dirt', { d }); return d;
  }
  clean(d) {
    const i = this.dirt.indexOf(d); if (i < 0) return;
    this.dirt.splice(i, 1); this.s.stats.cleaned++; this.dayStats.cleaned++; this.xp(4); this.emit('cleaned', { d });
  }

  // ---------- arıza ----------
  breakPC(pc, kind) {
    if (pc.fault) return; pc.fault = kind; const c = this.userOf(pc);
    if (c?.state === 'play') { c.broke = true; c.mood -= 8; c.faultT = 0; } this.emit('fault', { pc });
  }
  repairCost(pc) { return Math.round(({ virus: 0, isi: 20, keyboard: 25, mouse: 20, headset: 20 }[pc.fault] || 0) * (1 + this.avgTier(pc)) * (1 - this.s.skills.tamir * .12)); }
  fix(pc) {
    if (!pc.fault) return; const c = Math.min(this.repairCost(pc), Math.max(0, this.s.money));
    if (c) { this.s.money -= c; this.today['tamir'] = (this.today['tamir'] || 0) - c; }
    pc.fault = null; this.s.stats.repaired++; this.xp(12); this.emit('fixed', { pc });
  }
  faultTick(dt) {
    const ac = [1, .75, .5][this.s.infra.ac];
    for (const pc of this.s.pcs) {
      if (pc.fault) continue; const u = this.userOf(pc); if (u?.state !== 'play') continue;
      const p = pc.parts, heat = (PARTS.cpu.tiers[p.cpu].watt + PARTS.gpu.tiers[p.gpu].watt) / 170;
      const cool = PARTS.cooler.tiers[p.cooler].stat, h = dt / D.HOUR_SEC;
      const lam = (.022 + Math.max(0, heat - cool * 3.2) * .03) * ac;
      const vir = .03 * (1.15 - PARTS.disk.tiers[p.disk].stat), hw = .014 * (u.type === 'cocuk' ? 3 : 1);
      if (Math.random() < lam * h) this.breakPC(pc, 'isi');
      else if (Math.random() < vir * h) this.breakPC(pc, 'virus');
      else if (Math.random() < hw * h) this.breakPC(pc, pick(['keyboard', 'mouse', 'headset']));
    }
  }

  // ---------- olaylar ----------
  startEvent(type) {
    this.eventT = 0;
    if (type === 'okul') { this.eventActive = 'okul'; this.eventT = D.HOUR_SEC * 1.6; for (let i = 0; i < 3; i++) this.spawn(pick(['ogrenci', 'cocuk'])); }
    if (type === 'elektrik') { this.eventActive = 'elektrik'; }
    if (type === 'internet') { this.eventActive = 'internet'; }
    if (type === 'denetim') this.spawn('ogrenci', { special: 'memur', state: 'inspect', inspT: 0, speed: 1.3 });
    if (type === 'hirsiz') this.spawn('ogrenci', { special: 'hirsiz', state: 'steal', speed: this.s.infra.guvenlik ? 1.25 : 1.6 });
    this.emit('event', { type, ...D.EVENTS[type] });
  }
  endEvent() { const t = this.eventActive; this.eventActive = null; this.emit('eventEnd', { type: t }); }

  // ---------- işler (oyuncu ve çalışanlar aynı sistemi kullanır) ----------
  speedOf(w) { return w.role === 'player' ? 2.9 + this.s.skills.hiz * .32 : 1.55 + (this.s.staff[w.role] || 1) * .35; }
  workRate(w, skill) { return w.role === 'player' ? 1 + (skill ? this.s.skills[skill] * .3 : 0) : .6 + (this.s.staff[w.role] || 1) * .25; }
  makeTask(type, target) {
    const t = { type, target };
    if (type === 'serve') t.steps = [{ go: SERVE }, { work: .55, face: CHECKIN }, { do: () => this.checkin() }], t.valid = () => !!this.canServe();
    if (type === 'clean') {
      const p = target.kind === 'desk' ? { x: target.x, z: target.z + 1.36 } : target;
      t.steps = [{ go: p, near: target.kind === 'desk' ? .15 : .55 }, { work: { mud: 1.3, wrapper: .7, can: .7, crumbs: 1, spill: 1.8, desk: 1.2 }[target.kind], skill: 'temizlik', anim: target.kind === 'desk' ? 'work' : 'mop', face: target }, { do: () => this.clean(target) }];
      t.valid = () => this.dirt.includes(target);
    }
    if (type === 'repair') t.steps = [{ go: this.approach(target) }, { work: 2.6, skill: 'tamir', anim: 'work', face: DESKS[target.slot] }, { do: () => this.fix(target) }], t.valid = () => !!target.fault;
    if (type === 'deliver') {
      const f = FOOD[target.order], st = STATION[f.equip];
      t.food = target.order;
      t.steps = [{ go: st }, { work: f.prep, anim: 'work', face: { x: 5, z: st.z } }, { do: w => { w.carry = t.food; } }, { go: () => this.approach(target.pc) }, { work: .25, face: () => DESKS[target.pc.slot] }, { do: w => { w.carry = null; this.serveFood(target, t.food); } }];
      t.valid = () => target.order === t.food && !!target.pc && this.s.stock[t.food] > 0;
    }
    if (type === 'catch') t.steps = [{ chase: target }, { do: () => this.caught(target) }], t.valid = () => this.customers.includes(target) && (target.state === 'dash' || target.special === 'hirsiz') && target.z < 3;
    if (type === 'fuse') t.steps = [{ go: { x: 2.7, z: -3.55 } }, { work: 1.4, anim: 'work', face: FUSE }, { do: () => this.endEvent() }], t.valid = () => this.eventActive === 'elektrik';
    if (type === 'modem') t.steps = [{ go: { x: 2.7, z: -2.9 } }, { work: 1.4, anim: 'work', face: MODEM }, { do: () => this.endEvent() }], t.valid = () => this.eventActive === 'internet';
    if (type === 'walk') t.steps = [{ go: target }], t.valid = () => true;
    return t;
  }
  assign(w, task) {
    this.release(w); w.task = task; w.step = 0; w.started = false;
    if (task.target && typeof task.target === 'object' && task.type !== 'walk' && task.type !== 'serve') {
      const o = [...this.staff, this.player].find(x => x !== w && x.task?.target === task.target && x.task.type === task.type); if (o) this.release(o);
    }
  }
  release(w) { w.task = null; w.path = null; w.workT = w.workMax = 0; w.carry = null; w.anim = 'idle'; w.started = false; }
  taken(type, target) { return [...this.staff, this.player].some(w => w.task?.type === type && w.task.target === target) || this.queueTasks.some(t => t.type === type && t.target === target); }

  // Oyuncunun dokunuşu
  command(type, target) {
    const t = this.makeTask(type, target); if (!t.valid()) return false;
    if (type === 'catch' || type === 'walk') { this.queueTasks = []; this.assign(this.player, t); return true; }
    if (this.queueTasks.some(q => q.type === type && q.target === target) || (this.player.task?.type === type && this.player.task.target === target)) return false;
    if (!this.player.task || this.player.task.type === 'walk' || this.player.task.auto) this.assign(this.player, t);
    else if (this.queueTasks.length < 6) this.queueTasks.push(t);
    return true;
  }
  serveFood(c, f) {
    if (!c.order || !(this.s.stock[f] > 0)) return;
    this.s.stock[f]--; c.order = null; c.ate++; c.mood += 5; c.orderT = rnd(14, 26); c.trashy = FOOD[f].trash;
    this.gain(FOOD[f].sell, 'mutfak', c); this.s.stats.delivered++; this.xp(5); this.emit('food', { c, f });
    if (this.s.stock[f] === 0) this.emit('toast', { text: FOOD[f].name + ' bitti. Mutfaktan stok al.' });
  }
  caught(c) {
    this.s.stats.caught++; this.xp(20);
    if (c.special === 'hirsiz') { if (c.loot) { const p = this.pcAt(c.loot.slot); if (p) p.parts[c.loot.key] = Math.max(p.parts[c.loot.key], c.loot.tier); this.emit('pcs', {}); } this.gain(80 + this.s.level * 20, 'ödül', c); }
    else this.gain(c.bill * 1.5, 'masa', c);
    this.emit('caught', { c }); c.special = null; c.loot = null; this.leave(c, 'angry');
  }

  stepWorker(w, dt) {
    if (w.role === 'player' && this.joy) {
      if (w.task) this.release(w); this.queueTasks.length = 0;
      const sp = this.speedOf(w) * dt * Math.min(1, this.joy.m), nx = w.x + this.joy.x * sp, nz = w.z + this.joy.z * sp;
      if (this.nav.free(nx, nz)) { w.x = nx; w.z = nz; } else if (this.nav.free(nx, w.z)) w.x = nx; else if (this.nav.free(w.x, nz)) w.z = nz;
      else if (!this.nav.free(w.x, w.z)) { const [a, b] = this.nav.nearestFree(...this.nav.cell(w.x, w.z)); w.x += (-9.6 + (a + .5) * .3 - w.x) * .2; w.z += (-14.6 + (b + .5) * .3 - w.z) * .2; }
      w.ry = Math.atan2(this.joy.x, this.joy.z); w.anim = 'walk'; w.idleT = 0; return;
    }
    if (!w.task) {
      w.anim = 'idle'; w.idleT = (w.idleT || 0) + dt;
      if (w.role === 'player') { while (this.queueTasks.length) { const t = this.queueTasks.shift(); if (t.valid()) { this.assign(w, t); break; } } if (!w.task && w.idleT > .2) this.autoPlayer(w); }
      else this.autoStaff(w, dt);
      if (!w.task) return;
    }
    const t = w.task;
    if (!t.valid()) { this.release(w); return; }
    const s = t.steps[w.step];
    if (!s) { this.release(w); return; }
    if (s.go) {
      const g = typeof s.go === 'function' ? s.go() : s.go;
      if (!w.started) { this.goto(w, g.x, g.z); w.started = true; }
      w.anim = w.carry ? 'carry' : 'walk';
      if ((s.near && Math.hypot(w.x - g.x, w.z - g.z) < s.near) || this.move(w, dt, this.speedOf(w))) { w.step++; w.started = false; w.path = null; }
    } else if (s.chase) {
      const c = s.chase; w.anim = 'walk'; w.chT = (w.chT || 0) - dt;
      if (w.chT <= 0 || !w.path?.length) { this.goto(w, c.x, c.z); w.chT = .3; }
      this.move(w, dt, this.speedOf(w) * 1.15); if (dist(w, c) < .75) { w.step++; w.path = null; }
    } else if (s.work) {
      if (!w.started) { w.started = true; w.workT = 0; w.workMax = s.work; }
      const f = typeof s.face === 'function' ? s.face() : s.face; if (f) w.ry = Math.atan2(f.x - w.x, f.z - w.z);
      w.anim = s.anim || 'work'; w.workT += dt * this.workRate(w, s.skill);
      if (w.workT >= w.workMax) { w.step++; w.started = false; w.workT = w.workMax = 0; }
    } else if (s.do) { s.do(w); if (w.task === t) { w.step++; if (!t.steps[w.step]) this.release(w); } }
  }
  autoPlayer(w) {
    let t = null;
    const near = (o, r) => Math.hypot(o.x - w.x, o.z - w.z) < r;
    if (near(SERVE, 1) && this.canServe() && !this.taken('serve', null)) t = this.makeTask('serve', null);
    if (!t) { const c = this.customers.find(c => (c.state === 'dash' || (c.special === 'hirsiz' && c.loot)) && near(c, 1.3)); if (c) t = this.makeTask('catch', c); }
    if (!t) { const p = this.s.pcs.find(p => p.fault && near(this.approach(p), .9) && !this.taken('repair', p)); if (p) t = this.makeTask('repair', p); }
    if (!t) { const d = this.dirt.filter(d => near(d.kind === 'desk' ? { x: d.x, z: d.z + 1.36 } : d, 1.15) && !this.taken('clean', d)).sort((a, b) => dist(a, w) - dist(b, w))[0]; if (d) t = this.makeTask('clean', d); }
    if (t && t.valid()) { t.auto = true; this.assign(w, t); }
  }
  autoStaff(w, dt) {
    w.think = (w.think || 0) - dt; if (w.think > 0) return; w.think = .35;
    const close = a => a.sort((p, q) => dist(p.p, w) - dist(q.p, w))[0]?.t;
    let type, target = null, ok = false;
    if (w.role === 'kasiyer') { type = 'serve'; ok = !!this.canServe() && !this.taken('serve', null); }
    if (w.role === 'temizlikci') { type = 'clean'; target = close(this.dirt.filter(d => !this.taken('clean', d)).map(d => ({ t: d, p: d }))); ok = !!target; }
    if (w.role === 'teknisyen') { type = 'repair'; target = close(this.s.pcs.filter(p => p.fault && !this.taken('repair', p)).map(p => ({ t: p, p: DESKS[p.slot] }))); ok = !!target; if (!ok && this.eventActive === 'elektrik') { type = 'fuse'; ok = !this.taken('fuse', null); } if (!ok && this.eventActive === 'internet') { type = 'modem'; ok = !this.taken('modem', null); } if (type !== 'repair') target = null; }
    if (w.role === 'garson') { type = 'deliver'; target = this.customers.filter(c => c.order && c.pc && this.s.stock[c.order] > 0 && !this.taken('deliver', c)).sort((a, b) => b.orderWait - a.orderWait)[0]; ok = !!target; }
    if (ok) this.assign(w, this.makeTask(type, target));
    else if (w.home && dist(w, w.home) > .6) this.assign(w, this.makeTask('walk', w.home));
  }

  // true: hedefe vardı
  move(a, dt, speed) {
    let left = speed * dt;
    while (a.path?.length && left > 0) {
      const [tx, tz] = a.path[0], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
      if (d > .02) { const want = Math.atan2(dx, dz); let df = want - a.ry; df = Math.atan2(Math.sin(df), Math.cos(df)); a.ry += df * Math.min(1, dt * 12); }
      if (d <= left) { a.x = tx; a.z = tz; left -= d; a.path.shift(); } else { a.x += dx / d * left; a.z += dz / d * left; left = 0; }
    }
    return !a.path?.length;
  }

  stepCustomer(c, dt) {
    const moving = c.path?.length;
    if (moving) { c.anim = 'walk'; }
    if (c.special === 'memur' && c.state !== 'leave') {
      if (this.move(c, dt, c.speed)) {
        c.anim = 'idle'; c.inspT += dt;
        if (!c.wp) { c.wp = 1; this.goto(c, -.2, -3.2); }
        else if (c.wp === 1 && c.inspT > 2.5) { c.wp = 2; this.goto(c, -.2, -6.8); }
        else if (c.wp === 2 && c.inspT > 5.5) {
          const cl = this.cleanliness;
          if (cl >= 70) { const p = 150 + this.s.level * 60; this.gain(p, 'ödül', c); this.s.rep = Math.min(5, this.s.rep + .15); this.emit('toast', { text: `Denetim geçti: temizlik %${cl}. Teşvik +₺${p}`, good: 1 }); }
          else { const p = Math.min(Math.max(0, this.s.money), 120 + this.s.level * 60); this.s.money -= p; this.today['ceza'] = (this.today['ceza'] || 0) - p; this.s.rep = Math.max(.5, this.s.rep - .2); this.emit('toast', { text: `Denetim kaldı: temizlik %${cl}. Ceza ₺${p}`, bad: 1 }); }
          this.leave(c, 'ok');
        }
      }
      return;
    }
    if (c.special === 'hirsiz' && c.state === 'steal') {
      if (this.move(c, dt, c.speed)) {
        if (!c.mark) {
          const v = this.s.pcs.filter(p => !this.userOf(p)), p = v.sort((a, b) => b.parts.mouse + b.parts.keyboard - a.parts.mouse - a.parts.keyboard)[0];
          if (!p) { this.leave(c, 'ok'); c.special = null; return; } c.mark = p; const a = this.approach(p); this.goto(c, a.x, a.z); c.stT = 0;
        } else {
          c.anim = 'work'; c.stT += dt; c.ry = Math.PI;
          if (c.stT > 3) { const k = c.mark.parts.mouse >= c.mark.parts.keyboard ? 'mouse' : 'keyboard'; c.loot = { slot: c.mark.slot, key: k, tier: c.mark.parts[k] }; c.mark.parts[k] = 0; this.emit('pcs', {}); this.emit('stolen', { c, key: k }); this.leave(c, 'dash'); }
        }
      }
      return;
    }
    switch (c.state) {
      case 'enter':
        if (this.move(c, dt, c.speed)) {
          const q = this.customers.filter(o => o.state === 'queue').length;
          if (q >= QUEUE_MAX || this.phase !== 'open') { this.dayStats.lost++; this.leave(c, 'full'); return; }
          if (this.rain && Math.random() < .5) this.addDirt('mud', c.x + rnd(-.3, .8), c.z - rnd(.3, 1.2));
          c.state = 'queue'; c.qi = -1; c.waited = 0; this.emit('enter', { c });
        } break;
      case 'queue': {
        const line = this.customers.filter(o => o.state === 'queue'), i = line.indexOf(c);
        if (i !== c.qi) { c.qi = i; this.goto(c, CHECKIN.x - i * .68, CHECKIN.z + (i % 2) * .12); }
        if (this.move(c, dt, c.speed)) { c.anim = 'idle'; c.ry += (Math.PI / 2 - c.ry) * Math.min(1, dt * 8); }
        c.waited += dt; const pat = 34 * (this.s.decor.includes('tv') ? 1.3 : 1) * (this.s.decor.includes('sebil') ? 1.15 : 1);
        c.patience = clamp(1 - c.waited / pat, 0, 1);
        if (c.waited > pat) this.giveUp(c, 'wait'); break;
      }
      case 'toSeat':
        if (this.move(c, dt, c.speed)) {
          const p = this.seat(c.pc); c.x = p.x; c.z = p.z; c.ry = Math.PI; c.state = 'play'; c.anim = 'sit';
          const t = CUSTOMERS[c.type]; c.playedH = 0; c.stayH = rnd(...t.dur) * (.85 + this.gear(c.pc) * .5); this.emit('seat', { c });
        } break;
      case 'play': {
        c.anim = 'sit'; const bad = c.pc.fault || !this.power;
        if (bad) { c.faultT = (c.faultT || 0) + dt; c.mood -= dt * .7; if (!this.power) c.broke = true; if (c.faultT > 24) { c.bill = 0; this.giveUp(c, 'broken'); return; } }
        else { c.faultT = 0; c.playedH += dt / D.HOUR_SEC; if (!this.online) c.mood -= dt * .6; }
        c.trashT -= dt;
        if (c.trashT <= 0) {
          const t = CUSTOMERS[c.type]; c.trashT = rnd(9, 18);
          if (Math.random() < t.mess * .8 * (this.s.decor.includes('cop') ? .65 : 1)) this.addDirt(pick(c.ate ? ['spill', 'crumbs', 'can', 'wrapper'] : ['wrapper', 'can', 'crumbs']), c.x + rnd(-.9, .9), c.z + rnd(.55, .95));
        }
        if (!c.order) {
          c.orderT -= dt;
          if (c.orderT <= 0) {
            const menu = Object.keys(FOOD).filter(f => this.s.equip.includes(FOOD[f].equip)); c.orderT = rnd(12, 24);
            if (Math.random() < .7 && c.stayH - c.playedH > .4) { c.order = pick(menu); c.orderWait = 0; this.emit('order', { c }); }
          }
        } else { c.orderWait += dt; if (c.orderWait > 26) { c.order = null; c.mood -= 7; c.orderT = rnd(16, 30); this.emit('orderLost', { c }); } }
        if (c.playedH >= c.stayH || this.s.hour >= D.CLOSE_HOUR) this.finish(c); break;
      }
      case 'toPay': if (this.move(c, dt, c.speed)) { c.anim = 'idle'; c.ry = Math.PI / 2; c.payT = (c.payT || 0) + dt; if (c.payT > .7) this.pay(c); } break;
      case 'leave': case 'dash':
        if (c.state === 'dash') c.anim = 'run';
        if (this.move(c, dt, c.speed)) { if (c.state === 'dash') { this.emit(c.special === 'hirsiz' ? 'thiefGone' : 'dashGone', { c }); } c.gone = true; } break;
    }
  }

  update(dt) {
    if (this.phase === 'summary') return;
    const s = this.s; s.hour += dt / D.HOUR_SEC;
    if (this.phase === 'open') {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        const r = this.rate(); this.spawnT = clamp(-Math.log(1 - Math.random() * .97) / r, .15, 3) * D.HOUR_SEC;
        if (this.lineup.length < QUEUE_MAX + 1) this.spawn();
      }
      if (this.plan && s.hour >= this.plan.hour) { this.startEvent(this.plan.type); this.plan = null; }
      if (s.hour >= D.LAST_ENTRY) this.phase = 'closing';
    } else {
      if (s.hour > D.CLOSE_HOUR) for (const c of this.customers) if (c.state === 'queue') { this.leave(c, 'full'); }
      if (s.hour > D.CLOSE_HOUR && !this.customers.some(c => c.z < -.2)) { this.endDay(); this.customers = []; return; }
      if (s.hour > D.CLOSE_HOUR + 2.2) { for (const c of this.customers) if (c.state === 'toPay') this.pay(c); this.customers = []; this.endDay(); return; }
    }
    if (this.eventActive === 'okul' && (this.eventT -= dt) <= 0) this.endEvent();
    this.faultTick(dt);
    for (const c of [...this.customers]) this.stepCustomer(c, dt);
    this.customers = this.customers.filter(c => !c.gone);
    this.stepWorker(this.player, dt);
    for (const w of this.staff) this.stepWorker(w, dt);
  }

  toJSON() { return { ...this.s, dirt: this.dirt.map(({ kind, x, z, pc }) => ({ kind, x, z, pc })) }; }
}
