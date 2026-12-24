// Umrisse der Gehäusestifte. Dieselben Zahlen formen den 3D-Stift, die Lupe und die Zeichnung im Lexikon.
export type StiftArt='standard'|'spule'|'pilz'|'gezahnt';
export const STIFTARTEN:StiftArt[]=['standard','spule','pilz','gezahnt'];
export const ART_NAME:Record<StiftArt,string>={standard:'Standard',spule:'Spule',pilz:'Pilz',gezahnt:'Gezahnt'};
export const STIFT_R=.255,STIFT_H=1.18,RILLE=.13;
/** Punkte [Radius, Höhe] von unten nach oben. Unten liegt an der Scherlinie, wenn der Stift gesetzt ist. */
export function stiftUmriss(a:StiftArt):[number,number][]{
 const R=STIFT_R,H=STIFT_H,fuss:[number,number][]=[[0,0],[R-.05,0],[R-.012,.025],[R,.05]],kopf:[number,number][]=[[R,H-.05],[R-.012,H-.025],[R-.05,H],[0,H]];
 if(a==='spule')return[...fuss,[R,.18],[R-.02,.2],[.12,.27],[.11,.32],[.11,.86],[.12,.91],[R-.02,.98],[R,1],...kopf];
 if(a==='pilz')return[...fuss,[R,.14],[R-.02,.165],[.105,.2],[.1,.23],[R-.01,.95],[R,.98],...kopf];
 if(a==='gezahnt'){const p=[...fuss];for(let k=1;k<=7;k++){const y=k*RILLE;p.push([R,y-.033],[R-.075,y],[R,y+.033]);}return[...p,...kopf];}
 return[...fuss,...kopf];
}
