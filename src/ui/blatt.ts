import {bau,$} from './dom';
import {symbol} from './symbole';
/** Ausziehbares Blatt: am Griff nach unten ziehen schließt es, nach oben zieht es groß. */
export class Blatt{
 private el:HTMLElement|null=null;private zu:(()=>void)|null=null;private vorher:Element|null=null;
 constructor(private wurzel:HTMLElement){addEventListener('keydown',e=>{if(e.key==='Escape'&&this.offen)this.schliesse();});}
 get offen(){return!!this.el;}
 oeffne(titel:string,inhalt:string,o:{gross?:boolean;fest?:boolean;klasse?:string;zu?:()=>void}={}):HTMLElement{
  this.schliesse(true);this.vorher=document.activeElement;this.zu=o.zu??null;
  const e=this.el=bau(`<div class="blattlage ${o.klasse??''}"><div class="schleier"></div><section class="blatt${o.gross?' gross':''}" role="dialog" aria-modal="true" aria-label="${titel}"><div class="blattkopf"><i class="lasche"></i><h2>${titel}</h2>${o.fest?'':`<button class="rund" data-zu aria-label="Schließen">${symbol('zu')}</button>`}</div><div class="blattinhalt">${inhalt}</div></section></div>`);
  this.wurzel.append(e);const b=$('.blatt',e),kopf=$('.blattkopf',e);requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('auf')));
  if(!o.fest){$('.schleier',e).onclick=()=>this.schliesse();$('[data-zu]',e).onclick=()=>this.schliesse();}
  let id=-1,y=0;kopf.addEventListener('pointerdown',v=>{if((v.target as Element).closest('button'))return;id=v.pointerId;y=v.clientY;kopf.setPointerCapture(id);b.style.transition='none';});
  kopf.addEventListener('pointermove',v=>{if(v.pointerId!==id)return;const d=v.clientY-y;b.style.transform=`translateY(${d>0?(o.fest?d*.25:d):0}px)`;if(d<-30)b.classList.add('gross');});
  const los=(v:PointerEvent)=>{if(v.pointerId!==id)return;id=-1;b.style.transition='';b.style.transform='';const d=v.clientY-y;if(d>90&&!o.fest)this.schliesse();else if(d>40&&!o.gross)b.classList.remove('gross');};kopf.addEventListener('pointerup',los);kopf.addEventListener('pointercancel',los);
  ($('[data-zu]',e)??$('button',e))?.focus({preventScroll:true});return $('.blattinhalt',e);}
 schliesse(still=false){const e=this.el;if(!e)return;this.el=null;e.classList.remove('auf');setTimeout(()=>e.remove(),still?0:320);const z=this.zu;this.zu=null;if(!still)z?.();if(this.vorher instanceof HTMLElement)this.vorher.focus({preventScroll:true});}
}
