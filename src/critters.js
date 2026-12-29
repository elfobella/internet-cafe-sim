// Dükkânın hayvanları ve robotu: kedi Enter, fareler, robot süpürge
import { DESKS, STAGES, X_MAX } from './data.js';
import { rnd, pick, dist, DOOR } from './util.js';

let cid = 1e6;
const freeSpot = g => {
  const s = STAGES[g.s.stage];
  for (let i = 0; i < 30; i++) { const x = rnd(s.xMin + .6, X_MAX - 1), z = rnd(s.zMin + .6, -.7); if (g.nav.free(x, z)) return { x, z }; }
  return { x: -.2, z: -3.2 };
};

// ---------- kedi ----------
export const makeCat = (atDoor) => ({ id: cid++, cat: true, x: atDoor ? DOOR.x : -.2, z: atDoor ? 2.2 : -3, y: 0, ry: 0, mode: 'sit', t: 1, cool: 0, anim: 'sit', path: null, speed: 2 });

function next(g, c) {
  const r = Math.random(), users = g.customers.filter(u => u.state === 'play' && !u.hidden && !u.vip);
  c.host = null; c.y = c.y || 0;
  if (r < .16) { c.mode = 'counter'; go(g, c, .95, -2.5); }
  else if (r < .36 && users.length && g.s.day > 1) { c.mode = 'desk'; c.host = pick(users); const a = g.approach(c.host.pc); go(g, c, a.x, a.z); }
  else if (r < .56 && g.robot) c.mode = 'ride';
  else { const p = freeSpot(g); c.mode = r < .8 ? 'stroll' : 'nap'; go(g, c, p.x, p.z); }
  c.t = 0; c.there = false;
}
function go(g, c, x, z) { c.y = 0; g.goto(c, x, z); }

export function stepCat(g, dt) {
  const c = g.cat; if (!c) return;
  c.cool = Math.max(0, c.cool - dt); c.t += dt;
  const held = g.player.task?.type === 'pet';
  if (held && !['ride', 'chase'].includes(c.mode)) { c.path = null; if (c.anim === 'walk') c.anim = 'sit'; return; }
  if (c.gift > 0 && (c.gift -= dt) <= 0) { g.dropCoins(c.x, c.z, 6 + g.s.level * 5, 3); g.emit('gift', { c }); if (g.s.card === 'kedi') c.gift = rnd(7, 12); }
  // Fare görünce her işi bırakır
  const m = g.mice[0];
  if (m && c.mode !== 'chase' && m.age > (c.told ? 0 : 9)) { c.mode = 'chase'; c.y = 0; c.host = null; c.path = null; }
  switch (c.mode) {
    case 'chase': {
      if (!m) { c.told = false; c.mode = 'sit'; c.t = 0; c.anim = 'sit'; break; }
      c.anim = 'run'; c.rt = (c.rt || 0) - dt; if (c.rt <= 0 || !c.path?.length) { g.goto(c, m.x, m.z); c.rt = .25; }
      g.move(c, dt, 4.1); if (dist(c, m) < .5) g.catchMouse(m, c); break;
    }
    case 'ride': {
      const r = g.robot; if (!r) { next(g, c); break; }
      if (!c.there) { c.anim = 'walk'; c.rt = (c.rt || 0) - dt; if (c.rt <= 0) { g.goto(c, r.x, r.z); c.rt = .5; } g.move(c, dt, 2.6); if (dist(c, r) < .4) { c.there = true; c.t = 0; } }
      else { c.x = r.x; c.z = r.z; c.y = .13; c.ry = r.ry; c.anim = 'sit'; if (c.t > 16) { c.y = 0; next(g, c); } }
      break;
    }
    case 'counter': case 'desk': case 'stroll': case 'nap': {
      if (!c.there) {
        c.anim = 'walk'; if (!g.move(c, dt, c.speed)) break;
        c.there = true; c.t = 0; c.anim = c.mode === 'nap' ? 'sleep' : 'sit';
        if (c.mode === 'counter') { c.x = 1.5; c.z = -2.5; c.y = 1.05; c.ry = -1.2; c.anim = 'sleep'; }
        if (c.mode === 'desk') {
          const p = c.host?.pc; if (!p || c.host.state !== 'play') { next(g, c); break; }
          const d = DESKS[p.slot]; c.x = d.x - .24; c.z = d.z + .17; c.y = .76; c.ry = 0; g.say(c.host, 'cat', 1); g.emit('keycat', { c });
        }
        break;
      }
      if (c.mode === 'desk') { if (c.host?.state !== 'play') { c.y = 0; next(g, c); break; } c.host.mood -= dt * .5; if (c.t > 9) { leaveDesk(g, c); next(g, c); } }
      else if (c.t > (c.mode === 'counter' ? 14 : c.mode === 'nap' ? 10 : 3)) next(g, c);
      break;
    }
    default: c.anim = 'sit'; if (c.t > 2) next(g, c);
  }
}
function leaveDesk(g, c) { const a = c.host?.pc ? g.approach(c.host.pc) : { x: -.2, z: -3 }; c.x = a.x; c.z = a.z; c.y = 0; }
export function petCat(g) {
  const c = g.cat; if (!c || c.cool > 0) return false;
  if (c.mode === 'desk' && c.there) { if (c.host) c.host.mood += 10; leaveDesk(g, c); }
  c.cool = 14; c.mode = 'sit'; c.anim = 'love'; c.t = -1.5; c.there = false; c.host = null; c.y = 0; return true;
}

