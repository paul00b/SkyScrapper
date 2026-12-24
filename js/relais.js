// Ce qu'on trouve en route : la lampe, le grappin, la wingsuit, la radio, et les trois pièces de l'émetteur, tout en haut de la tour rouge
import * as THREE from 'three';
import { meshKatana, meshArc, meshCarquois } from './armes.js';
import { NIVEAUX } from './objets.js';

import { PAROLES } from './histoire.js';
import { MORCEAUX } from './musique.js';
export const PIECES_R = { bobine: 'la bobine', batterie: 'la batterie', tube: "la lampe d'émetteur" };
const NOM = { lampe: 'la lampe', corde1: 'le crochet et sa corde', grappin: 'le petit grappin', grappin3: 'le grappin', para1: 'le vieux parachute', para2: 'le parachute', vol: 'la wingsuit', radio: 'la radio', katana: 'le katana', arc: "l'arc", baladeur: 'le baladeur', ...PIECES_R };
export const K7 = k => k[0] === 'k' && k[1] === '7' || !!PAROLES[k];
const DIT = {
  lampe: 'Elle marche encore. F : allumer', corde1: 'Un crochet, une corde. Garde le clic pour le faire tourner, relâche pour lancer', grappin: 'Un petit lance-grappin. Il tire mou, mais il tire. Garde le clic gauche', grappin3: 'Un vrai grappin. Celui-là te soulève du sol', para1: "Une vieille toile pleine de trous. En l'air, Espace : ouvrir", para2: "Un vrai parachute. Il plane, et il se dirige. En l'air, Espace : ouvrir", vol: "La toile est fatiguée. En l'air, Espace : ouvrir",
  katana: 'Lourd, équilibré, affûté. Clic droit : frapper', arc: 'Garde le clic droit pour tendre, relâche pour tirer',
  radio: '« … tant que la lampe rouge clignote… quelqu\'un… en haut de la tour… »', bobine: 'Une bobine. Lourde, froide, intacte.', batterie: 'Une batterie de métro. Elle tient encore la charge.', tube: "Une lampe d'émetteur. Le verre est entier." };
