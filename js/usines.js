// La ligne électrique, du quartier du réveil jusqu'à la centrale, et les usines vues d'en haut : tapis roulants, portique, silos, tuyaux.
// Toutes les quelques minutes, les machines repartent toutes seules. Pendant ce temps, personne ne t'entend.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => Math.max(a, Math.min(b, v)), FER = [.30, .29, .27], ROUILLE = [.34, .17, .09], CLAIRF = [.42, .41, .37], JAUNE = [.52, .38, .05];
const alea = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
// les pylônes, un par carrefour. Le dixième est couché. MI : la plateforme du milieu, TOP : celle d'en haut
export const MI = 9, TOP = 30.5, CENTRE = 14.4, COUCHE = 9, ABRIS = [5, 13];
export const LIGNE = [[-270, 330], [-270, 270], [-270, 210], [-270, 150], [-210, 150], [-150, 150], [-90, 150], [-30, 150], [30, 150], [90, 150], [150, 150], [150, 90], [150, 16], [150, -30], [150, -90], [150, -150], [150, -210], [210, -210]];
// les arrêts de la poulie : le toit d'en face d'abord, puis chaque pylône debout
export const ARRETS = [{ x: -251.6, y: 27.5, z: 312.6, toit: 1 }, ...LIGNE.map(([x, z], i) => ({ x, y: TOP, z, p: i })).filter(q => q.p !== COUCHE)];
// là où la ligne est cassée : entre deux arrêts, et ce qu'il faut de corde
export const COUPES = [{ id: 'L9', i: 9, n: 2 }, { id: 'L15', i: 15, n: 1 }];
// les tapis roulants, dans le sens où ils avancent
export const TAPIS = [{ a: [247, 14.42, -246.4], b: [247, 17.06, -287.6] }, { a: [352, 11.74, -285.9], b: [352, 10.96, -253.9] }, { a: [360, 10.96, -250.6], b: [360, 30.5, -189.2] }];
export const JETS = [-266, -281, -296, -311, -326].map(z => [155.9, 7.3, z]);
const VANNE = [156.6, 7.62, -344.2], SIFFLET = [241.4, CENTRE, -246.2], MACHINES = [[240, -219], [180, -340], [300, -284], [360, -284], [360, -224], [200, -240]], GYRO = [[261.2, 14.9, -219.8], [219.4, 14.9, -247.6], [280.4, 11.9, -285.8], [340.6, 11.9, -285.6], [340.6, 11.2, -225.2], [201.6, 11.8, -342.6]];

