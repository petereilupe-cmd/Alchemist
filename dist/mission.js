"use strict";
// Missionstag "Ilvi und die Frostglocke": Regeln und Zeichnung. Texte und Bedienung stehen in mission-ui.js.
// Ablauf: Dorian bringt Ilvi -> Wald (Fäustling, Klanghalme, stille Blume) -> einmaliges Elixier brauen -> Übergabe -> Folgen Tage später.
const Mission=(()=>{
 const STAGES=["","forest","home","brewing","ready","done"],MELODY=["hoch","tief","mittel"],REWARD=Object.freeze({gold:260,rp:35,rep:4,xp:45});
 const BELLS=[[400,535],[590,495],[960,495],[1150,565],[1060,735],[860,800],[600,800],[330,790]];
 const STALKS=[{id:"mittel",x:595,y:735,h:185},{id:"hoch",x:935,y:745,h:130},{id:"tief",x:765,y:655,h:240}];
 const MITTEN=[610,660],BED=[1265,790],DOORSTEP={x:768,y:978},WATCH={x:1130,y:770},GARDEN=[960,495];
 const DURATION=24000,VISIT_AFTER=2,VISIT_EVERY=4;
 const fresh=()=>({stage:"",day:0,note:false,tune:[],tuneWrong:0,open:false,counted:false,silent:0,broken:[],flower:null,mix:null,mode:null,wrong:0,help:0,choice:null,stir:0,doneDay:0,visits:0,nextVisit:0});
 const int=(v,max=1e6)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 function normalize(raw){
  const m=fresh();if(!raw||typeof raw!=="object"||!STAGES.includes(raw.stage))return m;
  m.stage=raw.stage;for(const k of ["day","tuneWrong","wrong","doneDay","visits","nextVisit"])m[k]=int(raw[k]);m.help=int(raw.help,3);m.stir=int(raw.stir,3);m.silent=int(raw.silent,BELLS.length-1);
  for(const k of ["note","open","counted"])m[k]=!!raw[k];
  m.tune=(Array.isArray(raw.tune)?raw.tune:[]).filter((x,i)=>x===MELODY[i]).slice(0,2);m.broken=[...new Set((Array.isArray(raw.broken)?raw.broken:[]).map(Number).filter(i=>BELLS[i]&&i!==m.silent))];
  m.flower=["whole","blossom"].includes(raw.flower)?raw.flower:null;m.mix=MIX[raw.mix]?raw.mix:null;m.mode=["Ruhe","Fluss","Impuls"].includes(raw.mode)?raw.mode:null;m.choice=raw.choice===0||raw.choice===1?raw.choice:null;
  // Ohne Blume kann niemand am Kessel stehen: zurück in den Wald statt in eine Sackgasse.
  if(["home","brewing","ready","done"].includes(m.stage)&&!m.flower)Object.assign(m,{stage:"forest",open:true});
  if(m.stage==="forest")m.flower=null;return m;
 }
 // Drei Dinge liegen bereit. Nur eines passt zu kalten Händen. Nichts davon kostet Vorrat.
 const MIX={moss:{name:"Mondmoos",icon:"🌿",info:"beruhigt"},salt:{name:"Sternensalz",icon:"❇",info:"klärt"},ember:{name:"Glutstein",icon:"◆",info:"wärmt"}};
 const state=shop=>shop.mission||(shop.mission=fresh());
 const stage=shop=>shop.mission?.stage||"";
 const own=shop=>!["","done"].includes(stage(shop));
 // Läuft irgendein Missionstag? Daran hängen Zeit, Tagesende und alle anderen Geschichten.
 const active=shop=>own(shop)||Faehre.active(shop);
 const searching=shop=>stage(shop)==="forest";
 const done=shop=>stage(shop)==="done";
 function start(shop,choice){if(stage(shop))return false;shop.mission=Object.assign(fresh(),{stage:"forest",day:shop.day,choice:choice===0||choice===1?choice:null,silent:(shop.day*5+3)%BELLS.length});return true}
 // Während der Suche ist nur der Weg offen, den Ilvi gegangen ist.
 const allowed=(shop,area)=>Faehre.active(shop)?Faehre.allowed(shop,area):area==="clearing"||area==="mist"||area==="frost"&&state(shop).open;
 function read(shop){const m=state(shop);if(!searching(shop)||m.note)return false;m.note=true;m.help=0;return true}
 function ring(shop,id){
  const m=state(shop);if(!searching(shop)||m.open||!STALKS.some(s=>s.id===id))return null;
  if(MELODY[m.tune.length]!==id){m.tune=id===MELODY[0]?[id]:[];m.tuneWrong++;return "wrong"}
  m.tune.push(id);if(m.tune.length<MELODY.length)return "next";m.tune=[];m.open=true;m.help=0;return "open";
 }
 const bells=shop=>BELLS.map((p,i)=>i).filter(i=>!state(shop).broken.includes(i));
 function touch(shop,i){const m=state(shop);if(!searching(shop)||!m.open||!bells(shop).includes(i))return null;if(i===m.silent)return "found";m.broken.push(i);m.wrong++;return "broken"}
 function take(shop,how){const m=state(shop);if(!searching(shop)||!m.open||!["whole","blossom"].includes(how))return false;Object.assign(m,{flower:how,stage:"home",wrong:0,help:0});return true}
 const rightMode=shop=>state(shop).flower==="whole"?"Ruhe":"Impuls";
 const pick=(shop,k)=>{const m=state(shop);if(m.stage!=="home"||!MIX[k])return false;m.mix=k;m.hint=null;return true};
 const tone=(shop,k)=>{const m=state(shop);if(m.stage!=="home"||!["Ruhe","Fluss","Impuls"].includes(k))return false;m.mode=k;m.hint=null;return true};
 function brew(shop){const m=state(shop);if(m.stage!=="home"||!m.mix||!m.mode)return null;if(m.mix!=="ember"){m.wrong++;m.hint="mix";return "mix"}if(m.mode!==rightMode(shop)){m.wrong++;m.hint="mode";return "mode"}m.hint=null;m.stir=0;m.stage="brewing";return "ok"}
 // Umrühren: Der Löffel pendelt zwischen tief (0) und hoch (1). Wer Ilvis Töne trifft, ist schneller fertig. Danebenliegen kostet nichts.
 const TARGET={hoch:.86,tief:.14,mittel:.5},spoon=t=>.5+.5*Math.sin(t/2900*Math.PI*2);
 function stir(shop,pos){const m=state(shop);if(m.stage!=="brewing"||m.stir>=3)return null;const id=MELODY[m.stir];if(Math.abs(pos-TARGET[id])>.15)return "miss";m.stir++;return id}
 function finish(shop){const m=state(shop);if(m.stage!=="brewing")return false;m.stage="ready";return true}
 function heal(shop){const m=state(shop);if(m.stage!=="ready")return null;m.stage="done";m.doneDay=shop.day;m.nextVisit=shop.day+VISIT_AFTER;return REWARD}
 const visiting=shop=>{const m=state(shop);return m.stage==="done"&&shop.day>=m.nextVisit&&(m.flower==="blossom"||m.visits===0)};
 function visited(shop){const m=state(shop);if(!visiting(shop))return false;m.visits++;m.nextVisit=shop.day+VISIT_EVERY;return true}
 // Kessel-Auftrag und Missionsstand müssen beim Laden zusammenpassen.
 function repair(shop){const d=shop.devices?.brew,mine=d?.kind==="quest"&&d.questId==="ilvi";if(mine&&stage(shop)!=="brewing")shop.devices.brew=null;if(!mine&&stage(shop)==="brewing")state(shop).stage="home"}
 // Wohin die Leuchtkäfer zeigen: nur zum Fäustling und zu den Wegen, nie zur Lösung.
 function trace(shop,area){
  if(Faehre.active(shop))return Faehre.trace(shop,area);const m=state(shop),at=id=>FOREST_AREAS[area]?.find(s=>s.id===id)||null;
  if(!searching(shop)){if(!own(shop))return null;return at({clearing:"forestExit",mist:"forestMistBack",frost:"forestFrostBack"}[area])}
  if(area==="clearing")return m.note?at("forestToMist"):{x:MITTEN[0],y:MITTEN[1]};
  if(area==="mist")return m.open?at("forestMistToFrost"):null;return null;
 }

 // ---------- Zeichnung ----------
 let steps={x:0,y:0,way:0,n:0,rest:0,said:0};
 const art=(...a)=>Puzzles.place(...a);
 const shadow=(c,x,y,rx)=>{c.save();c.fillStyle="#0007";c.beginPath();c.ellipse(x,y,rx,rx*.28,0,0,Math.PI*2);c.fill();c.restore()};
 const waves=(c,x,y,f,rgb="190,232,255")=>{c.save();c.lineWidth=2.5;for(let i=0;i<3;i++){const r=14+f*38+i*11;c.strokeStyle="rgba("+rgb+","+(.75*(1-f)*(1-i*.25))+")";for(const s of [0,Math.PI]){c.beginPath();c.arc(x,y,r,s-.6,s+.6);c.stroke()}}c.restore()};
 // Jede Blume läutet reihum, eine nie. Man muss eine Weile hinsehen.
 const chime=(i,t)=>{const p=((t+i*1310)%5200)/900;return p<1?p:null};
 let struck={id:"",t:-1e9};
 const strike=id=>{struck={id,t:typeof performance!=="undefined"?performance.now():0}};
 function footprints(c,from,to,n,ghost){for(let i=0;i<n;i++){const f=(i+.5)/n,x=from[0]+(to[0]-from[0])*f,y=from[1]+(to[1]-from[1])*f+Math.sin(f*5)*16,a=Math.atan2(to[1]-from[1],to[0]-from[0])+Math.PI/2,s=i%2?1:-1;c.save();c.translate(x+(ghost?26:0),y+(ghost?22:0));c.rotate(a);c.fillStyle=ghost?"rgba(205,232,245,.30)":"rgba(16,24,30,.55)";c.beginPath();c.ellipse(s*8,-5,5,9,0,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(s*8,9,4,4,0,0,Math.PI*2);c.fill();c.restore()}}
 function bell(c,i,t,shop){
  const [x,y]=BELLS[i],p=i===state(shop).silent?null:chime(i,t),rot=p===null?0:Math.sin(p*Math.PI*6)*.09*(1-p),h=112+(i*7)%16;
  shadow(c,x,y,24);art(c,"frostglocke",x,y+4,h,rot);if(p!==null)waves(c,x-14,y-h*.72,p);
 }
 function actors(shop,area,t){
  if(searching(shop)){const m=state(shop);
   if(area==="clearing"&&!m.note)return [{y:MITTEN[1],prop:c=>{shadow(c,...MITTEN,20);art(c,"faeustling",MITTEN[0],MITTEN[1]+2,46,.5)}}];
   if(area==="mist"&&!m.open)return STALKS.map(s=>({y:s.y,prop:(c,t)=>{const f=(t-struck.t)/900,on=struck.id===s.id&&f>=0&&f<1;shadow(c,s.x,s.y,30);art(c,"klanghalm",s.x,s.y+4,s.h,on?Math.sin(f*22)*.06*(1-f):Math.sin(t/1700+s.x)*.012);if(on)waves(c,s.x,s.y-s.h*.9,f,"255,222,140");else if(m.tune.includes(s.id))Puzzles.glow(c,s.x,s.y-s.h*.9,34,"255,214,120",.55)}}));
   if(area==="frost"&&m.open)return bells(shop).map(i=>({y:BELLS[i][1],prop:(c,t)=>bell(c,i,t,shop)}));
  }
  // Was stehen blieb, blüht weiter. Nur wenn du sie nicht ausgegraben hast.
  if(stage(shop)&&area==="frost"&&state(shop).flower==="blossom"&&!Night.active(shop))return [{y:GARDEN[1],prop:(c,t)=>{shadow(c,...GARDEN,26);art(c,"frostglocke",GARDEN[0],GARDEN[1]+4,122,Math.sin(t/900)*.03);if((t%6000)<900)waves(c,GARDEN[0]-14,GARDEN[1]-88,(t%6000)/900)}}];
  return [];
 }
 function ground(c,t,shop,area){
  if(!searching(shop))return;const m=state(shop);
  if(area==="clearing"){footprints(c,[770,880],MITTEN,9);if(m.note){footprints(c,[MITTEN[0]+30,MITTEN[1]+10],[1130,800],15);footprints(c,[MITTEN[0]+30,MITTEN[1]+10],[1130,800],15,true)}}
  if(area==="frost"){c.save();for(const i of m.broken){const [x,y]=BELLS[i];for(let k=0;k<9;k++){c.fillStyle=k%2?"#d8f1fbcc":"#8dbbd6cc";c.fillRect(x+Math.cos(k*2.3+i)*22,y+Math.sin(k*1.7+i)*9-4,5,4)}}c.restore()}
 }
 // Der Nebel zählt mit, und immer einen Schritt zu viel.
 function count(player,world){
  const d=Math.hypot(player.x-steps.x,player.y-steps.y);steps.x=player.x;steps.y=player.y;const now=performance.now();
  if(d>120){steps.way=0;steps.n=0;steps.said=0;return}
  if(d>.4){steps.way+=d;steps.rest=now;if(steps.way>62){steps.way=0;steps.n++;steps.said=steps.n;world.particle(player.x,player.y+58,String(steps.n),"#cfd8e2")}}
  else if(steps.said&&now-steps.rest>1100){world.particle(player.x+(player.x>768?-92:92),player.y+20,String(steps.said+1),"#8fc6ea");steps.said=0;steps.n=0}
 }
 function draw(c,t,shop,area,player,world){
  if(!searching(shop))return;
  const lights=[[player.x,player.y-40,270]];if(area==="mist"&&!state(shop).open)for(const s of STALKS)lights.push([s.x,s.y-s.h*.6,150]);if(area==="frost")for(const i of bells(shop))lights.push([BELLS[i][0],BELLS[i][1]-50,140]);if(area==="clearing"&&!state(shop).note)lights.push([...MITTEN,130]);
  Night.darkness(c,t,lights,.46);
  c.save();for(let i=0;i<9;i++){const x=((t/(30+i*6)+i*263)%2200)-330,y=250+(i*173)%760,g=c.createRadialGradient(x,y,10,x,y,300);g.addColorStop(0,"rgba(196,210,226,.24)");g.addColorStop(1,"rgba(196,210,226,0)");c.fillStyle=g;c.fillRect(x-300,y-300,600,600)}c.restore();
  if(world)count(player,world);
 }
 // Im Laden: Ilvi liegt unter Dorians Decke, bis sie aufwacht.
 function bed(c,t){const [x,y]=BED,b=Math.sin(t/1300)*.8;shadow(c,x,y-4,86);art(c,"bett",x,y,80+b);if((t%4200)<1500){const f=(t%4200)/1500;c.save();c.globalAlpha=Math.sin(f*Math.PI)*.8;c.fillStyle="#cfeaf8";c.font="bold 24px AlchText,sans-serif";c.textAlign="center";c.fillText("♪",x-58+Math.sin(f*4)*8,y-80-f*40);c.restore()}}
 return {STAGES,MELODY,REWARD,BELLS,STALKS,MITTEN,BED,DOORSTEP,WATCH,MIX,DURATION,VISIT_EVERY,fresh,normalize,state,stage,own,active,searching,done,start,allowed,read,ring,bells,touch,take,rightMode,pick,tone,brew,stir,spoon,TARGET,finish,heal,visiting,visited,repair,trace,actors,ground,draw,bed,strike};
})();
