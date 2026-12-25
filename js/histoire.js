// L'histoire : les cassettes parlées, les petites choses qui ne collent pas, le choix, et les sept nuits
export const PAROLES = {
  v214: { n: 'Chambre 214', ou: "L'hôpital", f: 170, l: ['« Chambre 214. Onzième nuit sans sommeil. »', "« Elle va bien. C'est ça qui m'inquiète. »", "« Je lui ai demandé ce qu'elle entend. Elle m'a dit : ça vient d'en bas. »", "« On l'a montée au dernier étage. Elle a pleuré. Elle n'entendait plus rien. »", "« Ce matin, elle a pris l'escalier. Personne ne l'a retenue. On écoutait, nous aussi. »"] },
  vclasse: { n: 'La maîtresse, face B', ou: "L'école", f: 240, l: ['« J\'ai mis la musique à fond, dans la classe. »', '« Les vingt-quatre ont relevé la tête, en même temps. Ils m\'ont demandé pourquoi ils étaient là. »', "« Dès que la cassette s'est arrêtée, ils se sont remis à écrire. »", "« Mon frère travaille à la tour rouge. Il dit que l'émetteur couvrirait toute la ville. »", "« Il lui manque trois pièces. Une bobine, à la centrale. Une batterie, au métro. Une lampe, au camp. »", '« Je n\'ai plus de piles. »'] },
  vturbine: { n: "L'équipe de nuit", ou: 'Sous la centrale', f: 120, l: ['« On a coupé la turbine à 2 h 10. À 2 h 40, elle tournait. »', '« Sans vapeur. Sans personne. »', '« Ça passe par les câbles. Ça remonte par les prises, par les tuyaux, par la terre. »', "« On prend la galerie, pour voir jusqu'où ça va. On laisse la bobine ici. »", '« Si tu nous suis, garde ta musique. »'] },
  vterminus: { n: 'Le conducteur', ou: 'Le métro', f: 135, l: ['« Ils sont tous debout. Ils regardent le milieu. »', "« Il n'y a rien, au milieu. J'y suis allé. »", "« C'est là qu'on comprend. Ça n'appelle pas. Ça écoute. »", "« Et ça répète. Avec la voix qu'on a le plus envie d'entendre. »"] },
  vcamp: { n: 'Jour 12', ou: "Le camp d'évacuation", f: 105, l: ["« Ordre de souder les portes, mardi, quatre heures. On est 340 à l'intérieur. Ils le savent. »", '« Les sirènes, ce n\'est pas pour prévenir. C\'est pour couvrir. »', "« Ils disent que c'est dans la terre, et seulement ici. »", '« Ils reviendront quand ce sera calme. Ils ont dit : pour nettoyer. »', "« La nuit, un homme en emmène quelques-uns. En barque, vers la tour. Je n'ai pas osé. »"] },
  vpasseur: { n: 'Les passages', ou: 'Chez le passeur', f: 96, l: ["« Premier mois. Douze passages. Ils paient en conserves, et ils ne disent rien. »", "« Ils demandent tous le même endroit. Au milieu de l'eau, sous la tour. Il n'y a rien, là. »", '« Ils descendent de la barque comme on descend d\'un trottoir. »', "« Il y en a un qui revient toutes les nuits. Il dort debout. Celui-là, je ne le laisse pas descendre. Je le ramène avant le jour. »", "« Le matin, il ne se souvient de rien. Il a de la vase sur ses chaussures, et il me demande qui je suis. »"] },
  vmoi: { n: 'Sans étiquette', ou: 'Le haut de la tour rouge', f: 125, l: ['« Nuit quatre. J\'ai encore marché en dormant. »', "« Les bougies étaient toutes rallumées. J'avais de la cire sur les doigts. »", '« Le petit monsieur du quatrième est mort mardi. Je continue ses mots, à sa place. »', '« Si tu écoutes ça, c\'est que tu as encore oublié. »', '« Tu connais cette voix. »', "C'est la mienne."] } };

// les sept nuits, selon ce qu'on a choisi
export const FINS = {
  dehors: { n: 'Personne ne viendra plus', l: ["Au matin, il n'en reste aucun debout. Leurs combinaisons sont blanches, presque propres.", "La radio du premier grésille. Une voix demande : « Secteur nettoyé ? »", 'J\'appuie sur le bouton. Je réponds oui.', "Au loin, la lumière s'éteint. Les portes resteront soudées. Ici, il reste moi, et ceux qui écoutent."] },
  musique: { n: 'La ville se tait', l: ['La septième nuit, ils viennent, et ils ne frappent plus. Ils restent debout, au pied de la tour, la tête levée.', "Au matin, l'un d'eux s'assied. Puis un autre. Quelqu'un tousse. Quelqu'un demande quel jour on est.", "Derrière la musique, tout en bas, il y a encore une voix. Je monte le son.", 'Tant que la cassette tourne, je ne marcherai plus en dormant.'] } };

