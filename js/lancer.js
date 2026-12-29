// Ce qu'on lance : une bouteille vide pour les envoyer ailleurs, une bouteille qui brûle pour les arrêter.
// Et ce qui tombe du ciel : la caisse blanche
import * as THREE from 'three';
import { Feux } from './feux.js';
import { solY } from './quartiers.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), POIDS = 14.5;
const flacon = () => { const g = new THREE.LatheGeometry([[0, 0], [.036, .002], [.038, .02], [.038, .15], [.030, .185], [.0145, .215], [.0135, .275], [.0165, .28], [.0165, .292], [0, .292]].map(p => new THREE.Vector2(...p)), 14); g.translate(0, -.14, 0); return g; };

export class Lancer {
  constructor({ scene, Sc, C, inf, son, coups, lampes }) {
    Object.assign(this, { scene, Sc, C, inf, son, coups, lampes }); this.l = []; this.brasiers = []; this.feux = new Feux(scene, Sc); this.T = V();
    this.verre = new THREE.MeshStandardMaterial({ color: 0x3d5a30, roughness: .12, metalness: 0, transparent: true, opacity: .72 }); this.verre.envMap = scene.environment; Sc.envs.push(this.verre); this.g = flacon(); this.gf = new THREE.SphereGeometry(.05, 8, 8); this.gf.scale(1, 1.8, 1); this.mf = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 3, .8) }); this.corps = [0, 1, 2, 3].map(() => { const f = new Feux(scene, Sc); f.poser([[0, -99, 0, 0, .95]]); f.mesh.visible = false; return f; });
  }
  lancer(p, d, feu) { const m = new THREE.Mesh(this.g, this.verre); m.castShadow = true; if (feu) { const f = new THREE.Mesh(this.gf, this.mf); f.position.y = .19; m.add(f); } m.position.copy(p); this.scene.add(m); this.l.push({ m, p: p.clone(), v: d.clone().multiplyScalar(13.6).add(V(0, 2.9, 0)), feu, t: 0, a: Math.random() * 6 }); }
  // api : bruit(p, r), risque()
  maj(dt, J, api) {
    for (let i = this.l.length - 1; i >= 0; i--) { const f = this.l[i]; let r = null, z = null, reste = dt; f.t += dt; while (reste > 0 && !r && !z) { const h = Math.min(reste, 1 / 90); reste -= h; f.v.y -= POIDS * h; const s = f.v.length(), l = s * h, d = f.v.clone().divideScalar(s); r = this.C.rayon(f.p.x, f.p.y, f.p.z, d.x, d.y, d.z, l + .04); z = this.inf.traverse(f.p, d, r ? r.t : l, this.T); f.p.addScaledVector(d, z ? z.t : r ? Math.max(0, r.t - .03) : l); f.d = d; }
      f.m.position.copy(f.p); f.m.rotation.set(f.a + f.t * 9, f.a, f.t * 4); if (r || z || f.t > 7 || f.p.y < -60) { this.scene.remove(f.m); this.l.splice(i, 1); if (r || z) this.casser(f, r, z, api); } }
    // ce qui brûle : le feu mord toutes les demi-secondes, puis il s'éteint
    let change = false; for (let i = this.brasiers.length - 1; i >= 0; i--) { const b = this.brasiers[i]; b.t -= dt; if ((b.m -= dt) < 0) { b.m = .5; if (api.risque()) { this.inf.bruler(b, 2.0, 19); } if (Math.hypot(J.p.x - b.x, J.p.z - b.z) < 1.6 && Math.abs(J.p.y - b.y) < 1.2) api.brule?.(5); } b.lum[4] = 2.6 * Math.min(1, b.t / 2.5); if (b.t <= 0) { const k = this.lampes.indexOf(b.lum); if (k >= 0) this.lampes.splice(k, 1); this.brasiers.splice(i, 1); change = true; } else if (b.t < 3 && !b.bas) { b.bas = true; change = true; } }
    if (change) this.dessiner(); { const F = this.inf.enFeu(dt); this.corps.forEach((f, i) => { const a = F[i]; if (f.mesh.visible = !!a) f.suivre({ x: a.x, y: a.y + (a.pv > 0 ? .45 : .02), z: a.z }); }); }
  }
  dessiner() { this.feux.poser(this.brasiers.flatMap(b => b.q.filter((_, i) => !b.bas || i % 2).map(q => [q[0], q[1], q[2], 0, b.bas ? q[3] * .6 : q[3]]))); }
  casser(f, r, z, api) {
    const p = f.p, n = r ? [r.nx || 0, r.nz || 0] : [-f.d.x, -f.d.z]; this.son.lieu('verre', p); this.coups.eclats(p.x, p.y + .05, p.z, n[0], n[1], 14, .8); if (z) this.inf.sonner(z.a, f.d);
    if (!f.feu) { api.bruit(p, 30); return; }
    // le liquide part où il y a du sol
    const s = this.C.rayon(p.x + n[0] * .25, p.y + .3, p.z + n[1] * .25, 0, -1, 0, 12), x = p.x + n[0] * .25, z0 = p.z + n[1] * .25, y = s ? p.y + .3 - s.t : p.y; const q = [[x, y, z0, 1.15]]; for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.a, d = .7 + (i % 2) * .55, X = x + Math.cos(a) * d, Z = z0 + Math.sin(a) * d, h = this.C.rayon(X, y + .6, Z, 0, -1, 0, 1.4); if (h) q.push([X, y + .6 - h.t, Z, .62 + .22 * (i % 3)]); }
    const lum = [x, y + 1.1, z0, 1, 2.6]; this.lampes.push(lum); this.brasiers.push({ x, y, z: z0, t: 12, m: 0, q, lum }); this.dessiner(); this.son.lieu('brasier', { x, y: y + .4, z: z0 }); api.bruit({ x, y: y + .5, z: z0 }, 24);
  }
}

