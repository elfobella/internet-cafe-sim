import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, newState, loadState, DOOR, SERVE, FAULT_MINI } from '../src/game.js';
import * as D from '../src/data.js';
import { playDay, shop, chat } from './bot.mjs';
import { FRIENDS, CALLS, QUIZ, FEVERS, SEASONS, TALK_BY, seasonOf } from '../src/story.js';
import { apply, bond, forecast, visit } from '../src/social.js';
import { iconKeys, iconFile } from '../src/icons.js';

const run = (g, sec, fn) => { for (let t = 0; t < sec && g.phase !== 'summary'; t += .05) { g.update(.05); fn?.(g); } };
const zero = () => Object.fromEntries(D.PART_KEYS.map(k => [k, 0]));
// Müşterisi, olayı ve arızası olmayan sakin dükkân
function quiet(over = {}) {
  const g = new Game(); g.s.plan = []; g.spawnT = 1e9; g.dirt = []; g.faultTick = () => {}; Object.assign(g.s, over); return g;
}
function seated(g, n, type = 'ogrenci') {
  const out = [];
  for (let i = 0; i < n; i++) { const c = g.spawn(type); c.needT = 1e9; c.trashT = 1e9; g.seatAt(c, g.s.pcs[i]); const p = g.seat(c.pc); Object.assign(c, { x: p.x, z: p.z, state: 'play', path: null, playedH: 0, stayH: 50 }); out.push(c); }
  return out;
}

test('her masa yuvasına kapıdan ulaşılıyor', () => {
  const s = newState(); s.stage = 2; s.decor = ['atari'];
  s.pcs = D.DESKS.map((_, i) => ({ slot: i, parts: zero(), fault: null }));
  const g = new Game(s);
  for (const pc of s.pcs) {
    const a = g.approach(pc);
    assert.ok(g.nav.path(DOOR.x, -.6, a.x, a.z), 'yuva ' + pc.slot); assert.ok(g.nav.free(a.x, a.z), 'yaklaşma noktası kapalı ' + pc.slot);
  }
  for (const p of [SERVE, { x: 3.1, z: -.55 }, { x: 2.7, z: -3.55 }, g.atariSpot]) assert.ok(g.nav.path(DOOR.x, -.6, p.x, p.z));
});

test('kayıt gidiş dönüşü ve bozuk kayıt', () => {
  const g = new Game(); g.s.money = 5000; g.buyPC(); g.upgrade(g.s.pcs[0], 'gpu', 1); playDay(g, .9, () => {}); g.beginDay(); run(g, 20);
  const back = loadState(JSON.parse(JSON.stringify(g)));
  assert.equal(back.pcs.length, 4); assert.ok(back.pcs[0].parts.gpu >= 1); assert.equal(back.money, g.s.money); assert.deepEqual(back.goals, g.s.goals);
  new Game(back).update(.05);
  for (const bad of [null, 5, {}, { pcs: 'x' }]) assert.equal(loadState(bad).pcs.length, 3);
  const old = loadState({ pcs: [{ slot: 0, parts: { gpu: 9 } }, { slot: 0 }, { slot: 999 }], money: 'x' });
  assert.equal(old.pcs.length, 1); assert.equal(old.pcs[0].parts.gpu, 4); assert.equal(old.money, 600);
});

test('ilk sürümün kaydı açılır: kedi gelir, yapılmış görevler atlanır', () => {
  const v1 = { name: 'Yıldız', money: 4200, day: 9, hour: 15, xp: 40, level: 5, rep: 3.9, price: 55, autoPrice: false, stage: 0,
    pcs: [0, 1, 2, 3, 4].map(slot => ({ slot, parts: { ...zero(), gpu: 2 }, fault: null })),
    looks: { floor: 'lamine', wall: 'krem', desk: 'eski', light: 'floresan' }, owned: { floor: ['eski', 'lamine'], wall: ['eski', 'krem'], desk: ['eski'], light: ['floresan'] },
    decor: ['bitki'], infra: { net: 1, ac: 0, jenerator: 0, guvenlik: 0 }, equip: ['semaver', 'dolap'], stock: { cay: 5 }, staff: { kasiyer: 1 }, skills: { hiz: 1, temizlik: 0, tamir: 0, dil: 0 },
    quest: 12, stats: { served: 80, cleaned: 60, upgrades: 9, delivered: 20, repaired: 5, looks: 2, caught: 1, earned: 9000 }, dirt: [], reviews: [], history: [], set: { sound: false, music: true, shadows: true, speed: 2 } };
  const s = loadState(JSON.parse(JSON.stringify(v1)));
  assert.equal(s.money, 4200); assert.equal(s.pcs.length, 5); assert.equal(s.looks.place, 'mahalle'); assert.equal(s.set.sound, false); assert.ok(s.cat);
  const g = new Game(s); assert.equal(g.quest.stat, 'coins'); run(g, 30); assert.ok(Number.isFinite(g.fame));
  assert.equal(s.news, 1); assert.equal(newState().news, 0); s.news = 0; assert.equal(loadState(JSON.parse(JSON.stringify(g))).news, 0, 'yenilik ekranı yalnızca bir kez');
});

