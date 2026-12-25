// Le verre : vitres de voiture, bouteilles, bocaux. Dessiné à part, il décale l'image qui est derrière lui (réfraction) et garde ses reflets
import * as THREE from 'three';
import { U } from './ciel.js';
const VERT = `attribute float aK; attribute vec2 aT; attribute vec4 aI; varying vec3 vW,vN; varying vec2 vU,vS; flat out float vK; varying float vZ; flat out vec4 vI;
void main(){ vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(instanceMatrix)*normal); vU=uv; vS=aT; vK=aK; vI=aI; vec4 q=viewMatrix*w; vZ=-q.z; gl_Position=projectionMatrix*q; }`;
const DEBUT = ciel => `precision highp float; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; varying vec3 vW,vN; varying vec2 vU,vS; flat in float vK; varying float vZ; flat in vec4 vI; uniform sampler2D tD,uN; uniform vec2 res; ${ciel}
float ha(float x){ return fract(sin(x*127.1)*43758.5453); }
vec3 monde(vec3 r){ vec3 c=cielCol(vec3(r.x,abs(r.y)+.01,r.z)); float to=.16+.20*ha(floor(atan(r.z,r.x)*4.)+3.); return mix(brumeCol(r)*mix(.30,.14,uMe.z),c,smoothstep(to-.05,to+.05,r.y)); }
void main(){ if(gl_FragCoord.z>texelFetch(tD,ivec2(gl_FragCoord.xy),0).r+.000004)discard; vec3 V=normalize(vW-cameraPosition),N=normalize(vN); if(dot(N,V)>0.)N=-N; mat3 M=mat3(viewMatrix); vec3 amb=(uB0*.55+uZ0*.45);`;
const VITRE = `
 float k=floor(vK+.5),se=ha(vI.x*3.7+k*1.31),h=ha(se*91.7+vI.x); vec2 q=vU*vS; float d=min(min(q.x,vS.x-q.x),min(q.y,vS.y-q.y)); vec4 a=texture2D(uN,vW.zy*.6+vW.x*.4),b=texture2D(uN,q*1.3+se*9.),lo=texture2D(uN,q*.5+se*5.,4.),cc=texture2D(uN,vec2(q.x*4.+se,q.y*.35));
 float brule=step(.93,vI.y); float casse=max(step(h,k<.5?.20:.30),brule),fele=step(h,.62)*(1.-casse); float al=0.,bl=0.; vec2 of=vec2(0.); if(d<.016){ o0=vec4(vec3(.018)*amb*2.,1.); o1=vec4(0.,0.,0.,1.); return; }
 if(casse>.5){ vec2 c=q-vS*vec2(.35+.3*se,.45); float an=atan(c.y,c.x)*3.2+se*20.,i=floor(an),f=fract(an); float l=(.03+.17*ha(i+se*7.))*(1.-abs(f*2.-1.-(ha(i*3.1)-.5)))+.008; if(brule>.5)l*=.3; if(d>l)discard; bl=smoothstep(.006,.0,abs(d-l))*.8; of+=normalize(c)*.012; }
 if(fele>.5){ vec2 c=q-vS*vec2(.25+.5*ha(se*3.),.35+.35*ha(se*5.)); float r=length(c),an=atan(c.y,c.x)/6.2832*13.; float L=0.; for(int s=0;s<2;s++){ float i=floor(an)+float(s),jx=ha(mod(i,13.)+se*17.)*.7+.15,di=(an-i-jx)+.18*sin(r*21.+i*3.)*min(r*3.,1.); float w=abs(di)*r*6.2832/13.; float lo=.16+.75*ha(mod(i,13.)*2.3+se); L=max(L,smoothstep(.0030+.0006*vZ,.0,w)*step(r,lo)); } float f=fract(an); float rr=r*(1.+.22*abs(f-.5))/.062+se; L=max(L,smoothstep(.05+.012*vZ,.0,abs(fract(rr)-.5))*step(r,.20)*step(.35,ha(floor(rr)*3.+floor(an)))); L=max(L,smoothstep(.045,.0,r)*.7); bl=max(bl,L*.75); of+=(vec2(ha(floor(an)),ha(floor(an)+5.))-.5)*.016*step(r,.7); }
 vec3 dn=vec3(lo.rg-.5,0.)*.05; of+=(M*(N+dn)).xy*-.004+(lo.rg-.5)*.010;
 // saleté : bas de vitre, coins, coulures, arcs d'essuie-glace
 float sal=.10+.30*smoothstep(.16,.0,d)+.16*smoothstep(.45,.80,cc.g)+.30*smoothstep(.40,.80,b.g*.4+a.g*.3+lo.b*.3); if(k<.5){ float e=min(length((q-vec2(vS.x*.20,-.08))/vec2(1.,1.1)),length((q-vec2(vS.x*.66,-.08))/vec2(1.,1.1))); sal*=mix(.35,1.,smoothstep(.50,.54,e)); }
 sal=clamp(sal,0.,.82); if(casse>.5)sal*=.6; float mo=smoothstep(.62,.74,b.r*.6+a.b*.4+.3*smoothstep(.10,.0,q.y)); vec3 lum=amb*1.15+vec3(1.,.85,.62)*max(dot(N,uSol),0.)*(1.-uMe.w)*(1.-uMe.z)*.65*vI.w; vec3 ds=mix(vec3(.30,.27,.20),vec3(.10,.13,.04),mo)*lum; al=max(sal*.80,mo*.8);
 float co=max(dot(-V,N),0.),F=.045+.955*pow(1.-co,5.); vec3 R=reflect(V,normalize(N+dn)); vec3 re=monde(R)*F*(1.-al*.7); float sp=pow(max(dot(R,uSol),0.),900.)*38.*(1.-uMe.w)*(1.-uMe.z)*vI.w; re+=vec3(1.,.82,.55)*sp*(1.-al);
 vec3 e=vec3(.62,.74,.70)*lum*bl; float A=clamp(al+F*.6*(1.-al)+bl,0.,1.); o0=vec4(ds*al+re+e,A); vec2 sc=of/(1.+vZ*.35); o1=vec4(sc,.65+.35*al,1.); }`;
