// Alle Töne entstehen im Gerät, es werden keine Dateien geladen.
export class Ton{
 private c:AudioContext|null=null;private aus!:GainNode;private rausch!:AudioBuffer;private rg!:GainNode;private rf!:BiquadFilterNode;an=true;
 /** Muss aus einer Berührung heraus aufgerufen werden, sonst bleibt iOS stumm. */
 wecke(){if(!this.c){try{const n=navigator as any;if(n.audioSession)n.audioSession.type='playback';this.c=new AudioContext();}catch{return;}const c=this.c;this.aus=c.createGain();const k=c.createDynamicsCompressor();this.aus.connect(k).connect(c.destination);
  this.rausch=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=c.createBufferSource();s.buffer=this.rausch;s.loop=true;this.rf=c.createBiquadFilter();this.rf.type='bandpass';this.rf.Q.value=3;this.rg=c.createGain();this.rg.gain.value=0;s.connect(this.rf).connect(this.rg).connect(this.aus);s.start();}
  if(this.c.state!=='running')void this.c.resume();}
 private p(f:number,dauer:number,v:number,o:{typ?:OscillatorType;nach?:number;zu?:number}={}){const c=this.c;if(!c||!this.an)return;const t=c.currentTime+(o.nach??0),s=c.createOscillator(),g=c.createGain();s.type=o.typ??'sine';s.frequency.setValueAtTime(f,t);if(o.zu)s.frequency.exponentialRampToValueAtTime(o.zu,t+dauer);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.0004,t+dauer);s.connect(g).connect(this.aus);s.start(t);s.stop(t+dauer+.02);}
 private n(f:number,q:number,dauer:number,v:number,nach=0){const c=this.c;if(!c||!this.an)return;const t=c.currentTime+nach,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.rausch;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+dauer);s.connect(b).connect(g).connect(this.aus);s.start(t,Math.random()*.7,dauer+.02);}
 /** Klick am bindenden Stift, wird mit jedem Stift etwas heller. */
 klick(anteil=0){const k=1+anteil*.35;this.n(3800*k,1.2,.03,.9);for(const[f,d,v]of[[2350,.16,.2],[3710,.11,.13],[5480,.07,.08],[880,.07,.3]])this.p(f*k,d,v,{typ:f<1000?'triangle':'sine'});this.p(190,.09,.4,{zu:90});}
 overset(){this.p(120,.32,.5,{typ:'triangle',zu:52});this.n(300,.8,.2,.6);this.p(71,.4,.35,{nach:.03});}
 feder(st=1){for(const[f,d,v]of[[610,.22,.09],[1240,.15,.05],[1890,.1,.03]])this.p(f*(.96+Math.random()*.08),d,v*st,{zu:f*.93});this.n(2600,4,.05,.12*st);}
 gesetzt(){this.n(5200,5,.03,.35);this.p(3100,.05,.05);this.n(4700,5,.025,.2,.05);}
 dumpf(){this.p(160,.07,.35,{typ:'triangle',zu:100});this.n(500,1.5,.05,.3);}
 fallen(){this.n(2400,2,.05,.5);this.p(1500,.1,.12,{zu:620});this.feder(.8);}
 /** Falscher Klick: dumpf und tief, ohne das helle Klingen des echten. */
 falsch(){this.n(850,1.3,.06,.7);this.p(250,.13,.38,{typ:'triangle',zu:150});this.p(520,.06,.1);}
 /** Rille am gezahnten Stift: feines, trockenes Ticken, mit jeder Rille etwas höher. */
 rille(k=1){this.n(5200+k*350,7,.016,.55);this.p(1500+k*170,.028,.12);}
 /** Falsch gesetzten Stift antippen: zäher Gegendruck. */
 drueckt(){this.p(190,.22,.26,{zu:265});this.n(620,2,.09,.22);}
 harke(){for(let i=0;i<8;i++)this.n(1700+Math.random()*2600,5,.035,.32,i*.065+Math.random()*.02);}
 metall(){this.n(3300,1.5,.12,.22);this.p(2700,.25,.03);this.p(4150,.18,.02);}
 kratzt(){this.n(1500,1,.16,.4);this.p(240,.1,.15,{typ:'square'});}
 tipp(){this.n(4200,3,.018,.16);}
 offen(buegel:boolean){this.n(900,1,.35,.35,.3);this.p(210,.12,.4,{nach:1.05,zu:110});this.n(1500,1,.07,.7,1.05);
  if(buegel){this.n(2600,.8,.1,1,1.55);for(const[f,d,v]of[[523,.9,.12],[1318,.8,.09],[2090,.7,.06],[3420,.5,.04]])this.p(f,d,v,{nach:1.56});}
  else for(const[f,d,v]of[[392,.8,.12],[987,.6,.07],[1760,.5,.05]])this.p(f,d,v,{nach:1.1});}
 fertig(){[392,494,587,784].forEach((f,i)=>{this.p(f,.7,.12,{typ:'triangle',nach:i*.09});this.p(f*2,.4,.03,{nach:i*.09});});}
 /** Durchgehendes Reiben, solange ein Stift klemmt. */
 reiben(st:number,hoehe=1){if(!this.c)return;const t=this.c.currentTime;this.rg.gain.setTargetAtTime(this.an?st*.42:0,t,.025);this.rf.frequency.setTargetAtTime(520+900*hoehe,t,.04);}
}
export function vibriere(m:number|number[]){try{navigator.vibrate?.(m);}catch{/* nicht unterstützt */}}
export const kannVibrieren=typeof navigator!=='undefined'&&'vibrate' in navigator;
