// Les premiers pas : une touche, une seule fois, au moment où elle sert. Dès qu'on l'a utilisée, elle ne revient plus
export class Guide {
  // api : l'élément à l'écran, la partie, et ce qu'il faut regarder pour savoir si c'est appris
  constructor(api) { this.api = api; this.t = 0; this.la = null; this.vu = {}; this.m = { pas: 0, court: 0, bas: 0, x: null }; }
  lecons() {
    const { api: A, m } = this, p = A.partie(), b = A.besace(), J = A.J, h = A.journal.etat().h, q = h ? A.journal.suivi()?.id : null, mange = b.p.sac.map(s => s[0]).find(i => ['conserve', 'legume', 'barre', 'grillade'].includes(i)), c = mange ? A.bar.l.indexOf(mange) : -1;
    return [
      ['marcher', true, [['Z Q S D', 'marcher']], m.pas > 2.5],
      ['manger', q === 'manger' && !!mange, c >= 0 ? [[String(c + 1), 'manger']] : [['Tab', 'ouvrir le sac']], !!p.repas],
      ['courir', p.repas && J.sol && m.pas > 12, [['Maj', 'courir']], m.court > .6],
      ['batir', (q === 'plancher' && b.combien('bois') >= 2 || q === 'echelle' && b.combien('bois') >= 4 && b.combien('corde') > 0) && !A.base.actif, [['B', 'construire']], A.base.actif],
      ['glisser', p.lec.includes('courir') && J.sol && m.pas > 90 && Math.hypot(J.v.x, J.v.z) > 5.4, [['C', 'en courant : glisser, passer dessous ou faucher']], !!J.aGlisse], ['bas', !!p.bas && J.p.y < 4, [['C', 'marcher sans bruit']], m.bas > 1],
      ['lancer', p.remonte && b.combien('bouteille') > 0 && J.p.y < 6 && A.menace?.() && A.bar.l.includes('bouteille'), [[String(A.bar.l.indexOf('bouteille') + 1), 'lancer la bouteille : ils iront voir là-bas']], !!p.lance],
      ['jumelles', b.a('jumelles') && J.sol && J.p.y > 12 && !A.menace?.(), [['A', 'regarder au loin avec les jumelles']], !!p.jv],
      ['soin', (p.pv ?? 100) < 65 && b.combien('pansement') > 0, [['H', 'me soigner']], !!this.soigne],
      ['musique', !!p.baladeur && J.p.y < -2.5, [['T', 'mettre la musique']], !!this.musique || !!p.baladeur?.vu],
      ['sac', p.sac.length >= 2 && (p.repas || q !== 'manger') && q !== 'pont', [['Tab', 'ouvrir le sac']], !!this.sacVu],
      ['carnet', !!h && A.journal.etat().i >= 1 && p.sac.length > 0, [['J', "mon carnet : ce que je fais, et ce que je comprends pas"]], !!this.carnetVu] ];
  }
  maj(dt, montre, gene, e) {
    const { api: A, m } = this, p = A.partie(), J = A.J, E = A.e; p.lec ??= []; if (p.lec[0] === '*') { E.hidden = true; return; }
    if (A.panneaux.mode === 'menu') { if (A.panneaux.vue === 'sac') this.sacVu = 1; else this.carnetVu = 1; } const pv = p.pv ?? 100; if (this.pv !== undefined && pv > this.pv + 8) this.soigne = 1; this.pv = pv;
    if (m.x !== null && J.sol) { const d = Math.hypot(J.p.x - m.x, J.p.z - m.z); if (d < 1) m.pas += d; if (e.vite && d > .02) m.court += dt; if (J.accroupi && d > .005) m.bas += dt; } m.x = J.p.x; m.z = J.p.z;
    if ((this.t -= dt) > 0) return; this.t = .15; let la = null; for (const [id, si, l, fait] of this.lecons()) { if (p.lec.includes(id)) continue; if (fait) { p.lec.push(id); continue; } if (si) { la = l; if (montre && !gene && !['marcher', 'manger', 'batir'].includes(id) && (this.vu[id] = (this.vu[id] || 0) + .15) > 14) p.lec.push(id); break; } }
    const c = montre && !gene && la ? la.map(q => q.join('|')).join('/') : ''; if (c === this.la) return; this.la = c; E.hidden = !c; if (c) E.replaceChildren(...la.flatMap(([k, t]) => [...k.split(' ').map(x => { const o = document.createElement('kbd'); o.textContent = x; return o; }), document.createTextNode(' ' + t)]));
  }
}
