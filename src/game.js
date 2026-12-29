// Oyunun mantığı. Ekrandan bağımsız çalışır (testler ve bot da bunu kullanır).
import * as D from './data.js';
import { Nav } from './nav.js';
import { clamp, rnd, pick, dist, shuffle, DOOR, SERVE, CHECKIN, PAYSPOT, MODEM, FUSE, STATION, ATARI, PHONE } from './util.js';
import { EV, FINISH, stepGuest, planDay } from './events.js';
import { makeCat, stepCat, petCat, addMouse, stepMouse, makeRobot, stepRobot } from './critters.js';
import { perk, talkTo, stepFriend, stepPhone, pickUp, answer, apply, nameOf } from './social.js';
import { FEVERS, TALK_BY, TALK_ART, SEASONS } from './story.js';

export * from './util.js';
export { nameOf };
const { PARTS, PART_KEYS, GAMES, CUSTOMERS, FOOD, EQUIP, LOOKS, DECOR, INFRA, STAFF, SKILLS, STAGES, DESKS, QUESTS, HATS, RIDES } = D;
const QUEUE_MAX = 6, SAVE_VERSION = 2;
const CLEAN_T = { mud: .5, wrapper: .28, can: .28, crumbs: .4, spill: .7, desk: .5 };
const DIRT_W = { mud: 5, wrapper: 6, spill: 9, can: 6, crumbs: 5, desk: 5 };
export const FAULT_MINI = { virus: ['virus', 'reklam'], isi: ['toz', 'fan'], keyboard: ['klavye', 'silkele'], mouse: ['dugum', 'kablo'], headset: ['melodi', 'kablo'] }; // her arızanın iki mini oyunu
const FUN = ['kontra', 'lig', 'futbol', 'soygun', 'neon', 'okey', 'blok'], ONLINE = ['kontra', 'lig', 'futbol', 'sosyal', 'okey'];
const seatZ = .62, standZ = 1.36;

export function newState() {
  const parts = () => Object.fromEntries(PART_KEYS.map(k => [k, 0]));
  return {
    v: SAVE_VERSION, name: 'Pasaj İnternet Cafe', money: 600, day: 1, hour: D.OPEN_HOUR, xp: 0, level: 1, rep: 2.6,
    price: 40, autoPrice: true, stage: 0,
    pcs: [0, 1, 2].map(slot => ({ slot, parts: parts(), fault: null })),
    looks: { floor: 'eski', wall: 'eski', desk: 'eski', light: 'floresan', place: 'mahalle' },
    owned: { floor: ['eski'], wall: ['eski'], desk: ['eski'], light: ['floresan'], place: ['mahalle'] },
    decor: [], infra: { net: 0, ac: 0, jenerator: 0, robot: 0, guvenlik: 0 },
    equip: ['semaver'], stock: { cay: 20 }, autoStock: true,
    staff: {}, skills: { hiz: 0, temizlik: 0, tamir: 0, dil: 0, tepsi: 0, miknatis: 0 },
    quest: 0, stats: { served: 0, cleaned: 0, upgrades: 0, delivered: 0, repaired: 0, looks: 0, caught: 0, earned: 0, coins: 0, bestCombo: 0, pets: 0, fever: 0, cheers: 0, perfect: 0, star5: 0, mice: 0, boxes: 0, arcade: 0, duels: 0 },
    dirt: [], reviews: [], history: [], tournament: 0, tourCool: 0,
    hype: 0, card: null, goals: [], goalBox: false, plan: null, seen: {}, met: {}, cat: null, cups: 0, arcadeLeft: 3,
    hats: ['yok'], hat: 'yok', rides: ['yok'], ride: 'yok', friends: {}, story: {}, calls: {}, art: null, bag: [], seasons: {}, news: 0,
    set: { sound: true, music: true, shadows: true, speed: 1, mini: true, haptic: true },
  };
}

export function loadState(raw) {
  // Eksik alanları varsayılanla tamamla: eski kayıtlar yeni sürümde de açılsın.
  const base = newState();
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pcs)) return base;
  const s = { ...base, ...raw };
  for (const k of ['looks', 'owned', 'infra', 'skills', 'stats', 'set', 'stock']) s[k] = { ...base[k], ...raw[k] };
  s.stage = clamp(s.stage | 0, 0, STAGES.length - 1);
  const used = new Set(), zero = Object.fromEntries(PART_KEYS.map(k => [k, 0]));
  s.pcs = raw.pcs.filter(p => DESKS[p.slot] && DESKS[p.slot].stage <= s.stage && !used.has(p.slot) && used.add(p.slot))
    .map(p => ({ slot: p.slot, fault: p.fault || null, parts: { ...zero, ...p.parts } }));
  for (const p of s.pcs) for (const k of PART_KEYS) p.parts[k] = clamp(p.parts[k] | 0, 0, 4);
  for (const k of ['money', 'xp', 'rep', 'hype']) if (!Number.isFinite(s[k])) s[k] = base[k];
  if ((raw.v || 1) < 2) { // ilk sürümün kaydı: yeni görev listesine geçir, kediyi eve al, açılışta yenilikleri bir kez göster
    s.v = SAVE_VERSION; s.quest = 0; s.cat = { name: 'Enter' }; s.plan = null; s.set.speed = 1; s.news = 1;
    const g = Object.create(Game.prototype); g.s = s; while (g.quest?.done) s.quest++;
  }
  return s;
}

let uid = 1;

export class Game {
  constructor(state = newState()) {
    this.s = state;
    this.on = () => {}; this.miniLog = []; this.mini = null; // mini: arayüz takar, (tür, bilgi) => Promise<puan 0..1 | null>
    this.nav = new Nav();
    this.customers = []; this.staff = []; this.dirt = []; this.coins = []; this.mice = []; this.boxes = [];
    this.phase = 'open'; // open | closing | summary
    this.spawnT = 2; this.ev = null; this.combo = 0; this.comboT = 0; this.comboMax = 1; this.fever = 0; this.feverMax = 1; this.feverKind = 'disko'; this.feverMul = 2; this.sayT = 3; this.phone = null; this.dialog = null; this.season = null;
    this.player = this.worker('player', SERVE.x, SERVE.z);
    this.queueTasks = []; this.joy = null; this.cat = null; this.robot = null;
    this.layout();
    for (const d of state.dirt) this.addDirt(d.kind, d.x, d.z, d.pc, true);
    if (state.day === 1 && !state.stats.cleaned && !this.dirt.length) {
      this.addDirt('wrapper', -1.2, -3.1); this.addDirt('spill', .3, -5.4); this.addDirt('can', -2.6, -2.2);
    }
    this.syncStaff();
    if (state.cat) this.cat = makeCat();
    // Gün özeti açıkken çıkıldıysa giderler zaten ödendi: doğrudan ertesi güne geç
    this.beginDay(state.hour < D.CLOSE_HOUR);
  }

  // ---------- yardımcılar ----------
  emit(type, data = {}) { this.on(type, data); }
  worker(role, x, z) { return { id: uid++, role, x, z, ry: 0, path: null, task: null, step: 0, workT: 0, workMax: 0, anim: 'idle', tray: [] }; }
  pcAt(slot) { return this.s.pcs.find(p => p.slot === slot); }
  freeSlots() { return DESKS.map((d, i) => ({ ...d, i })).filter(d => d.stage <= this.s.stage && !this.pcAt(d.i)); }
  seat(pc) { const d = DESKS[pc.slot]; return { x: d.x, z: d.z + seatZ }; }
  approach(pc) { const d = DESKS[pc.slot]; return { x: d.x, z: d.z + standZ }; }
  dirtSpot(d) { return d.kind === 'desk' ? { x: d.x, z: d.z + standZ } : d; }
  userOf(pc) { return this.customers.find(c => c.pc === pc); }
  get roomArea() { const s = STAGES[this.s.stage]; return (D.X_MAX - s.xMin) * -s.zMin; }
  get eventActive() { return this.ev?.type || null; }
  perk(id) { return perk(this.s, id); }
  is(kind) { return this.fever > 0 && this.feverKind === kind; } // süren Çılgın Saat bu çeşit mi
  // Açık sohbetin düğmesi: 0 üstteki, 1 alttaki
  answer(i) { return answer(this, i); }
  reward(fx, at = this.player) { return apply(this, fx, at); }
  setArt(a) { this.s.art = a || null; this.emit('art'); }
  // Süslü günlerde o sezonun şapkası yılda bir kez hediye edilir
  seasonGift(year) { const s = this.s, id = this.season, k = id + year; if (!id || s.seasons[k]) return null; s.seasons[k] = 1; const hat = SEASONS[id].hat; if (s.hats.includes(hat)) return null; s.hats.push(hat); return hat; }
  get atariSpot() { const x = STAGES[this.s.stage].xMin + ATARI.x; return { x, z: ATARI.z }; }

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
    if (this.s.infra.robot && !this.robot) this.robot = makeRobot();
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
  setTier(pc) { return Math.min(...PART_KEYS.map(k => pc.parts[k])); }
  get cleanliness() { return Math.round(clamp(100 - this.dirt.reduce((a, d) => a + DIRT_W[d.kind], 0) * 72 / this.roomArea, 0, 100)); }
  get ambience() {
    const s = this.s; let a = 0;
    for (const k of Object.keys(LOOKS)) a += LOOKS[k].items[s.looks[k]].amb;
    for (const d of s.decor) a += DECOR[d].amb;
    return a;
  }
  get fairPrice() {
    const n = this.s.pcs.length || 1, avg = this.s.pcs.reduce((a, p) => a + this.avgTier(p), 0) / n;
    return Math.round(38 + avg * 19 + Math.min(20, this.ambience * .26) + this.s.infra.net * 3);
  }
  refreshPrice() { if (this.s.autoPrice) this.s.price = this.fairPrice; }
  get netQuality() { return [.25, .65, .92, 1][this.s.infra.net]; }
  get power() { return this.ev?.type !== 'elektrik'; }
  get online() { return this.ev?.type !== 'internet'; }
  // Mahalle sıralaması
  get fame() { const s = this.s; return Math.round(s.rep * 6 + s.level * 3 + s.pcs.length * 1.5 + this.ambience * .35 + (s.cups || 0) * 3); }
  ranking() { return [...D.RIVALS.map(([name, a, b]) => ({ name, pts: Math.round(a + b * (this.s.day - 1)) })), { name: this.s.name, pts: this.fame, me: true }].sort((a, b) => b.pts - a.pts || (a.me ? -1 : 1)); }
  get rank() { return this.ranking().findIndex(r => r.me) + 1; }

