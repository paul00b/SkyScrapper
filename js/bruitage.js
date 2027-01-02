// Le bruitage : de vrais enregistrements (domaine public), choisis selon la matière, empilés en couches et calés sur le geste.
// Les bêtes, le lointain, la radio sont dans lointains.js.
import { Son as Synthe } from './son.js';
import { NIVEAUX } from './niveaux.js';

const A = Math.random, cl = (v, a, b) => v < a ? a : v > b ? b : v, lisse = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Ce qu'on entend sous le pied. [son, force, hauteur, retard, chance, filtre]
const SOLS = {
  beton: [['beton', .80, 1], ['talon', .50, .92], ['debris', .10, .8, .03, .35]],
  bitume: [['beton', .62, .94], ['talon', .45, .86], ['gravier', .34, 1.12, .004, .8], ['debris', .10, .9, .04, .3]],
  dalle: [['beton', .78, 1.06], ['talon', .50, 1], ['gravier', .16, 1.2, .01, .5]],
  carrelage: [['beton', .74, 1.16], ['talon', .60, 1.24], ['verreL', .030, .62, .002, .4], ['debris', .12, 1.1, .02, .5]],
  parquet: [['parquet', .66, .94], ['beton', .40, .90, 0, 1, { bas: 3400 }], ['boisM', .16, .66], ['grince', .10, .62, .05, .11]],
  planche: [['planche', .46, .92], ['parquet', .60, .86], ['beton', .22, .9], ['grince', .16, .55, .04, .24]],
  tole: [['tole', .85, .94], ['plaque', .20, 1.1], ['metalM', .070, .62, .002, .7]],
  herbe: [['herbe', .62, 1], ['terre', .46, .96, .006], ['debris', .13, 1.25, .03, .6]],
  terre: [['terre', .72, .90], ['talon', .22, .74, 0, 1, { bas: 900 }]],
  gravier: [['gravier', .95, 1], ['talon', .24, .8], ['debris', .16, 1, .05, .5]],
  tapis: [['tapis', .80, .92], ['tissu', .10, 1.3, .02, .6]],
  eau: [['eau', .85, .95], ['terre', .22, .8, .006, 1, { bas: 1600 }], ['eau', .30, 1.35, .09, .6]],
};
// Ce que touche le crochet, une flèche, une caisse
const CHOCS = {
  pierre: [['pierre', .55, 1.18], ['debris', .42, 1, .03], ['gravier', .30, .9, .09, .8]],
  metal: [['metalF', .50, 1], ['plaque', .55, 1.1], ['metalM', .30, .8, .01]],
  bois: [['boisF', .60, 1.1], ['planche', .50, 1.05], ['craque', .18, .8, .03, .6]],
  verre: [['verreM', .50, .9], ['verreL', .22, 1, .03]],
  tissu: [['mou', .60, 1], ['tissu', .50, .8]],
};
// Ce que font les objets dans la main
const OBJETS = {
  bois: [['boisL', .55, .9], ['boisL', .30, 1.1, .07]], ferraille: [['vrac', .75, .85], ['metalL', .10, .7, .03]], metal: [['metalM', .26, .8], ['cuir', .5, 1]], tissu: [['tissu', .9, 1.15]], bache: [['tissu', .7, .8], ['plastique', .3, .7]], corde: [['cuir', .9, .9], ['tissu', .4, 1.4]], sangle: [['sangle', .7, 1]],
  plastique: [['plastique', .5, 1.1]], verre: [['bouteille', .5, 1]], boite: [['boite', .5, 1.05], ['gamelle', .06, 1.3, .02]], papier: [['papier', .6, 1.1]], mou: [['mou', .4, 1.2], ['tissu', .3, 1]], pile: [['loquet', .2, 1.3], ['plastique', .3, 1.4]],
};
const DE = { bois: 'bois', ferraille: 'ferraille', tissu: 'tissu', bache: 'bache', parachute: 'bache', corde: 'corde', sangle: 'sangle', crochet: 'metal', fil: 'plastique', cable: 'pile', pile: 'pile', ruban: 'plastique', alcool: 'verre', bouteille: 'verre', cocktail: 'verre', torche: 'bois', marteau: 'metal', piedbiche: 'metal', tuyau: 'metal', hache: 'metal', katana: 'metal', batte: 'bois', arc: 'bois', fleche: 'bois', pain: 'mou', conserve: 'boite', barre: 'papier', pansement: 'papier', viande: 'mou', grillade: 'mou', poisson: 'mou', poissonc: 'mou', graines: 'papier', legume: 'mou' };

