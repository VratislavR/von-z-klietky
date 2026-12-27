// Elegantný pár: prirodzene stavaný škrečok a škrečica s jemnou srsťou, malými očami, fúzikmi a šitým oblečením.
// Mierka: chodidlá na y = 0, výška ~2; hlava má vlastný stred v (0, HY, 0), tvár smeruje na +z.
import * as T from '../vendor/three/three.module.min.js';
import { mix, hrana, elips, spoj, prienik, siet, plys } from './skrecok3d.js';

const { abs, min, max, hypot } = Math, HY = 1.555;
const pamat = {}, raz = (k, f) => (pamat[k] ??= f());
const usecka = (x, y, z, a, b, r) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = min(1, max(0, ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); return hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t) - r; };

const FARBY = {
  m: { zaklad: '#94663a', temeno: '#54361f', bok: '#432a1a', svetla: '#e9d8bb', okoSv: '#b98f5e' },
  z: { zaklad: '#b89771', temeno: '#80603f', bok: '#7a5b41', svetla: '#f3e8d5', okoSv: '#dac09a' },
};

// ---------- hlava: lebka, líca, ňufák, bradička, krk ----------
const hlava = zena => (x, y, z) => {
  const q = abs(x), sir = zena ? 0.94 : 1;
  let d = elips(x, y - 0.07, z + 0.06, 0.335 * sir, 0.275, 0.36);
  d = spoj(d, elips(q - 0.212 * sir, y + 0.13, z - 0.03, 0.238, 0.19, 0.25), 0.14);
  d = spoj(d, elips(x, y - 0.0, z - 0.24, 0.135, 0.115, 0.2), 0.14);
  d = spoj(d, elips(x, y + 0.075, z - 0.31, 0.15, 0.115, 0.13), 0.1);
  d = spoj(d, elips(q - 0.052, y + 0.1, z - 0.395, 0.066, 0.05, 0.05), 0.05);
  d = spoj(d, elips(x, y + 0.175, z - 0.33, 0.075, 0.045, 0.06), 0.06);
  return spoj(d, elips(x, y + 0.36, z + 0.05, 0.235, 0.22, 0.215), 0.12);
};
const OKO = { x: 0.196, y: 0.085, r: 0.047 }, NOS = -0.03;
const povrch = (f, x, y) => { let z = 0.8; for (let i = 0; i < 70; i++) z -= f(x, y, z) * 0.6; return z; };

function farbaHlavy(zena, zOka) {
  const f = Object.fromEntries(Object.entries(FARBY[zena ? 'z' : 'm']).map(([k, v]) => [k, new T.Color(v)]));
  return (x, y, z) => {
    const q = abs(x), c = f.zaklad.clone();
    c.lerp(f.temeno, 0.85 * hrana(0.1, 0.32, y + 0.12 * hrana(0.15, -0.2, z) - q * 0.12) * hrana(0.42, 0.2, z));
    c.lerp(f.okoSv, 0.8 * hrana(0.13, 0.05, hypot(q - OKO.x - 0.005, y - OKO.y + 0.01, z - zOka)));            // svetlejšie okolo oka
    c.lerp(f.svetla, 0.42 * hrana(0.06, 0.01, hypot((q - 0.165) * 0.9, (y - 0.172) * 1.3)) * hrana(0.05, 0.15, z)); // obočie
    c.lerp(f.bok, 0.62 * hrana(0.075, 0.02, abs(z + 0.06 + (y + 0.1) * 0.55)) * hrana(0.05, -0.02, y) * hrana(-0.3, -0.18, y) * hrana(0.2, 0.32, q)); // tmavý lícny pásik škrečka zlatého
    c.lerp(f.svetla, hrana(-0.08, -0.2, y + 0.07 * hrana(0.22, 0.34, z) * -1 + 0.03 * Math.sin(q * 14)));       // brada a spodok líc
    return c.lerp(f.svetla, 0.8 * hrana(0.26, 0.38, z) * hrana(0.03, -0.05, y) * hrana(0.17, 0.08, q));        // svetlý ňufák
  };
}

