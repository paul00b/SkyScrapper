// À quoi sert ce qu'on ramasse, ici et maintenant : l'objectif en cours d'abord, puis ce qui est abîmé, puis le reste
import { OBJ, EQUIP, USAGE, ouChercher } from './objets.js';
import { PIECES, ORDRE } from './base.js';
import { PONTS } from './toits.js';

// les étapes du carnet qui demandent de construire, et comment on en parle
const ETAPE = { plancher: 'plancher', murs: 'mur', feu: 'feu', feu2: 'feu', couchage: 'couchage', etabli: 'atelier', toit: 'toit', coffre: 'coffre', echelle: 'echelle', potager: 'bac' };
const POUR = { pont: 'le pont', plancher: 'mon plancher', mur: 'mes murs', feu: 'un feu', couchage: 'mon couchage', atelier: 'mon établi', toit: 'mon toit', coffre: 'mon coffre', echelle: 'une échelle', bac: 'un bac à légumes' };
export const BATIR = { pont: 'Réparer le pont', plancher: 'Poser un plancher', mur: 'Monter un mur', porte: 'Poser une porte', escalier: 'Construire un escalier', feu: 'Faire un feu', couchage: 'Poser un couchage', atelier: 'Construire un établi', toit: 'Poser un toit', coffre: 'Construire un coffre', echelle: 'Dérouler une échelle de corde', bac: 'Construire un bac à légumes', tyro: 'Tendre une tyrolienne', barriere: 'Poser une barrière', planche: 'Poser une planche' };
const SUITE = ['feu', 'couchage', 'atelier', 'coffre', 'toit', 'echelle', 'bac'];
// « 2 bois », « 1 morceau de ferraille »
const COURT = { bois: 'bois', ferraille: 'ferraille', tissu: 'tissu', bache: 'bâche', corde: 'corde' }, PLURIEL = { tissu: 'tissus', bache: 'bâches', corde: 'cordes' };
export const compte = (n, id) => `${n} ${n > 1 && PLURIEL[id] || COURT[id] || OBJ[id].n.toLowerCase()}`;
export const et = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || '';

