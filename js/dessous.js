// Le dessous : les caves, les galeries, la clairière sous la ville. Et ce qu'on y entend.
import * as THREE from 'three';
import { objet, al } from './meubles.js';

const Y = -5.2, HT = 2.6, P = 2; // sol des caves, hauteur sous plafond, côté d'une case
// # plein   . vide   E échelle   c caisse   k cartons   a armoire   e étagère   t casier   b casier à vin   m table de morgue   w porte à claire-voie
// n mot   z quelqu'un   L lampe de secours   o pilier   r gravats   u bureau   f fût   g établi abandonné   q plafond tombé, on passe dessous accroupi   x, y, v : ce qu'on y trouve
export const CAVES = {
  R: { nom: 'La cave du réveil', t: [-309.5, .16, 382], sz: -1, s: 'CAVES', vite: 1, m: [
    '############',
    '#E..#ccb#ka#',
    '###q#..x#..#',
    '#k....w....#',
    '#a....###w##',
    '####.....zk#',
    '#t..w.##...#',
    '#n..#.##b.c#',
    '############'] },
  H: { nom: 'La morgue', t: [-199.5, .16, 364.5], sz: -1, s: 'MORGUE', vite: 1.1, m: [
    '##############',
    '#E..........L#',
    '#.####ww####.#',
    '#.#tt#..#mm#.#',
    '#.#..w..w..#.#',
    '#.#ta#..#mz#.#',
    '#.####..####.#',
    '#....zo.o....#',
    '####.....#ee##',
    '##e..x...w.n.#',
    '#aa......#..k#',
    '##############'] },
  S: { nom: 'La réserve du supermarché', t: [-368, .16, 192.5], sz: -1, s: 'RÉSERVE', vite: 1, m: [
    '#############',
    '#E..c.c.c..k#',
    '#...........#',
    '#cc#...#.ccc#',
    '#c.##.##...z#',
    '#....z.w..ee#',
    '#kk..x..#.n.#',
    '#############'] },
  G: { nom: 'Les caves du Grand Hôtel', t: [-127, .16, 71.5], sz: -1, s: 'CAVE À VIN', vite: 1, m: [
    '###############',
    '#E....w..b.b..#',
    '####..#..b.b..#',
    '#..w..#..b.b.z#',
    '#ka#..#..b.b..#',
    '####..#...x...#',
    '#......##w#####',
    '#.o.o......c.c#',
    '#....z......n.#',
    '#.o.o....t..c.#',
    '###############'] },
  // sous la centrale, puis la galerie des câbles, jusqu'à la station
  P: { nom: 'Les galeries', t: [219, .16, -218.5], sz: -1, s: 'GALERIE TECHNIQUE', vite: 2.6, gal: 48, m: [
    '##############################################################################',
    '#######..c...#########....z....#########################.ff..c.###############',
    '#######....z.#########r#######.#########################.......###############',
    '................L......#######........L.......z.....r......o...###############',
    '#######......#################.############.############......k###############',
    '#######ff...t#################r############.############.z....k###############',
    '##########.###################q############.################q#################',
    '##########q........p##########........#####...........E..........L....########',
    '##########.####..z..##############.z..#########.##########w#####w####.########',
    '##########.####t..cc####...a######k.ct#########.########e....#....k#.....n.e##',
    '########.....e##########...c###################.########.....#...z.#.......t##',
    '########......##########.######################.########ck..a#tt..c#..o..o..##',
    '########..z.........r........L...z...................###############.......z##',
    '########cc..t.#########################.##########......e###########..o..o..##',
    '####################################......y#######......t###########...z....##',
    '####################################....z..#######...z...###########uu..x.gg##',
    '####################################ck...et#######ff.k..c#####################',
    '##############################################################################',
    '##############################################################################'] } };
// la clairière : une grande salle ronde, à côté du tunnel
export const CLAIR = { x: 104, z: 60, r: 12.5, y: -9, h: 6.2 };
export const PASSAGE = { z: -210.5, x0: 98.1, x1: 109.9, y0: -8.1 }; // l'escalier entre la station et la galerie

