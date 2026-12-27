// 3D škrečok a škrečica. Telo je hladko spojený objem (SDF → sieť), všetko sa počíta v prehliadači, žiadne súbory modelov.
// Mierka: chodidlá na y = 0, výška ~2,2, tvár smeruje na +z.
import * as T from '../vendor/three/three.module.min.js';

const { hypot, abs, min, max } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const hrana = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const elips = (x, y, z, rx, ry, rz) => { const k = hypot(x / rx, y / ry, z / rz); return k === 0 ? -min(rx, ry, rz) : (k - 1) * k / hypot(x / rx / rx, y / ry / ry, z / rz / rz); };
const spoj = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
const prienik = (a, b, k) => -spoj(-a, -b, k);

const TVARY = { // rozmery podľa štýlu: hlava, telo
  plys: { hy: 1.38, h: [0.66, 0.58, 0.58], by: 0.56, b: [0.38, 0.52, 0.34], lica: 0.8, sukna: 0.47, nohy: 0.17 },
  figurka: { hy: 1.46, h: [0.76, 0.66, 0.66], by: 0.56, b: [0.47, 0.58, 0.42] },
  papier: { hy: 1.44, h: [0.74, 0.62, 0.62], by: 0.58, b: [0.54, 0.6, 0.48] },
};
const hlava = s => (x, y, z) => {
  const dy = y - s.hy, ax = abs(x);
  let d = elips(x, dy, z, ...s.h);
  d = spoj(d, elips(ax - 0.36 * (s.lica || 1), dy + 0.21, z - 0.27, 0.36 * (s.lica || 1), 0.31 * (s.lica || 1), 0.34), 0.2);
  return spoj(d, elips(x, dy + 0.13, z - 0.56, 0.2, 0.15, 0.16), 0.16);
};
const trup = s => (x, y, z) => elips(x, y - s.by, z, ...s.b);

const SRST_CUTE = { m: { zaklad: '#efa45a', pas: '#c8763a', svetla: '#fff8ec' }, z: { zaklad: '#f8d6ad', pas: '#e0a970', svetla: '#fffdf8' } };
const SRST = { m: { zaklad: '#e8913f', pas: '#b9642a', svetla: '#fff3df' }, z: { zaklad: '#f2c088', pas: '#cf8e4e', svetla: '#fffaf0' } };
function farbaSrsti(s, zena) {
  const cute = !!s.lica, ruz = new T.Color('#ff9d9d'), f = Object.fromEntries(Object.entries((cute ? SRST_CUTE : SRST)[zena ? 'z' : 'm']).map(([k, v]) => [k, new T.Color(v)]));
  return (x, y, z) => {
    const dy = y - s.hy, c = f.zaklad.clone();
    const pas = hrana(0.03, -0.03, abs(x) - 0.13 * hrana(0.12, 0.45, dy)) * hrana(0.12, 0.2, dy); // tmavý pásik na čele
    c.lerp(f.pas, pas);
    const luk = 0.04 - 0.1 * min(1, abs(abs(x) - 0.3) / 0.3) + 0.2 * hrana(0.14, 0, abs(x)); // biela maska s lysinkou medzi očami
    c.lerp(f.svetla, hrana(0.03, -0.03, dy - luk) * hrana(-0.12, 0.02, z - 0.05));
    return cute ? c.lerp(ruz, 0.75 * hrana(0.17, 0.03, hypot(abs(x) - 0.45, (dy + 0.2) * 1.3)) * hrana(0.1, 0.25, z)) : c; // líčka sú zafarbená srsť
  };
}

