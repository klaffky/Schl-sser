export const $=<E extends Element=HTMLElement>(s:string,w:ParentNode=document)=>w.querySelector(s) as unknown as E;
export const alle=<E extends Element=HTMLElement>(s:string,w:ParentNode=document)=>[...w.querySelectorAll(s)] as unknown as E[];
export function bau(html:string){const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild as HTMLElement;}
/** Setzt Text nur bei Änderung, damit im Takt nichts neu umbricht. */
export function text(e:Element,t:string){if(e.textContent!==t)e.textContent=t;}
export function attr(e:Element,n:string,v:string){if(e.getAttribute(n)!==v)e.setAttribute(n,v);}
