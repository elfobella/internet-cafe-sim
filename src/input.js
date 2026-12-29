// Dokunuş: tek parmak sürükle = koş, tek dokunuş = iş yap, iki parmak = yakınlaştır/döndür
import { DESKS } from './data.js';
import { sfx, vibe } from './audio.js';
import { FUSE, MODEM, PHONE, own } from './util.js';

export function setupInput(canvas, g, v, ui, joyEl) {
  const P = new Map(); let start = null, two = null; const knob = joyEl.firstElementChild, R = 46;
  const setJoy = (dx, dy) => { const m = Math.hypot(dx, dy); if (m < 7) { g.joy = null; return; } const k = Math.min(1, m / R), a = v.rig.yaw, x = dx / m, y = dy / m; g.joy = { x: x * Math.cos(a) + y * Math.sin(a), z: -x * Math.sin(a) + y * Math.cos(a), m: Math.max(.55, k) }; knob.style.transform = `translate(${x * k * 34}px,${y * k * 34}px)`; };
  const end = () => { g.joy = null; joyEl.hidden = true; start = null; }; own(canvas);
  // bub: parmağın indiği baloncuk. Baloncuk dünyayla kayar; hedef, parmak kalkarken altında ne olduğu değil, inerken neye basıldığıdır.
  const down = (e, bub) => {
    try { canvas.setPointerCapture?.(e.pointerId); } catch { } P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ui.tab) { start = { close: 1, x: e.clientX, y: e.clientY }; return; }
    if (P.size === 1) start = { x: e.clientX, y: e.clientY, t: performance.now(), rot: e.button === 2 || e.shiftKey, bub }; else if (P.size === 2) { end(); two = null; }
  };
  canvas.addEventListener('pointerdown', e => down(e)); ui.grab = down;
  addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return; const px = p.x; p.x = e.clientX; p.y = e.clientY; if (ui.tab) return;
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), w = Math.atan2(b.y - a.y, b.x - a.x); if (two) { v.zoom(two.d / d); let r = w - two.w; r = Math.atan2(Math.sin(r), Math.cos(r)); v.rotate(r); } two = { d, w }; return; }
    if (!start) return; if (start.rot) { v.rotate((px - e.clientX) * .006); return; }
    const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!start.joy && Math.hypot(dx, dy) > (performance.now() - start.t < 130 ? 22 : 11)) { // çabuk dokunurken azıcık kayan parmak koşu sayılmasın
      start.joy = 1; joyEl.hidden = false; joyEl.style.left = start.x + 'px'; joyEl.style.top = start.y + 'px'; }
    if (start.joy) { const m = Math.hypot(dx, dy); if (m > 84) { start.x += dx * (1 - 84 / m); start.y += dy * (1 - 84 / m); joyEl.style.left = start.x + 'px'; joyEl.style.top = start.y + 'px'; } setJoy(e.clientX - start.x, e.clientY - start.y); } // parmak uzaklaşırsa kol peşinden gelir
  });
  const up = e => { if (!P.delete(e.pointerId)) return; two = null; const s = start; if (s?.close) { if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 14) ui.close(); start = null; return; } const tap = s && !s.joy && !s.rot && P.size === 0 && e.type === 'pointerup'; if (P.size === 0) end(); if (tap) s.bub ? s.bub.cmd?.() : pick(s.x, s.y); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault()); canvas.addEventListener('wheel', e => { e.preventDefault(); v.zoom(e.deltaY > 0 ? 1.1 : .9); }, { passive: false });
  // Klavye (bilgisayarda oynayanlar için)
  const K = new Set(), key = () => { const x = (K.has('KeyD') || K.has('ArrowRight')) - (K.has('KeyA') || K.has('ArrowLeft')), y = (K.has('KeyS') || K.has('ArrowDown')) - (K.has('KeyW') || K.has('ArrowUp')); if (x || y) { const m = Math.hypot(x, y), a = v.rig.yaw; g.joy = { x: (x * Math.cos(a) + y * Math.sin(a)) / m, z: (-x * Math.sin(a) + y * Math.cos(a)) / m, m: 1 }; } else g.joy = null; };
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || ui.paused) return; if (/^(Key[WASD]|Arrow)/.test(e.code)) { K.add(e.code); key(); } if (e.code === 'KeyQ') v.rotate(-.2); if (e.code === 'KeyE') v.rotate(.2); if (e.code === 'Space') { e.preventDefault(); g.startFever(); } });
  addEventListener('keyup', e => { if (K.delete(e.code)) key(); }); addEventListener('blur', () => { K.clear(); P.clear(); end(); });
  setInterval(() => { if (ui.paused && (g.joy || K.size)) { K.clear(); P.clear(); end(); } }, 150); // pencere açılınca kol bırakılır

  // Ekranda parmağa en yakın hedef: küçük nesnelere de kolay dokunulsun
  function pick(x, y) {
    let best = null, bs = 1; const z = Math.max(1, 15 / v.rig.dist), E = g.ev;
    const add = (wx, wy, wz, r, fn) => { const p = v.project(wx, wy, wz); if (!p.ok) return; const d = Math.hypot(p.x - x, p.y - y) / r; if (d < bs) { bs = d; best = fn; } };
    const go = (t, o) => () => { if (g.command(t, o)) { sfx('tap'); vibe(8); } };
    for (const d of g.dirt) d.kind === 'desk' ? add(d.x, .75, d.z + .25, 28 * z, go('clean', d)) : add(d.x, 0, d.z, 34 * z, go('clean', d));
    for (const b of g.boxes) add(b.x, .3, b.z, 46 * z, go('box', b)); for (const m of g.mice) add(m.x, .1, m.z, 58, go('mouse', m));
    if (g.cat && g.cat.cool <= 0) add(g.cat.x, .3 + (g.cat.y || 0), g.cat.z, 34 * z, go('pet', g.cat));
    for (const c of g.customers) {
      const at = (r, fn) => add(c.x, .95, c.z, r, fn);
      if (c.state === 'dash' || (c.special === 'hirsiz' && c.state !== 'leave') || (c.hack && E?.found)) at(62, go('catch', c));
      else if (c.state === 'queue') at(40 * z, go('serve', null)); else if (c.state === 'duel') at(56, go('duel', c)); else if (c.special === 'anne' && c.state === 'search') at(54, go('tell', c));
      else if (c.state === 'play' && E?.type === 'hacker' && !E.found) at(46 * z, () => { if (!g.accuse(c)) sfx('no'); });
      else if (c.mom && !c.hidden && c.pc) at(50 * z, go('hide', c)); else if (c.talk) at(56 * z, go('talk', c));
      else if (c.need && c.state === 'play') at(44 * z, c.need.k === 'order' ? go('deliver', c) : c.need.k === 'uyku' ? go('wake', c) : () => g.tapNeed(c));
    }
    add(1.6, 1.1, -1.7, 40 * z, () => { if (!g.command('serve', null)) g.command('walk', { x: 2.45, z: -1.6 }); });
    g.s.pcs.forEach((p, i) => { const d = DESKS[p.slot]; add(d.x, .9, d.z, 42 * z, () => { if (p.fault && !g.taken('repair', p)) return go('repair', p)(); const u = g.userOf(p); if (E?.type === 'hacker' && !E.found && u) return g.accuse(u); sfx('tap'); ui.open('pc', i); }); });
    for (const d of g.freeSlots()) add(d.x, .1, d.z + .3, 36 * z, () => { ui.open('pc'); ui.toast('Boş yer. Üstteki sarı “Yeni” düğmesiyle bilgisayar kur.'); });
    if (g.s.decor.includes('atari')) add(g.atariSpot.x - .8, 1, g.atariSpot.z, 46 * z, go('atari', null));
    if (g.phone) add(PHONE.x, 1.2, PHONE.z, 62, go('phone', null)); if (v.wLeft.full.visible) { const f = v.extras.frame; add(f.x, f.y, f.z, 40 * z, () => { sfx('tap'); ui.paint.open(); }); }
    if (E?.type === 'elektrik') add(FUSE.x + .5, 1.5, FUSE.z - .2, 60, go('fuse', null)); if (E?.type === 'internet') add(MODEM.x + .4, 1.5, MODEM.z - .3, 60, go('modem', null));
    for (const b of ui.bub.values()) if (b.style.display !== 'none') { const d = Math.hypot(b.cx - x, b.cy - y) / 46; if (d < bs) { bs = d; best = () => b.cmd?.(); } } // baloncuğun kıyısına basmak da sayılır
    if (best) return best(); const f = v.floorAt(x, y); if (f && f.z < 3 && g.nav.free(f.x, f.z)) g.command('walk', f);
  }
}
