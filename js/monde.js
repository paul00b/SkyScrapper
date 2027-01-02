// Le quartier : génération des immeubles + collisions (boîtes droites ou inclinées)
import { batirMurs } from './murs.js';
import { batirMagasins } from './magasins.js';
import { batirToits, MOTS_TOITS } from './toits.js';
import { MOTS_USINES } from './usines.js';
import { MOTS_CANAUX } from './canaux.js';
import { batirDessous, MOTS_DESSOUS, CLAIR } from './dessous.js';
import { M as MB } from './meubles.js';
import * as THREE from 'three';
import { quartiers, mobilierUrbain, solY, EAU, TROUS } from './quartiers.js';
export { solY, EAU };

export const ETAGE = 3.4;
// types de surface lus par le shader (voir rendu.js)
import { MOTS } from './mots.js';
export const T = { BETON: 0, LOGEMENT: 1, VERRE: 2, BRIQUE: 3, METAL: 4, TROTTOIR: 5, SOL: 7 };

export const C = {
  sable: [.50, .46, .38], gris: [.42, .43, .41], rose: [.52, .40, .33], blanc: [.60, .59, .54],
  brique: [.36, .17, .115], verre: [.30, .33, .33], sombre: [.20, .21, .20], rouille: [.27, .135, .075],
  acier: [.30, .31, .30], jaune: [.60, .39, .07], ocre: [.56, .37, .15], saumon: [.60, .32, .22], vertdeau: [.31, .45, .37], bleugris: [.27, .36, .45], creme: [.64, .57, .41], brun: [.33, .22, .15], rougeb: [.44, .13, .08], tuile: [.40, .17, .10], ardoise: [.15, .17, .20], bitume: [.115, .118, .115], trottoir: [.36, .36, .33],
};

export function hasard(graine) {
  let a = graine >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ------------------------------------------------------------------ collisions */
export class Collisions {
  constructor(boites) {
    this.b = boites; this.cell = 8; this.grille = new Map(); this.tampon = new Uint32Array(boites.length); this.n = 1;
    boites.forEach((b, i) => {
      let ex = b.hx, ey = b.hy, ez = b.hz;
      if (b.m) { const m = b.m; ex = Math.abs(m[0]) * b.hx + Math.abs(m[1]) * b.hy + Math.abs(m[2]) * b.hz; ey = Math.abs(m[3]) * b.hx + Math.abs(m[4]) * b.hy + Math.abs(m[5]) * b.hz; ez = Math.abs(m[6]) * b.hx + Math.abs(m[7]) * b.hy + Math.abs(m[8]) * b.hz; }
      b.y0 = b.y - ey; b.y1 = b.y + ey;
      const c = this.cell;
      for (let gx = Math.floor((b.x - ex) / c); gx <= Math.floor((b.x + ex) / c); gx++)
        for (let gz = Math.floor((b.z - ez) / c); gz <= Math.floor((b.z + ez) / c); gz++) {
          const k = (gx + 512) * 1024 + gz + 512; let l = this.grille.get(k); if (!l) this.grille.set(k, l = []); l.push(i);
        }
    });
  }
  ajouter(b) {
    const i = (this.trous ??= []).pop() ?? this.b.length; this.b[i] = b; if (i >= this.tampon.length) { const t = new Uint32Array(i + 512); t.set(this.tampon); this.tampon = t; } let ex = b.hx, ey = b.hy, ez = b.hz; if (b.m) { const m = b.m; ex = Math.abs(m[0]) * b.hx + Math.abs(m[1]) * b.hy + Math.abs(m[2]) * b.hz; ey = Math.abs(m[3]) * b.hx + Math.abs(m[4]) * b.hy + Math.abs(m[5]) * b.hz; ez = Math.abs(m[6]) * b.hx + Math.abs(m[7]) * b.hy + Math.abs(m[8]) * b.hz; } b.y0 = b.y - ey; b.y1 = b.y + ey; b.ks = []; const c = this.cell;
    for (let gx = Math.floor((b.x - ex) / c); gx <= Math.floor((b.x + ex) / c); gx++) for (let gz = Math.floor((b.z - ez) / c); gz <= Math.floor((b.z + ez) / c); gz++) { const k = (gx + 512) * 1024 + gz + 512; let l = this.grille.get(k); if (!l) this.grille.set(k, l = []); l.push(i); b.ks.push(k); } return i;
  }
  retirer(i) { const b = this.b[i]; if (!b?.ks) return; for (const k of b.ks) { const l = this.grille.get(k), j = l.indexOf(i); if (j >= 0) l.splice(j, 1); } this.b[i] = null; this.trous.push(i); }
  // lancer de rayon. Renvoie {t,nx,ny,nz,sol} ou null
  rayon(ox, oy, oz, dx, dy, dz, max, avecSol = true) {
    let best = max, nx = 0, ny = 0, nz = 0, trouve = null; const st = ++this.n, c = this.cell;
    if (avecSol && dy < 0 && oy > -1.6) { let h = 0, t = -oy / dy; for (let i = 0; i < 4; i++) { h = solY(ox + dx * t, oz + dz * t); if (h < -1e5) break; t = (h - oy) / dy; } if (h > -1e5 && t >= 0 && t < best) { best = t; ny = 1; trouve = 'sol'; } }
    let gx = Math.floor(ox / c), gz = Math.floor(oz / c);
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = dx ? Math.abs(c / dx) : Infinity, tdz = dz ? Math.abs(c / dz) : Infinity;
    let tx = dx ? ((gx + (dx > 0 ? 1 : 0)) * c - ox) / dx : Infinity, tz = dz ? ((gz + (dz > 0 ? 1 : 0)) * c - oz) / dz : Infinity;
    let t = 0; const fines = this.sansRampe;
    while (t <= best) {
      const l = this.grille.get((gx + 512) * 1024 + gz + 512);
      if (l) for (const i of l) {
        if (this.tampon[i] === st) continue; this.tampon[i] = st;
        const b = this.b[i]; if (fines && b.fin) continue; let px = ox - b.x, py = oy - b.y, pz = oz - b.z, rx = dx, ry = dy, rz = dz; const m = b.m;
        if (m) { const a = px, d = py, e = pz; px = m[0] * a + m[3] * d + m[6] * e; py = m[1] * a + m[4] * d + m[7] * e; pz = m[2] * a + m[5] * d + m[8] * e; rx = m[0] * dx + m[3] * dy + m[6] * dz; ry = m[1] * dx + m[4] * dy + m[7] * dz; rz = m[2] * dx + m[5] * dy + m[8] * dz; }
        const ix = 1 / (rx || 1e-9), iy = 1 / (ry || 1e-9), iz = 1 / (rz || 1e-9);
        const ax = (-Math.sign(ix) * b.hx - px) * ix, bx = (Math.sign(ix) * b.hx - px) * ix;
        const ay = (-Math.sign(iy) * b.hy - py) * iy, by = (Math.sign(iy) * b.hy - py) * iy;
        const az = (-Math.sign(iz) * b.hz - pz) * iz, bz = (Math.sign(iz) * b.hz - pz) * iz;
        const e = Math.max(ax, ay, az), s = Math.min(bx, by, bz);
        if (e > s || e < 0 || e >= best) continue;
        best = e; trouve = b; let a = 0, d = 0, f = 0; if (e === ax) a = -Math.sign(rx); else if (e === ay) d = -Math.sign(ry); else f = -Math.sign(rz);
        if (m) { nx = m[0] * a + m[1] * d + m[2] * f; ny = m[3] * a + m[4] * d + m[5] * f; nz = m[6] * a + m[7] * d + m[8] * f; } else { nx = a; ny = d; nz = f; }
      }
      if (tx < tz) { t = tx; tx += tdx; gx += sx; } else { t = tz; tz += tdz; gz += sz; }
    }
    return trouve ? { t: best, nx, ny, nz, sol: trouve === 'sol', b: trouve === 'sol' ? null : trouve } : null;
  }
  proches(x0, x1, y0, y1, z0, z1) {
    const st = ++this.n, c = this.cell, r = [];
    for (let gx = Math.floor(x0 / c); gx <= Math.floor(x1 / c); gx++) for (let gz = Math.floor(z0 / c); gz <= Math.floor(z1 / c); gz++) {
      const l = this.grille.get((gx + 512) * 1024 + gz + 512); if (!l) continue;
      for (const i of l) { if (this.tampon[i] === st) continue; this.tampon[i] = st; const b = this.b[i]; if (b.y1 < y0 || b.y0 > y1) continue; r.push(b); }
    }
    return r;
  }
  // capsule verticale (pieds en x,y,z) contre une boîte : {d (enfoncement), nx,ny,nz} ou null
  capsule(b, x, y, z, r, h) {
    const m = b.m; let ax = x - b.x, az = z - b.z, a0 = y + r - b.y, a1 = y + h - r - b.y;
    if (!m) {
      const cx = clamp(ax, -b.hx, b.hx), cz = clamp(az, -b.hz, b.hz);
      const dy = a0 > b.hy ? a0 - b.hy : a1 < -b.hy ? a1 + b.hy : 0, ddx = ax - cx, ddz = az - cz, d2 = ddx * ddx + dy * dy + ddz * ddz;
      if (d2 > r * r) return null;
      if (d2 > 1e-10) { const d = Math.sqrt(d2); return { d: r - d, nx: ddx / d, ny: dy / d, nz: ddz / d }; }
      const up = b.hy - a0 + r, dn = a1 + b.hy + r, px = b.hx - Math.abs(ax) + r, pz = b.hz - Math.abs(az) + r, k = Math.min(up, dn, px, pz);
      return k === up ? { d: up, nx: 0, ny: 1, nz: 0 } : k === px ? { d: px, nx: Math.sign(ax) || 1, ny: 0, nz: 0 } : k === pz ? { d: pz, nx: 0, ny: 0, nz: Math.sign(az) || 1 } : { d: dn, nx: 0, ny: -1, nz: 0 };
    }
    const Ax = m[0] * ax + m[3] * a0 + m[6] * az, Ay = m[1] * ax + m[4] * a0 + m[7] * az, Az = m[2] * ax + m[5] * a0 + m[8] * az;
    const L = a1 - a0, ux = m[3] * L, uy = m[4] * L, uz = m[5] * L;
    const f = t => { const X = Ax + ux * t, Y = Ay + uy * t, Z = Az + uz * t; const p = Math.max(Math.abs(X) - b.hx, 0), q = Math.max(Math.abs(Y) - b.hy, 0), s = Math.max(Math.abs(Z) - b.hz, 0); return p * p + q * q + s * s; };
    let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (f(p) <= f(q)) hi = q; else lo = p; }
    let t = (lo + hi) / 2; if (f(0) <= f(t)) t = 0; const X = Ax + ux * t, Y = Ay + uy * t, Z = Az + uz * t, d2 = f(t);
    if (d2 > r * r) return null; let nx, ny, nz, d;
    if (d2 > 1e-10) { d = Math.sqrt(d2); nx = (X - clamp(X, -b.hx, b.hx)) / d; ny = (Y - clamp(Y, -b.hy, b.hy)) / d; nz = (Z - clamp(Z, -b.hz, b.hz)) / d; d = r - d; }
    else { const p = b.hx - Math.abs(X), q = b.hy - Math.abs(Y), s = b.hz - Math.abs(Z), k = Math.min(p, q, s); nx = k === p ? Math.sign(X) || 1 : 0; ny = k === q && !nx ? Math.sign(Y) || 1 : 0; nz = !nx && !ny ? Math.sign(Z) || 1 : 0; d = k + r; }
    return { d, nx: m[0] * nx + m[1] * ny + m[2] * nz, ny: m[3] * nx + m[4] * ny + m[5] * nz, nz: m[6] * nx + m[7] * ny + m[8] * nz };
  }
  libre(x, y, z, r, h) { for (const b of this.proches(x - r, x + r, y, y + h, z - r, z + r)) { const c = this.capsule(b, x, y, z, r, h); if (c && c.d > .02) return false; } return true; }
}