// bouteilles et bocaux : la forme elle-même tord l'image, le liquide teinte
const FLACON = `
 float k=floor(vK+.5); vec3 n=normalize(M*N); vec4 a=texture2D(uN,vec2(vU.x*2.+vI.x,vU.y*.8)),b=texture2D(uN,vW.xy*5.+vW.z*3.); float co=max(dot(-V,N),0.),F=.05+.95*pow(1.-co,4.); vec3 lum=amb*vI.z+vec3(1.,.85,.62)*max(dot(N,uSol)*.6+.4,0.)*(1.-uMe.w)*(1.-uMe.z)*.6*vI.w; 
 if(k>4.5){ vec3 c=mix(vec3(.32,.31,.29),vec3(.20,.09,.04),smoothstep(.45,.6,a.g))*(.5+.5*abs(n.y)+.4*pow(max(n.z,0.),3.)); o0=vec4(c*lum,1.); o1=vec4(0.,0.,0.,1.); return; }
 vec3 te=k<.5?vec3(.10,.22,.07):k<1.5?vec3(.60,.70,.66):k<2.5?vec3(.42,.20,.06):vec3(.62,.70,.66); float ep=1.-pow(co,.8); float liq=smoothstep(vI.x*.55+.10,vI.x*.55+.09,vU.y)*step(k,1.5);
 float al=k<.5?.62+.3*ep:k<1.5?.10+.55*pow(ep,3.):k<2.5?.55+.35*ep:.08+.5*pow(ep,3.); al=clamp(al+liq*.16,0.,.95); float sal=clamp(.10+.5*smoothstep(.5,.75,a.g)+.45*max(N.y,0.),0.,.7); vec3 ds=vec3(.27,.24,.18)*lum; vec3 c=te*lum*(.55+.9*pow(1.-ep,2.)*0.+.7*pow(max(-n.x*.6+n.y*.2,0.),2.));
 vec3 R=reflect(V,N); vec3 re=monde(R)*F*vI.z*1.1; vec3 hv=normalize(uSol-V); re+=vec3(1.,.84,.6)*pow(max(dot(N,hv),0.),220.)*7.*vI.w*(1.-uMe.w)*(1.-uMe.z); re+=vec3(.9,.95,1.)*smoothstep(.72,.80,-n.x)*smoothstep(.95,.86,-n.x)*.16*vI.z*(1.-uMe.z*.9);
 float A=clamp(al+sal*(1.-al)*.8+F*.5,0.,.97); o0=vec4(mix(c*al,ds*A,sal*.7)+re,A); o1=vec4(-n.xy*(k<1.5&&liq>.5?.075:.045)*(1.-.5*ep)/(1.+vZ*1.4)*1.8,.75,1.); }`;
const TOURS = [ // bouteille de vin, d'alcool, de sirop, verre
  [[0, 0], [.034, 0], [.0375, .006], [.0375, .19], [.034, .215], [.018, .245], [.0145, .265], [.0145, .300], [.0165, .302], [.0165, .312], [.014, .313]],
  [[0, 0], [.036, 0], [.040, .006], [.040, .165], [.034, .190], [.016, .205], [.0145, .235], [.017, .237], [.017, .247], [.014, .248]],
  [[0, 0], [.027, 0], [.030, .005], [.030, .105], [.024, .122], [.013, .130], [.013, .150]],
  [[0, .004], [.028, .004], [.031, .010], [.037, .105], [.0385, .106], [.0365, .107], [.029, .014], [0, .013]],
  [[0, 0], [.040, 0], [.045, .006], [.045, .105], [.040, .118], [.038, .124]]]; // bocal