test('özet ekranında kapanan oyun giderleri iki kez kesmez', () => {
  const g = new Game(); playDay(g); assert.equal(g.phase, 'summary');
  const h = new Game(loadState(JSON.parse(JSON.stringify(g)))); assert.equal(h.s.day, 2); assert.equal(h.s.hour, D.OPEN_HOUR);
  assert.ok(h.s.money <= g.s.money && h.s.money > g.s.money - 150, 'yalnızca otomatik stok alınabilir');
});

test('para yetmeyince alım olmaz, seviye kilidi çalışır', () => {
  const g = quiet({ money: 10 });
  assert.equal(g.buyPC(), false); assert.equal(g.upgrade(g.s.pcs[0], 'gpu', 1), false); assert.equal(g.s.money, 10);
  g.s.money = 1e6; assert.equal(g.upgrade(g.s.pcs[0], 'gpu', 4), false); assert.equal(g.hire('teknisyen'), false); assert.equal(g.buyRide('hover'), false);
});

test('daha iyi parça daha çok FPS verir, darboğaz sınırlar, öneri işe yarar', () => {
  const g = quiet(), p = g.s.pcs[0], a = g.fps(p, 'futbol'); p.parts.gpu = 4; const b = g.fps(p, 'futbol'); p.parts.cpu = 4; p.parts.ram = 2; const c = g.fps(p, 'futbol');
  assert.ok(a < b && b < c); p.parts.cpu = 0; assert.equal(g.bottleneck(p), 'cpu');
  const q = g.s.pcs[1], u = g.bestUpgrade(q); assert.ok(u && u.cost > 0); g.s.money = 1e6; const v = g.pcValue(q); g.upgrade(q, u.key, u.tier); assert.ok(g.pcValue(q) >= v);
});

test('parça setini tamamlayan masa daha pahalıya oturtur', () => {
  const g = quiet({ money: 1e5 }), p = g.s.pcs[0]; assert.equal(g.setTier(p), 0); assert.ok(g.upgradeSet(p)); assert.equal(g.setTier(p), 1);
  assert.equal(g.setPlan(p).locked, true); assert.equal(g.upgradeSet(p), false);
});

test('kir temizliği düşürür, temizlenince düzelir', () => {
  const g = quiet(), a = g.cleanliness, d = g.addDirt('spill', -1, -3.2); assert.ok(g.cleanliness < a); g.clean(d); assert.equal(g.cleanliness, a);
});

test('kombo sayılır, süresi dolunca biter; coşku dolunca Çılgın Saat açılır', () => {
  const g = quiet(); g.s.stats.cleaned = 0;
  for (let i = 0; i < 6; i++) g.clean(g.addDirt('can', -1, -3.2), g.player);
  assert.equal(g.combo, 6); assert.equal(g.s.stats.bestCombo, 6); run(g, 8); assert.equal(g.combo, 0);
  assert.equal(g.startFever(), false); g.s.hype = 100; assert.equal(g.startFever(), true);
  const m = g.s.money; g.gain(10, 'masa'); assert.equal(g.s.money, m + 20); let after = -1; g.on = k => { if (k === 'feverEnd') after = g.s.hype; }; run(g, D.FEVER_T + .2); assert.equal(g.fever, 0); assert.equal(after, 0);
});

test('tek seferde birden çok sipariş taşınır', () => {
  const g = quiet(), [a, b] = seated(g, 2); g.ask(a, 'order'); g.ask(b, 'order'); g.command('deliver', a);
  let trays = 0; g.on = (k, d) => { if (k === 'load') trays = Math.max(trays, d.w.tray.length); };
  for (let i = 0; i < 300 && g.s.stats.delivered < 2; i++) g.update(.05); assert.equal(trays, 2); assert.equal(g.s.stats.delivered, 2);
});

