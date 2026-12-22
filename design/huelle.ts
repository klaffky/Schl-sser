import '@fontsource/grenze/latin-500.css';import '@fontsource/grenze/latin-600.css';import '@fontsource/grenze/latin-700.css';import '@fontsource/grenze-gotisch/latin-600.css';
import '@fontsource/big-shoulders-display/latin-600';import '@fontsource/big-shoulders-display/latin-800';import '@fontsource/barlow-semi-condensed/latin-500.css';import '@fontsource/barlow-semi-condensed/latin-600.css';
import './stil.css';
import {ITEMS,outline,poly,TIP} from './umrisse';
import {PX,SET,BIND} from './szene';
const P=(cx:number,cy:number,r:number,deg:number)=>{const a=(deg-90)*Math.PI/180;return[(cx+r*Math.cos(a)).toFixed(2),(cy+r*Math.sin(a)).toFixed(2)];};
const arc=(cx:number,cy:number,r:number,a:number,b:number)=>`M${P(cx,cy,r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${P(cx,cy,r,b)}`;
const Z=[['#8c9aa3',0,25],['#a9c46c',26,55],['#dd5a34',56,100]] as [string,number,number][];
const ico=(d:string)=>`<svg viewBox="0 0 24 24" class="ico" aria-hidden="true">${d}</svg>`;
const MENU=ico('<path d="M4 7h16M4 12h10M4 17h16"/>'),BUCH=ico('<path d="M12 6.5C9.5 4.8 6.6 4.6 4 5v13c2.600-.4 5.500-.2 8 1.500 2.500-1.700 5.400-1.900 8-1.500V5c-2.600-.4-5.500-.2-8 1.500zm0 0V19.500"/>'),OHR=ico('<path d="M7 10a5 5 0 0 1 10 0c0 4-4 4-4 8a2.500 2.500 0 0 1-4.500 1.500M10 10a2 2 0 0 1 4 0c0 1.500-1.500 1.800-1.500 3"/>');
const tool=(i:number,len=3.1)=>{const x0=TIP-len+.15,s=100;return`<svg viewBox="0 0 ${len*s} 120" class="wz" aria-hidden="true"><polygon points="${poly(outline(ITEMS[i]),(x,y)=>((Math.max(x,x0)-x0)*s).toFixed(1)+','+((.86-y)*s-8).toFixed(1))}"/></svg>`;};
export function huelle(el:HTMLElement,v:'a'|'b',proj:(x:number,y:number,z?:number)=>number[]){
 const wide=innerWidth>innerHeight;
 if(v==='a'){
  const A=(p:number)=>-135+p*2.7;let t='';for(let p=0;p<=100;p+=2.5){const m=p%10===0,[x,y]=P(100,100,m?66:70,A(p)),[X,Y]=P(100,100,76,A(p));t+=`<path d="M${x} ${y}L${X} ${Y}" stroke="#e9d3a0" stroke-opacity="${m?.95:.45}" stroke-width="${m?1.8:1}"/>`;}
  const dial=`<svg viewBox="0 0 200 200" class="dial"><defs><linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe6b0"/><stop offset=".3" stop-color="#b98437"/><stop offset=".55" stop-color="#6d4617"/><stop offset=".8" stop-color="#d9ab58"/><stop offset="1" stop-color="#7a5120"/></linearGradient><linearGradient id="br2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e9c67c"/><stop offset="1" stop-color="#6b4417"/></linearGradient><radialGradient id="em" cx=".4" cy=".3"><stop offset="0" stop-color="#2b2019"/><stop offset="1" stop-color="#0f0a07"/></radialGradient></defs>
  ${Array.from({length:60},(_,i)=>{const[a,b]=P(100,100,98,i*6),[c,d]=P(100,100,92,i*6);return`<path d="M${a} ${b}L${c} ${d}" stroke="#4d3110" stroke-width="3.4"/>`;}).join('')}
  <circle cx="100" cy="100" r="95" fill="none" stroke="url(#br)" stroke-width="8"/><circle cx="100" cy="100" r="89.500" fill="none" stroke="url(#br2)" stroke-width="3.500"/><circle cx="100" cy="100" r="88" fill="url(#em)"/>
  ${Z.map(([c,a,b])=>`<path d="${arc(100,100,81,A(a),A(b))}" stroke="${c}" stroke-width="6" fill="none"/>`).join('')}${t}
  <path d="M100 100L${P(100,100,79,A(41))}" stroke="#fff3d2" stroke-width="3.200" stroke-linecap="round"/><circle cx="100" cy="100" r="34" fill="url(#br)"/><circle cx="100" cy="100" r="30.500" fill="url(#br2)"/>
  <text x="100" y="109" class="zahl">41</text><text x="100" y="164" class="zone">richtig</text></svg>`;
  const nx=(i:number)=>17+i*17.6;
  const pad=`<svg viewBox="0 0 140 150" class="pad"><rect x="1.500" y="1.500" width="137" height="147" rx="13" fill="#0f0a07" fill-opacity=".88" stroke="url(#br)" stroke-width="3"/>${[[9,9],[131,9],[9,141],[131,141]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="url(#br2)"/>`).join('')}
  ${PX.map((_,i)=>`<path d="M${nx(i)} 28V112" stroke="#e9d3a0" stroke-opacity="${i===2?0:.17}" stroke-width="5" stroke-linecap="round"/><text x="${nx(i)}" y="136" class="nr${i===2?' an':''}">${i+1}</text>`).join('')}
  <path d="M${nx(0)} 112H${nx(6)}" stroke="#e9d3a0" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/><path d="M${nx(2)} 112V28" stroke="#ffb24a" stroke-opacity=".55" stroke-width="7" stroke-linecap="round"/><path d="M${nx(2)-8} 46h16" stroke="#ffd48f" stroke-width="2"/>
  <circle cx="${nx(2)}" cy="70" r="17" fill="url(#br)"/><circle cx="${nx(2)}" cy="70" r="13" fill="url(#br2)"/><path d="M${nx(2)-4} 68l4-5 4 5M${nx(2)-4} 73l4 5 4-5" stroke="#3a2208" stroke-width="1.800" fill="none"/></svg>`;
  const[bx,by]=proj(PX[BIND],3.05,0);
  el.innerHTML=`<header><button class="rund">${MENU}</button><div class="titel"><b>Mit Anzeige</b>${wide?'<span>Vorhängeschloss, 7 Stifte</span>':''}</div><div class="uhr">0:42</div></header>
  <div class="fahne" style="left:${bx}px;top:${by}px">klemmt</div>
  <div class="links">${dial}</div><div class="rechts">${pad}</div>
  <div class="schild"><i></i><span>Kurzer Haken</span><i></i></div>`;
 }else{
  const cx=0,cy=170,A=(p:number)=>4+p*.86;let t='';for(let p=0;p<=100;p+=2){const m=p%10===0,[x,y]=P(cx,cy,m?116:122,A(p)),[X,Y]=P(cx,cy,130,A(p));t+=`<path d="M${x} ${y}L${X} ${Y}" stroke="#e8edee" stroke-opacity="${m?.9:.38}" stroke-width="${m?1.6:1}"/>`;}
  const g=`<svg viewBox="0 0 170 170" class="bogen"><path d="M0 170V14A156 156 0 0 1 156 170z" fill="#0b0f11" fill-opacity=".84"/>${Z.map(([c,a,b])=>`<path d="${arc(cx,cy,142,A(a),A(b))}" stroke="${c}" stroke-width="13" fill="none"/>`).join('')}${t}<path d="M${P(cx,cy,104,A(41))}L${P(cx,cy,142,A(41))}" stroke="#fff" stroke-width="4"/><circle cx="${P(cx,cy,142,A(41))[0]}" cy="${P(cx,cy,142,A(41))[1]}" r="12" fill="#e0b058" stroke="#0b0f11" stroke-width="3"/><text x="12" y="136" class="gross">41</text><text x="13" y="157" class="zone">richtig</text></svg>`;
  const ny=(i:number)=>150-i*21;
  const pad=`<svg viewBox="0 0 150 170" class="feld"><path d="M22 170A148 148 0 0 1 150 14V170z" fill="#0b0f11" fill-opacity=".62"/>${PX.map((_,i)=>{const y=ny(i),x=i<2?44+i*4:i<4?56+(i-2)*8:74+(i-4)*14;return`<path d="M${x} ${y}H126" stroke="${i===2?'#e0b058':'#e8edee'}" stroke-opacity="${i===2?.9:.22}" stroke-width="${i===2?3:2}"/><text x="137" y="${y+5}" class="nr${i===2?' an':''}">${i+1}</text>`;}).join('')}<path d="M126 ${ny(0)+4}V${ny(6)-4}" stroke="#e8edee" stroke-opacity=".5" stroke-width="3"/><circle cx="92" cy="${ny(2)}" r="18" fill="#e0b058"/><path d="M87 ${ny(2)-5}l-5 5 5 5M97 ${ny(2)-5}l5 5-5 5" stroke="#1d1507" stroke-width="2" fill="none"/></svg>`;
  const pins=PX.map((x,i)=>{const[px,py]=proj(x,3.02,0);const st=SET.includes(i)?'sitzt':i===BIND?'klemmt':'';return`<div class="pin ${st}" style="left:${px}px;top:${py}px"><b>${i+1}</b></div>`;}).join('');
  const[fx,fy]=proj(PX[BIND],-2.95,0);
  el.innerHTML=`<header><div class="titel"><b>Mit Anzeige</b><span>3 von 7 Stiften sitzen</span></div><div class="uhr">0:42</div><button class="rund">${MENU}</button></header>${pins}
  <div class="fahne" style="left:${fx}px;top:${fy}px">klemmt</div>
  <div class="links">${g}</div><div class="rechts">${pad}</div>
  <nav>${(wide?[2,3,5]:[2,3,5]).map(i=>`<div class="w${i===3?' an':''}">${tool(i)}<span>${ITEMS[i].n}</span></div>`).join('')}</nav>`;
 }
 void BUCH;void OHR;
}
