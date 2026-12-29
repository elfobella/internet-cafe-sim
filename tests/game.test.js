import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, newState, loadState, DOOR } from '../src/game.js';
import * as D from '../src/data.js';

const run = (g, sec, fn) => { for (let t = 0; t < sec && g.phase !== 'summary'; t += .05) { g.update(.05); fn?.(g); } };
// Oyunu makul oynayan bir bot: denge ve kilitlenme testi için
function bot(g) {
  const s = g.s;
  if (!g.player.task) {
    if (g.eventActive === 'elektrik') g.command('fuse', null);
    else if (g.eventActive === 'internet') g.command('modem', null);
    const th = g.customers.find(c => c.state === 'dash'); if (th) return g.command('catch', th);
    if (g.canServe() && !g.taken('serve', null)) return g.command('serve', null);
    const f = s.pcs.find(p => p.fault && !g.taken('repair', p)); if (f) return g.command('repair', f);
    const o = g.customers.find(c => c.order && c.pc && s.stock[c.order] > 0 && !g.taken('deliver', c)); if (o) return g.command('deliver', o);
    const d = g.dirt.find(d => !g.taken('clean', d)); if (d) return g.command('clean', d);
  }
}
function shop(g) {
  const s = g.s; while (g.quest?.done) g.claimQuest();
  s.price = Math.round(g.fairPrice);
  for (const f of Object.keys(D.FOOD)) if (s.equip.includes(D.FOOD[f].equip) && (s.stock[f] || 0) < 4 && s.money > 300) g.buyStock(f);
  const keep = 250 + Object.values(g.bills()).reduce((a, b) => a + b, 0);
  for (let i = 0; i < 40; i++) {
    const o = [];
    for (const k of Object.keys(D.STAFF)) if (!s.staff[k] && D.STAFF[k].lvl <= s.level) o.push([D.STAFF[k].hire * .8, D.STAFF[k].hire, () => g.hire(k)]);
    for (const k of Object.keys(D.EQUIP)) if (!s.equip.includes(k) && D.EQUIP[k].lvl <= s.level) o.push([D.EQUIP[k].price * .8, D.EQUIP[k].price, () => g.buyEquip(k)]);
    if (g.freeSlots().length) o.push([s.pcs.length < 3 + s.level * 1.4 ? D.pcCost(s.pcs.length) * .3 : 1e5, D.pcCost(s.pcs.length), () => g.buyPC()]);
    else if (D.STAGES[s.stage + 1]?.lvl <= s.level) o.push([0, D.STAGES[s.stage + 1].price, () => g.buyStage()]);
    for (const p of s.pcs) for (const k of D.PART_KEYS) { const t = p.parts[k] + 1; if (t < 5 && D.TIER_LEVEL[t] <= s.level) { const c = g.upgradeCost(p, k, t); o.push([c * 1.2, c, () => g.upgrade(p, k, t)]); } }
    for (const k of Object.keys(D.LOOKS)) for (const [id, it] of Object.entries(D.LOOKS[k].items)) if (!s.owned[k].includes(id) && it.lvl <= s.level) o.push([it.price, it.price, () => g.buyLook(k, id)]);
    for (const [id, it] of Object.entries(D.DECOR)) if (!s.decor.includes(id) && it.lvl <= s.level) o.push([it.price, it.price, () => g.buyDecor(id)]);
    for (const k of Object.keys(D.INFRA)) { const t = D.INFRA[k].tiers[s.infra[k] + 1]; if (t && t.lvl <= s.level) o.push([t.price, t.price, () => g.buyInfra(k)]); }
    o.sort((a, b) => a[0] - b[0]); if (!o.length || s.money - o[0][1] < keep) break; o[0][2]();
  }
}

test('her masa yuvasına kapıdan ulaşılıyor', () => {
  const s = newState(); s.stage = 2; s.decor = ['atari'];
  s.pcs = D.DESKS.map((_, i) => ({ slot: i, parts: { ...s.pcs[0].parts }, fault: null }));
  const g = new Game(s);
  for (const pc of s.pcs) { const a = g.approach(pc); const p = g.nav.path(DOOR.x, -.6, a.x, a.z); assert.ok(p, 'yuva ' + pc.slot); assert.ok(g.nav.free(a.x, a.z), 'yaklaşma noktası kapalı ' + pc.slot); }
  for (const p of [{ x: 2.45, z: -1.6 }, { x: 3.1, z: -.55 }, { x: 2.7, z: -3.55 }]) assert.ok(g.nav.path(DOOR.x, -.6, p.x, p.z));
});

