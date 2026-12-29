// Parçacıklar, durum çubukları, yüzler ve yerdeki paralar. Her tür tek çizim çağrısıdır.
import * as THREE from 'three';
import { SP, FACE, spriteAtlas, faceAtlas } from './textures.js';
import { HEAD } from './people.js';
import { Kit } from './kit.js';

export { SP, FACE };
const C = new THREE.Color(), R = (a, b) => a + Math.random() * (b - a);
const raw = {}; const hex = c => raw[c] ||= (C.set(c), C.convertLinearToSRGB(), [C.r, C.g, C.b]); // atlas ham renk çıkışı verir

// Kameraya dönük kareler. cell 100 olursa durum çubuğu çizer.
class Sprites {
  constructor(map, max, depthTest) {
    const g = this.geo = new THREE.InstancedBufferGeometry(); this.max = max; this.n = 0;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (name, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
    this.p = at('ip', 3); this.d = at('id', 4); this.c = at('ic', 3); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { map: { value: map } }, transparent: true, depthWrite: false, depthTest,
      vertexShader: `attribute vec3 ip, ic; attribute vec4 id; varying vec2 u; varying vec4 c; varying float k, f;
        void main(){ c=vec4(ic,id.w); k=id.z; f=id.y; vec4 m=viewMatrix*vec4(ip,1.); vec2 q=position.xy; u=q+.5;
          if(k>90.) q.y*=.2; else { float s=sin(id.y), o=cos(id.y); q=vec2(q.x*o-q.y*s,q.x*s+q.y*o); }
          m.xy+=q*id.x; m.z+=.12; gl_Position=projectionMatrix*m; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 u; varying vec4 c; varying float k, f;
        void main(){
          if(k>90.){ vec2 d=abs((u-.5)*vec2(5.,1.))-vec2(2.,0.); float s=length(max(d,0.))-.5; if(s>0.) discard;
            vec3 o=vec3(.17,.1,.17); if(s<-.17) o=u.x*5.-.17<f*4.66 ? c.rgb*(u.y>.56?1.12:.94) : vec3(.32,.26,.36); gl_FragColor=vec4(o,c.a); return; }
          float n=floor(k+.5); vec2 e=vec2(mod(n,8.),floor(n/8.)); vec4 t=texture2D(map,vec2((e.x+u.x)/8.,1.-(e.y+1.-u.y)/4.)); t*=c; if(t.a<.02) discard; gl_FragColor=t; }`,
    }));
    this.mesh.frustumCulled = false;
  }
  begin() { this.n = 0; }
  put(x, y, z, size, cell, col, alpha = 1, rot = 0) {
    const i = this.n; if (i >= this.max) return; this.n++;
    this.p.array.set([x, y, z], i * 3); this.d.array.set([size, rot, cell, alpha], i * 4); this.c.array.set(typeof col === 'string' ? hex(col) : col, i * 3);
  }
  bar(x, y, z, size, fill, col, alpha = 1) { this.put(x, y, z, size, 100, col, alpha, fill); }
  end() { this.geo.instanceCount = this.n; for (const a of [this.p, this.d, this.c]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } }
}

// Kafaların önüne oturan kavisli çıkartma
class Faces {
  constructor(max = 64) {
    const pos = [], uv = [], ix = [], U = 8, V = 6, r = HEAD.r * 1.022;
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = (i / U * 2 - 1) * .72, b = (j / V * 2 - 1) * .62 - .02; pos.push(Math.sin(a) * Math.cos(b) * r * HEAD.sx, Math.sin(b) * r * HEAD.sy, Math.cos(a) * Math.cos(b) * r); uv.push(i / U, j / V); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; ix.push(a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    this.cell = new THREE.InstancedBufferAttribute(new Float32Array(max), 1); g.setAttribute('fc', this.cell); this.dim = { value: 1 };
    this.mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
      uniforms: { map: { value: faceAtlas() }, dim: this.dim }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'attribute float fc; varying vec2 u; void main(){ u=vec2((mod(fc,8.)+uv.x)/8.,1.-(floor(fc/8.)+1.-uv.y)/2.); gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D map; uniform float dim; varying vec2 u; void main(){ vec4 t=texture2D(map,u); if(t.a<.03) discard; gl_FragColor=vec4(t.rgb*dim,t.a); }',
    }), max);
    this.mesh.frustumCulled = false; this.max = max; this.n = 0; this.mesh.renderOrder = 1; this.off = new THREE.Matrix4().makeTranslation(0, HEAD.y - .79, 0); this.m = new THREE.Matrix4();
  }
  begin() { this.n = 0; }
  put(head, cell) { if (this.n >= this.max) return; this.m.multiplyMatrices(head.matrixWorld, this.off); this.mesh.setMatrixAt(this.n, this.m); this.cell.array[this.n++] = cell; }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.cell.needsUpdate = true; }
}

