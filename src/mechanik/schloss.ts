import type {SchlossArt} from './arten';
export type Zone='leicht'|'richtig'|'stark';
export type Gefuehl='weich'|'klemmt'|'hakt'|'fest'|'gesetzt'|'overset'|'locker'|'faengt';
export type Stoerung='locker'|'zurueck'|'overset';
export interface Stift{L:number;d:number;h:number;v:number;seite:1|-1;spule:boolean;set:boolean;over:boolean;locker:boolean;fang:boolean}
export type Ereignis=
 |{typ:'klick'|'overset'|'faellt'|'faengt'|'prellt'|'hakt'|'daneben';i:number}
 |{typ:'offen'}|{typ:'restRaus'}
 |{typ:'zug';ergebnis:ZugErgebnis;treffer:number[]};
export type ZugErgebnis='treffer'|'leicht'|'blockiert'|'verhakt'|'schwach'|'keiner'|'hakt';
export interface Eingabe{i:number;hub:number|null;daneben?:boolean}
export interface Harke{hit:[number,number];hoch:number;form:string}

export const YB=-1.6;                    // Unterkante des Kernstifts in Ruhe, Scherlinie bei 0
export const GRENZE_LEICHT=25,GRENZE_RICHTIG=55,FANG_DRUCK=36;
const LAENGEN=[.7,1,.58,.85,.75,.64,.92],WEGE=[.3,.46,.24,.4,.34,.5,.28],LASTGRENZE=62,LASTZUWACHS=.75;
const klemm=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const zu=(v:number,t:number,s:number)=>v<t?Math.min(t,v+s):Math.max(t,v-s);
export const zoneVon=(d:number):Zone=>d<=GRENZE_LEICHT?'leicht':d<=GRENZE_RICHTIG?'richtig':'stark';
/** Reproduzierbarer Zufall für Tests */
export function zufall(saat:number){return()=>{saat=(saat+0x6d2b79f5)|0;let t=Math.imul(saat^saat>>>15,1|saat);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

export class Schloss{
 druck=0;stifte:Stift[]=[];folge:number[]=[];gesetztFolge:number[]=[];offen=false;zeit=0;
 rest=false;ziehtRest=0;                 // abgebrochener Schlüssel im Kanal
 zug:{t:number;h:Harke}|null=null;
 private fallT=0;private zugSeite:1|-1=1;private war={daneben:false,hakt:false};
 readonly n:number;
 constructor(readonly art:SchlossArt,n?:number,readonly rnd:()=>number=Math.random){this.n=n??art.anzahl[0];this.neu();}
 private mische<T>(a:T[]){for(let i=a.length-1;i>0;i--){const j=this.rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
 neu(){
  const alt=this.folge.join(),idx=Array.from({length:this.n},(_,i)=>i);
  do this.folge=this.mische([...idx]);while(this.folge.join()===alt);
  const platte=this.art.familie==='platte',masse=this.mische([...(platte?WEGE:LAENGEN)]),spulen=this.mische([...idx]).slice(0,this.art.spulen??0);
  this.stifte=idx.map(i=>({L:platte?0:masse[i],d:platte?masse[i]:-YB-masse[i],h:0,v:0,seite:this.art.beidseitig&&i%2?-1:1,spule:spulen.includes(i),set:false,over:false,locker:false,fang:false}));
  Object.assign(this,{druck:0,offen:false,zeit:0,gesetztFolge:[],zug:null,fallT:0,ziehtRest:0});
 }
 get zone(){return zoneVon(this.druck);}
 get gesetzt(){return this.stifte.filter(p=>p.set).length;}
 get overset(){return this.stifte.some(p=>p.over);}
 /** Der Stift, der gerade bindet. Ein überdrückter Stift blockiert alles. */
 get bindet(){return this.overset?-1:this.folge.find(i=>!this.stifte[i].set)??-1;}
 /** Je mehr Stifte sitzen, desto mehr Last trägt der nächste. */
 get last(){return this.druck*(1+LASTZUWACHS*Math.min(1,this.gesetzt/(this.n-1)));}
 /** Höchster Drehdruck, bei dem sich der bindende Stift noch bewegen lässt. */
 get grenze(){return Math.min(GRENZE_RICHTIG,LASTGRENZE/(1+LASTZUWACHS*Math.min(1,this.gesetzt/(this.n-1))));}
 get hakt(){return this.zone==='richtig'&&this.bindet>=0&&this.druck>this.grenze;}
 get kernwinkel(){
  if(this.offen)return Math.PI/2;if(this.zone==='leicht')return this.gesetzt*.006;
  const f=this.stifte.find(p=>p.fang&&!p.set);return this.gesetzt*.018+(f?.1-Math.max(0,f.h-(f.d-.28))*.32:0)-(this.overset?.03:0);
 }
 gefuehl(i:number):Gefuehl{
  const p=this.stifte[i];if(p.over)return'overset';if(this.zone==='stark')return'fest';if(p.set)return'gesetzt';
  if(this.zone==='richtig'&&i===this.bindet){if(p.locker)return'locker';if(p.fang&&this.druck>FANG_DRUCK)return'faengt';return this.hakt?'hakt':'klemmt';}
  return'weich';
 }
 private setze(i:number,ev:Ereignis[]){const p=this.stifte[i];p.set=true;p.locker=p.fang=false;p.h=Math.min(p.h,p.d);p.v=0;this.gesetztFolge.push(i);ev.push({typ:'klick',i});}
 private ueberdruecke(i:number,ev:Ereignis[]){const p=this.stifte[i];p.over=true;p.set=p.locker=p.fang=false;p.h=p.d+Math.min(.28,this.art.spielraum*.95);p.v=0;this.gesetztFolge=this.gesetztFolge.filter(x=>x!==i);ev.push({typ:'overset',i});}

 tick(dt:number,e:Eingabe):Ereignis[]{const ev:Ereignis[]=[],n=Math.max(1,Math.ceil(dt*120-1e-6));for(let k=0;k<n;k++)this.schritt(dt/n,e,ev);return ev;}
 private schritt(dt:number,e:Eingabe,ev:Ereignis[]){
  this.zeit+=dt;
  if(this.ziehtRest){this.ziehtRest+=dt;if(this.zone!=='leicht')this.ziehtRest=0;else if(this.ziehtRest>2){this.ziehtRest=0;this.rest=false;ev.push({typ:'restRaus'});}}
  if(this.offen)return;
  const z=this.zone,b=z==='richtig'?this.bindet:-1,druckt=e.hub!==null&&e.hub>.05;
  if(druckt&&e.daneben&&!this.war.daneben)ev.push({typ:'daneben',i:e.i});this.war.daneben=druckt&&!!e.daneben;
  if(z==='leicht')this.fallen(dt,ev);else this.fallT=0;
  let hakt=false;
  if(z!=='stark')this.stifte.forEach((p,i)=>{
   if(p.over){p.h=p.d+Math.min(.28,this.art.spielraum*.95);return;}
   let r=e.i===i&&!e.daneben?e.hub:null;
   if(this.zug&&!p.set)r=Math.abs(Math.sin(this.zeit*28+i*1.7))*(.15+this.zug.h.hoch/160)*(this.art.familie==='platte'?.4:1);
   if(r===null){
    if(i===b){p.h=zu(p.h,0,dt*.8);p.v=0;}
    else if(p.set){p.h=zu(p.h,0,dt*5);p.v=0;}
    else if(p.h>0||p.v){p.v+=(-160*p.h-7*p.v)*dt;p.h+=p.v*dt;if(p.h<0){p.h=0;const s=Math.abs(p.v);p.v=s>.6?s*.45:0;if(s>1.2)ev.push({typ:'prellt',i});}}
    if(p.fang&&p.h<p.d-.32)p.fang=false;
    return;
   }
   p.v=0;r=klemm(r,0,p.d+.5);
   let tempo=5;
   if(i===b&&r>p.h){
    const f=this.druck/this.grenze;
    if(f>1){tempo=0;if(!this.zug&&r>p.h+.08)hakt=true;}
    else tempo=(Math.sin(this.zeit*38)>0?1.15:.1)*(1.3-.85*f*f);
    if(p.spule&&p.h>=p.d-.28&&!this.zug){if(!p.fang){p.fang=true;ev.push({typ:'faengt',i});}tempo=this.druck>FANG_DRUCK?0:tempo*.6;}
   }
   p.h=zu(p.h,r,dt*tempo);
   if(z!=='richtig'||this.zug)return;
   if(i===b&&!p.set&&p.h>=p.d-.04)this.setze(i,ev);
   else if(i!==b&&p.h>p.d+this.art.spielraum)this.ueberdruecke(i,ev);
  });
  if(hakt&&!this.war.hakt)ev.push({typ:'hakt',i:e.i});this.war.hakt=hakt;
  if(this.zug){this.zug.t+=dt;if(this.zug.t>.6)this.endeZug(ev);}
  if(this.druck>GRENZE_LEICHT&&this.gesetzt===this.n){this.offen=true;ev.push({typ:'offen'});}
 }
 /** Zu wenig Druck: überdrückte Stifte lösen sich zuerst, dann fallen gesetzte einzeln zurück. */
 private fallen(dt:number,ev:Ereignis[]){
  const o=this.stifte.findIndex(p=>p.over),i=o>=0?o:this.gesetztFolge[this.gesetztFolge.length-1];
  if(i===undefined){this.stifte.forEach(p=>p.locker=p.fang=false);return;}
  this.fallT+=dt;if(this.fallT<(this.druck>12?.5:this.druck>0?.25:.1))return;
  this.fallT=0;const p=this.stifte[i];p.set=p.over=false;p.h=Math.max(p.h,.12);this.gesetztFolge=this.gesetztFolge.filter(x=>x!==i);ev.push({typ:'faellt',i});
 }
 /** Ein Zug mit der Harke. Rückgabe: ob er begonnen hat. */
 harken(h:Harke){if(this.offen||this.zug||this.zone==='stark')return false;this.zug={t:0,h};return true;}
 private endeZug(ev:Ereignis[]){
  const h=this.zug!.h;this.zug=null;const fertig=(ergebnis:ZugErgebnis,treffer:number[]=[])=>{ev.push({typ:'zug',ergebnis,treffer});};
  if(this.zone!=='richtig')return fertig('leicht');if(this.overset)return fertig('blockiert');
  const frei=this.folge.filter(i=>!this.stifte[i].set);
  if(h.hoch>65){this.mische([...frei]).slice(0,1+(this.rnd()<.5?1:0)).forEach(i=>this.ueberdruecke(i,ev));return fertig('verhakt');}
  if(h.hoch<20)return fertig('schwach');
  const[a,b]=this.art.harke?.[h.form as 'long']??h.hit;let n=a+(this.rnd()*(b-a+1)|0);const tr:number[]=[];
  this.zugSeite=this.zugSeite===1?-1:1;if(n&&this.hakt)return fertig('hakt');
  while(n-->0){const i=this.bindet;if(i<0||this.hakt)break;const p=this.stifte[i];
   if(this.art.beidseitig&&h.form!=='ball'&&p.seite!==this.zugSeite&&tr.length)break;   // nur die Doppelkugel trifft beide Seiten
   if(p.spule&&this.rnd()>.12)break;                       // Harken bleiben an Spulenstiften hängen
   this.setze(i,ev);tr.push(i);}
  fertig(tr.length?'treffer':'keiner',tr);
 }
 restZiehen(){if(!this.rest||this.ziehtRest||this.zone!=='leicht')return false;this.ziehtRest=.0001;return true;}
 /** Übung „Der letzte Stift hakt": alles sitzt, nur einer macht Ärger. */
 stelleStoerung(s:Stoerung){
  this.neu();const k=this.folge[this.n-1],p=this.stifte[k];
  this.folge.slice(0,-1).forEach(i=>{this.stifte[i].set=true;this.gesetztFolge.push(i);});
  if(s==='overset'){p.over=true;p.h=p.d+Math.min(.28,this.art.spielraum*.95);}else p.locker=s==='locker';
  this.druck=42;return k;
 }
}
