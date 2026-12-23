// Le crochet et sa corde : où il tient, et la descente en rappel le long des murs
import * as THREE from 'three';
import { LISSE } from './murs.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, doux = t => t * t * (3 - 2 * t);
const R = .30, H = 1.78, MAIN = 1.45;
// la hauteur du dessus à cet endroit, ou rien si c'est le vide
const dessus = (C, x, y, z, haut, bas) => { const r = C.rayon(x, y + haut, z, 0, -1, 0, haut + bas); return r && r.ny > .5 ? y + haut - r.t : null; };

/* ------------------------------------------------------------------ le bord d'un toit
   On avance dans une direction jusqu'à trouver le vide, en passant par-dessus un muret s'il y en a un.
   Renvoie où le crochet se prend (q), vers où est le vide (n), et où le corps passe (o). */
export function bord(C, p, dx, dz, port = 1.5, prof = 2.4) {
  const m = C.rayon(p.x, p.y + 1.35, p.z, dx, 0, dz, port + .6, false), max = m ? Math.min(port, m.t - .3) : port, haut = s => dessus(C, p.x + dx * s, p.y, p.z + dz * s, 1.3, prof);
  let a = 0, b = 0, y = p.y; for (b = .1; b <= max + 1e-6; b += .1) { const h = haut(b); if (h === null) break; a = b; y = h; } if (b > max + 1e-6) return null;
  for (let k = 0; k < 5; k++) { const c = (a + b) / 2, h = haut(c); if (h === null) b = c; else { a = c; y = h; } }
  const ex = p.x + dx * a, ez = p.z + dz * a; let n = null; for (const d of [.3, .1, .7]) { const r = C.rayon(ex + dx * .8, y - d, ez + dz * .8, -dx, 0, -dz, 1.2, false); if (r && Math.abs(r.ny) < .4) { n = V(r.nx, 0, r.nz).normalize(); break; } } n ??= V(dx, 0, dz);
  if (n.x * dx + n.z * dz < .3 || Math.max(Math.abs(ex), Math.abs(ez)) > LISSE) return null; const ox = ex + n.x * .60, oz = ez + n.z * .60;
  if (!C.libre(ox, y - 2.1, oz, R * .92, 3.8) || !C.libre(ex, y + .03, ez, R * .8, H) || !C.libre(p.x, Math.max(y, p.y) + .03, p.z, R * .85, H)) return null;
  return { q: V(ex + n.x * .02, y + .03, ez + n.z * .02), n, y, d: a, o: V(ox, y, oz) };
}
// le bord le plus proche, là où on regarde. On préfère partir droit
export function bordDevant(C, p, lacet, port = 1.35) {
  for (const a of [0, .55, -.55]) { const b = bord(C, p, -Math.sin(lacet + a), -Math.cos(lacet + a), port); if (b) return bord(C, p, b.n.x, b.n.z, port) || b; } return null;
}

