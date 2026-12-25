import {bau,$,text,attr} from './dom';
import type {Spiel} from '../spiel/spiel';
import {YB,type Stift} from '../mechanik/schloss';
import {ZR,SCHLITZ_B,DECKE,BODEN,FAHNE_L,fahne,reihe} from '../daten/mulde';
import {ART_NAME,STIFT_H,stiftUmriss} from '../daten/stiftform';
const AXIS=1.5,RP=1.48,BR=.31,UEBER=2;     // Achse des Kerns, Kernradius, Bohrung; Kerndrehung zweifach gezeichnet
const f=(v:number)=>(v*100).toFixed(1);
/** Umriss [Radius, Höhe] → liegendes Vieleck. Heben zeigt nach links wie im 3D-Bild. */
export const liegend=(u:[number,number][])=>[...u.map(([r,y])=>`${f(-y)},${f(r)}`),...[...u].reverse().map(([r,y])=>`${f(-y)},${f(-r)}`)].join(' ');
const STAND:Record<Stift['zustand'],string>={frei:'frei',bindet:'klemmt an der Kante',falschGesetzt:'falsch gesetzt',gesetzt:'echt gesetzt','überdrückt':'überdrückt'};
/** Stirnschnitt durch den gewählten Stift, Blick entlang der Kernachse. */
export class Lupe{
 readonly el:HTMLElement;private kern:Element;private unten:Element;private oben:Element;private feder:Element;private art='';private key='';
 constructor(private s:Spiel){
  this.el=bau(`<figure id="lupe" hidden><svg viewBox="-178 -132 452 264" aria-hidden="true"><defs><pattern id="schraff" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="#39464b"/><path d="M0 0V16" stroke="#56666c" stroke-width="5"/></pattern><pattern id="schraffm" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="16" height="16" fill="#8a6424"/><path d="M0 0V16" stroke="#a87c33" stroke-width="5"/></pattern></defs>
  <rect x="-300" y="-172" width="620" height="344" fill="url(#schraff)"/><circle cx="${AXIS*100}" r="153" fill="#070a0b"/><rect class="lg gr"/><rect class="lb1" x="-262" y="${-BR*100}" width="270" height="${BR*200}" fill="#070a0b"/>
  <g class="lk"><circle cx="${AXIS*100}" r="${RP*100}" fill="url(#schraffm)" stroke="#e0b058" stroke-width="3"/><rect class="lg gk"/><path class="lkanal" d="M-1 ${-BR*100}H132V-20H175V-34H212V-20H264V20H232V34H196V20H132V${BR*100}H-1z" fill="#070a0b"/><polygon class="lu"/><path class="lh1" d="M238 6V158" stroke="#0b0f11" stroke-width="34"/><path class="lh2" d="M238 6V172" stroke="#5b7299" stroke-width="24"/></g><path class="lp" fill="none" stroke="#dfe6ea" stroke-linecap="round" stroke-width="12"/>
  <path class="lf" fill="none" stroke="#dfe6ea" stroke-width="7"/><polygon class="lo"/></svg><figcaption><b></b><span></span></figcaption></figure>`);
  this.kern=$('.lk',this.el);this.unten=$('.lu',this.el);this.oben=$('.lo',this.el);this.feder=$('.lf',this.el);}
 /** Bohrung, Kanal und Hebel für den gewählten Stift, beim Bohrmuldenschloss samt der zweiten Reihe */
 private kanal(z:number,m:number){const b=BR*m*100,q=z!==0,e=(k:string)=>$('.'+k,this.el),y=z*100-b;attr(e('lb1'),'y',String(y));attr(e('lb1'),'height',String(2*b));const B=SCHLITZ_B*100,d=-DECKE*100,t=-BODEN*100;
  attr(e('lkanal'),'d',q?`M-1 ${y}H${d+1}V${-B}H${t}V${B}H${d+1}V${y+2*b}H-1z`:`M-1 ${-b}H132V-20H175V-34H212V-20H264V20H232V34H196V20H132V${b}H-1z`);
  for(const[k,x,w]of[['gr',-262,262],['gk',0,d]]as const){const g=e(k);attr(g,'visibility',q?'visible':'hidden');attr(g,'x',String(x));attr(g,'width',String(w));attr(g,'y',String(-z*100-b));attr(g,'height',String(2*b));}
  attr(e('lh1'),'d',q?'M150 -62V-62':'M238 6V158');attr(e('lh2'),'d',q?`M150 -70V-52`:'M238 6V172');}
 zeichne(an:boolean){this.el.hidden=!an;if(!an)return;const sp=this.s,s=sp.s,i=sp.sel,p=s.stifte[i],kennt=sp.hilfe||sp.fuehlt?.i===i,z=kennt?p.zustand:'',w=s.kernwinkel*180/Math.PI*UEBER;
  const ruck=p.zustand==='bindet'?.035:0,key=[i,s.art.id,p.L,sp.hub===null,p.art,p.hub.toFixed(3),w.toFixed(2),z,p.locker,sp.schwer].join();if(key===this.key)return;this.key=key;
  const A=s.art,m=A.masstab??1,zy=reihe(i,A)*ZR,gr=m===1?'':` scale(${m})`,art=p.art+p.L+zy;if(art!==this.art){this.art=art;this.kanal(zy,m);attr(this.oben,'points',liegend(stiftUmriss(p.art)));attr(this.unten,'points',liegend([[0,0],[.1,.025],[.17,.085],[.225,.15],[.25,.19],[.255,p.L-.05],[.205,p.L],[0,p.L]]));}
  const db=p.set?.03:p.hub-p.d;attr(this.kern,'transform',`rotate(${(-w).toFixed(2)} ${AXIS*100} 0)`);attr(this.unten,'transform',`translate(${f(-(YB+p.hub)*m)} ${f(zy)})${gr}`);attr(this.oben,'transform',`translate(${f(-db*m)} ${f(zy-ruck*m)})${gr}`);
  const a=-(db+STIFT_H)*100,b=A.zweireihig?-385:-258;let d=`M${a} 0`;for(let k=1;k<12;k++)d+=`L${(a+(b-a)*k/12).toFixed(1)} ${k%2?-20:20}`;attr(this.feder,'d',d+`L${b} 0`);attr(this.feder,'transform',`translate(0 ${f(zy)})${gr}`);
  const lp=$('.lp',this.el);if(A.zweireihig){const h=Math.min(p.hub,sp.hub??0),q=fahne(reihe(i,A),m*(YB+h)-.05,h*m);attr(lp,'d',`M${f(-q.y)} ${f(q.z)}L${f(-q.y-FAHNE_L*Math.cos(q.w))} ${f(q.z+FAHNE_L*Math.sin(q.w))}`);}else attr(lp,'d','');
  this.el.dataset.z=sp.schwer?'':z;text($('b',this.el),`Stift ${i+1}`+(zy?zy>0?' vorn':' hinten':'')+(sp.schwer?'':`, ${ART_NAME[p.art]}`));text($('span',this.el),sp.schwer||!z?'':p.locker?'liegt nur auf der Kante':STAND[z as Stift['zustand']]);}
}