/* ------------------------------------------------ la caisse blanche */
// tous les deux jours, le matin, quelque chose la dépose. On la voit de loin : une colonne de fumée orange
const LOTS = [[['pain', 2], ['pansement', 2], ['pile', 2]], [['graines', 1], ['pansement', 1], ['cable', 2], ['pain', 1]], [['corde', 2], ['sangle', 1], ['pile', 2], ['alcool', 1]], [['fleche', 8], ['conserve', 2], ['ruban', 2]], [['parachute', 1], ['fil', 1], ['pansement', 2], ['pile', 2]], [['crochet', 1], ['cable', 2], ['grillade', 2], ['alcool', 2]]];
export class Colis {
  constructor({ scene, Sc, C, son }) {
    Object.assign(this, { scene, Sc, C, son }); this.fum = new Feux(scene, Sc, [.95, .30, .05, .86]); this.g = null; this.t = 0;
  }
  brancher(p) { this.p = p; this.refaire(); }
  get o() { return this.p?.colis || null; }
  mesh() {
    if (this.modele) return this.modele; const G = new THREE.Group(), m = (c, r, o = {}) => { const q = new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o }); q.envMap = this.scene.environment; this.Sc.envs.push(q); return q; };
    const face = (l, w, h) => { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'), H = c.height; x.fillStyle = '#b4b3aa'; x.fillRect(0, 0, 512, H); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(70,66,52,${Math.random() * .07})`; x.fillRect(Math.random() * 512, Math.random() * H, 2 + Math.random() * 40, 1 + Math.random() * 7); } const d = x.createLinearGradient(0, H * .55, 0, H); d.addColorStop(0, 'rgba(60,58,40,0)'); d.addColorStop(1, 'rgba(60,54,36,.5)'); x.fillStyle = d; x.fillRect(0, 0, 512, H); x.fillStyle = '#c0561c'; x.fillRect(0, H * .13, 512, H * .07); x.fillStyle = '#23272a'; x.textAlign = 'center'; l.forEach((t, i) => { x.font = `700 ${i ? 38 : 38}px Arial, sans-serif`; x.fillText(t, 256, H * (.42 + i * .16)); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const long = m(0xffffff, .55, { map: face(["À CEUX QUI N'ONT PAS", 'ENCORE RÉPONDU', 'CANAL 12'], 1.3, .8) }), bout = m(0xffffff, .55, { map: face([], .85, .8) }), haut = m(0xa3a299, .6), noir = m(0x23272a, .5, { metalness: .4 }); const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, .8, .85), [bout, bout, haut, haut, long, long]); b.position.y = .43; G.add(b); for (const s of [-1, 1]) for (const t of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.07, .86, .07), noir); e.position.set(s * .635, .43, t * .41); G.add(e); } for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(1.32, .05, .05), noir); e.position.set(0, .84, s * .41); G.add(e); const q = new THREE.Mesh(new THREE.TorusGeometry(.075, .014, 6, 14, Math.PI), noir); q.position.set(s * .66, .46, 0); q.rotation.set(Math.PI / 2, 0, -s * Math.PI / 2); G.add(q); }
    // la toile, tombée à côté : des plis, et une moitié orange
    { const n = 56, g = new THREE.PlaneGeometry(4.6, 3.8, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position, co = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x / 2.3, z / 1.9), an = Math.atan2(z, x), bo = 1 + .10 * Math.sin(an * 5 + 1) + .07 * Math.sin(an * 11); const X = x * bo + .25 * Math.sin(z * 2.1), Z = z * bo + .22 * Math.sin(x * 1.7), y = .035 + Math.max(0, 1 - r) * (.22 + .15 * Math.sin(x * 3.1 + z * 1.3) + .13 * Math.sin(z * 5.3 - x * 2) + .07 * Math.sin(x * 9 + z * 7) + .04 * Math.sin(x * 15 - z * 12)); p.setXYZ(i, X + 2.4, Math.max(.02, y), Z + .5); const o = Math.sin(an * 4) > 0; co.push(...(o ? [.44, .12, .022] : [.36, .355, .33])); } g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.computeVertexNormals(); const t = new THREE.Mesh(g, m(0xffffff, .8, { vertexColors: true, side: THREE.DoubleSide })); G.add(t); for (let i = 0; i < 6; i++) { const c = new THREE.QuadraticBezierCurve3(V(.5, .86, (i - 2.5) * .12), V(1.0, .15, (i - 2.5) * .25), V(1.5 + i % 3 * .4, .10, .5 + (i - 2.5) * .5)); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, .006, 4), noir)); } }
    // le pot de fumée
    { const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .16, 12), m(0x9a4a1a, .5)); c.position.set(-.95, .08, .3); c.rotation.z = 1.35; G.add(c); } G.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return this.modele = G;
  }
  refaire() { const o = this.o; if (this.id !== undefined) { this.C.retirer(this.id); this.id = undefined; } if (this.g) { this.scene.remove(this.g); this.g = null; } this.fum.poser([]); if (!o || o.vol) return; const g = this.g = this.mesh(); g.position.set(o.x, o.y, o.z); g.rotation.y = o.r; g.updateMatrixWorld(true); this.scene.add(g); this.id = this.C.ajouter({ x: o.x, y: o.y + .43, z: o.z, hx: .66, hy: .43, hz: .44, m: [Math.cos(o.r), 0, Math.sin(o.r), 0, 1, 0, -Math.sin(o.r), 0, Math.cos(o.r)] }); if (!o.ouvert) this.fum.poser([[o.x - .9, o.y - 2.5, o.z + .3, 1, 0]]); this.Sc.ombres?.(); }
  // une place dans une rue : du sol, du ciel, rien autour
  place(p) { const M = Math.random; for (let i = 0; i < 700; i++) { const a = M() * 6.283, r = 75 + M() * 95, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (Math.max(Math.abs(x), Math.abs(z)) > 420) continue; const g = solY(x, z); if (g < -.4 || g > 1.2) continue; const h = this.C.rayon(x, 60, z, 0, -1, 0, 62); if (!h || 60 - h.t > 1.4) continue; const y = 60 - h.t; if (!this.C.libre(x, y + .15, z, 2.3, 4)) continue; return { x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), r: +(M() * 6.28).toFixed(2) }; } return null; }
  // api : h (heure), dehors, vivant, dire, venir(o)
  maj(dt, J, api) {
    const p = this.p; if (!p) return; const j = p.jour || 0; let o = this.o;
    if (o && !o.vol && j - o.j > 1 && Math.hypot(J.p.x - o.x, J.p.z - o.z) > 60) { delete p.colis; this.refaire(); o = null; }
    // un feu sur le H : la nuit d'après, quelqu'un passe
    if (!o && p.sig !== undefined && !p.sigC && j > p.sig && api.h > 6.6 && api.h < 13 && api.vivant && api.dehors) { this.t += dt; if (this.t > 6) { this.t = 0; const r = this.C.rayon(-176.5, 60, 350.5, 0, -1, 0, 62), y = r ? 60 - r.t : 28.8; p.sigC = 1; p.colis = { x: -176.5, y: +y.toFixed(2), z: 350.5, r: .7, j, vol: 9, n: p.nColis || 0, h: 1 }; p.dColis = j; this.son.passage({ x: -176, y: 70, z: 350 }, 9); api.sauver(); return; } }
    if (!o && p.remonte && p.nColis > 0 && j >= 2 && j - (p.dColis ?? -9) >= 2 && api.h > 7.6 && api.h < 11.5 && api.dehors && api.vivant) { this.t += dt; if (this.t > 25) { this.t = 0; const q = this.place(J.p); if (q) { p.colis = { ...q, j, vol: 16, n: p.nColis || 0 }; p.dColis = j; this.son.passage({ x: q.x, y: 90, z: q.z }, 16); api.sauver(); } } }
    if (o?.vol) { o.vol -= dt; if (o.vol <= 0) { delete o.vol; this.refaire(); this.son.lieu('colis', { x: o.x, y: 4, z: o.z }); if (!p.nColis) api.dire(o.h ? "Un truc est tombé sur le toit de l'hôpital. Ça fume orange." : 'Une fumée orange, au-dessus des rues.', 5); api.sauver(); } }
    else if (o && !o.h && !o.vu && !o.ouvert && Math.hypot(J.p.x - o.x, J.p.z - o.z) < 48) { o.vu = 1; api.venir(o); }
  }
  points() { const o = this.o; return !o || o.vol ? [] : !o.ouvert ? [{ t: 'colis', o, x: o.x, y: o.y + .6, z: o.z, r: 2.1 }] : this.p.vus?.['colis' + o.j]?.length ? [{ t: 'fouille', o: this.lot(), x: o.x, y: o.y + .6, z: o.z, r: 2.1 }] : []; }
  lot() { const o = this.o; return { k: 'colis', fixe: 'colis' + o.j, x: o.x, y: o.y, z: o.z, l: LOTS[o.n % LOTS.length].map(a => [...a]) }; }
  ouvrir() { const o = this.o; o.ouvert = 1; this.p.nColis = (this.p.nColis || 0) + 1; this.fum.poser([]); }
}
