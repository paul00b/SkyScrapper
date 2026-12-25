// Toutes les voitures d'un même modèle, en quelques appels de dessin : à chaque image, seulement celles que l'on peut voir
import * as THREE from 'three';

const PRES = 30, fru = new THREE.Frustum(), pv = new THREE.Matrix4();
export class Parc {
  constructor({ l, scene, verre, m, P, L, cs }) {
    this.l = l; const n = this.n = l.length, O = new THREE.Object3D(), M = this.M = new Float32Array(n * 16), K = this.K = new Float32Array(n * 3), I = this.I = new Float32Array(n * 4); O.rotation.order = 'YXZ'; this.clef = new Float32Array(20);
    l.forEach((v, i) => { O.position.set(v.x, v.y - .05, v.z); O.rotation.set((v.g - .5) * .030, v.ry, (v.g * 7 % 1 - .5) * .045); O.updateMatrix(); O.matrix.toArray(M, i * 16); K.set(cs[Math.floor(v.g * 97) % 9], i * 3); const e = Math.sin(v.x * 12.7 + v.z * 41.3) * 917.3; I.set([v.g * 9.7, e - Math.floor(e), 1, 1], i * 4); });
    const faire = (geo, max, ombre) => { const im = new THREE.InstancedMesh(geo, m, max); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor.setUsage(THREE.DynamicDrawUsage); im.count = 0; im.frustumCulled = false; im.matrixAutoUpdate = false; im.castShadow = ombre; im.receiveShadow = true; im.visible = !ombre; scene.add(im); return im; };
    const p = Math.min(n, 48); this.vP = faire(P.g, p, false); this.vL = faire(L.g, n, false); this.oP = faire(P.g, p, true); this.oL = faire(L.g, n, true); this.oT = faire(L.g, n, true); for (let i = 0; i < n; i++) this.met(this.oT, i, i); this.fini(this.oT, n);
    this.vi = verre.pile(P.v, p); this.t = 0;
  }
  met(im, k, i) { const a = im.instanceMatrix.array, M = this.M; for (let j = 0, x = k * 16, y = i * 16; j < 16; j++) a[x + j] = M[y + j]; const c = im.instanceColor.array, K = this.K; c[k * 3] = K[i * 3]; c[k * 3 + 1] = K[i * 3 + 1]; c[k * 3 + 2] = K[i * 3 + 2]; }
  fini(im, n) { im.count = n; for (const a of [im.instanceMatrix, im.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, n) * a.itemSize); a.needsUpdate = true; } }
  // ce que la caméra peut voir, à droite, à gauche et devant ; rien ne change si elle n'a pas bougé
  vues(cam, k, loin) {
    cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, q = this.clef; let meme = q[16] === k && q[17] === cam.fov && q[18] === (loin ? loin.x + loin.z : 0) && q[19] === cam.aspect; for (let i = 0; i < 16 && meme; i++) meme = q[i] === Math.fround(e[i]); if (meme) return; q.set(e); q[16] = k; q[17] = cam.fov; q[18] = loin ? loin.x + loin.z : 0; q[19] = cam.aspect;
    fru.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const A = [fru.planes[0], fru.planes[1], fru.planes[5]], c = cam.position, R = 270 * k, R2 = R * R, l = this.l; let a = 0, b = 0; const vi = this.vi, vm = vi.instanceMatrix.array, va = vi.geometry.attributes.aI.array;
    for (let i = 0; i < this.n; i++) { const v = l[i], x = v.x - c.x, y = v.y - c.y, z = v.z - c.z; let d = x * x + z * z; if (loin) { const u = v.x - loin.x, w = v.z - loin.z; d = Math.min(d, u * u + w * w); } if (d > R2) continue; let hors = false; for (const p of A) if (p.normal.x * v.x + p.normal.y * (v.y + .8) + p.normal.z * v.z + p.constant < -4.2) { hors = true; break; } if (hors) continue;
      if (d + y * y < PRES * PRES && a < this.vP.instanceMatrix.count) { this.met(this.vP, a, i); for (let j = 0; j < 16; j++) vm[a * 16 + j] = this.M[i * 16 + j]; for (let j = 0; j < 4; j++) va[a * 4 + j] = this.I[i * 4 + j]; a++; } else this.met(this.vL, b++, i); }
    this.fini(this.vP, a); this.fini(this.vL, b); this.vP.visible = a > 0; vi.count = a; vi.visible = a > 0; vi.instanceMatrix.needsUpdate = vi.geometry.attributes.aI.needsUpdate = true;
  }
  // pour les ombres : autour de soi, ou toute la ville
  pres(c, oui) { this.vP.castShadow = this.vL.castShadow = false; if (oui) { let a = 0, b = 0; const l = this.l; for (let i = 0; i < this.n; i++) { const x = l[i].x - c.x, z = l[i].z - c.z, d = x * x + z * z; if (d < PRES * PRES && a < this.oP.instanceMatrix.count) this.met(this.oP, a++, i); else if (d < 170 * 170) this.met(this.oL, b++, i); } this.fini(this.oP, a); this.fini(this.oL, b); } this.oP.visible = this.oL.visible = oui; }
  toutes(oui) { this.oT.visible = oui; }
}
