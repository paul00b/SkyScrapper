// La pluie : des gouttes autour du joueur, arrêtées par les toits, et des éclaboussures au sol
import * as THREE from 'three';
import { U } from './ciel.js';
import { solY, EAU } from './monde.js';

const N = 64, PAS = .75, T = N * PAS; // carte des hauteurs : 48 m autour du joueur, qui tourne avec lui
export class Pluie {
  constructor(scene, C) {
    this.C = C; this.d = new Float32Array(N * N).fill(500); this.id = new Int32Array(N * N).fill(-1e9); this.tex = new THREE.DataTexture(this.d, N, N, THREE.RedFormat, THREE.FloatType); this.tex.wrapS = this.tex.wrapT = THREE.RepeatWrapping; this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true; this.i = 0; this.uT = { value: 0 }; this.uK = { value: 0 }; const u = { ...U, uT: this.uT, uK: this.uK, uH: { value: this.tex } };
    const quad = (n, dim) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; return g; };
    const mat = (vs, fs) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `attribute vec4 a; uniform float uT,uK; uniform highp sampler2D uH; varying vec2 v; varying float al; ${vs}`, fragmentShader: `uniform vec3 uB0,uB1; varying vec2 v; varying float al; ${fs}` });
    this.gouttes = new THREE.Mesh(quad(3400), mat(`void main(){ v=position.xy; vec3 B=vec3(26.,18.,26.),vit=vec3(1.1,-(15.+a.w*5.),.7); vec3 q=a.xyz*B+vit*uT; vec3 c=mod(q-cameraPosition,B)-B*.5+cameraPosition; float h=texture2D(uH,c.xz/${T.toFixed(1)}).r; float d=distance(c,cameraPosition); al=step(h,c.y)*step(a.w,uK)*smoothstep(13.,8.,d)*smoothstep(.4,1.4,d); vec3 dv=normalize(vit),cote=normalize(cross(dv,c-cameraPosition)); vec3 w=c+cote*position.x*(.0035+d*.0007)-dv*position.y*(.34+a.w*.22); gl_Position=al<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`, `void main(){ gl_FragColor=vec4((uB0+uB1)*.72+.012,al*.34*(1.-abs(v.x))*smoothstep(0.,.25,v.y)*smoothstep(1.,.6,v.y)); }`));
    this.eclats = new THREE.Mesh(quad(900), mat(`void main(){ v=position.xy; float B=22.,t=uT*2.3+a.z*17.,k=floor(t),f=fract(t); vec2 r=fract(sin(vec2(k*12.9+a.x*311.,k*78.2+a.y*417.))*43758.5); vec2 c=cameraPosition.xz+(r-.5)*B; float h=texture2D(uH,c/${T.toFixed(1)}).r; vec3 p=vec3(c.x,h+.015,c.y); float d=distance(p,cameraPosition); al=(1.-f)*step(a.w,uK)*step(h,cameraPosition.y+2.)*step(-30.,h)*smoothstep(12.,6.,d); vec3 cote=normalize(vec3(cameraPosition.z-p.z,0.,p.x-cameraPosition.x)); float s=.02+f*.05; vec3 w=p+cote*position.x*s+vec3(0.,position.y*s*1.5*(1.2-f),0.); gl_Position=al<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`, `void main(){ float x=abs(v.x),b=smoothstep(.18,.0,abs(v.y-(.15+.75*x*x))); gl_FragColor=vec4((uB0+uB1)*.8+.015,al*.55*b); }`));
    for (const o of [this.gouttes, this.eclats]) { o.frustumCulled = false; o.renderOrder = 5; o.visible = false; scene.add(o); }
  }
  // hauteur du premier obstacle vu du ciel, quelques cases par image
  hauteurs(cam, n) {
    const x0 = Math.floor(cam.x / PAS) - N / 2, z0 = Math.floor(cam.z / PAS) - N / 2; let fait = 0; for (let k = 0; k < N * N && fait < n; k++) { this.i = (this.i + 1) % (N * N); const a = this.i % N, b = (this.i - a) / N, gx = x0 + ((a - x0) % N + N) % N, gz = z0 + ((b - z0) % N + N) % N, id = (gx + 5000) * 10007 + gz; if (this.id[this.i] === id) continue; this.id[this.i] = id; const x = (gx + .5) * PAS, z = (gz + .5) * PAS, r = this.C.rayon(x, 170, z, 0, -1, 0, 240), s = solY(x, z); this.d[this.i] = Math.max(r ? 170 - r.t : -40, s > -50 ? Math.max(s, EAU) : -40); fait++; }
    if (fait) this.tex.needsUpdate = true;
  }
  maj(dt, cam, pluie) { this.uT.value = (this.uT.value + dt) % 3600; this.uK.value = pluie; const on = pluie > .02; this.gouttes.visible = this.eclats.visible = on; if (on || pluie > 0) this.hauteurs(cam.position, 260); }
}