export class Histoire {
  constructor(A) { this.A = A; this.file = []; this.t = 0; this.tN = 0; this.vague = 0; }
  brancher(partie) { this.p = partie; partie.k7 ??= []; partie.ecoutees ??= []; if (partie.ral && partie.jr === undefined && !partie.remonte) { if (partie.ind1) partie.ral = []; else delete partie.ral; } this.file.length = 0; this.vague = 0; }
  get parle() { return this.file.length > 0; }
  // une bougie déjà soufflée qui brûle encore
  allumee(i) { return !this.p.mots.includes(i) || !!this.p.ral?.includes(i); }
  ecouter(id) { const P = PAROLES[id]; if (!P) return; this.file = [[.3, null, 0], ...P.l.map((l, i) => [i ? 0 : 1.0, l, 2.4 + l.length * .052])]; this.id = id; this.t = 0; this.A.son.evt('k7'); }
  maj(dt, J, actif) {
    const p = this.p, A = this.A; if (!p) return;
    if (this.file.length && actif) { const q = this.file[0]; if ((q[0] -= dt) <= 0) { this.file.shift(); if (q[1]) { A.annonce(q[1], q[2]); if (q[1][0] === '«') A.son.babil(PAROLES[this.id].f, q[2] - .5); } if (this.file.length) this.file[0][0] += q[2] + .25; else { const n = !p.ecoutees.includes(this.id); if (n) p.ecoutees.push(this.id); A.apres?.(this.id, n); } } }
    if (!actif || (this.t -= dt) > 0) return; this.t = .5;
    // la première bougie, celle du réveil : soufflée, puis rallumée pendant la nuit. Jamais avant la première remontée : on cherche encore la bougie du sac de corde
    if (p.nuit1 && p.remonte && !p.ral && p.mots.includes(10)) { p.jr ??= p.jour || 0; if ((p.jour || 0) > p.jr) { p.ral = [10]; A.bougies(); } } if (p.ral?.length && !p.ind1) { const n = A.notes[10]; if (Math.hypot(n.x - J.p.x, n.z - J.p.z) < 3.4 && Math.abs(n.y - J.p.y) < 2) { p.ind1 = 1; A.annonce('Cette bougie, je l\'avais soufflée.', 4); } }
    if (p.choix && !p.fini) this.nuits(J);
  }
  /* ---------------- les sept nuits */
  get nuit() { const p = this.p; return p.fin === undefined ? 0 : Math.max(0, (p.jour || 0) - p.fin); }
  nuits(J) {
    const p = this.p, A = this.A, h = A.ciel.h, noir = h > 21.4 || h < 5.2, cle = (p.jour || 0) + (h < 12 ? -1 : 0); // une nuit garde le numéro du soir où elle commence
    if (p.choix === 'musique') {
      const E = A.emetteur, d = Math.hypot(E.x - J.p.x, E.z - J.p.z); p.em ??= 1; if (noir && p.em > 0) { p.nE ??= cle; if (p.nE !== cle) { p.nE = cle; } // la foule abîme les câbles ; si tu es là, c'est à toi de la tenir
        if (d < 95 && J.p.y < 38) { if (this.vague !== cle) { this.vague = cle; p.fo = 6 + Math.min(8, this.nuit * 1.2 | 0); A.annonce("Ils arrivent. C'est la musique qu'ils veulent éteindre.", 4.5); A.foule(p.fo); } const n = A.presDeLaTour(); p.em = Math.max(0, p.em - n * .5 * .0006); } else p.em = Math.max(0, p.em - .5 * .30 / 330);
        if (p.em <= 0) { p.em = 0; A.annonce("La musique s'est arrêtée. L'émetteur est abîmé.", 5); A.coupee?.(); } }
      if (!noir && p.nE !== undefined && p.nE !== p.nOk) { p.nOk = p.nE; if (p.em > 0) { p.tenu = (p.tenu || 0) + 1; if (p.tenu >= 7) return A.finir('musique'); A.annonce(p.em < .45 ? `La musique a tenu. L'émetteur, à peine.` : `La musique a tenu toute la nuit.`, 4.5); } A.sauver(); }
    } else { // dehors : ils marchent, et la septième nuit ils sont là
      const n = this.nuit; if (n >= 6 && noir && h > 12 && this.vague !== cle) { this.vague = cle; this.tV = 0; this.nV = 0; p.siege = cle; p.siegeOk = 1; A.annonce("Ils sont là. Ce ne sont pas des sauveteurs.", 5.5); A.son.lieu('sirene', { x: J.p.x + 90, y: 30, z: J.p.z }); }
      if (p.siege !== undefined && noir && this.vague === cle) { this.tV = (this.tV || 0) - .5; if (this.tV <= 0 && this.nV < 5) { this.nV++; this.tV = 62; A.visiteurs(this.nV < 5 ? 2 + (this.nV >> 1) : 5); } }
      if (p.siege !== undefined && !noir && h > 5.2 && h < 12) { const ok = p.siegeOk; delete p.siege; if (ok) return A.finir('dehors'); A.annonce('Ils ont perdu ma trace. Ils reviendront ce soir.', 5); A.sauver(); }
    }
  }
  mort() { if (this.p?.siege !== undefined) this.p.siegeOk = 0; }
}
