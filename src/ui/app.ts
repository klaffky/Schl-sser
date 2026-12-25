import {ARTEN,MISCHUNGEN,art,type Mischung,type SchlossId} from '../mechanik/arten';
import type {Ereignis,Stoerung} from '../mechanik/schloss';
import {WERKZEUGE,FAMILIE,MULDENHAKEN,passt} from '../daten/werkzeuge';
import {Studio} from '../szene/studio';
import {pinX} from '../daten/mulde';
import {Ton,kannVibrieren} from '../ton/ton';
import {Spiel,type Ergebnis,type FehlerArt} from '../spiel/spiel';
import {STUFEN,stufe,vorgabe,FAHNE,BESCHREIBT,ERFOLGE,lade,sichere,zeitText,zeitGenau,bestKey,type StufeId,type Erfolg} from '../spiel/daten';
import {$,alle,bau,text,attr} from './dom';
import {symbol,werkzeugBild,schlossBild,stiftBild} from './symbole';
import {ART_NAME} from '../daten/stiftform';
import {LOESE_DRUCK} from '../mechanik/schloss';
import {Lupe} from './lupe';
import {Winkel} from './winkel';
import {Druckbogen,Griff} from './regler';
import {Blatt} from './blatt';
import {lexikonHtml,lexikonBinden,werkzeugText} from './lexikon';
const DIAG:Record<'uebung'|'zu',[Stoerung,string][]>={uebung:[['locker','Sitzt locker'],['zurueck','Zurückgefallen'],['overset','Überdrückt']],zu:[['zurueck','Nicht gesetzt'],['falsch','Falsch gesetzt'],['overset','Überdrückt']]};
const UEBUNGEN:StufeId[]=['tutorial','falseset','zu','uebung'];
const FEHLER:Record<FehlerArt,string>={overset:'Überdrückt',gefallen:'Zurückgefallen',hakt:'Zu viel Last am Stift',gewalt:'Zu viel Drehdruck',daneben:'Daneben angesetzt',diagnose:'Falsche Diagnose',haengt:'Falsch gesetzten Stift mit zu viel Druck gehoben'};
interface Schritt{t:()=>string;ok:()=>boolean;hebt?:string;danach?:()=>void}
export class App{
 readonly d=lade();readonly ton=new Ton();readonly spiel:Spiel;private blatt:Blatt;private lupe:Lupe;private winkel:Winkel;private bogen:Druckbogen;private griff:Griff;private stufeWahl:StufeId='anzeige';
 private nr:HTMLElement[]=[];private sagtT=0;private schritt=-1;private schritte:Schritt[]=[];private haelt=0;private runden:Stoerung[]=[];private runde=0;private falsch=0;private etuiT=0;
 private e:Record<string,HTMLElement>={};
 constructor(readonly ui:HTMLElement,readonly studio:Studio){
  this.spiel=new Spiel(studio,this.ton,this.d,{sagt:(t,a)=>this.sagt(t,a),ereignis:e=>this.ereignis(e),fertig:e=>this.fertig(e),werkzeug:()=>this.werkzeug(),erfolg:e=>this.erfolg(e)});
  this.ton.an=this.d.ton;ui.innerHTML=`<div id="hud" hidden><div class="abdunk"></div><header><div class="titel"><b></b><span></span></div><div class="uhr" aria-label="Zeit">0:00</div><button class="rund" id="menu" aria-label="Menü">${symbol('menu')}</button></header><div id="nummern" aria-hidden="true"></div><div id="fahne" aria-hidden="true"></div><p id="sagt" role="status"></p><div id="karte" hidden></div>
   <div id="mitte"><button id="loesen">${symbol('loesen')}<span>Lösen</span></button><button id="tasten">${symbol('tasten')}<span>Tasten</span></button></div><nav id="leiste"><button id="etuiauf" aria-label="Etui öffnen">${symbol('etui')}<span>Etui</span></button><div id="wzliste">${WERKZEUGE.map((w,i)=>`<button data-i="${i}">${werkzeugBild(w)}<span>${w.n}</span></button>`).join('')}</div></nav></div>
   <div id="etui" hidden><header><div class="titel"><b>Etui</b><span>Tippe ein Werkzeug an</span></div><button class="rund" id="etuizu" aria-label="Etui schließen">${symbol('zu')}</button></header>${WERKZEUGE.map((w,i)=>`<button class="etuireihe" data-i="${i}"><i>${i+1}</i>${w.n}</button>`).join('')}</div><div id="start"></div><div id="blaetter"></div><div id="ehre" role="status"></div>`;
  for(const id of['hud','menu','nummern','fahne','sagt','karte','mitte','loesen','tasten','leiste','etuiauf','wzliste','etui','etuizu','start','blaetter','ehre'])this.e[id]=$('#'+id,ui);
  this.blatt=new Blatt(this.e.blaetter);this.bogen=new Druckbogen(this.spiel);this.griff=new Griff(this.spiel);this.lupe=new Lupe(this.spiel);this.winkel=new Winkel(this.spiel);this.e.hud.append(this.bogen.el,this.griff.el,this.lupe.el);this.e.mitte.prepend(this.winkel.el);
  this.e.menu.onclick=()=>this.menue();this.e.loesen.onclick=()=>this.spiel.loese();this.e.tasten.onclick=()=>this.spiel.taste_ab();this.e.etuiauf.onclick=()=>this.etui(true);this.e.etuizu.onclick=()=>this.etui(false);
  alle('[data-i]',this.e.wzliste).forEach(b=>b.onclick=()=>{const i=+b.dataset.i!;if(i===this.spiel.wz)this.werkzeugInfo();else this.spiel.waehleWerkzeug(i);});
  alle('.etuireihe',this.e.etui).forEach(b=>b.onclick=()=>{this.etui(false);this.spiel.waehleWerkzeug(+b.dataset.i!);});
  addEventListener('pointerdown',()=>this.ton.wecke(),true);addEventListener('keydown',()=>this.ton.wecke(),true);this.tasten();this.ziehen();
  this.spiel.lade(this.d.schloss,'anzeige');this.stufeWahl=this.d.tutorial?'anzeige':'tutorial';this.zeigeStart();this.werkzeug(false);
 }
 private get breit(){return innerWidth>innerHeight*1.1;}
 // ---- Startbild
 zeigeStart(){
  this.blatt.schliesse(true);this.etui(false,true);const s=this.spiel;s.aktiv=false;s.lade(this.d.schloss,'anzeige');this.schritt=-1;this.e.karte.hidden=true;this.e.hud.hidden=true;this.studio.blick='start';this.studio.gier=this.studio.nick=0;const st=this.e.start;st.hidden=false;
  st.innerHTML=`<div class="startinhalt"><h1>Stiftschloss <br>Trainer</h1><div class="schloesser" role="listbox" aria-label="Schloss wählen">${ARTEN.map(a=>`<button role="option" data-id="${a.id}">${schlossBild(a.id)}<b>${a.name}</b></button>`).join('')}</div><div class="schlosszeile"><span></span><div class="anzahl" role="group" aria-label="Zahl der Stifte"></div></div><div class="stiftwahl"><span>Stifte</span><div class="seg" role="group" aria-label="Schwierigkeit der Stifte">${MISCHUNGEN.map(([k,n])=>`<button data-m="${k}">${n}</button>`).join('')}</div></div>
  <div class="stufen">${STUFEN.filter(x=>!UEBUNGEN.includes(x.id)).map(x=>`<button data-st="${x.id}"><b>${x.n}</b><small>${x.kurz}</small><em></em></button>`).join('')}<button data-ueben><b>Geführte Übungen</b><small>Tutorial, False Set, Fehler finden</small><em>${symbol('weiter')}</em></button></div>
  <div class="startfuss"><button class="haupt" data-los></button><button class="neben" data-lex>${symbol('buch')}<span>Lexikon</span></button><button class="neben" data-ehre>${symbol('marke')}<span>Erfolge</span></button><button class="neben" data-opt>${symbol('regler')}<span>Optionen</span></button></div></div>`;
  const neu=()=>{const a=art(this.d.schloss),n=this.d.n[a.id]??a.anzahl[0];alle('[data-id]',st).forEach(b=>{const an=b.dataset.id===a.id;b.classList.toggle('an',an);b.setAttribute('aria-selected',String(an));});text($('.schlosszeile span',st),`${a.kurz}. ${a.ort}.`);
   const z=$('.anzahl',st);z.innerHTML=a.anzahl.length>1?a.anzahl.map(k=>`<button data-n="${k}" class="${k===n?'an':''}">${k} ${a.teil[1]}</button>`).join(''):`<span>${n} ${a.teil[1]}</span>`;alle('[data-n]',z).forEach(b=>b.onclick=()=>{this.d.n[a.id]=+b.dataset.n!;sichere(this.d);s.lade(a.id,'anzeige');neu();});
   const m=this.d.mischung[a.id]??vorgabe(a.id),fest=!!a.fest||a.familie==='platte';$('.stiftwahl',st).hidden=fest;alle('[data-m]',st).forEach(b=>{b.classList.toggle('an',b.dataset.m===m);attr(b,'aria-pressed',String(b.dataset.m===m));});
   alle('[data-st]',st).forEach(b=>{const k=bestKey(a.id,n,b.dataset.st as StufeId,s.s.mischung,this.d.schwer),t=this.d.best[k];b.classList.toggle('an',b.dataset.st===this.stufeWahl);const em=$('em',b);em.innerHTML=t===undefined?'':zeitGenau(t)+(this.d.fehlerfrei[k]?symbol('haken'):'');});
   text($('[data-los]',st),this.stufeWahl==='tutorial'?'Tutorial':'Los');this.raender();};
  alle('[data-id]',st).forEach(b=>b.onclick=()=>{if(this.d.schloss===b.dataset.id)return;this.d.schloss=b.dataset.id as SchlossId;sichere(this.d);s.lade(this.d.schloss,'anzeige');this.ton.metall();b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});neu();});
  alle('[data-m]',st).forEach(b=>b.onclick=()=>{this.d.mischung[this.d.schloss]=b.dataset.m as Mischung;sichere(this.d);this.ton.tipp();s.lade(this.d.schloss,'anzeige');neu();});$('[data-ueben]',st).onclick=()=>this.uebungen();
  alle('[data-st]',st).forEach(b=>b.onclick=()=>{this.stufeWahl=b.dataset.st as StufeId;this.ton.tipp();neu();});
  $('[data-los]',st).onclick=()=>this.starte(this.stufeWahl);$('[data-lex]',st).onclick=()=>this.lexikon('schloss');$('[data-ehre]',st).onclick=()=>this.erfolge();const an0=$(`[data-id="${this.d.schloss}"]`,st),ls=$('.schloesser',st);ls.scrollLeft=an0.offsetLeft-ls.clientWidth/2+52;$('[data-opt]',st).onclick=()=>this.optionen();neu();this.neuStart=neu;
 }
 starte(id:StufeId,schloss:SchlossId=this.d.schloss){
  this.blatt.schliesse(true);if(id==='tutorial')schloss='vorhang';if(id==='falseset')schloss='profil';if((id==='uebung'||id==='zu')&&(art(schloss).familie==='platte'||art(schloss).blickdicht))schloss='vorhang';this.stufeWahl=UEBUNGEN.includes(id)?'anzeige':id;const s=this.spiel;s.lade(schloss,id);if(UEBUNGEN.includes(id))s.waehleWerkzeug(s.haken);s.aktiv=true;s.tiefe=0;this.studio.blick='arbeit';this.e.start.hidden=true;this.e.hud.hidden=false;this.schritt=-1;this.e.karte.hidden=true;this.e.sagt.className='';alle('.hebt',this.e.hud).forEach(e=>e.classList.remove('hebt'));
  this.nummern();this.raender();$('.titel b',this.e.hud).textContent=id==='uebung'?'Letzter Stift':id==='zu'?'Unten, aber zu':stufe(id).n;this.werkzeug();
  if(id==='tutorial')this.tutorial();else if(id==='falseset')this.falseSet();else if(id==='uebung'||id==='zu'){this.runden=DIAG[id].map(x=>x[0]).sort(()=>Math.random()-.5);this.runde=0;this.falsch=0;this.naechsteRunde();}
  else if(s.schwer){}
  else if(id==='gehoer'){if(!this.d.ton)this.sagt('Der Ton ist aus. Schalte ihn im Menü ein.','warn',true);else this.sagt('Hell klingelnd federt, kratzig klemmt, dumpf blockiert.','gut',true);}
  else if(id==='frei')this.sagt(art(schloss).tipp,undefined);
 }
 private nummern(){const s=this.spiel.s;this.e.nummern.innerHTML='';this.nr=Array.from({length:s.n},(_,i)=>{const b=bau(`<b>${i+1}</b>`);this.e.nummern.append(b);return b;});}
 raender(){const st=this.studio,b=this.breit,h=innerHeight,saf=(n:string)=>parseFloat(getComputedStyle(this.ui).getPropertyValue(n))||0;
  const spielt=this.e.start.hidden;if(!spielt){const i=$('.startinhalt',this.e.start);st.rand=b?{oben:40,unten:40,links:i.offsetWidth+60,rechts:30}:{oben:14+saf("--so"),unten:Math.min(h*.74,i.offsetHeight)+14,links:10,rechts:10};return;}
  const lu=!this.lupe.el.hidden;this.e.hud.classList.toggle('mitlupe',lu);
  if(st.blick==='etui')st.rand={oben:86+saf('--so'),unten:14+saf('--su'),links:6,rechts:6};
  else if(this.spiel.s.offen)st.rand=this.blatt.offen&&!b?{oben:20+saf('--so'),unten:h*.56,links:10,rechts:10}:{oben:70+saf('--so'),unten:b?60:120,links:10,rechts:b&&this.blatt.offen?520:10};
  else st.rand=b?{oben:84,unten:100,links:0,rechts:0}:this.randHoch(h,98+saf('--so'));}
 /** Hochformat: Auf niedrigen Bildschirmen rückt das Schloss unter die Karte, damit alle Stifte sichtbar bleiben. */
 private randHoch(h:number,oben:number){const unten=Math.max(238,this.griff.el.offsetHeight+this.e.leiste.offsetHeight-6),k=this.e.karte,u=Math.max(k.hidden?0:k.offsetTop+k.offsetHeight,this.lupe.el.hidden?0:this.lupe.el.offsetTop+this.lupe.el.offsetHeight);if(u&&h<800)oben=Math.max(oben,(u+18-.18*(h-unten))/.82);return{oben,unten,links:0,rechts:0};}
 // ---- Meldungen
 sagt(t:string,a?:string,immer=false){if(!this.spiel.aktiv||(!this.spiel.text&&!immer))return;const e=this.e.sagt;text(e,t);e.className='da '+(a??'');this.sagtT=a==='schlecht'||immer?4.5:3;}
 private erfolg(x:Erfolg){if(this.spiel.s.offen)return;const e=bau(`<div>${symbol('marke')}<span><small>Auszeichnung</small><b>${x.n}</b></span></div>`);this.e.ehre.append(e);setTimeout(()=>e.classList.add('weg'),3200);setTimeout(()=>e.remove(),3700);}
 private ereignis(e:Ereignis){if(e.typ==='offen'){this.e.karte.hidden=true;this.e.hud.classList.add('offen');}}
 private werkzeug(rollen=true){const i=this.spiel.wz;alle('[data-i]',this.e.wzliste).forEach(b=>{const an=Number(b.dataset.i)===i;b.hidden=!passt(WERKZEUGE[+b.dataset.i!],this.spiel.s.art);b.classList.toggle('an',an);attr(b,'aria-pressed',String(an));if(an&&rollen){const l=this.e.wzliste;l.scrollTo({left:b.offsetLeft-l.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});}});}
 private etui(auf:boolean,still=false){this.e.etui.hidden=!auf;if(still)return;this.e.hud.hidden=auf;this.studio.blick=auf?'etui':'arbeit';this.etuiT=0;this.raender();alle('.etuireihe',this.e.etui).forEach(b=>b.classList.toggle('an',Number(b.dataset.i)===this.spiel.wz));if(!auf)this.werkzeug();else this.ton.metall();}
 // ---- Blätter
 private menue(){const s=this.spiel;s.aktiv=false;const frei=s.st.id==='frei',w=this.blatt.oeffne('Pause',`<div class="knopfreihe"><button class="haupt" data-a="weiter">Weiter</button><button class="zweit" data-a="neu">${symbol('neu')}Neu mischen</button><button class="zweit" data-a="start">${symbol('schloss')}Schloss wählen</button><button class="zweit breit" data-a="lex">${symbol('buch')}Lexikon</button></div>${this.optHtml(frei)}`,{zu:()=>{if(this.e.start.hidden)s.aktiv=true;}});
  this.optBinden(w);const a=(n:string,f:()=>void)=>$(`[data-a="${n}"]`,w).onclick=f;a('weiter',()=>this.blatt.schliesse());a('neu',()=>{this.blatt.schliesse(true);this.starte(s.st.id,s.s.art.id);});a('start',()=>this.zeigeStart());a('lex',()=>this.lexikon('schloss'));}
 private optHtml(frei:boolean){const d=this.d,sch=(k:string,n:string,t:string,an:boolean,aus=false)=>`<label class="schalter"><span><b>${n}</b><small>${t}</small></span><input type="checkbox" role="switch" data-k="${k}" ${an?'checked':''} ${aus?'disabled':''}><i></i></label>`,wahl=(k:string,n:string,o:[string,string][],v:string)=>`<div class="feld"><b>${n}</b><div class="seg" data-w="${k}">${o.map(([x,t])=>`<button data-v="${x}" class="${x===v?'an':''}">${t}</button>`).join('')}</div></div>`;
  return`<div class="opt">${frei?wahl('sicht','Ansicht',[['klar','Klar'],['roentgen','Röntgen'],['dicht','Blickdicht']],d.sicht)+sch('hilfe','Klemmenden Stift anzeigen','Lernhilfe mit Licht und Nummer',d.hilfe)+sch('farbig','Stifte farbig','Unten blau, oben gold',d.farbig):''}
  ${sch('schnitt','Lupe','Stirnschnitt durch den gewählten Stift',d.schnitt)}${sch('schwer','Schwerer Modus','Keine Farben, keine Texte, nur Bewegung und Ton',d.schwer)}
  ${sch('ton','Ton','Feder, Reiben, Klick und mehr',d.ton)}${sch('vib','Vibration',kannVibrieren?'Kurzer Impuls beim Klick':'Dieses Gerät bietet das Webseiten nicht an',d.vib&&kannVibrieren,!kannVibrieren)}${sch('lupe','Zeitlupe beim Klick','Die Kamera fährt an den Stift heran',d.lupe)}
  ${wahl('oben','Spannhebel im Kanal',[['1','Oben'],['0','Unten']],d.oben?'1':'0')}${wahl('guete','Grafik',[['auto','Automatisch'],['2','Hoch'],['1','Mittel'],['0','Sparsam']],String(d.guete))}</div>`;}
 private optBinden(w:HTMLElement){const d=this.d as any;alle<HTMLInputElement>('[data-k]',w).forEach(c=>c.onchange=()=>{d[c.dataset.k!]=c.checked;this.ton.an=this.d.ton;sichere(this.d);if(c.dataset.k==='schwer'&&!this.e.start.hidden)this.neuStart();});
  alle('[data-w]',w).forEach(g=>alle('button',g).forEach(b=>b.onclick=()=>{const k=g.dataset.w!,v=b.dataset.v!;d[k]=k==='oben'?v==='1':k==='guete'?(v==='auto'?'auto':+v):v;if(k==='guete')this.studio.setzeStufe(v==='auto'?this.d.autoStufe:+v as 0);sichere(this.d);alle('button',g).forEach(x=>x.classList.toggle('an',x===b));}));}
 private neuStart=()=>{};
 private optionen(){this.optBinden(this.blatt.oeffne('Optionen',this.optHtml(false)));}
 private uebungen(){const w=this.blatt.oeffne('Übungen',`<div class="stufen">${UEBUNGEN.map(id=>`<button data-u="${id}"><b>${stufe(id).n}</b><small>${stufe(id).kurz}</small><em>${symbol('weiter')}</em></button>`).join('')}</div>`);alle('[data-u]',w).forEach(b=>b.onclick=()=>this.starte(b.dataset.u as StufeId));}
 private erfolge(){const d=this.d;this.blatt.oeffne('Erfolge',`<p class="lead">${d.geoeffnet} ${d.geoeffnet===1?'Schloss':'Schlösser'} geöffnet, ${d.klicks} Klicks, ${d.erfolge.length} von ${ERFOLGE.length} Auszeichnungen.</p><ul class="ehren">${ERFOLGE.map(e=>`<li class="${d.erfolge.includes(e.id)?'da':''}">${symbol('marke')}<span><b>${e.n}</b><small>${e.t}</small></span></li>`).join('')}</ul>`,{gross:true});}
 private lexikon(r:string){const war=this.spiel.aktiv,spielt=this.e.start.hidden;this.spiel.aktiv=false;const w=this.blatt.oeffne('Lexikon',lexikonHtml(),{gross:true,klasse:'lexikon',zu:()=>{if(spielt||war)this.spiel.aktiv=true;}});lexikonBinden(w,r,(i,sch)=>{if(!passt(WERKZEUGE[i],art(sch??this.d.schloss)))sch=i===MULDENHAKEN?'mulde':'vorhang';if(sch){this.d.schloss=sch;sichere(this.d);}this.starte('frei');this.spiel.waehleWerkzeug(i);},id=>this.starte(id));}
 private werkzeugInfo(){const w=this.spiel.w;this.spiel.aktiv=false;this.blatt.oeffne(w.n,`<div class="gross-wz">${werkzeugBild(w)}</div><p class="unter">${FAMILIE[w.k]}, ${w.lvl}</p>${werkzeugText(w)}`,{zu:()=>this.spiel.aktiv=true});}
 // ---- Auswertung
 private fertig(r:Ergebnis){
  if(r.stufe.id==='uebung'||r.stufe.id==='zu'){if(++this.runde<3){this.naechsteRunde();return;}if(!this.falsch){const e=this.spiel.erfolg('doktor');if(e)r.neu.push(e);}}
  if(r.stufe.id==='tutorial'){this.d.tutorial=true;sichere(this.d);const e=this.spiel.erfolg('tutorial');if(e)r.neu.push(e);}
  this.ton.fertig();const p=r.p,n=r.n,T=Math.max(r.zeit,1),X=(t:number)=>26+t/T*286,Y=(i:number)=>14+(n-1-i)*18,zahl:Partial<Record<FehlerArt,number>>={};p.fehler.forEach(f=>zahl[f.typ]=(zahl[f.typ]??0)+1);
  const folge=[...new Map(p.klicks.map(k=>[k.i,k])).values()].sort((a,b)=>a.t-b.t);const fe=Object.entries(zahl) as [FehlerArt,number][];const top=fe.sort((a,b)=>b[1]-a[1])[0]?.[0];
  const rat:Record<FehlerArt,string>={overset:'Heb langsamer und lass beim Klick sofort los.',gefallen:'Halte den Druck über 26. Beim Korrigieren genügt ein kurzes Nachlassen.',hakt:'Nimm nach jedem Klick ein wenig Druck weg. Der letzte Stift braucht nur etwa 30.',gewalt:'Weniger Kraft am Spannhebel. Über 55 bewegt sich nichts mehr.',daneben:'Setz den Halbdiamanten genau auf den Strich des Stifts.',diagnose:'Tippe jeden Stift zweimal kurz an, bevor du dich festlegst.',haengt:'Falsch gesetzte Stifte lösen sich nur bei 26 bis 38 Druck. Lass den Kern zurückdrehen.'};
  const kette=['anzeige','ohne','dicht','gehoer'] as StufeId[],k=kette.indexOf(r.stufe.id),next:StufeId|null=r.stufe.id==='tutorial'?'anzeige':r.stufe.id==='falseset'?'zu':k>=0&&k<3?kette[k+1]:null,ue=r.stufe.id==='uebung'||r.stufe.id==='zu',fs=r.stufe.id==='falseset',arten=this.spiel.s.stifte.map(q=>q.art),spez=[...new Set(folge.map(f=>arten[f.i]))].filter(a=>a!=='standard'),sitz=arten.map((_,i)=>i).filter(i=>!folge.some(f=>f.i===i));
  const w=this.blatt.oeffne(ue||fs?'Übung geschafft':'Offen',`<div class="zeit"><b>${ue?(this.falsch?`${this.falsch} falsch`:'Fehlerfrei'):zeitGenau(r.zeit)}</b><span>${ue?'Drei Störungen gefunden und behoben':r.rekord?(r.alt===undefined?'Erste Bestzeit':`Neue Bestzeit, vorher ${zeitGenau(r.alt)}`):r.alt!==undefined?`Bestzeit ${zeitGenau(r.alt)}`:`${art(r.sch).name}, ${r.stufe.n}`}</span></div>${r.neu.length?`<ul class="ehren neu">${r.neu.map(e=>`<li class="da">${symbol('marke')}<span><b>${e.n}</b><small>${e.t}</small></span></li>`).join('')}</ul>`:''}
   ${ue?'':`<h3>Reihenfolge</h3><ol class="folge">${folge.map(f=>`<li class="${arten[f.i]}"><b>${f.i+1}</b>${art(r.sch).familie==='stift'?`${stiftBild(arten[f.i])}<span>${ART_NAME[arten[f.i]]}</span>`:''}</li>`).join('')}</ol>${sitz.length?`<p class="unter">Saßen schon: ${sitz.map(i=>i+1).join(', ')}</p>`:''}<svg class="verlauf" viewBox="0 0 320 ${n*18+22}" role="img" aria-label="Verlauf: Klicks und Fehler über die Zeit">${Array.from({length:n},(_,i)=>`<path d="M26 ${Y(i)}H312"/><text x="8" y="${Y(i)+4.5}">${i+1}</text>`).join('')}${p.klicks.map(c=>`<circle cx="${X(c.t)}" cy="${Y(c.i)}" r="5"/>`).join('')}${p.falsch.map(c=>`<path class="fk" d="M${X(c.t)} ${Y(c.i)-6}l6 6-6 6-6-6z"/>`).join('')}${p.fehler.map(f=>{const x=X(f.t),y=Y(f.i);return`<path class="x" d="M${x-4} ${y-4}l8 8m0-8l-8 8"/>`;}).join('')}<text x="26" y="${n*18+16}" class="l">Klick</text><circle cx="58" cy="${n*18+12}" r="4"/><text x="78" y="${n*18+16}" class="l">Fehler</text><path class="x" d="M116 ${n*18+8}l8 8m0-8l-8 8"/>${p.falsch.length?`<path class="fk" d="M140 ${n*18+6}l6 6-6 6-6-6z"/><text x="150" y="${n*18+16}" class="l">falscher Klick</text>`:''}<text x="312" y="${n*18+16}" class="r">${zeitGenau(r.zeit)}</text></svg>
   <h3>Fehler: ${p.fehler.length}</h3>${fe.length?`<ul class="fehler">${fe.map(([a,z])=>`<li><b>${z}</b>${FEHLER[a]}</li>`).join('')}</ul>`:''}`}<p class="lead">${top?rat[top]:fs?'So löst man einen False Set. Danach lohnt es sich immer, die anderen Stifte noch einmal anzutippen.':ue?'Genau so prüfst du auch ein echtes Übungsschloss, wenn der Kern kurz vor dem Ziel stehen bleibt.':spez.length?'Sauber gearbeitet, trotz '+spez.map(a=>({spule:'Spule',pilz:'Pilz',gezahnt:'gezahntem Stift',standard:''})[a]).join(' und ')+'.':'Sauber gearbeitet, kein einziger Fehler.'}</p>
   <div class="knopfreihe unten"><button class="haupt" data-a="${next?'next':'neu'}">${next?`Weiter: ${stufe(next).n}`:'Noch einmal'}</button>${next?`<button class="neben" data-a="neu">${symbol('neu')}<span>Nochmal</span></button>`:'<i></i>'}<button class="neben" data-a="start">${symbol('schloss')}<span>Schlösser</span></button></div>`,{fest:true,klasse:'auswertung'});
  this.raender();if(next)$('[data-a="next"]',w).onclick=()=>this.starte(next,r.sch);$('[data-a="neu"]',w).onclick=()=>this.starte(r.stufe.id,r.sch);$('[data-a="start"]',w).onclick=()=>this.zeigeStart();}
 // ---- Übung
 private naechsteRunde(){this.spiel.stoere(this.runden[this.runde]);this.e.hud.classList.remove('offen');this.studio.blick='arbeit';this.nummern();this.raender();this.karte(`<small>Runde ${this.runde+1} von 3</small><p>Der Kern dreht nicht. ${this.spiel.st.id==='zu'?'Alle Stifte wirken fertig.':''} Tippe die Stifte vorsichtig an, einer fühlt sich anders an. Was ist mit <b data-pin></b> los?</p><div class="diag">${DIAG[this.spiel.st.id as'zu'].map(([k,n])=>`<button data-d="${k}">${n}</button>`).join('')}</div>`);
  alle('[data-d]',this.e.karte).forEach(b=>b.onclick=()=>{const g=this.spiel.diagnose;if(!g)return;if(this.spiel.sel!==g.k){this.falsch++;this.spiel.fehler('diagnose',this.spiel.sel);this.ton.dumpf();this.sagt(`An Stift ${this.spiel.sel+1} liegt es nicht.`,'schlecht');return;}
   if(b.dataset.d!==g.s){this.falsch++;this.spiel.fehler('diagnose',g.k);this.ton.dumpf();this.sagt('Der Stift stimmt, die Ursache nicht. Fühl noch einmal nach.','warn');return;}
   this.spiel.diagnose=null;this.ton.fertig();this.karte(`<small>Richtig erkannt</small><p>${{locker:`Stift ${g.k+1} liegt nur auf der Kante. Druck auf etwa 30 senken und ihn sanft nachsetzen, bis es klickt.`,zurueck:`Stift ${g.k+1} ist zurückgefallen. Er trägt jetzt die ganze Last. Druck auf etwa 30 senken und neu setzen.`,falsch:`Stift ${g.k+1} ist falsch gesetzt. Druck auf 26 bis 38 senken, dann langsam weiterheben und den Kern zurückdrehen lassen.`,overset:`Stift ${g.k+1} ist überdrückt. Druck kurz auf 20 bis 25 senken, bis er fällt, dann sofort auf 30 und neu setzen.`}[g.s]}</p>`);});}
 // ---- Tutorial
 private karte(h:string){const k=this.e.karte;k.innerHTML=h;k.hidden=false;k.classList.remove('neu');void k.offsetWidth;k.classList.add('neu');this.raender();}
 private tutorial(){const s=this.spiel,m=()=>s.s;this.schritte=[
  {t:()=>'Links ist der Spannhebel. Zieh den Bogen nach oben oder unten, bis der Punkt im grünen Feld steht.',ok:()=>m().zone==='richtig',hebt:'bogen'},
  {t:()=>`Rechts führst du das Werkzeug. Schieb den Griff hoch oder runter, bis die Spitze an Stift ${m().bindet+1} steht. Er leuchtet.`,ok:()=>m().bindet>=0&&s.sel===m().bindet,hebt:'griff'},
  {t:()=>'Jetzt langsam nach links ziehen. Der Stift klemmt und gibt zäh nach. Beim Klick loslassen.',ok:()=>m().gesetzt>0,hebt:'griff'},
  {t:()=>'Alle anderen Stifte sind noch frei. Heb einen an, der nicht leuchtet. Er federt weich.',ok:()=>s.fuehlt?.g==='weich'||m().overset,hebt:'griff'},
  {t:()=>'Mach jetzt absichtlich einen Fehler: Zieh einen freien Stift ganz nach links.',ok:()=>m().overset,hebt:'griff'},
  {t:()=>'Überdrückt, nichts geht mehr. Senk den Druck knapp unter das grüne Feld, bis der Stift fällt. Dann gleich zurück.',ok:()=>!m().overset&&m().zone==='richtig',hebt:'bogen'},
  {t:()=>'Setz die nächsten Stifte. Mit jedem lastet mehr Druck auf dem folgenden, deshalb wird das grüne Feld schmaler.',ok:()=>m().gesetzt>=m().n-1},
  {t:()=>'Der letzte klemmt am festesten. Geh auf etwa 30 zurück und heb ihn langsam.',ok:()=>m().offen,hebt:'bogen'}]; this.schritt=0;this.haelt=0;this.zeigeSchritt();}
 /** Vier Stifte sitzen, eine Spule steckt im falschen Klick. */
 private falseSet(){const s=this.spiel;s.stoere('falsch');this.nummern();const k=s.diagnose!.k,m=()=>s.s,tief=()=>m().stifte.findIndex((p,i)=>i!==k&&!p.set);this.schritte=[
  {t:()=>'Vier Stifte sitzen, und der Kern steht schon ein Stück gedreht. Trotzdem ist zu. Das ist ein False Set. Tippe einen Stift an.',ok:()=>!!s.fuehlt,hebt:'griff'},
  {t:()=>'Sitzende Stifte sind locker und haben keine Feder. Einer drückt stattdessen den Hebel zurück. Finde ihn.',ok:()=>s.fuehlt?.g==='falsch',hebt:'griff',danach:()=>{s.diagnose=null;this.ton.fertig();}},
  {t:()=>`Gefunden: Stift ${k+1} ist eine Spule. Ihre dünne Mitte steckt fest. Senk den Druck auf 26 bis ${LOESE_DRUCK}.`,ok:()=>m().loesbar,hebt:'bogen'},
  {t:()=>`Heb Stift ${k+1} langsam weiter. Der Kern dreht dabei zurück. Das muss so sein.`,ok:()=>m().stifte[k].set,hebt:'griff'},
  {t:()=>tief()>=0?`Beim Zurückdrehen ist Stift ${tief()+1} gefallen. Er bindet wieder, setz ihn neu.`:'Noch einmal: Jeder Stift muss echt sitzen.',ok:()=>m().offen}];this.schritt=0;this.haelt=0;this.zeigeSchritt();}
 private zeigeSchritt(){const x=this.schritte[this.schritt];alle('.hebt',this.e.hud).forEach(e=>e.classList.remove('hebt'));if(!x){this.e.karte.hidden=true;return;}this.karte(`<small>Schritt ${this.schritt+1} von ${this.schritte.length}</small><p></p>`);text($('p',this.e.karte),x.t());if(x.hebt)$('.'+x.hebt,this.e.hud).classList.add('hebt');}
 // ---- Tastatur und Ziehen im Bild
 private tasten(){addEventListener('keydown',e=>{const s=this.spiel;if(!s.aktiv||this.blatt.offen||this.studio.blick==='etui'){if(e.key==='Escape'&&this.studio.blick==='etui')this.etui(false);return;}const k=e.key;
   if(k>='1'&&k<=String(s.s.n))s.waehleStift(+k-1);else if(k==='ArrowUp')s.setzeTiefe(Math.round(s.tiefe)+1);else if(k==='ArrowDown')s.setzeTiefe(Math.round(s.tiefe)-1);else if(k==='ArrowLeft'){if(!e.repeat)s.halte(true);}else if(k==='+'||k==='d')s.setzeDruck(s.s.druck+2);else if(k==='-'||k==='a')s.setzeDruck(s.s.druck-2);else if(k===' '){if(!e.repeat)s.loese();}else if(k==='Escape')this.menue();else return;e.preventDefault();});
  addEventListener('keyup',e=>{if(e.key==='ArrowLeft'&&this.spiel.einzel)this.spiel.halte(false);});}
 /** Im Bild: auf einem Stift nach links ziehen hebt ihn, daneben ziehen dreht die Ansicht. */
 private ziehen(){const c=this.studio.r.domElement,s=this.spiel,st=this.studio;let id=-1,x=0,y=0,g=0,n=0,hebt=false,letzt=0;
  c.addEventListener('pointerdown',e=>{if(id>=0||!s.aktiv||st.blick==='etui')return;id=e.pointerId;c.setPointerCapture(id);x=e.clientX;y=e.clientY;g=st.gier;n=st.nick;hebt=false;
   if(!s.s.offen&&s.einzel){let b=-1,ab=1e9;for(let i=0;i<s.s.n;i++){const[px,py]=st.bild2d(pinX(i,s.s.art),0),d=Math.abs(py-y);if(Math.abs(px-x)<st.ppu*2&&d<ab&&d<st.ppu*.52*(s.s.art.abstand??.8)){ab=d;b=i;}}if(b>=0){hebt=true;s.waehleStift(b);}}
   if(!hebt&&e.timeStamp-letzt<320){st.gier=st.nick=0;}letzt=e.timeStamp;});
  c.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(hebt)s.hebe((x-e.clientX)/st.ppu);else{st.gier=Math.min(.9,Math.max(-.9,g-(e.clientX-x)*.005));st.nick=Math.min(.6,Math.max(-.6,n+(e.clientY-y)*.004));}});
  for(const k of['pointerup','pointercancel']as const)c.addEventListener(k,e=>{if(e.pointerId!==id)return;id=-1;if(hebt)s.hebe(null);});}
 // ---- Takt
 tick(dt:number){const s=this.spiel,st=this.studio;s.tick(dt);if(this.e.hud.classList.contains('offen')!==s.s.offen)this.e.hud.classList.toggle('offen',s.s.offen);this.raender();
  if(this.sagtT>0&&(this.sagtT-=dt)<=0)this.e.sagt.classList.remove('da');
  if(!this.e.etui.hidden){this.etuiT+=dt;alle('.etuireihe',this.e.etui).forEach((b,i)=>{const[x,y]=st.raum2d(st.werkzeuge.reihe(i));b.style.transform=`translate(${(x-st.ppu*4.7).toFixed(1)}px,${(y-st.ppu*.45).toFixed(1)}px)`;b.style.width=st.ppu*9.3+'px';b.style.height=st.ppu*.9+'px';b.style.opacity=String(Math.min(1,Math.max(0,this.etuiT*2-.8)));});}
  if(this.e.hud.hidden)return;this.bogen.zeichne();this.griff.zeichne();this.lupe.zeichne(this.d.schnitt&&s.s.art.familie==='stift'&&s.sicht!=='dicht'&&!s.s.offen&&s.einzel&&s.st.id!=='tutorial');this.winkel.zeichne(dt,!s.s.offen&&s.st.id!=='gehoer');this.e.hud.classList.toggle('schwer',s.schwer);
  const S=s.s,uhr=$('.uhr',this.e.hud);text(uhr,zeitText(s.zeit));const frei=!s.schwer&&(s.st.hilfe||s.st.id==='ohne'),ng=s.diagnose?'Übung':frei?`${S.gesetzt} von ${S.n} ${S.art.teil[1]==='Stifte'?'Stiften':'Plättchen'} sitzen`:S.art.name;text($('.titel span',this.e.hud),ng);
  const ox=st.schloss.nummerY,zeigt=s.hilfe,b=S.zone==='richtig'?S.bindet:-1;
  const ab=Math.abs(st.bild2d(pinX(1,S.art),ox,.4)[1]-st.bild2d(pinX(0,S.art),ox,.4)[1]);attr(this.e.nummern,'style',`--ns:${Math.round(Math.min(21,Math.max(12,ab*.72)))}px`);
  this.nr.forEach((e,i)=>{const[x,y]=st.bild2d(pinX(i,S.art),ox,.4);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;const p=S.stifte[i],r=s.text&&!s.diagnose?s.res[i]:undefined;let k='';if(p.over&&(zeigt||r==='overset'))k='over';else if(p.falsch&&(zeigt||r==='falsch'))k='falsch';else if((zeigt||(s.st.id==='ohne'&&!s.schwer))&&p.set||r==='gesetzt')k='sitzt';else if((zeigt&&i===b)||r==='klemmt'||r==='hakt'||r==='locker')k='klemmt';if(i===s.sel&&s.einzel)k+=' ziel';const wort=k.startsWith('over')?'überdrückt':k.startsWith('falsch')?'falsch':k.startsWith('sitzt')?'sitzt':'';if((e.dataset.t??'')!==wort)e.dataset.t=wort;if(e.className!==k)e.className=k;});
  const f=s.fuehlt,fa=this.e.fahne;if(f&&s.text&&!S.offen){const[x,y]=st.bild2d(pinX(f.i,S.art),S.art.familie==='platte'?-3.6:-2.7,.4);text(fa,s.diagnose?BESCHREIBT[f.g]:FAHNE[f.g]);const w=fa.offsetWidth;fa.style.transform=`translate(${Math.min(x,innerWidth-w-6).toFixed(1)}px,${y.toFixed(1)}px) translateY(-50%)`;const c='da '+f.g;if(fa.className!==c)fa.className=c;}else if(fa.className)fa.className='';
  if(s.st.id==='uebung'||s.st.id==='zu'){const p=this.e.karte.querySelector('[data-pin]');if(p)text(p,`Stift ${s.sel+1}`);if(s.diagnose===null&&!S.offen&&S.gesetzt<S.n-2&&S.zone==='leicht'){this.sagt('Zu weit nachgelassen, zu viele Stifte sind gefallen. Setz sie der Reihe nach neu.','schlecht');}
   if(s.diagnose&&S.zone==='leicht'&&(S.gesetzt<S.n-1||s.diagnose.s==='falsch'&&!S.falsche||s.diagnose.s==='overset'&&!S.overset)){this.naechsteRunde();this.sagt('Zu weit nachgelassen. Die Runde beginnt neu.','schlecht');}}
  if(s.st.id==='falseset'&&s.diagnose&&S.zone==='leicht'&&(!S.falsche||S.gesetzt<S.n-1)){this.falseSet();this.sagt('Zu weit nachgelassen. Die Übung beginnt neu.','schlecht');}
  if(this.schritt>=0&&this.schritt<this.schritte.length){const x=this.schritte[this.schritt];const p=this.e.karte.querySelector('p');if(p&&!S.offen)text(p,x.t());this.haelt=x.ok()?this.haelt+dt:0;if(this.haelt>.35){x.danach?.();this.schritt++;this.haelt=0;this.ton.tipp();this.zeigeSchritt();}}
 }
}
