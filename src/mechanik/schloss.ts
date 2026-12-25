import type {Mischung,SchlossArt} from './arten';
import {RILLE,type StiftArt} from '../daten/stiftform';
export type Zone='leicht'|'richtig'|'stark';
export type Gefuehl='weich'|'klemmt'|'hakt'|'fest'|'gesetzt'|'overset'|'locker'|'falsch';
export type Stoerung='locker'|'zurueck'|'overset'|'falsch';
export type Zustand='frei'|'bindet'|'falschGesetzt'|'gesetzt'|'überdrückt';
/** L: Länge des Kernstifts, d: Hub bis zur Scherlinie, v: Geschwindigkeit beim Zurückfedern. */
export class Stift{
 hub=0;zustand:Zustand='frei';v=0;
 locker=false;                           // liegt nur auf der Kante (Übung)
 rille=0;                                // gezahnt: so viele Rillen sind schon eingerastet
 pause=0;dreht=false;gewuerfelt=false;   // Ablauf beim Lösen eines falsch gesetzten Stifts
 constructor(readonly L:number,readonly d:number,readonly seite:1|-1,public art:StiftArt,readonly rillen=0){}
 get set(){return this.zustand==='gesetzt';}
 get over(){return this.zustand==='überdrückt';}
 get falsch(){return this.zustand==='falschGesetzt';}
 /** Hub, bei dem die Taille an der Scherlinie einrastet */
 get hubFalsch(){return this.d-FALSCH_TIEFE;}
 /** Hub, bei dem die k-te Rille (ab 1) einrastet */
 hubRille(k:number){return this.d-RILLE*(this.rillen+1-k);}
 /** Bis hierhin sinkt der Stift, wenn ihn niemand hebt */
 get ruhe(){return this.falsch?this.hubFalsch:this.rille?this.hubRille(this.rille):0;}
 /** 0 = steht im falschen Klick, 1 = echte Höhe erreicht */
 get weg(){return this.falsch?klemm((this.hub-this.hubFalsch)/(FALSCH_TIEFE-.02),0,1):0;}
}
export type Ereignis=
 |{typ:'klick'|'falsch'|'rille'|'zurueck'|'haengt'|'prellt'|'hakt'|'daneben';i:number}
 |{typ:'overset';i:number;schnell?:boolean}
 |{typ:'faellt';i:number;durch?:'rueckdrehen'}
 |{typ:'offen'}|{typ:'restRaus'}
 |{typ:'zug';ergebnis:ZugErgebnis;treffer:number[]};
export type ZugErgebnis='treffer'|'leicht'|'blockiert'|'verhakt'|'schwach'|'keiner'|'hakt'|'falsch';
export interface Eingabe{i:number;hub:number|null;daneben?:boolean}
export interface Harke{hit:[number,number];hoch:number;form:string}

