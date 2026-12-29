// Dokunuş: tek parmak sürükle = yürü, tek dokunuş = iş yap, iki parmak = yakınlaştır/döndür
import { DESKS } from './data.js';
import { sfx } from './audio.js';

export function setupInput(canvas, g, v, ui, joyEl) {
  const P = new Map(); let start = null, two = null; const knob = joyEl.firstElementChild, R = 50;
  const setJoy = (dx, dy) => { const m = Math.hypot(dx, dy); if (m < 8) { g.joy = null; return; } const k = Math.min(1, m / R), a = v.rig.yaw, x = dx / m, y = dy / m; g.joy = { x: x * Math.cos(a) + y * Math.sin(a), z: -x * Math.sin(a) + y * Math.cos(a), m: Math.max(.45, k) }; knob.style.transform = `translate(${x * k * 34}px,${y * k * 34}px)`; };
  const end = () => { g.joy = null; joyEl.hidden = true; start = null; };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture?.(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ui.tab) { start = { close: 1, x: e.clientX, y: e.clientY }; return; }
    if (P.size === 1) start = { x: e.clientX, y: e.clientY, t: performance.now(), rot: e.button === 2 || e.shiftKey }; else if (P.size === 2) { end(); two = null; }
  });
  canvas.addEventListener('pointermove', e => {
    const p = P.get(e.pointerId); if (!p) return; const px = p.x; p.x = e.clientX; p.y = e.clientY; if (ui.tab) return;
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), w = Math.atan2(b.y - a.y, b.x - a.x); if (two) { v.zoom(two.d / d); let r = w - two.w; r = Math.atan2(Math.sin(r), Math.cos(r)); v.rotate(r); } two = { d, w }; return; }
    if (!start) return; if (start.rot) { v.rotate((px - e.clientX) * .006); return; }
    const dx = e.clientX - start.x, dy = e.clientY - start.y; if (!start.joy && Math.hypot(dx, dy) > 12) { start.joy = 1; joyEl.hidden = false; joyEl.style.left = start.x + 'px'; joyEl.style.top = start.y + 'px'; } if (start.joy) setJoy(dx, dy);
  });
  const up = e => { if (!P.delete(e.pointerId)) return; two = null; const s = start; if (s?.close) { if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 14) ui.close(); start = null; return; } const tap = s && !s.joy && !s.rot && P.size === 0 && e.type === 'pointerup'; if (P.size === 0) end(); if (tap) pick(e.clientX, e.clientY); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault()); canvas.addEventListener('wheel', e => { e.preventDefault(); v.zoom(e.deltaY > 0 ? 1.1 : .9); }, { passive: false });
  // Klavye (masaüstünde denemek için)
  const K = new Set(), key = () => { const x = (K.has('KeyD') || K.has('ArrowRight')) - (K.has('KeyA') || K.has('ArrowLeft')), y = (K.has('KeyS') || K.has('ArrowDown')) - (K.has('KeyW') || K.has('ArrowUp')); if (x || y) { const m = Math.hypot(x, y), a = v.rig.yaw; g.joy = { x: (x * Math.cos(a) + y * Math.sin(a)) / m, z: (-x * Math.sin(a) + y * Math.cos(a)) / m, m: 1 }; } else g.joy = null; };
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || ui.paused) return; if (/^(Key[WASD]|Arrow)/.test(e.code)) { K.add(e.code); key(); } if (e.code === 'KeyQ') v.rotate(-.2); if (e.code === 'KeyE') v.rotate(.2); }); addEventListener('keyup', e => { if (K.delete(e.code)) key(); }); addEventListener('blur', () => { K.clear(); P.clear(); end(); });

  // Ekranda parmağa en yakın hedef: küçük nesnelerde de kolay dokunulsun
  function pick(x, y) {
    let best = null, bs = 1; const add = (wx, wy, wz, r, fn) => { const p = v.project(wx, wy, wz); if (!p.ok) return; const d = Math.hypot(p.x - x, p.y - y) / r; if (d < bs) { bs = d; best = fn; } }; const z = Math.max(1, 13 / v.rig.dist);
    const go = (t, o) => () => { if (g.command(t, o)) sfx('tap'); };
    for (const d of g.dirt) d.kind === 'desk' ? add(d.x, .75, d.z + .25, 30 * z, go('clean', d)) : add(d.x, 0, d.z, 36 * z, go('clean', d));
    for (const c of g.customers) { if (c.state === 'dash' || c.special === 'hirsiz') add(c.x, .9, c.z, 60, go('catch', c)); else if (c.state === 'queue') add(c.x, .9, c.z, 40 * z, go('serve', null)); }
    add(1.6, 1.1, -1.7, 40 * z, () => { if (!g.command('serve', null)) g.command('walk', { x: 2.45, z: -1.6 }); });
    g.s.pcs.forEach((p, i) => { const d = DESKS[p.slot]; add(d.x, .9, d.z, 44 * z, () => { if (p.fault && !g.taken('repair', p)) return go('repair', p)(); sfx('tap'); ui.open('pc', i); }); });
    for (const d of g.freeSlots()) add(d.x, .1, d.z + .3, 38 * z, () => { ui.open('pc'); ui.toast('Boş yer. Üstteki sarı “Yeni” düğmesiyle bilgisayar kur.'); });
    if (g.eventActive === 'elektrik') add(3.9, 1.5, -3.75, 60, go('fuse', null)); if (g.eventActive === 'internet') add(3.8, 1.5, -3.2, 60, go('modem', null));
    if (best) return best(); const f = v.floorAt(x, y); if (f && f.z < 3 && g.nav.free(f.x, f.z)) g.command('walk', f);
  }
}