// Naivné surface nets: hladká sieť z funkcie vzdialenosti, normály z gradientu.
function siet(sdf, [x0, y0, z0], [x1, y1, z1], krok, farba) {
  const nx = Math.ceil((x1 - x0) / krok) + 1, ny = Math.ceil((y1 - y0) / krok) + 1, nz = Math.ceil((z1 - z0) / krok) + 1;
  const v = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), bod = new Int32Array(v.length).fill(-1);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[id(i, j, k)] = sdf(x0 + i * krok, y0 + j * krok, z0 + k * krok);
  const pos = [], nor = [], col = [], tri = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0;
    for (let a = 0; a < 8; a++) for (let o = 1; o < 8; o <<= 1) if (!(a & o)) {
      const b = a | o, va = v[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))], vb = v[id(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2))];
      if ((va < 0) === (vb < 0)) continue;
      const t = va / (va - vb); n++; sx += mix(a & 1, b & 1, t); sy += mix(a >> 1 & 1, b >> 1 & 1, t); sz += mix(a >> 2, b >> 2, t);
    }
    if (!n) continue;
    const x = x0 + (i + sx / n) * krok, y = y0 + (j + sy / n) * krok, z = z0 + (k + sz / n) * krok, e = krok / 2;
    const g = [sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)], l = hypot(...g) || 1;
    bod[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(g[0] / l, g[1] / l, g[2] / l);
    if (farba) { const c = farba(x, y, z); col.push(c.r, c.g, c.b); }
  }
  const stvorec = (a, b, c, d, otoc) => tri.push(...(otoc ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = v[id(i, j, k)] < 0, p = (a, b, c) => bod[id(i - a, j - b, k - c)];
    if (s !== v[id(i + 1, j, k)] < 0) stvorec(p(0, 1, 1), p(0, 0, 1), p(0, 1, 0), p(0, 0, 0), !s);
    if (s !== v[id(i, j + 1, k)] < 0) stvorec(p(1, 0, 1), p(0, 0, 1), p(1, 0, 0), p(0, 0, 0), s);
    if (s !== v[id(i, j, k + 1)] < 0) stvorec(p(1, 1, 0), p(0, 1, 0), p(1, 0, 0), p(0, 0, 0), !s);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  if (farba) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(tri);
  return g;
}
// Skladaný papier: hrubá guľa natiahnutá na tvar, každá ploška má jednu farbu.
function plosky(sdf, stred, detail, farba) {
  const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const d = [p.getX(i), p.getY(i), p.getZ(i)]; let r = 0;
    for (let k = 0; k < 40; k++) r -= sdf(stred[0] + d[0] * r, stred[1] + d[1] * r, stred[2] + d[2] * r) * 0.8;
    p.setXYZ(i, stred[0] + d[0] * r, stred[1] + d[1] * r, stred[2] + d[2] * r);
  }
  for (let i = 0; i < p.count; i += 3) {
    const s = [0, 1, 2].map(o => (p.getComponent(i, o) + p.getComponent(i + 1, o) + p.getComponent(i + 2, o)) / 3), c = farba ? farba(...s) : null;
    if (c) for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  if (farba) g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

// Kožušina: vrstvy tej istej siete posunuté po normále, v každej ostanú len „vlásky“.
function kozusina(geo, dlzka) {
  const VRSTIEV = 30, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.customProgramCacheKey = () => 'srst' + dlzka; // inak by three.js použil dĺžku prvého kožúška pre všetky
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float vrstva; attribute float srst; varying float vV; varying vec3 vP;')
      .replace('#include <begin_vertex>', `vec3 transformed = position + normal * vrstva * srst * ${dlzka.toFixed(3)}; transformed.y -= vrstva * vrstva * srst * ${(dlzka * 0.45).toFixed(3)}; transformed += vec3(sin(position.y * 13. + position.z * 7.), 0., sin(position.x * 11. + position.y * 9.)) * vrstva * vrstva * srst * ${(dlzka * 0.3).toFixed(3)}; vV = vrstva; vP = position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vV; varying vec3 vP;
      float nah(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = vP * 58.; vec3 b = floor(q); float vlas = nah(b);
      if (vV > 0. && (vlas < vV * .92 || length(fract(q) - .5) > .78 * (1.15 - vV))) discard;
      diffuseColor.rgb *= mix(.74, 1.1, vV) * mix(.93, 1.05, vlas);`);
  };
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; Object.assign(g.attributes, geo.attributes);
  g.setAttribute('vrstva', new T.InstancedBufferAttribute(Float32Array.from({ length: VRSTIEV }, (_, i) => i / (VRSTIEV - 1)), 1));
  g.instanceCount = VRSTIEV;
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false;
  return mesh;
}

// chlpatá guľôčka (ucho, chvostík) jednej farby
function chlpata(rx, ry, rz, farba, dlzka) {
  const g = new T.SphereGeometry(1, 40, 30).scale(rx, ry, rz), n = g.attributes.position.count, c = new T.Color(farba);
  g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3)); g.setAttribute('srst', new T.Float32BufferAttribute(new Array(n).fill(1), 1));
  return kozusina(g, dlzka);
}