/* ------------------------------------------------------------------ le quartier */
export function construire(graine = 7, occupes = []) {
  const fouilles = [], buissons = [], enseignes = [], zones = [], notes = [], echelles = [], lampes = [], lieux = [], R = hasard(graine), boites = [], solides = [], lierres = [], arbres = [], herbes = [], voitures = [], gravats = [], cables = [];
  const E = new THREE.Euler(), M = new THREE.Matrix4(), entre = (a, b) => a + (b - a) * R(), chance = p => R() < p;

  // brique de base : tout le quartier est fait avec ça
  // t : 9 = objet. La décimale dit de quoi il est fait : ,00 bois ,05 tissu ,10 papier ,15 plastique ,20 peint ,30 métal nu ,35 céramique
  const fait = c => { if (c.mt !== undefined) return c.mt; const [r, g, b] = c, e = r - b; return Math.max(r, g, b) < .075 ? .15 : r >= g && g >= b && e > .035 && r / (b + .01) > 1.38 && (r - g) / e > .22 && (r - g) / e < .74 && r < .62 ? 0 : .20; };
  function B(x, y, z, sx, sy, sz, o = {}) {
    const b = { x, y, z, hx: sx / 2, hy: sy / 2, hz: sz / 2, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0, t: o.t === 9 ? 9 + fait(o.c || C.gris) : o.t ?? T.BETON, c: o.c || C.gris, mousse: o.mousse ?? .5, g: o.g ?? R() * 100, m: null, int: o.int || 0, cl: o.cl ?? 1 }; { const a = [sx, sy, sz].sort((u, v) => v - u); b.gros = o.gros ?? (b.cl !== 2 && (sx * sy * sz > 60 || (a[0] > 18 && a[1] > .8))); }
    if (b.rx || b.ry || b.rz) { M.makeRotationFromEuler(E.set(b.rx, b.ry, b.rz, 'YXZ')); const e = M.elements; b.m = [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; }
    if (!o.cache && !MB.muet) boites.push(b); if (o.solide !== false) solides.push(b); return b;
  }
  const lierre = (x, y, z, ry, w, l) => lierres.push({ x, y, z, ry, w, l, g: R() });
  // lierre le long d'un bord (n = direction vers l'extérieur)
  function lierreBord(x0, z0, x1, z1, y, dens, lmin, lmax) {
    const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, ry = Math.atan2(dz, -dx) + Math.PI; let s = R() * 2;
    while (s < L) { const w = entre(1.6, 3.6); if (chance(dens) && s + w < L + .6) { const l = lmin + (lmax - lmin) * R() * R(); const k = s + w / 2, o = entre(.06, .22); lierre(x0 + dx * k + dz * o, y + entre(-.1, .15), z0 + dz * k - dx * o, ry, w, l); } s += w * entre(.55, 1.1); }
  }
  const tour4 = (x, z, w, d, y, dens, a, b) => { const X = w / 2, Z = d / 2; lierreBord(x + X, z - Z, x - X, z - Z, y, dens, a, b); lierreBord(x - X, z + Z, x + X, z + Z, y, dens, a, b); lierreBord(x - X, z - Z, x - X, z + Z, y, dens, a, b); lierreBord(x + X, z + Z, x + X, z - Z, y, dens, a, b); };
  // garde-corps avec trous
  function garde(x0, z0, x1, z1, y, trou = .25, pas = 4) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / pas)), l = L / n, ry = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i < n; i++) {
      if (chance(trou)) continue; const k = (i + .5) / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, droit = Math.abs(z1 - z0) < .01, f = chance(.12) ? entre(-.12, .12) : 0;
      const lx = droit ? l : .07, lz = droit ? .07 : l, o = { t: T.METAL, c: C.rouille, mousse: .25, solide: false };
      B(x, y + 1.0 + f * .5, z, lx, .07, lz, { ...o, rz: droit ? f : 0, rx: droit ? 0 : f }); B(x, y + .55, z, lx, .045, lz, o);
      for (let j = 0; j < 3; j++) { const q = (j / 3 - .5) * l; B(x + (droit ? q : 0), y + .5, z + (droit ? 0 : q), .055, 1, .055, o); }
      B(x, y + .5, z, droit ? l : .1, 1, droit ? .1 : l, { cache: true });
    }
  }
  function toit(x, z, w, d, y, o = {}) {
    const c = o.c || C.gris, h = o.h ?? 1.0, e = .35, k = { c, mousse: .75 };
    if (h) { B(x, y + h / 2, z - d / 2 + e / 2, w, h, e, k); B(x, y + h / 2, z + d / 2 - e / 2, w, h, e, k); B(x - w / 2 + e / 2, y + h / 2, z, e, h, d - 2 * e, k); B(x + w / 2 - e / 2, y + h / 2, z, e, h, d - 2 * e, k); }
    tour4(x, z, w, d, y + h, o.lierre ?? .75, 4, o.lmax ?? 26);
    herbes.push({ x, z, w: w - 1, d: d - 1, y, n: w * d * .75 });
    if (o.edicule !== false) {
      const ex = x + entre(-.18, .18) * w, ez = z + entre(-.18, .18) * d; B(ex, y + 1.7, ez, 4.4, 3.4, 5, { c, mousse: .6 }); B(ex + 2.22, y + 1.05, ez, .06, 2.1, 1.05, { t: T.METAL, c: C.rouille, solide: false }); tour4(ex, ez, 4.4, 5, y + 3.45, .6, 1, 3);
      B(ex, y + 3.5, ez, 4.9, .2, 5.5, { c, mousse: .9 });
      if (chance(.6)) { const a = ex + entre(-1.4, 1.4), b = ez + entre(-1.6, 1.6), H = entre(5, 11); B(a, y + 3.6 + H / 2, b, .12, H, .12, { t: T.METAL, c: C.acier }); for (let i = 0; i < 4; i++) B(a, y + 3.6 + H * (.55 + i * .13), b, 1.7 - i * .3, .06, .06, { t: T.METAL, c: C.acier, solide: false }); }
    }
    const n = o.objets ?? 3;
    for (let i = 0; i < n; i++) {
      const px = x + entre(-.4, .4) * (w - 4), pz = z + entre(-.4, .4) * (d - 4);
      if (chance(.45)) { const s = entre(1.3, 2.2); B(px, y + .75, pz, s, 1.5, s * .8, { t: T.METAL, c: C.acier, mousse: .55 }); B(px, y + 1.56, pz, s * .7, .12, s * .6, { t: T.METAL, c: C.sombre, solide: false }); }
      else if (chance(.5)) { const H = 2.4; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(px + a * .9, y + H / 2, pz + b * .9, .16, H, .16, { t: T.METAL, c: C.rouille }); B(px, y + H + 1.25, pz, 2.5, 2.5, 2.5, { t: T.METAL, c: C.rouille, mousse: .5 }); B(px, y + H + 2.6, pz, 2.8, .2, 2.8, { t: T.METAL, c: C.rouille, mousse: .8 }); }
      else arbres.push({ x: px, y, z: pz, s: entre(.45, .85), g: R() });
    }
    if (chance(.7)) arbres.push({ x: x + entre(-.35, .35) * w, y, z: z + entre(-.35, .35) * d, s: entre(.5, .95), g: R() });
  }
  function coursive(x, z, w, d, y, l = 2.4, c = C.gris) { // passerelle qui fait le tour de l'immeuble
    const X = w / 2 + l, Z = d / 2 + l, e = .3, k = { c, mousse: .7 };
    B(x, y - e / 2, z - Z + l / 2, 2 * X, e, l, k); B(x, y - e / 2, z + Z - l / 2, 2 * X, e, l, k); B(x - X + l / 2, y - e / 2, z, l, e, d, k); B(x + X - l / 2, y - e / 2, z, l, e, d, k);
    garde(x - X, z - Z + .1, x + X, z - Z + .1, y); garde(x - X, z + Z - .1, x + X, z + Z - .1, y); garde(x - X + .1, z - Z, x - X + .1, z + Z, y); garde(x + X - .1, z - Z, x + X - .1, z + Z, y);
    tour4(x, z, 2 * X, 2 * Z, y - .05, .62, 1.5, 9);
    for (const s of [-1, 1]) { for (let i = -1; i <= 1; i++) { B(x + i * w * .42, y - .75, z + s * (d / 2 + l * .4), .3, .9, l * .8, { c }); B(x + s * (w / 2 + l * .4), y - .75, z + i * d * .42, l * .8, .9, .3, { c }); } }
    herbes.push({ x, z: z - Z + l / 2, w: 2 * X, d: l, y, n: X * 2.4 }, { x, z: z + Z - l / 2, w: 2 * X, d: l, y, n: X * 2.4 }, { x: x - X + l / 2, z, w: l, d, y, n: d * 1.2 }, { x: x + X - l / 2, z, w: l, d, y, n: d * 1.2 });
  }
  function logements(x, z, w, d, n, o = {}) {
    const h = n * ETAGE, c = o.c || C.sable, g = R() * 100, cs = o.coursives || [];
    B(x, h / 2, z, w, h, d, { t: T.LOGEMENT, c, g, mousse: o.mousse ?? .5 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) B(x + a * w / 2, h / 2, z + b * d / 2, .9, h + .4, .9, { c, mousse: .55 });
    const bx = Math.round(w / 3.2), bz = Math.round(d / 3.2);
    for (let f = 1; f < n; f++) {
      if (cs.includes(f) || cs.includes(f + 1)) continue; const y = f * ETAGE;
      for (const s of [-1, 1]) {
        for (let i = 0; i < bz; i++) if ((i % 3 !== 1) && chance(.74)) { const p = z + (i + .5 - bz / 2) * d / bz, D = 1.35, q = x + s * (w / 2 + D / 2), t = chance(.05) ? s * entre(-.35, -.15) : 0; B(q, y + .02, p, D, .18, d / bz - .25, { c, mousse: .7, rz: t }); if (!t && chance(.85)) B(x + s * (w / 2 + D - .05), y + .55, p, .1, .95, d / bz - .25, { c: chance(.3) ? C.rose : c, mousse: .45 }); if (chance(.2)) lierre(x + s * (w / 2 + D + .06), y + entre(.2, .95), p, s > 0 ? Math.PI / 2 : -Math.PI / 2, 2.2, entre(2, 7)); }
        if (f % 5 === 0) B(x, y, z + s * (d / 2 + .12), w, .35, .3, { c, mousse: .6, solide: false });
      }
    }
    for (const f of cs) coursive(x, z, w, d, f * ETAGE, 2.4, c);
    if (o.ruine) squelette(x, z, w, d, o.ruine, { y: h, c, noyau: false, manque: .3 }); else toit(x, z, w, d, h, { c, ...o.toit });
    lianesSol(x, z, w, d); return h;
  }
  function bureaux(x, z, w, d, n, o = {}) {
    const c = o.c || C.verre, g = R() * 100; let y = 0; const socle = 2 * ETAGE;
    B(x, socle / 2, z, w + 7, socle, d + 7, { t: T.LOGEMENT, c: C.gris, mousse: .8 }); toit(x, z, w + 7, d + 7, socle, { edicule: false, objets: 0, lierre: .8, lmax: 7 }); y = socle;
    let W = w, D = d; const blocs = o.retraits || [n];
    blocs.forEach((k, i) => {
      const h = k * ETAGE; B(x, y + h / 2, z, W, h, D, { t: T.VERRE, c, g, mousse: o.mousse ?? .32 });
      const nx = Math.round(W / 3.2), nz = Math.round(D / 3.2), o2 = { c: C.acier, mousse: .3, solide: false };
      for (let j = 0; j <= nx; j++) for (const s of [-1, 1]) B(x + (j / nx - .5) * W, y + h / 2, z + s * (D / 2 + .12), j % nx ? .16 : .5, h, j % nx ? .3 : .5, o2);
      for (let j = 1; j < nz; j++) for (const s of [-1, 1]) B(x + s * (W / 2 + .12), y + h / 2, z + (j / nz - .5) * D, .3, h, .16, o2);
      for (let f = 6; f < k; f += 6) B(x, y + f * ETAGE, z, W + .7, .5, D + .7, { c: C.gris, mousse: .6 });
      y += h; const der = i === blocs.length - 1; if (!der) { toit(x, z, W, D, y, { edicule: false, objets: 1, lierre: .7 }); W *= .74; D *= .74; } else if (o.ruine) squelette(x, z, W, D, o.ruine, { y, c: C.gris, noyau: true, manque: .34 }); else toit(x, z, W, D, y, { c: C.gris, objets: 3, ...o.toit });
    });
    lianesSol(x, z, w + 7, d + 7); return y;
  }
  function squelette(x, z, w, d, n, o = {}) { // immeuble à nu : dalles et poteaux, on peut passer à travers
    const y0 = o.y || 0, c = o.c || C.gris, nx = Math.max(2, Math.round(w / 6.5)), nz = Math.max(2, Math.round(d / 6.5)), lx = w / nx, lz = d / nz, m = o.manque ?? .13; let garder = Array.from({ length: nx + 1 }, () => Array(nz + 1).fill(true));
    for (let f = 0; f < n; f++) {
      const y = y0 + f * ETAGE, haut = f / n, p = m * (.35 + haut * haut * 2.6);
      const dal = []; for (let i = 0; i < nx; i++) { dal[i] = []; for (let j = 0; j < nz; j++) dal[i][j] = f < n - 1 ? !chance(p) : !chance(p + .15); }
      const suiv = garder.map(l => l.slice());
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { if (!garder[i][j]) continue; const casse = haut > .5 && chance(p * .7), H = casse ? ETAGE * entre(.2, .7) : ETAGE; if (casse) suiv[i][j] = false; B(x + (i - nx / 2) * lx * .97, y + H / 2, z + (j - nz / 2) * lz * .97, .55, H, .55, { c, mousse: .55, gros: true }); if (casse) for (let q = 0; q < 3; q++) B(x + (i - nx / 2) * lx * .97 + entre(-.2, .2), y + H + .35, z + (j - nz / 2) * lz * .97 + entre(-.2, .2), .035, .9, .035, { t: T.METAL, c: C.rouille, solide: false, rx: entre(-.3, .3), rz: entre(-.3, .3) }); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const px = x + (i + .5 - nx / 2) * lx, pz = z + (j + .5 - nz / 2) * lz, yt = y + ETAGE, port = suiv[i][j] || suiv[i + 1][j] || suiv[i][j + 1] || suiv[i + 1][j + 1];
        if (dal[i][j] && port) { const pend = haut > .4 && chance(.06) ? entre(-.3, .3) : 0; B(px, yt - .16, pz, lx + .02, .32, lz + .02, { c, mousse: f === n - 1 ? .95 : .6, rz: pend, gros: true }); if (f === n - 1 || chance(.12)) herbes.push({ x: px, z: pz, w: lx, d: lz, y: yt, n: lx * lz * .5 });
          if (i === 0 && chance(.4)) lierre(px - lx / 2 - .1, yt, pz, -Math.PI / 2, entre(2, 4), entre(2, 9)); if (i === nx - 1 && chance(.4)) lierre(px + lx / 2 + .1, yt, pz, Math.PI / 2, entre(2, 4), entre(2, 9)); if (j === 0 && chance(.4)) lierre(px, yt, pz - lz / 2 - .1, Math.PI, entre(2, 4), entre(2, 9)); if (j === nz - 1 && chance(.4)) lierre(px, yt, pz + lz / 2 + .1, 0, entre(2, 4), entre(2, 9)); }
        if ((i === 0 || i === nx - 1) && chance(.16 * (1 - haut))) B(x + (i === 0 ? -1 : 1) * (w / 2 - .1), y + 1.5, pz, .22, 3.05, lz - .5, { c: chance(.5) ? C.brique : C.rose, t: T.BETON, mousse: .5 });
        if ((j === 0 || j === nz - 1) && chance(.16 * (1 - haut))) B(px, y + 1.5, z + (j === 0 ? -1 : 1) * (d / 2 - .1), lx - .5, 3.05, .22, { c: chance(.5) ? C.brique : C.rose, t: T.BETON, mousse: .5 });
      }
      garder = suiv;
    }
    const h = y0 + n * ETAGE; if (o.noyau !== false) B(x, (y0 + h + 3) / 2, z, 5, h - y0 + 3, 5, { c, mousse: .55 }); if (chance(.8)) arbres.push({ x: x + w * .28, y: h, z: z - d * .25, s: entre(.5, .8), g: R() }); return h;
  }
  function petits(x, z, w, d, n, c = C.brique) {
    const h = n * ETAGE; B(x, h / 2, z, w, h, d, { t: T.BRIQUE, c, mousse: .62 }); B(x, h - .1, z, w + .7, .45, d + .7, { c: C.gris, mousse: .7, solide: false });
    for (const s of [-1, 1]) for (let f = 1; f < n; f++) if (chance(.6)) { const p = x + entre(-.3, .3) * w; B(p, f * ETAGE, z + s * (d / 2 + .7), 4, .1, 1.4, { t: T.METAL, c: C.rouille }); garde(p - 2, z + s * (d / 2 + 1.36), p + 2, z + s * (d / 2 + 1.36), f * ETAGE, 0, 4); }
    toit(x, z, w, d, h, { c, objets: 3, lmax: 14 }); lianesSol(x, z, w, d); return h;
  }
  function lianesSol(x, z, w, d) { for (let i = 0; i < 5; i++) { const s = chance(.5) ? 1 : -1, l = entre(5, 14); if (chance(.5)) lierre(x + entre(-.4, .4) * w, l, z + s * (d / 2 + .1), s > 0 ? 0 : Math.PI, entre(3, 5.5), l); else lierre(x + s * (w / 2 + .1), l, z + entre(-.4, .4) * d, s > 0 ? Math.PI / 2 : -Math.PI / 2, entre(3, 5.5), l); } }
  function pont(x0, z0, x1, z1, y, l = 3.2, casse = false) {
    const L = Math.hypot(x1 - x0, z1 - z0), droit = Math.abs(z1 - z0) < .01, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, k = { c: C.gris, mousse: .7 };
    const tron = (a, b, pend) => { const m = (a + b) / 2, s = b - a, X = droit ? x0 + (x1 - x0) * m : mx, Z = droit ? mz : z0 + (z1 - z0) * m, chute = Math.abs(Math.sin(pend)) * s * L / 2; const r = droit ? { rz: pend } : { rx: -pend }; B(X, y - .2 - chute, Z, droit ? s * L : l, .4, droit ? l : s * L, { ...k, ...r }); for (const e of [-1, 1]) B(X + (droit ? 0 : e * l / 2), y - .55 - chute, Z + (droit ? e * l / 2 : 0), droit ? s * L : .25, .8, droit ? .25 : s * L, { t: T.METAL, c: C.rouille, ...r });
      if (!pend) { for (const e of [-1, 1]) { const a0 = droit ? [X - s * L / 2, Z + e * (l / 2 - .1), X + s * L / 2, Z + e * (l / 2 - .1)] : [X + e * (l / 2 - .1), Z - s * L / 2, X + e * (l / 2 - .1), Z + s * L / 2]; garde(...a0, y, .3); } if (droit) { lierreBord(X - s * L / 2, Z + l / 2 + .1, X + s * L / 2, Z + l / 2 + .1, y, .8, 2, 10); lierreBord(X + s * L / 2, Z - l / 2 - .1, X - s * L / 2, Z - l / 2 - .1, y, .8, 2, 10); } else { lierreBord(X - l / 2 - .1, Z - s * L / 2, X - l / 2 - .1, Z + s * L / 2, y, .8, 2, 10); lierreBord(X + l / 2 + .1, Z + s * L / 2, X + l / 2 + .1, Z - s * L / 2, y, .8, 2, 10); } herbes.push({ x: X, z: Z, w: droit ? s * L : l, d: droit ? l : s * L, y, n: s * L * 2 }); } };
    if (casse) { tron(0, .36, 0); tron(.64, 1, 0); tron(.36, .46, -.5); } else tron(0, 1, 0);
  }

  /* ----- le plan : 5 x 5 îlots de 60 m, rues de 14 m ----- */
  const H = {};
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const x = i * 60, z = j * 60; B(x, .08, z, 46, .16, 46, { t: T.TROTTOIR, c: C.trottoir, mousse: .55 }); herbes.push({ x, z, w: 46, d: 46, y: .16, n: 1100, sol: true }); }
  herbes.push({ x: 0, z: 0, w: 300, d: 300, y: 0, n: 8000, sol: true });

  H.a1 = logements(-120, -120, 22, 26, 14, { c: C.rose, coursives: [7] });
  H.a2 = bureaux(-60, -120, 26, 24, 25, { retraits: [17, 8] });
  H.a3 = squelette(0, -120, 27, 27, 20);
  H.a4 = logements(50, -128, 18, 20, 11, { c: C.blanc }); H.a4b = logements(70, -110, 18, 18, 16, { c: C.sable, coursives: [10] });
  H.a5 = bureaux(120, -120, 26, 26, 33, { retraits: [16, 11, 6], ruine: 3 });
  H.b1 = 20.7; H.b1b = petits(-109, -68, 17, 20, 5, C.rose);
  H.b2 = logements(-60, -60, 24, 24, 21, { c: C.sable, coursives: [6, 12, 17], toit: { objets: 1 } });
  H.b3 = bureaux(0, -60, 30, 30, 40, { retraits: [18, 13, 9], toit: { objets: 1 } });
  H.b4 = petits(50, -52, 18, 32, 7); H.b4b = petits(71, -66, 17, 26, 5, C.sable);
  H.b5 = logements(120, -60, 22, 28, 18, { c: C.blanc, coursives: [9] });
  H.c1 = bureaux(-120, 0, 26, 28, 23, { retraits: [15, 8] });
  H.c2 = squelette(-60, 0, 27, 21, 15);
  H.c4 = logements(60, 0, 22, 24, 27, { c: C.rose, coursives: [8, 14, 21] });
  H.c5 = 27.5; H.c5b = petits(128, -14, 18, 16, 6, C.rose);
  H.d1 = 41.1;
  H.d2 = bureaux(-60, 60, 26, 26, 31, { retraits: [20, 11] });
  H.d4 = squelette(62, 62, 28, 27, 24);
  H.d5 = bureaux(120, 60, 28, 24, 15, { ruine: 3 });
  H.e1 = 24.1;
  H.e2 = logements(-60, 120, 22, 26, 19, { c: C.blanc, coursives: [10, 15] });
  H.e3 = bureaux(0, 120, 28, 26, 21, { retraits: [12, 9] });
  H.e4 = petits(49, 120, 18, 30, 8, C.rose); H.e4b = petits(72, 128, 17, 20, 6);
  H.e5 = logements(120, 120, 24, 24, 29, { c: C.sable, coursives: [9, 16, 23] });

  // la tour effondrée, posée contre l'immeuble voisin : une rampe géante
  { const a = 52 * Math.PI / 180, L = 78, bx = -14, by = -2; B(bx + Math.sin(a) * L / 2, by + Math.cos(a) * L / 2, 60, 15, L, 17, { t: T.LOGEMENT, c: C.sable, mousse: .7, rz: -a, g: 12 });
    const s = Math.sin(a), k = Math.cos(a), sur = (t, h, w) => [bx + s * t - k * h, by + k * t + s * h, 60 + w];
    for (let i = 0; i < 26; i++) { const [x, y, z] = sur(entre(8, L - 4), 7.4, entre(-7.5, 7.5)); arbres.length < 400 && i % 3 === 0 && arbres.push({ x, y: y - .1, z, s: entre(.3, .6), g: R() }); }
    for (let i = 0; i < 10; i++) { const [x, y, z] = sur(8 + i * 7, 7.9, 0); B(x, y, z + (i % 2 ? 5 : -5), .5, 1.0, 6.5, { c: C.sable, rz: -a, mousse: .7 }); }
    for (const w of [-8.62, 8.62]) for (let i = 0; i < 16; i++) { const t = entre(6, L - 3), [x, y] = sur(t, 7.3, 0); lierre(x, y, 60 + w, w > 0 ? 0 : Math.PI, entre(2.4, 4.4), entre(3, 13)); }
    B(-21, 1.2, 60, 9, .6, 13, { c: C.sable, rz: .3, mousse: .8 }); B(-25, .7, 55, 6, .5, 7, { c: C.sable, rz: .22, ry: .3, mousse: .8 }); B(-18, 2.6, 66, 6, .5, 6, { c: C.sable, rz: .5, ry: -.2, mousse: .8 });
    for (let i = 0; i < 130; i++) gravats.push({ x: -16 + entre(-1, 1) * 15, z: 60 + entre(-1, 1) * 17, s: entre(.25, 1.7) * (chance(.2) ? 1.5 : 1) }); for (let i = 0; i < 50; i++) gravats.push({ x: 46 + entre(-9, 6), z: 60 + entre(-1, 1) * 14, s: entre(.25, 1.1) }); }

  // l'autoroute suspendue, coupée en deux
  { const z = 30, y = 13.5, l = 10.6; for (let x = -450; x < 450; x += 12) { if ((x > 0 && x < 26) || (Math.abs(x) > 190 && (chance(.07) || (x > 288 && x < 318) || (x > -330 && x < -306)))) continue; const f = entre(-.12, .12), m = x + 6; B(m, y - .5 + f, z, 11.9, 1, l, { c: C.gris, mousse: .62 }); for (const s of [-1, 1]) { if (chance(.86)) B(m, y + .45 + f, z + s * (l / 2 - .2), 11.7, .9, .35, { c: C.gris, mousse: .7 }); } lierreBord(m - 6, z + l / 2 + .12, m + 6, z + l / 2 + .12, y + .6, .72, 2, 12); lierreBord(m + 6, z - l / 2 - .12, m - 6, z - l / 2 - .12, y + .6, .72, 2, 12); herbes.push({ x: m, z, w: 11.5, d: l - 1, y: y + f, n: 85 }); for (const vz of [-2.6, .2, 2.9]) if (chance(.46)) voitures.push({ x: m + entre(-2.6, 2.6), y: y + f, z: z + vz + entre(-.2, .2), ry: Math.PI / 2 + (chance(.12) ? entre(-.6, .6) : entre(-.05, .05)), g: R() }); if (chance(.22)) arbres.push({ x: m, y: y + f, z: z + entre(-3.5, 3.5), s: entre(.35, .7), g: R() });
      if (((x + 450) / 12) % 2 === 0) { B(m, (y - 1) / 2, z, 1.8, y - 1, 2.6, { c: C.gris, mousse: .75 }); B(m, y - 1.5, z, 2.2, 1.1, l - 1, { c: C.gris, mousse: .6 }); lierre(m + 1, y - 2, z, Math.PI / 2, 2.6, 10); lierre(m - 1, y - 2, z, -Math.PI / 2, 2.6, 9); } }
    B(8.5, 6.8, z, 18, 1, l, { c: C.gris, rz: -.78, mousse: .75 }); B(23.6, 1.1, z + 1, 9, .9, l - 1, { c: C.gris, rz: .22, ry: .2, mousse: .75 }); for (let i = 0; i < 60; i++) gravats.push({ x: 17 + entre(-9, 9), z: z + entre(-6, 6), s: entre(.2, 1.1) }); }

  // passerelles entre les tours
  pont(-48 + 2.4, -60, -15, -60, 17 * ETAGE, 3.2, true); pont(60, 14.4, 60, 48.5, 14 * ETAGE, 3.2); pont(-60, -46, -60, -10.5, 12 * ETAGE, 3, false); pont(15, -56, 60, -56, 7 * ETAGE + .15, 3, true);
  pont(-13, 60, -47, 60, 20 * ETAGE + 6.8 - 14 * ETAGE, 3, true); pont(73.4, 120, 105.6, 120, 9 * ETAGE, 3, true); pont(-46.6, 124, -14, 124, 10 * ETAGE, 3, false);

  // la grue
  { const gx = 14, gz = -10, h = 104, o = { t: T.METAL, c: C.jaune, mousse: .22, solide: false }, q = 1.1; B(gx, h / 2, gz, 2.3, h, 2.3, { cache: true }); B(gx, .9, gz, 7, 1.8, 7, { c: C.gris, mousse: .8 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) B(gx + a * q, h / 2, gz + b * q, .2, h, .2, o);
    for (let y = 2; y < h; y += 2.6) for (const s of [-1, 1]) { B(gx, y, gz + s * q, 2.2, .1, .1, o); B(gx + s * q, y, gz, .1, .1, 2.2, o); const f = (Math.round(y / 2.6) % 2 ? 1 : -1) * .87; B(gx, y + 1.3, gz + s * q, .09, 3.35, .09, { ...o, rz: f }); B(gx + s * q, y + 1.3, gz, .09, 3.35, .09, { ...o, rx: f }); }
    const a = .62, ca = Math.cos(a), sa = Math.sin(a), P = (t, y, w = 0) => [gx + ca * t + sa * w, y, gz - sa * t + ca * w], y = h;
    const barre = (t0, t1, dy, w, e = .18) => { const [X, Y, Z] = P((t0 + t1) / 2, y + dy, w); B(X, Y, Z, t1 - t0, e, e, { ...o, ry: a }); };
    { const [X, Y, Z] = P(18, y + .1); B(X, Y, Z, 72, .5, 2, { cache: true, ry: a }); B(X, y + .3, Z, 72, .08, 1.1, { t: T.METAL, c: C.rouille, ry: a, solide: false }); }
    barre(-18, 54, 0, -1); barre(-18, 54, 0, 1); barre(-2, 54, 1.7, 0); for (let t = -17; t < 53; t += 2.4) { const [X, Y, Z] = P(t, y); B(X, Y, Z, .08, .08, 2, { ...o, ry: a }); if (t > -2) for (const w of [-1, 1]) for (const f of [-1, 1]) { const [x2, y2, z2] = P(t + 1.2 + f * .6, y + .85, w * .5); B(x2, y2, z2, .07, 2.1, .07, { ...o, ry: a, rz: f * .6, rx: -w * .5 }); } }
    B(gx, h + 4.5, gz, .5, 9, .5, { t: T.METAL, c: C.jaune }); { const [X, Y, Z] = P(-15.5, y - 1.2); B(X, Y, Z, 4, 2.6, 2.4, { c: C.gris, ry: a, mousse: .7 }); } { const [X, Y, Z] = P(1.6, y - 1.7, 1.6); B(X, Y, Z, 2, 2.4, 1.8, { t: T.VERRE, c: C.acier, ry: a }); }
    const [cx, , cz] = P(38, 0); B(cx, y - 13, cz, .08, 26, .08, { ...o, c: C.sombre }); B(cx, y - 27.5, cz, 1.2, 3, 1.2, { t: T.METAL, c: C.rouille }); B(cx, y - 30, cz, 5, .5, 5, { t: T.METAL, c: C.rouille, mousse: .6, ry: a });
    cables.push([[gx, h + 9, gz], P(50, y + 1.7), 0], [[gx, h + 9, gz], P(26, y + 1.7), 0], [[gx, h + 9, gz], P(-16, y + .2), 0]); H.grue = { pointe: P(46, y + .35), contre: P(-9, y + .35), plateau: [cx, y - 29.75, cz] }; }

  // l'enseigne sur le toit
  { const y = H.d1, z = 68.5, u = 1.0, tr = { H: [[0, 2.5, 1, 5], [2, 2.5, 1, 5], [1, 2.5, 1, 1]], O: [[0, 2.5, 1, 5], [2, 2.5, 1, 5], [1, .5, 1, 1], [1, 4.5, 1, 1]], T: [[1, 2, 1, 4], [1, 4.5, 3, 1]], E: [[0, 2.5, 1, 5], [1.5, .5, 2, 1], [1.4, 2.5, 1.8, 1], [1.5, 4.5, 2, 1]], L: [[0, 2.5, 1, 5], [1.5, .5, 2, 1]] };
    [...'HOTEL'].forEach((l, i) => { const x0 = -129.5 + i * 4.3, inc = l === 'E' ? -.2 : 0; for (const [a, b, w, h] of tr[l]) B(x0 + a * u, y + 1.4 + b * u - (inc ? .6 : 0), z, w * u, h * u, .5, { t: T.METAL, c: [.52, .1, .06], mousse: .35, rz: inc, ry: 0 }); B(x0 + 1, y + .7, z - .4, .15, 1.5, .15, { t: T.METAL, c: C.rouille }); }); }

  // la place centrale
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = entre(13, 21); arbres.push({ x: Math.cos(a) * r - 2, y: .1, z: Math.sin(a) * r + 2, s: entre(.9, 1.6), g: R(), sol: true }); }
  { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; B(-6 + Math.cos(a) * 5, .55, 6 + Math.sin(a) * 5, 3.3, .8, .6, { c: C.blanc, ry: -a + Math.PI / 2, mousse: .8 }); } B(-6, 1.4, 6, 1.4, 2.8, 1.4, { c: C.blanc, mousse: .8 }); B(-6, 3, 6, 3.4, .4, 3.4, { c: C.blanc, mousse: .9 }); lierre(-6, 3, 7.8, 0, 3, 2.4); lierre(-6, 3, 4.2, Math.PI, 3, 2.4); }

  // les quartiers autour
  quartiers({ B, R, entre, chance, lierre, lierreBord, tour4, garde, toit, coursive, logements, bureaux, squelette, petits, lianesSol, pont, arbres, herbes, voitures, gravats, H, zones, notes, echelles, lampes, lieux, enseignes, fouilles });

  const col = new Collisions(solides), vide = (x, z, r, h = 3) => { const y = solY(x, z); return y > -50 && solY(x + 3, z) > -50 && solY(x - 3, z) > -50 && solY(x, z + 3) > -50 && solY(x, z - 3) > -50 && col.libre(x, y + .3, z, r, h); }, parc = (x, z) => x > 30 && z > 30 && Math.max(x, z) > 150, bord = 452;
  // chaque chose posée dans la rue réserve sa place
  const occ = new Map(), prendre = (x, z, r) => { const k = Math.floor(x / 4) * 4096 + Math.floor(z / 4); let l = occ.get(k); if (!l) occ.set(k, l = []); l.push([x, z, r]); }, pris = (x, z, r) => { const i = Math.floor(x / 4), j = Math.floor(z / 4); for (let a = i - 1; a <= i + 1; a++) for (let c = j - 1; c <= j + 1; c++) for (const o of occ.get(a * 4096 + c) || []) if (Math.hypot(o[0] - x, o[1] - z) < o[2] + r) return true; return false; }, place = (x, z, r, h = 3) => !pris(x, z, r) && vide(x, z, r, h);
  const acier = { t: T.METAL, c: C.acier, mousse: .2 }, sombre = { t: T.METAL, c: [.10, .12, .11], mousse: .15 };
  // lampadaires réguliers des deux côtés, parfois reliés par des câbles
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const X = i * 60, Z = j * 60; if (parc(X, Z) && chance(.55)) continue; for (let c = 0; c < 4; c++) { const relie = chance(.3); let av = null; for (const u of [-11.3, 11.3]) { const [dx, dz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][c], x = X + (dz ? u : dx * 22.45), z = Z + (dz ? dz * 22.45 : u); if ((Math.abs(z - 30) < 8 && Math.abs(dz)) || !place(x, z, .3, 8)) { av = null; continue; } prendre(x, z, .55); const y0 = Math.max(.16, solY(x, z)), f = chance(.13) ? entre(-.3, .3) : entre(-.025, .025); B(x, y0 + .35, z, .30, .7, .30, sombre); B(x, y0 + 3.7, z, .13, 7.4, .13, { ...sombre, rz: f }); if (Math.abs(f) < .1) { B(x + dx * .75, y0 + 7.45, z + dz * .75, dx ? 1.6 : .09, .09, dz ? 1.6 : .09, { ...sombre, solide: false }); B(x + dx * 1.5, y0 + 7.36, z + dz * 1.5, dx ? .72 : .3, .16, dz ? .72 : .3, { ...sombre, solide: false }); B(x + dx * 1.5, y0 + 7.26, z + dz * 1.5, dx ? .6 : .2, .05, dz ? .6 : .2, { t: 9, c: [.55, .53, .42], solide: false }); if (relie && av) cables.push([av, [x, y0 + 7.0, z], entre(.25, .8)]); av = [x, y0 + 7.0, z]; if (chance(.3)) for (const r of [0, 1.57, 3.14, -1.57]) lierre(x + Math.sin(r) * .02, entre(2.4, 5.2), z + Math.cos(r) * .02, r, .9, entre(2.2, 4.6)); } else av = null; } } }
  // arbres d'alignement, dans leur carré de terre
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) { const X = i * 60, Z = j * 60; if (parc(X, Z)) continue; for (let c = 0; c < 4; c++) { if (chance(.22)) continue; for (const u of [-17.2, -5.6, 5.6, 17.2]) { if (chance(.30)) continue; const [dx, dz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][c], x = X + (dz ? u : dx * 21.55), z = Z + (dz ? dz * 21.55 : u); if (!place(x, z, 1.0, 7)) continue; prendre(x, z, .9); arbres.push({ x, y: .16, z, s: entre(.85, 1.6), g: R(), sol: true }); B(x, .165, z, 1.5, .05, 1.5, { t: 9, c: [.10, .07, .045], solide: false, mousse: .6 }); for (const k of [-1, 1]) { B(x + k * .78, .19, z, .07, .08, 1.62, { ...sombre, solide: false }); B(x, .19, z + k * .78, 1.62, .08, .07, { ...sombre, solide: false }); } } } }
  mobilierUrbain({ B, R, entre, chance, vide: place, prendre, parc, solY, enseignes, lieux, fouilles });
  const ateliers = poserAteliers(B, col, zones, H, lampes); rayonnages(solides, zones, fouilles);

  // voitures : garées le long du trottoir, et des files abandonnées sur les grands axes
  const DIM = [[1.8, 1.4, 4.3], [1.9, 1.72, 4.4], [2.0, 2.1, 5.1]], auto = (x, z, ry, r = 1.25) => { if (!place(x, z, r, 2)) return; prendre(x, z, 1.9); const ty = R() < .56 ? 0 : R() < .7 ? 1 : 2; voitures.push({ x, y: solY(x, z), z, ry, g: R(), ty }); };
  for (let i = -8; i <= 7; i++) for (let j = -7; j <= 7; j++) for (const v of [0, 1]) for (const s of [-1, 1]) { const L = i * 60 + 30, M0 = j * 60, xx = v ? L : M0, zz = v ? M0 : L; if (Math.abs(L) > bord) continue; const pa = parc(xx, zz) ? .10 : solY(xx, zz) < -.3 ? .22 : .46; if (chance(.18)) continue; for (let u = -18.6; u <= 18.7; u += 6.2) { if (!chance(pa)) continue; const tordu = chance(.10) ? entre(-.5, .5) : entre(-.05, .05); auto(v ? L + s * entre(5.45, 5.75) : M0 + u, v ? M0 + u : L + s * entre(5.45, 5.75), (v ? 0 : Math.PI / 2) + (s > 0 ? 0 : Math.PI) + tordu); } }
  for (const [L, v, a, c] of [[-30, 1, 40, 430], [90, 0, -430, -40], [-90, 0, 60, 440], [150, 1, -430, -170], [30, 1, -150, 150]]) for (const s of [-1, 1]) for (let u = a + 3; u < c; u += entre(5.4, 6.4)) { if (Math.sin(u * .021 + L + s) + Math.sin(u * .053 + s * 2) < -.35 || chance(.16)) continue; auto(v ? L + s * entre(1.75, 2.1) : u, v ? u : L + s * entre(1.75, 2.1), (v ? 0 : Math.PI / 2) + (chance(.93) ? 0 : Math.PI) + (chance(.12) ? entre(-.45, .45) : entre(-.05, .05)), 1.15); }
  voitures.forEach(v => { if (v.y > -.6 && v.y < 1) fouilles.push({ k: 'coffre', x: v.x, y: v.y + .8, z: v.z, v }); });
  for (const v of voitures) { v.ty ??= R() < .6 ? 0 : 1; const d = DIM[v.ty]; B(v.x, v.y + d[1] / 2 + .04, v.z, d[0], d[1], d[2], { cache: true, ry: v.ry }); }

  // herbes folles dans les caniveaux et au pied des arbres
  for (let i = -8; i <= 7; i++) for (let j = -7; j <= 7; j++) { const L = i * 60 + 30, M0 = j * 60; if (Math.abs(L) > bord) continue; if (solY(L, M0) > -.2) for (const s of [-1, 1]) herbes.push({ x: L + s * 6.72, z: M0, w: .55, d: 46, y: 0, n: 62 }); if (solY(M0, L) > -.2) for (const s of [-1, 1]) herbes.push({ x: M0, z: L + s * 6.72, w: 46, d: .55, y: 0, n: 62 }); }
  for (const a of arbres) if (a.y === .16) herbes.push({ x: a.x, z: a.z, w: 1.5, d: 1.5, y: .18, n: 9 });
  // jeunes arbres qui ont percé la chaussée, et arbres du parc
  for (let i = 0; i < 1500; i++) { const x = entre(-bord, bord), z = entre(-bord, bord), pk = parc(x, z); if ((!pk && i > 620) || solY(x, z) < -.25 || !place(x, z, pk ? 1.6 : 1.1, 7)) continue; prendre(x, z, .8); arbres.push({ x, y: 0, z, s: pk ? entre(.6, 1.5) : entre(.35, .95), g: R(), sol: true }); }
  // buissons et fougères : surtout au pied des murs, contre les voitures et dans le parc
  const buisson = (x, y, z, s, k) => buissons.push({ x, y, z, s, k, g: R() });
  for (let i = 0; i < 8000; i++) { const x = entre(-bord, bord), z = entre(-bord, bord); if (parc(x, z) && solY(x, z) > -.2) buisson(x, 0, z, entre(.5, 1.3), chance(.5) ? 1 : 0); }
  { const murs = solides.filter(b => b.y - b.hy < .6 && b.y + b.hy > 1.6 && Math.max(b.hx, b.hz) > 1.4 && Math.abs(b.x) < bord && Math.abs(b.z) < bord && !parc(b.x, b.z)); for (const b of murs) for (const [lg, s] of [[1, 1], [1, -1], [0, 1], [0, -1]]) { const L = lg ? b.hx : b.hz, E = lg ? b.hz : b.hx; if (L < 1.2) continue; for (let u = -L + entre(0, 1); u < L; u += entre(.35, 1.5)) { const v = s * (E + entre(.22, .6)), a = lg ? u : v, c = lg ? v : u, k = Math.cos(b.ry || 0), q = Math.sin(b.ry || 0), x = b.x + a * k + c * q, z = b.z - a * q + c * k, to = Math.sin(x * .31) + Math.sin(z * .27 + 1) + .7 * Math.sin((x + z) * .11); if (to < -.3 || (to < .35 && chance(.5))) continue; if (solY(x, z) < -.1 || !col.libre(x, .45, z, .15, .8) || zones.some(q => Math.abs(x - q.x) < q.hx + .1 && Math.abs(z - q.z) < q.hz + .1)) continue; const mx = Math.abs(((x % 60) + 60) % 60 - 30), mz = Math.abs(((z % 60) + 60) % 60 - 30); buisson(x, Math.min(mx, mz) > 7 ? .16 : 0, z, entre(.35, 1.0) * (to > .9 ? 1.25 : 1), chance(.45) ? 1 : 0); } } }
  for (const v of voitures) if (v.y > -.2 && v.y < .5 && chance(.42)) { const a = v.ry + (chance(.5) ? 1.57 : -1.57), x = v.x + Math.sin(a) * entre(1.15, 1.5) + Math.sin(v.ry) * entre(-1.8, 1.8), z = v.z + Math.cos(a) * entre(1.15, 1.5) + Math.cos(v.ry) * entre(-1.8, 1.8); if (col.libre(x, .3, z, .4, 1)) buisson(x, solY(x, z), z, entre(.3, .7), chance(.6) ? 1 : 0); }
  for (let i = 0; i < 2600; i++) { const x = entre(-bord, bord), z = entre(-bord, bord), mx = Math.abs(((x % 60) + 60) % 60 - 30), mz = Math.abs(((z % 60) + 60) % 60 - 30), rue = Math.min(mx, mz) < 7; if (!rue || parc(x, z) || solY(x, z) < -.1) continue; const e = 7 - Math.min(mx, mz); if (e > 1.1 && !(Math.sin(x * .09 + 2) + Math.sin(z * .083) > 1.15)) continue; if (!place(x, z, .4, 1)) continue; buisson(x, 0, z, entre(.28, .62), chance(.7) ? 1 : 0); }
  for (let i = 0; i < 1900; i++) { const x = entre(-bord, bord), z = entre(-bord, bord); if (solY(x, z) > -.2 && !parc(x, z) && place(x, z, .5, 2)) gravats.push({ x, z, s: entre(.10, .5) }); }

  // câbles qui pendent entre les toits
  const cb = (a, b, f) => cables.push([a, b, f]); cb([-48, H.b2 + 1, -50], [-46, H.c2, -8], 9); cb([13, 18 * ETAGE + 8, -46], [50, H.b4 + 1, -40], 12); cb([-14, 41, 118], [-49, 50, 118], 8); cb([-47, 75, 52], [-46, 52, 8], 14); cb([71, H.c4 + 1, 10], [108, H.c5 + 1, 10], 14); cb([-108, H.d1 + 1, 60], [-73, 62, 60], 10); cb([-14, 60, -108], [-47, 64, -110], 10); cb([14, 60, -118], [42, 38, -122], 8);

  // la ville au loin : décor, sans collision
  for (let i = 0; i < 520; i++) { const a = R() * 6.283, r = 560 + Math.pow(R(), 1.3) * 950, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) < 500) continue; const w = entre(20, 42), d = entre(20, 42), h = entre(18, 62) + Math.pow(R(), 4) * 170, t = chance(.45) ? T.VERRE : T.LOGEMENT; B(x, h / 2 - (x < -478 && Math.abs(z - 330) < (x > -760 ? 135 : 45) ? 900 : 0), z, w, h, d, { t, c: t === T.VERRE ? C.verre : [C.sable, C.gris, C.rose, C.blanc][Math.floor(R() * 4)], mousse: .55, solide: false }); if (chance(.5)) B(x + entre(-5, 5), h + 3 - (x < -478 && Math.abs(z - 330) < (x > -760 ? 135 : 45) ? 900 : 0), z + entre(-5, 5), w * .4, 6, d * .4, { c: C.gris, mousse: .7, solide: false }); }

  // les gros morceaux deviennent de vrais blocs de béton cassés, sur lesquels on peut marcher
  const petitsG = []; for (const g of gravats) { if (g.s < .62) { petitsG.push(g); continue; } const w = g.s * entre(1.1, 2.4), d = g.s * entre(.9, 1.8), h = entre(.25, .55) * (chance(.3) ? 2 : 1); B(g.x, solY(g.x, g.z) + entre(.1, .5) * g.s, g.z, w, h, d, { c: chance(.25) ? C.sable : C.gris, mousse: entre(.5, .85), rx: entre(-.35, .35), ry: R() * 3.14, rz: entre(-.35, .35) }); for (let i = 0; i < 2; i++) petitsG.push({ x: g.x + entre(-1.4, 1.4), z: g.z + entre(-1.4, 1.4), s: entre(.12, .4) }); if (chance(.3)) for (let i = 0; i < 3; i++) B(g.x + entre(-.6, .6), g.s * .5 + .4, g.z + entre(-.6, .6), .035, 1.1, .035, { t: T.METAL, c: C.rouille, solide: false, rx: entre(-.7, .7), rz: entre(-.7, .7) }); }
  gravats.length = 0; gravats.push(...petitsG);
  // la tour rouge : une échelle qui va vraiment jusqu'en haut, et l'émetteur sous la couronne
  { const tx = -240, tz = -240, ec = (x, z, y0, y1, ry) => { const nx = Math.sin(ry), nz = Math.cos(ry), m = { t: T.METAL, c: C.rouille, solide: false, mousse: .1 }; for (const s of [-1, 1]) B(x + nz * s * .26 + nx * .12, (y0 + y1) / 2, z - nx * s * .26 + nz * .12, .06, y1 - y0, .06, m); for (let y = y0 + .3; y < y1; y += .42) B(x + nx * .12, y, z + nz * .12, .5, .04, .04, { ...m, ry }); echelles.push({ x, y: y1, z, ry, w: .9, l: y1 - y0 }); };
    for (let i = echelles.length - 1; i >= 0; i--) if (Math.hypot(echelles[i].x - tx, echelles[i].z - tz) < 8) echelles.splice(i, 1); for (let i = boites.length - 1; i >= 0; i--) { const b = boites[i]; if (b.t === T.METAL && b.hx <= .26 && b.hz <= .26 && b.x - tx > 3.9 && b.x - tx < 5.2 && b.z - tz > 3.9 && b.z - tz < 5.2 && b.y > 6 && b.y < 103) boites.splice(i, 1); }
    const r = 15.95 * Math.SQRT1_2; B(tx + r, 60.1, tz + r, .9, 108.2, .5, { t: T.METAL, c: [.42, .08, .05], ry: Math.PI / 4, gros: true, mousse: .1 }); for (let y = 14; y < 106; y += 13) B(tx + r * .68, y, tz + r * .68, .22, .22, 10.2, { t: T.METAL, c: C.rouille, ry: Math.PI / 4, mousse: .1 }); const q = r + .25 * Math.SQRT1_2; ec(tx + q, tz + q, 6.1, 114.4, Math.PI / 4); ec(tx - 6, tz + 13.02, .16, 7.1, 0);
    const X = tx + 3.2, Z = tz + 11, Y = 114.2, m = { t: T.METAL, cl: 1, mousse: .05 }; B(X, Y + .5, Z, 1.5, 1.0, .56, { ...m, c: [.20, .25, .19] }); B(X, Y + 1.045, Z, 1.6, .09, .66, { ...m, c: [.12, .13, .12] }); B(X - .95, Y + .9, Z, .28, 1.8, .4, { ...m, c: [.16, .18, .16] }); B(X + .95, Y + .62, Z, .3, 1.24, .4, { ...m, c: [.30, .12, .08] }); B(X + .95, Y + 1.9, Z, .05, 1.5, .05, { ...m, c: C.acier, solide: false }); H.emetteur = { x: X, y: Y, z: Z, ry: Math.PI }; }
  batirMurs({ B, T, C, hasard, enseignes, lierres, herbes, cables, lieux, H }); const MAG = batirMagasins({ B, T, C, hasard, enseignes, zones, fouilles, lampes, lieux, herbes, arbres });
  const toits = batirToits({ B, T, C, hasard, boites, solides, zones, fouilles, lampes, lieux, herbes, arbres, buissons, lierres, enseignes, cables, H, occupes, echelles, voitures });
  const dessous = batirDessous({ B, T, C, hasard, cables, zones, fouilles, lampes, lieux, notes, enseignes, H });
  const collisions = new Collisions(solides);
  // on enlève les arbres coincés dans un mur ou au-dessus du vide, et les gros troncs deviennent solides
  const arbresOk = arbres.filter(a => collisions.libre(a.x, a.y + .9, a.z, .35, 2.4 * a.s + 1) && (a.y < .3 ? solY(a.x, a.z) > -.3 : !!collisions.rayon(a.x, a.y + .4, a.z, 0, -1, 0, 1)));
  const troncs = []; for (const a of arbresOk) if (a.s > .7) troncs.push({ x: a.x, y: a.y + 1.4 * a.s, z: a.z, hx: .16 * a.s, hy: 1.5 * a.s, hz: .16 * a.s, m: null }); const fin = new Collisions(solides.concat(troncs));
  // une place libre au sol, autour d'un point
  const RT = hasard(4242), coin = (x, y, z, r) => { for (let i = 0; i < 1500; i++) { const a = RT() * 6.283, d = Math.sqrt(RT()) * r * (.3 + i / 1500), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = fin.rayon(X, y + 1.5, Z, 0, -1, 0, 2.6); if (!h || h.ny < .95) continue; const Y = y + 1.5 - h.t; if (Math.abs(Y - y) > .7 || !fin.libre(X, Y + .06, Z, .62, 1.7)) continue; let n = 0; for (let k = 0; k < 8; k++) { const bx = X + Math.cos(k * .785) * 1.1, bz = Z + Math.sin(k * .785) * 1.1, g = fin.rayon(bx, Y + .8, bz, 0, -1, 0, 1.2); if (g && Math.abs(g.t - .8) < .3 && fin.libre(bx, Y + .3, bz, .34, 1.5)) n++; } if (n >= 5) return [X, Y, Z]; } console.warn('pas de place libre', x, y, z); return [x, y, z]; };
  const trouvailles = []; { const T1 = (k, x, y, z, r) => { const p = coin(x, y, z, r); trouvailles.push({ k, x: p[0], y: p[1], z: p[2] }); return p; }, W = H.reveil; T1('lampe', W[0] + .9, W[1], W[2] - 1.4, 1.1); const R0 = T1('radio', -303, .25, 382, 2.4), A = ateliers.find(a => Math.hypot(a.x + 180, a.z - 116) < 20); trouvailles.push({ k: 'grappin', x: A.x + A.dz * .15 - A.dx * .16, y: A.y - .08, z: A.z + A.dx * .15 - A.dz * .16, table: true }); T1('vol', 3, H.b3, -63, 4.5); T1('bobine', 229, .3, -242, 6); T1('batterie', 87, -9, 52, 6); T1('tube', 190, .2, 191, 7); for (const k of ['katana', 'arc']) trouvailles.push({ k, ...MAG[k] });
    const mot = (texte, x, y, z, r) => { const p = coin(x, y, z, r); notes.push({ texte, x: p[0], y: p[1] + .3, z: p[2] }); }; mot("", R0[0], R0[1], R0[2] + 1.6, 3); mot("", A.x - A.dx * 2, .3, A.z - A.dz * 2, 3);
    mot("", H.emetteur.x + 2.4, H.emetteur.y, H.emetteur.z - 2, 2.2); mot("", 457, .1, -30, 5); mot("", -212, .1, 232, 7); mot("", -250, .1, 345, 8);
    // les étapes du grappin et de la toile
    T1('corde1', -299, 13.95, 372, 5); T1('para1', -300, 18.3, 300, 9); { const [cx, , cz] = H.cloche; T1('para2', cx, 28.1, cz, 2.4); const U = ateliers.find(a => Math.hypot(a.x - 172, a.z + 377) < 6); trouvailles.push({ k: 'grappin3', x: U.x + U.dz * .15 - U.dx * .16, y: U.y - .08, z: U.z + U.dx * .15 - U.dz * .16, table: true }); }
    mot("", -170, .1, 98, 6); mot("", -322, .1, 352, 8); mot("", 40, .1, 322, 9); }
  // là-haut : la lampe, le crochet et la radio sont dans les campements, et les gens ont laissé des mots
  trouvailles.push({ k: 'jumelles', x: 0, y: 0, z: 0 }, { k: 'poulie', x: 0, y: 0, z: 0 }, { k: 'gaffe', x: 0, y: 0, z: 0 }, { k: 'vpasseur', x: 0, y: 0, z: 0 }); for (const t of trouvailles) { const q = toits.objets[t.k]; if (q) { t.x = q[0]; t.y = q[1]; t.z = q[2]; if (q[3]) t.table = true; } } const ici = (n, q) => { n.x = q[0]; n.y = q[1] + .3; n.z = q[2]; };
  ici(notes[10], toits.mots[10]); notes[10].texte = ""; ici(notes[11], toits.mots[11]); for (const [k, texte] of MOTS_TOITS) { const n = { texte }; ici(n, toits.mots[k]); notes.push(n); }
  for (const [k, c, texte] of MOTS_DESSOUS) { const q = k === 'C' ? [88.6, CLAIR.y, 56.4] : dessous.places[k][c]; notes.push({ texte, x: q[0], y: q[1] + .3, z: q[2] }); }
  for (const [k, texte] of [...MOTS_USINES, ...MOTS_CANAUX]) { const n = { texte }; ici(n, toits.mots[k]); notes.push(n); } ateliers.push(...(H.etablis || []));
  // tous les textes au même endroit, et ceux de la fin : la porte, l'usine, le camp. Les deux derniers sont dans les caisses blanches
  { const R2 = hasard(909), libre2 = (x, y, z, r) => { for (let i = 0; i < 900; i++) { const a = R2() * 6.283, d = Math.sqrt(R2()) * r * (.25 + i / 900), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = fin.rayon(X, y + 1.4, Z, 0, -1, 0, 2.4); if (h && h.ny > .95 && Math.abs(1.4 - h.t) < .6 && fin.libre(X, y + 1.46 - h.t, Z, .45, 1.7)) return [X, y + 1.4 - h.t, Z]; } console.warn('pas de place', x, y, z); return [x, y, z]; }, U = ateliers.find(a => Math.hypot(a.x - 172, a.z + 377) < 6), pose = q => notes.push({ texte: '', x: q[0], y: q[1] + .3, z: q[2] });
    pose(libre2(-467.6, 0, 334.4, .8)); const u = libre2(U.x + U.dx * -2.2, .2, U.z + U.dz * -2.2, 2.4); pose(u); pose(libre2(178, .2, 184, 7)); for (let k = 0; k < 2; k++) notes.push({ texte: '', x: 9999, y: -99, z: 9999, cache: 1 }); const v = libre2(u[0], u[1], u[2] + .9, 1.6); trouvailles.push({ k: 'chalumeau', x: v[0], y: v[1], z: v[2] }); { const n = notes[14], y = n.y - .3 + .3; H.chaise = [n.x + .8, n.y, n.z + 1.9]; bou: for (let r = 1.3; r < 22; r += .6) for (let k = 0; k < r * 6; k++) { const a = k / (r * 6) * 6.283, x = n.x + Math.cos(a) * r, z = n.z + Math.sin(a) * r, h = fin.rayon(x, n.y + 1.4, z, 0, -1, 0, 1.8); if (!h || Math.abs(1.4 - h.t) > .3 || !fin.libre(x, n.y + 1.46 - h.t, z, .5, 1.7)) continue; const oy = n.y + 1.4 - h.t + 1.55; let ok = true; for (const X of [-1400, -1000, -720]) { const dx = X - x, dy = 2 - oy, dz = 330 - z, l = Math.hypot(dx, dy, dz); for (const e of [0, .5]) if (ok && fin.rayon(x, oy, z + e, dx / l, dy / l, dz / l, 800, false)) ok = false; } if (ok) { H.chaise = [x, n.y + 1.4 - h.t, z]; break bou; } } } H.corinne = { bas: [notes[67].x + .9, notes[67].y, notes[67].z + 1.3, -2.2], haut: [notes[18].x + .4, notes[18].y, notes[18].z + 1.6, -1.2] }; { const o = libre2(221.5, .2, -217.7, .5); H.outils = o; toits.sacoche(o[0], o[1], o[2], 1.1); fouilles.push({ k: 'affaires', x: o[0], y: o[1] + .4, z: o[2], l: [['piedbiche', 1], ['pile', 1], ['barre', 1]], fixe: 'TRP' }); // le nom de mon immeuble, au-dessus du trottoir
      for (const y of [3.3, 3.0, 3.7, 2.7, 4.2, 4.8]) { let t0 = null, ok = true; for (const e of [-2.1, -1, 0, 1, 2.1]) { const h = fin.rayon(-307.6 + e, y, 384, 0, 0, -1, 9, false); if (!h || h.nz < .98 || t0 !== null && Math.abs(h.t - t0) > .08) { ok = false; break; } t0 = h.t; } if (ok) { enseignes.push({ t: 'RÉSIDENCE LES TILLEULS', x: -307.6, y, z: 384 - t0 + .05, ry: 0, w: 4.0, h: .52, f: '#2b3a2c', c: '#e6dfc4' }); break; } } }
    if (notes.length !== MOTS.length) console.warn('mots', notes.length, MOTS.length); notes.forEach((n, i) => { n.texte = MOTS[i][2]; }); }
  // ce qu'on vient chercher en bas
  { const met = (k, q, o = {}) => { const t = trouvailles.find(t => t.k === k); if (t) Object.assign(t, { x: q[0], y: q[1], z: q[2], ...o }); else trouvailles.push({ k, x: q[0], y: q[1], z: q[2], ...o }); }; met('bobine', dessous.places.P.x); met('batterie', [CLAIR.x, CLAIR.y, CLAIR.z]); for (const [k, id, c] of [['k7valse', 'R', 'x'], ['k7orage', 'S', 'x'], ['k7nuit', 'G', 'x'], ['vturbine', 'P', 'y']]) met(k, dessous.places[id][c]);
    // les autres cassettes, chacune près du mot qui en parle. Un tirage à part : le reste de la ville ne bouge pas
    const RK = hasard(515), pres = (x, y, z, r) => { for (let i = 0; i < 900; i++) { const a = RK() * 6.283, d = Math.sqrt(RK()) * r * (.35 + i / 900), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = fin.rayon(X, y + 1.2, Z, 0, -1, 0, 2.2); if (h && h.ny > .95 && Math.abs(1.2 - h.t) < .45 && fin.libre(X, y + 1.26 - h.t, Z, .42, 1.7) && !fin.rayon(x, y + 1, z, (X - x) / d, 0, (Z - z) / d, d, false)) return [X, y + 1.2 - h.t, Z]; } console.warn('pas de place pour une cassette', x, y, z); return [x, y, z]; };
    met('v214', pres(notes[5].x, 3.4, notes[5].z, 2.2)); met('baladeur', pres(notes[3].x, .1, notes[3].z, 2.4)); met('vcamp', pres(190, .1, 193, 4)); met('vterminus', pres(94, -8.1, -204, 2.5)); met('vmoi', pres(H.emetteur.x - 2.2, H.emetteur.y, H.emetteur.z - 1.6, 2.0)); }
  for (const n of notes) { const h = fin.rayon(n.x, n.y + 1.1, n.z, 0, -1, 0, 6); if (h) n.y += 1.1 - h.t; n.bx = n.x + .24; n.bz = n.z; for (const [a, b] of [[.24, 0], [-.24, 0], [0, .27], [0, -.27]]) { const q = fin.rayon(n.x + a, n.y + .5, n.z + b, 0, -1, 0, .7); if (q && Math.abs(q.t - .5) < .02 && fin.libre(n.x + a, n.y + .02, n.z + b, .05, .3)) { n.bx = n.x + a; n.bz = n.z + b; break; } } }
  // en bas, devant l'immeuble du réveil, à côté de la bougie : le sac de corde de la première descente
  { const n = notes[23]; let p = null; for (let i = 0; i < 24 && !p; i++) { const a = i * .785, d = .75 + .15 * (i >> 3), x = n.x + Math.cos(a) * d, z = n.z + Math.sin(a) * d, h = fin.rayon(x, n.y + .8, z, 0, -1, 0, 1.2); if (h && h.ny > .9 && Math.abs(.8 - h.t) < .12 && fin.libre(x, n.y + .04, z, .3, 1.2)) p = [x, n.y + .8 - h.t, z]; } p ??= [n.x + .8, n.y, n.z]; H.sacoche = p; toits.sacoche(p[0], p[1], p[2], .5); fouilles.push({ k: 'affaires', x: p[0], y: p[1] + .4, z: p[2], l: [['corde', 2], ['conserve', 1], ['pansement', 1]], fixe: 'TR1' }); }
  // surfaces où l'on peut grimper, rangées par cases
  const grimpe = new Map(); for (const [l, ech] of [[lierres, false], [echelles, true]]) for (const v of l) { if (v.deco || (!ech && (v.l < 2.2 || v.w < 1.5))) continue; const q = { ...v, ech, nx: Math.sin(v.ry), nz: Math.cos(v.ry) }, k = Math.floor(v.x / 6) * 4096 + Math.floor(v.z / 6); let c = grimpe.get(k); if (!c) grimpe.set(k, c = []); c.push(q); }
  sansConflit(boites);
  return { boites, collisions: fin, lierres, arbres: arbresOk, herbes, voitures, gravats, cables, H, zones, notes, trouvailles, emetteur: H.emetteur, lampes, lieux, grimpe, enseignes, buissons, parc, fouilles, ateliers, toits, dessous };
}