// ---------- fare ----------
export function addMouse(g) { const p = freeSpot(g); const m = { id: cid++, x: p.x, z: p.z, ry: 0, path: null, age: 0, wait: 0 }; g.mice.push(m); return m; }
export function stepMouse(g, m, dt) {
  m.age += dt; const near = dist(m, g.player) < 1.5; m.wait -= dt; m.panic = Math.max(0, (m.panic || 0) - dt);
  if (near && m.panic <= 0) { m.panic = 1.1; m.path = null; m.wait = 0; }
  if (m.wait > 0) return;
  if (!m.path?.length) { let p = freeSpot(g); if (near) for (let i = 0; i < 4; i++) { const q = freeSpot(g); if (dist(q, g.player) > dist(p, g.player)) p = q; } g.goto(m, p.x, p.z); }
  if (g.move(m, dt, m.panic > 0 ? 3.5 : 2.2)) m.wait = rnd(.2, .9);
}

// ---------- robot süpürge ----------
export const makeRobot = () => ({ id: cid++, x: 3, z: -4.9, ry: 0, path: null, job: null, t: 0, anim: 'idle' });
export function stepRobot(g, dt) {
  const r = g.robot, lv = g.s.infra.robot; if (!r) return;
  if (r.job && !g.dirt.includes(r.job)) { r.job = null; r.path = null; }
  if (!r.job) {
    r.t -= dt; if (r.t > 0) return; r.t = .5;
    const d = g.dirt.filter(d => d.kind !== 'desk' && !g.taken('clean', d)).sort((a, b) => dist(a, r) - dist(b, r))[0];
    if (d) { r.job = d; r.w = 0; g.goto(r, d.x, d.z); } else if (dist(r, { x: 3, z: -4.9 }) > .5 && !r.path?.length) g.goto(r, 3, -4.9);
  }
  r.anim = 'idle';
  if (r.path?.length) { r.anim = 'walk'; g.move(r, dt, lv > 1 ? 2.3 : 1.3); }
  else if (r.job) { r.anim = 'work'; r.w += dt * (lv > 1 ? 2 : 1); r.ry += dt * 7; if (r.w > 1) { g.clean(r.job, r); r.job = null; } }
  if (lv > 1) for (const c of [...g.coins]) if (dist(c, r) < .6) g.collect(c, r);
}
