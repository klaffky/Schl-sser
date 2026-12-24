import {bau,text,attr,$} from './dom';
import type {Spiel} from '../spiel/spiel';
import {LOESE_DRUCK} from '../mechanik/schloss';
const punkt=(cx:number,cy:number,r:number,deg:number)=>{const a=(deg-90)*Math.PI/180;return[+(cx+r*Math.cos(a)).toFixed(2),+(cy+r*Math.sin(a)).toFixed(2)];};
const bogen=(r:number,a:number,b:number)=>`M${punkt(0,170,r,a)}A${r} ${r} 0 0 1 ${punkt(0,170,r,b)}`,W=(p:number)=>4+p*.86;
const klemm=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
/** Linker Daumen: Drehdruck als Bogen aus der Bildecke. */
export class Druckbogen{
 readonly el:HTMLElement;private knopf:SVGElement;private zeiger:SVGElement;private gut:SVGElement;private zahl:Element;private wort:Element;private alt='';
 constructor(private s:Spiel){let t='';for(let p=0;p<=100;p+=2){const m=p%10===0,a=punkt(0,170,m?116:122,W(p)),b=punkt(0,170,130,W(p));t+=`<path d="M${a}L${b}" stroke-opacity="${m?.9:.38}" stroke-width="${m?1.6:1}"/>`;}
  this.el=bau(`<div class="bogen" role="slider" tabindex="0" aria-label="Drehdruck am Spannhebel" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 170 170"><path d="M0 170V14A156 156 0 0 1 156 170z" class="grund"/><path d="${bogen(142,W(0),W(25))}" class="z leicht"/><path d="${bogen(142,W(26),W(55))}" class="z gutmatt"/><path d="${bogen(142,W(26),W(55))}" class="z gut"/><path d="${bogen(142,W(56),W(100))}" class="z stark"/><g stroke="#e8edee">${t}</g><path class="zeig"/><circle r="13" class="knopf"/><text x="12" y="136" class="dzahl">0</text><text x="13" y="157" class="wort">kein Druck</text></svg></div>`);
  this.knopf=$('.knopf',this.el);this.zeiger=$('.zeig',this.el);this.gut=$('.gut',this.el);this.zahl=$('.dzahl',this.el);this.wort=$('.wort',this.el);
  let id=-1,w=0;const winkel=(e:PointerEvent)=>{const r=this.el.getBoundingClientRect();return Math.atan2(e.clientX-r.left,r.bottom-e.clientY)*180/Math.PI;};
  this.el.addEventListener('pointerdown',e=>{if(id>=0)return;e.preventDefault();id=e.pointerId;this.el.setPointerCapture(id);w=winkel(e);const p=(w-4)/.86,r=this.el.getBoundingClientRect(),R=Math.hypot(e.clientX-r.left,r.bottom-e.clientY)/r.width*170;if(R>112&&Math.abs(p-this.s.s.druck)>14&&e.pointerType==='mouse')this.s.setzeDruck(p);this.el.classList.add('an');});
  this.el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const n=winkel(e);this.s.setzeDruck(this.s.s.druck+(n-w)/.86);w=n;});
  for(const n of['pointerup','pointercancel','lostpointercapture']as const)this.el.addEventListener(n,e=>{if(e.pointerId===id){id=-1;this.el.classList.remove('an');}});
  this.el.addEventListener('wheel',e=>{e.preventDefault();this.s.setzeDruck(this.s.s.druck-Math.sign(e.deltaY)*2);},{passive:false});}
 zeichne(){const s=this.s.s,d=s.druck,g=this.s.hilfe?s.stifte[this.s.sel].falsch?LOESE_DRUCK:s.grenze:55,key=d.toFixed(1)+g.toFixed(1)+s.offen;if(key===this.alt)return;this.alt=key;
  const[x,y]=punkt(0,170,142,W(d));attr(this.knopf,'transform',`translate(${x} ${y})`);attr(this.zeiger,'d',`M${punkt(0,170,104,W(d))}L${x} ${y}`);attr(this.gut,'d',bogen(142,W(26),W(klemm(g,27,55))));
  text(this.zahl,String(Math.round(d)));const viel=s.zone==='richtig'&&d>g;text(this.wort,d<1?'kein Druck':s.zone==='leicht'?'zu leicht':s.zone==='stark'?'zu stark':viel?'etwas viel':'richtig');this.el.dataset.zone=viel?'viel':s.zone;attr(this.el,'aria-valuenow',String(Math.round(d)));attr(this.el,'aria-valuetext',`${Math.round(d)}, ${this.wort.textContent}`);}
}
/** Rechter Daumen: hoch und runter schiebt das Werkzeug, nach links hebt es an. */
export class Griff{
 readonly el:HTMLElement;private art='';private knopf!:SVGElement;private n=0;private hin:HTMLElement;private weg=0;private mal=0;private zuletzt=0;
 private y=(i:number)=>150-i*126/(this.n-1);
 constructor(private s:Spiel){
  this.el=bau('<div class="griff" role="group" aria-label="Werkzeug führen"><svg viewBox="0 0 170 170"></svg><span class="griffhin"></span></div>');this.hin=$('.griffhin',this.el);
  let id=-1,x=0,y=0,t0=0,h0=0,achse='';const mass=()=>this.el.getBoundingClientRect().width/170;
  this.el.addEventListener('pointerdown',e=>{if(id>=0)return;e.preventDefault();id=e.pointerId;this.el.setPointerCapture(id);x=e.clientX;y=e.clientY;t0=s.tiefe;h0=s.hoch;achse='';this.weg=0;this.zuletzt=y;this.el.classList.add('an');if(s.einzel)s.tast=null;});
  this.el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dx=(x-e.clientX)/mass(),dy=(y-e.clientY)/mass(),raster=126/(s.s.n-1);
   if(s.einzel){if(!achse&&Math.hypot(dx,dy)>5)achse=Math.abs(dy)>Math.abs(dx)?'tief':'hub';
    if(achse==='tief'){s.setzeTiefe(t0+dy/raster);if(dx>14&&Math.abs(dx)>Math.abs(dy)*1.3||(dx>22&&Math.abs(e.movementX)>Math.abs(e.movementY)*2)){achse='hub';x=e.clientX;}}
    else if(achse==='hub'){const h=dx/62*s.hubMass;s.hebe(h>0?h:0);if(dx<2&&Math.abs(dy)>12){s.hebe(null);achse='tief';t0=s.tiefe;y=e.clientY;}}}
   else if(s.harke){s.setzeTiefe(t0+dy/raster);s.hoch=klemm(h0+dx*1.1,0,100);this.weg+=Math.abs(e.clientY-this.zuletzt)/mass();this.zuletzt=e.clientY;if(this.weg>95){this.weg=0;s.zug();}}
   else if(dy<-26){id=-1;this.el.classList.remove('an');s.ziehe();}});
  for(const n of['pointerup','pointercancel','lostpointercapture']as const)this.el.addEventListener(n,e=>{if(e.pointerId!==id)return;id=-1;this.el.classList.remove('an');if(++this.mal>3)this.el.classList.add('kennt');s.hebe(null);if(s.w.k==='hook')s.setzeTiefe(Math.round(s.tiefe));});}
 private bau(){const s=this.s,a=s.einzel?'einzel':s.harke?'harke':'aus',k=a+s.s.n;if(k===this.art)return;this.art=k;this.mal=0;this.el.classList.remove('kennt');this.n=s.s.n;const svg=$<SVGElement>('svg',this.el),kopf='<path d="M14 170A156 156 0 0 1 170 14V170z" class="grund"/>';
  const kn=(d:string)=>`<g class="kn"><circle r="19" class="knopf"/><path d="${d}" class="pf"/></g>`;
  if(a==='einzel')svg.innerHTML=kopf+Array.from({length:this.n},(_,i)=>{const y=this.y(i),l=Math.max(52,170-Math.sqrt(Math.max(0,140*140-(170-y)**2)));return`<path d="M${l.toFixed(0)} ${y}H146" class="raste" data-r="${i}"/><text x="157" y="${y+5}" data-n="${i}">${i+1}</text>`;}).join('')+`<path d="M146 ${this.y(0)+4}V${this.y(this.n-1)-4}" class="schiene"/>`+kn('M-6-5l-5 5 5 5M6-5l5 5-5 5');
  else if(a==='harke')svg.innerHTML=kopf+`<path d="M44 156H76" class="hz schl"/><path d="M78 156H126" class="hz gut"/><path d="M128 156H150" class="hz matt"/><path d="M146 146V28" class="schiene"/><path d="M140 38l6-10 6 10M140 136l6 10 6-10" class="schiene" fill="none"/>`+kn('M-5-6l5-5 5 5M-5 6l5 5 5-5');
  else svg.innerHTML=kopf+'<path d="M112 40V146" class="schiene"/><path d="M103 134l9 12 9-12" class="schiene" fill="none"/>'+kn('M-6-2l6 7 6-7');
  text(this.hin,a==='einzel'?'schieben · heben':a==='harke'?'auf und ab ziehen':'nach unten ziehen');this.knopf=$('.kn',this.el);}
 zeichne(){this.bau();const s=this.s;let x=114,y=100;if(s.einzel){y=this.y(klemm(s.tiefe,0,this.n-1));x=126-(s.hub??0)*62/s.hubMass;const i=s.sel;this.el.querySelectorAll('[data-r]').forEach((e,k)=>e.classList.toggle('an',k===i));this.el.querySelectorAll('[data-n]').forEach((e,k)=>e.classList.toggle('an',k===i));}
  else if(s.harke){y=87-(s.tiefe-(this.n-1)/2)/(this.n-1)*118;x=146-s.hoch;}else y=62+(s.s.ziehtRest?Math.min(70,s.s.ziehtRest*40):0);
  attr(this.knopf,'transform',`translate(${klemm(x,32,150).toFixed(1)} ${klemm(y,22,150).toFixed(1)})`);}
}