// deux faces exactement dans le même plan clignotent à l'écran : on rentre un peu celle qui doit rester cachée (seulement à l'affichage)
export function sansConflit(boites) {
  const G = new Map(), AX = [['x', 'hx', 'z', 'hz', 'y', 'hy'], ['z', 'hz', 'x', 'hx', 'y', 'hy'], ['y', 'hy', 'x', 'hx', 'z', 'hz']];
  const M = (1 << 21) - 1, nb = new Uint8Array(M + 1); for (let tour = 0; tour < 2; tour++) for (const b of boites) { if (b.rx || b.rz || b.ry || (b.t === 9 && b.hx < .7 && b.hz < .7) || b.x > 490 || b.x < -490 || b.z > 490 || b.z < -490) continue; for (let a = 0; a < 3; a++) { const p0 = a === 0 ? b.x : a === 1 ? b.z : b.y, h0 = a === 0 ? b.hx : a === 1 ? b.hz : b.hy, v = b.y, w = b.z, h = a === 2 ? b.hz : b.hy, q = a === 2 ? w : v, c0 = Math.floor((q - h) / 24) + 32, c1 = Math.floor((q + h) / 24) + 32; for (let s = 0; s < 2; s++) { const p = p0 + (s ? h0 : -h0); if (s === 0 && a === 2 && p < .4) continue; const pk = Math.round(p * 100) + 60000; for (let c = c0; c <= c1; c++) { const k = (pk * 6 + a * 2 + s) * 64 + c, i = (k ^ (k >>> 11)) & M; if (!tour) { if (nb[i] < 3) nb[i]++; } else if (nb[i] > 1) { const l = G.get(k); if (l) l.push(b); else G.set(k, [b]); } } } } }
  const dalle = b => b.t === 8 || (b.int >= 1 && b.int < 3); let n = 0;
  for (const [k, l] of G) { if (l.length < 2) continue; const q = Math.floor(k / 64) % 6, a = q >> 1, s = q & 1 ? 1 : -1, [p, hp, u, hu, v, hv] = AX[a]; for (const b of l) b.k = b[u] - b[hu]; if (l.length > 2) l.sort((A, B) => A.k - B.k); else if (l[0].k > l[1].k) l.reverse();
    for (let i = 0; i < l.length; i++) { const A = l[i], fin = A[u] + A[hu], v0 = A[v] - A[hv], v1 = A[v] + A[hv]; for (let j = i + 1; j < l.length; j++) { const B = l[j]; if (B.k > fin) break; if (B[v] - B[hv] > v1 || B[v] + B[hv] < v0) continue; const ou = Math.min(A[u] + A[hu], B[u] + B[hu]) - Math.max(A[u] - A[hu], B[u] - B[hu]), ov = Math.min(A[v] + A[hv], B[v] + B[hv]) - Math.max(A[v] - A[hv], B[v] - B[hv]); if (ou < .02 || ov < .02) continue; if (A.t === B.t && A.int === B.int && !(A.t > 0 && A.t < 4) && A.c.every((c, i) => c === B.c[i])) continue;
      // dehors, la façade gagne sur la tranche du plancher ; dessus et dessous, c'est le plancher qui gagne
      let perd, r = .012; if (a < 2) { const da = dalle(A), db = dalle(B); if (da !== db) { perd = da ? A : B; r = Math.min(.06, perd[hp] * .5); } else perd = A[hu] * A[hv] < B[hu] * B[hv] ? A : B; } else perd = Math.min(A.hx, A.hz) < Math.min(B.hx, B.hz) ? A : B;
      const f = perd.vu || (perd.vu = { x: perd.x, y: perd.y, z: perd.z, hx: perd.hx, hy: perd.hy, hz: perd.hz }), deja = Math.abs((perd[p] + s * perd[hp]) - (f[p] + s * f[hp])); if (deja >= r) continue; r = Math.min(r, perd[hp] * .5) - deja; if (r <= 0) continue; f[hp] -= r / 2; f[p] -= s * r / 2; n++; } } }
  return n;
}