// les mots du dessous. [cave, case, texte] ; C : le tunnel, juste avant la clairière
export const MOTS_DESSOUS = [
  ['R', 'n', ""],
  ['H', 'n', ""],
  ['S', 'n', ""],
  ['G', 'n', ""],
  ['P', 'n', ""],
  ['P', 'p', ""],
  ['C', '', ""] ];

export function batirDessous({ B, T, C, hasard, cables, zones, fouilles, lampes, lieux, notes, enseignes, H }) {
  const R = hasard(6161), entre = (a, b) => a + (b - a) * R(), D = H.dessous = { trappes: [], gens: [], places: {}, clair: CLAIR, eaux: [] };
  const mur = { c: [.30, .29, .26], int: 1.05, mousse: .04, g: 140, cl: 1 }, brique = { t: 3, c: [.25, .155, .115], int: 1.05, mousse: .03, g: 60, cl: 1 }, sol = { c: [.19, .18, .16], int: 1.05, mousse: .08, g: 90, cl: 1, gros: true }, bois = { t: 9, c: [.20, .13, .075], int: 1.06, cl: 2, mousse: .05, g: 12 }, fer = { t: T.METAL, c: [.16, .15, .13], int: 1.06, cl: 2, mousse: .05, g: 9 };
  for (const id in CAVES) {
    const K = CAVES[id], m = K.m, nl = m.length, nc = Math.max(...m.map(l => l.length)), at = (i, j) => m[j]?.[i] ?? '#', vide = (i, j) => { const c = at(i, j); return c !== '#' && c !== ' '; };
    let ei = 0, ej = 0; m.forEach((l, j) => { const i = l.indexOf('E'); if (i >= 0) { ei = i; ej = j; } }); const X = i => K.t[0] + (i - ei) * P, Z = j => K.t[2] + K.sz * (j - ej) * P, x0 = X(0) - P / 2, x1 = X(nc - 1) + P / 2, z0 = Math.min(Z(0), Z(nl - 1)) - P / 2, z1 = Math.max(Z(0), Z(nl - 1)) + P / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    // sol et plafond d'un seul tenant, puis les murs là où le vide touche le plein
    B(cx, Y - .25, cz, x1 - x0, .5, z1 - z0, sol); B(cx, Y + HT + .2, cz, x1 - x0, .4, z1 - z0, { ...mur, gros: true });
    const E = .3, M = (i, j) => (K.gal ? (i + j) % 9 < 5 : id === 'G' || id === 'R') ? brique : mur; for (let j = 0; j <= nl; j++) for (const s of [0, 1]) { let a = -1; for (let i = 0; i <= nc; i++) { const o = i < nc && (s ? vide(i, j) && !vide(i, j - 1) : !vide(i, j) && vide(i, j - 1)); if (o && a < 0) a = i; if (!o && a >= 0) { const zb = Z(j) - K.sz * P / 2, d = s ? -K.sz : K.sz, l = (i - a) * P; B((X(a) + X(i - 1)) / 2, Y + HT / 2, zb + d * E / 2, l + E, HT, E, { ...M(a, j), g: 60 + (a * 7 + j * 13) % 40 }); a = -1; } } }
    for (let i = 0; i <= nc; i++) for (const s of [0, 1]) { let a = -1; for (let j = 0; j <= nl; j++) { const o = j < nl && (s ? vide(i, j) && !vide(i - 1, j) : !vide(i, j) && vide(i - 1, j)); if (o && a < 0) a = j; if (!o && a >= 0) { if (!(K.gal && i === 0)) { const xb = X(i) - P / 2, d = s ? -1 : 1, l = (j - a) * P; B(xb + d * E / 2, Y + HT / 2, (Z(a) + Z(j - 1)) / 2, E, HT, l, { ...M(i, a), g: 60 + (i * 7 + a * 13) % 40 }); } a = -1; } } }
    // des tuyaux et des câbles au plafond, dans les longues lignes droites
    for (let j = 0; j < nl; j++) for (let i = 0; i < nc; i++) if (vide(i, j) && !vide(i - 1, j)) { let n = i; while (vide(n, j)) n++; if (n - i >= 5) { const l = (n - i) * P - .1, xm = (X(i) + X(n - 1)) / 2, s = !vide(i + 2, j - 1) ? -1 : 1; B(xm, Y + HT - .22, Z(j) + K.sz * s * .74, l, .13, .13, { ...fer, c: C.rouille, solide: false }); B(xm, Y + HT - .42, Z(j) + K.sz * s * .82, l, .07, .07, { ...fer, solide: false }); if (K.gal) for (let q = 0; q < 3; q++) B(xm, Y + 1.5 + q * .13, Z(j) + K.sz * s * .90, l, .035, .05, { t: 9.15, c: [.03, .03, .03], int: 1.05, solide: false, cl: 2, g: 5 }); } }
    D.places[id] = {}; const mots = K.mots || [];
    m.forEach((l, j) => [...l].forEach((c, i) => { if ('#. '.includes(c)) return; const x = X(i), z = Z(j), v = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => [a, b, vide(i + a, j + b)]), dos = v.find(q => !q[2]) || v[0], bx = dos[0], bz = dos[1] * K.sz, ry = Math.atan2(-bx, -bz), amb = .06, e = al(x, z, 3);
      const contre = (nom, dp, o = {}) => objet(nom, x + bx * (P / 2 - .06 - dp / 2), Y, z + bz * (P / 2 - .06 - dp / 2), ry, { amb, sale: .75, ...o }), bloc = (w, h, d, dp) => B(x + bx * (P / 2 - .06 - dp / 2), Y + h / 2, z + bz * (P / 2 - .06 - dp / 2), Math.abs(bx) ? d : w, h, Math.abs(bx) ? w : d, { ...bois, cache: true }), fo = (k, h, o = {}) => fouilles.push({ k, x: x + bx * .35, y: Y + h, z: z + bz * .35, cave: 1, ...o });
      if (c === 'E') { for (const s of [-.24, .24]) B(x + s, Y + 2.0, z - K.sz * -.0 + (P / 2 - .22) * (vide(i, j - 1) ? K.sz : -K.sz), .05, 4.6, .05, { ...fer, c: C.rouille, solide: false }); for (let q = .3; q < 4.2; q += .34) B(x, Y + q, z + (P / 2 - .22) * (vide(i, j - 1) ? K.sz : -K.sz), .48, .035, .035, { ...fer, c: C.rouille, solide: false }); const f = v.find(q => q[2]); D.trappes.push({ id, nom: K.nom, h: K.t, b: [x, Y, z], cap: Math.atan2(-f[0], -f[1] * K.sz), gal: !!K.gal }); lampes.push([x, Y + 2.4, z, 1, .30]); }
      else if (c === 'c') { const q = 1 + Math.floor(e * 3); q === 2 ? objet('caisse2', x + bx * (P / 2 - .36), Y, z + bz * (P / 2 - .36), ry + Math.PI / 2, { s: 1.05, amb, sale: .6 }) : contre('caisse' + q, .7, { w: 1.15, sale: .6 }); bloc(1.15, .55, .7, .7); fo('caisse', .5); }
      else if (c === 'k') { contre('carton', .6, { w: .6 }); objet('carton', x + bx * .55 + bz * .62, Y, z + bz * .55 - bx * .62, ry + .4, { w: .52, amb, sale: .7 }); if (e > .4) objet('carton', x + bx * .62, Y + .42, z + bz * .62, ry - .2, { w: .48, amb, sale: .7 }); bloc(1.2, .5, .7, .7); fo('cartons', .4); }
      else if (c === 'a') { e > .5 ? contre('armoire1', .55, { h: 1.95 }) : contre('armoire2', .62, { w: 1.30, h: 1.52, d: .62 }); bloc(1.1, 1.95, .55, .55); fo('armoire', 1); }
      else if (c === 'e') { contre('etagere' + (1 + Math.floor(e * 3)), .4, { h: 1.95 }); bloc(1.0, 1.95, .42, .42); fo('etagere', 1); }
      else if (c === 't') { for (const s of [-.32, .32]) { const u = x + bx * .72 + bz * s, w = z + bz * .72 - bx * s; B(u, Y + .92, w, bx ? .44 : .60, 1.84, bx ? .60 : .44, { ...fer, c: s < 0 ? [.17, .22, .20] : [.20, .24, .21], g: 30 + e * 40 }); B(u - bx * .225, Y + 1.5, w - bz * .225, bx ? .01 : .34, .02, bx ? .34 : .01, { ...fer, c: [.03, .03, .03], solide: false }); B(u - bx * .235, Y + 1.0, w - bz * .235, .03, .12, .03, { ...fer, c: C.acier, solide: false }); } fo('casier', 1); }
      else if (c === 'b') { for (let q = 0; q < 4; q++) B(x, Y + .12 + q * .52, z, .42, .05, 1.94, { ...bois, c: [.17, .105, .06] }); for (const s of [-.94, 0, .94]) B(x, Y + .92, z + s, .42, 1.84, .05, { ...bois, c: [.17, .105, .06] }); for (let q = 0; q < 3; q++) for (let k = 0; k < 5; k++) if (al(x + q, z + k, 7) > .45) (H.flacons ??= []).push({ x: x + (al(k, x, q) - .5) * .12, y: Y + .15 + q * .52, z: z - .75 + k * .37, k: k % 4 === 3 ? 1 : 0, s: 1.1, amb: .12, sol: 0 }); if (e > .5) fouilles.push({ k: 'caisse', x, y: Y + .7, z, cave: 1 }); }
      else if (c === 'm') { B(x, Y + .82, z, .78, .06, 1.95, { ...fer, c: C.acier }); for (const s of [-1, 1]) for (const u of [-1, 1]) B(x + s * .32, Y + .4, z + u * .8, .05, .8, .05, { ...fer, c: C.acier, solide: false }); B(x, Y + .90, z, .72, .10, 1.8, { t: 9.05, c: [.50, .50, .46], int: 1.06, cl: 2, g: 7, solide: false }); }
      else if (c === 'w') { const h = !vide(i - 1, j); for (const s of [-1, 1]) B(x + (h ? s * .94 : 0), Y + HT / 2, z + (h ? 0 : s * .94), h ? .12 : .14, HT, h ? .14 : .12, bois); B(x, Y + HT - .15, z, h ? 2 : .14, .3, h ? .14 : 2, bois); const a = e > .5 ? 1.15 : -1.2, X0 = x - (h ? .86 : 0), Z0 = z - (h ? 0 : .86), an = h ? a : a + Math.PI / 2; for (let q = 0; q < 5; q++) { const u = .12 + q * .19; B(X0 + Math.cos(an) * u, Y + 1.05, Z0 - Math.sin(an) * u, .11, 1.95, .03, { ...bois, ry: an, solide: false, g: 20 + q }); } for (const q of [.4, 1.6]) B(X0 + Math.cos(an) * .5, Y + q, Z0 - Math.sin(an) * .5, .95, .1, .05, { ...bois, ry: an, solide: false }); }
      else if (c === 'L') { lampes.push([x, Y + 2.1, z]); B(x, Y + HT - .06, z, .7, .06, .12, { t: 10, c: [.75, .9, .7], solide: false, cl: 2 }); }
      else if (c === 'q') { const h = !vide(i - 1, j), w = (a, b) => h ? [a, b] : [b, a], dal = { ...mur, mousse: .25 }; { const [sx, sz] = w(2, 1.3); B(x, Y + 1.30 + (HT - 1.30) / 2, z, sx, HT - 1.30, sz, { cache: true }); } { const [sx, sz] = w(1.98, 1.15); B(x, Y + 1.47, z, sx, .24, sz, { ...dal, g: 41, solide: false, ...(h ? { rx: .05 } : { rz: .05 }) }); B(x, Y + 1.86, z, sx * .97, .22, sz * .9, { ...dal, g: 47, solide: false, ...(h ? { rx: -.16, rz: .03 } : { rz: -.16, rx: .03 }) }); } for (let n = 0; n < 12; n++) { const [ox, oz] = w(-.85 + (n % 6) * .34, (n < 6 ? -1 : 1) * (.18 + al(n, x, z) * .22)); B(x + ox, Y + 2.12 + al(x, n, z) * .36, z + oz, .3 + al(n, z, x) * .24, .22 + al(z, n, x) * .22, .3 + al(n, 3, x) * .2, { c: C.gris, int: 1.05, ry: al(n, x, 5) * 3, rx: al(n, z, 5) - .5, cl: 2, g: 10 + n, solide: false }); } for (let n = 0; n < 5; n++) { const [ox, oz] = w(-.8 + n * .4, .55 * (n % 2 ? 1 : -1)); B(x + ox, Y + 1.42 + al(n, x, 8) * .25, z + oz, h ? .018 : .5, .018, h ? .5 : .018, { ...fer, c: C.rouille, rx: h ? al(n, z, 8) * .7 - .3 : 0, rz: h ? 0 : al(n, z, 8) * .7 - .3, solide: false, g: n }); } for (const s of [-1, 1]) { const [ox, oz] = w(s * .78, .35 * s); B(x + ox, Y + .11, z + oz, .34, .22, .30, { c: C.gris, int: 1.05, ry: s, cl: 2, g: 30, solide: false }); } }
      else if (c === 'o') B(x, Y + HT / 2, z, .5, HT, .5, mur);
      else if (c === 'r') { for (let q = 0; q < 9; q++) B(x + entre(-.8, .8), Y + entre(.05, .5), z + entre(-.8, .8), entre(.25, .8), entre(.15, .5), entre(.25, .7), { c: C.gris, int: 1.05, ry: entre(0, 3), rx: entre(-.4, .4), cl: 2, g: q, mousse: .2, solide: false }); B(x, Y + .3, z, 1.5, .6, 1.5, { cache: true }); }
      else if (c === 'u') { contre('bureau', .7, { w: 1.3 }); bloc(1.3, .75, .7, .7); fo('bureau', .7); }
      else if (c === 'f') { objet('fut' + (1 + Math.floor(e * 3)), x, Y, z, e * 6, { h: .9, amb, sale: .5 }); B(x, Y + .45, z, .58, .9, .58, { cache: true }); }
      else if (c === 'g') { contre('table1', .8, { w: 1.7, h: .85 }); bloc(1.7, .85, .8, .8); fo('comptoir', .8); }
      else if (c === 'z') D.gens.push([x, Y, z, 0]);
      else D.places[id][c] = [x, Y, z]; }));
    zones.push({ x: cx, z: cz, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0: Y - .8, y1: Y + HT + .4, amb: .035, noir: true, echo: K.gal ? .75 : .5, propre: 1, voix: 'cave' }); if (K.gal) { const u = X(K.gal) - P / 2; zones[zones.length - 1].x = (u + x1) / 2; zones[zones.length - 1].hx = (x1 - u) / 2; zones.push({ ...zones[zones.length - 1], x: (x0 + u) / 2, hx: (u - x0) / 2, voix: 'galerie' }); } lieux.push({ nom: K.nom, x: K.gal ? 170 : K.t[0] + 3, z: K.gal ? -212 : K.t[2] + K.sz * 3, r: K.gal ? 22 : 9, y1: -3 });
    // la trappe, sur le trottoir : un cadre de béton et deux battants de tôle
    const [hx, hy, hz] = K.t; for (const s of [-1, 1]) { B(hx + s * .78, hy + .09, hz, .16, .22, 1.72, { c: [.40, .39, .35], mousse: .45, g: 20 }); B(hx, hy + .09, hz + s * .78, 1.40, .22, .16, { c: [.40, .39, .35], mousse: .45, g: 25 }); } enseignes.push({ t: K.s, x: hx, y: 1.62, z: hz + K.sz * (id === 'G' || id === 'P' ? 1.43 : 1.32), ry: K.sz < 0 ? 0 : Math.PI, w: id === 'P' ? 2.7 : 1.5, h: id === 'P' ? .56 : .34, ...(id === 'P' ? { y: 1.95, f: '#c79a1c', c: '#15140f' } : { f: '#23281f', c: '#d9d2b0' }) });
    // peint au sol il y a longtemps : ça se reconnaît de loin, et c'est pareil pour toutes les trappes
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const c = i % 2 ? [.025, .025, .022] : [.60, .36, .025], q = { t: 9, c, cl: 1, mousse: .12, g: 31 + i, solide: false }, u = -.76 + i * .19; B(hx + u, hy + .205, hz + s * .78, .185, .022, .155, q); if (i && i < 8) B(hx + s * .78, hy + .205, hz + u, .155, .022, .185, q); }
    if (id === 'P') { const fe = { t: 9, c: [.20, .20, .19], cl: 1, mousse: .15 }; for (const s of [-1, 1]) B(hx + s * 1.18, hy + 1.06, hz - 1.49, .07, 2.3, .07, { ...fe, g: 50 + s }); B(hx, hy + 1.79, hz - 1.465, 2.76, .62, .04, { ...fe, g: 53, solide: false });
      // une barrière de chantier, rouge et blanche, du côté de la rue
      const bx = hx - 2.05, bz = hz + .15; for (const [k, y] of [[0, .92], [1, .52]]) for (let i = 0; i < 6; i++) B(bx, hy + y, bz - .95 + i * .38, .05, .20, .38, { t: 9, c: (i + k) % 2 ? [.55, .53, .47] : [.48, .045, .025], cl: 1, mousse: .1, g: 60 + i, solide: false }); for (const s of [-1, 1]) { B(bx, hy + .55, bz + s * .9, .06, 1.1, .06, { ...fe, g: 70 + s, solide: false }); B(bx, hy + .04, bz + s * .9, .62, .06, .07, { ...fe, g: 73 + s, solide: false }); } B(bx, hy + .55, bz, .1, 1.1, 2.3, { cache: true, g: 1 }); }
  }
  // l'escalier de service, entre la galerie et la station
  { const { z, x0, x1, y0 } = PASSAGE, n = 14, L = x1 - x0 + .4, a = Math.atan((Y - y0) / (x1 - x0 - 2)); for (let i = 0; i < n; i++) { const u0 = x0 + 1 + i * (x1 - x0 - 2) / n, h = y0 + (i + 1) * (Y - y0) / n; B(u0 + .35, h - .3, z, (x1 - x0 - 2) / n + .03, .6, 2, { ...sol, gros: false, solide: false }); } B((x0 + x1) / 2, (Y + y0) / 2 - .16, z, Math.hypot(x1 - x0 - 2, Y - y0) + .1, .3, 2, { cache: true, rz: a }); B(x0 + .4, y0 - .3, z, 1.4, .6, 2, sol); B(x1 - .4, Y - .3, z, 1.3, .6, 2, sol); for (const s of [-1, 1]) for (const [yy, hh] of [[-8.0, 2.6], [-5.4, 2.6], [-3.2, 1.8]]) B((x0 + x1) / 2, yy, z + s * 1.15, L, hh, .3, { ...(yy < -4 ? brique : mur), g: 80 }); B((x0 + x1) / 2, Y + HT + .2, z, L, .4, 2.4, mur); zones.push({ x: (x0 + x1) / 2, z, hx: (x1 - x0) / 2, hz: 1.2, y0: -9, y1: -2.2, amb: .035, noir: true, echo: .8, propre: 1, voix: 'galerie' }); enseignes.push({ t: 'PAS SANS MUSIQUE', x: x1 + 1.5, y: Y + 1.7, z: z - .98, ry: 0, w: 1.9, h: .42, peint: 1, c: '#d8d0b4' }); }
  // la clairière : des piliers, des racines qui descendent, et un trou de lumière au plafond
  { const { x, z, r, y, h } = CLAIR; B(x, y - .25, z, 2 * r + 2, .5, 2 * r + 2, sol); B(x, y + h + .25, z, 2 * r + 2, .5, 2 * r + 2, { ...mur, gros: true }); const n = 20; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, l = 2 * r * Math.tan(Math.PI / n) + .3; if (Math.abs(a - Math.PI) < .01) continue; B(x + Math.cos(a) * (r + .15), y + 1.3, z - Math.sin(a) * (r + .15), .3, 2.6, l, { ...brique, ry: a, g: 40 + i }); B(x + Math.cos(a) * (r + .15), y + 2.6 + (h - 2.6) / 2, z - Math.sin(a) * (r + .15), .3, h - 2.6, l, { ...mur, ry: a, g: 60 + i }); }
    { const xm = (90.1 + x - r) / 2, l = x - r - 89.6; B(xm, y - .25, z, l + .6, .5, 3, sol); B(xm, y + 2.9, z, l + .6, .4, 3.4, mur); B(x - r - .15, y + 4.5, z, .3, 3.4, 4.4, mur); for (const s of [-1, 1]) B(xm, y + 1.35, z + s * 1.45, l + .5, 2.7, .3, { ...brique, g: 70 }); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .35; if (Math.cos(a) < -.9) continue; B(x + Math.cos(a) * 9.2, y + h / 2, z + Math.sin(a) * 9.2, .62, h, .62, { ...mur, g: 33 + i }); }
    // les racines : elles descendent du plafond, courent par terre, et vont toutes au milieu
    for (let i = 0; i < 64; i++) { const a = entre(0, 6.283), d = Math.sqrt(R()) * 9.5, l = entre(1.2, 5.9), k = entre(-.9, .9), b = a + entre(-.25, .25); (H.racines ??= []).push([[x + Math.cos(a) * d, y + h, z + Math.sin(a) * d], [x + Math.cos(b) * (d + k), y + h - l, z + Math.sin(b) * (d + k)], entre(-.25, .25), entre(.012, .045)]); }
    for (let i = 0; i < 44; i++) { const a = entre(0, 6.283), d = entre(4, 12), b = a + entre(-.5, .5), f = entre(.6, 3); (H.racines ??= []).push([[x + Math.cos(a) * d, y + .03, z + Math.sin(a) * d], [x + Math.cos(b) * f, y + .05, z + Math.sin(b) * f], entre(-.10, -.02), entre(.03, .085)]); }
    H.puits = [x, y, z, h]; lampes.push([x, y + 3.1, z]);
    zones.push({ x: x - .6, z, hx: r + 1.1, hz: r + .5, y0: -10, y1: -2, amb: .07, noir: true, echo: 1, propre: 1, voix: 'clairiere' }); lieux.push({ nom: 'La clairière', x, z, r: 11, y1: -3 });
    // ceux qui écoutent, en cercles, tournés vers le milieu
    for (const [d, k] of [[3.6, 7], [5.4, 11], [7.3, 14]]) for (let i = 0; i < k; i++) { const a = (i + (d > 5 ? .5 : 0)) / k * 6.283 + entre(-.12, .12), q = d + entre(-.35, .35); if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) * q < 2.1) continue; D.gens.push([x + Math.cos(a) * q, y, z + Math.sin(a) * q, 1, Math.atan2(-Math.cos(a), -Math.sin(a))]); } }
  return D;
}