test('müşteri istekleri: gaz ver, süre uzat, uyandır', () => {
  const g = quiet(), [a, b, c] = seated(g, 3); g.ask(a, 'gaz'); g.ask(b, 'sure'); g.ask(c, 'uyku');
  g.tapNeed(a); g.tapNeed(a); assert.ok(a.need); g.tapNeed(a); assert.equal(a.need, null); assert.equal(g.s.stats.cheers, 1); assert.ok(g.coins.length);
  g.tapNeed(b); assert.ok(b.extended && b.stayH > b.playedH); assert.ok(g.command('wake', c)); run(g, 5); assert.equal(c.need, null); assert.equal(c.state, 'play');
});

test('mini oyun puanı onarımı etkiler, mini oyun kapalıyken de onarılır', async () => {
  for (const on of [true, false]) {
    const g = quiet(); g.s.set.mini = on; let asked = 0; g.mini = async () => { asked++; return 1; };
    g.breakPC(g.s.pcs[0], 'virus'); g.command('repair', g.s.pcs[0]);
    for (let i = 0; i < 300 && g.s.pcs[0].fault; i++) { g.update(.05); await null; await null; }
    assert.equal(g.s.pcs[0].fault, null); assert.equal(asked, on ? 1 : 0); assert.equal(g.s.stats.perfect, on ? 1 : 0); assert.equal(g.player.busy, false);
  }
});

test('joystick ile üstünden geçilen kir temizlenir', () => {
  const g = quiet(); Object.assign(g.player, { x: -.2, z: -2 }); g.addDirt('can', -.2, -3); g.joy = { x: 0, z: -1, m: .5 }; run(g, 1.2); assert.equal(g.dirt.length, 0);
});

test('günün üç hedefi bitince sürpriz kutu iner', () => {
  const g = quiet(); g.s.goals = [{ k: 'cleaned', n: 1, have: 0 }, { k: 'coins', n: 1, have: 0 }, { k: 'combo', n: 1, have: 0 }];
  g.clean(g.addDirt('can', -1, -3.2), g.player); g.dropCoins(-1, -3.2, 5); g.collect(g.coins[0], g.player);
  assert.ok(g.s.goals.every(q => q.have >= q.n)); assert.equal(g.boxes.length, 1); const r = g.openBox(g.boxes[0]); assert.ok(r.title); assert.equal(g.boxes.length, 0);
});

test('bütün kartlar bir günü sorunsuz çalıştırır', () => {
  for (const k of Object.keys(D.CARDS)) {
    const g = new Game(); g.s.day = 4; g.adoptCat(); g.beginDay(); assert.equal(g.offer.length, 3); g.offer = [k]; assert.ok(g.pickCard(k)); assert.equal(g.s.card, k);
    playDay(g); assert.equal(g.phase, 'summary', k); g.beginDay(); assert.equal(g.s.card, null);
  }
});

test('bütün olaylar bitiyor, geride kahraman kalmıyor', () => {
  for (const ev of [...Object.keys(D.EVENTS), 'final']) for (const play of [true, false]) {
    const g = new Game(); g.s.day = 6; g.s.level = 5; g.s.plan = []; g.adoptCat(); run(g, 25, play ? null : x => { if (x.canServe()) x.command('serve', null); });
    for (let i = 0; i < 40 && !g.startEvent(ev); i++) run(g, 1, x => { if (x.canServe()) x.command('serve', null); });
    let t = 0; const limit = 75; g.spawnT = 1e9; if (play) playDayPart(g, limit); else while (t < limit && g.phase !== 'summary') { g.update(.05); t += .05; }
    assert.notEqual(g.eventActive, ev, ev + (play ? ' oynanınca' : ' izlenince')); assert.ok(!g.customers.some(c => c.special && !['leave', 'dash', 'play', 'toSeat', 'vip'].includes(c.state)), ev);
  }
});
function playDayPart(g, sec) { let n = 0; const end = {}; try { playDay(g, .6, () => { if ((n += .05) > sec) throw end; }); } catch (e) { if (e !== end) throw e; } }

test('günler birbirine benzemez: bütün olaylar görülmeden aynısı tekrar etmez', () => {
  const g = new Game(), seen = [];
  g.on = (k, d) => { if (k === 'event' && !['kedi', 'final'].includes(d.type)) seen.push(d.type); };
  for (let d = 1; d <= 9; d++) { if (g.offer) g.pickCard(g.offer.find(k => k !== 'fare') || g.offer[0]); playDay(g, .7); shop(g); g.beginDay(); }
  assert.ok(new Set(seen).size >= 9, [...new Set(seen)].join());
});

