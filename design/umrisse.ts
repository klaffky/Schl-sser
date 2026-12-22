// Werkzeug-Umrisse aus dem alten Trainer: gleiche Punkte für 3D-Klinge und SVG.
export type Quad=[number,number,number,number];
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
export const TIP=2.92;
export const ITEMS:{n:string;k:string;v:any}[]=[
{n:'Kleiner Halbdiamant',k:'diamond',v:{h:.3,l:.42}},{n:'Dreifach-Welle',k:'rake',v:'wave3'},{n:'Schlüssel-Auszieher',k:'extract',v:'extract'},
{n:'Kurzer Haken',k:'hook',v:{run:.55,w:.095}},{n:'Doppelkugel',k:'ball',v:'ball'},{n:'Langer Haken',k:'hook',v:{run:1.05,w:.085}},
{n:'Abgestufte Harke',k:'rake',v:'steps'},{n:'Lange Harke',k:'rake',v:'long'},{n:'Halbdiamant',k:'diamond',v:{h:.44,l:.6}},
{n:'Flachhaken',k:'hook',v:{run:.3,w:.105,flat:true}},{n:'Doppelschlange',k:'rake',v:'snake2'},{n:'Einfache Schlange',k:'rake',v:'snake1'}];
export function strip(c:number[][]):Quad[]{return c.map(([x,y,w],i)=>{const a=c[Math.max(0,i-1)],b=c[Math.min(c.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[x-dy/l*w,y+dx/l*w,x+dy/l*w,y-dx/l*w];});}
export function hookPairs(v:any,x:number,y:number,sy:number){const c=[[-4.8,sy,.13],[-4.3,sy,.12],[-3.5,sy,.1],[x-v.run-.05,sy,v.w]],ex=x-v.run;
 for(let i=0;i<50;i++){const t=i/49,a=1-t,k1=v.flat?0:v.run>1?.3:.12,k2=v.flat?0:.05,W=v.flat?v.w:v.w-.03*t;
  c.push([a*a*a*ex+3*a*a*t*(x-k1)+3*a*t*t*x+t*t*t*x,a*a*a*sy+3*a*a*t*sy+3*a*t*t*(sy+k2)+t*t*t*(y-.01),!v.flat&&t>.94?W*Math.sqrt(Math.max(.08,1-((t-.94)/.06)**2)):W]);}
 return strip(c);}
export function diaPairs(v:any,x:number,y:number,sy:number):Quad[]{const b=y-v.h,l=v.l,th=v.h>.4?.1:.07;
 return[[-4.8,sy+.12],[-3.6,sy+.1],[x-l-.45,sy+.09],[x-l,b+th],[x-l*.57,b+th+.02],[x-.03,y-.02],[x+.03,y-.02],[x+l*.43,b+.07],[x+l*.47,b]].map(([px,py],i)=>[px,py,px,i<1?sy-.12:i<2?sy-.1:i<3?sy-.09:i<4?b-.06:i<8?b-.06+(i-3)*.01:b-.01] as Quad);}
const TEETH:any={wave3:[[.4,.32],[1,.24],[1.6,.24]],steps:[[.42,.36],[.86,.29],[1.3,.22],[1.74,.16]],long:[.62,1.77,2.92,4.07,5.22].map(d=>[d,.3]),snake2:[[.14,.3],[.8,.24],[1.45,.13]],snake1:[[.14,.28],[.95,.12]]};
function scallop(t:number[][],d:number,depth:number,base:number){const n=t.length;if(d<=t[0][0])return -.1+(t[0][1]+.1)*d/t[0][0];
 for(let i=0;i<n-1;i++)if(d<=t[i+1][0]){const f=(d-t[i][0])/(t[i+1][0]-t[i][0]);return t[i][1]+(t[i+1][1]-t[i][1])*f-depth*Math.sin(Math.PI*f);}
 const f=clamp((d-t[n-1][0])/.35,0,1);return t[n-1][1]+(base-t[n-1][1])*f;}
export function longPairs(v:string):Quad[]{const q:Quad[]=[];for(let i=0;i<260;i++){const x=-4.8+(TIP+4.8)*i/259,d=TIP-x,w=.1+clamp((-3.4-x)/1.4,0,1)*.03;let hi=w,lo=-w;
 if(v==='ball'){const c=(p:number,r:number)=>Math.abs(d-p)<r?Math.sqrt(r*r-(d-p)**2):0,h=Math.max(c(.21,.21),c(.58,.25));if(d<.8)hi=Math.max(h,d>.3?.09:.02);lo=-hi;}
 else if(v==='extract'){const f=clamp(d/5,0,1);lo=-.1;hi=d<.4?-.09+.25*d/.4:-.02+f*.14;}
 else{hi=scallop(TEETH[v],d,v==='long'?.2:v[1]==='n'?.26:.15,.1);
  if(v[1]==='n'){const e=v==='snake2'?.75:.7;if(d<e)lo=-.1-.1*Math.sin(Math.PI*d/e)+(1-d/e)*.12;if(d<.14)lo=Math.min(lo,hi-.03);}else hi=Math.max(hi,lo+.02);}
 q.push([x,Math.max(hi,lo+.015),x,lo]);}return q;}
/** Umriss mit Spitze bei x≈0…TIP, Schaft auf y=0 */
export function outline(it:{k:string;v:any}):Quad[]{return it.k==='hook'?hookPairs(it.v,TIP-.1,it.v.run>1?.74:.5,0):it.k==='diamond'?diaPairs(it.v,TIP-.3,it.v.h-.02,0):longPairs(it.v);}
export function poly(q:Quad[],f:(x:number,y:number)=>string){return[...q.map(p=>f(p[0],p[1])),...[...q].reverse().map(p=>f(p[2],p[3]))].join(' ');}
