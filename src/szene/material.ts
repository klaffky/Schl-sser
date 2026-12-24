import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Quad} from '../daten/umriss';
let saat=7;export const rnd=()=>(saat=(saat*16807)%2147483647)/2147483647;
type Mal=(g:CanvasRenderingContext2D,w:number,h:number)=>void;
export function textur(w:number,h:number,p:Mal,o:{srgb?:boolean;rep?:[number,number]}={}){const c=document.createElement('canvas');c.width=w;c.height=h;p(c.getContext('2d')!,w,h);const t=new T.CanvasTexture(c);if(o.srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep);}return t;}
const std=(c:number,o:T.MeshStandardMaterialParameters={})=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:.3,...o});
const riefen=textur(8,256,(g,w,h)=>{for(let y=0;y<h;y++){const k=120+rnd()*120|0;g.fillStyle=`rgb(${k},${k},${k})`;g.fillRect(0,y,w,1);}},{rep:[1,2]});
const gefraest=textur(512,512,(g,w,h)=>{g.fillStyle='#a8a8a8';g.fillRect(0,0,w,h);for(let i=0;i<4500;i++){const k=120+rnd()*110|0;g.fillStyle=`rgba(${k},${k},${k},.07)`;g.fillRect(rnd()*w-90,rnd()*h,60+rnd()*260,1);}},{rep:[.35,.35]});
// Gebrauchsspuren im Acryl: Fingerabdrücke und feine Kratzer, nur in der Rauheit
const spuren=textur(1024,1024,(g,w,h)=>{g.fillStyle='rgb(0,14,0)';g.fillRect(0,0,w,h);
 for(let i=0;i<4;i++){g.save();g.translate(rnd()*w,rnd()*h);g.rotate(rnd()*3);for(let k=5;k<58;k+=4.6){g.strokeStyle=`rgba(0,105,0,${.5-k*.006})`;g.lineWidth=2;g.beginPath();g.ellipse(0,k*.35,k*.72,k,rnd()*.06,0,7);g.stroke();}g.restore();}
 for(let i=0;i<90;i++){g.strokeStyle=`rgba(0,${110+rnd()*110|0},0,${.15+rnd()*.4})`;g.lineWidth=.6+rnd()*.7;g.beginPath();const x=rnd()*w,y=rnd()*h,l=20+rnd()*170,a=rnd()*6.3;g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}},{rep:[1,1]});
const spurenWelt=spuren.clone();spurenWelt.repeat.set(.11,.11);
const raendel=textur(64,64,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);g.strokeStyle='#222';g.lineWidth=6;for(const o of[-64,-32,0,32,64])for(const d of[1,-1]){g.beginPath();g.moveTo(o,d>0?0:64);g.lineTo(o+64,d>0?64:0);g.stroke();}},{rep:[6,6]});
const leder=textur(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<13000;i++){const k=rnd()*255|0;g.fillStyle=`rgba(${k},${k},${k},.16)`;g.beginPath();g.arc(rnd()*w,rnd()*h,1+rnd()*2.6,0,7);g.fill();}},{rep:[.3,.3]});
export const messingDreh=(c=0xd6a24a)=>std(c,{roughness:.5,roughnessMap:riefen,bumpMap:riefen,bumpScale:.7});
export const M={
 messing:messingDreh(),gefraest:std(0xd0a452,{roughness:.5,roughnessMap:gefraest,bumpMap:gefraest,bumpScale:.12,side:T.DoubleSide}),
 bohrung:std(0x6e4b1c,{roughness:.4,side:T.DoubleSide}),stahl:std(0xe6eaf0,{roughness:.34}),klinge:std(0xe6eaf0,{roughness:.32}),chrom:std(0xf0f3f7,{roughness:.1}),
 bruen:std(0x2a3346,{roughness:.36,metalness:.95}),nickel:std(0xb9bfc4,{roughness:.42,roughnessMap:gefraest}),
 griff:new T.MeshStandardMaterial({color:0x1b1f24,roughness:.5,metalness:.1,bumpMap:raendel,bumpScale:2}),
 leder:new T.MeshStandardMaterial({color:0x4a2f1f,roughness:.6,metalness:0,bumpMap:leder,bumpScale:2}),lederDunkel:new T.MeshStandardMaterial({color:0x301d12,roughness:.58,metalness:0,bumpMap:leder,bumpScale:2}),
 faden:new T.MeshStandardMaterial({color:0xd8b778,roughness:.8})
};
/** Gehäuse: Acryl mit echter Lichtbrechung, eine sparsame Variante ohne, und blickdicht. */
export function gehaeuse(weltUV:boolean,messing=false){
 const map=weltUV?spurenWelt:spuren;
 return{klar:new T.MeshPhysicalMaterial({color:0xffffff,transmission:1,ior:1.49,thickness:1.1,roughness:1,roughnessMap:map,metalness:0,attenuationColor:new T.Color(0xd9f1ee),attenuationDistance:16,envMapIntensity:1.15,dispersion:.6}),
  sparsam:new T.MeshPhysicalMaterial({color:0xdfeeee,transparent:true,opacity:.1,roughness:.5,roughnessMap:map,metalness:0,envMapIntensity:2.2,depthWrite:false}),
  dicht:messing?std(0xd6ab55,{roughness:.36}):std(0x8d979d,{roughness:.5,roughnessMap:gefraest,bumpMap:gefraest,bumpScale:.12})};
}
export type Gehaeuse=ReturnType<typeof gehaeuse>;
/** Bohrungswände: nur streifend getroffene Ränder leuchten. */
export const rand=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(0xdff2ff)}},vertexShader:'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,e;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),3.);gl_FragColor=vec4(c*(.012+f*.5),1.);}'});

