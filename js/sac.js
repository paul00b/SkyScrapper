// Les panneaux : fouiller, sac, établi, livres
import { MORCEAUX } from './musique.js';
import { PAROLES } from './histoire.js';
import { OBJ, ICONE, EQUIP, LIVRES, LIEUX, SPECIAUX, NIVEAUX, PISTE, ouChercher, usureArme, FAMILLES, famille } from './objets.js';
import { Usage, et } from './usage.js';
import { SERT, OUTILS } from './barre.js';
import { NOTES } from './journal.js';
import { PIECES_T, CHAPITRES } from './chapitres.js';
import { PIECES, ORDRE } from './base.js';

const $ = i => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const zig = (x0, x1, y, h, n) => { let s = `M${x0} ${y}`; for (let i = 1; i <= n; i++) s += `L${(x0 + (x1 - x0) * i / n).toFixed(1)} ${y + (i % 2 ? -h : h) * (i === n ? 0 : 1)}`; return s; };
// dessins des schémas, sur une feuille de 560 x 380
const DESSIN = {
  grappin: `<rect x="120" y="145" width="240" height="40" rx="7"/><path d="${zig(180, 340, 165, 10, 14)}"/><path d="M360 156h52v18h-52M412 165h34M430 165c22-3 32-20 24-42l-9 12M430 165c22 3 32 20 24 42l-9-12M446 165h22l-9-7m9 7-9 7M150 185l-16 86h42l13-52M196 185c-1 20-12 27-25 23"/><circle cx="232" cy="236" r="35"/><circle cx="232" cy="236" r="26"/><circle cx="232" cy="236" r="18"/><circle cx="232" cy="236" r="6"/><path d="M262 218c30-22 60-28 98-46"/>`,
  vol: `<circle cx="280" cy="112" r="17"/><path d="M262 134c-54 8-104 10-160 6l-4 10c40 34 92 70 140 86l-10 70h22l18-52h24l18 52h22l-10-70c48-16 100-52 140-86l-4-10c-56 4-106 2-160-6-12 8-24 8-36 0"/><path d="M112 150c50 14 100 34 136 62M448 150c-50 14-100 34-136 62M250 238l-14 60M310 238l14 60" stroke-dasharray="7 6"/><path d="M258 136l36 58M302 136l-36 58M250 176h60"/><path d="M130 160l24-6M160 180l30-8M196 204l30-10M430 160l-24-6M400 180l-30-8M364 204l-30-10" opacity=".5"/>`,
  lampe: `<rect x="112" y="162" width="240" height="56" rx="9"/><path d="M352 162l60-26v108l-60-26M412 136c18 34 18 74 0 108M226 162v-9h34v9"/><path d="${zig(120, 158, 190, 13, 7)}"/><rect x="162" y="173" width="82" height="34" rx="4"/><rect x="250" y="173" width="82" height="34" rx="4"/><path d="M244 183h6v14h-6M176 190h12M182 184v12M310 190h10M264 190h12M270 184v12M332 190h32"/><circle cx="382" cy="190" r="16"/><path d="M364 183h6M364 197h6M374 194l5-9 6 9 5-9"/>`,
  gaffe: `<path d="M96 330 430 96M104 338 438 104M96 330l8 8"/><path d="M430 96l54-40-46 48M438 104c26 10 44-6 40-26-3-14-18-18-26-9"/><path d="M396 116l12 14M386 123l12 14M376 130l12 14M366 137l12 14"/><path d="M210 246l24 10-6 20"/>`,
  poulie: `<circle cx="280" cy="130" r="62"/><circle cx="280" cy="130" r="50"/><circle cx="280" cy="130" r="12"/><path d="M40 74h480M40 82h480M246 96v128M314 96v128M246 96a34 34 0 0 1 68 0M246 224h68v26h-68zM262 250v34M298 250v34M170 284h220v22H170z"/><rect x="150" y="280" width="74" height="30" rx="12"/><rect x="336" y="280" width="74" height="30" rx="12"/><path d="M222 128c-34 6-44 40-30 70l28 22M216 140c-20 8-24 30-14 50l24 18"/>`,
  jumelles: `<path d="M150 120h70l14 40v110a50 26 0 0 1-108 0V170zM410 120h-70l-14 40v110a50 26 0 0 0 108 0V170z"/><path d="M156 96h58v24h-58zM346 96h58v24h-58zM234 168h92M234 214h92M126 214h108M326 214h108"/><ellipse cx="180" cy="272" rx="44" ry="18"/><ellipse cx="380" cy="272" rx="44" ry="18"/><circle cx="280" cy="190" r="13"/><rect x="262" y="122" width="36" height="40" rx="5"/><path d="M269 124v36M276 124v36M284 124v36M291 124v36"/><path d="M160 262l26 18M172 258l18 12M362 264l22 16" opacity=".5"/><path d="M130 176c-50 20-60 90-20 130M430 176c50 20 60 90 20 130" stroke-dasharray="7 6" opacity=".6"/>`,
  tresse: `<path d="M100 150c60-40 60 70 120 30s60-70 120-30 60 70 120 30M100 190c60 40 60-70 120-30s60 70 120 30 60-70 120-30M100 170c40 0 40 45 80 25s50-65 90-35 40 55 90 25 50-45 100-20"/><path d="M100 150v40M460 145v50"/>`,
  torche: `<path d="M262 330l18-150h22l-10 152zM272 184c-8-14-6-34 4-44h38c8 12 8 32-4 44zM270 158l46 10M274 172l40-24"/><path d="M296 136c-44-26-14-60-4-92 16 22 12 34 22 46 4-8 4-14 4-20 22 26 16 54-6 66z"/><path d="M294 128c-10-14 0-26 4-38 10 14 12 28 2 38z" opacity=".6"/>`,
  crochet: `<path d="M120 250c0-26 150-26 150 0s-150 26-150 0v-34c0-26 150-26 150 0v34M120 216c0 26 150 26 150 0M196 204c40-70 120-90 190-92"/><path d="M386 112h40M426 112c28-4 40-26 30-52l-12 14M426 112c28 4 40 26 30 52l-12-14M426 112h34l-11-9m11 9-11 9"/>`,
  para: `<path d="M130 170C130 60 430 60 430 170M130 170c25-16 50-16 75 0 25-16 50-16 75 0 25-16 50-16 75 0 25-16 50-16 75 0M205 170c0-60 30-86 75-86s75 26 75 86M130 170l138 130M205 170l66 128M280 170v126M355 170l-66 128M430 170 292 300"/><circle cx="280" cy="312" r="13"/><path d="M262 330h36l8 34h-52z"/>`,
  sac: `<path d="M210 90c0-40 140-40 140 0v170H210zM232 92c0-14 96-14 96 0M236 170h88v62h-88zM236 186h88M210 120c-26 6-26 80-20 112M350 120c26 6 26 80 20 112"/><path d="M210 266v54h140v-54M210 266h140" stroke-dasharray="7 6"/>` };
