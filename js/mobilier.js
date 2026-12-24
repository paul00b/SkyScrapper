// Les vrais objets : meubles, caisses, bidons. Modèles et matières de Poly Haven (CC0), réduits et rangés dans des piles d'images
import * as THREE from 'three';
import { M } from './meubles.js';

const oct = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; };
export async function chargerObjets() {
  const base = new URL('modeles/', document.baseURI), L = new THREE.ImageBitmapLoader(); L.setOptions({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const d = await fetch(new URL('objets.json', base)).then(r => { if (!r.ok) throw r.status; return r.json(); });
  const pile = async (noms, t, N, srgb) => { const D = new Uint8Array(t * t * 4 * N), c = document.createElement('canvas'); c.width = c.height = t; const x = c.getContext('2d', { willReadFrequently: true }), I = await Promise.all(noms.map(n => L.loadAsync(new URL(n + '.webp', base).href))); let k = 0; for (const im of I) { for (let j = 0; j < im.height / t; j++, k++) { x.drawImage(im, 0, j * t, t, t, 0, 0, t, t); D.set(x.getImageData(0, 0, t, t).data, k * t * t * 4); } im.close?.(); } const T = new THREE.DataArrayTexture(D, t, t, N); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; if (srgb) T.colorSpace = THREE.SRGBColorSpace; T.needsUpdate = true; return T; };
  const N = d.l.length, [c, r, m] = await Promise.all([pile(d.c, d.t, N, true), pile(d.r, d.t, N, false), pile(d.m, d.t / 2, N, false)]);
  M.vrais = true; d.l.forEach((e, i) => { M.ref[e.n] = { i, d: e.d }; }); return { l: d.l, c, r, m };
}
function maille(e, q) { const p = new Int16Array(oct(q.p).buffer), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] / 32767 * e.d[i % 3]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(oct(q.o).buffer), 3, true)); const u = new Uint16Array(oct(q.uv).buffer), U = new Float32Array(u.length); for (let i = 0; i < u.length; i++) U[i] = u[i] / 65535 * e.u; g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(oct(q.i).buffer), 1)); return g; }

