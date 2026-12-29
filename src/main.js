import '@fontsource/paytone-one/latin.css'; import '@fontsource/paytone-one/latin-ext.css'; import '@fontsource-variable/rubik/wght.css'; import './style.css';
import { Game, loadState, newState } from './game.js';
import { View } from './view.js';
import { UI, tl } from './ui.js';
import { setupInput } from './input.js';
import { initAudio, sfx, suspend, resume } from './audio.js';
import * as save from './save.js';
import { PARTS, CUSTOMERS } from './data.js';

const $ = s => document.querySelector(s);
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load('400 40px "Paytone One"', 'İŞĞ abc'), document.fonts.load('700 30px "Rubik Variable"', 'İŞĞ abc')]), new Promise(r => setTimeout(r, 2500))]); } catch { /* yedek yazı tipi */ }
  const raw = save.read(), g = new Game(raw ? loadState(raw) : newState()); let v;
  try { v = new View($('#c'), g); } catch (e) { console.error(e); $('#load').innerHTML = '<b>Açılamadı</b><span>Bu cihazda WebGL kapalı ya da desteklenmiyor.</span>'; return; }
  let started = false, dead = false;
  const doSave = () => { if (started && !dead) save.write(g); };
  const api = {
    save: doSave,
    start() { started = true; ui.show(); ui.hud(); initAudio(g.s.set); doSave(); },
    apply() { v.r.shadowMap.enabled = g.s.set.shadows; v.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); doSave(); },
    exportCode: () => save.encode(g),
    importCode(c) { const o = save.decode(c); if (!o) return false; save.write(new Game(loadState(o))); dead = true; location.reload(); return true; },
    reset() { dead = true; save.wipe(); location.reload(); },
  };
  const ui = new UI(g, v, api); setupInput($('#c'), g, v, ui, $('#joy')); if (!g.s.set.shadows) v.r.shadowMap.enabled = false;

  g.on = (t, d) => {
    switch (t) {
      case 'money': if (d.at) ui.float(d.at, '+' + tl(d.n)); if (d.n) sfx('cash'); break;
      case 'poor': ui.toast('Kasada yeterli para yok', 'bad'); break;
      case 'served': v.hop(d.c.id); break;
      case 'paid': ui.float(d.c, '+' + tl(d.c.total)); break;
      case 'enter': sfx('bell'); break;
      case 'order': sfx('order'); break;
      case 'cleaned': sfx('clean'); ui.float(d.d, 'Temiz', 'st'); break;
      case 'fault': sfx('fault'); break;
      case 'fixed': sfx('fix'); v.scrDirty = true; ui.float({ x: g.player.x, z: g.player.z }, 'Onarıldı', 'st'); break;
      case 'pcs': v.buildPCs(); break;
      case 'look': if (d.kind === 'desk') v.buildPCs(); if (['floor', 'wall', 'light', 'decor', 'infra'].includes(d.kind)) v.buildShell(); if (['light', 'decor', 'infra', 'equip'].includes(d.kind)) v.buildDecor(); break;
      case 'stage': v.rebuildAll(); break;
      case 'level': sfx('level'); ui.toast(`Seviye ${d.level}! Yeni parçalar açılmış olabilir.`, 'good'); if (d.level === 6) v.buildDecor(); v.hop(g.player.id); break;
      case 'quest': sfx('level'); break;
      case 'toast': ui.toast(d.text, d.bad ? 'bad' : d.good ? 'good' : ''); if (d.bad) sfx('sad'); break;
      case 'review': if (d.c && Math.random() < .55) setTimeout(() => ui.float(d.c, d.stars + ' yıldız', d.stars < 3 ? 'bad' : 'st'), 700); if (d.stars < 3) sfx('sad'); break;
      case 'event': sfx('alarm'); ui.banner(d.name, d.text); break;
      case 'eventEnd': $('#banner').hidden = true; if (d.type === 'elektrik' || d.type === 'internet') { ui.toast('Düzeldi', 'good'); sfx('fix'); } break;
      case 'dash': if (d.c.special !== 'hirsiz') { ui.banner('Hesabı ödemeden kaçıyor', 'Üstüne dokun ve kapıda yakala.'); sfx('alarm'); } break;
      case 'stolen': ui.banner('Hırsız kaçıyor', PARTS[d.key].label + ' çantasında. Yakala.'); sfx('alarm'); break;
      case 'thiefGone': case 'dashGone': ui.toast(t === 'thiefGone' ? 'Hırsız kaçtı' : 'Müşteri ödemeden kaçtı', 'bad'); sfx('sad'); break;
      case 'caught': $('#banner').hidden = true; ui.toast('Yakaladın', 'good'); break;
      case 'orderLost': ui.float(d.c, 'Vazgeçti', 'bad'); break;
      case 'day': ui.toast(d.rain ? `Gün ${g.s.day}. Yağmurlu, içeri çamur taşınacak.` : `Gün ${g.s.day}. Dükkân açık.`); v.scrDirty = true; break;
      case 'summary': ui.hud(); ui.summary(d); sfx('level'); doSave(); break;
    }
  };

  let last = performance.now(), slow = 0, acc = 0, saveT = 0, hudT = 0, running = true;
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame); let dt = Math.max(0, (now - last) / 1000); last = now; if (dt > .25) dt = .016;
    const sim = started && !ui.paused ? dt * g.s.set.speed : 0;
    if (sim) { acc = Math.min(acc + sim, .3); while (acc > 0) { const s = Math.min(acc, .05); g.update(s); acc -= s; } }
    else if (!started) { /* açılış penceresi: sahne durur */ }
    v.render(dt, dt); if ((hudT -= dt) <= 0) { hudT = .12; if (started) ui.hud(); } if (started) ui.world();
    if (sim && (saveT += dt) > 8) { saveT = 0; doSave(); }
    // Kare hızı düşükse çözünürlüğü kademeli azalt
    slow = slow * .97 + (dt > .027 ? .03 : 0); if (slow > .7 && v.dpr > 1) { v.dpr = Math.max(1, v.dpr - .25); v.resize(); slow = 0; } else if (slow > .85 && v.r.shadowMap.enabled && g.s.set.shadows && v.dpr <= 1) { g.s.set.shadows = false; api.apply(); slow = 0; }
  }
  addEventListener('resize', () => { v.resize(); if (ui.tab) ui.draw(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { doSave(); suspend(); } else { last = performance.now(); resume(); } });
  addEventListener('pagehide', doSave); $('#c').addEventListener('webglcontextlost', e => { e.preventDefault(); doSave(); }); $('#c').addEventListener('webglcontextrestored', () => location.reload());
  ui.intro(!raw); requestAnimationFrame(frame); $('#load').classList.add('off');
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('test')) window.__ = { g, v, ui, api };
  if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor && window.top === window) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot();
