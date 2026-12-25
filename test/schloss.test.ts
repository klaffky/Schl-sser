import {describe,expect,it} from 'vitest';
import {reihe} from '../src/daten/mulde';
import {WERKZEUGE,MULDENHAKEN,passt} from '../src/daten/werkzeuge';
import {ARTEN,art} from '../src/mechanik/arten';
import {Schloss,Stift,zoneVon,zufall,type Ereignis,type Stoerung} from '../src/mechanik/schloss';
import {STIFTARTEN,stiftUmriss,type StiftArt} from '../src/daten/stiftform';
const neu=(id:any='vorhang',saat=1,n?:number)=>new Schloss(art(id),n,zufall(saat));
const lauf=(s:Schloss,sek:number,i=0,hub:number|null=null,daneben=false)=>{const ev:Ereignis[]=[];for(let t=0;t<sek;t+=1/60)ev.push(...s.tick(1/60,{i,hub,daneben}));return ev;};
/** hebt bis zum Klick und lässt sofort los, wie ein guter Spieler */
const hebe=(s:Schloss,i:number,max=8)=>{for(let t=0;t<max;t+=1/60){const ev=s.tick(1/60,{i,hub:Math.min(s.stifte[i].hub+.15,s.stifte[i].d+.1)});if(ev.some(e=>e.typ==='klick'))return true;}return false;};
const loese=(s:Schloss)=>{while(!s.offen){s.druck=30;const f=s.stifte.findIndex(p=>p.falsch),b=f>=0?f:s.bindet;expect(hebe(s,b)).toBe(true);lauf(s,.4);}};
describe('Drehdruck',()=>{
 it('teilt 0-25, 26-55, 56-100',()=>{expect([0,25,26,55,56,100].map(zoneVon)).toEqual(['leicht','leicht','richtig','richtig','stark','stark']);});
 it('zu leicht: nichts bleibt sitzen',()=>{const s=neu();s.druck=20;expect(hebe(s,s.folge[0],2)).toBe(false);lauf(s,2);expect(s.stifte.every(p=>p.hub<.01)).toBe(true);});
 it('zu stark: alles klemmt',()=>{const s=neu();s.druck=70;lauf(s,2,s.folge[0],1);expect(s.stifte.every(p=>p.hub===0)).toBe(true);expect(s.gefuehl(0)).toBe('fest');expect(s.harken({hit:[2,3],hoch:40,form:'long'})).toBe(false);});
});
describe('Binden und Setzen',()=>{
 it('Reihenfolge ist zufällig und wechselt',()=>{const s=neu(),a=s.folge.join();expect([...s.folge].sort()).toEqual([0,1,2,3,4,5,6]);s.neu();expect(s.folge.join()).not.toBe(a);});
 it('nur der bindende Stift setzt sich',()=>{const s=neu();s.druck=30;const falsch=s.folge[3];lauf(s,1,falsch,s.stifte[falsch].d);expect(s.gesetzt).toBe(0);expect(hebe(s,s.folge[0])).toBe(true);expect(s.gesetztFolge).toEqual([s.folge[0]]);expect(s.gefuehl(s.folge[0])).toBe('gesetzt');});
 for(const a of ARTEN)for(const n of a.anzahl)it(`${a.name} mit ${n} lässt sich öffnen`,()=>{for(let k=1;k<6;k++){const s=neu(a.id,k,n);loese(s);expect(s.offen).toBe(true);}});
});
describe('Overset',()=>{
 it('zu hoch gedrückt blockiert, leichtes Nachlassen löst zuerst diesen Stift',()=>{
  const s=neu();s.druck=30;hebe(s,s.folge[0]);hebe(s,s.folge[1]);const x=s.folge[4];
  expect(lauf(s,1,x,s.stifte[x].d+.5).some(e=>e.typ==='overset')).toBe(true);expect(s.bindet).toBe(-1);
  s.druck=20;const ev=lauf(s,.6);expect(ev.filter(e=>e.typ==='faellt')).toEqual([{typ:'faellt',i:x}]);
  s.druck=30;expect(s.gesetzt).toBe(2);expect(s.overset).toBe(false);});
 it('ein gesetzter Stift lässt sich überdrücken',()=>{const s=neu();s.druck=30;const i=s.folge[0];hebe(s,i);lauf(s,1,i,s.stifte[i].d+.5);expect(s.stifte[i].over).toBe(true);expect(s.gesetzt).toBe(0);});
});
describe('Neu: steigende Last',()=>{
 it('Last wächst, Grenze sinkt mit jedem Stift',()=>{const s=neu();const g:number[]=[],l:number[]=[];while(s.gesetzt<6){s.druck=30;g.push(s.grenze);l.push(s.last);hebe(s,s.bindet);lauf(s,.3);}s.druck=30;g.push(s.grenze);l.push(s.last);
  for(let i=1;i<7;i++){expect(g[i]).toBeLessThanOrEqual(g[i-1]);expect(l[i]).toBeGreaterThan(l[i-1]);}expect(g[0]).toBe(55);expect(g[6]).toBeLessThan(36);expect(g[6]).toBeGreaterThan(28);});
 it('der letzte hakt bei 50 und geht bei 30',()=>{const s=neu();while(s.gesetzt<6){s.druck=30;hebe(s,s.bindet);}const i=s.bindet;s.druck=50;expect(s.gefuehl(i)).toBe('hakt');expect(hebe(s,i,3)).toBe(false);s.druck=30;expect(hebe(s,i)).toBe(true);expect(s.offen).toBe(true);});
});
describe('Neu: einzelnes Zurückfallen',()=>{
 it('letzter gesetzter fällt zuerst, einer nach dem anderen',()=>{const s=neu();for(let k=0;k<4;k++){s.druck=30;hebe(s,s.bindet);}const f=[...s.gesetztFolge];s.druck=20;lauf(s,.6);expect(s.gesetzt).toBe(3);const ev=lauf(s,3);expect(ev.filter(e=>e.typ==='faellt').map((e:any)=>e.i)).toEqual(f.slice(0,3).reverse());expect(s.gesetzt).toBe(0);});
 it('wieder genug Druck stoppt das Fallen',()=>{const s=neu();for(let k=0;k<4;k++){s.druck=30;hebe(s,s.bindet);}s.druck=20;lauf(s,.6);s.druck=30;lauf(s,2);expect(s.gesetzt).toBe(3);});
});
describe('Harke',()=>{
 const zug=(s:Schloss,hoch=40,form='long',hit:[number,number]=[2,4])=>{expect(s.harken({hit,hoch,form})).toBe(true);return lauf(s,.7).find(e=>e.typ==='zug') as any;};
 it('setzt die passende Zahl',()=>{for(let k=1;k<20;k++){const s=neu('vorhang',k);s.druck=30;const e=zug(s);expect(e.treffer.length).toBeGreaterThanOrEqual(2);expect(e.treffer.length).toBeLessThanOrEqual(4);}});
 it('zu viel, zu wenig, ohne Drehdruck',()=>{const a=neu();a.druck=30;expect(zug(a,80).ergebnis).toBe('verhakt');expect(a.overset).toBe(true);const b=neu();b.druck=30;expect(zug(b,10).ergebnis).toBe('schwach');const c=neu();c.druck=10;expect(zug(c).ergebnis).toBe('leicht');});
 it('bleibt beim letzten Stift hängen, wenn der Druck zu hoch ist',()=>{const s=neu();while(s.gesetzt<6){s.druck=30;hebe(s,s.bindet);}s.druck=50;expect(zug(s).ergebnis).toBe('hakt');});
 it('Werkzeugwahl zählt: Schlange schlägt Kugel beim Stiftschloss, Kugel siegt beim Doppelplättchen',()=>{const mittel=(id:any,form:string,hit:[number,number])=>{let n=0;for(let k=1;k<200;k++){const s=neu(id,k);s.druck=30;n+=zug(s,40,form,hit).treffer.length;}return n/199;};
  expect(mittel('vorhang','snake2',[1,3])).toBeGreaterThan(mittel('vorhang','ball',[0,1]));expect(mittel('doppelplatte','ball',[0,1])).toBeGreaterThan(mittel('doppelplatte','snake2',[1,3])+.5);});
});
describe('Besonderheiten',()=>{
 it('Halbdiamant daneben hebt nichts',()=>{const s=neu();s.druck=30;const ev=lauf(s,1,s.folge[0],1,true);expect(ev.filter(e=>e.typ==='daneben').length).toBe(1);expect(s.gesetzt).toBe(0);});
 it('Schlüsselrest nur ohne Drehdruck',()=>{const s=neu();s.rest=true;s.druck=40;expect(s.restZiehen()).toBe(false);s.druck=5;expect(s.restZiehen()).toBe(true);expect(lauf(s,2.2).some(e=>e.typ==='restRaus')).toBe(true);expect(s.rest).toBe(false);});
 for(const st of['locker','zurueck','overset'] as const)it(`Störung „${st}" lässt sich beheben`,()=>{const s=neu('vorhang',5),k=s.stelleStoerung(st);expect(s.offen).toBe(false);lauf(s,.5);expect(s.gefuehl(k)).toBe({locker:'locker',zurueck:'hakt',overset:'overset'}[st]);
  if(st==='overset'){s.druck=20;lauf(s,.55);}loese(s);expect(s.offen).toBe(true);});
});

