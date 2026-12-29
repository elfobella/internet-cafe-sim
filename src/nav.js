// Izgara üstünde A* + görüş hattı ile yol düzleştirme.
import { STAGES, X_MAX } from './data.js';

const C = .3, X0 = -9.6, Z0 = -14.6, W = 60, H = 72; // z: -14.6 .. +7
const idx = (cx, cz) => cz * W + cx;

export class Nav {
  constructor() { this.blocked = new Uint8Array(W * H); }

  rebuild(stage, rects) {
    const b = this.blocked, s = STAGES[stage];
    for (let cz = 0; cz < H; cz++) for (let cx = 0; cx < W; cx++) {
      const x = X0 + (cx + .5) * C, z = Z0 + (cz + .5) * C;
      let block = false;
      if (z < .25) { // içerisi
        if (x < s.xMin + .25 || x > X_MAX - .2 || z < s.zMin + .25) block = true;
        if (z > -.25 && Math.abs(x + 2.2) > .6) block = true; // ön duvar, kapı boşluğu hariç
      } else if (z > 3.4) block = true;
      if (!block) for (const r of rects) if (x > r[0] - .1 && x < r[1] + .1 && z > r[2] - .1 && z < r[3] + .1) { block = true; break; }
      b[idx(cx, cz)] = block ? 1 : 0;
    }
  }

  cell(x, z) { return [Math.min(W - 1, Math.max(0, Math.floor((x - X0) / C))), Math.min(H - 1, Math.max(0, Math.floor((z - Z0) / C)))]; }
  free(x, z) { const [a, b] = this.cell(x, z); return !this.blocked[idx(a, b)]; }

  nearestFree(cx, cz) {
    if (!this.blocked[idx(cx, cz)]) return [cx, cz];
    for (let r = 1; r < 14; r++) {
      let best = null, bd = 1e9;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const x = cx + dx, z = cz + dz;
        if (x < 0 || z < 0 || x >= W || z >= H || this.blocked[idx(x, z)]) continue;
        const d = dx * dx + dz * dz;
        if (d < bd) { bd = d; best = [x, z]; }
      }
      if (best) return best;
    }
    return [cx, cz];
  }

  los(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .12);
    for (let i = 1; i < n; i++) if (!this.free(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false;
    return true;
  }

  // Hedefe giden nokta listesi döner: [[x,z],...]
  path(x0, z0, x1, z1) {
    if (this.los(x0, z0, x1, z1) && this.free(x0, z0)) return [[x1, z1]];
    const [sx, sz] = this.nearestFree(...this.cell(x0, z0));
    const [gx, gz] = this.nearestFree(...this.cell(x1, z1));
    const g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1);
    const heap = [], push = (f, i) => {
      let n = heap.push([f, i]) - 1;
      while (n) { const p = (n - 1) >> 1; if (heap[p][0] <= heap[n][0]) break; [heap[p], heap[n]] = [heap[n], heap[p]]; n = p; }
    }, pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last; let n = 0;
        for (;;) {
          let c = n * 2 + 1; if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[n][0] <= heap[c][0]) break;
          [heap[c], heap[n]] = [heap[n], heap[c]]; n = c;
        }
      }
      return top;
    };
    const h = (x, z) => Math.hypot(x - gx, z - gz);
    const goal = idx(gx, gz), start = idx(sx, sz);
    g[start] = 0; push(h(sx, sz), start);
    let found = start === goal;
    while (heap.length && !found) {
      const [f, i] = pop(), x = i % W, z = (i / W) | 0;
      if (f > g[i] + h(x, z) + 1e-3) continue;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = x + dx, nz = z + dz;
        if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
        const j = idx(nx, nz);
        if (this.blocked[j]) continue;
        if (dx && dz && (this.blocked[idx(nx, z)] || this.blocked[idx(x, nz)])) continue;
        const ng = g[i] + (dx && dz ? 1.4142 : 1);
        if (ng < g[j] - 1e-4) { g[j] = ng; from[j] = i; if (j === goal) { found = true; } push(ng + h(nx, nz), j); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let i = goal; i !== -1; i = from[i]) cells.push([X0 + (i % W + .5) * C, Z0 + (((i / W) | 0) + .5) * C]);
    cells.reverse();
    const out = []; let cx = x0, cz = z0, i = 0;
    while (i < cells.length) {
      let j = Math.min(cells.length - 1, i + 24);
      while (j > i && !this.los(cx, cz, ...cells[j])) j--;
      out.push(cells[j]); [cx, cz] = cells[j]; i = j + 1;
    }
    out.push([x1, z1]);
    return out;
  }
}
