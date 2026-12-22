import {describe,expect,it} from 'vitest';
import {ARTEN,art} from '../src/mechanik/arten';
import {Schloss,zoneVon,zufall,type Ereignis} from '../src/mechanik/schloss';
const neu=(id:any='vorhang',saat=1,n?:number)=>new Schloss(art(id),n,zufall(saat));
const lauf=(s:Schloss,sek:number,i=0,hub:number|null=null,daneben=false)=>{const ev:Ereignis[]=[];for(let t=0;t<sek;t+=1/60)ev.push(...s.tick(1/60,{i,hub,daneben}));return ev;};
/** hebt bis zum Klick und lässt sofort los, wie ein guter Spieler */
const hebe=(s:Schloss,i:number,max=8)=>{for(let t=0;t<max;t+=1/60){const ev=s.tick(1/60,{i,hub:Math.min(s.stifte[i].h+.15,s.stifte[i].d+.1)});if(ev.some(e=>e.typ==='klick'))return true;}return false;};
const loese=(s:Schloss)=>{while(!s.offen){s.druck=30;const b=s.bindet;expect(hebe(s,b)).toBe(true);lauf(s,.4);}};
describe('Drehdruck',()=>{
 it('teilt 0-25, 26-55, 56-100',()=>{expect([0,25,26,55,56,100].map(zoneVon)).toEqual(['leicht','leicht','richtig','richtig','stark','stark']);});
 it('zu leicht: nichts bleibt sitzen',()=>{const s=neu();s.druck=20;expect(hebe(s,s.folge[0],2)).toBe(false);lauf(s,2);expect(s.stifte.every(p=>p.h<.01)).toBe(true);});
 it('zu stark: alles klemmt',()=>{const s=neu();s.druck=70;lauf(s,2,s.folge[0],1);expect(s.stifte.every(p=>p.h===0)).toBe(true);expect(s.gefuehl(0)).toBe('fest');expect(s.harken({hit:[2,3],hoch:40,form:'long'})).toBe(false);});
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
 it('Spulenstift fängt und verlangt weniger Druck',()=>{const s=neu('profil',3);const i=s.stifte.findIndex(p=>p.spule);s.folge=[i,...s.folge.filter(x=>x!==i)];s.druck=48;expect(hebe(s,i,4)).toBe(false);expect(s.gefuehl(i)).toBe('faengt');s.druck=31;expect(hebe(s,i)).toBe(true);});
 it('Schlüsselrest nur ohne Drehdruck',()=>{const s=neu();s.rest=true;s.druck=40;expect(s.restZiehen()).toBe(false);s.druck=5;expect(s.restZiehen()).toBe(true);expect(lauf(s,2.2).some(e=>e.typ==='restRaus')).toBe(true);expect(s.rest).toBe(false);});
 for(const st of['locker','zurueck','overset'] as const)it(`Störung „${st}" lässt sich beheben`,()=>{const s=neu('vorhang',5),k=s.stelleStoerung(st);expect(s.offen).toBe(false);lauf(s,.5);expect(s.gefuehl(k)).toBe({locker:'locker',zurueck:'hakt',overset:'overset'}[st]);
  if(st==='overset'){s.druck=20;lauf(s,.55);}loese(s);expect(s.offen).toBe(true);});
});