/* ================================================================== posé avec la ville */
export function batirUsines({ B, T, C, G, rep, fo, H, lampes, lieux, cables, enseignes, echelles, voitures, boites, solides, arbres, mots, objets, COUL }) {
  const met = { t: T.METAL, c: FER, mousse: .22, cl: 1 }, vide = { solide: false }, q = Math.PI / 2;
  // une barre d'un point à un autre
  const barre = (a, b, e, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy); return B((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, e, o.e2 ?? e, L, { ...met, ...vide, rx: -Math.atan2(dy, h), ry: h > .001 ? Math.atan2(dx, dz) : 0, ...o }); };
  const ech = (x, z, y0, y1, ry) => { const nx = Math.sin(ry), nz = Math.cos(ry), m = { ...met, ...vide, c: ROUILLE }; for (const s of [-1, 1]) B(x + nz * s * .26 + nx * .10, (y0 + y1) / 2, z - nx * s * .26 + nz * .10, .055, y1 - y0, .055, { ...m, gros: true }); for (let y = y0 + .3; y < y1; y += .40) B(x + nx * .10, y, z + nz * .10, .5, .035, .035, { ...m, ry }); echelles.push({ x, y: y1, z, ry, w: .9, l: y1 - y0 }); B(x - nx * .07, (y0 + y1) / 2 - .05, z - nz * .07, Math.abs(nz) > .5 ? .84 : .08, y1 - y0 - .1, Math.abs(nz) > .5 ? .08 : .84, { cache: true }); };
  const place = (x, z, r) => { for (let i = voitures.length - 1; i >= 0; i--) if (Math.hypot(voitures[i].x - x, voitures[i].z - z) < r + 2) voitures.splice(i, 1); for (let i = arbres.length - 1; i >= 0; i--) if (Math.hypot(arbres[i].x - x, arbres[i].z - z) < r + .6 && arbres[i].y < 2) arbres.splice(i, 1); const la = b => b.y > -.5 && b.y < 3.4 && b.hx < 3 && b.hz < 3 && Math.hypot(b.x - x, b.z - z) < r + .2; for (const l of [boites, solides]) { let n = 0; for (const b of l) if (!la(b)) l[n++] = b; l.length = n; } };
  const rambarde = (x0, z0, x1, z1, y, o = {}) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.5)); for (const h of [.52, 1.02]) barre([x0, y + h, z0], [x1, y + h, z1], .05, { c: JAUNE, ...o }); for (let i = 0; i <= n; i++) B(lerp(x0, x1, i / n), y + .5, lerp(z0, z1, i / n), .05, 1.02, .05, { ...met, ...vide, c: JAUNE }); B((x0 + x1) / 2, y + .5, (z0 + z1) / 2, Math.max(.06, Math.abs(x1 - x0)), 1.0, Math.max(.06, Math.abs(z1 - z0)), { cache: true }); };
  const grille = (x0, x1, z0, z1, y) => { B((x0 + x1) / 2, y - .04, (z0 + z1) / 2, x1 - x0, .08, z1 - z0, { ...met, c: ROUILLE, mousse: .07, gros: true }); for (const s of [0, 1]) { B((x0 + x1) / 2, y - .15, s ? z1 - .06 : z0 + .06, x1 - x0, .16, .12, { ...met, ...vide }); B(s ? x1 - .06 : x0 + .06, y - .15, (z0 + z1) / 2, .12, .16, z1 - z0, { ...met, ...vide }); } };
  const larg = y => lerp(2.05, .62, (y / 30.2) ** .82), NIV = [0, 4.6, 9, 13.4, 17.6, 21.6, 25.4, 30.2];
  // le treillis : quatre pieds, des croix. f place chaque point (a, h, b) dans la ville
  const treillis = (f, n0, n1) => { for (let k = n0; k < n1; k++) { const y0 = NIV[k], y1 = NIV[k + 1], w0 = larg(y0), w1 = larg(y1), K = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const [a, b] = K[i], [c, d] = K[(i + 1) % 4]; barre(f(a * w0, y0, b * w0), f(a * w1, y1, b * w1), k < 3 ? .17 : .13, { solide: true, gros: true }); barre(f(a * w0, y0, b * w0), f(c * w1, y1, d * w1), .07, { gros: true, c: CLAIRF }); barre(f(c * w0, y0, d * w0), f(a * w1, y1, b * w1), .07, { gros: true, c: CLAIRF }); barre(f(a * w1, y1, b * w1), f(c * w1, y1, d * w1), .08, { gros: true }); } } };

  /* ---- la ligne */
  LIGNE.forEach(([x, z], i) => {
    const av = LIGNE[Math.max(0, i - 1)], ap = LIGNE[Math.min(LIGNE.length - 1, i + 1)], th = Math.atan2(ap[0] - av[0], ap[1] - av[1]), px = Math.cos(th), pz = -Math.sin(th), fin = i === LIGNE.length - 1; place(x, z, i === COUCHE ? 3 : 4.2);
    for (const a of [-1, 1]) for (const b of [-1, 1]) B(x + a * 2.05, .22, z + b * 2.05, .9, .6, .9, { c: C.gris, mousse: .5 });
    if (i === COUCHE) { // celui-là est tombé en travers de la rue
      treillis((a, h, b) => [x + a, h, z + b], 0, 1); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) barre([x + a * 1.72, 4.6, z + b * 1.72], [x + a * 1.2 + 1.4, 5.6 - a * .5, z + b * 1.4], .13, { gros: true }); treillis((a, h, b) => [x + h * .97 - 1.4, 1.25 + a * .72 + (30 - h) * .012, z + b * .95 + h * .055], 1, 7);
      for (const h of [24.5, 28]) for (const s of [-1, 1]) barre([x + h * .97 - 1.4, 1.4, z + h * .055], [x + h * .97 - .4, .3, z + s * 4.2 + h * .055], .11, { gros: true }); mots.uC = [x - 2.9, 0, z + 1.4]; lieux.push({ nom: 'Le pylône couché', x: x + 12, z, r: 17 }); return; }
    treillis((a, h, b) => [x + a, h, z + b], 0, 7);
    // les bras, et les isolateurs
    for (const [h, L] of [[24.6, 5.4], [28.2, 4.4]]) for (const s of [-1, 1]) { const e = [x + px * s * L, h + .35, z + pz * s * L]; barre([x + px * s * .7, h, z + pz * s * .7], e, .10, { gros: true }); barre([x + px * s * .65, h + 1.5, z + pz * s * .65], e, .07, { gros: true }); for (let k = 0; k < 4; k++) B(e[0], e[1] - .16 - k * .17, e[2], .24, .10, .24, { t: 9, c: [.30, .15, .08], ...vide, cl: 1, mousse: .1 }); }
    // en haut : une potence au-dessus de la plateforme, le fil passe à hauteur de main
    grille(x - 1.05, x + 1.05, z - 1.05, z + 1.55, TOP); { const e = [x + px * 1.15, z + pz * 1.15]; barre([e[0], TOP - .4, e[1]], [e[0], TOP + 2.62, e[1]], .11, { gros: true, solide: true }); barre([e[0], TOP + 2.58, e[1]], [x, TOP + 2.46, z], .09, { gros: true }); B(x, TOP + 2.36, z, .16, .22, .16, { ...met, ...vide, c: CLAIRF }); }
    ech(x, z + 1.60, fin ? CENTRE : MI, TOP + .06, 0);
    // au milieu : de quoi souffler, et sur deux d'entre eux de quoi dormir
    if (fin) { grille(x - 2.8, x + 2.8, z - 2.8, z + 2.9, CENTRE); rambarde(x - 2.8, z - 2.8, x - 2.8, z + 1.2, CENTRE); rambarde(x - 1.0, z - 2.8, x + 1.4, z - 2.8, CENTRE); rambarde(x + 2.8, z - 1.0, x + 2.8, z + 2.9, CENTRE); ech(x + 1.2, z + 2.94, .16, CENTRE + .06, 0); const r = rep(x, z, 0, CENTRE); G.caisse(r.sous(-1.9, -1.9, .2), .7); fo(r, 'caisse', -1.9, .5, -1.9, [['ferraille', 6], ['corde', 1], ['barre', 1]], 'UP'); mots.uF = [x + 1.9, CENTRE, z - .4]; }
    else if (ABRIS.includes(i)) { const s = i === 13 ? 1 : -1; grille(x + (s < 0 ? -5.6 : -1.95), x + (s < 0 ? 1.95 : 5.6), z - 2.4, z + 2.9, MI); rambarde(x + s * 5.6, z - 2.4, x + s * 5.6, z + 2.9, MI); rambarde(x - s * 1.95, z - 2.4, x - s * 1.95, z + 2.9, MI); rambarde(x - 1.95 - (s < 0 ? 3.65 : 0), z - 2.4, x + 1.95 + (s > 0 ? 3.65 : 0), z - 2.4, MI); for (const b of [-2.2, 2.7]) barre([x + s * 5.4, MI - .1, z + b], [x + s * 1.9, MI - 4.2, z + b * .8], .12, { gros: true }); ech(x, z + 2.94, .16, MI + .06, 0);
      const r = rep(x, z, 0, MI); G.tente(r.sous(s * 3.9, -.3, -s * q), COUL[i === 5 ? 2 : 3]); G.foyer(r.sous(s * .55, -.35, 0)); G.caisse(r.sous(-s * 1.3, -1.8, .1), .6); fo(r, 'caisse', -s * 1.3, .45, -1.8, [['conserve', 1], ['bois', 4], ['pansement', 1]], i === 5 ? 'UR5' : 'UR13'); lampes.push([x + s * 1.5, MI + 2.0, z, .7, 6]); if (i === 5) mots.uB = [x + s * 2.0, MI, z + 1.7]; else mots.uD = [x + s * 2.0, MI, z + 1.7]; lieux.push({ nom: i === 5 ? "L'abri de la ligne" : "Le deuxième abri", x, z, r: 8, y0: MI - 1, y1: MI + 6 }); }
    else { grille(x - 1.95, x + 1.95, z - 1.95, z + 2.9, MI); for (const s of [-1, 1]) rambarde(x + s * 1.95, z - 1.95, x + s * 1.95, z + 2.9, MI); rambarde(x - 1.95, z - 1.95, x + 1.95, z - 1.95, MI); ech(x, z + 2.94, .16, MI + .06, 0); }
    // une plaque de chaque côté : où elle mène
    if (!fin) { const d = V(ap[0] - x, 0, ap[1] - z).normalize(), n = i + 1; for (const s of [-1, 1]) { const nx = d.z * s, nz = -d.x * s, fx = -nx, fz = -nz, dr = d.x * -fz + d.z * fx > 0, X = x + nx * 2.12, Z = z + nz * 2.12, ry = Math.atan2(nx, nz); B(X, 2.5, Z, 1.9, .95, .05, { ...met, ...vide, ry, c: JAUNE }); enseignes.push({ t: 'CENTRALE', x: X + nx * .035, y: 2.68, z: Z + nz * .035, ry, w: 1.8, h: .46, c: '#17150f', f: '#d9a514', fleche: dr ? 'droite' : 'gauche' }); enseignes.push({ t: 'LIGNE 214   N° ' + n, x: X + nx * .035, y: 2.24, z: Z + nz * .035, ry, w: 1.5, h: .24, c: '#17150f', f: '#d9a514' }); } }
    if (i === 0) mots.uA = [x + 2.7, 0, z + 2.9];
  });
  // les fils qu'on ne prend pas
  for (let i = 0; i < LIGNE.length - 1; i++) { if (i === COUCHE || i + 1 === COUCHE) continue; const [x0, z0] = LIGNE[i], [x1, z1] = LIGNE[i + 1], bras = k => { const av = LIGNE[Math.max(0, k - 1)], ap = LIGNE[Math.min(LIGNE.length - 1, k + 1)], th = Math.atan2(ap[0] - av[0], ap[1] - av[1]); return [Math.cos(th), -Math.sin(th)]; }, a = bras(i), b = bras(i + 1); for (const [h, L] of [[24.6, 5.4], [28.2, 4.4]]) for (const s of [-1, 1]) cables.push([[x0 + a[0] * s * L, h - .42, z0 + a[1] * s * L], [x1 + b[0] * s * L, h - .42, z1 + b[1] * s * L], 1.5, .026]); }
  // le mât, sur le toit d'en face
  { const k = ARRETS[0]; B(k.x + .95, k.y + 1.25, k.z, .13, 2.5, .13, { ...met, gros: true }); barre([k.x + .95, k.y + 2.46, k.z], [k.x, k.y + 2.40, k.z], .08); barre([k.x + .95, k.y + 1.7, k.z], [k.x + 2.3, k.y, k.z], .07); B(k.x, k.y + 2.36, k.z, .15, .2, .15, { ...met, ...vide, c: CLAIRF }); }

  /* ---- un tapis roulant : deux flancs, des arceaux, des tôles qui restent, et des pieds jusqu'en bas */
  TAPIS.forEach(({ a, b }, n) => {
    const A = V(...a), D = V(...b).sub(A), L = D.length(), u = D.clone().normalize(), H0 = Math.hypot(u.x, u.z), lx = -u.z / H0, lz = u.x / H0, P = (s, l, h) => [A.x + u.x * s + lx * l, A.y + u.y * s + h, A.z + u.z * s + lz * l], m = Math.ceil(L / 5.5), pas = L / m;
    for (let i = 0; i < m; i++) { const s0 = i * pas, s1 = s0 + pas; barre(P(s0, 0, -.07), P(s1 + .02, 0, -.07), 1.62, { e2: .12, solide: true, gros: true, c: [.10, .10, .10], mousse: .12 }); for (const s of [-1, 1]) { barre(P(s0, s * .88, -.10), P(s1, s * .88, -.10), .13, { e2: .38, gros: true, c: n === 2 ? [.20, .27, .26] : ROUILLE }); barre(P(s0, s * .88, 1.0), P(s1, s * .88, 1.0), .07, { gros: true }); barre(P(s0, s * .88, 2.28), P(s1, s * .88, 2.28), .08, { gros: true }); barre(P(s0, s * .90, 0), P(s0, s * .90, 2.3), .08, { gros: true }); barre(P(s0, s * .88, .1), P(s1, s * .88, 2.2), .05, { gros: true }); barre(P(s0, s * .84, .5), P(s1, s * .84, .5), .06, { e2: 1.05, solide: true, cache: true }); }
      barre(P(s0, -.9, 2.3), P(s0, .9, 2.3), .07); if (alea(i * 3.7 + n * 11) < .56) barre(P(s0 + .1, 0, 2.40), P(s1 - .1, 0, 2.40 + (alea(i + n) - .5) * .14), 1.9, { e2: .04, gros: true, c: ROUILLE.map(v => v * (.7 + .6 * alea(i * 5 + n))), rz: (alea(i * 9) - .5) * .12 }); if (alea(i * 7.1 + n * 3) < .5) barre(P(s0 + .1, (alea(i) < .5 ? -1 : 1) * .93, 1.62), P(s1 - .1, (alea(i) < .5 ? -1 : 1) * .93, 1.62), .03, { e2: 1.15, gros: true, c: ROUILLE.map(v => v * (.6 + .6 * alea(i * 2 + n))) }); }
    for (const s of [-1, 1]) barre(P(L, s * .90, 0), P(L, s * .90, 2.3), .08); barre(P(L, -.9, 2.3), P(L, .9, 2.3), .07);
    const pieds = n === 0 ? [9, 21, 33] : n === 1 ? [9.5, 22.5] : [31, 43, 54]; for (const s of pieds) { const [X, Y, Z] = P(s, 0, -.3); for (const e of [-1, 1]) barre([X + lx * e * .8, Y, Z + lz * e * .8], [X + lx * e * 1.5, 0, Z + lz * e * 1.5], .24, { solide: true, gros: true, c: ROUILLE }); for (let k = 0; k < 2; k++) barre([X - lx * 1.1, Y * (.25 + k * .4), Z - lz * 1.1], [X + lx * 1.1, Y * (.5 + k * .35), Z + lz * 1.1], .08, { gros: true }); }
  });

  /* ---- le squelette de l'immeuble : une poutre au-dessus du trou */
  B(247, 16.92, -296.6, .55, .30, 8.6, { ...met, c: ROUILLE, gros: true }); { const r = rep(247, -304, 0, 17.02); G.planches(rep(233.5, -306.5, .1, 17.02), 6, 'UQ'); G.caisse(r.sous(-3.4, .6, .2), .7); fo(r, 'caisse', -3.4, .5, .6, [['ferraille', 4], ['ruban', 1], ['conserve', 1]], 'UQa'); }

  /* ---- le portique : il enjambe la cour aux conteneurs */
  { const yb = 16.96, z0 = -181, X = [283, 319]; for (const x of X) { for (const z of [-201, -161]) { barre([x - 2.2, .1, z], [x - .5, 15.6, lerp(z, z0, .10)], .42, { solide: true, gros: true, c: JAUNE }); barre([x + 2.2, .1, z], [x + .5, 15.6, lerp(z, z0, .10)], .42, { solide: true, gros: true, c: JAUNE }); B(x, 5.4, lerp(z, z0, .035), 3.4, .25, .25, { ...met, ...vide, c: JAUNE, gros: true }); B(x, .3, z, 5.6, .6, .8, { ...met, c: ROUILLE, gros: true }); } B(x, 16.0, z0, 1.1, .9, 37, { ...met, c: JAUNE, gros: true, mousse: .3 }); }
    for (const s of [-1, 1]) B(301, 16.42, z0 + s * 1.15, 41, .95, .34, { ...met, c: JAUNE, gros: true, mousse: .3 }); B(301, yb - .05, z0, 41.4, .10, 2.7, { ...met, c: ROUILLE, gros: true, mousse: .08 }); rambarde(284.2, z0 - 1.32, 297.6, z0 - 1.32, yb); rambarde(302.6, z0 - 1.32, 317.8, z0 - 1.32, yb); rambarde(284.2, z0 + 1.32, 317.8, z0 + 1.32, yb);
    // la cabine, et un conteneur qui n'est jamais redescendu
    const cx = 300, cz = z0 - 3.15, cab = { ...met, c: [.20, .29, .28], gros: true, mousse: .28 }; B(cx, yb - .06, cz, 4.4, .12, 3.6, cab); B(cx, yb + 2.45, cz, 4.6, .12, 3.8, cab); for (const [a, b, w, d] of [[-2.15, 0, .1, 3.6], [2.15, 0, .1, 3.6], [0, -1.75, 4.4, .1]]) { B(cx + a, yb + .45, cz + b, w, .9, d, cab); B(cx + a, yb + 2.2, cz + b, w, .42, d, cab); B(cx + a, yb + 1.4, cz + b, w * .6, 1.0, d * .98, { t: 9.35, c: [.05, .07, .07], cache: true }); } for (const [a, b] of [[-2.1, -1.7], [2.1, -1.7], [0, -1.7], [-2.1, 1.7], [2.1, 1.7], [-1.1, 1.72], [1.1, 1.72]]) B(cx + a, yb + 1.2, cz + b, .12, 2.5, .12, cab);
    const r = rep(cx, cz, 0, yb); G.chaise(r.sous(.7, -.2, Math.PI)); r.Q(-.2, 0, -1.25, 1.7, .95, .5, { ...met, c: [.16, .17, .16] }); for (let k = 0; k < 7; k++) r.Q(-.9 + k * .22, .95, -1.2, .05, .16 + .12 * alea(k), .05, { t: 9, c: k % 3 ? [.05, .05, .05] : [.42, .06, .04], ...vide, rz: (alea(k * 3) - .5) * .7 }); fo(r, 'casier', 1.6, .7, -1.2, [['cable', 3], ['pile', 2], ['conserve', 1], ['sangle', 1]], 'UK'); r.Q(1.6, 0, -1.2, .6, 1.5, .5, { ...met, c: [.24, .27, .25] }); mots.uE = [cx - 1.4, yb, cz + .5]; lampes.push([cx, yb + 2.2, cz, .8, 5]);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cables.push([[309.6 + a * .5, 16, z0 + b * .5], [309.6 + a * 1.1, 11.9, z0 + b * 5.6], 0, .03]); B(309.6, 10.5, z0, 2.44, 2.6, 12.2, { ...met, c: [.40, .13, .07], gros: true, mousse: .4, rz: .05 }); lieux.push({ nom: 'Le portique', x: 301, z: z0, r: 21, y0: 15.5, y1: 23 }); }

  /* ---- le perchoir : en haut des silos, chez les monteurs de la ligne */
  { const y = 30.46, m = { ...met, c: ROUILLE, mousse: .3 }; for (const x of [354.5, 365.5]) for (const z of [-174.5, -185.5]) B(x, y - .02, z, 3.6, .08, 1.5, m); for (const x of [349, 360, 371]) B(x, y - .02, -180, 1.5, .08, 3.6, m); const r = rep(371, -185.5, 0, y); G.tente(r.sous(1.5, -1.6, -.5), COUL[1]); G.foyer(r.sous(-1.4, 1.2, 0)); G.chaise(r.sous(-2.9, 2.4, 2.4)); G.caisse(r.sous(3.1, 2.4, .1), .7); fo(r, 'caisse', 3.1, .5, 2.4, [['conserve', 3], ['bois', 4], ['pansement', 1], ['sangle', 1]], 'US');
    const s = rep(371, -174.5, 0, y); G.table(s.sous(.4, 2.3, Math.PI), 1.8); G.caisse(s.sous(-2.6, 2.2, .3), .8); fo(s, 'casier', -2.6, .5, 2.2, [['marteau', 1], ['ferraille', 3], ['corde', 2], ['sangle', 1]], 'USa'); objets.poulie = [371.5, y + .80, -172.2, 1]; mots.uG = [369.4, y, -173.6]; const t = rep(349, -174.5, 0, y); G.antenne(t.sous(-1.8, 1.6, 0), 6); G.chaise(t.sous(1.6, 2.4, Math.PI)); G.guirlande([345, 35.2, -180], [360, 35.2, -180], .5); G.guirlande([360, 35.2, -180], [375, 35.2, -180], .5); for (const x of [345, 360, 375]) B(x, 34.4, -180, .06, 1.7, .06, m); lampes.push([369, y + 2.4, -181, 1, 9]); lieux.push({ nom: 'Le perchoir des silos', x: 362, z: -180, r: 17, y0: 29, y1: 40 }); }

  /* ---- le toit de la centrale : un campement, et le sifflet */
  { const y = CENTRE + .02, r = rep(252, -227, 0, y); G.tente(r.sous(2.6, 0, -q), COUL[0]); G.foyer(r.sous(-1.0, 0, 0)); G.chaise(r.sous(-2.4, 1.5, 2.2)); G.caisse(r.sous(1.2, 3.4, .1), .8); fo(r, 'caisse', 1.2, .5, 3.4, [['ferraille', 5], ['bois', 4], ['conserve', 2]], 'UZ'); G.bidon(r.sous(-3.4, 3.8, 0)); G.linge(rep(244, -224.4, 0, y), 5, 3); lampes.push([250, y + 2.2, -227, .9, 7]);
    const [sx, , sz] = SIFFLET; B(sx, y + 1.5, sz, .26, 3.0, .26, { ...met, c: ROUILLE }); B(sx, y + 3.3, sz, .42, .75, .42, { ...met, ...vide, c: [.50, .36, .10], ry: .4 }); B(sx, y + 3.75, sz, .14, .35, .14, { ...met, ...vide, c: [.50, .36, .10] }); barre([sx, y + 2.2, sz], [sx - .55, y + 2.2, sz], .05); mots.uH = [sx - 2.4, y, sz + 1.4]; lieux.push({ nom: 'Le toit de la centrale', x: 240, z: -234, r: 24, y0: 13.6, y1: 22 }); H.fumee = [240, 88.6, -256]; }

  /* ---- les tuyaux, vers l'usine */
  { const y = 7.56; grille(155.6, 160.0, -250.9, -247.6, y); rambarde(156.6, -250.9, 160, -250.9, y); ech(159.96, -249.4, y, 10.68, -q); barre([157.4, y - .1, -249.6], [159.9, 4.6, -249.6], .12); grille(155.6, 158.0, -348, -343.6, y); ech(157.96, -346.4, y, 11.46, -q); const [vx, vy, vz] = VANNE; B(vx, vy + .55, vz, .12, 1.1, .12, { ...met, c: ROUILLE }); mots.uI = [158.7, y, -248.1]; for (const [x, , z] of JETS) { B(x, 7.62, z, .5, .16, .5, { ...met, c: [.50, .36, .10], mousse: .1 }); B(x, 7.4, z, .95, .30, .22, { ...met, ...vide, c: ROUILLE }); } for (let z = -343.4; z < -251; z += 9.2) { B(155.9, 7.50, z, 2.7, .10, 1.3, { ...met, c: ROUILLE, mousse: .2 }); B(155.9 + (alea(z) - .5) * .5, 7.585, z + 4.4, .66, .07, 9.5, { ...met, c: ROUILLE.map(v => v * .8), mousse: .05, ry: (alea(z + 3) - .5) * .03, gros: true }); } lieux.push({ nom: 'Les tuyaux', x: 156, z: -297, r: 44, y0: 6.6, y1: 10.2 }); }

  /* ---- les autres toits : de quoi faire les trajets, et deux ou trois habitants */
  { const un = (x, z, y, l, k, id, a = 0) => { const r = rep(x, z, a, y); G.caisse(r, .8); fo(r, k, 0, .5, 0, l, id); }; un(188, -190, 11.7, [['ferraille', 4], ['bois', 3]], 'caisse', 'UA', .2); un(196, -230, 10.6, [['ferraille', 3], ['corde', 1], ['alcool', 1]], 'caisse', 'UB', -.1); un(316, -292.6, 11.5, [['ferraille', 4], ['pansement', 1], ['cable', 1]], 'casier', 'UC'); un(345, -296, 11.7, [['ferraille', 3], ['barre', 2], ['bouteille', 2]], 'caisse', 'UD', .3); un(344, -250, 10.92, [['bois', 4], ['tissu', 2], ['alcool', 1]], 'caisse', 'UE'); un(293, -364, 9.02, [['parachute', 1], ['sangle', 2], ['fleche', 5], ['conserve', 2]], 'casier', 'UG', .4); un(196, -372, 11.44, [['fleche', 6], ['pansement', 2], ['graines', 1]], 'casier', 'UU');
    G.palettes(rep(348, -298, .1, 11.7), 4); G.bidon(rep(312, -289, 0, 11.5)); G.bidon(rep(313, -288.2, 0, 11.5)); G.palettes(rep(192, -170, .2, 11.7), 3); G.citerne(rep(372, -230, 0, 10.92));
    B(302, 9.72, -344.9, 1.3, .1, 5.3, { ...met, c: ROUILLE, rx: -.245, gros: true }); (H.montes ??= []).push([290, 11.5, -304], [308, 11.5, -287], [372, 11.7, -291], [366, 10.92, -229], [186, 11.7, -172], [240, 17.05, -307]); }
}
// ce que disent les mots, dans l'ordre des notes
export const MOTS_USINES = [
  ['uA', ""],
  ['uB', ""],
  ['uC', ""],
  ['uD', ""],
  ['uE', ""],
  ['uF', ""],
  ['uG', ""],
  ['uH', ""],
  ['uI', ""] ];

