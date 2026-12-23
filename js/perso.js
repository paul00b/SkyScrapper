// Le survivant : un vrai corps habillé, animé par des clips au sol et par les poses calculées partout ailleurs
// Mannequin et animations : Universal Animation Library de Quaternius (CC0), rhabillés.
import * as THREE from 'three';

const Q = () => new THREE.Quaternion(), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const oct = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// articulation calculée -> os
const PAIRE = { bassin: 'hips', buste: 'spine.003', cou: 'neck', tete: 'head', epauleg: 'upper_arm.L', coudeg: 'forearm.L', maing: 'hand.L', epauled: 'upper_arm.R', couded: 'forearm.R', maind: 'hand.R', hancheg: 'thigh.L', genoug: 'shin.L', piedg: 'foot.L', hanched: 'thigh.R', genoud: 'shin.R', piedd: 'foot.R' };

export class Perso {
  constructor(scene, corps, d, uN) {
    this.c = corps; this.d = d; const b = oct(d.pos), p16 = new Int16Array(b.buffer), g = new THREE.BufferGeometry(), n = d.n, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = p16[i] / 32767 * d.ech; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(oct(d.nor).buffer), 3, true)); const co = oct(d.cou), C = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) C[i] = (co[i] / 255) ** 2; g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(oct(d.si), 4)); { const s = oct(d.sw), w = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const t = s[i * 4] + s[i * 4 + 1] + s[i * 4 + 2] + s[i * 4 + 3] || 1; for (let k = 0; k < 4; k++) w[i * 4 + k] = s[i * 4 + k] / t; } g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); } g.setIndex(new THREE.BufferAttribute(new Uint16Array(oct(d.idx).buffer), 1));
    this.os = d.os.map(k => { const o = new THREE.Bone(); o.name = k; return o; }); this.n = Object.fromEntries(d.os.map((k, i) => [k, i])); this.g = new THREE.Group(); scene.add(this.g); this.os.forEach((o, i) => { const [p, q] = d.rest[i]; o.position.set(...p); o.quaternion.set(...q); (d.pere[i] < 0 ? this.g : this.os[d.pere[i]]).add(o); }); this.g.updateMatrixWorld(true);
    this.rl = d.rest.map(r => new THREE.Quaternion(...r[1])); this.r0 = this.os.map(o => o.getWorldQuaternion(Q())); this.p0 = this.os.map(o => o.getWorldPosition(V()));
    const m = this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 }); m.onBeforeCompile = s => { s.uniforms.uN = { value: uN }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRp; uniform sampler2D uN;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float a=texture2D(uN,vRp.xy*2.3+vRp.z*1.7).r, b=texture2D(uN,vRp.zy*6.1+vRp.x*4.3).g, t=sin(vRp.y*1250.)*sin((vRp.x+vRp.z)*1250.); diffuseColor.rgb*=(.74+.52*(a*.55+b*.45))*(1.+.05*t); }'); };
    this.mesh = new THREE.SkinnedMesh(g, m); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.g.add(this.mesh); this.mesh.bind(new THREE.Skeleton(this.os), new THREE.Matrix4());
    // passage du pantin de calcul à l'os : le bras du mannequin est à l'horizontale, celui du pantin pend
    const dir = (a, b) => this.p0[this.n[b]].clone().sub(this.p0[this.n[a]]).normalize(), bas = V(0, -1, 0), z = {}; for (const [c, s] of [['g', '.L'], ['d', '.R']]) { z['epaule' + c] = Q().setFromUnitVectors(dir('upper_arm' + s, 'forearm' + s), bas); z['coude' + c] = z['main' + c] = Q().setFromUnitVectors(dir('forearm' + s, 'hand' + s), bas); z['hanche' + c] = Q().setFromUnitVectors(dir('thigh' + s, 'shin' + s), bas); z['genou' + c] = Q().setFromUnitVectors(dir('shin' + s, 'foot' + s), bas); }
    // points d'attache : même repère que les articulations du pantin, mais portés par les os
    const repos = { bassin: V(0, .93, 0), buste: V(0, 1.02, 0), cou: V(0, 1.52, .005), tete: V(0, 1.61, .015) }; this.att = {}; this.jo = []; for (const k in PAIRE) { const i = this.n[PAIRE[k]], a = new THREE.Group(), inv = this.r0[i].clone().invert(); if (repos[k]) a.position.copy(repos[k]).sub(this.p0[i]).applyQuaternion(inv); a.quaternion.copy(inv); if (z[k]) a.quaternion.multiply(z[k].clone().invert()); this.os[i].add(a); this.att[k] = a; this.jo.push([k, i, (z[k] ? z[k].clone() : Q()).multiply(this.r0[i])]); }
    this.cl = {}; for (const k in d.clips) { const c = d.clips[k], q = new Int16Array(oct(c.q).buffer); this.cl[k] = { ...c, q: Float32Array.from(q, v => v / 32767) }; }
    const N = this.N = d.os.length; this.pa = Array.from({ length: N }, Q); this.pb = Array.from({ length: N }, Q); this.pc = Array.from({ length: N }, Q); this.wp = Array.from({ length: N }, Q); this.ha = V(); this.hb = V(); this.hc = V(); this.w = new Float32Array(N); this.tR = 0; this.tmp = Q(); this.tm2 = Q(); this.u = 0;
    this.gr = d.os.map(k => /thigh|shin|foot|toe|hips/.test(k) ? 0 : k.endsWith('.L') ? 2 : k.endsWith('.R') ? 3 : 1);
  }
  // longueur d'un cycle de deux pas, à cette vitesse
  static foulee(v, bas) { if (bas) return lerp(1.42, 2.1, cl((v - .7) / 1.6, 0, 1)); const u = cl((v - 1.3) / 4.5, 0, 1), s = cl((v - 5.8) / 3.4, 0, 1); return lerp(lerp(1.4, 5.35, u), 6.1, s) * Perso.ampleur(v); }
  static ampleur(v) { return v < 1.3 ? 1 : lerp(1, .78, cl((v - 1.3) / 2.6, 0, 1)) + .14 * cl((v - 5) / 4, 0, 1); }
  lire(k, ph, out, h) { const c = this.cl[k], f = ((ph % 1) + 1) % 1 * c.n, a = Math.floor(f) % c.n, b = (a + 1) % c.n, t = f - Math.floor(f), N = this.N, q = c.q; for (let i = 0; i < N; i++) { const A = (a * N + i) * 4, B = (b * N + i) * 4, s = q[A] * q[B] + q[A + 1] * q[B + 1] + q[A + 2] * q[B + 2] + q[A + 3] * q[B + 3] < 0 ? -1 : 1; out[i].set(lerp(q[A], s * q[B], t), lerp(q[A + 1], s * q[B + 1], t), lerp(q[A + 2], s * q[B + 2], t), lerp(q[A + 3], s * q[B + 3], t)).normalize(); } h.set(lerp(c.h[a * 3], c.h[b * 3], t), lerp(c.h[a * 3 + 1], c.h[b * 3 + 1], t), lerp(c.h[a * 3 + 2], c.h[b * 3 + 2], t)); }
  mele(a, ha, b, hb, t) { if (t <= .001) return; for (let i = 0; i < this.N; i++) a[i].slerp(b[i], t); ha.lerp(hb, t); }
  maj(J, dt, t, vh) {
    const C = this.c, sol = J.etat === 'sol' && !J.monte && !(J.roulade > 0), ph = C.pas / TAU + .04, bs = C.acc || 0;
    // au sol : repos, marche, course, sprint, ou les mêmes accroupi
    this.lire('repos', t / 2.5, this.pa, this.ha); if (vh > .15) { const u = cl((vh - 1.3) / 4.5, 0, 1), s = cl((vh - 5.8) / 3.4, 0, 1); this.lire('marche', ph, this.pb, this.hb); if (u > 0) { this.lire('course', ph, this.pc, this.hc); this.mele(this.pb, this.hb, this.pc, this.hc, u); } if (s > 0) { this.lire('sprint', ph, this.pc, this.hc); this.mele(this.pb, this.hb, this.pc, this.hc, s); } this.mele(this.pa, this.ha, this.pb, this.hb, Perso.ampleur(vh) * cl((vh - .15) / .7, 0, 1)); }
    if (bs > .01) { this.lire('bas', t / 2.9, this.pb, this.hb); if (vh > .15) { this.lire('basmarche', ph, this.pc, this.hc); this.mele(this.pb, this.hb, this.pc, this.hc, cl((vh - .15) / .5, 0, 1)); } this.mele(this.pa, this.ha, this.pb, this.hb, bs); }
    // ailleurs : la pose du pantin, os par os
    const W = this.wp; for (const [k, i, z] of this.jo) { C.j[k].getWorldQuaternion(this.tmp); W[i].copy(this.tmp).multiply(z); } { const h = C.j.bassin.getWorldQuaternion(this.tmp), b = C.j.buste.getWorldQuaternion(this.tm2); const q = h.clone(); W[this.n['spine.001']].copy(q).slerp(b, .33).multiply(this.r0[this.n['spine.001']]); W[this.n['spine.002']].copy(q).slerp(b, .66).multiply(this.r0[this.n['spine.002']]); }
    const vis = [sol ? 1 - cl((C.ec || 0) * 1.5, 0, .95) : 0, 0, 0, 0]; vis[1] = vis[2] = vis[3] = J.frappe > 0 ? 0 : vis[0]; if (C.arme) vis[3] = Math.min(vis[3], C.tenu === 'katana' ? .05 : .30); if (J.fronde > 0 || J.tir?.main) vis[1] = vis[3] = 0; if (C.enArc) vis[1] = vis[2] = vis[3] = 0; if (C.torche) vis[2] = 0;
    if (vh < .15 && bs < .05) vis[0] *= .45; const L = this.d.pere, O = this.os, k = 1 - Math.exp(-dt * 13); for (let i = 0; i < this.N; i++) {
      const w = this.w[i] += (vis[this.gr[i]] - this.w[i]) * (J.frappe > 0 ? 1 - Math.exp(-dt * 26) : k), n = this.d.os[i]; let q;
      if (L[i] < 0) { q = this.tmp.copy(this.pa[i]).premultiply(C.quat); O[i].quaternion.copy(W[i]).slerp(q, w); this.hb.set(0, -.013, -.05).applyQuaternion(C.quat).add(C.racine.position); this.hc.copy(this.ha).applyQuaternion(C.quat).add(J.p); O[i].position.copy(this.hb).lerp(this.hc, w); continue; }
      if (n.startsWith('shoulder') || n.startsWith('toe')) { this.tm2.copy(this.rl[i]); W[i].copy(W[L[i]]).multiply(this.rl[i]); } else this.tm2.copy(W[L[i]]).invert().multiply(W[i]); O[i].quaternion.copy(this.tm2).slerp(this.pa[i], w);
    }
    this.g.updateMatrixWorld(true);
  }
}