test('müdavim hikâyesi: her sohbet bir bölüm ilerletir, sonunda hatıra verir', () => {
  for (const id of Object.keys(FRIENDS)) for (const pick of [0, 1]) {
    const g = quiet(); g.s.day = 9; g.s.plan = [];
    for (let n = 1; n <= FRIENDS[id].ch.length; n++) {
      g.customers = []; assert.ok(visit(g, id)); let gift; const c = g.customers[0];
      run(g, 45, x => { if (x.canServe()) x.command('serve', null); if (c.talk) x.command('talk', c); if (x.dialog) { assert.ok(x.dialog.say && x.dialog.a && x.dialog.b); assert.ok(!/[{}]/.test(x.dialog.say + x.dialog.a + x.dialog.b)); const r = x.answer(pick); assert.ok(r.text && !/[{}]/.test(r.text)); gift = r.gift; } });
      assert.equal(bond(g.s, id), n, id + ' bölüm ' + n); assert.equal(gift, n === FRIENDS[id].ch.length ? id : undefined); g.s.hour = 12; g.s.plan = []; if (g.ev) g.endEvent();
    }
    assert.ok(g.perk(id)); const h = new Game(loadState(JSON.parse(JSON.stringify(g)))); assert.ok(h.perk(id));
  }
});

test('hatıralar işe yarıyor', () => {
  const all = id => ({ [id]: { ch: 4, day: 1 } }), g = quiet(); const full = g.upgradeCost(g.s.pcs[0], 'gpu', 1); g.s.friends = all('nuri'); assert.equal(g.upgradeCost(g.s.pcs[0], 'gpu', 1), Math.round(full * .9));
  g.s.friends = all('melike'); g.s.plan = [{ type: 'fare', hour: 15 }, { type: 'telefon', hour: 16 }]; assert.deepEqual(forecast(g).map(x => x.name), [D.EVENTS.fare.name]); g.s.friends = {}; assert.equal(forecast(g).length, 0);
});

test('telefon: açılır, cevaplanır, açılmazsa susar; bütün seçimler sorunsuz', () => {
  const g = quiet(); assert.ok(g.startEvent('telefon')); assert.ok(g.phone); g.command('phone', null); run(g, 5); assert.ok(g.dialog); assert.equal(g.phone, null); const r = g.answer(0); assert.ok(r.text && Array.isArray(r.got)); assert.equal(g.s.stats.calls, 1);
  let missed = 0; g.on = k => { if (k === 'missed') missed++; }; g.startEvent('telefon'); run(g, 20); assert.equal(missed, 1); assert.equal(g.phone, null);
  for (const [id, c] of Object.entries(CALLS)) for (const i of [0, 1]) for (let k = 0; k < 6; k++) { const h = quiet({ day: 9, level: 5 }); h.startEvent('telefon', { id }); h.command('phone', null); run(h, 5); assert.equal(h.dialog?.say, c.say, id); const q = h.answer(i); assert.ok(q.text, id); run(h, 3); assert.ok(Number.isFinite(h.s.money) && h.s.rep <= 5); }
});

test('radyo yarışması: üç doğruya büyük ödül, yanlışta biter', () => {
  const play = right => { const g = quiet({ day: 5 }); g.startEvent('telefon', { id: 'radyo' }); g.command('phone', null); run(g, 5); let r, n = 0; while (g.dialog) { const ok = g.dialog.qs[g.dialog.n][3]; r = g.answer(n < right ? ok : 1 - ok); n++; r.next?.(); } return [n, r, g]; };
  const [n3, r3, g3] = play(3); assert.equal(n3, 3); assert.ok(r3.good && g3.boxes.length === 1); const [n1, r1, g1] = play(0); assert.equal(n1, 1); assert.equal(r1.good, false); assert.ok(g3.s.money > g1.s.money);
  for (const q of QUIZ) assert.ok(q.length === 4 && (q[3] === 0 || q[3] === 1));
});

test('Çılgın Saat çeşitleri: hepsi sırayla gelir, gün içinde katlanır', () => {
  const g = quiet(), kinds = [], mul = []; g.on = (k, d) => { if (k === 'fever') { kinds.push(d.kind); mul.push(d.mul); } };
  for (let i = 0; i < 6; i++) { g.s.hype = 100; g.s.hour = 12; g.addDirt('can', -1, -3.2); assert.ok(g.startFever()); run(g, D.FEVER_T + .2); }
  assert.deepEqual([...kinds].sort(), Object.keys(FEVERS).sort()); assert.equal(kinds[0], 'disko'); assert.deepEqual(mul.slice(0, 4), [2, 3, 4, 4]);
  const a = quiet(); a.addHype(20); const b = quiet(); b.dayStats.fever = 2; b.addHype(20); assert.ok(a.s.hype > b.s.hype);
});

