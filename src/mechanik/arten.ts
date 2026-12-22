// Beschreibt die spielbaren Schlösser für die Mechanik, ohne jede Grafik.
export type SchlossId='vorhang'|'rund'|'profil'|'platte'|'doppelplatte';
export type HarkenForm='wave3'|'steps'|'long'|'snake2'|'snake1'|'ball';
export interface SchlossArt{
 id:SchlossId;name:string;kurz:string;ort:string;
 anzahl:number[];                       // wählbare Zahl der Stifte, erste = Standard
 familie:'stift'|'platte';
 beidseitig?:boolean;                   // Plättchen kommen abwechselnd von oben und unten
 spulen?:number;                        // Zahl der Sicherheitsstifte
 spielraum:number;                      // Weg über der Scherlinie bis zum Overset
 harke?:Partial<Record<HarkenForm,[number,number]>>; // ersetzt die Trefferzahl des Werkzeugs
 teil:[string,string];                  // Einzahl, Mehrzahl
 tipp:string;
}
export const ARTEN:SchlossArt[]=[
{id:'vorhang',name:'Vorhängeschloss',kurz:'Klares Acryl, Bügel springt auf',ort:'Keller, Schuppen, Spind',anzahl:[7],familie:'stift',spielraum:.3,teil:['Stift','Stifte'],tipp:'Kurzer Haken für jeden Stift einzeln, oder erst die lange Harke.'},
{id:'rund',name:'Rundzylinder',kurz:'Klares Acryl, außermittiger Kern',ort:'Ältere Türen, Aufsatzschlösser',anzahl:[5,6],familie:'stift',spielraum:.3,teil:['Stift','Stifte'],tipp:'Kurzer Haken. Weniger Stifte, dafür bricht jeder Fehler stärker durch.'},
{id:'profil',name:'Profilzylinder',kurz:'Mit Sicherheitsstiften',ort:'Haus- und Wohnungstür',anzahl:[5,6],familie:'stift',spulen:2,spielraum:.3,harke:{long:[1,2],steps:[1,2],wave3:[1,2]},teil:['Stift','Stifte'],tipp:'Kurzer Haken und viel Gefühl. Harken bleiben an den Spulenstiften hängen.'},
{id:'platte',name:'Plättchenschloss',kurz:'Flache Plättchen statt Stifte',ort:'Briefkasten, Schreibtisch',anzahl:[5],familie:'platte',spielraum:.17,harke:{snake2:[2,4],ball:[2,3],snake1:[1,3],wave3:[1,3],steps:[1,2],long:[1,2]},teil:['Plättchen','Plättchen'],tipp:'Die Doppelschlange ist hier stärker als der Haken.'},
{id:'doppelplatte',name:'Doppelplättchen',kurz:'Plättchen von beiden Seiten',ort:'Möbel, Automaten, alte Schränke',anzahl:[6],familie:'platte',beidseitig:true,spielraum:.17,harke:{ball:[2,4],snake2:[1,3],snake1:[1,2],wave3:[1,2],steps:[1,2],long:[1,2]},teil:['Plättchen','Plättchen'],tipp:'Die Doppelkugel trifft beide Seiten in einem Zug.'}];
export const art=(id:SchlossId)=>ARTEN.find(a=>a.id===id)!;