  satisfaction(c) {
    const t = D.who(c.type), pc = c.pc, why = [];
    const cap = D.MONITOR_HZ[pc.parts.monitor];
    const want = t.fps, seen = Math.min(c.fps, Math.max(cap, want * .62));
    const perf = clamp(seen / want, 0, 1.15);
    const gear = clamp(.45 + (this.gear(pc) - t.gear) * 1.25, 0, 1);
    const clean = (this.cleanliness * .6 + (this.dirt.some(d => d.pc === pc.slot) && c.dirtySeat ? 0 : 40)) / 100;
    const look = clamp(this.ambience / (12 + this.s.level * 5), 0, 1);
    const wait = clamp(1 - c.waited / D.QUEUE_T, 0, 1);
    const net = ONLINE.includes(c.game) ? this.netQuality : 1;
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

  // Bir masanın şu anki müşteri kitlesine göre değeri: en iyi yükseltme önerisi bununla seçilir
  pcValue(p) {
    let v = 0, w = 0; const g = this.gear(p), hz = D.MONITOR_HZ[p.parts.monitor];
    for (const t of Object.values(CUSTOMERS)) if (t.lvl <= this.s.level + 1) for (const k of t.games) {
      const f = this.fps(p, k); v += t.w * (clamp(Math.min(f, Math.max(hz, t.fps * .62)) / t.fps, 0, 1.15) * 34 + clamp(.45 + (g - t.gear) * 1.25, 0, 1) * 20); w += t.w;
    }
    return v / w;
  }
  bestUpgrade(pc) {
    const base = this.pcValue(pc), avg = this.avgTier(pc); let best = null;
    for (const k of PART_KEYS) {
      const t = pc.parts[k] + 1; if (t > 4 || D.TIER_LEVEL[t] > this.s.level) continue;
      const cost = this.upgradeCost(pc, k, t), gain = this.pcValue({ parts: { ...pc.parts, [k]: t } }) - base + .25 + Math.max(0, avg - pc.parts[k]) * .5;
      const score = gain / Math.pow(cost, .75); if (!best || score > best.score) best = { key: k, tier: t, cost, score };
    }
    return best;
  }

  // ---------- para, seviye, hedef, görev ----------
  gain(n, kind, at, quiet) {
    if (this.fever > 0 && ['masa', 'mutfak', 'bahşiş', 'kombo'].includes(kind)) n *= this.feverMul * (this.is('retro') && kind === 'kombo' ? 2 : 1); n = Math.round(n); if (!n) return 0;
    this.s.money += n; this.s.stats.earned += n; this.today[kind] = (this.today[kind] || 0) + n; if (this.fever > 0) this.feverSum += n;
    this.emit('money', { n, at, kind, quiet }); return n;
  }
  spend(n, kind) {
    if (this.s.money < n) { this.emit('poor', { n }); return false; }
    this.s.money -= n; this.today[kind] = (this.today[kind] || 0) - n; this.emit('spend', { n }); return true;
  }
  xp(n) {
    const s = this.s; s.xp += n;
    while (s.xp >= D.LEVEL_XP(s.level)) { s.xp -= D.LEVEL_XP(s.level); s.level++; const gift = 40 + s.level * 30; this.gain(gift, 'ödül', null, 1); this.emit('level', { level: s.level, gift, items: this.unlocks(s.level) }); }
  }
  // Bir seviyede açılanlar: [küçük resim anahtarı, ad]
  unlocks(l) {
    const o = [], add = (m, pre) => { for (const [k, x] of Object.entries(m)) if (x.lvl === l && x.price !== 0) o.push([pre + k, x.name]); };
    D.TIER_LEVEL.forEach((x, t) => { if (x === l && t > 1) o.push(['pc:' + t, D.TIER_NAMES[t] + ' parçalar']); });
    for (const [k, c] of Object.entries(CUSTOMERS)) if (c.lvl === l && l > 1) o.push(['person:' + k, c.name + ' gelmeye başlar']);
    for (const [k, c] of Object.entries(STAFF)) if (c.lvl === l) o.push(['person:' + k, c.name]);
    add(EQUIP, 'equip:'); add(DECOR, 'decor:'); for (const k of Object.keys(LOOKS)) add(LOOKS[k].items, k + ':'); add(RIDES, 'ride:');
    for (const [k, i] of Object.entries(INFRA)) i.tiers.forEach((t, n) => { if (n && t.lvl === l) o.push(['infra:' + k, t.name]); });
    STAGES.forEach((t, n) => { if (n && t.lvl === l) o.push(['icon:dukkan', t.name]); }); if (l === 4) o.push(['decor:kupa', 'Turnuva düzenleme']);
    return o;
  }
  bump(k, n = 1) { const s = this.s; s.stats[k] = (s.stats[k] || 0) + n; this.dayStats[k] = (this.dayStats[k] || 0) + n; for (const q of s.goals) if (q.k === k) this.goalAdd(q, q.have + n); }
  goalAdd(q, v) {
    if (q.have >= q.n) return; q.have = Math.min(q.n, v); if (q.have < q.n) return;
    const r = 40 + this.s.level * 25; this.gain(r, 'hedef', null, 1); this.xp(12 + this.s.level * 3); this.emit('goal', { q, text: D.GOALS[q.k].text(q.n), reward: r });
    if (this.s.goals.every(x => x.have >= x.n) && !this.s.goalBox) { this.s.goalBox = true; this.addBox(this.player.x + .6, this.player.z + .4, true); this.emit('goalsAll'); }
  }
  makeGoals() {
    const ok = Object.keys(D.GOALS).filter(k => (D.GOALS[k].lvl || 1) <= this.s.level && !(k === 'pets' && !this.s.cat) && !(k === 'perfect' && !this.s.set.mini));
    this.s.goals = shuffle(ok).slice(0, 3).map(k => ({ k, n: Math.max(1, Math.round(D.GOALS[k].base(this))), have: 0 })); this.s.goalBox = false;
  }
  questValue(q) {
    const s = this.s;
    switch (q.stat) {
      case 'pcs': return s.pcs.length;
      case 'staff': return Object.values(s.staff).filter(Boolean).length;
      case 'bestGpu': return Math.max(0, ...s.pcs.map(p => p.parts.gpu));
      case 'sets': return s.pcs.filter(p => this.setTier(p) > 0).length;
      case 'dolap': return s.equip.includes('dolap') ? 1 : 0;
      case 'robot': return s.infra.robot ? 1 : 0;
      case 'decor': return s.decor.length;
      case 'rep': return Math.floor(s.rep * 10) / 10;
      case 'stage': return s.stage;
      case 'places': return s.owned.place.length - 1;
      case 'gifts': return Object.keys(s.friends).filter(k => this.perk(k)).length;
      case 'art': return s.art ? 1 : 0;
      case 'top3': return this.rank <= 3 ? 1 : 0;
      case 'top1': return this.rank <= 1 ? 1 : 0;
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
    this.s.quest++; this.gain(q.reward, 'görev', null, 1); this.xp(14 + this.s.quest * 5); this.emit('quest', q); return true;
  }

  // ---------- kombo, coşku, Çılgın Saat ----------
  score(kind, at) {
    const n = ++this.combo, s = this.s; this.comboT = this.comboMax = Math.max(2.6, D.COMBO_T - n * .13) + (s.card === 'kombo' ? 2.5 : 0); // uzadıkça zorlaşır
    s.stats.bestCombo = Math.max(s.stats.bestCombo, n); for (const q of s.goals) if (q.k === 'combo') this.goalAdd(q, Math.max(q.have, n));
    const bonus = n >= 3 ? this.gain(Math.min(n, 20) * (.3 + s.level * .09), 'kombo', null, 1) : 0;
    this.addHype(1.9 + Math.min(n, 15) * .2); this.emit('combo', { n, bonus, at, kind });
  }
  addHype(n) {
    const s = this.s; if (this.fever > 0) return; const was = s.hype; if (n > 0) n *= (s.card === 'kombo' ? 1.4 : 1) / (1 + .4 * (this.dayStats.fever || 0)); s.hype = clamp(s.hype + n, 0, 100); // aynı günün sonraki Çılgın Saatleri daha zor dolar ama daha çok kazandırır
    if (was < 100 && s.hype >= 100) this.emit('hypeFull');
  }
  startFever() {
    if (this.s.hype < 100 || this.fever > 0 || this.phase === 'summary') return false;
    const s = this.s; if (!s.bag.length) { s.bag = shuffle(Object.keys(FEVERS)); if (!s.stats.fever) s.bag = ['disko', ...s.bag.filter(k => k !== 'disko')]; } // bütün çeşitler görülmeden aynısı gelmez
    this.feverKind = s.bag.shift(); this.feverMul = 2 + Math.min(2, this.dayStats.fever || 0);
    this.fever = this.feverMax = D.FEVER_T * (s.card === 'duble' ? 2 : 1); this.feverSum = 0; this.rainT = 0; this.bump('fever');
    for (const c of this.customers) { c.mood += 6; if (c.state === 'queue') c.waited *= .3; }
    if (this.phase === 'open') for (let i = 0; i < 3; i++) if (this.lineup.length < QUEUE_MAX) this.spawn();
    if (this.is('kopuk')) for (const d of [...this.dirt]) { this.dropCoins(d.x, d.kind === 'desk' ? d.z + standZ : d.z, 3 + s.level * 2, 1); this.clean(d, null); }
    this.emit('fever', { kind: this.feverKind, mul: this.feverMul }); return true;
  }
  feverTick(dt) {
    this.fever -= dt; this.rainT -= dt;
    if (this.rainT <= 0) { this.rainT = this.is('halay') ? .28 : .55; const p = pick(this.s.pcs), d = DESKS[p.slot]; this.dropCoins(d.x + rnd(-.5, .5), d.z + 1.2, 2 + this.s.level, 1); }
    if (this.fever <= 0) { this.fever = 0; this.s.hype = 0; this.emit('feverEnd', { sum: this.feverSum }); }
  }

  // ---------- yerdeki paralar ve kutular ----------
  dropCoins(x, z, total, count = 1, o = {}) {
    for (let i = 0; i < count && this.coins.length < 60; i++) {
      let px = o.x ?? x, pz = o.z ?? z;
      if (o.x == null) for (let k = 0; k < 8; k++) { const a = Math.random() * 6.28, r = rnd(.2, .8); px = x + Math.cos(a) * r; pz = z + Math.sin(a) * r; if (this.nav.free(px, pz) && pz < -.3) break; [px, pz] = [x, z]; }
      this.coins.push({ id: uid++, x: px, z: pz, ox: x, oz: z, n: Math.max(1, Math.round(total / count)), t: 0, life: o.life || 24 });
    }
  }
  collect(c, w) {
    const i = this.coins.indexOf(c); if (i < 0) return; this.coins.splice(i, 1);
    const n = this.gain(c.n * (this.s.card === 'bahsis' ? 2 : 1) * (this.is('kafa') ? 2 : 1), 'bahşiş', c, 1); this.bump('coins');
    if (w === this.player) { this.addHype(1); if (this.combo) this.comboT = Math.min(this.comboMax, this.comboT + 1); }
    this.emit('coin', { c, w, n });
  }
  coinTick(dt) {
    const fly = this.is('uzay'), p = this.player;
    for (const c of [...this.coins]) { c.t += dt; if (fly && c.t > .45) { const d = dist(c, p) || 1, q = Math.min(d, 9 * dt); c.x += (p.x - c.x) / d * q; c.z += (p.z - c.z) / d * q; } if (c.t > c.life) { this.coins.splice(this.coins.indexOf(c), 1); continue; } if (c.t > .45 && dist(c, this.player) < .85 + this.s.skills.miknatis * .4) this.collect(c, this.player); }
  }
  addBox(x, z, sky) { if (!this.nav.free(x, z)) { const [a, b] = this.nav.nearestFree(...this.nav.cell(x, z)); x = -9.6 + (a + .5) * .3; z = -14.6 + (b + .5) * .3; } const b = { id: uid++, x, z, sky: !!sky, t: 0 }; this.boxes.push(b); this.emit('box', { b }); return b; }
  openBox(b) {
    const i = this.boxes.indexOf(b); if (i < 0) return; this.boxes.splice(i, 1); this.bump('boxes');
    const s = this.s, hats = Object.keys(HATS).filter(h => HATS[h].how?.startsWith('Sürpriz') && !s.hats.includes(h)); let r = Math.random() * 100, res;
    const worst = [...s.pcs].sort((a, c) => this.avgTier(a) - this.avgTier(c))[0], keys = PART_KEYS.filter(k => worst.parts[k] < 4 && D.TIER_LEVEL[worst.parts[k] + 1] <= s.level + 2);
    if (r < 16 && hats.length) { const h = pick(hats); s.hats.push(h); s.hat = h; res = { kind: 'sapka', rare: 2, icon: 'hat:' + h, title: HATS[h].name, text: 'Hemen taktın. Gardıroptan değiştirebilirsin.' }; }
    else if ((r -= 16) < 34 && keys.length) { const k = pick(keys), t = ++worst.parts[k]; this.emit('pcs', { pc: worst, key: k }); res = { kind: 'parca', rare: 1, icon: k + ':' + t, title: PARTS[k].tiers[t].name, text: `No ${s.pcs.indexOf(worst) + 1} numaralı masaya takıldı.` }; }
    else if ((r -= 34) < 12 && s.hype < 100) { s.hype = 100; this.emit('hypeFull'); res = { kind: 'cosku', rare: 1, icon: 'icon:disko', title: 'Coşku doldu', text: 'Çılgın Saat’i istediğin an başlat.' }; }
    else if ((r -= 12) < 10) { for (const f of Object.keys(FOOD)) if (s.equip.includes(FOOD[f].equip)) s.stock[f] = (s.stock[f] || 0) + 12; res = { kind: 'stok', rare: 0, icon: 'icon:kasa', title: 'Mutfak kolisi', text: 'Bütün ürünlerden 12 adet geldi.' }; }
    else { const n = Math.round((70 + s.level * 45) * rnd(.8, 2.2) / 10) * 10; this.gain(n, 'ödül', b, 1); res = { kind: 'para', rare: n > 150 + s.level * 60 ? 1 : 0, icon: 'icon:para', title: '₺' + n.toLocaleString('tr-TR'), text: 'Kutunun dibinde nakit para vardı.' }; }
    this.emit('unbox', { ...res, b }); return res;
  }

  // ---------- satın alma ----------
  buyPC(slot) {
    const s = this.s, free = this.freeSlots(), cost = D.pcCost(s.pcs.length);
    const f = slot == null ? free[0] : free.find(d => d.i === slot);
    if (!f || !this.spend(cost, 'yatırım')) return false;
    const pc = { slot: f.i, parts: Object.fromEntries(PART_KEYS.map(k => [k, 0])), fault: null };
    s.pcs.push(pc); this.layout(); this.repath(); this.xp(20); this.refreshPrice(); this.emit('pcs', { pc, isNew: true }); return pc;
  }
  // Hızlı kurulum mini oyununun hediyesi: puana göre 1-3 parça bir kademe yükselir
  buildBonus(pc, score) {
    const n = Math.round(score * 3); const l = shuffle(PART_KEYS.filter(k => pc.parts[k] < 1)).slice(0, n); for (const k of l) pc.parts[k] = 1;
    if (l.length) { this.refreshPrice(); this.emit('pcs', { pc }); } return l;
  }
  upgradeCost(pc, key, tier) { return Math.round((PARTS[key].tiers[tier].price - PARTS[key].tiers[pc.parts[key]].price * D.REFUND) * (this.perk('nuri') ? .9 : 1)); }
  upgrade(pc, key, tier) {
    if (tier <= pc.parts[key] || D.TIER_LEVEL[tier] > this.s.level) return false;
    if (!this.spend(this.upgradeCost(pc, key, tier), 'yatırım')) return false;
    const was = this.setTier(pc); pc.parts[key] = tier; this.bump('upgrades'); this.xp(6 + tier * 5); this.refreshPrice();
    if (pc.fault && (pc.fault === key || (pc.fault === 'isi' && key === 'cooler') || (pc.fault === 'virus' && key === 'disk'))) pc.fault = null;
    const u = this.userOf(pc); if (u?.state === 'play') { u.fps = this.fps(pc, u.game); u.mood += 4; }
    this.emit('pcs', { pc, key }); const now = this.setTier(pc); if (now > was) { this.xp(20 * now); this.emit('set', { pc, tier: now }); }
    return true;
  }
  // Masanın bütün parçalarını bir sonraki sete tamamla
  setPlan(pc) {
    const t = this.setTier(pc) + 1; if (t > 4) return null; const keys = PART_KEYS.filter(k => pc.parts[k] < t);
    return { tier: t, keys, cost: keys.reduce((a, k) => a + this.upgradeCost(pc, k, t), 0), locked: D.TIER_LEVEL[t] > this.s.level };
  }
  upgradeSet(pc) {
    const p = this.setPlan(pc); if (!p || p.locked) return false; if (this.s.money < p.cost) { this.emit('poor', { n: p.cost }); return false; }
    for (const k of p.keys) this.upgrade(pc, k, p.tier); return true;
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
      s.owned[kind].push(id); if (kind !== 'place') this.bump('looks'); this.xp(15 + it.amb * 3);
    }
    s.looks[kind] = id; this.refreshPrice(); this.emit('look', { kind }); return true;
  }
  buyDecor(id) {
    const d = DECOR[id]; if (this.s.decor.includes(id) || d.lvl > this.s.level || !this.spend(d.price, 'dekor')) return false;
    this.s.decor.push(id); this.xp(20); this.layout(); this.repath(); this.refreshPrice(); this.emit('look', { kind: 'decor' }); return true;
  }
  buyInfra(k) {
    const t = INFRA[k].tiers[this.s.infra[k] + 1]; if (!t || t.lvl > this.s.level || !this.spend(t.price, 'yatırım')) return false;
    this.s.infra[k]++; this.xp(25); this.refreshPrice(); this.syncStaff(); this.emit('look', { kind: 'infra' });
    if ((k === 'jenerator' && this.ev?.type === 'elektrik') || (k === 'net' && this.ev?.type === 'internet' && this.s.infra.net === 3)) this.endEvent(true);
    return true;
  }
  buyEquip(k) {
    const e = EQUIP[k]; if (this.s.equip.includes(k) || e.lvl > this.s.level || !this.spend(e.price, 'yatırım')) return false;
    this.s.equip.push(k); for (const f of Object.keys(FOOD)) if (FOOD[f].equip === k) this.s.stock[f] = (this.s.stock[f] || 0) + 10;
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
  buyHat(k) { const h = HATS[k], s = this.s; if (!s.hats.includes(k)) { if (h.how || !this.spend(h.price, 'dekor')) return false; s.hats.push(k); this.xp(10); } s.hat = k; this.emit('hat', { id: k }); return true; }
  buyRide(k) { const r = RIDES[k], s = this.s; if (!s.rides.includes(k)) { if (r.lvl > s.level || !this.spend(r.price, 'yatırım')) return false; s.rides.push(k); this.xp(20); } s.ride = k; this.emit('ride', { id: k }); return true; }
  tournamentCost() { return 250 + this.s.pcs.length * 50; }
  startTournament() {
    if (this.s.tourCool > 0 || this.s.level < 4 || !this.spend(this.tournamentCost(), 'reklam')) return false;
    this.s.tournament = 2; this.s.tourCool = 4; this.emit('toast', { text: 'Turnuva başladı! Kapı oyuncu dolacak, yarın akşam finalde sen oynayacaksın.' }); return true;
  }

  // ---------- gün döngüsü ----------
  beginDay(resume = false) {
    const s = this.s;
    this.today = {}; this.dayStats = { served: 0, lost: 0, ratings: [], cleaned: 0 };
    if (!resume) { s.day++; s.hour = D.OPEN_HOUR; if (s.tournament) s.tournament--; if (s.tourCool) s.tourCool--; s.card = null; s.goals = []; s.plan = null; s.arcadeLeft = 3; }
    this.phase = 'open'; this.spawnT = .5; if (this.ev) this.endEvent(); this.fever = 0; this.phone = null; this.dialog = null; this.combo = 0; this.coins = []; this.mice = []; this.boxes = []; this.closeHour = D.CLOSE_HOUR;
    for (const w of [this.player, ...this.staff]) { this.release(w); w.tray = []; }
    this.rain = s.day > 1 && s.looks.place !== 'uzay' && (s.looks.place === 'kis' || Math.random() < .2); // Karlı köyde yağmur yerine kar yağar
    this.offer = null; if (!s.card && s.day > 1 && s.hour <= D.OPEN_HOUR) this.offerCards();
    if (!s.goals.length) this.makeGoals();
    s.plan = (s.plan || planDay(this)).filter(p => p.hour > s.hour); this.refreshPrice();
    if (s.cat && !this.cat) this.cat = makeCat();
    if (!resume) {
      if (s.decor.includes('atari')) this.gain(40 + s.level * 12, 'atari', null, 1);
      if (s.autoStock) for (const f of Object.keys(FOOD)) if (s.equip.includes(FOOD[f].equip)) { const n = Math.round(14 + s.pcs.length * .9) - (s.stock[f] || 0); if (n > 0 && s.money > FOOD[f].cost * n + 100) this.buyStock(f, n); }
      this.emit('day', { rain: this.rain });
    }
  }
  offerCards() {
    const all = Object.keys(D.CARDS).filter(k => !(k === 'kedi' && !this.s.cat) && k !== this.s.lastCard);
    const rare = shuffle(all.filter(k => D.CARDS[k].rare)), norm = shuffle(all.filter(k => !D.CARDS[k].rare));
    this.offer = shuffle([norm[0], norm[1], Math.random() < .4 ? rare[0] : norm[2]]);
  }
  pickCard(k) {
    const s = this.s; if (!this.offer?.includes(k)) return false; s.card = s.lastCard = k; this.offer = null;
    if (k === 'cosku') { s.hype = 100; this.emit('hypeFull'); } if (k === 'kedi' && this.cat) this.cat.gift = 3; s.plan = planDay(this).filter(p => p.hour > s.hour); this.emit('card', { k }); return true;
  }
  adoptCat(door) { if (this.cat) return; this.s.cat = { name: 'Enter' }; this.cat = makeCat(door); this.cat.mode = 'stroll'; this.goto(this.cat, -.4, -1.4); if (door) this.emit('event', { type: 'kedi', ...D.EVENTS.kedi }); }
  addMouse() { return addMouse(this); }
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
    if (this.fever > 0) { this.fever = 0; this.s.hype = 0; this.emit('feverEnd', { sum: this.feverSum }); }
    if (this.ev) this.endEvent(); this.phone = null; this.dialog = null; for (const c of [...this.coins]) this.collect(c, null);
    this.phase = 'summary'; const b = this.bills(), s = this.s, was = s.rankWas ?? this.rank, r = this.dayStats.ratings, avg = r.length ? r.reduce((a, x) => a + x, 0) / r.length : 0;
    // Günün notu
    const goals = s.goals.filter(q => q.have >= q.n).length, all = this.dayStats.served + this.dayStats.lost;
    const pts = avg / 5 * 50 + (all ? this.dayStats.served / all : 0) * 28 + goals / 3 * 22, grade = pts >= 88 ? 'S' : pts >= 76 ? 'A' : pts >= 62 ? 'B' : pts >= 46 ? 'C' : 'D';
    const prize = { S: 80 + s.level * 45, A: 40 + s.level * 22, B: 0, C: 0, D: 0 }[grade]; if (prize) this.gain(prize, 'prim', null, 1);
    for (const k of Object.keys(b)) if (b[k]) { s.money -= b[k]; this.today[k] = -b[k]; }
    const net = Object.entries(this.today).filter(([k]) => !['yatırım', 'dekor'].includes(k)).reduce((a, [, v]) => a + v, 0);
    s.history.push({ day: s.day, net }); if (s.history.length > 14) s.history.shift();
    // Batma yok: borca girersen esnaf dayanışması devreye girer, ün düşer.
    let bail = 0; if (s.money < 0) { bail = 150 - s.money; s.money = 150; s.rep = Math.max(1, s.rep - .3); }
    this.queueTasks = []; this.release(this.player); const rank = this.rank; s.rankWas = rank;
    this.emit('summary', { ...this.dayStats, day: s.day, items: { ...this.today }, net, avg, bail, grade, prize, goals, rank, rankWas: was });
  }

  // ---------- müşteriler ----------
  timeCurve(h) { return h < 12 ? .85 : h < 15 ? 1 : h < 18 ? 1.25 : h < 21.5 ? 1.4 : 1; }
  rate() {
    const s = this.s, over = s.price / this.fairPrice;
    let r = (.8 + s.pcs.length * .52) * (.5 + s.rep / 5 * .9) * this.timeCurve(s.hour) * clamp(1.75 - over * .8, .08, 1.35);
    if (s.tournament) r *= 1.5; if (this.rain) r *= .9; if (this.ev?.type === 'okul') r *= 2.6; if (s.card === 'sira') r *= 1.6; if (s.card === 'mac' && s.hour >= 19) r *= 2; if (this.fever > 0) r *= 2.4;
    return r;
  }
  pickType() {
    const s = this.s, list = Object.entries(CUSTOMERS).filter(([, c]) => c.lvl <= s.level);
    const w = ([k, c]) => {
      let v = c.w; const best = Math.max(0, ...s.pcs.map(p => p.parts.gpu)), kid = k === 'ogrenci' || k === 'cocuk';
      if (['oyuncu', 'yayinci', 'espor'].includes(k)) v *= .35 + best * .4;
      if (k === 'espor' && s.decor.includes('kupa')) v *= 2; if ((k === 'espor' || k === 'oyuncu') && this.perk('deniz')) v *= 1.6;
      if (s.tournament && ['oyuncu', 'espor'].includes(k)) v *= 2;
      if (this.ev?.type === 'okul' && kid) v *= 5; if (s.card === 'okul' && kid) v *= 3.5;
      return v;
    };
    let t = Math.random() * list.reduce((a, e) => a + w(e), 0);
    for (const e of list) { t -= w(e); if (t <= 0) return e[0]; }
    return 'ogrenci';
  }
  spawn(type = this.pickType(), extra = {}) {
    const side = Math.random() < .5 ? -1 : 1, t = D.who(type);
    const c = {
      id: uid++, type, special: D.GUESTS[type] ? type : null, seed: (Math.random() * 1e6) | 0, x: DOOR.x + side * rnd(4.5, 6.5), z: rnd(1.2, 2.1), ry: 0, state: 'enter', anim: 'walk', path: null,
      speed: rnd(2.5, 3.1), waited: 0, mood: 0, price: this.s.price, game: pick(t.games || ['okey']), need: null, needT: rnd(2.5, 7), patience: 1, trashT: rnd(4, 10), ate: 0, ...extra,
    };
    c.path = [[DOOR.x, 1.1], [DOOR.x, -.6]];
    this.customers.push(c); return c;
  }
  get lineup() { return this.customers.filter(c => !c.special && (c.state === 'enter' || c.state === 'queue')); }
  usable(pc) { return !pc.fault && !this.userOf(pc) && this.power; }
  goto(a, x, z) { a.path = this.nav.path(a.x, a.z, x, z) || [[x, z]]; }
  repath() { for (const a of [...this.customers, ...this.staff, this.player]) if (a.path?.length) { const [x, z] = a.path.at(-1); if (a.z < 0) this.goto(a, x, z); } }
  say(c, key, p = 1, text) { if (p < 1 && Math.random() > p) return; const t = text || pick(D.TALK[key]); if (t) this.emit('say', { c, text: t }); }

  bestPC(c) {
    let best = null, bs = -1; const t = D.who(c.type);
    for (const pc of this.s.pcs) if (this.usable(pc)) {
      const f = Math.min(1.1, this.fps(pc, c.game) / t.fps) * 2 + this.gear(pc) * (.4 + t.gear) - this.avgTier(pc) * (t.gear < .3 ? .22 : 0) - (this.dirt.some(d => d.pc === pc.slot) ? .5 : 0) + Math.random() * .1;
      if (f > bs) { bs = f; best = pc; }
    }
    return best;
  }
  canServe() { const f = this.front(); return f && this.s.pcs.some(p => this.usable(p)) ? f : null; }
  front() { return this.customers.find(c => c.state === 'queue' && c.qi === 0 && (!c.path?.length || c.close)); }
  seatAt(c, pc) {
    c.pc = pc; c.state = 'toSeat'; c.qi = null; c.price = Math.round(this.s.price * (this.s.card === 'gece' ? 1.35 : 1));
    c.dirtySeat = this.dirt.some(d => d.pc === pc.slot); c.fps = this.fps(pc, c.game);
    const a = this.approach(pc); this.goto(c, a.x, a.z);
  }
  checkin(w) {
    const c = this.canServe(); if (!c) return false;
    this.seatAt(c, this.bestPC(c)); this.bump('served'); this.xp(6);
    const s = this.s; if (c.who) { this.emit('served', { c, w }); if (w === this.player) this.score('serve', c); return true; } if (!s.met[c.type]) { this.emit('met', { c }); this.xp(10); } s.met[c.type] = (s.met[c.type] || 0) + 1;
    this.emit('served', { c, w }); if (w === this.player) this.score('serve', c); return true;
  }
  leave(c, how) {
    c.pc = null; c.need = null; c.hidden = false; c.mom = false; c.state = how === 'dash' ? 'dash' : 'leave'; c.leaveHow = how;
    if (how === 'dash') { c.speed = this.s.infra.guvenlik ? 2.9 : 3.5; this.emit('dash', { c }); } else if (c.speed < 2.7) c.speed = 2.7;
    this.goto(c, DOOR.x, -.5); c.path.push([DOOR.x, 1.3], [DOOR.x + (Math.random() < .5 ? -7 : 7), 1.8]);
  }
  rate_(c, v, why) {
    const s = this.s, stars = clamp(Math.round(v / 20 + .15), 1, 5);
    s.rep = clamp(s.rep + (clamp(v / 20, .5, 5) - s.rep) * (s.stats.served < 20 ? .05 : .035), .5, 5);
    this.dayStats.ratings.push(stars); if (stars === 5) this.bump('star5'); this.addHype(stars > 3 ? 1.5 : stars < 3 ? -3 : 0);
    const text = pick(D.COMMENTS[v >= 82 ? 'great' : v >= 62 ? 'good' : why || 'good']);
    s.reviews.unshift({ who: nameOf(c), stars, text, day: s.day }); s.reviews.length = Math.min(s.reviews.length, 20);
    this.emit('review', { c, stars, text });
  }
  giveUp(c, why) { this.dayStats.lost++; this.addHype(-6); if (why !== 'wait' || Math.random() < .4) this.rate_(c, 20 + Math.random() * 14, why); this.emit('giveUp', { c, why }); this.leave(c, 'angry'); }

  // İstekler: sipariş, gaz ver, süre uzat, uyandır
  ask(c, k, T) {
    if (k === 'order') {
      const menu = Object.keys(FOOD).filter(f => this.s.equip.includes(FOOD[f].equip)), have = menu.filter(f => this.s.stock[f] > 0);
      const food = this.s.card === 'cay' && Math.random() < .75 ? 'cay' : pick(have.length ? have : menu); c.need = { k, food, t: 0, T: T || D.ORDER_T };
    } else c.need = { k, t: 0, T: T || { gaz: 8, sure: 6.5, uyku: 16 }[k], hits: 0 };
    this.emit('need', { c });
  }
  newNeed(c) {
    if (c.special || c.hack || c.mom || c.talk) return; const left = c.stayH - c.playedH, o = [];
    if (left > .35) o.push('order', 'order', 'order', ...(this.s.card === 'cay' ? ['order', 'order', 'order'] : []));
    if (FUN.includes(c.game) && this.s.stats.delivered > 0) o.push('gaz', 'gaz'); if (['amca', 'ofis'].includes(c.type) && c.playedH > .4 && this.s.day > 1) o.push('uyku');
    if (Math.random() < .8 && o.length) this.ask(c, pick(o)); else c.needT = rnd(3, 7);
  }
  needEnd(c, ok) {
    const n = c.need; if (!n) return; c.need = null; c.needT = rnd(4, 11); if (c.special === 'unlu') c.view *= ok ? 2.6 : .6;
    if (ok) return; if (n.k === 'order') { c.mood -= 7; this.addHype(-3); this.emit('orderLost', { c }); } if (n.k === 'uyku') c.playedH = c.stayH; if (n.k === 'sure') this.finish(c);
  }
  // Yürümeden, dokunarak yapılanlar
  tapNeed(c) {
    const n = c.need; if (!n || c.state !== 'play') return false; const l = this.s.level;
    if (n.k === 'gaz') { n.hits++; c.cheerT = .5; this.emit('cheer', { c, hits: n.hits }); if (n.hits < 3) return true; this.needEnd(c, true); c.mood += 9; c.cheerT = 1.6; this.bump('cheers'); this.dropCoins(c.x, c.z + .75, 6 + l * 3, 2); this.xp(5); this.score('gaz', c); return true; }
    if (n.k === 'sure') { this.needEnd(c, true); c.stayH = c.playedH + .7; c.extended = true; c.mood += 4; this.xp(4); this.emit('extend', { c }); this.score('sure', c); return true; }
    return false;
  }

  finish(c) {
    const { v, why } = this.satisfaction(c), pc = c.pc, t = D.who(c.type), d = DESKS[pc.slot]; c.sat = v; c.why = why; c.need = null;
    c.bill = Math.round(c.price * c.playedH * (1 + D.SET_BONUS[this.setTier(pc)]));
    if (Math.random() < t.mess * .5 + (c.ate ? .3 : 0) && !this.dirt.some(x => x.pc === pc.slot)) this.addDirt('desk', d.x, d.z, pc.slot);
    c.pc = null; c.x = d.x; c.z = d.z + standZ;
    if (FINISH[c.special]) { this.rate_(c, v, why); return FINISH[c.special](this, c, pc); }
    const kid = c.type === 'ogrenci' || c.type === 'cocuk', tip = v > 60 ? c.bill * (v - 60) / 100 * (.6 + this.s.skills.dil * .24) * (this.s.card === 'okul' && kid ? 2 : 1) * (c.friend ? 2 : 1) + 3 : 0;
    if (tip) this.dropCoins(c.x, c.z, tip, clamp(Math.ceil(tip / (5 + this.s.level * 2.5)), 1, 5));
    const g = this.s.infra.guvenlik;
    if (g < 2 && this.s.day > 1 && v < 55 && Math.random() < (g ? .05 : .13)) { this.rate_(c, v, why); this.leave(c, 'dash'); return; }
    c.state = 'toPay'; c.speed = 2.9; this.goto(c, PAYSPOT.x + rnd(-.15, .1), PAYSPOT.z + rnd(-.25, .35));
  }
  pay(c) { c.total = this.gain(c.bill, 'masa', null, 1); this.rate_(c, c.sat, c.why); this.xp(5 + c.sat / 15); this.emit('paid', { c }); this.say(c, 'bye', .15); this.leave(c, 'ok'); }

  // ---------- kir ----------
  addDirt(kind, x, z, pc = null, silent) {
    if (this.dirt.length >= 40 || (this.is('kopuk') && !silent)) return;
    const s = STAGES[this.s.stage];
    if (kind !== 'desk') { x = clamp(x, s.xMin + .4, D.X_MAX - .7); z = clamp(z, s.zMin + .4, -.4); if (!this.nav.free(x, z)) return; }
    const d = { id: uid++, kind, x, z, pc: kind === 'desk' ? pc : null, ry: Math.random() * 6.28, w: 0 };
    this.dirt.push(d); if (!silent) this.emit('dirt', { d }); return d;
  }
  clean(d, w) {
    const i = this.dirt.indexOf(d); if (i < 0) return; this.dirt.splice(i, 1); this.emit('cleaned', { d, w });
    if (w === this.robot && w) return; this.bump('cleaned'); this.xp(3); if (w !== this.player) return;
    if (this.s.card === 'paspas') this.dropCoins(d.x, d.kind === 'desk' ? d.z + standZ : d.z, 5 + this.s.level * 3, 1); this.score('clean', d);
  }

  // ---------- arıza ----------
  nextMini(k) { const L = this.miniLog; if (Array.isArray(k)) k = [...k].sort((a, b) => L.lastIndexOf(a) - L.lastIndexOf(b))[0]; L.push(k); return k; } // en uzun süredir oynanmayan gelir
  breakPC(pc, kind) {
    if (pc.fault) return; pc.fault = kind; this.faultGap = 6; const c = this.userOf(pc);
    if (c?.state === 'play') { c.broke = true; c.mood -= 6; c.faultT = 0; this.say(c, 'fault', .7); } this.emit('fault', { pc });
  }
  repairCost(pc) { return Math.round(({ virus: 0, isi: 15, keyboard: 20, mouse: 15, headset: 15 }[pc.fault] || 0) * (1 + this.avgTier(pc)) * (1 - this.s.skills.tamir * .12)); }
  fix(pc, w, score) {
    if (!pc.fault) return; const c = Math.min(this.repairCost(pc), Math.max(0, this.s.money));
    if (c) { this.s.money -= c; this.today['tamir'] = (this.today['tamir'] || 0) - c; }
    pc.fault = null; this.bump('repaired'); this.xp(10); this.emit('fixed', { pc }); const u = this.userOf(pc); if (u && score) u.mood += score * 10;
    if (w !== this.player) return; const d = DESKS[pc.slot]; if (score) this.dropCoins(d.x, d.z + standZ, (10 + this.s.level * 7) * score, 1 + Math.round(score * 2)); if (score >= .95) this.bump('perfect'); this.score('repair', { x: d.x, z: d.z + standZ });
  }
  faultTick(dt) {
    if ((this.faultGap = (this.faultGap || 0) - dt) > 0 || this.s.card === 'usta' || this.fever > 0 || (this.s.day === 1 && this.s.hour < 13.5)) return; const ac = [1, .75, .5][this.s.infra.ac];
    for (const pc of this.s.pcs) {
      if (pc.fault) continue; const u = this.userOf(pc); if (u?.state !== 'play' || u.special || u.mom || u.hack) continue;
      const p = pc.parts, heat = (PARTS.cpu.tiers[p.cpu].watt + PARTS.gpu.tiers[p.gpu].watt) / 170;
      const cool = PARTS.cooler.tiers[p.cooler].stat, h = dt / D.HOUR_SEC;
      const lam = (.022 + Math.max(0, heat - cool * 3.2) * .03) * ac;
      const vir = .027 * (1.15 - PARTS.disk.tiers[p.disk].stat), hw = .022 * (u.type === 'cocuk' ? 2.4 : 1);
      if (Math.random() < lam * h) this.breakPC(pc, 'isi');
      else if (Math.random() < vir * h) this.breakPC(pc, 'virus');
      else if (Math.random() < hw * h) this.breakPC(pc, pick(['keyboard', 'mouse', 'headset']));
    }
  }

  // ---------- olaylar ----------
  startEvent(type, p = {}) {
    const E = EV[type]; if (!E) return false; const e = { type, t: 0, T: D.EVENTS[type]?.T || (type === 'final' ? 40 : 60) };
    if (E.quick) return E.start(this, e, p) !== false; if (this.ev) this.endEvent();
    this.ev = e; if (E.start(this, e) === false) { this.ev = null; return false; }
    this.s.seen ||= {}; this.s.seen[type] = (this.s.seen[type] || 0) + 1;
    this.emit('event', type === 'final' ? { type, name: 'Turnuva finali!', text: 'Rakibin geldi. Hazır olunca üstüne dokun.', icon: 'decor:kupa' } : { type, ...D.EVENTS[type] }); return true;
  }
  endEvent(won) { const e = this.ev; if (!e) return; EV[e.type].end?.(this, e); this.ev = null; this.emit('eventEnd', { type: e.type, won: !!won }); }
  eventTick(dt) {
    const s = this.s, p = s.plan?.[0];
    if (p && !this.ev && s.hour >= p.hour) { s.plan.shift(); if (!this.startEvent(p.type, p) && (p.try = (p.try || 0) + 1) < 5) { p.hour = s.hour + .5; s.plan.unshift(p); } }
    const e = this.ev; if (!e) return; e.t += dt; EV[e.type].step?.(this, e, dt);
    if (this.ev === e && e.t > e.T && !e.over) { e.over = true; if (EV[e.type].timeout?.(this, e) !== 'wait') this.endEvent(); }
  }
  duelResult(c, score) {
    const won = score > 0; if (won) { this.gain(c.bet * (c.final ? 3 : 2), 'ödül', c); this.bump('duels'); this.addHype(35); if (c.final) { this.s.cups++; this.s.rep = Math.min(5, this.s.rep + .3); } this.score('duel', c); }
    else { const n = Math.min(c.bet, Math.max(0, this.s.money)); this.s.money -= n; this.today.bahis = (this.today.bahis || 0) - n; }
    this.say(c, null, 1, won ? 'Helal olsun, yendin!' : 'Biraz daha çalış!'); if (this.ev?.c === c) this.ev.won = won; this.emit('duel', { c, won }); this.leave(c, 'ok');
  }
  arcadeScore(n) { const s = this.s; s.stats.arcade = Math.max(s.stats.arcade, n); if (s.arcadeLeft <= 0) return 0; s.arcadeLeft--; this.addHype(Math.min(30, n / 15)); return this.gain(Math.min(600, n) * (.25 + s.level * .05), 'atari', null, 1); }

  // ---------- işler (oyuncu ve çalışanlar aynı sistemi kullanır) ----------
  speedOf(w) {
    if (w.role !== 'player') return (2.2 + (this.s.staff[w.role] || 1) * .4) * (this.fever > 0 ? 1.4 : 1);
    return Math.min(8.4, D.PLAYER_SPEED * (1 + this.s.skills.hiz * .07) * RIDES[this.s.ride].speed * (this.s.card === 'turbo' ? 1.4 : 1) * (this.fever > 0 ? 1.3 : 1));
  }
  workRate(w, skill) { return (w.role === 'player' ? 1 + (skill ? this.s.skills[skill] * .3 : 0) : .5 + (this.s.staff[w.role] || 1) * .22) * (this.fever > 0 ? 2 : 1); }
  waiting() { return this.customers.filter(c => c.need?.k === 'order' && c.pc && c.state === 'play').sort((a, b) => (a.need.T - a.need.t) - (b.need.T - b.need.t)); }
  onTray(c, w) { return (w ? [w] : [this.player, ...this.staff]).some(x => x.tray.some(i => i.c === c && c.need?.k === 'order' && c.need.food === i.food)); }
  inStock(f) { return (this.s.stock[f] || 0) - [this.player, ...this.staff].reduce((a, w) => a + w.tray.filter(i => i.food === f && !i.free).length, 0) > 0; }
  // Mutfakta tepsiyi doldur: önce istenen, sonra en acele bekleyenler
  load(w, first) {
    const cap = w.role === 'player' ? (this.ev?.type === 'dayi' ? 12 : 2 + this.s.skills.tepsi) : this.s.staff[w.role] || 1;
    for (const c of [first, ...this.waiting().filter(c => c !== first)]) { if (w.tray.length >= cap) break; if (c.need?.k === 'order' && !this.onTray(c) && (c.need.free || this.inStock(c.need.food))) w.tray.push({ c, food: c.need.food, free: c.need.free }); }
    this.emit('load', { w });
  }
  prune(w) { w.tray = w.tray.filter(i => i.c.need?.k === 'order' && i.c.need.food === i.food && !i.c.gone); return w.tray; }

  makeTask(type, target) {
    const t = { type, target, score: null }, S = (...steps) => { t.steps = steps; };
    switch (type) {
      case 'serve': S({ go: SERVE }, { work: .28, face: CHECKIN }, { do: w => this.checkin(w) }); t.valid = () => !!this.canServe(); break;
      case 'clean': S({ go: this.dirtSpot(target), near: target.kind === 'desk' ? .15 : .55 }, { work: CLEAN_T[target.kind], skill: 'temizlik', anim: target.kind === 'desk' ? 'work' : 'mop', face: target }, { do: w => this.clean(target, w) }); t.valid = () => this.dirt.includes(target); break;
      case 'repair': S({ go: this.approach(target) }, { mini: FAULT_MINI[target.fault], pc: target, work: 1.5, skill: 'tamir', face: DESKS[target.slot] }, { do: (w, k) => this.fix(target, w, k.score) }); t.valid = () => !!target.fault; break;
      case 'deliver': {
        const food = target.need?.food, st = STATION[FOOD[food]?.equip] || SERVE, has = w => this.onTray(target, w); t.food = food;
        S({ go: st, skip: has }, { work: FOOD[food]?.prep * .55, face: { x: 5, z: st.z }, skip: has }, { do: w => this.load(w, target), skip: has }, { go: () => this.approach(target.pc) }, { work: .1, face: () => DESKS[target.pc.slot] }, { do: w => this.serveFood(target, food, w) });
        t.valid = () => target.need?.k === 'order' && target.need.food === food && !!target.pc && (target.need.free || this.s.stock[food] > 0); break;
      }
      case 'wake': S({ go: () => this.approach(target.pc) }, { work: .3, anim: 'cheer', face: () => DESKS[target.pc.slot] }, { do: w => { target.need = null; target.needT = 9; target.mood += 4; target.wokeT = 1.2; this.dropCoins(target.x, target.z + .74, 8 + this.s.level * 4, 2); this.say(target, null, 1, 'Uyumuyordum!'); this.xp(6); if (w === this.player) this.score('wake', target); } }); t.valid = () => target.need?.k === 'uyku' && !!target.pc; break;
      case 'catch': S({ chase: target }, { do: () => this.caught(target) }); t.valid = () => this.customers.includes(target) && (target.state === 'dash' || target.special === 'hirsiz' || (target.hack && this.ev?.found)) && target.z < 3; break;
      case 'hide': S({ go: () => this.approach(target.pc) }, { work: .25, face: () => DESKS[target.pc.slot] }, { do: () => { target.hidden = true; this.emit('hidden', { c: target }); this.score('hide', target); } }); t.valid = () => target.mom && !target.hidden && !!target.pc; break;
      case 'tell': S({ chase: target, r: 1 }, { work: .3, face: target, anim: 'idle' }, { do: () => { target.told = true; target.gt = 9; this.say(target, null, 1, 'Demek orada ha!'); this.score('tell', target); } }); t.valid = () => target.special === 'anne' && target.state === 'search' && !target.told && !this.ev?.kid?.hidden; break;
      case 'duel': S({ chase: target, r: 1.1 }, { mini: 'duello', work: .5, face: target, info: { final: target.final } }, { do: (w, k) => this.duelResult(target, k.score ?? (Math.random() < .5 ? 1 : 0)) }); t.valid = () => target.state === 'duel'; break;
      case 'pet': S({ chase: target, r: .72 }, { work: .45, face: target, anim: 'pet' }, { do: () => { if (petCat(this)) { this.bump('pets'); this.addHype(10); for (const c of this.customers) if (c.state === 'queue') c.waited *= .6; this.emit('pet', { c: target }); this.score('pet', target); if (this.s.stats.pets >= 15 && !this.s.hats.includes('kulak')) { this.s.hats.push('kulak'); this.emit('hat', { id: 'kulak' }); } } } }); t.valid = () => this.cat === target && target.cool <= 0; break;
      case 'mouse': S({ chase: target, r: .62 }, { do: w => this.catchMouse(target, w) }); t.valid = () => this.mice.includes(target); break;
      case 'box': S({ go: target, near: .75 }, { work: .25, face: target, anim: 'pet' }, { do: () => { this.openBox(target); this.score('box', target); } }); t.valid = () => this.boxes.includes(target); break;
      case 'fuse': S({ go: { x: 2.7, z: -3.55 } }, { mini: 'sigorta', work: 1, face: FUSE }, { do: (w, k) => this.outageFixed(w, k) }); t.valid = () => this.ev?.type === 'elektrik'; break;
      case 'modem': S({ go: { x: 2.7, z: -2.9 } }, { mini: 'kablo', info: { modem: 1 }, work: 1, face: MODEM }, { do: (w, k) => this.outageFixed(w, k) }); t.valid = () => this.ev?.type === 'internet'; break;
      case 'talk': S({ go: () => this.approach(target.pc) }, { work: .12, face: () => DESKS[target.pc.slot] }, { do: () => talkTo(this, target) }); t.valid = () => target.talk && target.state === 'play' && !!target.pc; break;
      case 'phone': S({ go: { x: 2.4, z: PHONE.z } }, { work: .15, face: PHONE }, { do: () => pickUp(this) }); t.valid = () => !!this.phone; break;
      case 'atari': S({ go: this.atariSpot }, { do: () => this.emit('arcade') }); t.valid = () => this.s.decor.includes('atari'); break;
      default: S({ go: target }); t.valid = () => true; // walk
    }
    return t;
  }
  outageFixed(w, k) { if (k.score >= .95) this.bump('perfect'); if (w === this.player) { this.score('fix', w); if (k.score) this.dropCoins(w.x - .3, w.z, (20 + this.s.level * 8) * k.score, 3); } this.endEvent(true); }
  catchMouse(m, w) {
    const i = this.mice.indexOf(m); if (i < 0) return; this.mice.splice(i, 1); this.bump('mice'); const s = this.s;
    // Fare yakala, mouse kazan
    const p = s.pcs.filter(p => p.parts.mouse < 4 && D.TIER_LEVEL[p.parts.mouse + 1] <= s.level + 1).sort((a, b) => a.parts.mouse - b.parts.mouse)[0];
    if (p) { p.parts.mouse++; this.emit('pcs', { pc: p, key: 'mouse' }); } else this.gain(60 + s.level * 20, 'ödül', m);
    this.xp(14); this.emit('mouse', { m, w, pc: p, by: w === this.cat ? 'cat' : 'player' }); if (w === this.player) this.score('mouse', m); else this.addHype(8);
  }
  assign(w, task) {
    this.release(w); w.task = task; w.step = 0; w.started = false;
    if (task.target && typeof task.target === 'object' && !['walk', 'serve'].includes(task.type)) {
      const o = [...this.staff, this.player].find(x => x !== w && x.task?.target === task.target && x.task.type === task.type); if (o) this.release(o);
    }
  }
  release(w) { w.task = null; w.path = null; w.workT = w.workMax = 0; w.anim = 'idle'; w.started = false; w.busy = false; }
  taken(type, target) { return [...this.staff, this.player].some(w => w.task?.type === type && w.task.target === target) || this.queueTasks.some(t => t.type === type && t.target === target) || (type === 'deliver' && this.onTray(target)); }

  // Oyuncunun dokunuşu
  command(type, target) {
    if (this.player.busy) return false; const t = this.makeTask(type, target); if (!t.valid()) return false;
    if (type === 'catch' || type === 'walk') { this.queueTasks = []; this.assign(this.player, t); return true; }
    if (this.queueTasks.some(q => q.type === type && q.target === target) || (this.player.task?.type === type && this.player.task.target === target)) return false;
    const cur = this.player.task; if (!cur || cur.type === 'walk' || cur.auto) this.assign(this.player, t);
    else if (this.queueTasks.length < 8) this.queueTasks.push(t);
    return true;
  }
  // Hacker'ı işaret et: yanlış kişi süre kaybettirir
  accuse(c) {
    const e = this.ev; if (e?.type !== 'hacker' || e.found || c.state !== 'play') return false;
    if (c === e.c) { e.found = true; this.emit('found', { c }); this.command('catch', c); return true; }
    e.t += 3; c.mood -= 4; this.say(c, null, 1, 'Ben değilim ya!'); this.emit('wrong', { c }); return false;
  }
  serveFood(c, f, w) {
    const i = w.tray.findIndex(x => x.c === c && x.food === f), n = c.need; if (i >= 0) w.tray.splice(i, 1);
    if (n?.k !== 'order' || n.food !== f || (!n.free && !(this.s.stock[f] > 0))) return;
    if (!n.free) this.s.stock[f]--; this.needEnd(c, true); c.ate++; c.mood += 6; c.eatT = 3; c.trashy = FOOD[f].trash;
    if (n.free) { if (this.ev?.type === 'dayi') this.ev.done++; } else this.gain(FOOD[f].sell * (f === 'cay' ? (this.s.card === 'cay' ? 3 : 1) * (this.perk('cemal') ? 2 : 1) : 1), 'mutfak', c);
    this.bump('delivered'); this.xp(5); this.emit('food', { c, f }); if (w === this.player) this.score('deliver', c);
    if (this.s.stock[f] === 0) this.emit('toast', { text: FOOD[f].name + ' bitti. Mutfaktan stok al.' });
  }
  caught(c) {
    const e = this.ev; this.bump('caught'); this.xp(20);
    if (c.special === 'hirsiz') { if (c.loot) { const p = this.pcAt(c.loot.slot); if (p) p.parts[c.loot.key] = Math.max(p.parts[c.loot.key], c.loot.tier); this.emit('pcs', {}); } this.gain(80 + this.s.level * 25, 'ödül', c); c.special = 'yakalandi'; if (e) e.won = true; }
    else if (c.hack) { this.gain(e.lost * 2 + 80 + this.s.level * 25, 'ödül', c); c.hack = false; if (e) e.won = true; }
    else this.gain(c.bill * 1.5, 'masa', c);
    this.addHype(15); this.emit('caught', { c }); c.loot = null; this.leave(c, 'angry'); this.score('catch', c);
  }

  // Koşarken üstünden geçilen işler: kir, sıra, kaçak, tepsi
  contact(w, dt) {
    const near = (o, r) => Math.hypot(o.x - w.x, o.z - w.z) < r;
    const d = this.dirt.find(d => near(this.dirtSpot(d), d.kind === 'desk' ? .6 : .72)); if (d) { w.anim = 'mop'; d.w += dt * this.workRate(w, 'temizlik') * 1.6 / CLEAN_T[d.kind]; if (d.w >= 1) this.clean(d, w); }
    if (this.canServe() && near(SERVE, .8)) { w.srv = (w.srv || 0) + dt; if (w.srv > .28) { w.srv = 0; this.checkin(w); } } else w.srv = 0;
    const r = this.customers.find(c => (c.state === 'dash' || (c.special === 'hirsiz' && c.loot)) && near(c, .85)); if (r) this.caught(r);
    const m = this.mice.find(m => near(m, .6)); if (m) this.catchMouse(m, w);
    for (const i of [...this.prune(w)]) if (i.c.pc && near(this.approach(i.c.pc), .75)) this.serveFood(i.c, i.food, w);
    const o = this.waiting().find(c => !this.onTray(c) && (c.need.free || this.inStock(c.need.food)) && near(STATION[FOOD[c.need.food].equip], .75)); if (o) { w.ld = (w.ld || 0) + dt; if (w.ld > .3) { w.ld = 0; this.load(w, o); } } else w.ld = 0;
  }

  stepWorker(w, dt) {
    if (w.busy) { w.anim = 'work'; return; } // mini oyun açık
    if (w.role === 'player' && this.joy) {
      if (w.task) this.release(w); this.queueTasks.length = 0;
      const sp = this.speedOf(w) * dt * Math.min(1, this.joy.m), nx = w.x + this.joy.x * sp, nz = w.z + this.joy.z * sp;
      if (this.nav.free(nx, nz)) { w.x = nx; w.z = nz; } else if (this.nav.free(nx, w.z)) w.x = nx; else if (this.nav.free(w.x, nz)) w.z = nz;
      else if (!this.nav.free(w.x, w.z)) { const [a, b] = this.nav.nearestFree(...this.nav.cell(w.x, w.z)); w.x += (-9.6 + (a + .5) * .3 - w.x) * .2; w.z += (-14.6 + (b + .5) * .3 - w.z) * .2; }
      w.ry = Math.atan2(this.joy.x, this.joy.z); w.anim = 'run'; w.idleT = 0; this.contact(w, dt); return;
    }
    if (!w.task) {
      w.anim = 'idle'; w.idleT = (w.idleT || 0) + dt;
      if (this.prune(w).length) this.assign(w, this.makeTask('deliver', [...w.tray].sort((a, b) => dist(a.c, w) - dist(b.c, w))[0].c)); // tepsidekiler önce
      else if (w.role === 'player') { while (this.queueTasks.length) { const t = this.queueTasks.shift(); if (t.valid()) { this.assign(w, t); break; } } if (!w.task && w.idleT > .12) this.autoPlayer(w); }
      else this.autoStaff(w, dt);
      if (!w.task) return;
    }
    const t = w.task;
    if (!t.valid()) { this.release(w); return; }
    let s = t.steps[w.step]; while (s?.skip?.(w)) s = t.steps[++w.step];
    if (!s) { this.release(w); return; }
    const done = () => { w.step++; w.started = false; w.path = null; w.workT = w.workMax = 0; }, walk = w.role === 'player' ? 'run' : 'walk';
    if (s.go) {
      const g = typeof s.go === 'function' ? s.go() : s.go;
      if (!w.started) { this.goto(w, g.x, g.z); w.started = true; }
      w.anim = w.tray.length ? 'carry' : walk;
      if ((s.near && Math.hypot(w.x - g.x, w.z - g.z) < s.near) || this.move(w, dt, this.speedOf(w))) done();
    } else if (s.chase) {
      const c = s.chase; w.anim = walk; w.chT = (w.chT || 0) - dt;
      if (w.chT <= 0 || !w.path?.length) { this.goto(w, c.x, c.z); w.chT = .2; }
      this.move(w, dt, this.speedOf(w) * 1.12); if (dist(w, c) < (s.r || .75)) done();
    } else if (s.mini && w.role === 'player' && this.mini && this.s.set.mini) {
      const f = s.face; if (f) w.ry = Math.atan2(f.x - w.x, f.z - w.z); w.busy = true; w.anim = 'work';
      const end = sc => { if (w.task !== t) return; w.busy = false; t.score = sc; done(); }; Promise.resolve(this.mini(this.nextMini(s.mini), { pc: s.pc, ...s.info })).then(end, () => end(null));
    } else if (s.work) {
      if (!w.started) { w.started = true; w.workT = 0; w.workMax = s.work; }
      const f = typeof s.face === 'function' ? s.face() : s.face; if (f) w.ry = Math.atan2(f.x - w.x, f.z - w.z);
      w.anim = s.anim || 'work'; w.workT += dt * this.workRate(w, s.skill);
      if (w.workT >= w.workMax) done();
    } else if (s.do) { s.do(w, t); if (w.task === t) { w.step++; if (!t.steps[w.step]) this.release(w); } }
  }
  autoPlayer(w) {
    let t = null;
    const near = (o, r) => Math.hypot(o.x - w.x, o.z - w.z) < r;
    if (near(SERVE, 1) && this.canServe() && !this.taken('serve', null)) t = this.makeTask('serve', null);
    if (!t) { const c = this.customers.find(c => (c.state === 'dash' || (c.special === 'hirsiz' && c.loot)) && near(c, 1.5)); if (c) t = this.makeTask('catch', c); }
    if (!t) { const m = this.mice.find(m => near(m, 1.6)); if (m) t = this.makeTask('mouse', m); }
    if (!t) { const p = this.s.pcs.find(p => p.fault && near(this.approach(p), .7) && !this.taken('repair', p)); if (p) t = this.makeTask('repair', p); }
    if (!t) { const c = this.coins.filter(c => c.t > .5 && near(c, 3) && c.z < 0 === w.z < 0).sort((a, b) => dist(a, w) - dist(b, w))[0]; if (c) t = this.makeTask('walk', { x: c.x, z: c.z }); }
    if (!t) { const d = this.dirt.filter(d => near(this.dirtSpot(d), 1.3) && !this.taken('clean', d)).sort((a, b) => dist(a, w) - dist(b, w))[0]; if (d) t = this.makeTask('clean', d); }
    if (!t) { const c = this.waiting().find(c => !this.taken('deliver', c) && (c.need.free || this.inStock(c.need.food)) && near(STATION[FOOD[c.need.food].equip], .8)); if (c) t = this.makeTask('deliver', c); }
    if (t && t.valid()) { t.auto = true; this.assign(w, t); }
  }
  autoStaff(w, dt) {
    w.think = (w.think || 0) - dt; if (w.think > 0) return; w.think = .3;
    const close = a => a.sort((p, q) => dist(p.p, w) - dist(q.p, w))[0]?.t;
    let type, target = null, ok = false;
    if (w.role === 'kasiyer') { type = 'serve'; ok = !!this.canServe() && !this.taken('serve', null); }
    if (w.role === 'temizlikci') { type = 'clean'; target = close(this.dirt.filter(d => !this.taken('clean', d) && this.robot?.job !== d).map(d => ({ t: d, p: d }))); ok = !!target; }
    if (w.role === 'teknisyen') { type = 'repair'; target = close(this.s.pcs.filter(p => p.fault && !this.taken('repair', p)).map(p => ({ t: p, p: DESKS[p.slot] }))); ok = !!target; if (!ok && this.ev?.type === 'elektrik') { type = 'fuse'; ok = !this.taken('fuse', null); } if (!ok && this.ev?.type === 'internet') { type = 'modem'; ok = !this.taken('modem', null); } if (type !== 'repair') target = null; }
    if (w.role === 'garson') { type = 'deliver'; target = this.waiting().find(c => !this.taken('deliver', c) && (c.need.free || this.inStock(c.need.food))); ok = !!target; }
    if (ok) this.assign(w, this.makeTask(type, target));
    else if (w.home && dist(w, w.home) > .6) this.assign(w, this.makeTask('walk', w.home));
  }

  // true: hedefe vardı
  move(a, dt, speed) {
    let left = speed * dt;
    while (a.path?.length && left > 0) {
      const [tx, tz] = a.path[0], dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
      if (d > .02) { const want = Math.atan2(dx, dz); let df = want - a.ry; df = Math.atan2(Math.sin(df), Math.cos(df)); a.ry += df * Math.min(1, dt * 14); }
      if (d <= left) { a.x = tx; a.z = tz; left -= d; a.path.shift(); } else { a.x += dx / d * left; a.z += dz / d * left; left = 0; }
    }
    return !a.path?.length;
  }

  stepCustomer(c, dt) {
    if (c.cheerT > 0) c.cheerT -= dt; if (c.eatT > 0) c.eatT -= dt; if (c.wokeT > 0) c.wokeT -= dt;
    if (c.path?.length) c.anim = 'walk';
    if (c.special && stepGuest(this, c, dt)) return;
    switch (c.state) {
      case 'enter':
        if (this.move(c, dt, c.speed)) {
          const q = this.customers.filter(o => o.state === 'queue').length;
          if (q >= QUEUE_MAX || this.phase !== 'open') { this.dayStats.lost++; this.leave(c, 'full'); return; }
          if (this.rain && Math.random() < .5) this.addDirt('mud', c.x + rnd(-.3, .8), c.z - rnd(.3, 1.2));
          c.state = 'queue'; c.qi = -1; c.waited = 0; this.emit('enter', { c }); this.say(c, 'queue', .2);
        } break;
      case 'queue': {
        const line = this.customers.filter(o => o.state === 'queue'), i = line.indexOf(c);
        if (i !== c.qi) { c.qi = i; this.goto(c, CHECKIN.x - i * .66, CHECKIN.z + (i % 2) * .14); }
        if (this.move(c, dt, c.speed)) { c.anim = 'idle'; c.ry += (Math.PI / 2 - c.ry) * Math.min(1, dt * 8); }
        c.close = Math.hypot(c.x - CHECKIN.x, c.z - CHECKIN.z) < 1.1;
        const s = this.s, pat = D.QUEUE_T * (s.decor.includes('tv') ? 1.3 : 1) * (s.decor.includes('sebil') ? 1.15 : 1) * (s.card === 'sabir' ? 2 : 1) * (s.stats.served < 4 ? 2.5 : 1);
        if (!(this.fever > 0)) c.waited += dt * (c.who ? .5 : 1); c.patience = clamp(1 - c.waited / pat, 0, 1);
        if (c.waited > pat) this.giveUp(c, 'wait'); break;
      }
      case 'toSeat':
        if (this.move(c, dt, c.speed)) {
          const p = this.seat(c.pc); c.x = p.x; c.z = p.z; c.ry = Math.PI; c.state = 'play'; c.anim = 'sit';
          const t = D.who(c.type); c.playedH = 0; c.stayH = c.friend ? 1.3 : rnd(...t.dur) * (.85 + this.gear(c.pc) * .45) * (t.fps > 45 && this.perk('zeynep') ? 1.2 : 1); this.emit('seat', { c });
        } break;
      case 'play': this.stepPlay(c, dt); break;
      case 'toPay': if (this.move(c, dt, c.speed)) { c.anim = 'idle'; c.ry = Math.PI / 2; c.payT = (c.payT || 0) + dt; if (c.payT > .4) this.pay(c); } break;
      case 'leave': case 'dash':
        if (c.state === 'dash' || c.leaveHow === 'mom') c.anim = 'run'; if (this.move(c, dt, c.speed)) { if (c.state === 'dash') this.emit(c.special === 'hirsiz' ? 'thiefGone' : 'dashGone', { c }); c.gone = true; } break;
    }
  }
  stepPlay(c, dt) {
    if (c.friend) stepFriend(this, c, dt);
    const n = c.need, t = D.who(c.type), s = this.s, still = c.talk || c.mom || c.hack || n?.k === 'uyku' || n?.k === 'sure';
    c.anim = c.hidden ? 'hide' : n?.k === 'uyku' ? 'sleep' : c.cheerT > 0 ? 'cheer' : c.wokeT > 0 ? 'shock' : 'sit';
    const bad = c.pc.fault || !this.power;
    if (bad) { c.faultT = (c.faultT || 0) + dt; c.mood -= dt * .7; if (!this.power) c.broke = true; if (c.faultT > 20 && !c.mom && !c.hack && !c.special && !c.talk) { this.giveUp(c, 'broken'); return; } }
    else { c.faultT = 0; if (!still) c.playedH += dt / D.HOUR_SEC; if (!this.online) c.mood -= dt * .5; }
    c.trashT -= dt;
    if (c.trashT <= 0) {
      c.trashT = rnd(6, 13); if (Math.random() < t.mess * .72 * (s.decor.includes('cop') ? .65 : 1) * (s.card === 'sira' ? 1.5 : 1)) this.addDirt(pick(c.ate ? ['spill', 'crumbs', 'can', 'wrapper'] : ['wrapper', 'can', 'crumbs']), c.x + rnd(-.9, .9), c.z + rnd(.75, 1.1));
    }
    if (n) { n.t += dt; if (n.t > n.T) { this.needEnd(c, false); if (c.state !== 'play') return; } } else if (!bad && !c.special && (c.needT -= dt) <= 0) this.newNeed(c);
    if (s.hour >= D.CLOSE_HOUR || (c.playedH >= c.stayH && !(c.need?.k === 'order'))) {
      if (!c.extended && !c.special && !c.who && !c.hack && !c.mom && s.hour < D.LAST_ENTRY - .5 && Math.random() < .34) { c.extended = true; this.ask(c, 'sure'); } else if (c.need?.k !== 'sure' && !c.mom && !c.hack || s.hour >= D.CLOSE_HOUR + .4) this.finish(c);
    }
  }
  chatter(dt) {
    if ((this.sayT -= dt) > 0) return; this.sayT = rnd(2.2, 4.6); const c = pick(this.customers.filter(c => !c.special && !c.talk && (c.state === 'queue' || c.state === 'play'))); if (!c) return;
    if (c.state === 'queue') return this.say(c, c.patience < .45 ? 'wait' : 'queue'); const t = D.who(c.type), k = c.need?.k;
    if (k === 'uyku' || c.hidden) return; if (k === 'sure') return this.say(c, null, 1, '10 dakika daha usta!'); if (k === 'gaz') return this.say(c, null, 1, 'Gaz ver, alıyorum bu eli!');
    const bad = c.pc.fault || !this.power || !this.online || c.fps < t.fps * .6; if (!bad && !(this.fever > 0) && this.cleanliness >= 45) { if (this.s.art && Math.random() < .06) return this.say(c, null, 1, pick(TALK_ART)); if (Math.random() < .5 && TALK_BY[c.type] && !c.who) return this.say(c, null, 1, pick(TALK_BY[c.type])); }
    this.say(c, c.pc.fault ? 'fault' : !this.power ? 'dark' : !this.online ? 'net' : this.fever > 0 ? 'fever' : c.fps < t.fps * .6 ? 'lag' : this.cleanliness < 45 ? 'dirt' : Math.random() < .3 && c.fps >= t.fps ? 'good' : 'play');
  }

  update(dt) {
    if (this.phase === 'summary') return;
    const s = this.s; s.hour += dt / D.HOUR_SEC;
    if (this.phase === 'open') {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        const r = this.rate(); this.spawnT = clamp(-Math.log(1 - Math.random() * .97) / r, .1, 2) * D.HOUR_SEC;
        if (this.lineup.length < QUEUE_MAX) this.spawn();
      }
      if (s.hour >= D.LAST_ENTRY) { this.phase = 'closing'; this.emit('closing'); }
    } else {
      if (s.hour > D.CLOSE_HOUR) for (const c of this.customers) if (c.state === 'queue' || (c.special && !['leave', 'dash', 'play', 'toPay', 'toSeat'].includes(c.state))) this.leave(c, 'full');
      if (s.hour > D.CLOSE_HOUR && !this.customers.some(c => c.z < -.2)) { this.customers = []; this.endDay(); return; }
      if (s.hour > D.CLOSE_HOUR + 2.5) { for (const c of [...this.customers]) if (c.state === 'toPay') this.pay(c); this.customers = []; this.endDay(); return; }
    }
    if (this.combo && !(this.fever > 0) && (this.comboT -= dt) <= 0) { this.emit('comboEnd', { n: this.combo }); this.combo = 0; }
    if (this.fever > 0) this.feverTick(dt);
    if (this.phase === 'open' || this.ev) this.eventTick(dt);
    this.faultTick(dt); this.chatter(dt); stepPhone(this, dt);
    for (const c of [...this.customers]) this.stepCustomer(c, dt);
    this.customers = this.customers.filter(c => !c.gone);
    this.stepWorker(this.player, dt); for (const w of this.staff) this.stepWorker(w, dt);
    stepCat(this, dt); for (const m of [...this.mice]) stepMouse(this, m, dt); stepRobot(this, dt); this.coinTick(dt); for (const b of this.boxes) b.t += dt;
  }

  toJSON() { return { ...this.s, dirt: this.dirt.map(({ kind, x, z, pc }) => ({ kind, x, z, pc })) }; }
}
