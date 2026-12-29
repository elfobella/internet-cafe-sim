// Küçük bir modelleme kiti: ilkel şekilleri tek bir geometriye yazar.
// Her model en çok 4 çizim çağrısıdır: lit (gölgeli), glow (parlak), rgb (renk döngülü), scr (ekran).
import * as THREE from 'three';

const col = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
const cache = new Map();
const cached = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

// Pahlı kutu: 24 köşe, 44 üçgen. Yüzey normalleri pahlarda yumuşayarak yuvarlak görünür.
function bevelBox(w, h, d, b) {
  const pos = [], nor = [], ix = [], H = [w / 2, h / 2, d / 2], id = {};
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) for (let a = 0; a < 3; a++) {
    const s = [sx, sy, sz], pt = s.map((k, i) => k * (H[i] - (i === a ? 0 : b))), nn = [0, 0, 0]; nn[a] = s[a];
    id[[sx, sy, sz, a]] = pos.length / 3; pos.push(...pt); nor.push(...nn);
  }
  const tri = (a, b2, c) => { // dışa bakacak yönde yaz
    const g = i => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), A = g(a), B = g(b2), C = g(c);
    const nn = B.clone().sub(A).cross(C.clone().sub(A)), m = A.clone().add(B).add(C);
    nn.dot(m) >= 0 ? ix.push(a, b2, c) : ix.push(a, c, b2);
  };
  const quad = (a, b2, c, d2) => { tri(a, b2, c); tri(a, c, d2); };
  const S = [-1, 1];
  for (let a = 0; a < 3; a++) for (const s of S) {
    const [u, w2] = [(a + 1) % 3, (a + 2) % 3], c = (x, y) => { const k = [0, 0, 0]; k[a] = s; k[u] = x; k[w2] = y; return id[[...k, a]]; };
    quad(c(-1, -1), c(1, -1), c(1, 1), c(-1, 1));
  }
  for (let a = 0; a < 3; a++) for (const x of S) for (const y of S) { // kenarlar, a ekseni boyunca
    const [u, w2] = [(a + 1) % 3, (a + 2) % 3], c = (z, f) => { const k = [0, 0, 0]; k[a] = z; k[u] = x; k[w2] = y; return id[[...k, f]]; };
    quad(c(-1, u), c(1, u), c(1, w2), c(-1, w2));
  }
  for (const x of S) for (const y of S) for (const z of S) tri(id[[x, y, z, 0]], id[[x, y, z, 1]], id[[x, y, z, 2]]);
  return { pos, nor, ix };
}
const fromGeo = g => ({ pos: g.attributes.position.array, nor: g.attributes.normal.array, ix: g.index.array });

class Buf { constructor() { this.pos = []; this.nor = []; this.col = []; this.ix = []; this.bone = []; this.uv = []; this.tag = []; } }

export class Kit {
  constructor() { this.b = { lit: new Buf(), glow: new Buf(), rgb: new Buf(), scr: new Buf() }; this.m = new THREE.Matrix4(); this.bone = 0; this.tag = 0; this.lo = false; } // lo: küçük parçaları sade çiz

