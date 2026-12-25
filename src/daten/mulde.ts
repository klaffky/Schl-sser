// Maße des Bohrmuldenschlosses, gemeinsam für 3D, Lupe und Spielablauf.
import type {SchlossArt} from '../mechanik/arten';
/** Versatz jeder Reihe zur Kernmitte, Länge der Fahne am Haken, halbe Breite des Querschlitzes, seine Decke und sein Boden */
export const ZR=.3,FAHNE_L=.62,SCHLITZ_B=.78,DECKE=-.825,BODEN=-1.62;
/** Lage eines Stifts entlang des Kanals */
export const pinX=(i:number,a:SchlossArt)=>-2.4+i*(a.abstand??.8);
/** 1 = vordere Reihe, -1 = hintere, 0 = nur eine Reihe */
export const reihe=(i:number,a:SchlossArt)=>a.zweireihig?i%2?-1:1:0;
/** Der Schaft liegt zwischen den Reihen, nur die Fahne schwenkt zum Stift. seite: -1 bis 1, spitze: Höhe der Fahnenspitze */
export function fahne(seite:number,spitze:number,heb:number){const w=seite*Math.acos(Math.min(.97,(.36+.35*heb)/FAHNE_L));return{w,y:Math.max(BODEN+.1,spitze-FAHNE_L*Math.cos(w)),z:ZR*seite-FAHNE_L*Math.sin(w)};}
