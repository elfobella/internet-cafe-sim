import '@fontsource/paytone-one/latin.css'; import '@fontsource/paytone-one/latin-ext.css'; import '@fontsource-variable/rubik/wght.css'; import './style.css';
import { Game, loadState, newState } from './game.js';
import { View } from './view.js';
import { UI, tl } from './ui.js';
import { setupInput } from './input.js';
import { initAudio, music, sfx, suspend, resume, vibe } from './audio.js';
import * as save from './save.js';
import * as D from './data.js';
import { FRIENDS, FEVERS, SEASONS, seasonOf } from './story.js';
import { forecast, nameOf } from './social.js';

const $ = s => document.querySelector(s);
const EV_SFX = { kedi: 'meow', okul: 'crowd', konvoy: 'davul', fare: 'squeak', elektrik: 'power', internet: 'dial', ufo: 'ufo', dayi: 'win', unlu: 'crowd', final: 'crowd' };
const Q = new URLSearchParams(location.search), TEST = import.meta.env.DEV || Q.has('test'), season = () => { const t = TEST && Q.get('sezon'); return t ? (SEASONS[t] ? t : null) : seasonOf(); };
const WHY = { wait: 'Çok bekledi', broken: 'Kalktı gitti' };

async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('400 40px "Paytone One"', 'İŞĞ abc'), document.fonts.load('700 30px "Rubik Variable"', 'İŞĞ abc')]), new Promise(r => setTimeout(r, 2500))]); } catch { /* yedek yazı tipi */ }
  const raw = save.read(), g = new Game(raw ? loadState(raw) : newState()); let v; g.season = season();
  try { v = new View($('#c'), g); } catch (e) { console.error(e); $('#load').innerHTML = '<b>Açılamadı</b><span>Bu cihazda WebGL kapalı ya da desteklenmiyor.</span>'; return; }
  let started = false, dead = false;
  const doSave = () => { if (started && !dead) save.write(g); }, tune = () => music(g.fever > 0 ? 'fever' : g.phase === 'closing' ? 'closing' : 'day', g.s.looks.place, g.feverKind);
  // Yılda bir kez gelen sezon şapkası; yeni oyuncu bunu ikinci gün alır
  const gift = () => { const h = g.s.day > 1 && g.seasonGift(new Date(Date.now() + 15 * 864e5).getFullYear()); if (h) ui.later(() => ui.unbox({ rare: 1, small: SEASONS[g.season].name, icon: 'hat:' + h, title: D.HATS[h].name, text: SEASONS[g.season].hello + ' Bu şapka da sana hediye, Ekip sayfasından tak.' })); };
  const api = {
    save: doSave,
    start() { started = true; ui.show(); ui.hud(); initAudio(g.s.set); tune(); sfx('bell'); doSave(); if (g.season) ui.toast(SEASONS[g.season].hello, 'good', 'hat:' + SEASONS[g.season].hat); gift(); },
    apply() { v.r.shadowMap.enabled = g.s.set.shadows; v.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); doSave(); },
    exportCode: () => save.encode(g),
    importCode(c) { const o = save.decode(c); if (!o) return false; save.write(new Game(loadState(o))); dead = true; location.reload(); return true; },
    reset() { dead = true; save.wipe(); location.reload(); },
  };
  const ui = new UI(g, v, api); setupInput($('#c'), g, v, ui, $('#joy')); if (!g.s.set.shadows) v.r.shadowMap.enabled = false;
  g.mini = (kind, info) => ui.games.open(kind, info);

  const mine = w => w === g.player, on = {
    money(d) { if (d.quiet) return; ui.cash(d.at, d.n); ui.fly(d.at); sfx('cash'); },
    paid(d) { ui.cash(d.c, d.c.total); ui.fly(d.c); sfx('cash'); },
    coin(d) { if (!d.w || d.w === g.robot) return; ui.cash(d.c, d.n, 'cn'); ui.fly(d.c); sfx('coin'); if (mine(d.w)) vibe(6); },
    poor() { ui.toast('Kasada yeterli para yok', 'bad'); },
    combo(d) { if (d.n > 1) ui.combo(d); sfx('combo', d.n); if (d.n > 2) vibe(8); },
    hypeFull() { sfx('hype'); ui.tip('hype'); },
    fever(d) { tune(); sfx('fever'); const F = FEVERS[d.kind]; ui.splash(F.name, `Para ×${d.mul}! ${F.text}`, 'big'); vibe([30, 40, 30, 40, 60]); },
    feverEnd(d) { tune(); if (d.sum) { ui.splash('+' + tl(d.sum), 'Çılgın Saat kazancı'); sfx('win'); } },
    served(d) { sfx('serve'); if (mine(d.w)) vibe(8); }, enter() { sfx('bell'); },
    need(d) { sfx('order'); ui.tip(d.c.need.k); }, cheer(d) { sfx('combo', d.hits * 3); vibe(12); }, extend() { sfx('extend'); }, load(d) { if (mine(d.w)) sfx('pop'); }, food() { sfx('food'); }, orderLost(d) { ui.float(d.c, 'Vazgeçti', 'bad'); },
    giveUp(d) { ui.float(d.c, WHY[d.why] || 'Gitti', 'bad'); sfx('sad'); }, review(d) { if (d.stars === 5) ui.float(d.c, '5 yıldız', 'st'); },
    cleaned(d) { if (d.w === g.robot) return; sfx('clean'); if (mine(d.w)) vibe(6); }, fault() { sfx('fault'); ui.tip('fault'); }, fixed(d) { sfx('fix'); v.scrDirty = true; ui.float(D.DESKS[d.pc.slot], 'Onarıldı', 'st'); },
    level(d) { sfx('level'); vibe([20, 30, 40]); ui.later(() => ui.level(d)); }, goal(d) { ui.splash('Hedef tamam!', `${d.text}, +${tl(d.reward)}`, 'sm'); sfx('win'); }, goalsAll() { ui.toast('Üç hedef de tamam! Sürpriz kutu geldi.', 'good', 'icon:kutu'); }, quest(d) { sfx('level'); ui.splash('Görev tamam!', '+' + tl(d.reward)); },
    toast(d) { ui.toast(d.text, d.bad ? 'bad' : d.good ? 'good' : ''); if (d.bad) sfx('sad'); else if (d.good) sfx('good'); }, say(d) { ui.say(d.c, d.text); },
    met(d) { ui.toast(`Albüme eklendi: ${D.who(d.c.type).name}`, 'good', 'person:' + d.c.type); },
    box(d) { sfx(d.b.sky ? 'whoosh' : 'box'); ui.tip('box'); }, unbox(d) { sfx('unbox'); vibe([15, 40, 25]); ui.later(() => ui.unbox(d)); ui.flush(); },
    event(d) { sfx(EV_SFX[d.type] || 'alarm'); ui.banner(d.icon, d.name, d.text); if (d.type !== 'kedi') vibe([25, 40, 25]); },
    eventEnd(d) { ui.unban(); if (d.type === 'elektrik' || d.type === 'internet') { ui.toast('Düzeldi!', 'good'); sfx('fix'); v.scrDirty = true; } else if (d.won) sfx('win'); },
    dash(d) { if (d.c.special === 'hirsiz') return; ui.banner('person:' + d.c.type, 'Ödemeden kaçıyor!', 'Koş, kapıda yakala.'); sfx('alarm'); }, stolen(d) { ui.banner('person:hirsiz', 'Hırsız kaçıyor!', D.PARTS[d.key].label + ' çantasında. Yakala.'); sfx('alarm'); },
    thiefGone() { ui.toast('Hırsız kaçtı', 'bad'); sfx('sad'); }, dashGone() { ui.toast('Müşteri ödemeden kaçtı', 'bad'); sfx('sad'); }, caught() { ui.unban(); ui.splash('Yakaladın!', '', 'sm'); sfx('win'); vibe(35); },
    found() { ui.splash('Hacker bulundu!', 'Koş, yakala', 'sm'); sfx('win'); }, wrong() { sfx('no'); }, drain(d) { sfx('drain'); if (d.n) ui.float({ x: 1.6, z: -1.7 }, '−' + tl(d.n), 'bad'); }, slipper() { sfx('slap'); vibe(40); },
    alien(d) { sfx('ufo'); ui.later(() => ui.unbox({ rare: 2, icon: 'person:uzayli', title: 'Uzay teknolojisi', text: `No ${g.s.pcs.indexOf(d.pc) + 1}: ${d.up.map(k => D.PARTS[k].label).join(' ve ')} bir kademe yükseldi. Bir de astronot kaskı bıraktı.` })); },
    duel(d) { ui.splash(d.won ? 'KAZANDIN!' : 'Yenildin', d.won ? 'Bahis senin' : 'Bir dahaki sefere'); sfx(d.won ? 'win' : 'sad'); }, arcade() { ui.arcade(); }, hidden(d) { sfx('whoosh'); ui.float(d.c, 'Saklandı', 'st'); },
    friend(d) { sfx('friend'); ui.toast(`${nameOf(d.c)} geldi`, 'good', 'person:' + d.c.who); }, hello() { sfx('extend'); }, talk() { sfx('talk'); vibe([15, 30, 15]); ui.tip('talk'); }, dialog(d) { sfx('open'); ui.later(() => ui.dialog(d)); ui.flush(); },
    ring(d) { sfx('ring'); vibe([60, 50, 60]); if (d.n === 1) ui.tip('phone'); }, missed() { ui.toast('Telefon sustu, arayan vazgeçti'); }, card() { const l = forecast(g); if (l.length) ui.toast('Kürede görünen: ' + l.map(p => p.name.replace(/!$/, '')).join(', '), 'good', 'gift:melike'); },
    pet() { sfx('purr'); vibe([10, 30, 10, 30, 10]); }, gift(d) { sfx('meow'); ui.float(d.c, 'Hediye!', 'st'); }, keycat() { sfx('meow'); }, mouse(d) { sfx('squeak'); ui.toast(`${d.by === 'cat' ? 'Kedi fareyi yakaladı' : 'Fareyi yakaladın'}${d.pc ? `, No ${g.s.pcs.indexOf(d.pc) + 1} yeni mouse kazandı` : ''}`, 'good', 'icon:fare'); },
    set(d) { ui.splash(`${D.TIER_NAMES[d.tier]} set!`, `Masa ücreti %${Math.round(D.SET_BONUS[d.tier] * 100)} arttı`); sfx('win'); }, look(d) { if (d.kind === 'place') tune(); }, hat(d) { if (D.HATS[d.id].how) ui.toast(`Yeni şapka: ${D.HATS[d.id].name}`, 'good', 'hat:' + d.id); },
    day(d) { tune(); v.scrDirty = true; const S = season(); if (S !== g.season) { g.season = S; v.buildShell(); } gift(); if (d.rain) ui.toast(g.s.looks.place === 'kis' ? 'Kar yağıyor, içeri çamur taşınacak.' : 'Yağmur var, içeri çamur taşınacak.'); }, closing() { tune(); ui.toast('Saat 23, kapı kapandı. Son hesapları al.'); sfx('bell'); },
    summary(d) { ui.hud(); ui.wait.length = 0; ui.summary(d); setTimeout(() => sfx('stamp'), 420); if (d.grade === 'S' || d.grade === 'A') setTimeout(() => sfx('win'), 700); doSave(); },
  };
  v.boom = () => sfx('boom'); g.on = (t, d) => { v.on(t, d); on[t]?.(d || {}); };

  // Simgeler önceden çizilir ki sayfalar takılmadan açılsın
  const P = (o, k) => Object.keys(o).map(x => k + ':' + x), soon = ['icon:coin', 'cat', 'person:player', ...P(D.FOOD, 'food'), ...Object.values(D.CARDS).map(c => c.icon), ...Object.values(D.EVENTS).map(e => e.icon), 'icon:simsek', 'icon:kupa', 'infra:net', 'icon:telefon', 'icon:radyo', 'icon:yildiz', 'icon:palet', ...P(FRIENDS, 'person'), 'person:murat'], rest = [...D.PART_KEYS.flatMap(k => [0, 1, 2, 3, 4].map(i => `${k}:${i}`)), ...P(D.CUSTOMERS, 'person'), ...P(D.GUESTS, 'person'), ...P(D.STAFF, 'person'), ...P(D.SKILLS, 'skill'), ...P(D.EQUIP, 'equip'), ...P(D.DECOR, 'decor'), ...P(D.INFRA, 'infra'), ...['floor', 'wall', 'desk', 'light', 'place'].flatMap(k => P(D.LOOKS[k].items, k)), ...P(D.HATS, 'hat'), ...P(D.RIDES, 'ride'), ...P(FRIENDS, 'gift')];
  v.thumbs.warm([...soon, ...rest]);

  let last = performance.now(), slow = 0, acc = 0, saveT = 0, hudT = 0, n = 0;
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.max(0, (now - last) / 1000); last = now; n++; if (dt > .25) dt = .016;
    const sim = started && !ui.paused ? dt * g.s.set.speed : 0; let ran = 0;
    if (sim) { acc = Math.min(acc + sim, .3); while (acc > 0 && !ui.paused) { const s = Math.min(acc, .05); g.update(s); acc -= s; ran += s; } }
    if (!v.lo && (!started || n % 5 === 0)) v.thumbs.tick();
    if (!ui.games.on || n % 8 === 0) v.render(dt, ran); // mini oyun açıkken arkadaki sahne neredeyse durur
    if ((hudT -= dt) <= 0) { hudT = .12; if (started) ui.hud(); } if (started) ui.world(sim ? dt : 0);
    if (sim && (saveT += dt) > 8) { saveT = 0; doSave(); }
    // Kare hızı düşükse önce çözünürlük, sonra gölge azalır
    if (ui.games.on || !started) return; slow = slow * .96 + (dt > .026 ? .04 : 0); if (slow < .7) return; slow = .2;
    if (v.dpr > 1) { v.dpr = Math.max(1, v.dpr - .25); v.resize(); } else if (g.s.set.shadows) { g.s.set.shadows = false; api.apply(); } else if (v.dpr > .8) { v.dpr = .8; v.resize(); }
  }
  addEventListener('resize', () => { v.resize(); if (ui.tab) ui.draw(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { doSave(); suspend(); } else { last = performance.now(); resume(); } });
  addEventListener('pagehide', doSave); $('#c').addEventListener('webglcontextlost', e => { e.preventDefault(); doSave(); }); $('#c').addEventListener('webglcontextrestored', () => location.reload());
  ui.intro(!raw); requestAnimationFrame(frame); $('#load').classList.add('off');
  if (TEST) window.__ = { g, v, ui, api, D };
  if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor && window.top === window) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot();
