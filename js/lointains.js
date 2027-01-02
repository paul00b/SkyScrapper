// Les bêtes, le lointain, les usines, la radio, le cœur, le vent : de vrais enregistrements (domaine public), chargés une fois la partie lancée.
// Les sons fabriqués de son.js ne servent plus que si un fichier n'arrive pas
import { Son as Fabrique } from './son.js';
import { Son as Proche, GESTES, LIEUX } from './bruitage.js';
import { NIVEAUX as N } from './niveaux.js';

const A = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, F = { fixe: 1 };
const TOUCHES = [39, 45, 51, 57, 63, 69, 75]; // les notes du piano qu'on a vraiment enregistrées, les autres sont à trois demi-tons au plus
const ACCORDS = [[45, 48, 52, 55, 57, 60], [43, 46, 50, 53, 55, 58], [41, 45, 48, 52, 53, 57]];

// Ce qui arrive à moi
const G = {
  coeur() { this.c('coeur', 1, 1); },
  souffleBougie() { this.c('vapeur', .9, .62, .33, 1, { bas: 1500 }); },
  k7() { this.c('loquet', .5, 1.2); this.c('plastique', .6, 1.3, .10); this.c('bande', .5, 1, .16); },
  // la radio : on l'ouvre, ça crache, une station passe, quelqu'un parle là-dedans. Jamais deux réceptions l'une sur l'autre
  radio() { const T = this.x.currentTime; if (T < (this.finR || 0)) return; this.finR = T + 4.6; this.c('radio', 1, 1, 0, 1, F); },
  bip(a) { this.c('rafale', .40 + .60 * a, .86 + .40 * a); if (a > .45) this.c('porteuse', .55 * (a - .4), .8 + .9 * a, .01, 1, F); },
  gresil(a) { this.c('gresil', .45 + .55 * a, 1); },
  // les petites notes : un vieux piano droit, jamais un bip
  objectif() { this.touche(62, .8); this.touche(69, .7, .17); },
  decouverte() { this.touche(50, .9); this.touche(57, .7, .34); this.touche(62, .7, .68); this.touche(74, .22, .69); },
  balise() { [60, 64, 67].forEach((m, i) => this.touche(m, .8, i * .08, .2)); },
  fin() { [55, 60, 64, 67, 72].forEach((m, i) => this.touche(m, .8, i * .12, .3)); },
  releve() { this.c('tenue', 1, 1, 0, 1, F); this.touche(36, .55, .05); this.touche(43, .30, 2.3); },
};
// Ce qui arrive quelque part
const L = {
  aboie() { this.c('chien', 1, 1); },
  aboieLoin() { this.c('chienL', 1, 1); },
  plainte() { if (this.pL?.K?.pv < 35) this.c('renard', 1, 1.38); else { this.c('jappe', 1, 1.55); this.c('jappe', .6, 1.42, .16, .7); } },
  renard() { const n = 2 + Math.floor(A() * 2); for (let k = 0, t = 0; k < n; k++, t += 1.3 + A() * .7) this.c('renard', 1 - k * .1, 1, t); },
  miaule() { if (this.dL > 25) this.c('chatL', 1.5, 1); else if (A() < .6) this.c('chatM', 1, 1); else this.c('chat', .8, 1.1); },
  brame() { this.c('cerf', 1, this.pL?.K?.pv < 90 ? 1.32 : 1.04); },
  brameLoin() { this.c('cerfL', 1, .96); },
  rat() { const n = 2 + Math.floor(A() * 3); for (let k = 0; k < n; k++) this.c('rat', .6 + A() * .4, .95 + A() * .25, k * .13 + A() * .05); for (let k = 0; k < 4; k++) this.c('debris', .10, 1.5 + A() * .4, .04 + k * .07); },
  roucoule() { this.c('pigeon', 1, 1); },
  envol(n) { const m = Math.min(7, n); for (let k = 0; k < m; k++) this.c('ailes', .6 + A() * .4, .82 + A() * .36, k ? A() * .38 : 0); },
  corbeau() { const n = 1 + Math.floor(A() * 4); for (let k = 0, t = 0, r = .94 + A() * .12; k < n; k++, t += .62 + A() * .25) this.c('corbeau', .8 + A() * .2, r, t); },
  hulule() { this.c('chouette', 1, .97); },
  cloche() { if (A() < .7) for (let k = 0; k < 3; k++) this.c('glas', 1 - k * .12, .80, k * 3.5, 1, F); else { this.c('cloches', 1, .86, 0, 1, F); this.c('cloches', .8, .86, 3.1, 1, F); } },
  metal() { this.c('grinceM', 1, .62 + A() * .3); this.c('plainteM', .55, .8 + A() * .3, .3); this.c('bong', .20, .45 + A() * .2, 1.1 + A(), .6); },
  // un cri qu'on ne reconnaît pas : le brame d'un cerf, deux fois trop lent
  appel() { this.c('cerfL', 1, .47 + A() * .06, 0, 1, { bas: 1100 }); },
  sirene() { this.c('sireneM', 1, 1, 0, 1, F); },
  metro() { this.c('metro', 1, .92 + A() * .16); },
  goutte() { for (let k = 0; k < 5; k++) this.c('goutte', .5 + A() * .5, .85 + A() * .3, k * 1.1 + A() * .5); },
  souffle() { this.c('haleine', 1, .50, 0, 1, { bas: 1300 }); this.c('haleine', .7, .42, 1.7, .6, { bas: 900 }); },
  klaxon(a) { this.c('klaxon', a, 1, 0, 1, F); },
  radio() { this.c('radio', 1, 1, 0, 1, { fixe: 1, bas: 2700 }); },
  chalumeau(a) { this.c('torche', 1, 1.05); for (let k = 0; k < a * 11; k++) this.c('etincelle', .15 + A() * .45, .8 + A() * .7, A() * a); },
  brasier() { this.c('embrase', 1, 1); this.nappe('brasier', 11.5, .5 * this.k, this.ou2, .25, 3); for (let k = 0; k < 24; k++) this.c('etincelle', .15 + A() * .5, .7 + A() * .8, .3 + A() * 9); },
  vapeur(f) { if (f) { this.c('vapeur', 1, .50); this.c('vapeur', .7, .72, .05); this.c('torche', .5, .8, 0, 1, { bas: 2400 }); } else this.c('vapeur', .40, 1.05); },
  sifflet(k) { this.c('siffletC', k, 1, 0, 1, F); this.c('siffletL', k, 1, 1.9, 1, F); },
};
const LARGE = new Set(['cloche', 'appel', 'sirene', 'metro', 'souffle', 'metal', 'aboieLoin', 'brameLoin', 'corbeau', 'hulule', 'sifflet']); // ceux que la ville renvoie le plus
Object.assign(GESTES, G); Object.assign(LIEUX, L);

