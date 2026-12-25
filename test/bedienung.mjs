// Spielt Tutorial, Etui, Harke und Übung nur über echte Berührungen (zwei Finger gleichzeitig). Zeichnen ist abgeschaltet, damit die Zeit echt läuft.
import {oeffne} from './bilder.mjs';
const{b,p,fehler}=await oeffne('handy',{q:0});const cdp=await p.context().newCDPSession(p);let ok=true;const pruef=(n,x)=>{console.log(x?'ok  ':'FEHLT',n);if(!x){ok=false;throw new Error('Abbruch: '+n);}};process.on('uncaughtException',e=>{console.log(e.message.split('\n')[0],fehler);process.exit(1);});
await p.evaluate(()=>{const s=trainer.studio;s.rendere=dt=>s.kamera(dt);});
const js=x=>p.evaluate(x),w=ms=>p.waitForTimeout(ms),bis=(x,ms=6000)=>p.waitForFunction(x,null,{timeout:ms,polling:30}).then(()=>true,()=>false);
let pts={};const send=t=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.entries(pts).map(([id,[x,y]])=>({id:+id,x,y}))});
const ab=async(id,x,y)=>{pts[id]=[x,y];await send('touchStart');},hin=async(id,x,y)=>{pts[id]=[x,y];await send('touchMove');},auf=async id=>{const[x,y]=pts[id];delete pts[id];await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{id,x,y}]});};
const winkel=v=>(4+v*.86)*Math.PI/180;let L;const ort=v=>[L.x+142*Math.sin(winkel(v))*L.width/170,L.y+L.height-142*Math.cos(winkel(v))*L.width/170];
// linker Daumen bleibt liegen, rechter arbeitet
const druck=async v=>{const j=await js('trainer.app.spiel.s.druck');for(let k=1;k<=4;k++)await hin(1,...ort(j+(v-j)*k/4));};
const G=async()=>p.locator('.griff').boundingBox();
const zuStift=async i=>{const g=await G(),n=await js('trainer.app.spiel.s.n'),t=await js('trainer.app.spiel.tiefe'),y=g.y+g.height*.55,x=g.x+g.width*.6,d=(i-t)*126/(n-1)*g.width/170;await ab(2,x,y);for(let k=1;k<=5;k++)await hin(2,x,y-d*k/5-Math.sign(d)*0);await auf(2);await w(60);};
const heb=async(px,cond,ms=5000)=>{const g=await G(),y=g.y+g.height*.5,x=g.x+g.width*.75;await ab(2,x,y);for(let k=1;k<=6;k++){await hin(2,x-px*k/6,y);await w(12);}const r=await bis(cond,ms);await auf(2);return r;};
const setze=async()=>{const i=await js('trainer.app.spiel.s.bindet'),n=await js('trainer.app.spiel.s.gesetzt');await zuStift(i);const d=await js(`trainer.app.spiel.s.stifte[${i}].d`);return heb(d*66+6,`trainer.app.spiel.s.gesetzt>${n}`);};
const teil=process.argv[2]??'';p.setDefaultTimeout(6000);await w(300);if(!teil||teil==='1'){
await p.tap('[data-los]');await w(1300);pruef('Tutorial startet',await js("trainer.app.spiel.st.id==='tutorial'"));L=await p.locator('.bogen').boundingBox();
await ab(1,...ort(0));await druck(34);pruef('Druck im grünen Feld',await js("trainer.app.spiel.s.zone==='richtig'"));await bis('trainer.app.schritt>=1');
pruef('Stift setzen (Schritt 3)',await setze());await bis('trainer.app.schritt>=3');
const frei=await js('trainer.app.spiel.s.folge[4]');await zuStift(frei);await heb(24,'trainer.app.schritt>=4');pruef('freier Stift federt',await js('trainer.app.schritt>=4'));
pruef('absichtlicher Overset',await heb(112,'trainer.app.spiel.s.overset'));await bis('trainer.app.schritt>=5');await druck(21);await bis('!trainer.app.spiel.s.overset');await druck(31);pruef('Overset gelöst, erster Stift sitzt noch',await js('trainer.app.spiel.s.gesetzt===1&&!trainer.app.spiel.s.overset'));
let alle=true;for(let k=0;k<7&&!(await js('trainer.app.spiel.s.offen'));k++)alle=(await setze())&&alle;pruef('alle Stifte gesetzt',alle);pruef('Schloss offen',await bis('trainer.app.spiel.s.offen'));await auf(1);
pruef('Auswertung erscheint',await p.waitForSelector('.auswertung .haupt',{timeout:6000}).then(()=>1,()=>0));await w(450);await p.tap('.auswertung .haupt');await w(500);pruef('nächste Stufe läuft',await js("trainer.app.spiel.st.id==='anzeige'&&!trainer.app.spiel.s.offen"));
}if(!teil||teil==='2'){await js("trainer.app.starte('anzeige')");await w(1200);L=await p.locator('.bogen').boundingBox();
await p.tap('#etuiauf');await w(1200);await p.locator('.etuireihe').nth(7).tap();await w(1300);pruef('Etui: lange Harke gewählt und eingeführt',await js('trainer.app.spiel.wz===7&&trainer.studio.werkzeuge.drin&&trainer.studio.blick==="arbeit"'));
await ab(1,...ort(0));await druck(33);const g=await G();await ab(2,g.x+g.width*.6,g.y+g.height*.8);for(let r=0;r<2;r++)for(const y of[.2,.8]){for(let k=1;k<=4;k++){await hin(2,g.x+g.width*.6,g.y+g.height*(y===.2?.8-.15*k:.2+.15*k));await w(16);}}await auf(2);await w(700);pruef('Harke setzt Stifte',await js('trainer.app.spiel.s.gesetzt>0&&trainer.app.spiel.p.zuege>0'));await auf(1);
await p.tap('#loesen');await w(700);pruef('Lösen lässt alle fallen',await js('trainer.app.spiel.s.gesetzt===0'));
// Übung: durchtasten und richtig benennen
await js("trainer.app.starte('uebung')");await js('trainer.app.spiel.waehleWerkzeug(3)');await w(1300);
for(let r=0;r<3;r++){const q=await js('trainer.app.spiel.diagnose');await zuStift(q.k);if(r===0&&teil==='4'){await heb(100,'false',200);pruef('Hinweis: erst die Ursache nennen',await js("document.getElementById('sagt').textContent.startsWith('Nenne erst')"));}await heb(20,'false',250);await p.tap(`[data-d=${q.s}]`);const dn=await js('trainer.app.spiel.diagnose===null');await ab(1,...ort(42));if(q.s==='overset'){await druck(22);await bis('!trainer.app.spiel.s.overset');}await druck(30);let v=0;while(!(await js('trainer.app.spiel.s.offen'))&&v++<8)await setze();await auf(1);pruef(`Übung Runde ${r+1}: ${q.s}`,dn&&await js('trainer.app.spiel.s.offen'));if(r<2)await bis('!trainer.app.spiel.s.offen',6000);await w(800);}
pruef('Übung beendet',await p.waitForSelector('.auswertung',{timeout:6000}).then(()=>1,()=>0));
pruef('Stand gespeichert',await js("JSON.parse(localStorage.getItem('stiftschloss-trainer-1')).erfolge.includes('doktor')"));}
if(!teil||teil>='3'){
// Sicherheitsstifte: langsam heben, falsch gesetzte lösen, gefallene neu setzen
const ziehe=async(px,cond,ms=7000)=>{const g=await G(),y=g.y+g.height*.5,x=g.x+g.width*.75;await ab(2,x,y);let da=false;for(let k=1;k<=px/2&&!da;k++){await hin(2,x-k*2,y);await w(28);da=await js(cond);}da=da||await bis(cond,ms);await auf(2);return da;};
const oeffneAlles=async()=>{for(let v=0;v<30&&!(await js('trainer.app.spiel.s.offen'));v++){if(await js('trainer.app.spiel.s.overset')){await druck(22);await bis('!trainer.app.spiel.s.overset');await druck(31);continue;}const[i,falsch]=await js('(()=>{const s=trainer.app.spiel.s,f=s.stifte.findIndex(p=>p.falsch);return f>=0?[f,true]:[s.bindet,false];})()');await zuStift(i);await ziehe(falsch?54:78,falsch?`trainer.app.spiel.s.stifte[${i}].set`:`trainer.app.spiel.s.stifte[${i}].set||trainer.app.spiel.s.stifte[${i}].falsch`,1500);}return js('trainer.app.spiel.s.offen');};
if(!teil||teil==='3'){
await js("trainer.app.starte('falseset')");await w(1300);L=await p.locator('.bogen').boundingBox();const k=await js('trainer.app.spiel.diagnose.k');
pruef('False Set: vier sitzen, eine Spule falsch, Kern gedreht',await js("(()=>{const s=trainer.app.spiel.s;return s.gesetzt===4&&s.falsche===1&&s.kernwinkel*180/Math.PI>4;})()"));
await zuStift((k+1)%5);await heb(20,'false',500);pruef('sitzender Stift: „locker, keine Feder"',await js("document.getElementById('fahne').textContent==='locker, keine Feder'"));
await zuStift(k);await heb(20,'false',600);pruef('Spule gefunden: „drückt den Hebel zurück"',await js("document.getElementById('fahne').textContent==='drückt den Hebel zurück'&&trainer.app.spiel.diagnose===null"));
await ziehe(50,'false',300);pruef('bei 42 hängt sie, mit Hinweis',await js(`trainer.app.spiel.s.stifte[${k}].falsch&&document.getElementById('sagt').textContent.startsWith('Druck leicht lockern')`));
await ab(1,...ort(42));await druck(32);await zuStift(k);pruef('bei 32 dreht der Kern zurück',await ziehe(54,"document.getElementById('winkel').dataset.r==='-1'"));
pruef('False Set gelöst und offen',await oeffneAlles());await auf(1);pruef('Auswertung False Set',await p.waitForSelector('.auswertung .haupt',{timeout:6000}).then(()=>1,()=>0));
}if(!teil||teil==='4'){
await js("trainer.app.starte('zu')");await w(1300);L=await p.locator('.bogen').boundingBox();
for(let r=0;r<3;r++){const q=await js('trainer.app.spiel.diagnose');await zuStift(q.k);if(r===0&&teil==='4'){await heb(100,'false',200);pruef('Hinweis: erst die Ursache nennen',await js("document.getElementById('sagt').textContent.startsWith('Nenne erst')"));}await heb(20,'false',250);await p.tap(`[data-d=${q.s}]`);const dn=await js('trainer.app.spiel.diagnose===null');await ab(1,...ort(42));if(q.s==='overset'){await druck(22);await bis('!trainer.app.spiel.s.overset');}await druck(31);const auf_=await oeffneAlles();await auf(1);pruef(`Alles unten, aber zu, Runde ${r+1}: ${q.s}`,dn&&auf_);if(r<2)await bis('!trainer.app.spiel.s.offen');await w(800);}
pruef('Auswertung nach drei Runden',await p.waitForSelector('.auswertung',{timeout:6000}).then(()=>1,()=>0));}
if(!teil||teil==='5'){
await js("(()=>{const a=trainer.app;a.d.mischung.mulde='spule1';a.d.n.mulde=6;a.starte('anzeige','mulde')})()");await w(1500);L=await p.locator('.bogen').boundingBox();
pruef('Bohrmulden: eigener Haken eingelegt, andere ausgeblendet',await js("trainer.app.spiel.wz===12&&[...document.querySelectorAll('#wzliste button')].filter(b=>!b.hidden).length===2"));
await p.tap('#etuiauf');await w(1200);await p.locator('.etuireihe').nth(3).tap();await w(300);pruef('kurzer Haken wird mit Hinweis abgelehnt',await js("trainer.app.spiel.wz===12&&document.getElementById('sagt').textContent.includes('Querschlitz')"));
await w(700);await ab(1,...ort(0));await druck(31);pruef('Bohrmulden: beide Reihen gesetzt, offen',await oeffneAlles());await auf(1);pruef('Auswertung Bohrmulden',await p.waitForSelector('.auswertung',{timeout:6000}).then(()=>1,()=>0));
await js("trainer.app.starte('anzeige','vorhang')");await w(300);pruef('danach wieder kurzer Haken',await js('trainer.app.spiel.wz===3'));}}
pruef('keine Konsolenfehler',!fehler.length);if(fehler.length)console.log(fehler);await b.close();process.exit(ok?0:1);
