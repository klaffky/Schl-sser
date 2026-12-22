import {build} from './szene';
import {huelle} from './huelle';
const v=(new URLSearchParams(location.search).get('v')||'a') as 'a'|'b';
document.documentElement.dataset.v=v;
const s=build(document.getElementById('c') as HTMLCanvasElement,innerWidth,innerHeight,v);
huelle(document.getElementById('ui')!,v,s.project);
document.fonts.ready.then(()=>{(window as any).fertig=true;});