// Parçacık tarifleri: n adet, hız, yerçekimi, ömür, boyut
const PARTY = ['#ff5a4a', '#ffc61a', '#36d07a', '#4ab4ff', '#ff6fc0', '#a06bff'];
const KINDS = {
  coin: { cell: SP.coin, col: ['#ffc61a', '#ffdb4a'], v: [1.4, 3.4], up: [2.6, 4.4], g: 9, life: [.5, .8], size: [.2, .28] },
  confetti: { cell: [SP.paper, SP.paper, SP.ribbon], col: PARTY, v: [.6, 3], up: [2.4, 5.2], g: 4.2, drag: 1.4, life: [1.4, 2.6], size: [.11, .2], spin: 9 },
  heart: { cell: SP.heart, col: ['#ff4f7a', '#ff8fb0'], v: [.2, .8], up: [.8, 1.6], g: -.2, drag: 1.2, life: [.8, 1.4], size: [.18, .3] },
  star: { cell: SP.star, col: ['#ffc61a', '#fff0a0'], v: [.8, 2.4], up: [1.2, 3], g: 5, life: [.5, .9], size: [.16, .28], spin: 6 },
  spark: { cell: SP.spark, col: ['#ffffff', '#d8f6ff'], v: [.2, 1.2], up: [.3, 1.4], g: 1, life: [.35, .7], size: [.16, .34], spin: 3 },
  dust: { cell: SP.puff, col: ['#d9c8ae'], v: [.2, .8], up: [.1, .5], g: -.2, drag: 2, life: [.3, .55], size: [.12, .22], a: .55 },
  puff: { cell: SP.puff, col: ['#ffffff'], v: [.5, 1.6], up: [.2, 1.2], g: -.3, drag: 2.4, life: [.4, .8], size: [.24, .5], a: .9 },
  smoke: { cell: SP.puff, col: ['#5b5566', '#7a7486'], v: [.05, .3], up: [.5, 1], g: -.2, life: [.8, 1.4], size: [.16, .32], a: .6, grow: 1.6 },
  steam: { cell: SP.soft, col: ['#ffffff'], v: [.02, .1], up: [.3, .5], g: -.05, life: [.7, 1.1], size: [.12, .2], a: .5, grow: 1.7 },
  note: { cell: [SP.note, SP.note2], col: PARTY, v: [.1, .5], up: [.7, 1.2], g: -.2, life: [.9, 1.5], size: [.22, .32], sway: 1 },
  zzz: { cell: SP.zzz, col: ['#ffffff', '#bfe4ff'], v: [.1, .2], up: [.4, .6], g: 0, life: [1.1, 1.6], size: [.16, .26], grow: 1.5, sway: 1 },
  anger: { cell: SP.anger, col: ['#ff3a2a'], v: [.1, .4], up: [.5, .9], g: 0, life: [.6, 1], size: [.26, .36] },
  drop: { cell: SP.drop, col: ['#59c7ff', '#a8e4ff'], v: [.5, 1.4], up: [1, 2], g: 8, life: [.4, .6], size: [.12, .18] },
  bolt: { cell: SP.bolt, col: ['#ffe14a', '#ffffff'], v: [.4, 1.8], up: [.4, 2], g: 1, life: [.25, .5], size: [.2, .36], spin: 5 },
  hack: { cell: [SP.zero, SP.one], col: ['#3cff6e', '#1fbf4a'], v: [.05, .3], up: [.7, 1.2], g: 0, life: [.7, 1.1], size: [.14, .22] },
  flame: { cell: SP.flame, col: ['#ff7a1f', '#ffc61a'], v: [.05, .3], up: [.8, 1.6], g: -.4, life: [.3, .6], size: [.18, .34], grow: .4 },
  bang: { cell: SP.bang, col: ['#ffc61a', '#ff5a4a'], v: [0, .1], up: [.7, .9], g: 0, life: [.9, 1.1], size: [.36, .42] },
  fire: { cell: [SP.star, SP.spark, SP.spark], col: PARTY, v: [.8, 3.4], up: [-1.6, 3.4], g: 2.2, drag: 1.5, life: [.8, 1.5], size: [.16, .3], spin: 5 },
  bubble: { cell: SP.ring, col: ['#ffffff', '#bfe9ff', '#ffc8ee'], v: [.05, .3], up: [.4, .9], g: -.05, life: [1.2, 2.2], size: [.12, .3], sway: 1 },
  tl: { cell: SP.tl, col: ['#3cff6e', '#ffc61a'], v: [.3, 1.2], up: [1.2, 2.2], g: 3, life: [.6, 1], size: [.2, .3] },
  sad: { cell: SP.sad, col: ['#8fc4ff'], v: [0, .1], up: [.7, .9], g: 0, life: [1, 1.2], size: [.36, .36] },
  smile: { cell: SP.smile, col: ['#ffd84a'], v: [0, .1], up: [.7, .9], g: 0, life: [1, 1.2], size: [.36, .36] },
};

