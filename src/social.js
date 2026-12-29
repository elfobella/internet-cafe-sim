// Müdavimler, telefon ve seçimlerin sonuçları. Metinler story.js içinde.
import * as D from './data.js';
import { FRIENDS, CALLS, QUIZ } from './story.js';
import { pick, rnd, shuffle, clamp, DOOR } from './util.js';

const NAME = { elif: 'Elif', murat: 'Murat', nine: 'Bir nine', gizli: 'Sıradan bir müşteri' }, RING_T = 17, RADIO = 3;
export const bond = (s, id) => clamp(s.friends[id]?.ch | 0, 0, FRIENDS[id].ch.length);
export const perk = (s, id) => bond(s, id) >= FRIENDS[id].ch.length;
export const fill = (s, t) => t.replace(/\{(\w+)\}/g, (_, k) => s.story[k] || 'Oyun');
export const nameOf = c => NAME[c.who] || FRIENDS[c.friend]?.name || D.who(c.type).name;

// Günün sohbetleri ve telefonları, olayların arasındaki boşluklara yerleşir
export function planSocial(g, plan) {
  const s = g.s, day = s.day, free = (a, b) => { let h; for (let i = 0; i < 14; i++) { h = rnd(a, b); if (!plan.some(p => Math.abs(p.hour - h) < 1)) break; } return h; };
  const open = Object.keys(FRIENDS).filter(k => FRIENDS[k].from <= day && !perk(s, k)).slice(0, day < 3 ? 1 : 2), old = shuffle(Object.keys(FRIENDS).filter(k => perk(s, k)));
  if (open.length < 2 && old.length && (open.length === 0 || Math.random() < .6)) open.push(old[0]);
  open.forEach((who, i) => plan.push({ type: 'dost', who, hour: i ? free(16, 20.5) : free(11.2, 14.5) }));
  if (day === 1) plan.push({ type: 'telefon', hour: 17.2 }); else for (let i = day > 3 ? 2 : 1; i--;) plan.push({ type: 'telefon', hour: free(i ? 11.2 : 15, i ? 15 : 21.5) });
  return plan.sort((a, b) => a.hour - b.hour);
}

// ---------- müdavimler ----------
export function visit(g, id) {
  const F = FRIENDS[id]; if (!F || g.lineup.length > 4) return false; const ch = F.ch[bond(g.s, id)], c = g.spawn(F.base, { friend: id, who: ch?.who || F.look || id, speed: 2.8, needT: 1e9 });
  if (ch?.with) g.spawn(F.base, { who: ch.with, speed: 2.8 }); g.emit('friend', { c, done: !ch }); return true;
}
// Masaya oturunca anlatacağı varsa baloncuk açar, hikâyesi bittiyse selam verip bahşiş bırakır
export function stepFriend(g, c, dt) {
  if (c.talk == null && c.playedH > .12) {
    if (perk(g.s, c.friend)) { c.talk = false; c.needT = 4; g.say(c, null, 1, pick(FRIENDS[c.friend].bye)); g.dropCoins(c.x, c.z + .75, 20 + g.s.level * 12, 4); g.addHype(8); g.emit('hello', { c }); }
    else { c.talk = true; c.talkT = 0; g.emit('talk', { c }); }
  }
  if (c.talk && (c.talkT += dt) > 45) { c.talk = false; c.needT = 3; }
}
export function talkTo(g, c) {
  const s = g.s, id = c.friend, n = bond(s, id), ch = FRIENDS[id].ch[n]; if (!ch) return; c.talk = false; c.needT = 4;
  open(g, { kind: 'dost', id, c, n, who: c.who, who2: ch.with, name: nameOf(c), say: fill(s, ch.say), a: fill(s, ch.a[0]), b: fill(s, ch.b[0]) });
}

// ---------- telefon ----------
export function ring(g, id) {
  const s = g.s; if (g.phone || g.fever > 0 || g.dialog) return false;
  const l = shuffle([...Object.keys(CALLS), 'radyo']).filter(k => (k === 'radyo' ? 2 : CALLS[k].day || 1) <= s.day).sort((a, b) => (s.calls[a] || 0) - (s.calls[b] || 0));
  g.phone = { id: id || (s.day === 1 ? 'pizza' : l[0]), t: 0, n: 0 }; return true;
}
export function stepPhone(g, dt) {
  const p = g.phone; if (!p) return; if (p.t >= p.n * 2.3) { p.n++; g.emit('ring', { n: p.n }); } p.t += dt;
  if (p.t > RING_T && g.player.task?.type !== 'phone') { g.phone = null; g.emit('missed'); }
}
export const ringLeft = p => clamp(1 - p.t / RING_T, 0, 1);
export function pickUp(g) {
  const p = g.phone, s = g.s; if (!p) return; g.phone = null; s.calls[p.id] = (s.calls[p.id] || 0) + 1; g.bump('calls');
  if (p.id === 'radyo') return radio(g, shuffle(QUIZ).slice(0, RADIO), 0);
  const C = CALLS[p.id]; open(g, { kind: 'telefon', id: p.id, who: C.who, name: C.name, say: C.say, a: C.a[0], b: C.b[0] });
}
const radio = (g, qs, n) => open(g, { kind: 'radyo', qs, n, who: 'yayinci', name: `Radyo, soru ${n + 1}/${RADIO}`, say: (n ? '' : 'Canlı yayındasın! Üç soru, üçünde de ödül büyüyor. ') + qs[n][0], a: qs[n][1], b: qs[n][2] });