export class Usage {
  constructor(api) { this.api = api; } // api : { besace, journal, base }
  get b() { return this.api.besace(); }
  // ce qu'on peut vouloir construire, le plus pressé d'abord
  projets() {
    const b = this.b, p = b.p, l = [], J = this.api.journal, B = this.api.base, vu = new Set(), un = (k, de, etape) => { if (vu.has(k)) return; vu.add(k); l.push({ k, de, etape }); }, { h } = J.etat(), ab = B.mieux();
    if (h) { const f = h.e.filter(s => !s.fait), q = J.suivi(f); for (const s of q ? [q, ...f.filter(x => x !== q)] : f) if (!s.fait) { if (s.id === 'pont') { const P = PONTS.find(x => x.id === 'AB'), n = P.trou.length - (p.ponts?.AB?.length || 0); if (n > 0) un('pont', { bois: n }, true); } else if (s.id === 'murs') un('mur', { bois: 2 * Math.max(1, 3 - (ab.murs || 0)) }, true); else if (ETAPE[s.id]) un(ETAPE[s.id], PIECES[ETAPE[s.id]].c, true); } }
    for (const k of SUITE) if ((k === 'feu' || !this.sait || this.sait(k)) && !(p.base || []).some(q => q.k === k)) un(k, PIECES[k].c, false); return l;
  }
  manque(de) { const b = this.b, m = []; for (const id in de) { const n = de[id] - b.combien(id); if (n > 0) m.push([id, n]); } return m; }
  // une ligne : à quoi ça sert. vif : ça sert tout de suite. plus : ce qu'on s'apprête à prendre
  pour(id, plus = 0) {
    if (id.startsWith('livre:')) return { t: 'Un livre. Ça explique, mais faut chercher un peu.', vif: false }; const b = this.b, p = b.p, O = OBJ[id], a = b.combien(id), n = a + plus, dit = (t, vif = false) => ({ t, vif }), pv = (p.pv ?? 100) / (p.pvM || 100), faim = p.faim ?? 100;
    if (O.mange && !O.cru) return faim < 65 ? dit(faim < 30 ? 'J\'ai très faim.' : 'Je commence à avoir faim.', true) : dit(USAGE[id]); if (O.soin) return pv < .75 ? dit('Je suis blessé. Touche H.', true) : dit(USAGE[id]); if (O.arme && !O.outil && !p.arme && !p.sac.some(s => OBJ[s[0]].arme)) return dit("Une arme. J'en ai pas.", true);
    const L = this.projets(); for (const q of L) if (q.etape && q.de[id]) return dit(`Pour ${POUR[q.k]} : ${Math.min(n, q.de[id])} sur ${q.de[id]}`, a < q.de[id]);
    if (p.usure !== false) for (const o in EQUIP) if (b.a(o)) for (const k of b.pieces(o)) { const e = p.equip[o][k]; if (e < .5 && (O.t[k] || 0) > e + .1) return dit(`Pour réparer ${{ gaffe: 'ma gaffe', poulie: 'ma poulie', jumelles: 'mes jumelles', lampe: 'ma lampe', grappin: b.niv('grappin') === 1 ? 'ma corde et son crochet' : 'mon grappin', vol: 'ma toile' }[o]}`, a < 1); }
    if (id !== 'bois') for (const q of L) if (q.de[id]) return dit(`Pour ${POUR[q.k]} : ${Math.min(n, q.de[id])} sur ${q.de[id]}`); return dit(USAGE[id] || O.d);
  }
  // tout ce qu'on peut construire avec : pour la fiche d'un objet
  avec(id) { return ORDRE.filter(k => PIECES[k].c[id]).map(k => ({ k, n: PIECES[k].n, de: Object.entries(PIECES[k].c).map(([i, n]) => compte(n, i)).join(', '), manque: this.manque(PIECES[k].c) })); }
  ou(id) { const l = ouChercher(id).l; return id === 'bois' ? 'Au pied des arbres, dans les tas de planches.' : id === 'graines' ? 'Au potager des toits, et en bas.' : l.length ? `Y en a dans ${et(l.slice(0, 2))}.` : ''; }
  // ce qu'on peut faire tout de suite, et ce dont on est le plus près. Il y a toujours une réponse
  peut(donne) {
    const b = this.b, p = b.p, n = i => b.combien(i), l = [], pres = [], pv = (p.pv ?? 100) / (p.pvM || 100), L = this.projets();
    if (n('pansement') && pv < .75) l.push(['Me soigner', 'J\'ai un pansement.', 'principale', 'pansement']); const m = ['grillade', 'poissonc', 'legume', 'conserve', 'barre'].find(n); if (m && (p.faim ?? 100) < 65) l.push(['Manger', `${OBJ[m].n}, dans mon sac.`, 'principale', m]);
    const batir = q => { if (q.k === 'pont') { if (n('bois')) l.push([BATIR.pont, "Je vais jusqu'au trou, touche E. Un bois par planche."]); else pres.push([BATIR.pont, `Il me manque du bois. ${this.ou('bois')}`]); return; } const k = q.k === 'mur' ? PIECES.mur.c : q.de, r = this.manque(k); if (!r.length) l.push([BATIR[q.k], `${et(Object.entries(k).map(([i, x]) => compte(x, i)))}. J'ai ce qu'il faut.`, 'batir', q.k]); else pres.push([BATIR[q.k], `Il me manque ${et(r.map(([i, x]) => compte(x, i)))}. ${this.ou(r[0][0])}`, r.reduce((a, x) => a + x[1], 0)]); }; for (const q of L) if (q.etape) batir(q);
    const ar = p.sac.map(s => s[0]).find(i => OBJ[i].arme && !(i === 'arc' && !n('fleche'))); if (!p.arme && ar) l.push(['Prendre une arme', `${OBJ[ar].n}, dans mon sac.`, 'principale', ar]); if (n('viande')) l.push(['Faire cuire ma viande', 'Devant un feu, touche E.']); if (n('poisson')) l.push(['Faire cuire mon poisson', 'Devant un feu, touche E.']); if (n('graines') && (p.base || []).some(q => q.k === 'bac' && q.g === undefined)) l.push(['Planter mes graines', 'Devant mon bac, touche E.']);
    if (p.usure !== false) for (const o in EQUIP) if (b.a(o) && b.etat(o) < .5 && b.pieces(o).some(k => p.equip[o][k] < .5 && p.sac.some(([i]) => (OBJ[i].t[k] || 0) > p.equip[o][k] + .05))) l.push([`Réparer : ${b.nom(o).toLowerCase()}`, "J'ai de quoi faire. Il me faut un établi."]);
    for (const r of b.recettes) { const c = {}; for (const i of r.de) c[i] = (c[i] || 0) + 1; if (!r.neuf && Object.keys(c).every(i => n(i) >= c[i])) { l.push([`Fabriquer : ${donne(r.f)[0].toLowerCase()}`, 'Je sais le faire. Il me faut un établi.']); break; } }
    const premiers = pres.length; for (const q of L) if (!q.etape) batir(q); const reste = pres.splice(premiers).sort((x, y) => x[2] - y[2]); return { l: l.slice(0, 4), pres: [...pres, ...reste].slice(0, l.length > 2 ? 1 : 2) };
  }
}