export class Fx {
  constructor(scene, mats) {
    const map = spriteAtlas(); this.p = [];
    this.low = new Sprites(map, 420, true); this.top = new Sprites(map, 160, false); this.low.mesh.renderOrder = 5; this.top.mesh.renderOrder = 8;
    this.faces = new Faces(); scene.add(this.low.mesh, this.top.mesh, this.faces.mesh);
    const k = new Kit({ ol: .016 }); k.cyl(.13, .13, .045, '#ffc61a', 0, 0, 0, { rx: Math.PI / 2, seg: 16 }); k.cyl(.095, .095, .055, '#ffe06a', 0, 0, 0, { rx: Math.PI / 2, seg: 16, ol: 0 }); k.box(.03, .12, .065, '#e09a00', -.012, 0, 0, { ol: 0 }); for (const y of [.02, -.015]) k.box(.08, .018, .065, '#e09a00', -.01, y, 0, { rz: .35, ol: 0 });
    this.coins = new THREE.InstancedMesh(k.geo('lit'), mats.lit, 60); this.coins.count = 0; this.coins.frustumCulled = false; scene.add(this.coins);
  }
  // Bir noktadan parçacık saç
  burst(kind, x, y, z, n = 8, o = {}) {
    const K = KINDS[kind]; if (!K) return;
    for (let i = 0; i < n && this.p.length < 380; i++) {
      const a = Math.random() * 6.283, v = R(...K.v) * (o.v || 1), cells = K.cell, life = R(...K.life) * (o.life || 1);
      this.p.push({ x: x + R(-1, 1) * (o.w || .05), y: y + R(-.5, .5) * (o.h || .05), z: z + R(-1, 1) * (o.w || .05), vx: Math.cos(a) * v + (o.vx || 0), vy: R(...K.up) * (o.up || 1), vz: Math.sin(a) * v + (o.vz || 0), g: K.g, drag: K.drag || 0, t: 0, life, size: R(...K.size) * (o.size || 1), grow: K.grow || 0, cell: Array.isArray(cells) ? cells[(Math.random() * cells.length) | 0] : cells, col: hex(o.col || K.col[(Math.random() * K.col.length) | 0]), rot: K.spin ? Math.random() * 6 : R(-.25, .25), vr: K.spin ? R(-K.spin, K.spin) : 0, sway: K.sway || 0, a: K.a || 1, floor: K.g > 2, top: o.top });
    }
  }
  update(dt) {
    this.low.begin(); this.top.begin(); const L = this.p;
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i]; p.t += dt; if (p.t >= p.life) { L[i] = L[L.length - 1]; L.pop(); continue; }
      p.vy -= p.g * dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; if (p.drag) p.vy *= Math.exp(-p.drag * .6 * dt);
      p.x += (p.vx + (p.sway ? Math.sin(p.t * 5 + p.rot * 9) * .3 : 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
      if (p.floor && p.y < .06) { p.y = .06; p.vy *= -.35; p.vx *= .6; p.vz *= .6; }
      const u = p.t / p.life, s = p.size * (1 + p.grow * u) * Math.min(1, u * 8 + .35) * (u > .8 && !p.grow ? 1 - (u - .8) * 3 : 1);
      (p.top ? this.top : this.low).put(p.x, p.y, p.z, s, p.cell, p.col, p.a * (u > .65 ? 1 - (u - .65) / .35 : 1), p.rot);
    }
  }
  end() { this.low.end(); this.top.end(); }
  // Simge çizimi için tek yüz
  static face() { const f = new Faces(1), head = { matrixWorld: new THREE.Matrix4().makeTranslation(0, .79, 0) }; return { mesh: f.mesh, set(c) { f.begin(); f.put(head, c); f.end(); } }; }
}
