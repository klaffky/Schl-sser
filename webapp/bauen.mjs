// Macht aus dist/index.html die Webapp für GitHub Pages im Ordner docs.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const kopf='<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="symbol-180.png"><meta name="apple-mobile-web-app-title" content="Stiftschloss"><script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>';
const s=readFileSync('dist/index.html','utf8'),i=s.indexOf('<title>');
if(i<0)throw Error('Kein <title> in dist/index.html');
mkdirSync('docs',{recursive:true});writeFileSync('docs/index.html',s.slice(0,i)+kopf+s.slice(i));writeFileSync('docs/.nojekyll','');
for(const d of['manifest.webmanifest','sw.js','symbol-180.png','symbol-192.png','symbol-512.png'])copyFileSync('webapp/'+d,'docs/'+d);
