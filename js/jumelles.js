// Les jumelles : on lève, on règle, on cherche. Ce qu'on voit dépend de leur état. Et on peut poser un repère sur ce qu'on a vu
import * as THREE from 'three';
const cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const GENS = { commun: 'Infecté', coureur: 'Coureur', gros: 'Ancien', rampant: 'Rampant', hurleur: 'Hurleur', humain: "Quelqu'un" }, BETES = { cerf: 'Cerf', biche: 'Biche', renard: 'Renard', chat: 'Chat', chien: 'Chien', husky: 'Chien', loup: 'Chien' };

export class Jumelles {
  // api : etat() -> { verre, molette, monture } de 0 à 1
  constructor({ C, monde, inf, betes, hist, colis, $ }) { Object.assign(this, { C, monde, inf, betes, hist, colis, $ }); this.on = false; this.k = 0; this.g = 4; this.flou = 0; this.net = 0; this.t = 0; this.tV = 0; this.vu = null; this.d = 60; this.cle = ''; this.lx = this.ly = 0; this.dir = new THREE.Vector3(); }
  get max() { return this.m <= .02 ? 3.2 : lerp(5, 10, this.m); }
  lever(e) { this.e = e; this.m = e.molette; this.on = true; this.net = 1; this.vu = null; this.g = Math.min(4, this.max); }
  baisser() { this.on = false; this.vu = null; }
  zoomer(s) { const a = this.g; this.g = cl(this.g * (s > 0 ? 1.22 : 1 / 1.22), 2.5, this.max); this.net = Math.min(1, this.net + .35); return Math.abs(this.g - a) > .01; }
  // le champ, à partir du champ normal
  champ(c) { return 2 * Math.atan(Math.tan(c * Math.PI / 360) / this.g) * 360 / (2 * Math.PI); }
  // la main qui tremble, en radians : la charnière qui a du jeu, le souffle, les pas
  bouge(t, v, bas) { const j = lerp(.0115, .0021, Math.sqrt(this.e?.monture ?? 1)) * (bas ? .5 : 1) + Math.min(.02, v * .006); return [(Math.sin(t * .83) + .55 * Math.sin(t * 2.1 + 1) + .16 * Math.sin(t * 7.3)) * j, (Math.sin(t * .67 + 2) + .5 * Math.sin(t * 1.9) + .16 * Math.sin(t * 8.1 + 1)) * j * .8]; }
  maj(dt, cam, J, lacet, tang, e) {
    this.k = cl(this.k + (this.on ? dt / .20 : -dt / .13), 0, 1); const { $ } = this, b = $('jum'); b.hidden = this.k < .5; $('hud').classList.toggle('jumelles', this.k >= .5); $('jumt').hidden = !(this.on && this.k > .95 && this.vu); if (this.k < .02) { if (this.fl) { $('vue').style.filter = ''; this.fl = 0; } return; }
    this.e = e; this.m = e.molette; this.g = Math.min(this.g, this.max); this.t += dt; const r = Math.hypot(lacet - this.lx, tang - this.ly) / Math.max(dt, .004); this.lx = lacet; this.ly = tang;
    // la mise au point se perd quand on balaie, et revient : vite si la molette tourne bien
    if (r > .35) this.net = Math.min(1, this.net + dt * cl(r - .3, 0, 2.2) * 1.5); this.net = Math.max(0, this.net - dt / lerp(2.4, .28, this.m)); const f = this.m <= .02 ? 5.5 + this.net * 3 : lerp(1.7, 0, Math.min(1, this.m * 1.3)) + this.net * lerp(7, 3.2, this.m), px = Math.round(f * (this.k > .5 ? 1 : 0) * innerHeight / 1080 * 4) / 4; if (px !== this.fl) { this.fl = px; $('vue').style.filter = px > .2 ? `blur(${px}px)` : ''; } this.trouble = f;
    this.peindre(b, e); $('jumz').textContent = '×' + this.g.toFixed(this.g < 10 ? 1 : 0).replace('.', ','); if ((this.tV -= dt) > 0) return; this.tV = .12; cam.getWorldDirection(this.dir); this.viser(cam.position, this.dir, J);
  }
  // ce qu'il y a au milieu : d'abord ce qui vit, puis les lumières, puis le lieu
  viser(o, f, J) {
    const h = this.C.rayon(o.x, o.y, o.z, f.x, f.y, f.z, 700), D = h ? h.t : 700; this.d += (Math.min(D, 420) - this.d) * .5; this.touche = h ? { x: o.x + f.x * D, y: o.y + f.y * D, z: o.z + f.z * D } : null; let best = null, ba = .030; const tol = 1 / Math.max(2, this.g);
    const vise = (x, y, z, haut, fn) => { const dx = x - o.x, dy = y - o.y, dz = z - o.z, d = Math.hypot(dx, dy, dz); if (d < 3) return; const a = Math.acos(cl((dx * f.x + dy * f.y + dz * f.z) / d, -1, 1)); if (a > Math.max(.13 * tol, haut / d * .75) || a > ba * 3) return; const s = a * (d < 12 ? 1.4 : 1); if (best && s > best.s) return; const r = this.C.rayon(o.x, o.y, o.z, dx / d, dy / d, dz / d, d - .6, false); if (r) return; best = { s, d, ...fn(), x, y, z }; };
    for (const a of this.inf.L) if (a.actif && a.pv > 0 && a.y > -2.4) vise(a.x, a.y + 1, a.z, 1.8, () => ({ n: a.g === 'humain' ? GENS.humain : (GENS[a.g] || 'Infecté') + (a.et === 'dort' ? ', immobile' : a.et === 'chasse' || a.et === 'attaque' ? ', il court' : a.et === 'erre' || a.et === 'cherche' ? ', il marche' : ''), vit: a }));
    if (best) { const n = this.inf.L.filter(a => a.actif && a.pv > 0 && Math.hypot(a.x - best.x, a.z - best.z) < 9 && Math.abs(a.y - best.y) < 3).length; if (n > 1 && best.vit.g !== 'humain') best.n = `${n} infectés`; }
    if (!best) for (const g of this.betes.groupes) for (const a of g.m || []) if (a.actif !== false && a.et !== 'mort' && a.e) vise(a.x, a.y + .5, a.z, 1.2, () => ({ n: BETES[a.e] || 'Un animal' }));
    if (!best) { const c = this.colis.o; if (c && !c.vol && !c.ouvert) vise(c.x, c.y + .5, c.z, 1.6, () => ({ n: 'Une caisse blanche', lieu: 1 })); }
    if (!best) this.monde.notes.forEach((n, i) => { if (this.hist.allumee(i)) vise(n.bx, n.y + .2, n.bz, .7, () => ({ n: 'Une bougie allumée', lieu: 1 })); });
    if (!best && this.touche) { const p = this.touche; let bd = 1; for (const l of this.monde.lieux) { if ((l.y1 ?? 99) < 0) continue; const d = Math.hypot(l.x - p.x, l.z - p.z) / (l.r + 7); if (d < bd && p.y > (l.y0 ?? -9) - 4 && p.y < Math.max(l.y1 ?? 0, 60) + 6) { bd = d; best = { n: l.nom, x: l.x, y: p.y, z: l.z, r: l.r, d: D, lieu: 2 }; } } }
    if (best && this.trouble > 2.6) best = null; const t = best ? fine(best.n) + ', ' + Math.max(1, Math.round(Math.hypot(best.x - J.p.x, best.z - J.p.z) / 5) * 5) + ' m' : ''; this.vu = best; if (t && this.$('jumt').firstChild.textContent !== t) this.$('jumt').firstChild.textContent = t;
  }
  // deux ronds, du noir autour, et ce qu'il y a sur les verres
  peindre(b, e) {
    const v = Math.round(e.verre * 20) / 20, m = Math.round(e.monture * 10) / 10, w = innerWidth, h = innerHeight, c = [w, h, v, m].join(); if (c === this.cle) return; this.cle = c; const s = Math.min(1, 1100 / h), W = b.width = Math.round(w * s), H = b.height = Math.round(h * s), x = b.getContext('2d'); let g = 7; const A = () => { g = (g * 16807) % 2147483647; return g / 2147483647; };
    const R = H * .475, ec = Math.min(R * .52, W * .5 - R * .55), jeu = (1 - m) * .055 * R, L = [[W / 2 - ec, H / 2 - jeu], [W / 2 + ec, H / 2 + jeu]]; x.fillStyle = '#040504'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; for (const [a, d] of L) { const q = x.createRadialGradient(a, d, R * .86, a, d, R); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.55, 'rgba(0,0,0,.93)'); q.addColorStop(.85, 'rgba(0,0,0,.45)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.beginPath(); x.arc(a, d, R, 0, 7); x.fill(); }
    x.globalCompositeOperation = 'source-over'; const sale = 1 - v; x.save(); x.beginPath(); for (const [a, d] of L) { x.moveTo(a + R * .97, d); x.arc(a, d, R * .97, 0, 7); } x.clip();
    // le voile, les traces de doigts, la poussière, et une rayure qui ne partira pas
    if (sale > .05) { x.fillStyle = `rgba(176,170,146,${(sale * .20).toFixed(3)})`; x.fillRect(0, 0, W, H); for (let i = 0; i < 9 * sale + 2; i++) { const a = L[i % 2][0] + (A() - .5) * R * 1.5, d = L[i % 2][1] + (A() - .5) * R * 1.5, r = R * (.12 + A() * .30), q = x.createRadialGradient(a, d, 0, a, d, r); const o = sale * (.10 + A() * .20); q.addColorStop(0, `rgba(150,144,120,${o.toFixed(3)})`); q.addColorStop(.7, `rgba(150,144,120,${(o * .7).toFixed(3)})`); q.addColorStop(1, 'rgba(150,144,120,0)'); x.fillStyle = q; x.beginPath(); x.ellipse(a, d, r, r * (.5 + A() * .4), A() * 3, 0, 7); x.fill(); }
      for (let i = 0; i < 90 * sale; i++) { x.fillStyle = `rgba(28,26,18,${(sale * (.2 + A() * .5)).toFixed(3)})`; x.beginPath(); x.arc(A() * W, A() * H, .6 + A() * A() * 5, 0, 7); x.fill(); } }
    x.strokeStyle = 'rgba(235,235,220,.13)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(L[0][0] - R * .55, L[0][1] + R * .30); x.quadraticCurveTo(L[0][0] - R * .28, L[0][1] + R * .18, L[0][0] - R * .10, L[0][1] + R * .33); x.stroke();
    // l'échelle, gravée dans le verre
    x.strokeStyle = 'rgba(12,16,10,.62)'; x.lineWidth = Math.max(1, H / 900); x.beginPath(); const u = H * .030; for (let i = -6; i <= 6; i++) { if (!i) continue; const l = i % 2 ? .22 : .42; x.moveTo(W / 2 + i * u, H / 2 - l * u); x.lineTo(W / 2 + i * u, H / 2 + l * u); } x.moveTo(W / 2 - 6 * u, H / 2); x.lineTo(W / 2 - .5 * u, H / 2); x.moveTo(W / 2 + .5 * u, H / 2); x.lineTo(W / 2 + 6 * u, H / 2); x.stroke(); x.restore();
  }
}
const fine = t => t.replace(/ ([:;?!»])/g, '\u00a0$1');