export class Son extends Proche {
  constructor() { super(); this.NA = {}; this.nF = {}; this.nP = 0; this.tP = 0; }
  async lointains(url) { if (this.brutL || this.demL) return; this.demL = 1; try { this.brutL = await (await fetch(url)).json(); this.ouvrirL(); } catch { this.demL = 0; this.panneL = 1; } }
  async ouvrirL() {
    if (!this.brutL || !this.x || this.loin) return; const b = this.brutL; this.brutL = null; const B = this.B ??= {}, D = {};
    await Promise.all([...Object.keys(b.sons).flatMap(k => { D[k] = []; return b.sons[k].map(([s, g], i) => this.lit(s).then(t => { const d = this.debut(t); D[k][i] = { b: t, d, p: this.pic(t, d), g }; }).catch(() => { })); }), ...Object.keys(b.fonds).map(k => this.lit(b.fonds[k][0]).then(t => { this.NA[k] = { b: t, d: this.debut(t) }; }).catch(() => { }))]);
    for (const k in D) this.B[k] = D[k].filter(Boolean); this.loin = Object.keys(D).length > 20; if (!this.loin) this.panneL = 1;
  }
  demarrer() { const neuf = !this.x; super.demarrer(); if (neuf && this.x) this.ouvrirL(); }