test('takvim: sezonlar doğru günlerde, şapkaları var', () => {
  const at = (m, d, y = 2026) => seasonOf(new Date(y, m - 1, d, 12));
  assert.equal(at(12, 29), 'yilbasi'); assert.equal(at(1, 3), 'yilbasi'); assert.equal(at(2, 14), 'sevgili'); assert.equal(at(10, 29), 'ulusal'); assert.equal(at(3, 10, 2027), 'bayram'); assert.equal(at(7, 5), null);
  for (const s of Object.values(SEASONS)) assert.ok(D.HATS[s.hat]?.how); for (const k of Object.keys(D.CUSTOMERS)) if (TALK_BY[k]) assert.ok(TALK_BY[k].length > 2);
});

test('çizilen poster kaydedilir ve görevi tamamlar', () => {
  const g = quiet(); g.setArt('abc'); assert.equal(g.questValue({ stat: 'art' }), 1); assert.equal(loadState(JSON.parse(JSON.stringify(g))).art, 'abc'); g.setArt(''); assert.equal(g.s.art, null);
});

test('tempo ve denge: bot 25 gün oynar', () => {
  const g = new Game(), log = []; let idle = 0, time = 0;
  for (let d = 1; d <= 25; d++) {
    if (g.offer) g.pickCard(g.offer[0]); let n = 0, best = 0; g.on = (k, x) => { if (k === 'combo') { n++; best = Math.max(best, x.n); } };
    const r = playDay(g, .9, (x, t) => { if (Math.abs(t % 30) < .05) shop(x); }); assert.equal(g.phase, 'summary', 'gün bitmedi'); if (d < 4) { idle += r.idle; time += r.t; }
    const l = g.dayStats.ratings;
    log.push(`gün ${d} boş %${Math.round(r.idle / r.t * 100)} iş/dk ${Math.round(n / r.t * 60)} kombo ${best} para ${g.s.money} net ${g.s.history.at(-1).net} sv ${g.s.level} pc ${g.s.pcs.length} ün ${g.s.rep.toFixed(1)} ort ${(l.reduce((a, b) => a + b, 0) / l.length || 0).toFixed(1)} müşteri ${g.dayStats.served}/${g.dayStats.lost} fiyat ${g.s.price} sıra ${g.rank} görev ${g.s.quest}`);
    shop(g); g.beginDay();
  }
  if (process.env.LOG) console.log(log.join('\n'));
  assert.ok(idle / time < .2, 'ilk günlerde oyuncu boş bekliyor'); assert.ok(g.s.level >= 8 && g.s.level <= 20, 'seviye ' + g.s.level); assert.ok(g.s.pcs.length >= 12);
});

test('arayüzdeki her simgenin hazır görseli var, fazladan dosya yok', () => {
  const have = new Set(readdirSync(new URL('../src/icons/', import.meta.url))), want = iconKeys().map(iconFile);
  assert.deepEqual(want.filter(f => !have.has(f)), [], 'eksik simge: npm run icons'); assert.deepEqual([...have].filter(f => !want.includes(f)), [], 'artık kullanılmayan simge: npm run icons');
  // Koddaki düz yazılmış simge adları da listede olmalı
  const keys = new Set(iconKeys()), src = readdirSync(new URL('../src/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'thumbs.js').map(f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
  const used = [...src.matchAll(/'((?:icon|person|gift|equip|infra|food|hat|decor|skill|pc|ride|place|light|desk):[a-z0-9]+)'/g)].map(m => m[1]); assert.ok(used.length > 40); assert.deepEqual(used.filter(k => !keys.has(k)), []);
});

test('aynı arıza art arda aynı mini oyunu açmaz, her mini oyunun tarifi var', () => {
  const src = readFileSync(new URL('../src/mini.js', import.meta.url), 'utf8') + readFileSync(new URL('../src/mini2.js', import.meta.url), 'utf8');
  for (const [k, l] of Object.entries(FAULT_MINI)) { assert.ok(l.length > 1, k + ' için tek mini oyun var'); for (const id of l) assert.ok(new RegExp(`^  ${id}: \\{`, 'm').test(src), id + ' tarifi yok'); }
  const g = new Game(); let last = null; for (let i = 0; i < 60; i++) { const f = ['virus', 'virus', 'isi', 'headset', 'mouse', 'keyboard'][(i * 7) % 6], k = g.nextMini(FAULT_MINI[f]); assert.notEqual(k, last, `${i}. sırada ${k} tekrar etti`); last = k; }
});
