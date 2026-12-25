import {outline,poly,TIP,type Quad} from '../daten/umriss';
import type {Werkzeug} from '../daten/werkzeuge';
import type {SchlossId} from '../mechanik/arten';
import {STIFT_H,stiftUmriss,type StiftArt} from '../daten/stiftform';
const S:Record<string,string>={
 menu:'<path d="M4 7h16M4 12h10M4 17h16"/>',zu:'<path d="M6 6l12 12M18 6L6 18"/>',zurueck:'<path d="M14 5l-7 7 7 7"/>',weiter:'<path d="M10 5l7 7-7 7"/>',
 buch:'<path d="M12 6.500C9.500 4.800 6.600 4.600 4 5v13c2.600-.4 5.500-.2 8 1.500 2.500-1.700 5.400-1.900 8-1.500V5c-2.600-.4-5.500-.2-8 1.500zm0 0V19.500"/>',
 marke:'<circle cx="12" cy="9" r="5.500"/><path d="M8.500 13.500L7 21l5-2.500L17 21l-1.500-7.500"/>',regler:'<path d="M4 8h9m5 0h2M4 16h3m5 0h8"/><circle cx="15.500" cy="8" r="2.400"/><circle cx="9.500" cy="16" r="2.400"/>',
 loesen:'<path d="M6 5v7a6 6 0 0 0 12 0V9"/><path d="M14.500 12.500L18 9l3.500 3.500"/>',tasten:'<path d="M4 18h16"/><path d="M6 14v-3M10 14V7M14 14v-5M18 14V5"/>',etui:'<path d="M3 6h18v13H3zM3 13h18M8 13v6M13 13v6M18 13v6"/><path d="M8 9.500V13M13 9v4M18 10v3"/>',
 neu:'<path d="M19 12a7 7 0 1 1-2.200-5.100L19 9M19 4.500V9h-4.500"/>',info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.1"/>',haken:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
 ton:'<path d="M4 10v4h3.500L12 18V6l-4.500 4zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',schloss:'<rect x="5" y="11" width="14" height="9.500" rx="1.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
export const symbol=(n:string)=>`<svg viewBox="0 0 24 24" class="sym" aria-hidden="true">${S[n]}</svg>`;
export function werkzeugUmriss(w:Werkzeug):Quad[]{return outline(w);}
export function werkzeugBild(w:Werkzeug,len=3.1){if(w.k==='wrench')return'<svg viewBox="0 0 310 120" class="wzb" aria-hidden="true"><path d="M20 96h50q10 0 10-10V48q0-10 10-10h200" fill="none" stroke="currentColor" stroke-width="15"/></svg>';
 if(w.v==='long')len=6;const x0=TIP-len+.15,s=100;return`<svg viewBox="0 0 ${len*s} ${len>4?160:120}" class="wzb" aria-hidden="true"><polygon fill="currentColor" points="${poly(werkzeugUmriss(w),(x,y)=>((Math.max(x,x0)-x0)*s).toFixed(1)+','+((.86-y)*s-(len>4?-10:8)).toFixed(1))}"/></svg>`;}
/** Umrisse der spielbaren Schlösser */
export const schlossBild=(id:SchlossId)=>`<svg viewBox="0 0 72 72" class="sb" aria-hidden="true">${{
 vorhang:'<path d="M23 32V21a13 13 0 0 1 26 0v11" class="dick"/><rect x="14" y="32" width="44" height="32" rx="2"/><path d="M36 64V44M30 50h-8M30 55h-8M30 60h-8" class="m"/>',
 rund:'<circle cx="36" cy="36" r="27"/><circle cx="36" cy="43" r="13" class="m"/><path d="M36 35v8l3 2-3 3v5" class="m"/>',
 profil:'<path d="M26 34a14 14 0 1 1 20 0v26a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5z"/><circle cx="36" cy="23" r="8.500" class="m"/><path d="M36 18v10" class="m"/>',
 alltag:'<path d="M23 32V21a13 13 0 0 1 26 0v11" class="dick"/><path d="M16 32h40v26l-6 6H22l-6-6z"/><circle cx="36" cy="48" r="8" class="m"/><path d="M36 43v3l2 2-3 2 2 3" class="m"/>',
 mulde:'<path d="M26 34a14 14 0 1 1 20 0v26a5 5 0 0 1-5 5H31a5 5 0 0 1-5-5z"/><circle cx="36" cy="23" r="8.500" class="m"/><path d="M31 21h10v4H31z" class="m"/><path d="M33 42h.1M39 46h.1M33 50h.1M39 54h.1" class="m" stroke-width="4" stroke-linecap="round"/>',
 platte:'<circle cx="36" cy="36" r="24"/><circle cx="36" cy="36" r="13" class="m"/><path d="M36 27v18M30 31h12M30 36h12M30 41h12" class="m"/>',
 doppelplatte:'<circle cx="36" cy="36" r="24"/><circle cx="36" cy="36" r="13" class="m"/><path d="M36 25v22M29 29h7M36 33h7M29 38h7M36 43h7" class="m"/>'}[id]}</svg>`;
const P='<path d="M20 30a13 13 0 1 1 20 0v20a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z"/>',K='<circle cx="30" cy="30" r="25"/><circle cx="30" cy="30" r="15" class="m"/>',Z='<path d="M29 20v5l4 3-4 3 3 3-2 2v5" class="m"/>',BB='<rect x="16" y="6" width="28" height="48" rx="3"/>';
const B:Record<string,string>={
 profil:P+'<circle cx="30" cy="20" r="8" class="m"/><path d="M30 15v10" class="m"/>',spule:'<path d="M14 8h32M14 52h32"/><path d="M20 12h20v8l-6 4v12l6 4v8H20v-8l6-4V24l-6-4z" class="m"/>',mulde:P+'<circle cx="30" cy="20" r="8" class="m"/><path d="M24 20h12" class="m"/><path d="M25 38h.1M31 42h.1M27 47h.1" class="dick m"/>',
 elektro:'<circle cx="30" cy="30" r="24"/><path d="M22 34a11 11 0 0 1 16 0M18 28a17 17 0 0 1 24 0" class="m"/><path d="M30 40h.1" class="dick m"/>',rund:'<circle cx="30" cy="30" r="25"/><circle cx="30" cy="36" r="12" class="m"/><path d="M30 29v14" class="m"/>',
 zuhalt:'<rect x="8" y="8" width="44" height="44" rx="2"/><path d="M14 18h26M14 25h32M14 32h22M14 39h29" class="m"/>',buntbart:BB+'<circle cx="30" cy="24" r="5" class="m"/><path d="M28 28l-3 16h10l-3-16" class="m"/>',
 platte:K+'<path d="M30 20v20M23 25h14M23 30h14M23 35h14" class="m"/>',doppel:K+'<path d="M30 18v24M22 22h8M30 27h8M22 32h8M30 37h8" class="m"/>',vorhang:'<path d="M19 27V18a11 11 0 0 1 22 0v9"/><rect x="11" y="27" width="38" height="26" rx="2"/><path d="M30 34v12" class="m"/>',
 scheibe:K+'<path d="M30 21a9 9 0 0 1 0 18z" class="m"/><path d="M42 18l-4 4M42 42l-4-4" class="m"/>',zahl:'<rect x="6" y="18" width="48" height="24" rx="2"/><path d="M18 18v24M30 18v24M42 18v24" class="m"/><path d="M12 27v6M24 27v6M36 27v6M48 27v6" class="m"/>',
 auto:'<rect x="12" y="8" width="36" height="44" rx="10"/><rect x="26" y="16" width="8" height="28" class="m"/><path d="M30 20c-3 4 3 6 0 10s3 6 0 10" class="m"/>',rohr:'<circle cx="30" cy="30" r="25"/><circle cx="30" cy="30" r="13" class="m"/><circle cx="30" cy="30" r="7" class="m"/><path d="M30 17v4M39 21l-3 3M43 30h-4M21 21l3 3M17 30h4" class="m"/>',
 kreuz:'<circle cx="30" cy="30" r="25"/><path d="M27 14h6v13h13v6H33v13h-6V33H14v-6h13z" class="m"/>',tresor:'<rect x="6" y="6" width="48" height="48" rx="2"/><circle cx="30" cy="30" r="14" class="m"/><path d="M30 16v6M44 30h-6M30 44v-6M16 30h6" class="m"/>',vierkant:'<circle cx="30" cy="30" r="25"/><path d="M30 17l12 21H18z" class="m"/>',
 rest:K+'<path d="M27 19h6v14l-3 3-3-2z" class="m"/><path d="M30 41v4" class="m"/>',eng:K+'<path d="M29 18v6l5 3-6 3 5 3-4 3v7" class="m"/>',ungleich:'<path d="M8 40h44"/><path d="M14 40V24h6v16M27 40V12h6v28M40 40V30h6v10" class="m"/>',magnet:'<rect x="8" y="16" width="44" height="28" rx="3"/><path d="M18 25h.1M28 33h.1M38 24h.1M44 35h.1" class="dick m"/>'};
void Z;
export const lexBild=(id:string)=>`<svg viewBox="0 0 60 60" class="lb" aria-hidden="true">${B[id]}</svg>`;
const SCH:Record<string,string>={zacken:'<circle cx="14" cy="20" r="9"/><path d="M23 17h36l3 3-4 4-4-3-4 4-4-4-5 4-4-3-5 3h-9" class="m"/>',flach:'<rect x="4" y="10" width="17" height="20" rx="4"/><path d="M21 17h24l3 3-3 3-4-2-4 3-4-3-4 3h-8" class="m"/>',mulden:'<circle cx="14" cy="20" r="9"/><path d="M23 14h37l3 6-3 6H23zM32 20h.1M41 18h.1M50 21h.1" class="m"/>',
 bart:'<circle cx="13" cy="16" r="8"/><path d="M21 16h41M50 16v14h10V16M54 24h2" class="m"/>',rohr:'<circle cx="14" cy="20" r="9"/><path d="M23 16h26v8H23z" class="m"/><circle cx="55" cy="20" r="6" class="m"/>',kreuz:'<circle cx="14" cy="20" r="9"/><path d="M23 20h22M52 10v20M42 20h20" class="m"/>',keiner:'<rect x="14" y="8" width="42" height="24" rx="3"/><path d="M23 16v8M35 16v8M47 16v8" class="m"/>'};
export const schluesselBild=(id:string)=>`<svg viewBox="0 0 68 40" class="schl" aria-hidden="true">${SCH[id]}</svg>`;
/** Gehäusestift von der Seite, aus demselben Umriss wie der 3D-Stift. Unten ist die Seite zum Kern. */
export const stiftBild=(a:StiftArt)=>{const u=stiftUmriss(a),p=([r,y]:[number,number],v:number)=>`${(30+v*r*100).toFixed(1)},${((STIFT_H-y)*100+4).toFixed(1)}`;return`<svg viewBox="0 0 60 126" class="stb" aria-hidden="true"><polygon points="${[...u.map(q=>p(q,1)),...[...u].reverse().map(q=>p(q,-1))].join(' ')}"/></svg>`;};
