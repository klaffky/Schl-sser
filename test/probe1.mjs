import {oeffne,spule} from './bilder.mjs';const S=process.argv[2],a=process.argv[3];
const{b,p,fehler}=await oeffne(a);await spule(p,2);await p.screenshot({path:`${S}/1-start-${a}.png`});
await p.evaluate(()=>{const{app}=window.trainer;app.starte('anzeige');const s=app.spiel;s.setzeDruck(41);});await spule(p,2);
await p.evaluate(()=>{const s=window.trainer.app.spiel;for(let k=0;k<3;k++){const i=s.s.bindet;s.s.setze(i,[]);}s.waehleStift(s.s.bindet);s.hebe(.35);});await spule(p,.9);await p.screenshot({path:`${S}/1-spiel-${a}.png`});
await p.evaluate(()=>{const{app}=window.trainer;app.spiel.hebe(null);app.etui(true);});await spule(p,2.5);await p.screenshot({path:`${S}/1-etui-${a}.png`});
console.log(a,fehler);await b.close();