  evt(n, a = 0) { if (G[n] && !this.loin) { if (this.panneL) Fabrique.prototype.evt.call(this, n, a); return; } super.evt(n, a); }
  lieu(n, p, a = 1) {
    const f = L[n]; if (!f) return super.lieu(n, p, a); const x = this.x; if (!x || x.state !== 'running') return; if (!this.loin) { if (this.panneL) Fabrique.prototype.lieu.call(this, n, p, a); return; }
    const o = this.ou, d = o ? Math.hypot(p.x - o.x, p.y - o.y, p.z - o.z) : 0; this.pL = p; this.dL = d; this.etr = LARGE.has(n);
    Fabrique.prototype.lieu.call(this, 'voix', p, q => { const l = x.createBiquadFilter(), d0 = this.ou2, k = this.k; l.type = 'lowpass'; l.Q.value = .4; l.frequency.value = cl(19000 * Math.exp(-d / 95), 1100, 19000); l.connect(q); this.ou2 = l; this.k = N['l_' + n] ?? 1; try { f.call(this, a); } finally { this.ou2 = d0; this.k = k; } }); this.etr = false; // l'air mange les aigus avec la distance
  }
  // une note de piano. w : ce que la ville en renvoie
  touche(m, g, dt = 0, w = .45, dest = this.ou2 || this.e) { let b = 0; for (const k of TOUCHES) if (this.B?.['p' + k]?.length && Math.abs(k - m) < Math.abs(b - m)) b = k; if (!b) return; const x = this.x, q = this.B['p' + b][0], s = x.createBufferSource(), a = x.createGain(); s.buffer = q.b; s.playbackRate.value = 2 ** ((m - b) / 12); a.gain.value = g * q.g * this.k * (.9 + A() * .2); s.connect(a); if (dest) a.connect(dest); if (w) { const r = x.createGain(); r.gain.value = w; a.connect(r); r.connect(this.cv); } s.start(x.currentTime + dt, q.d); }

  /* ---------- ce qui dure */
  // une boucle qui suit une force, vite. voie() la tisse en morceaux qui se recouvrent
  boucle(n, v, tc, dest, large) {
    const q = this.NA[n]; if (!q) return null; const x = this.x, T = x.currentTime; let f = this.nF[n]; if (!f) { if (v < .002) return null; const g = x.createGain(), l = x.createBiquadFilter(); g.gain.value = 0; l.type = 'lowpass'; l.frequency.value = 19000; l.Q.value = .3; g.connect(l); l.connect(dest); f = this.nF[n] = { g, l, t: large ? [T, T + .4] : [T] }; }
    f.g.gain.setTargetAtTime(v, T, tc); if (v < .002) { f.t = f.t.map(t => t < T ? T - .01 : t); return f; } for (let i = 0; i < f.t.length; i++) if (f.t[i] < T + .6) f.t[i] = this.voie(f, q, large ? i * 2 - 1 : 0, Math.max(T + .01, f.t[i]), .4); return f;
  }
  // une nappe posée une fois, pour d secondes
  nappe(n, d, g, dest, att, fin) { const q = this.NA[n]; if (!q) return; const x = this.x, T = x.currentTime, e = x.createGain(); e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(g, T + att); e.gain.setValueAtTime(g, T + Math.max(att, d - fin)); e.gain.linearRampToValueAtTime(0, T + d); e.connect(dest); for (let t = T; t < T + d - .2;) t = this.voie({ g: e }, q, 0, t, att < 1 ? .15 : 2); }
  // l'air qui file aux oreilles, la toile qui claque, le treuil qui tourne
  maj(v, vol, enr, t, dedans, noir, cam, echo) {
    super.maj(v, vol, enr, t, dedans, noir, cam, echo); if (!this.x || !this.loin) return; const T = this.x.currentTime, k = Math.min(1, v / 50); for (const o of [this.vent, this.toile, this.moul]) { o.g.gain.cancelScheduledValues(T); o.g.gain.setTargetAtTime(0, T, .05); }
    const f = this.boucle('air', k * k * (N.air ?? 1), .12, this.m, true); if (f) f.l.frequency.setTargetAtTime(500 + 9000 * k * k, T, .1); this.boucle('toile', vol ? (.22 + .78 * k) * (N.toile ?? 1) : 0, .05, this.m); this.boucle('treuil', enr > 2 ? N.treuil ?? 1 : 0, .05, this.m);
  }
  // l'usine : une vraie salle des machines, et la presse qui retombe
  usine(k, dt) {
    if (!this.loin) { if (this.panneL) super.usine(k, dt); return; } const x = this.x; if (!x || x.state !== 'running' || (k < .02 && !this.nF.usine)) return; this.boucle('usine', this.joue ? k * (N.usine ?? 1) : 0, .35, this.e, true);
    if (this.joue && k > .25 && (this.tP -= dt) < 0) { this.tP = .74; this.nP++; const k0 = this.k; this.k = k * (N.presse ?? 1); this.c('plaqueF', .8, .48, 0, 1, { bas: 900 }); this.c('mouF', .9, .62); if (this.nP % 2) this.c('bong', .12, 1.3, .37); if (this.nP % 4 === 3) this.c('vapeur', .10, 1.2, .30); this.k = k0; }
  }
  sifflet(p, k = 1) { this.lieu('sifflet', { x: p.x, y: p.y, z: p.z }, k); }
  vapeur(p, fort) { this.lieu('vapeur', p, fort ? 1 : 0); }
  // un avion passe, très haut, sans se montrer
  passage(p, d) { if (!this.loin) { if (this.panneL) super.passage(p, d); return; } if (this.x.state !== 'running') return; Fabrique.prototype.lieu.call(this, 'voix', p, q => this.nappe('avion', d, N.passage ?? 1, q, d * .42, d * .45)); }
  // les sirènes du mur : elles montent, elles tiennent, elles retombent, et elles recommencent. Pas tout à fait ensemble
  sirene(l) { if (!this.loin) { if (this.panneL) super.sirene(l); return; } const o = this.ou || { x: 0, y: 0, z: 0 }; l.forEach((t, i) => { const dx = t.x - o.x, dz = t.z - o.z, k = Math.min(1, 75 / (Math.hypot(dx, dz) || 1)), p = { x: o.x + dx * k, y: o.y + 18, z: o.z + dz * k }; this.etr = true; Fabrique.prototype.lieu.call(this, 'voix', p, q => { const d0 = this.ou2, k0 = this.k; this.ou2 = q; this.k = N.sirene ?? 1; for (let n = 0; n < 2; n++) this.c('sireneM', 1, .86 * (1 + i * .014), i * .8 + n * 9.2, 1, F); this.ou2 = d0; this.k = k0; }); this.etr = false; }); }

