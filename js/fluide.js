// Ce qui garde le jeu fluide : le ménage des tout petits objets au loin, le compteur d'images, et le réglage automatique
import * as THREE from 'three';

// Un objet qui ferait moins d'un pixel et demi n'est pas dessiné, ni son ombre. Couche 0 : tout le monde. Couche 1 : les petits, absents des reflets de l'eau
export class Menage {
  constructor(scene, sauf) { this.scene = scene; this.sauf = sauf; this.l = []; this.i = 0; this.t = 0; this.v = new THREE.Vector3(); this.caches = 0; }
  recenser() {
    const l = this.l = [], voir = (o, direct) => {
      if (this.sauf.has(o) || o.userData.secteur) return;
      if (o.isInstancedMesh) { if (o.frustumCulled && o.boundingSphere && o.boundingSphere.radius < 14) l.push(o); if (direct && o.matrixAutoUpdate && o.position.lengthSq() === 0 && o.quaternion.w === 1 && o.scale.x === 1) { o.updateMatrix(); o.matrixAutoUpdate = false; } }
      else if (o.isMesh && o.frustumCulled) { const g = o.geometry; if (!g.boundingSphere && g.attributes.position) g.computeBoundingSphere(); if (g.boundingSphere?.radius < 14) l.push(o); }
      for (const c of o.children) voir(c, false);
    }; for (const c of this.scene.children) voir(c, true);
  }
  // une petite part à chaque image : tout le monde est revu deux ou trois fois par seconde
  maj(dt, cam, h) {
    if ((this.t -= dt) <= 0 || !this.l.length) { this.t = 5; this.recenser(); }
    const l = this.l, n = Math.min(l.length, Math.ceil(l.length * Math.min(1, dt * 2.6)) || 0), f = h / (2 * Math.tan(cam.fov * Math.PI / 360)), p = cam.position, v = this.v;
    for (let k = 0; k < n; k++) { const o = l[this.i = (this.i + 1) % l.length], s = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere, e = o.matrixWorld.elements, r = s.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])), d = v.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(p) - r; o.layers.mask = d > 12 && 2 * r / d * f < 1.5 ? 0 : r < 1.3 ? 2 : 1; }
  }
}

// Le compteur : images par seconde, et qui travaille, du processeur ou de la carte graphique
export class Compteur {
  constructor(rendu, e) {
    this.r = rendu; this.gl = rendu.getContext(); this.x = this.gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.e = e; this.q = []; this.libres = []; this.gpu = null; this.cpu = 0; this.d = new Float32Array(600); this.n = 0; this.i = 0; this.t = 0; this.k = 0; this.a0 = 0; this.en = null; rendu.info.autoReset = false; this.appels = this.tri = 0;
  }
  // autour d'une image complète ; le chronomètre de la carte graphique ne tourne qu'une image sur quatre
  debut() { this.r.info.reset(); this.a0 = performance.now(); const { gl, x, q } = this; if (!x) return; while (q.length && gl.getQueryParameter(q[0], gl.QUERY_RESULT_AVAILABLE)) { const o = q.shift(); if (!gl.getParameter(x.GPU_DISJOINT_EXT)) { const v = gl.getQueryParameter(o, gl.QUERY_RESULT) / 1e6; if (v > 0 && v < 1000) this.gpu = this.gpu === null ? v : this.gpu + (v - this.gpu) * .15; } this.libres.push(o); } if (this.k++ % 4 || q.length > 5) return; this.en = this.libres.pop() || gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT, this.en); }
  fin(avant = 0) { if (this.en) { this.gl.endQuery(this.x.TIME_ELAPSED_EXT); this.q.push(this.en); this.en = null; } const c = performance.now() - this.a0 + avant; this.cpu += (c - this.cpu) * .06; const o = this.r.info.render; this.appels = o.calls; this.tri = o.triangles; }
  image(dt, mode, etat) { // dt : le vrai temps entre deux images, en secondes
    if (dt > 0 && dt < 3) { this.d[this.i = (this.i + 1) % this.d.length] = dt; this.n = Math.min(this.d.length, this.n + 1); } const E = this.e; if (!mode) { E.hidden = true; return; } if ((this.t -= dt) > 0 || !this.n) return; this.t = .5; E.hidden = false;
    const D = this.d, L = D.length, v = []; let s = 0, n = 0; for (let k = 0; k < this.n; k++) { const x = D[(this.i - k + L) % L]; if (s < 1) { s += x; n++; } v.push(x); } v.sort((a, b) => b - a); const ips = n / s, pire = 1 / v[Math.floor(v.length * .01)], f = x => x.toFixed(1).replace('.', ','), l = [`${Math.round(ips)} images/s`];
    if (mode === 'detail') l.push(`au pire ${Math.round(pire)}`, `processeur ${f(this.cpu)} ms`, this.gpu === null ? 'carte graphique : non mesurée ici' : `carte graphique ${f(this.gpu)} ms`, `${this.appels} dessins, ${f(this.tri / 1e6)} M de triangles`, `finesse ${Math.round(etat.echelle * 100)} %, portée ${Math.round(etat.vue * 100)} %`);
    E.replaceChildren(...l.map((t, i) => { const o = document.createElement(i ? 'span' : 'strong'); o.textContent = t; return o; })); E.classList.toggle('lent', ips < 45);
  }
}

// Qualité automatique. Si la carte graphique est à la traîne, on baisse la finesse de l'image. Si c'est le processeur, ça ne servirait à rien : on dessine moins loin
export class Auto {
  constructor() { this.raz(); }
  raz() { this.echelle = 1; this.vue = 1; this.fps = 60; this.lents = this.vites = this.t = 0; this.remontes = 0; this.dernier = ''; }
  // rend vrai quand il faut appliquer un changement
  maj(dt, c) {
    this.t += dt; if (this.t < 5) return false; this.fps += (1 / dt - this.fps) * .05;
    if (this.fps > 57 && (this.echelle < 1 || this.vue < 1) && this.remontes < 3) { if ((this.vites += dt) > 8) { this.vites = 0; this.remontes++; if (this.dernier === 'vue' && this.vue < 1 || this.echelle >= 1) this.vue = Math.min(1, this.vue * 1.12); else this.echelle = Math.min(1, this.echelle * 1.12); return true; } } else this.vites = 0;
    if (this.fps < 48) this.lents += dt; else this.lents = Math.max(0, this.lents - dt); if (this.lents < 1.5) return false; this.lents = 0; this.fps = 60;
    const proc = c.gpu !== null && c.gpu < c.cpu * 1.1; if ((proc || this.echelle <= .55) && this.vue > .56) { this.vue = Math.max(.55, this.vue * .86); this.dernier = 'vue'; return true; } if (this.echelle > .5) { this.echelle = Math.max(.5, this.echelle * .84); this.dernier = 'echelle'; return true; } return false;
  }
}
