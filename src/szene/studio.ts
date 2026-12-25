import * as T from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {Pass,FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {M,netz,kasten,dreh,textur,rnd,umgebung,messingDreh,Feder} from './material';
import {Schloss3D,type Sicht} from './schloss3d';
import {pinX,reihe,ZR} from '../daten/mulde';
import {Werkzeuge3D,Spannhebel3D} from './werkzeug3d';
import type {Schloss} from '../mechanik/schloss';
export type Stufe=0|1|2;                 // 0 sparsam, 1 mittel, 2 hoch
export interface Rand{oben:number;unten:number;links:number;rechts:number}
export type Blick='start'|'arbeit'|'ganz'|'etui'|'stift';
const FOV=24,TAN=Math.tan(FOV*Math.PI/360);

/** Rendert die Szene und legt in einem Durchgang Tiefenunschärfe, Spitzenbegrenzung und Vignette darüber. */
class SzenenPass extends Pass{
 rt:T.WebGLRenderTarget;q:FullScreenQuad;m:T.ShaderMaterial;
 constructor(private s:T.Scene,private c:T.PerspectiveCamera){super();this.rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(4,4)});
  this.m=new T.ShaderMaterial({uniforms:{t:{value:null},z:{value:null},px:{value:new T.Vector2()},n:{value:1},f:{value:100},fok:{value:30},st:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D t,z;uniform vec2 px;uniform float n,f,fok,st;
  float tief(vec2 p){float d=texture2D(z,p).x;return n*f/(f-d*(f-n));}
  float zer(float d){return clamp((abs(d-fok)-3.2)*.42,0.,5.)*st;}
  void main(){float c0=zer(tief(u));vec4 a=min(texture2D(t,u),vec4(2.6));float w=1.;
   if(c0>.15){for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.),g=float(i)*2.39996;vec2 p=u+vec2(cos(g),sin(g))*r*c0*px*1.5;float c=zer(tief(p));float k=step(.12,c);a+=min(texture2D(t,p),vec4(2.6))*k;w+=k;}}
   gl_FragColor=vec4(a.rgb/w*(1.-.34*smoothstep(.45,1.05,length((u-.5)*vec2(1.15,1.)*1.35))),1.);}`,depthTest:false,depthWrite:false});this.q=new FullScreenQuad(this.m);}
 setSize(w:number,h:number){this.rt.setSize(w,h);this.m.uniforms.px.value.set(1/w,1/h);}
 render(r:T.WebGLRenderer,w:T.WebGLRenderTarget){r.setRenderTarget(this.rt);r.clear();r.render(this.s,this.c);const v=this.m.uniforms;v.t.value=this.rt.texture;v.z.value=this.rt.depthTexture;v.n.value=this.c.near;v.f.value=this.c.far;r.setRenderTarget(this.renderToScreen?null:w);this.q.render(r);}
}
export class Studio{
 readonly r:T.WebGLRenderer;readonly szene=new T.Scene();readonly cam=new T.PerspectiveCamera(FOV,1,2,120);
 readonly haenge=new T.Group();readonly werkzeuge=new Werkzeuge3D();readonly spanner=new Spannhebel3D();schloss!:Schloss3D;
 private co!:EffectComposer;private sp:SzenenPass;private bloom:UnrealBloomPass;stufe:Stufe=2;private bild=0;
 private zeiger=new T.PointLight(0xff9a2e,0,2.6,2);private blitz:T.Sprite;private blitzT=0;private haken=new T.Group();private stange:T.Object3D;
 w=1;h=1;rand:Rand={oben:90,unten:240,links:0,rechts:0};blick:Blick='start';stift=0;gier=0;nick=0;private fahrt=3;
 private ist={x:0,y:0,d:60,g:.4,n:.1};private neu=true;
 constructor(canvas:HTMLCanvasElement){
  const r=this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  const s=this.szene;s.environment=umgebung(r);s.background=new T.Color(0x0b0f11);
  s.add(this.haenge);this.haenge.rotation.z=Math.PI/2;this.haenge.add(this.werkzeuge.gruppe);this.haenge.add(this.zeiger);
  this.stange=dreh(s,[[0,0],[.42,0],[.42,3.4],[0,3.4]],M.bruen,32);this.stange.rotation.x=Math.PI/2;this.stange.position.set(0,1,-5);
  this.blitz=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,blending:T.AdditiveBlending,map:textur(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.2,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);})}));this.blitz.visible=false;this.haenge.add(this.blitz);
  this.raum();this.licht();
  this.sp=new SzenenPass(s,this.cam);this.bloom=new UnrealBloomPass(new T.Vector2(4,4),.17,.55,1);
 }
 private raum(){
  const s=this.szene,wand=netz(s,new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:0xffffff,roughness:.62,metalness:.35,map:textur(2048,2048,(g,w,h)=>{g.fillStyle='#14191c';g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const k=rnd()>.5?255:0;g.fillStyle=`rgba(${k},${k},${k},.02)`;g.fillRect(rnd()*w,rnd()*h,1,40+rnd()*220);}const u=w/90;for(let i=0;i<=90;i++){g.fillStyle=i%5?'rgba(170,190,196,.07)':'rgba(214,180,110,.2)';g.fillRect(i*u-1,0,1.4,h);g.fillRect(0,i*u-1,w,1.4);}},{srgb:true})}));wand.position.z=-5;wand.castShadow=false;
  const h=netz(s,new T.PlaneGeometry(26,30),new T.MeshBasicMaterial({transparent:true,opacity:.17,depthWrite:false,map:textur(256,256,g=>{const q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(200,226,232,.95)');q.addColorStop(.45,'rgba(130,165,176,.42)');q.addColorStop(1,'rgba(60,80,90,0)');g.fillStyle=q;g.fillRect(0,0,256,256);},{srgb:true})}),false);h.position.set(0,2,-4.95);
  // Haken für den Bügel
  s.add(this.haken);const c=netz(this.haken,new T.TorusGeometry(.95,.3,20,48,Math.PI*1.25),M.bruen);c.position.set(1.5,10.4,0);c.rotation.set(0,Math.PI/2,-Math.PI*1.12);const st=netz(this.haken,new T.CylinderGeometry(.3,.3,14,24),M.bruen);st.position.set(1.5,18.28,-.9);
  // Werkbank mit Schneidmatte, dahinter die Messwand
  const holz=textur(1024,512,(g,w,h)=>{g.fillStyle='#33251a';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){const y=rnd()*h,a=.05+rnd()*.2;g.strokeStyle=rnd()>.4?`rgba(20,12,6,${a})`:`rgba(150,112,76,${a*.7})`;g.lineWidth=.5+rnd()*2;g.beginPath();g.moveTo(0,y);const d=rnd()*12;g.bezierCurveTo(w*.3,y+d,w*.6,y-d,w,y+d*.4);g.stroke();}},{srgb:true});
  const B=-7.4;kasten(s,-30,40,B-.9,B,-5,1.2,new T.MeshStandardMaterial({map:holz,roughness:.55}),.08);
  const mt=kasten(s,-7.5,7.5,B,B+.1,-4.7,.8,new T.MeshStandardMaterial({color:0x12352f,roughness:.85}),.05);mt.castShadow=false;
  for(let i=0;i<7;i++){const k=dreh(s,[[0,0],[.06,.006],[.1,.025],[.225,.15],[.255,.21],[.255,.75],[.2,.8],[0,.8]],messingDreh(i%2?0xc98a35:0xe2b65c),24);k.position.set(-4.6+i*.62+rnd()*.2,B+.36,-1.6+rnd()*1.4);k.rotation.set(Math.PI/2,0,rnd()*3);}
  const f=new Feder(s,.2,.03,9);f.setze(0,1.6);f.netz.position.set(2.2,B+.35,-.9);f.netz.rotation.set(0,.5,Math.PI/2);
 }
 private licht(){const l=(c:number,p:number,x:number,y:number,z:number,w:number,sch:boolean,tx=0,ty=0)=>{const o=new T.SpotLight(c,p,90,w,.7,1.6);o.position.set(x,y,z);o.target.position.set(tx,ty,0);this.szene.add(o,o.target);if(sch){o.castShadow=true;o.shadow.mapSize.set(2048,2048);o.shadow.bias=-.0004;o.shadow.normalBias=.03;o.shadow.radius=5;o.shadow.camera.near=6;o.shadow.camera.far=60;}};
  l(0xffffff,330,-8,14,15,.62,true,1,0);l(0xcfe8ff,130,13,5,6,.5,false,0,1);l(0xffcf8a,60,2,-12,14,.5,false);l(0xffd9a2,190,20,13,13,.42,false,14,1);}
 setzeSchloss(s:Schloss){this.schloss?.weg();this.schloss=new Schloss3D(s);this.haenge.add(this.schloss.wurzel);this.schloss.innen.add(this.spanner.gruppe);const v=s.art.id==='vorhang'||s.art.id==='alltag',D=this.schloss.xb-3.5;this.haken.position.y=v?D:0;this.haken.visible=v;this.stange.visible=!v;this.stange.position.y=(this.schloss.xb-3.4)/2;this.stange.position.x=s.art.familie==='platte'?1.5:.6;(this.stange as T.Mesh).scale.setScalar(v?1:1);}
 // ---- Qualität
 setzeStufe(q:Stufe){this.stufe=q;this.groesse(this.w,this.h);}
 get aufloesung(){return Math.min(devicePixelRatio,[1.25,1.5,2][this.stufe]);}
 groesse(w:number,h:number){this.w=w;this.h=h;this.cam.aspect=w/h;this.cam.updateProjectionMatrix();const q=this.stufe,r=this.r;r.setPixelRatio(this.aufloesung);r.setSize(w,h,false);r.transmissionResolutionScale=[.4,.5,.8][q];
  this.co?.dispose();this.co=new EffectComposer(r,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}));this.co.setPixelRatio(this.aufloesung);this.co.addPass(this.sp);if(q>0)this.co.addPass(this.bloom);this.co.addPass(new OutputPass());this.co.setSize(w,h);this.sp.m.uniforms.st.value=q===2?this.aufloesung:0;r.shadowMap.needsUpdate=true;}
 // ---- Kamera
 /** Maßstab in Pixel je Einheit und Bildmitte für die gewählte Einstellung */
 private ziel(){
  const{oben,unten,links,rechts}=this.rand,W=this.w-links-rechts,H=Math.max(120,this.h-oben-unten),breit=this.w>this.h*1.1,S=this.schloss;let x0,x1,y0,y1,g=.08,n=-.03,mx=links+W/2,my=oben+H/2,ppu:number;
  const box=(b:{x0:number;x1:number;y0:number;y1:number})=>{x0=-b.y1;x1=-b.y0;y0=b.x0;y1=b.x1;};box(this.blick==='ganz'||this.blick==='start'||breit?S.ganz:S.rahmen);
  if(this.blick==='etui'){const e=this.werkzeuge;x0=e.etuiMitte.x-e.etuiMasse.b/2;x1=x0+e.etuiMasse.b;y0=e.etuiMitte.y-e.etuiMasse.h/2;y1=y0+e.etuiMasse.h;g=0;n=0;}
  ppu=Math.min(W/(x1!-x0!+.15),H/(y1!-y0!+.2));
  if(this.blick==='ganz'){ppu*=breit?.86:.92;if(breit)mx=links+W*.5;}
  if(this.blick==='start'){ppu*=breit?.95:.98;g=.38+Math.sin(performance.now()/7000)*.12;n=.05;}
  if(this.blick==='arbeit'||this.blick==='stift'){
   if(breit){ppu=Math.min(ppu,this.w/26);mx=this.w*.31;}
   else{const br=W/(x1!-x0!+.1),ho=H/(S.xb+3.75);ppu=Math.min(br,ho);const hoehe=H/ppu;y1=y0!+hoehe;my=oben+H/2;}
   if(this.blick==='stift'){const px=pinX(this.stift,S.s.art);const cx=.1,cy=px;return{x:cx,y:cy,ppu:ppu*2.1,mx,my,g:.2,n:-.02};}
  }
  // False Set: etwas von unten schauen, dann sieht man Kern und Spannhebel drehen
  if(this.blick==='arbeit'&&S.s.falsche)n-=.2;
  // Zwei Reihen: leicht von der Seite, damit sich vorn und hinten trennen
  if(this.blick==='arbeit'&&S.s.art.zweireihig)g=.36;
  return{x:(x0!+x1!)/2,y:(y0!+y1!)/2,ppu,mx,my,g,n};
 }
 springe(){this.neu=true;}
 private kamera(dt:number){
  const z=this.ziel(),d=this.h/(2*TAN*z.ppu),tx=z.x-(z.mx-this.w/2)/z.ppu,ty=z.y+(z.my-this.h/2)/z.ppu,k=this.neu?1:1-Math.exp(-dt*(this.blick==='stift'?7:this.fahrt)),i=this.ist;this.neu=false;
  i.x+=(tx-i.x)*k;i.y+=(ty-i.y)*k;i.d+=(d-i.d)*k;i.g+=(z.g+this.gier-i.g)*k;i.n+=(z.n+this.nick-i.n)*k;
  const c=this.cam;c.position.set(i.x-Math.sin(i.g)*Math.cos(i.n)*i.d,i.y+Math.sin(i.n)*i.d,Math.cos(i.g)*Math.cos(i.n)*i.d);c.lookAt(i.x,i.y,0);c.updateMatrixWorld();c.near=Math.max(1,i.d-22);c.far=i.d+40;c.updateProjectionMatrix();
  const u=this.sp.m.uniforms;u.fok.value=this.blick==='etui'?i.d+4.3:i.d-.2;
 }
 private p=new T.Vector3();
 /** Schloss-Koordinaten → Bildschirm */
 bild2d(x:number,y:number,z=0):[number,number]{this.p.set(x,y,z);this.haenge.localToWorld(this.p);this.p.project(this.cam);return[(this.p.x+1)/2*this.w,(1-this.p.y)/2*this.h];}
 raum2d(v:T.Vector3):[number,number]{this.p.copy(v).project(this.cam);return[(this.p.x+1)/2*this.w,(1-this.p.y)/2*this.h];}
 get ppu(){return this.h/(2*TAN*this.ist.d);}
 leuchte(i:number,farbe:number,p:number){this.zeiger.intensity=p;if(p){this.zeiger.color.setHex(farbe);this.zeiger.position.set(pinX(i,this.schloss.s.art),-.1,.85);}}
 blitze(i:number,farbe:number){this.blitzT=1;this.blitz.position.set(pinX(i,this.schloss.s.art),0,.5+Math.min(0,reihe(i,this.schloss.s.art))*ZR);this.blitz.material.color.setHex(farbe);}
 sicht(v:Sicht){this.schloss.sicht(v,this.stufe>0);}
 rendere(dt:number){
  this.kamera(dt);this.blitzT=Math.max(0,this.blitzT-dt*1.8);this.blitz.visible=this.blitzT>0;this.blitz.material.opacity=this.blitzT*.8;this.blitz.scale.setScalar(.8+(1-this.blitzT)*2.2);
  this.bild++;const takt=[4,2,1][this.stufe];if(this.bild%takt===0)this.r.shadowMap.needsUpdate=true;
  if(this.stufe===0){this.r.setRenderTarget(null);this.r.render(this.szene,this.cam);}else this.co.render(dt);
 }
}