  // Alt grup: konum + y dönüşü + ölçek
  g(x, y, z, ry, fn, s = 1, rx = 0, rz = 0) {
    const old = this.m.clone();
    this.m.multiply(mt.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s)));
    fn(this); this.m.copy(old); return this;
  }
  put(t, color, x, y, z, o = {}, sc = one) {
    const b = this.b[o.rgb ? 'rgb' : o.glow ? 'glow' : 'lit'], base = b.pos.length / 3;
    const M = this.m.clone().multiply(new THREE.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), sc));
    nm.getNormalMatrix(M); col.set(color); const k = o.glow && o.i ? o.i : 1;
    for (let i = 0; i < t.pos.length; i += 3) {
      v.set(t.pos[i], t.pos[i + 1], t.pos[i + 2]).applyMatrix4(M); n.set(t.nor[i], t.nor[i + 1], t.nor[i + 2]).applyMatrix3(nm).normalize();
      b.pos.push(v.x, v.y, v.z); b.nor.push(n.x, n.y, n.z);
      const ao = o.glow || o.rgb ? k : .9 + .1 * n.y; b.col.push(col.r * ao, col.g * ao, col.b * ao); b.bone.push(this.bone);
    }
    for (let i = 0; i < t.ix.length; i++) b.ix.push(t.ix[i] + base);
    return this;
  }
  box(w, h, d, c, x, y, z, o = {}) { const b = Math.min(o.b ?? .012, w * .49, h * .49, d * .49); if (this.lo && Math.max(w, h, d) < .1 || this.lo && Math.min(w, h, d) < .013) return this.put(cached('u', () => fromGeo(new THREE.BoxGeometry(1, 1, 1))), c, x, y, z, o, new THREE.Vector3(w, h, d)); return this.put(cached(`b${w},${h},${d},${b}`, () => bevelBox(w, h, d, b)), c, x, y, z, o); }
  cyl(rt, rb, h, c, x, y, z, o = {}) { let s = o.seg || 14; if (this.lo) s = Math.min(s, Math.max(rt, rb) < .03 ? 6 : 10); return this.put(cached(`c${rt},${rb},${h},${s},${o.open || 0}`, () => fromGeo(new THREE.CylinderGeometry(rt, rb, h, s, 1, !!o.open))), c, x, y, z, o); }
  ball(r, c, x, y, z, o = {}) { let s = o.seg || 12; if (this.lo) s = Math.min(s, r < .03 ? 5 : 8); return this.put(cached(`s${s}`, () => fromGeo(new THREE.SphereGeometry(1, s, Math.ceil(s * .7)))), c, x, y, z, o, new THREE.Vector3(r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1))); }
  dome(r, c, x, y, z, o = {}) { const t = o.t || .5; return this.put(cached(`d${t}`, () => fromGeo(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * t))), c, x, y, z, o, new THREE.Vector3(r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1))); }
  cap(r, len, c, x, y, z, o = {}) { const n = this.lo ? 2 : 4, m = this.lo ? 8 : 10; return this.put(cached(`k${r},${len},${n}`, () => fromGeo(new THREE.CapsuleGeometry(r, len, n, m))), c, x, y, z, o); }
  tor(R, r, c, x, y, z, o = {}) { const a = o.arc || Math.PI * 2, s = this.lo ? 10 : o.seg || 18, u = this.lo ? 4 : 7; return this.put(cached(`t${R},${r},${a},${s},${u}`, () => fromGeo(new THREE.TorusGeometry(R, r, u, s, a))), c, x, y, z, o); }
  // Ekran yüzeyi: +z'ye bakar, curve > 0 ise kenarlar öne gelir
  screen(w, h, x, y, z, curve = 0, rx = 0, seg = curve ? 8 : 1) {
    const b = this.b.scr, base = b.pos.length / 3, M = this.m.clone().multiply(new THREE.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(rx, 0, 0)), one));
    for (let i = 0; i <= seg; i++) for (const j of [0, 1]) { const u = i / seg, t = u * 2 - 1; v.set(t * w / 2, (j - .5) * h, curve * t * t).applyMatrix4(M); b.pos.push(v.x, v.y, v.z); b.nor.push(0, 0, 1); b.uv.push(u, j); b.tag.push(this.tag); }
    for (let i = 0; i < seg; i++) { const a = base + i * 2; b.ix.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
    return this;
  }
  geo(name) {
    const b = this.b[name]; if (!b.ix.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    if (name === 'scr') { g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv.slice(), 2)); g.userData = { uv: b.uv, tag: b.tag }; }
    else g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setIndex(b.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.ix, 1) : new THREE.Uint16BufferAttribute(b.ix, 1));
    return g;
  }
  // Mesh grubu döndür
  build(mats, { cast = true, receive = true } = {}) {
    const o = new THREE.Group();
    for (const k of ['lit', 'glow', 'rgb', 'scr']) { const g = this.geo(k); if (!g) continue; const m = new THREE.Mesh(g, mats[k]); m.name = k; if (k === 'lit') { m.castShadow = cast; m.receiveShadow = receive; } o.add(m); }
    return o;
  }
}

export function makeMats() {
  const time = { value: 0 };
  const rgb = new THREE.ShaderMaterial({
    uniforms: { t: time }, vertexColors: true,
    vertexShader: 'varying vec3 w; varying vec3 c; void main(){ c=color; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'uniform float t; varying vec3 w; varying vec3 c; void main(){ float h=fract(t*.12+w.x*.35+w.z*.22+w.y*.6); vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); gl_FragColor=vec4(mix(vec3(1.),k,.86)*c,1.); }',
  });
  return {
    time, rgb,
    lit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .02 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    scr: new THREE.MeshBasicMaterial({ toneMapped: false }),
  };
}
