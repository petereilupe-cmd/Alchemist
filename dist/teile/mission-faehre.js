"use strict";
// Zweiter Missionstag „Zwei Lichter“: Regeln. Bilder in mission-faehre-bild.js, Ruderfahrt in mission-faehre-rudern.js, Gespräche in mission-faehre-welt.js.
// Ablauf: Sven im Laden -> Stiller See (Fahrtenbuch, zweite Lampe) -> dreimal Lichter setzen und rudern -> zwei Entscheidungen -> Wiedersehen Tage später.
// Spielidee: Richtfeuer. Zwei Lampen an Land legen eine Linie über das Wasser. Beim Rudern müssen sie übereinander stehen.
const Faehre=(()=>{
 const STEPS=["buch","lampe","linie1","fahrt1","linie2","fahrt2","holz","linie3","fahrt3","drueben","heim"];
 const DAY=18,AFTER=4,VISIT_AFTER=3,PARCEL_EVERY=4,REWARD=Object.freeze({gold:290,rp:40,rep:4,xp:55});
 // Pfähle am Wasser und am Hang, jeweils mit ein, zwei, drei Kerben.
 const FRONT=[400,540,820],BACK=[360,660,1090],FRONT_Y=665,BACK_Y=815;
 const LINES={linie1:[1,0],linie2:[2,1],linie3:[0,0]},GOAL_Y={linie1:480,linie2:385,linie3:262},TRIP={linie1:"fahrt1",linie2:"fahrt2",linie3:"fahrt3"},NEXT={fahrt1:"linie2",fahrt2:"holz",fahrt3:"drueben"};
 const TINTS=["gold","moss","salt","ember"];
 const fresh=()=>({stage:"",step:"",day:0,front:null,back:null,p:0,help:0,wrong:0,show:null,tint:"gold",end:null,doneDay:0,visits:0,nextVisit:0,parcel:0,seen:false,looked:[]});
 const int=(v,max=1e6)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 const at=step=>STEPS.indexOf(step);
 function normalize(raw){
  const m=fresh();if(!raw||typeof raw!=="object"||!["lake","done"].includes(raw.stage))return m;
  m.stage=raw.stage;for(const k of ["day","wrong","doneDay","visits","nextVisit","parcel"])m[k]=int(raw[k]);m.help=int(raw.help,3);m.seen=!!raw.seen;
  m.looked=["reeds","bucket"].filter(k=>Array.isArray(raw.looked)&&raw.looked.includes(k));
  m.show=raw.show===0||raw.show===1?raw.show:null;m.tint=TINTS.includes(raw.tint)?raw.tint:"gold";m.end=["holen","bleiben"].includes(raw.end)?raw.end:null;
  const post=v=>v===0||v===1||v===2?v:null;m.front=post(raw.front);m.back=post(raw.back);
  if(m.stage==="done"){if(m.end){m.step="";m.show??=0;return m}m.stage="lake";m.step="drueben"}
  else m.step=STEPS.includes(raw.step)?raw.step:"buch";
  // Fehlt eine Entscheidung, geht es genau dort weiter, wo sie getroffen wird.
  if(m.step==="heim"&&!m.end)m.step="drueben";
  if(at(m.step)>at("holz")&&m.show===null)m.step="holz";
  if(m.step==="holz"&&m.show!==null)m.step="linie3";
  if(at(m.step)<at("holz"))m.show=null;if(m.step!=="heim")m.end=null;
  const line=Object.keys(TRIP).find(k=>TRIP[k]===m.step);
  if(line){[m.front,m.back]=LINES[line];m.p=Math.min(.75,Math.max(0,Math.floor((Number(raw.p)||0)*4)/4))}
  else if(!LINES[m.step])m.front=m.back=null;
  return m;
 }
 const state=shop=>shop.faehre||(shop.faehre=fresh());
 const active=shop=>shop.faehre?.stage==="lake";
 const done=shop=>shop.faehre?.stage==="done";
 const step=shop=>active(shop)?state(shop).step:"";
 // Nie zugleich mit Ilvi, einer Waldgeschichte, der langen Nacht oder einer offenen Spurensuche.
 const mayOffer=shop=>!state(shop).stage&&shop.day>=DAY&&Mission.done(shop)&&shop.day>=Mission.state(shop).doneDay+AFTER&&!Story.active(shop)&&!Night.active(shop)&&!Case.state(shop).open&&!Case.visiting(shop);
 function start(shop){if(state(shop).stage||Mission.own(shop)||Story.active(shop)||Night.active(shop)||Case.state(shop).open)return false;shop.faehre=Object.assign(fresh(),{stage:"lake",step:"buch",day:shop.day});return true}
 const allowed=(shop,area)=>area==="clearing"||area==="lake";
 const go=(m,step)=>{m.step=step;m.help=0;m.wrong=0;return true};
 function read(shop){return step(shop)==="buch"&&go(state(shop),"lampe")}
 // Schilf und Eimer sind nur zum Nachsehen da. Der Spiegelpfahl ist es.
 function search(shop,what){const m=state(shop);if(step(shop)!=="lampe")return null;if(what==="hook"){go(m,"linie1");return "found"}if(!["reeds","bucket"].includes(what))return null;if(!m.looked.includes(what))m.looked.push(what);return "nothing"}
 const lining=shop=>!!LINES[step(shop)];
 function hang(shop,row,i){const m=state(shop);if(!lining(shop)||!["front","back"].includes(row)||![0,1,2].includes(i))return false;m[row]=m[row]===i?null:i;return true}
 // Wo die Linie vom Hang über das Wasser in Höhe y ankommt.
 const reach=(f,b,y)=>FRONT[f]+(FRONT[f]-BACK[b])*(FRONT_Y-y)/(BACK_Y-FRONT_Y);
 const goal=line=>[Math.round(reach(...LINES[line],GOAL_Y[line])),GOAL_Y[line]];
 const fits=shop=>{const m=state(shop),l=LINES[m.step];return !!l&&m.front===l[0]&&m.back===l[1]};
 function launch(shop){const m=state(shop);if(!lining(shop)||m.front===null||m.back===null)return null;if(!fits(shop)){m.wrong++;return "wrong"}m.p=0;const t=TRIP[m.step];go(m,t);return t}
 const rowing=shop=>!!NEXT[step(shop)];

 // ---------- Rudern ----------
 // x ist der Abstand zur Linie (0 = die Lampen stehen übereinander), p der Weg von 0 bis 1.
 const TRIPS={fahrt1:{time:44,drift:.34,flow:t=>Math.sin(t*.42)},fahrt2:{time:56,drift:.46,flow:t=>Math.tanh(3*Math.sin(t*.3+.4))},fahrt3:{time:64,drift:.5,flow:t=>.7*Math.sin(t*.5)+.5*Math.sin(t*.21+1)}};
 const boat=(p=0)=>({x:p?0:.72,v:0,p,t:0,reeds:false});
 const ease=shop=>{const m=state(shop);return (m.help>=3?.4:1)*(m.step==="fahrt3"&&m.show===1?.6:1)};
 function sail(r,u,dt,trip,calm=1){
  const T=TRIPS[trip];dt=Math.max(0,Math.min(.06,dt));r.t+=dt;r.v+=(Math.sign(u)*1.15+T.flow(r.t)*T.drift*calm-1.7*r.v)*dt;r.x+=r.v*dt;
  r.reeds=Math.abs(r.x)>=1.15;if(r.reeds){r.x=Math.sign(r.x)*1.15;r.v*=-.2}
  // Auch im Schilf geht es weiter, nur langsam. Umkehren muss niemand.
  const off=Math.abs(r.x);r.on=off<.2;r.p=Math.min(1,r.p+dt/T.time*(r.on?1:Math.max(.25,1-(off-.2)*1.1)));return r;
 }
 const keep=(shop,p)=>{const m=state(shop),q=Math.floor(Math.min(.99,p)*4)/4;if(!rowing(shop)||q<=m.p)return false;m.p=q;return true};
 function land(shop){const m=state(shop),next=NEXT[m.step];if(!next||!active(shop))return null;const trip=m.step;m.p=0;m.front=m.back=null;go(m,next);return trip}

 // ---------- Entscheidungen und Ende ----------
 function tell(shop,show){const m=state(shop);if(m.step!=="holz"||m.show!==null||![0,1].includes(show))return false;m.show=show;return true}
 function colour(shop,tint){const m=state(shop);if(!active(shop)||m.show===null||!TINTS.includes(tint))return false;m.tint=tint;return true}
 const decided=shop=>{const m=state(shop);return m.step==="holz"&&m.show!==null&&go(m,"linie3")};
 function choose(shop,end){const m=state(shop);if(m.step!=="drueben"||!["holen","bleiben"].includes(end))return false;m.end=end;return go(m,"heim")}
 function finish(shop){const m=state(shop);if(!active(shop)||m.step!=="heim"||!m.end)return null;Object.assign(m,{stage:"done",step:"",doneDay:shop.day,nextVisit:shop.day+VISIT_AFTER,parcel:shop.day+VISIT_AFTER+PARCEL_EVERY});return REWARD}
 const visiting=shop=>{const m=state(shop);return done(shop)&&!m.visits&&shop.day>=m.nextVisit&&!Mission.active(shop)&&!Night.active(shop)};
 function visited(shop){if(!visiting(shop))return false;state(shop).visits=1;return true}
 // Fährt die Fähre wieder, liegt alle paar Tage ein Päckchen am Steg.
 const parcel=shop=>{const m=state(shop);return done(shop)&&m.end==="bleiben"&&shop.day>=m.parcel};
 function unpack(shop){if(!parcel(shop))return false;state(shop).parcel=shop.day+PARCEL_EVERY;return true}
 // Leuchtkäfer zeigen nur den Weg zum See, nie eine Lösung.
 const trace=(shop,area)=>area==="clearing"&&active(shop)?FOREST_AREAS.clearing.find(s=>s.id==="forestToLake")||null:null;
 const point=p=>({x:clamp(p.x,270,1250),y:clamp(p.y,Math.max(650,706-(p.x-270)*.6),925)});
 return {STEPS,DAY,AFTER,REWARD,FRONT,BACK,FRONT_Y,BACK_Y,LINES,GOAL_Y,TRIP,TRIPS,TINTS,PARCEL_EVERY,fresh,normalize,state,active,done,step,mayOffer,start,allowed,read,search,lining,hang,reach,goal,fits,launch,rowing,boat,ease,sail,keep,land,tell,colour,decided,choose,finish,visiting,visited,parcel,unpack,trace,point};
})();
Extend.save("faehre",Faehre.fresh,Faehre.normalize);
// Der See liegt neben der Lichtung. Der Pfad ist erst mit Sven zu sehen und bleibt danach.
Expedition.areas.lake={name:"Stiller See",chapter:"faehre"};
FOREST_PORTALS.forestToLake={to:"lake",spawn:[768,860]};FOREST_PORTALS.forestLakeBack={to:"clearing",spawn:[430,760]};
FOREST_AREAS.clearing.push(forestStation("forestToLake","Stiller See","≈",330,740,262,705,"Dorthin, wo es immer kurz nach Abend ist"));
FOREST_AREAS.lake=[forestStation("forestLakeBack","Zur Lichtung","↟",768,905,768,958,"Zurück unter die Bäume")];
CHILD_MAPS.forest.stations.push(FOREST_AREAS.clearing.at(-1),...FOREST_AREAS.lake);
