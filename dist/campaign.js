"use strict";
/*
 * ALCHEMIST – Die Chronik der Wandernden Gilde.
 * Pure progression data and transitions. State belongs to the normal saved game;
 * rewards and inventory transactions are applied once by the caller, on success.
 * No ambient randomness, timers, storage, or references to the game renderer.
 */
const Campaign=(()=>{
 const chapters=[
  {id:0,name:"Der erste Funke",desc:"Die ersten Kundinnen und Kunden werden auf deinen Laden aufmerksam."},
  {id:1,name:"Boten des Waldes",desc:"Die Kräuterhüter öffnen ihre Gärten und die Gilde nimmt dich auf."},
  {id:2,name:"Die Silberstraße",desc:"Neue Saat aus den Berggärten und Aufträge für die Fernhändler."},
  {id:3,name:"Die Nachtgärten",desc:"Seltene Gewächse und anspruchsvolle Meisteressenzen für die Sternwarte."},
  {id:4,name:"Der Himmel über Aether",desc:"Das letzte Mineral, eine königliche Bestellung und das Siegel der Meister."},
  {id:5,name:"Die Krone der Elemente",desc:"Vollende die große Gildenlieferung und schließe die Chronik ab."}
 ];
 const event=(id,chapter,day,rep,after,name,title,text,materials,recipes,reward)=>({id,chapter,day,rep,after,name,title,text,materials,recipes,reward:{gold:0,rp:0,xp:0,materials:[],...reward}});
 const seed=(id,qty)=>({id,qty});
 // Each visitor is a once-per-save milestone. Later visitors depend only on
 // attainable earlier deliveries, not on randomly generated customer orders.
 const events=[
  event("mira",0,2,0,[],"Mira · Gartenbotin","Ein Gruß aus dem Mooshain",
   "Ich habe von deinem neuen Laden gehört. Vielleicht fehlen dir noch Formeln aus meinem Gartenbuch. Braue Elixiere und schicke uns eine kleine Lieferung; in der Gilde wartet schon dein erster Auftrag.",[],[0,5],{gold:12,rp:3,materials:[seed(0,8),seed(1,8)]}),
  event("lior",1,2,3,[],"Lior · Botaniker","Funde aus dem Nebelwald",
   "Deine Kundschaft vertraut dir. Das sind Nebelkristalle aus den nördlichen Höhlen. Nahla kann dir ab heute weitere besorgen. Im Brief findest du das Rezept für einen kühlen Dämmertrank.",[3],[3,12],{rp:5,xp:10,materials:[seed(3,14)]}),
  event("sorella",1,3,5,[],"Sorella · Archivarin","Das rote Siegel",
   "Die Gilde hat deine ersten Experimente bemerkt. Diese Seite aus dem alten Kodex erklärt die Flammenblüte und das Phönixglas – und später, wenn deine Veredelung freigeschaltet ist, auch, wie man ein Auroradestillat veredelt.",[],[2,6,15],{gold:25,rp:9}),
  event("orven",1,4,8,[],"Orven · Aetherhändler","Waren von jenseits der Berge",
   "Bei meiner letzten Reise fand ich seltene Aethersplitter. Ich habe Nahla den Handelsweg gezeigt; dort kannst du Nachschub kaufen. Die folgenden Formeln haben mir über viele Winter geholfen.",[4],[7,8,16],{rp:12,xp:20,materials:[seed(4,14)]}),
  event("nadir",1,5,12,[],"Nadir · Gildenmeister","Die Sonnenschmiede",
   "Eine Werkstatt braucht mehr als einen Kessel. Nimm die Formeln der Sonnenschmiede entgegen. Die Gilde sucht Lieferanten, die mehrere veredelte Essenzen gleichzeitig herstellen können.",[],[9,10,17],{gold:80,rp:16}),
  event("selene",1,6,16,[],"Selene · Mondhüterin","Licht im Nebel",
   "Orven hat dich empfohlen. Unser Observatorium benötigt Mondperlenfluid. Dieses Rezept gehört jetzt in deine Sammlung. Wenn du unsere Lieferanten überzeugst, teile ich mit dir auch die geheimen Berggärten.",[],[4,14,18],{gold:100,rp:18}),
  event("esra",2,8,22,["silver-road"],"Esra · Berggärtnerin","Die silberne Saat",
   "Deine Lieferung ist in den Berggärten angekommen! Als Dank schenke ich dir Silberwurzeln und drei Rezeptrollen. Die Wurzel verbindet sich mit Mondmoos, Sternensalz und Nebel. Die Astralfaser kannst du jetzt ebenfalls studieren.",[5],[23,24,25,19],{gold:180,rp:25,xp:30,materials:[seed(5,16)]}),
  event("vey",2,11,30,["silver-garden"],"Vey · Kristallschleifer","Die Werkstatt der Bergleute",
   "Die Silberwurzel ist bei dir in guten Händen. Ich habe drei Formeln: Drachenquarz und zwei Veredelungen aus der silbernen Wurzel. Die Bergleute würden eine ganze Truhe davon bestellen.",[],[11,20,32,33],{gold:220,rp:32,xp:40}),
  event("lyra",3,13,36,["miners"],"Lyra · Nachtgärtnerin","Blüten unter Sternen",
   "Ich habe deine silbernen Essenzen in den Minen gesehen. Jetzt bist du bereit für die Nachtlotus-Saat. Kombiniere sie mit deinen bekannten Stoffen oder mit Silberwurzel. Die Sternwarte wartet auf das Ergebnis.",[6],[26,27,28,13],{gold:300,rp:42,xp:60,materials:[seed(6,18)]}),
  event("cassian",3,16,40,["night-garden"],"Cassian · Sternkundiger","Ein geöffnetes Observatorium",
   "Duftender Nachtlotus in der Sternwarte – damit hätten wir nicht gerechnet. Unsere Manuskripte gehören dir. Traumharz und zwei Veredelungen werden dort in großen Mengen benötigt.",[],[21,34,35],{gold:380,rp:50,xp:80}),
  event("aurelia",4,19,55,["observatory"],"Aurelia · Königsbotin","Der letzte Himmelsgarten",
   "Deine Arbeit hat den Hof erreicht. Diesen Himmelsopal erhält nur, wer die Sternwarte beliefert. Er öffnet die letzte Reihe der Grundessenzen. Dazu verrate ich dir das lang gehütete Rezept für das Opus Magnum.",[7],[29,30,31,22],{gold:550,rp:70,xp:110,materials:[seed(7,20)]}),
  event("aster",4,23,70,["royal-court"],"Aster · Hofalchemist","Himmelsfeuer",
   "Der König hat deine Opalessenzen gesehen. Nun lerne zwei letzte Himmelsveredelungen. Sie sind kostbar und werden nur in kleinen Chargen gefertigt. Der Hof möchte ein vollständiges Sortiment.",[],[36,37],{gold:750,rp:90,xp:140}),
  event("maelis",5,26,85,["crown-library"],"Maelis · Meisterin der Siegel","Das Hohe Siegel",
   "Du beherrschst mittlerweile vier Schulen der Alchemie. Die vorletzte Formel verbindet zwei ihrer Veredelungen. Es ist an der Zeit, deine Fähigkeiten in einem einzigen Siegel zusammenzuführen.",[],[38],{gold:1000,rp:120,xp:180}),
  event("solan",5,29,100,["high-seal"],"Solan · Großmeister","Die Krone der Elemente",
   "Du hast die großen Gilden mit deinen Essenzen versorgt. Jetzt kann ich dir zeigen, wie die letzten Siegel verbunden werden. Gib der Chronik deine eigene Signatur und sende die finale Lieferung.",[],[39],{gold:1300,rp:150,xp:240})
 ];
 const box=(id,qty)=>({id,qty});
 const order=(id,chapter,event,after,title,client,desc,items,gold,rp,xp,rep)=>({id,chapter,event,after,title,client,desc,items,reward:{gold,rp,xp,rep}});
 const allOrders=[
  order("forest-care",0,"mira",[],"Eine gefüllte Gartenkiste","Heiler aus dem Mooshain","Die Dorfheiler möchten eine Grundausstattung aus Waldessenz und Lebenslicht.",[box(0,6),box(1,5)],145,8,15,2),
  order("forge",1,"sorella",["forest-care"],"Licht in der Winterwerkstatt","Schmiedegilde","Liefere Blüten und Glas für die Lampen der Schmiede.",[box(2,7),box(6,5)],265,14,25,3),
  order("silver-road",1,"orven",["forge"],"Karawane der Silberstraße","Fernhändler von Arda","Drei unterschiedliche Essenzen sollen über die Berge gebracht werden.",[box(3,6),box(7,5),box(8,4)],525,22,45,4),
  order("sun-temple",1,"nadir",["silver-road"],"Essenz für die Sonnenschmiede","Sonnenhüter","Rüste ihre Werkstätten mit Destillat und Sonnenanker aus.",[box(15,4),box(17,4),box(5,7)],790,32,65,5),
  order("moon-tower",1,"selene",["sun-temple"],"Licht für den Mondturm","Mondhüter","Das Observatorium braucht Mondperlenfluid und Nebelperlen.",[box(18,5),box(12,7),box(16,3)],1120,40,90,6),
  order("silver-garden",2,"esra",["moon-tower"],"Die silberne Gartenkiste","Berggärten","Prüfe die drei Silberwurzelessenzen in größerer Menge und ergänze Astralfaser.",[box(23,8),box(24,7),box(25,6),box(19,3)],1580,58,120,7),
  order("miners",2,"vey",["silver-garden"],"Ein Vorrat für die Minen","Kristallschleifer","Die Abnehmer suchen hochwertige neue Veredelungen und Drachenquarz.",[box(20,5),box(32,5),box(33,4)],2350,80,170,8),
  order("night-garden",3,"lyra",["miners"],"Der Nachtgarten erwacht","Nachtgärtner","Bündele die neue Lotusreihe mit einer klassischen Meisteressenz.",[box(26,9),box(27,8),box(28,7),box(15,4)],3100,100,220,9),
  order("observatory",3,"cassian",["night-garden"],"Das Fernrohr der Sternwarte","Sternkundige","Drei komplexe Essenzen für eine neue Himmelskarte.",[box(21,5),box(34,6),box(35,5)],4550,138,290,11),
  order("royal-court",4,"aurelia",["observatory"],"Opalgeschenk für den Hof","Königshaus","Liefere die drei neuen Grundessenzen und mehrere Opus Magnum.",[box(29,10),box(30,8),box(31,8),box(22,4)],6400,185,375,13),
  order("crown-library",4,"aster",["royal-court"],"Die Sammlung der Krone","Königliche Bibliothek","Eine Vitrine für die seltensten Himmelsveredelungen.",[box(36,7),box(37,6),box(32,5)],8700,250,475,15),
  order("high-seal",5,"maelis",["crown-library"],"Das Hohe Siegel","Rat der Meister","Die erste echte Meisterprüfung: ein Siegel aus mehreren Veredelungen.",[box(38,5),box(34,6),box(36,4)],11600,320,600,18),
  order("crown-of-elements",5,"solan",["high-seal"],"Die Krone der Elemente","Wandernde Gilde","Vollende die Sammlung und lege das letzte Siegel mit den höchsten Meisteressenzen ab.",[box(39,6),box(38,6),box(37,6),box(22,6)],16000,450,800,24)
 ];
 const dayPlans=[
  {id:"garden",name:"Gartenpflege",icon:"❧",desc:"+4 Zutaten bei jeder Gewächshausernte am kommenden Tag.",supply:1,yield:0,trade:0},
  {id:"workshop",name:"Werkstattschicht",icon:"⚗",desc:"+1 Elixier pro Charge im Kessel für den kommenden Tag.",supply:0,yield:1,trade:0},
  {id:"market",name:"Markttag",icon:"◈",desc:"+15 % Erlös bei Ladenkunden für den kommenden Tag.",supply:0,yield:0,trade:.15}
 ];
 const unique=(list,max)=>Array.from(new Set(Array.isArray(list)?list.filter(v=>Number.isInteger(v)&&v>=0&&v<=max):[])).sort((a,b)=>a-b);
 const texts=(list,valid)=>Array.from(new Set(Array.isArray(list)?list.filter(v=>valid.includes(v)):[]));
 const legacyRefs=[5,8,12,16,22,30,40,55];
 const number=v=>Number.isFinite(v)?Math.max(0,v):0;
 const threshold=(c,e,stats={})=>c.testUnlockAll===true||number(stats.day)>=e.day&&number(stats.rep)>=e.rep&&e.after.every(id=>c.completed.includes(id));

 function initial(snapshot={}){
  const legacy=!!snapshot.legacy,unlocked=legacy?[0,1,2]:[0,1],scrolls=[1,...unique(snapshot.known,39),...unique(snapshot.discovered,39)];
  // Existing shops keep every previously accessible raw material, every
  // discovered recipe and all already-open old refinement levels.
  if(legacy){
   if(number(snapshot.xp)>=50)unlocked.push(3);
   if(number(snapshot.xp)>=125)unlocked.push(4);
   for(let i=0;i<8;i++)if(number(snapshot.materials?.[i])>0)unlocked.push(i);
   for(let i=0;i<legacyRefs.length;i++)if(number(snapshot.rep)>=legacyRefs[i])scrolls.push(i+15);
  }
  return {version:1,claimed:[],seeds:unique(unlocked,7),scrolls:unique(scrolls,39),completed:[],plan:null};
 }
 function normalize(raw,snapshot={}){
  if(!raw||raw.version!==1)return initial(snapshot);
  const claimed=texts(raw.claimed,events.map(e=>e.id)),completed=texts(raw.completed,allOrders.map(o=>o.id));
  const ownedEvents=events.filter(e=>claimed.includes(e.id));
  // Restore grants from claimed events in case an older save omitted those arrays.
  const seeds=unique([0,1,...unique(raw.seeds,7),...ownedEvents.flatMap(e=>e.materials)],7);
  const scrolls=unique([1,...unique(raw.scrolls,39),...ownedEvents.flatMap(e=>e.recipes),...unique(snapshot.known,39),...unique(snapshot.discovered,39)],39);
  const plan=raw.plan&&Number.isInteger(raw.plan.day)&&raw.plan.day>=1&&dayPlans.some(p=>p.id===raw.plan.id)?{day:raw.plan.day,id:raw.plan.id}:null;
  return {version:1,claimed,seeds,scrolls,completed,plan,...(snapshot.testMode===true&&raw.testUnlockAll===true?{testUnlockAll:true}:{})};
 }
 const unlockedMaterial=(c,i)=>c.seeds.includes(i);
 const revealed=(c,id)=>c.scrolls.includes(id);
 const nextEvent=c=>events.find(e=>!c.claimed.includes(e.id))||null;
 function nextVisitor(c,stats){
  const next=nextEvent(c);
  return next&&threshold(c,next,stats)?next:null;
 }
 function claim(c,eventId,stats){
  const e=nextVisitor(c,stats);
  if(!e||eventId!==e.id)return null;
  const state={...c,claimed:[...c.claimed,e.id],seeds:unique([...c.seeds,...e.materials],7),scrolls:unique([...c.scrolls,...e.recipes],39)};
  return {state,event:e};
 }
 const orderOpen=(c,o)=>c.testUnlockAll===true||c.claimed.includes(o.event)&&o.after.every(id=>c.completed.includes(id));
 const orders=c=>allOrders.filter(o=>orderOpen(c,o)&&!c.completed.includes(o.id));
 function ship(c,id,counts,stats={}){
  const o=orders(c).find(z=>z.id===id);
  if(!o)return null;
  const qty=item=>Number(typeof counts==="function"?counts(item):counts?.[item]||0);
  if(!o.items.every(x=>Number.isFinite(qty(x.id))&&qty(x.id)>=x.qty))return null;
  return {state:{...c,completed:[...c.completed,id]},order:o};
 }
 function progress(c,stats={}){
  const next=nextEvent(c),chapter=chapters[next?next.chapter:chapters.length-1],vis=nextVisitor(c,stats),open=orders(c);
  return {chapter,chapterIndex:chapter.id,totalChapters:chapters.length,visitors:c.claimed.length,totalVisitors:events.length,deliveries:c.completed.length,totalDeliveries:allOrders.length,next,visitor:vis,openOrders:open,complete:c.claimed.length===events.length&&c.completed.length===allOrders.length,requirements:next?{day:next.day,rep:next.rep,after:next.after.map(id=>({id,title:allOrders.find(o=>o.id===id)?.title||id,done:c.completed.includes(id)}))}:null};
 }
 function choosePlan(c,day,planId){
  if(!Number.isInteger(day)||day<1||c.plan&&c.plan.day>=day||!dayPlans.some(p=>p.id===planId))return null;
  return {...c,plan:{day,id:planId}};
 }
 function activePlan(c,day){return c.plan?.day===day?dayPlans.find(p=>p.id===c.plan.id):null}
 const neutral={supply:0,yield:0,trade:0};
 return Object.freeze({chapters:Object.freeze(chapters),events:Object.freeze(events),allOrders:Object.freeze(allOrders),dayPlans:Object.freeze(dayPlans),initial,normalize,unlockedMaterial,revealed,nextEvent,nextVisitor,claim,orderOpen,orders,ship,progress,choosePlan,activePlan:(c,d)=>activePlan(c,d)||neutral});
})();
