import * as T from 'three';
import {WERKZEUGE,istEinzel,type Werkzeug} from '../daten/werkzeuge';
import {flagPairs,hookPairs,diaPairs,longPairs,strip,TIP,type Quad} from '../daten/umriss';
import {M,netz,kasten,dreh,blech} from './material';
import {AXIS} from './schloss3d';
import {FAHNE_L} from '../daten/mulde';
const glatt=(t:number)=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
export const SPITZE=2.4;                 // Lage der Spitze im Werkzeug
/** Klinge aus Flachstahl mit gebrochenen Kanten; der Umriss darf sich jederzeit ändern. */
class Klinge{
 private p:Float32Array;private g=new T.BufferGeometry();readonly netz:T.Mesh;
 constructor(e:T.Object3D,m:T.Material,private n:number,private z:number){this.p=new Float32Array((n-1)*7*18);this.g.setAttribute('position',new T.BufferAttribute(this.p,3));this.netz=netz(e,this.g,m);this.netz.frustumCulled=false;}
 setze(q:Quad[],bieg?:(y:number)=>number){const P=this.p,z=this.z;let k=0;const ring=(i:number)=>{const[a,b,c,d]=q[i],l=Math.hypot(a-c,b-d)||1,f=Math.min(.3,.03/l),b1=bieg?bieg(b):0,b2=bieg?bieg(d):0;const ix=a+(c-a)*f,iy=b+(d-b)*f,jx=c+(a-c)*f,jy=d+(b-d)*f;return[[a,b,-z+b1],[a,b,z*.5+b1],[ix,iy,z+b1],[jx,jy,z+b2],[c,d,z*.5+b2],[c,d,-z+b2],[a,b,-z+b1]];};
  let A=ring(0);for(let i=1;i<this.n;i++){const B=ring(i);for(let j=0;j<6;j++)for(const v of[A[j],A[j+1],B[j+1],A[j],B[j+1],B[j]]){P[k++]=v[0];P[k++]=v[1];P[k++]=v[2];}A=B;}
  this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();}
}
function griff(p:T.Object3D){const g=new T.Group(),e=-9.6,s=new T.Shape();p.add(g);s.moveTo(e,-.34);s.bezierCurveTo(-8,-.42,-6,-.2,-5,-.22);s.absarc(-4.9,0,.22,-Math.PI/2,Math.PI/2,false);s.lineTo(-5,.22);s.bezierCurveTo(-6,.2,-8,.42,e,.34);s.absarc(e,0,.34,Math.PI/2,Math.PI*1.5,false);
 netz(g,new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.07,bevelThickness:.08,bevelSegments:4,curveSegments:20}),M.griff).position.z=-.1;for(const x of[-9.3,-7.3,-5.2]){const n=dreh(g,[[0,0],[.13,0],[.12,.03],[.06,.055],[0,.06]],M.messing,20);n.rotation.x=Math.PI/2;n.position.set(x,0,.17);}return g;}
