// La progression, un chapitre à la fois, et les notes lues. À l'écran : une phrase et un compte, rien de plus.

import { PONTS } from './toits.js';
import { CHAPITRES, BUT, TEMPS, SORTIES, QUESTIONS } from './chapitres.js';
import { MOTS } from './mots.js';
export { CHAPITRES };
const $ = i => document.getElementById(i);
// titre et endroit de chaque note, dans l'ordre de la ville
export const NOTES = MOTS.map(m => [m[0], m[1]]);
const NOMQ = { grappin: ['', 'le crochet', 'le grappin', 'le grappin'], vol: ['', 'le parachute', 'le parachute', 'la wingsuit'], lampe: ['', 'la lampe'] };

// ces étapes-là se passent sous terre
// celles-ci dépendent de ce que j'ai sur moi ou chez moi : un lit démonté, des piles usées. Une fois plus loin, on n'y revient pas
const CONFORT = ['manger', 'bois0', 'sac0', 'sacoche', 'echelle', 'couchage', 'feu2', 'piles'];
const SOUS = ['bobine', 'eturbine', 'station', 'sono', 'batterie', 'metro'];
export class Journal {
  constructor({ monde, partie, son }) { this.m = monde; this.partie = partie; this.son = son; this.av = null; this.t = 0; this.besace = null; this.base = null; this.annoncer = () => { }; }
  // ce qu'on sait de la partie, une fois pour toutes les étapes
  c() { const p = this.partie, b = this.besace, B = this.base; return { p, b, a: o => b ? b.a(o) : true, nG: b ? b.niv('grappin') : 3, nV: b ? b.niv('vol') : 3, lu: i => p.mots.includes(i), pris: k => !!p.pris?.includes(k), ec: k => !!p.ecoutees?.includes(k), eu: k => !!p.connus?.includes(k) || !!p.pris?.includes(k), ab: B ? B.mieux() : {}, bois: b?.combien('bois') || 0, tissu: b?.combien('tissu') || 0, fer: b?.combien('ferraille') || 0, bache: b?.combien('bache') || 0, corde: b?.combien('corde') || 0, vu: n => p.lieux.includes(n), cloue: Object.values(p.ponts || {}).reduce((a, l) => a + l.length, 0), pont: k => (p.ponts?.[k]?.length || 0) >= PONTS.find(q => q.id === k).trou.length, vus: k => !!p.vus?.[k], repas: ['conserve', 'barre', 'legume', 'grillade'].some(k => b?.combien(k)), feuT: this.feuTente() }; }
  // un feu juste devant une tente : la nuit peut venir
  feuTente() { const T = this.m.toits?.tentes || []; return (this.partie.base || []).some(q => q.k === 'feu' && T.some(t => Math.abs(t[1] - q.y) < 1.5 && Math.hypot(t[0] - q.x, t[2] - q.z) < 7.5)); }
  // où en est-on : le premier chapitre pas fini. La nuit qui vient passe avant tout le reste
  etat() { const c = this.c(), F = this.partie.faits || [], L = CHAPITRES.map((h, i) => { const dit = v => typeof v === 'function' ? v(c) : v, e = h.e.map(s => ({ id: s.id, s, t: dit(s.t) + (s.p && !s.f(c) ? dit(s.p) : ''), pq: dit(s.pq), fait: !!s.f(c) || F.includes(s.id), ou: typeof s.ou === 'function' ? s.ou(c) : s.n !== undefined && !s.dit && !c.lu(s.n) ? this.parle(s.n) : s.ou, n: s.n !== undefined && c.lu(s.n) ? s.n : undefined })); return { i, n: h.n, but: dit(h.but), fin: h.fin, o: h.o, e, fini: e.every(s => s.fait) || !!this.partie.passes?.includes(i) }; }); { let m = L.length - 1; while (m >= 0 && !L[m].fini) m--; for (let k = 0; k < m; k++) if (!L[k].fini && L[k].e.every(s => s.fait || CONFORT.includes(s.id))) L[k].fini = true; } let i = L.findIndex(h => !h.fini); if (i >= 0 && i < 2 && this.partie.abriDit && !L[2].fini) i = 2; return { L, i: i < 0 ? L.length : i, h: L[i] || null }; }
  // ce qui est fait le reste. Et quand l'histoire avance, c'est elle qu'on suit
  retenir(e) {
    const p = this.partie; if (!this.besace || !this.base || !e.h) return; const F = p.faits ??= [], P = p.passes ??= []; let neuf = false; for (const s of e.h.e) if (s.fait && !F.includes(s.id)) { F.push(s.id); neuf = true; } for (const h of e.L) if (h.fini && h.i < e.i && !P.includes(h.i)) { P.push(h.i); neuf = true; }
    if (neuf && this.av && p.suivi && !e.h.e.some(s => s.id === p.suivi && !s.fait)) p.suivi = null;
  }
  liste() { const { h } = this.etat(); return h ? h.e.filter(s => !s.fait) : []; }
  suivi(L = this.liste()) { const v = this.partie.suivi; return L.find(q => q.id === v) || (v && this.temps().find(q => q.id === v)) || L[0] || null; }
  // le but de toute la partie, et où j'en suis
  but() { const p = this.partie, k = p.fini && p.fini !== 'seul' ? 'fini' : p.contact ? 'car' : p.seul ? 'seul' : p.mots.includes(73) || p.nColis > 0 || p.pris?.includes('bobine') ? this.sait() ? 'tour' : 'repondre' : p.mur || p.jour > 0 ? 'sortir' : 'avant', [n, t] = BUT[k]; return { k, n, t }; }
  // les pièces de la tour : on ne sait lesquelles qu'après le papier de la mairie, ou une fois devant l'émetteur
  sait() { const p = this.partie; return p.mots.includes(3) || p.mots.includes(25) || !!p.relu || ['bobine', 'batterie', 'tube'].some(k => p.pris?.includes(k)); }
  // ce qui n'est pas obligé, ce que j'ai essayé, et ce que je ne comprends pas
  temps() { const c = this.c(), { i } = this.etat(), dit = v => typeof v === 'function' ? v(c) : v; return TEMPS.filter(s => s.d <= i && !s.f(c)).map(s => ({ id: s.id, s, t: dit(s.t) + dit(s.p || ''), pq: dit(s.pq), ou: s.n !== undefined && !s.dit && !c.lu(s.n) ? this.parle(s.n) : dit(s.ou), fait: false })); }
  sorties() { const c = this.c(); return SORTIES.filter(s => s.v(c)).map(s => ({ n: s.n, r: s.r(c), ok: !!s.ok?.(c) })); }
  questions() { const c = this.c(), l = QUESTIONS.filter(q => q.o(c)); return { ouvertes: l.filter(q => !q.f(c)).slice(-3).map(q => q.q), sues: l.filter(q => q.f(c)).map(q => [q.q, q.r]) }; }
  parle(n) { return `Il y a un mot là-dessus, à côté d'une bougie : ${NOTES[n][1][0].toLowerCase() + NOTES[n][1].slice(1)}.`; }
  // vers où aller pour l'étape en cours : une bougie tant que je ne sais pas, puis l'endroit
  cible(q, J) {
    const s = q?.s; if (!s) return null; const m = this.m, N = i => m.notes[i], C = this.c(); if (s.n !== undefined && !s.dit && !C.lu(s.n)) { const n = N(s.n); return { x: n.x, y: n.y, z: n.z, n: 'Un mot à lire' }; } const la = typeof s.la === 'function' ? s.la(C) : s.la; if (!la) return null; if (J.p.y > -1.5 && SOUS.includes(q.id)) { const t = m.H.dessous.trappes.find(t => t.id === 'P').h, l = [{ x: t[0], z: t[2], n: 'La trappe', r: 2 }]; if (this.partie.metro) l.push({ x: 94, z: 175, n: 'Le métro' }); return l.reduce((a, b) => Math.hypot(b.x - J.p.x, b.z - J.p.z) < Math.hypot(a.x - J.p.x, a.z - J.p.z) ? b : a); }
    const [k, a, b, r] = la; if (typeof k === 'number') return { x: k, z: a, n: b, r }; if (k.startsWith('s:')) { const f = m.fouilles.find(f => f.fixe === k.slice(2)); return f && { x: f.x, y: f.y, z: f.z, n: a, r: 2.5 }; }
    if (k.startsWith('n:')) { const n = N(+k.slice(2)); return { x: n.x, y: n.y, z: n.z, n: a }; } if (k.startsWith('t:')) { const t = m.trouvailles.find(t => t.k === k.slice(2)); return t && { x: t.x, y: t.y, z: t.z, n: a }; } if (k.startsWith('l:')) { const l = m.lieux.find(l => l.nom === k.slice(2)); return l && { x: l.x, z: l.z, n: a, r: Math.min(12, l.r || 12) }; }
    const pres = l => { let v = null, d = 1e9; for (const p of l) { const e = Math.hypot(p.x - J.p.x, p.z - J.p.z) + Math.abs(p.y - J.p.y) * 3; if (e < d) { d = e; v = p; } } return v; }, B = this.partie.base || [];
    let v = null; if (k === 'feu') v = pres((m.toits?.foyers || []).map(f => ({ x: f.x, y: f.y, z: f.z }))); else if (k === 'lit') v = pres(B.filter(p => p.k === 'couchage')); else if (k === 'tente') v = pres((m.toits?.tentes || []).filter(t => B.some(p => p.k === 'feu' && Math.abs(t[1] - p.y) < 1.5 && Math.hypot(t[0] - p.x, t[2] - p.z) < 7.5)).map(t => ({ x: t[0], y: t[1], z: t[2] }))); return v && { x: v.x, y: v.y, z: v.z, n: a };
  }
  // ce qui ne marche plus
  alertes() { const b = this.besace, p = this.partie; return b && p.usure !== false ? Object.keys(NOMQ).filter(o => b.a(o) && p.equip?.[o] && b.etat(o) <= .1).map(o => 'À réparer : ' + NOMQ[o][b.niv(o)]) : []; }
  maj(dt, montre) {
    const E = $('suivi'); E.hidden = !montre; if (!montre || (this.t -= dt) > 0) return; this.t = .3;
    const e = this.etat(); this.retenir(e); const L = e.h ? e.h.e.filter(s => !s.fait) : [], q = this.suivi(L), cle = q?.id; if (this.attend?.()) return; if (this.av) { if (e.i > this.av.i) { this.son.evt('decouverte'); this.annoncer(e.h ? e.h.n : 'Dehors', e.L[e.i - 1]?.fin, e.h?.but, e.i); } else if (cle !== this.av.cle) { E.classList.remove('neuf'); void E.offsetWidth; E.classList.add('neuf'); this.son.evt('objectif'); } } this.av = { i: e.i, cle };
    const f = t => (t || '').replace(/ ([:;?!»])/g, '\u00a0$1'); $('stitre').textContent = f(q?.t); $('spq').textContent = f(q?.pq); this.q = q; // la raison se lit au début, puis elle s'efface. J la fait revenir
    if (cle !== this.cleP) { this.cleP = cle; this.tP = 22; } this.tP = Math.max(0, (this.tP ?? 22) - .3); $('spq').classList.toggle('loin', !(this.tP > 0));
    // le compte des notes ne se montre qu'au moment où il change
    const n = this.partie.mots.length; if (this.nb !== undefined && n !== this.nb) this.tN = 9; this.nb = n; this.tN = Math.max(0, (this.tN || 0) - .3); $('snb').hidden = !(this.tN > 0); $('snb').textContent = `Notes ${n}/${this.m.notes.length}`;
  }
}
