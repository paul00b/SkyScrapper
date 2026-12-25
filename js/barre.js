// La barre d'objets, en bas de l'écran : six cases, et l'état de ce qu'on porte
import { OBJ, ICONE, usureArme } from './objets.js';
const $ = i => document.getElementById(i), ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const SERT = id => !!OBJ[id] && !!(OBJ[id].arme || OBJ[id].mange || OBJ[id].soin || OBJ[id].jet || id === 'torche');
const NB = 6; export const OUTILS = { lampe: ['Lampe', 'M9 21h6M10 21V11h4v10M8 7h8l-2 4h-4zM8 7V4h8v3M12 14v2', 'F'], grappin: ['Grappin', 'M12 3v11M12 14c-5 0-6-3-6-5M12 14c5 0 6-3 6-5M12 14v7M6 9l-2 2M18 9l2 2M10 3h4', ''], vol: ['Wingsuit', 'M12 4a2 2 0 1 0 .01 0M12 9 3 7l3 7 6-1 6 1 3-7zM10 13l-1 8M14 13l1 8', ''], gaffe: ['Gaffe', 'M4 21 17 6M17 6l3-3M17 6c-3-1-5 1-4 3M6 16l2 2', ''], poulie: ['Poulie', 'M12 3v3M12 6a5 5 0 1 0 .01 0M12 9.500a1.500 1.500 0 1 0 .01 0M8 14v4h8v-4M6 21h12M9 18v3M15 18v3', ''], jumelles: ['Jumelles', 'M4 8h5v3h6V8h5l1.500 10h-7V14h-5v4h-7zM5 5h3v3H5zM16 5h3v3h-3z', 'A'], k7: ['Baladeur', 'M3 6h18v12H3zM6 9h12v4H6zM8.500 11h.01M15.500 11h.01M8 18l1.500-3h5L16 18', 'T'] };

export class Barre {
  constructor(api) { this.api = api; this.t = 0; this.cle = ''; this.tN = 0; this.e = $('barre'); }
  get l() { const p = this.api.partie; if (!Array.isArray(p.barre) || p.barre.length !== NB) p.barre = Array(NB).fill(null); return p.barre; }
  // ce qui sert va tout seul dans la barre, tant qu'il y a de la place
  ranger() {
    const p = this.api.partie, b = this.api.besace, l = this.l; for (let i = 0; i < NB; i++) if (l[i] && (!OBJ[l[i]] || (OBJ[l[i]].arme && !b.combien(l[i])))) l[i] = null; const hors = p.horsBarre || [];
    for (const [id] of p.sac) if (SERT(id) && !l.includes(id) && !hors.includes(id)) { let i = l.indexOf(null); if (i < 0) i = l.findIndex(q => !b.combien(q)); if (i < 0 && OBJ[id].arme) { // une arme passe avant ce qu'on a en double
        i = l.findIndex(q => OBJ[q].mange && l.filter(r => r && OBJ[r].mange).length > 1); } if (i >= 0) l[i] = id; }
  }
  mettre(id, i) { const l = this.l, p = this.api.partie, a = l.indexOf(id); if (a === i) { l[i] = null; (p.horsBarre ??= []).push(id); } else { if (a >= 0) l[a] = l[i]; l[i] = id; if (p.horsBarre) p.horsBarre = p.horsBarre.filter(q => q !== id); } this.cle = ''; }
  // l'arme suivante, à la molette
  suivante(d) { const b = this.api.besace, L = [null, ...this.l.filter(id => id && OBJ[id].arme && b.combien(id))]; if (L.length < 2) return undefined; const i = Math.max(0, L.indexOf(this.api.partie.arme || null)); return L[(i + d + L.length) % L.length]; }
  nommer(t) { const n = $('nomobj'); n.textContent = t; n.classList.add('la'); this.tN = 1.5; }
  maj(dt, montre, x) { // x : { lampe, torche, dispo }
    this.e.hidden = !montre; if (this.tN > 0 && (this.tN -= dt) <= 0) $('nomobj').classList.remove('la'); if (!montre || (this.t -= dt) > 0) return; this.t = .12; this.ranger(); const p = this.api.partie, b = this.api.besace, l = this.l, u = p.usure !== false;
    const E = Object.keys(OUTILS).filter(o => o === 'k7' ? p.baladeur : b.a(o)).map(o => o === 'k7' ? [o, Math.ceil(p.baladeur.pile * 20) / 20, !!x.musique] : [o, u ? Math.ceil(b.etat(o) * 20) / 20 : 1, o === 'lampe' && x.lampe || o === 'jumelles' && x.jumelles]), G = { grappin: b.niv('grappin') === 1 ? ICONE.crochet : OUTILS.grappin[1], vol: b.niv('vol') < 3 ? ICONE.parachute : OUTILS.vol[1], lampe: OUTILS.lampe[1], jumelles: OUTILS.jumelles[1], poulie: OUTILS.poulie[1], gaffe: OUTILS.gaffe[1], k7: OUTILS.k7[1] }, S = l.map(id => id && [id, b.combien(id), id === p.arme, OBJ[id].arme && u ? Math.ceil((1 - usureArme(p, id)) * 12) / 12 : null, id === 'arc' ? b.combien('fleche') : null, id === 'torche' && x.torche > 0]), c = JSON.stringify([S, E, b.niv('grappin'), b.niv('vol')]); if (c === this.cle) return; this.cle = c;
    this.e.replaceChildren(...S.map((s, i) => { const d = document.createElement('div'); d.className = 'cs' + (!s ? ' vide' : (s[2] || s[5] ? ' la' : '') + (s[1] ? '' : ' fini')); d.innerHTML = (s ? ico(OBJ[s[0]].i) : '') + `<kbd>${i + 1}</kbd>` + (s && s[4] !== null ? `<b class="${s[4] ? '' : 'zero'}">${s[4]}</b>` : s && !OBJ[s[0]].arme ? `<b>${s[1]}</b>` : '') + (s && s[3] !== null && s[3] !== false ? `<i class="${s[3] <= .2 ? 'bas' : ''}" style="--v:${s[3] * 100}%"></i>` : ''); return d; }), ...E.map(([o, v, on], i) => { const d = document.createElement('div'); d.className = 'cs outil' + (i ? '' : ' un') + (on ? ' la' : '') + (v <= 0 ? ' fini' : ''); d.innerHTML = ico(G[o]) + (OUTILS[o][2] ? `<kbd>${OUTILS[o][2]}</kbd>` : '') + (u || o === 'k7' ? `<i class="${v <= .15 ? 'bas' : ''}" style="--v:${v * 100}%"></i>` : ''); return d; }));
  }
}