export interface Lage{x:number;y:number;schaft:number;seite:1|-1;z?:number;winkel?:number}
const ES=.62;
/** Etui an der Wand mit allen Werkzeugen. Alles liegt in Schloss-Koordinaten (x nach oben, y nach links). */
export class Werkzeuge3D{
 readonly gruppe=new T.Group();private w:{g:T.Group;griff:T.Group;k:Klinge;t:number;key:string;fahne?:T.Group}[]=[];aktiv=3;
 private slot(i:number){return new T.Vector3(6.9-i*.98,-11.9,-4.25);}
 etuiMitte=new T.Vector2(14,1);etuiMasse={b:9.6,h:13.8};
 constructor(){
  const e=new T.Group();this.gruppe.add(e);e.rotation.z=-Math.PI/2;                     // Etui in Raumkoordinaten bauen
  kasten(e,9.3,18.7,-5.9,7.9,-4.95,-4.7,M.leder,.1);kasten(e,15.3,18.7,-5.8,7.8,-4.7,-4.05,M.lederDunkel,.1);
  const st=new T.CapsuleGeometry(.022,.16,2,5),pos:[number,number,boolean][]=[];for(let y=-5.6;y<7.7;y+=.36)pos.push([15.5,y,false],[18.5,y,false]);for(let i=0;i<=WERKZEUGE.length;i++)for(let x=15.75;x<18.4;x+=.36)pos.push([x,7.39-i*.98,true]);
  const im=new T.InstancedMesh(st,M.faden,pos.length),mt=new T.Matrix4(),q=new T.Quaternion(),one=new T.Vector3(1,1,1);pos.forEach(([x,y,h],i)=>im.setMatrixAt(i,mt.compose(new T.Vector3(x,y,-4.03),q.setFromAxisAngle(new T.Vector3(0,0,1),h?Math.PI/2:0),one)));e.add(im);
  WERKZEUGE.forEach((w,i)=>{const g=new T.Group();this.gruppe.add(g);const q=this.umriss(w,{x:0,y:0,schaft:0,seite:1},true),k=new Klinge(g,M.klinge,q.length,.055);k.setze(q);let fahne:T.Group|undefined;if(w.k==='flag'){fahne=new T.Group();fahne.position.x=SPITZE-.09;g.add(fahne);kasten(fahne,-.085,.085,-.05,FAHNE_L,-.035,.035,M.klinge,.03);}this.w.push({g,griff:griff(g),k,t:i===3?1:0,key:'',fahne});});
 }
 private umriss(w:Werkzeug,l:Lage,ruhe=false):Quad[]{if(w.k==='hook')return hookPairs(w.v,SPITZE,ruhe?(w.v.run>1?.74:.5):l.y,l.schaft);if(w.k==='diamond')return diaPairs(w.v,SPITZE,ruhe?w.v.h-.02:l.y,l.schaft);if(w.k==='flag')return flagPairs(SPITZE,.06);return longPairs(w.v);}
 private ziel=new T.Vector3();private vor=new T.Vector3();
 /** Fährt das aktive Werkzeug ein und alle anderen ins Etui zurück. */
 zeichne(dt:number,l:Lage,zurueck:number){this.w.forEach((o,i)=>{
  const an=i===this.aktiv;o.t=Math.min(1,Math.max(0,o.t+dt*(an?1/.95:-1/.7)));const w=WERKZEUGE[i],t=o.t,sl=this.slot(i);if(t===0&&o.key==='e')return;
  const spiegel=an&&l.seite<0;
  if(o.fahne){o.fahne.rotation.x=(l.winkel??0)*glatt((t-.6)/.4);this.ziel.set(l.x-SPITZE+.09-zurueck,l.y,l.z??0);}
  else if(istEinzel(w)){const f=glatt((t-.6)/.4),r={x:0,y:(w.k==='hook'?(w.v.run>1?.74:.5):w.v.h-.02),schaft:0,seite:1 as const},m={...l,y:r.y+(l.y-r.y)*f,schaft:l.schaft*f},key=m.y.toFixed(4)+m.schaft.toFixed(4);if(o.key!==key){o.key=key;o.k.setze(this.umriss(w,m));}o.griff.position.y=m.schaft;this.ziel.set(l.x-SPITZE-zurueck,spiegel?2*AXIS:0,0);}
  else{this.ziel.set(l.x-TIP-zurueck,l.y,0);}
  this.vor.set(-11,istEinzel(w)&&!o.fahne?0:l.y,.0);const heb=sl.clone().setZ(-1.6);const g=o.g;
  if(t<.25)g.position.lerpVectors(sl,heb,glatt(t/.25));else if(t<.65)g.position.lerpVectors(heb,this.vor,glatt((t-.25)/.4)).setZ(-1.6+glatt((t-.25)/.4)*1.6+Math.sin((t-.25)/.4*Math.PI)*2);else g.position.lerpVectors(this.vor,this.ziel,glatt((t-.65)/.35));
  const d=glatt((t-.25)/.38);g.rotation.z=(1-d)*Math.PI/2;const s=ES+(1-ES)*d;g.scale.set(s,spiegel&&istEinzel(w)&&t>=.65?-s:s,s);if(t===0)o.key='e';});}
 get drin(){return this.w[this.aktiv].t>=1;}
 /** Mittelpunkt einer Reihe im Etui, für die antippbaren Namen */
 reihe(i:number){return new T.Vector3(14,this.slot(i).x,-4);}
}
/** Spannhebel aus brüniertem Stahl, federt unter Druck durch. */
export class Spannhebel3D{
 readonly gruppe=new T.Group();private k=new Klinge(this.gruppe,M.bruen,36,.07);private key='';
 zeichne(druck:number,oben:boolean,platte:boolean,quer=false){const key=druck.toFixed(1)+oben+platte+quer;if(key===this.key)return;this.key=key;
  const y=quer?-1.5:platte?(oben?-1.36:-1.72):oben?-1.38:-2.42,X=-4.15,R=.26,E=6.5,c:number[][]=[[quer||oben||platte?-2.72:-.4,y,.06],[quer||oben||platte?-2.78:-.46,y,.09],[X+R,y,.09]];for(let i=1;i<=16;i++){const a=i/16*Math.PI/2;c.push([X+R-Math.sin(a)*R,y+R-Math.cos(a)*R,.09]);}for(let i=1;i<=17;i++)c.push([X,y+R+(E-y-R)*i/17,.09]);
  const b=druck/100*1.7;this.k.setze(strip(c),v=>(quer?-.62:-.28)+(v>y+.15?b*((v-y)/8)**1.6:0));}
}