// Srsť: vrstvy siete posunuté po normále a učesané smerom od nosa dozadu; farba vlásku kolíše a hrot je svetlejší.
function srst(geo, dlzka, VRSTIEV) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  m.customProgramCacheKey = () => 'par' + dlzka;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float vrstva; attribute float srst; varying float vV; varying vec3 vP;')
      .replace('#include <begin_vertex>', `vec3 ces = normalize(position - vec3(0., .02, .5)) + vec3(0., -.35, 0.); ces -= normal * dot(ces, normal);
        float dl = srst * ${dlzka.toFixed(3)};
        vec3 transformed = position + dl * (normal * vrstva * .62 + ces * vrstva * vrstva * .95 + .16 * vrstva * vrstva * vec3(sin(position.y * 31. + position.z * 17.), sin(position.x * 27.), sin(position.x * 23. + position.y * 19.)));
        vV = vrstva; vP = position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vV; varying vec3 vP;
      float nah(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = vP * 185.; vec3 b = floor(q); float vlas = nah(b), ton = nah(floor(vP * 60.)), tmavy = step(.72, nah(b + 7.));
      if (vV > 0. && (vlas < vV * .9 || length(fract(q) - .5) > .8 * (1.12 - vV))) discard;
      diffuseColor.rgb *= mix(.5, 1.16, pow(vV, .8)) * mix(.84, 1.12, vlas) * mix(.92, 1.06, ton) * (1. - .3 * tmavy * vV);`);
  };
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; Object.assign(g.attributes, geo.attributes);
  g.setAttribute('vrstva', new T.InstancedBufferAttribute(Float32Array.from({ length: VRSTIEV }, (_, i) => i / (VRSTIEV - 1)), 1)); g.instanceCount = VRSTIEV;
  const x = new T.Mesh(g, m); x.frustumCulled = false; return x;
}

// ---------- trup a strih oblečenia ----------
const trup = zena => (x, y, z) => {
  const h = elips(x, y - 0.74, z - 0.015, zena ? 0.3 : 0.34, 0.32, zena ? 0.275 : 0.31), p = elips(x, y - 1.08, z + 0.01, zena ? 0.235 : 0.275, 0.27, zena ? 0.2 : 0.22);
  return spoj(h, p, zena ? 0.16 : 0.24);
};
const GOMBIK = 0.8;
const vystrih = (y, zena) => (y > GOMBIK ? 0.02 + (y - GOMBIK) * 0.46 : 0.02 + (GOMBIK - y) * (zena ? 0.3 : 0.42)); // ako ďaleko od stredu je okraj saka