const FICHE = { grappin: { crochet: [444, 44, 452, 132], ressort: [180, 44, 232, 150], corde: [360, 332, 262, 250] }, vol: { harnais: [280, 40, 280, 150], toile: [104, 312, 168, 176], couture: [456, 312, 392, 186] }, lampe: { contact: [108, 56, 138, 172], pile: [240, 322, 240, 214], ampoule: [430, 56, 388, 172] }, jumelles: { molette: [280, 40, 280, 128], verre: [96, 322, 190, 286], monture: [470, 60, 306, 178] }, poulie: { roue: [440, 176, 336, 140], frein: [96, 236, 196, 184], poignee: [456, 340, 384, 298] }, gaffe: { croc: [452, 180, 462, 92], attache: [300, 88, 386, 130], manche: [120, 230, 214, 252] } };
FICHE.crochet = { crochet: [452, 232, 440, 128], corde: [120, 322, 170, 250] }; FICHE.para = { toile: [104, 48, 190, 120], couture: [462, 60, 372, 126], harnais: [440, 322, 300, 340] };
const feuille = (d, traits = '') => `<svg class="dessin" viewBox="0 0 560 380" aria-hidden="true">${DESSIN[d]}${traits}</svg>`;

const VUES = [['sac', 'Inventaire', 'Tab'], ['carnet', 'Journal', 'J']], RANG = FAMILLES.flatMap(f => f[2]);
const btn = (a, v, t, c = '') => { const b = el('button', c, t); b.dataset.a = a; if (v !== undefined && v !== null) b.dataset.v = v; return b; };
const titre = (n, c, m) => { const h = el('h2', '', n); if (m) h.append(el('small', '', `${c}/${m}`)); return h; };
const onglets = (a, l, la) => { const v = el('div', 'vues'); v.setAttribute('role', 'tablist'); for (const [k, n, t] of l) { const b = btn(a, k, n); b.setAttribute('aria-pressed', la === k); if (t) b.append(el('kbd', '', t)); v.append(b); } return v; };
// une touche et ce qu'elle fait
const cles = l => { const p = el('p', 'cles'); for (const [k, t] of l) { const s = el('span'); s.append(el('kbd', '', k), ' ' + t); p.append(s); } return p; };
// ce qu'une chose assemblée donne : nom et dessin
const donne = f => f === '+sac' ? ['Grand sac', ICONE.sac] : f[0] === '+' ? [SPECIAUX['@' + f.slice(1)][0], ICONE[SPECIAUX['@' + f.slice(1)][1]]] : [OBJ[f].n, OBJ[f].i];