// Chaque geste : ses couches. t : le son synthétique d'origine, gardé dessous quand il apporte quelque chose
export const GESTES = {
  pas(f) { this.pas(f); },
  plouf() { this.pas(.7, 'eau'); },
  saut() { this.pas(.55, null, 1.08); this.c('tissu', .30, 1.2, .01); },
  atterrit(a) { this.pas(.55 + a * .9, null, .90); this.pas(.45 + a * .8, null, .84, .022); this.c('mou', .35 + .5 * a, .9); this.c('tissu', .30 + .4 * a, .9, .03); this.c('sangle', .10 + .25 * a, .9, .05); if (a > .15) { this.c('mouF', .6 * a + 2.0 * a * a, .9); this.c('debris', .7 * a, .8, .05); } if (a > .2) this.t('atterrit', a, .4 + 1.2 * a); },
  monte() { this.main(.6); this.c('tissu', .45, .95, .05); this.c('sangle', .12, 1, .12, .6); },
  enjambe() { this.main(.55); this.c('tissu', .40, 1.05, .04); },
  mur() { this.pas(.7, null, 1.05); },
  agrippe() { this.main(.5); this.c('cuir', .35, 1.1); },
  lierre() { this.c('herbe', .55, 1.15); this.c('debris', .20, 1.3, .03, .7); this.c('tissu', .18, 1.2, .02, .6); },
  glisse() { this.c('gravier', .5, .7); this.c('gravier', .4, .62, .13); this.c('gravier', .3, .55, .29); this.c('tissu', .5, .7, .05); this.t('glisse', 0, .55); },
  renverse() { this.c('poingF', .8, .8); this.c('mouF', .6, .8); this.c('tissu', .5, .8, .04); this.c('mouF', .7, .9, .30); this.c('debris', .2, .8, .34); },
  cogne(a) { this.c('mouF', .35 + .6 * a, 1); this.c('pierre', .15 + .3 * a, .9); this.c('tissu', .3, .9, .03); },
  // le grappin : le mécanisme, la corde qui file, puis le métal sur ce qu'il touche
  tir() { this.c('loquet', .30, .8); this.c('metalF', .22, 1.5); this.t('tir', 0, .7); this.c('tissu', .22, 1.9, .04); },
  accroche() { const p = this.pL; this.choc(p && this.matA?.(p) || 'pierre', .9, p); this.c('metalL', .10, .8, .002); this.c('metalM', .25, 1.1); this.c('cuir', .35, .7, .06); this.pL = null; },
  lache() { this.c('loquet', .22, 1.1); this.c('tissu', .30, 1.5, .03); },
  ouvre() { this.c('tissu', .95, .62); this.c('tissu', .70, .80, .05); this.c('mouF', .45, 1.3, .03); this.t('ouvre', 0, .55); this.c('sangle', .25, .9, .10); },
  ferme() { this.c('tissu', .80, .95); this.c('sangle', .35, 1, .10); this.t('ferme', 0, .3); },
  // les portes : la poignée, le gond, puis la butée, jouée par portes.js au moment où elle s'arrête
  porteV(a) { this.c('boisF', .55 * a, .85); this.c('claque', .45 * a, .9); this.c('loquet', .20 * a, .9); this.c('grince', .12, .8, .05); },
  grince(a) { this.c('loquet', .16 + .1 * a, .95, 0, a > .1 ? 1 : 0); this.c('grince', .22 + .25 * a, .55 + .30 * a + A() * .12, .06); if (a > .3) this.c('grince', .10, .48, .34, .5); },
  butee(a) { this.c('boisF', .5 * a, .8); this.c('planche', .5 * a, .8); this.c('loquet', .15 * a, .7, .02); },
  // les mains
  fouille() { const l = ['tissu', 'cuir', 'plastique', 'boite', 'vrac', 'boisL', 'papier', 'sangle']; this.c('cuir', .5, 1); for (let k = 0, t = .05; k < 6; k++, t += .10 + A() * .07) this.c(l[Math.floor(A() * l.length)], (k % 2 ? .22 : .36), .85 + A() * .4, t); },
  prend() { this.c('tissu', .34, 1.35); this.c('mou', .22, 1.3, .13); }, // la manche part, puis la main se referme
  jette() { this.c('cuir', .6, .85); this.c('mou', .5, .8, .05); },
  papier() { this.c('papier', .9, 1); },
  lampe() { this.c('loquet', .5, 1.5); },
  k7() { this.c('loquet', .5, 1.2); this.c('plastique', .6, 1.3, .10); this.t('k7', 0, .6); },
  mange() { this.c('papier', .35, 1.3); for (const t of [.12, .40, .70]) this.c('terre', .20, 1.5 + A() * .2, t, 1, { bas: 2600 }); },
  soin() { this.c('papier', .5, 1.2); this.c('tissu', .7, 1.2, .18); this.c('tissu', .6, 1.05, .62); },
  souffleBougie() { this.t('souffleBougie', 0, 1); },
  // construire, réparer, casser : chaque coup a sa tête, sa planche et son clou
  cloue() { for (const [t, g] of [[0, .8], [.19, .9], [.38, 1]]) { this.c('metalM', .24 * g, 1.25, t); this.c('boisM', .55 * g, .95, t); this.c('planche', .40 * g, 1.05, t + .004); } this.c('boisL', .2, .8, .46); },
  repare() { for (const t of [0, .17, .36]) { this.c('metalL', .085, 1 + A() * .2, t); this.c('metalM', .30, 1.1, t); this.c('loquet', .16, 1.2, t + .05); } this.c('cuir', .5, 1, .48); },
  coupe() { this.c('hache', .95, .90); this.c('boisF', .60, .85); this.c('boisM', .35, .8, .004); this.c('craque', .22, 1.1, .03, .7); this.c('boisL', .22, 1.2, .16, .8); this.c('boisL', .14, 1.4, .24, .6); },
  casse() { this.c('planche', .8, .8); this.c('craque', .7, .7); this.c('boisF', .7, .8, .01); this.c('boisL', .35, 1, .12); this.c('boisL', .25, 1.2, .21); this.c('debris', .3, .8, .10); },
  fragile() { this.c('craque', .6, .9); this.c('boisL', .25, 1.1, .12); },
  // les armes : le souffle passe juste avant le coup, a : le temps qu'il reste avant l'impact
  swing(a) { this.v('lame', .34, .55, a, { bas: 1900 }); this.v('tissu', .35, 1.1, a); },
  lame(a) { this.v('lame', .62, .95, a); this.v('tissu', .30, 1.2, a); this.c('metalL', .018, 1.5, .01); },
  tranche() { this.c('lame', .5, 1.5); this.c('poing', .5, 1.1); this.c('terre', .18, .8, .02, 1, { bas: 1500 }); },
  tendre() { this.c('cuir', .6, .6); this.c('grince', .09, .42, .08); this.c('cuir', .4, .5, .26); this.c('grince', .07, .46, .40); },
  corde() { this.t('corde', 0, .9); this.c('boisL', .30, 1.2); this.v('lame', .30, 1.3, .07); },
  vide() { this.c('loquet', .3, 1); },
  jet() { this.v('tissu', .5, 1.0, .05); this.v('lame', .22, .55, .07, { bas: 1600 }); },
  fronde(a) { this.c('lame', .16 + .12 * a, .45 + .2 * a, 0, 1, { bas: 1500 }); this.c('metalL', .012, 1.2, .05); },
  mal() { this.c('poingF', .9, 1); this.c('mouF', .5, 1); this.c('tissu', .4, 1, .02); this.t('mal', 0, .45); },
  // l'interface : à peine là
  clic() { this.c('loquet', .30, 1.7); },
  rate() { this.c('mou', .30, 1.2); this.c('boisL', .10, .7); },
};
// les mêmes, mais posés quelque part dans la ville
export const LIEUX = {
  clic() { this.c('loquet', .8, 1.2); },
  verre() { this.c('bouteille', .5, .8); this.c('verreF', .8, 1); this.c('verreM', .7, 1.1, .01); for (let k = 0; k < 6; k++) this.c('verreL', .22 * (1 - k * .11), .9 + A() * .6, .04 + k * .045 + A() * .03); this.c('debris', .5, 1.2, .05); },
  plante() { const m = this.matA?.(this.pL) || 'bois'; if (m === 'bois' || m === 'tissu') { this.c('hache', .5, 1.3); this.c('boisM', .5, 1.2); this.c('grince', .06, 1.3, .02); } else { this.choc(m, .45); this.c('metalL', .14, 1.3, .004); } },
  ricoche() { this.choc(this.matA?.(this.pL) || 'pierre', .5); this.c('metalL', .22, 1.1); this.c('metalL', .12, 1.4, .16); },
  gond() { this.c('grince', .6, .62); this.c('loquet', .3, .9); this.c('claque', .5, .8, .5, .6, { bas: 2200 }); },
  colis() { this.c('boisF', 1, .6); this.c('planche', .9, .62); this.c('plaqueF', .6, .8); this.c('mouF', .9, .7); this.c('debris', .6, .8, .05); this.c('boisM', .4, .7, .22); this.c('tissu', .5, .5, .3); },
  chute() { for (let k = 0; k < 7; k++) { this.c('debris', .5 * A() + .2, .7 + A() * .4, k * .08 + A() * .1); if (k % 2) this.c('gravier', .5, .7 + A() * .3, k * .1); } this.c('pierre', .6, .7, .1); this.c('plaque', .35, .6, .2); },
  pasDessus() { const m = 4 + Math.floor(A() * 4), d = .56 + A() * .14; for (let k = 0; k < m; k++) { this.c('parquet', .9, .72, k * d, 1, { bas: 420 }); this.c('mouF', .45, .7, k * d, 1, { bas: 300 }); } this.c('grince', .14, .5, m * d * .6, .7, { bas: 1200 }); },
  pasLoin() { const d = .52 + A() * .1; for (let k = 0; k < 6; k++) { this.c('beton', .7, .92, k * d, 1, { bas: 1900 }); this.c('talon', .5, .85, k * d); } },
  porte() { this.c('grince', .40, .48, 0); this.c('grince', .28, .42, .55); this.c('claque', .8, .75, 1.45, 1, { bas: 1400 }); this.c('boisF', .8, .7, 1.45); },
  craque() { for (let k = 0; k < 3; k++) this.c('craque', .5, .5 + A() * .3, k * .17 + A() * .2); this.c('boisL', .3, .6, .1); },
  branche() { this.c('craque', .35, 1.1); this.c('herbe', .4, 1.2, .05); this.c('boisL', .15, 1.5, .12 + A() * .2, .6); },
  feuilles() { for (let k = 0; k < 5; k++) this.c(k % 2 ? 'debris' : 'herbe', .30 * A() + .14, 1 + A() * .5, k * .10 + A() * .07); },
  fend() { this.c('tissu', .6, .8); this.c('lame', .2, .5, 0, 1, { bas: 1500 }); },
  tombe() { this.c('mouF', .8, .8, .68); this.c('poingF', .5, .7, .70); this.c('tissu', .6, .7, .62); this.c('debris', .3, .9, .74); this.c('mou', .5, .7, .86); },
  plouf() { this.c('eau', .9, .7); this.c('eau', .7, .9, .08); this.c('eau', .4, 1.2, .22); },
  sabot() { this.c('talon', .7, 1.5); this.c('boisL', .18, .8); this.c('talon', .55, 1.35, .09); },
};

