import {createRequire} from 'module';const {chromium}=createRequire('/')('playwright');
const out=process.argv[2],only=process.argv[3];const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const v of['a','b'])for(const[n,w,h,s]of[['handy',390,844,2],['desktop',1280,800,only?1:1.5]]){if(only&&!(v+n).startsWith(only))continue;
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:s});p.on('console',m=>!m.text().includes('ReadPixels')&&['error','warning'].includes(m.type())&&console.log(v,n,m.text().slice(0,400)));p.on('pageerror',e=>console.log('ERR',e.message));
const t=Date.now();await p.goto('http://localhost:5199/design/index.html?v='+v,{timeout:45000});await p.waitForFunction('window.fertig',null,{timeout:45000});await p.waitForTimeout(300);await p.screenshot({path:`${out}/${v}-${n}.png`,timeout:45000});console.log(v,n,Date.now()-t,'ms');await p.close();}
await b.close();