/* ------------------------------------------------------------------ où le crochet se prend : presque partout, sauf sur un mur plat ou par terre */
const basse = (C, x, y, z) => { const r = C.rayon(x, y + .06, z, 0, -1, 0, .5); return !!r; }; // trop près du sol : un trottoir, une marche
const LARGE = Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * 6.283), Math.sin(i / 16 * 6.283)]);
// au bord de cette surface, dans un petit rayon : là où le crochet finit par se prendre
function lisiere(C, x, y, z, rayon) { let best = null; for (const [dx, dz] of LARGE) for (let s = .15; s <= (best ? best.s - .05 : rayon); s += .15) { const h = dessus(C, x + dx * s, y, z + dz * s, .6, .55); if (h === null) { best = { s, q: V(x + dx * (s - .1), y + .04, z + dz * (s - .1)), n: V(dx, 0, dz) }; break; } if (h > y + .3) break; } return best; }
export function prise(j, p, h, pts) {
  const C = j.C, P = j.p; if (Math.max(Math.abs(p.x), Math.abs(p.z)) > LISSE) return null;
  if (h.ny < -.5) { const m = j.boiteEn(p); if (!m || m.hy > .4) return null; const b = lisiere(C, p.x, m.y1 ?? p.y + m.hy * 2, p.z, 1.2); return b ? { q: b.q, n: b.n } : null; } // le dessous d'un balcon, d'une poutre
  if (Math.abs(h.ny) < .6) {
    const L = Math.hypot(h.nx, h.nz) || 1, nx = h.nx / L, nz = h.nz / L, devant = y => !basse(C, p.x + nx * .22, y, p.z + nz * .22), n = V(nx, 0, nz);
    // un rebord juste au-dessus : le haut du mur, un muret, un capot, une rambarde
    const r = C.rayon(p.x - nx * .2, p.y + 1.45, p.z - nz * .2, 0, -1, 0, 1.6); if (r && r.ny > .6 && r.t > .05) { const y = p.y + 1.45 - r.t; if (devant(y)) return { q: V(p.x + nx * .05, y + .03, p.z + nz * .05), n }; }
    if (!devant(p.y)) return null; const i = Math.floor(p.x / 6), k = Math.floor(p.z / 6); // du lierre, une échelle
    for (let a = i - 1; a <= i + 1; a++) for (let b = k - 1; b <= k + 1; b++) for (const v of j.G.get(a * 4096 + b) || []) { if (p.y > v.y + .2 || p.y < v.y - v.l) continue; const dx = p.x - v.x, dz = p.z - v.z; if (Math.abs(dx * v.nx + dz * v.nz) < .7 && Math.abs(dx * v.nz - dz * v.nx) < v.w / 2 + .2) return { q: p.clone(), n }; }
    const f = fenetre(j, p); if (f && devant(f)) return { q: V(p.x, f, p.z), n }; // un appui de fenêtre
    const b = C.rayon(p.x - nx * .72, p.y, p.z - nz * .72, nx, 0, nz, .72, false); if (b && b.t > .03 && .72 - b.t < .46) return { q: p.clone(), n }; // quelque chose d'assez fin pour s'enrouler
    for (const s of [1, -1]) { const x = p.x + nz * s * .34, z = p.z - nx * s * .34; if (!C.rayon(x + nx * .3, p.y, z + nz * .3, -nx, 0, -nz, .6, false)) return { q: V(p.x + nz * s * .2, p.y, p.z - nx * s * .2), n }; } // l'angle d'un mur, le bord d'une ouverture
    return null;
  }
  // une surface : le crochet racle en revenant vers toi, jusqu'à ce que quelque chose l'arrête
  const dx = P.x - p.x, dz = P.z - p.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L; let x = p.x, z = p.z, y = p.y; const memeSol = Math.abs(P.y - p.y) < .5, bout = Math.min(9, L - (memeSol ? 1.2 : 0));
  for (let s = 0; s < bout; s += .18) {
    const c = C.rayon(x, y + .13, z, ux, 0, uz, .3, false); if (c && Math.abs(c.ny) < .5 && !basse(C, x + ux * .4, y + .55, z + uz * .4 )) return { q: V(x + ux * c.t, y + .14, z + uz * c.t), n: V(ux, 0, uz) };
    const X = x + ux * .18, Z = z + uz * .18, r = C.rayon(X, y + .9, Z, 0, -1, 0, 2.2); if (!r || y + .9 - r.t < y - .45) return basse(C, X, y, Z) ? null : { q: V(x, y + .04, z), n: V(ux, 0, uz) };
    y = y + .9 - r.t; x = X; z = Z; if (Math.round(s / .18) % 2 === 0) pts.push(V(x, y + .05, z)); if (r.sol) break;
  }
  if (h.sol) return null; const b = lisiere(C, p.x, p.y, p.z, 2.2); return b ? { q: b.q, n: b.n } : null;
}
// les façades ont des fenêtres à chaque étage : la hauteur de l'appui le plus proche, ou du premier au-dessus de « mini »
function fenetre(j, p, mini) { const m = j.boiteEn(p); if (!m || !(m.t >= 1 && m.t <= 3) || m.hy <= 3) return null; const base = m.y - m.hy, s = m.t === 2 ? .74 : .95, k = (p.y - base - s) / 3.4, y = base + s + 3.4 * (mini === undefined ? Math.round(k) : Math.ceil((mini - base - s) / 3.4)); return y > base + .3 && y < m.y + m.hy - .4 ? y : null; }