export class Son extends Synthe {
  constructor() { super(); this.sac = {}; this.der = {}; this.k = 1; this.ou2 = null; this.peur = 0; this.F = {}; this.cadre = { h: 0, vert: 0, eau: 0 }; this.solF = null; this.cote = 1; this.tr = []; }
  // les fichiers : les gestes dès que la page est prête, les fonds une fois la partie lancée
  async banque(url) { try { this.brutB = await (await fetch(url)).json(); this.ouvrirB(); } catch { this.panne = 1; } }
  async fonds(url) { if (this.brutF || this.demF) return; this.demF = 1; try { this.brutF = await (await fetch(url)).json(); this.ouvrirF(); } catch { this.demF = 0; this.panneF = 1; } }
  lit(s) { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return this.x.decodeAudioData(u.buffer); }
  // un fichier compressé commence par un blanc : on note où le son démarre vraiment, sinon le coup arrive après l'image
  pic(b, deb) { const d = b.getChannelData(0), n = Math.round(b.sampleRate * .01), a = Math.floor(deb * b.sampleRate); let M = 0, j = 0; for (let i = a; i + n < d.length; i += n) { let e = 0; for (let k = 0; k < n; k++) e += d[i + k] * d[i + k]; if (e > M) { M = e; j = i; } } return Math.max(0, (j + n / 2) / b.sampleRate - deb); }
  debut(b) { const d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > p) p = v; } for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > p * .05) return Math.max(0, i / b.sampleRate - .0015); return 0; }
  async ouvrirB() { if (!this.brutB || !this.x || this.B) return; const b = this.brutB; this.brutB = null; const B = this.B = {}; let n = 0; await Promise.all(Object.keys(b).flatMap(k => { B[k] = []; return b[k].map(([s, g], i) => this.lit(s).then(t => { const d = this.debut(t); B[k][i] = { b: t, d, p: this.pic(t, d), g }; n++; }).catch(() => { })); })); for (const k in B) B[k] = B[k].filter(Boolean); this.pret = n > 100; if (!this.pret) this.panne = 1; }
  async ouvrirF() { if (!this.brutF || !this.x || this.FB) return; const b = this.brutF; this.brutF = null; const o = {}; for (const k in b) { o[k] = []; for (const s of b[k]) { try { const t = await this.lit(s); o[k].push({ b: t, d: this.debut(t) }); } catch { } } } this.FB = o; }
  // le premier clic ouvre le son ; les clics suivants le réveillent si le navigateur l'a rendormi
  demarrer() {
    const neuf = !this.x; super.demarrer(); const x = this.x; if (!x || !neuf) return;
    { const c = this.comp; c.threshold.value = -9; c.knee.value = 8; c.ratio.value = 8; c.attack.value = .003; c.release.value = .16; } // il n'écrase plus tout : il n'attrape que les plus gros coups, et un bruit discret le reste
    this.gF = x.createGain(); this.gF.gain.value = 1; this.fF = x.createBiquadFilter(); this.fF.type = 'lowpass'; this.fF.frequency.value = 18000; this.fF.Q.value = .3; this.fF.connect(this.gF); this.gF.connect(this.m); this.gD = x.createGain(); this.gD.connect(this.m); this.ouvrirB(); this.ouvrirF();
  }
  reveil(la) { const x = this.x; if (!x || x.state === 'closed') return; if (la) { if (x.state !== 'running') x.resume?.(); } else if (x.state === 'running') x.suspend?.(); }

  /* ---------- une couche */
  // jamais deux fois de suite le même enregistrement
  tire(n) { const l = this.B[n]; if (!l?.length) return null; if (l.length === 1) return l[0]; let s = this.sac[n]; if (!s?.length) { s = this.sac[n] = l.map((_, i) => i).sort(() => A() - .5); if (s[s.length - 1] === this.der[n]) s.unshift(s.pop()); } return l[this.der[n] = s.pop()]; }
  c(n, g = 1, r = 1, dt = 0, ch = 1, o = null) {
    if (ch < 1 && A() > ch) return; const q = this.tire(n); if (!q) return; const x = this.x, s = x.createBufferSource(), a = x.createGain(), v = r * (o?.fixe ? 1 : .95 + A() * .10); let T = x.currentTime + dt, d = q.d; if (o?.pic !== undefined) { const u = o.pic - q.p / v; T = x.currentTime + Math.max(0, u); d += Math.max(0, -u) * v; } s.buffer = q.b; s.playbackRate.value = v; a.gain.value = g * q.g * this.k * (.88 + A() * .24); let f = s;
    if (o?.bas) { const l = x.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.bas; l.Q.value = .5; f.connect(l); f = l; } f.connect(a); a.connect(this.ou2 || this.e); s.start(T, d);
  }
  // un souffle : sa partie la plus forte tombe sur l'impact, pas sur le clic
  v(n, g, r, a, o) { this.c(n, g, r, 0, 1, { ...o, pic: a || 0 }); }
  // le son synthétique d'origine, à la force voulue
  t(n, a, g) { const x = this.x, L = []; for (const k of ['e', 'm', 'pied']) { const d = this[k], w = x.createGain(); w.gain.value = g * this.k; w.connect(this.ou2 || d); L.push([k, d]); this[k] = w; } try { super.evt(n, a); } finally { for (const [k, d] of L) this[k] = d; } }
  couches(l, g, r = 1, dt = 0) { for (const [n, v, h, t = 0, ch = 1, o] of l) this.c(n, v * g, h * r, dt + t, ch, o); }
  sol() { return this.solF?.() || { m: 'beton' }; }
  // un pas : le talon, la semelle, puis ce qui traîne par terre. f : l'allure
  pas(f = .5, m = null, r = 1, dt = 0) {
    const S = m ? { m } : this.sol(), L = SOLS[S.m] || SOLS.beton, x = this.x, d0 = this.ou2, bas = this.accroupi && !d0 ? .48 : 1, g = (.22 + .78 * Math.pow(f, 1.2)) * bas, k0 = this.k; if (!this.pg) { this.pg = [-1, 1].map(s => { const p = x.createStereoPanner?.() || x.createGain(); if (p.pan) p.pan.value = s * .10; p.connect(this.pied); return p; }); }
    if (!d0) this.ou2 = this.pg[this.cote > 0 ? 1 : 0]; this.cote = -this.cote; const h = r * (1.03 - .06 * f) * (this.cote > 0 ? 1.015 : .985); if (!d0 && !m) this.k *= NIVEAUX['sol_' + S.m] ?? 1;
    this.couches(L, g, h, dt); if (f < .62 && f > .1) this.couches(L.slice(0, 2), g * .30, h * 1.10, dt + .105 - .05 * f); // en marchant, le pied se déroule
    if (S.herbe > .05) { const q = Math.min(1, S.herbe); this.c('herbe', .55 * g * q, 1.1, dt + .004, Math.min(1, .3 + q)); this.c('debris', .12 * g * q, 1.3, dt + .03, .5); } if (S.mouille > .05) this.c('eau', .34 * g * S.mouille, 1.30, dt + .004); if (S.poussiere) this.c('debris', .12 * g, .75, dt + .02, .3);
    if (!d0 && f > .2) { this.c('tissu', .055 * g, 1.5, dt + .02, .7); if (this.cote > 0) this.c('sangle', .030 * g * (1 + f), 1.1, dt + .05, .7); } this.ou2 = d0; this.k = k0;
  }
  // une main posée : la même matière que le sol, sans le talon
  main(g) { const S = this.sol(), L = SOLS[S.m] || SOLS.beton; this.c(L[0][0], L[0][1] * g, 1.2); this.c('cuir', .5 * g, 1.1, .01); }
  choc(m, g, p) { this.couches(CHOCS[m] || CHOCS.pierre, g); if (p && this.B) { const k = this.k; super.lieu('voix', p, q => { const d = this.ou2; this.ou2 = q; this.k = k * .9; this.couches(CHOCS[m] || CHOCS.pierre, g); this.ou2 = d; }); this.k = k; } }
  // l'objet qu'on ramasse, juste après la main
  objet(id) { if (!this.pret || this.x?.state !== 'running') return; const l = OBJETS[DE[id] || 'tissu']; if (!l) return; const k = this.k; this.k = NIVEAUX.objet ?? 1; this.couches(l, 1, 1, .15); this.k = k; }

  /* ---------- les mêmes portes d'entrée qu'avant */
  evt(n, a = 0) { if (!this.x || this.x.state !== 'running') return; const f = GESTES[n]; if (!this.pret) { if (this.panne) super.evt(n, a); return; } if (!f && !NIVEAUX[n]) return super.evt(n, a); const k = this.k; this.k = NIVEAUX[n] ?? 1; try { f ? f.call(this, a) : this.t(n, a, 1); } finally { this.k = k; } }
  lieu(n, p, a = 1) { const f = LIEUX[n]; if (!f) return super.lieu(n, p, a); if (!this.pret) { if (this.panne) super.lieu(n, p, a); return; } this.pL = p; super.lieu('voix', p, q => { const d = this.ou2, k = this.k; this.ou2 = q; this.k = NIVEAUX['l_' + n] ?? 1; try { f.call(this, a); } finally { this.ou2 = d; this.k = k; } }); }
  impact(mort) { if (!this.pret || this.x?.state !== 'running') { if (this.panne) super.impact(mort); return; } const k = this.k; this.k = NIVEAUX[mort ? 'impactM' : 'impact'] ?? 1; this.c(mort ? 'poingF' : 'poing', 1, .92); this.c('mouF', mort ? .8 : .5, 1); this.c('tissu', .35, .9, .01); this.c('craque', mort ? .55 : .22, .62, .015, mort ? 1 : .6); if (mort) { this.c('mouF', .5, .7, .05); this.c('boisL', .22, .7, .03); } const c = (this.decoder(), this.vx?.chair); if (c?.length) this.clip(c[Math.floor(A() * c.length)], .62 + A() * .2, (mort ? .55 : .4) * this.k, this.m, 0, { bas: 3800 }); this.k = k; }
  // leurs voix passent loin au-dessus du reste : on les baisse un peu, pour garder de la place aux coups
  voix(n, p, ton = 1, vol = 1) { if (this.brut || this.vx) { this.decoder(); if (!this.vx?.voix?.length || !this.vx.mal?.length) return; } super.voix(n, p, ton, vol * (NIVEAUX.voix ?? .75)); }
  // les pas de ceux qui te cherchent : on sait d'où ils viennent, et à quelle allure. traine : le pied qu'ils tirent derrière eux
  pasInf(p, f, traine, gros) { if (!this.pret || this.x?.state !== 'running') return; const o = this.ou, d = o ? Math.hypot(p.x - o.x, (p.y - o.y) * 1.6, p.z - o.z) : 9; if (d > 26) return; const g = (NIVEAUX.inf ?? 1) * Math.min(1, (26 - d) / 12) * (gros ? 1.35 : 1), S = this.solA?.(p) || { m: 'beton' }; super.lieu('voix', p, q => { const d0 = this.ou2, k = this.k; this.ou2 = q; this.k = g; if (traine) { this.c('gravier', .34, .62); this.c('terre', .30, .7, .05); this.c('tissu', .10, .9, .02, .5); } else { const c = this.cote; this.pas(f, S.m, gros ? .74 : .90); this.cote = c; } if (gros) this.c('mouF', .5, .7); this.ou2 = d0; this.k = k; }); }
  tonnerre(d = 0) { const l = this.FB?.tonnerre; if (!l?.length) { if (this.panneF) super.tonnerre(d); return; } const x = this.x, T = x.currentTime + .4 + A() * 2.2, q = l[this.nT = ((this.nT ?? Math.floor(A() * 3)) + 1) % l.length], s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = q.b; s.playbackRate.value = .86 + A() * .26; f.type = 'lowpass'; f.frequency.value = 2600 - 2200 * d; g.gain.value = (NIVEAUX.tonnerre ?? 1) * (1 - d * .45); s.connect(f); f.connect(g); g.connect(this.m); s.start(T, q.d); if (A() < .45) this.bruit(.9, 3200, .20 * (1 - d * .8), 'lowpass', 300, .6, this.m, T - x.currentTime); }

  /* ---------- le fond : des boucles qui se recouvrent, jamais coupées au même endroit */
  // deux lectures décalées, une à gauche, une à droite : un seul fichier donne de la largeur
  voie(f, q, cote, T, fm = 3) { const x = this.x, D = q.b.duration - q.d, L = D * (.62 + A() * .34), o = q.d + A() * (D - L), F = Math.min(fm, L * .22), s = x.createBufferSource(), g = x.createGain(), N = 24, mo = new Float32Array(N), de = new Float32Array(N); for (let i = 0; i < N; i++) { const t = i / (N - 1) * Math.PI / 2; mo[i] = Math.sin(t); de[i] = Math.cos(t); } s.buffer = q.b; g.gain.value = 0; g.gain.setValueCurveAtTime(mo, T, F); g.gain.setValueCurveAtTime(de, T + L - F, F); s.connect(g); if (cote && x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = cote * .75; g.connect(p); p.connect(f.g); } else g.connect(f.g); s.start(T, o, L + .05); return T + L - F; }
  fond(n, v, dest = this.fF, large = true) {
    const q = this.FB?.[n]?.[0]; if (!q) return; const x = this.x, T = x.currentTime; let f = this.F[n]; if (!f) { if (v < .002) return; const g = x.createGain(); g.gain.value = 0; g.connect(dest); f = this.F[n] = { g, t: large ? [T, T + .7] : [T] }; }
    f.g.gain.setTargetAtTime(v, T, 1.1); if (v < .002) { if (f.t[0] < T) f.t = f.t.map((_, i) => T - .01); return; } for (let i = 0; i < f.t.length; i++) if (f.t[i] < T + .6) f.t[i] = this.voie(f, q, large ? i * 2 - 1 : 0, Math.max(T + .02, f.t[i]));
  }
  temps(pluie, nuit, dedans, noir) {
    if (!this.x || !this.FB) { this.nuit = nuit; this.pl = pluie; if (this.panneF) super.temps(pluie, nuit, dedans, noir); return; } this.nuit = nuit; this.pl = pluie; const T = this.x.currentTime, d = Math.max(dedans, noir), j = this.joue ? 1 : 0, C = this.cadre, haut = lisse(2, 46, C.h), P = this.peur, N = NIVEAUX; if ((this.tFo = (this.tFo || 0) - 1) > 0) return; this.tFo = 6;
    // dehors s'entend encore dedans, mais à travers le mur
    this.fF.frequency.setTargetAtTime(18000 * Math.pow(.026, Math.min(1, dedans)) * (noir > .5 ? .4 : 1), T, .35); this.gF.gain.setTargetAtTime((1 - .45 * dedans) * (1 - noir * .96) * (1 - .45 * P), T, .5); this.gD.gain.setTargetAtTime(1 - .4 * P, T, .5);
    const raf = .72 + .28 * Math.sin(T * .11) * Math.sin(T * .037 + 2); this.fond('vent', j * (N.vent ?? 1) * (.16 + .84 * haut + .2 * pluie) * raf); this.fond('feuilles', j * (N.feuilles ?? 1) * (.22 + .78 * C.vert) * (1 - .5 * haut) * (.6 + .4 * raf));
    this.fond('oiseaux', j * (N.oiseaux ?? 1) * (1 - nuit) * Math.max(0, 1 - pluie * 1.6) * Math.max(0, 1 - P * 2.2) * (1 - .35 * haut)); // quand on te court après, les oiseaux se taisent
    this.fond('grillons', j * (N.grillons ?? 1) * nuit * Math.max(0, 1 - pluie * 1.4) * Math.max(0, 1 - P * 1.6) * (.55 + .45 * C.vert) * (1 - .6 * haut)); this.fond('pluie', j * (N.pluie ?? 1) * pluie); this.fond('vitre', j * (N.vitre ?? 1) * pluie * dedans * (1 - noir), this.gD); this.fond('eau', j * (N.eauF ?? 1) * C.eau * (1 - .6 * dedans), this.gD);
    this.plu.g.gain.setTargetAtTime(0, T, .8); this.plu2.g.gain.setTargetAtTime(j * pluie * .05 * (1 - noir), T, .8); this.gri.g.gain.setTargetAtTime(0, T, .8); this.griM.gain.setTargetAtTime(0, T, .8); this.braises(j);
  }
  // le feu de camp : les deux plus proches crépitent, chacun à sa place
  braises(j) { const q = this.FB?.feu?.[0], o = this.ou; if (!q || !o) return; const x = this.x, T = x.currentTime, l = (this.foyers?.() || []).map(p => [Math.hypot(p[0] - o.x, p[1] - o.y, p[2] - o.z), p]).filter(p => p[0] < 30).sort((a, b) => a[0] - b[0]).slice(0, 2); this.br2 ??= []; for (let i = 0; i < 2; i++) { let f = this.br2[i]; const v = l[i] ? j * (NIVEAUX.feu ?? 1) * cl(1.25 - l[i][0] / 24, 0, 1) : 0; if (!f) { if (!v) continue; const g = x.createGain(), p = x.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 2.2; p.rolloffFactor = 1; g.gain.value = 0; g.connect(p); p.connect(this.m); f = this.br2[i] = { g, p, t: 0 }; } f.g.gain.setTargetAtTime(v, T, .3); if (v) { const [X, Y, Z] = l[i][1]; if (f.p.positionX) { f.p.positionX.value = X; f.p.positionY.value = Y + .3; f.p.positionZ.value = Z; } else f.p.setPosition(X, Y, Z); if (f.t < T + .4) f.t = this.voie(f, q, 0, Math.max(T + .02, f.t)); } } }
  // le grondement de la poursuite reste sous les pas : il faut pouvoir entendre d'où ils viennent
  traque(k, n) { this.peur = k; super.traque(k, n); if (this.tq) this.tq.g.gain.setTargetAtTime((this.joue ? .17 : 0) * Math.pow(k, 1.5) * (this.pret ? NIVEAUX.traque ?? .56 : 1), this.x.currentTime, .22); }
  // les vrais oiseaux remplacent les oiseaux fabriqués ; la chouette, la nuit, reste
  get calme() { return this._ca && (!this.FB || this.nuit > .6); }
  set calme(v) { this._ca = v; }
  // le temps que met la carte son à sortir un bruit : les pas partent d'autant plus tôt
  get avance() { const x = this.x; return x ? cl((x.baseLatency || 0) + (x.outputLatency || 0), 0, .18) : 0; }
}
