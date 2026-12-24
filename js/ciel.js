// L'heure et le temps qu'il fait : position du soleil et de la lune, couleurs du ciel, pluie, brume
import * as THREE from 'three';
export const SOLEIL = new THREE.Vector3(-.36, .47, -.82).normalize();
const o3 = () => ({ x: 0, y: 0, z: 0 });
// valeurs partagées par tous les shaders (objets simples : three les garde par référence)
export const U = { uSol: { value: { x: SOLEIL.x, y: SOLEIL.y, z: SOLEIL.z } }, uB0: { value: o3() }, uB1: { value: o3() }, uBS: { value: o3() }, uZ0: { value: o3() }, uZ1: { value: o3() }, uNu: { value: o3() }, uMe: { value: { x: 0, y: 0, z: 0, w: 0 } }, uDo: { value: 1 } };
for (const k of ['basic', 'lambert', 'phong', 'toon', 'standard', 'physical', 'points', 'sprite']) if (THREE.ShaderLib[k]) Object.assign(THREE.ShaderLib[k].uniforms, U);

// hauteur du soleil -> couleurs : [hauteur, brume dos au soleil, brume face au soleil, halo, ciel bas, ciel haut, nuages, soleil, force, ambiance]
const CLES = [
  [-.30, [.0125, .0175, .029], [.017, .024, .037], [.030, .040, .062], [.0100, .0155, .029], [.0030, .0055, .0135], [.030, .038, .055], [.55, .70, 1.0], 1.05, 3.2],
  [-.14, [.040, .048, .078], [.085, .066, .080], [.110, .050, .040], [.042, .050, .092], [.012, .019, .046], [.075, .072, .095], [.9, .5, .4], 0, 1.8],
  [-.02, [.135, .140, .180], [.42, .235, .165], [.70, .26, .10], [.17, .165, .220], [.050, .072, .135], [.42, .26, .22], [1, .42, .18], .35, 1.2],
  [.12, [.250, .275, .300], [.640, .420, .240], [1.25, .60, .24], [.30, .32, .35], [.105, .165, .250], [.95, .68, .45], [1, .60, .30], 4.6, 1.05],
  [.47, [.335, .405, .405], [.560, .535, .430], [.95, .64, .32], [.33, .42, .44], [.15, .25, .34], [1.0, .95, .82], [1, .81, .56], 6.2, 1.12],
  [.85, [.410, .465, .470], [.540, .550, .500], [.55, .46, .32], [.33, .45, .51], [.13, .25, .39], [1.05, 1.02, .95], [1, .93, .80], 6.4, 1.1]];
const mel = (a, b, t) => a + (b - a) * t, mel3 = (a, b, t) => [mel(a[0], b[0], t), mel(a[1], b[1], t), mel(a[2], b[2], t)], met = (u, c, k = 1) => { u.value.x = c[0] * k; u.value.y = c[1] * k; u.value.z = c[2] * k; }, cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const LEVER = 6, COUCHER = 20.5;
export const estNuit = h => h < LEVER - .6 || h > COUCHER + .6;

