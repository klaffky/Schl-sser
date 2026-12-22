import './ui/stil.css';
import {Studio,type Stufe} from './szene/studio';
import {App} from './ui/app';
import {sichere} from './spiel/daten';
const canvas=document.getElementById('bild') as HTMLCanvasElement,ui=document.getElementById('ui')!;
function start(){
 let studio:Studio;try{studio=new Studio(canvas);}catch{document.getElementById('lade')!.textContent='Dieses Gerät kann keine 3D-Grafik (WebGL 2) anzeigen.';return;}
 const app=new App(ui,studio),q=new URLSearchParams(location.search).get('q'),fest=q!==null||app.d.guete!=='auto';studio.stufe=(q!==null?+q:app.d.guete==='auto'?app.d.autoStufe:app.d.guete) as Stufe;
 const groesse=()=>{studio.groesse(innerWidth,innerHeight);app.raender();studio.springe();};groesse();addEventListener('resize',groesse);
 // Automatische Qualität: Median der Bildzeiten, zwei schlechte Fenster in Folge schalten herunter
 let t0=performance.now(),proben:number[]=[],schlecht=0,ruhe=0;
 const lauf=(t:number)=>{requestAnimationFrame(lauf);const roh=t-t0;t0=t;const dt=Math.min(.05,Math.max(0,roh/1000));app.tick(dt);studio.rendere(dt);
  if(!fest&&app.d.guete==='auto'&&roh<400&&++ruhe>40){proben.push(roh);if(proben.length===30){proben.sort((a,b)=>a-b);const m=proben[15];proben=[];schlecht=m>21?schlecht+1:0;if(schlecht>=2&&studio.stufe>0){schlecht=0;ruhe=0;app.d.autoStufe=(studio.stufe-1) as Stufe;studio.setzeStufe(app.d.autoStufe);sichere(app.d);}}}};
 document.addEventListener('visibilitychange',()=>{t0=performance.now();proben=[];ruhe=0;});
 requestAnimationFrame(t=>{t0=t;lauf(t);document.getElementById('lade')!.classList.add('weg');});
 (window as any).trainer={app,studio};
}
void Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]).then(()=>setTimeout(start,30));
