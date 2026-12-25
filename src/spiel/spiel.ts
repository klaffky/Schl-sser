import {ARTEN,art,type Mischung,type SchlossId} from '../mechanik/arten';
import {Schloss,YB,type Ereignis,type Gefuehl,type Stoerung} from '../mechanik/schloss';
import {pinX,reihe,fahne} from '../daten/mulde';
import {WERKZEUGE,HAKEN,MULDENHAKEN,passt,istEinzel,istHarke} from '../daten/werkzeuge';
import type {Studio} from '../szene/studio';
import {PLATTE_KONTAKT,type Sicht} from '../szene/schloss3d';
import type {Lage} from '../szene/werkzeug3d';
import {Ton,vibriere} from '../ton/ton';
import {stufe,bestKey,vorgabe,sichere,ERFOLGE,type Stand,type StufeDef,type StufeId,type Erfolg} from './daten';
export type FehlerArt='overset'|'gefallen'|'hakt'|'gewalt'|'daneben'|'diagnose'|'haengt';
export interface Protokoll{klicks:{i:number;t:number}[];falsch:{i:number;t:number}[];fehler:{typ:FehlerArt;i:number;t:number}[];zuege:number}
export interface Ergebnis{zeit:number;p:Protokoll;rekord:boolean;alt?:number;neu:Erfolg[];stufe:StufeDef;sch:SchlossId;n:number}
export interface Hoerer{sagt(t:string,art?:'gut'|'warn'|'schlecht'):void;ereignis(e:Ereignis):void;fertig(e:Ergebnis):void;werkzeug():void;erfolg(e:Erfolg):void}
const klemm=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
/** Verbindet Eingabe, Mechanik, Ton, Szene und Wertung. Kennt keine Oberflächenelemente. */
export class Spiel{
 s!:Schloss;st:StufeDef=stufe('anzeige');zeit=0;laeuft=false;aktiv=false;p:Protokoll={klicks:[],falsch:[],fehler:[],zuege:0};offenT=0;
 wz=3;tiefe=0;private xIst=0;private reiheIst=1;hub:number|null=null;private ab=0;private roh=0;private taste=false;hoch=40;zugX=0;
 fuehlt:{i:number;g:Gefuehl;t:number}|null=null;res:(Gefuehl|undefined)[]=[];private resKey='';tast:{i:number;t:number}|null=null;
 private lupeT=0;private loest:{alt:number;t:number}|null=null;private gewalt=false;private gebeten=false;private rettung=-1;private gemeldet=false;private tastTon=false;diagnose:{k:number;s:Stoerung}|null=null;
 constructor(readonly studio:Studio,readonly ton:Ton,readonly d:Stand,private h:Hoerer){}
 get w(){return WERKZEUGE[this.wz];}get einzel(){return istEinzel(this.w);}get sel(){return klemm(Math.round(this.tiefe),0,this.s.n-1);}
 /** Haken springen von Stift zu Stift, der Halbdiamant gleitet frei. */
 get rastet(){return this.w.k==='hook'||this.w.k==='flag';}
 get haken(){return this.s.art.zweireihig?MULDENHAKEN:HAKEN;}
 get platte(){return this.s.art.familie==='platte';}
 get uebt(){return this.st.id==='uebung'||this.st.id==='zu'||this.st.id==='falseset';}
 /** Schwerer Modus: keine Farben, keine Texte, nur Bewegung und Ton. */
 get schwer(){return this.d.schwer&&(this.st.wertung||this.st.id==='frei');}
 get text(){return this.st.text&&!this.schwer;}
 get hilfe(){return!this.schwer&&(this.st.id==='frei'?this.d.hilfe:this.uebt?!this.diagnose:this.st.hilfe);}
 get sicht():Sicht{if(this.s.art.blickdicht&&!this.uebt)return this.st.id==='frei'&&this.d.sicht==='roentgen'?'roentgen':'dicht';if(this.s.offen)return'klar';if(this.st.id==='frei')return this.d.sicht;if(this.uebt)return this.diagnose?'dicht':'klar';return this.st.dicht?'dicht':'klar';}
 lade(id:SchlossId,st:StufeId){this.st=stufe(st);const a=art(id),n=st==='falseset'?5:this.d.n[id]??a.anzahl[0],m:Mischung=st==='tutorial'||st==='uebung'||st==='falseset'?'standard':st==='zu'?'gemischt':this.d.mischung[id]??vorgabe(id);this.s=new Schloss(a,n,Math.random,m);if(!passt(this.w,a)){this.wz=this.haken;this.studio.werkzeuge.aktiv=this.wz;this.h.werkzeug();}this.studio.setzeSchloss(this.s);this.zuruecksetzen();}
 neu(){this.s.neu();this.studio.setzeSchloss(this.s);this.zuruecksetzen();}
 stoere(a:Stoerung){const k=this.s.stelleStoerung(a);this.studio.setzeSchloss(this.s);this.zuruecksetzen();this.diagnose={k,s:a};this.laeuft=true;}
 private zuruecksetzen(){this.zeit=0;this.laeuft=false;this.offenT=0;this.gemeldet=false;this.p={klicks:[],falsch:[],fehler:[],zuege:0};this.hub=null;this.ab=0;this.taste=false;this.fuehlt=null;this.res=[];this.tast=null;this.lupeT=0;this.loest=null;this.diagnose=null;this.rettung=-1;this.tiefe=klemm(this.tiefe,0,this.s.n-1);this.s.rest=this.w.k==='extract';this.studio.haenge.visible=true;}
 // ---- Eingaben
 setzeDruck(v:number){if(this.s.offen)return;this.loest=null;this.s.druck=klemm(v,0,100);if(v>0&&this.aktiv)this.laeuft=true;}
 loese(){if(this.s.offen||this.loest)return;this.loest={alt:this.s.druck,t:0};this.h.sagt('Spannhebel gelöst. Alle Stifte fallen zurück.');}
 setzeTiefe(v:number){if(this.hub!==null&&this.hub>.05)return;const a=this.sel;this.tast=null;this.tiefe=klemm(v,this.rastet?0:-.3,this.s.n-1+(this.rastet?0:.3));if(a!==this.sel&&this.einzel)this.ton.tipp();}
 waehleStift(i:number){this.hub=null;this.tast=null;const a=this.sel;this.tiefe=klemm(i,0,this.s.n-1)+(this.w.k==='diamond'?(Math.random()*.5-.25):0);if(a!==this.sel)this.ton.tipp();}
 /** v: Weg des Daumens. Nach jedem Klick zählt der Weg ab dort weiter, wo der Stift jetzt steht. */
 hebe(v:number|null){if(this.s.offen)return;this.tast=null;if(v===null){this.hub=null;this.ab=0;this.gewalt=this.gebeten=false;return;}
  if(this.hub===null){const r=this.s.stifte[this.sel].ruhe;this.ab=r>.1?.06-r:0;}this.roh=v;this.hub=v<=.01?0:Math.max(0,v-this.ab);}
 private setzeAb(hub:number){if(this.hub===null)return;this.hub=Math.max(0,hub);this.ab=this.roh-this.hub;}
 /** Taste gehalten: hebt gleichmäßig */
 halte(an:boolean){if(!this.einzel){if(an)this.w.k==='extract'?this.ziehe():this.zug();return;}if(an&&!this.taste){this.taste=true;this.hub=this.s.stifte[this.sel].hub;}else if(!an){this.taste=false;this.hebe(null);}}
 get hubMass(){return(this.w.speed??.95)*(this.platte?.6:1);}
 zug(){if(this.s.offen||this.s.zug)return false;const w=this.w;if(this.s.harken({hit:w.hit!,hoch:this.hoch,form:w.v})){this.ton.harke();this.p.zuege++;this.studio.schloss.ruck=.015;return true;}
  if(this.s.zone==='stark'){this.ton.dumpf();this.fehler('gewalt',0);this.h.sagt('Zu viel Drehdruck. Die Harke bewegt nichts.','schlecht');}return false;}
 ziehe(){if(this.s.offen)return;if(!this.s.rest){this.s.rest=true;this.h.sagt('Ein neuer Schlüsselrest steckt im Kanal.');return;}if(this.s.restZiehen())this.ton.metall();else if(!this.s.ziehtRest){this.ton.kratzt();this.h.sagt('Der Rest klemmt. Unter Drehdruck halten ihn die Stifte fest.','schlecht');}}
 taste_ab(){if(this.s.offen)return;if(!this.einzel)this.waehleWerkzeug(this.haken);this.hub=null;this.res=[];this.tast={i:0,t:0};this.tiefe=0;this.tastTon=false;}
 waehleWerkzeug(i:number){if(i===this.wz)return;if(!passt(WERKZEUGE[i],this.s.art)){this.ton.dumpf();this.h.sagt(this.s.art.zweireihig?'Das passt nicht in den Querschlitz. Hier geht nur der Bohrmulden-Haken.':'Der Bohrmulden-Haken passt nur in das Bohrmuldenschloss.','warn');return;}this.wz=i;this.studio.werkzeuge.aktiv=i;this.hub=null;this.tast=null;this.taste=false;this.ton.metall();this.s.rest=this.w.k==='extract'&&!this.s.offen;if(this.einzel)this.tiefe=this.sel;else this.tiefe=this.s.n-1;
  this.merke(i);this.h.werkzeug();}
 private merke(i:number){if(this.d.werkzeuge.includes(i))return;this.d.werkzeuge.push(i);if(this.d.werkzeuge.length===WERKZEUGE.length)this.erfolg('satz');sichere(this.d);}
 // ---- Wertung
 fehler(typ:FehlerArt,i:number){this.p.fehler.push({typ,i,t:this.zeit});}
 erfolg(id:string){if(this.d.erfolge.includes(id))return null;const e=ERFOLGE.find(x=>x.id===id)!;this.d.erfolge.push(id);sichere(this.d);this.h.erfolg(e);return e;}
 private abschluss(){const d=this.d,id=this.s.art.id,neu:Erfolg[]=[],e=(x:string)=>{const r=this.erfolg(x);if(r)neu.push(r);};d.geoeffnet++;if(!d.auf.includes(id))d.auf.push(id);
  e('erstes');if(d.auf.length===ARTEN.length)e('alle');if(id==='profil'&&this.s.stifte.some(p=>p.art!=='standard'))e('spule');if(this.s.stifte.every(p=>p.art!=='standard'))e('spezial');let rekord=false,alt:number|undefined;
  if(this.st.wertung){const k=bestKey(id,this.s.n,this.st.id,this.s.mischung,this.schwer);alt=d.best[k];if(alt===undefined||this.zeit<alt){d.best[k]=this.zeit;rekord=true;}if(!this.p.fehler.length){e('sauber');d.fehlerfrei[k]=true;}if(this.zeit<=60&&this.s.n>=6)e('schnell');if(this.st.id==='ohne')e('ohne');if(this.st.id==='dicht')e('dicht');if(this.st.id==='gehoer')e('gehoer');}
  sichere(d);this.h.fertig({zeit:this.zeit,p:this.p,rekord,alt,neu,stufe:this.st,sch:id,n:this.s.n});}
 private auf(e:Ereignis){const{ton,studio,h}=this,s=this.s,teil=s.art.teil[0],vib=(m:number|number[])=>{if(this.d.vib)vibriere(m);},farbe=(c:number)=>this.schwer?0xffffff:c;
  switch(e.typ){
   case'klick':this.merke(this.wz);this.p.klicks.push({i:e.i,t:this.zeit});this.d.klicks++;ton.klick(s.gesetzt/s.n);vib(18);studio.schloss.ruck=.05;if(!this.st.dicht||this.sicht==='klar')studio.blitze(e.i,farbe(0xffe2a0));
    this.setzeAb(s.stifte[e.i].d-.22);if(s.stifte[e.i].dreht)this.erfolg('zurueck');
    if(this.einzel&&this.d.lupe&&this.aktiv&&s.gesetzt<s.n){this.lupeT=.62;studio.stift=e.i;}
    if(this.d.klicks===100)this.erfolg('hundert');h.sagt(`Klick! ${teil} ${e.i+1} sitzt.`,'gut');break;
   case'overset':ton.overset();vib([40,40,70]);studio.schloss.ruck=-.06;if(this.sicht!=='dicht')studio.blitze(e.i,farbe(0xff4a28));this.fehler('overset',e.i);this.rettung=s.gesetzt;h.sagt(`${e.schnell?'Zu schnell gehoben. ':''}${teil} ${e.i+1} ist überdrückt. Druck kurz unter 26 senken, dann fällt er zurück.`,'schlecht');break;
   case'faellt':ton.fallen();vib(10);if(e.durch){this.rettung=-1;h.sagt(`Beim Zurückdrehen ist ${teil} ${e.i+1} gefallen. Er bindet jetzt wieder.`,'warn');break;}if(this.rettung>=0&&!s.overset&&s.gesetzt===this.rettung){if(this.rettung>=2)this.erfolg('retter');h.sagt(`${teil} ${e.i+1} ist frei. Jetzt wieder etwas mehr Druck.`,'gut');this.rettung=-1;}
    else if(!this.loest){this.fehler('gefallen',e.i);h.sagt(`Zu wenig Druck: ${teil} ${e.i+1} ist zurückgefallen.`,'warn');}break;
   case'falsch':this.p.falsch.push({i:e.i,t:this.zeit});ton.falsch();vib(8);studio.schloss.ruck=.03;if(this.sicht!=='dicht')studio.blitze(e.i,farbe(0xa27bff));this.setzeAb(s.stifte[e.i].hub);h.sagt(`Falscher Klick an ${teil} ${e.i+1}. Der Kern dreht ein Stück vor, offen ist noch nichts.`,'warn');break;
   case'rille':ton.rille(s.stifte[e.i].rille);vib(5);h.sagt('Zwischenklick. Langsam weiterheben.');break;
   case'zurueck':if(!this.diagnose)h.sagt('Der Kern dreht zurück. Richtig so, langsam weiterheben.','gut');break;
   case'haengt':if(!this.diagnose){ton.dumpf();vib(25);this.fehler('haengt',e.i);h.sagt('Druck leicht lockern und das Zurückdrehen zulassen.','warn');}break;
   case'prellt':ton.feder(.7);break;
   case'hakt':ton.dumpf();vib(25);if(!this.tast){this.fehler('hakt',e.i);if(this.text&&!this.diagnose)h.sagt(s.gesetzt===s.n-1?'Der letzte trägt die ganze Last. Etwas Druck wegnehmen.':'Zu viel Last auf diesem Stift. Etwas Druck wegnehmen.','warn');}break;
   case'daneben':ton.kratzt();this.fehler('daneben',e.i);h.sagt('Daneben. Die Spitze drückt gegen das Gehäuse.','schlecht');break;
   case'restRaus':ton.klick();vib(20);this.erfolg('rest');h.sagt('Der Schlüsselrest ist draußen.','gut');break;
   case'zug':h.sagt({treffer:`Treffer: ${e.treffer.map(i=>i+1).sort().join(', ')}`,leicht:'Ohne Drehdruck bleibt nichts liegen.',blockiert:'Ein überdrückter Stift blockiert. Druck kurz senken.',verhakt:'Harke verhakt. Zu viel Aufwärtsdruck.',schwach:'Zu wenig Aufwärtsdruck. Die Harke streift nur.',keiner:'Kein Treffer bei diesem Zug.',hakt:'Zu viel Last auf dem nächsten Stift. Druck senken.',falsch:'Die Harke setzt Sicherheitsstifte nur falsch. Nimm den Haken.'}[e.ergebnis],e.ergebnis==='treffer'?'gut':e.ergebnis==='verhakt'?'schlecht':'warn');break;
   case'offen':this.offenT=0;this.hub=null;this.taste=false;this.tast=null;this.loest=null;ton.reiben(0);ton.offen(s.art.id==='vorhang');vib([30,60,30,300,60]);break;}
  h.ereignis(e);}
 private tastTonFuer(g:Gefuehl){const t=this.ton;if(g==='falsch')t.drueckt();else if(g==='weich')t.feder(.6);else if(g==='gesetzt')t.gesetzt();else if(g==='locker'){t.gesetzt();t.feder(.5);}else if(g==='overset'||g==='fest'||g==='hakt')t.dumpf();}
 // ---- Takt
 tick(echt:number){
  this.lupeT=Math.max(0,this.lupeT-echt);const dt=echt*(this.lupeT>.08?.22:1),s=this.s;
  if(this.laeuft&&!s.offen&&this.aktiv)this.zeit+=dt;
  if(this.loest){this.loest.t+=dt;s.druck=this.loest.t<1?0:Math.min(this.loest.alt,(this.loest.t-1)*160);if(this.loest.t>1&&s.druck>=this.loest.alt)this.loest=null;}
  if(this.taste&&this.hub!==null)this.hub=Math.min(this.hub+dt*this.hubMass*1.05,s.stifte[this.sel].d+.5);
  let hub=this.hub;
  if(this.tast){const t=this.tast;t.t+=dt;this.tiefe=t.i;hub=t.t>.18&&t.t<.62?Math.min(s.stifte[t.i].d*.5,s.stifte[t.i].hub+.14):null;if(t.t>1){this.tastTon=false;if(t.i===s.n-1){this.tast=null;if(this.text)this.h.sagt('Abgetastet. Der klemmende Stift ist markiert.');}else this.tast={i:t.i+1,t:0};}}
  // Solange die Ursache gesucht wird, lässt sich der gestörte Stift nur antippen, nicht schon beheben
  if(this.diagnose&&hub!==null&&this.diagnose.k===this.sel){const max=Math.max(.12,s.stifte[this.sel].ruhe+.08);if(hub>max+.4&&!this.gebeten){this.gebeten=true;this.h.sagt(this.st.id==='falseset'?'Hier stimmt etwas nicht. Achte auf das Gefühl.':'Nenne erst die Ursache, dann kannst du sie beheben.','warn');}hub=Math.min(hub,max);}
  const i=this.sel,off=(this.tiefe-i)*.8,daneben=this.w.k==='diamond'&&!this.tast&&Math.abs(off)>(this.w.tol??.22),da=this.studio.werkzeuge.drin,druckt=this.einzel&&da&&hub!==null&&hub>.05&&!s.offen;
  for(const e of s.tick(dt,{i,hub:this.einzel&&da?hub:null,daneben}))this.auf(e);
  if(s.zug)this.zugX=-(1-Math.cos(s.zug.t/.6*2*Math.PI))/2*(this.w.travel!>2?1.6:.9);else this.zugX*=Math.exp(-dt*14);
  // Gefühl
  const key=[s.zone,s.gesetzt,s.falsche,s.overset,s.hakt].join();if(key!==this.resKey){this.resKey=key;this.res=[];}
  let reib=0;
  if(druckt&&!daneben){const g=s.gefuehl(i),neu=!this.fuehlt||this.fuehlt.i!==i||this.fuehlt.t<1.05;this.fuehlt={i,g,t:1.1};this.res[i]=g;if(neu&&(!this.tast||!this.tastTon)){this.tastTonFuer(g);this.tastTon=true;}if(g==='falsch'&&s.stifte[i].weg>0&&s.loesbar)reib=.55;if(g==='klemmt'||g==='locker')reib=(Math.sin(s.zeit*38)>0?1:.35)*(g==='locker'?.4:1);
   if(g==='fest'&&!this.gewalt&&!this.tast){this.gewalt=true;this.fehler('gewalt',i);this.h.sagt('Zu viel Drehdruck. Alles klemmt.','schlecht');}}
  else if(this.fuehlt&&(this.fuehlt.t-=dt)<=0)this.fuehlt=null;
  this.ton.reiben(reib,s.stifte[i]?.hub/(s.stifte[i]?.d||1));
  if(s.offen){const a=this.offenT;this.offenT+=dt;if(!this.gemeldet&&a<3&&this.offenT>=3){this.gemeldet=true;this.abschluss();}}
  this.zeichne(dt,echt,i,hub,druckt,daneben);}
 private zeichne(dt:number,echt:number,i:number,hub:number|null,druckt:boolean,daneben:boolean){
  const s=this.s,pl=this.platte,p=s.stifte[i],ruhe=pl?PLATTE_KONTAKT:YB,st=this.studio;let l:Lage;
  if(this.einzel){const ziel=this.rastet?pinX(i,s.art):pinX(0,s.art)+this.tiefe*.8;this.xIst+=(ziel-this.xIst)*(1-Math.exp(-dt*18));const heb=druckt?daneben?Math.min(hub!,.3):Math.min(hub!,p.hub+.02):0,y=ruhe-.04+heb;l={x:this.xIst,y,schaft:(pl?-1.72:-2.12)+heb*(pl?.45:.32),seite:p.seite};
   if(s.art.zweireihig){const m=s.art.masstab!;this.reiheIst+=(reihe(i,s.art)-this.reiheIst)*(1-Math.exp(-dt*16));const q=fahne(this.reiheIst,m*(YB+heb)-.03,heb*m);l={...l,y:q.y,z:q.z,winkel:q.w};}}
  else{const ziel=pinX(s.n-1,s.art)+.5-(s.n-1-this.tiefe)*.8;this.xIst+=(ziel-this.xIst)*(1-Math.exp(-dt*18));const auf=s.zug?this.hoch/100*.3:0;l={x:this.xIst+this.zugX-(s.ziehtRest>.7?7*((s.ziehtRest-.7)/1.3)**2:0),y:(pl?this.w.k==='ball'?-1.5:-1.62:this.w.k==='extract'?s.art.zweireihig?-1.3:-2:-2.12)+auf,schaft:0,seite:1};}
  st.werkzeuge.zeichne(echt,l,s.offen?Math.min(this.offenT*7,13):0);st.spanner.zeichne(s.offen?20:s.druck,this.d.oben,pl,!!s.art.zweireihig);
  st.spanner.gruppe.visible=!(this.w.k==='extract'&&s.druck<1);
  if(this.aktiv)st.blick=s.offen?(this.offenT>.25?'ganz':'arbeit'):this.lupeT>.2?'stift':st.blick==='etui'?'etui':'arbeit';
  st.sicht(this.sicht);const f=this.fuehlt&&this.text&&!this.diagnose?this.fuehlt.i:-1;
  st.schloss.zeichne(dt,{hilfe:this.hilfe&&this.aktiv,farbig:this.d.farbig&&this.st.id==='frei',fuehlt:f,zeit:s.zeit},this.offenT);
  const b=s.bindet,ov=s.stifte.findIndex(x=>x.over);if(this.hilfe&&this.aktiv&&!s.offen&&ov>=0)st.leuchte(ov,0xff3010,3);else if(this.hilfe&&this.aktiv&&!s.offen&&b>=0&&s.zone==='richtig')st.leuchte(b,0xff9a2e,2.3+Math.sin(s.zeit*5)*.5);else st.leuchte(0,0,0);
 }
 get harke(){return istHarke(this.w);}
}