const NUITS = ['« Vous dormez ? Nous, on ne dort plus. »', "La radio compte, tout bas. Elle s'arrête à treize.", '« Il y a de la lumière chez toi. »', "Quelqu'un respire dans la radio. Puis plus rien.", "« Ne réponds pas quand elle t'appelle. »", '« Reste en hauteur. »', 'La radio répète ton adresse.'];
const APRES = ['« On a passé le fleuve. »', "« On marche la nuit. On ne s'arrête pas. »", '« Ne bougez pas. On sait où vous êtes. »', '« On voit la tour. »', "« Il y a quelqu'un avec vous, sur le toit ? »", '« On est tout près. »', '« On y est. Éteins ta lampe. »'];

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
function forme(k) {
  const g = new THREE.Group(), P = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), q = Math.PI / 2;
  const noir = M(0x1d2022), acier = M(0x7f8583, { metalness: .6, roughness: .42 }), rouge = M(0x9c2c1b), toile = M(0x8d3a22, { roughness: .95 }), cuivre = M(0xb5653a, { metalness: .75, roughness: .35 }), kaki = M(0x59614a), creme = M(0xcfc6ab);
  if (k === 'lampe') { P(C(.026, .026, .20), noir, 0, .035, 0, q); P(C(.042, .028, .07), noir, 0, .042, .13, q); P(C(.036, .036, .006), new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), 0, .042, .167, q); }
  else if (k === 'grappin') { P(B(.07, .11, .34), noir, 0, .09, 0); P(B(.05, .16, .07), noir, 0, .03, .13, .3); P(C(.075, .075, .07), rouge, .06, .10, .03, 0, 0, q); P(C(.018, .018, .20), acier, 0, .11, -.26, q); for (const a of [0, 2.1, 4.2]) { const o = P(new THREE.TorusGeometry(.055, .011, 6, 10, 2.5), acier, Math.cos(a) * .035, .11 + Math.sin(a) * .035, -.38); o.rotation.set(0, q, a); } }
  else if (k === 'corde1') { for (let i = 0; i < 5; i++) P(new THREE.TorusGeometry(.15 + (i % 2) * .012, .017, 7, 26), M(0xb79f6c, { roughness: 1 }), 0, .02 + i * .028, 0, q, 0, i * .7); P(C(.012, .012, .20), acier, .05, .20, .04, .5, 0, -.5); for (const a of [0, 2.1, 4.2]) { const o = P(new THREE.TorusGeometry(.055, .010, 6, 10, 2.7), acier, .10 + Math.cos(a) * .035, .28 + Math.sin(a) * .035, .09); o.rotation.set(0, q, a); } }
  else if (k === 'grappin3') { P(B(.10, .15, .46), noir, 0, .11, 0); P(B(.06, .18, .08), noir, 0, .02, .17, .3); P(C(.11, .11, .11, 20), rouge, .09, .13, .04, 0, 0, q); P(C(.125, .125, .015, 20), acier, .15, .13, .04, 0, 0, q); P(C(.125, .125, .015, 20), acier, .03, .13, .04, 0, 0, q); P(C(.026, .026, .28), acier, 0, .14, -.34, q); P(B(.04, .05, .16), kaki, 0, .20, -.05); for (const a of [0, 1.57, 3.14, 4.71]) { const o = P(new THREE.TorusGeometry(.075, .015, 6, 12, 2.5), acier, Math.cos(a) * .05, .14 + Math.sin(a) * .05, -.51); o.rotation.set(0, q, a); } }
  else if (k === 'para1') { P(B(.46, .15, .36), M(0x8a7d5a, { roughness: 1 }), 0, .075, 0, 0, .15); P(B(.36, .10, .28), M(0x6a5f44, { roughness: 1 }), .03, .19, .02, .08, -.2); P(B(.16, .012, .14), M(0x7c3420, { roughness: 1 }), -.08, .155, .11, .1); for (const s of [-.12, .13]) P(new THREE.TorusGeometry(.10, .008, 6, 14), M(0x3a3326), s, .25, 0, q, 0, 0); }
  else if (k === 'para2') { P(B(.38, .50, .20), M(0x1f4a4a, { roughness: .9 }), 0, .25, 0); P(B(.30, .34, .06), M(0x9a5a14, { roughness: .9 }), 0, .24, .12); for (const s of [-.12, .12]) { P(B(.05, .54, .03), noir, s, .27, -.115); P(B(.06, .04, .05), acier, s, .36, -.13); } P(new THREE.TorusGeometry(.045, .010, 6, 14), rouge, .20, .36, .10, 0, .4); }
  else if (k === 'vol') { P(B(.52, .13, .38), toile, 0, .065, 0); P(B(.46, .09, .32), M(0xa8472b, { roughness: .95 }), .02, .17, -.01, 0, .12); for (const s of [-.14, .14]) P(B(.05, .235, .40), noir, s, .12, 0); P(B(.09, .04, .06), acier, 0, .235, .12); }
  else if (k === 'radio') { P(B(.30, .19, .09), kaki, 0, .095, 0); P(C(.055, .055, .02), noir, -.075, .10, .05, q); P(B(.10, .05, .01), M(0xffb050, { emissive: 0xff8a20, emissiveIntensity: 1.6 }), .075, .135, .048); for (const x of [.05, .10]) P(C(.014, .014, .02), creme, x, .065, .052, q); P(C(.005, .005, .42, 6), acier, .12, .39, 0, 0, 0, -.22); P(new THREE.TorusGeometry(.10, .008, 6, 14, Math.PI), noir, 0, .19, 0); }
  else if (k === 'katana') { const a = meshKatana(); a.position.z = -.30; g.add(a); }
  else if (k === 'arc') { const a = meshArc(); a.rotation.set(Math.PI, Math.PI / 2, 0); a.position.set(0, .02, .02); a.userData.tendre(0, false); g.add(a); const c = meshCarquois(); c.position.set(1.05, -.12, .06); c.rotation.z = -.12; g.add(c); }
  else if (k === 'baladeur') { P(B(.115, .032, .15), noir, 0, .02, 0); P(B(.095, .006, .10), M(0x3a4148), 0, .037, -.012); P(B(.062, .004, .034), M(0xc9b27a), 0, .041, -.012); for (const x of [-.035, 0, .035]) P(B(.022, .012, .012), acier, x, .034, .062); P(new THREE.TorusGeometry(.085, .006, 6, 20, Math.PI), acier, .17, .012, 0, q, 0, 0); for (const s of [-1, 1]) P(C(.026, .026, .018, 14), M(0xd06a28, { roughness: 1 }), .17 + s * .085, .014, 0); }
  else if (K7(k)) { const c = { k7valse: 0x7c5a9c, k7orage: 0x3f6d8a, k7nuit: 0x2c3140, vmoi: 0xd8d2c0 }[k] || 0xb0562c; P(B(.104, .014, .066), M(0x24272a), 0, .010, 0); P(B(.088, .002, .040), M(c), 0, .018, -.006); for (const s of [-.022, .022]) P(C(.008, .008, .003, 12), creme, s, .019, -.004); }
  else if (k === 'bobine') { P(C(.05, .05, .30), noir, 0, .16, 0, 0, 0, q); for (let i = 0; i < 9; i++) P(new THREE.TorusGeometry(.105, .015, 8, 22), cuivre, -.108 + i * .027, .16, 0, 0, q); for (const s of [-1, 1]) P(C(.15, .15, .02, 20), creme, s * .14, .16, 0, 0, 0, q); }
  else if (k === 'batterie') { P(B(.42, .26, .24), noir, 0, .13, 0); P(B(.43, .05, .25), kaki, 0, .235, 0); P(C(.024, .024, .06), acier, -.13, .285, 0); P(C(.024, .024, .06), rouge, .13, .285, 0); P(new THREE.TorusGeometry(.09, .012, 6, 12, Math.PI), acier, 0, .26, 0); P(B(.20, .10, .01), M(0xd0a020), 0, .12, .122); }
  else if (k === 'tube') { P(C(.055, .065, .07), noir, 0, .035, 0); const v = P(new THREE.SphereGeometry(.082, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xcfe4dc, roughness: .08, transparent: true, opacity: .38 }), 0, .17, 0); v.scale.y = 1.35; v.castShadow = false; P(C(.018, .018, .12), acier, 0, .14, 0); P(C(.030, .030, .07), M(0xffb060, { emissive: 0xff7a20, emissiveIntensity: 1.2 }), 0, .18, 0); }
  return g;
}

