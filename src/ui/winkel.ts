import {bau,$,text,attr} from './dom';
import type {Spiel} from '../spiel/spiel';
const MAX=7,grad=(w:number)=>-60+Math.min(MAX,w)/MAX*120,an=(r:number,w:number)=>{const a=(grad(w)-90)*Math.PI/180;return`${(40+r*Math.cos(a)).toFixed(1)} ${(40+r*Math.sin(a)).toFixed(1)}`;};
/** Kleine Anzeige: wie weit der Kern gedreht ist und ob er gerade vor oder zurück dreht. */
export class Winkel{
 readonly el:HTMLElement;private ist=0;private alt=0;private richtung=0;private halt=0;private key='';
 constructor(private s:Spiel){let t='';for(let k=0;k<=MAX;k++)t+=`M${an(30,k)}L${an(k%2?34:36,k)}`;
  this.el=bau(`<div id="winkel" role="img"><svg viewBox="0 0 80 46"><path d="M${an(30,0)}A30 30 0 0 1 ${an(30,MAX)}" class="wb"/><path d="${t}" class="wt"/><path class="wn"/><circle cx="40" cy="40" r="4" class="wk"/><path d="M14 38H4m5-5l-5 5 5 5" class="pz"/><path d="M66 38h10m-5-5l5 5-5 5" class="pv"/></svg><span></span></div>`);}
 zeichne(dt:number,an_:boolean){this.el.hidden=!an_;if(!an_)return;const w=this.s.s.kernwinkel*180/Math.PI;this.ist+=(w-this.ist)*(1-Math.exp(-dt*12));
  const v=dt>0?(this.ist-this.alt)/dt:0;this.alt=this.ist;const r=v>.35?1:v<-.35?-1:0;if(r){this.richtung=r;this.halt=.45;}else if((this.halt-=dt)<=0)this.richtung=0;
  const sch=this.s.schwer,key=this.ist.toFixed(2)+this.richtung+sch;if(key===this.key)return;this.key=key;attr($('.wn',this.el),'d',`M40 40L${an(28,this.ist)}`);this.el.dataset.r=String(this.richtung);
  const g=this.ist.toFixed(1).replace('.',',')+'°',t=this.richtung>0?'vor':this.richtung<0?'zurück':'Kern';text($('span',this.el),sch?'':`${t} ${g}`);attr(this.el,'aria-label',`Kern ${g} gedreht${this.richtung?', dreht '+t:''}`);}
}