export function netz(p:T.Object3D,g:T.BufferGeometry,m:T.Material,schatten=true){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=schatten;p.add(o);return o;}
export function kasten(p:T.Object3D,x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,m:T.Material,r=.04){const o=netz(p,new RoundedBoxGeometry(x1-x0,y1-y0,z1-z0,3,Math.min(r,(x1-x0)/2.1,(y1-y0)/2.1,(z1-z0)/2.1)),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return o;}
export const dreh=(p:T.Object3D,pts:number[][],m:T.Material,s=48)=>netz(p,new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),s),m);
/** Drehteil mit Achse entlang x, beginnend bei x0 */
export function drehX(p:T.Object3D,pts:number[][],m:T.Material,x0:number,y:number,s=64){const o=dreh(p,pts,m,s);o.rotation.z=-Math.PI/2;o.position.set(x0,y,0);return o;}
export const strang=(s:T.Shape,d:number,fase=0)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:fase>0,bevelSize:fase,bevelThickness:fase,bevelSegments:3,curveSegments:48});
export function blech(p:T.Object3D,q:Quad[],z:number,m:T.Material){const s=new T.Shape();q.forEach((a,i)=>i?s.lineTo(a[0],a[1]):s.moveTo(a[0],a[1]));[...q].reverse().forEach(a=>s.lineTo(a[2],a[3]));const o=netz(p,new T.ExtrudeGeometry(s,{depth:z*2-.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),m);o.position.z=-z;return o;}

/** Druckfeder, deren Draht beim Stauchen rund bleibt. */
export class Feder{
 readonly netz:T.Mesh;private p:Float32Array;private nor:Float32Array;private len=0;private g=new T.BufferGeometry();
 constructor(eltern:T.Object3D,private R:number,private r:number,private w:number,private seg=w*20){
  const S=7,n=(seg+1)*S,ix:number[]=[];this.p=new Float32Array(n*3);this.nor=new Float32Array(n*3);
  for(let i=0;i<=seg;i++){const a=i/seg*w*2*Math.PI;for(let j=0;j<S;j++){const f=j/S*2*Math.PI,k=(i*S+j)*3;this.nor[k]=Math.cos(a)*Math.cos(f);this.nor[k+1]=Math.sin(f);this.nor[k+2]=Math.sin(a)*Math.cos(f);if(i<seg){const b=i*S+j,c=i*S+(j+1)%S;ix.push(b,c,b+S,c,c+S,b+S);}}}
  this.g.setAttribute('position',new T.BufferAttribute(this.p,3));this.g.setAttribute('normal',new T.BufferAttribute(this.nor,3));this.g.setIndex(ix);
  this.netz=netz(eltern,this.g,federM);this.netz.frustumCulled=false;}
 setze(y:number,len:number){this.netz.position.y=y;if(Math.abs(len-this.len)<1e-3)return;this.len=len;const{R,r,w,seg,nor,p}=this,e=r*2.1,S=7;
  for(let i=0;i<=seg;i++){const u=i/seg*w,a=u*2*Math.PI,cy=r+(u<1?u*e:u>w-1?len-2*r-(w-u)*e:e+(u-1)/(w-2)*(len-2*r-2*e));for(let j=0;j<S;j++){const k=(i*S+j)*3;p[k]=Math.cos(a)*R+nor[k]*r;p[k+1]=cy+nor[k+1]*r;p[k+2]=Math.sin(a)*R+nor[k+2]*r;}}
  this.g.attributes.position.needsUpdate=true;}
}
const federM=std(0xe3e8f0,{roughness:.22,side:T.DoubleSide});

/** Studio: große Leuchtflächen, die sich in Metall und Acryl spiegeln. */
export function umgebung(r:T.WebGLRenderer){
 const env=new T.Scene(),l=(x:number,y:number,z:number,sx:number,sy:number,c:number,p:number)=>{const m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide});m.color.multiplyScalar(p);const o=new T.Mesh(new T.PlaneGeometry(sx,sy),m);o.position.set(x,y,z);o.lookAt(0,0,0);env.add(o);};
 env.add(new T.Mesh(new T.SphereGeometry(30,24,16),new T.MeshBasicMaterial({color:0x1a2026,side:T.BackSide})));
 l(0,14,3,14,3,0xffffff,5);l(-13,0,4,2,18,0xd8ecff,4.5);l(13,0,3,1.2,18,0xffffff,4.5);l(2,0,-14,7,16,0xcfe3ea,.8);l(-5,4,15,8,7,0xf6efe4,1.05);l(5,-3,16,6,5,0xffe2b4,.8);
 const pm=new T.PMREMGenerator(r),t=pm.fromScene(env,.015).texture;pm.dispose();return t;
}
