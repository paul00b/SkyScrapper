// Les feux : la flamme, les étincelles, la fumée, et la colonne qu'on voit de loin pour rentrer. Tout bouge dans la carte graphique
import * as THREE from 'three';
import { U } from './ciel.js';

// un feu : combien de morceaux de chaque sorte
const SORTES = [[0, 12], [1, 14], [2, 8], [3, 34], [4, 1]]; // flamme, étincelle, fumée proche, colonne, lueur
export class Feux {
  // teinte : la couleur de la fumée, et combien elle prend
  constructor(scene, Sc, teinte = [0, 0, 0, 0]) {
    this.scene = scene; this.mesh = null; const uN = { value: Sc.uN }, base = { ...U, uT: Sc.uT, uN, uVent: { value: new THREE.Vector2(.9, .45) }, uTe: { value: new THREE.Vector4(...teinte) } };
    const vs = `attribute vec4 aO; attribute vec3 aK; uniform float uT; uniform vec2 uVent; uniform vec4 uMe; varying vec2 vU; varying float vS,vA,vV,vG; varying vec3 vP;
      float h(float n){ return fract(sin(n)*43758.5453); }
      void main(){ float s=aK.x,g=aK.y*91.7+aO.w*13.1,t,ta,tr=0.; vec3 p=aO.xyz; vec2 d=vec2(h(g)-.5,h(g+3.)-.5); vS=s; vU=uv; vG=h(g+7.);
       if(s<.5){ float v=1.15+.7*h(g+1.); t=fract(uT*v+h(g)); float r=.17*(1.-t*.55); p+=vec3(d.x*r*2.,.12+t*(.62+.42*h(g+5.)),d.y*r*2.)+vec3(sin(uT*7.+g),0.,cos(uT*6.+g))*.035*t; ta=mix(.40,.13,t)*(.8+.4*h(g+2.)); vA=smoothstep(0.,.14,t)*(1.-smoothstep(.62,1.,t)); }
       else if(s<1.5){ t=fract(uT*(.42+.3*h(g+1.))+h(g)); float q=t*(1.6+2.4*h(g+4.)); p+=vec3(d.x*.3+sin(uT*2.1+g)*.22*t+uVent.x*t*t*.9,.35+q,d.y*.3+cos(uT*1.7+g)*.22*t+uVent.y*t*t*.9); ta=.030*(1.-.5*t); vA=(1.-smoothstep(.55,1.,t))*step(.25,h(floor(uT*(.42+.3*h(g+1.))+h(g))+g)); }
       else if(s<2.5){ t=fract(uT*.16+aK.y); p+=vec3(d.x*.4+uVent.x*t*1.6,.9+t*4.6,d.y*.4+uVent.y*t*1.6); ta=mix(.45,1.7,t); tr=g+uT*.3*(vG-.5); vA=smoothstep(0.,.2,t)*(1.-smoothstep(.35,1.,t))*.20; }
       else if(s<3.5){ t=fract(uT*.0125+aK.y); float H=4.+t*66.; p+=vec3(uVent.x*(H*.10+t*t*17.)+d.x*(1.+t*5.),H,uVent.y*(H*.10+t*t*17.)+d.y*(1.+t*5.)); p.x+=sin(H*.13+uT*.10)*1.1*t; ta=mix(1.5,12.,pow(t,.75)); tr=g+uT*.05*(vG-.5); vA=smoothstep(0.,.06,t)*(1.-smoothstep(.55,1.,t))*.80; }
       else { t=0.; p.y+=.55; ta=2.4+uMe.z*3.2; vA=(.10+.32*uMe.z)*(.92+.08*sin(uT*9.+g)*sin(uT*13.7)); }
       if(s<2.5||s>3.5){ p=aO.xyz+(p-aO.xyz)*aK.z; ta*=aK.z; } vV=t; vP=p; vec4 v=viewMatrix*vec4(p,1.); float D=-v.z; if(s<1.5||s>1.5&&s<2.5) vA*=1.-smoothstep(70.,120.,D); if(s>2.5&&s<3.5){ vA*=smoothstep(9.,26.,D); ta*=1.+D*.0012; } vec2 c=position.xy; if(s<.5) c.y=(c.y+.18)*1.75; if(s>.5&&s<1.5) c.y*=2.2; if(tr!=0.){ float a=sin(tr),b=cos(tr); c=mat2(b,-a,a,b)*c; } v.xy+=c*ta; if(s>3.5) v.z+=.5; gl_Position=projectionMatrix*v; if(vA<.004) gl_Position=vec4(2.,2.,2.,1.); }`;
    const fs = `uniform sampler2D uN; uniform vec4 uTe; uniform float uT; uniform vec3 uB0,uB1,uBS; uniform vec4 uMe; varying vec2 vU; varying float vS,vA,vV,vG; varying vec3 vP; varying float vX;
      void main(){ vec2 u=vU-.5; float r=length(u)*2.; vec3 c; float a;
       if(vS<.5){ vec2 q=vU; float n=texture2D(uN,vec2(q.x*.35+vG,q.y*.30-uT*.55+vG*3.)).g*.6+texture2D(uN,vec2(q.x*.8+vG*2.,q.y*.6-uT*.9)).b*.4; float la=mix(.92,.10,smoothstep(.10,1.,q.y)); float f=1.-smoothstep(la*.25,la,abs(u.x)*2.+(n-.5)*.85); f*=smoothstep(0.,.10,q.y)*(1.-smoothstep(.62,1.,q.y+(n-.5)*.5)); float ch=clamp(f*(1.15-vV)*(1.2-q.y*.6),0.,1.); c=mix(vec3(1.9,.30,.03),vec3(4.6,1.75,.34),smoothstep(.12,.50,ch)); c=mix(c,vec3(7.5,4.6,1.9),smoothstep(.52,.95,ch)); a=f*vA; gl_FragColor=vec4(c*a,a*.12); return; }
       if(vS<1.5){ a=smoothstep(1.,.2,r)*vA; gl_FragColor=vec4(vec3(9.,3.2,.6)*(1.1-vV*.7)*a,0.); return; }
       if(vS>3.5){ a=pow(max(0.,1.-r),2.2)*vA*smoothstep(-.09,.16,u.y); gl_FragColor=vec4(vec3(1.5,.62,.16)*a,0.); return; }
       float n=texture2D(uN,u*.42+vG*5.+uT*.006).r*.62+texture2D(uN,u*1.1+vG*2.-uT*.01).g*.38; a=smoothstep(1.,.15,r+(n-.5)*1.1)*vA*(.55+.9*n);
       vec3 ci=mix(uB0,uB1,.5); float jo=1.-uMe.z*.0; if(vS<2.5){ c=ci*.62+vec3(.9,.36,.10)*(1.-vV)*.35; } else { c=mix(vec3(dot(ci,vec3(.33)))*vec3(1.02,1.04,1.10),ci,.30)*mix(.50,1.1,uMe.z)+uBS*.05; c+=vec3(1.5,.56,.14)*exp(-vV*13.)*(.10+.9*uMe.z); a*=1.-.35*uMe.x; c=mix(c,uTe.rgb*(.10+1.25*dot(ci,vec3(.33))),uTe.a); }
       gl_FragColor=vec4(c*a,a); }`;
    this.m = new THREE.ShaderMaterial({ uniforms: base, vertexShader: vs, fragmentShader: fs.replace(' varying float vX;', ''), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false });
  }
  // la flamme de la torche suit la main
  suivre(p) { const a = this.mesh?.geometry.attributes.aO; if (!a) return; for (let i = 0; i < a.count; i++) a.setXYZ(i, p.x, p.y, p.z); a.needsUpdate = true; }
  // l : [x, y, z, colonne ?, taille ?]
  poser(l) {
    this.l = l;    if (this.mesh) { this.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } if (!l.length) return; const O = [], K = []; l.forEach(([x, y, z, loin = 1, ta = 1], f) => { for (const [s, n] of SORTES) if (s !== 3 || loin) for (let i = 0; i < n; i++) { O.push(x, y, z, f); K.push(s, (i + .37) / n, ta); } });
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(O), 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K), 3)); g.instanceCount = O.length / 4; const m = this.mesh = new THREE.Mesh(g, this.m); m.frustumCulled = false; m.renderOrder = 5; this.scene.add(m);
  }
}
