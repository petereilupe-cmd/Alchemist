"use strict";
// Klänge und Musik aus dem Rechner (WebAudio). soundscape.js verwaltet Einstellungen und Aufnahmen und ruft Klang.start(host).
// Neuer Klang: Eintrag in KINDS, danach window.alchemistPlayEffect("name") oder Klang.play("name").
// Alles läuft über ein Pult (desk): weiche Begrenzung statt Übersteuern, ein leises Echo, ein Rauschpuffer.
const Klang=(()=>{
 const rnd=(a,b)=>a+Math.random()*(b-a),pickOf=a=>a[Math.floor(Math.random()*a.length)%a.length],hz=m=>440*Math.pow(2,(m-69)/12),now=()=>typeof Date==="function"?Date.now():0;
 // ---- Pult und Bausteine (auch für OfflineAudioContext) ----
 function desk(c){
  const out=c.createGain(),soft=c.createWaveShaper(),curve=new Float32Array(2049);
  for(let i=0;i<2049;i++){const x=i/1024-1,a=Math.abs(x);curve[i]=Math.sign(x)*(a<.4?a:.4+.35*Math.tanh((a-.4)/.35))}
  soft.curve=curve;out.connect(soft).connect(c.destination);
  const noise=c.createBuffer(1,Math.floor(c.sampleRate*5),c.sampleRate),d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const echo=c.createGain(),delay=c.createDelay(1),back=c.createGain(),damp=c.createBiquadFilter();
  delay.delayTime.value=.41;back.gain.value=.32;damp.type="lowpass";damp.frequency.value=1500;echo.connect(delay).connect(damp).connect(back).connect(delay);damp.connect(out);
  return {c,out,noise,echo,busy:0};
 }
 // Jede Hüllkurve beginnt und endet bei null, damit nichts knackt.
 function envelope(g,t,v,a,len){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(Math.max(1e-6,v*.002),t+len);g.gain.linearRampToValueAtTime(0,t+len+.012)}
 function done(d,node,...rest){d.busy++;node.onended=()=>{d.busy--;for(const n of [node,...rest])try{n.disconnect()}catch{}}}
 function tone(d,to,t,f,{end=f,len=.3,v=.05,a=.008,type="sine",bend=.5,wet=0}={}){
  const o=d.c.createOscillator(),g=d.c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(end!==f)o.frequency.exponentialRampToValueAtTime(end,t+len*bend);
  envelope(g,t,v,Math.min(a,len*.5),len);o.connect(g).connect(to);let send=null;if(wet){send=d.c.createGain();send.gain.value=wet;g.connect(send).connect(d.echo)}
  o.start(t);o.stop(t+len+.02);done(d,o,g,...(send?[send]:[]));
 }
 function hiss(d,to,t,f,{end=f,len=.1,v=.05,a=.006,type="bandpass",q=.8}={}){
  const s=d.c.createBufferSource(),b=d.c.createBiquadFilter(),g=d.c.createGain();s.buffer=d.noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(end!==f)b.frequency.exponentialRampToValueAtTime(end,t+len);
  envelope(g,t,v,Math.min(a,len*.5),len);s.connect(b).connect(g).connect(to);s.start(t,Math.random()*4);s.stop(t+len+.02);done(d,s,b,g);
 }
 // Glasiger Ton: Grundton und zwei schwache Obertöne.
 const glass=(d,o,t,f,v,len,wet=.3)=>{tone(d,o,t,f,{len,v,a:.01,wet});tone(d,o,t,f*2.76,{len:len*.45,v:v*.16,a:.006});tone(d,o,t,f*5.4,{len:len*.2,v:v*.05,a:.004})};
 const pluck=(d,o,t,f,v,len=1.5)=>{tone(d,o,t,f,{len,v,a:.012,wet:.45});tone(d,o,t,f*3,{len:len*.25,v:v*.12,a:.006})};
 // ---- Effekte: [Kanal, Mindestabstand in ms, Beschriftung, (d,o,t,k,p,x)=>…]  k = Lautstärke, p = kleine Abweichung der Tonhöhe ----
 const SALT=[[520,.05],[1250,.02],[300,.07],[820,.03],[640,.05]];
 const KINDS={
  holz:["clicks",170,"",(d,o,t,k,p)=>{tone(d,o,t,150*p,{end:82,len:.085,v:.034*k,a:.004,type:"triangle"});hiss(d,o,t,620*p,{len:.045,v:.03*k,a:.003})}],
  teppich:["clicks",170,"",(d,o,t,k,p)=>{hiss(d,o,t,260*p,{type:"lowpass",len:.11,v:.06*k,a:.014});tone(d,o,t,100*p,{end:64,len:.08,v:.02*k})}],
  stein:["clicks",170,"",(d,o,t,k,p)=>{hiss(d,o,t,1500*p,{len:.04,v:.036*k,a:.003,q:1.1});tone(d,o,t,210*p,{end:120,len:.05,v:.022*k,a:.003,type:"triangle"})}],
  laub:["clicks",170,"",(d,o,t,k,p)=>{for(let i=0;i<3;i++)hiss(d,o,t+i*.032+rnd(0,.012),rnd(1900,3300)*p,{len:.05,v:(.03-.006*i)*k,a:.008});hiss(d,o,t,240,{type:"lowpass",len:.09,v:.05*k,a:.01})}],
  moos:["clicks",170,"",(d,o,t,k,p)=>{hiss(d,o,t,420*p,{type:"lowpass",len:.13,v:.075*k,a:.02});hiss(d,o,t+.05,1300*p,{len:.06,v:.01*k,a:.02})}],
  nass:["clicks",170,"",(d,o,t,k,p)=>{hiss(d,o,t,900*p,{end:420,len:.09,v:.05*k,a:.008});if(Math.random()<.4)tone(d,o,t+.05,620*p,{end:980,len:.07,v:.012*k,wet:.4})}],
  schnee:["clicks",170,"",(d,o,t,k,p)=>{hiss(d,o,t,1100*p,{end:760,len:.08,v:.05*k,a:.014,q:1.4});hiss(d,o,t+.06,1700*p,{end:1100,len:.07,v:.032*k,a:.012,q:1.6})}],
  zutat:["clicks",90,"Kessel – Zutat",(d,o,t,k,p,x)=>{const [f,s]=SALT[(Number(x)||0)%SALT.length];tone(d,o,t+.02,f*p,{end:f*.45,len:.13,v:.075*k,bend:.7});tone(d,o,t+.13,f*.7*p,{end:f*1.35,len:.11,v:.045*k,bend:.8,wet:.2});hiss(d,o,t+.05,2600,{end:1200,len:.22,v:s*.5*k,a:.03})}],
  blubb:["ambience",240,"",(d,o,t,k,p)=>{const f=rnd(170,330);tone(d,o,t,f*p,{end:f*rnd(1.7,2.3),len:rnd(.06,.11),v:.05*k,a:.012,bend:.9});if(Math.random()<.35)tone(d,o,t+rnd(.09,.16),f*1.3,{end:f*2.4,len:.07,v:.03*k,a:.01,bend:.9})}],
  collect:["clicks",250,"Elixier – Abgefüllt",(d,o,t,k,p)=>{tone(d,o,t,330*p,{end:620,len:.06,v:.07*k,bend:.9});for(let i=0;i<4;i++)tone(d,o,t+.09+i*.06,(420+i*70)*p,{end:(520+i*80)*p,len:.07,v:.026*k,a:.012});glass(d,o,t+.36,1568*p,.045*k,.55)}],
  fertig:["clicks",6000,"Kessel – Fertig",(d,o,t,k)=>{glass(d,o,t,hz(81),.034*k,.8);glass(d,o,t+.17,hz(84),.03*k,1)}],
  sale:["clicks",200,"Verkauf – Münzen",(d,o,t,k,p,x)=>{const n=Math.max(2,Math.min(5,1+(Number(x)||1)));for(let i=0;i<n;i++){const f=rnd(2050,2750)*p,s=t+i*rnd(.055,.085);tone(d,o,s,f,{len:.2,v:.032*k,a:.003});tone(d,o,s,f*1.52,{len:.11,v:.014*k,a:.003});hiss(d,o,s,4200,{len:.018,v:.014*k,a:.002})}}],
  tuer:["clicks",7000,"Laden – Türglocke",(d,o,t,k,p)=>{glass(d,o,t,1175*p,.04*k,.9,.2);glass(d,o,t+.13,988*p,.034*k,1.1,.2);glass(d,o,t+.31,1175*p,.014*k,.7,.2)}],
  seite:["clicks",220,"Buch – Seite",(d,o,t,k,p)=>{hiss(d,o,t,900*p,{end:3200,len:.17,v:.034*k,a:.07,q:.7});hiss(d,o,t+.15,2300*p,{end:800,len:.11,v:.026*k,a:.02,q:.7})}],
  fund:["clicks",400,"Fund – Etwas glitzert",(d,o,t,k)=>{[74,79,81,86].forEach((m,i)=>pluck(d,o,t+i*.085,hz(m),(.05-.006*i)*k,.9+i*.15))}],
  richtig:["clicks",250,"Rätsel – Das stimmt",(d,o,t,k)=>{pluck(d,o,t,hz(74),.05*k,.7);pluck(d,o,t+.12,hz(81),.05*k,1)}],
  solve:["clicks",600,"Rätsel – Es geht auf",(d,o,t,k)=>{[62,69,74,77,81].forEach((m,i)=>pluck(d,o,t+i*.1,hz(m),.045*k,1.4));tone(d,o,t,hz(50),{len:1.6,v:.04*k,a:.1,type:"triangle"})}],
  wrong:["clicks",300,"Rätsel – Noch nicht",(d,o,t,k,p)=>{tone(d,o,t,196*p,{end:185,len:.24,v:.05*k,a:.02,type:"triangle"});tone(d,o,t+.17,156*p,{end:147,len:.34,v:.05*k,a:.02,type:"triangle"})}],
  brew:["clicks",300,"Kessel – Anheizen",(d,o,t,k,p)=>{hiss(d,o,t,300,{end:1100,len:.5,v:.05*k,a:.18,q:.6});for(let i=0;i<3;i++)tone(d,o,t+.18+i*.1,(210+i*45)*p,{end:(400+i*80)*p,len:.08,v:.04*k,a:.012,bend:.9})}],
  Ruhe:["clicks",300,"Kessel – Ruhe",(d,o,t,k,p)=>{KINDS.brew[3](d,o,t,k*.7,p*.8);tone(d,o,t,196*p,{end:147,len:.8,v:.045*k,a:.08,wet:.2})}],
  Fluss:["clicks",300,"Kessel – Fluss",(d,o,t,k,p)=>{KINDS.brew[3](d,o,t,k*.8,p);tone(d,o,t,220*p,{end:330,len:.6,v:.045*k,a:.05,wet:.2})}],
  Impuls:["clicks",300,"Kessel – Impuls",(d,o,t,k,p)=>{KINDS.brew[3](d,o,t,k*.9,p*1.25);tone(d,o,t,130*p,{end:520,len:.28,v:.05*k,a:.02,wet:.2})}],
  garden:["clicks",200,"Garten – Handgriff",(d,o,t,k,p)=>{for(let i=0;i<4;i++)hiss(d,o,t+i*.055+rnd(0,.02),rnd(1500,2900)*p,{len:.07,v:.03*k,a:.015});tone(d,o,t+.2,360*p,{end:540,len:.1,v:.03*k})}],
  "klang-hoch":["clicks",120,"Klanghalm – hoch",(d,o,t,k)=>glass(d,o,t,1318,.055*k,1.2)],
  "klang-mittel":["clicks",120,"Klanghalm – Mitte",(d,o,t,k)=>glass(d,o,t,880,.06*k,1.3)],
  "klang-tief":["clicks",120,"Klanghalm – tief",(d,o,t,k)=>glass(d,o,t,523,.07*k,1.5)],
  morgen:["clicks",3000,"Tag – Der Laden öffnet",(d,o,t,k)=>{[65,69,72].forEach((m,i)=>pluck(d,o,t+i*.16,hz(m),.045*k,1.2))}],
  abend:["clicks",3000,"Tag – Feierabend",(d,o,t,k)=>{[69,65,62].forEach((m,i)=>pluck(d,o,t+i*.24,hz(m),.045*k,1.6))}],
  // Ereignisse im Wald: selten und weit weg.
  eule:["ambience",9000,"Wald – Eule",(d,o,t,k,p)=>{for(const [s,l,f] of [[0,.34,1],[.62,.16,1],[.84,.5,.94]])tone(d,o,t+s,392*f*p,{end:360*f*p,len:l,v:.034*k,a:l*.3,wet:.5,bend:1})}],
  zweig:["ambience",5000,"Wald – Ein Zweig",(d,o,t,k,p)=>{hiss(d,o,t,1900*p,{len:.035,v:.06*k,a:.002,q:1.5});tone(d,o,t,420*p,{end:240,len:.05,v:.03*k,a:.002,type:"triangle",wet:.5});hiss(d,o,t+rnd(.09,.2),1300*p,{len:.03,v:.03*k,a:.002})}],
  boe:["ambience",9000,"Wald – Windstoß",(d,o,t,k,p)=>{hiss(d,o,t,260*p,{end:620,len:3.4,v:.07*k,a:1.5,q:.7});hiss(d,o,t+.6,2400,{end:1500,len:2.6,v:.010*k,a:1.1,q:.5})}],
  knarren:["ambience",9000,"Wald – Altes Holz",(d,o,t,k,p)=>{let s=t;for(let i=0;i<11;i++){tone(d,o,s,(120+i*5)*p,{end:96,len:.05,v:.03*k,a:.004,type:"triangle",wet:.3});hiss(d,o,s,700+i*35,{len:.025,v:.016*k,a:.003,q:3});s+=.05+.03*Math.abs(5-i)/5+rnd(0,.012)}}],
  tropfen:["ambience",500,"",(d,o,t,k)=>{const f=rnd(850,1700);tone(d,o,t,f,{end:f*1.55,len:.13,v:.032*k,a:.005,bend:.4,wet:.6})}],
  eis:["ambience",5000,"Wald – Eis klirrt",(d,o,t,k)=>{for(let i=0;i<4;i++)glass(d,o,t+i*rnd(.08,.16),hz(pickOf([93,96,98,101])),.012*k,.5)}],
  fern:["ambience",12000,"Wald – Weit weg eine Glocke",(d,o,t,k)=>{tone(d,o,t,294,{len:3.2,v:.022*k,a:.02,wet:.5});tone(d,o,t,294*2.4,{len:1.4,v:.007*k,a:.02});tone(d,o,t,147,{len:3.6,v:.018*k,a:.03})}]
 };
 // ---- Orte ----
 const inside=(p,x,y,X,Y)=>p.x>x&&p.x<X&&p.y>y&&p.y<Y;
 function surface(w){
  if(!w)return "holz";const p=w.player||{x:0,y:0};
  if(w.inForest)return {clearing:"laub",mist:"moos",ruins:"stein",grotto:"nass",frost:"schnee",mirror:inside(p,516,404,1028,624)?"teppich":"holz"}[w.forestArea]||"laub";
  if(w.inGarden||w.inVillage||w.inAnnex||w.inCourtyard)return typeof alchemistPlace==="function"&&!w.inGarden&&!w.inAnnex&&alchemistPlace().rain?"nass":"stein";
  return inside(p,508,640,1028,852)?"teppich":"holz";
 }
 const dusk=()=>typeof Ambience!=="undefined"?shop.evening?1:Ambience.evening(shop):0;
 const gloom=w=>!!w?.inForest&&!!(Night.dark(shop)||Mission.searching(shop));
 function mood(w){
  if(!w)return "laden";
  if(w.inForest)return gloom(w)?"nacht":{grotto:"grotte",frost:"frost",mirror:"spiegel"}[w.forestArea]||"wald";
  const late=shop.evening?"abend":"";if(w.inVillage||w.inCourtyard&&!w.childScene())return late||"dorf";
  return w.inGarden?late||"garten":late||"laden";
 }
 // chords: Notennummern; every: Sekunden je Akkord (von, bis); v: Lautstärke; cut: Helligkeit; notes/chance: einzelne Töne
 const MOODS={
  laden:{chords:[[41,57,60,64],[38,57,60,65],[46,58,62,65],[48,55,60,64],[38,53,57,64],[46,57,62,65]],every:[9,12],v:.019,cut:820,notes:[65,67,69,72,74,77],chance:.55,count:5,pv:.022},
  dorf:{chords:[[43,62,67,69],[41,60,65,67],[48,60,64,67],[45,60,64,69],[38,57,62,69]],every:[8,11],v:.016,cut:1150,notes:[67,69,72,74,76,79,81],chance:.6,count:6,pv:.02},
  garten:{chords:[[41,60,65,69],[45,60,64,67],[46,58,65,69],[43,58,62,67]],every:[10,13],v:.013,cut:1000,notes:[72,74,77,79,81,84],chance:.5,count:6,pv:.017},
  abend:{chords:[[38,57,60,65],[46,58,62],[41,57,60]],every:[13,18],v:.013,cut:560,notes:[62,65,67,69],chance:.35,count:3,pv:.016},
  wald:{chords:[[38,50,57],[38,53,57],[34,50,53],[36,48,55]],every:[16,23],v:.014,cut:430,notes:[62,65,69,72],chance:.28,count:3,pv:.014,rest:.25},
  grotte:{chords:[[38,50,57],[41,53,60],[36,50,55]],every:[18,25],v:.011,cut:480,notes:[74,77,81,86],chance:.4,count:3,pv:.012,rest:.2},
  frost:{chords:[[50,57,62],[46,58,65]],every:[18,26],v:.009,cut:700,notes:[81,84,86,89],chance:.35,count:3,pv:.009,rest:.3},
  spiegel:{chords:[[41,57,60,63],[38,57,60,64]],every:[17,23],v:.011,cut:520,notes:[65,68,72],chance:.25,count:2,pv:.011,cents:-38,rest:.25},
  nacht:{chords:[[38,45],[38,50],[34,45]],every:[24,38],v:.007,cut:300,notes:[62,69],chance:.12,count:1,pv:.006,rest:.45}
 };
 // Ein Abschnitt Musik: weicher Akkord, darüber wenige Töne. Gibt die Dauer bis zum nächsten zurück.
 function phrase(d,to,name,t,i,late=0){
  const m=MOODS[name],every=rnd(...m.every),off=m.cents||0;if(i&&Math.random()<(m.rest||0))return every;
  const chord=m.chords[(i+(Math.random()<.25?1:0))%m.chords.length],f=d.c.createBiquadFilter(),rise=Math.min(4.5,every*.35),len=every+4,v=m.v*(1-.25*late);
  f.type="lowpass";f.Q.value=.3;f.frequency.setValueAtTime(m.cut*.7,t);f.frequency.linearRampToValueAtTime(m.cut*(1.1-.35*late),t+every*.5);f.frequency.linearRampToValueAtTime(m.cut*.6,t+len);f.connect(to);
  chord.forEach((n,k)=>{for(const cents of [-4,4]){const o=d.c.createOscillator(),g=d.c.createGain(),s=t+k*rnd(.1,.35);o.type="triangle";o.frequency.value=hz(n);o.detune.value=cents+off+rnd(-1.5,1.5);
   g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+rise);g.gain.linearRampToValueAtTime(v*.75,t+every*.8);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g).connect(f);o.start(s);o.stop(t+len+.05);o.onended=()=>{o.disconnect();g.disconnect()}}});
  const step=every/(m.count+1);let last=null;for(let k=0;k<m.count;k++)if(Math.random()<m.chance*(1-.35*late)){const near=m.notes.filter(n=>last===null||n!==last&&Math.abs(n-last)<=7),n=pickOf(near.length?near:m.notes);last=n;pluckTo(d,to,t+1+k*step+rnd(0,step*.5),hz(n)*Math.pow(2,off/1200),m.pv*rnd(.7,1.1))}
  return every;
 }
 const pluckTo=(d,o,t,f,v)=>{tone(d,o,t,f,{len:2.2,v,a:.02});tone(d,o,t+.42,f,{len:1.6,v:v*.28,a:.03});tone(d,o,t,f*3,{len:.4,v:v*.09,a:.01})};
 // ---- Laufbetrieb ----
 let host=null,live=null,layer=null,bed=null,nextEvent=0,nextBubble=0,run=0,lastStep=0,phase={name:"",since:0,tape:true};
 const last={};
 function pult(){const c=host?.context();if(!c)return null;if(!live||live.c!==c){live=desk(c);layer=bed=null}return live}
 const out=()=>pult()?.out||null;
 function play(name,{x,k=1,quiet=false}={}){
  const e=KINDS[name];if(!e||!host?.active())return false;const [ch,gap,label,fn]=e,g=host.gain(ch,1),n=now();
  if(!g||last[name]!==undefined&&n-last[name]<gap&&n>=last[name])return false;
  const d=pult();if(!d||d.busy>48)return false;last[name]=n;
  try{fn(d,d.out,d.c.currentTime+.012,g*k*rnd(.88,1.06),rnd(.96,1.04),x)}catch{return false}
  if(label&&!quiet)host.log?.(label+" · gespielt");return true;
 }
 // Schritte werden beim längeren Gehen leiser; Musik und Umgebung bleiben im Vordergrund.
 function step(){const n=now();run=n-lastStep<900?run+1:0;lastStep=n;return play(surface(typeof world==="undefined"?null:world),{k:(run%2?.86:1)*Math.max(.55,1-run*.035)})}
 let coins=1;
 function effect(kind){if(kind==="step")return step();if(kind==="sale"){const n=coins;coins=1;return play("sale",{x:n})}return Object.hasOwn(KINDS,kind)&&play(kind)}
 const AREA={clearing:["eule","zweig","boe"],mist:["zweig","boe","fern"],ruins:["knarren","boe","tropfen"],grotto:["tropfen","fern"],mirror:["knarren","fern"],frost:["eis","boe","knarren"]};
 const BED={mist:[260,.035],frost:[520,.03],mirror:[180,.03],grotto:[700,.016],ruins:[300,.018],clearing:[280,.014]};
 // Alle 900 ms: Musik nachlegen, Windbett, Blubbern, seltene Waldereignisse.
 function tick(){
  if(!host?.active())return;const w=typeof world==="undefined"?null:world,n=now(),amb=host.gain("ambience",1),mus=host.gain("music",1),name=mood(w);
  if(phase.name!==name)phase={name,since:n,tape:name==="laden"};else if(name==="laden"&&n-phase.since>(phase.tape?87000:170000))phase={name,since:n,tape:!phase.tape};
  const synth=mus>0&&!phase.tape;
  if(layer&&(!synth||layer.name!==name)){const old=layer;layer=null;old.g.gain.cancelScheduledValues(old.d.c.currentTime);old.g.gain.setTargetAtTime(0,old.d.c.currentTime,1.3);setTimeout(()=>{try{old.g.disconnect()}catch{}},16000)}
  if(synth){const d=pult();if(d){const t=d.c.currentTime;if(!layer){const g=d.c.createGain();g.gain.setValueAtTime(0,t);g.connect(d.out);layer={name,g,d,next:t+1.2,i:0};host.log?.("Ruhige Musik · gespielt")}
   layer.g.gain.setTargetAtTime(mus,t,1.1);if(layer.next<t+2){const s=Math.max(layer.next,t+.1);layer.next=s+phrase(d,layer.g,name,s,layer.i++,w?.inForest?0:dusk())}}}
  if(amb&&w?.inForest||bed){const d=pult();if(d){if(!bed){const s=d.c.createBufferSource(),f=d.c.createBiquadFilter(),g=d.c.createGain();s.buffer=d.noise;s.loop=true;f.type="bandpass";f.Q.value=.5;g.gain.value=0;s.connect(f).connect(g).connect(d.out);s.start();bed={f,g}}
   const b=w?.inForest?BED[w.forestArea]||BED.clearing:null,t=d.c.currentTime;if(b)bed.f.frequency.setTargetAtTime(b[0]*rnd(.8,1.35),t,2.2);bed.g.gain.setTargetAtTime(b?amb*b[1]*rnd(.45,1.1)*(name==="nacht"?.6:1):0,t,b?1.8:.7)}}
  if(!amb)return;
  if(w&&!w.inCourtyard&&shop.devices.brew&&shop.devices.brew.end>n&&n>nextBubble){nextBubble=n+rnd(500,2400);play("blubb",{k:drawer==="brew"?1:.6,quiet:true})}
  if(w?.inForest){if(!nextEvent)nextEvent=n+rnd(7000,14000);if(n>nextEvent){const dark=name==="nacht",list=AREA[w.forestArea]||AREA.clearing;nextEvent=n+(dark?rnd(38000,80000):rnd(17000,42000));const late=dark||dusk()>.5;play(pickOf(list.filter(k=>k!=="eule"||late)),{k:dark?.7:1})}}else nextEvent=0;
 }
 // Anteile der vorhandenen Aufnahmen: Im dunklen Wald und in der Grotte singen keine Vögel, abends wird es leiser.
 function mix(scene){
  const w=typeof world==="undefined"?null:world;let ambience=1;
  try{const e=dusk();if(scene==="forest")ambience=gloom(w)?0:({clearing:.8,mist:.25,ruins:.5}[w?.forestArea]||0)*(1-.8*e);else if(scene==="courtyard"||scene==="village")ambience=1-(shop.evening?.65:.35*e)}catch{}
  return {music:phase.tape&&scene!=="forest"?1:0,ambience};
 }
 // ---- Ereignisse aus dem Spiel ----
 const BOOKS=new Set(["codex","daybook","story","forestJournal","letters","contracts","mailbox","case","people","goals","villageBoard","nightDiary"]);
 let guests=null,cooking={};
 function watch(){
  const ids=shop.queue.map(q=>q.uid),inShop=!!world&&!world.inCourtyard;if(guests&&inShop&&ids.some(id=>!guests.has(id)))play("tuer");guests=new Set(ids);
  for(const k of ["brew","refine"]){const d=shop.devices[k],busy=!!d&&d.end>now();if(cooking[k]&&d&&!busy&&inShop)play("fertig");cooking[k]=busy}
 }
 Extend.on("tick",watch);
 Extend.on("served",q=>{coins=q.qty;});
 Extend.on("picked",id=>play("zutat",{x:id}));
 Extend.on("drawer",id=>{if(BOOKS.has(id))play("seite")});
 Extend.on("dayStart",()=>play("morgen"));
 Extend.on("dayEnd",()=>play("abend"));
 return {KINDS,MOODS,desk,phrase,surface,mood,mix,play,effect,tick,out,start:h=>{host=h},has:k=>k==="step"||Object.hasOwn(KINDS,k)};
})();
