// Küçük bir modelleme kiti: ilkel şekilleri tek bir geometriye yazar.
// Her model en çok 4 çizim çağrısıdır: lit (gölgeli), glow (parlak), rgb (renk döngülü), scr (ekran).
// Kontur çizgisi ayrı çizim istemez: her parçanın biraz büyük, ters yüzlü bir kopyası aynı geometriye eklenir.
import * as THREE from 'three';

const col = new THREE.Color(), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
const INK = '#2b1a2b', cache = new Map();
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
  // lo: küçük parçaları sade çiz, ol: kontur kalınlığı (m), min: bundan küçük parçaya kontur çizilmez
  constructor({ lo = false, ol = 0, min = .1 } = {}) {
    this.b = { lit: new Buf(), glow: new Buf(), rgb: new Buf(), scr: new Buf() };
    this.m = new THREE.Matrix4(); this.bone = 0; this.tag = 0; this.lo = lo; this.ol = ol; this.min = min; this.flat = false;
  }

  // Alt grup: konum + y dönüşü + ölçek
  g(x, y, z, ry, fn, s = 1, rx = 0, rz = 0) {
    const old = this.m.clone();
    this.m.multiply(mt.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(s, s, s)));
    fn(this); this.m.copy(old); return this;
  }
  put(t, color, x, y, z, o = {}, sc = one) {
    const b = this.b[this.flat ? 'lit' : o.rgb ? 'rgb' : o.glow ? 'glow' : 'lit'], base = b.pos.length / 3;
    const M = this.m.clone().multiply(new THREE.Matrix4().compose(p.set(x, y, z), q.setFromEuler(e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), sc));
    nm.getNormalMatrix(M); col.set(color); const k = o.glow && o.i ? o.i : 1;
    for (let i = 0; i < t.pos.length; i += 3) {
      v.set(t.pos[i], t.pos[i + 1], t.pos[i + 2]).applyMatrix4(M); n.set(t.nor[i], t.nor[i + 1], t.nor[i + 2]).applyMatrix3(nm).normalize();
      b.pos.push(v.x, v.y, v.z); b.nor.push(n.x, n.y, n.z);
      const ao = o.glow || o.rgb ? k : .9 + .1 * n.y; b.col.push(col.r * ao, col.g * ao, col.b * ao); b.bone.push(this.bone);
    }
    for (let i = 0; i < t.ix.length; i++) b.ix.push(t.ix[i] + base);
    const big = o.size ?? 0;
    if (this.ol && b === this.b.lit && o.ol !== 0 && (o.ol || big >= this.min)) this.hull(t, M, o.ol || this.ol);
    return this;
  }
  // Kontur kabuğu: normaller boyunca şişirilmiş, yüzleri ters çevrilmiş kopya
  hull(t, M, w) {
    const b = this.b.lit, base = b.pos.length / 3; col.set(INK);
    for (let i = 0; i < t.pos.length; i += 3) {
      const N = t.hn || t.nor; v.set(t.pos[i], t.pos[i + 1], t.pos[i + 2]).applyMatrix4(M); n.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize();
      b.pos.push(v.x + n.x * w, v.y + n.y * w, v.z + n.z * w); b.nor.push(n.x, n.y, n.z); b.col.push(col.r, col.g, col.b); b.bone.push(this.bone);
    }
    for (let i = 0; i < t.ix.length; i += 3) b.ix.push(t.ix[i] + base, t.ix[i + 2] + base, t.ix[i + 1] + base);
  }
  box(w, h, d, c, x, y, z, o = {}) {
    const b = Math.min(o.b ?? .012, w * .49, h * .49, d * .49), small = Math.max(w, h, d) < .1 || Math.min(w, h, d) < .013;
    o = { size: [w, h, d].sort((p, q) => p - q)[1], ...o }; // ikinci büyük kenar: ince uzun çubuklar kontur almaz
    if (this.lo && small) return this.put(cached('u', () => fromGeo(new THREE.BoxGeometry(1, 1, 1))), c, x, y, z, o, new THREE.Vector3(w, h, d));
    return this.put(cached(`b${w},${h},${d},${b}`, () => bevelBox(w, h, d, b)), c, x, y, z, o);
  }
  cyl(rt, rb, h, c, x, y, z, o = {}) {
    const R = Math.max(rt, rb); let s = o.seg || 14; if (this.lo) s = Math.min(s, R < .03 ? 6 : 10);
    return this.put(cached(`c${rt},${rb},${h},${s},${o.open || 0}`, () => fromGeo(new THREE.CylinderGeometry(rt, rb, h, s, 1, !!o.open))), c, x, y, z, { size: Math.min(R * 2, Math.max(h, R)), ...o });
  }
  ball(r, c, x, y, z, o = {}) {
    let s = o.seg || 12; if (this.lo) s = Math.min(s, r < .03 ? 5 : r < .12 ? 8 : 14);
    return this.put(cached(`s${s}`, () => fromGeo(new THREE.SphereGeometry(1, s, Math.ceil(s * .7)))), c, x, y, z, { size: r * 2, ...o }, new THREE.Vector3(r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1)));
  }
  dome(r, c, x, y, z, o = {}) {
    const t = o.t || .5;
    return this.put(cached(`d${t}`, () => fromGeo(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * t))), c, x, y, z, { size: r * 2, ...o }, new THREE.Vector3(r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1)));
  }
  cap(r, len, c, x, y, z, o = {}) {
    const n = this.lo ? 2 : 4, m = this.lo ? 8 : 10;
    return this.put(cached(`k${r},${len},${n}`, () => fromGeo(new THREE.CapsuleGeometry(r, len, n, m))), c, x, y, z, { size: r * 2.4, ...o });
  }
  tor(R, r, c, x, y, z, o = {}) { const a = o.arc || Math.PI * 2, s = this.lo ? 10 : o.seg || 18, u = this.lo ? 4 : 7; return this.put(cached(`t${R},${r},${a},${s},${u}`, () => fromGeo(new THREE.TorusGeometry(R, r, u, s, a))), c, x, y, z, o); }
  // Çokgen levha: noktalar saat yönünün tersine [x, y], kalınlık d (z boyunca)
  slab(pts, d, c, x, y, z, o = {}) {
    const n = pts.length, pos = [], nor = [], hn = [], ix = [], out = pts.map((q, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = [q[1] - a[1], a[0] - q[0]], w = [b[1] - q[1], q[0] - b[0]], lu = Math.hypot(...u), lw = Math.hypot(...w), m = [u[0] / lu + w[0] / lw, u[1] / lu + w[1] / lw], l = Math.hypot(...m) || 1; return [m[0] / l, m[1] / l]; });
    const push = (i, s, nn) => { pos.push(pts[i][0], pts[i][1], s * d / 2); nor.push(...nn); hn.push(out[i][0], out[i][1], s * .7); };
    const tris = THREE.ShapeUtils.triangulateShape(pts.map(q => new THREE.Vector2(q[0], q[1])), []);
    for (const s of [1, -1]) { const b = pos.length / 3; for (let i = 0; i < n; i++) push(i, s, [0, 0, s]); for (const [a, e2, f] of tris) s > 0 ? ix.push(b + a, b + e2, b + f) : ix.push(b + a, b + f, b + e2); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]), nn = [(pts[j][1] - pts[i][1]) / l, (pts[i][0] - pts[j][0]) / l, 0], b = pos.length / 3; push(i, 1, nn); push(j, 1, nn); push(j, -1, nn); push(i, -1, nn); ix.push(b, b + 2, b + 1, b, b + 3, b + 2); }
    return this.put({ pos, nor, hn, ix }, c, x, y, z, { size: .5, ...o });
  }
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