// ---------- seçimler ----------
function open(g, d) { g.dialog = d; g.emit('dialog', d); return d; }
// i: 0 = üstteki, 1 = alttaki düğme. Sonuç: { text, got: [[simge, yazı]], next, gift, mini }
export function answer(g, i) {
  const d = g.dialog, s = g.s; if (!d) return null; g.dialog = null; const at = d.c || g.player;
  if (d.kind === 'radyo') {
    const ok = d.qs[d.n][3] === i, n = d.n + (ok ? 1 : 0), prize = [0, 1.5, 4, 9][n]; if (ok && n < RADIO) return { good: true, text: 'Doğru! Sıradaki soru geliyor.', got: [], next: () => radio(g, d.qs, n) };
    const right = d.qs[d.n][1 + d.qs[d.n][3]]; return { good: ok, text: ok ? 'Üçte üç! Stüdyo ayakta alkışlıyor.' : `Olmadı, doğrusu “${right}” idi.${n ? ' Bildiklerinin ödülü yine de senin.' : ' Spiker çay sözü aldı, teselli oldu.'}`, got: apply(g, { m: prize || .5, h: n * 14, box: n === RADIO }, at) };
  }
  const o = d.kind === 'dost' ? FRIENDS[d.id].ch[d.n][i ? 'b' : 'a'] : CALLS[d.id][i ? 'b' : 'a']; let [, text, fx, key] = o;
  if (fx.luck) [text, fx] = Math.random() < fx.luck[0] ? fx.luck[1] : fx.luck[2];
  const r = { good: true }; if (d.kind === 'dost') {
    const ch = FRIENDS[d.id].ch[d.n]; if (ch.key) s.story[ch.key] = key; s.friends[d.id] = { ch: d.n + 1, day: s.day }; g.bump('talks'); g.xp(12 + d.n * 6); d.c.mood += 25; if (perk(s, d.id)) { r.gift = d.id; g.refreshPrice(); g.emit('perk', { id: d.id }); }
  }
  if (fx.mini && !(g.mini && s.set.mini)) fx = { m: 3 }; r.mini = fx.mini; r.text = fill(s, text); r.got = apply(g, fx, at); return r;
}
export const cash = (g, m) => Math.round(Math.abs(m) * (22 + g.s.level * 14) / 5) * 5;
export function apply(g, fx, at) {
  const s = g.s, got = [], lira = n => '₺' + n.toLocaleString('tr-TR');
  if (fx.m > 0) got.push(['icon:coin', '+' + lira(g.gain(cash(g, fx.m), 'sohbet', at, 1))]);
  if (fx.m < 0) { const n = Math.min(cash(g, fx.m), Math.max(0, s.money)); s.money -= n; g.today.sohbet = (g.today.sohbet || 0) - n; if (n) got.push(['icon:coin', '−' + lira(n)]); }
  if (fx.h) { const was = s.hype; g.addHype(fx.h); const n = Math.round(s.hype - was); if (n > 0) got.push(['icon:disko', 'Coşku +' + n]); }
  if (fx.r) { s.rep = clamp(s.rep + fx.r, .5, 5); got.push(['icon:yildiz', 'Ün +' + String(fx.r).replace('.', ',')]); }
  if (fx.calm) { for (const c of g.customers) if (c.state === 'queue') c.waited = 0; got.push(['decor:bitki', 'Sıra sakinleşti']); }
  if (fx.stock) { for (const f of Object.keys(D.FOOD)) if (s.equip.includes(D.FOOD[f].equip)) s.stock[f] = (s.stock[f] || 0) + fx.stock; got.push(['icon:kasa', `Her üründen ${fx.stock}`]); }
  if (fx.box) { g.addBox(DOOR.x + 1.2, -1.2); got.push(['icon:kutu', 'Sürpriz kutu']); }
  if (fx.cust) { for (let i = 0; i < fx.cust[1]; i++) g.spawn(fx.cust[0]); got.push(['person:' + fx.cust[0], `${fx.cust[1]} müşteri`]); }
  if (fx.ev) { s.plan.unshift({ type: fx.ev, hour: s.hour }); got.push([D.EVENTS[fx.ev].icon, D.EVENTS[fx.ev].name.replace(/!$/, '')]); }
  return got;
}
// Melike Teyze'nin küresi: bugünün olayları
export const forecast = g => (perk(g.s, 'melike') ? g.s.plan.filter(p => D.EVENTS[p.type]).map(p => ({ hour: p.hour, ...D.EVENTS[p.type] })) : []);
