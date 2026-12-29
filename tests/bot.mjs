// Oyunu insan hızında oynayan bot: denge, kilitlenme ve tempo testleri bununla yapılır.
import * as D from '../src/data.js';

export function choose(g) {
  const s = g.s, e = g.ev;
  const runner = g.customers.find(c => c.state === 'dash' || (c.special === 'hirsiz' && c.loot));
  if (runner && runner.z < 2.5) return ['catch', runner];
  if (e?.type === 'anne' && e.kid?.pc && !e.kid.hidden && !g.taken('hide', e.kid)) return ['hide', e.kid];
  if (e?.type === 'elektrik') return ['fuse', null];
  if (e?.type === 'internet') return ['modem', null];
  if (g.mice[0]) return ['mouse', g.mice[0]];
  if (e?.c?.state === 'duel') return ['duel', e.c];
  if (g.canServe()) return ['serve', null];
  if (g.quest?.stat === 'pets' && g.cat && g.cat.cool <= 0) return ['pet', g.cat];
  const broken = s.pcs.find(p => p.fault); if (broken) return ['repair', broken];
  const sleeper = g.customers.find(c => c.need?.k === 'uyku' && c.pc); if (sleeper) return ['wake', sleeper];
  const order = g.waiting().find(c => !g.taken('deliver', c) && (c.need.free || s.stock[c.need.food] > 0)); if (order) return ['deliver', order];
  if (g.phone) return ['phone', null];
  const friend = g.customers.find(c => c.talk && c.pc); if (friend) return ['talk', friend];
  if (g.boxes[0]) return ['box', g.boxes[0]];
  if (g.coins[0]) return ['walk', { x: g.coins[0].x, z: g.coins[0].z }];
  if (g.dirt[0]) return ['clean', g.dirt[0]];
  if (g.cat && g.cat.cool <= 0 && Math.random() < .3) return ['pet', g.cat];
}

// Parayı sırayla makul şeylere harcar
export function shop(g) {
  const s = g.s, D_ = D;
  if (!s.art) g.setArt('x'); if (s.decor.includes('atari') && s.stats.arcade < 300) g.arcadeScore(300); while (g.quest?.done) g.claimQuest();
  const locked = x => x.lvl > s.level, cheap = (list, k) => list.filter(x => !locked(x[1]) && x[1].price < s.money * k).sort((a, b) => a[1].price - b[1].price)[0]?.[0];
  for (let i = 0; i < 40 && s.money > 200; i++) {
    const free = g.freeSlots().length, stage = D.STAGES[s.stage + 1];
    if (!free && stage && !locked(stage) && s.money > stage.price + 200) { g.buyStage(); continue; }
    if (s.pcs.length < 3 + s.level * 1.3 && free && s.money > D.pcCost(s.pcs.length) + 150) { g.buyPC(); continue; }
    const staff = Object.keys(D.STAFF).find(k => !s.staff[k] && !locked(D.STAFF[k]) && D.STAFF[k].hire < s.money - 200); if (staff) { g.hire(staff); continue; }
    const equip = cheap(Object.entries(D.EQUIP).filter(([k]) => !s.equip.includes(k)), .8); if (equip) { g.buyEquip(equip); continue; }
    const infra = cheap(Object.keys(D.INFRA).map(k => [k, D.INFRA[k].tiers[s.infra[k] + 1]]).filter(x => x[1]), .5); if (infra) { g.buyInfra(infra); continue; }
    const look = cheap(Object.keys(D.LOOKS).flatMap(k => Object.entries(D.LOOKS[k].items).filter(([id]) => !s.owned[k].includes(id)).map(([id, x]) => [[k, id], x])), .4); if (look) { g.buyLook(...look); continue; }
    const decor = cheap(Object.entries(D.DECOR).filter(([k]) => !s.decor.includes(k)), .4); if (decor) { g.buyDecor(decor); continue; }
    const pc = [...s.pcs].sort((a, b) => g.avgTier(a) - g.avgTier(b))[0], up = g.bestUpgrade(pc);
    if (up && up.cost < s.money - 150) g.upgrade(pc, up.key, up.tier); else break;
  }
}

// Açılan sohbetlerde rastgele bir seçeneğe basar
export function chat(g) { for (let i = 0; g.dialog && i < 5; i++) { const r = g.answer(Math.random() < .5 ? 0 : 1); r.next?.(); } }

// react: her karardan önceki tepki süresi (sn)
export function playDay(g, react = .9, each) {
  let wait = react, t = 0, idle = 0; const dt = .05;
  while (g.phase !== 'summary' && t < 600) {
    g.update(dt); t += dt; each?.(g, t); chat(g);
    for (const c of g.customers) if (['gaz', 'sure'].includes(c.need?.k) && Math.random() < .02) g.tapNeed(c);
    if (g.ev?.type === 'hacker' && !g.ev.found && Math.random() < .006) g.accuse(g.ev.c);
    if (g.s.hype >= 100 && Math.random() < .02) g.startFever();
    if (g.player.task) continue;
    const c = choose(g); if (!c) { idle += dt; wait = react; continue; }
    if ((wait -= dt) > 0) continue; g.command(...c); wait = react;
  }
  return { t, idle };
}