export class Relais {
  constructor({ scene, monde, son, etr }) {
    this.monde = monde; this.son = son; this.etr = etr; this.points = []; this.tBip = 1; this.partie = null; this.annonce = () => { }; this.donner = () => 0; this.gagner = () => { }; this.file = [];
    const cire = M(0xd9cfae), feu = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.5, .8) }), gF = new THREE.SphereGeometry(.028, 8, 8); gF.scale(1, 2.1, 1);
    this.l = monde.trouvailles.map(t => { const g = new THREE.Group(), f = forme(t.k); f.scale.setScalar(t.mur ? 1 : t.k === 'vol' ? 1.15 : 1.35); f.rotation.y = t.mur ? t.ry : t.x * 3.3 % 6; g.add(f); let fl = null; if (!t.table) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.038, .045, .15, 10), cire); fl = new THREE.Mesh(gF, feu); b.position.set(.42, .075, .10); fl.position.set(.42, .20, .10); g.add(b, fl); } g.position.set(t.x, t.y, t.z); g.visible = false; scene.add(g); return { ...t, g, fl, lum: [t.x + .42, t.y + .55, t.z + .10, 1, 1] }; });
    // l'émetteur : trois logements, trois voyants
    const e = monde.emetteur; this.e = e; this.vis = new THREE.Group(); this.vis.position.set(e.x, e.y, e.z); this.vis.rotation.y = e.ry; scene.add(this.vis); this.led = []; this.dans = {};
    ['bobine', 'batterie', 'tube'].forEach((k, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), new THREE.MeshBasicMaterial({ color: 0x300804 })); d.position.set(-.45 + i * .45, .90, .295); this.vis.add(d); this.led.push(d); const f = forme(k); f.position.set(-.45 + i * .45, 1.10, .02); f.scale.setScalar(.95); f.visible = false; this.vis.add(f); this.dans[k] = f; });
    // une lumière, très loin, qui répond
    this.loin = new THREE.Mesh(new THREE.SphereGeometry(5, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8, 6), fog: false })); this.loin.visible = false; scene.add(this.loin);
  }
  // une partie commence, ou reprend
  brancher(partie) { this.partie = partie; for (const [o, k] of [['grappin', 'nG'], ['vol', 'nV']]) if (partie.manque?.includes(o)) partie[k] = 0; else partie[k] ??= 3; partie.pris ??= []; partie.posees ??= []; this.file.length = 0; this.refaire(); }
  la(t) { const p = this.partie; if (p.pris.includes(t.k)) return false; if (K7(t.k) || t.k === 'baladeur') return true; if (PIECES_R[t.k]) return true; if (t.mur) return true; if (t.k === 'radio') return !!p.manque; const N = NIVEAUX[t.k]; if (N) return (N[0] === 'grappin' ? p.nG : p.nV) < N[1]; return !!p.manque?.includes(t.k); }
  refaire() {
    const p = this.partie, L = this.monde.lampes; this.points.length = 0; for (const t of this.l) { const v = this.la(t); t.g.visible = v; const i = L.indexOf(t.lum); if (v && t.fl && i < 0) L.push(t.lum); if ((!v || !t.fl) && i >= 0) L.splice(i, 1); if (v) this.points.push({ t: 'trouve', o: t, x: t.x, y: t.y + (t.table ? .1 : .4), z: t.z, r: 2.1 }); }
    this.points.push({ t: 'relais', o: this.e, x: this.e.x, y: this.e.y + 1, z: this.e.z, r: 2.2 }); ['bobine', 'batterie', 'tube'].forEach((k, i) => { const v = p.posees.includes(k); this.dans[k].visible = v; this.led[i].material.color.setRGB(...(p.fin ? [.4, 5, 1.2] : v ? [5, 2.6, .3] : [.5, .03, .02])); }); this.etr.repond = !!p.fin;
  }
  verbe(c) { if (c.t === 'trouve') return 'prendre ' + (NOM[c.o.k] || 'la cassette'); const p = this.partie, a = this.enMain(); return p.choix === 'musique' && !p.fini && (p.em ?? 1) < .97 ? "réparer l'émetteur" : p.fin ? 'écouter' : p.posees.length === 3 ? 'choisir' : a.length ? 'poser ' + PIECES_R[a[0]] : "regarder l'émetteur"; }
  enMain() { const p = this.partie; return Object.keys(PIECES_R).filter(k => p.pris.includes(k) && !p.posees.includes(k)); }
  prendre(t) {
    const p = this.partie; if (t.mur && this.donner(t.k)) { this.son.evt('rate'); this.annonce('Ton sac est plein.', 2.5); return; } p.pris.push(t.k); if (K7(t.k) || t.k === 'baladeur') { this.refaire(); this.son.evt('prend'); this.son.evt('clic'); return this.cassette(t.k); } if (NIVEAUX[t.k]) this.gagner(t.k); else if (p.manque) p.manque = p.manque.filter(k => k !== t.k); this.refaire(); this.son.evt('prend'); this.annonce(DIT[t.k], 6); if (t.k === 'radio') { this.son.evt('radio'); this.file.push([7, '« … restez en hauteur… ne redescendez pas la nuit… »', 5], [13.5, 'Elle grésille près de ce qui marche encore.', 4.5]); } else if (t.mur) this.son.evt('decouverte'); else if (PIECES_R[t.k]) { this.son.evt('decouverte'); if (!p.relu) this.file.push([7, "Ça vient d'un émetteur.", 4]); }
  }
  // devant l'émetteur ; rend un court message
  toucher() {
    const p = this.partie, a = this.enMain(); p.relu = 1; if (p.choix === 'musique' && !p.fini && (p.em ?? 1) < .97) { const r = this.reparer(); if (!r) { this.son.evt('rate'); return 'Il te faut 1 ferraille et 1 pièce électrique.'; } this.son.evt('repare'); return r; } if (!p.fin && p.posees.length === 3) { this.choisir(); return ''; } if (p.fin) { this.son.evt('radio'); return APRES[Math.min(APRES.length - 1, Math.max(0, (p.jour || 0) - p.fin))]; }
    if (!a.length) { this.son.evt('clic'); const n = 3 - p.posees.length; return n === 3 ? 'Trois logements vides. Le reste a l\'air de tenir.' : n === 2 ? 'Encore deux logements vides.' : 'Il ne manque plus qu\'une pièce.'; }
    p.posees.push(a[0]); this.son.evt('repare'); if (p.posees.length === 3) { this.son.evt('releve'); this.refaire(); this.file.push([3.0, 'La tour se met à vibrer.', 3.5]); return 'Tout est en place.'; }
    this.refaire(); return p.posees.length === 2 ? "Un voyant s'allume. Il en reste un." : "Un voyant s'allume. Il en reste deux.";
  }
  // le choix est fait
  lancer(quoi) { const p = this.partie; p.choix = quoi; p.fin = Math.max(1, p.jour || 0); p.jour = Math.max(1, p.jour || 0); p.nuitR = p.jour + 1; this.son.evt('releve'); if (quoi === 'musique') { p.em = 1; p.tenu = 0; this.file.push([3, 'La musique sort de la tour. Toute la ville l\'entend.', 5], [10, 'En bas, ils ont levé la tête.', 5]); this.refaire(); return; } this.file.push([4, "« … quelqu'un ?… répétez… »", 4.5], [13.5, '« On croyait que la ville était vide. »', 4.5], [19, '« Restez en hauteur. On vient de nuit. »', 5], [25, 'Au loin, une lumière te répond.', 6]); this.refaire(); }
  maj(dt, T, J, ciel, actif, dehors) {
    const p = this.partie; if (!p) return; for (const t of this.l) if (t.g.visible && t.fl) t.fl.scale.set(1, 1 + .22 * Math.sin(T * 11 + t.x) * Math.sin(T * 17.3 + t.z), 1);
    // la lumière au loin se rapproche, nuit après nuit, puis s'éteint
    if (p.fin && p.choix !== 'musique' && !p.fini) { const n = Math.max(0, (p.jour || 0) - p.fin), d = 1250 - Math.min(6, n) * 118; this.loin.position.set(-240 - d * .42, 96 - n * 9, -240 + d * .91); this.loin.scale.setScalar(.45 + d / 1500); const c = T % 6.5; this.loin.visible = n < 7 && !this.file.some(f => f[1].startsWith('Au loin')) && (c < .35 || (c > .8 && c < 1.15) || (c > 1.6 && c < 2.5)); } else this.loin.visible = false;
    if (!actif) return; for (let i = this.file.length - 1; i >= 0; i--) if ((this.file[i][0] -= dt) <= 0) { const [, t, d] = this.file.splice(i, 1)[0]; this.annonce(t, d); if (t.startsWith('«')) this.son.evt('radio'); }
    if (!p.pris.includes('radio') && p.manque) return;
    // la radio capte ce qui est encore sous tension
    let d = 1e9; for (const t of this.l) if (PIECES_R[t.k] && t.g.visible) d = Math.min(d, Math.hypot(t.x - J.p.x, (t.y - J.p.y) * 1.3, t.z - J.p.z)); const de = Math.hypot(this.e.x - J.p.x, this.e.y - J.p.y, this.e.z - J.p.z), piece = d < 72;
    if (piece || (!p.fin && (!p.relu || this.enMain().length) && de < 70)) { if ((this.tBip -= dt) < 0) { const q = piece ? d / 72 : de / 70; this.tBip = piece ? .20 + q * 2.1 : 3.5 + q * 4; this.son.evt(piece ? 'bip' : 'gresil', 1 - q * .75); if (!p.capte && piece) { p.capte = 1; this.annonce('La radio capte quelque chose.', 3.5); } } } else this.tBip = Math.min(this.tBip, .6);
    // une fois par nuit, quelqu'un parle
    const j = p.jour || 0; if ((ciel.h > 22.6 || ciel.h < 2.5) && p.nuitR !== j + (ciel.h < 12 ? 0 : 1) && Math.random() < dt / 40) { p.nuitR = j + (ciel.h < 12 ? 0 : 1); this.son.evt('radio'); if (p.fin) { const n = Math.max(0, j - p.fin); if (n < 7 && p.choix !== 'musique' && !p.fini) this.annonce(APRES[n], 5); } else { this.annonce(NUITS[(p.nR = (p.nR || 0) + 1) % NUITS.length], 5); } }
  }
}