/* ------------------------------------------------ la Voix */
// combien de secondes on tient sans musique, selon l'endroit
const TIENT = { cave: 230, galerie: 95, metro: 80, clairiere: 42 };
export class Emprise {
  constructor() { this.e = 0; this.lieu = null; this.cap = 0; }
  // zone : où l'on est ; joue : la musique tourne ; rend 'ravi' quand on ne tient plus
  maj(dt, zone, J, joue, actif) {
    const v = zone?.voix; this.lieu = v || null; if (!actif) return; if (v && !joue) this.e = Math.min(1, this.e + dt / TIENT[v]); else this.e = Math.max(0, this.e - dt / (v ? 14 : 5)); if (v) { const dx = CLAIR.x - J.p.x, dz = CLAIR.z - J.p.z; this.cap = Math.atan2(-dx, -dz); this.d = Math.hypot(dx, dz); } return this.e >= 1 ? 'ravi' : null;
  }
  get force() { const k = Math.max(0, (this.e - .30) / .70); return k * k * (3 - 2 * k); }
}

/* ------------------------------------------------ trappes et grille du métro */
export class Dessous {
  constructor({ scene, Sc, C, monde, son }) { this.scene = scene; this.Sc = Sc; this.C = C; this.son = son; this.D = monde.H.dessous; this.t = this.D.trappes; this.m = {}; this.ids = {}; this.bouches = monde.H.bouches || []; }
  brancher(partie) { this.partie = partie; partie.trappes ??= []; for (const t of this.t) this.trappe(t); for (const b of this.bouches) this.bouche(b); this.Sc.ombres(); }
  poser(k, l) { if (this.m[k]) { this.scene.remove(this.m[k]); this.m[k].geometry.dispose(); this.m[k].dispose?.(); delete this.m[k]; } for (const i of this.ids[k] || []) this.C.retirer(i); this.ids[k] = []; if (!l.length) return; for (const b of l) { const e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b.rx || 0, b.ry || 0, b.rz || 0, 'YXZ')).elements; b.m = b.rx || b.ry || b.rz ? [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]] : null; if (b.solide !== false) this.ids[k].push(this.C.ajouter({ ...b })); } this.m[k] = this.Sc.lot(l, true); this.m[k].frustumCulled = false; this.scene.add(this.m[k]); }
  boite(x, y, z, sx, sy, sz, o = {}) { return { x, y, z, hx: sx / 2, hy: sy / 2, hz: sz / 2, rx: 0, ry: 0, rz: 0, t: 4, c: [.21, .15, .11], g: 30, mousse: .15, int: 0, cl: 1, ...o }; }
  // fermée : deux battants à plat. Ouverte : ils sont relevés, et le trou est noir
  trappe(t) {
    const [x, y, z] = t.h, o = this.partie.trappes.includes(t.id), b = this.boite.bind(this), l = [b(x, y + .06, z, 1.40, .10, 1.40, { t: 9, c: [.006, .006, .006], cache: false, g: 3 })];
    if (o) for (const s of [-1, 1]) l.push(b(x + s * .84, y + .52, z, .05, .70, 1.36, { rz: -s * .22, g: 40 + s, solide: false })); else { for (const s of [-1, 1]) l.push(b(x + s * .355, y + .21, z, .69, .045, 1.40, { g: 40 + s, c: [.33, .17, .07], mousse: 0 })); for (const s of [-1, 1]) l.push(b(x + s * .10, y + .25, z + .1, .03, .05, .20, { c: [.30, .29, .27], solide: false })); l.push(b(x, y + .25, z - .12, .34, .04, .05, { c: [.32, .30, .27], solide: false })); }
    this.poser('t' + t.id, l);
  }
  // les bouches du métro sont fermées par des tôles ; on ne peut les pousser que d'en dessous
  bouche(b) { const o = this.partie.metro && b.s < 0, q = this.boite.bind(this), l = []; if (!o) { for (let i = 0; i < 7; i++) l.push(q(b.x + (i % 2 ? .06 : -.05), .13 + (i % 2) * .03, b.z - 8.7 + i * 2.9, 4.5, .05, 3.0, { c: i % 3 ? [.24, .17, .12] : [.20, .22, .21], g: 10 + i * 9, ry: (i % 3 - 1) * .02, solide: false })); l.push(q(b.x, .06, b.z, 4.3, .20, 20.4, { cache: true, c: [.02, .02, .02] })); for (let i = 0; i < 4; i++) l.push(q(b.x, .4 + i * .62, b.z + b.s * 10.02, 4.1, .20, .05, { t: 9, c: [.27, .19, .11], rz: (i % 2 ? .05 : -.07), g: i * 7, solide: false })); l.push(q(b.x, 1.3, b.z + b.s * 10.02, 4.1, 2.6, .12, { cache: true })); } const vis = l.filter(k => !k.cache), k = 'b' + b.z; this.poser(k, vis); for (const c of l) if (c.cache) this.ids[k].push(this.C.ajouter({ ...c, m: null })); }
  points(J) {
    const l = []; for (const t of this.t) { const [x, y, z] = t.h, [a, b, c] = t.b; if (Math.abs(x - J.x) < 4 && Math.abs(z - J.z) < 4) { if (J.y > -1.5) l.push({ t: 'trappe', o: t, bas: 0, x, y: y + .5, z, r: 2.1 }); else l.push({ t: 'trappe', o: t, bas: 1, x: a, y: b + 1.1, z: c, r: 1.7 }); } }
    if (!this.partie.metro) for (const b of this.bouches) if (b.s < 0 && Math.abs(b.x - J.x) < 3 && Math.abs(b.z - J.z) < 11 && J.y < -.6 && J.y > -4) l.push({ t: 'grille', o: b, x: J.x, y: J.y + 1.3, z: J.z + .2, r: 2 }); return l;
  }
  verbe(c) { return c.t === 'grille' ? 'pousser' : c.bas ? 'remonter' : this.partie.trappes.includes(c.o.id) ? 'descendre' : 'forcer'; }
  ouvrir(t) { if (!this.partie.trappes.includes(t.id)) this.partie.trappes.push(t.id); this.trappe(t); this.Sc.ombres(); this.son.evt('casse'); }
  ouvrirBouche() { this.partie.metro = 1; for (const b of this.bouches) this.bouche(b); this.Sc.ombres(); this.son.evt('casse'); }
  tout() { this.partie.trappes = this.t.map(t => t.id); this.partie.metro = 1; this.brancher(this.partie); }
}
