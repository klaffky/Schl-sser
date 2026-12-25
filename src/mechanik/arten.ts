// Beschreibt die spielbaren Schlösser für die Mechanik, ohne jede Grafik.
import type {StiftArt} from '../daten/stiftform';
export type SchlossId='vorhang'|'rund'|'profil'|'platte'|'doppelplatte'|'alltag'|'mulde';
export type HarkenForm='wave3'|'steps'|'long'|'snake2'|'snake1'|'ball';
/** Wie viele Sicherheitsstifte stecken im Schloss? Wo sie sitzen, wird jedes Mal neu gemischt. */
export type Mischung='standard'|'spule1'|'gemischt'|'spezial';
export const MISCHUNGEN:[Mischung,string][]=[['standard','Standard'],['spule1','1 Spule'],['gemischt','2–3 gemischt'],['spezial','Alle spezial']];
export interface SchlossArt{
 id:SchlossId;name:string;kurz:string;ort:string;
 anzahl:number[];                       // wählbare Zahl der Stifte, erste = Standard
 familie:'stift'|'platte';
 zweireihig?:boolean;                   // Stifte versetzt in zwei Reihen, Querschlitz (Bohrmulden)
 abstand?:number;masstab?:number;       // Abstand und Größe der Stifte, falls kleiner als üblich
 beidseitig?:boolean;                   // Plättchen kommen abwechselnd von oben und unten
 mischung?:Mischung;                    // Vorgabe, wenn der Spieler nichts wählt
 fest?:StiftArt[];                      // unveränderliche Bestückung, Rest ist Standard
 blickdicht?:boolean;                   // Gehäuse ist nie durchsichtig
 spielraum:number;                      // Weg über der Scherlinie bis zum Overset
 harke?:Partial<Record<HarkenForm,[number,number]>>; // ersetzt die Trefferzahl des Werkzeugs
 teil:[string,string];                  // Einzahl, Mehrzahl
 tipp:string;
}
export const ARTEN:SchlossArt[]=[
{id:'vorhang',name:'Vorhängeschloss',kurz:'Klares Acryl, Bügel springt auf',ort:'Keller, Schuppen, Spind',anzahl:[7],familie:'stift',spielraum:.3,teil:['Stift','Stifte'],tipp:'Kurzer Haken für jeden Stift einzeln, oder erst die lange Harke.'},
{id:'rund',name:'Rundzylinder',kurz:'Klares Acryl, außermittiger Kern',ort:'Ältere Türen, Aufsatzschlösser',anzahl:[5,6],familie:'stift',spielraum:.3,teil:['Stift','Stifte'],tipp:'Kurzer Haken. Weniger Stifte, dafür bricht jeder Fehler stärker durch.'},
{id:'profil',name:'Profilzylinder',kurz:'Mit Sicherheitsstiften',ort:'Haus- und Wohnungstür',anzahl:[5,6],familie:'stift',mischung:'gemischt',spielraum:.3,harke:{long:[1,2],steps:[1,2],wave3:[1,2]},teil:['Stift','Stifte'],tipp:'Kurzer Haken und viel Gefühl. Harken setzen Sicherheitsstifte nie richtig.'},
{id:'platte',name:'Plättchenschloss',kurz:'Flache Plättchen statt Stifte',ort:'Briefkasten, Schreibtisch',anzahl:[5],familie:'platte',spielraum:.17,harke:{snake2:[2,4],ball:[2,3],snake1:[1,3],wave3:[1,3],steps:[1,2],long:[1,2]},teil:['Plättchen','Plättchen'],tipp:'Die Doppelschlange ist hier stärker als der Haken.'},
{id:'doppelplatte',name:'Doppelplättchen',kurz:'Plättchen von beiden Seiten',ort:'Möbel, Automaten, alte Schränke',anzahl:[6],familie:'platte',beidseitig:true,spielraum:.17,harke:{ball:[2,4],snake2:[1,3],snake1:[1,2],wave3:[1,2],steps:[1,2],long:[1,2]},teil:['Plättchen','Plättchen'],tipp:'Die Doppelkugel trifft beide Seiten in einem Zug.'},
{id:'alltag',name:'Alltagsschloss',kurz:'Blickdicht, enger Kanal, 2 Spulen',ort:'Schuppen, Gartentor, Werkzeugkiste',anzahl:[5],familie:'stift',fest:['spule','spule'],blickdicht:true,spielraum:.24,harke:{long:[0,1],steps:[0,1],wave3:[0,1],snake1:[0,1],snake2:[0,0],ball:[0,0]},teil:['Stift','Stifte'],tipp:'Harken klemmen im engen Kanal. Nimm den kurzen Haken und achte auf den Kern.'},
{id:'mulde',name:'Bohrmulden',kurz:'Querschlitz, zwei Stiftreihen',ort:'Neuere Wohnungstüren',anzahl:[8,6],familie:'stift',zweireihig:true,abstand:.54,masstab:.66,spielraum:.3,teil:['Stift','Stifte'],tipp:'Nur der Bohrmulden-Haken passt. Seine Fahne schwenkt zur vorderen oder hinteren Reihe.'}];
export const art=(id:SchlossId)=>ARTEN.find(a=>a.id===id)!;