export class Panneaux {
  constructor(b, api) {
    this.b = b; this.api = api; this.mode = null; this.vue = 'sac'; this.choix = null; this.onglet = 'reparer'; this.obj = null; this.pose = []; this.note = null; this.quoi = null; this.usage = new Usage({ besace: () => this.b, get journal() { return api.journal; }, get base() { return api.journal.base; } }); const p = this.p = $('panneau');
    p.addEventListener('click', e => { if (this.sansClic) return; const t = e.target.closest('[data-a]'); if (e.target === p) return this.fermer(); if (t && !t.disabled) this.agir(t.dataset.a, t.dataset.v, t); });
    p.addEventListener('dblclick', e => { const t = e.target.closest('.it[data-a=choisir]'); if (t && this.mode === 'menu') this.principale(t.dataset.v); });
    // glisser un objet : on le tient dès que la souris a bougé un peu, et on voit où il va tomber
    p.addEventListener('pointerdown', e => { const t = !e.button && e.target.closest?.('[data-g]'); if (t && !t.disabled) this.tire = { t, g: t.dataset.g, v: t.dataset.g === 'inv' ? [...t.parentNode.children].indexOf(t) : t.dataset.v, x: e.clientX, y: e.clientY }; });
    addEventListener('pointermove', e => this.glisser(e)); addEventListener('pointerup', e => this.lacher(e)); addEventListener('pointercancel', () => this.lacher());
    const lit = e => { const t = e.target.closest?.('.it[data-id]'), q = p.querySelector('.pmot'); if (!t || !q || this.mode === 'menu' || this.tire?.f || this.mot && performance.now() - this.motT < 1600) return; const id = t.dataset.id; q.className = 'pmot'; q.replaceChildren(el('strong', '', this.nomme([id, 1])), this.usage.pour(id).t); }; p.addEventListener('pointerover', lit); p.addEventListener('focusin', lit);
  }
  ouvrir(mode, x) { this.ech = null; this.b.p.sac.sort((a, b) => RANG.indexOf(a[0]) - RANG.indexOf(b[0])); this.quoi = null; this.note = null; this.mode = mode; this.x = x; if (mode === 'menu') this.vue = x || 'sac'; this.choix = null; this.pose = []; this.mot = ''; if (mode === 'fouille' && x.l.length && !x.l.some(([id, n]) => this.place(id) > 0)) this.demande(); this.p.hidden = false; this.dessiner(); (this.p.querySelector('[autofocus]') || this.p.querySelector('.it.pris,.etp.la,.it[data-a]') || this.p.querySelector('button'))?.focus({ preventScroll: true }); this.api.son('papier'); }
  fermer() { if (!this.mode) return; this.lacher(); const m = this.mode; this.mode = null; this.p.hidden = true; this.api.ferme(m); }
  dire(m, ok) { this.motT = performance.now(); this.mot = m; this.bon = ok; }
  tuile(id, n, o = {}) { const v = id.startsWith('livre:'), q = v ? { n: LIVRES[id.slice(6)].n, i: ICONE.livre } : OBJ[id], t = el('button', 'it f-' + famille(id) + (o.vif ? ' vif' : '') + (this.choix === id && o.choix ? ' pris' : '') + (v ? ' livre' : '')); t.innerHTML = ico(q.i); t.append(el('span', '', q.n)); if (n > 1) t.append(el('b', '', '×' + n)); t.dataset.a = o.a || 'choisir'; t.dataset.v = o.v ?? id; if (o.drag) t.dataset.g = o.drag; t.dataset.id = id; if (this.b.p.arme === id) t.classList.add('main'); return t; }
  dessiner() {
    try { this.tracer(); } catch (e) { console.error('menu', this.mode, this.vue, e); const c = el('div', 'pan'), h = el('header'), x = btn('fermer', null, '×', 'ferme'); x.setAttribute('aria-label', 'Fermer'); if (this.mode === 'menu') h.append(onglets('vue', VUES, this.vue)); h.append(x); c.append(h, el('p', 'doux', "Cette page ne s'affiche pas. Le reste marche.")); this.p.replaceChildren(c); }
  }
  tracer() {
    const p = this.p, c = el('div', 'pan'), h = el('header'), foc = document.activeElement?.dataset?.v, foa = document.activeElement?.dataset?.a, haut = p.querySelector('.defile')?.scrollTop || 0, deux = this.mode === 'fouille' || this.mode === 'coffre', livre = this.mode === 'livre'; p.className = this.mode + (this.mode === 'menu' ? ' v-' + this.vue : ''); c.append(h); const x = btn('fermer', null, livre ? 'Retour' : '×', 'ferme'); x.setAttribute('aria-label', livre ? 'Retour' : 'Fermer');
    if (this.mode === 'menu') { h.append(onglets('vue', VUES, this.vue), x); c.append(this.vue === 'sac' ? this.sac() : this.carnet()); }
    else if (deux) { h.className = 'nu'; h.append(x); c.append(this.faces()); }
    else if (livre) { const L = LIVRES[this.x], f = el('div', 'papier'); h.append(el('h2', '', L.n), x); f.innerHTML = feuille(L.s); for (const l of L.x) f.append(el('p', '', l)); c.append(f); }
    else { const E = Object.keys(EQUIP).some(o => this.b.a(o)); if (!E) this.onglet = 'fabriquer'; h.append(onglets('onglet', [...(E ? [['reparer', 'Réparer']] : []), ['fabriquer', 'Fabriquer']], this.onglet), x); c.append(this.etabli()); }
    const m = el('p', 'pmot' + (this.bon ? ' bon' : this.bon === 0 ? ' non' : ''), this.mot || ''); m.setAttribute('role', 'status'); if (this.mode !== 'menu' || this.mot) c.append(m); p.replaceChildren(c); const d = p.querySelector('.defile'); if (d) d.scrollTop = haut; if (foa) ([...p.querySelectorAll(`[data-a="${foa}"]`)].find(e => e.dataset.v === foc) || p.querySelector('[autofocus]'))?.focus({ preventScroll: true });
  }
  /* ---------------- deux côtés : ce que j'ai ouvert, et l'inventaire. On clique, ou on glisse de l'un à l'autre */
  get l() { return this.mode === 'coffre' ? this.x.c : this.x.l; }
  faces() {
    const f = this.mode === 'fouille', b = this.b, S = b.p.sac, L = this.l, e = this.ech, k = el('div', 'pcorps faces'), cote = (z, n, l, max, places, a, plein) => { const s = el('section', 'zone'), u = el('div', 'grille' + (z === 'sac' && e !== null ? ' laisse' : '')); s.dataset.zone = z; s.append(titre(n, l.length, max)); l.forEach(([id, n], i) => { const t = this.tuile(id, n, { a, v: i, drag: z, vif: this.usage.pour(id, z === 'la' ? n : 0).vif }); if (z === 'la' && e === i) { t.classList.add('pris'); t.setAttribute('aria-pressed', true); } u.append(t); }); for (let i = l.length; i < places; i++) u.append(el('div', 'it vide')); s.append(u); k.append(s); return s; };
    const g = cote('la', f ? LIEUX[this.x.f.k][0] : 'Coffre', L, f ? 0 : 24, f ? Math.max(6, Math.ceil(L.length / 3) * 3) : 24, 'prendre'); cote('sac', 'Inventaire', S, b.places, b.places, 'laisser'); if (f) { const t = btn(L.length ? 'tout' : 'fermer', null, L.length ? 'Tout prendre' : 'Fermer', 'go2'); t.append(el('kbd', '', 'E')); t.setAttribute('autofocus', ''); g.append(t); } return k;
  }
  // combien il en rentre encore
  place(id) { const b = this.b, m = OBJ[id]?.seul ? 1 : b.max(id); return id.startsWith('livre:') ? 99 : (OBJ[id].seul ? 0 : b.p.sac.reduce((a, s) => a + (s[0] === id ? Math.max(0, m - s[1]) : 0), 0)) + Math.max(0, b.places - b.p.sac.length) * m; }
  demande(i = null) { this.ech = i ?? (this.l.length === 1 ? 0 : null); this.dire(this.ech === null ? 'Inventaire plein' : 'Inventaire plein. Remplacer quel objet ?', 0); }
  // ranger ce que je laisse, et lâcher l'arme si c'était elle
  poser(c) { const q = this.mode === 'fouille' && !OBJ[c[0]].seul ? this.l.find(a => a[0] === c[0]) : null; if (q) q[1] += c[1]; else this.l.push(c); if (this.b.p.arme === c[0] && !this.b.combien(c[0])) { this.b.p.arme = null; this.api.arme(); } }
  echange(i, j) {
    const b = this.b, S = b.p.sac, L = this.l, a = L[i], c = S[j]; this.ech = null; if (!a || !c) return; if (a[0] === c[0] && !a[0].startsWith('livre:')) { if (!b.prendre(L, i)) this.demande(i); return; }
    S.splice(j, 1); const n = S.length; b.prendre(L, i); if (S.length > n) S.splice(j, 0, S.pop()); this.poser(c); this.api.son('prend', a[0]);
  }
  nomme([id, n]) { return (id.startsWith('livre:') ? LIVRES[id.slice(6)].n : OBJ[id].n) + (n > 1 ? ` ×${n}` : ''); }
  // tenir un objet au bout de la souris
  sous(e) {
    const T = this.tire, q = document.elementFromPoint(e.clientX, e.clientY); if (q === this.p && (T.g === 'sac' || T.g === 'inv')) return [q, () => this.agir('sol', T.v)]; if (T.g === 'inv' || !q || !this.p.contains(q)) return null; if (T.g === 'mat') { const t = q.closest('[data-a=piece]'); return t && [t, () => { this.choix = T.v; this.agir('piece', t.dataset.v); }]; }
    const z = q.closest('.zone'); if (!z || z.dataset.zone === T.g) return null; const t = q.closest(T.g === 'la' ? '[data-a=laisser]' : '[data-a=prendre]'); if (T.g === 'la') { const [id, n] = this.l[+T.v] || []; if (!id) return null; return t && this.place(id) < n ? [t, () => this.agir('echange', T.v + ',' + t.dataset.v)] : [z, () => { this.ech = null; this.agir('prendre', T.v); }]; }
    return t ? [t, () => this.agir('echange', t.dataset.v + ',' + T.v)] : [z, () => { this.ech = null; this.agir('laisser', T.v); }];
  }
  glisser(e) {
    const T = this.tire; if (!T) return; if (!T.f) { if (Math.hypot(e.clientX - T.x, e.clientY - T.y) < 6) return; if (!T.t.isConnected) { this.tire = null; return; } const f = T.f = el('div', 'fantome ' + [...T.t.classList].filter(c => c.startsWith('f-')).join(' ')), s = T.t.querySelector('svg'); if (s) f.append(s.cloneNode(true)); { const [id, n] = T.g === 'mat' ? [T.v, 1] : (T.g === 'la' ? this.l : this.b.p.sac)[+T.v] || ['', 0]; f.append(el('span', '', id ? this.nomme([id, n]) : '')); } document.body.append(f); this.p.classList.add('glisse'); T.t.classList.add('part'); }
    T.f.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 10}px)`; const c = this.sous(e)?.[0] || null; if (c !== T.c) { T.c?.classList.remove('vise'); c?.classList.add('vise'); T.c = c; T.f.classList.toggle('sol', c === this.p); }
  }
  lacher(e) { const T = this.tire; if (!T) return; const c = T.f && e ? this.sous(e) : null; this.tire = null; if (!T.f) return; T.f.remove(); T.c?.classList.remove('vise'); T.t.classList.remove('part'); this.p.classList.remove('glisse'); this.sansClic = true; setTimeout(() => { this.sansClic = false; }, 30); c?.[1](); }
  jauge(v) { const j = el('i', 'jauge' + (v <= .15 ? ' bas' : '')); j.style.setProperty('--v', Math.round(v * 100) + '%'); return j; }
  grille(o) { const b = this.b, g = el('div', 'grille'); for (const [id, n] of b.p.sac) g.append(this.tuile(id, n, o)); for (let i = b.p.sac.length; i < b.places; i++) g.append(el('div', 'it vide')); return g; }

  /* ---------------- l'inventaire : à gauche ce qu'on a, à droite l'objet choisi */
  sac() {
    const b = this.b, p = b.p, k = el('div', 'pcorps'), g = el('section'), d = el('section', 'fiche'), E = Object.keys(EQUIP).filter(o => b.a(o)).map(o => ['@' + o, b.nom(o), o === 'grappin' && b.niv(o) === 1 ? ICONE.crochet : o === 'vol' && b.niv(o) < 3 ? ICONE.parachute : OUTILS[o][1], p.usure === false ? 1 : b.etat(o)]); if (p.baladeur) E.push(['@k7', 'Baladeur', OUTILS.k7[1], p.baladeur.pile]);
    const bon = id => id && (id[0] === '@' ? E.some(q => q[0] === id) : b.combien(id)); if (!bon(this.choix)) this.choix = p.sac[0]?.[0] || E[0]?.[0] || null; const id = this.choix;
    { const h = el('h3', '', 'Objets'); h.append(el('small', '', `${p.sac.length}/${b.places}`)); g.append(h, this.grille({ choix: true, drag: 'inv' })); } if (E.length) { g.append(el('h3', '', 'Équipement')); const r = el('div', 'surtoi'); for (const [v, n, i, e] of E) { const t = btn('choisir', v, null, 'it' + (id === v ? ' pris' : '')); t.innerHTML = ico(i); t.append(el('span', '', n), this.jauge(e)); r.append(t); } g.append(r); }
    if (id) this.fiche(d, id); else d.append(el('p', 'doux', 'Vide')); k.append(g, d); return k;
  }
  lig(n, v) { const l = el('div', 'lig'); l.append(el('span', '', n), this.jauge(v)); return l; }
  // le baladeur : les morceaux, et les cassettes où quelqu'un parle
  baladeur(d) {
    const p = this.b.p, e = p.baladeur, L = Object.keys(MORCEAUX).filter(k => k === 'dictee' || p.pris?.includes('k7' + k)), V = Object.keys(PAROLES).filter(k => p.k7?.includes(k)); d.append(el('h2', '', 'Baladeur'), cles([['T', 'musique']]), this.lig('Piles', e.pile)); if (this.b.combien('pile') && e.pile < .9) d.append(btn('pilek7', null, 'Changer les piles', 'go2'));
    const z = el('div', 'defile'), un = (k, n, s, on, neuf) => { const b = btn(MORCEAUX[k] ? 'morceau' : 'parole', k, null, 'choixl' + (neuf ? ' neuf' : '')); b.setAttribute('aria-pressed', on); b.append(el('strong', '', n)); if (s) b.append(el('span', '', s)); return b; }; if (V.length) { z.append(el('h4', '', 'Cassettes')); for (const k of V) z.append(un(k, PAROLES[k].n, PAROLES[k].ou, false, !p.ecoutees?.includes(k))); } z.append(el('h4', '', `Musique ${L.length}/${Object.keys(MORCEAUX).length}`)); for (const k of L) z.append(un(k, MORCEAUX[k], '', e.k7 === k)); d.append(z);
  }
  // une chose : son nom, à quoi elle sert, et un seul gros bouton
  fiche(d, id) {
    const b = this.b, use = b.p.usure !== false; if (id === '@k7') return this.baladeur(d); if (id[0] === '@') { const o = id.slice(1); d.append(el('h2', '', b.nom(o)), cles({ gaffe: [['Z', 'pousser la barque']], poulie: [['E', "en haut d'un pylône"]], jumelles: [['A', 'regarder'], ['Molette', 'zoom'], ['E', 'repère']], lampe: [['F', 'allumer']], grappin: [['Clic gauche', b.niv(o) === 1 ? 'garder, puis relâcher' : 'garder']], vol: [['Espace', "en l'air"]] }[o])); if (use) { for (const q of b.pieces(o)) d.append(this.lig(EQUIP[o].p[q].n, b.p.equip[o][q])); if (b.etat(o) < .4) d.append(el('p', 'alerte', 'À réparer à un établi')); } if (o === 'lampe' && b.combien('pile') && b.p.equip.lampe.pile < .95) d.append(btn('pile', null, 'Changer les piles', 'go2')); return; }
    const O = OBJ[id], n = b.combien(id), t = el('div', 'gros f-' + famille(id)); t.innerHTML = ico(O.i); d.append(t, el('h2', '', O.n + (n > 1 ? ` ×${n}` : '')), el('p', 'sert', this.usage.pour(id).t)); if (O.arme && use) d.append(this.lig('État', 1 - usureArme(b.p, id)));
    const a = this.action(id); if (a) d.append(btn('principale', id, a, 'go2')); if (SERT(id)) { const z = el('div', 'rang petits'); z.append(el('span', '', 'Raccourci')); this.api.barre.l.forEach((q, i) => { const u = btn('barre', i, String(i + 1)); u.setAttribute('aria-pressed', q === id); u.setAttribute('aria-label', `Raccourci ${i + 1}`); z.append(u); }); d.append(z); }
    { const z = el('div', 'rang jeter'); z.append(btn('jeter', 1, 'Poser', 'lien')); if (n > 1) z.append(btn('jeter', n, 'Tout poser', 'lien')); d.append(z); }
  }
  action(id) { const O = OBJ[id]; return O.arme ? (this.b.p.arme === id ? 'Ranger' : 'Équiper') : O.mange ? O.u : O.soin ? 'Se soigner' : id === 'torche' ? 'Allumer' : O.jet ? 'Lancer' : id === 'pile' && this.b.a('lampe') ? 'Recharger la lampe' : id === 'bois' ? 'Construire' : ''; }
  principale(id) { const O = OBJ[id]; this.choix = id; if (O?.arme) this.agir('arme'); else if (O?.mange || O?.soin) this.agir('user'); else if (id === 'torche' || id === 'pile') this.agir(id); else if (O?.jet) { this.fermer(); this.api.lancer(id); } else if (id === 'bois') { this.fermer(); this.api.construire(); } }

  /* ---------------- le journal : à gauche les missions, à droite les notes */
  eu(id) { if (id === '@baladeur') return !!this.b.p.baladeur; const p = this.b.p, N = NIVEAUX[id.slice(1)]; return id[0] !== '@' ? p.connus.includes(id) : id === '@sac' ? !!p.grand : N ? this.b.niv(N[0]) >= N[1] : id === '@radio' ? !p.manque || !!p.pris?.includes('radio') : id === '@lampe' ? this.b.a('lampe') : !!p.pris?.includes(id.slice(1)); }
  nomI(id) { const s = SPECIAUX[id], o = OBJ[id]; return id[0] === '@' ? [s?.[0] || id.slice(1), ICONE[s?.[1]] || ICONE.sac] : [o?.n || id, o?.i || ICONE.sac]; }
  ou(id) { const p = this.b.p, N = { '@grappin': 23, '@grappin3': 29, '@para1': 30, '@para2': 31, '@vol': 24, '@bobine': 25, '@batterie': 25, '@tube': 25, katana: 27, arc: 28 }[id]; if (N && !p.mots?.includes(N) && !this.eu(id)) return "Quelqu'un en parle dans une note."; if (id[0] === '@') return SPECIAUX[id]?.[2] || ''; const s = SPECIAUX[id], q = ouChercher(id); return [s || (q.l.length ? `Dans ${et(q.l)}.` : ''), q.f ? 'Se fabrique à un établi.' : ''].filter(Boolean).join(' '); }
  carnet() {
    const p = this.b.p, M = this.api.notes, J = this.api.journal, { i, h } = J.etat(), q = J.suivi(), k = el('div', 'pcorps'), g = el('section'), d = el('section', 'fiche'), plie = (nom, n, cle, c) => { const z = el('details', 'deja'), s = el('summary', '', nom); s.append(el('small', '', n)); z.open = !!this[cle]; z.addEventListener('toggle', () => { this[cle] = z.open; }); z.append(s, c); return z; };
    const etapes = l => { const u = el('div', 'etps'); for (const s of l) { const la = !s.fait && s.id === q?.id, b = s.fait ? el('div', 'etp fait') : btn('suivre', s.id, null, 'etp' + (la ? ' la' : '')); b.append(el('strong', '', s.t)); if (la) { if (s.pq) b.append(el('em', '', s.pq)); if (s.ou) b.append(el('span', '', s.ou)); } u.append(b); } return u; };
    { const u = J.but(), z = el('div', 'but'); z.append(el('strong', '', u.n)); if (u.k === 'tour' && J.sait()) { const l = el('ul'); for (const [k, n, o] of PIECES_T) { const pose = p.posees?.includes(k), eu = p.pris?.includes(k), t = el('li', pose ? 'pose' : eu ? 'eu' : ''); t.append(el('i'), document.createTextNode(n)); if (!pose && !eu) t.append(el('span', '', o)); l.append(t); } z.append(l); } g.append(z); }
    if (h) g.append(titre(h.n, i + 1, CHAPITRES.length), etapes(h.e)); else g.append(el('h2', '', 'Histoire terminée'));
    for (const a of J.alertes()) g.append(el('p', 'alerte', a)); if (h?.o.length) { g.append(el('h3', '', 'À trouver'), this.vitrine(h.o)); if (this.quoi) g.append(el('p', 'dit', this.eu(this.quoi) && this.quoi[0] === '@' ? 'Trouvé' : this.ou(this.quoi))); }
    { const l = J.temps(); if (l.length) { if (l.some(s => s.id === q?.id)) this.tempsO = true; g.append(plie('Missions secondaires', l.length, 'tempsO', etapes(l))); } }
    { const s = J.sorties(); if (s.length) { const u = el('ul', 'sorties'); for (const o of s) { const t = el('li', o.ok ? 'ok' : ''); t.append(el('strong', '', o.n), el('span', '', o.r)); u.append(t); } g.append(plie('Sorties', s.length, 'sortiesO', u)); } const Q = J.questions(), n = Q.ouvertes.length + Q.sues.length; if (n) { const u = el('ul', 'quest'); for (const t of Q.ouvertes) u.append(el('li', '', t)); for (const [a, b] of Q.sues) { const t = el('li', 'su', a); t.append(el('span', '', b)); u.append(t); } g.append(plie('Questions', n, 'questO', u)); } }
    // à droite : la note choisie, sinon celle dont parle la mission, sinon la dernière
    const n = p.mots.length, c = this.note ?? (q?.n !== undefined && p.mots.includes(q.n) ? q.n : n ? p.mots[n - 1] : null), lieu = x => NOTES[x][1] !== NOTES[x][0] ? NOTES[x][1] : ''; d.append(titre('Notes', n, M.length)); if (c !== null) { const f = el('div', 'papier'); f.append(el('p', '', M[c].texte)); d.append(f); }
    const parle = h ? h.e.map(s => s.n).filter((x, i, l) => x !== undefined && p.mots.includes(x) && l.indexOf(x) === i) : [], z = el('div', 'defile'), l = [...parle, ...[...p.mots].reverse().filter(x => !parle.includes(x))]; if (l.length > 1) for (const x of l) { const b = btn('note', x, null, 'choixl' + (parle.includes(x) ? ' neuf' : '')); b.setAttribute('aria-pressed', c === x); b.append(el('strong', '', NOTES[x][0])); if (lieu(x)) b.append(el('span', '', lieu(x))); z.append(b); } d.append(z);
    if (p.livres.length) { d.append(el('h3', '', 'Livres')); const r = el('div', 'rang'); for (const l of p.livres) r.append(btn('lire', l, LIVRES[l].n)); d.append(r); } { const u = el('h3', '', 'Lieux'); u.append(el('small', '', `${p.lieux.length}/${this.api.nbLieux}`)); d.append(u); } k.append(g, d); return k;
  }
  vitrine(l) { const g = el('div', 'puces'); for (const id of l) { const [n, i] = this.nomI(id), t = btn('quoi', id, null, 'puce' + (this.eu(id) ? ' eu' : '') + (this.quoi === id ? ' pris' : '')); t.innerHTML = ico(i); t.append(el('span', '', n)); g.append(t); } return g; }

  /* ---------------- l'établi : réparer, ou fabriquer */
  etabli() {
    const b = this.b, k = el('div', 'pcorps'), g = el('section'), d = el('section'), E = Object.keys(EQUIP).filter(o => b.a(o)), rep = this.onglet === 'reparer', reste = id => b.combien(id) - this.pose.filter(x => x === id).length, gr = el('div', 'grille'); g.append(titre('Inventaire', b.p.sac.length, b.places));
    for (const [id, n] of b.p.sac) { const q = rep ? n : Math.min(n, reste(id)), t = this.tuile(id, q, { a: rep ? 'choisir' : 'mettre', choix: rep, drag: rep ? 'mat' : '' }); if (!rep && reste(id) < 1) t.disabled = true; if (rep && OBJ[id].outil) t.classList.add('fade'); gr.append(t); } for (let i = b.p.sac.length; i < b.places; i++) gr.append(el('div', 'it vide')); g.append(gr);
    if (rep) { if (!this.obj || !b.a(this.obj)) this.obj = E.slice().sort((x, y) => b.etat(x) - b.etat(y))[0]; const o = this.obj; if (E.length > 1) { const u = el('div', 'rang choixo'); for (const x of E) { const t = btn('objet', x, b.nom(x)); t.setAttribute('aria-pressed', x === o); u.append(t); } d.append(u); } const des = o === 'grappin' && b.niv(o) === 1 ? 'crochet' : o === 'vol' && b.niv(o) < 3 ? 'para' : o, pos = FICHE[des], f = el('div', 'papier fiche2'), z = el('div', 'plan'); z.innerHTML = feuille(des, Object.values(pos).map(([x, y, a, c]) => `<path class="fl" d="M${x} ${y > 190 ? y - 26 : y + 26}L${a} ${c}"/><circle class="fl" cx="${a}" cy="${c}" r="3"/>`).join('')); for (const q of b.pieces(o)) { const v = b.p.equip[o][q], t = btn('piece', q, null, 'piece' + (v <= .15 ? ' bas' : '') + (b.sait(o) && this.choix && OBJ[this.choix]?.t[q] !== undefined ? ' va' : '')); t.style.left = pos[q][0] / 5.6 + '%'; t.style.top = pos[q][1] / 3.8 + '%'; t.append(el('span', '', EQUIP[o].p[q].n), this.jauge(v)); z.append(t); } f.append(z); d.append(f); }
    else { const e = this.pose.length ? b.essai(this.pose) : '', z = el('div', 'poses'); for (let i = 0; i < 3; i++) { const id = this.pose[i], t = btn('oter', i, null, 'pose' + (id ? '' : ' libre')); if (id) { t.innerHTML = ico(OBJ[id].i); t.append(el('span', '', OBJ[id].n)); } else { t.disabled = true; t.setAttribute('aria-label', 'Vide'); } z.append(t); } const f = el('div', 'papier'), u = btn('assembler', null, 'Fabriquer', 'go2'); u.disabled = e !== 'ok'; f.append(z, el('p', 'verdict ' + e, { debut: 'Il manque quelque chose', non: 'Incompatible' }[e] || ''), u); d.append(f); const R = b.recettes, lu = ['noeuds', 'dehors', 'couture'].filter(q => b.p.livres.includes(q)); if (R.length) { d.append(el('h3', '', 'Recettes')); const l = el('div', 'sais'); for (const q of R) { const c = {}; for (const i of q.de) c[i] = (c[i] || 0) + 1; const ok = Object.keys(c).every(i => b.combien(i) >= c[i]), t = btn('refaire', b.p.recettes.indexOf([...q.de].sort().join()), null, 'choixl'); t.append(el('strong', '', donne(q.f)[0] + (q.n ? ` ×${q.n}` : '')), el('span', '', Object.keys(c).map(i => (c[i] > 1 ? c[i] + ' ' : '') + OBJ[i].n.toLowerCase()).join(', '))); t.disabled = !ok; l.append(t); } d.append(l); } if (lu.length) { d.append(el('h3', '', 'Croquis')); const y = el('div', 'papier croquis'); for (const q of lu) { const w = el('div'); w.innerHTML = feuille(LIVRES[q].s); w.append(el('p', '', LIVRES[q].x[0])); y.append(w); } d.append(y); } }
    k.append(g, d); return k;
  }
  agir(a, v) {
    const b = this.b, S = this.api.son; this.mot = ''; this.bon = false;
    switch (a) {
      case 'fermer': if (this.mode === 'livre' && this.retour) { [this.mode, this.x] = this.retour; this.retour = null; S('papier'); break; } return this.fermer();
      case 'vue': this.vue = v; this.choix = null; this.quoi = null; this.note = null; S('papier'); break;
      case 'prendre': { const L = this.l, i = +v, a = L[i]; if (!a) break; if (this.ech === i) { this.ech = null; S('clic'); break; } this.ech = null; if (!this.place(a[0])) { this.demande(i); S('clic'); this.vaSac = true; break; } S('prend'); if (!b.prendre(L, i)) { this.demande(i); this.vaSac = true; } break; }
      case 'laisser': { const j = +v; if (this.ech !== null) { this.echange(this.ech, j); break; } if (!b.p.sac[j]) break; if (this.mode === 'coffre' && this.l.length >= 24) { this.dire('Coffre plein', 0); break; } this.poser(b.p.sac.splice(j, 1)[0]); S('prend'); break; }
      case 'echange': this.echange(...v.split(',').map(Number)); break;
      case 'tout': return this.toutPrendre();
      case 'principale': return this.principale(v);
      case 'quoi': this.quoi = this.quoi === v ? null : v; S('clic'); break;
      case 'barre': this.api.barre.mettre(this.choix, +v); S('clic'); break;
      case 'choisir': this.choix = this.choix === v && this.mode !== 'menu' ? null : v; S('clic'); break;
      case 'suivre': b.p.suivi = b.p.suivi === v ? null : v; this.api.journal.t = 0; S('clic'); break;
      case 'note': this.note = +v; this.vue = 'carnet'; S('papier'); break;
      case 'batir': this.fermer(); this.api.construire(v); return;
      case 'morceau': this.api.musique(v); break; case 'parole': this.api.parole(v); this.agir('fermer'); return; case 'pilek7': b.enlever('pile'); b.p.baladeur.pile = 1; S('repare'); break;
      case 'lire': this.retour = [this.mode, this.x]; this.mode = 'livre'; this.x = v; S('papier'); break;
      case 'arme': b.p.arme = b.p.arme === this.choix ? null : this.choix; this.api.arme(); S('prend'); break;
      case 'user': { const r = this.api.consommer(this.choix); this.dire(r.m, r.ok); if (!r.ok) S('rate'); if (!b.combien(this.choix)) this.choix = null; break; }
      case 'sol': { const s = b.p.sac[+v]; if (!s) break; const [id, n] = s; b.p.sac.splice(+v, 1); if (b.p.arme === id && !b.combien(id)) { b.p.arme = null; this.api.arme(); } this.api.poser?.(id, n); S('jette'); if (!b.combien(this.choix)) this.choix = null; if (this.ech !== null) this.ech = null; break; }
      case 'jeter': { const n = Math.min(+v || 1, b.combien(this.choix)); if (b.p.arme === this.choix && b.combien(this.choix) <= n) { b.p.arme = null; this.api.arme(); } b.enlever(this.choix, n); this.api.poser?.(this.choix, n); S('jette'); } if (!b.combien(this.choix)) this.choix = null; break;
      case 'torche': b.enlever('torche'); this.api.torche(); return this.fermer();
      case 'pile': b.enlever('pile'); b.p.equip.lampe.pile = 1; S('repare'); if (this.choix !== '@lampe' && !b.combien('pile')) this.choix = null; break;
      case 'onglet': this.onglet = v; this.pose = []; this.choix = null; S('clic'); break;
      case 'objet': this.obj = v; S('clic'); break;
      case 'piece': if (!this.choix) { this.dire(`${EQUIP[this.obj].p[v].n} : ${PISTE[v]}`); break; } { const r = b.tenter(this.obj, v, this.choix); this.dire(r.m, r.ok); S(r.ok ? 'repare' : 'rate'); if (!b.combien(this.choix)) this.choix = null; break; }
      case 'mettre': if (this.pose.length < 3) { this.pose.push(v); S('clic'); } else this.dire('3 objets maximum', 0); break;
      case 'oter': this.pose.splice(+v, 1); S('clic'); break;
      case 'refaire': { const l = b.p.recettes[+v].split(','); this.pose = l; this.assembler(); break; }
      case 'assembler': this.assembler(); break;
    }
    this.api.garde(); this.dessiner(); if (this.vaSac) { this.vaSac = false; this.p.querySelector('[data-a=laisser]')?.focus({ preventScroll: true }); }
  }
  assembler() { const b = this.b, l = [...this.pose], r = b.assembler(l); this.dire(r.ok ? `+${r.n || 1} ${donne(r.f)[0]}` : r.m, r.ok || 0); this.api.son(r.ok ? 'repare' : 'rate'); if (r.ok) { b.retenir(l); if (r.f[0] === '+') this.api.monte?.(); } if (r.ok || r.m.includes('plein')) this.pose = []; }
  toutPrendre() { const l = this.x.l, premier = l[0]?.[0]; let plein = false; for (let i = l.length - 1; i >= 0; i--) if (!this.b.prendre(l, i)) plein = true; this.api.son('prend', premier); this.api.garde(); if (plein) { this.demande(); this.dessiner(); if (this.ech !== null) this.p.querySelector('[data-a=laisser]')?.focus({ preventScroll: true }); } else this.fermer(); }
  // clavier et manette : passer d'un bouton à l'autre
  bouger(dx, dy) { const l = [...this.p.querySelectorAll('button:not(:disabled)')], a = document.activeElement, r0 = l.includes(a) ? a.getBoundingClientRect() : null; if (!r0) { l[0]?.focus(); return; } const c = r => [r.left + r.width / 2, r.top + r.height / 2], [x, y] = c(r0); let best = null, bs = 1e9; for (const e of l) { if (e === a) continue; const [X, Y] = c(e.getBoundingClientRect()), u = (X - x) * dx + (Y - y) * dy, v = Math.abs((X - x) * dy) + Math.abs((Y - y) * dx); if (u < 6) continue; const s = u + v * 2.2; if (s < bs) { bs = s; best = e; } } best?.focus(); }
}

// la barre du chantier : des icônes rangées par usage, puis le nom et le prix de celle qu'on tient
export const RANGS = [['plancher', 'mur', 'porte', 'escalier', 'toit', 'barriere'], ['feu', 'couchage', 'coffre', 'atelier', 'bac'], ['planche', 'echelle', 'tyro']];
export function barre(e, k, besace, l, mot = '') {
  const a = i => Object.entries(PIECES[ORDRE[i]].c).every(([id, n]) => besace.combien(id) >= n), R = el('div', 'rangs');
  for (const r of RANGS) { const g = el('div', 'rg'); for (const n of r) { const i = ORDRE.indexOf(n); if (l && !l.includes(i)) continue; const d = el('div', 'pc' + (i === k ? ' la' : '') + (a(i) ? '' : ' non')); d.innerHTML = ico(PIECES[n].i); g.append(d); } if (g.childElementCount) R.append(g); }
  const P = PIECES[ORDRE[k]], F = el('div', 'choisi'), c = el('span', 'prix'); F.append(el('strong', '', P.n)); for (const id in P.c) { const n = besace.combien(id), q = el('span', n < P.c[id] ? 'non' : ''); q.innerHTML = ico(OBJ[id].i); q.append(`${Math.min(n, P.c[id])}/${P.c[id]} ${OBJ[id].n.toLowerCase().replace('morceau de ', '')}`); c.append(q); } F.append(c);
  const T = el('div', 'touches2'); for (const [t, x] of mot ? [['Clic', mot], ['Clic droit', 'annuler']] : [['Molette', 'choisir'], ['Clic', 'poser'], ['R', 'tourner'], ['Clic droit', 'démonter'], ['B', 'finir']]) { const q = el('span'); q.append(el('kbd', '', t), ' ' + x); T.append(q); } e.replaceChildren(F, R, T);
}
