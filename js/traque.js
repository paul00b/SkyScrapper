// En bas, tout court plus vite que toi. Le jour, on passe sans bruit. La nuit, ils sont tous debout et ils te cherchent
import { surEau } from './quartiers.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), M = Math.random;
export const BAS = 5.5; // sous cette hauteur, on est dans la rue

export class Traque {
  constructor(A) { this.A = A; this.k = 0; this.t = 0; this.tV = 0; this.peur = 0; this.tC = 0; this.dit = {}; this.n = 0; this.ph = 0; }
  // la nuit, dans la rue ou au rez-de-chaussée, à découvert ou presque
  // au-dessus de l'eau, la meute ne vient pas : c'est une autre affaire
  bas(p) { return p.y < BAS && p.y > -3 && !surEau(p.x, p.z); }
  dehors(p, nuit) { return this.bas(p) && nuit > .5; }
  // calme : la musique de la tour couvre tout, la meute ne se forme pas
  maj(dt, J, nuit, h, jour, actif, calme) {
    const { inf, son, annonce } = this.A, p = J.p, en = actif && inf.reglage.part > 0, rue = en && !calme && this.dehors(p, nuit);
    // la peur : le plus proche de ceux qui te courent après
    let d0 = 99, n = 0; if (en) for (const a of inf.L) if (a.actif && a.pv > 0 && (a.et === 'chasse' || a.et === 'attaque' || a.et === 'bondit' || a.et === 'hurle')) { const d = Math.hypot(a.x - p.x, (a.y - p.y) * 1.5, a.z - p.z); if (d < 48) n++; if (d < d0) d0 = d; }
    const but = n ? cl(1.12 - d0 / 34, .22, 1) : rue ? .20 + .25 * this.k : 0; this.peur += (but - this.peur) * (1 - Math.exp(-dt * (but > this.peur ? 3.2 : .55))); this.n = n;
    if (this.peur > .3 && (this.tC -= dt) < 0) { this.tC = 1.0 - .58 * this.peur; son.evt('coeur'); this.ph = 1; } this.ph = Math.max(0, this.ph - dt * 3.2); son.traque?.(this.peur, n);
    if (!en) return;
    // prévenir, une fois par soir, et seulement si on est en bas
    if (this.bas(p)) { const D = this.dit; if (h > 18.3 && h < 20.4 && D.soir !== jour) { D.soir = jour; annonce('La nuit tombe. Il faut que je remonte, maintenant.', 5); } if (rue && D.nuit !== jour + (h < 12 ? -1 : 0)) { D.nuit = jour + (h < 12 ? -1 : 0); annonce('Ils sont tous réveillés. Il faut que je coure.', 5); this.appels(p, 5); this.tV = 5; } }
    if (!rue) { this.k = Math.max(0, this.k - dt / 14); if (nuit < .3 || p.y > 14) this.ranger(p, nuit); return; }
    this.k = Math.min(1, this.k + dt / 34); if ((this.tV -= dt) > 0) return; this.tV = 13 - 7 * this.k; // la meute se rapproche, de plus en plus souvent
    inf.sentir(p, 55 + 35 * this.k); const la = inf.L.reduce((q, a) => q + (a.meute && !a.parti && a.pv > 0 ? 1 : 0), 0), veut = Math.min(12 - la, 2 + Math.round(2 * this.k)); for (let i = 0; i < veut; i++) inf.venir(M() < .3 + .35 * this.k ? 'coureur' : null, p, 1, 26, 46, p, 1); if (M() < .55) this.appels(p, 1);
  }
  appels(p, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + M() * 1.2, r = 24 + M() * 34; setTimeout(() => this.A.son.voix(M() < .5 ? 'hurle' : 'cri', { x: p.x + Math.sin(a) * r, y: 1.6, z: p.z + Math.cos(a) * r }, .8 + M() * .4, 1.2), i * 260 + M() * 200); } }
  // au matin, ou quand tu es remonté, la meute se disperse, loin des yeux
  ranger(p, nuit) { const L = this.A.inf.L; for (let i = L.length - 1; i >= 0; i--) { const a = L[i]; if (!a.meute) continue; const d = Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z); if (d > 60 || (nuit < .3 && a.et !== 'chasse' && d > 34)) L.splice(i, 1); } }
}