const BOUCHON = { 1: [[.0185, .228], [.0185, .256], [0, .257]], 2: [[.0165, .132], [.0165, .158], [0, .159]], 4: [[.0425, .116], [.0425, .134], [0, .135]] };
function flacon(k) { const l = [TOURS[k], BOUCHON[k]].filter(Boolean), P = [], N = [], X = [], K = [], I = []; let n = 0; l.forEach((t, j) => { const H = t[t.length - 1][1], g = new THREE.LatheGeometry(t.map(q => new THREE.Vector2(...q)), 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); X.push(g.attributes.uv.getX(i), p.getY(i) / H); K.push(j ? 5 : k > 2 ? 3 : k); } for (const i of g.index.array) I.push(i + n); n += p.count; }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(X, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aT', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(I); return g; }
const al = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
export class Verre {
  constructor(ciel, uN) {
    this.scene = new THREE.Scene(); this.uT = { tD: { value: null }, uN: { value: uN }, res: { value: new THREE.Vector2() } }; const F = (f, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: DEBUT(ciel) + f, uniforms: { ...U, ...this.uT }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, ...o });
    this.mV = F(VITRE); this.mF = F(FLACON, { side: THREE.FrontSide }); this.fl = TOURS.map((_, k) => { const g = flacon(k), n = 60; g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); const m = new THREE.InstancedMesh(g, this.mF, n); m.count = 0; m.frustumCulled = false; this.scene.add(m); return m; }); this.O = new THREE.Object3D(); this.base = [];
  }
  // une pile de vitres, remplie au fur et à mesure par parc.js
  pile(geo, n) { const m = this.vitres(geo, Array.from({ length: n }, () => ({ g: 0, x: 0, z: 0 })), () => { }); m.count = 0; m.visible = false; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.geometry.attributes.aI.setUsage(THREE.DynamicDrawUsage); return m; }
  // les vitres d'un lot de voitures : mêmes places que les carrosseries
  vitres(geo, l, place) { const g = new THREE.BufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); const I = new Float32Array(l.length * 4), m = new THREE.InstancedMesh(g, this.mV, l.length); l.forEach((v, i) => { place(v, i, m); const e = Math.sin((v.x * 12.7 + v.z * 41.3)) * 917.3; I.set([v.g * 9.7, e - Math.floor(e), 1, 1], i * 4); }); g.setAttribute('aI', new THREE.InstancedBufferAttribute(I, 4)); m.computeBoundingSphere(); this.scene.add(m); return m; }
  // quelques flacons sur les tables proches
  tables(l, p) {
    const N = this.fl.map(() => 0), O = this.O, met = (k, x, y, z, s, amb, sol) => { const m = this.fl[k], i = N[k]; if (i >= 60) return; N[k]++; O.position.set(x, y, z); O.rotation.set(0, x * 40, 0); O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.geometry.attributes.aI.setXYZW(i, al(x, z, 5), al(x, z, 6), amb, sol); };
    for (const { o, y, w, d } of l) { if (al(o.x, o.z, 41) < .30) continue; const n = 1 + Math.floor(al(o.x, o.z, 42) * 3), c = Math.cos(o.ry), s = Math.sin(o.ry); let u0 = (al(o.x, o.z, 43) - .5) * w * .5; for (let i = 0; i < n; i++) { const u = u0 + (i - n / 2) * .13, v = (al(o.x, o.z, 44 + i) - .5) * d * .45 + (i % 2) * .05, k = Math.floor(al(o.x, o.z, 50 + i) * 5); met(k, o.x + u * c + v * s, y, o.z - u * s + v * c, 1.05, o.amb < .99 ? .55 : 1, o.amb < .99 ? 0 : 1); } }
    for (const q of this.base) if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) < 26 && Math.abs(q.y - p.y) < 6) met(q.k, q.x, q.y, q.z, q.s || 1, q.amb ?? 1, q.sol ?? 1); this.fl.forEach((m, k) => { m.count = N[k]; m.visible = N[k] > 0; m.instanceMatrix.needsUpdate = m.geometry.attributes.aI.needsUpdate = true; });
  }
  preparer(cam, A, E) { let v = false; for (const m of this.scene.children) if (m.visible && m.count) { v = true; break; } if (!v) return null; this.uT.tD.value = A.depthTexture; this.uT.res.value.set(E.w, E.h); return this.scene; }
}