// jemne = plný detail na portrét zblízka; do obrázkov v hre stačí redšia sieť a menej vrstiev srsti
export function par3d(farba, zena, jemne = true) {
  const k = zena ? 'z' : 'm', g = new T.Group(), telo = new T.Group(); g.add(telo);
  const latka = (c, o = {}) => plys({ color: c, sheen: 0.22, ...o }, false), F = FARBY[k];
  const pridaj = (geo, m, kam = telo, p = [0, 0, 0], r = [0, 0, 0], sc = [1, 1, 1]) => { const x = new T.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r); x.scale.set(...sc); x.castShadow = x.receiveShadow = true; kam.add(x); return x; };
  const gula = raz('gula', () => new T.SphereGeometry(1, 32, 24)), rurka = (b, r, s = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(b.map(p => new T.Vector3(...p))), s, r, 8);
  const sako = new T.Color(farba).lerp(new T.Color('#141a28'), 0.55), B = trup(zena), H = hlava(zena);
  const vlna = latka(sako), klopa = latka(sako.clone().multiplyScalar(0.72)), biela = new T.MeshStandardMaterial({ color: '#eee8dc', roughness: 0.8 }), zlato = new T.MeshStandardMaterial({ color: '#d8a948', metalness: 1, roughness: 0.28 });

  // hlava
  const hl = new T.Group(); hl.position.set(0, HY, 0); telo.add(hl);
  const zOka = raz('zo' + k, () => povrch(H, OKO.x, OKO.y)), zNosa = raz('zn' + k, () => povrch(H, 0, NOS));
  const geoH = raz('h' + k + jemne, () => {
    const ge = siet(H, [-0.56, -0.62, -0.52], [0.56, 0.45, 0.58], jemne ? 0.0145 : 0.021, farbaHlavy(zena, zOka)), p = ge.attributes.position, d = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) { const x = abs(p.getX(i)), y = p.getY(i), z = p.getZ(i); // krátka na ňufáku a pri očiach, dlhšia na lícach a krku
      d[i] = mix(0.16, 1, min(hrana(0.05, 0.13, hypot(x - OKO.x, y - OKO.y, z - zOka)), hrana(0.06, 0.34, hypot(x * 0.8, y + 0.06, z - zNosa)))) * mix(1, 1.45, hrana(0.05, -0.25, y) * hrana(0.3, 0, z)); }
    ge.setAttribute('srst', new T.BufferAttribute(d, 1)); return ge;
  });
  hl.add(srst(geoH, 0.085, jemne ? 34 : 20)); pridaj(geoH, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), hl).scale.setScalar(0.997);

  // uši: tenké misky, zvnútra ružové
  const usi = [];
  for (const z of [-1, 1]) {
    const u = new T.Group(); u.position.set(z * 0.258, 0.262, -0.1); u.rotation.set(-0.12, z * 0.5, -z * 0.42); hl.add(u); usi.push(u);
    const miska = raz('ucho', () => { const e = new T.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, 1.75); e.rotateX(-Math.PI / 2); return e; });
    pridaj(miska, latka(F.zaklad), u, [0, 0.055, 0], [0, 0, 0], [0.1, 0.112, 0.055]);
    pridaj(miska, new T.MeshStandardMaterial({ color: '#b97f70', emissive: '#6b2a1e', emissiveIntensity: 0.12, roughness: 0.8, side: T.BackSide }), u, [0, 0.055, 0.001], [0, 0, 0], [0.098, 0.11, 0.053]).castShadow = false;
  }

  // oči: malé, tmavohnedé, s viečkom a prirodzeným odleskom
  const oci = [];
  for (const z of [-1, 1]) {
    const o = new T.Group(); o.position.set(z * OKO.x, OKO.y, zOka + 0.002); o.rotation.set(-0.05, z * 0.72, 0); o.scale.setScalar(0.86); hl.add(o); oci.push(o);
    pridaj(gula, new T.MeshStandardMaterial({ color: '#2a1a14', roughness: 0.7 }), o, [0, 0, -0.006], [0, 0, 0], [OKO.r * 1.17, OKO.r * 1.14, OKO.r * 0.72]).castShadow = false;
    pridaj(gula, new T.MeshPhysicalMaterial({ color: '#1a0d08', roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 }), o, [0, 0, 0], [0, 0, 0], [OKO.r, OKO.r * 0.97, OKO.r * 0.84]);
    pridaj(gula, new T.MeshBasicMaterial({ color: '#6b3a1d', transparent: true, opacity: 0.55 }), o, [0, -0.014, 0.0165], [0, 0, 0], [0.026, 0.019, 0.0215]).castShadow = false; // teplý hnedý lesk
    pridaj(gula, new T.MeshBasicMaterial({ color: '#fffaf0' }), o, [-0.012 - z * 0.008, 0.017, 0.0345], [0, 0, 0], [0.0095, 0.011, 0.004]).castShadow = false;
    pridaj(raz('viecko', () => new T.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.2)), latka(F.zaklad), o, [0, 0.001, 0], [0.1, 0, -z * (zena ? 0.2 : 0.06)], [OKO.r * 1.2, OKO.r * 1.17, OKO.r * 0.98]).castShadow = false;
    if (zena) for (const a of [0.55, 0.9, 1.25]) pridaj(raz('riasa', () => new T.ConeGeometry(0.0022, 0.03, 5)), new T.MeshBasicMaterial({ color: '#2a1a14' }), o, [z * Math.sin(a) * 0.062, Math.cos(a) * 0.062, 0.012], [0.3, 0, -z * a]).castShadow = false;
  }

  // nos, ústa, fúziky
  const nos = new T.Group(); nos.position.set(0, NOS, zNosa); hl.add(nos);
  const koza = new T.MeshPhysicalMaterial({ color: zena ? '#d98f88' : '#c67b72', roughness: 0.42, clearcoat: 0.25 });
  pridaj(raz('nos', () => siet((x, y, z) => spoj(elips(x, y - 0.006, z, 0.04, 0.019, 0.024), elips(x, y + 0.012, z, 0.019, 0.022, 0.022), 0.02), [-0.06, -0.05, -0.04], [0.06, 0.045, 0.045], 0.004)), koza, nos, [0, 0, 0.012]);
  for (const z of [-1, 1]) pridaj(gula, new T.MeshStandardMaterial({ color: '#5a2b28', roughness: 0.9 }), nos, [z * 0.021, 0.0, 0.029], [0, z * 0.5, z * 0.5], [0.0075, 0.0048, 0.005]).castShadow = false;
  const ustaM = new T.MeshStandardMaterial({ color: '#4d2a22', roughness: 0.8 }), naHlave = (x, y, o = 0.012) => [x, y, povrch(H, x, y) + o];
  pridaj(raz('ryha' + k, () => rurka([naHlave(0, -0.062, 0.018), naHlave(0, -0.09), naHlave(0, -0.122)], 0.0027)), ustaM, hl).castShadow = false;
  for (const z of [-1, 1]) { const h = zena ? 0.013 : z > 0 ? 0.017 : 0.008; pridaj(raz('ust' + k + z, () => rurka([naHlave(0, -0.121), naHlave(z * 0.024, -0.133), naHlave(z * 0.052, -0.131 + h * 0.4), naHlave(z * 0.076, -0.116 + h)], 0.0031)), ustaM, hl).castShadow = false; } // jeho úsmev je jemne na jednu stranu
  const fuz = new T.MeshStandardMaterial({ color: '#fbf6ea', roughness: 0.4, transparent: true, opacity: 0.8 });
  for (const z of [-1, 1]) for (let i = 0; i < 7; i++) { const r = Math.floor(i / 3), y = -0.075 - r * 0.02, x = 0.07 + (i % 3) * 0.018, l = 0.3 + ((i * 5) % 4) * 0.04, sm = 0.1 - i * 0.045;
    pridaj(raz('fuz' + k + z + i, () => rurka([naHlave(z * x, y, 0), [z * (x + l * 0.45), y + sm * 0.6 + 0.02, zNosa - 0.02], [z * (x + l), y + sm - 0.035, zNosa - 0.13]], 0.0016, 16)), fuz, hl).castShadow = false; }

  // ---------- oblečenie ----------
  const od = [-0.52, 0.32, -0.46], po = [0.52, 1.36, 0.5], strih = (n, f, kr = 0.0155, a = od, b = po) => raz(n + k, () => siet(f, a, b, kr));
  pridaj(strih('kosela', (x, y, z) => prienik(B(x, y, z) - 0.014, max(0.5 - y, y - 1.26), 0.03)), biela);
  pridaj(strih('golier', (x, y, z) => { const r = hypot(x, (z + 0.02) * 1.08) - 0.225 - (1.27 - y) * 0.35; return max(max(abs(r) - 0.011, abs(y - 1.225) - 0.055 - 0.05 * hrana(0.12, 0.02, abs(x)) * hrana(0, 0.1, z)), z > 0 ? 0.022 + max(0, 1.27 - y) * 0.55 - abs(x) : -1); }, 0.009, [-0.32, 1.12, -0.32], [0.32, 1.34, 0.32]), biela);
  if (!zena) {
    pridaj(strih('vesta', (x, y, z) => prienik(B(x, y, z) - 0.03, max(0.52 + abs(x) * 0.25 - y, y - 0.93 - abs(x) * 1.25), 0.02)), latka('#86633a'));
    for (const y of [0.88, 0.78, 0.68]) pridaj(gula, zlato, telo, [0, y, povrch(B, 0, y) + 0.034], [0, 0, 0], [0.013, 0.013, 0.007]);
  } else { // sukňa v tlmenom tvíde
    pridaj(strih('sukna', (x, y, z) => { const a = Math.atan2(z, x), r = mix(0.35, 0.285, hrana(0.34, 0.8, y)) + 0.008 * Math.sin(a * 16) * hrana(0.75, 0.4, y); return prienik((hypot(x, z * 1.08) - r) * 0.9, max(0.335 - y, y - 0.86), 0.02); }), latka('#8b7a68'));
  }
  const plast = (hr, x, y, z) => B(x, y, z) - hr - (zena ? 0.045 * hrana(0.72, 0.5, y) : 0);
  pridaj(strih('sako', (x, y, z) => prienik(plast(0.055, x, y, z), max((zena ? 0.5 : 0.44) - y, y - 1.25, z > -0.02 ? (vystrih(y, zena) - abs(x)) * 0.85 : -1), 0.022)), vlna);
  pridaj(strih('klopy', (x, y, z) => { const q = abs(x) - vystrih(y, zena), sirka = 0.105 * hrana(GOMBIK, 1.08, y) + 0.012;
    return max(plast(0.071, x, y, z), GOMBIK + 0.02 - y, y - 1.24, z > -0.06 ? max(-q - 0.004, q - sirka) * 0.8 : 1); }, 0.0085, [-0.32, 0.78, -0.08], [0.32, 1.27, 0.46]), klopa);
  pridaj(gula, zlato, telo, [0.03, GOMBIK - 0.02, povrch(B, 0.03, GOMBIK) + 0.062], [0, 0, 0], [0.017, 0.017, 0.008]);
  // spoločný znak páru: zlaté slnečnicové semienko na klope
  const sx = zena ? 0.165 : 0.175, sy = 1.06; pridaj(gula, zlato, telo, [sx, sy, povrch(B, sx, sy) + 0.092], [-0.3, 0.6, -0.5], [0.015, 0.028, 0.011]);

  // motýlik / hodvábna mašľa
  const hodvab = new T.MeshPhysicalMaterial({ color: zena ? '#e6d6bd' : '#9c4420', roughness: 0.45, sheen: 0.6, sheenColor: '#ffe9d0' }), mas = new T.Group(); mas.position.set(0, 1.185, 0.285); mas.rotation.x = -0.12; telo.add(mas);
  const kridlo = raz('kridlo', () => siet((x, y, z) => { const t = min(1, max(0, x / 0.13)); return max(elips(x - 0.075, y, z, 0.08, mix(0.016, 0.052, t) + 0.006 * Math.sin(y * 160) * (1 - t), 0.026), -x) * 0.6; }, [-0.02, -0.08, -0.05], [0.18, 0.08, 0.05], 0.0075));
  for (const z of [-1, 1]) { pridaj(kridlo, hodvab, mas, [0, 0, 0], [0, -z * 0.25, z * (zena ? -0.22 : 0.03)], [z * (zena ? 0.9 : 1), 1, 1]); if (zena) pridaj(raz('stuha', () => new T.CapsuleGeometry(0.024, 0.13, 6, 14)), hodvab, mas, [z * 0.035, -0.105, 0], [0.12, 0, z * 0.22], [1, 1, 0.32]); }
  pridaj(gula, hodvab, mas, [0, 0, 0.014], [0, 0, 0], [0.023, 0.026, 0.02]);
  if (zena) for (const z of [-1, 1]) pridaj(gula, new T.MeshPhysicalMaterial({ color: '#fdf6ec', roughness: 0.18, clearcoat: 1, sheen: 0.5 }), usi[(z + 1) / 2], [z * 0.05, -0.035, 0.05], [0, 0, 0], [0.015, 0.015, 0.015]); // perlové náušnice

  // ---------- ruky a nohy ----------
  const konc = [], lab = latka(zena ? '#e8d6be' : '#d9c09c');
  const S = [0.02, 0, 0], L = [0.125, -0.25, 0.03], Z = [-0.045, -0.285, 0.265];
  const geoRuka = raz('ruka' + k, () => siet((x, y, z) => spoj(usecka(x, y, z, S, L, zena ? 0.088 : 0.1), usecka(x, y, z, L, Z, zena ? 0.072 : 0.08), 0.06), [-0.2, -0.45, -0.16], [0.3, 0.16, 0.42], 0.016));
  const geoLaba = raz('laba', () => siet((x, y, z) => { let d = elips(x, y, z, 0.05, 0.036, 0.055); for (let i = 0; i < 4; i++) d = spoj(d, usecka(x, y, z, [-0.03 + i * 0.02, 0, 0.03], [-0.04 + i * 0.027, -0.014, 0.082 - abs(i - 1.5) * 0.007], 0.0105), 0.014); return d; }, [-0.09, -0.06, -0.08], [0.09, 0.06, 0.12], 0.0065));
  for (const z of [-1, 1]) {
    const r = new T.Group(); r.position.set(z * (zena ? 0.225 : 0.265), 1.12, 0); r.scale.x = z; telo.add(r);
    pridaj(geoRuka, vlna, r);
    const zap = new T.Group(); zap.position.set(...Z); zap.lookAt(new T.Vector3(...Z).add(new T.Vector3(Z[0] - L[0], Z[1] - L[1], Z[2] - L[2]))); r.add(zap);
    pridaj(raz('manzeta', () => new T.CylinderGeometry(0.066, 0.064, 0.05, 28)), biela, zap, [0, 0, 0.068], [Math.PI / 2, 0, 0], zena ? [0.9, 1, 0.9] : [1, 1, 1]);
    pridaj(geoLaba, lab, zap, [0, -0.004, 0.125], [0.35, 0, 0.12]);
    const n = new T.Group(); n.position.set(z * 0.135, 0.5, 0); g.add(n);
    if (zena) pridaj(raz('noz', () => new T.CapsuleGeometry(0.052, 0.3, 6, 20)), latka('#3a3036'), n, [0, -0.26, 0]);
    else pridaj(raz('noh', () => new T.CylinderGeometry(0.135, 0.092, 0.44, 28)), latka('#3b3f49'), n, [0, -0.19, 0]);
    const topanka = raz('top' + k, () => siet((x, y, zz) => prienik(spoj(elips(x, y - 0.035, zz - 0.075, zena ? 0.064 : 0.078, zena ? 0.05 : 0.06, zena ? 0.135 : 0.155), elips(x, y - 0.06, zz + 0.02, zena ? 0.055 : 0.07, 0.07, 0.075), 0.05), -y, 0.012), [-0.12, -0.03, -0.13], [0.12, 0.16, 0.27], 0.011));
    pridaj(topanka, new T.MeshPhysicalMaterial({ color: zena ? '#5b2f2a' : '#6b4226', roughness: 0.35, clearcoat: 0.4 }), n, [0, -0.5, 0]);
    konc.push({ r, n, z });
  }

  g.userData = {
    hyb(cas, beh) {
      const t = cas + (zena ? 1.7 : 0), f = cas * 12, d = Math.sin(t * 1.9);
      telo.position.y = mix(d * 0.005, abs(Math.sin(f)) * 0.07, beh); telo.rotation.x = 0.1 * beh; telo.rotation.z = Math.sin(f) * 0.03 * beh;
      // on zvedavo nakláňa hlavu k nej, ona sa nežne dvíha k nemu; občas trhne nosom a uškom
      hl.rotation.set(Math.sin(t * 0.7) * 0.025 * (1 - beh), (zena ? -0.13 : 0.1) * (1 - beh) + Math.sin(t * 0.45) * 0.05 * (1 - beh), (zena ? 0.075 : -0.045) * (1 - beh) + d * 0.008);
      const zm = (t + 0.6) % 4.3, z2 = zm < 0.16 ? max(0.08, abs(zm - 0.08) / 0.08) : 1; oci.forEach(o => { o.scale.y = 0.86 * z2; });
      nos.position.y = NOS + ((t % 3.1) < 0.5 ? Math.sin(t * 40) * 0.0035 : 0);
      usi[zena ? 0 : 1].rotation.x = -0.12 + ((t % 5.3) < 0.25 ? Math.sin(t * 50) * 0.08 : 0);
      for (const { r, n, z } of konc) { const p = Math.sin(f) * z * beh; n.rotation.x = p * 0.75; n.position.y = 0.5 + max(0, -p) * 0.05; r.rotation.x = p * 0.55; }
    },
  };
  return g;
}