test('kayıt gidiş dönüşü ve bozuk kayıt', () => {
  const g = new Game(); g.s.money = 5000; g.buyPC(); g.upgrade(g.s.pcs[0], 'gpu', 1); run(g, 60, bot);
  const back = loadState(JSON.parse(JSON.stringify(g)));
  assert.equal(back.pcs.length, 3); assert.equal(back.pcs[0].parts.gpu, 1); assert.equal(back.money, g.s.money);
  new Game(back).update(.05);
  for (const bad of [null, 5, {}, { pcs: 'x' }]) assert.equal(loadState(bad).pcs.length, 2);
  const old = loadState({ pcs: [{ slot: 0, parts: { gpu: 9 } }, { slot: 0 }, { slot: 999 }], money: 'x' });
  assert.equal(old.pcs.length, 1); assert.equal(old.pcs[0].parts.gpu, 4); assert.equal(old.money, 800);
});

test('özet ekranında kapanan oyun giderleri iki kez kesmez', () => {
  const g = new Game(); run(g, 400, bot); assert.equal(g.phase, 'summary');
  const h = new Game(loadState(JSON.parse(JSON.stringify(g)))); assert.equal(h.s.day, 2); assert.equal(h.s.hour, D.OPEN_HOUR); assert.equal(h.s.money, g.s.money);
});

test('para yetmeyince alım olmaz, seviye kilidi çalışır', () => {
  const g = new Game(); g.s.money = 10;
  assert.equal(g.buyPC(), false); assert.equal(g.upgrade(g.s.pcs[0], 'gpu', 1), false); assert.equal(g.s.money, 10);
  g.s.money = 1e6; assert.equal(g.upgrade(g.s.pcs[0], 'gpu', 4), false); assert.equal(g.hire('teknisyen'), false);
});

test('daha iyi parça daha çok FPS verir, darboğaz sınırlar', () => {
  const g = new Game(), p = g.s.pcs[0]; const a = g.fps(p, 'futbol'); p.parts.gpu = 4; const b = g.fps(p, 'futbol'); p.parts.cpu = 4; p.parts.ram = 2; const c = g.fps(p, 'futbol');
  assert.ok(a < b && b < c); p.parts.cpu = 0; assert.equal(g.bottleneck(p), 'cpu');
});

test('kir temizliği düşürür, temizlenince düzelir', () => {
  const g = new Game(); const a = g.cleanliness; const d = g.addDirt('spill', -1, -3.2); assert.ok(g.cleanliness < a); g.clean(d); assert.equal(g.cleanliness, a);
});

test('bütün olaylar çözülebiliyor', () => {
  for (const ev of Object.keys(D.EVENTS)) { const g = new Game(); g.startEvent(ev); run(g, 60, bot); assert.notEqual(g.eventActive, ev, ev); assert.ok(!g.customers.some(c => c.special && !['leave', 'dash'].includes(c.state)), ev); }
});

test('denge: bot 40 gün oynar', () => {
  for (let k = 0; k < 2; k++) {
    const g = new Game(); const log = [];
    for (let d = 1; d <= 40; d++) {
      let n = 0; shop(g); run(g, 600, () => { bot(g); if (++n % 400 === 0) shop(g); });
      assert.equal(g.phase, 'summary', 'gün bitmedi');
      const r = g.dayStats.ratings;
      log.push(`gün ${d} para ${g.s.money} net ${g.s.history.at(-1).net} sv ${g.s.level} pc ${g.s.pcs.length} ün ${g.s.rep.toFixed(1)} ort ${(r.reduce((a, b) => a + b, 0) / r.length || 0).toFixed(1)} müşteri ${g.dayStats.served}/${g.dayStats.lost} temiz ${g.cleanliness} fiyat ${g.s.price} görev ${g.s.quest}`);
      g.beginDay();
    }
    if (process.env.LOG) console.log(log.join('\n'));
    assert.ok(g.s.level >= 5); assert.ok(g.s.pcs.length >= 6);
  }
});
