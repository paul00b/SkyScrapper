// Les portes des chambres et des bureaux : fermées ou entrouvertes, on les pousse en marchant, dans les deux sens. Les infectés aussi
import * as THREE from 'three';

const N = 220, LOIN = 62, L = 1.1, R = .34, OUV = 1.95, INV = -1.5, tour = a => Math.atan2(Math.sin(a), Math.cos(a)), al = v => { const s = Math.sin(v * 127.1) * 43758.5453; return s - Math.floor(s); };
export class Portes {
  constructor({ Sc, liste, son }) {
    this.son = son; this.cases = new Map(); this.vif = new Set(); this.tS = 0; this.bruit = () => { };
    this.l = (liste || []).map(p => { const u = al(p.x * 1.7 + p.y * 3.1 + p.z), a = u < .62 ? .02 + u * .08 : u < .87 ? .25 + (u - .62) * 2.6 : 1.45 + (u - .87) * 3.4, d = { ...p, i: -1, a, v: 0, c: Math.cos(p.th), s: Math.sin(p.th) }; const k = this.cle(p.x, p.z); (this.cases.get(k) || this.cases.set(k, []).get(k)).push(d); return d; });
    if (!this.l.length) return;
    // un battant, et une poignée de chaque côté
    const b = [], acier = { t: 4, c: [.42, .40, .34], g: 12, mousse: 0, rx: 0, ry: 0, rz: 0, x: 0, y: 0, z: 0 }; for (let i = 0; i < N; i++) { const o = this.l[i % this.l.length].o; b.push({ ...o, x: 0, y: 0, z: 0, hx: L / 2, hy: 1.12, hz: .025, rx: 0, ry: 0, rz: 0, vu: null }); for (let k = 0; k < 2; k++) b.push({ ...acier, int: o.int, hx: .065, hy: .011, hz: .011 }); }
    // on ne dessine que celles des environs : les places changent quand on se déplace
    this.m = Sc.lot(b, false); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled = false; this.m.count = 0; this.inf = this.m.geometry.attributes.aInf; this.O = new THREE.Object3D(); this.ou = null;
  }
  ranger(P) {
    if (this.ou && Math.hypot(P.x - this.ou.x, P.y - this.ou.y, P.z - this.ou.z) < 7) return; this.ou = P.clone(); let n = 0; const A = this.inf.array;
    for (const d of this.l) { if (n < N && Math.abs(d.x - P.x) < LOIN && Math.abs(d.z - P.z) < LOIN && Math.abs(d.y - P.y) < 30 && Math.hypot(d.x - P.x, d.z - P.z) < LOIN) { d.i = n++; A.set([d.o.t, d.o.g, d.o.mousse, d.o.int], d.i * 12); A[d.i * 12 + 7] = A[d.i * 12 + 11] = d.o.int; this.placer(d); } else d.i = -1; }
    this.m.count = n * 3; this.inf.needsUpdate = true; const im = this.m.instanceMatrix; im.clearUpdateRanges?.(); im.needsUpdate = true; this.plein = 1;
  }
  cle(x, z) { return Math.floor(x / 8) * 4096 + Math.floor(z / 8); }
  // le battant tourne autour de son gond ; d.a = 0 : fermé, positif : vers la pièce
  placer(d) {
    if (d.i < 0) return; const O = this.O, t = d.a, ux = Math.cos(t) * d.c + Math.sin(t) * d.s, uz = -Math.cos(t) * d.s + Math.sin(t) * d.c, ry = d.th - t, nx = Math.sin(ry), nz = Math.cos(ry), P = (i, r, h, n, sx, sy, sz) => { O.position.set(d.x + ux * r + nx * n, d.y + h, d.z + uz * r + nz * n); O.rotation.set(0, ry, 0); O.scale.set(sx, sy, sz); O.updateMatrix(); this.m.setMatrixAt(d.i * 3 + i, O.matrix); };
    P(0, L / 2, 1.12, 0, L, 2.24, .05); P(1, L - .13, 1.02, .055, .13, .022, .022); P(2, L - .13, 1.02, -.055, .13, .022, .022);
  }
  pres(x, y, z, f) { const X = Math.floor(x / 8), Z = Math.floor(z / 8); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = this.cases.get((X + i) * 4096 + Z + j); if (l) for (const d of l) if (Math.abs(d.y - y) < 1.4 && Math.abs(d.x - x) < 1.6 && Math.abs(d.z - z) < 1.6) f(d); } }
  // quelqu'un contre le battant. Rend ce qu'il reste à reculer quand la porte ne peut pas aller plus loin
  pousser(d, x, z, dt) {
    const dx = x - d.x, dz = z - d.z, lx = d.c * dx - d.s * dz, lz = d.s * dx + d.c * dz, r = Math.hypot(lx, lz); if (r > L + R * .8 || r < .05) return 0;
    const e = tour(Math.atan2(lz, lx) - d.a), w = Math.asin(Math.min(1, (R + .03) / Math.max(r, R + .03))) * (r > L ? Math.max(0, 1 - (r - L) / (R * .8)) : 1); if (Math.abs(e) >= w) return 0;
    const s = e >= 0 ? 1 : -1, veut = d.a + e - s * w, max = 8 * dt, a = Math.max(INV, Math.min(OUV, d.a + Math.max(-max, Math.min(max, veut - d.a)))), da = a - d.a; d.v = Math.max(-3.2, Math.min(3.2, da / Math.max(dt, .004))); d.a = a; this.vif.add(d); return (veut - a) * r;
  }
  maj(dt, J, inf, actif) {
    if (!this.l.length) return; this.plein = 0; this.ranger(J.p); if (dt <= 0) return; this.tS -= dt; this.T = (this.T || 0) + dt;
    if (actif && J.etat !== 'vol') this.pres(J.p.x, J.p.y, J.p.z, d => { const v0 = Math.abs(d.v), av = d.a, reste = this.pousser(d, J.p.x, J.p.z, dt); if (d.a !== av) { const k = Math.exp(-dt * 3.2); J.v.x *= k; J.v.z *= k; if (v0 < .35 && this.tS <= 0) { const vite = Math.hypot(J.v.x, J.v.z) > 4.6; this.tS = .9; this.son.evt(vite ? 'porteV' : 'grince', J.accroupi ? .05 : vite ? .9 : .35); this.bruit(J.accroupi ? 1 : vite ? 11 : 4); } }
      if (Math.abs(reste) > .002) { const ry = d.th - d.a, q = Math.max(-.12, Math.min(.12, -reste)); J.p.x += Math.sin(ry) * q; J.p.z += Math.cos(ry) * q; } });
    if (inf) for (const a of inf) if (a.actif && a.pv > 0 && Math.abs(a.x - J.p.x) < 40 && Math.abs(a.z - J.p.z) < 40) this.pres(a.x, a.y, a.z, d => { const v0 = Math.abs(d.v), av = d.a; this.pousser(d, a.x, a.z, dt); if (d.a !== av && v0 < .35 && (d.tS || 0) < this.T) { d.tS = this.T + 2.5; this.son.lieu('gond', { x: d.x, y: d.y + 1.2, z: d.z }); } });
    if (!this.vif.size) return; let lo = 1e9, hi = -1; for (const d of this.vif) { d.a += d.v * dt; d.v *= Math.exp(-dt * 3.4); if (d.a > OUV || d.a < INV) { if (Math.abs(d.v) > .7) { const b = Math.min(1, Math.abs(d.v) / 3); if (Math.hypot(d.x - J.p.x, d.y - J.p.y, d.z - J.p.z) < 3) this.son.evt('butee', b); } d.a = Math.max(INV, Math.min(OUV, d.a)); d.v *= -.25; } this.placer(d); if (d.i >= 0) { lo = Math.min(lo, d.i); hi = Math.max(hi, d.i); } if (Math.abs(d.v) < .02) { d.v = 0; this.vif.delete(d); } }
    if (hi < 0 || this.plein) return; const im = this.m.instanceMatrix; im.addUpdateRange?.(lo * 48, (hi - lo + 1) * 48); im.needsUpdate = true;
  }
}
