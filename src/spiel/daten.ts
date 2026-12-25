import {art,type Mischung,type SchlossId} from '../mechanik/arten';
import type {Gefuehl} from '../mechanik/schloss';
export type StufeId='anzeige'|'ohne'|'dicht'|'gehoer'|'frei'|'uebung'|'falseset'|'zu'|'tutorial';
export interface StufeDef{id:StufeId;n:string;kurz:string;hilfe:boolean;dicht:boolean;text:boolean;wertung:boolean}
export const STUFEN:StufeDef[]=[
{id:'anzeige',n:'Mit Anzeige',kurz:'Der klemmende Stift leuchtet',hilfe:true,dicht:false,text:true,wertung:true},
{id:'ohne',n:'Ohne Anzeige',kurz:'Du siehst alles, musst aber selbst tasten',hilfe:false,dicht:false,text:true,wertung:true},
{id:'dicht',n:'Blickdicht',kurz:'Kein Blick ins Schloss, nur das Gefühl',hilfe:false,dicht:true,text:true,wertung:true},
{id:'gehoer',n:'Nur nach Gehör',kurz:'Kein Bild, kein Text, nur Töne',hilfe:false,dicht:true,text:false,wertung:true},
{id:'uebung',n:'Der letzte Stift hakt',kurz:'Fehler finden und beheben, drei Runden',hilfe:false,dicht:true,text:true,wertung:false},
{id:'falseset',n:'False Set',kurz:'Geführt: den falsch gesetzten Stift finden und lösen',hilfe:false,dicht:true,text:true,wertung:false},
{id:'zu',n:'Alles unten, aber zu',kurz:'Ursache fühlen, nennen, beheben, drei Runden',hilfe:false,dicht:true,text:true,wertung:false},
{id:'frei',n:'Freies Üben',kurz:'Alle Hilfen selbst einstellen',hilfe:true,dicht:false,text:true,wertung:false},
{id:'tutorial',n:'Tutorial',kurz:'In wenigen Minuten zum ersten offenen Schloss',hilfe:true,dicht:false,text:true,wertung:false}];
export const stufe=(id:StufeId)=>STUFEN.find(s=>s.id===id)!;
export const FAHNE:Record<Gefuehl,string>={weich:'federt',klemmt:'klemmt',hakt:'klemmt, zu viel Last',fest:'alles klemmt',gesetzt:'locker, keine Feder',overset:'steckt fest',locker:'wackelt',falsch:'drückt den Hebel zurück'};
/** In den Übungen nur beschreiben, was man fühlt */
export const BESCHREIBT:Record<Gefuehl,string>={...FAHNE,hakt:'klemmt',locker:'wackelt stark'};
export interface Erfolg{id:string;n:string;t:string}
export const ERFOLGE:Erfolg[]=[
{id:'erstes',n:'Erster Klang',t:'Ein Schloss geöffnet'},{id:'tutorial',n:'Eingearbeitet',t:'Tutorial beendet'},{id:'sauber',n:'Ruhige Hand',t:'Ohne einen Fehler geöffnet'},{id:'schnell',n:'Unter einer Minute',t:'Sechs oder mehr Stifte in 60 Sekunden'},
{id:'ohne',n:'Ohne Netz',t:'Stufe „Ohne Anzeige“ geschafft'},{id:'dicht',n:'Blindflug',t:'Stufe „Blickdicht“ geschafft'},{id:'gehoer',n:'Feines Ohr',t:'Nur nach Gehör geöffnet'},{id:'spule',n:'Nicht getäuscht',t:'Einen Profilzylinder mit Sicherheitsstiften geöffnet'},
{id:'alle',n:'Schlüsselbund',t:'Alle sieben Schlösser geöffnet'},{id:'retter',n:'Mit Gefühl gerettet',t:'Overset gelöst, ohne einen anderen Stift zu verlieren'},{id:'doktor',n:'Schlossdoktor',t:'Übung ohne falsche Diagnose beendet'},{id:'satz',n:'Voller Satz',t:'Alle 13 Werkzeuge benutzt'},
{id:'zurueck',n:'Zurückgedreht',t:'Einen False Set von Hand gelöst'},{id:'spezial',n:'Alles Spezial',t:'Ein Schloss nur mit Sicherheitsstiften geöffnet'},{id:'hundert',n:'Hundert Klicks',t:'100 Stifte gesetzt'},{id:'rest',n:'Bruchstück',t:'Einen Schlüsselrest herausgezogen'}];
export interface Stand{best:Record<string,number>;fehlerfrei:Record<string,boolean>;erfolge:string[];auf:string[];werkzeuge:number[];klicks:number;geoeffnet:number;schloss:SchlossId;n:Record<string,number>;tutorial:boolean;ton:boolean;vib:boolean;lupe:boolean;farbig:boolean;oben:boolean;hilfe:boolean;sicht:'klar'|'roentgen'|'dicht';mischung:Partial<Record<SchlossId,Mischung>>;schwer:boolean;schnitt:boolean;guete:'auto'|0|1|2;autoStufe:0|1|2}
const NAME='stiftschloss-trainer-1',LEER:Stand={best:{},fehlerfrei:{},erfolge:[],auf:[],werkzeuge:[],klicks:0,geoeffnet:0,schloss:'vorhang',n:{},tutorial:false,ton:true,vib:true,lupe:true,farbig:false,oben:true,hilfe:true,sicht:'klar',mischung:{},schwer:false,schnitt:true,guete:'auto',autoStufe:2};
export function lade():Stand{try{const j=JSON.parse(localStorage.getItem(NAME)??'{}');return{...structuredClone(LEER),...(j&&typeof j==='object'?j:{})};}catch{return structuredClone(LEER);}}
export function sichere(s:Stand){try{localStorage.setItem(NAME,JSON.stringify(s));}catch{/* privater Modus: Stand gilt nur für diese Sitzung */}}
export const zeitText=(s:number)=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export const zeitGenau=(s:number)=>s<60?`${s.toFixed(1).replace('.',',')} s`:`${zeitText(s)} min`;
/** Die Vorgabe eines Schlosses behält den alten Namen, damit frühere Bestzeiten gültig bleiben. */
export const bestKey=(sch:SchlossId,n:number,st:StufeId,m?:Mischung,schwer=false)=>`${sch}-${n}-${st}${m&&m!==vorgabe(sch)?'-'+m:''}${schwer?'-schwer':''}`;
export const vorgabe=(sch:SchlossId):Mischung=>art(sch).mischung??'standard';