const pamat = {};
const raz = (k, f) => (pamat[k] ??= f()); // siete sa počítajú raz a zdieľajú
export const STYLY3D = ['plys', 'figurka', 'papier'];

export function skrecok3d(styl, farba, zena) {
  const s = TVARY[styl], cute = styl === 'plys', papier = styl === 'papier', lesk = styl === 'figurka', k = styl + (zena ? 'z' : 'm');
  const mat = (c, o = {}) => (lesk ? new T.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o }) : new T.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: papier, ...o }));
  const g = new T.Group(), telo = new T.Group(); g.add(telo);
  const pridaj = (geo, m, kam = telo, p = [0, 0, 0], r = [0, 0, 0], sc = [1, 1, 1]) => { const x = new T.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r); x.scale.set(...sc); x.castShadow = x.receiveShadow = true; kam.add(x); return x; };
  const gula = raz('gula' + papier, () => (papier ? new T.IcosahedronGeometry(1, 1) : new T.SphereGeometry(1, 32, 24)));
  const srstC = (cute ? SRST_CUTE : SRST)[zena ? 'z' : 'm'], latka = mat(farba, lesk ? { roughness: 0.6, clearcoat: 0.1 } : {}), biela = mat('#ffffff'), ruzova = mat('#f09aa2'), cierna = new T.MeshPhysicalMaterial({ color: '#1c1210', roughness: 0.08, clearcoat: 1 });
  const fs = farbaSrsti(s, zena), H = hlava(s), B = trup(s);

  // tvár: poloha očí, nosa a úst; pri „cute“ sú oči väčšie a nižšie a všetko sedí tesne na povrchu hlavy
  const povrch = (x, dy) => { let z = 1.2; for (let i = 0; i < 60; i++) z -= H(x, s.hy + dy, z) * 0.7; return z; };
  const oko = cute ? { x: 0.285, y: -0.03, z: povrch(0.285, -0.03) + 0.01, r: 1.5 } : { x: 0.3, y: 0.07, z: lesk ? 0.565 : 0.575, r: 1 };
  const nos = cute ? { y: -0.135, z: povrch(0, -0.135) + 0.025, r: 0.78 } : { y: -0.055, z: 0.725, r: 1 };
  // hlava a trup
  const hlavaG = new T.Group(); telo.add(hlavaG);
  const box = [[-1.1, 0.5, -0.9], [1.1, 2.3, 1]];
  const geoH = raz('h' + k, () => (papier ? plosky(H, [0, s.hy, 0], 4, fs) : siet(H, ...box, 0.03, fs)));
  if (styl === 'plys') {
    raz('hs' + k, () => { const p = geoH.attributes.position, d = new Float32Array(p.count); // pri očiach a ňufáku kratšia srsť
      for (let i = 0; i < p.count; i++) { const x = abs(p.getX(i)), y = p.getY(i) - s.hy, z = p.getZ(i); d[i] = mix(0.1, 1, min(hrana(0.13, 0.36, hypot(x - oko.x, y - oko.y, z - oko.z)), hrana(0.08, 0.36, hypot(x, y - nos.y + 0.05, z - nos.z)))) * (1 + 0.5 * hrana(0.42, 0.62, y) * hrana(0.3, 0, x)) * mix(1, 0.5, hrana(-0.18, -0.42, y) * hrana(0.5, 0.2, x)); } // na temene strapatý chumáč
      geoH.setAttribute('srst', new T.BufferAttribute(d, 1)); return true; });
    hlavaG.add(kozusina(geoH, 0.17));
    const jadro = pridaj(geoH, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), hlavaG); jadro.scale.setScalar(0.998);
  } else pridaj(geoH, mat('#fff', { vertexColors: true }), hlavaG);
  pridaj(raz('b' + k, () => (papier ? plosky(B, [0, s.by, 0], 3) : siet(B, [-0.8, -0.1, -0.7], [0.8, 1.4, 0.7], 0.04))), mat(srstC.zaklad));

  // uši
  for (const z of [-1, 1]) {
    const ucho = new T.Group(); ucho.position.set(z * 0.5, s.hy + 0.5, -0.02); ucho.rotation.set(0.1, z * 0.25, -z * 0.5); hlavaG.add(ucho);
    if (cute) { ucho.position.set(z * 0.43, s.hy + 0.46, -0.02); ucho.add(chlpata(0.18, 0.185, 0.08, srstC.zaklad, 0.045)); ucho.children[0].position.y = 0.06; }
    else pridaj(gula, mat(srstC.zaklad), ucho, [0, 0.06, 0], [0, 0, 0], [0.21, 0.22, 0.1]);
    pridaj(gula, ruzova, ucho, [0, 0.055, cute ? 0.082 : 0.065], [0, 0, 0], cute ? [0.118, 0.125, 0.05] : [0.135, 0.145, 0.05]);
  }
  // tvár
  const oci = [];
  for (const z of [-1, 1]) {
    const o = new T.Group(); o.position.set(z * oko.x, s.hy + oko.y, oko.z); o.rotation.y = z * 0.42; const oc = new T.Group(); oc.scale.setScalar(oko.r); o.add(oc); hlavaG.add(o); oci.push(o);
    pridaj(raz('oko', () => new T.SphereGeometry(1, 32, 24)), cierna, oc, [0, 0, 0], [0, 0, 0], [0.105, 0.125, 0.07]);
    if (cute) pridaj(raz('oko', () => 0), new T.MeshBasicMaterial({ color: '#7a3f22', transparent: true, opacity: 0.75 }), oc, [0, -0.045, 0.026], [0, 0, 0], [0.07, 0.058, 0.043]).castShadow = false; // hnedý odlesk v dúhovke
    const svetlo = new T.MeshBasicMaterial({ color: '#fff' });
    for (const [x, y, r] of cute ? [[0.03, 0.055, 0.036], [-0.036, -0.035, 0.018]] : [[0.035, 0.05, 0.032], [-0.035, -0.04, 0.015]]) pridaj(raz('oko', () => 0), svetlo, oc, [x - z * 0.015, y, cute ? 0.068 : 0.063], [0, 0, 0], [r, r, 0.014]).castShadow = false;
    if (zena) for (const [a, l] of [[0.5, 0.1], [0.95, 0.1]]) { const m = pridaj(raz('riasa', () => new T.CapsuleGeometry(0.011, 1, 4, 8)), mat('#2b1d18'), oc, [z * (0.085 + 0.035 * a), 0.125 - 0.05 * a, 0.035], [0, 0, -z * a], cute ? [0.6, l * 0.75, 0.6] : [1, l, 1]); m.castShadow = false; }
    if (!cute) pridaj(gula, mat('#f58f8f', { transparent: true, opacity: 0.55, depthWrite: false }), hlavaG, [z * 0.51, s.hy - 0.17, 0.475], [0, z * 0.75, 0], [0.12, 0.075, 0.075]).castShadow = false;
  }
  pridaj(gula, mat('#e0607a', { roughness: 0.3 }), hlavaG, [0, s.hy + nos.y, nos.z], [0, 0, 0], [0.068 * nos.r, 0.05 * nos.r, 0.045]);
  const pysk = new T.Group(); pysk.position.set(0, s.hy + nos.y, nos.z); pysk.scale.setScalar(cute ? 0.62 : 1); hlavaG.add(pysk);
  const tmava = mat('#7a4336');
  for (const z of [-1, 1]) pridaj(raz('usta', () => new T.TorusGeometry(0.068, 0.0135, 8, 20, Math.PI)), tmava, pysk, [z * 0.068, -0.1, -0.003], [-0.12, z * 0.2, Math.PI]);
  pridaj(raz('zub', () => new T.BoxGeometry(0.075, 0.07, 0.025)), biela, pysk, [0, -0.16, -0.025], [-0.2, 0, 0]);
  pridaj(raz('sk', () => new T.BoxGeometry(0.006, 0.07, 0.027)), mat('#cbb8a6'), pysk, [0, -0.16, -0.024], [-0.2, 0, 0]);

  // oblečenie
  const [bx, by, bz] = s.b, obleci = (y0, y1, hr, sirka = () => 0) => (x, y, z) => { const r = sirka(y); return prienik(elips(x, y - s.by, z, bx + hr + r, by + hr, bz + hr + r), max(y0 - y, y - y1), 0.05); };
  const odev = (n, f, m) => pridaj(raz(n + k, () => (papier ? plosky(f, [0, 0.62, 0], 3) : siet(f, [-1.1, -0.1, -1], [1.1, 1.3, 1], 0.032))), m);
  if (zena) {
    const sukna = o => (x, y, z) => { const r = mix(s.sukna || 0.62, bx * 0.72, hrana(0.2, 0.95, y)) + 0.05 + o, a = Math.atan2(z, x); return prienik(spoj((hypot(x, z * 1.12) - r - 0.022 * Math.sin(a * 11) * hrana(0.65, 0.2, y)) * 0.85, elips(x, y - s.by, z, bx + 0.055 + o, by + 0.05, bz + 0.055 + o), 0.08), max(0.2 - o * 2.2 - y, y - (o ? 0.27 : 1.08)), 0.06); };
    odev('saty', sukna(0), latka); if (!papier) odev('lem', sukna(0.012), biela);
    for (const [a, y] of [[-0.75, 0.55], [-0.3, 0.75], [0.15, 0.5], [0.55, 0.72], [0.95, 0.52], [-1.15, 0.74]]) { const S = sukna(0); let r = 1.2; for (let i = 0; i < 40; i++) r -= S(Math.sin(a) * r, y, Math.cos(a) * r) * 0.8; pridaj(gula, biela, telo, [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], [0.04, 0.04, 0.016]).castShadow = false; }
  } else {
    odev('mikina', obleci(0.2, 1.12, 0.05), latka);
    if (!papier) odev('lemm', obleci(0.17, 0.27, 0.06), mat(new T.Color(farba).multiplyScalar(0.72)));
    pridaj(raz('kapucna' + papier, () => new T.TorusGeometry(0.4, 0.14, papier ? 5 : 16, papier ? 9 : 40)), latka, telo, [0, cute ? 0.93 : 0.98, -0.08], [Math.PI / 2 + 0.28, 0, 0], cute ? [0.85, 0.8, 0.9] : [1, 0.95, 1]);
    pridaj(raz('vrecko', () => new T.CapsuleGeometry(0.1, 0.24, 6, 16)), mat(new T.Color(farba).multiplyScalar(0.82)), telo, [0, 0.46, bz + 0.012], [0, 0, Math.PI / 2], [1.2, 1, 0.45]);
    for (const z of [-1, 1]) pridaj(raz('snurka', () => new T.CapsuleGeometry(0.016, 0.17, 4, 8)), biela, telo, [z * 0.09, 0.76, bz + 0.035], [-0.22, 0, z * 0.08]);
  }
  // doplnky
  if (zena) {
    const kvet = new T.Group(); kvet.position.set(0.44, s.hy + 0.5, cute ? 0.34 : 0.26); kvet.rotation.set(-0.35, 0.45, -0.2); hlavaG.add(kvet);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; pridaj(gula, latka, kvet, [Math.sin(a) * 0.125, Math.cos(a) * 0.125, 0], [0, 0, -a], [0.085, 0.105, 0.04]); }
    pridaj(gula, mat('#ffd23e'), kvet, [0, 0, 0.035], [0, 0, 0], [0.07, 0.07, 0.05]);
  } else if (lesk) {
    pridaj(raz('obluk', () => new T.TorusGeometry(0.76, 0.045, 12, 48, Math.PI)), mat('#2a2f3a'), hlavaG, [0, s.hy + 0.02, 0.06], [-0.08, 0, 0], [1, 0.98, 1]);
    for (const z of [-1, 1]) { pridaj(raz('slu', () => new T.CylinderGeometry(0.2, 0.2, 0.13, 32)), latka, hlavaG, [z * 0.8, s.hy - 0.03, 0.06], [0, 0, Math.PI / 2]); pridaj(raz('slu2', () => new T.TorusGeometry(0.17, 0.055, 12, 32)), mat('#2a2f3a'), hlavaG, [z * 0.74, s.hy - 0.03, 0.06], [0, Math.PI / 2, 0]); }
  }
  // ruky, nohy, chvostík
  const konc = [];
  for (const z of [-1, 1]) {
    const ruka = new T.Group(); ruka.position.set(z * (bx * 0.8), 0.92, 0.04); ruka.rotation.set(-0.5, 0, z * 0.42); if (cute) ruka.scale.setScalar(0.82); telo.add(ruka);
    pridaj(raz('rukav' + papier, () => new T.CapsuleGeometry(0.14, 0.24, papier ? 1 : 8, papier ? 6 : 20)), latka, ruka, [0, -0.15, 0]); pridaj(gula, ruzova, ruka, [0, -0.38, 0.02], [0, 0, 0], [0.095, 0.1, 0.095]);
    const noha = new T.Group(); noha.position.set(z * (s.nohy || 0.25), 0.22, 0); g.add(noha);
    if (lesk) { pridaj(gula, biela, noha, [0, -0.1, 0.08], [0, 0, 0], [0.18, 0.13, 0.27]); pridaj(raz('podr', () => new T.CapsuleGeometry(0.165, 0.2, 6, 20)), latka, noha, [0, -0.19, 0.08], [Math.PI / 2, 0, 0], [1.08, 1.05, 0.22]); } else pridaj(gula, ruzova, noha, [0, -0.13, 0.12], [0, 0, 0], cute ? [0.135, 0.09, 0.22] : [0.17, 0.095, 0.27]);
    konc.push({ ruka, noha, z });
  }
  if (cute) { const ch = chlpata(0.1, 0.1, 0.1, srstC.svetla, 0.1); ch.position.set(0, 0.4, -bz - 0.12); telo.add(ch); } else pridaj(gula, mat(srstC.svetla), telo, [0, 0.4, -bz - 0.09], [0, 0, 0], [0.11, 0.11, 0.11]);

  g.userData = {
    // cas v sekundách; beh 0 = stojí a dýcha, 1 = beží
    hyb(cas, beh) {
      const f = cas * 13, d = Math.sin(cas * 2.4 + (zena ? 1 : 0));
      telo.position.y = mix(d * 0.012, abs(Math.sin(f)) * 0.13, beh); telo.rotation.x = 0.16 * beh; telo.rotation.z = Math.sin(f) * 0.05 * beh; hlavaG.rotation.z = mix(d * 0.025, 0, beh);
      const zmurk = (cas + (zena ? 1.3 : 0.5)) % 3.7 < 0.12 ? 0.1 : 1; oci.forEach(o => { o.scale.y = zmurk; });
      for (const { ruka, noha, z } of konc) { const p = Math.sin(f) * z * beh; noha.rotation.x = p * 0.9; noha.position.y = 0.22 + max(0, -p) * 0.12 + telo.position.y * 0.5; noha.position.z = -p * 0.24; ruka.rotation.x = -0.5 + p * 0.9; }
    },
  };
  return g;
}

