// De quoi est fait ce qu'on touche : le sol sous le pied, le mur sous le crochet. Sert aux sons
import { solY, surEau } from './quartiers.js';

const C16 = 16, cl = (v, a, b) => v < a ? a : v > b ? b : v;
export function creerMatiere(monde, C) {
  // les carrés d'herbe, rangés par cases. Le semis du centre-ville est trop épars pour compter
  const G = new Map(); for (const h of monde.herbes || []) { if (h.w > 200 && h.d > 200) continue; const q = { x: h.x, z: h.z, a: h.w / 2 + .15, b: h.d / 2 + .15, y: h.y, k: h.n / Math.max(.5, h.w * h.d) }; for (let i = Math.floor((q.x - q.a) / C16); i <= Math.floor((q.x + q.a) / C16); i++) for (let j = Math.floor((q.z - q.b) / C16); j <= Math.floor((q.z + q.b) / C16); j++) { const c = i * 4096 + j, l = G.get(c); l ? l.push(q) : G.set(c, [q]); } }
  const herbe = (x, y, z) => { let s = 0; for (const q of G.get(Math.floor(x / C16) * 4096 + Math.floor(z / C16)) || []) if (Math.abs(x - q.x) < q.a && Math.abs(z - q.z) < q.b && Math.abs(y - q.y) < .8) s += q.k; return s; };
  const parc = (x, z) => x > 36 && z > 36 && Math.max(x, z) < 152;
  // le numéro de matière du dessin donne la matière du son
  const sousPied = b => { if (b.pont) return b.pont.tole ? 'tole' : 'planche'; const t = b.t; if (t === undefined) return 'beton'; const T = Math.floor(t + .001), m = Math.round((t - T) * 20); if (T === 4) return 'tole'; if (T === 5) return 'dalle'; if (T === 8) return b.g < 100 ? 'parquet' : b.g < 145 ? 'carrelage' : 'beton'; if (T === 9) return ['planche', 'tapis', 'planche', 'tapis', 'planche', 'tapis', 'tole', 'carrelage'][m] || 'planche'; return 'beton'; };
  const touche = b => { if (b.pont) return b.pont.tole ? 'metal' : 'bois'; const t = b.t; if (t === undefined) return 'pierre'; const T = Math.floor(t + .001), m = Math.round((t - T) * 20); if (T === 4) return 'metal'; if (T === 2) return 'verre'; if (T === 9) return ['bois', 'tissu', 'bois', 'bois', 'metal', 'tissu', 'metal', 'pierre'][m] || 'bois'; return 'pierre'; };
  return {
    sol(p, o = {}) {
      const x = p.x, y = p.y, z = p.z, h = C.rayon(x, y + .5, z, 0, -1, 0, 1.3), dehors = 1 - (o.dedans || 0), S = { m: 'beton', herbe: 0, mouille: (o.pluie || 0) * dehors, poussiere: (o.dedans || 0) > .5 ? 1 : 0 };
      if (o.eau) { S.m = 'eau'; S.mouille = 0; return S; } if (!h) return S;
      if (h.sol) { if (parc(x, z)) { S.m = 'herbe'; return S; } if (Math.max(Math.abs(x), Math.abs(z)) > 468) { S.m = 'terre'; S.herbe = .6; return S; } S.m = solY(x, z) < -.3 ? 'terre' : 'bitume'; } else { S.m = sousPied(h.b); if (y < -3) S.mouille = Math.max(S.mouille, Math.random() < .22 ? .7 : 0); }
      const k = herbe(x, h.sol ? 0 : y, z); if (k > 1.2) { S.herbe = .9; if (S.m === 'bitume') S.m = 'herbe'; } else S.herbe = Math.random() < k ? .75 : 0; return S;
    },
    choc(p) { if (!p) return null; let best = null, D = -1; for (const b of C.proches(p.x - .3, p.x + .3, p.y - .3, p.y + .3, p.z - .3, p.z + .3)) { const c = C.capsule(b, p.x, p.y - .25, p.z, .25, .5); if (c && c.d > D) { D = c.d; best = b; } } return best ? touche(best) : 'pierre'; },
    // ce qui nous entoure : la hauteur, la verdure, l'eau
    cadre(p) { let v = parc(p.x, p.z) && p.y < 6 ? 1 : 0, e = 0; for (let i = 0; i < 12; i++) { const a = i * .5236, r = i % 2 ? 7 : 14, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; v += Math.min(1, herbe(x, p.y, z) * .8) / 10; if (surEau(x, z)) e += i % 2 ? .18 : .09; } return { h: Math.max(0, p.y), vert: cl(v, 0, 1), eau: cl(e, 0, 1) * cl(1 - Math.abs(p.y) / 15, 0, 1) }; },
  };
}