export const YB=-1.6;                    // Unterkante des Kernstifts in Ruhe, Scherlinie bei 0
export const GRENZE_LEICHT=25,GRENZE_RICHTIG=55,LOESE_DRUCK=38;
export const FALSCH_TIEFE=.28,FALSCH_GRAD:Partial<Record<StiftArt,number>>={spule:4,pilz:2},RUECKFALL=.3,ZU_SCHNELL=.34;
const GRAD=Math.PI/180,SPEZIAL:StiftArt[]=['spule','pilz','gezahnt'];
const LAENGEN=[.7,1,.58,.85,.75,.64,.92],WEGE=[.3,.46,.24,.4,.34,.5,.28],LASTGRENZE=62,LASTZUWACHS=.75;
const klemm=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const zu=(v:number,t:number,s:number)=>v<t?Math.min(t,v+s):Math.max(t,v-s);
/** Gerechnet wird mit der ganzen Zahl, die auch die Anzeige nennt. */
export const zoneVon=(d:number):Zone=>Math.round(d)<=GRENZE_LEICHT?'leicht':Math.round(d)<=GRENZE_RICHTIG?'richtig':'stark';
/** Reproduzierbarer Zufall für Tests */
export function zufall(saat:number){return()=>{saat=(saat+0x6d2b79f5)|0;let t=Math.imul(saat^saat>>>15,1|saat);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

export class Schloss{
 druck=0;stifte:Stift[]=[];folge:number[]=[];gesetztFolge:number[]=[];offen=false;zeit=0;
 rest=false;ziehtRest=0;                 // abgebrochener Schlüssel im Kanal
 zug:{t:number;h:Harke}|null=null;
 private fallT=0;private zugSeite:1|-1=1;private war={daneben:false,hakt:false,haengt:false};
 readonly n:number;
 constructor(readonly art:SchlossArt,n?:number,readonly rnd:()=>number=Math.random,readonly mischung:Mischung=art.mischung??'standard'){this.n=n??art.anzahl[0];this.neu();}
 private mische<T>(a:T[]){for(let i=a.length-1;i>0;i--){const j=this.rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
 /** Bestückung in zufälliger Reihenfolge */
 private bestueckung():StiftArt[]{
  if(this.art.familie==='platte')return Array(this.n).fill('standard');
  const s=()=>SPEZIAL[this.rnd()*3|0],m=this.mischung;let a:StiftArt[]=[];
  if(this.art.fest)a=[...this.art.fest];else if(m==='spule1')a=['spule'];else if(m==='gemischt')a=this.mische([...SPEZIAL]).slice(0,2+(this.rnd()<.5?1:0));else if(m==='spezial')a=Array.from({length:this.n},s);
  while(a.length<this.n)a.push('standard');return this.mische(a);
 }
 neu(){
  const alt=this.folge.join(),idx=Array.from({length:this.n},(_,i)=>i);
  do this.folge=this.mische([...idx]);while(this.folge.join()===alt);
  const platte=this.art.familie==='platte',masse=this.mische([...(platte?WEGE:LAENGEN),...(this.n>7?[.8]:[])]),arten=this.bestueckung();
  this.stifte=idx.map(i=>new Stift(platte?0:masse[i],platte?masse[i]:-YB-masse[i],this.art.beidseitig&&i%2?-1:1,arten[i],arten[i]==='gezahnt'?2+(this.rnd()*3|0):0));
  Object.assign(this,{druck:0,offen:false,zeit:0,gesetztFolge:[],zug:null,fallT:0,ziehtRest:0});
 }
 /** Hält frei und bindet auf dem Stand von Drehdruck und Reihenfolge. */
 private gleicheAb(){const b=this.zone==='leicht'||this.offen?-1:this.bindet;this.stifte.forEach((p,i)=>{if(p.zustand==='frei'||p.zustand==='bindet')p.zustand=i===b?'bindet':'frei';});}
 get zone(){return zoneVon(this.druck);}
 get gesetzt(){return this.stifte.filter(p=>p.set).length;}
 get overset(){return this.stifte.some(p=>p.over);}
 /** Der Stift, der gerade bindet. Ein überdrückter Stift blockiert alles. */
 get bindet(){return this.overset?-1:this.folge.find(i=>!this.stifte[i].set&&!this.stifte[i].falsch)??-1;}
 get falsche(){return this.stifte.filter(p=>p.falsch).length;}
 /** Nur bei leichtem Drehdruck lässt der Kern sich zurückdrücken. */
 get loesbar(){return this.zone==='richtig'&&Math.round(this.druck)<=LOESE_DRUCK;}
 /** Je mehr Stifte sitzen, desto mehr Last trägt der nächste. */
 get last(){return this.druck*(1+LASTZUWACHS*Math.min(1,this.gesetzt/(this.n-1)));}
 /** Höchster Drehdruck, bei dem sich der bindende Stift noch bewegen lässt. */
 get grenze(){return Math.min(GRENZE_RICHTIG,LASTGRENZE/(1+LASTZUWACHS*Math.min(1,this.gesetzt/(this.n-1))));}
 get hakt(){return this.zone==='richtig'&&this.bindet>=0&&this.druck>this.grenze;}
 /** Drehung des Kerns im Bogenmaß. Mehrere falsch gesetzte Stifte addieren sich nicht, der größte Winkel zählt. */
 get kernwinkel(){
  if(this.offen)return Math.PI/2;if(this.druck<=0)return 0;
  const f=this.stifte.filter(p=>p.falsch),max=Math.max(0,...f.map(p=>FALSCH_GRAD[p.art]??0)),weg=Math.max(0,...f.map(p=>p.weg)),r=this.stifte.reduce((n,p)=>n+(p.falsch||p.set?0:p.rille),0);
  return GRAD*((this.gesetzt*.3+r*.12)*(this.zone==='leicht'?.4:1)+max*(1-weg));
 }
 gefuehl(i:number):Gefuehl{
  const p=this.stifte[i];if(p.over)return'overset';if(this.zone==='stark')return'fest';if(p.set)return'gesetzt';if(p.falsch)return'falsch';
  if(this.zone==='richtig'&&i===this.bindet){if(p.locker)return'locker';return this.hakt?'hakt':'klemmt';}
  return'weich';
 }
 private raus(i:number){this.gesetztFolge=this.gesetztFolge.filter(x=>x!==i);}
 private setze(i:number,ev:Ereignis[]){const p=this.stifte[i];p.zustand='gesetzt';p.locker=false;p.rille=0;p.hub=Math.min(p.hub,p.d);p.v=0;this.raus(i);this.gesetztFolge.push(i);ev.push({typ:'klick',i});}
 private setzeFalsch(i:number,ev:Ereignis[]){const p=this.stifte[i];p.zustand='falschGesetzt';p.hub=p.hubFalsch;p.v=0;p.pause=.3;p.dreht=p.gewuerfelt=false;this.raus(i);this.gesetztFolge.push(i);ev.push({typ:'falsch',i});}
 private ueberdruecke(i:number,ev:Ereignis[],schnell=false){const p=this.stifte[i];p.zustand='überdrückt';p.locker=false;p.rille=0;p.hub=this.hubOver(p);p.v=0;this.raus(i);ev.push(schnell?{typ:'overset',i,schnell}:{typ:'overset',i});}
 private hubOver(p:Stift){return p.d+Math.min(.28,this.art.spielraum*.95);}
 private lasseFallen(i:number,ev:Ereignis[],durch?:'rueckdrehen'){const p=this.stifte[i];p.zustand='frei';p.rille=0;p.hub=Math.max(p.hub,.12);this.raus(i);ev.push(durch?{typ:'faellt',i,durch}:{typ:'faellt',i});}

 tick(dt:number,e:Eingabe):Ereignis[]{const ev:Ereignis[]=[],n=Math.max(1,Math.ceil(dt*120-1e-6));for(let k=0;k<n;k++)this.schritt(dt/n,e,ev);return ev;}
 private schritt(dt:number,e:Eingabe,ev:Ereignis[]){
  this.zeit+=dt;
  if(this.ziehtRest){this.ziehtRest+=dt;if(this.zone!=='leicht')this.ziehtRest=0;else if(this.ziehtRest>2){this.ziehtRest=0;this.rest=false;ev.push({typ:'restRaus'});}}
  if(this.offen)return;
  const z=this.zone,b=z==='richtig'?this.bindet:-1,druckt=e.hub!==null&&e.hub>.05;
  if(druckt&&e.daneben&&!this.war.daneben)ev.push({typ:'daneben',i:e.i});this.war.daneben=druckt&&!!e.daneben;
  if(z==='leicht')this.fallen(dt,ev);else this.fallT=0;
  let hakt=false,haengt=false;
  if(z!=='stark')this.stifte.forEach((p,i)=>{
   if(p.over){p.hub=this.hubOver(p);return;}
   let r=e.i===i&&!e.daneben?e.hub:null;
   if(p.falsch){haengt=this.hebeFalsche(p,i,dt,z==='richtig'&&!this.zug?r:null,ev)||haengt;return;}
   if(p.rille&&i!==b)p.rille=0;
   if(this.zug&&!p.set)r=Math.abs(Math.sin(this.zeit*28+i*1.7))*(.15+this.zug.h.hoch/160)*(this.art.familie==='platte'?.4:1);
   if(r===null){
    if(i===b){p.hub=zu(p.hub,p.ruhe,dt*.8);p.v=0;}
    else if(p.set){p.hub=zu(p.hub,0,dt*5);p.v=0;}
    else if(p.hub>0||p.v){p.v+=(-160*p.hub-7*p.v)*dt;p.hub+=p.v*dt;if(p.hub<0){p.hub=0;const s=Math.abs(p.v);p.v=s>.6?s*.45:0;if(s>1.2)ev.push({typ:'prellt',i});}}
    return;
   }
   p.v=0;r=klemm(r,i===b?p.ruhe:0,p.d+.5);
   let tempo=5;
   if(i===b&&r>p.hub){
    const f=this.druck/this.grenze;
    if(f>1){tempo=0;if(!this.zug&&r>p.hub+.08)hakt=true;}
    else if(p.art==='pilz')tempo=.42*(1.3-.6*f*f);          // schwammig: gleichmäßig und langsam, kein Ruckeln
    else if(p.art==='gezahnt')tempo=(Math.sin(this.zeit*38)>0?1.3:.5)*(1.25-.6*f*f);
    else tempo=(Math.sin(this.zeit*38)>0?1.15:.1)*(1.3-.85*f*f);
    if(p.rille&&tempo&&!this.zug&&r-p.hub>ZU_SCHNELL){this.ueberdruecke(i,ev,true);return;}
   }
   p.hub=zu(p.hub,r,dt*tempo);
   if(z!=='richtig'||this.zug)return;
   if(i===b&&p.rille<p.rillen&&p.hub>=p.hubRille(p.rille+1)){p.rille++;ev.push({typ:'rille',i});}
   if(i===b&&FALSCH_GRAD[p.art]&&p.hub>=p.hubFalsch)this.setzeFalsch(i,ev);
   else if(i===b&&!p.set&&p.hub>=p.d-.04)this.setze(i,ev);
   else if(i!==b&&p.hub>p.d+this.art.spielraum)this.ueberdruecke(i,ev);
  });
  if(hakt&&!this.war.hakt)ev.push({typ:'hakt',i:e.i});this.war.hakt=hakt;
  if(haengt&&!this.war.haengt)ev.push({typ:'haengt',i:e.i});this.war.haengt=haengt;
  if(this.zug){this.zug.t+=dt;if(this.zug.t>.6)this.endeZug(ev);}
  if(this.zone!=='leicht'&&this.gesetzt===this.n){this.offen=true;ev.push({typ:'offen'});}
  this.gleicheAb();
 }
 /** Falsch gesetzter Stift: Weiterheben drückt den Kern zurück, erst danach kommt der echte Klick. Rückgabe: hängt er? */
 private hebeFalsche(p:Stift,i:number,dt:number,r:number|null,ev:Ereignis[]){
  p.pause=Math.max(0,p.pause-dt);p.v=0;
  if(r===null||r<p.hub){p.hub=zu(p.hub,Math.max(p.hubFalsch,r??0),dt*.8);if(p.weg===0)p.dreht=false;return false;}
  if(p.pause||r<=p.hub+.01)return false;
  if(!this.loesbar)return r>p.hub+.06;
  p.hub=zu(p.hub,Math.min(r,p.d),dt*(p.art==='pilz'?.17:Math.sin(this.zeit*30)>0?.46:.18));
  if(!p.dreht){p.dreht=true;ev.push({typ:'zurueck',i});}
  if(p.weg>.5&&!p.gewuerfelt){p.gewuerfelt=true;const a=this.stifte.flatMap((q,k)=>q.set?[k]:[]);if(a.length&&this.rnd()<RUECKFALL)this.lasseFallen(a[this.rnd()*a.length|0],ev,'rueckdrehen');}
  if(p.weg>=1)this.setze(i,ev);
  return false;
 }
 /** Zu wenig Druck: überdrückte Stifte lösen sich zuerst, dann fallen gesetzte einzeln zurück. */
 private fallen(dt:number,ev:Ereignis[]){
  const o=this.stifte.findIndex(p=>p.over),i=o>=0?o:this.gesetztFolge[this.gesetztFolge.length-1];
  if(i===undefined){this.stifte.forEach(p=>{p.locker=false;p.rille=0;});return;}
  this.fallT+=dt;if(this.fallT<(this.druck>12?.5:this.druck>0?.25:.1))return;
  this.fallT=0;this.lasseFallen(i,ev);
 }
 /** Ein Zug mit der Harke. Rückgabe: ob er begonnen hat. */
 harken(h:Harke){if(this.offen||this.zug||this.zone==='stark')return false;this.zug={t:0,h};return true;}
 private endeZug(ev:Ereignis[]){
  const h=this.zug!.h;this.zug=null;const fertig=(ergebnis:ZugErgebnis,treffer:number[]=[])=>{ev.push({typ:'zug',ergebnis,treffer});};
  if(this.zone!=='richtig')return fertig('leicht');if(this.overset)return fertig('blockiert');
  const frei=this.folge.filter(i=>!this.stifte[i].set);
  if(h.hoch>65){this.mische([...frei]).slice(0,1+(this.rnd()<.5?1:0)).forEach(i=>this.ueberdruecke(i,ev));return fertig('verhakt');}
  if(h.hoch<20)return fertig('schwach');
  const[a,b]=this.art.harke?.[h.form as 'long']??h.hit;let n=a+(this.rnd()*(b-a+1)|0);const tr:number[]=[];let falsch=false;
  this.zugSeite=this.zugSeite===1?-1:1;if(n&&this.hakt)return fertig('hakt');
  while(n-->0){const i=this.bindet;if(i<0||this.hakt)break;const p=this.stifte[i];
   if(this.art.beidseitig&&h.form!=='ball'&&p.seite!==this.zugSeite&&tr.length)break;   // nur die Doppelkugel trifft beide Seiten
   if(p.art!=='standard'){                                 // Sicherheitsstifte höchstens falsch, nie echt
    if(FALSCH_GRAD[p.art]&&this.rnd()<.6){this.setzeFalsch(i,ev);falsch=true;continue;}
    break;}
   this.setze(i,ev);tr.push(i);}
  fertig(tr.length?'treffer':falsch?'falsch':'keiner',tr);
 }
 restZiehen(){if(!this.rest||this.ziehtRest||this.zone!=='leicht')return false;this.ziehtRest=.0001;return true;}
 /** Übung „Der letzte Stift hakt": alles sitzt, nur einer macht Ärger. */
 stelleStoerung(s:Stoerung){
  this.neu();const k=this.folge[this.n-1],p=this.stifte[k];
  this.folge.slice(0,-1).forEach(i=>{this.stifte[i].zustand='gesetzt';this.gesetztFolge.push(i);});
  if(s==='overset'){p.zustand='überdrückt';p.hub=this.hubOver(p);}
  else if(s==='falsch'){if(!FALSCH_GRAD[p.art])p.art='spule';p.zustand='falschGesetzt';p.hub=p.hubFalsch;this.gesetztFolge.push(k);}
  else p.locker=s==='locker';
  this.druck=42;this.gleicheAb();return k;
 }
}
