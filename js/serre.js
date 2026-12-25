// Les modèles sont rangés serrés : chaque nombre est écrit comme l'écart avec le précédent de la même colonne, en un ou deux caractères
// En-tête : nombre de valeurs, colonnes, ordre (0 tel quel, 1 écart, 2 écart d'écart), 1 si une colonne après l'autre, échelle. « i » : triangles
export function deplier(s, T = Float32Array, conv = null) {
  const h = s.indexOf(';'), [n, w, ordre, plan, ech] = s.slice(0, h).split(',').map(Number), out = new T(n); let k = h + 1;
  const lit = () => { let v = 0, m = 1; for (;;) { let c = s.charCodeAt(k++) - 35; if (c > 57) c--; if (c < 45) return v + c * m; v += (c - 45) * m; m *= 46; } };
  if (plan === 9) { let haut = 0; for (let i = 0; i < n; i++) { const c = lit(); out[i] = haut - c; if (!c) haut++; } return out; }
  const met = ech ? (conv ? v => conv(v / ech) : v => v / ech) : v => v, a = new Int32Array(w), b = new Int32Array(w), l = n / w;
  for (let q = 0; q < n; q++) { const c = plan ? Math.floor(q / l) : q % w, i = plan ? (q % l) * w + c : q, z = lit(); let v = z & 1 ? -(z + 1) / 2 : z / 2; if (ordre) { v += ordre === 1 ? a[c] : 2 * a[c] - b[c]; b[c] = a[c]; a[c] = v; } out[i] = met(v); }
  return out;
}
// une direction rangée sur deux nombres au lieu de trois
export function normales(s) { const q = deplier(s, Float32Array), n = q.length / 2, o = new Int8Array(n * 3); for (let i = 0; i < n; i++) { let x = q[i * 2], y = q[i * 2 + 1]; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const a = x; x = (1 - Math.abs(y)) * (a < 0 ? -1 : 1); y = (1 - Math.abs(a)) * (y < 0 ? -1 : 1); } const l = 127 / Math.hypot(x, y, z); o[i * 3] = Math.round(x * l); o[i * 3 + 1] = Math.round(y * l); o[i * 3 + 2] = Math.round(z * l); } return o; }
