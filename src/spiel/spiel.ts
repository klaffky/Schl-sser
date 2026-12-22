import {art,type SchlossId} from '../mechanik/arten';
import {Schloss,YB,type Ereignis,type Gefuehl,type Stoerung} from '../mechanik/schloss';
import {WERKZEUGE,istEinzel,istHarke} from '../daten/werkzeuge';
import type {Studio} from '../szene/studio';
import {pinX,PLATTE_KONTAKT,type Sicht} from '../szene/schloss3d';
import type {Lage} from '../szene/werkzeug3d';
import {Ton,vibriere} from '../ton/ton';
import {stufe,bestKey,sichere,ERFOLGE,type Stand,type StufeDef,type StufeId,type Erfolg} from './daten';
export type FehlerArt='overset'|'gefallen'|'hakt'|'gewalt'|'daneben'|'diagnose';
export interface Protokoll{klicks:{i:number;t:number}[];fehler:{typ:FehlerArt;i:number;t:number}[];zuege:number}
export interface Ergebnis{zeit:number;p:Protokoll;rekord:boolean;alt?:number;neu:Erfolg[];stufe:StufeDef;sch:SchlossId;n:number}
export interface Hoerer{sagt(t:string,art?:'gut'|'warn'|'schlecht'):void;ereignis(e:Ereignis):void;fertig(e:Ergebnis):void;werkzeug():void;erfolg(e:Erfolg):void}
const klemm=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
/** Verbindet Eingabe, Mechanik, Ton, Szene und Wertung. Kennt keine Oberflächenelemente. */
export class Spiel{
 s!:Schloss;st:StufeDef=stufe('anzeige');zeit=0;laeuft=false;aktiv=false;p:Protokoll={klicks:[],fehler:[],zuege:0};offenT=0;
 wz=3;tiefe=0;private xIst=0;hub:number|null=null;private taste=false;hoch=40;zugX=0;
 fuehlt:{i:number;g:Gefuehl;t:number}|null=null;res:(Gefuehl|undefined)[]=[];private resKey='';tast:{i:number;t:number}|null=null;
 private lupeT=0;private loest:{alt:number;t:number}|null=null;private gewalt=false;private rettung=-1;private gemeldet=false;private tastTon=false;diagnose:{k:number;s:Stoerung}|null=null;
 constructor(readonly studio:Studio,readonly ton:Ton,readonly d:Stand,private h:Hoerer){}
 get w(){return WERKZEUGE[this.wz];}get einzel(){return istEinzel(this.w);}get sel(){return klemm(Math.round(this.tiefe),0,this.s.n-1);}
 get platte(){return this.s.art.familie==='platte';}
 get hilfe(){return this.st.id==='frei'?this.d.hilfe:this.st.id==='uebung'?!this.diagnose:this.st.hilfe;}
 get sicht():Sicht{if(this.s.offen)return'klar';if(this.st.id==='frei')return this.d.sicht;if(this.st.id==='uebung')return this.diagnose?'dicht':'klar';return this.st.dicht?'dicht':'klar';}
 lade(id:SchlossId,st:StufeId){this.st=stufe(st);const n=this.d.n[id]??art(id).anzahl[0];this.s=new Schloss(art(id),n);this.studio.setzeSchloss(this.s);this.zuruecksetzen();}
 neu(){this.s.neu();this.studio.setzeSchloss(this.s);this.zuruecksetzen();}
 stoere(a:Stoerung){const k=this.s.stelleStoerung(a);this.studio.setzeSchloss(this.s);this.zuruecksetzen();this.diagnose={k,s:a};this.laeuft=true;}
 private zuruecksetzen(){this.zeit=0;this.laeuft=false;this.offenT=0;this.gemeldet=false;this.p={klicks:[],fehler:[],zuege:0};this.hub=null;this.taste=false;this.fuehlt=null;this.res=[];this.tast=null;this.lupeT=0;this.loest=null;this.diagnose=null;this.rettung=-1;this.tiefe=klemm(this.tiefe,0,this.s.n-1);this.s.rest=this.w.k==='extract';this.studio.haenge.visible=true;}
 // ---- Eingaben
 setzeDruck(v:number){if(this.s.offen)return;this.loest=null;this.s.druck=klemm(v,0,100);if(v>0&&this.aktiv)this.laeuft=true;}
 loese(){if(this.s.offen||this.loest)return;this.loest={alt:this.s.druck,t:0};this.h.sagt('Spannhebel gelöst. Alle Stifte fallen zurück.');}
 setzeTiefe(v:number){if(this.hub!==null&&this.hub>.05)return;const a=this.sel;this.tast=null;this.tiefe=klemm(v,this.einzel&&this.w.k==='hook'?0:-.3,this.s.n-1+(this.w.k==='hook'?0:.3));if(a!==this.sel&&this.einzel)this.ton.tipp();}
 waehleStift(i:number){this.hub=null;this.tast=null;const a=this.sel;this.tiefe=klemm(i,0,this.s.n-1)+(this.w.k==='diamond'?(Math.random()*.5-.25):0);if(a!==this.sel)this.ton.tipp();}
 hebe(v:number|null){if(this.s.offen)return;this.tast=null;this.hub=v===null?null:Math.max(0,v);if(v===null)this.gewalt=false;}
 /** Taste gehalten: hebt gleichmäßig */
 halte(an:boolean){if(!this.einzel){if(an)this.w.k==='extract'?this.ziehe():this.zug();return;}if(an&&!this.taste){this.taste=true;this.hub=this.s.stifte[this.sel].h;}else if(!an){this.taste=false;this.hebe(null);}}
 get hubMass(){return(this.w.speed??.95)*(this.platte?.6:1);}
 zug(){if(this.s.offen||this.s.zug)return false;const w=this.w;if(this.s.harken({hit:w.hit!,hoch:this.hoch,form:w.v})){this.ton.harke();this.p.zuege++;this.studio.schloss.ruck=.015;return true;}
  if(this.s.zone==='stark'){this.ton.dumpf();this.fehler('gewalt',0);this.h.sagt('Zu viel Drehdruck. Die Harke bewegt nichts.','schlecht');}return false;}
 ziehe(){if(this.s.offen)return;if(!this.s.rest){this.s.rest=true;this.h.sagt('Ein neuer Schlüsselrest steckt im Kanal.');return;}if(this.s.restZiehen())this.ton.metall();else if(!this.s.ziehtRest){this.ton.kratzt();this.h.sagt('Der Rest klemmt. Unter Drehdruck halten ihn die Stifte fest.','schlecht');}}
 taste_ab(){if(this.s.offen)return;if(!this.einzel)this.waehleWerkzeug(3);this.hub=null;this.res=[];this.tast={i:0,t:0};this.tiefe=0;this.tastTon=false;}
 waehleWerkzeug(i:number){if(i===this.wz)return;this.wz=i;this.studio.werkzeuge.aktiv=i;this.hub=null;this.tast=null;this.taste=false;this.ton.metall();this.s.rest=this.w.k==='extract'&&!this.s.offen;if(this.einzel)this.tiefe=this.sel;else this.tiefe=this.s.n-1;
  if(!this.d.werkzeuge.includes(i)){this.d.werkzeuge.push(i);if(this.d.werkzeuge.length===12)this.erfolg('satz');sichere(this.d);}this.h.werkzeug();}
 // ---- Wertung
 fehler(typ:FehlerArt,i:number){this.p.fehler.push({typ,i,t:this.zeit});}
 erfolg(id:string){if(this.d.erfolge.includes(id))return null;const e=ERFOLGE.find(x=>x.id===id)!;this.d.erfolge.push(id);sichere(this.d);this.h.erfolg(e);return e;}
 private abschluss(){const d=this.d,id=this.s.art.id,neu:Erfolg[]=[],e=(x:string)=>{const r=this.erfolg(x);if(r)neu.push(r);};d.geoeffnet++;if(!d.auf.includes(id))d.auf.push(id);
  e('erstes');if(d.auf.length===5)e('alle');if(id==='profil')e('spule');let rekord=false,alt:number|undefined;
  if(this.st.wertung){const k=bestKey(id,this.s.n,this.st.id);alt=d.best[k];if(alt===undefined||this.zeit<alt){d.best[k]=this.zeit;rekord=true;}if(!this.p.fehler.length){e('sauber');d.fehlerfrei[k]=true;}if(this.zeit<=60&&this.s.n>=6)e('schnell');if(this.st.id==='ohne')e('ohne');if(this.st.id==='dicht')e('dicht');if(this.st.id==='gehoer')e('gehoer');}
  sichere(d);this.h.fertig({zeit:this.zeit,p:this.p,rekord,alt,neu,stufe:this.st,sch:id,n:this.s.n});}
 private auf(e:Ereignis){const{ton,studio,h}=this,s=this.s,teil=s.art.teil[0],vib=(m:number|number[])=>{if(this.d.vib)vibriere(m);};
  switch(e.typ){
   case'klick':this.p.klicks.push({i:e.i,t:this.zeit});this.d.klicks++;ton.klick(s.gesetzt/s.n);vib(18);studio.schloss.ruck=.05;if(!this.st.dicht||this.sicht==='klar')studio.blitze(e.i,0xffe2a0);
    if(this.hub!==null){this.hub=Math.max(0,s.stifte[e.i].d-.22);}
    if(this.einzel&&this.d.lupe&&this.aktiv&&s.gesetzt<s.n){this.lupeT=.62;studio.stift=e.i;}
    if(this.d.klicks===100)this.erfolg('hundert');h.sagt(`Klick! ${teil} ${e.i+1} sitzt.`,'gut');break;
   case'overset':ton.overset();vib([40,40,70]);studio.schloss.ruck=-.06;if(this.sicht!=='dicht')studio.blitze(e.i,0xff4a28);this.fehler('overset',e.i);this.rettung=s.gesetzt;h.sagt(`${teil} ${e.i+1} ist überdrückt. Druck kurz unter 26 senken, dann fällt er zurück.`,'schlecht');break;
   case'faellt':ton.fallen();vib(10);if(this.rettung>=0&&!s.overset&&s.gesetzt===this.rettung){if(this.rettung>=2)this.erfolg('retter');h.sagt(`${teil} ${e.i+1} ist frei. Jetzt wieder etwas mehr Druck.`,'gut');this.rettung=-1;}
    else if(!this.loest){this.fehler('gefallen',e.i);h.sagt(`Zu wenig Druck: ${teil} ${e.i+1} ist zurückgefallen.`,'warn');}break;
   case'faengt':ton.faengt();vib(8);if(this.st.text)h.sagt('Falscher Klick. Druck auf 26 bis 36 senken und weiter heben.','warn');break;
   case'prellt':ton.feder(.7);break;
   case'hakt':ton.dumpf();vib(25);if(!this.tast){this.fehler('hakt',e.i);if(this.st.text&&!this.diagnose)h.sagt(s.gesetzt===s.n-1?'Der letzte trägt die ganze Last. Etwas Druck wegnehmen.':'Zu viel Last auf diesem Stift. Etwas Druck wegnehmen.','warn');}break;
   case'daneben':ton.kratzt();this.fehler('daneben',e.i);h.sagt('Daneben. Die Spitze drückt gegen das Gehäuse.','schlecht');break;
   case'restRaus':ton.klick();vib(20);this.erfolg('rest');h.sagt('Der Schlüsselrest ist draußen.','gut');break;
   case'zug':h.sagt({treffer:`Treffer: ${e.treffer.map(i=>i+1).sort().join(', ')}`,leicht:'Ohne Drehdruck bleibt nichts liegen.',blockiert:'Ein überdrückter Stift blockiert. Druck kurz senken.',verhakt:'Harke verhakt. Zu viel Aufwärtsdruck.',schwach:'Zu wenig Aufwärtsdruck. Die Harke streift nur.',keiner:'Kein Treffer bei diesem Zug.',hakt:'Zu viel Last auf dem nächsten Stift. Druck senken.'}[e.ergebnis],e.ergebnis==='treffer'?'gut':e.ergebnis==='verhakt'?'schlecht':'warn');break;
   case'offen':this.offenT=0;this.hub=null;this.taste=false;this.tast=null;this.loest=null;ton.reiben(0);ton.offen(s.art.id==='vorhang');vib([30,60,30,300,60]);break;}
  h.ereignis(e);}
 private tastTonFuer(g:Gefuehl){const t=this.ton;if(g==='weich')t.feder(.6);else if(g==='gesetzt')t.gesetzt();else if(g==='locker'){t.gesetzt();t.feder(.5);}else if(g==='overset'||g==='fest'||g==='hakt')t.dumpf();}
 // ---- Takt
 tick(echt:number){
  this.lupeT=Math.max(0,this.lupeT-echt);const dt=echt*(this.lupeT>.08?.22:1),s=this.s;
  if(this.laeuft&&!s.offen&&this.aktiv)this.zeit+=dt;
  if(this.loest){this.loest.t+=dt;s.druck=this.loest.t<1?0:Math.min(this.loest.alt,(this.loest.t-1)*160);if(this.loest.t>1&&s.druck>=this.loest.alt)this.loest=null;}
  if(this.taste&&this.hub!==null)this.hub=Math.min(this.hub+dt*this.hubMass*1.05,s.stifte[this.sel].d+.5);
  let hub=this.hub;
  if(this.tast){const t=this.tast;t.t+=dt;this.tiefe=t.i;hub=t.t>.18&&t.t<.62?s.stifte[t.i].d*.5:null;if(t.t>1){this.tastTon=false;if(t.i===s.n-1){this.tast=null;if(this.st.text)this.h.sagt('Abgetastet. Der klemmende Stift ist markiert.');}else this.tast={i:t.i+1,t:0};}}
  const i=this.sel,off=pinX(0)+this.tiefe*.8-pinX(i),daneben=this.w.k==='diamond'&&!this.tast&&Math.abs(off)>(this.w.tol??.22),da=this.studio.werkzeuge.drin,druckt=this.einzel&&da&&hub!==null&&hub>.05&&!s.offen;
  for(const e of s.tick(dt,{i,hub:this.einzel&&da?hub:null,daneben}))this.auf(e);
  if(s.zug)this.zugX=-(1-Math.cos(s.zug.t/.6*2*Math.PI))/2*(this.w.travel!>2?1.6:.9);else this.zugX*=Math.exp(-dt*14);
  // Gefühl
  const key=[s.zone,s.gesetzt,s.overset,s.hakt].join();if(key!==this.resKey){this.resKey=key;this.res=[];}
  let reib=0;
  if(druckt&&!daneben){const g=s.gefuehl(i),neu=!this.fuehlt||this.fuehlt.i!==i||this.fuehlt.t<1.05;this.fuehlt={i,g,t:1.1};this.res[i]=g;if(neu&&(!this.tast||!this.tastTon)){this.tastTonFuer(g);this.tastTon=true;}if(g==='klemmt'||g==='faengt'||g==='locker')reib=(Math.sin(s.zeit*38)>0?1:.35)*(g==='locker'?.4:1);
   if(g==='fest'&&!this.gewalt&&!this.tast){this.gewalt=true;this.fehler('gewalt',i);this.h.sagt('Zu viel Drehdruck. Alles klemmt.','schlecht');}}
  else if(this.fuehlt&&(this.fuehlt.t-=dt)<=0)this.fuehlt=null;
  this.ton.reiben(reib,s.stifte[i]?.h/(s.stifte[i]?.d||1));
  if(s.offen){const a=this.offenT;this.offenT+=dt;if(!this.gemeldet&&a<3&&this.offenT>=3){this.gemeldet=true;this.abschluss();}}
  this.zeichne(dt,echt,i,hub,druckt,daneben);}
 private zeichne(dt:number,echt:number,i:number,hub:number|null,druckt:boolean,daneben:boolean){
  const s=this.s,pl=this.platte,p=s.stifte[i],ruhe=pl?PLATTE_KONTAKT:YB,st=this.studio;let l:Lage;
  if(this.einzel){const ziel=this.w.k==='hook'?pinX(i):pinX(0)+this.tiefe*.8;this.xIst+=(ziel-this.xIst)*(1-Math.exp(-dt*18));const heb=druckt?daneben?Math.min(hub!,.3):Math.min(hub!,p.h+.02):0,y=ruhe-.04+heb;l={x:this.xIst,y,schaft:(pl?-1.72:-2.12)+heb*(pl?.45:.32),seite:p.seite};}
  else{const ziel=pinX(s.n-1)+.5-(s.n-1-this.tiefe)*.8;this.xIst+=(ziel-this.xIst)*(1-Math.exp(-dt*18));const auf=s.zug?this.hoch/100*.3:0;l={x:this.xIst+this.zugX-(s.ziehtRest>.7?7*((s.ziehtRest-.7)/1.3)**2:0),y:(pl?this.w.k==='ball'?-1.5:-1.62:this.w.k==='extract'?-2:-2.12)+auf,schaft:0,seite:1};}
  st.werkzeuge.zeichne(echt,l,s.offen?Math.min(this.offenT*7,13):0);st.spanner.zeichne(s.offen?20:s.druck,this.d.oben,pl);
  st.spanner.gruppe.visible=!(this.w.k==='extract'&&s.druck<1);
  if(this.aktiv)st.blick=s.offen?(this.offenT>.25?'ganz':'arbeit'):this.lupeT>.2?'stift':st.blick==='etui'?'etui':'arbeit';
  st.sicht(this.sicht);const f=this.fuehlt&&this.st.text&&!this.diagnose?this.fuehlt.i:-1;
  st.schloss.zeichne(dt,{hilfe:this.hilfe&&this.aktiv,farbig:this.d.farbig&&this.st.id==='frei',fuehlt:f,zeit:s.zeit},this.offenT);
  const b=s.bindet,ov=s.stifte.findIndex(x=>x.over);if(this.hilfe&&this.aktiv&&!s.offen&&ov>=0)st.leuchte(ov,0xff3010,3);else if(this.hilfe&&this.aktiv&&!s.offen&&b>=0&&s.zone==='richtig')st.leuchte(b,0xff9a2e,2.3+Math.sin(s.zeit*5)*.5);else st.leuchte(0,0,0);
 }
 get harke(){return istHarke(this.w);}
}