/** Schloss, dessen erster bindender Stift die gewünschte Art hat; die übrigen sind Standard. */
const mit=(a:StiftArt,saat=1,rnd=zufall(saat))=>{const s=new Schloss(art('rund'),5,rnd,'standard'),i=s.folge[0],p=s.stifte[i];s.stifte[i]=new Stift(p.L,p.d,1,a,a==='gezahnt'?3:0);return{s,i,p:s.stifte[i]};};
const grad=(s:Schloss)=>s.kernwinkel*180/Math.PI;
/** hebt sacht bis zu einem Ereignis */
const hebeBis=(s:Schloss,i:number,typ:string,max=8)=>{const ev:Ereignis[]=[];for(let t=0;t<max;t+=1/60){ev.push(...s.tick(1/60,{i,hub:Math.min(s.stifte[i].hub+.15,s.stifte[i].d+.1)}));if(ev.some(e=>e.typ===typ))break;}return ev;};
const typen=(ev:Ereignis[])=>ev.map(e=>e.typ).filter(t=>t!=='prellt');
describe('Sicherheitsstifte: Spule und Pilz',()=>{
 for(const[a,g]of[['spule',4],['pilz',2]]as[StiftArt,number][])it(`1. ${a} wird erst falsch, dann echt gesetzt; Kern dreht ${g} Grad vor und langsam zurück`,()=>{
  const{s,i,p}=mit(a);s.druck=32;s.tick(1/60,{i,hub:null});expect(p.zustand).toBe('bindet');
  expect(typen(hebeBis(s,i,'falsch'))).toEqual(['falsch']);expect(p.zustand).toBe('falschGesetzt');expect(s.gefuehl(i)).toBe('falsch');expect(grad(s)).toBeCloseTo(g,1);expect(s.gesetzt).toBe(0);
  const w:number[]=[];let ev:Ereignis[]=[];for(let t=0;t<6&&!p.set;t+=1/60){ev.push(...s.tick(1/60,{i,hub:p.hub+.15}));if(!p.set)w.push(grad(s));}
  expect(typen(ev)).toEqual(['zurueck','klick']);expect(p.zustand).toBe('gesetzt');for(let k=1;k<w.length;k++)expect(w[k]).toBeLessThanOrEqual(w[k-1]+1e-9);expect(w.at(-1)!).toBeLessThan(.4);expect(w.length).toBeGreaterThan(30);});
 it('Pilz bewegt sich langsamer als die Spule',()=>{const zeit=(a:StiftArt)=>{const{s,i}=mit(a);s.druck=32;hebeBis(s,i,'klick',20);return s.zeit;};expect(zeit('pilz')).toBeGreaterThan(zeit('spule')*1.3);});
 it('falsch gesetzt bleibt er ohne Werkzeug stehen, losgelassen dreht der Kern wieder vor',()=>{const{s,i,p}=mit('spule');s.druck=32;hebeBis(s,i,'zurueck');for(let k=0;k<15;k++)s.tick(1/60,{i,hub:p.hub+.15});expect(grad(s)).toBeLessThan(3.5);lauf(s,2);expect(p.falsch).toBe(true);expect(grad(s)).toBeCloseTo(4,1);});
 it('mehrere falsch gesetzte: der größte Winkel zählt, nicht die Summe',()=>{const{s,i}=mit('pilz');const j=s.folge[1],q=s.stifte[j];s.stifte[j]=new Stift(q.L,q.d,1,'spule');s.druck=32;hebeBis(s,i,'falsch');hebeBis(s,j,'falsch');expect(s.falsche).toBe(2);expect(grad(s)).toBeCloseTo(4,1);});
 it('2. ein falsch gesetzter Stift öffnet das Schloss nie',()=>{for(let k=1;k<=30;k++){const s=new Schloss(art('rund'),5,zufall(k),'spezial');s.stelleStoerung('falsch');for(const d of[26,32,38,45,55,56,80,100]){s.druck=d;const ev=lauf(s,1);expect(s.offen).toBe(false);expect(ev.some(e=>e.typ==='offen')).toBe(false);}expect(s.gesetzt).toBe(4);expect(s.falsche).toBe(1);}});
 it('3. bei 50 % löst sich die Spule nicht, bei 32 % schon; Grenze 38/39',()=>{
  for(const[d,geht]of[[50,false],[39,false],[55,false],[38,true],[32,true],[26,true]]as[number,boolean][]){const{s,i,p}=mit('spule');s.druck=32;hebeBis(s,i,'falsch');s.druck=d;const ev=hebeBis(s,i,'klick',4);expect(p.set).toBe(geht);expect(ev.some(e=>e.typ==='haengt')).toBe(!geht);if(!geht){expect(p.zustand).toBe('falschGesetzt');expect(grad(s)).toBeCloseTo(4,1);}}});
 it('auch als letzter Stift löst er sich bei 38',()=>{const s=new Schloss(art('vorhang'),7,zufall(3),'standard'),k=s.stelleStoerung('falsch');s.druck=38;const ev=hebeBis(s,k,'klick');expect(ev.some(e=>e.typ==='klick')).toBe(true);expect(s.stifte[k].set).toBe(true);});
 it('beim Zurückdrehen fällt in rund 30 % ein anderer gesetzter Stift, der dann wieder bindet',()=>{let f=0;const N=600;for(let k=1;k<=N;k++){const s=new Schloss(art('rund'),5,zufall(k),'standard'),i=s.stelleStoerung('falsch');s.druck=32;const ev=hebeBis(s,i,'klick'),x=ev.filter(e=>e.typ==='faellt') as any[];if(x.length){f++;expect(x).toEqual([{typ:'faellt',i:x[0].i,durch:'rueckdrehen'}]);expect(x[0].i).not.toBe(i);expect(s.offen).toBe(false);expect(s.bindet).toBe(x[0].i);}else expect(s.offen).toBe(true);}expect(f/N).toBeGreaterThan(.24);expect(f/N).toBeLessThan(.36);});
});
describe('Sicherheitsstifte: gezahnt',()=>{
 it('zwei bis vier Zwischenklicks, der Kern dreht dabei kaum, erst der letzte Klick setzt',()=>{const zahl=new Set<number>();for(let k=1;k<=40;k++){const s=new Schloss(art('rund'),5,zufall(k),'spezial'),i=s.folge[0];if(s.stifte[i].art!=='gezahnt')continue;s.druck=30;const ev=typen(hebeBis(s,i,'klick')),r=ev.filter(t=>t==='rille').length;zahl.add(r);expect(ev).toEqual([...Array(r).fill('rille'),'klick']);expect(r).toBeGreaterThanOrEqual(2);expect(r).toBeLessThanOrEqual(4);expect(s.stifte[i].zustand).toBe('gesetzt');expect(grad(s)).toBeLessThan(.6);}expect(zahl.size).toBeGreaterThan(1);});
 it('zu schnell angehoben folgt ein Overset',()=>{const{s,i,p}=mit('gezahnt');s.druck=30;const ev=lauf(s,1.5,i,p.d+.1);expect(ev).toContainEqual({typ:'overset',i,schnell:true});expect(p.zustand).toBe('überdrückt');});
 it('losgelassen bleibt er in der Rille stehen',()=>{const{s,i,p}=mit('gezahnt');s.druck=30;hebeBis(s,i,'rille');lauf(s,2);expect(p.hub).toBeCloseTo(p.hubRille(1),2);});
});
describe('Sicherheitsstifte: allgemein',()=>{
 it('4. die Harke setzt nie einen Sicherheitsstift echt',()=>{let falsch=0,echt=0;for(let k=1;k<=120;k++){const s=new Schloss(art(k%2?'vorhang':'profil'),undefined,zufall(k),k%3?'gemischt':'spezial');for(let z=0;z<12;z++){s.druck=30;s.harken({hit:[2,4],hoch:40,form:'long'});const ev=lauf(s,.7);for(const e of ev)if(e.typ==='klick'){echt++;expect(s.stifte[e.i].art).toBe('standard');}}s.stifte.forEach(p=>{if(p.art!=='standard')expect(p.set).toBe(false);if(p.falsch)falsch++;});expect(s.offen).toBe(false);}expect(falsch).toBeGreaterThan(20);expect(echt).toBeGreaterThan(20);});
 it('5. unter 26 % fallen alle zurück, auch falsch gesetzte',()=>{for(const d of[0,10,20,25]){const s=new Schloss(art('vorhang'),7,zufall(4),'standard'),k=s.stelleStoerung('falsch');s.druck=d;const ev=lauf(s,5);expect(ev.filter(e=>e.typ==='faellt').length).toBe(7);expect(s.stifte[k].zustand).toBe('frei');expect(s.stifte.every(p=>p.zustand==='frei'&&p.hub<.01)).toBe(true);}});
 it('über 55 % klemmt alles',()=>{for(const a of STIFTARTEN){const{s,i,p}=mit(a);s.druck=60;expect(typen(lauf(s,2,i,1))).toEqual([]);expect(p.hub).toBe(0);}const{s,i,p}=mit('spule');s.druck=32;hebeBis(s,i,'falsch');s.druck=60;lauf(s,2,i,1.2);expect(p.zustand).toBe('falschGesetzt');expect(p.weg).toBe(0);});
 it('Bestückung passt zur Auswahl und wird jedes Mal neu gemischt',()=>{const zahl=(m:any,id:any='rund')=>{const s=new Schloss(art(id),undefined,zufall(9),m),n=new Set<number>(),orte=new Set<string>();for(let k=0;k<40;k++){s.neu();n.add(s.stifte.filter(p=>p.art!=='standard').length);orte.add(s.stifte.map(p=>p.art==='standard'?0:1).join(''));}return{n:[...n].sort(),orte:orte.size};};
  expect(zahl('standard').n).toEqual([0]);expect(zahl('spule1')).toEqual({n:[1],orte:5});expect(zahl('gemischt').n).toEqual([2,3]);expect(zahl('spezial').n).toEqual([5]);expect(zahl('spezial','alltag').n).toEqual([2]);expect(zahl('spezial','platte').n).toEqual([0]);
  const s=new Schloss(art('alltag'),undefined,zufall(2));expect(s.n).toBe(5);expect(s.stifte.filter(p=>p.art==='spule').length).toBe(2);});
 it('Bohrmulden: versetzte Reihen, nur der eigene Haken passt',()=>{const m=art('mulde');expect([0,1,2,3].map(i=>reihe(i,m))).toEqual([1,-1,1,-1]);expect(reihe(1,art('profil'))).toBe(0);expect(WERKZEUGE.filter(w=>passt(w,m)).map(w=>w.k)).toEqual(['extract','flag']);expect(passt(WERKZEUGE[MULDENHAKEN],art('vorhang'))).toBe(false);const s=new Schloss(m);expect(s.n).toBe(8);for(const p of s.stifte)expect(p.d).toBeGreaterThan(.5);});
 it('jede Art hat eine eigene Form',()=>{const u=STIFTARTEN.map(a=>JSON.stringify(stiftUmriss(a)));expect(new Set(u).size).toBe(4);});
 it('6. jedes zufällig erzeugte Schloss ist lösbar (500 Durchläufe)',()=>{const M=['standard','spule1','gemischt','spezial']as const;for(let k=1;k<=500;k++){const a=ARTEN[k%ARTEN.length],s=new Schloss(a,a.anzahl[k%a.anzahl.length],zufall(k*7919),M[(k/ARTEN.length|0)%4]);let h=0;while(!s.offen&&h++<200){s.druck=30;const f=s.stifte.findIndex(p=>p.falsch);hebe(s,f>=0?f:s.bindet);lauf(s,.1);}expect(s.offen,`Durchlauf ${k}: ${a.id}`).toBe(true);}});
 for(const g of['zurueck','falsch','overset']as Stoerung[])it(`„Alles unten, aber zu": ${g} lässt sich beheben`,()=>{for(let k=1;k<=20;k++){const s=new Schloss(art('rund'),5,zufall(k),'gemischt'),i=s.stelleStoerung(g);lauf(s,.5);expect(s.offen).toBe(false);expect(s.gefuehl(i)).toBe({zurueck:'hakt',falsch:'falsch',overset:'overset'}[g as'falsch']);if(g==='overset'){s.druck=20;lauf(s,.55);}loese(s);expect(s.offen).toBe(true);}});
});
