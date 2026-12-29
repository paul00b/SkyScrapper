// Le menu de triche : tout ce qui sert à tester, au même endroit. Le jeu s'arrête pendant qu'il est ouvert.
import { OBJ, ICONE, LIVRES, EQUIP, NIVEAUX, A_TROUVER, motEtat } from './objets.js';
const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined && x !== null) e.textContent = x; return e; }, ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const TABS = [['objets', 'Objets'], ['zombies', 'Zombies'], ['betes', 'Animaux'], ['moi', 'Moi'], ['lieux', 'Lieux'], ['meca', 'Mécaniques'], ['monde', 'Monde']];
export const GENRES_T = [['commun', 'Commun', 'Lent, il vient au bruit.'], ['coureur', 'Coureur', 'Rapide et fragile.'], ['rampant', 'Rampant', 'Au sol, il fait le mort.'], ['hurleur', 'Hurleur', 'Son cri réveille tout le monde.'], ['gros', 'Ancien', 'Énorme, lent, il frappe fort.']];
const KITS = { construire: ['Pour construire', { bois: 20, ferraille: 5, tissu: 5, bache: 2, corde: 2, marteau: 1 }], combat: ['Pour se battre', { katana: 1, arc: 1, fleche: 20, hache: 1, pansement: 3, bouteille: 5, cocktail: 5 }], survie: ['Pour tenir', { grillade: 5, conserve: 5, barre: 5, pansement: 5, torche: 1 }], reparer: ['Pour réparer', { corde: 2, crochet: 1, ferraille: 2, parachute: 1, fil: 2, sangle: 2, cable: 2, pile: 2, marteau: 1 }] };
export const BETES_T = [['cerf', 'Cerf', '5 morceaux de viande.'], ['biche', 'Biche', '3 morceaux.'], ['husky', 'Grand chien', '2 morceaux.'], ['shiba', 'Petit chien', '1 morceau.'], ['renard', 'Renard', '1 morceau.'], ['chat', 'Chat', '1 morceau.']];
export const TR = { dieu: false, fantome: false, fleches: false, vole: false };
const OPT = [['dieu', 'Invincible', 'Ni coups, ni chutes, ni faim, ni froid.'], ['fantome', 'Invisible', "Les zombies ne te voient pas et ne t'entendent pas."], ['fleches', 'Flèches infinies', ''], ['vole', 'Voler à travers tout', 'Regarde où tu veux aller. Maj : plus vite.']];