export class Ciel {
  constructor() { this.h = 17; this.couvert = 0; this.pluie = 0; this.brume = 0; this.mouille = 0; this.nuit = 0; this.eclair = 0; this.type = 'clair'; this.reste = 260; this.force = 'auto'; this.sol = new THREE.Vector3(); this.lum = [1, .8, .56]; this.I = 6.2; this.amb = 1.12; this.densite = 1; this.tE = 30; this.regler(); }
  // un peu plus de temps pour le jour que pour la nuit
  avancer(dt, minutes) { const v = 24 / (minutes * 60), n = this.h < LEVER - .5 || this.h > COUCHER + .5; this.h = (this.h + dt * v * (n ? 1.7 : .82)) % 24; this.temps(dt); this.regler(); }
  temps(dt) {
    if ((this.reste -= dt) < 0) { const q = Math.random(), m = this.h > 4 && this.h < 9; this.type = this.type === 'pluie' ? (q < .6 ? 'clair' : 'nuages') : this.type === 'nuages' ? (q < .40 ? 'pluie' : q < .65 && m ? 'brume' : 'clair') : q < .5 ? 'nuages' : q < .60 ? 'pluie' : m ? 'brume' : 'clair'; this.reste = { clair: 360, nuages: 170, pluie: 190, brume: 170 }[this.type] * (.7 + Math.random() * .9); }
    const t = this.force === 'auto' ? this.type : this.force, vis = { clair: [0, 0, 0], nuages: [.72, 0, .15], pluie: [1, 1, .35], brume: [.55, 0, 1] }[t], k = 1 - Math.exp(-dt / 14); this.couvert += (vis[0] - this.couvert) * k; this.brume += (vis[2] - this.brume) * k; const p = this.couvert > .75 ? vis[1] : 0; this.pluie += (p - this.pluie) * (1 - Math.exp(-dt / 7)); this.mouille = cl(this.mouille + (this.pluie > .2 ? dt / 45 * this.pluie : -dt / 210), 0, 1);
    this.eclair = Math.max(0, this.eclair - dt * 4.5); this.tonne = false; if (this.pluie > .8 && (this.tE -= dt) < 0) { this.tE = 25 + Math.random() * 60; this.eclair = 1; this.tonne = true; }
  }
  sauter(type) { const v = { clair: [0, 0, 0, 0], nuages: [.72, 0, .15, 0], pluie: [1, 1, .35, 1], brume: [.55, 0, 1, .2] }[type]; [this.couvert, this.pluie, this.brume, this.mouille] = v; this.regler(); }
  regler() {
    const h = this.h, d = (h - LEVER) / (COUCHER - LEVER), jour = d > 0 && d < 1, el = jour ? Math.sin(Math.PI * d) * .84 : -Math.sin(Math.PI * (h > COUCHER ? h - COUCHER : h + 24 - COUCHER) / (24 - COUCHER + LEVER)) * .5; this.el = el;
    // le soleil se lève au sud, passe à l'ouest, se couche dans l'axe des grandes rues
    const sun = a => { const e = Math.max(-.2, el), r = Math.sqrt(Math.max(.02, 1 - e * e)); return this.sol.set(Math.sin(a) * r, e, Math.cos(a) * r); };
    const nuit = el < -.10; if (!nuit) sun(-(.25 + 2.72 * cl(d, -.05, 1.05))); else { const q = (h > 12 ? h - COUCHER : h + 24 - COUCHER) / (24 - COUCHER + LEVER), e = .30 + .42 * Math.sin(Math.PI * cl(q, 0, 1)), a = 2.6 - 2.2 * q, r = Math.sqrt(1 - e * e); this.sol.set(Math.sin(a) * r, e, Math.cos(a) * r); }
    SOLEIL.copy(this.sol).normalize(); U.uSol.value.x = SOLEIL.x; U.uSol.value.y = SOLEIL.y; U.uSol.value.z = SOLEIL.z;
    let i = 0; while (i < CLES.length - 2 && el > CLES[i + 1][0]) i++; const A = CLES[i], B = CLES[i + 1], t = cl((el - A[0]) / (B[0] - A[0]), 0, 1), v = j => Array.isArray(A[j]) ? mel3(A[j], B[j], t) : mel(A[j], B[j], t), c = this.couvert, gris = (q, k) => { const l = (q[0] * .3 + q[1] * .55 + q[2] * .15) * k; return [l * .93, l * 1.0, l * 1.04]; }, voile = (q, k, m = c) => mel3(q, gris(q, k), m * .92), e = this.eclair * this.eclair * (.5 + .5 * Math.sin(this.eclair * 40));
    const plus = (q, k) => [q[0] + e * k * .8, q[1] + e * k * .9, q[2] + e * k]; met(U.uB0, plus(voile(v(1), .92), .35)); met(U.uB1, plus(voile(v(2), .72), .35)); met(U.uBS, v(3), 1 - c * .96); met(U.uZ0, plus(voile(v(4), .95), .3)); met(U.uZ1, plus(voile(v(5), 1.35), .3)); met(U.uNu, plus(voile(v(6), .62), .5));
    const lune = el < -.10 ? cl((-.12 - el) / .12, 0, 1) : 0; this.lum = el < -.10 ? [.55, .70, 1.0] : v(7); this.I = (el < -.10 ? 1.15 * lune : el < -.02 ? 0 : v(8)) * (1 - c * .93); this.amb = v(9) * (1 - c * .10) + e * 7; this.nuit = cl((.02 - el) / .22, 0, 1);
    this.densite = 1 + this.brume * 1.5 + this.pluie * .35 + this.nuit * .25; const m = U.uMe.value; m.x = this.mouille; m.y = this.pluie; m.z = this.nuit; m.w = c;
  }
}
