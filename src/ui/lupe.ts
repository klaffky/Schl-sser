import {bau,$,text,attr} from './dom';
import type {Spiel} from '../spiel/spiel';
import {YB,type Stift} from '../mechanik/schloss';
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
  <rect x="-272" y="-172" width="592" height="344" fill="url(#schraff)"/><circle cx="${AXIS*100}" r="153" fill="#070a0b"/><rect x="-262" y="${-BR*100}" width="270" height="${BR*200}" fill="#070a0b"/>
  <g class="lk"><circle cx="${AXIS*100}" r="${RP*100}" fill="url(#schraffm)" stroke="#e0b058" stroke-width="3"/><path d="M-1 ${-BR*100}H132V-20H175V-34H212V-20H264V20H232V34H196V20H132V${BR*100}H-1z" fill="#070a0b"/><polygon class="lu"/><path d="M238 6V158" stroke="#0b0f11" stroke-width="34"/><path d="M238 6V172" stroke="#5b7299" stroke-width="24"/></g>
  <path class="lf" fill="none" stroke="#dfe6ea" stroke-width="7"/><polygon class="lo"/></svg><figcaption><b></b><span></span></figcaption></figure>`);
  this.kern=$('.lk',this.el);this.unten=$('.lu',this.el);this.oben=$('.lo',this.el);this.feder=$('.lf',this.el);}
 zeichne(an:boolean){this.el.hidden=!an;if(!an)return;const sp=this.s,s=sp.s,i=sp.sel,p=s.stifte[i],kennt=sp.hilfe||sp.fuehlt?.i===i,z=kennt?p.zustand:'',w=s.kernwinkel*180/Math.PI*UEBER;
  const ruck=p.zustand==='bindet'?.035:0,key=[i,p.art,p.hub.toFixed(3),w.toFixed(2),z,p.locker,sp.schwer].join();if(key===this.key)return;this.key=key;
  const art=p.art+p.L;if(art!==this.art){this.art=art;attr(this.oben,'points',liegend(stiftUmriss(p.art)));attr(this.unten,'points',liegend([[0,0],[.1,.025],[.17,.085],[.225,.15],[.25,.19],[.255,p.L-.05],[.205,p.L],[0,p.L]]));}
  const db=p.set?.03:p.hub-p.d;attr(this.kern,'transform',`rotate(${(-w).toFixed(2)} ${AXIS*100} 0)`);attr(this.unten,'transform',`translate(${f(-(YB+p.hub))} 0)`);attr(this.oben,'transform',`translate(${f(-db)} ${f(-ruck)})`);
  const a=-(db+STIFT_H)*100,b=-258;let d=`M${a} 0`;for(let k=1;k<12;k++)d+=`L${(a+(b-a)*k/12).toFixed(1)} ${k%2?-20:20}`;attr(this.feder,'d',d+`L${b} 0`);
  this.el.dataset.z=sp.schwer?'':z;text($('b',this.el),sp.schwer?`Stift ${i+1}`:`Stift ${i+1}, ${ART_NAME[p.art]}`);text($('span',this.el),sp.schwer||!z?'':p.locker?'liegt nur auf der Kante':STAND[z as Stift['zustand']]);}
}