  // quelqu'un parle à la radio, ou dans la sono : de vraies voix captées, en morceaux, sur de la statique. Sur une cassette, rien ne change
  babil(f, d, onde) {
    if (!onde || !this.loin || !this.B.voixR?.length) return super.babil(f, d); const x = this.x; if (x.state !== 'running') return; const T = x.currentTime, e = x.createGain(), d0 = this.ou2, k = this.k, r = cl(f / 175, .84, 1.22); this.nappe('statique', d + .7, N.statique ?? .3, this.m, .05, .3);
    e.gain.setValueAtTime(1, T); e.gain.setValueAtTime(1, T + d - .1); e.gain.linearRampToValueAtTime(0, T + d + .05); e.connect(this.e); this.ou2 = e; this.k = N.voixR ?? 1; for (let t = .15; t < d; t += 2.9 / r) this.c('voixR', 1, r, t, 1, F); this.ou2 = d0; this.k = k; this.evt('bip', .25);
  }

  /* ---------- ce qui vient tout seul */
  // la nuit une chouette, le jour des corbeaux, loin, et jamais au même endroit
  oiseau() { setTimeout(() => { const o = this.ou; if (this.x?.state === 'running' && this.joue && this._ca && o && !(this.dd > .5) && !(this.pl > .4) && this.peur < .2) { const q = this.nuit > .6, a = A() * 6.283, r = q ? 24 + A() * 45 : 45 + A() * 70; if (A() < (q ? .42 : .25)) this.lieu(q ? 'hulule' : 'corbeau', { x: o.x + Math.cos(a) * r, y: o.y + 6 + A() * 14, z: o.z + Math.sin(a) * r }); } this.oiseau(); }, 7000 + A() * 16000); }
  // quelques notes, rarement, comme si quelqu'un jouait du piano dans un autre immeuble
  quelquesNotes() { const g = ACCORDS[Math.floor(A() * 3)], n = 4 + Math.floor(A() * 5), k = this.k; this.k = N.musique ?? 1; for (let i = 0, t = 0; i < n; i++, t += 1.1 + A() * 2.1) this.touche(g[Math.floor(A() * 6)] + (A() < .25 ? 12 : 0), .7 + A() * .3, t, 1, null); this.k = k; }
  musique() { setTimeout(() => { if (this.x?.state === 'running' && this.joue && this.loin) this.quelquesNotes(); this.musique(); }, 26000 + A() * 45000); }
}
