// À quoi sert ce qu'on ramasse, ici et maintenant : l'objectif en cours d'abord, puis ce qui est abîmé, puis le reste
import { OBJ, EQUIP, USAGE } from './objets.js';
import { PIECES } from './base.js';
import { PONTS } from './toits.js';

// les étapes du carnet qui demandent de construire, et comment on en parle
const ETAPE = { plancher: 'plancher', murs: 'mur', feu: 'feu', feu2: 'feu', couchage: 'couchage', etabli: 'atelier', toit: 'toit', coffre: 'coffre', echelle: 'echelle', potager: 'bac' };
const POUR = Object.fromEntries([['pont', 'Pont'], ...Object.keys(PIECES).map(k => [k, PIECES[k].n])]);
const SUITE = ['feu', 'couchage', 'atelier', 'coffre', 'toit', 'echelle', 'bac'];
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
    if (id.startsWith('livre:')) return { t: 'À lire dans le journal', vif: false }; const b = this.b, p = b.p, O = OBJ[id], a = b.combien(id), n = a + plus, dit = (t, vif = false) => ({ t, vif }), pv = (p.pv ?? 100) / (p.pvM || 100), faim = p.faim ?? 100;
    if (O.mange && !O.cru) return faim < 65 ? dit(USAGE[id], true) : dit(USAGE[id]); if (O.soin) return pv < .75 ? dit(USAGE[id], true) : dit(USAGE[id]); if (O.arme && !O.outil && !p.arme && !p.sac.some(s => OBJ[s[0]].arme)) return dit(USAGE[id], true);
    const L = this.projets(); for (const q of L) if (q.etape && q.de[id]) return dit(`${POUR[q.k]} : ${Math.min(n, q.de[id])}/${q.de[id]}`, a < q.de[id]);
    if (p.usure !== false) for (const o in EQUIP) if (b.a(o)) for (const k of b.pieces(o)) { const e = p.equip[o][k]; if (e < .5 && (O.t[k] || 0) > e + .1) return dit(`Répare : ${b.nom(o).toLowerCase()}`, a < 1); }
    if (id !== 'bois') for (const q of L) if (q.de[id]) return dit(`${POUR[q.k]} : ${Math.min(n, q.de[id])}/${q.de[id]}`); return dit(USAGE[id] || '');
  }
}