// un établi contre un mur : on cherche un pan de mur droit et de la place devant
function poserAteliers(B, col, zones, H, lampes) {
  let R = hasard(808); const R0 = R, l = [], E = 3.4, z0 = (x, z) => zones.find(q => Math.abs(q.x - x) < q.hx && Math.abs(q.z - z) < q.hz && !q.noir);
  const voulus = [[H.reveil[0], H.reveil[2], H.reveil[1], 'reveil'], [-180, 116, .3], [-240, 228, .3], [-180, 347, .3], [-360, 175, .3], [180, -360, .3], [240, -234, .3], [120, -180, .3], [360, -300, .3], [180, -6, .3], [-120, 60, .3 + E * 2], [-131, -60, .3 + E], [112, 8, .3 + E], [0, 287, .3 + E], [432, 12, .3], [-60, 373, .3 + E * 3], [-407, 180, .3 + E * 2], [-228, -348, .3 + E], [12, -408, .3], [360, 360, .3]];
  for (const [zx, zz, y, nom] of voulus) { const q = z0(zx, zz); if (!q) continue; if (zx === -60 && zz === 373) { for (let i = 0; i < 140; i++) R0(); R = hasard(815); } else R = R0; let ok = null; for (let i = 0; i < 1600 && !ok; i++) { const x = q.x + (R() * 2 - 1) * (q.hx - .5), z = q.z + (R() * 2 - 1) * (q.hz - .5), s = col.rayon(x, y + 1.3, z, 0, -1, 0, 1.7); if (!s || s.ny < .9) continue; const Y = y + 1.3 - s.t; if (Math.abs(Y - y) > .35 || !col.libre(x, Y + .06, z, .40, 1.75)) continue; const [dx, dz] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(R() * 4)]; let t = null, bon = true; for (const h of [.5, 1.5]) for (const u of [-.95, 0, .95]) { const r = col.rayon(x + dz * u, Y + h, z + dx * u, dx, 0, dz, 1.9, false); if (!r || (t !== null && Math.abs(r.t - t) > .04)) { bon = false; break; } t = r.t; } if (!bon || t < .95) continue; const bx = x + dx * (t - .40), bz = z + dz * (t - .40); if (![-.55, 0, .55].every(u => col.libre(bx + dz * u, Y + .10, bz + dx * u, .33, .9))) continue; ok = [bx, Y, bz, dx, dz]; }
    if (!ok) { console.warn('pas de place pour un établi', zx, zz); continue; } const [x, Y, z, dx, dz] = ok, b = { t: 9, int: 1.34, cl: 2, mousse: .05 }, P = (u, h, v, a, c, d, o = {}) => B(x + dz * u - dx * v, Y + h + c / 2, z + dx * u - dz * v, dx ? d : a, c, dx ? a : d, { ...b, ...o }), bois = [.33, .22, .12], fer = { t: T.METAL, c: C.acier, solide: false };
    P(0, .84, 0, 1.9, .08, .74, { c: bois }); for (const i of [-1, 1]) for (const j of [-1, 1]) P(i * .86, 0, j * .29, .09, .84, .09, { c: [.24, .16, .09], solide: false }); P(0, .22, 0, 1.7, .04, .6, { c: [.28, .19, .11], solide: false }); P(0, 1.12, -.36, 1.9, .78, .03, { c: [.20, .17, .13], solide: false }); B(x, Y + .42, z, dx ? .7 : 1.8, .84, dx ? 1.8 : .7, { cache: true });
    P(-.62, .92, .22, .20, .15, .26, fer); P(-.62, .98, .38, .16, .11, .06, fer); P(-.62, .97, .44, .03, .03, .22, fer); // étau
    for (let i = 0; i < 7; i++) { const h = .18 + R() * .26; P(-.75 + i * .24, 1.86 - h - R() * .04, -.33, .035 + R() * .03, h, .02, { ...fer, c: i % 3 ? C.acier : [.45, .12, .06] }); } P(.55, .92, -.12, .42, .20, .26, { c: [.42, .12, .07], t: T.METAL, solide: false }); P(.18, .92, .12, .18, .06, .12, { c: [.40, .31, .18], solide: false }); P(.40, .26, 0, .5, .3, .4, { c: [.40, .29, .17], solide: false });
    { const q = { x: x + dz * -.10 + dx * .16, y: Y + .921, z: z + dx * -.10 + dz * .16 }; (H.flacons ??= []).push({ ...q, k: 4, s: 1.35, amb: .6, sol: 0 }); (H.lueurs ??= []).push([q.x, q.y + .098, q.z, 0, .62]); } lampes.push([x + dz * -.10 - dx * .06, Y + 1.72, z + dx * -.10 - dz * .06, 1]);
    l.push({ x: x - dx * .05, y: Y + 1.0, z: z - dz * .05, dx, dz }); }
  return l;
}
// rayons du supermarché, caisses d'entrepôt, étagères de la bibliothèque : on part des objets déjà posés
function rayonnages(solides, zones, fouilles) {
  const R = hasard(515), G = [[-360, 175, 'rayon', 34], [-180, -305, 'livres', 40], [-180, 116, 'casier', 12], [-360, -356, 'comptoir', 5], [180, -360, 'caisse', 14], [240, -234, 'caisse', 12]]; for (const q of zones) if (q.hx === q.hx && Math.abs(q.hx - 19.8) < 1.3 && q.x > 30 && q.z < 0) G.push([q.x, q.z, 'caisse', 9]);
  for (const [zx, zz, k, n] of G) { const q = zones.find(q => Math.abs(q.x - zx) < 1.5 && Math.abs(q.z - zz) < 1.5); if (!q) continue; const l = solides.filter(b => !b.cache && Math.abs(b.x - q.x) < q.hx - .4 && Math.abs(b.z - q.z) < q.hz - .4 && b.y - b.hy < 1 && b.y + b.hy > .7 && b.y + b.hy < 3.2 && Math.max(b.hx, b.hz) > .3 && Math.max(b.hx, b.hz) < 5 && Math.min(b.hx, b.hz) > .12); if (!l.length) continue; const pris = []; for (let i = 0; i < n * 5 && pris.length < n; i++) { const b = l[Math.floor(R() * l.length)], u = (R() * 2 - 1) * Math.max(0, Math.max(b.hx, b.hz) - .4), x = b.x + (b.hx > b.hz ? u : 0), z = b.z + (b.hx > b.hz ? 0 : u); if (pris.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.6)) continue; pris.push([x, z]); fouilles.push({ k, x, y: Math.min(1.3, b.y + b.hy * .4), z }); } }
}