// les câbles tendus entre les immeubles : on les découpe en petits bouts, rangés par cases de 8 m
export function cables(l) { const M = new Map(); for (const [a, b, f] of l || []) { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.ceil(d / 1.2)); let av = null; for (let i = 0; i <= n; i++) { const t = i / n, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - f * 4 * t * (1 - t), lerp(a[2], b[2], t)]; if (av) { const k = Math.floor((av[0] + q[0]) / 16) * 4096 + Math.floor((av[2] + q[2]) / 16); (M.get(k) || M.set(k, []).get(k)).push([av, q]); } av = q; } } return M; }
export function cable(M, p, d) { const i = Math.floor(p.x / 8), k = Math.floor(p.z / 8); for (let a = i - 1; a <= i + 1; a++) for (let b = k - 1; b <= k + 1; b++) for (const [A, B] of M.get(a * 4096 + b) || []) { const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], t = clamp(((p.x - A[0]) * ux + (p.y - A[1]) * uy + (p.z - A[2]) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1), x = A[0] + ux * t, y = A[1] + uy * t, z = A[2] + uz * t; if ((p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2 < d * d) return V(x, y, z); } return null; }

/* ------------------------------------------------------------------ le rappel */
export const portee = j => j.S.portee;
// passer le bord : b vient de bord()
export function passer(j, b) {
  const p = j.p.clone(); j.corde = { q: b.q.clone(), n: b.n.clone(), l: portee(j), t: 0, enr: 0, main: true, rap: true, retour: p, nr: b.n.clone() }; j.tir = null; j.fronde = 0; j.monte = null; j.etat = 'rappel'; j.sol = false; j.v.set(0, 0, 0); j.accroupi = false;
  const s = b.q.clone().addScaledVector(b.n, -.12); s.y = b.y + .02; const o = b.o.clone(); o.y = b.y - .35; const f = b.o.clone(); f.y = b.y - 1.95;
  j.rap = { n: b.n.clone(), el: 0, vo: 0, passe: { pts: [p, s, o, f], T: .95 + Math.max(0, b.y - p.y) * .3, t: 0 } }; j.evt('accroche', b.q); return true;
}
// déjà pendu contre un mur : on pose les pieds dessus
export function poser(j, n) { j.rap = { n: V(n.x, 0, n.z).normalize(), el: 0, vo: 0 }; j.corde.rap = true; j.etat = 'rappel'; j.v.multiplyScalar(.5); }
// en l'air au bout d'une corde, assez calme et contre un mur : on passe en rappel tout seul
export function colle(j) {
  const c = j.corde; if (c?.rap && c.retour && j.e?.vite && !j.sol && c.q.distanceTo(j.main()) < 1.9) { poser(j, c.nr); return finir(j); } if (!c || !(c.main || c.rap) || c.t < .2 || j.sol || j.v.length() > 4.2 || c.q.y < j.p.y + 1.9) return false; const n = j.tMur < .15 && j.mur ? j.mur : c.nr; if (!n) return false;
  const r = j.C.rayon(j.p.x, j.p.y + .9, j.p.z, -n.x, 0, -n.z, 1.1, false); if (!r || Math.abs(r.ny) > .4) return false; const o = Math.hypot(c.q.x - j.p.x, c.q.z - j.p.z); if (o > 1 + (c.q.y - j.p.y - MAIN) * .6) return false; poser(j, n); return true;
}
export function lacher(j) { const n = j.rap?.n; j.rap = null; j.corde = null; j.tir = null; j.etat = 'air'; if (n) j.v.addScaledVector(n, 1.4); j.evt('lache'); }
// un endroit où entrer, juste devant : une fenêtre ouverte, un balcon, un étage sans mur
export function entree(j) {
  const { C, p } = j, n = j.rap.n; for (const f of [.75, 1.05, 1.4, 1.8]) { const x = p.x - n.x * f, z = p.z - n.z * f, r = C.rayon(x, p.y + 1.3, z, 0, -1, 0, 2.1); if (!r || r.ny < .7 || r.sol) continue; const y = p.y + 1.3 - r.t; if (!C.libre(x, y + .02, z, R * .85, H) || C.rayon(p.x, Math.max(y, p.y) + 1, p.z, -n.x, 0, -n.z, f, false)) continue; if (y > p.y ? j.passage(p.x, p.y, p.z, { x, y: y + .02, z }) : C.libre(p.x, y + .02, p.z, R * .6, H * .92)) return V(x, y + .02, z); } return null;
}
// au bout de la corde : on la secoue, elle tombe, on la reprend sur l'appui de fenêtre d'à côté
export function raccrocher(j) {
  const { C, p, corde: c } = j, n = j.rap.n; let q = null; const r = C.rayon(p.x, p.y + 1.2, p.z, -n.x, 0, -n.z, 1.6, false); if (r && Math.abs(r.ny) < .4) {
    const x = p.x - n.x * (r.t + .04), z = p.z - n.z * (r.t + .04), y = fenetre(j, V(x, p.y + 1.2, z), p.y + MAIN + .15); if (y && y < c.q.y - .6 && !C.rayon(p.x, p.y + 1.2, p.z, 0, 1, 0, y - p.y - 1.2, false)) q = V(x + n.x * .05, y, z + n.z * .05);
    if (!q) { const d = C.rayon(x, p.y + 4.4, z, 0, -1, 0, 4.4 - MAIN - .2, false); if (d && d.ny > .6 && d.t > .05 && p.y + 4.4 - d.t < c.q.y - .6) q = V(x + n.x * .05, p.y + 4.43 - d.t, z + n.z * .05); }
    if (!q) for (const v of vignes(j)) if (p.y + 1.9 < v.y && p.y + 1.9 > v.y - v.l && Math.abs((x - v.x) * v.nx + (z - v.z) * v.nz) < .5 && Math.abs((x - v.x) * v.nz - (z - v.z) * v.nx) < v.w / 2) { q = V(x + n.x * .05, p.y + 1.9, z + n.z * .05); break; } }
  // devant une ouverture : l'appui ou le bord de l'étage du dessus
  if (!q) for (const f of [.75, 1, 1.3]) { let h = p.y + 4.9; for (let k = 0; k < 3 && !q; k++) { const d = C.rayon(p.x - n.x * f, h, p.z - n.z * f, 0, -1, 0, h - p.y - MAIN - .15, false); if (!d) break; const y = h - d.t; h = y - .02; if (d.ny < .6 || y > c.q.y - .6) continue; const m = C.rayon(p.x, y - .06, p.z, -n.x, 0, -n.z, f + .1, false); if (m && Math.abs(m.ny) < .4 && !C.rayon(p.x, p.y + 1.2, p.z, 0, 1, 0, y - p.y - 1.1, false)) q = V(p.x - n.x * (m.t - .02), y + .03, p.z - n.z * (m.t - .02)); } if (q) break; }
  if (!q) { j.evt('rienIci'); return false; } c.q.copy(q); c.t = 0; j.rap.bout = 0; c.retour = null; j.evt('accroche', q); return true;
}
const vignes = j => { const l = [], i = Math.floor(j.p.x / 6), k = Math.floor(j.p.z / 6); for (let a = i - 1; a <= i + 1; a++) for (let b = k - 1; b <= k + 1; b++) l.push(...(j.G.get(a * 4096 + b) || [])); return l; };

export function pasRappel(j, dt, e) {
  const r = j.rap, c = j.corde, { C, p, v, S } = j, n = r.n; c.t += dt; j.tAir = 0; j.sol = false; c.enr = 0;
  if (r.passe) { // le passage du bord est dessiné d'avance, sur un chemin vérifié libre
    const q = r.passe; q.t += dt / q.T; const t = Math.min(1, q.t), k = q.pts.length - 1, u = t * k, i = Math.min(k - 1, Math.floor(u)), f = doux(u - i), a = q.pts[i], b = q.pts[i + 1]; p.lerpVectors(a, b, f); if (i === 0 && !q.fini) p.y = lerp(a.y, b.y, Math.min(1, f * 1.5)); if (i === 1 && !q.fini) { p.x = lerp(a.x, b.x, Math.min(1, f * 1.3)); p.z = lerp(a.z, b.z, Math.min(1, f * 1.3)); p.y = lerp(a.y, b.y, f * f); } v.set(0, 0, 0); r.effort = 1.6; if (t < 1) return; r.passe = null;
    if (q.fini) { j.rap = null; j.corde = null; j.etat = 'sol'; j.sol = true; j.n.set(0, 1, 0); j.tSol = 0; j.evt('lache'); } return;
  }
  const mur = (x, z, L) => { let m = null; for (const h of [.3, 1.0]) { const q = C.rayon(x, p.y + h, z, -n.x, 0, -n.z, L, false); if (q && Math.abs(q.ny) < .4 && (!m || q.t < m.t)) m = q; } return m; }, m = mur(p.x, p.z, r.el ? 5 : 1.9);
  if (m && !r.el) { const k = m.nx * n.x + m.nz * n.z; if (k > .5 && k < .9999) { n.x = lerp(n.x, m.nx, Math.min(1, dt * 8)); n.z = lerp(n.z, m.nz, Math.min(1, dt * 8)); n.normalize(); } }
  const tx = n.z, tz = -n.x, w = j.veut, monte = -(w.x * n.x + w.z * n.z) * j.force, lat = (w.x * tx + w.z * tz) * j.force, h = c.q.y - p.y - MAIN, off = (p.x - c.q.x) * tx + (p.z - c.q.z) * tz, LM = portee(j), L = Math.hypot(c.q.x - p.x, h, c.q.z - p.z), up = clamp(S.traction, 1.5, 4.5);
  if (e.saut) { // en haut on se hisse, devant une ouverture on entre, sinon on pousse sur le mur
    j.tSaut = 9; const b = r.entre || entree(j); if (h < 1.5 && finir(j)) return; if (b) { const M = V(-n.x, 0, -n.z); j.monte = b.y > p.y + .05 ? { a: p.clone(), b, t: 0, T: .3 + (b.y - p.y) * .2, m: M, v: 1.5 } : { a: p.clone(), b, t: 0, T: .4, m: M, v: 1.5 }; j.rap = null; j.corde = null; j.etat = 'monte'; j.evt('monte'); return; } if (!r.el) { r.el = 1; r.vo = 4.6; r.tEl = 0; j.evt('saut'); } }
  let vy = 0; if (monte > .2) vy = up * monte * (e.vite ? 1.5 : 1); else if (monte < -.2) vy = 3.1 * monte * (e.vite ? 1.7 : 1); else if (e.vite) vy = up; if (e.descend) vy = -4.6;
  if (vy > 0 && h < .5) { if (finir(j)) return; vy = 0; } if (r.el) vy = monte > .2 || L > LM - .3 ? Math.min(vy, 0) : -6;
  if (vy < 0 && L >= LM - .05) { vy = 0; if (!r.bout) { r.bout = 1; j.evt('bout'); } } else if (L < LM - .8) r.bout = 0;
  let vt = lat * 2 * (e.vite ? 1.4 : 1); const lim = .6 + Math.max(0, h) * .5; if (off * vt > 0 && Math.abs(off) > lim) vt = 0; if (Math.abs(off) > lim + .15) vt = -Math.sign(off) * Math.min(1.6, (Math.abs(off) - lim) * 2.5); if (vt && m && !r.el && !mur(p.x + tx * Math.sign(vt) * .42, p.z + tz * Math.sign(vt) * .42, 1.9)) vt = 0;
  let vn; if (r.el) { r.tEl += dt; r.vo -= 11.5 * dt; vn = r.vo; if (r.vo < 0 && ((m && m.t < .72) || r.tEl > 1.6)) { r.el = 0; vn = 0; j.choc = .10; j.evt('pas', 1); } }
  else if (m) vn = clamp((.62 - m.t) * 9, -2.6, 2.6); else vn = clamp((.52 - ((p.x - c.q.x) * n.x + (p.z - c.q.z) * n.z)) * 3, -1.4, 1.4);
  const k = 1 - Math.exp(-dt * 11); r.vy = lerp(r.vy || 0, vy, k); r.vt = lerp(r.vt || 0, vt, k); r.vn = r.el ? vn : lerp(r.vn || 0, vn, 1 - Math.exp(-dt * 16)); v.set(n.x * r.vn + tx * r.vt, r.vy, n.z * r.vn + tz * r.vt); r.effort = r.el ? 0 : Math.abs(r.vy) + Math.abs(r.vt); c.l = Math.min(LM + .3, L + .05); c.nr = n;
  if ((r.tI = (r.tI || 0) - dt) < 0) { r.tI = .12; r.entre = r.el ? null : entree(j); j.indice = r.entre ? 'entrer' : r.bout ? 'bout' : 'rappel'; }
}
// revenir sur le toit
function finir(j) {
  const r = j.rap, c = j.corde, R0 = c.retour; if (!R0 || Math.hypot(j.p.x - c.q.x, j.p.z - c.q.z) > 2.2) { if (j.rebord(c)) { j.rap = null; return true; } if (!R0) return false; }
  const p = j.p.clone(), a = c.q.clone().addScaledVector(r.n, .6), b = a.clone(), s = c.q.clone().addScaledVector(r.n, -.12); a.y = clamp(p.y, c.q.y - 2, c.q.y - .3); b.y = c.q.y - .15; r.passe = { pts: [p, a, b, s, R0], T: 1.15, t: 0, fini: 1 }; return true;
}