// ---------- iskeletli modeller ----------
// bones: [ad, ebeveyn, x, y, z]. Kit'e yazılan her parça o anki k.bone kemiğine bağlanır.
export function skinGeo(k) {
  const g = k.geo('lit'), b = k.b.lit.bone, si = new Uint16Array(b.length * 4), sw = new Float32Array(b.length * 4);
  b.forEach((bone, i) => { si[i * 4] = bone; sw[i * 4] = 1; });
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
}
export function skinMesh(geo, mat, BONES, r = 1.2) {
  const bones = BONES.map(([name]) => { const b = new THREE.Bone(); b.name = name; b.rotation.order = 'YXZ'; return b; }), B = {}, at = i => [BONES[i][2], BONES[i][3], BONES[i][4] || 0];
  BONES.forEach(([name, parent], i) => {
    const a = at(i), p0 = parent < 0 ? [0, 0, 0] : at(parent); bones[i].position.set(a[0] - p0[0], a[1] - p0[1], a[2] - p0[2]);
    if (parent >= 0) bones[parent].add(bones[i]); B[name] = bones[i];
  });
  const m = new THREE.SkinnedMesh(geo, mat); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .7, 0), r); return { m, B };
}

// ---------- malzemeler ----------
// Işık iki yumuşak basamakta düşer, kenarlar hafif parlar. Fizik tabanlı malzemeden çok daha ucuzdur.
const RAMP = `
varying vec3 vViewPosition;
struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float d = dot( geometryNormal, directLight.direction );
  float k = smoothstep( -.02, .16, d ) * .74 + smoothstep( .42, .6, d ) * .26;
  reflectedLight.directDiffuse += k * directLight.color * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert
`;
export function toon(params, { rim = .5, gloss = .3 } = {}) {
  const m = new THREE.MeshLambertMaterial(params);
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_pars_fragment>', RAMP)
      .replace('#include <envmap_fragment>', `
        vec3 eye = normalize( vViewPosition ); float edge = 1. - saturate( dot( normal, eye ) );
        outgoingLight += diffuseColor.rgb * smoothstep( .5, .95, edge ) * ${rim.toFixed(2)};
        #if NUM_DIR_LIGHTS > 0
          float hi = dot( normal, normalize( eye + directionalLights[ 0 ].direction ) );
          outgoingLight += ( diffuseColor.rgb * .6 + .1 ) * smoothstep( .95, .985, hi ) * ${gloss.toFixed(2)} * dot( diffuseColor.rgb, vec3( .6 ) );
        #endif`);
  };
  m.customProgramCacheKey = () => `toon${rim},${gloss}`; return m;
}

export function makeMats() {
  const time = { value: 0 };
  const rgb = new THREE.ShaderMaterial({
    uniforms: { t: time }, vertexColors: true,
    vertexShader: 'varying vec3 w; varying vec3 c; void main(){ c=color; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'uniform float t; varying vec3 w; varying vec3 c; void main(){ float h=fract(t*.14+w.x*.35+w.z*.22+w.y*.6); vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); gl_FragColor=vec4(mix(vec3(1.),k,.8)*c,1.); }',
  });
  return {
    time, rgb, lit: toon({ vertexColors: true }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    scr: new THREE.MeshBasicMaterial({ toneMapped: false }),
  };
}