// Scéna: dvojica na planéte s poľami. Vráti ovládanie pre stránku.
export function scena3d(canvas, styl, { m, z }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(min(2, devicePixelRatio)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;
  const sc = new T.Scene(), kam = new T.PerspectiveCamera(26, 1, 0.1, 60);
  const okolie = new T.Scene(); okolie.background = new T.Color('#aebfca'); // odlesky: tri veľké „softboxy“
  for (const [p, v, c] of [[[0, 6, 0], [6, 0.1, 6], 9], [[-6, 2, 3], [0.1, 5, 4], 6], [[6, 1, 4], [0.1, 3, 2], 4]]) { const b = new T.Mesh(new T.BoxGeometry(...v), new T.MeshBasicMaterial({ color: new T.Color(c, c, c) })); b.position.set(...p); okolie.add(b); }
  sc.environment = new T.PMREMGenerator(r).fromScene(okolie, 0.04).texture; sc.environmentIntensity = 0.55;
  const slnko = new T.DirectionalLight('#fff1d6', 2.1); slnko.position.set(-3.5, 6, 5); slnko.castShadow = true; slnko.shadow.mapSize.set(2048, 2048); slnko.shadow.radius = 5; slnko.shadow.normalBias = 0.03; Object.assign(slnko.shadow.camera, { left: -3, right: 3, top: 3.5, bottom: -2 });
  const protisvetlo = new T.DirectionalLight('#bfe6ff', 1.5); protisvetlo.position.set(4, 3, -4); sc.add(slnko, protisvetlo, new T.HemisphereLight('#dff3ff', '#7da868', 0.4));

  // planéta ako koleso s poľami
  const P = 6, svet = new T.Group(); svet.position.y = -P; sc.add(svet);
  const pevny = (geo, c, o = {}) => { const x = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, roughness: 0.9, ...o })); x.receiveShadow = x.castShadow = true; return x; };
  const zem = pevny(new T.CylinderGeometry(P - 0.05, P - 0.05, 4.2, 120), '#4f9e40'); zem.rotation.x = Math.PI / 2; zem.position.z = -0.6; svet.add(zem);
  const FARBY = ['#eab020', '#1f7a4c', '#c9341f', '#1f7a4c', '#bd3570', '#1f7a4c', '#2066b0'], N = 35;
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, d = new T.Group(); d.rotation.z = -a; svet.add(d);
    const p = pevny(new T.BoxGeometry(0.98, 0.12, 1.5), FARBY[i % 7]); p.position.set(0, P - 0.055, 0.35); d.add(p);
    if (i % 2 === 0) { const s = new T.Group(); s.position.set(0, P - 0.05, -1.9); s.scale.setScalar(0.8 + (i * 7 % 5) * 0.09); d.add(s); const kmen = pevny(new T.CylinderGeometry(0.07, 0.09, 0.6, 8), '#7a5138'); kmen.position.y = 0.3; const kor = pevny(new T.IcosahedronGeometry(0.42, styl === 'papier' ? 1 : 4), i % 4 === 0 ? '#f29bb5' : '#4f9f55', { flatShading: styl === 'papier' }); kor.position.y = 0.95; kor.scale.y = 1.2; s.add(kmen, kor); }
  }
  let par = [], otoc = 0, beh = 0, ciel = 0;
  const oblec = (fm, fz) => { par.forEach(x => sc.remove(x)); par = [skrecok3d(styl, fm, false), skrecok3d(styl, fz, true)]; par.forEach((x, i) => { x.position.set(i ? 0.93 : -0.93, 0.005 - 0.07, 0.35); sc.add(x); }); };
  oblec(m, z);
  const kresli = cas => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w && (canvas.width !== Math.round(w * r.getPixelRatio()) || canvas.height !== Math.round(h * r.getPixelRatio()))) { r.setSize(w, h, false); kam.aspect = w / h; }
    kam.position.set(0, 1.75, max(8.4, 10.2 / (kam.aspect || 1))); kam.lookAt(0, 0.9, 0); kam.updateProjectionMatrix();
    beh += (ciel - beh) * 0.12;
    par.forEach((x, i) => { x.rotation.y = otoc + mix(i ? -0.16 : 0.16, 1.05, beh); x.userData.hyb(cas, beh); });
    svet.rotation.z += 0.012 * beh;
    r.render(sc, kam);
  };
  return {
    kresli, oblec, bez(on) { ciel = on ? 1 : 0; }, get pokojny() { return beh < 0.01 && !ciel; },
    otoc(d) { otoc += d; },
    // malý portrét na priehľadnom pozadí – tak by sa použil v kartách hráčov
    portret(i, px) {
      const vel = r.getSize(new T.Vector2()), pr = r.getPixelRatio(), k2 = new T.PerspectiveCamera(20, 1, 0.1, 40), x = par[i];
      svet.visible = false; par[1 - i].visible = false; const ry = x.rotation.y; x.rotation.y = 0.2;
      k2.position.set(x.position.x, 1.5, 7.3); k2.lookAt(x.position.x, 1.02, 0.3); r.setPixelRatio(1); r.setSize(px, px, false); r.render(sc, k2);
      const url = canvas.toDataURL(); x.rotation.y = ry; svet.visible = par[1 - i].visible = true; r.setPixelRatio(pr); r.setSize(vel.x, vel.y, false);
      return url;
    },
  };
}
