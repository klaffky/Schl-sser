// Bildschirmfotos und Bedienprobe: node test/bilder.mjs <Ordner> <Name> [handy|desktop] — liest dist/index.html direkt von der Platte (offline)
import {createRequire} from 'module';import {pathToFileURL} from 'url';import path from 'path';const {chromium}=createRequire('/')('playwright');
export const url=pathToFileURL(path.resolve('dist/index.html')).href;
export async function oeffne(art='handy',o={}){const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),desk=art==='desktop';
 const c=await b.newContext({viewport:o.v??(desk?{width:1280,height:800}:{width:390,height:844}),deviceScaleFactor:o.dpr??1,hasTouch:!desk,isMobile:!desk,offline:true});const p=await c.newPage(),fehler=[];
 p.on('console',m=>{if(['error','warning'].includes(m.type())&&!m.text().includes('ReadPixels'))fehler.push(m.text());});p.on('pageerror',e=>fehler.push('AUSNAHME '+e.message+e.stack?.slice(0,300)));
 if(o.stand)await p.addInitScript(s=>localStorage.setItem('stiftschloss-trainer-1',JSON.stringify(s)),o.stand);
 await p.goto(url+'?q='+(o.q??2));await p.waitForFunction('window.trainer',null,{timeout:30000});return{b,p,fehler};}
/** Spult die Simulation vor, ohne zu rendern: Software-Grafik ist sonst zu langsam. */
export const spule=(p,s)=>p.evaluate(s=>{const{app,studio}=window.trainer;for(let t=0;t<s;t+=1/60){app.tick(1/60);studio.kamera(1/60);}studio.rendere(1/60);},s);
