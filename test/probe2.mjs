import {oeffne,spule} from './bilder.mjs';const[,,S,a,id]=process.argv;
const{b,p,fehler}=await oeffne(a,{stand:{schloss:id,n:{}}});await spule(p,1.5);if(a==='handy'){await p.screenshot({path:`${S}/2-${id}-start.png`});}
await p.evaluate(id=>{const{app}=window.trainer;app.starte('anzeige',id);const s=app.spiel;s.setzeDruck(32);},id);await spule(p,2);
await p.evaluate(()=>{const s=window.trainer.app.spiel;for(let k=0;k<3;k++)s.s.setze(s.s.bindet,[]);s.waehleStift(s.s.bindet);s.hebe(.2);});await spule(p,.7);await p.screenshot({path:`${S}/2-${id}-spiel-${a}.png`});
await p.evaluate(()=>{const s=window.trainer.app.spiel;s.hebe(null);while(s.s.bindet>=0)s.s.setze(s.s.bindet,[]);});await spule(p,2.8);await p.screenshot({path:`${S}/2-${id}-offen-${a}.png`});
console.log(id,a,fehler);await b.close();
