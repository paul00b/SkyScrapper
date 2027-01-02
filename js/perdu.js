// Au début d'une étape, un coup d'oeil sur la direction, puis plus rien. Quand je tourne en rond : d'abord un bruit du bon côté, puis une fenêtre qui s'allume, puis une pensée, et seulement après une flèche
const NEUF = ['metal', 'chute', 'cloche'];
export class Perdu {
  constructor(A) { this.A = A; this.id = null; this.t = 0; this.d0 = 1e9; this.niv = 0; this.tB = 0; this.s0 = ''; this.rappel = 0; }
  // vrai quand la flèche doit se voir
  get fleche() { return this.niv >= 3 || this.rappel > 0; }
  raz() { this.t = 0; this.niv = 0; this.tB = 0; }
  // q : l'étape. c : l'endroit. s : tout ce qui bouge quand on avance. marche : je me déplace. gele : ce n'est pas le moment
  // fuit : on me court après. Le temps compte encore, mais je ne parle pas
  maj(dt, { q, c, s, J, h, tot, marche, gele, fuit, cam }) {
    this.rappel = Math.max(0, this.rappel - dt); if (!q) return; const d = c ? Math.hypot(c.x - J.p.x, c.z - J.p.z) : 0;
    if (q.id !== this.id) { this.id = q.id; this.raz(); this.d0 = d; this.s0 = s; this.rappel = Math.max(this.rappel, 11); return; } if (s !== this.s0) { this.s0 = s; this.raz(); this.d0 = d; return; } if (d < this.d0 - 15) { this.d0 = d; if (this.niv < 3) this.raz(); }
    if (gele || !marche) return; this.t += dt * (c && d < 30 ? 2.5 : 1) * (fuit ? .6 : 1); // tout près, c'est l'objet que je ne vois pas : l'aide vient plus vite
    const k = tot ? .6 : 1, t = this.t, A = this.A;
    if (c && d > 25 && t > 40 * k && (this.tB -= dt) < 0) { this.tB = 38; const l = Math.min(d, 48), x = J.p.x + (c.x - J.p.x) / d * l, z = J.p.z + (c.z - J.p.z) / d * l; A.son.lieu(NEUF[Math.floor(Math.random() * 2)], { x, y: J.p.y + 3, z }); }
    if (this.niv < 1 && t > 65 * k) { this.niv = 1; if (c && d > 70 && (h > 19.2 || h < 6)) A.fenetre?.({ x: (c.x - J.p.x) / d, z: (c.z - J.p.z) / d }); }
    if (this.niv < 2 && t > 90 * k) { this.niv = 2; if (!fuit) A.annonce(c ? `Je tourne en rond, là. ${c.n}, c'était par où ?` : q.ou || q.t, c ? 4.5 : 7); }
    if (this.niv < 3 && t > 110 * k) this.niv = 3;
  }
}