export class Mobilier {
  constructor({ scene, Sc, D, verre }) { this.verre = verre;
    this.D = D; this.scene = scene; this.x = 1e9; this.y = 0; this.z = 1e9; this.t = 0; this.cases = new Map(); this.O = new THREE.Object3D(); this.O.rotation.order = 'YXZ'; this.col = new THREE.Color(); this.m = this.matiere(Sc); this.g = D.l.map(e => e.lod.map(q => maille(e, q))); this.im = D.l.map(() => [null, null]); this.plats = D.l.map((e, i) => { if (!/^(table|bureau)/.test(e.n)) return null; const g = this.g[i][0]; g.computeBoundingBox(); const b = g.boundingBox; return [b.max.y, b.max.x - b.min.x, b.max.z - b.min.z]; }); this.ranger();
  }
  matiere(Sc) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }), { D } = this; m.envMap = this.scene.environment; Sc.envs.push(m);
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uOC: { value: D.c }, uOR: { value: D.r }, uOM: { value: D.m }, uN: { value: Sc.uN } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM; varying vec4 vMq; varying vec2 vUq; varying vec3 vPq,vNq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMq=aM; vUq=uv; vPq=(instanceMatrix*vec4(position,1.)).xyz; vNq=mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMq; varying vec2 vUq; varying vec3 vPq,vNq; uniform sampler2DArray uOC,uOR,uOM; uniform sampler2D uN; vec3 oR,oM; float oS;')
        .replace('#include <map_fragment>', `{ float k=floor(vMq.x+.5); vec3 c=texture(uOC,vec3(vUq,k)).rgb; oR=texture(uOR,vec3(vUq,k)).rgb; oM=texture(uOM,vec3(vUq,k)).rgb; vec3 n=normalize(vNq); vec4 a=texture2D(uN,vPq.xz*.31+vPq.y*.23+vMq.z),b=texture2D(uN,vPq.zy*.9+vPq.x*.7);
          c*=mix(.62,1.,oM.x); float po=clamp(vMq.w*(.35+.95*smoothstep(.2,.95,n.y))*(.45+.9*a.g)*(.7+.6*b.b),0.,.85); vec3 pc=vec3(.235,.205,.155)*(.8+.4*b.r); c=mix(c*(.80+.30*a.r),pc,po*.62); oS=po;
          if(vMq.y>.99){ float mo=smoothstep(.60,.72,a.g*.55+b.r*.35+.22*max(n.y,0.)-.02); c=mix(c,vec3(.075,.10,.028)*(.6+.8*b.b),mo*.85); oS=max(oS,mo); } diffuseColor.rgb*=c; }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(clamp(oR.b*1.02+.02,.08,1.),.95,oS);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=oM.y*(1.-oS);')
        .replace('#include <normal_fragment_maps>', `{ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vUq),s1=dFdy(vUq); vec3 p1=cross(q1,normal),p0=cross(normal,q0),T=p1*s0.x+p0*s1.x,B=p1*s0.y+p0*s1.y; float e=max(dot(T,T),dot(B,B)); if(e>0.){ vec3 t=vec3(oR.r*2.-1.,-(oR.g*2.-1.),1.); normal=normalize(normal+(T*t.x+B*t.y)*inversesqrt(e)*(1.-.6*oS)); } }`)
        .replace('#include <aomap_fragment>', '{ vec3 ch=mix(vec3(1.),vec3(1.85,1.56,1.18),step(vMq.y,.99)*(1.-uMe.z)); reflectedLight.indirectDiffuse*=pow(vMq.y,.8)*ch*mix(.62,1.,oM.x); } reflectedLight.indirectSpecular*=vMq.y*vMq.y*mix(.4,1.,oM.x);');
    }; return m;
  }
  // le même modèle, mais tenu en main : la prise est en 0, le bout part vers +z, le tranchant vers -y
  tenue(nom, ech, prise, sens) {
    const r = M.ref[nom]; if (!r) return null; const b = this.g[r.i][0], g = new THREE.BufferGeometry(); g.index = b.index; for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, b.attributes[a]); g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array([r.i, .6, .37, .22]), 4)); const im = new THREE.InstancedMesh(g, this.m, 1), m = new THREE.Matrix4(); if (sens === 'x') m.set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1); else m.set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1);
    m.multiply(new THREE.Matrix4().makeScale(ech, ech, ech)).multiply(new THREE.Matrix4().makeTranslation(...prise)); im.setMatrixAt(0, m); im.setColorAt(0, this.col.setRGB(1, 1, 1)); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.userData.lum = v => { const a = g.attributes.aM; if (Math.abs(a.array[1] - v) > .01) { a.array[1] = v; a.needsUpdate = true; } }; return im;
  }
  ranger() { this.cases.clear(); for (const o of M.l) { const k = Math.floor(o.x / 16) * 4096 + Math.floor(o.z / 16); let l = this.cases.get(k); if (!l) this.cases.set(k, l = []); l.push(o); } this.x = 1e9; }
  // seulement ce qui est près : deux niveaux de détail, une pile d'instances par modèle
  maj(dt, p, k = 1) { if (M.neuf) { M.neuf = 0; this.t = 0; this.x = 1e9; }
    if ((this.t -= dt) > 0 && Math.hypot(p.x - this.x, p.z - this.z) < 3 && Math.abs(p.y - this.y) < 2.5) return; this.t = 6; this.x = p.x; this.y = p.y; this.z = p.z; const P = 46 * k, PD = 92 * k, n = Math.ceil(PD / 16), cx = Math.floor(p.x / 16), cz = Math.floor(p.z / 16), L = this.im.map(() => [[], []]);
    const un = o => { const d = Math.hypot(o.x - p.x, o.z - p.z), dh = Math.abs(o.y - p.y); if (o.amb < .99 ? d > P || dh > 9 : d > PD) return; L[o.k][Math.hypot(d, dh) < 13 * k ? 0 : 1].push(o); }; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const o of this.cases.get((cx + i) * 4096 + cz + j) || []) un(o); for (const o of M.base) un(o);
    if (this.verre) { const T = []; this.plats.forEach((q, m) => { if (q) for (const o of L[m][0]) if (!o.rx && !o.rz) T.push({ o, y: o.y + q[0] * o.sy, w: q[1] * o.sx, d: q[2] * o.sz }); }); this.verre.tables(T, p); }
    L.forEach((q, m) => q.forEach((l, v) => { let im = this.im[m][v]; if (!im || im.userData.max < l.length) { if (!l.length) return; const max = Math.ceil(l.length * 1.5) + 6; if (im) { this.scene.remove(im); im.dispose(); } const g = new THREE.BufferGeometry(), b = this.g[m][v]; g.index = b.index; for (const a of ['position', 'normal', 'uv']) g.setAttribute(a, b.attributes[a]); g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)); im = this.im[m][v] = new THREE.InstancedMesh(g, this.m, max); im.setColorAt(0, this.col.setRGB(1, 1, 1)); im.userData.max = max; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; this.scene.add(im); }
      im.count = l.length; im.visible = l.length > 0; const O = this.O, a = im.geometry.attributes.aM; l.forEach((o, i) => { O.position.set(o.x, o.y, o.z); O.rotation.set(o.rx, o.ry, o.rz); O.scale.set(o.sx, o.sy, o.sz); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, this.col.setRGB(...o.c)); a.setXYZW(i, o.k, o.amb, o.g, o.sale); }); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = a.needsUpdate = true; })); this.neuf = true;
  }
}