export class Triche {
  constructor(api) {
    this.api = api; this.ouvert = false; this.tab = 'objets'; this.z = { n: 1, eveil: 0, d: 6, bn: 1, bd: 24 }; const p = this.p = $('triche'), pan = el('div', 'pan'), h = el('header'), v = this.v = el('div', 'vues'); for (const [k, n] of TABS) { const b = el('button', '', n); b.dataset.t = 'tab'; b.dataset.v = k; v.append(b); } const x = el('button', 'ferme', 'Fermer'); x.dataset.t = 'fermer'; h.append(v, x); pan.append(h); this.c = {}; const corps = el('div', 'tcorps'); for (const [k] of TABS) { const s = this.c[k] = el('section'); s.hidden = true; corps.append(s); } this.mot = el('p', 'pmot'); this.mot.setAttribute('role', 'status'); pan.append(corps, this.mot); p.replaceChildren(pan);
    p.addEventListener('click', e => { if (e.target === p) return this.fermer(); const b = e.target.closest('[data-t]'); if (b) this.agir(b.dataset.t, b.dataset.v, e.shiftKey); }); this.meca(); this.monde();
  }
  basculer() { this.ouvert ? this.fermer() : this.ouvrir(); }
  ouvrir() { this.ouvert = true; this.p.hidden = false; this.dire(''); this.montrer(); this.v.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); this.api.ouvre(); }
  fermer() { if (!this.ouvert) return; this.ouvert = false; this.p.hidden = true; this.api.ferme(); this.pastille(); }
  dire(t) { this.mot.textContent = t; }
  pastille() { const l = OPT.filter(([k]) => TR[k]).map(q => q[1].toLowerCase()); $('triches').textContent = l.length ? 'Triche : ' + l.join(', ') : ''; }
  montrer() { for (const b of this.v.children) b.setAttribute('aria-pressed', b.dataset.v === this.tab); for (const [k] of TABS) this.c[k].hidden = k !== this.tab; if (this.tab !== 'meca' && this.tab !== 'monde') this[this.tab](); if (this.tab === 'monde') this.api.temps(); }
  choix(nom, cle, l, v) { const r = el('div', 'ligne'); r.append(el('span', '', nom)); const g = el('div', 'seg'); for (const [k, n] of l) { const b = el('button', '', n); b.dataset.t = cle; b.dataset.v = k; b.setAttribute('aria-pressed', String(k) === String(v)); g.append(b); } r.append(g); return r; }
  boutons(cle, l) { const r = el('div', 'rang'); for (const [k, n] of l) { const b = el('button', '', n); b.dataset.t = cle; b.dataset.v = k; r.append(b); } return r; }

  objets() {
    const c = this.c.objets, b = this.api.besace(), p = b.p; c.replaceChildren(el('h3', '', 'Équipement'), this.choix('Grappin', 'nG', [[0, 'Rien'], [1, 'Crochet et corde'], [2, 'Petit grappin'], [3, 'Vrai grappin']], b.niv('grappin')), this.choix('Toile', 'nV', [[0, 'Rien'], [1, 'Vieux parachute'], [2, 'Parachute'], [3, 'Wingsuit']], b.niv('vol')), this.choix('Lampe', 'lampe', [[0, 'Non'], [1, 'Oui']], b.a('lampe') ? 1 : 0), this.choix('Jumelles', 'jumelles', [[0, 'Non'], [1, 'Oui']], b.a('jumelles') ? 1 : 0), this.choix('Poulie', 'poulie', [[0, 'Non'], [1, 'Oui']], b.a('poulie') ? 1 : 0), this.choix('Gaffe', 'gaffe', [[0, 'Non'], [1, 'Oui']], b.a('gaffe') ? 1 : 0), this.choix('Sac', 'grand', [[0, 'Petit'], [1, 'Grand']], p.grand ? 1 : 0), el('h3', '', 'Kits'), this.boutons('kit', [...Object.entries(KITS).map(([k, v]) => [k, v[0]]), ['neuf', 'Tout remettre à neuf'], ['vider', 'Vider le sac']]), el('p', 'doux petit', `Clique sur un objet pour en recevoir un. Maj + clic : cinq. Sac : ${p.sac.length} places sur ${b.places}.`));
    for (const [nom, L] of A_TROUVER) { const l = L.filter(i => OBJ[i] || i.startsWith('livre:')); if (!l.length) continue; c.append(el('h3', '', nom)); const g = el('div', 'grille mini'); for (const id of l) { const v = id.startsWith('livre:'), q = v ? { n: LIVRES[id.slice(6)].n, i: ICONE.livre } : OBJ[id], t = el('button', 'it'), n = v ? +p.livres.includes(id.slice(6)) : b.combien(id); t.innerHTML = ico(q.i); t.append(el('span', '', q.n)); if (n) t.append(el('b', '', v ? 'lu' : '×' + n)); t.dataset.t = 'donner'; t.dataset.v = id; g.append(t); } c.append(g); }
  }
  zombies() {
    const c = this.c.zombies, z = this.z; c.replaceChildren(this.choix('Combien', 'zn', [[1, '1'], [3, '3'], [5, '5'], [10, '10']], z.n), this.choix('État', 'ze', [[0, 'Endormi'], [1, 'Il te cherche']], z.eveil), this.choix('Où', 'zd', [[6, 'Devant toi'], [15, 'Un peu plus loin'], [28, 'Loin']], z.d), el('h3', '', 'Clique pour faire apparaître')); const g = el('div', 'genres'); for (const [k, n, d] of GENRES_T) { const b = el('button', 'choixl'); b.append(el('strong', '', n), el('span', '', d)); b.dataset.t = 'zombie'; b.dataset.v = k; g.append(b); } c.append(g, el('h3', '', 'Autour de toi'), this.boutons('zact', [['tuer', 'Tuer tous ceux à moins de 40 m'], ['endormir', 'Endormir tout le monde'], ['enlever', "Enlever ceux que j'ai ajoutés"]]), el('p', 'doux petit', 'Vitesse, dégâts et nombre se règlent dans Mécaniques.'));
  }
  betes() {
    const c = this.c.betes, z = this.z; c.replaceChildren(this.choix('Combien', 'bn', [[1, '1'], [3, '3'], [6, '6']], z.bn), this.choix('Où', 'bd', [[10, 'Tout près'], [24, 'Un peu plus loin'], [40, 'Loin']], z.bd), el('h3', '', 'Clique pour faire apparaître')); const g = el('div', 'genres'); for (const [k, n, d] of BETES_T) { const b = el('button', 'choixl'); b.append(el('strong', '', n), el('span', '', d)); b.dataset.t = 'bete'; b.dataset.v = k; g.append(b); } c.append(g, el('p', 'doux petit', "De près, ils s'enfuient tout de suite. Approche accroupi, ou tire de loin."));
  }
  moi() {
    const c = this.c.moi, p = this.api.besace().p; c.replaceChildren(); for (const [k, n, d] of OPT) { const b = el('button', 'choixl inter'); b.append(el('strong', '', n)); if (d) b.append(el('span', '', d)); b.dataset.t = 'opt'; b.dataset.v = k; b.setAttribute('aria-pressed', TR[k]); c.append(b); } c.append(el('h3', '', 'État'), this.choix('Vie', 'pv', [[10, '10'], [50, '50'], [100, 'Pleine']], ''), this.choix('Faim', 'faim', [[5, 'Affamé'], [50, 'Moyen'], [100, 'Rassasié']], ''), this.choix('Chaleur', 'chaud', [[5, 'Gelé'], [50, 'Froid'], [100, 'Au chaud']], ''), el('p', 'doux petit', `Vie ${Math.round(p.pv ?? 100)}, faim ${Math.round(p.faim ?? 100)}, chaleur ${Math.round(p.chaud ?? 100)}.`), el('h3', '', 'Progression'), this.boutons('prog', [['suivant', 'Finir le chapitre en cours'], ['notes', 'Avoir lu toutes les notes']]), el('h3', '', 'Histoire'), this.boutons('hist', [['baladeur', 'Baladeur et musique'], ['voix', 'Toutes les cassettes parlées'], ['pieces', "Les trois pièces de l'émetteur"], ['reponse', "Avoir répondu à la radio"], ['soudure', 'Couper toute la soudure'], ['dimanche', 'Passer à dimanche']]));
  }
  lieux() { const c = this.c.lieux; c.replaceChildren(this.boutons('aller', [['toit', 'Sur le toit le plus proche'], ['reveil', 'Mon campement de départ'], ['ponts', 'Réparer tous les ponts'], ['trappes', 'Ouvrir les trappes et le métro'], ['colis', 'Faire tomber une caisse blanche'], ['abri', 'Mon abri']]), el('h3', '', 'Tous les lieux')); const g = el('div', 'liste'); for (const [i, n] of this.api.lieux()) { const b = el('button', '', n); b.dataset.t = 'aller'; b.dataset.v = i; g.append(b); } c.append(g); }
  meca() { const c = this.c.meca; c.innerHTML = this.api.htmlMeca; }
  monde() { const c = this.c.monde; c.innerHTML = this.api.htmlMonde; }

  agir(a, v, maj) {
    const A = this.api, b = A.besace(), p = b.p; let t = ''; switch (a) {
      case 'fermer': return this.fermer();
      case 'tab': this.tab = v; t = ''; break;
      case 'donner': if (v.startsWith('livre:')) { const k = v.slice(6); if (p.livres.includes(k)) p.livres = p.livres.filter(q => q !== k); else p.livres.push(k); break; } { const n = maj ? 5 : v === 'fleche' ? 5 : 1, r = b.ajouter(v, OBJ[v].seul ? 1 : n); t = r ? 'Le sac est plein. Vide-le, ou prends le grand sac.' : `${OBJ[v].n} : tu en as ${b.combien(v)}.`; } break;
      case 'kit': if (v === 'vider') { p.sac.length = 0; p.arme = null; t = 'Sac vidé.'; } else if (v === 'neuf') { for (const o in EQUIP) for (const k in p.equip[o]) p.equip[o][k] = 1; p.usArme = {}; t = 'Tout est comme neuf.'; } else { let plein = 0; for (const [k, n] of Object.entries(KITS[v][1])) { if (OBJ[k].seul && b.combien(k)) continue; plein += b.ajouter(k, n); } t = plein ? 'Le sac est plein, il en manque un peu.' : `Kit « ${KITS[v][0].toLowerCase()} » dans ton sac.`; } break;
      case 'nG': case 'nV': { const o = a === 'nG' ? 'grappin' : 'vol', n = +v; p.manque = (p.manque || []).filter(q => q !== o); if (!n) p.manque.push(o); p[a] = n; if (n) p.equip[o] = { ...Object.values(NIVEAUX).find(q => q[0] === o && q[1] === n)[2] }; t = n ? `${b.nom(o)}, à toi.` : 'Retiré.'; break; }
      case 'poulie': p.pris = (p.pris || []).filter(q => q !== 'poulie'); if (v === '1') { p.pris.push('poulie'); p.equip.poulie = { roue: 1, frein: 1, poignee: 1 }; } break;
      case 'gaffe': p.pris = (p.pris || []).filter(q => q !== 'gaffe'); if (v === '1') { p.pris.push('gaffe'); p.equip.gaffe = { croc: 1, attache: 1, manche: 1 }; } break;
      case 'jumelles': p.pris = (p.pris || []).filter(q => q !== 'jumelles'); if (v === '1') p.pris.push('jumelles'); break;
      case 'lampe': p.manque = (p.manque || []).filter(q => q !== 'lampe'); if (v === '0') p.manque.push('lampe'); break;
      case 'grand': p.grand = v === '1'; break;
      case 'zn': this.z.n = +v; break; case 'ze': this.z.eveil = +v; break; case 'zd': this.z.d = +v; break;
      case 'zombie': { const n = A.zombie(v, this.z.n, this.z.d, !!this.z.eveil), g = GENRES_T.find(q => q[0] === v)[1].toLowerCase(); t = n ? `${n} ${g}${n > 1 ? 's' : ''} : ${this.z.eveil ? 'ferme ce menu et prépare-toi.' : 'ils dorment.'}` : "Pas de place ici. Essaie dehors, ou plus loin."; break; }
      case 'bn': this.z.bn = +v; break; case 'bd': this.z.bd = +v; break;
      case 'bete': { const n = A.bete(v, this.z.bn, this.z.bd), g = BETES_T.find(q => q[0] === v)[1].toLowerCase(); t = n ? `${n} ${g} devant toi.` : 'Pas de place ici. Essaie dehors, au sol.'; break; }
      case 'zact': t = A.zombies(v); break;
      case 'opt': TR[v] = !TR[v]; this.pastille(); break;
      case 'pv': p.pv = v === '100' ? (p.pvM || 100) : +v; break; case 'faim': p.faim = +v; break; case 'chaud': p.chaud = +v; break;
      case 'prog': t = A.progres(v); break;
      case 'hist': t = A.histoire(v); break;
      case 'aller': t = A.aller(v); if (!t) return this.fermer(); break;
      case 'course': this.ouvert = false; this.p.hidden = true; return A.course();
      default: return;
    } A.change(); this.dire(t || ''); const s = this.p.querySelector('.tcorps').scrollTop, f = document.activeElement?.dataset; const [ft, fv] = [f?.t, f?.v]; this.montrer(); this.p.querySelector('.tcorps').scrollTop = a === 'tab' ? 0 : s; if (ft) [...this.p.querySelectorAll(`[data-t="${ft}"]`)].find(q => q.dataset.v === fv)?.focus({ preventScroll: true });
  }
}