/* ================================================================== ce qui bouge */
const NJ = 16, PHASE = { siffle: 6, tourne: 40, ecoute: 62 }, TOUR = 215;
export class Usines {
  constructor({ scene, Sc, C, son, inf, annonce, blesser, fumees }) {
    Object.assign(this, { scene, Sc, C, son, inf, annonce, blesser }); this.partie = {}; this.t = 0; this.c = 90; this.run = 0; this.force = 0; this.tP = 0; this.pas = 0; this.pres = 0; this.touche = 0; this.H = V();
    this.mF = new THREE.MeshStandardMaterial({ color: 0x24221d, roughness: .8, metalness: .3 }); this.seg = []; this.coupes = {}; for (let i = 0; i < ARRETS.length - 1; i++) { const k = COUPES.find(q => q.i === i); if (k) this.coupes[i] = k; }
    { const l = []; for (let i = 0; i < ARRETS.length - 1; i++) if (!this.coupes[i]) l.push(this.fil(i, i + 1)); for (const g of l) { const m = new THREE.Mesh(g, this.mF); m.castShadow = true; scene.add(m); } }
    // les lattes des tapis
    this.tapis = TAPIS.map(({ a, b }) => { const A = V(...a), u = V(...b).sub(A), L = u.length(); u.normalize(); return { A, u, L, H: Math.hypot(u.x, u.z), rx: -Math.asin(u.y), ry: Math.atan2(u.x, u.z), n: Math.floor(L / .8) }; }); const N = this.tapis.reduce((s, t) => s + t.n, 0);
    this.mL = new THREE.InstancedMesh(new THREE.BoxGeometry(1.36, .035, .09), new THREE.MeshStandardMaterial({ color: 0x34302a, roughness: .85, metalness: .2 }), N); this.mL.frustumCulled = false; this.mL.receiveShadow = true; scene.add(this.mL); this.lattes(0);
    // la vapeur : des bouffées qui font face à l'écran
    { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), O = [], K = []; g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); JETS.forEach(([x, y, z], j) => { for (let i = 0; i < NJ; i++) { O.push(x, y + .35, z); K.push(j, (i + .4) / NJ); } }); g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(O), 3)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K), 2)); g.instanceCount = O.length / 3; this.uJ = { value: JETS.map(() => 0) }; this.uT = { value: 0 }; this.uL = { value: 1 };
      const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uJ: this.uJ, uT: this.uT, uL: this.uL }, vertexShader: `attribute vec3 aO; attribute vec2 aK; uniform float uJ[${JETS.length}]; uniform float uT; varying vec2 vU; varying float vA; float h(float n){ return fract(sin(n)*43758.5453); }
        void main(){ int j=int(aK.x+.5); float f=0.; for(int i=0;i<${JETS.length};i++) if(i==j) f=uJ[i]; float g=aK.x*7.3+aK.y*31.7, v=mix(.5,1.55,step(.5,f)), t=fract(uT*v+aK.y+h(g)*.1); float k=f>.5?1.:f*1.2; vec3 p=aO+vec3((h(g+1.)-.5)*(.25+t*.9),t*mix(.55,3.6,step(.5,f)),(h(g+2.)-.5)*(.25+t*.9)); p.x+=t*t*.8; float ta=mix(.34,2.2,t)*(.45+.55*step(.5,f)); vA=k*smoothstep(0.,.08,t)*(1.-smoothstep(.45,1.,t))*.88; vU=uv; vec4 q=viewMatrix*vec4(p,1.); float a=g+uT*.6*(h(g+4.)-.5); vec2 c=position.xy; c=mat2(cos(a),-sin(a),sin(a),cos(a))*c; q.xy+=c*ta; gl_Position=projectionMatrix*q; if(vA<.004) gl_Position=vec4(2.,2.,2.,1.); }`, fragmentShader: `varying vec2 vU; varying float vA; uniform float uL; void main(){ vec2 u=vU-.5; float r=length(u)*2., n=.75+.25*sin(u.x*13.+u.y*9.); float a=vA*smoothstep(1.,.15,r)*n; gl_FragColor=vec4(vec3(.82,.84,.84)*uL,a); }` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; scene.add(o); this.jets = o; }
    // les gyrophares, la vanne
    this.mG = new THREE.MeshBasicMaterial({ color: 0x3a1804 }); for (const [x, y, z] of GYRO) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .24, 10), this.mG); m.position.set(x, y + .12, z); scene.add(m); const p = new THREE.Mesh(new THREE.BoxGeometry(.3, .5, .3), this.mF); p.position.set(x, y - .25, z); scene.add(p); }
    { const m = new THREE.MeshStandardMaterial({ color: 0x9c2c1b, roughness: .6, metalness: .3 }), g = this.roue = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(.26, .028, 8, 22), m)); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .035, .035), m); b.rotation.z = k * Math.PI / 3; g.add(b); } g.position.set(VANNE[0], VANNE[1] + 1.12, VANNE[2] + .02); g.rotation.x = -Math.PI / 2 + .25; scene.add(g); }
    this.fum = fumees; this.fumT = 0;
  }
  // un tronçon de fil, de l'arrêt i à l'arrêt j
  bout(i) { const q = ARRETS[i]; return V(q.x, q.y + 2.28, q.z); }
  fil(i, j) { const a = this.bout(i), b = this.bout(j), D = a.distanceTo(b), pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14, p = a.clone().lerp(b, t); p.y -= D * .012 * 4 * t * (1 - t); pts.push(p); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, .024, 5); }
  tendue(i) { const k = this.coupes[i]; return !k || !!this.partie.ligne?.includes(k.id); }
  brancher(p) { this.partie = p; p.ligne ??= []; p.usD ??= {}; this.refaire(); }
  refaire() {
    for (const o of this.seg) { this.scene.remove(o); o.geometry.dispose(); } this.seg = []; const met = g => { const m = new THREE.Mesh(g, this.mF); m.castShadow = true; this.scene.add(m); this.seg.push(m); };
    for (const i in this.coupes) { if (this.tendue(+i)) { met(this.fil(+i, +i + 1)); continue; } for (const [P, Q] of [[this.bout(+i), this.bout(+i + 1)], [this.bout(+i + 1), this.bout(+i)]]) { const d = Q.clone().sub(P).setY(0).normalize(), pts = [P.clone()]; for (const [s, h] of [[.9, -1.2], [1.5, -5], [1.9, -12], [2.3, -20], [3.4, -29.4], [8, -32.5]]) pts.push(P.clone().addScaledVector(d, s).setY(Math.max(.05, P.y + h))); met(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 44, .024, 5)); } }
    this.roue.rotation.z = this.partie.vanne ? 2.4 : 0;
  }
  lattes(o) { const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = V(1, 1, 1), P = V(); let k = 0; for (const t of this.tapis) { Q.setFromEuler(E.set(t.rx, t.ry, 0, 'YXZ')); for (let i = 0; i < t.n; i++) { const s = ((i + .5) * .8 + o) % (t.n * .8); P.copy(t.A).addScaledVector(t.u, s); P.y += .005; this.mL.setMatrixAt(k++, M.compose(P, Q, S)); } } this.mL.instanceMatrix.needsUpdate = true; }
  // à quel point on t'entend, ici et maintenant
  oreille(p) { return p.y < -3 || this.pres <= 0 ? 1 : this.c < PHASE.tourne && this.c > 1 ? .14 : this.c < PHASE.ecoute && this.c >= PHASE.tourne ? 1.6 : 1; }
  // l'arrêt où l'on se tient, et de quel côté on regarde
  arret(p) { for (let i = 0; i < ARRETS.length; i++) { const q = ARRETS[i]; if (Math.abs(q.x - p.x) < 2 && Math.abs(q.z - p.z) < 2 && Math.abs(q.y - p.y) < 1.1) return i; } return -1; }
  sens(i, lacet) { const fx = -Math.sin(lacet), fz = -Math.cos(lacet); let s = 0, b = -9; for (const k of [-1, 1]) { const q = ARRETS[i + k]; if (!q) continue; const a = ARRETS[i], d = Math.hypot(q.x - a.x, q.z - a.z), v = ((q.x - a.x) * fx + (q.z - a.z) * fz) / d; if (v > b) { b = v; s = k; } } return s; }
  points(p, lacet) {
    const l = []; if (Math.abs(p.y - TOP) < 1.2 || Math.abs(p.y - 27.5) < 1) { const i = this.arret(p); if (i >= 0) { const s = this.sens(i, lacet), a = ARRETS[i], b = ARRETS[i + s], d = Math.hypot(b.x - a.x, b.z - a.z), k = s > 0 ? i : i - 1; l.push({ t: this.tendue(k) ? 'poulie' : 'ligne', o: this.coupes[k] || null, i, s, x: p.x + (b.x - a.x) / d * .8, y: p.y + 1.7, z: p.z + (b.z - a.z) / d * .8, r: 2.4 }); } }
    if (!this.partie.vanne && Math.abs(p.x - VANNE[0]) < 3 && Math.abs(p.z - VANNE[2]) < 3) l.push({ t: 'vanne', x: VANNE[0], y: VANNE[1] + 1.0, z: VANNE[2], r: 1.9 });
    if (Math.abs(p.x - SIFFLET[0]) < 3 && Math.abs(p.z - SIFFLET[2]) < 3 && Math.abs(p.y - SIFFLET[1]) < 1.5) l.push({ t: 'sifflet', x: SIFFLET[0] - .5, y: SIFFLET[1] + 1.5, z: SIFFLET[2], r: 2.0 }); return l;
  }
  verbe(c, b) { return c.t === 'vanne' ? 'fermer la vanne' : c.t === 'sifflet' ? (this.c < PHASE.ecoute ? 'attends un peu' : 'tirer le sifflet') : c.t === 'ligne' ? `retendre la ligne : ${Math.min(c.o.n, b.combien('corde'))} corde${c.o.n > 1 ? 's' : ''} sur ${c.o.n}` : b.a('poulie') ? 'accrocher la poulie' : 'regarder le fil'; }
  // renvoie { m : ce qu'on dit, part : [arrêt, sens] si on s'élance, ok : si quelque chose a changé }
  agir(c, b) {
    if (c.t === 'vanne') { this.partie.vanne = 1; this.refaire(); this.son.evt('grince', 1); return { ok: true, m: 'La vapeur retombe. Le chemin est libre.' }; }
    if (c.t === 'sifflet') { if (this.c < PHASE.ecoute) return { m: 'Faut attendre que la pression remonte.' }; this.c = 0; this.sif = false; return { ok: true, m: '' }; }
    if (c.t === 'ligne') { const n = c.o.n; if (b.combien('corde') < n) return { m: n > 1 ? 'Il me faut deux cordes.' : 'Il me faut une corde.' }; b.enlever('corde', n); this.partie.ligne.push(c.o.id); this.refaire(); this.son.evt('accroche'); return { ok: true, m: 'La ligne est tendue.' }; }
    if (!b.a('poulie')) return { m: "Le fil part d'un pylône à l'autre. Avec une poulie, je glisserais dessus." }; if (b.p.usure !== false && !b.marche('poulie')) return { m: 'La poulie est grippée. Ça se répare à un établi.' }; return { ok: true, part: [c.i, c.s] };
  }
  tout() { this.partie.ligne = COUPES.map(c => c.id); this.partie.vanne = 1; this.refaire(); }
  maj(dt, J, actif, jour = 1) {
    const p = J.p, d = Math.hypot(p.x - 270, p.z + 265), la = d < 260 && p.y > -3; this.t += dt; this.uT.value = this.t; this.uL.value = .16 + .84 * jour; this.jets.visible = Math.hypot(p.x - 156, p.z + 296) < 150; const pr = la ? cl((260 - d) / 90, 0, 1) : 0; this.pres = pr; if (!actif) { this.son.usine?.(0, 0); return; }
    // le cycle des machines
    if (la || this.c < PHASE.ecoute) { const av = this.c; this.c += dt; if (this.c > TOUR) { this.c = 0; this.sif = false; } if (this.c < PHASE.siffle && !this.sif) { this.sif = true; if (pr > 0) this.son.sifflet?.({ x: SIFFLET[0], y: 18, z: SIFFLET[2] }, pr); if (la && p.y > -3) { const D = this.partie.usD; if (!D.r) { D.r = 1; this.annonce("L'usine repart toute seule. Avec ce boucan, personne m'entend.", 5); } } this.appeler(p); } if (av < PHASE.tourne && this.c >= PHASE.tourne && la) { const D = this.partie.usD; if (!D.s) { D.s = 1; this.annonce('Plus un bruit. Ils se sont arrêtés, eux aussi.', 4); } } }
    const on = this.c > 2.5 && this.c < PHASE.tourne; this.run += ((on ? 1 : 0) - this.run) * (1 - Math.exp(-dt * (on ? .9 : 1.6))); this.son.usine?.(this.run * pr, dt); this.mG.color.setRGB(...(this.c < PHASE.tourne && Math.sin(this.t * 7.5) > .1 ? [3.2, 1.1, .12] : [.05, .02, .01]));
    if (this.run > .02 && la) { this.pas += this.run * 1.9 * dt; this.lattes(this.pas % .8); // on avance avec le tapis
      if (J.sol) for (const t of this.tapis) { const x = p.x - t.A.x, y = p.y - t.A.y, z = p.z - t.A.z, s = x * t.u.x + y * t.u.y + z * t.u.z; if (s < -.2 || s > t.L + .1) continue; const l = Math.abs((x * t.u.z - z * t.u.x) / t.H), h = y - (x * t.u.x + z * t.u.z) / (t.H * t.H) * t.u.y; if (l > .86 || Math.abs(h) > .7) continue; const v = this.run * 1.9 * dt, X = p.x + t.u.x * v, Y = p.y + t.u.y * v, Z = p.z + t.u.z * v; if (this.C.libre(X, Y + .35, Z, .28, 1.2)) { p.x = X; p.y = Y + .004; p.z = Z; } break; } }
    // la vapeur : elle siffle, puis elle sort. Toujours dans le même ordre
    if (this.jets.visible) { this.touche = Math.max(0, this.touche - dt); const T = this.run > .5 ? 3.6 : 5.6; JETS.forEach(([x, y, z], j) => { const f = this.partie.vanne ? 9 : (this.t + j * T * .38) % T, e = f < 1.1 ? .36 : f < 2.7 ? 1 : 0; const u = this.uJ.value, av = u[j]; u[j] = e; if (e === 1 && av < 1 || e === .36 && av === 0) this.son.vapeur?.({ x, y, z }, e === 1); if (e === 1 && !this.touche && Math.hypot(p.x - x, p.z - z) < .95 && p.y > y - .6 && p.y < y + 2.6) { this.touche = 1.2; this.blesser(26); J.v.y = Math.max(J.v.y, 2.2); const s = p.x >= x ? 1 : -1; J.v.x += s * 2.4; J.v.z += (p.z >= z ? 1 : -1) * 3.2; J.sol = false; J.etat = 'air'; } }); }
  }
  // les machines attirent ceux d'en bas
  appeler(p) { for (const a of this.inf.L || []) { if (!a.actif || a.pv <= 0 || a.fixe || a.y > 5 || a.y < -3 || a.et === 'chasse' || a.et === 'attaque' || Math.hypot(a.x - 270, a.z + 265) > 240 || Math.random() > .62) continue; const m = MACHINES.reduce((q, k) => Math.hypot(a.x - k[0], a.z - k[1]) < Math.hypot(a.x - q[0], a.z - q[1]) ? k : q); a.et = 'cherche'; a.cx = m[0] + (Math.random() - .5) * 9; a.cz = m[1] + (Math.random() - .5) * 5; a.t = 30; a.bl = 0; } }
}
