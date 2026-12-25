import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {Schloss} from '../mechanik/schloss';
import {YB} from '../mechanik/schloss';
import {stiftUmriss} from '../daten/stiftform';
import {pinX,reihe,ZR,SCHLITZ_B,DECKE,BODEN} from '../daten/mulde';
import {M,rand,gehaeuse,netz,kasten,dreh,drehX,strang,messingDreh,Feder,type Gehaeuse} from './material';
export const AXIS=-1.5,XA=-3.4,XF=-3.56,DRV=1.2,CAP=2.6,BR=.31,CUT=.42,RP=1.48,PLATTE_KONTAKT=-1.15;
export type Sicht='klar'|'roentgen'|'dicht';
/** Kleine Drehungen vor dem Öffnen sind im 3D-Bild dreifach gezeigt, sonst wären 2 bis 4 Grad kaum zu sehen. */
const KERN_UEBER=3;
const zu=(v:number,t:number,s:number)=>v<t?Math.min(t,v+s):Math.max(t,v-s),k01=(v:number)=>Math.min(1,Math.max(0,v)),R=.255,H=DRV-.02;
export interface Zeig{hilfe:boolean;farbig:boolean;fuehlt:number;zeit:number}
interface Element{setze(p:Schloss['stifte'][number],s:Schloss,i:number,z:Zeig):void;mats:T.MeshStandardMaterial[]}
/** Ein Schloss in eigenen Koordinaten: x = Kanaltiefe, y = Hubrichtung. Im Raum hängt es um 90° gedreht. */
export class Schloss3D{
 readonly wurzel=new T.Group();readonly kern=new T.Group();readonly innen=new T.Group();
 get nummerY(){return{vorhang:3,rund:3.72,profil:3.32,mulde:3.32,platte:AXIS+2.7,doppelplatte:AXIS+2.7,alltag:3}[this.s.art.id];}
 readonly n:number;readonly xb:number;rahmen={x0:XA,x1:5.7,y0:-3.6,y1:3.3};ganz={x0:XA,x1:11.5,y0:-6.1,y1:3.3};
 private el:Element[]=[];private huellen:{o:T.Mesh;g:Gehaeuse}[]=[];private kernM:T.MeshStandardMaterial[]=[];private raender:T.Object3D[]=[];private nurKlar:T.Object3D[]=[];
 private linie=new T.Group();private oeffne:(t:number)=>void=()=>{};private winkel=0;ruck=0;rest=new T.Group();
 private readonly ms:number;private readonly cap:number;private gm=M.gefraest.clone();private bm=M.bohrung.clone();
 constructor(readonly s:Schloss){
  this.n=s.n;this.xb=pinX(this.n-1,s.art)+1.1;this.ms=s.art.masstab??1;this.cap=s.art.zweireihig?3.9:CAP;this.kern.position.y=AXIS;this.innen.position.y=-AXIS;this.kern.add(this.innen);this.wurzel.add(this.kern,this.linie);this.kernM=[this.gm,this.bm];
  const pl=s.art.familie==='platte';
  if(pl)this.kernPlatte();else if(s.art.zweireihig)this.kernMulde();else this.kernStift();
  ({vorhang:()=>this.vorhang(),rund:()=>this.rund(),profil:()=>this.profil(),mulde:()=>this.profil(),platte:()=>this.hebel(),doppelplatte:()=>this.hebel(),alltag:()=>this.vorhang()})[s.art.id]();
  for(let i=0;i<this.n;i++)this.el.push(pl?this.platte(i):this.stift(i));
  const lm=new T.MeshBasicMaterial({color:0xffc45e,toneMapped:false});lm.color.multiplyScalar(1.4);const lg=new T.BoxGeometry(.11,.02,.012);
  for(const y of pl?[-.01,2*AXIS+.01]:[0])for(let x=XA+.1;x<this.xb-.1;x+=.2){const o=netz(this.linie,lg,lm,false);o.position.set(x,y,s.art.zweireihig?.52:.36);}
  this.schluesselrest(pl);
 }
 private huelle(g:T.BufferGeometry,welt=false){const m=gehaeuse(welt,!!this.s.art.blickdicht),o=netz(this.wurzel,g,m.klar,false);this.huellen.push({o,g:m});return o;}
 private rohr(r:number,x0:number,x1:number,y:number){const t=netz(this.wurzel,new T.CylinderGeometry(r,r,x1-x0,48,1,true),rand,false);t.rotation.z=Math.PI/2;t.position.set((x0+x1)/2,y,0);this.raender.push(t);for(const x of[x0,x1]){const c=netz(this.wurzel,new T.TorusGeometry(r,.013,6,48),rand,false);c.rotation.y=Math.PI/2;c.position.set(x,y,0);this.raender.push(c);}}
 private kammern(){const r=BR*this.ms,h=this.cap*this.ms;for(let i=0;i<this.n;i++){const x=pinX(i,this.s.art),z=reihe(i,this.s.art)*ZR,t=netz(this.wurzel,new T.CylinderGeometry(r,r,h,32,1,true),rand,false);t.position.set(x,h/2,z);this.raender.push(t);for(const y of[.02,h]){const c=netz(this.wurzel,new T.TorusGeometry(r,.012,6,32),rand,false);c.rotation.x=Math.PI/2;c.position.set(x,y,z);this.raender.push(c);}}}
 // ---- Kerne
 private abschnitt(cut=CUT){const a=Math.acos(cut/RP),q=new T.Shape();q.moveTo(cut,AXIS-RP*Math.sin(a));q.absarc(0,AXIS,RP,-a,a,false);q.closePath();const p=netz(this.innen,strang(q,this.xb-XF),this.gm);p.rotation.y=Math.PI/2;p.position.x=XF;
  drehX(this.innen,[[1.1,0],[RP,0],[RP+.12,.03],[RP+.12,.1],[RP,.13]],M.messing,XF-.02,AXIS);}
 private kernStift(){const xb=this.xb,s=new T.Shape();s.moveTo(XF,0);for(let i=0;i<this.n;i++){const x=pinX(i,this.s.art);s.lineTo(x-BR,0);s.absarc(x,0,BR,Math.PI,0,true);}s.lineTo(xb,0);s.lineTo(xb,CUT);s.lineTo(XF,CUT);s.closePath();
  const o=netz(this.innen,strang(s,1.23),this.gm);o.rotation.x=-Math.PI/2;o.position.y=-1.25;
  const bg=new T.CylinderGeometry(BR-.004,BR-.004,1.22,32,1,true,Math.PI/2,Math.PI);for(let i=0;i<this.n;i++){const b=netz(this.innen,bg,this.bm,false);b.receiveShadow=true;b.position.set(pinX(i,this.s.art),-.635,0);}
  kasten(this.innen,XF,xb,-2.96,-2.55,-CUT,0,this.gm,.01);kasten(this.innen,xb-.55,xb,-2.55,-1.25,-CUT,0,this.gm,.01);this.abschnitt();
  for(const y of this.s.art.id==='alltag'?[-1.6,-1.84,-2.08,-2.32]:[-1.72,-2.12])kasten(this.innen,XF,xb-.55,y-.05,y+.05,-CUT,-CUT+.12,this.gm,.02);}
 /** Stufenschnitt: Jede Reihe ist genau durch ihre Bohrungen geschnitten, die hintere sieht man in den Lücken der vorderen. */
 private kernMulde(){const xb=this.xb,A=this.s.art,b=BR*this.ms,a=A.abstand!/2,B=SCHLITZ_B,s=new T.Shape();s.moveTo(XF,0);s.lineTo(pinX(0,A)-a,0);
  for(let i=0;i<this.n;i++){const x=pinX(i,A),f=-reihe(i,A)*ZR;s.lineTo(x-a,f);s.lineTo(x-b,f);s.absarc(x,f,b,Math.PI,0,true);s.lineTo(x+a,f);}s.lineTo(pinX(this.n-1,A)+a,0);s.lineTo(xb,0);s.lineTo(xb,B);s.lineTo(XF,B);s.closePath();
  const o=netz(this.innen,strang(s,-.02-DECKE),this.gm);o.rotation.x=-Math.PI/2;o.position.y=DECKE;
  const bg=new T.CylinderGeometry(b-.004,b-.004,-.03-DECKE,32,1,true,Math.PI/2,Math.PI);for(let i=0;i<this.n;i++){const h=netz(this.innen,bg,this.bm,false);h.receiveShadow=true;h.position.set(pinX(i,A),(DECKE-.02)/2,reihe(i,A)*ZR);}
  kasten(this.innen,XF,xb,-2.9,BODEN,-B,0,this.gm,.01);kasten(this.innen,xb-.55,xb,BODEN,DECKE,-B,0,this.gm,.01);this.abschnitt(B);
  // Stirnseite mit dem Querschlitz
  const q=new T.Shape(),l=new T.Path();q.absarc(0,AXIS,1.14,0,Math.PI*2,false);l.moveTo(-B,BODEN);l.lineTo(B,BODEN);l.lineTo(B,DECKE);l.lineTo(-B,DECKE);l.closePath();q.holes.push(l);const p=netz(this.innen,strang(q,.12),M.nickel);p.rotation.y=Math.PI/2;p.position.x=XF-.1;}
 private kernPlatte(){this.abschnitt();const g:[number,number][]=[[XF,pinX(0,this.s.art)-.17]];for(let i=0;i<this.n;i++)g.push([pinX(i,this.s.art)+.17,i<this.n-1?pinX(i+1,this.s.art)-.17:this.xb]);
  for(const[a,b]of g)for(const u of[0,1]){const f=(y:number)=>u?2*AXIS-y:y;kasten(this.innen,a,b,Math.min(f(-.06),f(-.95)),Math.max(f(-.06),f(-.95)),-CUT,-.02,this.gm,.015);}
  kasten(this.innen,this.xb-.5,this.xb,-2.1,-.9,-CUT,-.02,this.gm,.015);}
 // ---- Gehäuse
 private vorhang(){
  // D: Versatz gegenüber dem Maß mit 7 Stiften, damit derselbe Bügel auch auf den kürzeren Körper passt
  const D=this.xb-3.5,X2=5.7+D,TOP=3.3,BOT=-6.1,w=this.wurzel,b=this.huelle(new RoundedBoxGeometry(X2-XA,TOP-BOT,3.6,5,.16));b.position.set((XA+X2)/2,(TOP+BOT)/2,0);
  this.rohr(1.54,XA,3.7+D,AXIS);this.rohr(.6,-2.95,X2,-5.1);this.rohr(.6,3.55+D,X2,2.1);this.kammern();
  drehX(this.innen,[[0,0],[1.1,0],[1.13,.03],[1.13,.18],[1.1,.2],[.55,.32],[.5,.36],[.5,1.02],[.45,1.08],[0,1.08]],M.messing,this.xb,AXIS);kasten(this.innen,this.xb+.55,this.xb+1.05,AXIS-.95,AXIS+.95,-.3,.3,M.messing,.06);
  const rA=new T.Group(),rB=new T.Group();w.add(rA,rB);for(const[g,y0,y1]of[[rA,-.45,1.35],[rB,-4.35,-2.55]]as[T.Group,number,number][])kasten(g,4.02+D,4.72+D,y0,y1,-.42,.42,M.gefraest,.06);kasten(rA,4.14+D,4.6+D,1.3,1.74,-.3,.3,M.gefraest,.05);kasten(rB,4.14+D,4.6+D,-4.74,-4.3,-.3,.3,M.gefraest,.05);
  const bu=new T.Group(),B=7.2+D,fuss=Math.max(-1.05+D,-1.4),fl=fuss+1.1+2.9-1.15;bu.position.y=-5.1;w.add(bu);for(const[x0,y]of[[3.75+D,7.2],[fuss,0]]){const X=B-x0,n=4.05+D-x0;drehX(bu,[[0,0],[.42,0],[.5,.05],[.52,.12],[.52,n-.02],[.34,n+.08],[.34,n+.6],[.52,n+.68],[.52,X]],M.chrom,x0,y,48);}
  const a=netz(bu,new T.TorusGeometry(3.6,.52,24,72,Math.PI),M.chrom);a.rotation.z=-Math.PI/2;a.position.set(B,3.6,0);
  const f=new Feder(w,.42,.05,8,130);f.netz.rotation.z=-Math.PI/2;f.netz.position.set(-2.9,-5.1,0);f.setze(-5.1,fl);this.nurKlar.push(f.netz,rA,rB);
  this.rahmen={x0:XA,x1:X2,y0:-3.6,y1:3.3};this.ganz={x0:XA,x1:B+4.3,y0:-6.1,y1:3.3};
  this.oeffne=t=>{const tr=k01((t-.5)/.9),e=k01((t-1.55)/.3),pp=1-(1-e)**3;rA.position.y=-.42*tr;rB.position.y=.42*tr;bu.position.x=2.3*pp;bu.rotation.x=-.7*k01((t-1.9)/.8);f.setze(-5.1,fl+2.3*pp);f.netz.position.x=-2.9;};
 }
 private rund(){
  const xe=this.xb+.35,L=xe-XA,r=3.35,b=this.huelle(new T.LatheGeometry([[0,0],[r-.12,0],[r-.03,.035],[r,.12],[r,L-.12],[r-.03,L-.035],[r-.12,L],[0,L]].map(q=>new T.Vector2(q[0],q[1])),96));b.rotation.z=-Math.PI/2;b.position.set(XA,0,0);
  this.rohr(1.54,XA,xe,AXIS);this.kammern();for(const y of[1.2])for(const z of[-2.1,2.1]){const t=netz(this.wurzel,new T.CylinderGeometry(.3,.3,1.6,28,1,true),rand,false);t.rotation.z=Math.PI/2;t.position.set(xe-.8,y,z);this.raender.push(t);}
  drehX(this.wurzel,[[r+.02,.0],[r+.26,.02],[r+.32,.09],[r+.32,.3],[r+.24,.38],[r+.02,.38]],M.chrom,XA-.05,0,96);
  drehX(this.innen,[[0,0],[1.2,0],[1.24,.04],[1.24,.22],[1.2,.26],[0,.26]],M.messing,xe+.02,AXIS);for(const y of[-.72,.72]){const k=drehX(this.innen,[[0,0],[.2,0],[.2,.1],[.13,.15],[0,.15]],M.stahl,xe+.28,AXIS+y,20);k.position.z=.0;}
  // lange flache Zunge mit Sollbruchkerben
  const zl=5.6,z0=xe+.2,s=new T.Shape();s.moveTo(0,-.42);for(let i=1;i<9;i++){const x=i*zl/9;s.lineTo(x-.05,-.42);s.lineTo(x,-.36);s.lineTo(x+.05,-.42);}s.lineTo(zl-.2,-.42);s.lineTo(zl,-.25);s.lineTo(zl,.25);s.lineTo(zl-.2,.42);for(let i=8;i>0;i--){const x=i*zl/9;s.lineTo(x+.05,.42);s.lineTo(x,.36);s.lineTo(x-.05,.42);}s.lineTo(0,.42);s.closePath();
  const z=netz(this.innen,strang(s,.1,.015),M.stahl);z.position.set(z0,AXIS,-.05);
  this.rahmen={x0:XA-.1,x1:xe+3.2,y0:-3.6,y1:4.05};this.ganz={x0:XA-.1,x1:z0+zl,y0:-3.7,y1:3.7};
 }
 private birne(r:number,b:number,o:number){const s=new T.Shape(),a=Math.asin(b/r),y=AXIS+r*Math.cos(a);s.moveTo(b,y);s.lineTo(b,o-.2);s.absarc(b-.2,o-.2,.2,0,Math.PI/2,false);s.lineTo(-b+.2,o);s.absarc(-b+.2,o-.2,.2,Math.PI/2,Math.PI,false);s.lineTo(-b,y);s.absarc(0,AXIS,r,Math.PI/2+a,Math.PI*2.5-a,false);return s;}
 private profil(){
  const xe=this.xb+.1,f=(x0:number,x1:number,m?:T.Material)=>{const g=strang(this.birne(1.95,.78,2.95),x1-x0-.12,.06),o=m?netz(this.wurzel,g,m):this.huelle(g,true);o.rotation.y=Math.PI/2;o.position.x=x0+.06;return o;};
  f(XA,xe);this.rohr(1.54,XA,xe,AXIS);this.kammern();f(xe+1.05,xe+4.9,M.nickel);
  // Schließbart zwischen den Hälften
  const s=new T.Shape();s.absarc(0,AXIS,1.9,-.33-Math.PI/2+.66,-.33-Math.PI/2+Math.PI*2,false);s.lineTo(-.6,AXIS-3);s.lineTo(.6,AXIS-3);s.closePath();const b=netz(this.innen,strang(s,.7,.04),M.bruen);b.rotation.y=Math.PI/2;b.position.x=xe+.17;
  drehX(this.innen,[[0,0],[.7,0],[.7,.3],[0,.3]],M.stahl,xe-.1,AXIS);
  this.rahmen={x0:XA,x1:xe+2,y0:-3.6,y1:3.65};this.ganz={x0:XA,x1:xe+4.9,y0:-4.6,y1:3.1};
 }
 private hebel(){
  const xe=this.xb+.25,L=xe-XA,r=2.32,p:number[][]=[[0,0],[r-.1,0],[r,.08],[r,.5]];p.push([r,L-.62],[r-.07,L-.58],[r-.07,L-.52],[r,L-.46],[r,L-.4],[r-.07,L-.34],[r-.07,L-.28],[r,L-.22],[r-.1,L-.02],[r-.16,L],[0,L]);
  const b=this.huelle(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),80));b.rotation.z=-Math.PI/2;b.position.set(XA,AXIS,0);this.rohr(1.54,XA,xe,AXIS);
  drehX(this.wurzel,[[r+.02,0],[r+.42,.02],[r+.5,.1],[r+.5,.3],[r+.4,.4],[r+.02,.4]],M.chrom,XA-.12,AXIS,80);
  drehX(this.innen,[[0,0],[.75,0],[.75,.5],[0,.5]],M.nickel,xe,AXIS);
  const s=new T.Shape();s.absarc(0,0,.95,-Math.PI/2,Math.PI/2,true);s.lineTo(3.7,.55);s.absarc(3.7,0,.55,Math.PI/2,-Math.PI/2,true);s.closePath();
  const h=netz(this.innen,strang(s,.16,.03),M.nickel);h.rotation.set(0,Math.PI/2,0);h.rotation.order='XYZ';const hg=new T.Group();hg.position.set(xe+.35,AXIS,0);hg.rotation.x=Math.PI/2;this.innen.add(hg);hg.add(h);h.position.set(0,0,0);
  const mu=drehX(this.innen,[[0,0],[.62,0],[.66,.05],[.66,.32],[.6,.38],[.3,.38],[.3,.6],[0,.6]],M.stahl,xe+.55,AXIS,6);mu.castShadow=true;
  this.rahmen={x0:XA-.15,x1:xe+1.4,y0:AXIS-2.9,y1:AXIS+3.1};this.ganz={x0:XA-.2,x1:xe+1.5,y0:AXIS-4.4,y1:AXIS+4.4};
 }
 // ---- Bewegte Teile
 private stift(i:number):Element{
  const p0=this.s.stifte[i],kg=new T.Group(),lage=(e:T.Object3D)=>{const g=new T.Group();g.position.set(pinX(i,this.s.art),0,reihe(i,this.s.art)*ZR);g.scale.setScalar(this.ms);e.add(g);return g;},oben=lage(this.wurzel);lage(this.innen).add(kg);const km=messingDreh(0xc98a35),dm=messingDreh(0xe2b65c),L=p0.L;
  dreh(kg,[[0,0],[.06,.006],[.1,.025],[.17,.085],[.225,.15],[R-.006,.18],[R,.21],[R,L-.05],[R-.012,L-.025],[R-.05,L],[0,L]],km,40);
  const d=dreh(oben,stiftUmriss(p0.art),dm,40),f=new Feder(oben,.19,.03,this.cap>CAP?13:9);this.nurKlar.push(d,f.netz);
  return{mats:[km,dm],setze:(p,s,_,z)=>{kg.position.y=YB+p.hub;let db=p.set?Math.max(.03,p.hub-p.d):p.locker?Math.max(-.05,p.hub-p.d):p.hub-p.d;if(s.offen)db=.03;
   const quer=s.bindet===i&&s.zone==='richtig'&&!s.offen&&(z.hilfe||z.fuehlt===i),j=quer&&z.fuehlt===i?Math.sin(z.zeit*60)*.01:0;d.position.set((quer?.035:0)+j,db,0);d.rotation.z=quer?(p.locker?-.07:-.035):0;f.setze(db+DRV-.01,Math.max(.4,this.cap-db-DRV));}};
 }
 private platte(i:number):Element{
  const x=pinX(i,this.s.art),p0=this.s.stifte[i],g=new T.Group(),m=new T.MeshStandardMaterial({color:0xd3d9dd,metalness:1,roughness:.34}),d=p0.d,O=AXIS+RP,U=AXIS-RP;this.innen.add(g);g.position.x=x;if(p0.seite<0){g.scale.y=-1;g.position.y=2*AXIS;}
  const q=new T.Group();g.add(q);kasten(q,-.13,.13,PLATTE_KONTAKT,O-d,-.55,.03,m,.02);kasten(q,-.13,.13,U-d,-1.95-d,-.55,.03,m,.02);kasten(q,-.13,.13,U-d+.1,O-d-.1,-.85,-.5,m,.02);kasten(q,.1,.36,PLATTE_KONTAKT+.05,PLATTE_KONTAKT+.14,-.16,.1,m,.02);
  const f=new Feder(g,.085,.02,7,110);f.netz.position.set(.27,0,-.02);
  return{mats:[m],setze:p=>{q.position.y=p.hub;const y=PLATTE_KONTAKT+.14+p.hub;f.setze(y,Math.max(.16,-.04-y));}};
 }
 private schluesselrest(pl:boolean){if(this.s.art.zweireihig){kasten(this.rest,-2.7,.9,BODEN+.12,DECKE-.32,-.6,.5,M.nickel,.05);this.innen.add(this.rest);return;}const s=new T.Shape();s.moveTo(-2.7,-2.5);s.lineTo(.7,-2.5);s.lineTo(1.05,-2.2);for(const[x,y]of[[.75,-2.08],[.5,-1.82],[.2,-1.82],[-.05,-2.12],[-.35,-2.12],[-.6,-1.84],[-.9,-1.84],[-1.1,-2],[-1.4,-2],[-1.6,-1.8],[-2.55,-1.8],[-2.68,-1.98],[-2.5,-2.1],[-2.75,-2.3]])s.lineTo(x,y);s.closePath();
  netz(this.rest,strang(s,.1),M.nickel).position.z=-.13;if(pl)this.rest.position.y=.62;this.innen.add(this.rest);}
 // ---- laufend
 private sichtKey='';
 sicht(v:Sicht,brechung:boolean){const key=v+brechung;if(key===this.sichtKey)return;this.sichtKey=key;for(const{o,g}of this.huellen){o.material=v==='dicht'?g.dicht:brechung?g.klar:g.sparsam;o.castShadow=v==='dicht';}
  this.raender.forEach(o=>o.visible=v!=='dicht');this.nurKlar.forEach(o=>o.visible=v!=='dicht');for(const m of this.kernM){m.transparent=v==='roentgen';m.opacity=v==='roentgen'?.22:1;m.depthWrite=v!=='roentgen';m.needsUpdate=true;}
  this.innen.traverse(o=>{if(o instanceof T.Mesh&&this.kernM.includes(o.material))o.castShadow=v!=='roentgen';});}
 zeichne(dt:number,z:Zeig,offenT:number){
  const s=this.s,blau=0x3f86e8,gold=0xffc02e;
  s.stifte.forEach((p,i)=>{const e=this.el[i];e.setze(p,s,i,z);const zeig=z.hilfe&&!s.offen;e.mats.forEach((m,k)=>{const base=(m.userData.c??=m.color.getHex());m.color.setHex(z.farbig?(k?blau:gold):base);
   const c=zeig&&p.over?0xff3a1e:zeig&&p.falsch?0x8a5cff:zeig&&p.set&&(k||e.mats.length===1)?0x8fc24a:0;m.emissive.setHex(c);m.emissiveIntensity=c?(p.over?.5:p.falsch?.42:.16):0;});});
  this.linie.visible=z.hilfe&&this.sichtKey.indexOf('dicht')<0;
  this.ruck*=Math.pow(.02,dt);const ziel=s.kernwinkel*(s.offen?1:KERN_UEBER);this.winkel=zu(this.winkel,ziel,dt*(s.offen?(offenT>.3?1.5:0):.6));this.kern.rotation.x=this.winkel+(s.offen?0:this.ruck);this.oeffne(s.offen?offenT:0);
  this.rest.visible=s.rest;const t=s.ziehtRest;this.rest.position.x=t>.7?-7*((t-.7)/1.3)**2:0;
 }
 weg(){this.wurzel.removeFromParent();const fest=new Set<T.Material>(Object.values(M));fest.add(rand);this.wurzel.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(!fest.has(o.material))o.material.dispose?.();}});this.huellen.forEach(h=>Object.values(h.g).forEach(m=>m.dispose()));}
}
