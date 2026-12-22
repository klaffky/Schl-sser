import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ITEMS,hookPairs,outline,strip,type Quad} from './umrisse';
export const PX=[-2.4,-1.6,-.8,0,.8,1.6,2.4];
const YB=-1.6,DRV=1.2,CAP=2.6,AXIS=-1.5,BR=.31,CUT=.42,XA=-3.4,XB=3.5,XF=-3.56,RP=1.48;
const LEN=[.7,1,.58,.85,.75,.64,.92];
export const SET=[1,4,6],BIND=2;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function tex(w:number,h:number,p:(g:CanvasRenderingContext2D,w:number,h:number)=>void,srgb=false,rep?:[number,number]){const c=document.createElement('canvas');c.width=w;c.height=h;p(c.getContext('2d')!,w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);}return t;}

export function build(canvas:HTMLCanvasElement,w:number,h:number,v:'a'|'b'){
 const wide=w>h;
 const r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 r.setPixelRatio(devicePixelRatio);r.setSize(w,h,false);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=v==='a'?1.0:1.05;
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(24,w/h,.5,200);
 // --- Studio-Umgebung
 const env=new T.Scene(),lamp=(x:number,y:number,z:number,sx:number,sy:number,c:number,p:number)=>{const m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide});m.color.multiplyScalar(p);const o=new T.Mesh(new T.PlaneGeometry(sx,sy),m);o.position.set(x,y,z);o.lookAt(0,0,0);env.add(o);};
 env.add(new T.Mesh(new T.SphereGeometry(30,24,16),new T.MeshBasicMaterial({color:v==='a'?0x17120e:0x1a2026,side:T.BackSide})));
 if(v==='a'){lamp(-3,13,6,11,5,0xffe0b8,7);lamp(5,12,-7,12,5,0xffdcb0,2.4);lamp(-13,3,5,2,10,0xffc487,6);lamp(13,5,3,1.4,11,0x8fb4d8,5);lamp(2,3,16,13,9,0xffe6c8,1.15);lamp(0,2,-14,16,1.2,0xff9a4a,3);}
 else{lamp(0,14,3,14,3,0xffffff,5);lamp(-13,0,4,2,18,0xd8ecff,4.5);lamp(13,0,3,1.2,18,0xffffff,4.5);lamp(2,0,-14,7,16,0xcfe3ea,.8);lamp(-5,4,15,8,7,0xf6efe4,.95);}
 const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(env,.015).texture;
 // --- Texturen
 const lathed=tex(8,256,(g,w,h)=>{for(let y=0;y<h;y++){const k=120+rnd()*120|0;g.fillStyle=`rgb(${k},${k},${k})`;g.fillRect(0,y,w,1);}},false,[1,2]);
 const milled=tex(512,512,(g,w,h)=>{g.fillStyle='#a8a8a8';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const k=120+rnd()*110|0;g.fillStyle=`rgba(${k},${k},${k},.16)`;g.fillRect(rnd()*w-90,rnd()*h,60+rnd()*260,1);}},false,[.35,.35]);
 const worn=tex(1024,1024,(g,w,h)=>{g.fillStyle='rgb(0,26,0)';g.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){const x=rnd()*w,y=rnd()*h,a=rnd()*3;g.save();g.translate(x,y);g.rotate(a);for(let k=4;k<44;k+=4.2){g.strokeStyle=`rgba(0,110,0,${.55-k*.009})`;g.lineWidth=1.8;g.beginPath();g.ellipse(0,k*.35,k*.72,k,0,0,7);g.stroke();}g.restore();}
  for(let i=0;i<70;i++){g.strokeStyle=`rgba(0,${120+rnd()*100|0},0,${.15+rnd()*.4})`;g.lineWidth=.6+rnd()*.7;g.beginPath();const x=rnd()*w,y=rnd()*h,l=20+rnd()*150,a=rnd()*6.3;g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+6,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}},false,[.11,.11]);
 worn.offset.set(.5,.5);
 const std=(c:number,o:T.MeshStandardMaterialParameters={})=>new T.MeshStandardMaterial({color:c,metalness:1,roughness:.3,...o});
 const BR0=0xd6a24a,brass=std(BR0,{roughness:.55,roughnessMap:lathed,bumpMap:lathed,bumpScale:.6}),brassMill=std(0xc8933c,{roughness:.5,roughnessMap:milled,bumpMap:milled,bumpScale:.12,side:T.DoubleSide}),bore=std(0x6e4b1c,{roughness:.4,side:T.DoubleSide}),
  steel=std(0xe6eaf0,{roughness:.36}),chrome=std(0xf0f3f7,{roughness:.1}),blued=std(0x232a3a,{roughness:.34,metalness:.95});
 const acryl=new T.MeshPhysicalMaterial({color:0xffffff,transmission:1,ior:1.49,thickness:1.1,roughness:1,roughnessMap:worn,metalness:0,attenuationColor:new T.Color(0xd9f1ee),attenuationDistance:16,specularIntensity:1,envMapIntensity:1.15,dispersion:.6});
 // Bohrungen im Acryl: nur die streifend getroffenen Ränder leuchten
 const rimM=(c:number,p=1)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)},p:{value:p}},vertexShader:'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n,e;uniform vec3 c;uniform float p;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),3.);gl_FragColor=vec4(c*(.015+f*.55)*p,1.);}'});
 const rim=rimM(v==='a'?0xffdfb5:0xdff2ff);
 const lock=new T.Group();scene.add(lock);
 const add=(p:T.Object3D,g:T.BufferGeometry,m:T.Material,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;p.add(o);return o;};
 const box=(p:T.Object3D,x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,m:T.Material,rd=.04)=>{const o=add(p,new RoundedBoxGeometry(x1-x0,y1-y0,z1-z0,3,Math.min(rd,(x1-x0)/2.1,(y1-y0)/2.1,(z1-z0)/2.1)),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return o;};
 const lathe=(p:T.Object3D,pts:number[][],m:T.Material,s=56)=>add(p,new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),s),m);
 // --- Acrylblock
 const X2=5.7,TOP=3.3,BOT=-6.1,ZD=1.8;
 const block=add(lock,new RoundedBoxGeometry(X2-XA,TOP-BOT,2*ZD,5,.16),acryl,false);block.position.set((XA+X2)/2,(TOP+BOT)/2,0);
 const tube=(rad:number,x0:number,x1:number,y:number)=>{const t=add(lock,new T.CylinderGeometry(rad,rad,x1-x0,64,1,true),rim,false);t.rotation.z=Math.PI/2;t.position.set((x0+x1)/2,y,0);for(const x of[x0,x1]){const c=add(lock,new T.TorusGeometry(rad,.014,8,64),rim,false);c.rotation.y=Math.PI/2;c.position.set(x,y,0);}};
 tube(1.54,XA,3.7,AXIS);tube(.6,-2.95,X2,-5.1);tube(.6,3.55,X2,2.1);
 for(const x of PX){const t=add(lock,new T.CylinderGeometry(BR,BR,CAP,48,1,true),rim,false);t.position.set(x,CAP/2,0);for(const y of[.02,CAP]){const c=add(lock,new T.TorusGeometry(BR,.012,8,48),rim,false);c.rotation.x=Math.PI/2;c.position.set(x,y,0);}}
 // --- Kern
 const extr=(s:T.Shape,d:number)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:48});
 {const s=new T.Shape();s.moveTo(XF,0);for(const x of PX){s.lineTo(x-BR,0);s.absarc(x,0,BR,Math.PI,0,true);}s.lineTo(XB,0);s.lineTo(XB,CUT);s.lineTo(XF,CUT);s.closePath();
  const o=add(lock,extr(s,1.23),brassMill);o.rotation.x=-Math.PI/2;o.position.y=-1.25;
  for(const x of PX){const b=add(lock,new T.CylinderGeometry(BR-.004,BR-.004,1.22,40,1,true,Math.PI/2,Math.PI),bore,false);b.position.set(x,-.635,0);b.receiveShadow=true;}
  box(lock,XF,XB,-2.96,-2.55,-CUT,0,brassMill,.01);box(lock,2.95,XB,-2.55,-1.25,-CUT,0,brassMill,.01);
  const a=Math.acos(CUT/RP),q=new T.Shape();q.moveTo(CUT,AXIS-RP*Math.sin(a));q.absarc(0,AXIS,RP,-a,a,false);q.closePath();const p=add(lock,extr(q,XB-XF),brassMill);p.rotation.y=Math.PI/2;p.position.x=XF;
  for(const y of[-1.72,-2.12])box(lock,XF,2.95,y-.05,y+.05,-CUT,-CUT+.12,brassMill,.02);
  const z=lathe(lock,[[0,0],[1.1,0],[1.13,.03],[1.13,.18],[1.1,.2],[.55,.32],[.5,.36],[.5,1.02],[.45,1.08],[0,1.08]],brass);z.rotation.z=-Math.PI/2;z.position.set(XB,AXIS,0);}
 // --- Riegel, Bügel
 for(const s of[1,-1]){box(lock,4.02,4.72,s>0?-.45:-4.35,s>0?1.35:-2.55,-.42,.42,brassMill,.06);box(lock,4.14,4.6,s>0?1.3:-4.74,s>0?1.74:-4.3,-.3,.3,brassMill,.05);}
 for(const[x0,y]of[[3.75,2.1],[-1.05,-5.1]]){const X=7.2-x0,n=4.05-x0,o=lathe(lock,[[0,0],[.42,0],[.5,.05],[.52,.12],[.52,n-.02],[.34,n+.08],[.34,n+.6],[.52,n+.68],[.52,X]],chrome,64);o.rotation.z=-Math.PI/2;o.position.set(x0,y,0);}
 {const a=add(lock,new T.TorusGeometry(3.6,.52,32,96,Math.PI),chrome);a.rotation.z=-Math.PI/2;a.position.set(7.2,-1.5,0);}
 // --- Federn, Stifte
 const spring=(p:T.Object3D,len:number,R:number,rr:number,n:number)=>{const c=new (class extends T.Curve<T.Vector3>{getPoint(t:number,o=new T.Vector3()){const u=t*n,a=u*2*Math.PI,e=rr*2.1;const y=rr+(u<1?u*e:u>n-1?len-2*rr-(n-u)*e:e+(u-1)/(n-2)*(len-2*rr-2*e));return o.set(Math.cos(a)*R,y,Math.sin(a)*R);}})();return add(p,new T.TubeGeometry(c,n*36,rr,10),steel);};
 const H=DRV-.02;
 PX.forEach((x,i)=>{const L=LEN[i],set=SET.includes(i),bind=i===BIND,lift=bind?(-YB-L)*.62:0,yk=YB+lift,db=set?.03:yk+L+.01;
  const g=new T.Group();g.position.x=x;lock.add(g);const R=.255;
  const k=lathe(g,[[0,0],[.06,.006],[.1,.025],[.17,.085],[.225,.15],[R-.006,.18],[R,.21],[R,L-.05],[R-.012,L-.025],[R-.05,L],[0,L]],std(0xc98a35,{roughness:.5,roughnessMap:lathed,bumpMap:lathed,bumpScale:.8}));k.position.y=yk;
  const dm=std(set?0xe9cf8c:0xe2b65c,{roughness:.5,roughnessMap:lathed,bumpMap:lathed,bumpScale:.8});const d=lathe(g,[[0,0],[R-.05,0],[R-.012,.025],[R,.05],[R,H-.05],[R-.012,H-.025],[R-.05,H],[0,H]],dm);d.position.y=db;if(bind){d.position.x=.03;d.rotation.z=-.03;}
  spring(g,Math.max(.4,CAP-db-DRV),.19,.03,9).position.y=db+DRV-.01;
  if(bind){const gl=new T.PointLight(0xff9a2e,v==='a'?2.2:2.5,2.2,2);gl.position.set(0,-.1,.75);g.add(gl);}
 });
 {const s=spring(lock,1.8,.42,.05,8);s.rotation.z=-Math.PI/2;s.position.set(-2.9,-5.1,0);}
 // --- Scherlinie
 {const m=new T.MeshBasicMaterial({color:v==='a'?0xffb347:0xffc45e,toneMapped:false,transparent:true,opacity:.95});m.color.multiplyScalar(1.5);
  for(let x=-3.3;x<3.4;x+=.2){const o=add(lock,new T.BoxGeometry(.11,.02,.012),m,false);o.position.set(x,0,.34);}}
 // --- Flachstahl
 const blade=(p:T.Object3D,q:Quad[],z:number,m:T.Material)=>{const s=new T.Shape();q.forEach((a,i)=>i?s.lineTo(a[0],a[1]):s.moveTo(a[0],a[1]));[...q].reverse().forEach(a=>s.lineTo(a[2],a[3]));const o=add(p,new T.ExtrudeGeometry(s,{depth:z*2-.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),m);o.position.z=-z;return o;};
 const knurl=tex(64,64,(g,w,h)=>{g.fillStyle='#777';g.fillRect(0,0,w,h);g.strokeStyle='#222';g.lineWidth=6;for(const o of[-64,-32,0,32,64])for(const d of[1,-1]){g.beginPath();g.moveTo(o,d>0?0:64);g.lineTo(o+64,d>0?64:0);g.stroke();}},false,[6,6]);
 const handleM=new T.MeshStandardMaterial({color:v==='a'?0x33211a:0x1b1f24,roughness:.5,metalness:.1,bumpMap:knurl,bumpScale:v==='a'?.4:2});
 const handle=(p:T.Object3D)=>{const s=new T.Shape(),e=-9.6;s.moveTo(e,-.34);s.bezierCurveTo(-8,-.42,-6,-.2,-5,-.22);s.absarc(-4.9,0,.22,-Math.PI/2,Math.PI/2,false);s.lineTo(-5,.22);s.bezierCurveTo(-6,.2,-8,.42,e,.34);s.absarc(e,0,.34,Math.PI/2,Math.PI*1.5,false);
  add(p,new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.07,bevelThickness:.08,bevelSegments:5,curveSegments:24}),handleM).position.z=-.1;for(const x of[-9.3,-7.3,-5.2]){const n=lathe(p,[[0,0],[.13,0],[.12,.03],[.06,.055],[0,.06]],brass,24);n.rotation.x=Math.PI/2;n.position.set(x,0,.17);}};
 {const g=new T.Group();lock.add(g);const L=LEN[BIND],lift=(-YB-L)*.62,y=YB+lift,sy=-2.12+.2;blade(g,hookPairs(ITEMS[3].v,PX[BIND],y,sy),.055,steel);const hg=new T.Group();hg.position.y=sy;g.add(hg);handle(hg);}
 // --- Spannhebel
 {const up=v==='b',y=up?-1.38:-2.42,s=up?1:-1,X=-4.15,R=.26,E=up?3.6:-5.55,c:number[][]=[[-2.7,y,.07],[-2.76,y,.1],[X+R,y,.1]];for(let i=1;i<=16;i++){const a=i/16*Math.PI/2;c.push([X+R-Math.sin(a)*R,y+s*(R-Math.cos(a)*R),.1]);}c.push([X,E,.1]);blade(lock,strip(c),.07,blued).position.z=-.28;}

 const spot=(c:number,p:number,x:number,y:number,z:number,ang:number,sh=true,tx=0,ty=0,tz=0)=>{const l=new T.SpotLight(c,p,80,ang,.7,1.6);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);scene.add(l,l.target);if(sh){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0004;l.shadow.normalBias=.03;l.shadow.radius=6;l.shadow.camera.near=4;}return l;};
 let focus=20,bloom=[.3,.7,.92];
 if(v==='a'){
  // Werkbank bei Nacht: Eiche, Schneidmatte, Lederrolle mit 12 Werkzeugen
  const wood=(g:CanvasRenderingContext2D,w:number,h:number)=>{g.fillStyle='#3b281a';g.fillRect(0,0,w,h);for(let b=0;b<4;b++){const y0=b*h/4,k=rnd()*18-9;g.fillStyle=`rgba(${82+k},${57+k},${37+k},.5)`;g.fillRect(0,y0,w,h/4);for(let i=0;i<260;i++){const y=y0+rnd()*h/4,a=.05+rnd()*.22;g.strokeStyle=rnd()>.4?`rgba(28,14,6,${a})`:`rgba(150,112,76,${a*.7})`;g.lineWidth=.5+rnd()*2.4;g.beginPath();g.moveTo(0,y);const d=rnd()*14;g.bezierCurveTo(w*.3,y+d,w*.6,y-d,w,y+d*.4);g.stroke();}g.fillStyle='rgba(0,0,0,.75)';g.fillRect(0,y0,w,3);}};
  const B=BOT-.02,plane=(w:number,h:number,m:T.Material,x:number,y:number,z:number)=>{const o=add(scene,new T.PlaneGeometry(w,h),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.castShadow=false;return o;};
  plane(80,40,new T.MeshStandardMaterial({map:tex(2048,2048,wood,true,[2,1.2]),roughness:.55,metalness:0}),0,B-.14,0);
  const mat=box(scene,-9,14,B-.12,B-.01,-5,wide?4.9:11,new T.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:0,map:tex(1024,512,(g,w,h)=>{g.fillStyle='#12332f';g.fillRect(0,0,w,h);for(let i=0;i<=46;i++){g.fillStyle=i%5?'rgba(190,220,190,.10)':'rgba(214,190,120,.34)';g.fillRect(i*w/46,0,1.6,h);if(i<=20)g.fillRect(0,i*h/20,w,1.6);}},true)}),.05);mat.castShadow=false;
  // Lederrolle
  const lz0=wide?5.6:12,leath=tex(1024,1024,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const k=rnd()*255|0;g.fillStyle=`rgba(${k},${k},${k},.16)`;g.beginPath();g.arc(rnd()*w,rnd()*h,1+rnd()*3.4,0,7);g.fill();}},false,[.22,.22]);
  const lm=new T.MeshStandardMaterial({color:0x5b3a24,roughness:.62,metalness:0,bumpMap:leath,bumpScale:2.4}),lm2=new T.MeshStandardMaterial({color:0x3c2415,roughness:.6,metalness:0,bumpMap:leath,bumpScale:2.4}),thread=new T.MeshStandardMaterial({color:0xe5c488,roughness:.8});
  const G=new T.Group();G.position.set(1.2,B,lz0);G.scale.setScalar(.72);scene.add(G);box(G,-9.2,9.2,-.05,.1,0,12,lm,.07);box(G,-9.2,9.2,.1,.36,6.4,12,lm2,.09);
  for(let i=0;i<=12;i++){const x=-9+i*1.5;for(let z=6.7;z<11.8;z+=.42){const s=add(G,new T.CapsuleGeometry(.022,.2,3,6),thread);s.rotation.x=Math.PI/2;s.position.set(x,.375,z);}}
  for(let x=-9;x<9;x+=.42)for(const z of[6.6,11.8]){const s=add(G,new T.CapsuleGeometry(.022,.2,3,6),thread);s.rotation.z=Math.PI/2;s.position.set(x+.2,.375,z);}
  ITEMS.forEach((it,i)=>{if(i===3)return;const t=new T.Group();t.position.set(-8.25+i*1.5,.3,4);t.rotation.set(-Math.PI/2,0,Math.PI/2);G.add(t);blade(t,outline(it),.05,steel);handle(t);});
  // Hintergrund: warme Lampen in der Unschärfe
  add(scene,new T.PlaneGeometry(120,60),new T.MeshStandardMaterial({color:0x2a1b12,roughness:1,metalness:0}),false).position.set(0,10,-24);
  for(const[x,y,s,c]of[[-7,12,.5,0xffa64d],[-2.5,14.2,.32,0xffc27a],[6.5,11,.42,0xff9440],[10.5,14.5,.3,0xffd9a6],[2,9.2,.22,0xff8a3a]] as number[][]){const m=new T.MeshBasicMaterial({color:c});m.color.multiplyScalar(5);const o=add(scene,new T.SphereGeometry(s,20,12),m,false);o.position.set(x,y,-20);}
  spot(0xffe0bd,560,-7,15,13,.5,true,1,-3,1);spot(0xff9d4d,90,-3,12,-19,.9,false,2,0,-24);spot(0x86aede,260,14,8,-7,.5,false);spot(0xffe2c0,300,4,13,24,.45,true,1,-6,11);
  const tx=wide?2.2:.25,ty=wide?-2.9:-4.1,d=wide?38:44;cam.position.set(tx-d*.13,ty+d*.3,d*.94);cam.lookAt(tx,ty,0);if(wide)cam.setViewOffset(w,h,w*-.0,h*.03,w,h);focus=cam.position.distanceTo(new T.Vector3(tx,ty,.4));bloom=[.16,.6,1];
 }else{
  // Prüfstand: Schloss hängt am Bügel vor beleuchteter Rückwand, Messstrichen ins Metall graviert
  lock.rotation.z=Math.PI/2;
  const wall=add(scene,new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:0xffffff,roughness:.62,metalness:.35,map:tex(2048,2048,(g,w,h)=>{g.fillStyle='#14191c';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const k=rnd()>.5?255:0;g.fillStyle=`rgba(${k},${k},${k},.02)`;g.fillRect(rnd()*w,rnd()*h,1,40+rnd()*220);}
   const u=w/90;for(let i=0;i<=90;i++){g.fillStyle=i%5?'rgba(170,190,196,.07)':'rgba(214,180,110,.2)';g.fillRect(i*u-1,0,1.4,h);g.fillRect(0,i*u-1,w,1.4);}},true)}));wall.position.z=-5;
  // Haken
  const hk=new T.Group();scene.add(hk);const hx=1.5,hy=10.28;{const c=add(hk,new T.TorusGeometry(.95,.3,24,64,Math.PI*1.25),blued);c.position.set(hx,hy+.12,0);c.rotation.set(0,Math.PI/2,-Math.PI*1.12);const s=add(hk,new T.CylinderGeometry(.3,.3,14,32),blued);s.position.set(hx,hy+8,-.9);}
  // Leuchtfläche hinter dem Acryl
  const gl=tex(256,256,(g)=>{const q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(200,226,232,.95)');q.addColorStop(.45,'rgba(130,165,176,.42)');q.addColorStop(1,'rgba(60,80,90,0)');g.fillStyle=q;g.fillRect(0,0,256,256);},true);
  const halo=add(scene,new T.PlaneGeometry(26,30),new T.MeshBasicMaterial({map:gl,transparent:true,opacity:.16,depthWrite:false}),false);halo.position.set(0,2,-4.9);
  if(wide){ITEMS.forEach((it,i)=>{if(i===3)return;const t=new T.Group();t.position.set(8.6+(i-(i>3?1:0))*1.3,4.6,-4.2);t.rotation.z=Math.PI/2;t.scale.setScalar(.75);scene.add(t);blade(t,outline(it),.05,steel);handle(t);});const rail=box(scene,7.6,22.9,1.4,1.85,-4.6,-3.9,brassMill,.05);rail.visible=true;}
  spot(0xffffff,300,-8,14,15,.5,true,0,0,0);spot(0xcfe8ff,130,13,5,6,.5,false,0,1,0);spot(0xffcf8a,60,2,-12,14,.5,false,0,0,0);
  const tx=wide?5.4:.06,ty=wide?2.2:-.2,d=wide?46:36.5;cam.position.set(tx-d*.08,ty-d*.03,d);cam.lookAt(tx,ty,0);focus=d;bloom=[.17,.55,1];
 }
 scene.updateMatrixWorld(true);cam.updateMatrixWorld();
 const rt=new T.WebGLRenderTarget(w*devicePixelRatio,h*devicePixelRatio,{type:T.HalfFloatType,samples:4});
 const co=new EffectComposer(r,rt);co.addPass(new RenderPass(scene,cam));
 co.addPass(new BokehPass(scene,cam,{focus:focus-.6,aperture:v==='a'?.0009:.0006,maxblur:.009}));
 co.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse;void main(){gl_FragColor=min(texture2D(tDiffuse,u),vec4(2.6));}'}));
 co.addPass(new UnrealBloomPass(new T.Vector2(w,h),...(bloom as [number,number,number])));co.addPass(new OutputPass());co.render();
 const pt=new T.Vector3();
 return{err:r.info.programs?.length,project:(x:number,y:number,z=0)=>{pt.set(x,y,z);lock.localToWorld(pt);pt.project(cam);return[(pt.x+1)/2*w,(1-pt.y)/2*h];}};
}
