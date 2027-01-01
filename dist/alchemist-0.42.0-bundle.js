
// ----- extend.js -----
"use strict";
// Andockstellen: Neue Spielteile in dist/teile/ hängen sich hier ein, ohne Kerndateien zu ändern.
// Extend.save("name",fresh,normalize)      -> shop.name, wird gespeichert und beim Laden geprüft
// Extend.drawer("id","Titel",()=>html)     -> openDrawer("id")
// Extend.action("typ",(id,ganz)=>…)        -> Klick auf data-ui="typ:id"
// Extend.talk("vorsilbe-",rest=>…)         -> Klick auf data-talk="vorsilbe-rest"
// Extend.draw("shopFloor|yard|village|forest|forestGround",(c,t,bereich)=>…) -> Zeichnen auf der Karte
// Extend.people("shop|village|forest",dt=>[…])    -> Figuren {name,x,y,dir,moving}
// Extend.spots(()=>[{id,x,y,w,h,label,run}]) -> Antippbares in der Welt (wie MissionUI.spots)
// Extend.goal(()=>null|{icon,title,detail,action,button,first}) -> Ziel im Wegweiser
// Extend.card(()=>html)                    -> Karte im Fenster „Aufträge“
// Extend.on("dayStart|dayEnd|tick|served|brewed",daten=>…)
// Extend.test("Beschriftung",()=>…)        -> Knopf im Testmodus
const Extend=(()=>{
 const saves={},drawers={},actions={},talks=[],draws={},people={},spots=[],goals=[],cards=[],events={},tests=[];
 const safe=(fn,fallback,...a)=>{try{return fn(...a)}catch(e){console.error(e);return fallback}};
 const html=list=>list.map(f=>safe(f,"")||"").join("");
 return {
  saves,drawers,actions,tests,
  save:(k,fresh,normalize)=>{saves[k]={fresh,normalize}},
  fresh:()=>Object.fromEntries(Object.entries(saves).map(([k,v])=>[k,v.fresh()])),
  normalize:(shop,raw)=>{for(const k in saves)shop[k]=saves[k].normalize(raw?.[k])},
  drawer:(id,title,fn)=>{drawers[id]={title,fn}},titles:()=>Object.fromEntries(Object.entries(drawers).map(([k,v])=>[k,v.title])),funcs:()=>Object.fromEntries(Object.entries(drawers).map(([k,v])=>[k,v.fn])),
  action:(k,fn)=>{actions[k]=fn},act:(type,id,full)=>{if(!Object.hasOwn(actions,type))return false;actions[type](id,full);return true},
  talk:(prefix,fn)=>talks.push([prefix,fn]),talkAct:id=>{const t=talks.find(x=>id?.startsWith(x[0]));if(!t)return false;t[1](id.slice(t[0].length));return true},
  draw:(where,fn)=>(draws[where]??=[]).push(fn),paint:(where,c,t,area)=>{for(const f of draws[where]||[]){c.save();safe(f,0,c,t,area);c.restore()}},
  people:(where,fn)=>(people[where]??=[]).push(fn),actors:(where,dt)=>(people[where]||[]).flatMap(f=>safe(f,[],dt)||[]),
  spots:fn=>spots.push(fn),allSpots:()=>spots.flatMap(f=>safe(f,[])||[]),
  goal:fn=>goals.push(fn),allGoals:()=>goals.map(f=>safe(f,null)).filter(Boolean),
  card:fn=>cards.push(fn),cardHTML:()=>html(cards),
  on:(name,fn)=>(events[name]??=[]).push(fn),emit:(name,data)=>{for(const f of events[name]||[])safe(f,0,data)},
  test:(label,fn)=>{tests.push([label,fn])},testHTML:()=>tests.map(([l],i)=>uiButton("exttest:"+i,l,false,"block secondary")).join("")
 };
})();


// ----- economy.js -----
"use strict";
const GAME_VERSION="0.42.0"; // wird von build.cjs gesetzt
const $=id=>document.getElementById(id);
const M=[
 {name:"Mondmoos",icon:"🌿",type:"Leben",xp:0,glow:"#8cdba8"},
 {name:"Sternensalz",icon:"❇",type:"Licht",xp:0,glow:"#dfeabd"},
 {name:"Glutstein",icon:"◆",type:"Feuer",xp:0,glow:"#ff976d"},
 {name:"Nebelkristall",icon:"❄",type:"Nebel",xp:50,glow:"#85d7e5"},
 {name:"Aethersplitter",icon:"❖",type:"Aether",xp:125,glow:"#bb9fe7"},
 {name:"Silberwurzel",icon:"⚘",type:"Silber",xp:300,glow:"#c8d6e7"},
 {name:"Nachtlotus",icon:"✿",type:"Traum",xp:750,glow:"#dba6ef"},
 {name:"Himmelsopal",icon:"◇",type:"Sphäre",xp:1500,glow:"#9be5ee"},
 {name:"Mondlichtpilz",icon:"♠",type:"Wald",xp:0,glow:"#b5e1b5"},
 {name:"Bernsteinharz",icon:"⬢",type:"Wald",xp:0,glow:"#f0b765"},
 {name:"Quellwasser",icon:"≋",type:"Wald",xp:0,glow:"#85d7e5"}
];
const isPlant=i=>[0,5,6].includes(i);
const materialSource=i=>i>=8?"Wald · Tagesernte":isPlant(i)?"Pflanze · Gewächshaus":"Mineral · Dorfmarkt";
const recipes=[
 [0,0,"Waldessenz","❧","Ruhe",8,"Ein lebendiger, smaragdgrüner Tropfen."],
 [0,1,"Lebenslicht","✺","Fluss",13,"Ein Leuchten, das selbst im Dunkeln nicht erlischt."],
 [0,2,"Flammenblüte","🌺","Impuls",14,"Ein goldrotes Blütenextrakt mit tanzenden Funken."],
 [0,3,"Dämmertrank","☾","Ruhe",21,"Eine kühle Essenz aus der Grenze von Traum und Wirklichkeit."],
 [0,4,"Seelenharz","♧","Fluss",34,"Ein seltener, schillernder Stoff aus lebendem Aether."],
 [1,1,"Sonnenstaub","☀","Impuls",9,"Kleine Funken, eingefangen in reinem Licht."],
 [1,2,"Phönixglas","✹","Impuls",16,"Goldenes Glas, das in seinem Inneren pulsiert."],
 [1,3,"Silberne Träne","💧","Ruhe",25,"Flüssiges Mondlicht mit silbernem Schimmer."],
 [1,4,"Sternennektar","✴","Fluss",38,"Ein kostbares Licht-Elixier aus ferner Sphäre."],
 [2,2,"Glutkern","🔥","Ruhe",10,"Eine sanft glühende Verdichtung der Flammenkraft."],
 [2,3,"Polarflamme","♨","Fluss",27,"Feuer und Frost in vollkommenem Gleichgewicht."],
 [2,4,"Drachenherz","♦","Impuls",42,"Eine seltene, tiefrote Kristallisation."],
 [3,3,"Nebelperle","●","Fluss",22,"Ein winziger, milchiger Nebel in geschlossener Form."],
 [3,4,"Astralspiegel","✵","Ruhe",45,"Eine glatte, unmögliche Reflexion des Sternenhimmels."],
 [4,4,"Stein der Meister","✷","Impuls",65,"Das Meisterstück: verdichtete, reine Aetherkraft."]
].map((r,id)=>({id,a:r[0],b:r[1],name:r[2],icon:r[3],mode:r[4],price:r[5],desc:r[6]}));
const upgrades=[
 {id:"satchel",icon:"▧",name:"Verstärkter Sammelkorb",desc:"+2 Zutaten je Pflanzen-Ernte und Stufe.",price:35,rep:0,rp:0,max:3,step:1.55,requires:[]},
 {id:"lens",icon:"⌖",name:"Resonanzlinse",desc:"Zeigt die exakte Resonanz unbekannter Elixiere an.",price:250,rep:2,rp:12,max:1,step:1,requires:[]},
 {id:"crucible",icon:"⚗",name:"Ewigglut-Kessel",desc:"Experimente dauern pro Stufe 25 % kürzer.",price:260,rep:3,rp:12,max:3,step:1.5,requires:[]},
 {id:"apprentice",icon:"♟",name:"Gärtnerwerkzeug",desc:"+3 Zutaten pro Gewächshausernte.",price:400,rep:5,rp:20,max:1,step:1,requires:["satchel"]},
 {id:"atelier",icon:"♜",name:"Aether-Atelier",desc:"+1 Elixier pro Experiment und Stufe.",price:750,rep:10,rp:30,max:3,step:1.5,requires:["crucible"]},
 {id:"trade",icon:"◈",name:"Gildenhandel",desc:"+20 % Verkaufserlös je Stufe (gemeinsame Bonusgrenze +100 %).",price:850,rep:12,rp:25,max:3,step:1.5,requires:["lens"]},
 {id:"golem",icon:"⚙",name:"Handelskarren",desc:"60 zusätzliche Einheiten je Rohstoff am Dorfmarkt pro Tag.",price:2100,rep:30,rp:65,max:1,step:1,requires:["apprentice"]},
 {id:"automaton",icon:"✵",name:"Aether-Automat",desc:"Braut am Kessel ein bekanntes Rezept bis zum Lagerlimit (Standard 20), ohne EP.",price:2500,rep:60,rp:100,max:1,step:1,requires:["atelier","apprentice"]},
 {id:"master",icon:"♛",name:"Meisterlabor",desc:"+2 Elixiere je Experiment. Erfordert alle 15 ursprünglichen Grundrezepte (von 44 Rezepten im Kodex).",price:14000,rep:110,rp:230,max:1,step:1,requires:["automaton","trade"],all:true}
];


// ----- enterprise.js -----
"use strict";
// Shared business rules. Existing shop upgrades continue to own their original
// benefits; the roster simply gives the player control over the human employees.
const Enterprise=(()=>{
 const ROLES={sales:{name:"Verkauf",icon:"◈",description:"Bedient Kunden aus der Auslage."},stock:{name:"Regal",icon:"▥",description:"Räumt bestellte Elixiere ein."},supply:{name:"Einkauf",icon:"▣",description:"Kauft fehlende Mineralien beim Dorfhändler; bezahlt mit Gold und lässt mindestens 35 Gold übrig."},garden:{name:"Garten",icon:"🌱",description:"Erntet bis zu 60 Stück je Pflanze und sät die knappste bekannte Pflanze. Überschuss bleibt ungesammelt; manuelle Ernten sind unbegrenzt innerhalb des Tageslimits."},idle:{name:"Pause",icon:"Ⅱ",description:"Keine automatische Arbeit."}};
 const PEOPLE=[{id:"eda",wage:15,name:"Eda",description:"Regalgehilfin",upgrade:"restocker",role:"stock"},{id:"jorin",wage:40,name:"Jorin",description:"Verkaufsgehilfe",upgrade:"clerk",role:"sales"},{id:"elin",wage:20,name:"Elin",description:"Gartenhilfe",role:"garden",rep:8,gold:180},{id:"varek",wage:30,name:"Varek",description:"Erfahrener Geselle",role:"supply",rep:35,gold:650}];
 const TRAFFIC={quiet:{name:"Ruhig",desc:"Ein Kunde · wartet unbegrenzt",speed:1.8,qty:.7,capacity:-1},normal:{name:"Normal",desc:"Bis zu zwei Kunden",speed:1,qty:1,capacity:0},busy:{name:"Geschäftig",desc:"Bis zu drei Kunden · ab Tag 3 kürzere Geduld, bei Verlust −2 Ruf",speed:.8,qty:1.10,capacity:1}};
 const fresh=()=>({version:2,traffic:"normal",paused:false,garden:{built:false,beds:2,plots:[null,null,null,null],lastWork:0},staff:{},lastSupply:0});
 const int=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(Number(v)||0)));
 function normalize(raw,up={}){
  const b=fresh();if(raw&&(raw.version===1||raw.version===2)){
   b.traffic=Object.hasOwn(TRAFFIC,raw.traffic)?raw.traffic:"normal";b.paused=!!raw.paused;
   b.garden.built=!!raw.garden?.built;b.garden.beds=int(raw.garden?.beds||2,2,4);b.garden.lastWork=Math.max(0,Number(raw.garden?.lastWork)||0);
   b.garden.plots=Array.from({length:4},(_,i)=>{let p=raw.garden?.plots?.[i];return p&&Number.isInteger(p.material)&&p.material>=0&&p.material<8&&Number.isFinite(p.start)&&Number.isFinite(p.end)&&p.end>p.start?{material:p.material,start:p.start,end:p.end,notified:!!p.notified,watered:!!p.watered}:null});
   for(const p of PEOPLE){const v=raw.staff?.[p.id];if(v)b.staff[p.id]={hired:!!v.hired,role:Object.hasOwn(ROLES,v.role)?v.role:p.role,level:int(v.level||1,1,5),tasks:int(v.tasks,0,1e9)}}
   b.lastSupply=Math.max(0,Number(raw.lastSupply)||0)
  }
  if(up.greenhouse&&!b.garden.built){b.garden.built=true;b.garden.beds=4;}
  return b
 }
 function state(shop){if(!shop.enterprise||shop.enterprise.version!==2)shop.enterprise=normalize(shop.enterprise,shop.up);return shop.enterprise}
 function roster(shop){const s=state(shop);return PEOPLE.filter(p=>p.upgrade?!!shop.up?.[p.upgrade]:!!s.staff[p.id]?.hired).map(p=>{const v=s.staff[p.id]||{role:p.role,level:1,tasks:0};return {...p,role:v.role,level:v.level,tasks:v.tasks}})}
 function roles(shop){return ["idle","supply",...(shop.up?.restocker?["stock"]:[]),...(shop.up?.clerk?["sales"]:[]),...(state(shop).garden.built?["garden"]:[])]}
 function setRole(shop,id,role){const p=roster(shop).find(x=>x.id===id);if(!p||!roles(shop).includes(role))return false;state(shop).staff[id]={hired:true,role,level:p.level,tasks:p.tasks};return true}
 const workers=(shop,role)=>roster(shop).filter(p=>p.role===role&&!shop.unpaidStaff?.includes(p.id));
 const power=(shop,role)=>workers(shop,role).reduce((sum,p)=>sum+1+.3*(p.level-1),0);
 function record(shop,role,qty=1){let p=workers(shop,role).sort((a,b)=>a.tasks-b.tasks)[0];if(p)state(shop).staff[p.id]={hired:true,role:p.role,level:p.level,tasks:p.tasks+Math.max(1,qty)}}
 function hire(shop,id){const p=PEOPLE.find(p=>p.id===id&&!p.upgrade);if(!p||roster(shop).some(p=>p.id===id)||shop.rep<p.rep||(id==="elin"&&!state(shop).garden.built))return null;return p}
 function hireCommit(shop,p){state(shop).staff[p.id]={hired:true,role:p.role,level:1,tasks:0}}
 function trainCost(p){return {gold:Math.round(65*Math.pow(1.8,p.level-1)),rp:5*p.level}}
 function growTime(material,level=0){return Math.max(18000,(30000+material*7000)*Math.pow(.86,level))}
 function cropYield(material,level=0,watered=false){return 13+material*3+level*5+(watered?3:0)}
 function plant(shop,plot,material,now){const g=state(shop).garden;if(!g.built||!Number.isInteger(plot)||plot<0||plot>=g.beds||g.plots[plot]||!Number.isInteger(material)||!isPlant(material))return false;g.plots[plot]={material,start:now,end:now+growTime(material,shop.up?.greenhouse||0),notified:false,watered:false};return true}
 function water(shop,plot,now){const g=state(shop).garden,p=g.plots[plot];if(!g.built||!Number.isInteger(plot)||plot<0||plot>=g.beds||!p||p.watered||p.end<=now+2000)return false;const remaining=p.end-now;p.watered=true;p.end=now+Math.max(1000,Math.floor(remaining*.72));return true}
 function takeCrop(shop,plot,now){const g=state(shop).garden;if(!g.built||!Number.isInteger(plot)||plot<0||plot>=g.beds)return null;const p=g.plots[plot];if(!p||p.end>now)return null;g.plots[plot]=null;return {material:p.material,qty:cropYield(p.material,shop.up?.greenhouse||0,p.watered)}}
 const traffic=shop=>TRAFFIC[state(shop).traffic]||TRAFFIC.normal;
 function capacity(shop){return int(2+traffic(shop).capacity,1,3)}
 function orderLimit(shop,prod=3,special=false,refine=1){let rep=shop.rep||0;let limit=rep<5?2:rep<12?3:rep<30?4:rep<60?5:rep<100?6:rep<180?8:10;
  limit=Math.max(1,Math.round(limit*traffic(shop).qty));
  return Math.max(1,Math.min(limit,special?Math.max(2,refine*2+Math.floor(rep/40)):Math.max(3,prod*3),special?8:24))
 }
 function orderQty(shop,prod,special,refine,available,random=Math.random){const max=orderLimit(shop,prod,special,refine);let min=shop.rep<5?1:Math.max(1,Math.ceil(max*.55));let q=min+Math.floor(random()*(max-min+1));if(available>0)q=Math.min(q,available);return Math.max(1,q)}
 function spawnInterval(shop){let rep=shop.rep||0;const basic=shop.up?.window?36000:42000;return Math.max(20000,Math.round(basic*(rep<30?1:rep<100?.95:.90)*traffic(shop).speed))}
 return Object.freeze({ROLES,PEOPLE,TRAFFIC,fresh,normalize,state,roster,roles,setRole,workers,power,record,hire,hireCommit,trainCost,growTime,cropYield,plant,water,takeCrop,traffic,capacity,orderLimit,orderQty,spawnInterval})
})();


// ----- village.js -----
"use strict";
// The village persists independent of visitors, campaign shipments and equipment.
const Village=(()=>{
 const ANNEX=[{level:1,rep:8,gold:250,rp:15,capacity:80},{level:2,rep:25,gold:700,rp:45,capacity:200},{level:3,rep:60,gold:1800,rp:100,capacity:420}];
 const count=(v,lo,hi)=>Math.max(lo,Math.min(hi,Math.floor(Number(v)||0)));
 const fresh=()=>({version:1,annex:0,bins:Array(ITEMS.length).fill(0),marketDay:0,bought:Array(8).fill(0),orders:{},lastClaim:{raw:0,elixir:0},completed:0});
 function normalize(raw,up={}){
  const v=fresh();if(raw?.version===1){
   v.annex=count(raw.annex,0,3);v.bins=Array.from({length:ITEMS.length},(_,i)=>count(raw.bins?.[i],0,1e9));
   v.marketDay=count(raw.marketDay,0,1e9);v.bought=Array.from({length:8},(_,i)=>count(raw.bought?.[i],0,150));
   v.completed=count(raw.completed,0,1e9);
   for(const kind of ["raw","elixir"]){v.lastClaim[kind]=count(raw.lastClaim?.[kind],0,1e9);let o=raw.orders?.[kind];if(o&&Number.isInteger(o.item)&&o.item>=0&&o.item<(kind==="raw"?8:ITEMS.length)&&Number.isInteger(o.qty)&&o.qty>0&&o.qty<=100&&Number.isFinite(o.gold)&&o.gold>0&&Number.isFinite(o.day))v.orders[kind]={item:o.item,qty:o.qty,gold:count(o.gold,1,1e6),day:count(o.day,1,1e9),rep:kind==="raw"?1:2,rp:kind==="raw"?3:6}}
  }
  // Existing purchases get their corresponding physical building for free.
  if(up.storage)v.annex=Math.max(v.annex,1);if(up.warehouse)v.annex=Math.max(v.annex,Math.min(3,up.warehouse+1));return v
 }
 function state(shop){if(shop.village?.version!==1)shop.village=normalize(shop.village,shop.up);return shop.village}
 function capacity(shop){return ANNEX[state(shop).annex-1]?.capacity||0}
 function nextAnnex(shop){return ANNEX[state(shop).annex]||null}
 function marketStock(shop,i,extra=0){let v=state(shop);return Math.max(0,60+extra-(v.marketDay===shop.day?v.bought[i]||0:0))}
 const MARKET_UNIT=Object.freeze([4,6,6,10,16,20,36,55]);
 function marketPrice(i,q){return Math.ceil((MARKET_UNIT[i]||0)*q)}
 // Plant contracts reward garden work, not the higher merchant list price.
 // Mineral contracts are a reputation/research tradeoff, never buy-and-resell profit.
 function rawReward(i,q){return isPlant(i)?Math.min(84,Math.round(q*({0:3,5:4,6:6}[i]||3))):Math.max(1,Math.min(120,Math.floor(marketPrice(i,q)*.72)))}
 function recordPurchase(shop,i,q){let v=state(shop);if(v.marketDay!==shop.day){v.marketDay=shop.day;v.bought.fill(0)}v.bought[i]+=q}
 function ensureOrder(shop,kind,available){
  let v=state(shop);if(v.orders[kind])return v.orders[kind];if(!available.length||v.lastClaim[kind]>=shop.day)return null;
  let p=available[(shop.day+v.completed+(kind==="raw"?0:1))%available.length],rep=shop.rep;
  let qty=kind==="raw"?Math.min(14,6+Math.floor(rep/20)*2):Math.min(8,2+Math.floor(rep/35)),gold=kind==="raw"?rawReward(p.id,qty):Math.round(p.price*qty*1.35+10);
  return v.orders[kind]={item:p.id,qty,gold,day:shop.day,rep:kind==="raw"?1:2,rp:kind==="raw"?3:6}
 }
 function finishOrder(shop,kind){let v=state(shop);if(!v.orders[kind])return false;delete v.orders[kind];v.completed++;v.lastClaim[kind]=shop.day;return true}
 return Object.freeze({ANNEX,fresh,normalize,state,capacity,nextAnnex,marketStock,marketPrice,rawReward,recordPurchase,ensureOrder,finishOrder})
})();
const villageState=()=>Village.state(shop);
const marketAvailable=i=>Forest.isMaterial(i)?0:Village.marketStock(shop,i,30*sl("supplier")+60*level("golem"));
const marketCost=(i,q)=>Math.ceil(Village.marketPrice(i,q)*(sl("supplier")?.8:1));
function marketBuy(i,q){if(drawer!=="market"||!world?.inVillage||!near("market")||!Number.isInteger(i)||!unlocked(i)||![1,5,10,30].includes(q)||q>marketAvailable(i))return false;const gold=marketCost(i,q);if(s.gold<gold)return false;s.gold-=gold;amountLedger("purchases",gold);s.materials[i]+=q;Village.recordPurchase(shop,i,q);change("Nahla: "+q+" "+M[i].name+" gekauft.");return true}
function villageOrder(kind){return Village.ensureOrder(shop,kind,kind==="raw"?M.map((m,i)=>({...m,id:i})).filter(m=>unlocked(m.id)&&!Forest.isMaterial(m.id)):ITEMS.filter(r=>(isBase(r.id)?s.known:shop.discovered).includes(r.id)))}
// Celias Anschläge und die neue Inschrift machen Dorfaufträge wertvoller.
const villagePay=o=>({...o,gold:Math.round(o.gold*(Folk.has("notice")?1.15:1)),rep:o.rep+(Folk.has("plaque")?1:0)});
function openVillageBoard(){villageOrder("raw");villageOrder("elixir");save();openDrawer("villageBoard")}
function deliverVillage(kind){if(TRAINING_MODE||drawer!=="villageBoard"||!world?.inVillage||!near("villageBoard")||!["raw","elixir"].includes(kind))return false;const o=villageState().orders[kind];if(!o)return false;const available=kind==="raw"?s.materials[o.item]:bag(o.item);if(available<o.qty)return false;if(kind==="raw")s.materials[o.item]-=o.qty;else{changeBag(o.item,-o.qty);s.sold+=o.qty}Village.finishOrder(shop,kind);const pay=villagePay(o);s.gold+=pay.gold;amountLedger("income",pay.gold);s.rp+=o.rp;shop.rep+=pay.rep;s.xp+=o.rep*4;change("Dorfauftrag erledigt: "+rewardText({...villagePay(o),xp:o.rep*4}),null,null,true);return true}
function buildAnnex(){if(TRAINING_MODE||drawer!=="builder"||!world?.inVillage||!near("builder")||!shop.evening)return false;const b=Village.nextAnnex(shop);if(!b||shop.rep<b.rep||s.gold<b.gold||s.rp<b.rp)return false;s.gold-=b.gold;amountLedger("purchases",b.gold);s.rp-=b.rp;villageState().annex=b.level;change(b.level===1?"Dein Lagerhaus ist eröffnet!":"Lagerhaus auf Stufe "+b.level+" erweitert.");return true}
function reserveMove(id,dir,q){if(TRAINING_MODE||drawer!=="reserve"||!world?.inAnnex||!near("reserve")||!ITEMS[id]||![5,25,1000000000].includes(q)||!["in","out"].includes(dir))return false;let v=villageState(),amount=dir==="in"?Math.min(q,bag(id),Math.max(0,Village.capacity(shop)-total(v.bins))):Math.min(q,v.bins[id],bagRoom());if(amount<=0){if(dir==="out"&&!bagRoom())toast("Rucksack voll. Die Ware bleibt im Lagerhaus.");return false;}changeBag(id,dir==="in"?-amount:amount);v.bins[id]+=dir==="in"?amount:-amount;change((dir==="in"?"Eingelagert: ":"Entnommen: ")+amount+" "+ITEMS[id].name);return true}
function marketHTML(){return '<div class="village-portrait"><img src="'+Characters.src("Nahla")+'" alt=""><div><h3>Nahla · Rohstoffhändlerin</h3><p>„Willkommen! Ich habe frischen Nachschub für dein Labor.“</p></div></div><p>Mineralien und Pflanzen, die du bereits freigeschaltet hast. Jeden Tag kommt neue Ware.</p><div class="garden-seeds">'+M.map((m,i)=>unlocked(i)&&!Forest.isMaterial(i)?'<article><div><span class="symbol" style="color:'+m.glow+'">'+m.icon+'</span><strong>'+m.name+'</strong></div><p>Bei dir: '+n(s.materials[i])+' · Markt: '+marketAvailable(i)+' · '+marketCost(i,1)+' ◈ / Stück</p>'+[1,5,10,30].map(q=>uiButton('marketbuy:'+i+':'+q,q+' Stück · '+marketCost(i,q)+' ◈',s.gold<marketCost(i,q)||marketAvailable(i)<q,'block small')).join('')+'</article>':"").join("")+'</div>'}
function villageBoardHTML(){const v=villageState();return uiButton("contracts","Fernaufträge ansehen",false,"block secondary")+'<div class="village-portrait"><div><h3>Das Schwarze Brett</h3><p>Hilf den Dorfbewohnern. Keine Frist, kein Stress – jeder offene Auftrag bleibt bestehen.</p></div></div><div class="jobbox"><div class="kv"><span>Erledigte Dorfaufträge</span><b>'+v.completed+'</b></div></div>'+["raw","elixir"].map(kind=>{let o=v.orders[kind];if(!o)return '<div class="empty">'+(v.lastClaim[kind]>=shop.day?'✓ Heute bereits erledigt. Morgen gibt es eine neue Anfrage.':'Noch keine passende Anfrage. Entdecke zuerst ein Rezept.')+'</div>';let m=kind==="raw"?M[o.item]:ITEMS[o.item],qty=kind==="raw"?s.materials[o.item]:bag(o.item);return '<article class="delivery-card"><span class="eyebrow">'+(kind==="raw"?"Kräuterkammer":"Dorfgemeinschaft")+'</span><h3>'+m.icon+' '+m.name+' ×'+o.qty+'</h3><p>'+(kind==="raw"?'Rohstoffe für die Werkstätten und Kräuterkammer. Pflanzenaufträge vergüten Gartenarbeit; Mineralienaufträge lohnen sich vor allem für Ruf und Forschung.':'Fertige Elixiere für die Bewohner. Ware im Rucksack wird benötigt.')+'</p><div class="kv"><span>Verfügbar</span><b>'+Math.min(o.qty,qty)+'/'+o.qty+'</b></div><div class="kv"><span>Belohnung</span><b>'+rewardText({...villagePay(o),xp:o.rep*4})+'</b></div>'+uiButton("villagedeliver:"+kind,"Auftrag abgeben",qty<o.qty,"block")+(qty<o.qty&&kind==="elixir"?uiButton("prepare:"+o.item+":"+(o.qty-qty),"Elixier herstellen",false,"block secondary"):qty<o.qty?uiButton(isPlant(o.item)?"go:greenhouse":"go:market",isPlant(o.item)?"Zum Garten":"Zum Markt",false,"block secondary"):"")+'</article>'}).join("")}
function annexRequirements(b){if(!b)return [];return [shop.rep<b.rep?"Ruf "+shop.rep+"/"+b.rep:null,s.gold<b.gold?n(b.gold-s.gold)+" Gold":null,s.rp<b.rp?n(b.rp-s.rp)+" Forschung":null,!shop.evening?"Feierabend abwarten":null].filter(Boolean)}
function builderHTML(){const v=villageState(),b=Village.nextAnnex(shop);return '<div class="village-portrait"><img src="'+Characters.src("Bran")+'" alt=""><div><h3>Bran · Baumeister</h3><p>„Ein ordentlicher Alchemist braucht Platz für seine Vorräte.“</p></div></div><div class="campaign-hero"><h3>'+(v.annex?"Dein Lagerhaus · Stufe "+v.annex:"Dein eigenes Lagerhaus")+'</h3><p>Ein begehbarer Anbau für deine Elixiere. Reservierte Ware bleibt vor automatischen Verkäufen geschützt.</p><div class="kv"><span>Plätze</span><b>'+Village.capacity(shop)+'</b></div></div>'+(b?'<div class="jobbox"><h3>'+(v.annex?"Ausbau auf Stufe "+b.level:"Lagerhaus errichten")+'</h3><div class="kv"><span>Neue Kapazität</span><b>'+b.capacity+'</b></div><div class="kv"><span>Ladenruf</span><b>'+shop.rep+'/'+b.rep+'</b></div>'+Compass.html(Compass.needs("annex"),"Dafür brauchst du","Heute sind die Bauarbeiten möglich.")+uiButton("buildannex",b.gold+" ◈ + "+b.rp+" ⌬ · "+(v.annex?"Ausbauen":"Bauen"),!shop.evening||shop.rep<b.rep||s.gold<b.gold||s.rp<b.rp,"block")+(!shop.evening?uiButton("daybook","Zur Abendplanung",false,"block secondary"):"")+'</div>':'<div class="empty">✓ Lagerhaus vollständig ausgebaut.</div>')+(v.annex?uiButton("go:annex","Lagerhaus betreten",false,"block secondary"):"")}
function annexHTML(){return '<div class="campaign-hero"><h3>Ein Platz für deine Vorräte</h3><p>Das Lagerhaus ist ein separater begehbarer Raum. Der Baumeister im Dorf errichtet es ab 8 Ladenruf nach Ladenschluss. Bereits erworbene alte Lager-Upgrades zählen mit.</p></div>'+Compass.html(Compass.needs("annex"),"Dafür brauchst du","Heute sind die Bauarbeiten möglich.")+uiButton("go:builder","Zum Baumeister",false,"block")}
function reserveHTML(){let v=villageState(),cap=Village.capacity(shop),used=total(v.bins);return '<div class="campaign-hero"><h3>Gesicherte Vorräte</h3><p>Was in diesem Lager liegt, wird nicht an Kunden verkauft. Fernaufträge zählen diese Vorräte direkt. Für die Veredelung hole sie in den Rucksack zurück.</p><div class="kv"><span>Rucksack · Elixiere</span><b>'+bagCount()+'/'+BAG_CAP+'</b></div><div class="kv"><span>Lagerhaus · Elixiere</span><b>'+used+'/'+cap+'</b></div><div class="list-progress"><i style="width:'+Math.min(100,used/cap*100)+'%"></i></div></div>'+ITEMS.filter(r=>bag(r.id)>0||v.bins[r.id]>0).map(r=>'<article class="reserve-card"><header><span>'+r.icon+'</span><div><strong>'+r.name+'</strong><p>Rucksack '+n(bag(r.id))+' · Lagerhaus ' +n(v.bins[r.id])+'</p></div></header><div class="reserve-actions">'+uiButton("reserve:"+r.id+":in:5","5 einlagern",bag(r.id)<1||used>=cap,"small secondary")+uiButton("reserve:"+r.id+":in:25","25 einlagern",bag(r.id)<1||used>=cap,"small secondary")+uiButton("reserve:"+r.id+":in:1000000000","Alles einlagern",bag(r.id)<1||used>=cap,"small secondary")+uiButton("reserve:"+r.id+":out:5","5 herausnehmen",!v.bins[r.id]||!bagRoom(),"small secondary")+uiButton("reserve:"+r.id+":out:25","25 herausnehmen",!v.bins[r.id]||!bagRoom(),"small secondary")+uiButton("reserve:"+r.id+":out:1000000000","Alles herausnehmen",!v.bins[r.id]||!bagRoom(),"small")+'</div></article>').join("")+(!ITEMS.some(r=>bag(r.id)>0||v.bins[r.id]>0)?'<p class="empty">Noch keine Elixiere. Braue zuerst etwas im Labor.</p>':"")+uiButton("go:builder","Ausbau beim Baumeister",false,"block secondary")}

function refreshVillageStations(){if(!world||TRAINING_MODE)return;let v=villageState();if(!world.inGarden&&!world.inVillage&&!world.inAnnex&&world.inCourtyard){world.setStationState("annex",v.annex?"active":shop.rep>=8?"ready":"",v.annex?"Lagerhaus":"Lagerhaus · "+(shop.rep>=8?"Bauen":"🔒"));}if(world.inAnnex)world.setStationState("reserve",total(v.bins)>0?"active":"",total(v.bins)+"/"+Village.capacity(shop)+" gelagert");}


// ----- characters.js -----
"use strict";
// A name identifies the same character throughout the world and every portrait.
// IDs and name strings in old saves are accepted, without changing save data.
const Characters=(()=>{
 const unique=["mira","lior","sorella","orven","nadir","selene","esra","vey","lyra","cassian","aurelia","aster","maelis","solan","nahla","bran","marek","yara","dorian","elara","tarek","iris","niam","rhea","finn","amara","silas","leif","sven","noor","ari","celia","kaze","ilvi","ruben"];
 const roster=Object.freeze(Object.fromEntries([...unique.map(id=>[id,"assets/characters/"+id+".webp"]),["lina","assets/customer-0.webp"],["eda","assets/characters/eda.webp"],["jorin","assets/clerk.webp"],["elin","assets/customer-2.webp"],["varek","assets/customer-1.webp"]]));
 const key=name=>String(name||"").split("·")[0].trim().toLowerCase();
 // Veit ist Ruben. Das weiß man erst am Ende.
 const src=name=>roster[key(name)==="veit"?"ruben":key(name)]||"assets/customer-0.webp";
 const actor=p=>src(p.staffName||p.name||p.characterId);
 // Kleine Figuren bekommen für Gespräche ein eigenes Brustbild.
 const face=name=>key(name)==="ilvi"?"assets/characters/ilvi-face.webp":src(name);
 return Object.freeze({face,roster,key,src,actor});
})();


// ----- workshop.js -----
"use strict";
/* Furniture patches were painted over the original shop layout. The coordinates
 * are world pixels, never collision geometry. Rendering is read-only. */
const Workshop=(()=>{
 const art="assets/shop-upgraded-v22.webp",original="assets/shop-stock-v21.webp";
 const patches=[
  {id:"batch",kind:"laden",rect:[581,17,377,285],desc:"Vergoldeter Kessel mit Kristallrohren"},
  {id:"refinery",kind:"laden",rect:[51,298,222,316],desc:"Violette Glasdestille und Kupferleitungen"},
  {id:"bottler",kind:"laden",rect:[1243,29,258,295],desc:"Mechanische Abfüllanlage aus Messing"},
  {id:"lens",kind:"labor",rect:[1278,314,225,279],desc:"Himmelskugel und leuchtender Kodex"},
  {id:"showcase",kind:"laden",rect:[636,527,255,73],desc:"Vergoldetes Gildenwappen an der Theke"}
 ];
 // Optional cosmetic gold sinks: no effect on sales, research or core upgrades.
 const stages=[
  {level:1,name:"Vergoldetes Gildenwappen",gold:1800,rep:60,req:"apparatus",desc:"Das Wappen deiner Gilde erscheint vorne an der Theke."},
  {level:2,name:"Smaragd-Insignien",gold:5500,rep:120,req:"crystal",desc:"Zwei geschliffene grüne Edelsteine schmücken die Thekenbanner."},
  {level:3,name:"Meisterinsignien",gold:12000,rep:175,req:"sanctuary",desc:"Zwei weitere himmelblaue Edelsteine und vergoldete Siegel vollenden die Theke."}
 ];
 const owned=(shop,labor,p)=>Math.max(0,Number((p.kind==="labor"?labor:shop.up)?.[p.id])||0)>0;
 const visiblePatches=(shop,labor={})=>patches.filter(p=>owned(shop,labor,p));
 const showcaseLevel=shop=>Math.max(0,Math.min(stages.length,Math.floor(Number(shop.up?.showcase)||0)));
 const patchFor=id=>patches.find(p=>p.id===id);
 const notes={
  apparatus:"Zusätzliche leuchtende Kristallfassung am Kessel.",
  crystal:"Kristalle an der Kesselfassung leuchten je Ausbaustufe.",
  sanctuary:"Sphärenlabor erhält leuchtende Sternornamente am Kessel.",
  refinebatch:"Die Destille bekommt je Stufe zusätzliche violette Leuchtfassungen.",
  academy:"Der Kodex erhält ein meisterhaftes Gold- und Kristallsiegel.",
  storage:"Lagerhaus und Auslagenkapazität werden sichtbar erweitert.",
  warehouse:"Weitere Kisten im Lagerhaus erscheinen mit dem Ausbau."
 };
 function preview(id){
  const p=patchFor(id);if(!p)return notes[id]?'<p class="workshop-visual-note">'+notes[id]+'</p>':"";
  const [x,y,w,h]=p.rect;
  // CSS crops the exact same art region as the map canvas. No fake product stock.
  return '<div class="workshop-preview"><span role="img" aria-label="'+p.desc+'" class="workshop-thumb" style="--crop-ratio:'+w+'/'+h+';--crop-size:'+(1536/w*100).toFixed(4)+'% '+(1024/h*100).toFixed(4)+'%;--crop-position:'+(x/(1536-w)*100).toFixed(4)+'% '+(y/(1024-h)*100).toFixed(4)+'%"></span><small>'+p.desc+'</small></div>';
 }
 function gem(c,x,y,size,color,shine){
  c.save();let w=size*.65,h=size;
  c.fillStyle="#1a100caa";c.beginPath();c.ellipse(x,y+3,w+5,h+3,0,0,Math.PI*2);c.fill();
  const metal=c.createLinearGradient(x-w,y-h,x+w,y+h);metal.addColorStop(0,"#f7d999");metal.addColorStop(.38,"#b6762c");metal.addColorStop(.67,"#5a3315");metal.addColorStop(1,"#eab963");
  c.fillStyle=metal;c.beginPath();c.ellipse(x,y,w+4,h+4,0,0,Math.PI*2);c.fill();
  c.strokeStyle="#f1ca7e";c.lineWidth=1.6;c.stroke();
  const glass=c.createLinearGradient(x-w,y-h,x+w,y+h);glass.addColorStop(0,shine);glass.addColorStop(.38,color);glass.addColorStop(1,"#183c3d");
  c.fillStyle=glass;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();c.fill();
  c.strokeStyle="#d0e7bb";c.lineWidth=1.2;c.stroke();c.beginPath();c.moveTo(x,y-h+2);c.lineTo(x+2,y);c.lineTo(x,y+h-2);c.strokeStyle=shine;c.stroke();c.restore();
 }
 function draw(c,shop,labor,img){
  if(img?.complete&&img.naturalWidth===1536&&img.naturalHeight===1024){
   c.save();c.imageSmoothingEnabled=true;
   for(const p of visiblePatches(shop,labor)){const [x,y,w,h]=p.rect;c.drawImage(img,x,y,w,h,x,y,w,h)}
   c.restore();
  }
  const up=shop.up||{},tier=id=>Math.max(0,Number(up[id])||0);
  // Add small physical crystal fittings inside the existing machine footprints.
  if(tier("apparatus"))gem(c,911,232,11,"#55b6a5","#cdfde8");
  for(let i=0;i<Math.min(5,tier("crystal"));i++)gem(c,697+i*31,260,6,"#4bbbc8","#d2f9ff");
  for(let i=0;i<Math.min(4,tier("sanctuary"));i++)gem(c,690+i*39,115,5.5,"#bfa36b","#fff2b0");
  if(tier("refinery"))for(let i=0;i<Math.min(4,tier("refinebatch"));i++)gem(c,93+i*38,505,6.5,"#9f68c5","#f8dcff");
  if(tier("academy"))gem(c,1381,476,13,"#50b0b3","#f3f5b5");
  const level=showcaseLevel(shop);
  if(level>=2){gem(c,544,548,11,"#45b77e","#c9f8c3");gem(c,990,548,11,"#45b77e","#c9f8c3")}
  if(level>=3){gem(c,624,520,11,"#479cc3","#ddf7ff");gem(c,904,520,11,"#479cc3","#ddf7ff")}
 }
 return Object.freeze({art,original,patches,stages,patchFor,visiblePatches,showcaseLevel,preview,draw});
})();


// ----- expedition.js -----
"use strict";
// Three connected exploration areas. The evidence and apparatus state are saved
// with their chapter, not with the camera or the transient world actor.
const Expedition=(()=>{
 const areas={clearing:{name:"Waldlichtung",chapter:null},mist:{name:"Nebelpfad",chapter:"lantern"},ruins:{name:"Wurzelarchiv",chapter:"roots"},grotto:{name:"Quellgrotte",chapter:"heart"},mirror:{name:"Der zweite Laden",chapter:"night"},frost:{name:"Glockenhain",chapter:"ilvi"}};
 const chapters={
  lantern:{area:"mist",title:"Das Siegel der Wegwächter",goal:"Entziffere die drei Wegzeichen. Richte die Zeichensteine aus und prüfe sie am Tor.",console:"forestMistGate",resolution:"Unter dem Siegel liegt ein alter Lichtleiter. Sein blasser Schein weist zurück zur Quelle: Die Laterne war nicht zerstört, sondern vom Waldweg getrennt.",nodes:[
   {id:"forestMistWest",name:"Nachtstein",clue:"Das erste Zeichen spendet Licht, ohne zu wärmen. Es folgt niemals dem Tageslicht.",desc:"Moos verdeckt eine Zeile unter der Drehscheibe."},
   {id:"forestMistMid",name:"Schweigestein",clue:"Der mittlere Stein trägt kein Lichtzeichen. Zwischen den Bäumen bleibt das Dunkel ungestört.",desc:"Ein nahezu unbeschrifteter Stein steht am Weg."},
   {id:"forestMistEast",name:"Sternstein",clue:"An letzter Stelle leuchtet das Zeichen des kleinen Sterns, nicht das Auge der Sonne.",desc:"Über den eingeritzten Worten hängen silberne Fäden."}
  ],answer:[1,3,2],hints:["Vergleiche die Begriffe Licht, Wärme und Dunkel bei den drei Inschriften.","Der erste Stein gehört zur Nacht. Der mittlere darf weder Sonne, Mond noch Stern zeigen.","Links der Mond, in der Mitte die Leere, rechts der Stern."]},
  roots:{area:"ruins",title:"Die durstige Esche",goal:"Lies die alten Wassermaße. Öffne und schließe die drei Ventile, bis der Zulauf stimmt.",console:"forestRuinConsole",resolution:"Die Rinnen füllen sich. Zwischen den Wurzeln findest du den Abdruck eines alten Siegels – der Brunnen hat einst die Esche und die Laterne gemeinsam versorgt.",nodes:[
   {id:"forestRuinWest",name:"Linkes Becken",clue:"Acht Maße insgesamt genügen, um die Wurzeln zu benetzen. Kein Tropfen mehr.",desc:"Am Rand des Beckens sind verblasste Maßstriche."},
   {id:"forestRuinMid",name:"Mittleres Becken",clue:"Der mittlere Zulauf führt doppelt so viel Wasser wie jeder einzelne äußere Zulauf.",desc:"Das breite Mittelventil ist mit einem alten Messrad verbunden."},
   {id:"forestRuinEast",name:"Rechtes Becken",clue:"Die beiden äußeren Becken müssen denselben Pegel haben. Nur so verteilt sich das Wasser gleichmäßig.",desc:"Ein Zwillingszeichen verbindet die beiden Außenrinnen."}
  ],answer:[2,4,2],hints:["Die Summe muss acht sein; beide äußeren Werte sind gleich.","Denk an vier gleich große Teile: einer links, zwei in der Mitte, einer rechts.","Links 2, in der Mitte 4, rechts 2."]},
  heart:{area:"grotto",title:"Der Kreis der Quelle",goal:"Entdecke die drei Fragmente. Verbinde die Siegel zu einem einzigen ununterbrochenen Strom.",console:"forestGrottoAltar",resolution:"Ein goldener Strom läuft durch die Siegel. Die Laterne und die Esche waren Teile desselben Kreises. Ein letztes Elixier kann die Quelle dauerhaft wieder mit ihnen verbinden.",nodes:[
   {id:"forestGrottoWest",name:"Laternenfragment",clue:"Beginne am Ursprung. Schon einst führte uns die Laterne zuerst, danach trug uns die Wurzel.",desc:"Ein warmes Licht fällt auf eine zerbrochene Steintafel."},
   {id:"forestGrottoEast",name:"Mondfragment",clue:"Der Mond verbindet Wurzel und Siegel. Sonnen- und Kristallzeichen dürfen den Strom nicht berühren.",desc:"In den Rillen dieser Zeichnung sammelt sich blaues Wasser."},
   {id:"forestGrottoTrace",name:"Quellenfragment",clue:"Hinter dem Siegel folgt die Quelle. Erst dann erreicht der Strom das Herz.",desc:"Drei feine Zeichen schimmern im nassen Stein."}
  ],answer:[6,3,0,1,4,5,2],hints:["Der Strom kann nur orthogonal in ein benachbartes Feld fließen. Verknüpfe die drei Fragmente in der Reihenfolge des Weges.","Beginne links unten. Vermeide Sonne und Kristall; der Strom muss alle anderen Zeichen genau einmal verbinden.","Ursprung, Laterne, Wurzel, Mond, Siegel, Quelle, Herz."]}
 };
 const symbols=[["☀","Sonne"],["☾","Mond"],["✶","Stern"],["◇","Leere"]];
 const tiles=[["⚘","Wurzel"],["☾","Mond"],["♦","Herz"],["☼","Laterne"],["◇","Siegel"],["≋","Quelle"],["◉","Ursprung"],["◆","Kristall"],["☀","Sonne"]];
 const nodes={},consoles={};
 for(const [chapter,q] of Object.entries(chapters)){q.nodes.forEach((n,index)=>nodes[n.id]={...n,index,chapter});consoles[q.console]={chapter,name:chapter==="lantern"?"Wegtor":chapter==="roots"?"Wasserwerk":"Quellenaltar"}}
 const fresh=()=>({version:1,evidence:[],values:[0,0,0],path:[6],solved:false,attempts:0,hints:0});
 const adjacent=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
 const exact=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
 const validPath=p=>Array.isArray(p)&&p[0]===6&&p.length<=9&&p.every((n,i)=>Number.isInteger(n)&&n>=0&&n<9&&p.indexOf(n)===i&&(!i||adjacent(p[i-1],n)));
 const maxFor=id=>id==="roots"?4:3;
 const int=(n,max)=>Math.min(max,Math.max(0,Math.floor(Number(n)||0)));
 function normalize(id,raw){
  const q=chapters[id],x=fresh();if(!q)return x;
  if(!raw||raw.legacy)return {...x,legacy:true,solved:true};
  x.evidence=q.nodes.filter(n=>raw.evidence?.includes?.(n.id)).map(n=>n.id);
  x.values=x.values.map((_,i)=>int(raw.values?.[i],maxFor(id)));
  x.path=validPath(raw.path)?[...raw.path]:[6];x.attempts=int(raw.attempts,9999);x.hints=int(raw.hints,3);
  x.solved=!!raw.solved&&x.evidence.length===3&&exact(id==="heart"?x.path:x.values,q.answer);
  return x;
 }
 const status=shop=>shop.story?.active?.expedition;
 const active=shop=>chapters[shop.story?.active?.id];
 const required=shop=>!!(active(shop)&&shop.story.active.stage==="gather"&&status(shop)&&!status(shop).solved);
 const allowed=(shop,area)=>Mission.active(shop)?Mission.allowed(shop,area):area==="frost"?Mission.done(shop):area==="lake"?Faehre.done(shop):area==="mirror"?!!shop.night?.door:!!areas[area]&&(!areas[area].chapter||shop.story?.done?.includes(areas[area].chapter)||shop.story?.active?.id===areas[area].chapter||!!(shop.night?.active||shop.night?.done?.length));
 function visit(shop,area){if(!allowed(shop,area))return false;let x=Story.state(shop);x.visited??=["clearing"];if(!x.visited.includes(area))x.visited.push(area);return true}
 const at=(shop,id)=>required(shop)&&(nodes[id]||consoles[id])?.chapter===shop.story.active.id;
 function record(shop,id){const x=status(shop);if(!at(shop,id)||!nodes[id]||x.evidence.includes(id))return false;x.evidence.push(id);return true}
 function adjust(shop,id,delta){const n=nodes[id],x=status(shop);if(!n||!at(shop,id)||n.chapter==="heart"||![-1,1].includes(delta))return false;const v=x.values[n.index],max=maxFor(n.chapter),next=n.chapter==="lantern"?(v+delta+4)%4:int(v+delta,max);if(v===next)return false;x.values[n.index]=next;return true}
 function tile(shop,id,i){const x=status(shop);if(id!=="forestGrottoAltar"||!at(shop,id)||!Number.isInteger(i)||i<0||i>8)return false;const p=x.path;if(i===p.at(-2)){p.pop();return true}if(p.includes(i)||!adjacent(p.at(-1),i))return false;p.push(i);return true}
 function reset(shop,id,undo=false){const x=status(shop);if(id!=="forestGrottoAltar"||!at(shop,id)||x.path.length<=1)return false;if(undo)x.path.pop();else x.path=[6];return true}
 function hint(shop,id){const x=status(shop);if(!consoles[id]||!at(shop,id)||x.evidence.length<3||x.hints>=3)return false;x.hints++;return true}
 function solve(shop,id){
  const x=status(shop),q=active(shop);if(!consoles[id]||!at(shop,id)||x.evidence.length!==3)return false;
  x.attempts++;if(!exact(shop.story.active.id==="heart"?x.path:x.values,q.answer))return false;
  x.solved=true;shop.story.active.investigated=Story.active(shop).gather.map(([k])=>k);return true
 }
 const primaryNode=shop=>{const q=active(shop),x=status(shop);return q?.nodes?.find(n=>!x?.evidence.includes(n.id))?.id||q?.console};
 function stationLabel(shop,id){const n=nodes[id],x=status(shop);if(!n||!at(shop,id))return null;if(n.chapter==="lantern")return n.name+" · "+symbols[x.values[n.index]][0];if(n.chapter==="roots")return n.name+" · "+x.values[n.index];return n.name+(x.evidence.includes(id)?" ✓":"")}
 return {areas,chapters,nodes,consoles,symbols,tiles,fresh,normalize,status,active,required,allowed,visit,at,record,adjust,tile,reset,hint,solve,primaryNode,stationLabel,adjacent};
})();


// ----- story.js -----
"use strict";
// One-off, deliberately isolated story goods. They never enter commerce arrays.
const Story=(()=>{
 const nodes={forestBloom:{name:"Mondlichtpilze",icon:"♠"},forestSpring:{name:"Quellwasser",icon:"≋"},forestResin:{name:"Bernsteinharz",icon:"⬢"}};
 const quests=[
  {id:"lantern",day:4,title:"Die erloschene Waldlaterne",recipe:"Laternenlicht",person:"Mira",icon:"☼",letter:"Seit der letzten Nacht ist die Laterne am alten Waldweg erloschen. Ohne sie finden die Sammler nicht sicher heim. Kannst du mir helfen? Ich warte an der Lichtung.",gather:[["forestBloom",2],["forestSpring",1]],raw:0,qty:1,mode:"Fluss",clue:"Das Licht soll wandern, ohne Wellen zu schlagen und ohne einzuschlafen.",duration:6000,reward:{gold:260,rp:30,rep:4,xp:35},ending:"Da ist es wieder, das warme Licht! Heute finden alle sicher nach Hause. Danke, Alchemist."},
  {id:"roots",day:11,title:"Das Schweigen der Wurzeln",recipe:"Wurzelbalsam",person:"Lior",icon:"⚘",letter:"Die alte Esche am Brunnen verliert ihre Blätter, obwohl es noch nicht Herbst ist. Mira erzählte mir von deiner Laterne. Bring mir einen Balsam aus dem Wald; das Rezept liegt diesem Brief bei.",gather:[["forestSpring",2],["forestResin",2]],raw:1,qty:2,mode:"Ruhe",clue:"Die Wurzeln brauchen Stille. Der Sud muss vollkommen zur Ruhe kommen.",duration:8500,reward:{gold:420,rp:35,rep:3,xp:45},ending:"Siehst du die frischen Knospen? Der Baum erinnert sich wieder an den Frühling. Ich werde Mira davon erzählen."},
  {id:"heart",day:19,title:"Das Herz der Lichtung",recipe:"Herz der Lichtung",person:"Selene",icon:"♦",letter:"Du hast den Waldweg erhellt und die Esche gerettet. Doch im alten Brunnen schlummert etwas, das bald erlischt. Wir können das Herz der Lichtung wecken – mit einer letzten, einmaligen Rezeptur.",gather:[["forestBloom",3],["forestSpring",2],["forestResin",3]],raw:2,qty:3,mode:"Impuls",clue:"Ein kurzer, kräftiger Funke muss das Herz erwecken. Gib dem Sud einen Impuls.",duration:10500,reward:{gold:900,rp:70,rep:4,xp:75},ending:"Hörst du den Wald? Das Herz schlägt wieder. Diesen Ort hast du mit deiner Alchemie verändert. Du bist hier immer willkommen."}
 ];
 const paths={
  lantern:{intro:"Die erloschene Laterne trägt eine alte Wegmarke. Untersuche die Lichtung, bevor du den Sud braust.",investigate:{forestBloom:{text:"Auf dem feuchten Stamm liegt eine eingeritzte Mondsichel. Die Pilze darunter leuchten nur im Schatten. Welche solltest du für die Laterne wählen?",options:["Die trockenen Hüte im Sonnenfleck","Die leuchtenden Pilze im Schatten","Das Moos neben dem Stamm"],answer:1,success:"Die leuchtenden Hüte lösen sich unversehrt. In ihrem Licht ist eine kleine Spiegelmarke zu erkennen."},forestSpring:{text:"Neben der Quelle liegt eine alte Spiegelscherbe. Eine Inschrift sagt: Schöpfe dort, wo der Himmel sich ohne Wellen spiegelt.",options:["Am unruhigen Zulauf","Vom schlammigen Rand","Aus dem stillen Becken"],answer:2,success:"Das Wasser füllt die Flasche klar. Auf der Scherbe steht: Erwecke zuerst den Spiegel, dann das Licht."}},ritual:[{node:"forestSpring",label:"Spiegelscherbe ausrichten",text:"Der alte Spiegel muss den schwachen Schein der Laterne auffangen. Richte ihn zum Weg aus."},{node:"forestLantern",label:"Laternenlicht in die Fassung gießen",text:"Der Spiegel leuchtet. Gieße das Sonderelixier in die leere Glasfassung der Laterne."}]},
  roots:{intro:"Unter der Esche sind dunkle Spuren. Lior vermutet, dass der Wasserlauf verstopft ist. Finde heraus, warum die Wurzeln verkümmern.",investigate:{forestSpring:{text:"Im Brunnen sind Wurzeln und Blätter auf einem Stein dargestellt. Die Rinne zur Esche ist trocken, doch daneben ist der Boden feucht. Wo suchst du?",options:["Unter dem losen Stein an der Rinne","Am höchsten Ast","Mitten im trockenen Weg"],answer:0,success:"Unter dem Stein stauen sich alte Blätter. Das erklärt den versiegten Zulauf."},forestResin:{text:"Die Rinde ist rau und an einigen Stellen aufgerissen. Frisches, helles Harz rinnt aus einer kleinen unverletzten Knospe. Was eignet sich zur Heilung?",options:["Die dunkle, brüchige Rinde","Das helle, frische Harz","Der Sand an den Wurzeln"],answer:1,success:"Das Harz duftet nach Frühling. Eine alte Kerbe im Stamm zeigt zur Quelle."}},ritual:[{node:"forestSpring",label:"Verstopfte Rinne freilegen",text:"Entferne die Blätter unter dem Stein. Wasser rinnt wieder zu den Wurzeln."},{node:"forestResin",label:"Wurzelbalsam auftragen",text:"Die Erde ist feucht. Streiche den Balsam behutsam über die verletzte Rinde."}]},
  heart:{intro:"Selene findet drei beschädigte Zeichen. Lies die Spuren der vorherigen Geschichten – nur dann lässt sich die Quelle wieder erwecken.",investigate:{forestBloom:{text:"Auf der Wegmarke am Pilzstamm steht: Was im Dunkeln wächst, bewahrt die Erinnerung. Welches Zeichen gehört hierher?",options:["Flamme","Sonne","Mond"],answer:2,success:"Das Mondzeichen erwacht. Die Pilze bilden einen leisen Lichtkreis."},forestResin:{text:"Die Esche trägt nun kleine Knospen. Auf einem Steinsiegel steht: Was im Boden ruht, trägt den Himmel. Welches Zeichen ist gemeint?",options:["Wurzel","Welle","Stern"],answer:0,success:"Das Wurzelsiegel wird warm. Es erinnert dich an die Rettung der Esche."},forestSpring:{text:"Auf dem Brunnenrand steht: Was niemals greifbar ist, verbindet alle Dinge und findet stets zurück. Welches Zeichen gehört ans Wasser?",options:["Stein","Welle","Blatt"],answer:1,success:"Die Welle zeichnet sich im Wasser ab. Alle drei Zeichen sind nun verstanden."}},ritual:[{node:"forestLantern",label:"Das Lichtzeichen berühren",text:"Beginne mit dem Licht, das du am alten Weg gerettet hast."},{node:"forestResin",label:"Das Wurzelsiegel berühren",text:"Die Esche antwortet mit einem leisen Rascheln. Wende dich zuletzt der Quelle zu."},{node:"forestSpring",label:"Herz der Lichtung in die Quelle geben",text:"Licht und Wurzeln sind verbunden. Übergib der Quelle jetzt das einmalige Sonderelixier."}]}
 };
 quests.forEach(q=>Object.assign(q,paths[q.id]));
 const byId=id=>quests.find(q=>q.id===id),fresh=()=>({done:[],active:null,announced:[],archive:{},visited:["clearing"]});
 function normalize(raw){const x=fresh();x.done=quests.filter(q=>raw?.done?.includes?.(q.id)).map(q=>q.id);x.announced=quests.filter(q=>raw?.announced?.includes?.(q.id)).map(q=>q.id);for(const id of x.done){const archived=raw?.archive?.[id];if(archived){const ep=Expedition.normalize(id,archived);if(ep.solved&&!ep.legacy)x.archive[id]=ep}}x.visited=Object.keys(Expedition.areas).filter(area=>area==="clearing"||raw?.visited?.includes?.(area)||x.done.includes(Expedition.areas[area].chapter));const a=raw?.active,q=byId(a?.id);if(q&&!x.done.includes(q.id)){x.active={id:q.id,stage:["gather","brewing","ready"].includes(a.stage)?a.stage:"gather",found:Object.fromEntries(q.gather.map(([k,n])=>[k,Math.min(n,Math.max(0,Math.floor(Number(a.found?.[k])||0)))])),mode:["Ruhe","Fluss","Impuls"].includes(a.mode)?a.mode:null,hint:!!a.hint,investigated:q.gather.filter(([k])=>a.investigated?.includes?.(k)||Number(a.found?.[k])>0).map(([k])=>k),ritual:Math.min(q.ritual.length,Math.max(0,Number.isInteger(a.ritual)?a.ritual:(["brewing","ready"].includes(a.stage)?q.ritual.length:0))),expedition:Expedition.normalize(q.id,a.expedition)};if(x.active.expedition.solved&&!x.active.expedition.legacy)x.active.investigated=q.gather.map(([k])=>k)}return x}
 const state=shop=>shop.story||(shop.story=fresh());
 const active=shop=>byId(state(shop).active?.id);
 const next=(shop,all=false)=>{const x=state(shop),q=quests.find(q=>!x.done.includes(q.id));return !x.active&&!Mission.active(shop)&&q&&(all||shop.day>=q.day)?q:null};
 const unlocked=(shop,all=false)=>all||shop.day>=quests[0].day||!!active(shop)||state(shop).done.length>0;
 function accept(shop,id,all=false){const q=next(shop,all);if(q?.id!==id)return false;state(shop).active={id,stage:"gather",found:{},mode:null,hint:false,investigated:[],ritual:0,expedition:Expedition.fresh()};return true}
 const needed=(shop,k)=>active(shop)?.gather.find(([id])=>id===k)?.[1]||0;
 const remaining=(shop,k)=>Math.max(0,needed(shop,k)-(state(shop).active?.found[k]||0));
 function collect(shop,k){const a=state(shop).active,n=remaining(shop,k);if(!a||a.stage!=="gather"||!n||Expedition.required(shop)||!a.investigated?.includes(k))return 0;a.found[k]=(a.found[k]||0)+n;return n}
 const gathered=shop=>!!active(shop)&&!Expedition.required(shop)&&active(shop).gather.every(([k])=>remaining(shop,k)===0);
 function choose(shop,mode){const a=state(shop).active;if(!a||a.stage!=="gather"||!["Ruhe","Fluss","Impuls"].includes(mode))return false;a.mode=mode;a.hint=false;return true}
 function begin(shop,materials,id){const a=state(shop).active,q=active(shop);if(!q||q.id!==id||a.stage!=="gather"||!gathered(shop)||materials[q.raw]<q.qty)return false;if(a.mode!==q.mode){a.hint=true;return false}materials[q.raw]-=q.qty;a.stage="brewing";return true}
 function finish(shop,id){const a=state(shop).active;if(a?.id!==id||a.stage!=="brewing")return false;a.stage="ready";return true}
 function inspect(shop,k,choice){const a=state(shop).active,test=active(shop)?.investigate[k];if(!a||a.stage!=="gather"||!test||Expedition.required(shop)||a.investigated.includes(k))return false;if(choice!==test.answer)return false;a.investigated.push(k);return true}
 const nextRitual=shop=>{const a=state(shop).active,q=active(shop);return a?.stage==="ready"?q.ritual[a.ritual||0]||null:null};
 function perform(shop,k){const a=state(shop).active,step=nextRitual(shop);if(!step||step.node!==k)return false;a.ritual=(a.ritual||0)+1;return true}
 function target(shop,k){const a=state(shop).active;return !!(a?.stage==="gather"&&!Expedition.required(shop)&&remaining(shop,k)>0||nextRitual(shop)?.node===k)}
 function deliver(shop,id){const x=state(shop);if(x.active?.id!==id||x.active.stage!=="ready"||nextRitual(shop)||x.done.includes(id))return false;x.done.push(id);x.archive??={};if(x.active.expedition?.solved&&!x.active.expedition.legacy)x.archive[id]=x.active.expedition;x.active=null;return byId(id)}
 return {quests,nodes,byId,fresh,normalize,state,active,next,unlocked,accept,needed,remaining,collect,gathered,choose,begin,finish,deliver,inspect,nextRitual,perform,target};
})();

// Daily harvests are separate from the single-use quest bag and never sold raw.
const Forest=(()=>{
 const nodes={forestBloom:{material:8,chapter:"lantern",daily:4,person:"Mira"},forestResin:{material:9,chapter:"roots",daily:3,person:"Lior"},forestSpring:{material:10,chapter:"heart",daily:3,person:"Selene"}};
 const recipes=[
 {id:40,a:8,b:0,name:"Mondpilzessenz",icon:"♠",mode:"Ruhe",price:18,desc:"Ein sanfter Schimmer aus dem geheilten Wald.",chapter:"lantern",person:"Mira"},
 {id:41,a:8,b:1,name:"Laternennektar",icon:"☼",mode:"Fluss",price:24,desc:"Ein heller Tropfen für den Heimweg.",chapter:"lantern",person:"Mira"},
 {id:42,a:9,b:2,name:"Harzbalsam",icon:"⬢",mode:"Ruhe",price:32,desc:"Goldenes Harz mit wärmender Glut.",chapter:"roots",person:"Lior"},
 {id:43,a:10,b:8,name:"Lichtungselixier",icon:"♨",mode:"Fluss",price:42,desc:"Lebendiges Wasser aus der geretteten Quelle.",chapter:"heart",person:"Selene"}
 ];
 const cap=18,fresh=()=>({day:0,taken:{},regularDay:0});
 function normalize(raw){let x=fresh();x.day=Math.max(0,Math.floor(Number(raw?.day)||0));x.regularDay=Math.max(0,Math.floor(Number(raw?.regularDay)||0));for(const [k,v] of Object.entries(nodes))x.taken[k]=Math.max(0,Math.min(v.daily,Math.floor(Number(raw?.taken?.[k])||0)));return x}
 const state=shop=>shop.forest||(shop.forest=fresh()),stage=shop=>Story.quests.filter(q=>Story.state(shop).done.includes(q.id)).length,art=n=>"assets/forest-state-"+n+".webp";
 // Sichtbarer Stand: sobald das Ritual getan ist, zeigt die Welt die Wirkung sofort.
 const shown=shop=>{const a=Story.state(shop).active;return Math.min(3,stage(shop)+(a?.stage==="ready"&&!Story.nextRitual(shop)?1:0))};
 const nodeFor=i=>Object.keys(nodes).find(k=>nodes[k].material===i),isMaterial=i=>!!nodeFor(i);
 const available=(shop,k)=>!!nodes[k]&&Story.state(shop).done.includes(nodes[k].chapter);
 const left=(shop,k)=>available(shop,k)?Math.max(0,nodes[k].daily-(state(shop).day===shop.day?state(shop).taken[k]||0:0)):0;
 function harvest(shop,materials,k){const n=nodes[k];if(!n||!available(shop,k))return 0;const x=state(shop),q=Math.min(left(shop,k),Math.max(0,cap-(materials[n.material]||0)));if(!q)return 0;if(x.day!==shop.day){x.day=shop.day;x.taken={}}x.taken[k]=(x.taken[k]||0)+q;materials[n.material]=(materials[n.material]||0)+q;return q}
 const recipeUnlocked=(shop,id)=>recipes.some(r=>r.id===id&&Story.state(shop).done.includes(r.chapter));
 return {nodes,recipes,cap,fresh,normalize,state,stage,shown,art,nodeFor,isMaterial,available,left,harvest,recipeUnlocked}
})();


// ----- night.js -----
"use strict";
// Zweiter Handlungsbogen nach den drei Waldgeschichten: "Die lange Nacht".
// Eigene Figuren und Handlung. Entscheidungen werden in shop.night gespeichert.
const Night=(()=>{
 const items={bell:{name:"Die Glocke",icon:"♢"},lamp:{name:"Die Laterne",icon:"☼"},chalk:{name:"Die Kreide",icon:"✎"},mirror:{name:"Der Spiegel",icon:"◇"},key:{name:"Der Schlüssel",icon:"⚿"}};
 const answer=["bell","lamp","chalk","mirror","key"];
 const M_="Mira",Y="Du",V="???";
 const chapters=[
  {id:"loop",title:"Kein Weg zurück",person:"Mira",
   letter:"Komm zur Lichtung. Allein. Ich würde dich nicht fragen, wenn ich jemand anderen hätte. Ich habe nachgesehen. Ich habe niemand anderen.",
   scene:[[M_,"Da bist du ja. Du siehst furchtbar aus."],[Y,"Du hast mich mitten in der Nacht gerufen."],[M_,"Und du bist gekommen. Selbst schuld."],[M_,"Dreh dich um. Siehst du den Weg zum Hof?"],[Y,"… Nein."],[M_,"Gut. Dann werde ich nicht verrückt. Wir nur beide."],{ask:[{say:"„Ich bleibe bei dir, bis es hell ist.“",trust:1,reply:[[M_,"Das ist furchtbar nett. Hör sofort auf damit."],[M_,"… Aber halt dich dran."]]},{say:"„Du schuldest mir eine Nacht Schlaf.“",trust:0,reply:[[M_,"Setz es auf die Liste. Gleich unter das Salz von letztem Winter."]]},{say:"„Warum hast du niemand anderen?“",trust:-1,reply:[[M_,"Nächste Frage."],[Y,"Das war meine einzige."],[M_,"Dann sind wir ja fertig."]]}]}],
   goal:"Der Weg zum Laden führt im Kreis. Suche Miras Lampe am Nebelpfad, die Zeichen im Wurzelarchiv und die Spuren in der Quellgrotte.",
   evidence:{
    nightLamp:{text:"Miras Lampe liegt im Moos. Das Glas ist zerbrochen, der Docht noch warm.",talk:[[Y,"Ist das deine?"],[M_,"Meine hängt an meinem Gürtel."],[Y,"Und die hier?"],[M_,"… Hat denselben Kratzer."],{ask:[{say:"„Wir finden heraus, was das ist. Zusammen.“",trust:1,reply:[[M_,"Zusammen. Du sagst das, als wäre es ein Plan."]]},{say:"„Geh weiter. Nicht hinschauen.“",trust:0,reply:[[M_,"Endlich ein vernünftiger Vorschlag."]]}]}]},
    nightMarks:{text:"Kreidestriche auf der alten Mauer, in Fünferbündeln. Es sind vierundvierzig. Die Kreide ist frisch.",talk:[[M_,"Jemand zählt die Nächte."],[Y,"Vierundvierzig?"],[M_,"Vielleicht zählt er schlecht. Sag mir, dass er schlecht zählt."],{ask:[{say:"„Er zählt bestimmt schlecht.“",trust:0,reply:[[M_,"Du lügst miserabel. Trotzdem danke."]]},{say:"„Ich weiß es nicht. Aber ich zähle mit.“",trust:1,reply:[[M_,"…"],[M_,"Fünfundvierzig machen wir nicht voll. Abgemacht?"]]}]}]},
    nightSteps:{text:"Nasse Fußspuren führen aus der Quelle heraus. Zwei Paar. Sie passen genau zu euren Schuhen.",talk:[[M_,"Und? Was steht da?"],[Y,"Gib mir einen Moment."],[M_,"Du machst dieses Gesicht. Ich hasse dieses Gesicht."]]}},
   decide:{at:"nightSteps",prompt:"Mira hat die Spuren noch nicht gesehen.",options:[
    {id:"honest",label:"„Das sind unsere. Wir waren schon hier.“",info:"Die Wahrheit. Mira wird Angst haben, aber sie weiß Bescheid.",cost:{},scene:[[Y,"Das sind unsere Spuren. Wir waren schon einmal hier."],[M_,"…"],[M_,"Danke."],[Y,"Wofür?"],[M_,"Dass du mich nicht anlügst. Fang nicht damit an. Egal, was noch kommt."]]},
    {id:"hide",label:"„Nur Tierspuren. Weiter.“",info:"Du ersparst ihr den Schreck. Vielleicht merkt sie es.",cost:{},scene:[[Y,"Nur ein Tier. Lass uns weitergehen."],[M_,"Ein Tier mit Schnürsenkeln."],[Y,"…"],[M_,"Schon gut. Behalt deine Geheimnisse. Ich behalte meine."]]}]}},
  {id:"voice",title:"Die zweite Stimme",person:"Mira",
   letter:"Ich habe dich heute Nacht rufen hören. Du standest neben mir und hattest den Mund zu. Komm wieder. Bitte. Das Bitte streichst du danach.",
   scene:[[M_,"Regel eins: Wir trennen uns nicht."],[Y,"Einverstanden."],[M_,"Regel zwei: Wenn ich dich rufe und du mich nicht siehst, antwortest du nicht."],[V,"(von weit hinten, mit Miras Stimme) Regel drei: Glaub ihr nicht."],[M_,"… Das war ich nicht."],{ask:[{say:"„Gib mir deine Hand. Dann weiß ich, wo du bist.“",trust:1,reply:[[M_,"Du hast kalte Finger."],[M_,"Nicht loslassen. Das ist keine Bitte. Gut, doch."]]},{say:"„Woher weiß ich, dass du Regel eins nicht selbst gebrochen hast?“",trust:-1,reply:[[M_,"Gar nicht."],[M_,"Schön, dass wir darüber gesprochen haben."]]}]}],
   goal:"Finde heraus, was der Wald nachspricht. Hinter dem Wasser der Grotte soll es eine Tür geben. Ordne danach im Steinkreis die Nacht so, wie sie wirklich geschah.",
   evidence:{
    nightLamp:{text:"In den Lampenfuß ist geritzt: „Zuerst läutet es. Ganz zuletzt wird aufgeschlossen.“",talk:[[M_,"Ich habe keine Glocke gehört."],[V,"(leise) Doch."]]},
    nightHandle:{item:"Türgriff aus Messing",text:"Zwischen den Kreidestrichen hängt ein Türgriff aus Messing. Es ist der Griff deiner Ladentür.",talk:[[Y,"Der gehört an meine Tür."],[M_,"Ist deine Tür noch da, wenn du nachher heimkommst?"],[Y,"Ich habe abgeschlossen."],[M_,"Das war nicht die Frage."]]},
    nightDoor:{needs:"nightHandle",text:"Der Griff passt in die nasse Tür. Hinter dem Wasser liegt ein Raum. Er riecht nach deinem Laden, nur kalt.",talk:[[M_,"Nein."],[Y,"Du weißt nicht einmal, was drin ist."],[M_,"Ich sehe einen Tresen. Ich sehe deinen Tresen. Seitenverkehrt."],[M_,"… Du gehst zuerst."]]},
    nightBox:{text:"Eine Spieluhr auf dem verkehrten Tresen. Im Deckel: „Die Kreide kam genau in der Mitte.“",talk:[[M_,"Mach sie zu."],[Y,"Kennst du das Lied?"],[M_,"Meine Mutter hat es gesungen. Niemand hier kennt das."],{ask:[{say:"„Erzähl mir von ihr.“",trust:1,reply:[[M_,"Sie ging Holz holen. Neun Winter her."],[M_,"Mach trotzdem zu."]]},{say:"Die Spieluhr wortlos schließen.",trust:0,reply:[[M_,"Danke."]]}]}]},
    nightDiary:{text:"Dein Laborbuch, in deiner Schrift. Die letzte Seite, datiert auf morgen: „Erst Licht, später Spiegel.“",talk:[[Y,"Das habe ich nicht geschrieben."],[M_,"Noch nicht."],[M_,"Steht da auch, ob wir es schaffen?"],[Y,"Die nächste Seite ist herausgerissen."],[M_,"Natürlich ist sie das."]]}},
   decide:{at:"nightCircle",prompt:"Die Nacht liegt in der richtigen Reihenfolge. Nur der Schlüssel fehlt noch. Aus dem Wasser streckt sich eine Hand, die wie Miras aussieht.",options:[
    {id:"keep",label:"Den Schlüssel behalten",info:"10 Mondmoos für eine Fackel, die die Hand vertreibt.",cost:{0:10},scene:[[Y,"Nein."],[V,"(mit deiner Stimme) Du hast doch schon einmal Ja gesagt."],[M_,"Hör nicht hin. Sieh mich an. Die mit den Augenringen. Das bin ich."]]},
    {id:"give",label:"Der Hand den Schlüssel geben",info:"Sie verspricht den Weg. Am Rand liegen 300 Gold.",cost:{},gold:300,scene:[[V,"Braver Gast."],[M_,"Was hast du getan?"],[Y,"Sie zeigt uns den Weg."],[M_,"Wem? „Sie“ sieht aus wie ich. Merk dir das."]]}]}},
  {id:"dawn",title:"Vor dem Morgen",person:"Mira",
   letter:"Es wird nicht hell. Ich sitze im Kreis und warte. Wenn jemand anderes an meiner Stelle sitzt, wirst du es merken. Hoffe ich.",
   scene:[[M_,"Du bist spät. Oder früh. Hier weiß man das nicht."],[V,"Du bist spät. Oder früh."],[M_,"Zwei von uns. Na wunderbar."],[V,"Nur eine von uns geht mit dir hinaus. Such aus."]],
   goal:"Geh zum Steinkreis in der Quellgrotte. Zwei warten dort.",
   evidence:{nightCircle:{text:"Zwei Miras sitzen Rücken an Rücken. Eine lächelt geduldig. Die andere verdreht die Augen.",talk:[[V,"Bleib doch. Hier wird niemand alt, und niemand geht fort."],[M_,"Klingt grauenhaft. Du stirbst hier vor Langeweile, und ich muss zusehen."]]}},
   decide:{at:"nightCircle",prompt:"Wessen Hand nimmst du?",options:[
    {id:"together",label:"Die, die die Augen verdreht – und gemeinsam aufschließen",info:"Nur möglich, wenn du ehrlich warst und den Schlüssel behalten hast.",cost:{},gold:900,rep:12,requires:{loop:"honest",voice:"keep"},scene:[[Y,"Du hast gesagt, ich soll nicht anfangen zu lügen."],[M_,"Hab ich."],[Y,"Ich habe nicht angefangen."],[M_,"Dann dreh den verdammten Schlüssel um, bevor ich rührselig werde."]]},
    {id:"alone",label:"Allein gehen",info:"Du findest hinaus. 400 Gold, die du in deiner Tasche findest, ohne zu wissen woher.",cost:{},gold:400,scene:[[Y,"Ich kann euch nicht unterscheiden."],[M_,"…"],[M_,"Dann geh. Ernsthaft. Einer muss den Laden aufmachen."],[V,"Sie wird hier sein. Wir beide."]]},
    {id:"stay",label:"Die geduldige Hand nehmen",info:"Der Wald wird freundlich. Sehr freundlich.",cost:{},scene:[[V,"Gute Wahl."],[V,"Morgen rufst du mich wieder. Und gestern auch."],[Y,"… Mira? Warum verdrehst du nicht die Augen?"],[V,"Warum sollte ich?"]]}]}}
 ];
 const endings={together:{title:"Morgengrauen",text:"Der Weg liegt da, als wäre er nie weg gewesen. Mira stellt dir manchmal etwas an die Grotte und behauptet, es sei Abfall.",gift:40},alone:{title:"Ein Paar Schuhe",text:"Du öffnest morgens den Laden. Vor der Tür stehen nasse Fußspuren. Nur ein Paar. Sie führen wieder fort.",gift:0},stay:{title:"Die fünfundvierzigste Nacht",text:"Alles ist schön und niemand widerspricht dir. An der Mauer kommt ein Kreidestrich dazu.",gift:60}};
 const stations={nightLamp:{area:"mist",name:"Zerbrochene Lampe",icon:"☗"},nightMarks:{area:"ruins",name:"Kreidestriche",icon:"✎"},nightSteps:{area:"grotto",name:"Nasse Spuren",icon:"∴"},nightHandle:{area:"ruins",name:"Etwas Glänzendes",icon:"⚿"},nightDoor:{area:"grotto",name:"Tür im Wasser",icon:"▯"},nightDiary:{area:"mirror",name:"Laborbuch",icon:"❏"},nightBox:{area:"mirror",name:"Spieluhr",icon:"♪"},nightCircle:{area:"grotto",name:"Steinkreis",icon:"◎"}};
 const fresh=()=>({done:[],active:null,trust:0,asked:[],door:false,choices:{},doneDay:0,giftDay:0,announced:0});
 function normalize(raw){
  const x=fresh();x.trust=Math.max(-9,Math.min(9,Math.floor(Number(raw?.trust)||0)));x.asked=Array.isArray(raw?.asked)?raw.asked.filter(k=>typeof k==="string").slice(0,40):[];x.door=!!raw?.door;
  for(const [i,q] of chapters.entries()){const c=raw?.choices?.[q.id];if(raw?.done?.[i]===q.id&&q.decide.options.some(o=>o.id===c)){x.done.push(q.id);x.choices[q.id]=c}else break}
  x.doneDay=Math.max(0,Math.floor(Number(raw?.doneDay)||0));x.giftDay=Math.max(0,Math.floor(Number(raw?.giftDay)||0));x.announced=Math.max(0,Math.floor(Number(raw?.announced)||0));
  const a=raw?.active,q=chapters[x.done.length];
  if(q&&a?.id===q.id)x.active={id:q.id,found:Object.keys(q.evidence).filter(k=>a.found?.includes?.(k)),order:Array.isArray(a.order)?a.order.filter((v,i,l)=>items[v]&&l.indexOf(v)===i).slice(0,5):[],solved:!!a.solved,attempts:Math.max(0,Math.floor(Number(a.attempts)||0)),correct:Math.max(0,Math.min(5,Math.floor(Number(a.correct)||0)))};
  return x;
 }
 const state=shop=>shop.night||(shop.night=fresh());
 const current=shop=>chapters[state(shop).done.length]||null;
 const active=shop=>state(shop).active?current(shop):null;
 const started=shop=>!!(state(shop).active||state(shop).done.length);
 const unlockDay=shop=>state(shop).done.length?state(shop).doneDay+2:22;
 const offer=(shop,all=false)=>{const q=current(shop),x=state(shop);if(!q||x.active||Mission.active(shop))return null;if(all)return q;return shop.story?.done?.includes("heart")&&shop.day>=unlockDay(shop)?q:null};
 function accept(shop,id,all=false){const q=offer(shop,all);if(q?.id!==id)return false;state(shop).active={id,found:[],order:[],solved:false,attempts:0,correct:0};return true}
 const needs=(shop,k)=>{const q=active(shop);return !!(q&&q.evidence[k]&&!state(shop).active.found.includes(k))};
 const blocked=(shop,k)=>{const n=active(shop)?.evidence[k]?.needs;return !!n&&!state(shop).active.found.includes(n)};
 const mirrorOpen=shop=>!!shop.night?.door;
 const carried=shop=>{const q=active(shop);return q?state(shop).active.found.filter(k=>q.evidence[k].item).map(k=>q.evidence[k].item):[]};
 function answer_(shop,key,trust){const x=state(shop);if(x.asked.includes(key))return false;x.asked.push(key);x.trust=Math.max(-9,Math.min(9,x.trust+trust));return true}
 function examine(shop,k){if(!needs(shop,k)||blocked(shop,k))return false;state(shop).active.found.push(k);if(k==="nightDoor")state(shop).door=true;return true}
 const allFound=shop=>{const q=active(shop);return !!q&&Object.keys(q.evidence).every(k=>state(shop).active.found.includes(k))};
 const needsCircle=shop=>active(shop)?.id==="voice"&&!state(shop).active.solved;
 function place(shop,item){const a=state(shop).active;if(!needsCircle(shop)||!allFound(shop)||!items[item]||a.order.includes(item)||a.order.length>=5)return false;a.order.push(item);if(a.order.length===5){a.attempts++;a.correct=a.order.filter((v,i)=>v===answer[i]).length;if(a.correct===5)a.solved=true}return true}
 function clearCircle(shop){const a=state(shop).active;if(!needsCircle(shop)||!a.order.length)return false;a.order=[];return true}
 const ready=shop=>allFound(shop)&&!needsCircle(shop);
 const option=(shop,id)=>active(shop)?.decide.options.find(o=>o.id===id);
 const meets=(shop,o)=>!o.requires||Object.entries(o.requires).every(([k,v])=>state(shop).choices[k]===v);
 const affordable=(o,materials)=>Object.entries(o.cost).every(([i,n])=>(materials[i]||0)>=n);
 function decide(shop,materials,id){
  const o=option(shop,id),x=state(shop),q=active(shop);if(!o||!ready(shop)||!meets(shop,o)||!affordable(o,materials))return null;
  for(const [i,n] of Object.entries(o.cost))materials[i]-=n;
  x.choices[q.id]=o.id;x.done.push(q.id);x.active=null;x.doneDay=shop.day;echo(x.choices.dawn!=="alone");return o;
 }
 const ending=shop=>state(shop).done.length===3?endings[state(shop).choices.dawn]:null;
 const giftLeft=shop=>{const e=ending(shop);return e?.gift&&state(shop).giftDay!==shop.day?e.gift+(state(shop).trust>=3?20:0):0};
 function takeGift(shop){const n=giftLeft(shop);if(n)state(shop).giftDay=shop.day;return n}
 // Welche Orte sind gerade sichtbar?
 function visible(shop,id){
  if(!stations[id]||!started(shop))return false;
  const q=active(shop);
  if(id==="nightCircle")return true;
  if(id==="nightDoor"&&mirrorOpen(shop))return true;
  return !!(q&&(q.evidence[id]||q.decide.at===id));
 }
 const marked=(shop,id)=>needs(shop,id)&&!blocked(shop,id)||ready(shop)&&active(shop).decide.at===id||needsCircle(shop)&&allFound(shop)&&id==="nightCircle";
 function label(shop,id){return stations[id]?(marked(shop,id)?"! ":"")+stations[id].name:null}
 // Nächstes Ziel für den Wegweiser-Knopf
 const nextStation=shop=>{const q=active(shop);if(!q)return null;return Object.keys(q.evidence).find(k=>needs(shop,k)&&!blocked(shop,k))||(needsCircle(shop)?"nightCircle":q.decide.at)};

 // ---------- Zeichnung in der Spielwelt ----------
 function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color+"aa");g.addColorStop(1,color+"00");c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function prop(c,id,t){
  if(id==="nightHandle"){glow(c,548,634,48,"#ffd87a");Puzzles.place(c,"tuergriff",550,662,44)}
  if(id==="nightDoor"){const x=1275,y=352;glow(c,x,y-70,96,"#7fd8ff");Puzzles.place(c,"wassertuer",x,y,138);c.save();c.lineWidth=2;c.strokeStyle="#bfefff66";for(let i=0;i<8;i++){const o=(t/6+i*41)%96;c.beginPath();c.moveTo(x-34+i*9.5,y-104+o);c.lineTo(x-34+i*9.5,y-92+o);c.stroke()}c.restore()}
  if(id==="nightDiary"){glow(c,1080,720,55,"#e8dcb0");Puzzles.place(c,"laborbuch",1080,750,44)}
  if(id==="nightLamp"){glow(c,450,708,55,"#ffb866");Puzzles.place(c,"lampe-zerbrochen",450,750,66)}
  if(id==="nightSteps")Puzzles.place(c,"nasse-spuren",824,723,238); // zwei Paar nasse Schuhabdrücke
  if(id==="nightBox"){const x=505,y=700;glow(c,x,y-14,60,"#b9a0ff");Puzzles.place(c,"spieluhr",x,y+13,66);c.fillStyle="#efe6c8";c.font="24px AlchText,sans-serif";c.textAlign="center";c.fillText("♪",x+Math.sin(t/500)*12,y-58-((t/40)%26))}
 }
 function circle(c,shop,t){
  const x=560,y=690,a=state(shop).active;
const ring=[...Array(10).keys()].map(i=>[x+Math.cos(i*Math.PI/5)*165,y+Math.sin(i*Math.PI/5)*80,i]).sort((p,q)=>p[1]-q[1]);for(const [px,py,i] of ring)Puzzles.stone(c,px,py+8,66+(i*7)%20,["☾","✦","◈","≋","☼"][i%5],false,t);
  for(let i=0;i<5;i++){const w=-Math.PI/2+i*Math.PI*2/5,item=a?.order?.[i];if(!item)continue;c.font="bold 36px AlchText,sans-serif";c.textAlign="center";c.strokeStyle="#140f16";c.lineWidth=5;c.fillStyle="#fff1c9";const ix=x+Math.cos(w)*100,iy=y+Math.sin(w)*46+12;c.strokeText(items[item].icon,ix,iy);c.fillText(items[item].icon,ix,iy)}
 }
 function shade(c,x,y,t,patient){
  // die zweite Mira: eine ruhige Silhouette über dem Wasser
  glow(c,x,y-60,120,patient?"#6b4aa8":"#d8a35a");Puzzles.place(c,"schatten-mira",x,y+4,146+Math.sin(t/700)*1.5,Math.sin(t/1300)*.012);
 }
 let veil=null;
 function darkness(c,t,lights,depth){
  if(typeof document.createElement!=="function")return;
  if(!veil){veil=document.createElement("canvas");if(!veil?.getContext)return;veil.width=1536;veil.height=1024}
  const d=veil.getContext("2d");if(!d)return;d.globalCompositeOperation="source-over";d.clearRect(0,0,1536,1024);d.fillStyle="rgba(5,4,16,"+depth+")";d.fillRect(0,0,1536,1024);d.globalCompositeOperation="destination-out";
  for(const [x,y,r] of lights){const rr=r+Math.sin(t/190+x)*4,g=d.createRadialGradient(x,y,rr*.25,x,y,rr);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");d.fillStyle=g;d.beginPath();d.arc(x,y,rr,0,Math.PI*2);d.fill()}
  c.drawImage?.(veil,0,0);
 }
 function eyes(c,t){for(const [i,x,y] of [[0,190,330],[1,1345,290],[2,1380,720],[3,170,760]]){if(Math.sin(t/1700+i*1.9)<.55)continue;c.fillStyle="#f3eccb";for(const s of [-9,9]){c.beginPath();c.ellipse(x+s,y,4,2.5,0,0,Math.PI*2);c.fill()}}}
 // ---------- Mira als Begleiterin ----------
 let buddy=null,buddyArea="",after=null;
 const echo=on=>{after=on?{t:0}:null};
 // Dunkel ist es im Kapitel und noch eine Weile danach, bis du den Wald verlässt.
 // Nur im ersten Kapitel ist der Weg zum Hof versperrt. Es kostet nichts und braucht nichts aus dem Laden.
 const lost=shop=>active(shop)?.id==="loop";
 let circles=0;
 const circleLine=()=>["Hier waren wir gerade. Derselbe Baum. Er tut nur so, als wäre er ein anderer.","Wieder die Lichtung. Lass uns am Nebelpfad nachsehen.","Der Weg will uns nicht. Ich nehme das persönlich."][circles++%3];
 const dark=shop=>!!active(shop)||!!after;
 function actors(shop,area,player,dt){
  const q=shop.night&&active(shop);
  if(!q&&!after){buddy=null;return []}
  if(q?.id==="dawn")return area==="grotto"?[{x:455,y:668,dir:"south",moving:false,name:"Mira"},{x:668,y:668,dir:"south",moving:false,name:"Mira"}]:[];
  const goal={x:player.x+(player.x>768?-78:78),y:player.y+14};
  if(!buddy||buddyArea!==area){buddy={...goal,dir:"south",moving:false,name:"Mira"};buddyArea=area}
  const dx=goal.x-buddy.x,dy=goal.y-buddy.y,d=Math.hypot(dx,dy),step=Math.min(d,Math.max(0,(dt||16))*.34);if(d>420){Object.assign(buddy,goal)}
  buddy.moving=d>14;if(buddy.moving){buddy.x+=dx/d*step;buddy.y+=dy/d*step;buddy.dir=dx<0?"west":"east"}else buddy.dir=player.x<buddy.x?"west":"east";
  return [buddy];
 }
 const banter={
  loop:["Wenn wir sterben, sage ich, es war deine Idee.","Langsamer. Ich habe kurze Beine und lange Beschwerden.","Du summst. Hör auf zu summen.","Bleib da, wo ich dich sehen kann."],
  voice:["Frag mich was, das nur ich weiß. Später. Ich weiß gerade nichts.","Hast du das gehört? Sag nein.","Wenn ich plötzlich nett werde, lauf.","Ich traue dem Wald nicht. Dir nur knapp mehr."]
 };
 function bubble(c,t,shop,player){
  const q=active(shop),v=state(shop).trust,lines=banter[q?.id]&&(v>=2?["Du bist noch da. Gut.","Wenn wir rauskommen, koche ich. Einmal.",...banter[q.id]]:v<0?["Geh ruhig vor. Ich behalte dich im Auge.",...banter[q.id]]:banter[q.id]);if(!lines||!buddy||(t%13000)>4800)return;
  const text=lines[Math.floor(t/13000)%lines.length];c.font="19px AlchTitel,serif";c.textAlign="center";
  const words=text.split(" "),rows=[""];for(const w of words){const r=rows.length-1;if((rows[r]+" "+w).length>30&&rows[r])rows.push(w);else rows[r]=rows[r]?rows[r]+" "+w:w}
  const width=Math.max(...rows.map(r=>c.measureText(r).width))+26,side=buddy.x<(player?.x??768)?-1:1,x=Math.max(width/2+8,Math.min(1528-width/2,buddy.x+side*(width/2-34))),y=buddy.y-135-rows.length*23;
  c.fillStyle="#12101ff0";c.strokeStyle="#8f85d0";c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(x-width/2,y,width,rows.length*23+14,10):c.rect(x-width/2,y,width,rows.length*23+14);c.fill();c.stroke();
  c.fillStyle="#eeeaf8";rows.forEach((r,i)=>c.fillText(r,x,y+24+i*23));
 }
 // Gegenstände am Boden: vor den Figuren zeichnen
// Der Laden hinter der Tür: gleich eingerichtet, aber bewohnt von etwas anderem.
 function otherShop(c,t){
  c.save();
  // Im Kessel liegt kein Sud, sondern ein Nachthimmel.
  const kx=776,ky=172;c.fillStyle="#070b1c";c.beginPath();c.ellipse(kx,ky,56,19,0,0,Math.PI*2);c.fill();
  for(let i=0;i<16;i++){const a=i*2.4+t/9000,r=(i%5+1)/5.6;c.fillStyle="rgba(225,232,255,"+(.45+.5*Math.sin(t/500+i*1.7))+")";c.fillRect(kx+Math.cos(a)*52*r,ky+Math.sin(a)*16*r,2.5,2.5)}
  // Drei Kunden stehen still und warten. Keiner atmet.
  for(const [x,y,h] of [[1190,640,1],[1290,690,1.06],[1195,775,.94]]){c.save();c.translate(x,y);c.scale(h,h);c.fillStyle="#0006";c.beginPath();c.ellipse(0,2,30,8,0,0,Math.PI*2);c.fill();Puzzles.place(c,"stiller-kunde",0,4,118);c.restore()}
  const tag=(x,y,text)=>{c.font="600 20px AlchText,sans-serif";c.textAlign="center";const w=c.measureText(text).width+22;c.fillStyle="#1b1830e8";c.fillRect(x-w/2,y-20,w,29);c.strokeStyle="#7f78b8";c.lineWidth=1.5;c.strokeRect(x-w/2,y-20,w,29);c.save();c.translate(x,0);c.scale(-1,1);c.fillStyle="#cfc8f0";c.fillText(text,0,y+1);c.restore()};
  tag(1190,505,"Lebenslicht ×44");
  // Nasse Abdrücke führen von der Tür zur Theke. Zurück führt keiner.
  c.fillStyle="#0a0f1c88";for(let i=0;i<9;i++){c.beginPath();c.ellipse(760+(i%2?13:-13),905-i*34,7,12,0,0,Math.PI*2);c.fill()}
  // Ein Name am Türrahmen, spiegelverkehrt.
  c.save();c.translate(632,905);c.scale(-1,1);c.rotate(-.06);c.fillStyle="#d8d2f2";c.font="italic 600 18px AlchTitel,serif";c.textAlign="center";c.fillText("Mira",0,0);c.restore();
  c.restore();
 }
 function ground(c,t,shop,area){
  if(area==="mirror")otherShop(c,t);
  if(!shop.night||!started(shop))return;
  if(area==="ruins"){Puzzles.wall(c,450,712);Puzzles.chalk(c,450,712,ending(shop)&&state(shop).choices.dawn==="stay"?45:44)}
  for(const id of Object.keys(stations))if(id!=="nightCircle"&&stations[id].area===area&&visible(shop,id))prop(c,id,t);
  if(area==="grotto")circle(c,shop,t);
 }
 function draw(c,t,shop,area,player){
  if(!shop.night||!started(shop))return;
  const x=state(shop),q=active(shop),end=x.done.length===3?x.choices.dawn:null;
  c.save();
  if(area==="grotto"){if(q?.id==="dawn"){glow(c,455,610,110,"#6b4aa8");glow(c,668,610,110,"#6b4aa8")}else if(q?.id==="voice"&&ready(shop))shade(c,768,330,t,true)}
  if(!q&&after){// Das Ende klingt nach: Es wird langsam heller, erst draußen ist wieder Tag.
   const busy=document.getElementById?.("nightCinema")?.hidden===false;if(busy||!after.t)after.t=t;
   const lights=[[player?.x??768,(player?.y??700)-50,300]];if(buddy)lights.push([buddy.x,buddy.y-50,170]);
   darkness(c,t,lights,.8-.42*Math.min(1,(t-after.t)/26000));
  }
  if(q){
   const lights=[[player?.x??768,(player?.y??700)-50,285]];
   for(const id of Object.keys(stations))if(stations[id].area===area&&visible(shop,id)&&marked(shop,id)){const p=positions[id];lights.push([p[0],p[1],170])}
   if(q?.id==="dawn"&&area==="grotto")lights.push([455,615,140],[668,615,140]);
   if(buddy)lights.push([buddy.x,buddy.y-50,150]);
   if(area==="mirror"){lights[0][2]=420;lights.push([768,480,460])}darkness(c,t,lights,area==="mirror"?.5:.8);eyes(c,t);bubble(c,t,shop,player);
  }
  if(end==="stay"){c.fillStyle="#6a3fb02e";c.fillRect(0,0,1536,1024)}
  if(end==="alone"){c.fillStyle="#50607058";c.fillRect(0,0,1536,1024)}
  if(end==="together"){c.fillStyle="#ffc86a1c";c.fillRect(0,0,1536,1024)}
  c.restore();
 }
 const positions={nightHandle:[545,690],nightDoor:[1275,290],nightDiary:[1080,720],nightLamp:[450,700],nightMarks:[450,650],nightSteps:[800,610],nightBox:[505,690],nightCircle:[560,670]};
 return {lost,circleLine,darkness,items,answer,chapters,endings,stations,fresh,normalize,state,current,active,started,unlockDay,offer,accept,needs,examine,allFound,blocked,mirrorOpen,carried,answer_,actors,ground,needsCircle,place,clearCircle,ready,option,meets,affordable,decide,ending,giftLeft,takeGift,visible,marked,label,nextStation,draw,echo,dark};
})();


// ----- mission.js -----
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


// ----- case.js -----
"use strict";
// Spurensuche: Fundstücke, Gespräche und Orte ergeben zusammen eine Antwort.
// Reine Regeln und Texte. Anzeige und Orte in der Welt: case-ui.js.
const CASES={
 glaeser:{title:"Vier Gläser",person:"Ruben",icon:"♢",day:8,
  question:"Wer trug welches Glas, und wohin ging der Weg?",
  rows:[["hedda","Hedda"],["osric","Osric"],["juna","Juna"],["veit","V…"]],
  cols:[
   {id:"glass",label:"Glas",options:[["red","Roter Satz"],["white","Weiße Krusten"],["blue","Blauer Rand"],["full","Noch voll"]]},
   {id:"place",label:"Ort",options:[["mist","Nebelpfad"],["river","Am Fluss"],["bell","Dorfglocke"],["shop","Laden"]]}],
  answer:{hedda:{glass:"red",place:"mist"},osric:{glass:"white",place:"river"},juna:{glass:"blue",place:"bell"},veit:{glass:"full",place:"shop"}},
  clues:{
   diele:{name:"Die dritte Diele",where:"Im Laden",hint:"Im Laden knarrt eine Diele nicht mehr.",note:"Vier Gläser im Tuch: eines mit rotem Satz, eines mit weißen Krusten, eines mit blauem Rand, eines noch voll. Auf dem Zettel steht: „Wer in die Kälte geht, trinkt warm. Wer laufen muss, trinkt kühl. Wer steuert, braucht klare Augen. Wer bleibt, braucht nichts.“"},
   tafel:{name:"Die Gedenktafel",where:"Auf dem Dorfplatz",hint:"Im Dorf steht die Nacht in Stein.",note:"„Drei haben geholfen: Hedda, Osric, Juna. Einer lief davon.“ Der vierte Name ist weggemeißelt. Nur ein V ist noch zu ahnen."},
   nahla:{name:"Nahla erinnert sich",where:"Am Dorfmarkt",hint:"Nahlas Familie wohnt schon lange am Platz.",note:"An der Dorfglocke stand ein Mädchen. Sie war den ganzen Weg vom Laden gerannt und keuchte wie ein Blasebalg."},
   bran:{name:"Brans Werkbank",where:"Beim Baumeister",hint:"Bran wirft nichts weg, was einmal nützlich war.",note:"Osrics halbes Ruder hängt bei Bran. Osric fuhr in jener Nacht viermal, im Dunkeln, ohne einen Stein zu treffen."},
   laterne:{name:"Scheibe im Moos",where:"Auf dem Nebelpfad",hint:"Auf dem Nebelpfad hat jemand lange gewartet.",note:"Im Ruß einer Laternenscheibe: „H. war hier. Finger taub. Licht brennt. Sie kommen.“"},
   brief:{name:"Ein Brief von J.",where:"Im Briefkasten",hint:"Wer viel fragt, bekommt irgendwann Post.",after:4,note:"J. schreibt: Als sie losrannte, stand Veit noch am Kessel. „Wenn der ausgeht, haben die im Boot nichts Warmes.“ Später stand das Wasser bis zur Theke, und er war fort."},
   hand:{name:"Rubens Hand",where:"Im Laden",hint:"Sieh dir an, wer die Frage stellt.",needs:"brief",note:"Über Rubens Handfläche läuft eine alte Narbe. Sie ist so rund wie ein Kesselrand."}},
  reward:{gold:120,rp:30,rep:6}},
 kerze:{title:"Die Kerze vor der Tür",person:"Noor",icon:"☼",day:14,after:"glaeser",
  question:"Drei Leute waren nachts an deiner Tür. Wer war wann da, und was blieb zurück?",
  rows:[["yara","Yara"],["tarek","Tarek"],["noor","Noor"]],
  cols:[
   {id:"time",label:"Zeit",options:[["midnight","Um Mitternacht"],["cock","Vor dem ersten Hahn"],["dawn","Im Morgengrauen"]]},
   {id:"trace",label:"Spur",options:[["flour","Mehl"],["mud","Schlamm"],["wax","Wachs"]]}],
  answer:{yara:{time:"cock",trace:"flour"},tarek:{time:"dawn",trace:"mud"},noor:{time:"midnight",trace:"wax"}},
  clues:{
   stummel:{name:"Der Kerzenstummel",where:"Im Hof, vor der Ladentür",hint:"Sieh nach, was auf der Schwelle steht.",note:"Auf der Schwelle: ein Tropfen Wachs, etwas Mehl und getrockneter Schlamm. So eine Kerze brennt sechs Stunden. Beim Öffnen war sie gerade ausgegangen."},
   nahla:{name:"Nahla steht früh auf",where:"Am Dorfmarkt",hint:"Wer Markt macht, sieht, wer vor ihm wach ist.",note:"Vor dem ersten Hahn ist nur Yara unterwegs. Ihr Korb staubt wie ein Wintertag."},
   bran:{name:"Bran und die Pfütze",where:"Beim Baumeister",hint:"Bran ärgert sich jeden Morgen über dieselbe Sache.",note:"Im Morgengrauen läuft Tarek am Bauhof vorbei. Immer durch die Pfütze."},
   lior:{name:"Lior schläft schlecht",where:"Auf dem Dorfplatz",hint:"Wer nicht schlafen kann, hört die Stunden.",note:"Um Mitternacht ruft Noor die Stunde aus. Vor deinem Laden wird sie leise."}},
  reward:{gold:90,rp:25,rep:4}}
};
const Case=(()=>{
 const IDS=Object.keys(CASES),int=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({open:"",clues:[],rows:{},locked:[],help:0,done:{},visit:null,day:0});
 const choices={glaeser:["tell","keep"],kerze:["light","walk"]};
 function normalize(raw){
  const c=fresh();if(!raw||typeof raw!=="object")return c;
  if(raw.done&&typeof raw.done==="object")for(const id of IDS)if(choices[id].includes(raw.done[id]))c.done[id]=raw.done[id];
  if(IDS.includes(raw.open)&&!c.done[raw.open]){c.open=raw.open;const q=CASES[c.open];
   c.clues=[...new Set(Array.isArray(raw.clues)?raw.clues:[])].filter(k=>Object.hasOwn(q.clues,k));
   for(const [r] of q.rows){const v=raw.rows?.[r],row={};for(const col of q.cols)if(col.options.some(o=>o[0]===v?.[col.id]))row[col.id]=v[col.id];c.rows[r]=row}
   c.locked=[...new Set(Array.isArray(raw.locked)?raw.locked:[])].filter(r=>q.answer[r]&&right(q,c.rows,r));
   c.help=Math.min(9,int(raw.help))}
  const v=raw.visit;if(v&&IDS.includes(v.id)&&c.done[v.id])c.visit={id:v.id,day:int(v.day)};
  c.day=int(raw.day);return c;
 }
 const state=shop=>shop.cases??=fresh();
 const active=shop=>CASES[state(shop).open]||null;
 const right=(q,rows,r)=>q.cols.every(c=>rows[r]?.[c.id]===q.answer[r][c.id]);
 // Der nächste Fall. Er wartet geduldig und drängt sich nie in eine andere Geschichte.
 function offer(shop,extra=()=>true){
  const c=state(shop);if(c.open||c.visit||Mission.active(shop)||Night.active(shop)||!shop.story?.done?.includes("lantern"))return null;
  const id=IDS.find(k=>!c.done[k]);if(!id)return null;const q=CASES[id];
  return shop.day>=q.day&&(!q.after||c.done[q.after])&&shop.day>=(c.day||0)&&extra(id)?id:null;
 }
 function start(shop,id){const c=state(shop);if(c.open||c.done[id]||!CASES[id])return false;Object.assign(c,{open:id,clues:[],locked:[],help:0,rows:Object.fromEntries(CASES[id].rows.map(([r])=>[r,{}]))});return true}
 const has=(shop,k)=>state(shop).clues.includes(k);
 // Ein Fund ist erst da, wenn die Spur zu ihm führt.
 function open(shop,k){const q=active(shop),x=q?.clues[k];return !!x&&!has(shop,k)&&(!x.after||state(shop).clues.length>=x.after)&&(!x.needs||has(shop,x.needs))}
 function find(shop,k){if(!open(shop,k))return false;state(shop).clues.push(k);state(shop).help=0;return true}
 const board=shop=>{const q=active(shop);return !!q&&state(shop).clues.length>=2};
 // Bestätigt wird immer nur im Paar. So verrät kein einzelner Versuch eine Zeile.
 function set(shop,r,col,value){
  const q=active(shop),c=state(shop);if(!q||!board(shop)||!q.answer[r]||c.locked.includes(r))return null;
  const cc=q.cols.find(x=>x.id===col);if(!cc)return null;
  if(cc.options.some(o=>o[0]===value))c.rows[r][col]=value;else delete c.rows[r][col];
  const free=q.rows.map(x=>x[0]).filter(x=>!c.locked.includes(x)),good=free.filter(x=>right(q,c.rows,x));
  if(good.length>=Math.min(2,free.length)){c.locked.push(...good);return c.locked.length===q.rows.length?"solved":"locked"}
  return free.every(x=>q.cols.every(y=>c.rows[x][y.id]))?"open":"set";
 }
 const solved=shop=>{const q=active(shop);return !!q&&state(shop).locked.length===q.rows.length};
 const missing=shop=>{const q=active(shop);return q?Object.keys(q.clues).filter(k=>!has(shop,k)):[]};
 // Bereit für das letzte Gespräch: alles zugeordnet und alles gefunden.
 const ready=shop=>solved(shop)&&!missing(shop).length;
 function finish(shop,choice){
  const c=state(shop),id=c.open,q=active(shop);if(!q||!ready(shop)||!choices[id].includes(choice))return null;
  c.done[id]=choice;Object.assign(c,{open:"",clues:[],rows:{},locked:[],help:0,visit:{id,day:shop.day+3},day:shop.day+5});return q.reward;
 }
 const visiting=shop=>{const v=state(shop).visit;return v&&shop.day>=v.day&&!Mission.active(shop)&&!Night.active(shop)?v.id:null};
 function visited(shop){const v=visiting(shop);if(!v)return null;state(shop).visit=null;return v}
 // Hilfe in drei Stufen: wo suchen, wie denken, was genau vergleichen. Nie die Zuordnung selbst.
 function hint(shop){
  const q=active(shop),c=state(shop);if(!q)return "";
  const next=Object.keys(q.clues).find(k=>open(shop,k));
  c.help=Math.min(9,c.help+1);
  if(next)return c.help===1?q.clues[next].hint:c.help===2?q.clues[next].where+" findest du noch etwas.":q.clues[next].name+" · "+q.clues[next].where+".";
  if(solved(shop))return "Alles passt zusammen. "+q.person+" wartet auf deine Antwort.";
  return c.open==="glaeser"?["Der Zettel erklärt die Gläser. Die Orte erklären, wer sie trank.","Überlege, was jeder Rohstoff bewirkt: Was wärmt, was klärt, was kühlt?","Beginne mit dem, der bleiben musste. Danach mit dem, der im Dunkeln steuerte."][Math.min(2,c.help-1)]:["Jede Spur auf der Schwelle gehört zu einer anderen Arbeit.","Wer backt, wer rennt, wer ein Licht trägt?","Rechne zurück: Wann muss die Kerze angezündet worden sein?"][Math.min(2,c.help-1)];
 }
 return Object.freeze({fresh,normalize,state,active,offer,start,has,open,find,board,set,solved,ready,missing,finish,visiting,visited,hint,IDS});
})();


// ----- ambience.js -----
"use strict";
// Lebendige Waldkulisse: rein visuell, ohne Einfluss auf Spielregeln.
const Ambience=(()=>{
 const rainy=shop=>(shop.day||1)%5===3;
 const evening=shop=>Math.max(0,Math.min(1,((shop.dayElapsed||0)/(typeof DAY_LENGTH==="number"?DAY_LENGTH:240000)-.55)/.45));
 const waters={clearing:[[768,235,62,20],[880,300,48,16]],ruins:[[370,335,85,22],[768,215,90,18],[1185,335,85,22]],grotto:[[768,215,150,26],[1300,440,70,24],[230,560,40,60],[1260,830,90,30]],mist:[],mirror:[]};
 function ground(c,t,shop,area){
  c.save();c.lineWidth=2;
  for(const [x,y,w,h] of waters[area]||[])for(let i=0;i<6;i++){const p=(t/1900+i/6)%1;c.strokeStyle="rgba(205,250,255,"+(.55*Math.sin(p*Math.PI))+")";c.beginPath();c.ellipse(x+Math.sin(i*2.3)*w*.45,y+Math.cos(i*1.7)*h*.5,4+p*22,2+p*7,0,0,Math.PI*2);c.stroke()}
  c.restore();
 }
 function air(c,t,shop,area){
  c.save();
  const eve=evening(shop);if(eve&&area!=="mirror"&&area!=="grotto"){c.fillStyle="rgba(38,24,70,"+(.32*eve)+")";c.fillRect(0,0,1536,1024)}
  if(area==="clearing"||area==="mist"){for(let i=0;i<22;i++){const x=90+(i*263)%1360+Math.sin(t/1700+i)*46,y=180+(i*149)%760+Math.cos(t/1300+i*1.6)*34,a=Math.max(0,Math.sin(t/700+i*2.1));c.fillStyle="rgba(255,233,150,"+(a*(.35+.55*eve))+")";c.beginPath();c.arc(x,y,3.2,0,Math.PI*2);c.fill()}}
  if(area==="mist"){for(let i=0;i<6;i++){const x=((t/(38+i*7)+i*340)%2100)-280,y=330+i*120,g=c.createRadialGradient(x,y,10,x,y,260);g.addColorStop(0,"rgba(190,205,225,.17)");g.addColorStop(1,"rgba(190,205,225,0)");c.fillStyle=g;c.fillRect(x-260,y-260,520,520)}}
  if(area==="ruins"){for(let i=0;i<18;i++){const y=((t/(26+i%5*6)+i*97)%1080)-30,x=(i*331)%1500+Math.sin(t/600+i)*40;c.fillStyle=i%2?"#b98a3ecc":"#7d9a4ccc";c.beginPath();c.ellipse(x,y,7,3.5,t/500+i,0,Math.PI*2);c.fill()}}
  if(area==="grotto"){c.fillStyle="#c9f2ffcc";for(let i=0;i<9;i++){const p=(t/1500+i*.37)%1;c.beginPath();c.ellipse(140+(i*173)%1260,40+p*p*520,2,6,0,0,Math.PI*2);c.fill()}}
  if(area==="mirror"){for(let i=0;i<30;i++){const x=(i*211)%1500+Math.sin(t/2600+i)*30,y=1000-((t/(70+i%7*9)+i*83)%1020);c.fillStyle="rgba(200,215,255,"+(.25+.3*Math.abs(Math.sin(i+t/900)))+")";c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill()}}
  else if(area==="frost")snow(c,t);
  else if(rainy(shop)&&area!=="grotto")rain(c,t);
  c.restore();
 }
 function snow(c,t){c.fillStyle="#eef8fd";for(let i=0;i<90;i++){const k=1+i%3,y=((t/(34-k*8)+i*131)%1100)-40,x=(i*211)%1560+Math.sin(t/1400+i)*26;c.globalAlpha=.25+k*.17;c.beginPath();c.arc(x,y,k*1.15,0,Math.PI*2);c.fill()}c.globalAlpha=1}
 // Regen für alle Orte unter freiem Himmel: Streifen in drei Tiefen, Aufschlag und Ringe am Boden.
 function rain(c,t,glass=false){
  c.save();c.fillStyle=glass?"rgba(40,60,90,.10)":"rgba(34,50,78,.24)";c.fillRect(0,0,1536,1024);c.lineCap="round";
  for(const [n,len,w,a,v] of [[90,20,1.5,.30,.75],[80,32,2.2,.48,1],[38,48,3,.62,1.3]]){c.strokeStyle="rgba(206,228,255,"+(glass?a*.35:a)+")";c.lineWidth=w;c.beginPath();for(let i=0;i<n;i++){const y=((t*v+i*(173+n))%1140)-70,x=(i*(269+n))%1640-y*.12;c.moveTo(x,y);c.lineTo(x-len*.14,y+len)}c.stroke()}
  if(!glass){c.lineWidth=1.6;for(let i=0;i<46;i++){const p=((t/620)+i*.37)%1,k=Math.floor(t/620+i*.37),x=(i*331+k*197)%1500+18,y=330+((i*149+k*83)%670);c.strokeStyle="rgba(214,234,255,"+(.65*(1-p))+")";c.beginPath();c.ellipse(x,y,3+p*15,1.5+p*6,0,0,Math.PI*2);c.stroke()}}
  c.restore();
 }
 return {rain,ground,air,rainy,evening};
})();


// ----- puzzle-draw.js -----
"use strict";
// Zeigt den Stand jedes Waldrätsels direkt im Bild. Nur Zeichnung: Regeln stehen in expedition.js, story.js, night.js.
const Puzzles=(()=>{
 const img={};
 const art=name=>{if(!img[name]&&typeof Image!=="undefined"){img[name]=new Image();img[name].src="assets/prop-"+name+".webp"}return img[name]?.complete&&img[name].naturalWidth?img[name]:null};
 // Setzt ein Bild auf den Punkt (x,y): Mitte unten, h hoch, bei Bedarf um diesen Punkt geneigt.
 function place(c,name,x,y,h,rot=0,alpha=1){const im=art(name);if(!im)return false;const w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(im,-w/2,-h,w,h);c.restore();return true}
 // Eine Flasche in der Farbe ihres Elixiers. Jede Farbe wird nur einmal gemischt.
 const flasks=new Map();
 function flask(color){
  if(flasks.has(color))return flasks.get(color);const base=art("flasche"),juice=art("flasche-saft");if(!base||!juice)return null;
  const make=()=>{const n=document.createElement("canvas");n.width=base.naturalWidth;n.height=base.naturalHeight;return n},tint=make(),out=make(),d=tint.getContext("2d"),o=out.getContext("2d");
  d.drawImage(juice,0,0);d.globalCompositeOperation="multiply";d.fillStyle=color;d.fillRect(0,0,tint.width,tint.height);d.globalCompositeOperation="destination-in";d.drawImage(juice,0,0);
  o.drawImage(base,0,0);o.drawImage(tint,0,0);flasks.set(color,out);return out;
 }
 const glow=(c,x,y,r,rgb,a)=>{const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 function sign(c,text,x,y,size,color,light=0){c.save();if(light)glow(c,x,y,size*1.5,"255,214,120",light);c.font="bold "+size+"px AlchText,sans-serif";c.textAlign="center";c.fillStyle=color;c.fillText(text,x,y+size*.36);c.restore()}
 // Ein Zeichenstein steht auf (x,y); das Zeichen sitzt in der Fassung.
 function stone(c,x,y,h,text,light,t=0){const im=art("stone"),w=h*264/550;c.save();c.fillStyle="#0007";c.beginPath();c.ellipse(x,y,w*.55,h*.07,0,0,Math.PI*2);c.fill();
  if(im)c.drawImage(im,x-w/2,y-h,w,h);else{c.fillStyle="#57564e";c.beginPath();c.moveTo(x-w*.45,y);c.lineTo(x-w*.3,y-h*.8);c.lineTo(x,y-h);c.lineTo(x+w*.35,y-h*.75);c.lineTo(x+w*.42,y);c.fill()}
  if(text)sign(c,text,x+w*.075,y-h*.53,h*.25,light?"#ffe9a8":"#b8c7bd",light?.35+Math.sin(t/500)*.08:.08);c.restore()}
 function wall(c,x,y){const im=art("wall");c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(x,y,160,16,0,0,Math.PI*2);c.fill();if(im)c.drawImage(im,x-150,y-140,300,142);else{c.fillStyle="#4d4a40";c.fillRect(x-146,y-140,292,140)}c.restore()}
 // Kreidestriche in Fünferbündeln auf der Mauer.
 function chalk(c,x,y,count){c.save();c.lineCap="round";for(let k=0;k<count;k++){const g=Math.floor(k/5),i=k%5,gx=x-122+(g%5)*50,gy=y-104+Math.floor(g/5)*48;c.strokeStyle=k>=44?"#fff":"#e9e5d6";c.lineWidth=k>=44?4:3;c.beginPath();if(i<4){c.moveTo(gx+i*9,gy);c.lineTo(gx+i*9-2+(k%3),gy+30)}else{c.moveTo(gx-6,gy+25);c.lineTo(gx+34,gy+5)}c.stroke()}c.restore()}
 const flow=(c,t,pts,rgb,width=6)=>{c.save();c.lineCap=c.lineJoin="round";for(const [w,a] of [[width*3,.16],[width,.55]]){c.strokeStyle="rgba("+rgb+","+a+")";c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
  if(c.setLineDash){c.setLineDash([12,26]);c.lineDashOffset=-t/22;c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=width*.45;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.setLineDash([])}c.restore()};
 const chapterState=(shop,id)=>{const a=shop.story?.active,done=!!shop.story?.done?.includes(id),x=a?.id===id?a.expedition:null;return {done,x,solved:done||!!x?.solved,open:done||a?.id===id}};
 const PADS=[725,775,825].flatMap((_,r)=>[725,775,825].map(x=>[x,[161,194,232][r]])),STONES={forestMistWest:[430,500],forestMistMid:[770,485],forestMistEast:[1120,500]};
 // Standobjekte: werden mit den Figuren nach Tiefe sortiert.
 function actors(shop,area){
  if(area!=="mist")return [];
  const st=chapterState(shop,"lantern"),answer=Expedition.chapters.lantern.answer;
  return Expedition.chapters.lantern.nodes.map((n,i)=>({y:STONES[n.id][1],prop:(c,t)=>{const v=st.solved?answer[i]:st.x?st.x.values[i]:0,seen=st.solved||st.x?.evidence.includes(n.id);stone(c,...STONES[n.id],158,Expedition.symbols[v][0],st.solved,t);if(seen&&!st.solved){c.save();c.strokeStyle="#d9b45e";c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(STONES[n.id][0]-22,STONES[n.id][1]-34+k*8);c.lineTo(STONES[n.id][0]+18-k*7,STONES[n.id][1]-34+k*8);c.stroke()}c.restore()}}}));
 }
 function basin(c,t,x,y,rx,ry,v,lit){
  c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.clip();
  if(v<4){c.fillStyle="rgba(47,38,25,"+(.86-.12*v)+")";c.fillRect(x-rx,y-ry,rx*2,ry*2);if(v){c.fillStyle="rgba(74,160,158,.8)";c.beginPath();c.ellipse(x,y+ry*.25,rx*(.3+v*.17),ry*(.28+v*.17),0,0,Math.PI*2);c.fill()}}
  else{c.fillStyle="rgba(120,235,225,.22)";c.fillRect(x-rx,y-ry,rx*2,ry*2)}
  if(v)for(let i=0;i<3;i++){const p=(t/1500+i/3)%1;c.strokeStyle="rgba(210,250,250,"+(.6*(1-p))+")";c.lineWidth=2;c.beginPath();c.ellipse(x,y+ry*.25,rx*.8*p*(.4+v*.15),ry*.8*p*(.4+v*.15),0,0,Math.PI*2);c.stroke()}
  c.restore();
  for(let i=0;i<4;i++){c.fillStyle="#120d09";c.fillRect(x-33+i*18,y+ry+12,12,12);c.fillStyle=i<v?(lit?"#ffe08a":"#7fe0dc"):"#4b4334";c.fillRect(x-31+i*18,y+ry+14,8,8)}
 }
 function ground(c,t,shop,area){
  if(area==="ruins"){
   const st=chapterState(shop,"roots"),v=st.solved?Expedition.chapters.roots.answer:st.x?.values||[0,0,0];
   if(st.open){basin(c,t,375,258,84,33,v[0],st.solved);basin(c,t,783,137,112,18,v[1],st.solved);basin(c,t,1213,262,80,32,v[2],st.solved)}
   if(st.solved){for(const p of [[[783,312],[783,345],[783,425]],[[783,340],[748,362],[728,350]],[[783,340],[820,362],[838,350]],[[783,362],[752,392]],[[783,362],[814,392]]])flow(c,t,p,"150,240,190",4);glow(c,783,370,130,"150,240,170",.22+.06*Math.sin(t/700));
    c.save();c.fillStyle="#a9d96c";for(let i=0;i<9;i++){const a=i*.7+Math.sin(t/900+i)*.12,x=783+Math.cos(a)*(58+i%3*22),y=356+Math.sin(a)*(20+i%3*12);c.beginPath();c.ellipse(x,y,8,4,a,0,Math.PI*2);c.fill()}c.restore()}
  }
  if(area==="grotto"){
   const st=chapterState(shop,"heart"),p=st.solved?Expedition.chapters.heart.answer:st.x?.path||[];
   if(!st.solved){c.save();const g=c.createRadialGradient(775,170,40,775,180,230);g.addColorStop(0,"rgba(8,14,18,.62)");g.addColorStop(.7,"rgba(8,14,18,.45)");g.addColorStop(1,"rgba(8,14,18,0)");c.fillStyle=g;c.fillRect(545,0,460,410);c.restore()}
   if(st.open){if(p.length>1)flow(c,t,p.map(i=>PADS[i]),st.solved?"255,205,100":"140,225,230",7);Expedition.tiles.forEach(([icon],i)=>sign(c,icon,...PADS[i],24,p.includes(i)?(st.solved?"#ffe9a8":"#bff3f2"):"#7f7a6a",p.includes(i)?.4:0))}
   if(st.solved)flow(c,t,[[775,262],[775,300],[775,420]],"255,205,100",10);
   const seen=id=>st.solved||st.x?.evidence.includes(id);
   for(const [id,x,y,icon] of [["forestGrottoWest",284,165,"☼"],["forestGrottoEast",1330,200,"☾"],["forestGrottoTrace",1065,640,"≋"]])if(st.open)sign(c,icon,x,y,34,seen(id)?"#ffe9a8":"#6e8f8c",seen(id)?.4:.05);
  }
  if(area==="clearing"){
   const a=shop.story?.active,step=a?.stage==="ready"?a.ritual||0:0;
   if(a?.id==="lantern"&&step>=1){c.save();c.globalAlpha=.75;flow(c,t,[[768,262],[315,272]],"255,226,150",step>1?3:7);c.restore();place(c,"mondscherbe",768,280,38);glow(c,768,262,60,"255,240,190",.5)}
   if(a?.id==="roots"&&step>=1){flow(c,t,[[840,330],[930,365],[1050,372],[1190,410]],"120,215,235",7);if(step>=2)glow(c,1250,400,150,"255,205,110",.4)}
   if(a?.id==="heart"&&step>=1){glow(c,315,300,150,"255,220,140",.5);if(step>=2){glow(c,1260,400,150,"170,240,150",.5);flow(c,t,[[340,430],[560,400],[768,345]],"255,220,140",5);flow(c,t,[[1210,430],[980,400],[768,345]],"170,240,150",5)}}
  }
 }
 // Eine Spur statt eines Wegweisers: Leuchtkäfer sammeln sich dort, wo es weitergeht.
 function trail(c,t,x,y,color="#f5d992"){c.save();for(let i=0;i<9;i++){const a=t/1400+i*2.4,r=18+(i*13)%34;c.globalAlpha=.35+.6*Math.max(0,Math.sin(t/420+i*1.9));c.fillStyle=color;c.beginPath();c.arc(x+Math.cos(a)*r,y-38-((t/60+i*17)%64)+Math.sin(a*1.7)*6,2.4,0,Math.PI*2);c.fill()}c.restore()}
 return {art,place,flask,actors,ground,trail,stone,wall,chalk,glow,sign,STONES};
})();


// ----- keepsakes.js -----
"use strict";
// Erinnerungsstücke im Laden und das Verhalten des Kessels. Nur Zeichnung.
const Keepsakes=(()=>{
 const frame=(c,x,y,inside)=>{c.fillStyle="#0006";c.fillRect(x-3,y+1,56,48);c.fillStyle="#7a5630";c.fillRect(x-5,y-5,56,48);c.strokeStyle="#c79a55";c.lineWidth=2;c.strokeRect(x-4,y-4,54,46);inside(x,y)};
 // Die Katze liegt auf dem Teppichrand und atmet.
 function cat(c,x,y,t){c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(x+34,y+38,42,8,0,0,Math.PI*2);c.fill();c.restore();Puzzles.place(c,"katze",x+34,y+42,49+Math.sin(t/900)*.7)}
 function draw(c,shop,t){
  const keep=shop.folk?.keep||[];if(!keep.length)return;c.save();
  if(keep.includes("bell")){c.save();c.translate(688,424);c.rotate(Math.sin(t/1600)*.08);Puzzles.place(c,"gloeckchen",0,48,50);c.restore()}
  if(keep.includes("bread"))Puzzles.place(c,"brotkorb",810,474,44);
  // Die Frostglocke läutet, sobald jemand mit einem Anliegen im Laden steht.
  if(keep.includes("vase")){const im=Puzzles.art("glockenvase"),x=915,y=470,call=(shop.queue||[]).some(q=>q.wish),h=78;if(im){const w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(x,y);c.rotate(call?Math.sin(t/110)*.04:0);c.drawImage(im,-w/2,-h,w,h);c.restore();if(call){const f=(t%1400)/1400;c.globalAlpha=1-f;c.fillStyle="#cfeaf8";c.font="bold 22px AlchText,sans-serif";c.textAlign="center";c.fillText("♪",x-8,y-h-f*22);c.globalAlpha=1}}}
  if(keep.includes("drawing"))Puzzles.place(c,"bild-ilvi",413,178,56);
  if(keep.includes("glove"))Puzzles.place(c,"bild-handschuh",480,178,56);
  if(keep.includes("name")){c.fillStyle="#f0e2b8";c.font="italic 600 17px AlchTitel,serif";c.textAlign="center";c.save();c.translate(905,905);c.rotate(-.06);c.fillText("Tarek",0,0);c.restore()}
  if(keep.includes("stars"))frame(c,547,120,(x,y)=>{c.fillStyle="#1c2a4a";c.fillRect(x,y,46,38);c.fillStyle="#f5d77f";for(const [a,b,r] of [[10,10,4],[24,20,5],[37,9,3.4],[14,29,3],[36,30,4]]){c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill()}});
  if(keep.includes("notice")){c.save();c.translate(612,880);c.rotate(.03);c.fillStyle="#ead9ae";c.fillRect(-24,-34,48,60);c.strokeStyle="#8d6b3f";c.lineWidth=1.5;c.strokeRect(-24,-34,48,60);c.strokeStyle="#5b3a24";for(let i=0;i<5;i++){c.beginPath();c.moveTo(-17,-20+i*9);c.lineTo(i%2?10:17,-20+i*9);c.stroke()}c.fillStyle="#9c3a2e";c.beginPath();c.arc(0,-31,4,0,7);c.fill();c.restore()}
  // Das vierte Glas steht auf der Theke und ist noch immer voll.
  if(keep.includes("fourth")){const x=640,y=476;c.fillStyle="#0006";c.beginPath();c.ellipse(x,y,14,4,0,0,7);c.fill();const g=c.createLinearGradient(x-9,0,x+9,0);g.addColorStop(0,"#dff6ea");g.addColorStop(.4,"#8fd0a4");g.addColorStop(1,"#4c8f6a");c.fillStyle=g;c.fillRect(x-8,y-22,16,21);c.strokeStyle="#eefaf6cc";c.lineWidth=2;c.strokeRect(x-9,y-28,18,28);c.fillStyle="#ffffff88";c.fillRect(x-5,y-25,3,20)}
  if(keep.includes("cat"))cat(c,560,590,t);
  c.restore();
 }
 // Ruhe: Schleier, die um den Kessel ziehen. Fluss: kreisende Wellen. Impuls: Funken, die hochspringen.
 function resonance(c,mode,t){
  const x=760,y=176;c.save();
  if(mode==="Ruhe")for(let i=0;i<5;i++){const f=(t/4200+i/5)%1;c.fillStyle="rgba(150,205,235,"+(.20*Math.sin(f*Math.PI))+")";c.beginPath();c.ellipse(x+Math.sin(i*2+t/2400)*26,y-10-f*70,46-f*16,13,0,0,Math.PI*2);c.fill()}
  if(mode==="Fluss"){c.lineWidth=4;c.lineCap="round";for(let i=0;i<3;i++){const a=t/620+i*2.09;c.strokeStyle="rgba(150,245,205,.7)";c.beginPath();c.ellipse(x,y-i*16,48-i*9,15-i*3,0,a,a+1.7);c.stroke()}}
  if(mode==="Impuls")for(let i=0;i<14;i++){const f=(t/640+i*.31)%1,a=-Math.PI/2+Math.sin(i*7.3)*1.05,d=f*105;c.fillStyle=i%3?"rgba(255,178,84,"+(1-f)+")":"rgba(255,240,180,"+(1-f)+")";c.fillRect(x+Math.cos(a)*d-2,y+Math.sin(a)*d+f*f*46-2,5,5)}
  c.restore();
 }
 return {draw,resonance,cat};
})();


// ----- traces.js -----
"use strict";
// Wege im Wald: Leuchtkäfer zeigen, wo es weitergeht. Hilfe gibt es nur auf Wunsch und in drei Stufen.
const FOREST_CHAIN=["clearing","mist","ruins","grotto","mirror"];
// Das nächste Ziel der laufenden Geschichte, unabhängig vom eigenen Standort.
function forestGoal(shop){
 if(Mission.active(shop))return null;
 if(Night.active(shop))return Night.nextStation(shop);
 const q=Story.active(shop),a=Story.state(shop).active;if(!q||!a)return storyOffer()?"forestKeeper":null;
 if(Expedition.required(shop))return Expedition.primaryNode(shop);
 if(a.stage==="gather")return q.gather.find(([id])=>Story.remaining(shop,id)>0)?.[0]||null;
 if(a.stage==="ready")return Story.nextRitual(shop)?.node||"forestKeeper";
 return null;
}
// Führt das Ziel in ein anderes Gebiet, liegt die Spur am Weg dorthin.
function forestTrace(shop,area){
 if(Mission.active(shop))return Mission.trace(shop,area);
 const goal=forestGoal(shop);if(!goal)return null;
 if(area==="frost"||area==="lake")return FOREST_AREAS[area][0];
 const target=forestAreaOf(goal),here=FOREST_CHAIN.indexOf(area),there=FOREST_CHAIN.indexOf(target);if(here<0||there<0)return null;
 if(here===there)return FOREST_AREAS[area].find(st=>st.id===goal)||null;
 const next=FOREST_CHAIN[here+(there>here?1:-1)];
 return FOREST_AREAS[area].find(st=>FOREST_PORTALS[st.id]?.to===next)||null;
}
const forestPlaceName=id=>Night.stations[id]?.name||Expedition.nodes[id]?.name||Expedition.consoles[id]?.name||Story.nodes[id]?.name||(id==="forestLantern"?"Waldlaterne":id==="forestKeeper"?"dein Auftraggeber":"");
const forestWhisper=id=>({
 nightLamp:"Zwischen den alten Stelen schwimmt ein Licht, das zu niemandem gehört.",nightHandle:"Wer Tage zählt, steht lange an derselben Stelle. Dabei fällt einem leicht etwas aus der Tasche.",nightDoor:"Die Grotte hat eine Wand, die hohl klingt.",
 nightDiary:"Auf der Theke liegt etwas, das du heute noch nicht geschrieben hast.",nightMarks:"Jemand hat an der Mauer des Wurzelarchivs gezählt.",nightSteps:"Dort, wo das Wasser aus dem Fels kommt, trocknet kein Schritt.",nightBox:"Bei den Steinen im Nebel klimpert es.",nightCircle:"In der Grotte stehen zehn Steine. Sie warten auf euch.",
 forestMistWest:"Links am Weg verbirgt das Moos eine Zeile.",forestMistMid:"Der Stein in der Mitte schweigt. Lies ihn trotzdem.",forestMistEast:"Rechts hängen silberne Fäden im Geäst.",forestMistGate:"Alle drei Steine reden mit dem Tor.",
 forestRuinWest:"Auf der linken Seite hat jemand Maße in den Rand geritzt.",forestRuinMid:"Folge der breitesten Rinne nach oben.",forestRuinEast:"Das rechte Becken hat einen Zwilling.",forestRuinConsole:"Wo die drei Rinnen zusammenlaufen, wartet der Hebel.",
 forestGrottoWest:"Links glimmt eine zerbrochene Tafel.",forestGrottoEast:"Rechts sammelt sich blaues Wasser in einer Zeichnung.",forestGrottoTrace:"Unten am nassen Stein schimmern drei Zeichen.",forestGrottoAltar:"Der Altar in der Mitte kennt alle neun Zeichen.",
 forestBloom:"Pilze mögen es dunkel, feucht und unter Holz.",forestSpring:"Hörst du das Wasser?",forestResin:"Die Esche weint golden.",forestLantern:"Am Rand der Lichtung steht etwas, das einmal Licht gab.",forestKeeper:"Jemand möchte hören, was du erlebt hast."
})[id]||"Die Leuchtkäfer sammeln sich dort, wo der Wald auf dich wartet.";
// Stand der Hilfe je Ziel, nur für diese Sitzung.
const forestHelpSteps={};
function forestGuideHTML(id=forestGoal(shop)){
 if(!id)return "";const n=forestHelpSteps[id]||0,area=forestAreaOf(id);
 return '<div class="forest-guide">'+(n>0?'<p class="story-clue">'+forestWhisper(id)+'</p>':"")
  +(n>1?'<p><b>'+forestPlaceName(id)+'</b> · '+(Expedition.areas[area]?.name||"Wald")+'</p>':"")
  +(n>2?uiButton("go:"+id,"Dorthin laufen",false,"block secondary"):uiButton("foresthelp:"+id,["Ich brauche eine Andeutung","Wo genau?","Zeig mir den Weg"][n],false,"block secondary"))+'</div>';
}
function processForestHelp(id){if(id!==forestGoal(shop))return false;forestHelpSteps[id]=Math.min(3,(forestHelpSteps[id]||0)+1);renderDrawer(true);return true}


// ----- places.js -----
"use strict";
// Orte, Stationen, Wege und Kamera-Rechnung. Reine Daten und Funktionen, kein Zeichnen.
const WORLD_W=1536,WORLD_H=1024;
const PLAYER_START={x:690,y:390};
const STATIONS=[
 {id:"herbs",name:"Rohstofflager",icon:"🌿",x:350,y:350,lx:265,ly:248,desc:"Vorräte prüfen und Zutaten beschaffen"},
 {id:"brew",name:"Kessel",icon:"⚗",x:762,y:355,lx:762,ly:235,desc:"Alchemistische Experimente durchführen"},
 {id:"shelf",name:"Auslage",icon:"▥",x:1110,y:350,lx:1113,ly:250,desc:"Elixiere ins Verkaufsregal einräumen"},
 {id:"guild",name:"Großhandel",icon:"▣",x:1235,y:350,lx:1379,ly:238,desc:"Überschüssige Elixiere verkaufen"},
 {id:"research",name:"Skilltree",icon:"✦",x:1239,y:495,lx:1391,ly:476,desc:"Alle Verbesserungen für Labor und Laden"},
 {id:"refine",name:"Veredelung",icon:"⚱",x:310,y:470,lx:153,ly:510,desc:"Meisterelixiere herstellen"},
 {id:"counter",name:"Theke",icon:"◈",x:590,y:412,lx:767,ly:548,desc:"Kunden bedienen und Gold verdienen"},
 {id:"gate",name:"Zum Hof",icon:"↟",x:768,y:930,lx:768,ly:900,desc:"Zum Vorhof hinausgehen"}
];
// The courtyard deliberately has a separate walkable surface; the interior NPCs
// continue walking behind the scenes and the saved position is always indoors.
const COURTYARD_STATIONS=[
 {id:"return",name:"Zum Laden",icon:"⌂",x:768,y:410,lx:768,ly:319,desc:"Den Laden betreten"},
 {id:"mailbox",name:"Briefkasten",icon:"✉",x:1245,y:550,lx:1330,ly:415,desc:"Fernaufträge abgeben"},
 {id:"greenhouse",name:"Gewächshaus",icon:"🌱",x:335,y:415,lx:332,ly:347,desc:"Ein begehbares Gewächshaus errichten oder betreten"},
 {id:"annex",name:"Lagerhaus",icon:"▣",x:1070,y:415,lx:1050,ly:347,desc:"Dein Lagerhaus betreten oder errichten"},
 {id:"village",name:"Zum Dorf",icon:"⌂",x:768,y:889,lx:768,ly:880,desc:"Zum Dorfplatz gehen"},
 {id:"forest",name:"Zum Wald",icon:"❧",x:1085,y:865,lx:1085,ly:815,desc:"Die alte Waldlichtung besuchen"},
 {id:"visitor",name:"Reisender",icon:"♟",x:490,y:660,lx:400,ly:525,desc:"Einen Besucher begrüßen"}
];
const GARDEN_STATIONS=[
 {id:"gardenExit",name:"Zum Hof",icon:"↟",x:768,y:392,lx:768,ly:300,desc:"Zurück in den Hof"},
 {id:"plot0",name:"Beet 1",icon:"🌱",x:580,y:430,lx:346,ly:287,desc:"Aussäen und ernten"},
 {id:"plot1",name:"Beet 2",icon:"🌱",x:955,y:430,lx:1195,ly:287,desc:"Aussäen und ernten"},
 {id:"plot2",name:"Beet 3",icon:"🌱",x:580,y:630,lx:302,ly:500,desc:"Aussäen und ernten"},
 {id:"plot3",name:"Beet 4",icon:"🌱",x:955,y:630,lx:1220,ly:500,desc:"Aussäen und ernten"}
];
const VILLAGE_STATIONS=[
 {id:"villageExit",name:"Zum Hof",icon:"↟",x:768,y:930,lx:768,ly:950,desc:"Zum eigenen Laden zurückgehen"},
 {id:"market",name:"Dorfmarkt",icon:"🌿",x:325,y:510,lx:260,ly:334,desc:"Nahla besuchen und Rohstoffe kaufen"},
 {id:"villageBoard",name:"Schwarzes Brett",icon:"▤",x:738,y:442,lx:738,ly:298,desc:"Freiwillige Dorfaufträge annehmen und abgeben"},
 {id:"builder",name:"Baumeister",icon:"⚒",x:1150,y:510,lx:1150,ly:334,desc:"Bran besuchen und das Lagerhaus ausbauen"}
];
const ANNEX_STATIONS=[
 {id:"annexExit",name:"Zum Hof",icon:"↟",x:768,y:425,lx:768,ly:320,desc:"Zurück in den Hof"},
 {id:"reserve",name:"Vorratsregal",icon:"▥",x:1150,y:485,lx:1185,ly:345,desc:"Waren sicher einlagern oder zurückholen"},
 {id:"annexBuild",name:"Ausbau",icon:"⚒",x:410,y:475,lx:365,ly:345,desc:"Den Baumeister aufsuchen"}
];
const FOREST_STATIONS=[
 {id:"forestExit",name:"Zum Hof",icon:"↟",x:768,y:900,lx:768,ly:940,desc:"Zurück zum Laden"},
 {id:"forestBloom",name:"Mondlichtpilze",icon:"♠",x:300,y:458,lx:235,ly:340,desc:"Seltene Pilze sammeln"},
 {id:"forestSpring",name:"Alte Quelle",icon:"≋",x:768,y:335,lx:768,ly:250,desc:"Quellwasser holen"},
 {id:"forestResin",name:"Bernsteinharz",icon:"⬢",x:1210,y:455,lx:1320,ly:350,desc:"Harz am alten Baum sammeln"},
 {id:"forestLantern",name:"Waldlaterne",icon:"☼",x:420,y:420,lx:390,ly:275,desc:"Die alte Laterne am Waldweg untersuchen"},
 {id:"forestKeeper",name:"Auftraggeber",icon:"♟",x:820,y:680,lx:918,ly:445,desc:"Über den Sonderauftrag sprechen"}
];
const forestStation=(id,name,icon,x,y,lx,ly,desc)=>({id,name,icon,x,y,lx,ly,desc});
const FOREST_PORTALS={
 forestToMist:{to:"mist",spawn:[768,870]},forestMistBack:{to:"clearing",spawn:[1080,790]},
 forestMistToRuins:{to:"ruins",spawn:[768,870]},forestRuinsBack:{to:"mist",spawn:[950,460]},
 forestRuinsToGrotto:{to:"grotto",spawn:[768,870]},forestGrottoBack:{to:"ruins",spawn:[1060,760]},forestGrottoToMirror:{to:"mirror",spawn:[768,860]},forestMirrorBack:{to:"grotto",spawn:[1100,620]}
};
FOREST_STATIONS.push(forestStation("forestToMist","Nebelpfad","↗",1110,805,1215,780,"Tiefer in den Wald"));
const FOREST_AREAS={
 clearing:FOREST_STATIONS,
 mist:[
 forestStation("forestMistBack","Zur Lichtung","↟",768,900,768,955,"Zurück zur Lichtung"),
 forestStation("forestMistWest","Nachtstein","☾",430,540,430,318,"Das westliche Wegzeichen"),
 forestStation("forestMistMid","Schweigestein","◇",770,525,770,305,"Das mittlere Wegzeichen"),
 forestStation("forestMistEast","Sternstein","✶",1120,540,1120,318,"Das östliche Wegzeichen"),
 forestStation("forestMistGate","Wegtor","⛩",768,335,768,255,"Die drei Zeichen prüfen"),
 forestStation("forestMistToRuins","Wurzelarchiv","↗",1030,390,1100,255,"Dem alten Wasserlauf folgen")],
 ruins:[
 forestStation("forestRuinsBack","Zum Nebelpfad","↟",768,900,768,955,"Zurück zum Nebelpfad"),
 forestStation("forestRuinWest","Linkes Becken","≋",330,465,290,355,"Das linke Ventil regulieren"),
 forestStation("forestRuinMid","Mittleres Becken","≋",920,345,935,215,"Das mittlere Ventil regulieren"),
 forestStation("forestRuinEast","Rechtes Becken","≋",1210,465,1250,355,"Das rechte Ventil regulieren"),
 forestStation("forestRuinConsole","Wasserwerk","⚙",768,335,768,255,"Die Wasserrinne öffnen"),
 forestStation("forestRuinsToGrotto","Quellgrotte","↗",1110,805,1210,780,"Zur verborgenen Quelle")],
 grotto:[
 forestStation("forestGrottoBack","Zum Wurzelarchiv","↟",768,900,768,955,"Zurück zum Archiv"),
 forestStation("forestGrottoWest","Laternenfragment","☼",330,465,280,345,"Eine alte Steintafel lesen"),
 forestStation("forestGrottoEast","Mondfragment","☾",1210,465,1250,345,"Ein eingeritztes Siegel lesen"),
 forestStation("forestGrottoTrace","Quellenfragment","≋",1060,690,1190,645,"Spuren im Stein untersuchen"),
 forestStation("forestGrottoAltar","Quellenaltar","◉",768,335,768,255,"Den Strom durch die Siegel lenken")]
};
// Orte des zweiten Handlungsbogens "Die lange Nacht"
FOREST_AREAS.mist.push(forestStation("nightLamp","Zerbrochene Lampe","☗",450,720,450,625,"Etwas glimmt im Moos"));
FOREST_AREAS.ruins.push(forestStation("nightMarks","Kreidestriche","✎",450,750,450,540,"Striche an der Mauer"));
FOREST_AREAS.grotto.push(forestStation("nightSteps","Nasse Spuren","∴",840,600,880,520,"Spuren aus dem Wasser"),forestStation("nightCircle","Steinkreis","◎",560,710,560,575,"Zehn Steine im Kreis"));
FOREST_AREAS.ruins.push(forestStation("nightHandle","Etwas Glänzendes","⚿",540,750,540,540,"Zwischen den Strichen"));
FOREST_AREAS.grotto.push(forestStation("nightDoor","Tür im Wasser","▯",1150,520,1275,190,"Eine Tür, wo keine war"),forestStation("forestGrottoToMirror","Der zweite Laden","↗",1180,585,1215,560,"Durch das Wasser"));
FOREST_AREAS.mirror=[forestStation("forestMirrorBack","Zurück zur Grotte","↟",768,900,768,955,"Hinaus durch das Wasser"),forestStation("nightBox","Spieluhr","♪",505,720,505,625,"Es klimpert leise"),forestStation("nightDiary","Laborbuch","❏",1080,740,1100,640,"Deine Schrift")];
// Der Glockenhain liegt neben dem Nebelpfad. Er öffnet sich erst mit Ilvis Lied und bleibt danach begehbar.
FOREST_PORTALS.forestMistToFrost={to:"frost",spawn:[768,850]};FOREST_PORTALS.forestFrostBack={to:"mist",spawn:[400,660]};
FOREST_AREAS.mist.push(forestStation("forestMistToFrost","Glockenhain","❄",320,640,255,600,"Wo der Nebel aufgegangen ist"));
FOREST_AREAS.frost=[forestStation("forestFrostBack","Zum Nebelpfad","↟",768,900,768,955,"Zurück durch den Nebel")];
const forestAreaOf=id=>Object.keys(FOREST_AREAS).find(area=>FOREST_AREAS[area].some(st=>st.id===id));
function forestRoutePortal(from,to){if(from===to)return null;if(from==="lake")return "forestLakeBack";if(to==="lake")return from==="clearing"?"forestToLake":forestRoutePortal(from,"clearing");if(from==="frost"&&to!=="frost")return "forestFrostBack";if(to==="frost"&&from!=="frost")return from==="mist"?"forestMistToFrost":forestRoutePortal(from,"mist");const order=Object.keys(FOREST_AREAS),i=order.indexOf(from),j=order.indexOf(to);return i===j?null:i<j?["forestToMist","forestMistToRuins","forestRuinsToGrotto","forestGrottoToMirror"][i]:[null,"forestMistBack","forestRuinsBack","forestGrottoBack","forestMirrorBack"][i]}
const FOREST_HOST_HOME={x:918,y:560},FOREST_HOST_ENTRANCE={x:1210,y:630};
const frostPoint=p=>({x:clamp(p.x,300,1240),y:clamp(p.y,455,920)}); // nicht auf den zugefrorenen Teich
const forestPoint=p=>({x:clamp(p.x,270,1240),y:clamp(p.y,320,920)});
const CHILD_MAPS={garden:{entry:"greenhouse",exit:"gardenExit",first:"plot0",stations:GARDEN_STATIONS},village:{entry:"village",exit:"villageExit",first:"villageBoard",stations:VILLAGE_STATIONS},annex:{entry:"annex",exit:"annexExit",first:"reserve",stations:ANNEX_STATIONS},forest:{entry:"forest",exit:"forestExit",first:"forestKeeper",stations:Object.values(FOREST_AREAS).flat()}};
const childForStation=id=>Object.values(CHILD_MAPS).find(a=>a.stations.some(s=>s.id===id));
const villagePoint=p=>({x:clamp(p.x,130,1400),y:clamp(p.y,425,944)});
const annexPoint=p=>({x:clamp(p.x,280,1270),y:clamp(p.y,410,905)});
const GARDEN_BEDS=[{x:172,y:342,w:348,h:91},{x:1015,y:342,w:348,h:91},{x:103,y:562,w:404,h:108},{x:1030,y:562,w:400,h:108}];
const gardenPoint=p=>({x:clamp(p.x,565,970),y:clamp(p.y,365,910)});
const OUTSIDE_START={x:768,y:445};
const VISITOR_POSITION={x:400,y:660};
const exteriorPoint=(p)=>({x:clamp(p.x,270,1260),y:clamp(p.y,365,900)});
const validExteriorPoint=(p)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=270&&p.x<=1260&&p.y>=365&&p.y<=900;
const CUSTOMER_TARGETS=[{x:420,y:755},{x:650,y:772},{x:880,y:755},{x:1110,y:772},{x:175,y:810},{x:1350,y:810}];
const CLERK_HOME={x:985,y:421},CLERK_DESK={x:835,y:420};
const NPC_RANGE=100;
const BLOCKS=[{x:0,y:0,w:1536,h:318},{x:0,y:300,w:263,h:315},{x:1295,y:327,w:241,h:276},{x:430,y:443,w:674,h:181},{x:0,y:960,w:674,h:64},{x:862,y:960,w:674,h:64}];
function validPoint(x,y,pad=14){return x>=47+pad&&x<=1489-pad&&y>=320+pad&&y<=1006-pad&&!BLOCKS.some(b=>x>b.x-pad&&x<b.x+b.w+pad&&y>b.y-pad&&y<b.y+b.h+pad)}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function directClear(a,b){const length=dist(a,b);for(let t=0;t<=length;t+=6){let r=length?t/length:0;if(!validPoint(a.x+(b.x-a.x)*r,a.y+(b.y-a.y)*r))return false}return validPoint(b.x,b.y)}
function pathfind(from,to){
 if(!validPoint(to.x,to.y)){let best=null;for(let x=64;x<=1472;x+=24)for(let y=336;y<=984;y+=24)if(validPoint(x,y)){let d=dist({x,y},to);if(!best||d<best.d)best={x,y,d}}if(!best)return [];to={x:best.x,y:best.y}}
 if(directClear(from,to))return [to];
 const step=24,cols=64,rows=43,key=(x,y)=>y*cols+x,pt=(x,y)=>({x:x*step+12,y:y*step+12});
 function nearest(p){let best;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let q=pt(x,y);if(validPoint(q.x,q.y)){let d=dist(p,q);if(!best||d<best.d)best={x,y,d}}}return best}
 let a=nearest(from),b=nearest(to);if(!a||!b)return [];
 const begin=key(a.x,a.y),end=key(b.x,b.y),front=[{x:a.x,y:a.y,f:0}],cost=new Map([[begin,0]]),prev=new Map(),closed=new Set();let found=false;
 while(front.length){front.sort((a,b)=>b.f-a.f);let cur=front.pop(),k=key(cur.x,cur.y);if(closed.has(k))continue;closed.add(k);if(k===end){found=true;break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let x=cur.x+dx,y=cur.y+dy;if(x<0||x>=cols||y<0||y>=rows)continue;let q=pt(x,y);if(!validPoint(q.x,q.y)||!directClear(pt(cur.x,cur.y),q))continue;let nk=key(x,y),g=cost.get(k)+Math.hypot(dx,dy);if(g<(cost.get(nk)??Infinity)){cost.set(nk,g);prev.set(nk,k);front.push({x,y,f:g+Math.hypot(x-b.x,y-b.y)})}}}
 if(!found)return [];
 let seq=[to],k=end;while(k!==begin&&prev.has(k)){seq.push(pt(k%cols,Math.floor(k/cols)));k=prev.get(k)}seq.reverse();
 let smooth=[],cur=from;while(seq.length){let i=seq.length-1;while(i>0&&!directClear(cur,seq[i]))i--;if(!directClear(cur,seq[i]))return [];cur=seq[i];smooth.push(cur);seq.splice(0,i+1)}return smooth;
}
// Presentation-only camera. Logical positions, paths, interactions and saves are unchanged.
function cameraFrame(w,h,player,zoom=1,overview=false,top=0,bottom=h){
 const usable=Math.max(1,bottom-top),scale=overview?Math.min(w/WORLD_W,usable/WORLD_H):Math.max(w/WORLD_W,h/WORLD_H)*zoom;
 const sw=WORLD_W*scale,sh=WORLD_H*scale,centerY=top+usable/2;
 return {scale,x:sw>w?clamp(w/2-player.x*scale,w-sw,0):(w-sw)/2,y:sh>h?clamp(centerY-player.y*scale,h-sh,0):overview?top+(usable-sh)/2:(h-sh)/2};
}
const CAMERA_SHORT={herbs:"Rohstoffe",brew:"Kessel",shelf:"Auslage",guild:"Handel",research:"Skilltree",refine:"Veredeln",counter:"Theke",gate:"Hof",return:"Laden",mailbox:"Post",greenhouse:"Garten",annex:"Lager",village:"Dorf",visitor:"Besucher",gardenExit:"Hof",villageExit:"Hof",annexExit:"Hof",market:"Markt",villageBoard:"Brett",builder:"Baumeister",reserve:"Regal",annexBuild:"Ausbau",plot0:"Beet 1",plot1:"Beet 2",plot2:"Beet 3",plot3:"Beet 4"};
function packCameraRail(entries,top,bottom,gap=48){
 if(!entries.length)return [];
 const order=entries.slice().sort((a,b)=>a.y-b.y),spacing=Math.min(gap,Math.max(1,(bottom-top)/(Math.max(1,order.length-1))));
 const positions=order.map((e,i)=>clamp(e.y,top+i*spacing,bottom-(order.length-1-i)*spacing));
 for(let i=1;i<positions.length;i++)positions[i]=Math.max(positions[i],positions[i-1]+spacing);
 return order.map((e,i)=>({...e,y:positions[i]}));
}


// ----- view.js -----
"use strict";
// Freies Sichtfeld: Fenster und Sprechblasen dürfen nicht verdecken, womit man sich gerade beschäftigt.
// Nur Darstellung. Laufwege, Stationen und Spielstände bleiben unberührt.
const View=(()=>{
 const shown=el=>!!el&&el.hidden!==true;
 // Schneidet ein Rechteck aus der freien Fläche. Es bleibt immer die größte sinnvolle Seite übrig.
 function cut(free,r,minW,minH){
  if(!r||r.right<=free.left||r.left>=free.right||r.bottom<=free.top||r.top>=free.bottom)return free;
  const options=[{...free,right:Math.min(free.right,r.left)},{...free,left:Math.max(free.left,r.right)},{...free,bottom:Math.min(free.bottom,r.top)},{...free,top:Math.max(free.top,r.bottom)}].filter(o=>o.right-o.left>=minW&&o.bottom-o.top>=minH);
  return options.sort((a,b)=>(b.right-b.left)*(b.bottom-b.top)-(a.right-a.left)*(a.bottom-a.top))[0]||null;
 }
 // Verschiebt (und verkleinert nur wenn nötig) den Ausschnitt, bis box in free passt.
 function fit(frame,box,free,worldW,worldH,pad=10){
  const fw=free.right-free.left-2*pad,fh=free.bottom-free.top-2*pad,bw=box.right-box.left,bh=box.bottom-box.top;
  const at=(f)=>({left:f.x+box.left*f.scale,right:f.x+box.right*f.scale,top:f.y+box.top*f.scale,bottom:f.y+box.bottom*f.scale});
  const inside=p=>p.left>=free.left+pad-.5&&p.right<=free.right-pad+.5&&p.top>=free.top+pad-.5&&p.bottom<=free.bottom-pad+.5;
  if(inside(at(frame)))return frame;
  const scale=Math.max(frame.scale*.55,Math.min(frame.scale,fw/bw,fh/bh)),k=scale/frame.scale;
  // Beim Verkleinern bleibt die Mitte der Auswahl zunächst an ihrem Platz.
  const mx=(box.left+box.right)/2,my=(box.top+box.bottom)/2;
  let x=frame.x+mx*frame.scale*(1-k),y=frame.y+my*frame.scale*(1-k);
  const p=at({x,y,scale}),slide=(lo,hi,a,b)=>b-a>hi-lo?(lo+hi)/2-(a+b)/2:a<lo?lo-a:b>hi?hi-b:0;
  const range=(size,a,b)=>[Math.min(a,b-size),Math.max(a,b-size)];
  // Leerer Rand soll möglichst hinter dem Fenster liegen, nicht im Bild.
  const cx=range(worldW*scale,free.left,free.right),cy=range(worldH*scale,free.top,free.bottom);
  x=clamp(x,...cx);y=clamp(y,...cy);
  const q=at({x,y,scale});x+=slide(free.left+pad,free.right-pad,q.left,q.right);y+=slide(free.top+pad,free.bottom-pad,q.top,q.bottom);
  return {scale,x,y};
 }
 // Freie Fläche der Spielwelt in Bildschirmpunkten, gemessen am linken oberen Rand der Welt.
 function free(world,w,h,b){
  const view=world.viewport.getBoundingClientRect?.(),panel=$("drawer"),talk=$("talkBubble");
  if(!view)return null;const local=el=>{const r=el.getBoundingClientRect?.();return r&&r.width>0&&r.height>0?{left:r.left-view.left,right:r.right-view.left,top:r.top-view.top,bottom:r.bottom-view.top}:null};
  const open=shown(panel)&&!panel.classList.contains("skill-sheet"),speaks=shown(talk);if(!open&&!speaks)return null;
  const head=b.mobile?Math.min(b.top,(document.querySelector(".top")?.offsetHeight||0)+4):Math.min(b.top,60);
  let f={left:0,right:w,top:open?head:b.top,bottom:open?h:b.bottom},changed=false;
  if(open){const n=cut(f,local(panel),150,110);if(n){changed=changed||n!==f;f=n}}
  if(speaks){const n=cut(f,local(talk),200,130);if(n){changed=changed||n!==f;f=n}}
  return changed?f:null;
 }
 // Was gerade zählt, das Wichtigste zuerst: die Figur, dann Station, Beet oder Rätselstein, dann Kunden mit Schild.
 function focus(world){
  const p=world.player,list=[{left:p.x-46,right:p.x+46,top:p.y-122,bottom:p.y+14}];
  const id=typeof drawer==="undefined"?null:drawer;
  if(id&&!$("drawer").hidden&&!Ways.moving){
   const st=world.currentStations().find(z=>z.id===id);
   if(st&&dist(p,st)<=480)list.push({left:st.lx-70,right:st.lx+70,top:st.ly-34,bottom:st.ly+40});
    if(id==="lights")list.push({left:775,right:985,top:450,bottom:650});
  if(!world.inCourtyard&&(id==="customer"||id==="counter"))for(const a of [...world.npc.values()].filter(a=>id==="customer"?a.uid===selectedUid:dist(a,p)<330).sort((a,b)=>dist(a,p)-dist(b,p)))list.push({left:a.x-100,right:a.x+100,top:a.y-168,bottom:a.y+8});
  }
  return list;
 }
 const join=(a,b)=>({left:Math.min(a.left,b.left),right:Math.max(a.right,b.right),top:Math.min(a.top,b.top),bottom:Math.max(a.bottom,b.bottom)});
 // Nimmt so viel mit ins Bild, wie ohne winzige Figuren hineinpasst.
 function gather(list,free,scale,pad=10){
  const fits=(b,k)=>(b.right-b.left)*scale*k<=free.right-free.left-2*pad&&(b.bottom-b.top)*scale*k<=free.bottom-free.top-2*pad;
  return list.reduce((box,b,i)=>{const all=join(box,b);return fits(all,i<2?.55:.72)?all:box});
 }
 function adjust(world,frame,w,h,b){
  const f=free(world,w,h,b);world.freeRect=f;if(!f)return frame;
  return fit(frame,gather(focus(world),f,frame.scale),f,WORLD_W,WORLD_H);
 }
 // Fenster und Sprechblase melden selbst, wenn sich ihre Größe ändert.
 function observe(world){
  if(typeof ResizeObserver==="undefined")return;let raf=0;
  const again=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;world.easeCamera?.();world.camera()})};
  const ro=new ResizeObserver(again);for(const id of ["drawer","talkBubble"]){const el=$(id);if(el)ro.observe(el)}
 }
 return Object.freeze({cut,fit,free,focus,gather,adjust,observe});
})();


// ----- ways.js -----
"use strict";
// Laufwege. Neue Orte, der Wald und jede Geschichte bleiben zu Fuß.
// Wege, die man schon kennt und auf denen nichts wartet, werden kurz überblendet.
const Ways=(()=>{
 const PLACES=["yard","garden","village","annex","forest"];
 const normalize=(raw,day=1)=>{const w={};for(const p of PLACES)w[p]=raw&&typeof raw==="object"?Math.min(9,Math.max(0,Math.floor(Number(raw[p])||0))):day>=3?2:0;return w};
 const state=shop=>shop.ways??=normalize(null,shop.day);
 const visit=(shop,place)=>{const w=state(shop);if(place in w)w[place]=Math.min(9,w[place]+1)};
 // Nacht, Mission und Irrwege leben vom Gehen.
 const story=shop=>!!Night.active(shop)||!!Night.lost(shop)||!!Mission.active(shop);
 const known=(shop,place)=>place==="shop"||state(shop)[place]>=2;
 const PASSAGE=new Set(["gate","return","village","greenhouse","annex","forest","gardenExit","villageExit","annexExit","forestExit"]);
 const home=w=>w.pendingAfterGarden||w.pendingGardenCustomer!=null;
 const onward=w=>home(w)||w.pendingInteriorStation||w.pendingInteriorCustomer!=null||w.pendingExteriorStation||w.pendingChildStation;
 const START=260,CUT=170;
 // Prüft, ob der Rest dieses Weges nur noch Wartezeit wäre.
 function shortcut(world,t){
  const id=world.destination,shop=world.getShop();
  if(!id||!world.path.length||world.pickupIntent&&!onward(world)){world.wayId=null;return false}
  if(world.wayId!==id){world.wayId=id;world.waySince=t}
  const chained=t-(world.lastCut??-1e9)<900;
  const skip=PASSAGE.has(id)?onward(world)||chained:!!FOREST_PORTALS[id]&&home(world);
  if(!skip||story(shop)||TRAINING_MODE||!known(shop,world.childScene()||(world.inCourtyard?"yard":"shop")))return false;
  if(t-world.waySince<START)return false;
  world.lastCut=t;world.wayId=null;fade(world);
  const end=world.path.at(-1);world.path=[end];Object.assign(world.player,{x:end.x,y:end.y});return true;
 }
 function fade(world){
  const el=$("wayFade");if(!el?.classList)return;el.hidden=false;el.classList.remove("way-out");void el.offsetWidth;el.classList.add("way-out");clearTimeout(world.fadeTimer);world.fadeTimer=setTimeout(()=>{el.hidden=true},CUT*2);
 }
 // Auf langen Strecken fällt die Figur in Trab und wird vor dem Ziel wieder langsamer.
 function pace(world){
  if(!world.path.length||story(world.getShop()))return 360;
  let left=0,from=world.player;for(const q of world.path){left+=dist(from,q);from=q}
  return 360+clamp((left-140)*.8,0,230);
 }
 // ---------- Schneller Wechsel im Fenster ----------
 const RAILS=()=>[["herbs","brew","shelf","counter",...(sl("refinery")?["refine"]:[])],["market","villageBoard","builder"],Array.from({length:gardenState().beds||0},(_,i)=>"plot"+i)];
 const allowed=()=>!TRAINING_MODE&&!introActive()&&!guidedPractice()&&!story(shop);
 let riding=false,moving=false;
 function mark(id){
  const d=shop.devices[id];if(d)return Date.now()>=d.end?"✓":"…";
  if(id==="counter")return shop.queue.some(q=>arrived(q.uid)&&canServe(q))?"!":"";
  if(id.startsWith("plot")){const p=gardenState().plots?.[Number(id.slice(4))];return p?p.end<=Date.now()?"✓":"…":""}
  return "";
 }
 function railHTML(){
  const list=allowed()&&RAILS().find(r=>r.includes(drawer));if(!list||list.length<2)return "";
  const all=world.currentStations();
  return list.map(id=>{const st=all.find(z=>z.id===id);if(!st)return "";const m=mark(id);return '<button type="button" data-ui="rail:'+id+'"'+(id===drawer?' aria-current="page"':"")+' aria-label="'+st.name+'"><i aria-hidden="true">'+st.icon+'</i><span>'+(CAMERA_SHORT[id]||st.name)+'</span>'+(m?'<b class="'+(m==="…"?"":"ready")+'" aria-hidden="true">'+m+'</b>':"")+'</button>'}).join("");
 }
 let railKey="";
 function renderRail(){const el=$("stationRail");if(!el)return;const html=world&&drawer?railHTML():"";if(html!==railKey){railKey=html;el.innerHTML=html;}el.hidden=!html}
 // Das Fenster bleibt beim Wechsel stehen, die Figur läuft sichtbar hinüber.
 function ride(id){
  if(id===drawer||!allowed()||!RAILS().some(r=>r.includes(drawer)&&r.includes(id)))return false;
  riding=true;let ok=false;try{ok=world.goto(id)}finally{riding=false}
  if(ok&&world.destination===id){moving=true;$("drawer").classList.add("on-the-way");$("drawerTitle").textContent=STATION_NAME(id);world.camera()}else if(!ok)toast("Dorthin führt gerade kein Weg.");
  return ok;
 }
 const STATION_NAME=id=>world.currentStations().find(z=>z.id===id)?.name||"";
 function arrive(){if(moving){moving=false;$("drawer").classList.remove("on-the-way")}}
 const watch=()=>{if(moving&&world&&!world.path.length&&!world.destination){arrive();closeDrawer()}renderRail()};
 return {fresh:()=>normalize(null,1),normalize,state,visit,known,story,shortcut,pace,ride,arrive,watch,renderRail,railHTML,get riding(){return riding},get moving(){return moving}};
})();


// ----- world.js -----
"use strict";
// Die Spielwelt: Eingaben, Laufen, Raumwechsel, Kamera und Schilder. Gezeichnet wird in world-draw.js.
class WorldCore{
 constructor({onStation,onNear,onPosition,onMove,onReady,getCustomers,getShop,getLabor=()=>({}),position,onCustomerSelect=()=>{},onCustomerInteract=()=>{}}){
  this.onStation=onStation;this.onNear=onNear;this.onPosition=onPosition;this.onMove=onMove;this.onReady=onReady;this.getCustomers=getCustomers;this.getShop=getShop;this.getLabor=getLabor;this.upgradeArt=new Image();this.upgradeArt.src=Workshop.art;this.onCustomerSelect=onCustomerSelect;this.onCustomerInteract=onCustomerInteract;
  this.viewport=$("viewport");this.world=$("world");this.canvas=$("scene");this.ctx=this.canvas.getContext("2d");this.ctx.imageSmoothingEnabled=false;this.shopArt=$("shopArt");this.yardArt=$("courtyardArt");this.gardenArt=$("gardenArt");this.villageArt=$("villageArt");this.annexArt=$("annexArt");this.forestArt=$("forestArt");this.sceneRevision=0;
  this.player={x:position?.x??PLAYER_START.x,y:position?.y??PLAYER_START.y,dir:"south",moving:false};if(!validPoint(this.player.x,this.player.y))Object.assign(this.player,PLAYER_START);this.keys=new Set();this.path=[];this.destination=null;this.pickupIntent=null;this.selectedCustomer=null;this.customerDestination=null;this.customerApproach=null;this.customerAnchor=null;this.hoverCustomer=null;this.npc=new Map();this.departures=[];this.particles=[];this.lastNear="";this.validLabels=new Map();this.scale=1;this.camX=0;this.camY=0;this.cameraZoom=1;this.cameraOverview=false;this.cameraPeek=false;this.cameraPeekTimer=null;this.touchPoints=new Map();this.touchGesture=false;this.pinchStart=0;this.pinchZoom=1;this.now=performance.now();this.sprite={};this.characterSprites=new Map();this.clerkActor=null;this.active=true;this.inCourtyard=false;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;this.forestArea="clearing";this.pendingForestTarget=null;this.pendingChildStation=null;this.staffActors=new Map();this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.visitorAvailable=false;this.visitorLabel="Reisender";this.pendingExteriorStation=null;this.pendingInteriorStation=null;this.pendingInteriorCustomer=null;this.courtyardArt=this.yardArt||new Image();if(!this.yardArt)this.courtyardArt.src="assets/courtyard.webp";this.syncSceneGraphics();
  ["south","north","west","east"].forEach(dir=>{let img=new Image();img.src="assets/alchemist-"+dir+".webp";this.sprite[dir]=img});for(const src of new Set(Object.values(Characters.roster))){const im=new Image();im.src=src;this.characterSprites.set(src,im)}
  this.renderStations();
  const logical=e=>{const rect=this.world.getBoundingClientRect();return {x:(e.clientX-rect.left)*WORLD_W/rect.width,y:(e.clientY-rect.top)*WORLD_H/rect.height}};
  const walkAt=e=>{if(e.target.closest?.("button")||e.button>0)return;const p=logical(e);if(p.x<0||p.x>WORLD_W||p.y<0||p.y>WORLD_H)return;if(this.inCourtyard){if(!this.childScene()&&this.visitorAvailable&&dist(p,{x:VISITOR_POSITION.x,y:VISITOR_POSITION.y-52})<80){this.goto("visitor");return}if(this.inVillage){let npc=[{id:"market",x:325,y:480},{id:"builder",x:1150,y:480}].find(z=>dist(p,{x:z.x,y:z.y-47})<83);if(npc){this.goto(npc.id);return}}
  let st=this.currentStations().find(s=>dist(p,{x:s.lx,y:s.ly})<85);if(st){this.goto(st.id);return}if(this.inGarden){let i=GARDEN_BEDS.findIndex(b=>p.x>=b.x-30&&p.x<=b.x+b.w+30&&p.y>=b.y-30&&p.y<=b.y+b.h+30);if(i>=0){this.goto("plot"+i);return}}this.moveTo(p);return}const uid=this.hitCustomer(p);if(uid!==null){this.gotoCustomer(uid);return}let st=STATIONS.find(s=>dist(p,{x:s.lx,y:s.ly})<85);if(st){this.goto(st.id);return}this.moveTo(p)};
  const pinchDistance=()=>{const p=[...this.touchPoints.values()];return p.length>=2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};
  this.viewport.addEventListener("pointerdown",e=>{if(e.target.closest?.("button")||e.button>0)return;if(e.pointerType!=="touch"){walkAt(e);return}e.preventDefault();this.touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});this.viewport.setPointerCapture?.(e.pointerId);if(this.touchPoints.size>=2){this.touchGesture=true;this.pinchStart=pinchDistance();this.pinchZoom=this.cameraZoom}});
  this.viewport.addEventListener("pointermove",e=>{if(e.pointerType==="touch"){const p=this.touchPoints.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>12)this.touchGesture=true;if(!document.body.classList.contains("mobile-ui")&&this.touchPoints.size>=2&&this.pinchStart>0){const ratio=pinchDistance()/this.pinchStart;if(ratio>1.17)this.setCameraZoom(1.3);else if(ratio<.86)this.setCameraZoom(1); }return}const uid=e.target.closest?.("button")||this.inCourtyard?null:this.hitCustomer(logical(e));this.hoverCustomer=uid;this.viewport.style.cursor=uid!==null?"pointer":""});
  const releaseTouch=(e,cancel=false)=>{if(!this.touchPoints.has(e.pointerId))return;const wasTap=!cancel&&!this.touchGesture&&this.touchPoints.size===1;this.touchPoints.delete(e.pointerId);if(!this.touchPoints.size){this.touchGesture=false;this.pinchStart=0}if(wasTap)walkAt(e)};
  this.viewport.addEventListener("pointerup",e=>releaseTouch(e));this.viewport.addEventListener("pointercancel",e=>releaseTouch(e,true));this.viewport.addEventListener("lostpointercapture",e=>releaseTouch(e,true));
  this.viewport.addEventListener("pointerleave",()=>{this.hoverCustomer=null;this.viewport.style.cursor=""});
  this.viewport.addEventListener("wheel",e=>{if(document.body.classList.contains("mobile-ui")||e.target.closest?.("button"))return;e.preventDefault();this.setCameraZoom(e.deltaY<0?1.3:1)},{passive:false});
  $("center").onclick=()=>{this.cameraOverview=false;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()};
  $("cameraZoom").onclick=()=>this.setCameraZoom(this.cameraZoom===1?1.3:1);
  $("cameraOverview").onclick=()=>{this.cameraOverview=!this.cameraOverview;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()};
  const keys=["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"];
  window.addEventListener("keydown",e=>{const target=e.target;if(target?.matches?.("input,select,textarea")||$("modal").open)return;let k=e.key.toLowerCase();if(keys.includes(k)){e.preventDefault();if(!this.keys.size){this.onMove();this.cancelRoute()}this.keys.add(k)}else if(k==="e"&&!e.repeat){e.preventDefault();this.use()}else if(k==="escape"){this.cancelRoute();this.clearCustomer()}});
  document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();this.onMove();this.cancelRoute();this.keys.add(k);b.setPointerCapture?.(e.pointerId)});const release=()=>this.keys.delete(k);b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);b.addEventListener("lostpointercapture",release)});window.addEventListener("keyup",e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener("blur",()=>this.keys.clear());$("use").onclick=()=>this.use();
  window.addEventListener("resize",()=>this.camera());if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>this.camera()).observe(this.viewport);View.observe(this);
  this.camera();requestAnimationFrame(t=>this.loop(t));
 }
 // The two image elements keep their sources for the entire session. Replacing
 // the source of a transformed image can strand a blank compositor layer on
 // mobile WebViews. Explicitly reset the canvas and layer on scene changes.
 syncSceneGraphics(){
  this.sceneRevision++;
  this.viewport.classList.toggle("courtyard",this.inCourtyard);
  const scene=this.childScene()|| (this.inCourtyard?"courtyard":"shop");this.world.dataset.scene=scene;this.viewport.dataset.scene=scene;this.viewport.dataset.forestArea=this.inForest?this.forestArea:"";const journal=$("forestJournalButton");if(journal){journal.hidden=!this.inForest;if(this.inForest)journal.textContent="❧ "+Expedition.areas[this.forestArea].name+" · Journal"}this.world.dataset.forestArea=this.viewport.dataset.forestArea;window.alchemistRoomChanged?.(scene);
  if($("gameTitle"))$("gameTitle").textContent=({garden:"Dein Gewächshaus",village:"Dorfplatz",annex:"Dein Lagerhaus",forest:Expedition.areas[this.forestArea||"clearing"].name,courtyard:"Dein Vorhof",shop:"Dein Alchemistenladen"})[scene];
  if($("customerCount"))$("customerCount").textContent=this.inGarden?"🌱 Gewächshaus":this.getCustomers().length+"/"+customerCapacity()+" Kunden";
  if(this.shopArt)this.shopArt.hidden=this.inCourtyard;
  if(this.yardArt)this.yardArt.hidden=scene!=="courtyard";
  if(this.gardenArt)this.gardenArt.hidden=!this.inGarden;
  if(this.villageArt)this.villageArt.hidden=!this.inVillage;
  if(this.annexArt)this.annexArt.hidden=!this.inAnnex;
  if(this.forestArt){this.forestArt.hidden=!this.inForest;if(this.inForest)this.syncForestArt()}
  this.canvas.width=WORLD_W;this.canvas.height=WORLD_H;
  this.ctx=this.canvas.getContext("2d");
  this.ctx.setTransform?.(1,0,0,1,0,0);this.ctx.globalAlpha=1;this.ctx.globalCompositeOperation="source-over";this.ctx.imageSmoothingEnabled=false;
  this.ctx.clearRect(0,0,WORLD_W,WORLD_H);
  this.hoverCustomer=null;this.viewport.style.cursor="";
  this.camera();
  // Redraw after room changes without overriding the selected camera.
  const revision=this.sceneRevision;
  
  requestAnimationFrame(()=>{if(this.sceneRevision===revision)this.camera()});
 }
 childScene(){return this.inGarden?"garden":this.inVillage?"village":this.inAnnex?"annex":this.inForest?"forest":null}
 exteriorClamp(p){return (this.inGarden?gardenPoint:this.inVillage?villagePoint:this.inAnnex?annexPoint:this.inForest?(this.forestArea==="frost"?frostPoint:this.forestArea==="lake"?Faehre.point:forestPoint):exteriorPoint)(p)}
 currentStations(){if(this.inForest)return FOREST_AREAS[this.forestArea||"clearing"].filter(st=>(!Mission.active(this.getShop())||!!FOREST_PORTALS[st.id]||st.id==="forestExit")&&(!FOREST_PORTALS[st.id]||Expedition.allowed(this.getShop(),FOREST_PORTALS[st.id].to))&&(!Night.stations[st.id]||Night.visible(this.getShop(),st.id))&&(!Night.dark(this.getShop())||!!Night.stations[st.id]||!!FOREST_PORTALS[st.id]||st.id==="forestExit"||!Night.active(this.getShop())&&!!Story.active(this.getShop())));const child=CHILD_MAPS[this.childScene()];return child?(TRAINING_MODE&&this.inVillage?child.stations.filter(st=>["market","villageExit"].includes(st.id)):child.stations):this.inCourtyard?COURTYARD_STATIONS.filter(s=>(s.id!=="visitor"||this.visitorAvailable)&&(s.id!=="forest"||(!TRAINING_MODE&&storyEnabled()))&&(!TRAINING_MODE||!["greenhouse","annex","forest"].includes(s.id))):STATIONS}
 renderStations(){
  const visible=this.currentStations();this.validLabels.clear();document.body.classList.toggle("in-shop-scene",!this.inCourtyard);
  const label=st=>st.id==="visitor"?this.visitorLabel:Night.label(this.getShop(),st.id)||Expedition.stationLabel(this.getShop(),st.id)||st.name;
  $("stations").innerHTML=visible.map(st=>`<button class="station" style="left:${st.lx}px;top:${st.ly}px" data-short="${CAMERA_SHORT[st.id]||st.name}" data-station="${st.id}" aria-label="${label(st)}: ${st.desc}" title="${st.desc}"><span class="st-icon">${st.icon}</span><span>${label(st)}</span></button>`).join("");
  $("quickStations").innerHTML=visible.map(st=>`<button class="quick" data-go="${st.id}" title="${st.desc}">${st.icon} ${label(st)}</button>`).join("");
  document.querySelectorAll("[data-station]").forEach(b=>{this.validLabels.set(b.dataset.station,b);b.addEventListener("pointerdown",e=>e.stopPropagation());b.addEventListener("click",()=>this.goto(b.dataset.station))});
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{if(!this.goto(b.dataset.go)){const why=Compass.why(b.dataset.go);if(why)toast(why)}});
  this.lastNear="";this.positionStationLabels();
 }
 setVisitorState(available,label="Reisender"){
  available=!!available;label=String(label||"Reisender");
  if(available===this.visitorAvailable&&label===this.visitorLabel)return;
  this.visitorAvailable=available;this.visitorLabel=label;
  if(this.inCourtyard&&!this.childScene()){if(!available&&this.destination==="visitor")this.cancelRoute();this.renderStations()}
 }
 nearExterior(id){const st=this.currentStations().find(s=>s.id===id);return this.inCourtyard&&!!st&&(id!=="visitor"||this.visitorAvailable)&&dist(this.player,st)<=110}
 enterCourtyard(){
  if(this.inCourtyard)return false;
  const next=this.pendingExteriorStation;
  this.onMove();this.keys.clear();this.cancelRoute();this.clearCustomer();
  this.inCourtyard=true;Ways.visit(this.getShop(),"yard");this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;this.player={...OUTSIDE_START,dir:"south",moving:false};
  this.onPosition({x:768,y:930});this.particles=[];this.syncSceneGraphics();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens. Tippe auf den Briefkasten, einen Besucher oder den Eingang.");
  this.renderStations();this.camera();this.onNear("Du bist im Vorhof. Tippe auf den Briefkasten oder den Eingang.");
  if(next)this.goto(next);
  return true;
 }
 exitCourtyard(){
  if(!this.inCourtyard)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inCourtyard=false;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;
  this.player={x:768,y:930,dir:"north",moving:false};
  this.onPosition({x:768,y:930});this.particles=[];this.syncSceneGraphics();
  this.viewport.setAttribute("aria-label","Alchemistenladen. Tippe auf Stationen und Kunden, oder benutze WASD und E.");
  this.renderStations();this.camera();this.onNear("Zurück im Laden.");return true;
 }
 enterGarden(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!Enterprise.state(this.getShop()).garden.built)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inGarden=true;Ways.visit(this.getShop(),"garden");this.player={x:768,y:430,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Gewächshaus des Alchemisten. Tippe auf ein Beet oder den Eingang.");this.onNear("Im Gewächshaus: Wähle ein freies Beet.");return true;
 }
 exitGarden(){
  if(!this.inGarden)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inGarden=false;this.player={x:335,y:435,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterVillage(){
  if(!this.inCourtyard||this.childScene())return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inVillage=true;Ways.visit(this.getShop(),"village");this.player={x:768,y:870,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Dorfplatz mit Dorfmarkt, schwarzem Brett und Baumeister");this.onNear("Willkommen im Dorf. Der Laden pausiert, solange du hier bist.");return true;
 }
 exitVillage(){
  if(!this.inVillage)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inVillage=false;this.player={x:768,y:865,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterAnnex(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!Village.state(this.getShop()).annex)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inAnnex=true;Ways.visit(this.getShop(),"annex");this.player={x:768,y:470,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorratslager mit geschütztem Regal.");this.onNear("Dein Lagerhaus. Lagere am Vorratsregal Elixiere ein.");return true;
 }
 exitAnnex(){
  if(!this.inAnnex)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inAnnex=false;this.inForest=false;this.player={x:1070,y:440,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterForest(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!storyEnabled())return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inForest=true;Ways.visit(this.getShop(),"forest");this.forestArea="clearing";Expedition.visit(this.getShop(),"clearing");this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:768,y:870,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Alte Waldlichtung. Sammelstellen und Auftraggeber.");this.onNear("Willkommen im Wald.");return true;
 }
 changeForestArea(id){
  const portal=FOREST_PORTALS[id];if(!portal||!this.inForest||!this.nearExterior(id)||!Expedition.allowed(this.getShop(),portal.to))return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.forestArea=portal.to;Expedition.visit(this.getShop(),portal.to);
  this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:portal.spawn[0],y:portal.spawn[1],dir:"north",moving:false};this.particles=[];
  this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label",Expedition.areas[portal.to].name+" · Wald");this.onNear(Expedition.areas[portal.to].name);refreshStory();save();return true;
 }
 // Im ersten Nachtkapitel führt der Weg zum Hof wieder auf die Lichtung.
 walkInCircle(){
  this.onMove();this.keys.clear();this.cancelRoute();this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.pickupIntent=null;this.pendingCustomerQuick=false;
  this.player={x:FOREST_PORTALS.forestMistBack.spawn[0],y:FOREST_PORTALS.forestMistBack.spawn[1],dir:"south",moving:false};this.particles=[];
  this.viewport.animate?.([{opacity:0},{opacity:1}],{duration:900,easing:"ease-out"});this.camera();this.onNear("Wieder auf der Lichtung.");
  Talk.say("Mira",Characters.src("Mira"),Night.circleLine());
 }
 exitForest(){
  if(!this.inForest)return false;Night.echo(false);this.onMove();this.keys.clear();this.cancelRoute();this.inForest=false;this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:1085,y:845,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 near(){return this.currentStations().map(s=>({s,d:dist(this.player,s)})).sort((a,b)=>a.d-b.d)[0]}
 customerInfo(uid){return this.getCustomers().find(q=>q.uid===uid)||null}
 customerTarget(uid){const i=this.getCustomers().findIndex(q=>q.uid===uid);return i<0?null:CUSTOMER_TARGETS[Math.min(i,CUSTOMER_TARGETS.length-1)]}
 nearCustomer(maxDistance=NPC_RANGE,selectedFirst=true){if(this.inCourtyard)return null;const live=new Map(this.getCustomers().map(q=>[q.uid,q]));const nearby=[...this.npc.entries()].filter(([uid])=>live.has(uid)).map(([uid,p])=>({uid,p,d:dist(this.player,p),customer:live.get(uid)})).filter(a=>a.d<=maxDistance&&directClear(this.player,a.p)).sort((a,b)=>a.d-b.d);return (selectedFirst?nearby.find(a=>a.uid===this.selectedCustomer):null)||nearby[0]||null}
 orderText(p){if(p.wish)return "❋ Ein Anliegen";const r=ITEMS[p.item];return (r?.icon||"?")+" "+(r?.name||"Elixier")+" ×"+p.qty}
 orderBubbleWidth(p){this.ctx.save();this.ctx.font="bold 19px AlchText,sans-serif";let w=clamp(this.ctx.measureText(this.orderText(p)).width+20,112,220);this.ctx.restore();return w}
 customerSignGeometry(p){let bw=this.orderBubbleWidth(p),x=p.x,top=p.y-160,dir="",visible=true;
  const w=this.viewport.clientWidth,h=this.viewport.clientHeight,sc=this.scale;
  if(document.body.classList.contains("mobile-ui")&&sc>0&&h>0){
   const b=this.cameraBounds(w,h),left=Math.max(0,(b.left-this.camX)/sc),right=Math.min(WORLD_W,(b.right-this.camX)/sc),upper=Math.max(0,(b.top-this.camY)/sc),lower=Math.min(WORLD_H,(b.bottom-this.camY)/sc);
   const off=a=>a.x<left-25||a.x>right+25||a.y<upper||a.y-105>lower;
   if(off(p)){const hidden=[...this.npc.values()].filter(off),selected=hidden.find(a=>a.uid===this.selectedCustomer),urgent=hidden.find(a=>patienceWarning(this.customerInfo(a.uid)));visible=p.uid===(selected||urgent||hidden[0])?.uid;dir=p.x<left?"←":p.x>right?"→":p.y<upper?"↑":"↓";bw=Math.min(245,bw+25)}
   if(right-left>16){bw=Math.min(bw,right-left-12);x=clamp(x,left+bw/2+6,right-bw/2-6)}
   if(lower-upper>90)top=clamp(top,upper+25,lower-65);
  }else if(sc>0&&w>0){const f=this.freeRect,l=Math.max(0,((f?.left||0)-this.camX)/sc),e=Math.min(WORLD_W,((f?f.right:w)-this.camX)/sc);if(f){top=clamp(top,(f.top-this.camY)/sc+25,Math.max((f.top-this.camY)/sc+25,(f.bottom-this.camY)/sc-65))}if(e-l>bw+12)x=clamp(x,l+bw/2+6,e-bw/2-6)}return {x,top,bw,dir,visible};
 }
 hitCustomer(point){if(this.inCourtyard)return null;const live=new Set(this.getCustomers().map(q=>q.uid));const actors=[...this.npc.entries()].filter(([uid])=>live.has(uid)).sort((a,b)=>b[1].y-a[1].y);
  for(const [uid,p] of actors){const sprite=this.characterSprites.get(Characters.actor(p));const width=sprite?.naturalWidth&&sprite.naturalHeight?Math.max(28,101*sprite.naturalWidth/sprite.naturalHeight/2+6):30;const dx=Math.abs(point.x-p.x),dy=p.y-point.y;const selected=uid===this.selectedCustomer;
   const sign=this.customerSignGeometry(p),signDx=Math.abs(point.x-sign.x);if((dy>=-15&&dy<=106&&dx<=width)||(sign.visible&&point.y>=sign.top+40&&point.y<=sign.top+64&&signDx<=Math.max(34,(p.name?.length||0)*5+10))||(sign.visible&&point.y>=sign.top-23&&point.y<=sign.top+37&&signDx<=sign.bw/2+4))return uid;
  }return null
 }
 selectCustomer(uid){if(uid===null||!this.customerInfo(uid))return false;if(this.selectedCustomer!==uid){this.selectedCustomer=uid;this.onCustomerSelect(uid)}return true}
 cancelRoute(){this.pendingForestTarget=null;this.path=[];this.destination=null;this.pickupIntent=null;this.customerDestination=null;this.customerQuick=false;this.pendingCustomerQuick=false;this.customerApproach=null;this.customerAnchor=null;this.pendingExteriorStation=null;this.pendingInteriorStation=null;this.pendingInteriorCustomer=null;this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.pendingChildStation=null}
 clearCustomer(){if(this.customerDestination!==null)this.cancelRoute();if(this.selectedCustomer!==null){this.selectedCustomer=null;this.onCustomerSelect(null)}}
 // Find a walkable spot beside the person, not on their sprite or behind the counter.
 approachCustomer(anchor){const points=[];for(const radius of [68,83,52])for(let i=0;i<16;i++){const angle=i*Math.PI/8,p={x:anchor.x+radius*Math.cos(angle),y:anchor.y+radius*Math.sin(angle)};if(validPoint(p.x,p.y)&&directClear(p,anchor))points.push(p)}
  points.sort((a,b)=>dist(this.player,a)-dist(this.player,b));for(const p of points){const path=pathfind(this.player,p);if(path.length)return {p,path}}return null;
 }
 gotoCustomer(uid,quick=false){const child=CHILD_MAPS[this.childScene()];if(child){if(!this.customerInfo(uid))return false;this.goto(child.exit);if(!this.childScene())return this.gotoCustomer(uid,quick);this.pendingGardenCustomer=uid;this.pendingCustomerQuick=quick;return true}if(this.inCourtyard){if(!this.customerInfo(uid))return false;this.goto("return");if(!this.inCourtyard)return this.gotoCustomer(uid,quick);this.pendingInteriorCustomer=uid;this.pendingCustomerQuick=quick;return true}if(!this.customerInfo(uid)){if(uid===this.selectedCustomer)this.clearCustomer();return false}this.onMove();this.keys.clear();this.cancelRoute();this.selectCustomer(uid);this.customerQuick=quick;
  const p=this.npc.get(uid);if(p&&dist(this.player,p)<=NPC_RANGE&&directClear(this.player,p)){this.onCustomerInteract(uid,quick);return true}
  const anchor=p&&(!p.moving||dist(this.player,p)<180)?p:this.customerTarget(uid);if(!anchor){this.onCustomerInteract(uid,quick);return true}
  const approach=this.approachCustomer(anchor);if(!approach){this.onCustomerInteract(uid,quick);return true}
  this.path=approach.path;this.customerDestination=uid;this.customerApproach=approach.p;this.customerAnchor={x:anchor.x,y:anchor.y};return true
 }
 finishCustomerRoute(){const uid=this.customerDestination,anchor=this.customerAnchor,quick=this.customerQuick;this.customerDestination=null;this.customerApproach=null;this.customerAnchor=null;if(uid===null||!this.customerInfo(uid))return;
  const p=this.npc.get(uid),target=this.customerTarget(uid);if(p&&dist(this.player,p)>NPC_RANGE&&target&&anchor&&dist(target,anchor)>45){const approach=this.approachCustomer(target);if(approach&&dist(this.player,approach.p)>8){this.path=approach.path;this.customerDestination=uid;this.customerApproach=approach.p;this.customerAnchor={...target};return}}
  this.onCustomerInteract(uid,quick)
 }
 gotoQuickStation(id){
  if(id!=="shelf")return false;const st=STATIONS.find(s=>s.id===id);
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,"orders");return true}
  if(!this.goto(id))return false;
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,"orders");return true}
  this.pickupIntent={id,quick:true};return true
 }
 gotoPickup(id,job){
  const st=STATIONS.find(s=>s.id===id);if(!st||!["brew","refine"].includes(id)||this.getShop().devices[id]!==job||job.end>Date.now())return false;
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,true);return true}
  if(!this.goto(id))return false;
  // Some scene transitions can finish synchronously.
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();if(this.getShop().devices[id]===job)this.onStation(id,true);return true}
  this.pickupIntent={id,job};return true;
 }
 finishPickup(id,intent){if(intent.quick){this.onStation(id,"orders");return}if(this.getShop().devices[id]===intent.job&&intent.job.end<=Date.now())this.onStation(id,true)}
 goto(id){
  const child=CHILD_MAPS[this.childScene()],targetChild=childForStation(id),yard=COURTYARD_STATIONS.find(s=>s.id===id),indoor=STATIONS.find(s=>s.id===id);
  if(!yard&&!indoor&&!targetChild)return false;
  if((id==="forest"||targetChild===CHILD_MAPS.forest)&&(TRAINING_MODE||!storyEnabled()))return false;
  if(Night.stations[id]&&!Night.visible(this.getShop(),id))return false;
  if(targetChild===CHILD_MAPS.forest){const target=forestAreaOf(id),current=this.forestArea||"clearing";if(!Expedition.allowed(this.getShop(),target))return false;if(FOREST_PORTALS[id]&&!Expedition.allowed(this.getShop(),FOREST_PORTALS[id].to))return false;
   if(this.inForest&&target!==current){const portal=forestRoutePortal(current,target);if(!portal||!this.goto(portal))return false;if(this.forestArea!==current)return this.goto(id);this.pendingForestTarget=id;return true}
  }
  if(TRAINING_MODE&&(targetChild&&(!["market","villageExit"].includes(id))||["greenhouse","annex"].includes(id)))return false;
  if(this.inCourtyard){
   if(child&&id===child.entry)return this.goto(TRAINING_MODE&&this.inVillage?"market":child.first);
   if(child&&!this.currentStations().some(s=>s.id===id)){
    const dest=id==="gate"?"return":id;
    this.goto(child.exit);if(!this.childScene())return this.goto(dest);this.pendingAfterGarden=dest;return true;
   }
   if(id==="gate")id="return";
   const st=this.currentStations().find(s=>s.id===id);
   if(!st){
    if(!child&&targetChild){this.goto(targetChild.entry);if(this.childScene())return this.goto(id);if(this.destination===targetChild.entry)this.pendingChildStation=id;return true}
    if(indoor){this.goto("return");if(!this.inCourtyard)return this.goto(id);this.pendingInteriorStation=id;return true}
    return false;
   }
   this.onMove();this.keys.clear();this.cancelRoute();
   if(dist(this.player,st)<64){this.finishExteriorStation(id);return true}
   this.path=[{x:st.x,y:st.y}];this.destination=id;return true;
  }
  if(yard||targetChild){
   if(id==="return"||id==="visitor"&&!this.visitorAvailable)return false;
   this.goto("gate");if(this.inCourtyard)return this.goto(id);this.pendingExteriorStation=id;return true;
  }
  let st=STATIONS.find(s=>s.id===id);if(!st)return false;this.onMove();this.keys.clear();this.cancelRoute();if(dist(this.player,st)<64){this.onStation(st.id);return true}this.path=pathfind(this.player,{x:st.x,y:st.y});this.destination=this.path.length?id:null;if(!this.path.length)this.onNear("Kein Weg frei. Tippe auf den Boden.");return !!this.path.length;
 }
 moveTo(p){this.onMove();this.keys.clear();this.cancelRoute();this.path=this.inCourtyard?[this.exteriorClamp(p)]:pathfind(this.player,p)}
 finishExteriorStation(id){
  if(this.inForest&&FOREST_PORTALS[id]){
   const next=this.pendingForestTarget,after=this.pendingAfterGarden,customer=this.pendingGardenCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   if(!this.changeForestArea(id))return;
   if(next)this.goto(next);
   this.pendingAfterGarden=after;this.pendingGardenCustomer=customer;this.pickupIntent=pickup;this.pendingCustomerQuick=quick;return
  }
  if(id==="forestExit"&&Night.lost(this.getShop())){this.walkInCircle();return}
  if(["gardenExit","villageExit","annexExit","forestExit"].includes(id)){
   const next=this.pendingAfterGarden,customer=this.pendingGardenCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   if(id==="gardenExit")this.exitGarden();else if(id==="villageExit")this.exitVillage();else if(id==="forestExit")this.exitForest();else this.exitAnnex();
   if(next){if(pickup?.id===next){if(pickup.quick)this.gotoQuickStation(next);else this.gotoPickup(next,pickup.job)}else this.goto(next)}else if(customer!==null)this.gotoCustomer(customer,quick);return;
  }
  if(id==="annexBuild"){this.goto("builder");return}
  if(id==="return"){
   const next=this.pendingInteriorStation,customer=this.pendingInteriorCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   this.exitCourtyard();if(next){if(pickup?.id===next){if(pickup.quick)this.gotoQuickStation(next);else this.gotoPickup(next,pickup.job)}else this.goto(next)}else if(customer!==null)this.gotoCustomer(customer,quick);return;
  }
  if(this.nearExterior(id)){const next=this.pendingChildStation;this.onStation(id,false);this.pendingChildStation=null;if(next&&this.childScene())this.goto(next);}
 }
 use(){if(MissionUI.use())return;if(this.inCourtyard){const near=this.near();if(near.d<=98){this.cancelRoute();this.keys.clear();this.finishExteriorStation(near.s.id)}else this.goto(near.s.id);return}const npc=this.nearCustomer();if(npc){this.cancelRoute();this.keys.clear();this.selectCustomer(npc.uid);this.onCustomerInteract(npc.uid,true);return}const near=this.near();if(near.d<=98){this.cancelRoute();this.onStation(near.s.id,true)}else if(this.customerDestination!==null){this.onNear("Du läufst zu "+(this.customerInfo(this.customerDestination)?.name||"deinem Kunden")+" …")}else if(this.destination){this.onNear("Du läufst zu "+(STATIONS.find(x=>x.id===this.destination)?.name||"deinem Ziel")+" …")}else if(this.selectedCustomer!==null){this.gotoCustomer(this.selectedCustomer)}else{this.goto(near.s.id)}}
 contextTarget(){if(this.player.moving||this.path.length||this.destination||this.customerDestination!==null)return null;const customer=this.nearCustomer();if(customer)return {customer};const near=this.near();return near?.d<=98?{station:near.s}:null}
 setCameraMode(overview,zoom=this.cameraZoom){this.cameraOverview=!!overview;this.cameraZoom=zoom>1?1.3:1;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()}
 setCameraZoom(value){const z=value>1?1.3:1;if(z===this.cameraZoom&&!this.cameraOverview&&!this.cameraPeek)return;this.cameraZoom=z;this.cameraOverview=false;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()}
 cameraBounds(w,h){const mobile=document.body.classList.contains("mobile-ui"),head=document.querySelector(".top")?.offsetHeight||88,portrait=w<h;const top=mobile?Math.min(h*.34,head+(portrait?48:8)):76;const bottom=h-(mobile?Math.min(h*.31,portrait?(document.body.classList.contains("guiding")?170:114):102):138);const free=this.freeRect;if(free)return {mobile,left:free.left,right:free.right,top:Math.max(4,free.top),bottom:free.bottom};return {mobile,left:0,right:w,top:Math.max(4,top),bottom:Math.max(top+48,bottom)}}
 camera(){let w=this.viewport.clientWidth,h=this.viewport.clientHeight;if(!w||!h)return;this.freeRect=null;const b=this.cameraBounds(w,h),overview=this.cameraOverview||this.cameraPeek;
  let frame=cameraFrame(w,h,this.player,this.cameraZoom,overview,b.mobile||overview?b.top:0,b.mobile||overview?b.bottom:h);
  // Offene Fenster und Sprechblasen verschieben den Ausschnitt, siehe view.js.
  frame=View.adjust(this,frame,w,h,b);this.viewport.classList.toggle("window-free",!!this.freeRect);
  this.scale=frame.scale;this.camX=frame.x;this.camY=frame.y;
  this.world.style.transform=`translate(${this.camX}px,${this.camY}px) scale(${this.scale})`;
  this.viewport.classList.toggle("camera-overview",overview);$("stations").style.setProperty?.("--label-inverse",String(1/this.scale));
  $("cameraZoom").textContent=Math.round(this.cameraZoom*100)+"%";$("cameraOverview").setAttribute("aria-pressed",String(this.cameraOverview));this.positionStationLabels();
 }
 // Actual station anchors are projected into screen pixels. Off-screen or HUD-
 // covered targets become compact directional buttons (physical walks, not teleport).
 // Weicher Schwenk, wenn ein Fenster auf- oder zugeht. Beim Laufen folgt die Kamera direkt.
 easeCamera(){if(this.path.length||this.keys.size)return;this.world.classList.add("cam-ease");clearTimeout(this.easeTimer);this.easeTimer=setTimeout(()=>this.world.classList.remove("cam-ease"),280)}
 positionStationLabels(){const w=this.viewport.clientWidth,h=this.viewport.clientHeight,sc=this.scale;if(!w||!h||!sc)return;
  const b=this.cameraBounds(w,h),overview=b.mobile&&this.cameraOverview,top=Math.min(h-50,Math.max(b.top+22,overview?this.camY+22:0)),bottom=Math.max(top,Math.min(b.bottom-22,overview?this.camY+WORLD_H*sc-22:h)),rails={left:[],right:[]},visible=[];
  for(const st of this.currentStations()){const el=this.validLabels.get(st.id);if(!el)continue;const x=this.camX+st.lx*sc,y=this.camY+st.ly*sc,edge=!overview&&(x<16||x>w-16||y<top||y>bottom);el.style.visibility="";
   const free=this.freeRect;if(free&&(x<free.left+8||x>free.right-8||y<free.top-4||y>free.bottom+4)){el.dataset.edge="";el.classList.remove("camera-edge");el.style.visibility="hidden";continue}
   const dir=edge?(x<16?"left":x>w-16?"right":y<top?"up":"down"):"";el.dataset.edge=dir;el.classList.toggle("camera-edge",edge);
   if(edge){const neededForest=this.inForest&&(Story.target(this.getShop(),st.id)||FOREST_PORTALS[st.id]||Expedition.required(this.getShop())&&Expedition.primaryNode(this.getShop())===st.id);el.classList.toggle("story-needed-edge",!!neededForest);if(!b.mobile||document.body.classList.contains("mobile-edge-guides")||el.classList.contains("tutorial-target")||neededForest)rails[x<w/2?"left":"right"].push({el,x,y});else el.style.visibility="hidden";continue}
   const normalized=b.mobile,hw=Math.min(w/2-5,(el.offsetWidth||90)*(normalized?1:sc)/2),hh=Math.min(h/2-5,Math.max(normalized?22:0,(el.offsetHeight||44)*(normalized?1:sc)/2));
   visible.push({el,x:clamp(x,hw+4,w-hw-4),y:clamp(y,top,bottom),hw,hh});
  }
  const cap=Math.max(1,Math.floor((bottom-top)/48)+1);for(const side of ["left","right"]){const other=side==="left"?"right":"left";while(rails[side].length>cap&&rails[other].length<cap)rails[other].push(rails[side].pop())}
  const laid=[];const view=this.viewport.getBoundingClientRect?.();
  if(view)for(const id of ["desktopOrder","visitorAlert","earlyGoal","cameraControls","use","nearHint","tutorialBanner","forestJournalButton"]){const el=$(id),r=el?.getBoundingClientRect?.();if(r&&r.width>0&&r.height>0&&el.hidden!==true&&r.bottom>view.top&&r.top<view.bottom){laid.push({x:(r.left+r.right)/2-view.left,y:(r.top+r.bottom)/2-view.top,hw:r.width/2,hh:r.height/2})}}
  const place=(el,x,y)=>{el.style.left=(x-this.camX)/sc+"px";el.style.top=(y-this.camY)/sc+"px"};
  for(const side of ["left","right"])for(const e of packCameraRail(rails[side],top,bottom)){const hw=Math.min(w/3,(e.el.offsetWidth||70)/2),x=side==="left"?hw+5:w-hw-5;let y=e.y;
   const overlap=(yy)=>laid.some(l=>Math.abs(l.x-x)<l.hw+hw+3&&Math.abs(l.y-yy)<l.hh+25);
   if(overlap(y))for(let d=48;d<=h;d+=48){const yy=[y+d,y-d].find(v=>v>=top&&v<=bottom&&!overlap(v));if(yy!==undefined){y=yy;break}}
   place(e.el,x,y);laid.push({x,y,hw,hh:22})}
  for(const e of visible){let y=e.y,x=e.x;const overlaps=(px,py)=>laid.some(l=>Math.abs(l.x-px)<l.hw+e.hw+3&&Math.abs(l.y-py)<l.hh+e.hh+3);if(overlaps(x,y)){const candidates=[];for(let d=48;d<=Math.max(w,h);d+=48)candidates.push([x,y+d],[x,y-d],[x+d,y],[x-d,y]);for(const [xx,yy] of candidates)if(yy>=top&&yy<=bottom&&xx>=e.hw+4&&xx<=w-e.hw-4&&!overlaps(xx,yy)){x=xx;y=yy;break}}place(e.el,x,y);laid.push({...e,x,y})}
  this.stationScreenRects=laid;
 }
 staffLabelAnchor(p,width){
  const sc=this.scale||1,hw=width*sc/2,hh=10*sc,rects=[...(this.stationScreenRects||[]),...(this.staffNameRects||[])];
  const candidates=[[p.x,p.y-128],[p.x,p.y+6],[p.x+width*.62,p.y-95],[p.x-width*.62,p.y-95],[p.x,p.y-155],[p.x+width*.72,p.y+20],[p.x-width*.72,p.y+20],[p.x,p.y+32]];
  const fits=([x,y])=>{const sx=this.camX+x*sc,sy=this.camY+(y+10)*sc;return sx-hw>=3&&sx+hw<=this.viewport.clientWidth-3&&sy-hh>=3&&sy+hh<=this.viewport.clientHeight-3&&!rects.some(r=>Math.abs(sx-r.x)<hw+r.hw+3&&Math.abs(sy-r.y)<hh+r.hh+3)};
  const pos=candidates.find(fits)||candidates[1];(this.staffNameRects??=[]).push({x:this.camX+pos[0]*sc,y:this.camY+(pos[1]+10)*sc,hw,hh});return pos
 }
 vector(){const has=(...ks)=>ks.some(k=>this.keys.has(k));return {x:(has("d","arrowright")?1:0)-(has("a","arrowleft")?1:0),y:(has("s","arrowdown")?1:0)-(has("w","arrowup")?1:0)}}
 loop(t){if(saveConflict){this.now=t;requestAnimationFrame(next=>this.loop(next));return}let dt=clamp((t-this.now)/1000,0,.4);this.now=t;if(this.inCourtyard){this.loopExterior(t,dt);return}let p=this.player,v=this.vector(),moving=false,spd=360;if(!(v.x||v.y)&&this.path.length){Ways.shortcut(this,t);spd=Ways.pace(this)}if(v.x||v.y){const l=Math.hypot(v.x,v.y);let dx=v.x/l*spd*dt,dy=v.y/l*spd*dt;let parts=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));for(let j=0;j<parts;j++){if(validPoint(p.x+dx/parts,p.y))p.x+=dx/parts;if(validPoint(p.x,p.y+dy/parts))p.y+=dy/parts;}moving=true;p.dir=Math.abs(v.x)>Math.abs(v.y)?v.x<0?"west":"east":v.y<0?"north":"south"}else if(this.path.length){let q=this.path[0],d=dist(p,q);if(d<Math.max(3,spd*dt)){p.x=q.x;p.y=q.y;this.path.shift()}else{let dx=(q.x-p.x)/d*spd*dt,dy=(q.y-p.y)/d*spd*dt;p.x+=dx;p.y+=dy;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}moving=true;if(!this.path.length){if(this.customerDestination!==null){this.finishCustomerRoute()}else if(this.destination){let id=this.destination,intent=this.pickupIntent;this.destination=null;this.pickupIntent=null;if(intent?.id===id)this.finishPickup(id,intent);else this.onStation(id)}}}if(this.inCourtyard){this.drawCourtyard(t,dt);requestAnimationFrame(next=>this.loop(next));return}p.moving=moving;
  if(moving){this.onPosition({x:p.x,y:p.y});this.camera()}
  const near=this.near(),npc=this.nearCustomer();const n=near.d<=98?near.s.id:"";let h=this.customerDestination!==null?"Auf dem Weg: "+(this.customerInfo(this.customerDestination)?.name||"Kunde"):this.destination?"Auf dem Weg: "+(STATIONS.find(s=>s.id===this.destination)?.name||"Station"):npc?"E / Interagieren · "+npc.customer.name:n?"E / Interagieren · "+near.s.name:"Tippe auf einen Kunden, eine Station oder auf den Boden.";
  if(h!==this.lastNear){this.lastNear=h;this.onNear(h);window.alchemistUpdateContext?.();for(let st of STATIONS){this.validLabels.get(st.id)?.classList.toggle("near",st.id===n);document.querySelector(`[data-go="${st.id}"]`)?.classList.toggle("active",st.id===n)}}
  this.draw(t,dt);requestAnimationFrame(next=>this.loop(next));
 }
 setStationState(id,state,label){let el=this.validLabels.get(id);if(!el)return;el.classList.toggle("busy",state==="busy");el.classList.toggle("ready",state==="ready");el.classList.toggle("active",state==="active");if(label&&el.lastElementChild.textContent!==label){el.lastElementChild.textContent=label;this.positionStationLabels()}}
 loopExterior(t,dt){
  let p=this.player,v=this.vector(),moving=false,spd=360;
  if(v.x||v.y){const l=Math.hypot(v.x,v.y),dx=v.x/l*spd*dt,dy=v.y/l*spd*dt;const q=this.exteriorClamp({x:p.x+dx,y:p.y+dy});moving=dist(p,q)>0;p.x=q.x;p.y=q.y;p.dir=Math.abs(v.x)>Math.abs(v.y)?v.x<0?"west":"east":v.y<0?"north":"south"}
  else if(this.path.length){
   Ways.shortcut(this,t);spd=Ways.pace(this);const q=this.path[0],d=dist(p,q);
   if(d<=Math.max(3,spd*dt)){p.x=q.x;p.y=q.y;this.path.shift()}else{let dx=(q.x-p.x)/d*spd*dt,dy=(q.y-p.y)/d*spd*dt;p.x+=dx;p.y+=dy;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}
   moving=true;
   if(!this.path.length&&this.destination){const destination=this.destination;this.destination=null;this.finishExteriorStation(destination)}
  }
  if(!this.inCourtyard){this.draw(t,dt);requestAnimationFrame(next=>this.loop(next));return}
  p.moving=moving;if(moving)this.camera();
  if(moving&&t-(this.lastStep||0)>340){this.lastStep=t;window.alchemistPlayEffect?.("step")}
  const near=this.near(),active=near.d<=98?near.s.id:"";const h=this.destination?"Auf dem Weg: "+(this.currentStations().find(s=>s.id===this.destination)?.name||"Station"):active?"E / Interagieren · "+(active==="visitor"?this.visitorLabel:near.s.name):this.inGarden?"Tippe auf ein Beet oder den Eingang.":this.inVillage?"Besuche Nahla, Bran oder das Schwarze Brett.":this.inAnnex?"Lagere Waren am Vorratsregal ein.":"Tippe auf eine Station oder den Eingang.";
  if(h!==this.lastNear){this.lastNear=h;this.onNear(h);window.alchemistUpdateContext?.();for(let st of this.currentStations()){this.validLabels.get(st.id)?.classList.toggle("near",st.id===active);document.querySelector(`[data-go="${st.id}"]`)?.classList.toggle("active",st.id===active)}}
  this.drawCourtyard(t,dt);requestAnimationFrame(next=>this.loop(next));
 }
 walkNpc(p,target,dt){if(!p.goal||dist(p.goal,target)>3){p.goal={...target};p.path=pathfind(p,target)}if(!p.path?.length){p.moving=false;return}let q=p.path[0],d=dist(p,q),step=220*dt;if(d<=Math.max(1,step)){p.x=q.x;p.y=q.y;p.path.shift()}else{let dx=(q.x-p.x)/d,dy=(q.y-p.y)/d;p.x+=dx*step;p.y+=dy*step;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}p.moving=!!p.path.length;if(!p.moving)p.dir="south"}
}


// ----- world-draw.js -----
"use strict";
// Alles, was in der Spielwelt gezeichnet wird.
class ShopWorld extends WorldCore{
 particle(x,y,text,color="#ffe6aa"){this.particles.push({x,y,text,color,time:performance.now(),life:1900})}
 drawSprite(p,color,isPlayer,t){let c=this.ctx,bob=p.moving?Math.sin(t/85)*2:0,y=p.y+bob; c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(p.x,p.y-2,26,10,0,0,Math.PI*2);c.fill();
  const img=isPlayer?this.sprite[p.dir||"south"]:this.characterSprites.get(Characters.actor(p));if(img?.complete&&img.naturalWidth){let h=isPlayer?112:p.clerk?112:101,w=h*img.naturalWidth/img.naturalHeight;c.imageSmoothingEnabled=false;
   // Animate the feet separately from the body; idle frames remain crisp.
   if(p.moving&&isPlayer){let iw=img.naturalWidth,ih=img.naturalHeight,cut=Math.round(ih*.83),dh=h*cut/ih,foot=h-dh,shift=Math.sin(t/80)*3,half=Math.floor(iw/2);c.drawImage(img,0,0,iw,cut,p.x-w/2,y-h,w,dh);c.drawImage(img,0,cut,half,ih-cut,p.x-w/2+shift,y-foot-shift/2,w*half/iw,foot+shift/2);c.drawImage(img,half,cut,iw-half,ih-cut,p.x-w/2+w*half/iw-shift,y-foot+shift/2,w*(iw-half)/iw,foot-shift/2);
   }else{if(!isPlayer&&p.dir==="west"){c.translate(p.x,0);c.scale(-1,1);c.drawImage(img,-w/2,y-h,w,h);c.scale(-1,1);c.translate(-p.x,0)}else{const br=p.moving?0:Math.sin(t/900+(p.x||0)*.05)*1.1;c.drawImage(img,p.x-w/2,y-h-br,w,h+br)}}
  }else{
   // Hand-drawn compact pixel sprites for customers and fallback avatar.
   const x=Math.round(p.x/2)*2,y0=Math.round(y/2)*2;
   let rect=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y0+dy,w,h)};
   let step=p.moving?Math.floor(t/110)%2:0,back=p.dir==="north",side=p.dir==="east"||p.dir==="west";
   rect(-16,-11-(step?3:0),13,10,"#33241a");rect(3,-11-(step?0:3),13,10,"#33241a");rect(-20,-47,40,36,"#1b241b");rect(-18,-45,36,32,color);rect(-24,-40,8,20,color);rect(16,-40,8,20,color);rect(-23,-24,7,9,"#d4ab80");rect(16,-24,7,9,"#d4ab80");rect(-16,-18,32,5,"#b39250");rect(-3,-42,6,26,"#d2b778");rect(-13,-72,26,27,"#4c3525");rect(-12,-66,24,22,back?"#573d2b":"#d6a77a");rect(-14,-72,28,8,"#453023");rect(-16,-68,5,11,"#453023");rect(10,-68,5,11,"#453023");if(!back){rect(-7,-57,4,4,"#25231f");rect(3,-57,4,4,"#25231f");rect(-6,-47,12,4,"#8c5a3e")};if(side){rect(p.dir==="east"?7:-12,-59,5,4,"#312c22")}
  }if(isPlayer){c.font="bold 15px AlchText,sans-serif";let txt="DU";c.textAlign="center";c.fillStyle="#1d140de8";c.fillRect(p.x-20,y-123,40,20);c.fillStyle="#f1d89c";c.fillText(txt,p.x,y-108)}c.restore();
 }
 drawBottle(c,x,y,color,scale=1){const im=Puzzles.flask(color);if(!im)return;c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle="#130f0a70";c.beginPath();c.ellipse(0,1,11,3,0,0,Math.PI*2);c.fill();c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(im,-11.4,-29,22.8,31);c.restore()}
 drawStock(c,shop){
  const stock=shop.stock||[],ids=[];
  // At most 20 visible bottles, balanced across genuinely stocked varieties.
  for(let pass=0;ids.length<20;pass++){let added=false;for(let i=0;i<stock.length&&ids.length<20;i++)if(stock[i]>pass){ids.push(i);added=true}if(!added)break}
  const slots=[...Array.from({length:6},(_,i)=>[1038+i*31,101,1.08]),...Array.from({length:6},(_,i)=>[1038+i*31,154,1.08]),...Array.from({length:4},(_,i)=>[608+i*46,481,1.16]),...Array.from({length:4},(_,i)=>[874+i*35,478,1.10])];
  const order=[0,12,1,16,2,13,3,17,4,14,5,18,6,15,7,19,8,9,10,11];ids.forEach((id,i)=>{const [x,y,z]=slots[order[i]],item=ITEMS[id],color=item?.glow||item?.color||["#7dbb89","#e5bd64","#a38bbd","#91c7cd","#dc8875","#d7dd92"][id%6];this.drawBottle(c,x,y,color,z)})
 }
 drawStaffWork(c,p,t){if(!p.clerk||!p.work||p.moving)return;const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,phase=reduced?0:t/260;let x=p.x+(p.dir==="west"?-1:1)*27,y=p.y-49+Math.sin(phase)*5;c.save();if(p.role==="garden"){for(let j=0;j<3;j++){c.fillStyle="#9dd9df";c.globalAlpha=.55;c.beginPath();c.arc(x+5+j*4,y+12+j*4+(reduced?0:(t/80+j*3)%9),2.5,0,Math.PI*2);c.fill()}}else if(p.role==="sales"){c.fillStyle="#edca7d";c.strokeStyle="#78562d";c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,7,5,0,0,Math.PI*2);c.fill();c.stroke()}else if(p.role==="stock")this.drawBottle(c,x,y,"#93d7a1",.62);else if(p.role==="supply"){c.fillStyle="#b18d58";c.fillRect(x-9,y-9,18,16);c.strokeStyle="#61482f";c.strokeRect(x-9,y-9,18,16);c.fillStyle="#7cb477";c.fillRect(x-5,y-12,9,6)}c.restore()}
 drawAtmosphere(c,t,shop,yard=false){
  // Draw into the existing canvas, behind actors and labels; no extra GPU layer.
  const reduced=typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phase=reduced?0:t/1000,day=clamp((shop.dayElapsed||0)/240000,0,1),dusk=shop.evening?1:Math.max(0,(day-.7)/.3)*.65;
  c.save();
  const morning=Math.max(0,1-day/.38)*(shop.evening?0:1);if(morning){c.fillStyle="rgba(255,195,112,"+(morning*.16).toFixed(3)+")";c.fillRect(0,0,WORLD_W,WORLD_H)}
  if(dusk>0){c.fillStyle="rgba(13,25,48,"+(dusk*(yard?.39:.24)).toFixed(3)+")";c.fillRect(0,0,WORLD_W,WORLD_H)}
  const halo=(x,y,r,strength,color)=>{
   const glow=c.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,"rgba("+color+","+strength.toFixed(3)+")");glow.addColorStop(.55,"rgba("+color+","+(strength*.35).toFixed(3)+")");glow.addColorStop(1,"rgba("+color+",0)");c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
  };
  if(yard){
   halo(566,230,190,.12+dusk*.15,"255,188,100");halo(970,230,190,.12+dusk*.15,"255,188,100");
  }else{
   halo(759,161,205,.14+(shop.devices?.brew?.end>Date.now()?.07:0)+.025*Math.sin(phase*3),"145,240,175");
   halo(737,504,280,.075+dusk*.13+.015*Math.sin(phase*2),"255,189,101");
   halo(768,915,215,.12+dusk*.08,"255,204,120");
   if(shop.devices?.refine)halo(152,445,165,.13+.04*Math.sin(phase*2),"195,146,255");
  }
  for(let i=0;i<18;i++){
   let f=(phase*.027+i*.173)%1,x=120+(i*179)%1280+Math.sin(phase*.24+i)*22,y=150+(i*67)%700-f*48;
   c.globalAlpha=(.06+Math.sin(f*Math.PI)*.17)*(yard?.8:1);
   c.fillStyle=i%4?"#ffeac4":"#c0f1b1";c.beginPath();c.arc(x,y,1.3+(i%3)*.65,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 draw(t,dt){let c=this.ctx;c.clearRect(0,0,WORLD_W,WORLD_H);
  let shop=this.getShop(),customers=this.getCustomers();
  Workshop.draw(c,shop,this.getLabor(),this.upgradeArt);
  this.drawStock(c,shop);
  this.drawAtmosphere(c,t,shop);
  this.drawEcho(c,shop,t);CaseUI.floor(c,t);Extend.paint("shopFloor",c,t);
  // Animated light, steam, and collection markers stay visible while the player walks away.
  let glow=c.createRadialGradient(760,156,6,760,156,90);glow.addColorStop(0,"#a2ffe62b");glow.addColorStop(1,"#63efd400");c.fillStyle=glow;c.fillRect(665,60,190,190);
  for(let i=0;i<6;i++){let f=((t/1200+i/6)%1);c.globalAlpha=(1-f)*.38;c.fillStyle=shop.devices?.brew?"#a8ffe5":"#a8d7a1";c.beginPath();c.arc(734+i*9+Math.sin(f*3+i)*8,150-f*72,3+f*10,0,Math.PI*2);c.fill()}c.globalAlpha=1;
  for(let [key,d] of Object.entries(shop.devices||{}).filter(([,d])=>!!d)){if(key==="refine"&&!shop.up?.refinery)continue;let st=STATIONS.find(x=>x.id===key),pct=clamp((Date.now()-d.start)/(d.end-d.start),0,1);c.fillStyle="#1d140ded";c.fillRect(st.lx-66,st.ly+29,132,15);c.fillStyle=pct===1?"#eac56e":"#95e0b5";c.fillRect(st.lx-62,st.ly+33,124*pct,7);if(pct===1){c.font="bold 22px AlchText,sans-serif";c.fillStyle="#ffdda0";c.textAlign="center";c.fillText("✦ Bereit",st.lx,st.ly+68)}}
  const target=this.destination?STATIONS.find(s=>s.id===this.destination):this.customerApproach;if(target){c.save();c.strokeStyle=this.customerDestination!==null?"#9ff4cbe0":"#f7d58ec0";c.lineWidth=3;c.beginPath();c.ellipse(target.x,target.y+4,29+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke();if(this.customerDestination!==null){c.setLineDash([6,7]);c.beginPath();c.ellipse(target.x,target.y+4,42,19,0,0,Math.PI*2);c.stroke()}c.restore()}
  let actors=this.advanceInteriorActors(shop,customers,dt);
  actors.sort((a,b)=>a.y-b.y).forEach(p=>{if(p.prop){p.prop(c,t);return}const selected=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.selectedCustomer,hovered=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.hoverCustomer;
   if(p.clerk){c.save();c.strokeStyle="#c2dda2";c.fillStyle="#a5d59a32";c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-2,30,12,0,0,Math.PI*2);c.fill();c.stroke();c.restore()}
   if(selected||hovered){c.save();c.fillStyle=selected?"#e6c87735":"#c5edcd25";c.strokeStyle=selected?"#ffe1a0":"#badac2";c.lineWidth=selected?3:2;c.beginPath();c.ellipse(p.x,p.y-2,33,12,0,0,Math.PI*2);c.fill();c.stroke();if(selected){c.globalAlpha=.55+.3*Math.sin(t/280);c.beginPath();c.ellipse(p.x,p.y-2,42,16,0,0,Math.PI*2);c.stroke()}c.restore()}
   this.drawSprite(p,p.color||"#517e54",p===this.player,t);this.drawStaffWork(c,p,t);
  });
  this.staffNameRects=[];
  actors.filter(p=>!p.prop).forEach(p=>{const selected=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.selectedCustomer,hovered=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.hoverCustomer;
   if(p!==this.player&&!p.exit){if(!p.clerk&&!this.customerSignGeometry(p).visible)return;c.save();c.font="bold 16px AlchText,sans-serif";c.textAlign="center";let name=p.clerk?(p.staffName||"Helfer"):p.name;let w=c.measureText(name).width+14,sign=p.clerk?null:this.customerSignGeometry(p),nameX=sign?.x??p.x,nameY=sign?sign.top+43:p.y-128;if(p.clerk)[nameX,nameY]=this.staffLabelAnchor(p,w);c.fillStyle=p.clerk?"#4a3320f0":selected?"#5a4120f5":hovered?"#3a281af0":"#1d140de6";c.fillRect(nameX-w/2,nameY,w,20);if(selected||hovered){c.strokeStyle=selected?"#f6cf83":"#b3dcc1";c.lineWidth=1.5;c.strokeRect(nameX-w/2,nameY,w,20)}c.fillStyle=selected?"#fff1c8":"#e9ddbd";c.fillText(name,nameX,nameY+15);
    if(!p.clerk&&!p.guest){let text=(sign.dir?sign.dir+" ":"")+this.orderText(p),bw=sign.bw,ready=!p.wish&&avail(p.item)>=p.qty;let left=sign.x-bw/2,top=sign.top,signX=sign.x;
     c.fillStyle=ready?"#d1ebbd":selected?"#ffe3a2":"#f2dfb6";c.fillRect(left,top,bw,31);c.strokeStyle=ready?"#659254":"#8f794b";c.lineWidth=2;c.strokeRect(left,top,bw,31);c.beginPath();c.moveTo(signX-6,top+31);c.lineTo(signX+6,top+31);c.lineTo(signX,top+37);c.fill();c.fillStyle="#2b271a";c.font="bold 19px AlchText,sans-serif";c.fillText(text,signX,top+21,bw-10);const q=customers.find(q=>q.uid===p.uid);if(patienceWarning(q)){c.fillStyle="#a2412a";c.fillRect(left,top-23,bw,21);c.fillStyle="#fff1d2";c.font="bold 17px AlchText,sans-serif";c.fillText("⚠ Noch "+Math.ceil(q.patience/1000)+" s",signX,top-7,bw-8)}}
c.restore()}
  });
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(let p of this.particles){let f=(t-p.time)/p.life;c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#1a2417";c.lineWidth=4;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 advanceInteriorActors(shop,customers,dt){
  let live=new Set(customers.map(q=>q.uid));
  for(let [uid,p] of this.npc){if(!live.has(uid)){this.departures.push({...p,exit:true});this.npc.delete(uid)}}
  if(this.selectedCustomer!==null&&!live.has(this.selectedCustomer))this.clearCustomer();
  if(this.hoverCustomer!==null&&!live.has(this.hoverCustomer)){this.hoverCustomer=null;this.viewport.style.cursor=""}
  customers.forEach((q,i)=>{if(!this.npc.has(q.uid))this.npc.set(q.uid,{uid:q.uid,x:768,y:978,dir:"north",moving:true,color:q.color,name:q.name,item:q.item,qty:q.qty,wish:q.wish,path:[]});let p=this.npc.get(q.uid);p.target=CUSTOMER_TARGETS[Math.min(i,CUSTOMER_TARGETS.length-1)];p.name=q.name;p.qty=q.qty;p.item=q.item;this.walkNpc(p,p.target,dt)});
  this.departures.forEach(p=>{this.walkNpc(p,{x:768,y:984},dt)});this.departures=this.departures.filter(p=>dist(p,{x:768,y:984})>8);
  let actors=[...this.npc.values(),...this.departures];if(!this.inCourtyard)actors.push(this.player);
  const guest=typeof Find!=="undefined"?Find.actor(this,dt):null;if(guest){actors.push(guest);this.guestActor=guest}else this.guestActor=null;actors.push(...MissionUI.actors(this,dt),...CaseUI.actors(this,dt),...Extend.actors("shop",dt));
  const staff=Enterprise.roster(shop).filter(p=>p.role!=="garden"),staffIds=new Set(staff.map(p=>p.id));
  for(const id of this.staffActors.keys())if(!staffIds.has(id))this.staffActors.delete(id);
  this.clerkActor=null;
  // Reserve distinct walkable positions; two workers with the same role use separate slots.
  const posts=[{x:350,y:390},{x:500,y:400},{x:650,y:400},{x:800,y:400},{x:950,y:400},{x:1100,y:390},{x:1230,y:400}];
  const preference={sales:800,stock:1100,supply:350,idle:950};
  const used=[];
  staff.forEach((worker,i)=>{
   const preferred=preference[worker.role]||950;
   const home=posts.filter(a=>validPoint(a.x,a.y)&&!used.includes(a)).sort((a,b)=>Math.abs(a.x-preferred)-Math.abs(b.x-preferred))[0]||posts[i%posts.length];used.push(home);
   let p=this.staffActors.get(worker.id);
   if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)){p={...home,dir:"south",color:"#8f9365",clerk:true,moving:false,path:[]};this.staffActors.set(worker.id,p)}
   p.staffName=worker.name;p.role=worker.role;
   if(worker.id==="jorin")this.clerkActor=p;
   const now=Date.now();
   let ready=customers.some(q=>shop.stock?.[q.item]>=q.qty);p.work=worker.role==="sales"?(now-shop.lastClerk<3000||ready):worker.role==="stock"?now-shop.lastRestock<2200:worker.role==="supply"?now-Enterprise.state(shop).lastSupply<2400:false;
   let target={x:home.x,y:p.work&&worker.role!=="sales"?350:home.y};
   this.walkNpc(p,target,dt);actors.push(p);
  });
  return actors;
 }
 drawCourtyard(t,dt){
  if(this.inGarden){this.drawGarden(t,dt);return}
  if(this.inVillage||this.inAnnex){this.drawVillageRoom(t,dt);return}
  if(this.inForest){this.drawForest(t,dt);return}
  const c=this.ctx,shop=this.getShop(),customers=this.getCustomers();
  this.advanceInteriorActors(shop,customers,dt);
  c.clearRect(0,0,WORLD_W,WORLD_H);
  // A deliberately painted fallback also makes the yard playable before the
  // image is loaded — no network dependency other than the local game bundle.
  if(this.yardArt?.complete&&this.yardArt.naturalWidth){/* Permanent background layer. */}
  else if(this.courtyardArt.complete&&this.courtyardArt.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(this.courtyardArt,0,0,WORLD_W,WORLD_H)}
  else{
   c.fillStyle="#3b4235";c.fillRect(0,0,WORLD_W,WORLD_H);
   c.fillStyle="#544536";c.fillRect(0,0,WORLD_W,320);
   for(let j=0;j<20;j++)for(let i=0;i<30;i++){const x=i*58+(j%2)*29,y=320+j*36,k=(i*17+j*11)%4;c.fillStyle=["#797365","#726c5e","#827765","#69685d"][k];c.fillRect(x+3,y+3,54,32)}
   for(let j=0;j<7;j++)for(let i=0;i<18;i++){let x=i*95+(j%2)*48,y=j*46;c.fillStyle=["#4b4032","#504435","#62503d"][(i+j*2)%3];c.fillRect(x+2,y+2,91,42)}
   c.fillStyle="#302823";c.fillRect(679,116,178,204);c.fillStyle="#6a4e36";c.fillRect(693,132,150,187);c.strokeStyle="#cdaa6b";c.lineWidth=7;c.strokeRect(692,131,152,188);
   c.fillStyle="#e0b36b";c.beginPath();c.arc(818,245,7,0,Math.PI*2);c.fill();
   for(let x of [180,465,1070,1350]){c.fillStyle="#335b42";c.fillRect(x-58,110,116,116);c.strokeStyle="#a08b60";c.lineWidth=12;c.strokeRect(x-58,110,116,116);c.fillStyle="#e7bc6c";c.fillRect(x-47,120,31,34);c.fillRect(x+16,172,31,42)}
   for(let i=0;i<120;i++){let x=(i%2?110:1415)+Math.sin(i*37)*150,y=340+(i*137)%662;c.fillStyle=["#243d28","#365734","#5a7641","#8a8b4b"][(i*7)%4];c.beginPath();c.arc(x,y,18+(i*13)%31,0,Math.PI*2);c.fill()}
   c.fillStyle="#765131";c.fillRect(1174,378,113,102);c.fillStyle="#bca161";c.fillRect(1164,377,132,21);c.strokeStyle="#cea668";c.lineWidth=5;c.strokeRect(1180,404,103,63);c.fillStyle="#211d16";c.fillRect(1197,420,68,12);
  }
  this.drawAtmosphere(c,t,shop,true);
  if(typeof Find!=="undefined"&&Find.rain())this.drawRain(c,t,Find.has()?null:Find.spot());else if(Ambience.rainy(shop))Ambience.rain(c,t);
  const shade=c.createRadialGradient(768,610,140,768,610,850);shade.addColorStop(0,"#0000");shade.addColorStop(1,"#11231848");c.fillStyle=shade;c.fillRect(0,0,WORLD_W,WORLD_H);
  if(this.destination){const target=this.currentStations().find(s=>s.id===this.destination);if(target){c.save();c.strokeStyle="#ffdc9b";c.lineWidth=3;c.beginPath();c.ellipse(target.x,target.y+4,30+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke();c.restore()}}
  CaseUI.outside(c,t);Extend.paint("yard",c,t);const people=[this.player];
  if(this.visitorAvailable)people.push({...VISITOR_POSITION,dir:"east",moving:false,name:this.visitorLabel,color:"#b28c58"});
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);if(p!==this.player){c.save();c.strokeStyle="#e0c77c";c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-2,30,12,0,0,Math.PI*2);c.stroke();c.restore()}});
  if(Ambience.rainy(shop))Ambience.rain(c,t,true);
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#192316";c.lineWidth=4;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 // Nasser Hof. Über dem Glutstein bleibt eine Stelle trocken: kein Tropfen, keine Pfütze, nur etwas Dunst.
 drawRain(c,t,spot){const rx=62,ry=34;
  c.save();c.beginPath();c.rect(0,0,WORLD_W,WORLD_H);if(spot){c.moveTo(spot.x+rx,spot.y);c.ellipse(spot.x,spot.y,rx,ry,0,0,Math.PI*2)}
  c.fillStyle="#10203a5c";c.fill("evenodd");
  if(spot){c.fillStyle="#e9eef21c";for(let i=0;i<4;i++){const f=(t/2600+i/4)%1;c.beginPath();c.ellipse(spot.x-20+i*13+Math.sin(f*5+i)*7,spot.y-f*70,5+f*13,4+f*9,0,0,Math.PI*2);c.fill()}}
  c.strokeStyle="#cfe2ff8c";c.lineWidth=2;c.beginPath();
  for(let i=0;i<260;i++){const x=(i*397)%WORLD_W,y=(i*263+t*.9+(i%7)*31)%WORLD_H;if(spot&&Math.abs(x-spot.x)<rx+8&&y>spot.y-230&&y<spot.y+ry)continue;c.moveTo(x,y);c.lineTo(x-7,y+24)}
  c.stroke();
  c.strokeStyle="#cfe2ff55";c.beginPath();for(let i=0;i<34;i++){const x=(i*461)%WORLD_W,y=330+(i*211)%680,f=((t/650+i*.37)%1);if(spot&&Math.hypot(x-spot.x,(y-spot.y)*1.8)<rx+20)continue;c.moveTo(x+3+f*14,y);c.ellipse(x,y,3+f*14,1+f*5,0,0,Math.PI*2)}c.stroke();
  c.restore();
 }
 // The old host leaves before a new one walks in. Never spawn at the player's interaction point.
 forestHostReady(q){return !q||!this.forestHostInitialized||!!this.forestHostActor&&this.forestHostActor.id===q.id&&dist(this.forestHostActor,FOREST_HOST_HOME)<=2}
 advanceForestHost(q,dt){
  const make=(from)=>({...from,id:q.id,name:q.person,dir:"south",moving:false,color:"#b28c58"});
  if(!this.forestHostInitialized){this.forestHostInitialized=true;this.forestHostActor=q?make(FOREST_HOST_HOME):null}
  let a=this.forestHostActor;
  if(!a&&q){a=this.forestHostActor=make(FOREST_HOST_ENTRANCE)}
  if(!a)return null;
  const departing=a.id!==q?.id,target=departing?FOREST_HOST_ENTRANCE:FOREST_HOST_HOME,d=dist(a,target),step=210*dt;
  a.moving=d>2;a.dir=a.moving?(target.x<a.x?"west":"east"):"south";
  if(d<=Math.max(1,step)){Object.assign(a,target);a.moving=false;if(departing){this.forestHostActor=q?make(FOREST_HOST_ENTRANCE):null;return this.forestHostActor}}
  else {a.x+=(target.x-a.x)*step/d;a.y+=(target.y-a.y)*step/d}
  return a;
 }
 syncForestArt(){const stage=Forest.shown(this.getShop()),area=this.forestArea||"clearing",key=area==="clearing"?String(stage):area;if(this.forestArt&&this.forestArt.dataset.stage!==key){this.forestArt.dataset.stage=key;this.forestArt.src=area==="clearing"?Forest.art(stage):"assets/forest-"+(area==="lake"?"mist":area)+".webp";this.forestArt.alt=Expedition.areas[area].name;if(area==="clearing"&&stage<3){this.forestNextArt=new Image();this.forestNextArt.src=Forest.art(stage+1)}}}
 drawForest(t,dt){
  const c=this.ctx,shop=this.getShop(),q=this.forestArea==="clearing"&&!Night.active(shop)&&!Mission.active(shop)?forestHostQuest(shop):null;this.syncForestArt();
  this.advanceInteriorActors(shop,this.getCustomers(),dt);c.clearRect(0,0,WORLD_W,WORLD_H);
  if(!this.forestArt?.complete||!this.forestArt.naturalWidth){c.fillStyle="#3c4830";c.fillRect(0,0,WORLD_W,WORLD_H)}
  
  for(const st of this.currentStations()){if(!Night.marked(shop,st.id)&&!Story.target(shop,st.id)&&!(Expedition.required(shop)&&Expedition.primaryNode(shop)===st.id))continue;Puzzles.trail(c,t,st.x,st.y)}
  const trace=forestTrace(shop,this.forestArea||"clearing");if(trace)Puzzles.trail(c,t,trace.x,trace.y,Night.active(shop)?"#b9c8ff":"#f5d992");
  const wasReady=this.forestHostReady(q),people=[this.player],host=this.forestArea==="clearing"?this.advanceForestHost(q,dt):null;if(host)people.push(host);people.push(...Night.actors(shop,this.forestArea||"clearing",this.player,dt),...Puzzles.actors(shop,this.forestArea||"clearing"),...Mission.actors(shop,this.forestArea||"clearing"),...Extend.actors("forest",dt));if(wasReady!==this.forestHostReady(q)){refreshStory();if(drawer==="forestKeeper")renderDrawer(true)}
  if(this.forestArea==="mist")this.drawOpenGate(c,t,shop);
  Puzzles.ground(c,t,shop,this.forestArea||"clearing");
  Night.ground(c,t,shop,this.forestArea||"clearing");
  Extend.paint("forestGround",c,t,this.forestArea||"clearing");Mission.ground(c,t,shop,this.forestArea||"clearing");
  Ambience.ground(c,t,shop,this.forestArea||"clearing");
  people.sort((a,b)=>a.y-b.y).forEach(p=>p.prop?p.prop(c,t):this.drawSprite(p,p.color||"#517e54",p===this.player,t));
  Ambience.air(c,t,shop,this.forestArea||"clearing");
  Night.draw(c,t,shop,this.forestArea||"clearing",this.player);
  Mission.draw(c,t,shop,this.forestArea||"clearing",this.player,this);CaseUI.forest(c,t,this.forestArea||"clearing");Extend.paint("forest",c,t,this.forestArea||"clearing");
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30,14,0,0,Math.PI*2);c.stroke()}}
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#192316";c.lineWidth=4;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 // Das Wegtor steht offen, sobald die drei Zeichen richtig liegen.
 drawOpenGate(c,t,shop){const a=shop.story?.active;if(!(shop.story?.done?.includes("lantern")||a?.id==="lantern"&&a.expedition?.solved))return;
  const art=this.forestArt,k=art?.naturalWidth?art.naturalWidth/WORLD_W:0,L=700,R=892,T=76,B=308,M=(L+R)/2,arch=()=>{c.beginPath();c.moveTo(L,B);c.lineTo(L,T+78);c.quadraticCurveTo(L+6,T+6,M,T);c.quadraticCurveTo(R-6,T+6,R,T+78);c.lineTo(R,B);c.closePath()};
  c.save();arch();c.clip();const g=c.createRadialGradient(M,B-60,10,M,B-80,190);g.addColorStop(0,"#ffe9ae");g.addColorStop(.35,"#a98a55");g.addColorStop(1,"#0b1416");c.fillStyle=g;c.fillRect(L,T,R-L,B-T);
  if(k){c.drawImage(art,L*k,T*k,(M-L)*k,(B-T)*k,L,T,28,B-T);c.drawImage(art,M*k,T*k,(R-M)*k,(B-T)*k,R-28,T,28,B-T)}
  c.globalAlpha=.7;c.fillStyle="#ffe7a8";for(let i=0;i<14;i++)c.fillRect(L+34+(i*47)%124,B-((t/40+i*29)%200),3,3);c.restore();
 }
 villagerHit(name,p){const id="hit"+name;let n=document.getElementById(id);if(!n){n=document.createElement("button");n.id=id;n.type="button";n.className="villagerHit";n.setAttribute("aria-label",name+" ansprechen");
   n.addEventListener("pointerdown",e=>e.stopPropagation());n.addEventListener("click",e=>{e.stopPropagation();villageTalk(name)});document.getElementById("world")?.appendChild(n)}
  n.hidden=!p||!this.inVillage;if(p){n.style.left=p.x+"px";n.style.top=p.y+"px"}}
 hideVillagers(){if(!this.inVillage)for(const n of document.querySelectorAll?.(".villagerHit")||[])n.hidden=true}
 // Was im Wald geschafft wurde, ist im Laden zu sehen; der Kessel zeigt, was er tut.
 drawEcho(c,shop,t){const done=shop.story?.done||[],orb=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};c.save();
  if(done.includes("lantern")){const x=925,y=170;orb(x,y,70,"#ffd27a80");Puzzles.place(c,"haengelaterne",x,y+32,92)}
  if(done.includes("roots")){Puzzles.place(c,"setzling-topf",610,213,80)}
  if(done.includes("heart"))orb(760,70+Math.sin(t/900)*6,38,"#b8f5ffcc");
  Keepsakes.draw(c,shop,t);const d=shop.devices?.brew;if(d&&d.mode&&Date.now()<d.end)Keepsakes.resonance(c,d.mode,t);if(d){const hue=["#8fe39a","#ffe59a","#ff9a6a","#9ad8ff","#c9a6ff","#e6e6e6"];for(let i=0;i<14;i++){const f=(t/900+i/14)%1;c.globalAlpha=1-f;c.fillStyle=hue[(d.mix?.[i%2]??i)%hue.length];c.beginPath();c.arc(762+Math.sin(i*2.3+f*4)*34,205-f*110,3+(i%3)*2,0,Math.PI*2);c.fill()}}
  c.restore();
 }
 drawVillageRoom(t,dt){
  const c=this.ctx,shop=this.getShop();this.advanceInteriorActors(shop,this.getCustomers(),dt);c.clearRect(0,0,WORLD_W,WORLD_H);
  this.drawAtmosphere(c,t,shop,this.inVillage);
  const people=[this.player];
  if(this.inVillage){
   people.push({x:325,y:480,dir:"south",moving:false,name:"Nahla"},{x:1150,y:480,dir:"south",moving:false,name:"Bran"});
   const p=t/6500;people.push({x:470+170*Math.sin(p),y:710+70*Math.cos(p*.6),dir:Math.cos(p)>0?"east":"west",moving:true,name:"Lior"});if(shop.day>=2)people.push({x:1080+130*Math.sin(p*.7+2),y:770+65*Math.sin(p*.8),dir:Math.cos(p*.7+2)>0?"east":"west",moving:true,name:"Mira"});
   for(const who of ["Nahla","Bran","Lior","Mira"])this.villagerHit(who,people.find(z=>z.name===who));
   CaseUI.outside(c,t);people.push(...CaseUI.villagers());this.villagerHit("Veit",people.find(z=>z.name==="Veit"));people.push(...Extend.actors("village",0));Extend.paint("village",c,t);Lights.draw(c,t);
  }else{
   // Extra bins and brass bands visibly appear after paid warehouse expansions.
   const v=Village.state(shop),crate=(x,y,w,h)=>{
    const d=Math.round(w*.22),face=h*.72,poly=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.fill()};
    c.save();c.fillStyle="#140f0b77";c.beginPath();c.ellipse(x+w*.58,y+h+5,w*.66,h*.25,0,0,Math.PI*2);c.fill();
    if(this.annexArt?.complete&&this.annexArt.naturalWidth===1536){c.imageSmoothingEnabled=true;c.drawImage(this.annexArt,366,190,79,86,x,y,w,h);c.restore();return}
    poly([[x,y+d],[x+w-d,y+d],[x+w-d,y+face+d],[x,y+face+d]],"#85552f");
    poly([[x+w-d,y+d],[x+w,y],[x+w,y+face],[x+w-d,y+face+d]],"#51321d");
    poly([[x,y+d],[x+d,y],[x+w,y],[x+w-d,y+d]],"#b38850");
    c.strokeStyle="#4a2d1b";c.lineWidth=2;for(let j=1;j<3;j++){c.beginPath();c.moveTo(x,y+d+face*j/3);c.lineTo(x+w-d,y+d+face*j/3);c.stroke()}
    c.strokeStyle="#bc9259";c.lineWidth=5;c.strokeRect(x+3,y+d+3,w-d-6,face-6);c.beginPath();c.moveTo(x+4,y+d+face-4);c.lineTo(x+w-d-4,y+d+4);c.stroke();
    c.fillStyle="#cbb07a";c.fillRect(x+(w-d)/2-5,y+d+6,10,7);c.restore();
   };
   for(let i=0;i<Math.max(0,v.annex-1);i++){crate(105+i*55,540+i*86,74,68);crate(1310-i*45,590+i*86,82,74)}
   let filled=v.bins.reduce((a,b)=>a+b,0);if(filled){let count=Math.min(5,Math.ceil(filled/Math.max(1,Village.capacity(shop))*5));for(let i=0;i<count;i++)crate(1020+i*55,396,47,37)}
  }
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke()}}
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);if(p.name){c.save();c.font="bold 17px AlchText,sans-serif";let w=c.measureText(p.name).width+14;c.fillStyle="#1d140de6";c.fillRect(p.x-w/2,p.y-127,w,22);c.fillStyle="#f2dfa6";c.textAlign="center";c.fillText(p.name,p.x,p.y-111);c.restore();CaseUI.marker(c,p,t)}});
  if(this.inVillage&&Ambience.rainy(shop))Ambience.rain(c,t);
 }
 drawGarden(t,dt){
  const c=this.ctx,shop=this.getShop(),g=Enterprise.state(shop).garden,now=Date.now();this.advanceInteriorActors(shop,this.getCustomers(),dt);
  c.clearRect(0,0,WORLD_W,WORLD_H);
  this.drawAtmosphere(c,t,shop,true);
  g.plots.forEach((crop,i)=>{
   if(!crop||i>=g.beds)return;
   let b=GARDEN_BEDS[i],stage=clamp((now-crop.start)/(crop.end-crop.start),.04,1);
   c.save();for(let j=0;j<8;j++){
    const row=Math.floor(j/4),col=j%4,x=b.x+32+col*(b.w-64)/3+Math.sin(j*12.7+i)*5+(row?9:-5),y=b.y+34+row*(b.h-44);
    drawPlant(c,x,y,crop.material,stage,j+i*8,crop.watered&&j%3===0);
   }c.restore()
  });
  const staff=Enterprise.workers(shop,"garden"),people=[this.player];staff.forEach((w,i)=>{const a=t/2200+i*2.7,active=g.plots.map((p,j)=>p?j:null).filter(j=>j!==null),bed=active.length?active[i%active.length]:i%g.beds,b=GARDEN_BEDS[bed],left=bed%2===0,working=Math.sin(a)>.2&&active.length>0,offset=Math.max(0,.2-Math.sin(a))*55;people.push({x:left?b.x+b.w+45+offset:b.x-45-offset,y:b.y+b.h+10,dir:left?"west":"east",moving:!working,work:working,role:"garden",clerk:true,staffName:w.name,color:"#8f9365"})});
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);this.drawStaffWork(c,p,t);if(p.staffName){c.save();c.font="bold 17px AlchText,sans-serif";c.textAlign="center";let label=p.staffName+" · Garten",w=c.measureText(label).width+14;c.fillStyle="#4a3320f0";c.fillRect(p.x-w/2,p.y-128,w,23);c.fillStyle="#f1e8c5";c.fillText(label,p.x,p.y-111);c.restore()}});
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30,14,0,0,Math.PI*2);c.stroke()}}
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
}

// Pixel-Pflanzen: gezackte Blätter mit Umriss und Mittelrippe, je Art eigene Blüte.
// Keimling, halb gewachsen, reif. Dazwischen wächst die Pflanze sichtbar weiter.
function drawPlant(c,x,y,kind,stage,seed,wet){
 const ripe=stage>=.75,name=stage<.25?"keimling":!ripe?"halb":kind===5?"silberwurzel":kind===6?"traumbluete":"moos",h=(stage<.25?15+stage*24:ripe?46+stage*12:22+stage*30)*(1+(seed%3-1)*.05);
 c.fillStyle="#0004";c.beginPath();c.ellipse(x,y+3,stage<.25?9:15,4,0,0,Math.PI*2);c.fill();
 Puzzles.place(c,"pflanze-"+name,x,y+5,h);
 if(wet){c.fillStyle="#c9f2fa";for(const [dx,dy] of [[-7,-.34],[6,-.5]]){c.beginPath();c.ellipse(x+dx,y+h*dy,1.7,2.6,0,0,Math.PI*2);c.fill()}}
}


// ----- tutorial.js -----
"use strict";
// A practice session is deliberately isolated from the real game.
// Online übergibt die Startseite die Auswahl in ALCHEMIST_QUERY, offline steht sie in der Adresse.
const URL_MODE=new URLSearchParams(window.ALCHEMIST_QUERY??(typeof location==="undefined"?"":location.search));
// The dedicated public playtest page opts in by its HTML marker. Normal and offline pages do not.
const TESTER_SITE=document.documentElement.dataset?.defaultMode==="test";
const TEST_MODE=URL_MODE.get("test")==="1"||(TESTER_SITE&&!URL_MODE.has("test")&&URL_MODE.get("play")!=="1"&&URL_MODE.get("tutorial")!=="1"),TEST_KEY="alchemist-test-v1";
// The separate practice save now uses the exact normal simulation and integrated onboarding.
const PRACTICE_MODE=!TEST_MODE&&URL_MODE.get("tutorial")==="1";
const TRAINING_MODE=false; // legacy strict lesson flow retained for reference; no public mode uses it
const REAL_NOW=Date.now.bind(Date);let testSpeed=1,testAnchor=REAL_NOW(),testBase=testAnchor;
if(TEST_MODE){try{let old=JSON.parse(localStorage.getItem(TEST_KEY)||"null");testBase=Math.max(testBase,Number(old?.lastAt)||0)}catch{}Date.now=()=>Math.floor(testBase+(REAL_NOW()-testAnchor)*testSpeed)}
function setTestSpeed(speed){if(!TEST_MODE||![1,4,10].includes(speed))return false;testBase=Date.now();testAnchor=REAL_NOW();testSpeed=speed;return true}
const TUTORIAL_KEY="alchemist-practice-v1";
const SAVE_SLOT=(n=>Number.isInteger(n)&&n>=2&&n<=20?n:1)(Number(URL_MODE.get("slot")));
const NORMAL_KEY=SAVE_SLOT===1?"alchemist-0.3-normal":"alchemist-0.3-normal-slot-"+SAVE_SLOT;
const NEW_TRAFFIC=!TEST_MODE&&!PRACTICE_MODE&&["quiet","normal","busy"].includes(URL_MODE.get("traffic"))?URL_MODE.get("traffic"):"normal";
const LEGACY_KEY="alchemist-matter-v1";
const LESSONS=[
 {title:"Rohstoffe sammeln",station:"herbs",action:"Zum Rohstofflager",intro:"Tippe auf die markierte Station. Dein Alchemist läuft automatisch dorthin. Sammle dort wildes Mondmoos. Mineralien erhältst du am Dorfmarkt."},
 {title:"Dein erstes Elixier brauen",station:"brew",action:"Zum Kessel",intro:"Fluss am Kessel: Mondmoos + Sternensalz."},
 {title:"Das Elixier abholen",station:"brew",action:"Zum Kessel",intro:"Der Kessel arbeitet eigenständig. Warte, bis er fertig ist, und hole anschließend das Ergebnis ab."},
 {title:"Mit der Ware zur Theke",station:"counter",action:"Zur Theke",intro:"Du verkaufst direkt aus dem Rucksack. Geh zur Theke. Die Auslage schafft später Platz, und deine Helfer verkaufen daraus."},
 {title:"Den ersten Kunden bedienen",station:"counter",action:"Zur Theke",intro:"Lina wartet vor der Theke auf ihr Lebenslicht. Geh zur Verkaufstheke und bediene sie von der Arbeitsseite. Alternativ kannst du Lina direkt anklicken."},
 {title:"Der Skilltree",station:"research",action:"Zum Skilltree",intro:"Benutze dein Gold für bessere Ausrüstung. Kaufe den Sammelkorb im Skilltree."}
];
let lastGuide="";
function tutorialStage(){return TRAINING_MODE?Math.max(0,Math.min(LESSONS.length,s.tutorial?.step||0)):null}
function tutorialAdvance(){
 if(!TRAINING_MODE)return advanceIntro();
 if(!s.tutorial)s.tutorial={step:0};
 let stage=s.tutorial.step;
 // Advance only after an actual game action, never merely by opening a panel.
 if(stage===0&&s.lastGather>0)s.tutorial.step=1;
 else if(stage===1&&shop.devices.brew?.id===1&&shop.devices.brew.mode==="Fluss")s.tutorial.step=2;
 else if(stage===2&&bag(1)>=2)s.tutorial.step=3;
 else if(stage===3&&avail(1)>=2)s.tutorial.step=4;
 else if(stage===4&&shop.served>=1)s.tutorial.step=5;
 else if(stage===5&&level("satchel")>=1)s.tutorial.step=6;
 const changed=stage!==s.tutorial.step;
 if(changed){log(s.tutorial.step===6?"Tutorial abgeschlossen!":"Tutorial: "+LESSONS[stage].title+" abgeschlossen.");}
 return changed;
}
function guideDetail(stage=tutorialStage()){
 const lesson=LESSONS[stage];if(!lesson)return {text:"Geschafft! Die Tagesuhr läuft vier Minuten und Pause hält sie an. Mineralien kaufst du am Dorfmarkt; im echten Laden kannst du ab 1 Ruf ein Gewächshaus bauen. Dein normaler Spielstand bleibt unberührt.",target:null,action:"Zum normalen Spiel",showGo:true};
 let base={text:lesson.intro,target:lesson.station,action:lesson.action,showGo:drawer!==lesson.station,focus:null};
 if(stage===0&&drawer==="herbs")return {...base,text:"Sammle einmal täglich den gesamten wilden Mondmoos-Vorrat. Mineralien kaufst du am Dorfmarkt.",focus:"harvest"};
 if(stage===1&&!shop.devices.brew){const missing=missingIngredients(baseRecipe(1));if(missing.length)return {...base,text:shortageText(missing)+". Kaufe die Zutaten am Dorfmarkt.",target:"market",action:"Zum Markt",showGo:drawer!=="market",focus:drawer==="market"?"marketbuy:"+missing[0].id+":"+(s.gold>=marketCost(missing[0].id,5)?5:1):null};}
 if(stage===1&&drawer==="brew"){
  if(shop.devices.brew)return {...base,text:Date.now()>=shop.devices.brew.end?"Hole zuerst das fertige Gebräu ab.":"Warte, bis der Kessel fertig ist.",focus:Date.now()>=shop.devices.brew.end?"collect:brew":null};
  if(s.selection.length===2&&currentRecipe()?.id!==1||s.selection.length===1&&![0,1].includes(s.selection[0]))return {...base,text:"Leere die falsche Auswahl und wähle Mondmoos und Sternensalz.",focus:"clearSelection"};
  if(!s.selection.includes(0))return {...base,text:"Wähle jetzt Mondmoos als erste Zutat.",focus:"pick:0"};
  if(!s.selection.includes(1))return {...base,text:"Wähle jetzt Sternensalz als zweite Zutat.",focus:"pick:1"};
  if(s.mode!=="Fluss")return {...base,text:"„Fluss“ wählen. So entstehen zwei Elixiere.",focus:"mode:Fluss"};
  return {...base,text:"Alles vorbereitet! Tippe auf „Kessel bedienen“, um dein Lebenslicht zu brauen. Später liegen Rezepte von Besuchern oben im Rezeptbuch: antippen, und die Zutaten sind gewählt.",focus:"start"};
 }
 if(stage===2){let ready=shop.devices.brew&&Date.now()>=shop.devices.brew.end;
  return {...base,text:ready?"Dein Lebenslicht ist fertig! Gehe zum Kessel und tippe auf „Ergebnis abholen“.": "Dein Kessel arbeitet. Sobald er „Fertig!“ anzeigt, tippe ihn an und hole die beiden Elixiere ab.",showGo:drawer!=="brew",focus:ready&&drawer==="brew"?"collect:brew":null};
 }
 if(stage===3&&drawer==="shelf")return {...base,text:"Tippe auf „Alles einräumen“. Damit stehen die zwei Lebenslichter in der Auslage.",focus:"stockall"};
 if(stage===4&&(drawer==="counter"||drawer==="customer"))return {...base,showGo:false,text:avail(1)<2?"Du brauchst zwei Lebenslichter im Rucksack oder in der Auslage.":"Sobald Lina an der Theke angekommen ist, tippe auf „Bedienen“. Der Laden erhält Gold und Ruf.",focus:shop.queue[0]?"serve:"+shop.queue[0].uid:null};
 if(stage===5&&drawer==="research")return {...base,text:"Kaufe den verstärkten Sammelkorb für 35 Gold. Damit erhältst du beim Ernten künftig mehr Rohstoffe.",focus:"buy:satchel"};
 return base;
}
function renderTutorial(){
 if(!TRAINING_MODE){renderIntegratedTutorial();return;}
 const stage=tutorialStage(),lesson=LESSONS[stage],g=guideDetail(),done=stage>=LESSONS.length;
 $("tutorialBanner").hidden=false;document.body.classList.toggle("practice-done",done);
 $("coachProgress").textContent=done?"ÜBUNGSMODUS · ABGESCHLOSSEN":"ÜBUNGSMODUS · SCHRITT "+(stage+1)+" VON "+LESSONS.length;
 $("coachTitle").textContent=done?"✓ Tutorial abgeschlossen":lesson.title;
 $("coachText").textContent=g.text;
 $("coachAction").textContent=g.action;
 $("coachAction").hidden=!g.showGo&&!done;
 $("coachSteps").innerHTML=LESSONS.map((_,i)=>'<i class="'+(i<stage?"done":i===stage?"current":"")+'"></i>').join("");
 // The goal is also shown in a drawer, useful on mobile where the panel covers much of the map.
 let guide=$("drawerGuide");guide.hidden=!drawer||done;
 if(!guide.hidden){
  let html='<p>✦ <strong>Schritt '+(stage+1)+':</strong> '+g.text+'</p><button class="mobile-only icon-button guide-info" data-ui="guideinfo" aria-label="Vollständigen Tutorialhinweis lesen">i</button>'+(g.showGo?'<button class="btn small" data-ui="coachgo">'+g.action+"</button>":"");
  if(lastGuide!==html){guide.innerHTML=html;lastGuide=html}
 }
 document.querySelectorAll(".station.tutorial-target,.quick.tutorial-target,.guide-focus").forEach(el=>{el.classList.remove("tutorial-target","guide-focus")});
 if(!done&&g.target){let target=g.target;if(world?.inVillage&&g.target!=="market")target="villageExit";else if(world?.inCourtyard&&!world.inVillage)target=g.target==="market"?"village":"return";else if(!world?.inCourtyard&&g.target==="market")target="gate";document.querySelector('[data-station="'+target+'"]')?.classList.add("tutorial-target");document.querySelector('[data-go="'+target+'"]')?.classList.add("tutorial-target")}
 if(g.focus){let node=document.querySelector('#drawerBody [data-ui="'+g.focus+'"]');if(node&&!node.disabled)node.classList.add("guide-focus")}window.alchemistSyncDrawerPrimary?.()
}
function guideGo(){if(!TRAINING_MODE){integratedGuideGo();return;}let stage=tutorialStage();if(stage>=LESSONS.length){location.href="/";return}world.goto(guideDetail(stage).target||LESSONS[stage].station)}
function tutorialWelcome(){
 let link=$("tutorialLink");
 if(TRAINING_MODE){document.body.classList.add("practice");document.title="Tutorial — ALCHEMIST";$("gameTitle").textContent="Dein Übungsladen";link.textContent="Zum Spiel";link.href="/";renderTutorial()}
 else{if(PRACTICE_MODE){document.title="Übungsladen — ALCHEMIST";$("gameTitle").textContent="Dein Übungsladen";link.textContent="Zum Spiel";link.href="index.html?menu=1"}else{link.textContent="Tutorial";link.href="index.html?tutorial=1";link.onclick=e=>{e.preventDefault();help()}}renderIntegratedTutorial()}
}

// Real-game onboarding. The practice save and its strict lessons remain separate.
const INTRO_COUNT=LESSONS.length;
function newOnboarding(){return {version:1,step:0,paused:false,seen:[],used:[],tipSection:null}}
function normalizeOnboarding(d){
 const old=d?.onboarding;
 if(old?.version===1)return {version:1,step:Math.max(0,Math.min(INTRO_COUNT,Math.floor(Number(old.step)||0))),paused:!!old.paused,seen:Array.isArray(old.seen)?[...new Set(old.seen.filter(x=>typeof x==="string"))]:[],used:Array.isArray(old.used)?[...new Set(old.used.filter(x=>typeof x==="string"))]:[],tipSection:old.tipSection&&typeof old.tipSection.key==="string"&&typeof old.tipSection.id==="string"?{key:old.tipSection.key,id:old.tipSection.id}:null};
 const g=newOnboarding(),sh=d?.shop||{},up=sh.up||{},campaign=d?.campaign||{};
 // Only new players enter the starter tutorial. Migration never rewrites inventory.
 if(sh.served>0||sh.day>1||d?.experiments>0||d?.xp>0||d?.known?.length||sh.rep>0){
  g.step=INTRO_COUNT;g.seen.push("intro-done");
 }
 if(campaign.claimed?.length)g.seen.push("visitor","scrolls");
 if(campaign.completed?.length)g.seen.push("deliveries");
 for(const i of campaign.seeds||[])if(i>=3)g.seen.push("seed-"+i);
 if(sh.day>1||sh.dayHistory?.length)g.seen.push("evening");
 if(up.refinery)g.seen.push("refinery-buy");
 if(sh.discovered?.length)g.seen.push("refinery");
 for(const [key,id] of [["batch","batch"],["restocker","restocker"],["clerk","clerk"],["bottler","bottler"],["greenhouse","renovation"]])if(up[key])g.seen.push(id);
 if(d?.up?.automaton)g.seen.push("automaton");
 return g;
}
function introActive(){return !TRAINING_MODE&&!!s.onboarding&&s.onboarding.step<INTRO_COUNT&&!s.onboarding.paused}
function advanceIntro(){
 if(!introActive())return false;
 const g=s.onboarding,before=g.step;
 // Follow real actions, including quick interact, and recover if the player
 // brews a single potion, puts it away early, or takes a different route.
 if(shop.served>0)g.step=level("satchel")>0?INTRO_COUNT:5;
 else if(g.step<5){
  const stock=shop.stock[1]||0,carried=bag(1),job=shop.devices.brew;
  if(g.step>0||s.lastGather||job||s.known.includes(1)||stock||carried){
   g.step=stock>=2||stock+carried>=2&&near("counter")?4:stock+carried>=2?3:job?.id===1?2:1;
  }
 }
 if(g.step===INTRO_COUNT&&before!==INTRO_COUNT){log("Einführung abgeschlossen! Dein Laden ist bereit.");}
 return before!==g.step;
}
function normalGuideDetail(){
 const stage=s.onboarding.step;
 let g=guideDetail(stage);
 if(stage===0){g.text=drawer==="herbs"?"Sammle wildes Mondmoos am Rohstofflager. Mineralien sind im Startvorrat; später kaufst du sie am Dorfmarkt.":"Willkommen! Tippe auf die goldene Station. Dein Alchemist läuft dorthin. Sammle zuerst Rohstoffe."}
 if(stage===1&&drawer==="brew"&&!shop.devices.brew){
  if(g.focus==="start")g.text="„Fluss“ ist gewählt. Tippe auf „Kessel bedienen“.";
 }
 if(stage===2)g.text=shop.devices.brew&&Date.now()>=shop.devices.brew.end?"Fertig! Hole das Lebenslicht am Kessel ab.":"Der Kessel braut jetzt. Sobald „Fertig!“ erscheint, hole das Elixier ab.";
 if(stage===3)g.text=drawer==="shelf"?"Hier kannst du Ware ausstellen. Das schafft Platz im Rucksack, und später verkaufen deine Helfer daraus. Für deinen ersten Verkauf reicht der Rucksack.":g.text;
 if(stage===4){
  const q=shop.queue.find(x=>x.item===1)||shop.queue[0];
  g.text=drawer==="counter"||drawer==="customer"?(q?"Sobald "+q.name+" angekommen ist, tippe auf „Bedienen“. Du erhältst Gold, Forschung und Ladenruf.":"Warte kurz, bis ein neuer Kunde hereinkommt."):"Geh mit deinem Lebenslicht zur Theke. Du verkaufst direkt aus dem Rucksack. Die Schilder zeigen, was jeder möchte.";
  g.focus=q&&["counter","customer"].includes(drawer)?"serve:"+q.uid:null;
 }
 if(stage===5)g.text=drawer==="research"?"Kaufe den verstärkten Sammelkorb. Er kostet "+cost(upgrades.find(u=>u.id==="satchel")).gold+" Gold und verbessert deine Ernte dauerhaft.":"Investiere in den Sammelkorb. Im Skilltree findest du weitere Upgrades, die durch Ruf und Forschung verfügbar werden.";
 if(!TRAINING_MODE&&stage===5&&!shop.reserveDone){
  if(avail(1)>=3)shop.reserveDone=true;
  else{const low=[0,1].filter(i=>(s.materials[i]||0)<2);
   if(low.length&&!shop.devices.brew)return {...g,text:"Kaufe am Dorfmarkt: "+low.map(i=>M[i].name).join(" und ")+" (mindestens je 2). Daraus braust du deinen Vorrat.",target:"market",action:"Zum Markt",showGo:drawer!=="market",focus:drawer==="market"?"marketbuy:"+low[0]+":5":null};
   return {...g,text:"Braue Vorrat, bis du 3 Lebenslicht hast: Mondmoos + Sternensalz, „Fluss“. Ein Sud gibt 2 Stück, danach abholen.",target:"brew",action:"Zum Kessel",showGo:drawer!=="brew",focus:null};}
 }
 return g;
}
function tipCatalog(){
 const tip=(id,ready,title,text,action,label,panels,station=null,focus=null)=>({id,ready,title,text,action,label,panels,station,focus});
 const tips=[
  tip("intro-done",s.onboarding.step===INTRO_COUNT,"Einführung abgeschlossen","Ein Ladentag dauert vier Minuten. "+timeRules()+" Kaufe Mineralien am Dorfmarkt. Ab 1 Ruf kannst du im Hof für 150 Gold ein Gewächshaus bauen. Jetzt können zwei Kunden gleichzeitig kommen.","go:market","Zum Markt",["market","daybook","greenhouse"],"market"),
  tip("evening",shop.evening,"Feierabend & Tagesplanung","Der Laden schließt nach vier Minuten oder auf deinen Wunsch. Abends kannst du weiter produzieren, bei erfüllten Voraussetzungen Umbauten kaufen und im Tagesbuch einen Bonus für morgen wählen.","daybook","Tagesbuch",["daybook"]),
  tip("busy-traffic",shop.day>=3,"Mehr Kunden empfangen","Wenn du mehr Bestellungen möchtest, kannst du unter Personal „Geschäftig“ wählen. Bis zu drei Kunden kommen gleichzeitig.","staff","Personal ansehen",["staff"]),
  tip("visitor",!!currentVisitor(),"Ein Reisender im Hof","Reisende bringen Rezeptrollen, Saatgut, seltene Mineralien und Aufträge. Geh durch die Tür zum Hof und sprich mit der Person. Die Chronik zeigt dir, wann weitere Besucher kommen.","go:visitor","Zum Besucher",["visitor","letters"],"visitor"),
  tip("recipebook",true,"Das Rezeptbuch","Oben am Kessel steht „Rezeptbuch öffnen“. Tippe darauf und dann auf ein Rezept: Die Zutaten liegen sofort bereit. Vorlagen bekommst du nur von Besuchern. Eigene Mischungen musst du dir merken und selbst zusammenstellen.","recipeToggle","Rezeptbuch öffnen",["brew"],"brew","recipeToggle"),
  tip("scrolls",s.campaign.claimed.length>0,"Neue Rezeptrollen","Öffne am Kessel das Rezeptbuch. Tippe auf ein bekanntes Rezept, um die Zutaten zu übernehmen. Die Resonanz wird nur bei einer Rezeptrolle, richtigem Versuch oder Resonanzlinse angezeigt. Im Kodex stehen auch die Meisterrezepturen.","go:brew","Zum Kessel",["brew","letters","codex"],"brew","recipeToggle"),
  tip("deliveries",Campaign.orders(s.campaign).length>0,"Große Fernaufträge","In der Chronik findest du mehrteilige Lieferungen. Produziere jede verlangte Menge und verpacke sie draußen am Briefkasten. Eingepackte Ware ist vor automatischen Verkäufen geschützt. Versende erst, wenn alles vollständig ist.","contracts","Aufträge ansehen",["contracts","mailbox","guild"],"mailbox"),
  ...M.slice(0,8).map((m,i)=>tip("seed-"+i,i>=3&&unlocked(i),"Neue Zutat: "+m.name,isPlant(i)?m.name+" kannst du nun im Gewächshaus anbauen.":m.name+" ist jetzt am Dorfmarkt erhältlich.",isPlant(i)?"go:greenhouse":"go:market",isPlant(i)?"Zum Gewächshaus":"Zum Dorfmarkt",["herbs","letters","bag","market","plot0","plot1","plot2","plot3"],isPlant(i)?"greenhouse":"market")).slice(3),
  tip("resource-v2",!introActive(),"Neue Rohstoffversorgung","Pflanzen kommen aus dem Gewächshaus, Mineralien vom Dorfmarkt. Helfer können Mineralien gegen Gold einkaufen. Alte Rohstoffe bleiben erhalten.","go:herbs","Vorräte ansehen",["herbs","market","plot0","plot1","plot2","plot3"],"herbs"),
  tip("garden-unlock",shop.rep>=1&&!gardenState().built,"Ein eigenes Gewächshaus","Im Hof kannst du für 150 Gold ein begehbares Gewächshaus bauen. Mondmoos steht bereit. Steine werden nicht angebaut.","go:greenhouse","Zum Gewächshaus",["greenhouse"],"greenhouse","gardenbuild"),
  tip("garden-built",gardenState().built,"Pflanzen & Ernten","Gehe ins Gewächshaus und wähle ein freies Beet. Wähle eine freigeschaltete Pflanze aus. Die Pflanze wächst selbstständig, auch offline. Gieße sie einmal für schnellere Reife und mehr Ertrag. Zwei Beete erlauben insgesamt sechs Ernten pro Tag; jedes zusätzliche Beet gibt drei weitere. Du kannst später mehr Beete bauen und eine Gartenhilfe einstellen.","go:greenhouse","Zu den Beeten",["plot0","plot1","plot2","plot3"],"greenhouse"),
  tip("staff-management",Enterprise.roster(shop).length>0,"Personal einstellen & einteilen","Im Personalmenü kannst du Helfer Aufgaben zuweisen, sie ausbilden oder pausieren lassen. Lege auch fest, wie viele Kunden dein Laden gleichzeitig bedienen soll.","staff","Personal ansehen",["staff"]),
  tip("calm-shop",true,"Spiele in deinem Tempo","Im Personalmenü kannst du die Kundenzahl einstellen. "+timeRules()+"","staff","Kundenverkehr ansehen",["staff"]),
  tip("village",true,"Das Dorf ist geöffnet","Verlasse den Hof über den Weg zum Dorf. Dort gibt es frische Rohstoffe, kleine Aufträge ohne Frist und einen Baumeister. Deine Kunden warten geduldig, bis du zurück bist.","go:village","Ins Dorf gehen",["market","villageBoard","builder"],"village"),
  tip("annex-unlock",shop.rep>=8&&!villageState().annex,"Platz für deine Vorräte","Der Baumeister im Dorf kann dir ab 8 Ladenruf ein Lagerhaus errichten. Besuche ihn am Abend, um den Bau zu beauftragen.","go:builder","Zum Baumeister",["builder","annex"],"builder","buildannex"),
  tip("annex-built",villageState().annex>0,"Dein eigenes Lagerhaus","Gehe zum Lagerhaus im Hof. Lagere am Vorratsregal Elixiere ein, die deine Helfer nicht verkaufen sollen. Hole sie bei Bedarf zurück in den Rucksack.","go:annex","Zum Lagerhaus",["reserve"],"annex"),
  tip("refinery-buy",shop.rep>=5&&!sl("refinery"),"Veredelung freigeschaltet","Ab 5 Ladenruf kannst du die Veredelungswerkstatt im Skilltree kaufen. Sie kombiniert fertige Elixiere statt Rohstoffe. Beim Kauf erhältst du Auroradestillat; weitere Meisterrezepte schenken Reisende.","go:research","Werkstatt kaufen",["research","refine"],"research","shopbuy:refinery"),
  tip("refinery",!!sl("refinery"),"Meisterelixiere veredeln","An der Veredelung wählst du ein freigeschaltetes Meisterrezept. Die zwei Grundelixiere müssen im Rucksack sein (nicht in der Auslage). Braue fehlende Zutaten am Kessel, starte das Rezept und hole das fertige Meisterelixier ab.","go:refine","Zur Veredelung",["refine"],"refine"),
  tip("batch",!!sl("batch"),"Mehrere Chargen brauen","Am Kessel kannst du jetzt bis zu fünf Chargen auf einmal auswählen. Das verbraucht mehr Rohstoffe, spart aber Zeit.","go:brew","Zum Kessel",["brew"],"brew"),
  tip("restocker",!!sl("restocker"),"Dein Regalgehilfe","Der Regalgehilfe räumt Elixiere automatisch für wartende Kunden ein. Du musst sie nur brauen. Sichere benötigte Lieferware im Paket am Briefkasten.","go:shelf","Zur Auslage",["shelf"],"shelf"),
  tip("bottler",!!sl("bottler"),"Automatisches Abfüllen","Fertige Elixiere aus Kessel und Veredelung landen nun automatisch im Rucksack. Du musst sie nicht mehr abholen.","bag","Rucksack",["bag","brew","refine"]),
  tip("clerk",!!sl("clerk"),"Dein Ladenhelfer","Dein Mitarbeiter steht sichtbar hinter dem Tresen und verkauft vorhandene Ware automatisch an wartende Kunden. Zusammen mit dem Regalgehilfen übernimmt er den Verkauf.","go:counter","Zur Theke",["counter","customer"],"counter"),
  tip("automaton",!!level("automaton"),"Aether-Automat","Wähle am Kessel eine selbst hergestellte Rezeptur mit bekannter Resonanz. Der Automat braut parallel zum Kessel und hält die Tages-Chargen bei stehender Uhr ein.","go:brew","Automat einstellen",["brew"],"brew"),
  tip("renovation",shop.evening&&shop.rep>=65&&!!sl("supplier"),"Große Abendumbauten","Jetzt kannst du größere Gebäude-Upgrades erwerben. Eröffne die Abendplanung im Tagesbuch und verbessere dein Labor nach Ladenschluss.","daybook","Tagesbuch",["daybook","research"])
 ];
 const early=new Set(["intro-done","evening","resource-v2","calm-shop"]);
 const second=new Set([...early,"garden-unlock","garden-built"]);
 const stage=onboardingFocusStage();
 if(stage===2){const garden=tips.filter(t=>["garden-unlock","garden-built"].includes(t.id));tips.splice(1,0,...garden);for(let i=tips.length-1;i>1+garden.length-1;i--)if(garden.includes(tips[i]))tips.splice(i,1)}
 return tips.map(t=>({...t,ready:t.ready&&(stage>=3||(stage===2?second:early).has(t.id))}));
}
function markTipUsed(...ids){if(TRAINING_MODE||!s.onboarding)return;s.onboarding.used ||= [];for(const id of ids)if(!s.onboarding.used.includes(id))s.onboarding.used.push(id)}
// Existing saves may not have per-action usage history. Infer only from concrete
// lasting evidence; the explicit usage flags cover future actions without guesses.
function tipAlreadyUsed(id){
 const g=s.onboarding;if(g.used?.includes(id))return true;
 const roster=Enterprise.roster(shop),estateState=estate(),v=villageState(),plots=gardenState().plots;
 if(id.startsWith("seed-")){const i=Number(id.slice(5));return s.known.some(k=>{const r=baseRecipe(k);return r&&(r.a===i||r.b===i)})||plots.some(p=>p?.material===i)||(v.bought[i]||0)>0||s.lastBrew?.mix.includes(i)}
 if(id==="evening")return shop.day>1;
 if(id==="visitor")return s.campaign.claimed.length>0;
 if(id==="deliveries")return s.campaign.completed.length>0||Object.values(shop.crates).some(c=>Object.values(c).some(q=>q>0));
 if(id==="garden-built")return plots.some(Boolean)||(dailyLimits().harvest||0)>0||roster.some(p=>p.role==="garden"&&p.tasks>0);
 if(id==="resource-v2")return v.bought.some(q=>q>0)||plots.some(Boolean)||(dailyLimits().harvest||0)>0;
 if(id==="staff-management")return roster.some(p=>p.level>1||p.tasks>0||p.role!==Enterprise.PEOPLE.find(x=>x.id===p.id)?.role);
 if(id==="busy-traffic")return estateState.traffic==="busy";
 if(id==="calm-shop")return estateState.traffic!=="normal"||estateState.paused;
 if(id==="village")return v.bought.some(q=>q>0)||v.completed>0||v.annex>0;
 if(id==="annex-built")return v.bins.some(q=>q>0);
 if(id==="refinery")return !!shop.devices.refine||shop.discovered.length>0;
 if(id==="batch")return (s.lastBrew?.batch||0)>1||(shop.devices.brew?.q||0)>1;
 if(id==="restocker")return roster.some(p=>p.role==="stock"&&p.tasks>0);
 if(id==="clerk")return roster.some(p=>p.role==="sales"&&p.tasks>0);
 if(id==="automaton")return s.autoRecipe!==null;
 if(id==="renovation")return STORE_UP.some(u=>u.evening&&sl(u.id));
 return false
}
function pendingTips(){return TRAINING_MODE||introActive()||!s.onboarding?[]:tipCatalog().filter(t=>t.ready&&!s.onboarding.seen.includes(t.id)&&!tipAlreadyUsed(t.id))}
function activeTip(){
 if(TRAINING_MODE||introActive()||!s.onboarding)return null;
 const g=s.onboarding,key=shop.day+":"+(shop.evening?"abend":"tag"),available=pendingTips();
 if(g.tipSection?.key===key)return available.find(t=>t.id===g.tipSection.id)||null;
 // A selected hint owns this daytime/evening slot, even if dismissed or used.
 const next=available[0];if(!next)return null;
 g.tipSection={key,id:next.id};save();return next
}
const tipShort={
 "intro-done":"Tagesuhr: 4 Minuten, Pause hält sie an. Mineralien am Markt; Gewächshaus im Hof ab 1 Ruf.",
 "busy-traffic":"Unter Personal kannst du ab jetzt „Geschäftig“ für bis zu drei Kunden wählen.",
 "evening":"Plane im Tagesbuch den morgigen Bonus. Große Umbauten sind nur abends möglich.",
 "visitor":"Im Hof wartet ein Reisender mit Geschenken und neuen Rezepten.",
 "scrolls":"Wähle bekannte Rezepturen direkt im Rezeptbuch am Kessel.",
 "deliveries":"Stelle geforderte Elixiere her und verschicke sie am Briefkasten im Hof. Verpackte Ware bleibt reserviert.",
 "garden-unlock":"Baue ab 1 Ladenruf dein Gewächshaus im Hof (150 Gold).",
 "garden-built":"Säe, gieße und ernte deine Pflanzen. Später übernimmt eine Gartenhilfe die Ernte.",
 "calm-shop":"Kundenverkehr pausieren: keine Eile mehr im Garten oder Dorf.",
 "village":"Besuche Dorfmarkt, Schwarzes Brett und Baumeister im Dorf.",
 "annex-unlock":"Ein begehbares Lagerhaus kannst du ab 8 Ruf beim Baumeister errichten.",
 "annex-built":"Im Lagerhaus sind reservierte Elixiere vor automatischen Verkäufen geschützt.",
 "staff-management":"Teile Helfern Aufgaben zu, bilde sie aus und stelle den Kundenverkehr ein.",
 "refinery-buy":"Erforsche die Veredelungswerkstatt ab 5 Ruf. Dort entstehen Meisterelixiere.",
 "refinery":"Veredle zwei fertige Elixiere aus dem Rucksack. Goldene Karten sind bereit!",
 "batch":"Braue mehrere Chargen gleichzeitig. Wähle die Menge am Kessel.",
 "restocker":"Dein Gehilfe räumt bestellte Ware automatisch aus dem Rucksack ein.",
 "bottler":"Fertige Elixiere werden automatisch in den Rucksack abgefüllt.",
 "clerk":"Dein Mitarbeiter verkauft vorhandene Ware automatisch an der Theke.",
 "automaton":"Wähle am Kessel eine Rezeptur für automatische Produktion.",
 "renovation":"Größere Umbauten sind jetzt verfügbar. Investiere nach Ladenschluss."
};
let lastIntegrated="",lastDrawerGuide="",lastCoachLayout="";
function integratedGuideGo(){
 if(introActive()){let g=normalGuideDetail();world.goto(g.target||LESSONS[s.onboarding.step].station);return}
 const t=shortageTip()||activeTip();if(t)processAction(t.action);
}
function dismissGuide(){
 if(TRAINING_MODE)return;
 if(introActive())s.onboarding.paused=true;
 else{if(shortageTip())return;const t=activeTip();if(t&&!s.onboarding.seen.includes(t.id))s.onboarding.seen.push(t.id)}
 save();updateHUD();renderDrawer();
}
function resumeIntro(){if(TRAINING_MODE)return;s.onboarding.paused=false;advanceIntro();save();$( "modal").close();updateHUD();renderDrawer()}
function shortageTip(){const missing=supplyShortage();if(!missing.length)return null;const target=shortageDestination(missing);return {id:"supply-shortage",title:"Zutaten fehlen",text:shortageText(missing)+(target==="market"?". Kaufe sie am Dorfmarkt.":". Sammle sie im Wald, solange Tagesvorrat verfügbar ist."),action:"go:"+target,label:shortageLabel(missing),panels:["brew",target],station:target,focus:target==="market"&&drawer==="market"?"marketbuy:"+missing[0].id+":"+(s.gold>=marketCost(missing[0].id,5)?5:1):null}}
function renderIntegratedTutorial(){
 if(!s.onboarding)return;
 const intro=introActive(),step=s.onboarding.step,t=intro?null:shortageTip()||activeTip(),g=intro?normalGuideDetail():t?{text:tipShort[t.id]||(t.id.startsWith("seed-")?"Nutze das Gewächshaus für Pflanzen und den Dorfmarkt für Mineralien.":t.text),target:t.station,action:t.label,showGo:t.id==="supply-shortage"?drawer!==t.station:!t.panels.includes(drawer),focus:drawer&&t.panels.includes(drawer)?t.focus:null}:null;
 const banner=$("tutorialBanner"),guide=$("drawerGuide"),dismiss=$("coachDismiss");
 banner.hidden=!g;document.body.classList.toggle("guiding",intro);document.body.classList.toggle("feature-tip",!!t);Celebration.refresh();
 const key=g?JSON.stringify([intro,step,t?.id,g.text,g.target,g.action,g.showGo]):"";
 if(key!==lastIntegrated||!banner.hidden&&$("coachTitle").textContent===""){
  if(g){
   $("coachProgress").textContent=intro?"ERSTE SCHRITTE · "+(step+1)+"/"+INTRO_COUNT:"NEU IM LADEN";
   $("coachTitle").textContent=intro?LESSONS[step].title:t.title;
   $("coachText").textContent=g.text;
   $("coachAction").textContent=g.action;$("coachAction").hidden=!g.showGo;
   dismiss.textContent=intro?"Tutorial pausieren":"Verstanden";dismiss.hidden=t?.id==="supply-shortage";
   $("coachSteps").innerHTML=intro?LESSONS.map((_,i)=>'<i class="'+(i<step?"done":i===step?"current":"")+'"></i>').join(""):"";
   $("coachSteps").hidden=!intro;
  }
  lastIntegrated=key;
 }
 let inPanel=!!g&&!!drawer&&(intro||t.panels.includes(drawer));
 guide.hidden=!inPanel;banner.hidden=!g||inPanel;
 if(inPanel){
  let html='<div class="guide-copy"><strong>✦ '+(intro?"Schritt "+(step+1)+": "+LESSONS[step].title:t.title)+'</strong><p>'+(intro?g.text:t.text)+'</p></div><button class="mobile-only icon-button guide-info" data-ui="guideinfo" aria-label="Vollständigen Tutorialhinweis lesen">i</button><div class="guide-actions">'+(g.showGo?'<button class="btn small" data-ui="coachgo">'+g.action+'</button>':'')+(intro?'<button class="btn small secondary" data-ui="coachdismiss">Tutorial pausieren</button>':t.id!=="supply-shortage"?'<button class="btn small secondary" data-ui="coachdismiss">Verstanden</button>':'')+'</div>';
  if(lastDrawerGuide!==html){guide.innerHTML=html;lastDrawerGuide=html}
 }
 document.querySelectorAll(".station.tutorial-target,.quick.tutorial-target,.guide-focus").forEach(el=>el.classList.remove("tutorial-target","guide-focus"));
 if(g?.target){
  // When the destination is on the other map, highlight the doorway.
  let target=g.target;const child=world?.childScene?.();if(child){const map=CHILD_MAPS[child];if(target===map.entry)target=map.first;else if(!map.stations.some(s=>s.id===target))target=map.exit;}else if(world?.inCourtyard){if(STATIONS.some(s=>s.id===target&&s.id!=="gate"))target="return";else if(childForStation(target))target=childForStation(target).entry;}else if(COURTYARD_STATIONS.some(s=>s.id===target)||childForStation(target))target="gate";
  document.querySelector('[data-station="'+target+'"]')?.classList.add("tutorial-target");
  document.querySelector('[data-go="'+target+'"]')?.classList.add("tutorial-target");
 }
 if(g?.focus){let b=document.querySelector('#drawerBody [data-ui="'+g.focus+'"], #recipeControl [data-ui="'+g.focus+'"]');if(b&&!b.disabled)b.classList.add("guide-focus")}
 // Only recalculate on actual banner changes, not on every game tick.
 if(key!==lastCoachLayout){lastCoachLayout=key;if(world)requestAnimationFrame(()=>world?.camera())}window.alchemistSyncDrawerPrimary?.()
}
function guideHelpHTML(){
 const tips=tipCatalog();return '<h3>Einführung & Freischaltungen</h3>'+(s.onboarding.step<INTRO_COUNT?'<button class="btn block" data-ui="coachresume">Einführung im Laden fortsetzen</button>':'<p>Die Einführung ist abgeschlossen. Pro Geschäftstag und Abend erscheint höchstens ein neuer Hinweis. Bereits genutzte Funktionen werden nicht erneut erklärt. Alle Erklärungen bleiben hier verfügbar.</p>')+
 '<p><a class="tutorial-link" href="?tutorial=1">Separaten Übungsladen öffnen</a></p><details class="guide-reference"><summary>Alle verfügbaren Erklärungen</summary>'+tips.filter(t=>(t.id!=="evening"||shop.evening)&&(t.id!=="busy-traffic"||shop.day>=3)&&(t.ready||s.onboarding.seen.includes(t.id)||tipAlreadyUsed(t.id))).map(t=>'<h4>'+t.title+'</h4><p>'+t.text+'</p>').join("")+'</details>';
}


// ----- campaign.js -----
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


// ----- business.js -----
"use strict";
// Game-facing operations for the enterprise layer, all transactions validated
// against the same authoritative local state as the rest of the simulation.
const estate=()=>Enterprise.state(shop),gardenState=()=>estate().garden;
const customerCapacity=()=>introActive()||guidedPractice()?1:Enterprise.capacity(shop);
const rolePower=role=>Enterprise.power(shop,role);
const storyPause=()=>!!(world?.inForest||Mission.active(shop)||drawer==="story"||typeof $("nightCinema")?.hidden==="boolean"&&!$("nightCinema").hidden||typeof $("forestCinema")?.hidden==="boolean"&&!$("forestCinema").hidden||drawer==="visitor"||drawer==="research"||Talk.dialogue());
const customerBreak=()=>storyPause()||estate().paused||!!world?.inCourtyard;
const targetForDay=rep=>Math.min(5,2+Math.floor(rep/55));
function toggleCustomerBreak(){if(TRAINING_MODE||introActive()||shop.evening)return false;estate().paused=!estate().paused;if(!estate().paused)shop.spawnTimer=Math.max(shop.spawnTimer,12000);change(estate().paused?"Ladenpause: Neue Kunden, Wartezeiten und Geschäftsuhr pausieren.":"Ladenpause beendet. Willkommen zurück!");return true}
function refreshCustomerBreak(){if(TRAINING_MODE)return;let paused=customerBreak(),button=$("pauseCustomers");if(button){button.hidden=introActive()||shop.evening;button.textContent=estate().paused?"▶ Öffnen":"Ⅱ Pause";button.setAttribute("aria-pressed",String(estate().paused));button.title=estate().paused?"Kundenverkehr wieder öffnen":"Kundschaft und Ladenuhr pausieren"}if($("openStatus")){$("openStatus").hidden=estate().paused&&!shop.evening&&!world?.inCourtyard;$("openStatus").textContent=shop.evening?"☾ Abendplanung":paused?world?.inCourtyard?"❧ Unterwegs":"Ⅱ Ladenpause":"● Laden geöffnet";$("openStatus").classList.toggle("break",paused&&!shop.evening)}if($("customerCount"))$("customerCount").textContent=paused&&!shop.evening?"Ⅱ Pause · "+shop.queue.length:(shop.queue.length>customerCapacity()?shop.queue.length+" warten · Ziel "+customerCapacity():shop.queue.length+"/"+customerCapacity()+" Kunden im Laden");if(paused&&!shop.evening&&!introActive()&&$("quickTask"))setHTML("quickTask",'<div><strong>Ⅱ Kundenpause</strong><small>Du kannst in Ruhe weiterarbeiten.</small></div>'+uiButton(world?.inCourtyard?"go:return":"pauseCustomers",world?.inCourtyard?"Zum Laden":"Öffnen",false,"small secondary"));}
function setTraffic(id){if(TRAINING_MODE||drawer!=="staff"||!Object.hasOwn(Enterprise.TRAFFIC,id))return false;estate().traffic=id;shop.spawnTimer=Math.max(3000,Enterprise.spawnInterval(shop));change("Kundenverkehr: "+Enterprise.TRAFFIC[id].name);return true}
function hireStaff(id){if(TRAINING_MODE||drawer!=="staff")return false;let p=Enterprise.hire(shop,id);if(!p||s.gold<p.gold)return false;s.gold-=p.gold;amountLedger("purchases",p.gold);Enterprise.hireCommit(shop,p);change(p.name+" eingestellt.");return true}
function assignStaff(id,role){if(TRAINING_MODE||drawer!=="staff"||!Enterprise.setRole(shop,id,role))return false;change("Aufgabe geändert: "+Enterprise.ROLES[role].name);return true}
function trainStaff(id){if(TRAINING_MODE||drawer!=="staff")return false;let p=Enterprise.roster(shop).find(x=>x.id===id);if(!p||p.level>=5)return false;let c=Enterprise.trainCost(p);if(s.gold<c.gold||s.rp<c.rp)return false;s.gold-=c.gold;amountLedger("purchases",c.gold);s.rp-=c.rp;estate().staff[id]={hired:true,role:p.role,level:p.level+1,tasks:p.tasks};change(p.name+" hat Stufe "+(p.level+1)+" erreicht.");return true}
function buildGarden(){if(TRAINING_MODE||drawer!=="greenhouse"||!near("greenhouse")||gardenState().built||shop.rep<1||s.gold<150)return false;s.gold-=150;amountLedger("purchases",150);gardenState().built=true;change("Das Gewächshaus ist eröffnet. Mondmoos und Silberwurzel stehen bereit!");closeDrawer();world.enterGarden();return true}
function extendGarden(){if(TRAINING_MODE||!world?.inGarden||!drawer?.startsWith("plot")||!near(drawer))return false;let g=gardenState(),cost=g.beds===2?140:260,rep=g.beds===2?8:14;if(g.beds>=4||shop.rep<rep||s.gold<cost)return false;s.gold-=cost;amountLedger("purchases",cost);g.beds++;change("Ein weiteres Beet ist jetzt nutzbar.");return true}
function plantGarden(plot,material,automatic=false){if(TRAINING_MODE||!automatic&&(!world?.inGarden||drawer!=="plot"+plot||!near(drawer))||!unlocked(material)||!isPlant(material))return false;if(!Enterprise.plant(shop,plot,material,Date.now()))return false;if(!automatic)change(M[material].name+" wurde gepflanzt.");return true}
function waterGarden(plot){if(TRAINING_MODE||!world?.inGarden||drawer!=="plot"+plot||!near(drawer)||!Enterprise.water(shop,plot,Date.now()))return false;change("Beet gegossen: schnelleres Wachstum und +3 Rohstoffe.","plot"+plot,"❧ Gegossen");return true}
const gardenHarvestLimit=()=>gardenState().beds*3;
const gardenHarvestLeft=()=>Math.max(0,gardenHarvestLimit()-(dailyLimits().harvest||0));
const gardenHarvestNote=()=>'<p class="caption">Ernten heute: '+gardenHarvestLeft()+' / '+gardenHarvestLimit()+' übrig. Reife Pflanzen bleiben bis morgen erhalten.</p>';
// 0.26.0: Pflanzen haben ein Lagerlimit; vorhandene Überbestände bleiben erhalten.
const PLANT_CAP=300;
const plantRoom=i=>Math.max(0,PLANT_CAP-(s.materials[i]||0));
const gardenYield=(i,watered=false)=>Enterprise.cropYield(i,sl("greenhouse"),watered)+2*level("satchel")+3*level("apprentice")+4*(dayPlan()?.supply||0);
function harvestGarden(plot,automatic=false){if(TRAINING_MODE||!automatic&&(!world?.inGarden||drawer!=="plot"+plot||!near(drawer)))return false;if(gardenHarvestLeft()===0){if(!automatic)toast("Erntelimit für heute erreicht. Reife Pflanzen bleiben bis morgen stehen.");return false}const crop=gardenState().plots[plot];if(automatic&&crop&&s.materials[crop.material]>=60)return false;if(crop&&isPlant(crop.material)&&!plantRoom(crop.material)){if(!automatic)toast("Lager voll: "+M[crop.material].name+" ("+PLANT_CAP+"). Reife Pflanzen bleiben stehen.");return false}const result=Enterprise.takeCrop(shop,plot,Date.now());if(!result)return false;dailyLimits().harvest++;result.qty+=2*level("satchel")+3*level("apprentice")+4*(dayPlan()?.supply||0);if(automatic)result.qty=Math.min(result.qty,Math.max(0,60-s.materials[result.material]));if(isPlant(result.material))result.qty=Math.min(result.qty,plantRoom(result.material));s.materials[result.material]+=result.qty;if(!automatic){if(studyForDay()?.kind==="garden")studyReward("garden");change("Ernte: +"+result.qty+" "+M[result.material].name,"plot"+plot,"+"+result.qty+" "+M[result.material].icon)}return result}
function plotHTML(i){
 let g=gardenState(),p=g.plots[i];if(i>=g.beds){let cost=g.beds===2?140:260,rep=g.beds===2?8:14;return '<div class="jobbox"><h3>Beet ausbauen</h3><p>Weitere Beete ermöglichen parallele Ernten und sichern deinen Rohstoffvorrat.</p><div class="kv"><span>Ladenruf</span><b>'+shop.rep+'/'+rep+'</b></div></div>'+uiButton("gardenextend",cost+" ◈ · Nächstes Beet einrichten",shop.rep<rep||s.gold<cost,"block")}
 if(p){let m=M[p.material],ready=Date.now()>=p.end;return `<div class="crop-display" style="--crop:${m.glow}"><span>${m.icon}</span><div><h3>${m.name}</h3><b>${ready?"✓ Reif zur Ernte":"Wächst ..."}</b></div></div><div class="jobbox"><div class="kv"><span>Ertrag</span><b>+${gardenYield(p.material,p.watered)} Rohstoffe</b></div><div class="list-progress"><i data-grow-progress="${i}" style="width:${clamp((Date.now()-p.start)/(p.end-p.start)*100,0,100)}%"></i></div><p data-grow-time="${i}">${ready?"Erntebereit":Math.ceil((p.end-Date.now())/1000)+" s verbleibend"}</p>${gardenHarvestNote()}${uiButton("gardenharvest:"+i,gardenHarvestLeft()?"❧ Ernte einsammeln":"Heute keine Ernten mehr",!ready||!gardenHarvestLeft(),"block")}${!ready?uiButton("gardenwater:"+i,p.watered?"✓ Bereits gegossen":"💧 Gießen · schneller & +3 Ertrag",p.watered||p.end-Date.now()<=2000,"block secondary"): ""}</div>${uiButton("staff","Gartenhilfe verwalten",false,"block secondary")}`}
 return `${typeof Find!=="undefined"?Find.weedHTML(i):""}<p>Wähle eine bekannte Pflanze. Neue Saaten findest du beim Spielen.</p>${gardenHarvestNote()}<div class="garden-seeds">${M.map((m,j)=>unlocked(j)&&isPlant(j)?`<article><div><span class="symbol" style="color:${m.glow}">${m.icon}</span><strong>${m.name}</strong></div><p>+ ${gardenYield(j)} · ${Math.ceil(Enterprise.growTime(j,sl("greenhouse"))/1000)} s</p>${uiButton("gardenplant:"+i+":"+j,"Pflanzen",false,"block small")}</article>`:"").join("")}</div>${uiButton("staff","Gartenhilfe verwalten",false,"block secondary")}`
}
function greenhouseHTML(){let g=gardenState();return `<div class="campaign-hero"><span class="eyebrow">BOTANISCHE WERKSTATT</span><h3>${g.built?"Dein Gewächshaus":"Ein eigener Garten"}</h3><p>${g.built?"Ziehe Mondmoos und weitere Pflanzen in deinen Beeten. Nachtlotus erhältst du später durch Besucher.":"Errichte im Hof zwei Beete für Mondmoos und Silberwurzel. Auch offline wachsen Pflanzen. Mit zwei Beeten sind insgesamt sechs Ernten pro Tag möglich."}</p>${Compass.html(Compass.needs("greenhouse"))}</div>${g.built?uiButton("go:greenhouse","Gewächshaus betreten",false,"block"):uiButton("gardenbuild","150 ◈ · Gewächshaus kaufen",shop.rep<1||s.gold<150,"block")}`}
function trainingPreview(p){
 const current=rolePower(p.role),isActive=p.role!=="idle"&&!shop.unpaidStaff.includes(p.id),effective=current+(isActive?0:1+.3*(p.level-1)),next=effective+.3;
 const fmt=v=>Number(v.toFixed(2)).toLocaleString("de-DE"),secs=v=>fmt(v/1000)+" s",between=(a,b)=>secs(a)+" → "+secs(b);let effect;
 if(p.role==="sales")effect="Verkaufsintervall (Team): "+between(Math.max(1200,(7500-1700*sl("masterstaff"))/effective),Math.max(1200,(7500-1700*sl("masterstaff"))/next));
 else if(p.role==="stock")effect="Einräumintervall (Team): "+between(Math.max(700,(3000-700*sl("masterstaff"))/effective),Math.max(700,(3000-700*sl("masterstaff"))/next));
 else if(p.role==="garden")effect="Ernteprüfung (Team): "+between(Math.max(700,3000/effective),Math.max(700,3000/next))+". Wachstum und Ertrag bleiben gleich.";
 else if(p.role==="supply")effect="Einkaufsintervall (Team): "+between(Math.max(5000,20000/effective),Math.max(5000,20000/next))+" · Zielvorrat "+(20+Math.floor(effective*5))+" → "+(20+Math.floor(next*5))+" je Mineral.";
 else effect="In Pause keine Arbeit; bei Zuweisung hilft die höhere Arbeitsleistung.";
 return '<p class="caption staff-training">Stufe '+p.level+' → '+(p.level+1)+' · Arbeitsleistung '+fmt(1+.3*(p.level-1))+'× → '+fmt(1+.3*p.level)+'×. '+effect+(effect.endsWith('.')?' ':'. ')+(!isActive&&p.role!=="idle"?'Gilt wieder nach bezahltem Lohn. ':'')+'Tageslohn bleibt '+p.wage+' Gold.</p>';
}
function staffHTML(){
 const roster=Enterprise.roster(shop),g=gardenState(),traffic=Enterprise.TRAFFIC[estate().traffic]||Enterprise.TRAFFIC.normal;
 const locked=Enterprise.PEOPLE.filter(p=>!roster.some(x=>x.id===p.id));
 return `<div class="campaign-hero"><span class="eyebrow">LADENBETRIEB</span><h3>Personal & Kundschaft</h3><div class="kv"><span>Aktive Arbeitskräfte</span><b>${roster.filter(p=>p.role!=="idle"&&!shop.unpaidStaff.includes(p.id)).length}/${roster.length}</b></div><p>Beim Einkauf werden nur fehlende Mineralien gekauft. Mindestens 35 Gold bleiben als Reserve.</p></div><h3>Kundenverkehr</h3><p>${timeRules()} Helfer bedienen draußen weiter, was in der Auslage liegt.</p>${uiButton("pauseCustomers",estate().paused?"Laden wieder öffnen":"Ⅱ Ladenpause beginnen",shop.evening||introActive(),"block secondary")}<div class="traffic-options">${Object.entries(Enterprise.TRAFFIC).map(([id,t])=>`<button data-ui="traffic:${id}" class="traffic-option ${estate().traffic===id?"selected":""}" aria-pressed="${estate().traffic===id}"><strong>${t.name}</strong><small>${t.desc}</small></button>`).join("")}</div><div class="jobbox"><div class="kv"><span>Warteschlange</span><b>${shop.queue.length>customerCapacity()?shop.queue.length+" · Ziel "+customerCapacity():shop.queue.length+"/"+customerCapacity()}</b></div><div class="kv"><span>Grundelixiere pro Bestellung</span><b>bis ${Enterprise.orderLimit(shop,maxBatch())}</b></div><div class="kv"><span>Neue Kunden etwa alle</span><b>${Math.round(Enterprise.spawnInterval(shop)/1000)} s</b></div><p class="caption">Vorhandene Kunden behalten ihre Bestellung; neue kommen erst bei freiem Platz. ${patienceRules()}</p></div>
 <h3>Dein Personal</h3>${roster.map((p,i)=>{const c=Enterprise.trainCost(p),r=Enterprise.ROLES[p.role];return `<article class="staff-card"><header><img src="${Characters.src(p.id)}" alt=""><div><h3>${p.name} · Stufe ${p.level}</h3><p>${p.description} · ${quantityLabel(p.tasks,"Aufgabe","Aufgaben")}</p><b>${r.icon} ${r.name}${shop.unpaidStaff.includes(p.id)?" · Lohn offen, heute pausiert":""}</b><small>${p.role==="idle"?"Pause · kein Lohn":p.wage+" Gold Tageslohn"}</small></div></header><p>${r.description}</p><div class="staff-roles">${Enterprise.roles(shop).map(id=>`<button data-ui="staffassign:${p.id}:${id}" class="btn small ${p.role===id?"selected":"secondary"}" aria-pressed="${p.role===id}">${Enterprise.ROLES[id].icon} ${Enterprise.ROLES[id].name}</button>`).join("")}</div>${p.level<5?trainingPreview(p)+uiButton("stafftrain:"+p.id,"Fortbildung · "+c.gold+" ◈ + "+c.rp+" ⌬",s.gold<c.gold||s.rp<c.rp,"block secondary"):'<p class="caption">Meisterstufe erreicht</p>'}</article>`}).join("")||'<p class="empty">Noch keine Mitarbeiter. Die ersten Helfer werden ab 8 Ladenruf freigeschaltet.</p>'}
 <h3>Weitere Helfer</h3>${locked.map(p=>{if(p.upgrade){const u=STORE_UP.find(u=>u.id===p.upgrade);return row("♟",p.name+" · "+p.description,"Ab "+u.rep+" Ruf · "+u.price+" Gold",uiButton("go:research","Zum Skilltree",false,"block secondary"))}return row("♟",p.name+" · "+p.description,"Ab "+p.rep+" Ruf · "+p.gold+" Gold"+(p.id==="elin"&&!g.built?" · Gewächshaus benötigt":""),uiButton("staffhire:"+p.id,"Einstellen · "+p.gold+" ◈",!Enterprise.hire(shop,p.id)||s.gold<p.gold,"block"))}).join("")||'<p class="caption">Alle Helfer eingestellt.</p>'}
 <h3>Gewächshaus</h3>${row("🌱",g.built?g.beds+" nutzbare Beete":"Noch nicht gebaut","Pflanzen selbstständig züchten und große Ernten einholen.",uiButton("go:greenhouse",g.built?"Zum Gewächshaus":"Gewächshaus ansehen",false,"block secondary"))}`
}
function gardenAutomation(now){
 if(TRAINING_MODE||!gardenState().built||!rolePower("garden")||!gardenHarvestLeft())return false;
 let g=gardenState(),pwr=rolePower("garden");if(now-g.lastWork<Math.max(700,3000/pwr))return false;g.lastWork=now;
 const scarcest=()=>M.map((_,i)=>i).filter(i=>unlocked(i)&&isPlant(i)&&s.materials[i]<60).sort((a,b)=>s.materials[a]-s.materials[b]||g.plots.filter(p=>p?.material===a).length-g.plots.filter(p=>p?.material===b).length||a-b)[0];
 for(let i=0;i<g.beds;i++){
  const p=g.plots[i];if(p&&p.end>now)continue;
  if(p&&s.materials[p.material]<60){let r=harvestGarden(i,true);if(!r)continue;Enterprise.record(shop,"garden");const next=scarcest();if(next!==undefined)plantGarden(i,next,true);log("Gartenhilfe: +"+r.qty+" "+M[r.material].name+" geerntet"+(next===undefined?" · Zielvorräte erreicht.":" · "+M[next].name+" gesät."));return true}
  const next=scarcest();if(next===undefined)continue;
  if(p)g.plots[i]=null; // capped crop is not collected; no stored material is lost
  if(plantGarden(i,next,true)){log("Gartenhilfe: "+M[next].name+" gesät.");return true}
  if(p)g.plots[i]=p;
 }return false;
}
function supplyAutomation(now){
 if(TRAINING_MODE||!rolePower("supply"))return false;
 let e=estate(),pwr=rolePower("supply");if(now-e.lastSupply<Math.max(5000,20000/pwr))return false;e.lastSupply=now;
 const target=20+Math.floor(pwr*5),i=M.map((_,i)=>i).filter(i=>unlocked(i)&&!isPlant(i)&&s.materials[i]<target&&marketAvailable(i)>=10).sort((a,b)=>s.materials[a]-s.materials[b])[0];
 if(i===undefined||s.gold-marketCost(i,10)<35)return false;
 const price=marketCost(i,10);s.gold-=price;amountLedger("purchases",price);s.materials[i]+=10;Village.recordPurchase(shop,i,10);Enterprise.record(shop,"supply");log("Einkauf: +10 "+M[i].name+" für "+price+" Gold.");return true;
}

function refreshGarden(now=Date.now()){
 if(!world?.inGarden)return;let g=gardenState();
 for(let i=0;i<4;i++){const p=g.plots[i],active=i<g.beds,ready=active&&p&&p.end<=now,st=active?p?ready?"Bereit":"Wächst":"Frei":"Gesperrt";world.setStationState("plot"+i,ready?"ready":active&&p?"busy":"",("Beet "+(i+1)+" · "+st));}
 document.querySelectorAll("[data-grow-time]").forEach(el=>{let p=g.plots[Number(el.dataset.growTime)];if(p)el.textContent=p.end<=now?"Erntebereit":Math.ceil((p.end-now)/1000)+" s verbleibend"});
 document.querySelectorAll("[data-grow-progress]").forEach(el=>{let p=g.plots[Number(el.dataset.growProgress)];if(p)el.style.width=clamp((now-p.start)/(p.end-p.start)*100,0,100)+"%"});
}


// ----- celebration.js -----
"use strict";
// Short, non-modal achievement cards. Rewards are credited by the game,
// never by this queue, and skipping cannot affect progress.
const Celebration=(()=>{
 const pending=[],labels={rank:"Rangaufstieg",recipe:"Neue Entdeckung",milestone:"Meilenstein"};
 const card=document.getElementById("celebration"),img=document.getElementById("celebrationImage"),kind=document.getElementById("celebrationKind"),title=document.getElementById("celebrationTitle"),detail=document.getElementById("celebrationDetail");
 let current=null,timer=null,ready=false;
 function blocked(){return document.hidden||document.body.classList.contains("guiding")||document.body.classList.contains("drawer-open")}
 function showNext(){
  if(!ready||current||blocked()||!pending.length)return;
  current=pending.shift();img.src="assets/celebration-"+current.type+".webp";
  kind.textContent=labels[current.type];title.textContent=current.title;detail.textContent=current.detail||"";
  detail.hidden=!current.detail;
  const quiet=document.body.classList.contains("mobile-ui")&&!document.body.classList.contains("mobile-large-celebrations");
  if(quiet&&current.type==="rank")window.alchemistNotice?.(labels[current.type]+": "+current.title+(current.detail?" · "+current.detail:""));
  card.hidden=quiet;window.alchemistPlayCelebration?.();
  timer=setTimeout(skip,quiet?1500:3400);
 }
 function enqueue(type,heading,info=""){if(!labels[type]||typeof heading!=="string")return;pending.push({type,title:heading,detail:info});showNext()}
 function skip(){window.alchemistStopCelebration?.();clearTimeout(timer);timer=null;current=null;card.hidden=true;showNext()}
 function refresh(){if(current&&blocked()){window.alchemistStopCelebration?.();clearTimeout(timer);timer=null;pending.unshift(current);current=null;card.hidden=true}else showNext()}
 function start(){ready=true;showNext()}
 function clear(){window.alchemistStopCelebration?.();pending.length=0;clearTimeout(timer);timer=null;current=null;card.hidden=true}
 document.getElementById("celebrationSkip").addEventListener("click",skip);
 document.addEventListener("visibilitychange",refresh);
 return Object.freeze({enqueue,skip,start,clear,refresh,get current(){return current},get queued(){return pending.slice()}});
})();


// ----- story-ui.js -----
"use strict";
const storyTestAll=()=>!!s.campaign.testUnlockAll;
const storyEnabled=()=>!TRAINING_MODE&&!introActive()&&Story.unlocked(shop,TEST_MODE&&s.campaign.testUnlockAll);
const storyOffer=()=>storyEnabled()?Story.next(shop,TEST_MODE&&s.campaign.testUnlockAll):null;
const storyCard=()=>{if(!storyEnabled()||Mission.active(shop))return "";const q=Story.active(shop)||storyOffer(),a=Story.state(shop).active;return `<article class="story-card"><span class="eyebrow">WALDGESCHICHTEN</span><h3>${q?q.title:Night.active(shop)?.title||Night.offer(shop,storyTestAll())?.title||"Die alte Waldlichtung"}</h3><p>${a?({gather:Expedition.required(shop)?Expedition.active(shop).goal:"Untersuche die Lichtung und sichere die besonderen Zutaten.",brewing:"Das Sonderelixier ist im Kessel.",ready:Story.nextRitual(shop)?"Vollende das Ritual an der Lichtung.":"Berichte "+q.person+" von deiner Arbeit."})[a.stage]:q?"Ein besonderer Brief von "+q.person+" ist angekommen.":Night.active(shop)?Night.active(shop).goal:Night.offer(shop,storyTestAll())?"Eine Nachricht von "+Night.offer(shop,storyTestAll()).person+" ist angekommen.":"Der Wald verändert sich mit deinen Geschichten. Sammle freigeschaltete Zutaten jeden Tag aufs Neue."}</p>${uiButton("story",q?(a?"Sonderauftrag ansehen":"Brief lesen"):"Waldchronik ansehen",false,"block secondary")}</article>`};
function refreshStory(){
 nightAnnounce();
 const enabled=storyEnabled(),q=storyOffer(),x=Story.state(shop);
 const journal=$("forestJournalButton");if(journal){journal.hidden=!world?.inForest;if(world?.inForest)journal.textContent="❧ "+Expedition.areas[world.forestArea||"clearing"].name+" · Journal"}
 document.querySelectorAll("[data-story-forest]").forEach(b=>b.hidden=!enabled);
 if(world){
  if(world.storyVisible!==enabled){world.storyVisible=enabled;if(world.inCourtyard&&!world.childScene())world.renderStations()}
  if(world.inForest){
   if(world.currentStations().length!==world.validLabels.size||world.currentStations().some(st=>!world.validLabels.has(st.id)))world.renderStations();
   for(const st of world.currentStations()){const label=Expedition.stationLabel(shop,st.id);if(label)world.setStationState(st.id,Expedition.status(shop)?.evidence.includes(st.id)?"":"active",label)}
   const person=forestHostQuest(shop);
   world.setStationState("forestKeeper",person?"active":"",person?(world.forestHostReady(person)?person.person:person.person+" kommt"):"Waldchronik");
   for(const id of Object.keys(Night.stations))if(Night.visible(shop,id))world.setStationState(id,Night.marked(shop,id)?"ready":"",Night.label(shop,id));
   for(const [id,node] of Object.entries({...Story.nodes,forestLantern:{name:"Waldlaterne"}})){const needed=Story.target(shop,id),daily=Forest.left(shop,id);world.setStationState(id,needed||daily?"ready":"",needed?(Story.nextRitual(shop)?.node===id?"Ritual · ":"Spur · ")+node.name:daily?node.name+" · "+daily:Forest.available(shop,id)?node.name+" · morgen":node.name)}
  }
 }
 if(q&&!x.announced.includes(q.id)){x.announced.push(q.id);toast("Ein besonderer Brief von "+q.person+" · Aufträge → Waldgeschichten");log("Sonderauftrag verfügbar: "+q.title)}
}
const storyDialogue=(q,words)=>`<div class="story-speaker"><img loading="lazy" src="${Characters.src(q.person)}" alt="${q.person}"><div><strong>${q.person}</strong><div class="visitor-dialogue" data-speaker="${q.person.toLowerCase()}" data-name="${q.person}"><p>${words}</p><button type="button" class="btn small ghost" data-voice-replay>↻ Anhören</button><button type="button" class="btn small ghost" data-voice-skip hidden>Überspringen</button></div></div></div>`;
const storyProgress=q=>q.gather.map(([k,count])=>{const left=Story.remaining(shop,k),node=Story.nodes[k],seen=Story.state(shop).active?.investigated?.includes(k);return `<div class="delivery-item"><span class="symbol">${node.icon}</span><div><strong>${node.name}</strong><small>${seen?count-left+"/"+count+" · Auftragstasche":"Spur noch nicht untersucht"}</small></div>${left?uiButton("go:"+k,"Hingehen",false,"small secondary"):'<span class="order-ready">✓</span>'}</div>`}).join("");
const storyPrimary=(action,label)=>uiButton(action,label,false,"block").replace('data-ui=', 'data-story-primary data-ui=');
let lastStoryEnding=null;
function forestHostQuest(shop){const last=Story.byId(Story.state(shop).done.at(-1));return (lastStoryEnding===last?.id?last:null)||Story.active(shop)||storyOffer()||last}
function storyNextAction(q){const next=q.gather.find(([id])=>Story.remaining(shop,id)>0);return next?'<p class="story-clue">Als Nächstes: '+Story.nodes[next[0]].name+'. Achte auf die Leuchtkäfer.</p>'+uiButton("go:"+next[0],"Weiter zu: "+Story.nodes[next[0]].name,false,"block secondary"):s.materials[q.raw]<q.qty?storyPrimary("go:market","Zum Markt · "+M[q.raw].name):storyPrimary("go:brew","Zum Kessel")}

function storyHTML(){
 if(!storyEnabled())return '<p>Waldgeschichten werden ab Tag 4 verfügbar.</p>';
 const x=Story.state(shop),q=Story.active(shop)||storyOffer(),a=x.active,last=Story.byId(x.done.at(-1));
 const header='<div class="story-cover"><span class="eyebrow">SONDERAUFTRÄGE · WALD</span><h3>Geschichten der Lichtung</h3><p>'+x.done.length+' / '+Story.quests.length+' Geschichten abgeschlossen</p></div>';
 const ending=lastStoryEnding&&lastStoryEnding===last?.id?'<div class="story-card"><h3>Auftrag abgeschlossen · '+last.title+'</h3>'+storyDialogue(last,last.ending)+'<p>'+rewardText(last.reward)+'</p>'+storyPrimary("storyfarewell:"+last.id,"Gespräch beenden")+'</div>':"";
 if(ending)return header+ending;
 if(drawer==="forestKeeper"&&q&&!world.forestHostReady(q))return header+'<p class="story-card">'+q.person+' ist auf dem Weg zur Lichtung. Einen Moment …</p>';
 let main="";
 if(q&&a&&Expedition.required(shop))return header+expeditionHTML(true)+'<details class="story-card"><summary>Der Brief von '+q.person+'</summary>'+storyDialogue(q,q.letter)+'</details>'+storyHarvestHTML();
 if(Mission.active(shop))return header+MissionUI.card();
 if(q&&!a){main=`<article class="story-card"><h3>${q.title}</h3>${storyDialogue(q,q.letter)}<p class="story-clue">${q.intro}</p><p>Einmalige Rezeptur: <b>${q.recipe}</b></p><p>${rewardText(q.reward)}</p>${storyPrimary("storyaccept:"+q.id,"Auftrag annehmen")}</article>`}
 if(q&&a){
  const atKeeper=near("forestKeeper");
  main=`<article class="story-card"><h3>${q.title}</h3><p class="story-phase">${a.stage==="gather"?"1. Untersuchen & Zutaten sichern":a.stage==="brewing"?"2. Sonderelixier brauen":Story.nextRitual(shop)?"3. Ritual · "+(a.ritual+1)+"/"+q.ritual.length:"4. "+q.person+" berichten"}</p><p><b>${q.recipe}</b> · einmalige Rezeptrolle</p>${a.stage==="gather"?'<p>'+q.intro+'</p>'+storyProgress(q)+uiButton("storyjournal","Fundjournal",false,"block secondary")+`<div class="delivery-item"><span class="symbol">${M[q.raw].icon}</span><div><strong>${M[q.raw].name}</strong><small>${Math.min(q.qty,s.materials[q.raw])}/${q.qty} im Rohstoffvorrat</small></div>${s.materials[q.raw]<q.qty?(Story.gathered(shop)?'<small>Fehlt</small>':uiButton("go:market","Zum Markt",false,"small secondary")):'<span class="order-ready">✓</span>'}</div><p class="story-clue">${q.clue}</p>${storyNextAction(q)}`:a.stage==="brewing"?'<p>Deine Rezeptur arbeitet im Kessel. Hole sie nach Ablauf ab.</p>'+storyPrimary("go:brew","Zum Kessel"): (Story.nextRitual(shop)?'<p>Das Sonderelixier ist bereit. Führe die Schritte an der Lichtung in der richtigen Reihenfolge aus.</p><ol class="ritual-progress">'+q.ritual.map((step,i)=>'<li class="'+(i<a.ritual?"completed":i===a.ritual?"current":"")+'">'+(i<a.ritual?"✓ ":i===a.ritual?"Jetzt: ":"")+step.label+'</li>').join("")+'</ol>'+storyPrimary("go:"+Story.nextRitual(shop).node,"Zum Ritual · "+forestNodeName(Story.nextRitual(shop).node)):'<p>Das Ritual ist vollendet. Erzähle '+q.person+', was geschehen ist.</p>'+(atKeeper&&drawer==="forestKeeper"?storyPrimary("storydeliver:"+q.id,"Mit "+q.person+" sprechen"):storyPrimary("go:forestKeeper","Weiter: "+q.person)))}<details><summary>Der Brief von ${q.person}</summary><p>${q.letter}</p></details><p class="caption">Keine Frist. Die seltenen Zutaten und das Elixier sind ausschließlich für diese Geschichte reserviert.</p></article>`
 }
 if(!q&&!ending)main='<div class="jobbox"><h3>'+ (x.done.length===Story.quests.length?"Die Lichtung ist gerettet":"Ein ruhiger Waldtag")+'</h3><p>'+(x.done.length===Story.quests.length?"Alle drei Erzählungen sind vollendet. Der geheilte Wald liefert neue Zutaten für deinen Laden.":"Der nächste Brief kommt frühestens an Tag "+Story.quests.find(z=>!x.done.includes(z.id)).day+".")+'</p></div>';
 return header+ending+(q&&a?main+nightHTML():nightHTML()+main)+storyHarvestHTML()+MissionUI.history()+(x.done.length?'<h3>Erzählte Geschichten</h3>'+Story.quests.filter(z=>x.done.includes(z.id)).map(z=>row("✓",z.title,z.recipe+" · "+z.person)).join(""):"");
}
const forestNodeName=id=>Story.nodes[id]?.name||"Waldlaterne";
function storyHarvestHTML(){const entries=Object.entries(Forest.nodes).filter(([id])=>Forest.available(shop,id));if(!entries.length)return "";return '<section class="story-card"><h3>Waldvorräte heute</h3><p>Diese Zutaten gehören dir. Sie wachsen am nächsten Tag nach.</p>'+entries.map(([id,n])=>'<div class="delivery-item"><span class="symbol">'+M[n.material].icon+'</span><div><strong>'+M[n.material].name+'</strong><small>'+Forest.left(shop,id)+' / '+n.daily+' heute · '+(s.materials[n.material]||0)+' im Vorrat</small></div>'+uiButton("go:"+id,"Hingehen",false,"small secondary")+'</div>').join("")+'</section>'}
let storyWrong=null;
function storyNodeHTML(id){
 const node=Story.nodes[id]||{icon:"☼",name:"Waldlaterne"},q=Story.active(shop),left=Story.remaining(shop,id),a=Story.state(shop).active;
 const desc=id==="forestBloom"?"Unter dem bemoosten Stamm schimmern seltene Pilze.":id==="forestSpring"?(Forest.shown(shop)===3?"Klares Wasser strömt aus dem geheilten Brunnen.":"Der alte Steinbrunnen wirkt unruhig."):id==="forestResin"?"An der Rinde der alten Esche sammelt sich goldenes Harz.":Forest.shown(shop)?"Die Laterne erhellt den alten Waldweg.":"Die Fassung der alten Laterne ist kalt und leer.";
 let task="",primary=false;
 const step=Story.nextRitual(shop);
 if(q&&a.stage==="gather"&&Expedition.required(shop)){task='<p>Die Spuren des Auftrags führen tiefer in den Wald. Untersuche erst den Mechanismus.</p>'+forestGuideHTML()+uiButton("storyjournal","Fundjournal",false,"block secondary");primary=true}
 else if(q&&a.stage==="gather"&&left){
  const clue=q.investigate[id];
  if(!a.investigated.includes(id)){
   task='<h4>Spur untersuchen</h4><p class="story-clue">'+clue.text+'</p><div class="story-options">'+clue.options.map((option,i)=>uiButton("storyinspect:"+id+":"+i,option,false,"block secondary")).join("")+'</div>'+(storyWrong===id?'<p class="story-feedback" role="status">Die Spur reagiert nicht. Lies den Hinweis noch einmal – nichts wurde verbraucht.</p>':"");
  }else{task='<p class="story-clue">'+(a.expedition?.solved&&!a.expedition.legacy?"Der wiederhergestellte Mechanismus lässt dich die geeigneten Zutaten erkennen.":clue.success)+'</p><p>Du brauchst '+left+' für '+q.recipe+'.</p>'+storyPrimary("storygather:"+id,left+" × für den Auftrag sammeln");primary=true}
 }else if(step?.node===id){task='<h4>Ritual · Schritt '+(a.ritual+1)+' von '+q.ritual.length+'</h4><p class="story-clue">'+step.text+'</p>'+storyPrimary("storyritual:"+id,step.label);primary=true}
 else if(step){task='<p>Die nächste Handlung findet an einem anderen Ort statt.</p>'+storyPrimary("go:"+step.node,"Zum Ritual · "+forestNodeName(step.node));primary=true}
 else if(q&&a.stage==="gather"&&!left){task=(Story.needed(shop,id)?'<p>✓ Spur verstanden und Auftragszutaten gesammelt.</p>':"")+storyNextAction(q);primary=true}
 else if(q&&a.stage==="ready"){task=storyPrimary("go:forestKeeper",q.person+" berichten");primary=true}
 let daily="";
 if(Forest.available(shop,id)){const resource=Forest.nodes[id],count=Forest.left(shop,id),room=Math.max(0,Forest.cap-(s.materials[resource.material]||0)),take=Math.min(count,room),label=take?"Für den Laden sammeln · "+take:count?"Vorrat voll":"Morgen wieder verfügbar";daily='<section class="forest-daily"><h4>Für deinen Laden</h4><p>'+count+' / '+resource.daily+' heute · Vorrat '+(s.materials[resource.material]||0)+' / '+Forest.cap+'</p>'+(take&&!primary&&!task?storyPrimary("storyharvest:"+id,label):uiButton("storyharvest:"+id,label,!take,"block secondary"))+'</section>'}
 return '<article class="story-card"><h3>'+node.icon+' '+node.name+'</h3><p>'+desc+'</p>'+task+daily+uiButton("story","Zur Waldchronik",false,"block secondary")+'</article>'
}
function storyBrewHTML(){
 const q=Story.active(shop),a=Story.state(shop).active;if(!storyEnabled()||!q||a.stage!=="gather"||!Story.gathered(shop)||shop.devices.brew)return "";
 const missing=s.materials[q.raw]<q.qty;
 return `<div class="story-card story-brew"><span class="eyebrow">SONDERREZEPT · NUR EINMAL</span><h3>${q.icon} ${q.recipe}</h3><p>Waldzutaten vollständig. Zusätzlich ${q.qty} × ${M[q.raw].name}.</p><p class="story-clue">${q.clue}</p><div class="segmented">${modes.map(m=>uiButton("storymode:"+m,m+(a.mode===m?" ✓":""),false,a.mode===m?"small":"small secondary")).join("")}</div>${a.hint?'<p class="experiment-risk">Die Resonanz passt nicht zum Hinweis. Es wurde nichts verbraucht.</p>':""}${missing?uiButton("go:market","Es fehlt "+M[q.raw].name+" · Zum Markt",false,"block secondary"):uiButton("storybrew:"+q.id,!a.mode?"Resonanz für Sonderrezept wählen":!productionAllowed("brew",1)?"Heute keine Pausen-Chargen mehr":"Sonderelixier brauen",!a.mode||!productionAllowed("brew",1),"block")}</div>`;
}
function storyCodexHTML(){const done=Story.state(shop).done;if(!done.length)return "";return '<h3>Einmalige Waldrezepturen</h3>'+Story.quests.filter(q=>done.includes(q.id)).map(q=>row(q.icon,q.recipe,q.title+" · nur für die Geschichte")).join("")}
const ForestScene=(()=>{
 let timer=null;
 function skip(){clearTimeout(timer);timer=null;const el=$("forestCinema");if(el&&!el.hidden){el.hidden=true;document.body.classList.remove("scene-open");flushNotices();world?.keys.clear();$("close")?.focus?.()}}
 function show(q){const el=$("forestCinema");if(!el)return;skip();const phase=Forest.stage(shop);$("forestBefore").src=Forest.art(Math.max(0,phase-1));$("forestAfter").src=Forest.art(phase);$("forestCinemaTitle").textContent=({lantern:"Der Weg leuchtet wieder",roots:"Die Esche beginnt zu leben",heart:"Das Herz der Lichtung erwacht"})[q.id];el.dataset.chapter=q.id;el.hidden=false;document.body.classList.add("scene-open");Talk.close();world?.keys.clear();$("forestSkip")?.focus?.();window.alchemistPlayCelebration?.();timer=setTimeout(skip,4000)}
 $("forestSkip")?.addEventListener("click",skip);
 document.addEventListener("keydown",e=>{if($("forestCinema")?.hidden!==false)return;if(e.key==="Escape"||e.key==="Enter"||e.key===" "){e.preventDefault();skip()}e.stopPropagation?.()},true);
 return {show,skip}
})();
function processStoryAction(type,v,extra){
 if(!storyEnabled())return false;
 if(type==="storyjournal"){openDrawer("forestJournal");return true}
 if(expeditionActions.has(type))return processExpeditionAction(type,v,extra);
 if(type==="storyfarewell"&&lastStoryEnding===v){lastStoryEnding=null;closeDrawer();refreshStory();return true}
 if(type==="story"){lastStoryEnding=null;openDrawer("story");return true}
 const q=Story.active(shop);
 if(type==="storyaccept"&&["story","forestKeeper"].includes(drawer)&&(drawer!=="forestKeeper"||world.forestHostReady(storyOffer()))&&Story.accept(shop,v,TEST_MODE&&s.campaign.testUnlockAll)){lastStoryEnding=null;change("Sonderauftrag angenommen: "+Story.active(shop).title);return true}
 if(type==="storyinspect"&&drawer===v&&world.inForest&&near(v)){const clue=q?.investigate[v];if(!clue||Story.state(shop).active.stage!=="gather")return false;if(!Story.inspect(shop,v,Number(extra))){storyWrong=v;renderDrawer(true);window.alchemistPlayEffect?.("click");return false}storyWrong=null;window.alchemistPlayEffect?.("garden");change("Spur verstanden · "+forestNodeName(v),v,"✧");return true}
 if(type==="storyritual"&&drawer===v&&world.inForest&&near(v)){const step=Story.nextRitual(shop);if(!step||!Story.perform(shop,v))return false;window.alchemistPlayEffect?.("garden");change(step.label,v,"✧",true);return true}
 if(type==="storyharvest"&&drawer===v&&world.inForest&&near(v)){const count=Forest.harvest(shop,s.materials,v);if(!count)return false;window.alchemistPlayEffect?.("garden");change("Waldvorrat: +"+count+" "+M[Forest.nodes[v].material].name,v,"+"+count);return true}
 if(type==="storygather"&&drawer===v&&world.inForest&&near(v)){const count=Story.collect(shop,v);if(count){window.alchemistPlayEffect?.("garden");change(count+" × "+Story.nodes[v].name+" für "+q.recipe+" gesammelt",v,"+"+count+" "+Story.nodes[v].icon);return true}}
 if(type==="storymode"&&drawer==="brew"&&near("brew")&&Story.choose(shop,v)){save();renderDrawer(true);return true}
 if(type==="storybrew"&&drawer==="brew"&&near("brew")&&!shop.devices.brew&&productionAllowed("brew",1)&&q?.id===v){
  if(!Story.begin(shop,s.materials,v)){save();renderDrawer(true);return false}
  recordProduction("brew",1);const now=Date.now();shop.devices.brew={kind:"quest",id:-1,questId:q.id,start:now,end:now+q.duration,q:1,yield:0,reservedSpace:0,mode:q.mode};change(q.recipe+" wird gebraut","brew","⚗ Start");closeDrawer();return true
 }
 if(type==="storydeliver"&&drawer==="forestKeeper"&&world.inForest&&near("forestKeeper")&&world.forestHostReady(q)){
  const result=Story.deliver(shop,v);if(!result)return false;
  const w=result.reward;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;lastStoryEnding=result.id;change("Sonderauftrag erfüllt: "+result.title+" · "+rewardText(w),"forestKeeper","✓",true);world.syncForestArt();ForestScene.show(result);return true
 }
 return false
}


// ----- expedition-ui.js -----
"use strict";
function expeditionHTML(compact=false){
 const q=Expedition.active(shop),x=Expedition.status(shop),a=Story.state(shop).active,archive=Story.state(shop).archive||{};
 const names=Object.entries(Expedition.areas),visited=Story.state(shop).visited||["clearing"];
 const map='<div class="expedition-map" aria-label="Waldkarte">'+names.map(([id,n])=>'<div class="expedition-map-node '+(world?.inForest&&world.forestArea===id?'here':visited.includes(id)?'visited':'')+'"><span class="expedition-dot">'+(visited.includes(id)?"◆":Expedition.allowed(shop,id)?"◇":"·")+'</span><span>'+ (Expedition.allowed(shop,id)?n.name:"Unerforscht")+'</span></div>').join("")+'</div>';
 const history=Object.entries(archive).map(([id,e])=>'<details class="expedition-entry"><summary>'+Expedition.chapters[id].title+' · abgeschlossen</summary>'+Expedition.chapters[id].nodes.filter(n=>e.evidence.includes(n.id)).map(n=>'<p><b>'+n.name+'</b> · '+n.clue+'</p>').join("")+'</details>').join("");
 if(!q||!x||x.legacy)return '<section class="story-card"><h3>Fundjournal</h3>'+map+'<p>'+(x?.legacy?"Dein bereits begonnener Auftrag bleibt unverändert.":"Neue Spuren erscheinen mit den nächsten Geschichten.")+'</p>'+history+uiButton("story","Waldchronik",false,"block secondary")+'</section>';
 const stage=a.id,found=q.nodes.filter(n=>x.evidence.includes(n.id));
 const data=stage==="lantern"?Expedition.symbols:null;
 const state=stage==="lantern"?x.values.map((n,i)=>q.nodes[i].name+" "+data[n][0]).join(" · "):stage==="roots"?x.values.join(" + ")+" = "+x.values.reduce((n,v)=>n+v,0)+" Maße":x.path.map(n=>Expedition.tiles[n][0]).join(" → ");
 const next=Expedition.primaryNode(shop),nextName=Expedition.nodes[next]?.name||Expedition.consoles[next]?.name;
 return '<section class="story-card expedition-journal"><span class="eyebrow">'+Expedition.areas[q.area].name+'</span><h3>'+q.title+'</h3><p>'+ (x.solved?q.resolution+" Sichere jetzt die Zutaten auf der Lichtung.":q.goal)+'</p>'+map+'<div class="expedition-status"><strong>Fundsachen</strong><span>'+found.length+' / 3</span></div><div class="expedition-meter"><i style="width:'+100*found.length/3+'%"></i></div>'+q.nodes.map(n=>'<article class="expedition-entry"><strong>'+ (x.evidence.includes(n.id)?"✓ ":"◇ ")+n.name+'</strong><p>'+(x.evidence.includes(n.id)?n.clue:"Noch nicht untersucht.")+'</p></article>').join("")+'<p class="expedition-state">'+state+'</p>'+(!x.solved?(world?.inForest?forestGuideHTML(next):storyPrimary("go:"+q.nodes[0].id,"In den Wald · "+Expedition.areas[q.area].name)):storyPrimary("go:"+(a.stage==="gather"?Story.active(shop).gather.find(([id])=>Story.remaining(shop,id)>0)?.[0]||"brew":a.stage==="brewing"?"brew":Story.nextRitual(shop)?.node||"forestKeeper"),"Weiter zur Geschichte"))+(!compact?history+uiButton("story","Waldchronik",false,"block secondary"):"")+'</section>';
}
function expeditionNodeHTML(id){
 const n=Expedition.nodes[id],consoleNode=Expedition.consoles[id],entry=n||consoleNode,q=Expedition.chapters[entry.chapter],x=Expedition.status(shop);
 const headline='<section class="story-card expedition-station"><span class="eyebrow">'+Expedition.areas[q.area].name+'</span>';
 const journal=uiButton("storyjournal","Fundjournal öffnen",false,"block secondary");
 const archived=Story.state(shop).archive?.[entry.chapter];const clue=n&&(x?.evidence.includes(id)||archived?.evidence.includes(id))?'<p class="story-clue">'+n.clue+'</p>':"";
 if(!Expedition.at(shop,id))return headline+'<p>'+ (n?n.desc:"Der alte Mechanismus ruht.")+'</p>'+clue+'<p>'+(Story.state(shop).done.includes(entry.chapter)||x?.solved&&!x.legacy&&Story.active(shop)?.id===entry.chapter?q.resolution:"Aktuell gibt es hier nichts zu verändern.")+'</p>'+(consoleNode&&x?.solved&&!x.legacy&&Story.active(shop)?.id===entry.chapter&&Story.state(shop).active.stage==="gather"?storyNextAction(Story.active(shop)):"")+journal+'</section>';
 if(n){
  const seen=x.evidence.includes(id);
  let apparatus="";
  if(n.chapter==="lantern"){const v=Expedition.symbols[x.values[n.index]];apparatus='<div class="expedition-dial"><span class="dial-glyph">'+v[0]+'</span><strong>'+v[1]+'</strong></div><div class="expedition-adjust">'+uiButton("storyadjust:"+id+":-1","↶ Drehen",false,"secondary")+uiButton("storyadjust:"+id+":1","Drehen ↷",false,"secondary")+'</div>'}
  if(n.chapter==="roots"){const v=x.values[n.index];apparatus='<div class="expedition-basin"><div class="basin-water" style="height:'+v*25+'%"></div><strong>'+v+' / 4</strong></div><div class="expedition-adjust">'+uiButton("storyadjust:"+id+":-1","− Wasser",v===0,"secondary")+uiButton("storyadjust:"+id+":1","+ Wasser",v===4,"secondary")+'</div>'}
  return headline+'<p>'+n.desc+'</p>'+ (seen?clue:storyPrimary("storyevidence:"+id,"Inschrift untersuchen"))+apparatus+journal+'</section>';
 }
 const seen=x.evidence.length===3;
 let mechanism="";
 if(entry.chapter==="lantern"){mechanism='<div class="expedition-summary">'+x.values.map((v,i)=>'<div><span>'+Expedition.symbols[v][0]+'</span><small>'+["Links","Mitte","Rechts"][i]+'</small></div>').join("")+'</div><p>Drehe die Zeichen direkt an den drei Steinen.</p>'}
 if(entry.chapter==="roots"){const sum=x.values.reduce((n,v)=>n+v,0);mechanism='<div class="expedition-summary">'+x.values.map((v,i)=>'<div><span>'+v+'</span><small>'+["Links","Mitte","Rechts"][i]+'</small></div>').join("")+'</div><p>Aktuelle Wassermenge: <b>'+sum+' Maße</b>. Reguliere die Ventile an den Becken.</p>'}
 if(entry.chapter==="heart"){const p=x.path;mechanism='<p>Verbinde benachbarte Siegel anhand der Fragmente.</p><div class="expedition-grid" aria-label="Siegel-Leitung">'+Expedition.tiles.map(([icon,name],i)=>{
  const ix=p.indexOf(i),prev=p[ix-1],next=ix>=0?p[ix+1]:undefined,dirs=[prev,next].filter(v=>Number.isInteger(v)&&Expedition.adjacent(i,v)).map(v=>v===i-3?"north":v===i+3?"south":v===i-1?"west":"east"),can=!p.includes(i)&&Expedition.adjacent(p.at(-1),i)||i===p.at(-2);
  return '<button type="button" class="expedition-tile '+(ix>=0?"linked ":"")+(i===p.at(-1)?"endpoint ":"")+dirs.join(" ")+'" data-ui="storytile:'+id+':'+i+'" aria-label="'+name+(ix>=0?", verbunden":"")+'" '+(!can?"disabled":"")+'><span>'+icon+'</span><small>'+name+'</small></button>'
 }).join("")+'</div><div class="expedition-adjust">'+uiButton("storyundo:"+id,"↶ Zurück",p.length<2,"secondary")+uiButton("storyreset:"+id,"Neu beginnen",p.length<2,"secondary")+'</div>'}
 const feedback=x.attempts?'<p class="story-feedback" role="status">'+(entry.chapter==="lantern"?"Das Tor bleibt still. Prüfe die Reihenfolge der Zeichen.":entry.chapter==="roots"?"Der Wasserlauf stockt. Vergleiche Mengen und Verteilung.":"Der Strom erlischt. Prüfe die Reihenfolge der Fragmente.")+' Kein Material verbraucht.</p>':"";
 const hints=x.hints?'<div class="story-clue">'+q.hints.slice(0,x.hints).map(y=>'<p>'+y+'</p>').join("")+'</div>':"";
 return headline+mechanism+'<p>'+x.evidence.length+' / 3 Inschriften gefunden'+(seen?" – bereit zur Prüfung.":" – erkunde zuerst die Umgebung.")+'</p>'+feedback+hints+(seen&&x.hints<3?uiButton("storyhint:"+id,["Andeutung","Deutlicherer Hinweis","Lösung zeigen"][x.hints],false,"block secondary"):"")+(seen?storyPrimary("storysolve:"+id,entry.chapter==="lantern"?"Zeichen prüfen":entry.chapter==="roots"?"Wasser freigeben":"Strom freigeben"):uiButton("storysolve:"+id,"Erst alle Fragmente finden",true,"block"))+journal+'</section>';
}
const expeditionActions=new Set(["storyevidence","storyadjust","storytile","storyundo","storyreset","storyhint","storysolve"]);
function processExpeditionAction(type,id,extra){
 if(drawer!==id||!world?.inForest||!near(id)||!Expedition.at(shop,id))return false;
 let success=false;
 if(type==="storyevidence")success=Expedition.record(shop,id);
 else if(type==="storyadjust")success=Expedition.adjust(shop,id,Number(extra));
 else if(type==="storytile")success=Expedition.tile(shop,id,Number(extra));
 else if(type==="storyundo"||type==="storyreset")success=Expedition.reset(shop,id,type==="storyundo");
 else if(type==="storyhint")success=Expedition.hint(shop,id);
 else if(type==="storysolve"){success=Expedition.solve(shop,id);if(!success){save();renderDrawer(true);window.alchemistPlayEffect?.("wrong");return false}}
 if(!success)return false;
 if(type==="storyevidence"){window.alchemistPlayEffect?.("garden");change("Inschrift im Fundjournal · "+Expedition.nodes[id].name,id,"✧")}
 else if(type==="storysolve"){window.alchemistPlayEffect?.("solve");change("Mechanismus geöffnet · Die Auftragszutaten sind erreichbar",id,"✧",true)}
 else{save();refreshStory();renderDrawer(true);window.alchemistPlayEffect?.("click")}
 return true;
}


// ----- night-ui.js -----
"use strict";
const nightAll=()=>TEST_MODE&&s.campaign.testUnlockAll;
const nightEnabled=()=>storyEnabled()&&(nightAll()||Night.started(shop)||Story.state(shop).done.includes("heart"));
const nightMissing=o=>Object.entries(o.requires).filter(([k,v])=>Night.state(shop).choices[k]!==v).map(([k])=>({loop:"Miras Vertrauen aus der ersten Nacht",voice:"der Schlüssel aus der zweiten Nacht"})[k]).join(" und ");
const nightSpeaker=(q,words)=>storyDialogue(q,words);
const nightCost=o=>Object.entries(o.cost).map(([i,n])=>'<small class="'+((s.materials[i]||0)>=n?"":"night-missing")+'">'+M[i].icon+" "+M[i].name+" "+Math.min(n,s.materials[i]||0)+"/"+n+'</small>').join(" ");
function nightGiftHTML(){const n=Night.giftLeft(shop),e=Night.ending(shop);if(!e?.gift)return "";return uiButton("nightgift",n?"Gabe des Waldes abholen · "+n+" Gold":"Gabe heute schon abgeholt",!n,"block secondary")}
function nightGoButton(){const k=Night.nextStation(shop);return k?forestGuideHTML(k):""}
function nightHTML(){
 if(!nightEnabled())return "";
 const x=Night.state(shop),q=Night.active(shop),offer=Night.offer(shop,nightAll()),end=Night.ending(shop);
 const history=x.done.length?'<details class="night-history"><summary>Was du getan hast</summary>'+x.done.map((id,i)=>{const c=Night.chapters[i],o=c.decide.options.find(o=>o.id===x.choices[id]);return '<p><b>'+c.title+':</b> '+o.label+'</p>'}).join("")+'</details>':"";
 let main="";
 if(end)main='<h4>Ende: '+end.title+'</h4><p>'+end.text+'</p>'+nightGiftHTML();
 else if(q){const a=x.active,keys=Object.keys(q.evidence);main='<h4>Kapitel '+(x.done.length+1)+' · '+q.title+'</h4><p>'+q.goal+'</p>'+nightCarried()+'<ul class="night-clues">'+keys.map(k=>'<li>'+(!a.found.includes(k)&&Night.stations[k].area==="mirror"&&!Night.mirrorOpen(shop)?"◇ ???":a.found.includes(k)?"✓ <b>"+Night.stations[k].name+":</b> "+q.evidence[k].text:"◇ "+Night.stations[k].name+" – noch nicht gefunden")+'</li>').join("")+'</ul>'+nightGoButton()+'<details><summary>Die Nachricht von '+q.person+'</summary><p>'+q.letter+'</p></details>'}
 else if(offer)main='<h4>Kapitel '+(x.done.length+1)+' · '+offer.title+'</h4>'+nightSpeaker(offer,offer.letter)+'<p class="caption">Unheimliche Geschichte. Nimm dir Zeit und lies mit.</p>'+storyPrimary("nightaccept:"+offer.id,x.done.length?"Wieder in die Nacht":"Zu Mira in die Nacht");
 else main='<p>Die Nächte sind ruhig. Die nächste Nachricht kommt frühestens an Tag '+Night.unlockDay(shop)+'.</p>';
 return '<article class="story-card night-card"><span class="eyebrow">DIE LANGE NACHT</span>'+main+history+'</article>';
}
function nightCarried(){const c=Night.carried(shop);return c.length?'<p class="night-carried">Bei dir: '+c.join(", ")+'</p>':""}
function nightNodeHTML(k){
 const node=Night.stations[k],q=Night.active(shop),x=Night.state(shop),a=x.active;let body="";
 if(q&&Night.needs(shop,k)&&Night.blocked(shop,k))body='<p>Mitten im Quellwasser steht eine Tür. Dort, wo der Griff sein müsste, ist nur ein viereckiges Loch.</p><p class="story-clue">Du brauchst etwas, das hier hineinpasst.</p>'+nightGoButton();
 else if(q&&Night.needs(shop,k))body='<p>'+({nightLamp:"Im Moos glimmt etwas.",nightHandle:"Etwas blitzt zwischen den Strichen.",nightDoor:"Das Loch in der Tür hat genau die Form eines Türgriffs.",nightDiary:"Ein aufgeschlagenes Buch. Die Tinte ist noch feucht.",nightMarks:"Weiße Striche leuchten an der Mauer.",nightSteps:"Der Boden glänzt nass.",nightBox:"Irgendwo klimpert es, ganz leise.",nightCircle:"Ein Kreis aus Steinen. Jemand wartet."})[k]+'</p>'+storyPrimary("nightexamine:"+k,"Untersuchen");
 else{
  if(q&&a.found.includes(k))body+='<p class="story-clue">'+q.evidence[k].text+'</p>'+uiButton("nightreplay:"+k,"Gespräch noch einmal",false,"block secondary");
  if(q&&k==="nightCircle"&&Night.needsCircle(shop)&&Night.allFound(shop)){
   body+='<p><b>Lege die Nacht in ihre Reihenfolge.</b> Deine Funde verraten, was zuerst geschah.</p><ol class="night-order">'+[0,1,2,3,4].map(i=>'<li>'+(a.order[i]?Night.items[a.order[i]].icon+" "+Night.items[a.order[i]].name:"—")+'</li>').join("")+'</ol>'
    +(a.order.length<5?'<div class="night-items">'+["chalk","mirror","bell","key","lamp"].map(i=>uiButton("nightplace:"+i,Night.items[i].icon+" "+Night.items[i].name,a.order.includes(i),"secondary")).join("")+'</div>':'<p class="story-feedback" role="status">Die Stimme lacht. '+a.correct+' von 5 liegen richtig.</p>')
    +uiButton("nightclear","Kreis leeren",!a.order.length,"block secondary")
    +'<details'+keepOpen("night-clues",true)+'><summary>Gesammelte Hinweise</summary>'+Object.values(q.evidence).map(v=>'<p>'+v.text+'</p>').join("")+'</details>';
  }else if(q&&Night.ready(shop)&&q.decide.at===k){
   body+='<p><b>'+q.decide.prompt+'</b></p>'+q.decide.options.map(o=>{const ok=Night.meets(shop,o),pay=Night.affordable(o,s.materials);return '<div class="night-choice"><strong>'+o.label+'</strong><p>'+o.info+'</p>'+(Object.keys(o.cost).length?'<p>'+nightCost(o)+'</p>':"")+uiButton("nightdecide:"+o.id,!ok?"Es fehlt: "+nightMissing(o):!pay?"Zutaten fehlen":"So entscheiden",!ok||!pay,"block")+'</div>'}).join("")+'<p class="caption">Diese Entscheidung bleibt. Du kannst auch später wiederkommen.</p>';
  }else if(q)body+=nightGoButton();
  else{
   body+='<p>'+(x.choices.dawn==="stay"?"Jemand summt. Es klingt genau wie Mira.":x.choices.dawn==="together"?"Die Steine sind warm. Hier liegt ein Päckchen ohne Absender.":x.done.length===3?"Der Kreis ist leer. Die Spuren trocknen nie.":"Zehn Steine. Bei Tag wirkt alles harmlos.")+'</p>'+nightGiftHTML();
  }
 }
 return '<article class="story-card night-card"><span class="eyebrow">DIE LANGE NACHT</span><h3>'+node.icon+' '+node.name+'</h3>'+body+uiButton("story","Zur Waldchronik",false,"block secondary")+'</article>';
}
// Gesprächsszenen: Zeile für Zeile, mit Portrait, jederzeit überspringbar.
const NightScene=(()=>{
 let lines=[],i=0,title="",outro="",key="",own=null;
 const el=id=>$(id);
 function render(){
  const ask=lines[i]?.ask,box=el("nightCinemaChoices");
  if(box){box.hidden=!ask;box.innerHTML=ask?ask.map((o,n)=>'<button type="button" class="btn secondary" data-answer="'+n+'">'+o.say+'</button>').join(""):"";el("nightCinemaClose").hidden=!!ask}
  const last=i>=lines.length,[who,text]=last?["",outro]:ask?lines[i].line||["Du","…"]:lines[i];
  el("nightCinemaTitle").textContent=title;el("nightCinemaName").textContent=who==="???"?"Die andere Stimme":who;el("nightCinemaText").textContent=text;
  const img=el("nightCinemaFace");img.hidden=!["Mira","???","Dorian","Ilvi","Ruben","Veit","Noor","Sven","Leif"].includes(who);if(!img.hidden)img.src=Characters.face(who==="???"?"Mira":who);
  el("nightCinema").dataset.who=who==="???"?"other":who==="Du"?"you":who?"mira":"story";
  el("nightCinemaClose").textContent=i>=lines.length-(outro?0:1)?"Schließen":"Weiter";
 }
 function close(){const d=el("nightCinema");if(d)d.hidden=true;document.body.classList.remove("scene-open");const after=own?.done;own=null;flushNotices();after?.()}
 function choose(n){const o=lines[i]?.ask?.[n];if(!o)return;if(own)own.answer?.(o.id);else Night.answer_(shop,key+":"+i,o.trust);save();const again=o.again?[{...lines[i],ask:lines[i].ask.filter(x=>x!==o)}]:[];lines=[...lines.slice(0,i),["Du",o.say.replace(/[„“]/g,"")],...o.reply,...again,...lines.slice(i+1)];render()}
 function next(){if(lines[i]?.ask)return;i++;if(i>=lines.length+(outro?1:0))close();else render()}
 function show(head,script,end="",id=head,handlers=null){if(!el("nightCinema"))return;title=head;key=id;own=handlers;lines=script.filter((l,n)=>own||!l.ask||!Night.state(shop).asked.includes(id+":"+n));outro=end;i=0;el("nightCinema").hidden=false;document.body.classList.add("scene-open");Talk.close();render();world?.keys.clear();el("nightCinemaClose")?.focus?.()}
 $("nightCinemaClose")?.addEventListener("click",next);$("nightCinemaSkip")?.addEventListener("click",close);
 $("nightCinemaChoices")?.addEventListener("click",e=>{const b=e.target.closest?.("[data-answer]");if(b){e.stopPropagation?.();choose(Number(b.dataset.answer))}});
 document.addEventListener("keydown",e=>{if($("nightCinema")?.hidden!==false)return;if(e.key==="Escape"){e.preventDefault();close()}else if(e.key==="Enter"||e.key===" "){e.preventDefault();next()}e.stopPropagation?.()},true);
 return {show,close,next,choose};
})();
function nightGoForest(){if(!world||world.inForest)return;if(!world.inCourtyard)world.enterCourtyard();world.inGarden=world.inVillage=world.inAnnex=false;world.enterForest()}
function nightRefreshWorld(){if(world?.inForest){world.renderStations();refreshStory()}}
function processNightAction(type,v){
 if(!nightEnabled())return false;
 const here=k=>drawer===k&&world.inForest&&near(k)&&Night.visible(shop,k);
 if(type==="nightaccept"){
  if(!["story","forestKeeper","forestJournal"].includes(drawer)||!Night.accept(shop,v,nightAll()))return false;
  const q=Night.active(shop);closeDrawer();Night.echo(false);nightGoForest();nightRefreshWorld();change("Die lange Nacht · "+q.title);NightScene.show(q.title,q.scene);return true;
 }
 if(type==="nightexamine"){if(!here(v)||!Night.examine(shop,v))return false;window.alchemistPlayEffect?.("garden");nightRefreshWorld();change("Fund · "+Night.stations[v].name,v,"✧");NightScene.show(Night.stations[v].name,Night.active(shop).evidence[v].talk);return true}
 if(type==="nightreplay"){const q=Night.active(shop);if(!q?.evidence[v])return false;NightScene.show(Night.stations[v].name,q.evidence[v].talk);return true}
 if(type==="nightplace"||type==="nightclear"){
  if(!here("nightCircle"))return false;const ok=type==="nightplace"?Night.place(shop,v):Night.clearCircle(shop);if(!ok)return false;
  window.alchemistPlayEffect?.("click");save();nightRefreshWorld();if(Night.state(shop).active.solved)change("Die Nacht ist geordnet","nightCircle","◎",true);else renderDrawer(true);return true;
 }
 if(type==="nightdecide"){
  const q=Night.active(shop);if(!q||!here(q.decide.at))return false;
  const o=Night.decide(shop,s.materials,v);if(!o)return false;
  if(o.gold){s.gold+=o.gold;amountLedger("income",o.gold)}
  if(o.rep)shop.rep=Math.max(0,shop.rep+o.rep);
  s.rp+=40;s.xp+=60;
  const end=Night.ending(shop),parts=["+40 Forschung","+60 EP"];if(o.gold)parts.unshift("+"+o.gold+" Gold");if(o.rep)parts.push((o.rep>0?"+":"−")+Math.abs(o.rep)+" Ruf");
  closeDrawer();nightRefreshWorld();change(q.title+" · "+parts.join(" · "),null,null,true);
  NightScene.show(end?"Ende: "+end.title:q.title,o.scene,end?end.text:"");return true;
 }
 if(type==="nightgift"){const n=Night.takeGift(shop);if(!n)return false;s.gold+=n;amountLedger("income",n);change("Gabe des Waldes: +"+n+" Gold",null,null,true);renderDrawer(true);return true}
 return false;
}
function nightAnnounce(){const q=Night.offer(shop,nightAll());if(!nightEnabled()||!q)return;const n=Night.state(shop).done.length+1;if(Night.state(shop).announced<n){Night.state(shop).announced=n;toast("Nachricht von Mira, mitten in der Nacht · Aufträge → Waldgeschichten");log("Die lange Nacht: neue Nachricht")}}


// ----- talk.js -----
"use strict";
// Sprechblasen unten im Bild (mit Quasselstimme) und Dankesgeschenke der Kundschaft.
const Talk=(()=>{
 let timer=null,hide=null,full="",textEl=null,current=null;const greeted=new Set();
 const pick=(list,n)=>list[Math.abs(n)%list.length];
 const hash=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0);
 const thanks=["Danke dir! Genau das habe ich gebraucht.","Wunderbar. Bis bald!","Du rettest mir den Abend.","Das riecht besser als beim alten Händler.","Stimmt so. Ich komme wieder.","Meine Nachbarn werden neidisch sein.","Das wärmt schon beim Ansehen.","Ich erzähle es niemandem. Sonst ist morgen alles weg.","Sorgfältig verkorkt. So mag ich das.","Dafür bin ich gern durch den Regen gelaufen."];
 function stop(){clearInterval(timer);timer=null;if(textEl)textEl.textContent=full}
 function close(){stop();clearTimeout(hide);current=null;textEl=null;const box=$("talkBubble");if(box){box.hidden=true;box.innerHTML=""}}
 function say(name,src,text,{actions=[],list=[],ms=7000,hold=false}={}){
  const box=$("talkBubble");if(!box)return false;stop();clearTimeout(hide);full=String(text);current={name,hold,text:full,actions:actions.map(a=>a.id)};
  box.innerHTML=(src?'<img src="'+src+'" alt="">':"")+'<div class="talk-body"><b></b><p class="talk-text" aria-live="polite"></p>'+(list.length?'<ul>'+list.map(l=>'<li>'+l+'</li>').join("")+'</ul>':"")+'<div class="talk-actions">'+actions.map(a=>'<button type="button" class="btn'+(a.second?" secondary":"")+'" data-talk="'+a.id+'">'+a.label+'</button>').join("")+'</div></div><button type="button" class="talk-x" data-talk="close" aria-label="Sprechblase schließen">×</button>';
  box.hidden=false;const title=box.querySelector?.("b");if(title)title.textContent=name;textEl=box.querySelector?.(".talk-text")||null;
  if(textEl){const full2=window.alchTr?window.alchTr(full):full;if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)textEl.textContent=full2;else{let i=0;textEl.textContent="";timer=setInterval(()=>{i+=2;textEl.textContent=full2.slice(0,i);if(i%6===0&&/\p{L}/u.test(full2[i-1]||""))window.alchemistMumble?.(name,i/2);if(i>=full2.length)stop()},45)}}
  if(!actions.length)hide=setTimeout(close,ms+full.length*30);
  return true;
 }
 function greet(q){return say(q.name,portrait(q),customerRequest(q))}
 // Sagt einmal Hallo, sobald jemand an der Theke angekommen ist.
 function watch(){
  const chip=$("giftChip");if(chip)chip.hidden=!shop.gifts?.pending||!!current||!!drawer||storyPause()||TRAINING_MODE;
  if(!world||drawer||current||world.inCourtyard||world.childScene()||storyPause()||introActive()||TRAINING_MODE)return;
  const q=shop.queue.find(x=>!greeted.has(x.uid)&&arrived(x.uid));if(!q)return;greeted.add(q.uid);greet(q);
 }
 // Gespräche einer Geschichte halten die Zeit an; Grüße und Geschenke an der Theke nicht.
 const dialogue=()=>!!current?.hold;
 return {say,close,stop,greet,watch,dialogue,thank:q=>say(q.name,portrait(q),pick(thanks,(shop.day||1)*3+shop.served)),seen:uid=>greeted.add(uid),get current(){return current}};
})();
const Gifts=(()=>{
 const EVERY=4;
 const fresh=()=>({sales:0,count:0,day:0,pending:null});
 const normalize=raw=>{const g=fresh();if(!raw||typeof raw!=="object")return g;for(const k of ["sales","count","day","lastRecipe"])g[k]=Math.max(0,Math.floor(Number(raw[k])||0));if(raw.visits&&typeof raw.visits==="object")g.visits={...raw.visits};const p=raw.pending;if(p&&typeof p==="object"&&typeof p.name==="string")g.pending={name:p.name.slice(0,60),src:String(p.src||""),trust:!!p.trust};return g};
 const state=()=>shop.gifts||(shop.gifts=fresh());
 // Höchstens ein Geschenk pro Spieltag, nur nach selbst bedienten Verkäufen.
 function sale(q){const g=state();g.sales++;g.visits||={};g.visits[q.name]=(g.visits[q.name]||0)+1;if(g.pending||g.day===shop.day||g.sales<EVERY)return false;g.sales=0;g.day=shop.day;g.pending={name:q.name,src:portrait(q),trust:g.visits[q.name]>=2};return true}
 function offer(){const g=state();if(!g.pending)return false;return Talk.say(g.pending.name,g.pending.src,g.pending.trust?"Du hast mir jetzt schon öfter geholfen. Zu Hause lag etwas, das bei dir besser aufgehoben ist.":"Warte kurz! Ich habe dir etwas mitgebracht. Als Dank.",{actions:[{id:"gift",label:"🎁 Geschenk annehmen"},{id:"close",label:"Später",second:true}]})}
 function recipePool(){return ITEMS.map((r,id)=>id).filter(id=>isBase(id)&&!template(id)&&unlocked(ITEMS[id].a)&&unlocked(ITEMS[id].b))}
 function accept(){
  const g=state(),p=g.pending;if(!p)return null;g.pending=null;g.count++;const list=[];
  const mats=M.map((m,i)=>i).filter(i=>unlocked(i)),i=mats[(g.count*3+shop.day)%mats.length],qty=Math.min(4+g.count%3,isPlant(i)?plantRoom(i):99);
  if(qty>0){s.materials[i]=(s.materials[i]||0)+qty;list.push(M[i].icon+" "+qty+" × "+M[i].name)}
  const gold=12+(g.count%4)*6;s.gold+=gold;amountLedger("income",gold);list.push("◈ "+gold+" Gold");
  // Jedes dritte Geschenk (und das erste) enthält eine Rezeptrolle, solange es passende gibt.
  const pool=recipePool();if((p.trust||g.count>=3)&&g.count-(g.lastRecipe??-9)>=2&&pool.length){g.lastRecipe=g.count;const id=pool[0];s.campaign.scrolls.push(id);shop.ownMixes=(shop.ownMixes||[]).filter(x=>x!==id);list.push("❏ Neues Rezept: "+ITEMS[id].name)}
  Talk.say(p.name,p.src,"Im Geschenk war:",{list,actions:[{id:"close",label:"Danke!"}]});save();updateHUD();return list;
 }
 return {EVERY,fresh,normalize,sale,offer,accept};
})();
if(typeof document!=="undefined")document.addEventListener?.("click",e=>{const id=e.target.closest?.("[data-talk]")?.dataset.talk;if(id==="close")Talk.close();else if(id==="gift")Gifts.accept();else if(/^(folk|event)-/.test(id||""))Folk.act(id);else if(id?.startsWith("find-"))Find.act(id.slice(5));else if(Extend.talkAct(id));else if(id?.startsWith("case-"))CaseUI.act(id.slice(5));else if(id?.startsWith("mission-"))MissionUI.act(id.slice(8));else if(id==="reopen"){$("giftChip").hidden=true;Gifts.offer()}else if(e.target.closest?.("#talkBubble"))Talk.stop()});


// ----- find.js -----
// Besucher bringt die dritte Zutat: privater Auftrag, dann Suche im Hof.
const Find=(()=>{
const NEED=3,HOME={x:1120,y:600},DOOR={x:768,y:978},YARD={x:920,y:470},SPOTS=[{x:640,y:610},{x:930,y:720},{x:600,y:830},{x:900,y:560}];
const has=()=>s.campaign.seeds.includes(2),state=()=>shop.find||(shop.find={step:0,tried:[]});
const src=()=>"assets/characters/bran.webp",face=()=>"assets/characters/kaze-face.webp";
let ninja=null,announced=false,yardSaid=false;
const ready=()=>!TRAINING_MODE&&!has()&&shop.served>=3;
const spot=()=>{const g=state();if(!Number.isInteger(g.spot)||!SPOTS[g.spot])g.spot=(shop.day+shop.served)%SPOTS.length;return SPOTS[g.spot]};
// Regen: bis der Stein gefunden ist, danach noch bis zum nächsten Tag.
const rain=()=>{const g=shop.find;return !!g&&(g.step===2||g.step===3&&g.rainDay>=shop.day)};
const PSST="Psst. Ich kenne einen Stein, der nie kalt wird.";
const say=(text,opt)=>Talk.say("Kaze",face(),text,{hold:!!opt?.actions,...opt});
function card(){const g=shop.find;if(!g||has()||g.step<1||g.step>2)return "";
 return '<div class="jobbox"><h3>Kazes Auftrag</h3><p>'+(g.step===1?"Braue "+NEED+" Lebenslicht und gib sie Kaze im Laden. Im Rucksack: "+Math.min(bag(1),NEED)+" / "+NEED+".":"Suche im Hof die Stelle, die im Regen trocken bleibt.")+'</p></div>'}
function offer(){const g=state();
 if(g.step===0)return say(PSST+" Braue mir privat "+NEED+" Lebenslicht, dann verrate ich dir, wo er liegt.",{actions:[{id:"find-yes",label:"Auftrag annehmen"}]});
 if(g.step===1)return say(bag(1)>=NEED?"Du hast die drei Lebenslichter dabei. Her damit!":"Ich brauche "+NEED+" Lebenslicht aus deinem Rucksack. Du hast "+bag(1)+".",{actions:bag(1)>=NEED?[{id:"find-give",label:"Übergeben"}]:[{id:"close",label:"Später",second:true}]});
 return say(PSST+" Finde ihn! Er liegt im Hof. Wo der Regen den Boden nicht nass macht, da drückst du drauf.");}
// Kaze läuft wirklich durch den Laden: herein durch die Tür, nach der Übergabe wieder hinaus.
function actor(w,dt){const g=shop.find;if(!ready())return ninja=null;
 const leaving=!!g&&g.step>=2;
 if(!ninja){if(leaving)return null;ninja={...DOOR,dir:"north",moving:true,color:"#2b2f42",name:"Kaze",guest:true,path:[]}}
 w.walkNpc(ninja,leaving?DOOR:HOME,dt);
 if(leaving&&dist(ninja,DOOR)<9)return ninja=null;
 return ninja;}
function button(id,label,attr){let n=document.getElementById(id);if(!n){n=document.createElement("button");n.id=id;n.type="button";n.setAttribute("aria-label",label);n.dataset.talk=attr;document.getElementById("world")?.appendChild(n)}return n}
function place(){world?.hideVillagers?.();const inShop=!!world&&!world.inCourtyard&&!world.childScene?.(),yard=!!world?.inCourtyard&&!world.childScene?.();
 const g=state(),hit=button("kazeHit","Kaze ansprechen","find-open");
 hit.hidden=!(inShop&&ninja&&g.step<2);if(!hit.hidden){hit.style.left=ninja.x+"px";hit.style.top=ninja.y+"px"}
 const dry=button("drySpot","Trockene Stelle untersuchen","find-dig"),open=yard&&!has()&&g.step===2;
 dry.hidden=!open||!!drawer;if(open){const p=spot();dry.style.left=p.x+"px";dry.style.top=p.y+"px"}
 if(!yard)yardSaid=false;else if(open&&!yardSaid&&!drawer){yardSaid=true;offer()}
 if(inShop&&ninja&&g.step===0&&!announced&&!drawer&&!Talk.current&&dist(ninja,HOME)<9){announced=true;offer()}}
function dig(){const g=state(),p=spot();
 if(dist(world.player,p)>120){world.moveTo(p);toast("Geh zur trockenen Stelle und drücke noch einmal.");return}
 g.step=3;g.rainDay=shop.day;s.campaign.seeds.push(2);s.materials[2]=(s.materials[2]||0)+5;if(!s.campaign.scrolls.includes(2))s.campaign.scrolls.push(2);shop.ownMixes=(shop.ownMixes||[]).filter(x=>x!==2);
 say("Du hast ihn gefunden! Hier sind fünf Glutsteine und das Rezept für "+ITEMS[2].name+". Es steht jetzt in deinem Rezeptbuch am Kessel.");place();}
function act(id){if(id.startsWith("weed")){clean(Number(id.slice(4)));return}const g=state();if(has())return;if(id==="open"){offer();return}
 if(id==="yes"&&g.step===0){g.step=1;say("Gut. Braue sie und behalte sie im Rucksack.")}
 else if(id==="give"&&g.step===1&&bag(1)>=NEED){changeBag(1,-NEED);s.gold+=45;amountLedger("income",45);g.step=2;spot();say("Danke! Der Glutstein liegt im Hof. Geh hinaus und finde ihn.")}
 else if(id==="dig"&&g.step===2)dig();
 updateHUD();save();}
 function clean(i){if(s.campaign.seeds.includes(5))return;const done=shop.weeds||(shop.weeds=[]);if(!done.includes(i))done.push(i);const need=gardenState().beds;
  if(done.length>=need){s.campaign.seeds.push(5);s.materials[5]=(s.materials[5]||0)+3;Talk.say("Bran",src(),"Sieh an! Unter dem letzten Unkraut steckte eine Silberwurzel. Du hast 3 Stück, und ab jetzt kannst du sie anbauen.")}
  else toast("Beet gesäubert ("+done.length+"/"+need+"). Irgendetwas glitzert noch in der Erde.");
  updateHUD();save();renderDrawer();}
 const weedHTML=i=>s.campaign.seeds.includes(5)?"":(shop.weeds||[]).includes(i)?"<p>Dieses Beet ist gesäubert.</p>":'<div class="jobbox"><p>Im Beet liegen alte Rückstände.</p><button type="button" class="btn block" data-talk="find-weed'+i+'">Beet säubern</button></div>';
 function watch(){place();let c=document.getElementById("findChip");if(!c){c=document.createElement("button");c.id="findChip";c.type="button";c.className="btn gift-chip find-chip";c.dataset.talk="find-open";document.body.appendChild(c)}
 const g=state(),show=ready()&&!drawer&&$("talkBubble")?.hidden!==false&&!world?.childScene?.()&&(g.step<2||!!world?.inCourtyard);
 c.hidden=!show;if(show)c.textContent=g.step===0?"Kaze will dich sprechen":g.step===1?"Privatauftrag: "+Math.min(bag(1),NEED)+"/"+NEED+" Lebenslicht":"Finde die trockene Stelle";}
return{card,offer,act,watch,state,has,weedHTML,actor,rain,spot};
})();


// ----- recipes.js -----
"use strict";
// Rezepte, Ausbauten, feste Zahlen.
const KEY=TEST_MODE?TEST_KEY:PRACTICE_MODE?TUTORIAL_KEY:NORMAL_KEY,SPECIAL=[
 {name:"Auroradestillat",icon:"✺",a:0,b:1,rep:5,price:58,desc:"Ein flüssiger Morgenstern."},
 {name:"Glasblüte",icon:"✿",a:2,b:6,rep:8,price:73,desc:"Eine Blüte aus schimmerndem Phönixglas."},
 {name:"Sonnenanker",icon:"☀",a:5,b:9,rep:12,price:80,desc:"Verdichtete, warme Sonnenenergie."},
 {name:"Mondperlenfluid",icon:"☾",a:3,b:12,rep:16,price:110,desc:"Das Leuchten einer nebelverhangenen Nacht."},
 {name:"Astralfaser",icon:"✵",a:7,b:8,rep:22,price:145,desc:"Silberne Fäden aus der Sternensphäre."},
 {name:"Drachenquarz",icon:"♦",a:10,b:11,rep:30,price:175,desc:"Ein Kristall mit einer glühenden Seele."},
 {name:"Traumharz",icon:"♧",a:4,b:13,rep:40,price:225,desc:"Eine seltene Erinnerung in Aether."},
 {name:"Opus Magnum",icon:"♛",a:14,b:8,rep:55,price:330,desc:"Das legendäre Meisterelixier."}
].map((r,i)=>({...r,id:15+i,idx:i}));
const EXTRA_BASE=[
 {a:5,b:0,name:"Silbertau",icon:"💧",mode:"Ruhe",price:30,desc:"Tau aus den silbernen Wurzeln des Mondwaldes."},
 {a:5,b:1,name:"Lichtseide",icon:"✶",mode:"Fluss",price:85,desc:"Weiches Licht, zu Fäden gesponnen."},
 {a:5,b:3,name:"Nebelrune",icon:"✥",mode:"Impuls",price:98,desc:"Ein Siegel, das in feinem Nebel schwebt."},
 {a:6,b:0,name:"Traumblüte",icon:"✿",mode:"Ruhe",price:118,desc:"Blüten, die nur im Traum aufgehen."},
 {a:6,b:2,name:"Nachtfeuer",icon:"♨",mode:"Impuls",price:132,desc:"Eine dunkelviolette Flamme ohne Hitze."},
 {a:6,b:5,name:"Ewigmond",icon:"☾",mode:"Fluss",price:150,desc:"Das Licht eines immerwährenden Mondes."},
 {a:7,b:1,name:"Sphärenstaub",icon:"✧",mode:"Impuls",price:195,desc:"Ein Funke aus dem oberen Firmament."},
 {a:7,b:4,name:"Kosmoskern",icon:"✷",mode:"Ruhe",price:225,desc:"Ein Miniaturkosmos in einem Kristall."},
 {a:7,b:6,name:"Sternenlotus",icon:"✺",mode:"Fluss",price:255,desc:"Ein Lotus, dessen Blätter den Nachthimmel tragen."}
].map((r,i)=>({...r,id:23+i}));
const EXTRA_SPECIAL=[
 {a:23,b:24,name:"Silberphiole",icon:"⚱",rep:30,price:310,desc:"Eine zerbrechliche Phiole aus purem Silberlicht."},
 {a:25,b:7,name:"Mondspiegel",icon:"☾",rep:30,price:375,desc:"Er spiegelt den Mond auch unter Wolken."},
 {a:26,b:27,name:"Nox Aeterna",icon:"✿",rep:40,price:490,desc:"Das dunkle Leuchten einer endlosen Nacht."},
 {a:28,b:16,name:"Ewigblüte",icon:"✺",rep:40,price:610,desc:"Eine Blüte, die niemals ihre Form verliert."},
 {a:29,b:30,name:"Himmelskrone",icon:"♛",rep:70,price:800,desc:"Ein Kranz von Sternen in einer goldenen Essenz."},
 {a:31,b:26,name:"Traumkompass",icon:"✵",rep:70,price:970,desc:"Weist den Weg durch vergessene Träume."},
 {a:32,b:34,name:"Stein der Ewigkeit",icon:"◆",rep:85,price:1450,desc:"Ein Stein mit der Erinnerung tausendjähriger Wälder."},
 {a:36,b:38,name:"Prima Materia",icon:"✷",rep:100,price:2500,desc:"Das Geheimnis, aus dem alle Materie hervorgeht."}
].map((r,i)=>({...r,id:32+i,idx:8+i}));
SPECIAL.push(...EXTRA_SPECIAL);
const BASE=[...recipes,...EXTRA_BASE,...Forest.recipes],ITEMS=[...BASE,...SPECIAL].sort((a,b)=>a.id-b.id),BASE_BY_ID=Object.fromEntries(BASE.map(r=>[r.id,r]));
// Recipes are in dependency order; every ingredient of a master recipe already has a price.
for(const r of SPECIAL){const nested=[r.a,r.b].some(id=>!BASE_BY_ID[id]);r.price=Math.round((ITEMS[r.a].price+ITEMS[r.b].price)*(nested?1.5:2))}
const isBase=id=>!!BASE_BY_ID[id],baseRecipe=id=>BASE_BY_ID[id],specialIndex=id=>id<23?id-15:id-32+8;
const DAY_LENGTH=240000;

const STORE_UP=[
 {id:"window",name:"Vergoldetes Schaufenster",icon:"▥",rep:3,price:300,rp:0,desc:"Etwas kürzere Zeit zwischen Kundenbesuchen."},
 {id:"batch",name:"Doppelkessel",icon:"⚗",rep:6,price:540,rp:20,desc:"Braue bis zu fünf Chargen auf einmal."},
 {id:"supplier",name:"Liefervertrag",icon:"✉",rep:4,price:360,rp:12,desc:"20 % Rabatt beim Dorfmarkt und 30 zusätzliche Einheiten je Rohstoff pro Tag."},
 {id:"refinery",name:"Veredelungswerkstatt",icon:"✦",rep:5,price:700,rp:25,desc:"Schaltet die Veredelungswerkstatt mit dem ersten Meisterrezept Auroradestillat frei."},
 {id:"storage",name:"Großes Warenlager",icon:"▥",rep:15,price:1400,rp:45,desc:"180 statt 60 Plätze in der Auslage und bis zu acht Chargen.",req:"batch"},
 {id:"restocker",name:"Regalgehilfe",icon:"♟",rep:8,price:680,rp:25,desc:"Räumt alle 3 Sekunden die aktuelle Bestellware aus deinem Rucksack automatisch ein."},
 {id:"bottler",name:"Abfüllapparatur",icon:"⚗",rep:18,price:1250,rp:40,desc:"Fertige Elixiere landen automatisch im Rucksack, auch wenn du gerade im Laden arbeitest."},
 {id:"clerk",name:"Ladenhelfer",icon:"♟",rep:22,price:1500,rp:50,desc:"Dein angestellter Helfer steht hinter der Theke und bedient wartende Kunden automatisch aus der Auslage."},
 {id:"apparatus",name:"Meisterapparatur",icon:"♜",rep:40,price:4200,rp:90,desc:"Bis zu zehn Chargen und +1 Elixier pro Charge.",req:"storage"},
 {id:"ambassador",name:"Königliche Konzession",icon:"♛",rep:65,price:6000,rp:130,desc:"+25 % Kundenerlös (gemeinsame Bonusgrenze +100 %). Ruhiges Arbeitstempo bleibt erhalten.",req:"refinery"},
 {id:"greenhouse",name:"Silbernes Gewächshaus",icon:"🌱",rep:45,price:4000,rp:100,desc:"Je Stufe schnelleres Pflanzenwachstum und +5 Zutaten pro Ernte.",max:3,step:1.35,evening:true},
 {id:"warehouse",name:"Gildenlager",icon:"▣",rep:75,price:5500,rp:120,desc:"Je Stufe +180 Plätze in der Auslage und +2 mögliche Kesselchargen.",req:"storage",max:3,step:1.35,evening:true},
 {id:"refinebatch",name:"Kaskaden-Destille",icon:"⚗",rep:90,price:7800,rp:150,desc:"Je Stufe +2 parallele Veredelungschargen.",req:"refinery",max:4,step:1.35,evening:true},
 {id:"crystal",name:"Kristallherd",icon:"❖",rep:115,price:10000,rp:190,desc:"Je Stufe 12 % kürzere Verarbeitung in beiden Geräten.",req:"apparatus",max:5,step:1.3,evening:true},
 {id:"merchant",name:"Handelskontor",icon:"◈",rep:135,price:12500,rp:240,desc:"Je Stufe +12 % Verkaufserlös bei Kunden und Großhandel (gemeinsame Bonusgrenze +100 %).",req:"ambassador",max:5,step:1.3,evening:true},
 {id:"masterstaff",name:"Gildenmeister als Helfer",icon:"♟",rep:150,price:14500,rp:270,desc:"Je Stufe schnellerer automatischer Verkauf und Einräumen.",req:"clerk",max:3,step:1.3,evening:true},
 {id:"sanctuary",name:"Sphärenlabor",icon:"♜",rep:175,price:22000,rp:325,desc:"Je Stufe +1 Elixier pro Kesselcharge.",req:"crystal",max:4,step:1.3,evening:true},
 {id:"academy",name:"Akademie der Alchemie",icon:"♛",rep:210,price:30000,rp:400,desc:"Je Stufe +25 % Forschungspunkte für erfolgreiche Produktion.",req:"sanctuary",max:3,step:1.3,evening:true}
];


// ----- folk.js -----
"use strict";
// Menschen im Laden: Stammkunden mit eigener Geschichte, Kunden mit einem Anliegen,
// kleine Begebenheiten, Tageslaune (Wetter, Gerücht) und Gespräche im Dorf.
const TRAITS=Object.freeze(["beruhigt","klärt","wärmt","kühlt","belebt","stärkt","bringt Träume","erhellt","beruhigt","stärkt","klärt"]);
const traitOf=i=>TRAITS[i]||"";
// Wirkung eines Elixiers: aus seinen Zutaten, bei Meisterelixieren aus beiden Vorstufen.
const effectsOf=(id,depth=0)=>{const r=ITEMS[id];if(!r||depth>5)return [];return [...new Set(isBase(id)?[traitOf(r.a),traitOf(r.b)]:[...effectsOf(r.a,depth+1),...effectsOf(r.b,depth+1)])]};
const effectsKnown=id=>isBase(id)?template(id):revealed(id);
// Wirkung nur zeigen, wenn das Rezept als Rolle vorliegt. Eigene Mischungen merkt man sich selbst.
const effectText=id=>effectsKnown(id)?effectsOf(id).join(" · "):"Deine eigene Mischung. Du weißt, was darin ist.";
const WISHES=[
 {id:"gedanken",want:["beruhigt","klärt"],text:"Nachts kreisen meine Gedanken wie Motten. Hast du etwas, das sie leise macht und trotzdem klar?"},
 {id:"kohlen",want:["wärmt","klärt"],text:"In meiner Stube ist es kalt, und im Kopf ist Nebel. Beides hätte ich gern los."},
 {id:"fieber",want:["kühlt","beruhigt"],text:"Meine Stirn glüht, und die Hände wollen nicht still sein."},
 {id:"traenen",want:["kühlt","klärt"],text:"Ich habe zu lange ins Feuer gesehen. Meine Augen brennen, und alles verschwimmt."},
 {id:"glut",want:["beruhigt","wärmt"],text:"Ein Tag am Fluss, und die Kälte sitzt mir noch in den Knochen. Dabei möchte ich nur schlafen."},
 {id:"muede",want:["belebt","wärmt"],text:"Ich schlafe im Stehen ein. Und kalt ist mir dabei auch noch."},
 {id:"mut",want:["stärkt","beruhigt"],text:"Morgen muss ich etwas sagen, das ich seit Jahren verschweige. Meine Knie wissen es schon."},
 {id:"traum",want:["bringt Träume","beruhigt"],text:"Ich habe früher vom Meer geträumt. Jetzt träume ich gar nichts mehr."},
 {id:"weg",want:["erhellt","klärt"],text:"Mein Weg führt durch eine Schlucht, in der selbst die Laterne den Mut verliert."},
 {id:"buehne",want:["stärkt","klärt"],text:"Heute Abend soll ich vor allen singen. Meine Stimme ist da. Nur mein Rücken möchte nach Hause, und den Text habe ich halb vergessen."},
 {id:"stuehle",want:["belebt","stärkt"],text:"Der Meister will zwölf Stühle bis morgen früh. Ich habe zwei Arme, und einen davon spüre ich nicht mehr."},
 {id:"keller",want:["erhellt","wärmt"],text:"Im Keller ist es dunkel und klamm. Ausgerechnet dort steht der gute Wein."},
 {id:"schmiede",want:["kühlt","belebt"],text:"Den ganzen Tag am Schmiedefeuer. Ich tropfe, und die Schicht geht noch bis Mitternacht."},
 {id:"pruefung",want:["beruhigt","belebt"],text:"Morgen ist Prüfung. Ich muss wach bleiben, ohne vor Angst die Wand hochzugehen."}
];
const Folk=(()=>{
 const clean=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({who:{},wishDay:0,folkDay:0,wishes:[],last:"",event:{day:0,seen:[],later:[]},memory:{},keep:[],said:{}});
 function normalize(raw){
  const f=fresh();if(!raw||typeof raw!=="object")return f;
  for(const k of Object.keys(PEOPLE)){const w=raw.who?.[k];if(w&&typeof w==="object")f.who[k]={step:Math.min(PEOPLE[k].beats.length,clean(w.step)),next:clean(w.next),result:["perfect","fitting","wrong"].includes(w.result)?w.result:null,choice:w.choice===0||w.choice===1?w.choice:null}}
  f.wishDay=clean(raw.wishDay);f.folkDay=clean(raw.folkDay);f.last=typeof raw.last==="string"?raw.last.slice(0,20):"";
  f.wishes=Array.isArray(raw.wishes)?raw.wishes.filter(x=>WISHES.some(w=>w.id===x)).slice(-5):[];
  const e=raw.event;if(e&&typeof e==="object"){f.event.day=clean(e.day);f.event.seen=(Array.isArray(e.seen)?e.seen:[]).filter(x=>EVENTS.some(z=>z.id===x));f.event.later=(Array.isArray(e.later)?e.later:[]).filter(x=>x&&EVENTS.some(z=>z.id===x.id)&&(x.pick===0||x.pick===1)).map(x=>({id:x.id,pick:x.pick,day:clean(x.day)}))}
  if(raw.memory&&typeof raw.memory==="object")for(const [k,m] of Object.entries(raw.memory).slice(0,40))if(m&&ITEMS[m.item])f.memory[String(k).slice(0,40)]={item:m.item,day:clean(m.day),n:clean(m.n)};
  f.keep=(Array.isArray(raw.keep)?raw.keep:[]).filter(x=>Object.hasOwn(KEEPSAKES,x));
  if(raw.said&&typeof raw.said==="object")for(const [k,v] of Object.entries(raw.said).slice(0,20))f.said[String(k).slice(0,20)]=clean(v);
  return f;
 }
 const state=()=>shop.folk||(shop.folk=fresh());
 const has=id=>state().keep.includes(id);
 function keep(id){if(!has(id))state().keep.push(id)}
 // Eine Rolle wechselt den Besitzer immer mit einem Grund, nie zufällig.
 function scroll(){const id=ITEMS.map((_,i)=>i).find(i=>isBase(i)&&!template(i)&&!Forest.recipes.some(r=>r.id===i)&&unlocked(ITEMS[i].a)&&unlocked(ITEMS[i].b));if(id===undefined){s.rp+=25;return "⌬ 25 Forschung"}s.campaign.scrolls.push(id);shop.ownMixes=(shop.ownMixes||[]).filter(x=>x!==id);return "❏ Rezept: "+ITEMS[id].name}
 // --- Stammkunden: wer, Stand, nächster Besuch ---
 const person=k=>state().who[k]||(state().who[k]={step:0,next:0,result:null,choice:null});
 const due=()=>Object.keys(PEOPLE).filter(k=>{const w=person(k),b=PEOPLE[k].beats[w.step];return b&&shop.day>=Math.max(3,PEOPLE[k].from||3,w.next)&&(!b.when||b.when())&&(!b.wish||b.wish.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i))))});
 function spawn(){
  const f=state();if(TRAINING_MODE||safePractice()||shop.evening||customerBreak()||shop.day<3||shop.queue.length>=customerCapacity()||!ITEMS.some(r=>avail(r.id)>0))return false;
  // Je Tag höchstens ein Stammkunde und jeden zweiten Tag ein Anliegen; beide nicht gleichzeitig.
  if(shop.queue.some(q=>q.folk||q.wish))return false;
  const seq=shop.customerIndex,base={uid:"c"+seq,color:colors[seq%colors.length],qty:1,patience:PATIENCE.large,traffic:estate().traffic,waited:0,tipWindow:0};let q=null;
  const list=f.folkDay===shop.day?[]:due().sort((a,b)=>(a===f.last)-(b===f.last)||person(a).step-person(b).step);
  if(list.length){const k=list[0],b=PEOPLE[k].beats[person(k).step];f.last=k;f.folkDay=shop.day;q={...base,name:PEOPLE[k].name,folk:k,item:pickStock(),...(b.wish?{wish:"folk:"+k}:{})}}
  else if(f.wishDay<shop.day-1&&shop.dayElapsed>40000){
   const open=WISHES.filter(w=>w.want.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))),pool=open.filter(w=>!f.wishes.includes(w.id)),w=(pool.length?pool:open)[shop.day%(pool.length||open.length||1)];if(!w)return false;
   f.wishes.push(w.id);if(f.wishes.length>4)f.wishes.shift();f.wishDay=shop.day;
   const free=customerNames.filter(n=>!Object.values(PEOPLE).some(p=>p.name===n)&&!["Mira"].includes(n)&&!shop.queue.some(x=>x.name===n));q={...base,name:free[(shop.day*5+3)%free.length],item:pickStock(),wish:w.id}}
  if(!q)return false;
  shop.customerIndex++;shop.queue.push(q);return true;
 }
 const pickStock=()=>ITEMS.filter(r=>avail(r.id)>0).sort((a,b)=>avail(b.id)-avail(a.id)||a.id-b.id)[0].id;
 const wishOf=q=>{if(!q?.wish)return null;if(q.wish.startsWith("folk:")){const p=PEOPLE[q.wish.slice(5)],b=p&&p.beats[person(q.wish.slice(5)).step];return b?.wish?{want:b.wish,text:b.ask}:WISHES[0]}return WISHES.find(w=>w.id===q.wish)||WISHES[0]};
 const judge=(want,id)=>{const e=effectsOf(id),hits=want.filter(t=>e.includes(t)).length;return hits===want.length?"perfect":hits?"fitting":"wrong"};
 const REPLY={
  perfect:["Ich spüre es schon beim Öffnen. Genau das.","Oh. Das ist, als hätte jemand ein Fenster aufgemacht.","Woher wusstest du das? Ich wusste es selbst nicht so genau."],
  fitting:["Das hilft. Nicht ganz, aber es hilft.","Besser als gestern. Danke dir.","Eine Hälfte ist schon mal gut. Um die andere kümmere ich mich."],
  wrong:["Hm. Freundlich gemeint, das merke ich.","Das ist etwas anderes. Aber danke, dass du zugehört hast.","Nein. Aber es riecht nett. Lass gut sein."]};
 // Der Spieler wählt selbst, was hilft. Falsch kostet nichts außer dem halben Erlös.
 function give(uid,id){
  const q=shop.queue.find(x=>x.uid===uid);if(!q?.wish||shop.evening||avail(id)<1||!arrived(uid)||!nearOrder(uid))return false;
  const w=wishOf(q),result=judge(w.want,id),full=customerValue(ITEMS[id]),gold=result==="perfect"?Math.round(full*1.3):result==="fitting"?full:Math.ceil(full/2);
  if(bag(id)>0)changeBag(id,-1);else shop.stock[id]--;
  shop.queue=shop.queue.filter(x=>x.uid!==uid);s.gold+=gold;amountLedger("income",gold);amountLedger("served",1);s.sold++;s.xp+=5;s.rp+=result==="perfect"?4:2;shop.rep+=result==="perfect"?has("vase")?3:2:result==="fitting"?1:0;
  shop.served++;shop.daySales++;shop.dayRevenue+=gold;shop.revenue+=gold;shop.dayProductSales[id]=(shop.dayProductSales[id]||0)+1;if(result==="perfect")shop.dayWish=shop.day;
  remember(q.name,id);if(uid===selectedUid){world?.clearCustomer?.();selectedUid=null}closeDrawer();
  world?.particle?.(world.npc?.get(uid)?.x??590,world.npc?.get(uid)?.y??412,"+"+gold+" ◈");window.alchemistPlayEffect?.("sale");
  change(q.name+" · "+({perfect:"Genau das Richtige",fitting:"Es hilft ein wenig",wrong:"Das war es nicht"})[result]+" · +"+gold+" Gold",null,null,result==="perfect");
  if(q.folk){person(q.folk).result=result;after(q)}else Talk.say(q.name,portrait(q),REPLY[result][(shop.day+id)%3]);
  save();return result;
 }
 // Nach dem Kauf spricht die Person ihren nächsten Satz.
 function after(q){
  const k=q.folk,p=PEOPLE[k];if(!p)return false;const w=person(k),b=p.beats[w.step];if(!b)return false;
  const list=[],text=typeof b.text==="function"?b.text(w):b.wish?b.reply[w.result||"fitting"]:b.text;
  if(b.wish&&w.result==="wrong"){w.next=shop.day+1;Talk.say(p.name,portrait(p),text);return true}
  if(b.gift)list.push(...b.gift(w));
  if(b.options){Talk.say(p.name,portrait(p),text,{hold:true,actions:b.options.map((o,i)=>({id:"folk-"+k+"-"+i,label:o,second:i>0}))});return true}
  w.step++;w.next=shop.day+(p.beats[w.step]?.wait||1);
  Talk.say(p.name,portrait(p),text,list.length?{list,hold:true,actions:[{id:"close",label:"Danke, "+p.name}]}:{ms:9000});return true;
 }
 function choose(k,i){const p=PEOPLE[k],w=person(k),b=p?.beats[w.step];if(!b?.options||!b.options[i])return false;w.choice=i;w.step++;w.next=shop.day+(p.beats[w.step]?.wait||1);Talk.say(p.name,portrait(p),b.answer[i],{ms:9000});save();return true}
 // Offene Entscheidung nach dem Neuladen: Der Besuch wird einfach wiederholt.
 function remember(name,item){const m=state().memory;m[name]={item,day:shop.day,n:(m[name]?.n||0)+1}}
 function recall(q){const m=state().memory[q.name];if(!m||shop.day-m.day<1||m.n%2)return "";const it=ITEMS[m.item].name;return m.item===q.item?"Wieder dasselbe wie beim letzten Mal. Es hat gewirkt. ":["Dein "+it+" steht bei mir noch am Fenster. ","Vom "+it+" ist kein Tropfen übrig. "][m.n%4?0:1]}
 // --- Begebenheiten zwischen zwei Kunden ---
 function tick(){
  const f=state(),e=f.event;if(TRAINING_MODE||safePractice()||shop.day<3||shop.evening||storyPause()||drawer||Talk.current||!world||world.inCourtyard||world.childScene())return false;
  const back=e.later.find(x=>x.day<=shop.day);
  if(back&&shop.dayElapsed>30000){e.later=e.later.filter(x=>x!==back);const ev=EVENTS.find(z=>z.id===back.id),r=ev.later[back.pick];const list=r.give?r.give():[];Talk.say(ev.name,ev.src,r.text,{list,hold:true,actions:[{id:"close",label:"Gut so"}]});updateHUD();save();return true}
  if(e.day>=shop.day-1&&e.day||shop.dayElapsed<100000||shop.queue.some(q=>arrived(q.uid)))return false;
  const ev=EVENTS.find(z=>!e.seen.includes(z.id)&&(!z.when||z.when()));if(!ev)return false;
  e.day=shop.day;Talk.say(ev.name,ev.src,ev.text,{hold:true,actions:ev.options.map((o,i)=>({id:"event-"+ev.id+"-"+i,label:o.label,second:i>0}))});return true;
 }
 function pick(id,i){
  const ev=EVENTS.find(z=>z.id===id),e=state().event,o=ev?.options[i];if(!o||e.seen.includes(id))return false;if(o.can&&!o.can()){toast(o.need);return false}
  e.seen.push(id);o.act?.();if(ev.later?.[i])e.later.push({id,pick:i,day:shop.day+(ev.wait||2)});
  Talk.say(ev.name,ev.src,o.reply,{ms:6000});updateHUD();save();return true;
 }
 function act(id){const [kind,a,i]=id.split("-");return kind==="folk"?choose(a,Number(i)):kind==="event"?pick(a,Number(i)):false}
 // --- Tageslaune: höchstens eine kleine Besonderheit am Tag, nie zum Nachteil ---
 function mood(day=shop.day){
  if(day<3)return null;
  const lamp=Lights.trait(day);if(lamp)return {kind:"lantern",icon:"☼",text:"Deine Laterne vom Lichterabend hängt noch.",trait:lamp,fits:r=>effectsOf(r.id).includes(lamp),bonus:.15};
  if(Ambience.rainy({day}))return {kind:"rain",icon:"≋",text:"Regen. Wer hereinkommt, möchte es warm oder ruhig haben.",fits:r=>effectsOf(r.id).some(t=>["wärmt","beruhigt"].includes(t)),bonus:.12};
  if(day%5===0){const t=["klärt","beruhigt","kühlt","wärmt"].filter(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))[Math.floor(day/5)%3]||"klärt";return {kind:"rumour",icon:"✉",text:{"klärt":"Ein Gerücht im Dorf: Klarer Kopf bringt Glück beim Würfeln.","beruhigt":"Ein Gerücht im Dorf: Der Nachtwächter schläft besser als alle anderen. Nun wollen es alle.","kühlt":"Ein Gerücht im Dorf: Die Schmiede glüht seit gestern ohne Pause.","wärmt":"Ein Gerücht im Dorf: Der erste Frost kommt heute Nacht."}[t],trait:t,fits:r=>effectsOf(r.id).includes(t),bonus:.15}}
  return null;
 }
 const moodFactor=r=>{const m=mood();return m&&!safePractice()&&m.fits(r)?1+m.bonus:1};
 const moodHTML=()=>{const m=mood();return m?'<p class="day-mood"><span class="symbol">'+m.icon+'</span> '+m.text+(m.trait?" <b>Was "+m.trait+", bringt heute mehr.</b>":" <b>Was wärmt oder beruhigt, bringt heute mehr.</b>")+'</p>':""};
 return {fresh,normalize,state,has,keep,scroll,person,due,spawn,wishOf,judge,give,after,choose,remember,recall,tick,pick,act,mood,moodFactor,moodHTML};
})();
// Drei Menschen, denen der Laden etwas bedeutet. wait = Tage bis zum nächsten Schritt.
const PEOPLE={
 // Kutscher. Zählt alles zweimal, redet ungern über sich.
 dorian:{name:"Dorian",beats:[
  {text:"Eins. Eins. Stimmt. Ich zähle immer zweimal. … Frag nicht, für wen es ist. Noch nicht."},
  {text:"Eins. Eins. Es war für Ilvi, meine Tochter. Sie sagt, dein Zeug schmeckt nach Laterne. Das war ein Lob, glaube ich."},
  {wait:2,wish:["beruhigt","klärt"],ask:"Ilvi schläft nicht mehr. Drei Nächte. Ich habe zweimal gezählt. Sie sitzt am Fenster und hört etwas klingeln. Gib mir nichts Schweres. Etwas, das still macht und den Kopf klar lässt.",
   reply:{perfect:"Still und klar. Ja. Ich fahre heute langsam, damit nichts verschüttet.",fitting:"Gut. Ich gebe es ihr heute Abend. Dann setze ich mich dazu und zähle Schafe. Zweimal.",wrong:"Hm. Das riecht nicht nach Schlaf. Ich nehme es mit. Aber ich komme morgen noch einmal, ja?"}},
  {wait:2,text:w=>w.result==="perfect"?"Sie hat geschlafen, bis der Hahn heiser war. Das hier lag in der Truhe meiner Großmutter. Ich kann es nicht lesen. Du schon.":"Sie schläft wieder. Unruhig, aber sie schläft. Das hier lag in der Truhe meiner Großmutter. Vielleicht wird mit deiner Hilfe etwas Besseres daraus.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Ilvi will wissen, ob das Klingeln aus dem Wald kommt. Du warst dort. Was soll ich ihr sagen?",options:["Sag ihr die Wahrheit","Sag, es war der Wind"],answer:["Die Wahrheit. Gut. Sie fragt sowieso, bis man sie sagt.","Der Wind. Hm. Sie wird mich ansehen, wie sie mich immer ansieht."]},
  {wait:3,text:w=>w.choice===0?"Sie hat keine Angst mehr. Sie hat zwei Glocken gekauft. Eine hängt an ihrem Fenster, eine ist für dich. Damit der Wald weiß, dass jemand zuhört.":"Sie hat mir nicht geglaubt. Kinder hören, wenn man lügt. Trotzdem schickt sie dir dieses Bild. Das bist du. Das daneben ist der Wind, sagt sie.",gift:w=>{Folk.keep(w.choice===0?"bell":"drawing");return [w.choice===0?"♪ Ilvis Glocke für deine Theke":"✎ Ilvis Bild für deine Wand"]}}
 ]},
 // Bäckerin. Erklärt die Welt mit Teig, verschweigt, dass sie nichts mehr schmeckt.
 yara:{name:"Yara",beats:[
  {text:"Ein Laden braucht Zeit wie ein guter Teig. Deiner geht gerade erst auf. Das wird."},
  {text:"Probier du mein Brot und sag mir, ob Salz fehlt. … Nein, ich frage nur so. Bäcker fragen immer."},
  {wait:2,wish:["wärmt","klärt"],ask:"Ich sage es nur dir: Seit dem Winter schmecke ich nichts mehr. Ich backe aus dem Gedächtnis. Hast du etwas, das warm ist und den Nebel von der Zunge nimmt?",
   reply:{perfect:"Warte. … Da war etwas. Ganz hinten. Rauch? Nein. Kruste!",fitting:"Es kribbelt. Wie Hefe, kurz bevor sie sich entscheidet.",wrong:"Nichts. Aber warm in der Hand ist es. Ich komme wieder, wenn du noch eine Idee hast."}},
  {wait:3,text:w=>w.result==="perfect"?"Gestern habe ich geweint. Beim Zwiebelbrot! Ich habe die Zwiebeln geschmeckt. Hier, das stand hinten in meinem Backbuch. Dafür fehlte mir immer der Kessel.":"Salz schmecke ich wieder. Süß noch nicht. Man soll den Ofen nicht zu früh öffnen. Hier, das stand hinten in meinem Backbuch.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Soll ich den Leuten sagen, dass ich monatelang blind gebacken habe? Oder bleibt das unter uns?",options:["Erzähl es ihnen","Das bleibt unter uns"],answer:["Dann erzähle ich es. Mit Mehl im Gesicht glaubt man mir alles.","Unter uns. Wie ein Sauerteig. Den zeigt man auch nicht jedem."]},
  {wait:3,text:w=>w.choice===0?"Weißt du, was sie gesagt haben? „Das Brot war trotzdem gut.“ Ab heute steht jeden Morgen ein Korb bei dir. Wer etwas zu kauen hat, wartet lieber.":"Niemand hat etwas gemerkt. Fast niemand. Ab heute steht jeden Morgen ein Korb bei dir. Fürs Zuhören.",gift:()=>{Folk.keep("bread");return ["❧ Yaras Brotkorb: Kunden warten 10 s länger"]}}
 ]},
 // Bote. Immer in Eile, beendet fremde Sätze. Kann die Briefe nicht lesen, die er trägt.
 tarek:{name:"Tarek",beats:[
  {text:"Eins davon, schnell, ich muss … weiter, genau. Siehst du, du kannst das auch."},
  {text:"Sag mal, was steht hier drauf? Ich habe meine Brille … genau. Vergessen. Mühlenweg? Danke. Ich war gestern in der Mühlen… gasse."},
  {wait:2,wish:["kühlt","klärt"],ask:"Mein Kopf glüht vor lauter Straßen. Links, rechts, Brunnen, wieder links. Ich brauche etwas Kühles, das … ordnet. Genau.",
   reply:{perfect:"Oh. Still da drin. Alle Straßen liegen nebeneinander wie Besteck.",fitting:"Besser. Zwei Gassen streiten noch, aber besser.",wrong:"Jetzt sind es mehr Straßen. Interessant! Ich komme noch mal, ja?"}},
  {wait:2,text:"Ich sag es, bevor ich wieder renne: Ich habe keine Brille. Ich kann nicht lesen. Dieses Blatt trage ich seit Wochen herum, und es ist wohl … für dich. Genau.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Drei Briefe noch. Hilfst du mir?",options:["Ich bringe dir das Lesen bei","Ich lese sie dir vor"],answer:["Das dauert doch … ewig. … Na gut. Fangen wir mit T an.","Schneller, ja. Mühle, Schmiede, Brunnen. Im Kopf behalte ich alles."]},
  {wait:3,text:w=>w.choice===0?"T-a-r-e-k. Das habe ich an deinen Türrahmen geschrieben. Und am Hafen habe ich ein Schild gelesen: Die zahlen besser für Fernaufträge. Ich habe dich eingetragen!":"Kein Brief ist mehr falsch gelandet. Der Hafenmeister war so verblüfft, dass er dir jetzt mehr für Fernaufträge zahlt.",gift:w=>{Folk.keep("harbour");if(w.choice===0)Folk.keep("name");return ["▣ Tareks Kontakt: Fernaufträge bringen 10 % mehr Gold"]}}
 ]},
 // Nachtwache. Sagt immer „Alles ruhig“, auch wenn es nicht stimmt. Fürchtet sich im Dunkeln.
 noor:{name:"Noor",from:9,beats:[
  {text:"Alles ruhig. Das ist mein Satz. Ich sage ihn jede Nacht. Auch wenn er nicht stimmt."},
  {text:"Neun Straßen hin, neun zurück. Deine wäre die zehnte. Die zähle ich nicht mit. Frag nicht."},
  {wait:2,wish:["kühlt","beruhigt"],ask:"Mein Hals ist wund vom Stundenrufen. Und mein Herz ruft immer etwas schneller als ich. Hast du etwas Kühles, das ruhig macht?",
   reply:{perfect:"Ah. Das läuft hinunter wie Mondlicht an einer Regenrinne.",fitting:"Der Hals sagt danke. Das Herz überlegt noch.",wrong:"Hm. Jetzt krächze ich in einer anderen Farbe. Ich komme noch einmal vorbei."}},
  {wait:2,text:"Letzte Nacht habe ich Mitternacht gerufen, ohne zu krächzen. Zwei Leute haben sich beschwert, dass sie jetzt wissen, wie spät es ist. Hier, das lag im Wachhaus.",gift:()=>[Folk.scroll()]},
  {wait:2,when:()=>!!shop.cases?.done?.kerze,text:"Der Rat sucht jemanden für die Tagwache. Weniger dunkel, mehr Lohn. Was meinst du?",options:["Nimm den Tag","Bleib bei der Nacht"],answer:["Der Tag. Dann muss ich mir einen neuen Satz ausdenken. „Alles laut“ vielleicht.","Die Nacht. Ja. Jemand sollte dort sein, der weiß, wie sie sich anfühlt."]},
  {wait:3,text:w=>w.choice===0?"Bei Tag sieht das Dorf aus, als hätte es nie Angst gehabt. Ich verrate es nicht. Vom ersten Lohn ist das hier für dich.":"Ein Kind hat mich gefragt, ob ich mich fürchte. Ich habe Ja gesagt. Jetzt winkt es mir jede Nacht aus dem Fenster. Das hier hat es für dich gemalt. Es sind Sterne. Oder Kekse.",gift:w=>{if(w.choice===0){s.gold+=80;amountLedger("income",80);return ["◈ 80 Gold"]}Folk.keep("stars");s.rp+=20;return ["▥ Ein Sternenbild für deine Wand","⌬ 20 Forschung"]}}
 ]},
 // Schreibt Liebesbriefe für andere. Hat selbst noch nie einen bekommen.
 celia:{name:"Celia",from:13,beats:[
  {text:"Ich schreibe Liebesbriefe. Für andere. Drei Kupfer das Blatt, mit Tränen vier."},
  {text:"Gestern hat sich jemand in meinen Satz verliebt. Nicht in mich. Das passiert ständig."},
  {wait:2,wish:["belebt","klärt"],ask:"Vor mir liegt seit Tagen ein leeres Blatt und sieht zufrieden aus. Ich brauche etwas, das wach macht und Ordnung in die Wörter bringt.",
   reply:{perfect:"Oh! Da sind sie ja alle. Hintereinander. Und sie halten sich an den Händen.",fitting:"Drei Wörter sind schon wieder da. Zwei davon passen zusammen.",wrong:"Mir fällt jetzt ein sehr guter Einkaufszettel ein. Immerhin. Bis bald."}},
  {wait:2,text:"Der Brief ist fertig. Der Kunde hat geweint, seine Frau hat geweint, und ich habe vier Kupfer genommen. Das hier stand auf der Rückseite von meinem Löschblatt.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Ich habe einen Brief geschrieben, den niemand bestellt hat. Er ist von mir. Soll ich ihn abschicken?",options:["Schick ihn ab","Leg ihn in die Schublade"],answer:["Abschicken. Ohne Kupfer. Das ist ja unerhört. Ich gehe sofort, sonst gehe ich nie.","In die Schublade. Dort liegt es sich weich. Da liegen noch andere."]},
  {wait:3,text:w=>w.choice===0?"Es kam eine Antwort. Ein Einkaufszettel. Auf der Rückseite stand: „Ja. Wann?“ Ich schreibe jetzt fröhlichere Sachen. Zum Beispiel Anschläge für deinen Laden.":"Die Schublade klemmt. Ich glaube, sie hat ihn gelesen. Dafür habe ich jetzt Zeit für ehrliche Arbeit. Ich schreibe die Anschläge für deinen Laden.",gift:()=>{Folk.keep("notice");return ["▤ Celias Anschläge: Dorfaufträge bringen 15 % mehr Gold"]}}
 ]}
};
const KEEPSAKES={bell:"Ilvis Glocke",drawing:"Ilvis Bild",bread:"Yaras Brotkorb",harbour:"Tareks Kontakt",name:"Tareks Name am Türrahmen",cat:"Die graue Katze",glove:"Ein gerahmter Handschuh",vase:"Die Frostglocke im Topf",plaque:"Vier Namen auf der Tafel",fourth:"Das vierte Glas",doorlight:"Ein Licht vor der Tür",hours:"Noor ruft deinen Laden aus",stars:"Ein Bild voller Sterne",notice:"Celias Anschläge"};
const EVENTS=[
 {id:"cat",name:"Die graue Katze",src:"",text:"Eine graue Katze sitzt vor dem Kessel. Sie sieht hinein, als hätte sie dort etwas bestellt.",options:[{label:"Platz am Feuer anbieten",reply:"Sie dreht sich dreimal im Kreis. Beim zweiten Mal tritt sie auf dein Rezeptbuch."},{label:"Die Tür öffnen",reply:"Sie geht. Langsam. Es war ihre Idee, das ist wichtig."}],
  later:[{text:"Die Katze ist zurück. Sie hat eine Maus mitgebracht und legt sich ans Feuer, als hätte sie nie woanders gewohnt.",give:()=>{Folk.keep("cat");return ["♟ Die graue Katze wohnt jetzt bei dir"]}},{text:"Vor der Tür liegt ein Bündel Mondmoos mit kleinen Zahnabdrücken.",give:()=>{s.materials[0]=(s.materials[0]||0)+4;return ["+4 Mondmoos"]}}]},
 {id:"child",name:"Ein Mädchen",src:"assets/characters/niam.webp",text:"Meine Oma sagt, dein Licht hilft gegen dunkle Ecken. Ich habe nur einen Knopf. Es ist aber ein guter Knopf.",options:[{label:"Lebenslicht schenken",can:()=>avail(1)>0,need:"Du hast gerade kein Lebenslicht.",act:()=>{if(bag(1)>0)changeBag(1,-1);else shop.stock[1]--;shop.rep++},reply:"Du bekommst trotzdem den Knopf. Oma sagt, man bleibt niemandem etwas schuldig."},{label:"Den Knopf bewundern",reply:"Ja, nicht wahr? Er ist von einem Kapitän. Vielleicht."}],
  later:[{text:"Oma lässt grüßen. In allen vier Ecken ist es jetzt hell. Sie hat Plätzchen geschickt und es der ganzen Straße erzählt.",give:()=>{shop.rep+=2;return ["+2 Ruf"]}},{text:"Oma sagt, ich soll dir den Knopf zeigen, wenn er geputzt ist. Schau! Jetzt sieht man sogar den Anker.",give:()=>{s.rp+=5;return ["+5 Forschung"]}}]},
 {id:"glove",name:"Unter der Theke",src:"",text:"Unter der Theke liegt ein einzelner Handschuh. Er ist warm.",options:[{label:"An die Tür hängen",reply:"Er schaukelt ein wenig. Es zieht hier doch gar nicht."},{label:"In die Schublade legen",reply:"Du schließt die Schublade. Nach kurzem Zögern schiebst du einen Stuhl davor."}],
  later:[{text:"Der Handschuh ist weg. Am Haken hängt ein Beutel Münzen und ein Zettel: „Meine Hand hat euch zuerst gefunden.“",give:()=>{s.gold+=30;amountLedger("income",30);return ["◈ 30 Gold"]}},{text:"In der Schublade liegen jetzt zwei Handschuhe. Beide warm. Du rahmst sie lieber ein.",give:()=>{Folk.keep("glove");return ["▥ Ein Bild für deine Wand"]}}]},
 {id:"gust",name:"Ein Windstoß",src:"",text:"Ein Windstoß löscht alle Kerzen. Einen Augenblick lang hörst du den Laden atmen.",options:[{label:"Kerzen anzünden",reply:"Eine nach der anderen. Bei der letzten zögert die Flamme, dann bleibt sie."},{label:"Im Dunkeln lauschen",act:()=>{s.rp+=6},reply:"Der Kessel summt eine Melodie. Drei Töne, dann eine Pause. Du schreibst sie auf. +6 Forschung"}]},
 {id:"cart",name:"Nahla",src:"assets/characters/nahla.webp",text:"Mein Karren steckt fest, direkt vor deiner Tür. Hast du zwei Hände frei?",options:[{label:"Anpacken",act:()=>{s.materials[1]=(s.materials[1]||0)+5},reply:"Hauruck! … Da ist mir glatt ein Beutel Sternensalz heruntergefallen. Behalt ihn, ich habe nichts gesehen. +5 Sternensalz"},{label:"Aus der Tür anfeuern",reply:"Danke. Sehr. Der Karren hat sich gerührt. Vor Rührung, vermutlich."}]},
 {id:"letter",name:"Ein Brief",src:"",when:()=>(shop.night?.done?.length||0)>0,text:"Auf der Theke liegt ein Brief. Deine Handschrift. Du hast ihn nicht geschrieben.",options:[{label:"Lesen",act:()=>{s.rp+=10},reply:"„Vergiss die Milch für die Katze. Und dreh dich im Wald nicht um, wenn sie deinen Namen richtig ausspricht.“ +10 Forschung"},{label:"Ins Feuer legen",reply:"Er brennt nicht sofort. Es sieht aus, als lese das Feuer ihn erst zu Ende."}]},
 {id:"painter",name:"Eine Malerin",src:"",when:()=>shop.day>=8,text:"Dein Fenster wirft einen schönen Schatten auf den Hof. Darf ich ihn mitnehmen?",options:[{label:"Nimm ihn mit",reply:"Sie rollt ein Blatt aus, zeichnet lange und sagt dann „Danke“ zum Fenster."},{label:"Der Schatten bleibt hier",reply:"Verständlich. Man gewöhnt sich ja an seine Schatten."}],
  later:[{text:"Im Gasthaus hängt jetzt ein Bild von deinem Fenster. Alle fragen, wem das Licht gehört.",give:()=>{shop.rep+=3;return ["+3 Ruf"]}},{text:"Sie hat stattdessen deinen Kessel gemalt. Von unten. Dort steht etwas eingeritzt, das du noch nie gesehen hast.",give:()=>{s.rp+=8;return ["+8 Forschung"]}}]},
 {id:"snow",name:"Zwei Nachbarn",src:"",when:()=>shop.day>=11,text:"„Der Ast gehört mir, er wächst in meinem Garten!“ – „Aber die Äpfel fallen in meinen!“ Beide sehen dich an.",options:[{label:"Dem, der sie aufhebt",reply:"Sie rennen gleichzeitig los. In der Tür bleiben sie stecken."},{label:"Macht Kuchen daraus",reply:"Darauf ist noch niemand gekommen. Man hört, wie sie sich über Zimt streiten."}],
  later:[{text:"Der Ast ist leer, und beide haben Rückenschmerzen. Sie haben dir einen Korb hingestellt. Darunter liegt Silber. Für die Mühe.",give:()=>{s.gold+=35;amountLedger("income",35);return ["◈ 35 Gold"]}},{text:"Sie backen jetzt jeden Freitag. Zusammen. Es ist sehr laut und riecht wunderbar. Das ganze Dorf weiß, wessen Idee das war.",give:()=>{shop.rep+=2;return ["+2 Ruf"]}}]},
 {id:"moth",name:"Eine Motte",src:"",when:()=>shop.day>=14,text:"Eine Motte, groß wie deine Hand, sitzt auf der hellsten Flasche. Sie bewegt die Flügel im Takt des Kessels.",options:[{label:"Das Licht löschen",reply:"Sie wartet im Dunkeln. Du auch. Einer von euch summt."},{label:"Die Flasche ans Fenster stellen",reply:"Sie fliegt nicht hinaus. Aber draußen fliegen jetzt andere heran, um zuzusehen."}],
  later:[{text:"Die Motte ist weg. Auf der Flasche liegt Staub, der nicht aus diesem Raum stammt.",give:()=>{if(unlocked(3)){s.materials[3]=(s.materials[3]||0)+4;return ["+4 Nebelkristall"]}s.rp+=8;return ["+8 Forschung"]}},{text:"Am Morgen kleben sieben Flügelabdrücke am Glas. Wenn man sie abzeichnet, ergeben sie eine Formel.",give:()=>{s.rp+=10;return ["+10 Forschung"]}}]},
 {id:"coin",name:"Auf der Theke",src:"",when:()=>shop.day>=17,text:"Jemand hat mit einer viel zu großen Münze bezahlt. Auf der Rückseite ist dein Laden abgebildet. Mit einem Fenster mehr.",options:[{label:"Hinterherlaufen",reply:"Auf der Straße ist niemand. Nur ein Fenster, das eben noch offen war."},{label:"Auf der Theke liegen lassen",reply:"Du legst sie hin. Sie dreht sich noch eine Weile. Länger als eine Münze sollte."}],
  later:[{text:"Eine Frau bedankt sich, weil du ihr nachgelaufen bist. Sie war gestern gar nicht hier. Sie erzählt es trotzdem allen.",give:()=>{shop.rep+=2;return ["+2 Ruf"]}},{text:"Am Morgen liegen zwei Münzen dort. Die zweite ist ganz gewöhnlich. Du bist erleichtert.",give:()=>{s.gold+=40;amountLedger("income",40);return ["◈ 40 Gold"]}}]}
];
// --- Dorf: Jeder sagt etwas anderes, je nachdem, was gerade passiert ist. ---
function villageLines(name){
 const ilvi=Mission.done(shop)?shop.mission.flower:null,done=shop.story?.done||[],night=shop.night?.done||[],rain=Ambience.rainy(shop),a=shop.story?.active,L=[],add=(ok,t)=>{if(ok)L.push(t)};
 if(name==="Mira"){
  add(ilvi==="whole","Im Glockenhain ist es jetzt so still, dass ich dort niesen musste. Nur damit etwas passiert.");
  add(ilvi==="blossom","Im Glockenhain läutet eine Blume. Ich läute nicht zurück. Ich nicke.");
  add(night.length>=3,"Ich zähle nur noch Tage, die schön waren. Heute zählt.");
  add(night.length===1||night.length===2,"Sag niemandem, dass ich nachts Licht brauche. Ich sage es nur dir, weil du auch welches brauchst.");
  add(a?.id==="lantern","Die Laterne? Geh nur. Ich warte hier. Ich warte gern. Es ist nur … geh bald.");
  add(done.includes("lantern"),"Letzte Nacht bin ich den Waldweg gegangen. Den ganzen. Ohne zu rennen.");
  add(done.includes("roots"),"An der Esche ist ein Blatt, das aussieht wie ein Ohr. Ich habe ihm Guten Morgen gesagt.");
  add(rain,"Regen riecht nach Büchern, die man draußen vergessen hat. Ich mag das.");
  add(shop.day<6,"Ich bringe allen etwas mit, dann merkt keiner, dass ich eigentlich nur schauen will, ob sie da sind.");
  add(true,"Ich habe heute siebzehn Schnecken gegrüßt. Eine hat gewartet.");
  add(true,"Wenn du Moos schneidest, lass die Mitte stehen. Die Mitte erinnert sich.");
  add(shop.rep>=12,"Drei Leute haben mich nach deinem Laden gefragt. Ich habe allen einen anderen Weg erklärt. Damit sie ankommen, muss man sie suchen lassen.");
 }
 if(name==="Lior"){
  add(a?.id==="roots","Beide Außenbecken gleich hoch, hat mein Lehrer gesagt. Oder war es die Suppe? Nein, die Becken.");
  add(done.includes("roots"),"Die Esche treibt! Ich habe ihr einen Vortrag gehalten, vierzig Minuten. Sie hat nicht unterbrochen.");
  add(done.includes("lantern"),"Seit die Laterne brennt, finde ich meine eigenen Abkürzungen nicht mehr. Bei Licht sind es Umwege.");
  add(night.length>0,"Im Nebel klimpert nachts etwas. Botanisch ist das nicht zu erklären. Ich habe es versucht.");
  add(rain,"Bei Regen öffnet das Moos kleine Münder. Schau nicht zu genau hin, es ist schüchtern.");
  add(s.campaign.seeds.includes(5),"Silberwurzel in deinem Beet! Unter Unkraut! Die Natur versteckt ihr Bestes immer dort, wo man fegen müsste.");
  add(true,"Ich kenne jede Abkürzung. Fast jede. Von der fast jeden erzähle ich ein andermal.");
  add(true,"Nebelkristall schmeckt nach Metall. Frag nicht, warum ich das weiß.");
 }
 if(name==="Nahla"){
  add(!!ilvi,"Dorian hat bei mir gekauft und nur einmal gezählt. Einmal! Ich habe ihm vor Schreck Rabatt gegeben.");
  add(rain,"Kundschaft? Bei dem Wetter? Dann verkaufe ich heute eben Regen. Der ist frisch.");
  add(gardenState().built,"Du baust selbst an? Gut. Dann kaufst du bei mir nur noch, was sich nicht gießen lässt.");
  add(shop.day%2===0,"Glutstein immer unten in die Tasche. Oben brennt er dir ein Loch in die Laune.");
  add(true,"Frische Ware kommt jeden Morgen. Ich auch, aber weniger frisch.");
  add(true,"Wer handelt, verliert. Wer gar nicht fragt, verliert auch. Also frag wenigstens freundlich.");
  add(Folk.has("bread"),"Yara hat wieder gelacht. Beim Backen! Man hört es bis hierher.");
 }
 if(name==="Veit"){
  add(rain,"Regen. Heute bleibt er, wo er hingehört.");
  add(true,"Jemand hat mich nach dem Weg gefragt. Ich kannte ihn noch.");
  add(true,"Ich lese die Tafel jetzt nur noch jeden zweiten Tag.");
  add(true,"Dein Kessel zieht nach links. Meiner auch. Das liegt am Haus.");
 }
 if(name==="Bran"){
  add(!!ilvi,"Dorian wollte ein Schloss für Ilvis Tür. Dann hat er es umgetauscht. Gegen ein Fenster, das leichter aufgeht.");
  add(villageState().annex>0,"Das Lagerhaus hält. Wenn es knarrt, ist es zufrieden.");
  add(shop.rep>=8&&!villageState().annex,"Du brauchst Platz. Ich sehe das an deinem Rucksack. Komm abends, dann reden wir.");
  add(rain,"Regen zeigt jedes Loch im Dach. Ehrlichster Lehrling, den ich je hatte.");
  add(done.includes("lantern"),"Die alte Laterne brennt? Die hat mein Großvater gebaut. Eine Schraube fehlt. Er hat sie in der Tasche gelassen.");
  add(true,"Miss zweimal, säge einmal, fluche nach Bedarf.");
  add(true,"Dein Laden steht ein wenig schief. Das habe ich so gebaut. Gerade Häuser haben nichts zu erzählen.");
 }
 return L;
}
function villageTalk(name){if(CaseUI.talk(name))return "";const L=villageLines(name),f=Folk.state(),i=f.said[name]||0;f.said[name]=i+1;const t=L[i%L.length];Talk.say(name,Characters.src(name),t,{actions:[{id:"close",label:"Bis dann"}]});save();return t}


// ----- lights.js -----
"use strict";
// Lichterabend: alle sechs Tage ein freiwilliger Abend auf dem Dorfplatz.
// Fünf Gäste beschreiben, was ihnen fehlt. Man gibt, was man im Rucksack hat. Nichts drängt, nichts kostet Ruf.
const Lights=(()=>{
 const FIRST=10,EVERY=6,GUESTS=5,TRAIT_CHOICES=["beruhigt","klärt","wärmt","kühlt"];
 const int=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({last:0,count:0,run:null,trait:"",traitDay:0,told:0});
 function normalize(raw){
  const l=fresh();if(!raw||typeof raw!=="object")return l;l.last=int(raw.last);l.count=int(raw.count);l.told=int(raw.told);
  if(TRAIT_CHOICES.includes(raw.trait)){l.trait=raw.trait;l.traitDay=int(raw.traitDay)}
  const r=raw.run;if(r&&Array.isArray(r.guests)){const guests=r.guests.filter(g=>g&&typeof g.name==="string"&&WISHES.some(w=>w.id===g.wish)).slice(0,GUESTS).map(g=>({name:g.name.slice(0,30),wish:g.wish}));if(guests.length)l.run={day:int(r.day),i:Math.min(guests.length,int(r.i)),guests,good:Math.min(GUESTS,int(r.good)),gold:int(r.gold),reply:typeof r.reply==="string"?r.reply.slice(0,200):""}}
  return l;
 }
 const state=()=>shop.lights||(shop.lights=fresh());
 const isDay=(day=shop.day)=>day>=FIRST&&(day-FIRST)%EVERY===0;
 const nextDay=()=>shop.day<FIRST?FIRST:shop.day+((EVERY-(shop.day-FIRST)%EVERY)%EVERY||(state().last===shop.day?EVERY:0));
 const today=()=>!TRAINING_MODE&&!introActive()&&isDay()&&state().last!==shop.day&&!Mission.active(shop)&&!Night.active(shop);
 const open=()=>today()&&!!shop.evening;
 const trait=day=>{const l=shop.lights;return l&&l.trait&&l.traitDay===day?l.trait:""};
 function guests(){
  const pool=WISHES.filter(w=>w.want.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))),names=customerNames.filter(n=>!Object.values(PEOPLE).some(p=>p.name===n)&&n!=="Mira"),k=state().count;
  return Array.from({length:Math.min(GUESTS,Math.max(3,pool.length))},(_,i)=>({name:names[(k*3+i*2+shop.day)%names.length],wish:pool[(k*2+i)%pool.length].id})).filter((g,i,l)=>l.findIndex(z=>z.name===g.name)===i);
 }
 function begin(){if(!open())return false;const l=state();if(l.run?.day!==shop.day)l.run={day:shop.day,i:0,guests:guests(),good:0,gold:0,reply:""};return true}
 const guest=()=>{const r=state().run;return r&&r.day===shop.day?r.guests[r.i]||null:null};
 const REPLY={perfect:["Oh. Genau so fühlt sich ein guter Abend an.","Das ist es. Ich wusste nicht, dass es das gibt.","Jetzt kann das Fest anfangen."],fitting:["Das hilft ein Stück. Den Rest macht die Musik.","Nicht ganz, aber ich nehme es gern."],wrong:["Hm. Hübsche Flasche jedenfalls.","Das war lieb gemeint. Ich halte sie einfach ins Licht."]};
 function give(id){
  const g=guest(),r=state().run;if(!g||!open()||drawer!=="lights"||!ITEMS[id]||bag(id)<1)return null;
  const w=WISHES.find(x=>x.id===g.wish),result=Folk.judge(w.want,id),gold=Math.max(1,Math.round(customerValue(ITEMS[id])*({perfect:1.25,fitting:.9,wrong:.5})[result]));
  changeBag(id,-1);s.sold++;s.gold+=gold;amountLedger("income",gold);s.xp+=3;r.gold+=gold;if(result==="perfect"){r.good++;shop.rep++}
  r.reply=g.name+": „"+REPLY[result][(r.i+shop.day)%REPLY[result].length]+"“ +"+gold+" Gold";r.i++;save();return result;
 }
 function pass(){const r=state().run;if(!guest()||!open()||drawer!=="lights")return false;r.reply="Du schenkst ein Glas warmen Tee ein. Das ist auch etwas.";r.i++;save();return true}
 function hang(t){
  const l=state(),r=l.run;if(!open()||!r||guest()||!TRAIT_CHOICES.includes(t)||!available().includes(t))return false;
  l.trait=t;l.traitDay=shop.day+1;l.last=shop.day;l.count++;const bonus=r.good>=4?25:r.good>=2?12:5;s.rp+=bonus;l.run=null;
  change("Lichterabend: "+r.good+" Gäste genau verstanden · +"+bonus+" Forschung · Morgen bringt mehr, was "+t+".",null,null,true);closeDrawer();return true;
 }
 const available=()=>TRAIT_CHOICES.filter(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)));
 function html(){
  if(!open())return '<div class="empty">Der Platz ist leer. Der nächste Lichterabend ist an Tag '+nextDay()+'.</div>';
  begin();const r=state().run,g=guest(),dots='<p class="lights-dots" aria-label="Gast '+Math.min(r.i+1,r.guests.length)+' von '+r.guests.length+'">'+r.guests.map((_,i)=>'<i class="'+(i<r.i?"done":i===r.i?"now":"")+'"></i>').join("")+'</p>';
  const head='<div class="campaign-hero lights-hero"><span class="eyebrow">LICHTERABEND</span><h3>'+(g?"Gast "+(r.i+1)+" von "+r.guests.length:"Die letzten Lichter")+'</h3>'+dots+(r.reply?'<p role="status">'+r.reply+'</p>':'<p>Einmal in sechs Tagen hängt das Dorf Laternen auf. Heute verkaufst du nicht. Du hörst zu.</p>')+'</div>';
  if(!g)return head+'<h3>Welches Licht hängst du auf?</h3><p>'+(r.good>=4?"Die Leute bleiben noch, obwohl die Musik schon aus ist.":r.good>=2?"Ein paar Gäste winken dir vom Brunnen aus zu.":"Es war ein stiller Abend. Auch das ist einer.")+' Deine Laterne bestimmt, worüber das Dorf morgen redet.</p>'+available().map(t=>uiButton("lighthang:"+t,({"beruhigt":"Grünes Licht · was beruhigt","klärt":"Weißes Licht · was klärt","wärmt":"Rotes Licht · was wärmt","kühlt":"Blaues Licht · was kühlt"})[t],false,"block secondary")).join("")+'<p class="caption">Morgen bringt die gewählte Wirkung 15 % mehr.</p>';
  const w=WISHES.find(x=>x.id===g.wish),have=ITEMS.filter(x=>bag(x.id)>0);
  return head+'<div class="selected-order lights-guest"><img src="'+Characters.src(g.name)+'" alt=""><div><strong>'+g.name+'</strong><p class="wish-text">„'+w.text+'“</p></div></div><h3>Aus deinem Rucksack</h3>'
   +(have.length?have.map(x=>row(x.icon,x.name+" ×"+bag(x.id),effectText(x.id),uiButton("lightgive:"+x.id,"Geben",false,"small"))).join(""):'<div class="empty">Dein Rucksack ist leer. Du kannst Elixiere holen und wiederkommen. Der Abend wartet.</div>'+uiButton("go:shelf","Zur Auslage",false,"block secondary"))
   +uiButton("lightpass","Nur Tee anbieten",false,"block ghost");
 }
 // Buden, Lichterketten und Abendrot auf dem Platz.
 function draw(c,t){
  if(!open())return;c.save();c.fillStyle="#14122e5c";c.fillRect(0,0,WORLD_W,WORLD_H);
  const lamp=(x,y,col,i)=>{const s=Math.sin(t/900+i)*3,g=c.createRadialGradient(x+s,y,2,x+s,y,64);g.addColorStop(0,col+"b0");g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-70,y-70,140,140);c.fillStyle=col;c.beginPath();c.ellipse(x+s,y,9,12,0,0,7);c.fill();c.fillStyle="#3b2818";c.fillRect(x+s-6,y-15,12,4)};
  c.strokeStyle="#2a1c12";c.lineWidth=2.5;const cols=["#ffcf6b","#ff9a6a","#9ad8ff","#b8f0a0","#ffe9b0"];
  for(const [x0,x1,y] of [[90,700,400],[700,1420,392]]){c.beginPath();c.moveTo(x0,y-60);c.quadraticCurveTo((x0+x1)/2,y+40,x1,y-60);c.stroke();for(let i=1;i<7;i++){const f=i/7,x=x0+(x1-x0)*f,yy=y-60+200*f*(1-f)*.5*2;lamp(x,yy+8,cols[i%5],i+x0)}}
  const x=880,y=640;c.fillStyle="#0007";c.beginPath();c.ellipse(x,y+4,100,20,0,0,7);c.fill();c.fillStyle="#6a4326";c.fillRect(x-84,y-62,168,62);c.fillStyle="#83562f";c.fillRect(x-90,y-72,180,14);c.strokeStyle="#3d2614";c.lineWidth=3;c.strokeRect(x-84,y-62,168,62);for(const p of [-82,74]){c.fillStyle="#4e311c";c.fillRect(x+p,y-178,9,112)}
  for(let i=0;i<6;i++){c.fillStyle=i%2?"#e8d6ae":"#8c3f34";c.beginPath();c.moveTo(x-96+i*32,y-184);c.lineTo(x-64+i*32,y-184);c.lineTo(x-64+i*32,y-150);c.quadraticCurveTo(x-80+i*32,y-138,x-96+i*32,y-150);c.closePath();c.fill()}
  for(let i=0;i<5;i++)lamp(x-56+i*28,y-88,cols[i],i);c.restore();
 }
 const spots=()=>world?.inVillage&&open()?[{id:"lights",x:880,y:644,w:190,h:190,label:"Zum Lichterstand",run:()=>{begin();openDrawer("lights")}}]:[];
 function watch(){const l=state();if(today()&&!shop.evening&&l.told!==shop.day&&!sceneOpen()){l.told=shop.day;toast("Heute ist Lichterabend. Nimm nach Feierabend Elixiere mit ins Dorf.");log("Heute ist Lichterabend auf dem Dorfplatz.")}}
 function test(){if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;shop.day=FIRST+EVERY*Math.max(0,Math.ceil((shop.day-FIRST)/EVERY));shop.night.active=null;shop.lights=fresh();shop.evening=true;for(const r of BASE.slice(0,10))if(bag(r.id)<2&&bagRoom()>2)changeBag(r.id,2);closeDrawer();updateHUD();save();world.goto("villageBoard");return true}
 return {fresh,normalize,state,isDay,nextDay,today,open,trait,begin,guest,give,pass,hang,html,draw,spots,watch,test};
})();


// ----- mission-ui.js -----
"use strict";
// Missionstag mit Ilvi: Gespräche, Treffpunkte in der Welt, Kessel-Fenster, Folgen.
const MissionUI=(()=>{
 const st=()=>Mission.state(shop);
 // Dorian kommt erst, wenn seine eigene Geschichte erzählt ist, und nie mitten in eine andere.
 const waiting=()=>!TRAINING_MODE&&!guidedPractice()&&storyEnabled()&&!Mission.stage(shop)&&!shop.evening&&Folk.person("dorian").step>=6&&shop.day>=Folk.person("dorian").next&&Story.state(shop).done.includes("lantern")&&!Story.active(shop)&&!Night.active(shop)&&!Find.rain();
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene();
 const area=()=>world?.inForest?world.forestArea||"clearing":null;
 let father=null,child=null,arrivedOnce=false,entered=false,pending=null,ghostChild=false;

 // ---------- Gespräche ----------
 const why=()=>({0:["Dorian","Ich habe ihr die Wahrheit gesagt, wie du wolltest: Es klingelt aus dem Wald. Da ist sie nachsehen gegangen."],1:["Dorian","Es ist der Wind, habe ich gesagt, wie du wolltest. Da ist sie losgegangen, um den Wind zu fragen."]})[Folk.person("dorian").choice]||["Dorian","Sie wollte wissen, wer da klingelt."];
 function meet(){
  if(!waiting())return false;entered=true;
  NightScene.show("Dorian zählt nicht",[
   ["","Dorian steht an einem Lager aus Stroh. Unter der roten Decke liegt ein Kind. Es trägt nur einen Fäustling."],
   ["Dorian","Eins."],["Dorian","…"],["Dorian","Ich komme nicht bis zwei."],
   ["Dorian","Ilvi war heute Nacht im Wald. Um fünf stand sie wieder in der Küche und hat geschlafen. Im Stehen."],why(),
   ["Dorian","Ihre Hände sind kalt wie Schlüssel. Und sie summt. Immer dasselbe: erst hoch, dann tief, dann in der Mitte."],
   ["Dorian","Meine Großmutter nannte das Frostschlaf. Dagegen hilft die Blume, die einen hineingesungen hat. Eine Frostglocke. Und etwas Warmes dazu."],
   ["Dorian","Ich würde selbst gehen. Aber ich zähle die Bäume, und der Wald zählt zurück."],
   {line:["Dorian","Hilfst du ihr?"],ask:[{say:"Bleib bei ihr. Ich gehe sofort.",id:"go",reply:[["Dorian","Gut. Ich halte ihre Hand. Die eine. Die andere sucht noch ihren Fäustling."]]},{say:"Ich brauche noch einen Moment.",id:"wait",reply:[["Dorian","Natürlich. Ich warte. Ich warte genau hier."]]}]}
  ],"","ilvi-meet",{answer:id=>{if(id==="go"&&Mission.start(shop,Folk.person("dorian").choice)){log("Ilvi schläft. Du suchst im Wald eine Frostglocke.");save()}},done:()=>{if(Mission.searching(shop)){toast("Die Zeit im Laden steht still, bis Ilvi aufwacht.");updateHUD();save()}}});return true;
 }
 function mitten(){
  NightScene.show("Ein roter Fäustling",[["","Steif gefroren. Innen steckt ein Zettel in Kinderschrift."],["Ilvis Zettel","Falls ich mich verlaufe: Sieben klingeln. Eine hört zu. Die will ich Papa zeigen."],["Du","Die Spuren führen zum Nebelpfad. Kleine Schritte."],["Du","Und daneben noch welche. Gleich groß. Aber erst seit eben."]],"","ilvi-note",{done:()=>{if(Mission.read(shop)){change("Fund: Ilvis Fäustling");refresh()}}});
 }
 function stalk(id){
  const r=Mission.ring(shop,id);if(!r)return;Mission.strike(id);window.alchemistPlayEffect?.("klang-"+id);const spot=Mission.STALKS.find(s=>s.id===id);world.particle(spot.x,spot.y-spot.h+60,"♪",r==="wrong"?"#8fc6ea":"#ffe08a");save();
  if(r==="wrong")toast(["Das war nicht Ilvis Lied. Der Nebel fängt noch einmal an zu zählen.","Kleine Glocken singen hoch, große singen tief.","Ilvi summt: erst hoch, dann tief, dann in der Mitte."][Math.min(2,st().tuneWrong-1)]);
  if(r==="open"){refresh();setTimeout(()=>{window.alchemistPlayEffect?.("solve");NightScene.show("Der Nebel geht auf",[["","Die drei Halme klingen nach. Zwischen den Stämmen teilt sich der Nebel wie ein Vorhang."],["","Etwas summt mit. Es kennt einen Ton mehr als Ilvi."]],"Links ist ein Weg frei, den es gestern nicht gab.","ilvi-open",{done:refresh})},700)}
 }
 function flower(i){
  const r=Mission.touch(shop,i);if(!r)return;
  if(r==="broken"){window.alchemistPlayEffect?.("wrong");world.particle(...Mission.BELLS[i],"Klirr","#bfe6f7");toast(["Reif rieselt über deine Finger. Diese hat geläutet.","Auf Ilvis Zettel steht: Sieben klingeln. Eine hört zu.","Bleib stehen und schau. Eine bewegt sich nie."][Math.min(2,st().wrong-1)]);save();return}
  NightScene.show("Die achte Blume",[["","Diese läutet nicht. Sie hat dir den Kopf zugedreht."],["","Im Eis der größten Blüte ist ein kleiner Finger abgedrückt. Ilvi hat sie angefasst. Mehr nicht."],["Du","Mit der Wurzel wäre sie stark. Aber dann läutet hier nie wieder etwas."],["Du","Eine einzelne Blüte wäre schwach. Der Rest bliebe stehen."],
   {line:["Du","Ganz? Oder nur ein Stück?"],ask:[{say:"Die ganze Blume ausgraben",id:"whole",reply:[["","Es knackt wie ein zugefrorener See. Dann ist der Wald still. Auch das, was gezählt hat, hört auf."],["Du","Nach Hause. Schnell."]]},{say:"Nur eine Blüte abschneiden",id:"blossom",reply:[["","Die Blüte löst sich fast von selbst. Sie ist so leicht, dass du nachsiehst, ob sie noch da ist."],["","Hinter dir läutet es einmal. Es klingt wie „Bitte“."]]}]}
  ],"","ilvi-flower",{answer:id=>{if(Mission.take(shop,id)){log(id==="whole"?"Du hast die ganze Frostglocke ausgegraben.":"Du hast eine einzelne Frostblüte genommen.");save()}},done:()=>{if(st().flower){change("Frostglocke gefunden. Zurück zum Kessel!",null,null,true);refresh()}}});
 }
 function grove(){st().counted=true;save();NightScene.show("Winter, nur hier",[["","Eine Senke, die auf keiner Karte steht. Im Eis steckt eine Glocke, groß wie ein Haus. Sie hat einen Sprung."],["","Um sie herum stehen Blumen aus Reif. Sie läuten reihum, als hätten sie es von ihr gelernt."],["Du","Sieben."],["Du","…"],["Du","Acht."]],"","ilvi-grove")}
 function hand(){
  if(Mission.stage(shop)!=="ready")return false;const again=n=>[["Dorian",n],["","Ilvi summt weiter. Hoch. Tief. In der Mitte."]];const m=st();
  NightScene.show("Heimweg",[["Dorian","Du bist da. Ich habe nicht gezählt, wie lange."],["Dorian","Wie viel gebe ich ihr? Auf Großmutters Zettel steht nur: So viele Tropfen, wie das Kind Töne summt."],
   {line:["Dorian","Also. Wie viele?"],ask:[{say:"Einen Tropfen",id:"no",again:true,reply:again("Einen. Hm. Sie schläft weiter. Hör noch einmal hin.")},{say:"Zwei Tropfen",id:"no",again:true,reply:again("Zwei. Das wäre meine Zahl. Aber es ist nicht ihre.")},{say:"Drei Tropfen",id:"yes",reply:[
    ["Dorian","Eins."],["Dorian","Zwei."],["Dorian","Drei."],["","Er zählt nicht noch einmal nach."],
    ["Ilvi","Papa? Deine Hand ist ganz heiß."],["Dorian","Deine ist kalt. Das ist der Unterschied. Der geht weg."],
    ...(m.choice===0?[["Ilvi","Du hast mir die Wahrheit gesagt. Da dachte ich, ich bin groß genug dafür."],["Ilvi","Fast."]]:m.choice===1?[["Ilvi","Es war nicht der Wind. Ich habe ihn gefragt."],["Dorian","Nein. Es war nicht der Wind. Das hätte ich dir selbst sagen sollen."]]:[]),
    m.flower==="whole"?["Ilvi","Es ist so still draußen. Habt ihr das Klingeln ausgemacht?"]:["Ilvi","Sie läutet noch. Ganz weit weg. Aber jetzt klingt sie nicht mehr allein."],
    ["Dorian","Nach Hause. Du gehst. Ich trage dich trotzdem."]]}]}
  ],"","ilvi-hand",{answer:id=>{if(id!=="yes")return;const w=Mission.heal(shop);if(!w)return;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;father={...Mission.WATCH,dir:"south",moving:false,name:"Dorian",guest:true,path:[],color:"#6d5a3a"};child={x:Mission.BED[0]-90,y:Mission.BED[1]+20,dir:"south",moving:false,name:"Ilvi",guest:true,path:[],color:"#7c2f35"};ghostChild=true;save()},done:()=>{if(Mission.done(shop)&&!st().thanked){st().thanked=true;change("Ilvi ist wach · "+rewardText(Mission.REWARD),null,null,true);window.alchemistPlayCelebration?.();refresh()}}});return true;
 }
 function visit(){
  if(!Mission.visiting(shop))return false;const m=st(),whole=m.flower==="whole",n=m.visits;Mission.visited(shop);const list=[];
  if(whole){Folk.keep("vase");list.push("♢ Die Frostglocke steht jetzt auf deiner Theke. Sie läutet, wenn jemand ein Anliegen hat: +1 Ruf, wenn du genau das Richtige findest.")}
  else{const i=0,qty=Math.min(4,plantRoom(i));if(qty){s.materials[i]=(s.materials[i]||0)+qty;list.push(M[i].icon+" "+qty+" × "+M[i].name)}const g=1;s.materials[g]=(s.materials[g]||0)+3;list.push(M[g].icon+" 3 × "+M[g].name)}
  const text=whole?"Papa sagt, ich darf her, wenn es hell ist. Draußen klingelt nichts mehr. Ich schlafe gut. Fast zu gut. Stell die Blume auf die Theke, ja? Dann hat sie wieder jemanden zum Zuhören.":n===0?"Ich war noch einmal da. Mit Papa an der Hand, am Tag. Sie ist gewachsen! Wer sie stehen lässt, dem legt sie etwas hin. Das hier lag für dich da.":["Heute hat sie zweimal geläutet. Papa hat mitgezählt. Einmal. Das hier ist für dich.","Neben ihr wächst eine kleine. Die übt noch. Ich habe dir etwas mitgebracht."][n%2];
  Talk.say("Ilvi",Characters.face("Ilvi"),text,{list,actions:[{id:"close",label:"Danke, Ilvi"}]});updateHUD();save();return true;
 }

 // ---------- Welt ----------
 // Dorian und Ilvi gehen wirklich durch den Laden.
 function actors(w,dt){
  const out=[],bedOn=arrivedOnce||Mission.own(shop);
  if(waiting()||Mission.own(shop)){
   if(!father){father=Mission.own(shop)?{...Mission.WATCH}:{...Mission.DOORSTEP};Object.assign(father,{dir:"north",moving:false,color:"#6d5a3a",name:"Dorian",guest:true,path:[]})}
   w.walkNpc(father,Mission.WATCH,dt);if(dist(father,Mission.WATCH)<9){arrivedOnce=true;father.dir="east"}out.push(father);
   if(bedOn)out.push({y:Mission.BED[1]-20,x:Mission.BED[0],prop:(c,t)=>Mission.bed(c,t)});
  }else{
   arrivedOnce=false;
   // Erst wenn das Gespräch zu Ende ist, gehen beide.
   if(father&&ghostChild&&sceneOpen())return [father,child].filter(Boolean);
   if(father){w.walkNpc(father,Mission.DOORSTEP,dt);if(dist(father,Mission.DOORSTEP)<9)father=null;else out.push(father)}
   if(ghostChild&&child){w.walkNpc(child,Mission.DOORSTEP,dt);if(dist(child,Mission.DOORSTEP)<9){child=null;ghostChild=false}else out.push(child)}
   else if(Mission.visiting(shop)&&!shop.evening){if(!child)child={...Mission.DOORSTEP,dir:"north",moving:true,color:"#7c2f35",name:"Ilvi",guest:true,path:[]};w.walkNpc(child,{x:1210,y:700},dt);out.push(child)}
   else if(child){ghostChild=true;out.push(child)}
  }
  return out;
 }
 // Anfassbare Dinge: Kennung, Ort, Größe, Beschriftung für Vorleser.
 function spots(){
  const a=area(),out=[],m=shop.mission;
  if(inShop()){
   if(waiting()&&father&&arrivedOnce)out.push({id:"meet",x:father.x,y:father.y,w:90,h:124,label:"Dorian ansprechen",run:meet},{id:"bed",x:Mission.BED[0],y:Mission.BED[1],w:170,h:92,label:"Nach Ilvi sehen",run:meet});
   if(Mission.own(shop))out.push({id:"bed",x:Mission.BED[0],y:Mission.BED[1],w:170,h:92,label:"Nach Ilvi sehen",run:look},{id:"meet",x:father?.x??Mission.WATCH.x,y:father?.y??Mission.WATCH.y,w:90,h:124,label:"Dorian ansprechen",run:look});
   if(Mission.visiting(shop)&&child&&!ghostChild&&!father)out.push({id:"visit",x:child.x,y:child.y,w:90,h:110,label:"Ilvi ansprechen",run:visit});
  }else if(a&&Mission.searching(shop)){
   if(a==="clearing"&&!m.note)out.push({id:"note",x:Mission.MITTEN[0],y:Mission.MITTEN[1]+12,w:90,h:80,label:"Roten Fäustling aufheben",run:mitten});
   if(a==="mist"&&!m.open)for(const s of Mission.STALKS)out.push({id:"stalk-"+s.id,x:s.x,y:s.y+6,w:100,h:s.h+10,label:({hoch:"Kleinen",mittel:"Mittleren",tief:"Großen"})[s.id]+" Klanghalm anschlagen",run:()=>stalk(s.id)});
   if(a==="frost"&&m.open)for(const i of Mission.bells(shop))out.push({id:"bell-"+i,x:Mission.BELLS[i][0],y:Mission.BELLS[i][1]+6,w:104,h:126,label:"Frostglocke "+(i+1)+" berühren",run:()=>flower(i)});
  }
  out.push(...CaseUI.spots(),...Lights.spots(),...Extend.allSpots());return out;
 }
 function look(){
  const k=Mission.stage(shop);if(k==="ready")return hand();
  Talk.say("Dorian",Characters.src("Dorian"),k==="forest"?"Sie summt noch. Erst hoch, dann tief, dann in der Mitte. Beeil dich, aber zähl nicht laut.":k==="home"?"Du hast sie! Der Kessel ist warm. Ich habe ihn angesehen, bis er warm war.":"Es riecht nach Schnee und nach Ofen. Gleich, Ilvi.",{ms:6000});return true;
 }
 const RANGE=150,close=p=>Math.hypot(world.player.x-p.x,world.player.y-(p.y+10))<=RANGE;
 function touch(id){const p=spots().find(s=>s.id===id);if(!p||sceneOpen())return false;closeDrawer();if(close(p)){pending=null;world.cancelRoute();p.run();return true}world.moveTo({x:p.x+(p.x>1200?-120:0),y:p.y+40});pending={id,until:Date.now()+9000};return true}
 // Taste E und der Knopf „Interagieren“ greifen nach dem nächsten Fundstück.
 function use(){if(sceneOpen())return false;const near=spots().filter(close).sort((a,b)=>Math.hypot(a.x-world.player.x,a.y-world.player.y)-Math.hypot(b.x-world.player.x,b.y-world.player.y))[0];if(!near)return false;const st=world.near();if(st&&st.d<Math.hypot(near.x-world.player.x,near.y-world.player.y))return false;return touch(near.id)}
 const nodes=new Map();
 function watch(){
  if(TRAINING_MODE||!world||typeof document.createElement!=="function")return;
  const open=!sceneOpen()&&!drawer,list=open?spots():[],host=$("world");
  for(const [id,n] of nodes)if(!list.some(p=>p.id===id))n.hidden=true;
  for(const p of list){let n=nodes.get(p.id);if(!n){n=document.createElement("button");n.type="button";n.className="missionHit";n.addEventListener("pointerdown",e=>e.stopPropagation());n.addEventListener("click",e=>{e.stopPropagation();touch(p.id)});host?.appendChild(n);nodes.set(p.id,n)}
   n.hidden=false;n.setAttribute("aria-label",p.label);Object.assign(n.style,{left:p.x+"px",top:p.y+"px",width:p.w+"px",height:p.h+"px"})}
  if(pending&&!sceneOpen()){const p=spots().find(s=>s.id===pending.id);if(!p||Date.now()>pending.until)pending=null;else if(close(p)){pending=null;world.cancelRoute();p.run();return}}
  if(waiting()&&arrivedOnce&&!entered&&open&&inShop()&&!Talk.current){entered=true;Talk.say("Dorian",Characters.src("Dorian"),"Bitte. Es ist Ilvi.",{actions:[{id:"mission-meet",label:"Was ist passiert?"}]})}
  if(Mission.searching(shop)&&area()==="frost"&&st().open&&!st().counted&&!sceneOpen())grove();
  if(!spin&&drawer==="brew"&&$("stirSpoon")&&typeof requestAnimationFrame==="function")turn();
  let chip=$("missionChip");if(!chip){chip=document.createElement("button");chip.id="missionChip";chip.type="button";chip.className="btn gift-chip mission-chip";chip.dataset.talk="mission-chip";document.body.appendChild(chip)}
  CaseUI.watch();Lights.watch();Compass.refresh();const text=chipText();chip.hidden=!text||!open||!!Talk.current;if(text&&chip.textContent!==text)chip.textContent=text;
 }
 function chipText(){
  const k=Mission.stage(shop);if(inShop()&&waiting()&&arrivedOnce)return "Dorian braucht dich";if(inShop()&&Mission.visiting(shop)&&child&&!ghostChild&&!father)return "Ilvi ist da";
  if(k==="forest")return world?.inForest?goal():"Zu Ilvis Spuren im Wald";if(k==="home")return "Frostglocke zum Kessel bringen";if(k==="ready")return "Zu Ilvi und Dorian";if(k==="brewing"&&shop.devices.brew?.end<=Date.now())return "„Heimweg“ abholen";return "";
 }
 const goal=()=>{const m=st();return !m.note?"Suche Ilvis Spuren":!m.open?area()==="mist"?"Spiele Ilvis Lied":"Folge den Spuren zum Nebelpfad":!m.counted?"Geh durch den offenen Nebel":"Finde die stille Blume"};
 // Hilfe nur auf Wunsch, in drei Stufen.
 function helpText(){
  const m=st(),n=m.help,list=!m.note?["Auf der Lichtung liegt etwas Rotes.","Sie kam vom unteren Weg. Geh ein Stück nach links oben.","Der Fäustling liegt links von der Mitte. Tippe ihn an."]:!m.open?["Auf dem Nebelpfad stehen drei Halme. Ilvi hat ihr Lied hier gelernt.","Sie summt: erst hoch, dann tief, dann in der Mitte. Kleine Glocken klingen hoch.","Tippe zuerst den kleinsten Halm an, dann den größten, dann den mittleren."]:!m.counted?["Der Nebel ist an einer Stelle aufgegangen.","Auf dem Nebelpfad, ganz links. Folge den Leuchtkäfern.","Nimm auf dem Nebelpfad den Weg zum Glockenhain."]:["Sieben klingeln. Eine hört zu.","Schau eine Weile, ohne dich zu bewegen. Sieben Blumen schwingen reihum.","Such die Blume, um die nie ein Klang aufsteigt. "+(Mission.BELLS[m.silent][0]<768?"Sie steht links.":"Sie steht rechts.")];
  m.help=Math.min(3,n+1);save();return list[Math.min(2,n)];
 }
 function act(id){
  if(id==="meet"){Talk.close();touch("meet");return}
  if(id==="chip"){const k=Mission.stage(shop);if(waiting())touch("meet");else if(k==="ready"){if(inShop())touch("bed");else world.goto("counter")}else if(k==="home"||k==="brewing")world.goto("brew");else if(k==="forest"){if(world.inForest)toast(helpText());else world.goto("forest")}else if(Mission.visiting(shop))touch("visit");return}
  if(id==="help"){toast(helpText());return}
  if(k_(id,"pick")||k_(id,"tone")||id==="brew"||id==="stir")kettle(id);
 }
 const k_=(id,p)=>id.startsWith(p+"-");
 function refresh(){if(world){world.renderStations();refreshStory()}updateHUD();save()}

 // ---------- Kessel ----------
 function brewHTML(){
  const m=shop.mission;if(m?.stage==="brewing")return stirHTML(m);if(m?.stage!=="home")return "";const whole=m.flower==="whole",b=(id,txt,on)=>'<button type="button" class="btn small'+(on?"":" secondary")+'" data-talk="mission-'+id+'">'+txt+(on?" ✓":"")+'</button>';
  const busy=!!shop.devices.brew;
  return '<div class="story-card story-brew"><span class="eyebrow">FÜR ILVI · NUR EINMAL</span><img class="brew-flower" alt="" src="assets/prop-'+(whole?"frostglocke":"frostbluete")+'.webp"><h3>Heimweg</h3><p>'+(whole?"Die ganze Frostglocke läutet so laut, dass die Flaschen zittern.":"Die einzelne Frostblüte ist kaum zu hören. Du hältst den Atem an.")+'</p>'
   +'<h4>Was kommt dazu?</h4><div class="segmented">'+Object.entries(Mission.MIX).map(([k,v])=>b("pick-"+k,v.icon+" "+v.name+" · "+v.info,m.mix===k)).join("")+'</div>'
   +'<h4>Wie soll der Kessel klingen?</h4><div class="segmented">'+modes.map(k=>b("tone-"+k,k,m.mode===k)).join("")+'</div>'
   +(m.hint?'<p class="experiment-risk" role="status">'+(m.hint==="mix"?(m.mix==="moss"?"Noch mehr Schlaf hilft ihr nicht. Ihre Hände sind kalt.":"Klar wäre ihr Kopf dann. Ihre Hände blieben kalt."):whole?"Die Blume dröhnt im Kessel. Sie braucht etwas, das sie leiser macht.":"Die Blüte ist noch immer kaum zu hören. Sie braucht einen Stoß.")+' Es wurde nichts verbraucht.</p>':"")
   +'<p class="caption">Eine Prise reicht. Dein Vorrat bleibt unberührt.</p>'
   +'<button type="button" class="btn block" data-talk="mission-brew"'+(busy||!m.mix||!m.mode?" disabled":"")+'>'+(busy?"Der Kessel ist noch belegt":!m.mix||!m.mode?"Wähle Zutat und Klang":"„Heimweg“ brauen")+'</button></div>';
 }
 // Das Rühren ersetzt das Warten: drei Töne, drei Treffer.
 function stirHTML(m){
  if(m.stir>=3||(shop.devices.brew?.end||0)<=Date.now())return "";const id=Mission.MELODY[m.stir],y=k=>(100-Mission.TARGET[k]*100)+"%";
  return '<div class="story-card stir-card"><span class="eyebrow">FÜR ILVI</span><h3>Rühre ihr Lied in den Kessel</h3><p>Erst hoch, dann tief, dann in der Mitte. Rühre, wenn der Löffel auf dem Ton steht.</p><div class="stir-row"><div class="stir-track" aria-hidden="true"><i class="stir-goal" style="top:'+y(id)+'"></i><b id="stirSpoon"></b></div><ol class="stir-notes">'+Mission.MELODY.map((k,i)=>'<li class="'+(i<m.stir?"done":i===m.stir?"now":"")+'">'+(i<m.stir?"✓ ":"♪ ")+({hoch:"Hoch",tief:"Tief",mittel:"In der Mitte"})[k]+'</li>').join("")+'</ol></div><button type="button" class="btn block" data-talk="mission-stir">Rühren</button><p class="caption">Jeder Treffer spart Zeit. Du kannst auch einfach warten.</p></div>';
 }
 let spin=0;
 function turn(){const n=$("stirSpoon");if(!n||drawer!=="brew"){spin=0;return}n.style.top=(100-Mission.spoon(performance.now())*100)+"%";spin=requestAnimationFrame(turn)}
 function stir(){
  const d=shop.devices.brew;if(!d||d.questId!=="ilvi")return;const r=Mission.stir(shop,Mission.spoon(performance.now()));if(!r)return;
  if(r==="miss"){window.alchemistPlayEffect?.("wrong");world.particle(762,240,"…","#bfae8b");return}
  window.alchemistPlayEffect?.("klang-"+r);world.particle(762,250,"♪","#ffe08a");d.end=st().stir>=3?Date.now():Math.max(Date.now()+3000,d.end-Mission.DURATION*.3);save();renderDrawer(true);
 }
 function kettle(id){
  if(drawer!=="brew"||!near("brew"))return;if(id==="stir"){stir();return}
  if(k_(id,"pick"))Mission.pick(shop,id.slice(5));else if(k_(id,"tone"))Mission.tone(shop,id.slice(5));
  else{if(shop.devices.brew)return;const r=Mission.brew(shop);if(r==="ok"){const now=Date.now();shop.devices.brew={kind:"quest",id:-1,questId:"ilvi",start:now,end:now+Mission.DURATION,q:1,yield:0,reservedSpace:0,mode:st().mode};change("„Heimweg“ wird gebraut","brew","⚗ Start");document.querySelector(".stir-card")?.scrollIntoView?.({block:"start"});return}if(r)window.alchemistPlayEffect?.("wrong")}
  save();renderDrawer(true);
 }
 function collect(){if(!Mission.finish(shop))return false;shop.devices.brew=null;change("„Heimweg“ ist fertig. Bring es Ilvi.","brew","✦",true);closeDrawer();return true}

 // ---------- Übersicht ----------
 function card(){
  if(FaehreUI.speaks())return FaehreUI.card();
  const k=Mission.stage(shop);if(!Mission.own(shop))return waiting()?'<article class="story-card"><span class="eyebrow">JEMAND BRAUCHT DICH</span><h3>Dorian und Ilvi</h3><p>Dorian wartet im Laden. Es ist etwas mit seiner Tochter.</p></article>':"";
  const m=st(),text={forest:goal()+".",home:"Du hast "+(m.flower==="whole"?"die ganze Frostglocke":"eine Frostblüte")+". Braue daraus am Kessel etwas, das Ilvi wärmt.",brewing:"„Heimweg“ ist im Kessel.",ready:"„Heimweg“ ist fertig. Bring es zu Ilvi."}[k];
  return '<article class="story-card"><span class="eyebrow">ILVI SCHLÄFT</span><h3>Die Frostglocke</h3><p>'+text+'</p>'+(m.note?'<p class="story-clue">Ilvis Zettel: Sieben klingeln. Eine hört zu.</p>':"")+(k==="forest"?'<p class="story-clue">Ilvi summt: erst hoch, dann tief, dann in der Mitte.</p>'+(world?.inForest?'<button type="button" class="btn block secondary" data-talk="mission-help">'+["Ich brauche eine Andeutung","Etwas genauer","Zeig es mir","Noch einmal"][m.help]+'</button>':uiButton("go:forest","Zum Wald",false,"block")):k==="ready"?'<button type="button" class="btn block" data-talk="mission-chip">Zu Ilvi</button>':uiButton("go:brew","Zum Kessel",false,"block"))+'<p class="caption">Keine Frist. Die Zeit im Laden steht still.</p></article>';
 }
 const history=()=>{const m=shop.mission;if(!Mission.done(shop))return "";return '<h3>Missionstage</h3>'+FaehreUI.history()+row("♢","Ilvi und die Frostglocke","Tag "+m.doneDay+" · "+(m.flower==="whole"?"Du hast die ganze Blume ausgegraben. Der Wald ist dort still geworden.":"Du hast eine Blüte genommen. Die Blume läutet weiter."))};
 // Testmodus: Voraussetzungen herstellen und Dorian hereinschicken.
 function test(){if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;const w=Folk.person("dorian");w.step=6;w.next=0;w.choice??=0;if(!shop.story.done.includes("lantern"))shop.story.done.push("lantern");shop.story.active=null;shop.night.active=null;if(shop.devices.brew?.kind==="quest")shop.devices.brew=null;if(!s.campaign.seeds.includes(2))s.campaign.seeds.push(2);shop.day=Math.max(12,shop.day);shop.evening=false;shop.mission=Mission.fresh();father=child=null;arrivedOnce=entered=ghostChild=false;closeDrawer();if(world.childScene()||world.inCourtyard)world.goto("return");updateHUD();save();return true}
 return {waiting,meet,actors,spots,touch,use,watch,act,brewHTML,collect,card,history,test,visit,hand,goal,helpText,get father(){return father},get child(){return child}};
})();


// ----- case-ui.js -----
"use strict";
// Spurensuche: Orte in der Welt, Gespräche, Zuordnungstafel und Folgen.
const CaseUI=(()=>{
 const HOST={x:1310,y:650},DOOR={x:768,y:978};
 const st=()=>Case.state(shop);
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene();
 const inYard=()=>!!world?.inCourtyard&&!world.childScene();
 const area=()=>world?.inForest?world.forestArea||"clearing":null;
 const enabled=()=>!TRAINING_MODE&&!introActive()&&!safePractice();
 // Niemand tritt ein, solange Dorian auf Hilfe wartet. Noor braucht erst Vertrauen.
 const offered=()=>enabled()&&!MissionUI.waiting()&&!Mission.visiting(shop)?Case.offer(shop,id=>(id!=="kerze"||Folk.person("noor").step>=3)):null;
 const current=()=>st().open||offered()||Case.visiting(shop);
 const hostName=()=>{const id=current();return id?CASES[id].person:""};
 let host=null,said="";
 const say=(who,text,opt)=>Talk.say(who,Characters.face(who),text,opt);
 const scene=(title,lines,id,handlers)=>NightScene.show(title,lines,"","case-"+id,handlers||{done:()=>{}});
 // ---------- Fundstücke ----------
 function found(k){
  if(!Case.find(shop,k))return false;const q=Case.active(shop);window.alchemistPlayEffect?.("solve");log("Spur notiert: "+q.clues[k].name);
  toast("Spur notiert: "+q.clues[k].name+(st().clues.length===2?" · Die Akte ist offen.":""));
  if(st().open==="glaeser"&&Case.open(shop,"brief"))setTimeout(()=>toast("Im Briefkasten klappert etwas."),2600);
  refresh();return true;
 }
 const take=(k,title,lines)=>{const fresh=Case.open(shop,k);scene(title,lines,k,{done:()=>{if(fresh)found(k)}});return true};
 const SCENES={
  diele:()=>take("diele","Die dritte Diele",[["","Die Diele lässt sich anheben. Darunter liegt ein Tuch. Im Tuch liegen vier kleine Gläser."],["","Im ersten klebt roter Satz. Er ist noch lauwarm. Nach zwanzig Wintern."],["","Im zweiten sitzen weiße Krusten. Das dritte hat einen blauen Rand und ist kalt wie ein Löffel im Schnee."],["","Das vierte ist voll. Niemand hat daraus getrunken."],["Du","Um das volle Glas ist ein Zettel gewickelt."],["Der Zettel","„Wer in die Kälte geht, trinkt warm. Wer laufen muss, trinkt kühl. Wer steuert, braucht klare Augen. Wer bleibt, braucht nichts.“"],["Du","Wer hebt ein volles Glas zwanzig Winter lang auf?"]]),
  laterne:()=>take("laterne","Scheibe im Moos",[["","Im Moos steckt die Scheibe einer Laterne. Innen ist sie schwarz vor Ruß."],["","Jemand hat mit dem Fingernagel hineingeschrieben."],["Die Scheibe","„H. war hier. Finger taub. Licht brennt. Sie kommen.“"],["Du","Das letzte Wort ist kaum noch zu lesen. Sie hat es trotzdem geschrieben."]]),
  brief:()=>take("brief","Ein Brief von J.",[["","Der Umschlag ist an „den Laden mit der knarrenden Diele“ adressiert."],["Der Brief","„Man sagt mir, jemand fragt nach der Nacht. Ich bin alt und wohne weit weg. Aber meine Beine kennen noch jeden Stein.“"],["Der Brief","„Als ich losrannte, stand Veit am Kessel. Ich rief: Komm mit! Er sagte: Wenn der ausgeht, haben die im Boot nichts Warmes.“"],["Der Brief","„Als ich zurückkam, stand das Wasser bis zur Theke. Er war fort. Den Rest haben andere erzählt. Die waren nicht dabei. J.“"]]),
  hand:()=>take("hand","Rubens Hand",[["Du","Was ist mit deiner Hand passiert?"],["","Er dreht sie um, als gehöre sie jemand anderem. Über die Handfläche läuft ein Bogen, glatt und weiß."],["Ruben","Ein alter Kessel. Ich habe zu lange festgehalten."],["Du","Der Bogen ist genau so rund wie ein Kesselrand."],["","Ruben sieht zu deinem Kessel hinüber. Dann schnell woandershin."]]),
  stummel:()=>take("stummel","Der Kerzenstummel",[["","Auf der Schwelle steht eine heruntergebrannte Kerze. Sie ist noch weich."],["Du","So eine Kerze brennt sechs Stunden. Beim Öffnen war sie gerade ausgegangen."],["","Daneben: ein Tropfen Wachs. Etwas Mehl. Getrockneter Schlamm."],["Du","Drei Leute standen heute Nacht vor meiner Tür. Nur einer hat Licht gebracht."]])
 };
 function plaque(){
  if(Case.open(shop,"tafel"))return take("tafel","Die Gedenktafel",[["","Ein Stein, halb im Boden. Moos in den Buchstaben."],["Die Tafel","„Zum Gedenken an die Nacht, als der Fluss kam. Drei haben geholfen: Hedda, Osric, Juna. Einer lief davon.“"],["Du","Vor dem letzten Satz stand einmal ein vierter Name. Jemand hat ihn weggemeißelt."],["Du","Nur ein V ist noch zu ahnen."]]);
  const told=st().done.glaeser==="tell";
  Talk.say("Die Gedenktafel","",told?"„In der Nacht, als der Fluss kam, haben vier geholfen: Hedda, Osric, Juna und Veit. Einer blieb, bis der Kessel kalt war.“":"„In der Nacht, als der Fluss kam: Drei haben geholfen: Hedda, Osric, Juna. Einer lief davon.“",{ms:9000});return true;
 }
 // Im Dorf erzählt jeder nur, was er weiß.
 const VOICES={glaeser:{nahla:"Die Tafel? Meine Großmutter stand in jener Nacht im Hemd auf dem Platz. Sie sagte immer, das Mädchen an der Glocke habe gekeucht wie ein Blasebalg. Vom Laden bis hierher ist es weit, wenn der Fluss schneller ist.",bran:"Osrics Ruder hängt über meiner Werkbank. Also, die Hälfte. Die andere hat er in jener Nacht verloren. Er ist trotzdem viermal gefahren. Im Dunkeln. Kein einziger Stein getroffen."},
  kerze:{nahla:"Vor dem ersten Hahn? Da ist nur Yara wach. Sie bringt Brot herum. Ihr Korb staubt wie ein Wintertag, ich kann ihr nachgehen, ohne hinzusehen.",bran:"Im Morgengrauen rennt Tarek hier vorbei. Immer durch die Pfütze. Ich habe ein Brett darübergelegt. Er rennt neben dem Brett.",lior:"Ich liege oft wach. Um Mitternacht ruft Noor die Stunde aus. Vor deinem Laden wird sie auf einmal leise. Als wollte sie jemanden nicht wecken. Oder etwas."}};
 const mayTalk=name=>{const k=name.toLowerCase();return !!VOICES[st().open]?.[k]&&Case.open(shop,k)};
 function talk(name){if(!mayTalk(name))return false;const k=name.toLowerCase();say(name,VOICES[st().open][k],{hold:true,actions:[{id:"case-note-"+k,label:"Das schreibe ich auf"}]});return true}
 // ---------- Der Mensch hinter der Frage ----------
 function meet(){
  const id=offered();if(!id)return false;
  const yes=(a,b)=>({answer:x=>{if(x==="go"&&Case.start(shop,id)){log("Neue Spurensuche: "+CASES[id].title);save()}},done:()=>{if(st().open){toast("Neue Akte: "+CASES[id].title);refresh()}}});
  if(id==="glaeser")scene("Ein alter Mann am Regal",[["","Ein alter Mann steht zwischen den Regalen. Er sieht nicht die Flaschen an. Er sieht den Boden an."],["Ruben","Die dritte Diele knarrt nicht mehr. Früher hat sie geknarrt."],["Du","Du kennst den Laden?"],["Ruben","Jeder kennt ihn. Er steht auf der Tafel im Dorf. „Drei haben geholfen. Einer lief davon.“ Zwanzig Winter lese ich das schon."],["Ruben","Und jedes Mal denke ich: Wer hat das eigentlich gezählt?"],
   {line:["Ruben","Findest du es heraus?"],ask:[{say:"Ich sehe mich um.",id:"go",reply:[["Ruben","Fang unten an. Die Wahrheit liegt meistens unter etwas."]]},{say:"Heute nicht.",id:"wait",reply:[["Ruben","Ich habe zwanzig Winter gewartet. Einer mehr fällt nicht auf."]]}]}],"meet",yes());
  else scene("Noor flüstert",[["","Noor steht bei den Regalen. Sie trägt ihre Laterne, obwohl es hell ist."],["Noor","Du hast da etwas vor der Tür. Jeden Morgen. Eine Kerze."],["Du","Weißt du, wer sie hinstellt?"],["Noor","Ich bin nur die Nachtwache. Ich sehe alles, was mit Löchern in Zäunen zu tun hat."],
   {line:["Noor","Willst du es denn wissen?"],ask:[{say:"Ja. Ich gehe der Sache nach.",id:"go",reply:[["Noor","Gut. Oder nicht gut. Such sorgfältig."]]},{say:"Später.",id:"wait",reply:[["Noor","Später ist eine Uhrzeit, die ich nie ausrufe."]]}]}],"meet2",yes());
  return true;
 }
 function speak(){
  if(Case.visiting(shop))return visit();
  const c=st();if(!c.open)return meet();
  if(Case.ready(shop))return solve();
  const actions=[{id:"case-board",label:Case.board(shop)?"Akte öffnen":"Notizen ansehen"}];
  if(Case.open(shop,"hand"))actions.unshift({id:"case-hand",label:"Was ist mit deiner Hand?"});
  actions.push({id:"case-hint",label:"Ich brauche eine Andeutung",second:true});
  const line=c.open==="glaeser"?(c.clues.length<2?"Hat der Boden schon geredet?":c.clues.length<6?"Du sammelst Dinge auf, die andere liegen gelassen haben. Das ist selten.":"Du siehst mich an, als stünde ich auf der Tafel."):(c.clues.length<2?"Ich habe heute Nacht nichts gesehen. Das habe ich sehr genau nicht gesehen.":"Du fragst im Dorf herum. Man hört dich bis Mitternacht.");
  say(hostName(),line,{hold:true,actions});return true;
 }
 function solve(){
  const id=st().open,q=CASES[id];let picked=null;
  const no=(say,who,text)=>({say,id:"no",again:true,reply:[[who,text]]});
  const lines=id==="glaeser"?[["Ruben","Du hast lange auf den Boden gesehen. Hat er geantwortet?"],
   {line:["Ruben","Also. Wer lief davon?"],ask:[no("Hedda. Der Nebel war ihr zu viel.","Ruben","Ihre Finger waren taub, und das Licht brannte. Lies noch einmal."),no("Osric. Er hatte ja ein Boot.","Ruben","Viermal hin, viermal zurück. Davonlaufen geht kürzer."),no("Juna. Sie ist gerannt.","Ruben","Gerannt, ja. Aber zur Glocke hin."),{say:"Niemand. Veit blieb am Kessel.",id:"ok",reply:[["Ruben","…"],["Ruben","Bis das Wasser an der Theke stand. Er hat den Kessel gehalten, bis er kalt war."]]}]},
   {line:["Ruben","Und woher weiß ich das wohl?"],ask:[no("Du hast die Tafel oft gelesen.","Ruben","Davon steht nichts auf der Tafel."),no("Jemand hat es dir erzählt.","Ruben","Wer denn? Es war niemand mehr da."),{say:"Du bist Veit.",id:"ok",reply:[["","Er sieht auf seine Hand. Dann nickt er der Hand zu, nicht dir."],["Veit","Am Morgen kam keiner, um mich zu suchen. Sie hatten genug zu zählen. Da bin ich gegangen."],["Veit","Einer lief davon. Es stimmt ja. Nur die Nacht stimmt nicht."],["Du","Und das volle Glas?"],["Veit","Das war meins. Gegen die Angst. Ich habe es aufgehoben. Für jemanden, der sie nötiger hat."]]}]},
   {line:["Veit","Was machen wir jetzt mit der Tafel?"],ask:[{say:"Wir ändern den letzten Satz.",id:"tell",reply:[["Veit","Dann nimm einen kleinen Meißel. Ich mag keine großen Worte."]]},{say:"Das bleibt unter uns.",id:"keep",reply:[["Veit","Gut. Auf einer Tafel steht man nur herum. Hier könnte ich etwas umrühren."]]}]}]
  :[["Noor","Du hast es also ausgerechnet."],["Du","Sechs Stunden. Ein Tropfen Wachs. Du wirst vor meiner Tür leise."],
   {line:["Noor","Dann weißt du ja auch, warum."],ask:[no("Du willst mich erschrecken.","Noor","Mit einer Kerze? Ich erschrecke Leute mit der Uhrzeit."),no("Du hast sie jedes Mal vergessen.","Noor","Ich vergesse nichts. Das ist ja das Problem mit den Nächten."),{say:"Du hast Angst im Dunkeln.",id:"ok",reply:[["","Noor stellt die Laterne ab. Zum ersten Mal, seit du sie kennst."],["Noor","Neun Straßen gehen gut. Die zehnte ist deine. Dahinter fängt der Wald an."],["Noor","Wenn dort eine Kerze steht, sehe ich beim Rückweg, dass jemand da war. Auch wenn ich es selbst war."]]}]},
   {line:["Noor","Lachst du jetzt?"],ask:[{say:"Ich stelle dir jeden Abend ein Licht hinaus.",id:"light",reply:[["Noor","…"],["Noor","Dann ist es kein Trick mehr. Dann ist wirklich jemand da."]]},{say:"Heute Nacht gehe ich die zehnte Straße mit.",id:"walk",reply:[["Noor","Gut. Du trägst die Laterne. Ich trage die Uhrzeit."]]}]}];
  scene(q.title,lines,"solve",{answer:x=>{if(x!=="ok"&&x!=="no")picked=x},done:()=>{if(!picked)return;const w=Case.finish(shop,picked);if(!w)return;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.rp;shop.rep+=w.rep;
   Folk.keep({tell:"plaque",keep:"fourth",light:"doorlight",walk:"hours"}[picked]);rewardNotice(q.title+" · gelöst · "+rewardText(w));celebrate("milestone",q.title,rewardText(w));
   Talk.say(id==="glaeser"?"Veit":"Noor",Characters.face(id==="glaeser"?"Veit":"Noor"),{tell:"Ich komme abends auf den Dorfplatz. Mal sehen, ob mich jemand erkennt.",keep:"Wo ist der Löffel? … Ach. Immer noch derselbe Haken.",light:"Zehn Straßen, zehn Lichter. Das ist zum ersten Mal eine runde Zahl.",walk:"Um Mitternacht. Zieh feste Schuhe an."}[picked],{list:[{tell:"▤ Neue Inschrift: Dorfaufträge bringen +1 Ruf",keep:"♢ Das vierte Glas: Der erste Kessel des Tages braucht nur halb so lang",light:"☼ Ein Licht vor deiner Tür: Morgens kommt der erste Kunde früher",walk:"♪ Noor ruft deinen Laden aus: jeden Morgen +1 Ruf"}[picked]],hold:true,actions:[{id:"close",label:"Bis bald"}]});refresh()}});
  return true;
 }
 function visit(){
  const id=Case.visited(shop);if(!id)return false;const choice=st().done[id],list=[Folk.scroll()];
  if(id==="glaeser")say("Veit",choice==="tell"?"Juna war da. Sie ist immer noch schneller als ich. Wir standen vor der Tafel und haben nichts gesagt. Ziemlich lange. Sie hat das hier zwanzig Winter für mich aufgehoben.":"Ich habe umgerührt, während du auf dem Markt warst. Links herum. Frag nicht, wieso. Das hier steckte noch in meiner alten Schürze.",{list,hold:true,actions:[{id:"close",label:"Danke, Veit"}]});
  else say("Noor",choice==="light"?"Gestern war dein Licht schon da, bevor ich kam. Ich bin stehen geblieben und habe die Stunde richtig laut gerufen. Der Hund vom Schmied ist jetzt mein Feind. Das hier lag am Ende der zehnten Straße.":"Seit wir zusammen gegangen sind, hat die zehnte Straße ein Ende. Vorher war sie nur dunkel. Das hier lag dort, wo wir umgedreht haben.",{list,hold:true,actions:[{id:"close",label:"Danke, Noor"}]});
  refresh();return true;
 }
 // ---------- Welt ----------
 function actors(w,dt){
  const name=inShop()?hostName():"";
  if(!name){if(!host)return [];w.walkNpc(host,DOOR,dt);if(dist(host,DOOR)<9){host=null;return []}return [host]}
  if(!host)host={...DOOR,dir:"north",moving:true,color:"#4b5563",name,guest:true,path:[]};
  host.name=name==="Ruben"&&Case.visiting(shop)?"Veit":name;w.walkNpc(host,HOST,dt);return [host];
 }
 // Wer im Dorf lebt, sitzt abends auf dem Platz.
 const villagers=()=>st().done.glaeser==="tell"&&!Case.visiting(shop)&&!st().visit?[{x:640,y:520,dir:"south",moving:false,name:"Veit",color:"#4b5563"}]:[];
 function spots(){
  if(!world||!enabled())return [];const out=[],c=st();
  const add=(k,x,y,w,h,label,run)=>{if(Case.open(shop,k))out.push({id:"case-"+k,x,y,w,h,label,run:run||SCENES[k]})};
  if(inShop()){add("diele",262,772,130,70,"Lose Diele anheben");if(host&&current()&&dist(host,HOST)<9)out.push({id:"case-host",x:host.x,y:host.y,w:92,h:124,label:host.name+" ansprechen",run:speak})}
  else if(inYard()){add("brief",1330,565,96,70,"Brief von J. lesen");add("stummel",868,418,90,80,"Kerzenstummel ansehen")}
  else if(world.inVillage){out.push({id:"case-plaque",x:560,y:452,w:104,h:120,label:"Gedenktafel lesen",run:plaque})}
  else if(area()==="mist"&&!Night.active(shop))add("laterne",1150,650,100,80,"Scheibe im Moos ansehen");
  return out;
 }
 // ---------- Zeichnen ----------
 const glint=(c,x,y,t)=>{const f=.55+.45*Math.sin(t/420);c.save();c.globalAlpha=f;c.fillStyle="#ffe7a8";c.translate(x,y);for(const a of [0,Math.PI/2]){c.rotate(a);c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(1.5,-1.5,3,0);c.quadraticCurveTo(1.5,1.5,0,11);c.quadraticCurveTo(-1.5,1.5,-3,0);c.quadraticCurveTo(-1.5,-1.5,0,-11);c.fill()}c.restore()};
 const shadow=(c,x,y,rx,ry)=>{c.fillStyle="#0007";c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 function floor(c,t){
  const c_=st(),open=c_.open==="glaeser",seen=open&&Case.has(shop,"diele")||!!c_.done.glaeser;if(!open&&!c_.done.glaeser)return;
  const x=205,y=742;c.save();
  if(!seen){c.fillStyle="#1a0f0a";c.fillRect(x,y,114,24);c.fillStyle="#6d3f28";c.save();c.translate(x,y+22);c.rotate(-.05);c.fillRect(0,-21,114,20);c.strokeStyle="#8f5a3a";c.lineWidth=2;c.strokeRect(1,-20,112,18);c.restore();glint(c,x+96,y-4,t)}
  else if(open){c.fillStyle="#0005";c.beginPath();c.ellipse(x+57,y+20,72,15,0,0,7);c.fill();c.fillStyle="#b9a888";c.beginPath();c.moveTo(x-8,y+6);c.quadraticCurveTo(x+50,y-4,x+118,y+4);c.lineTo(x+126,y+25);c.quadraticCurveTo(x+60,y+33,x-14,y+27);c.closePath();c.fill();c.strokeStyle="#8b7a5c";c.lineWidth=2;c.stroke();const g=[["#b5452f",.4],["#e9e4d4",.35],["#6fa8d6",.35],["#9fd4a0",.95]];g.forEach(([col,f],i)=>{const gx=x+17+i*27;c.fillStyle="#cfe3e855";c.fillRect(gx-7,y-10,14,26);c.fillStyle=col;c.fillRect(gx-6,y+15-24*f,12,24*f);c.strokeStyle="#e8f4f5aa";c.lineWidth=1.5;c.strokeRect(gx-7,y-10,14,26)})}
  c.restore();
 }
 function outside(c,t){
  if(inYard()){
   if(Case.open(shop,"brief")){const y=548+Math.sin(t/500)*2;c.save();c.translate(1330,y);c.rotate(-.12);c.fillStyle="#efe0bb";c.fillRect(-25,-16,50,32);c.strokeStyle="#8d6b3f";c.lineWidth=2;c.strokeRect(-25,-16,50,32);c.beginPath();c.moveTo(-25,-16);c.lineTo(0,4);c.lineTo(25,-16);c.stroke();c.fillStyle="#9c3a2e";c.beginPath();c.arc(0,3,5,0,7);c.fill();c.restore();glint(c,1356,y-20,t)}
   const lit=Folk.has("doorlight"),stub=st().open==="kerze"||offered()==="kerze";
   if(lit||stub){const x=868,y=412;shadow(c,x,y,15,5);c.fillStyle="#efe3c4";c.fillRect(x-6,y-(lit?26:9),12,lit?26:9);c.beginPath();c.ellipse(x,y,12,4,0,0,7);c.fill();
    if(lit){const f=Math.sin(t/140)*2,g=c.createRadialGradient(x,y-34,2,x,y-34,74);g.addColorStop(0,"#ffd98a99");g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-74,y-108,148,148);c.fillStyle="#ffcf6b";c.beginPath();c.ellipse(x+f*.3,y-33,4,8+f*.6,0,0,7);c.fill()}else if(Case.open(shop,"stummel"))glint(c,x+16,y-18,t)}
  }else if(world.inVillage){
   const x=560,y=448,told=st().done.glaeser==="tell";shadow(c,x,y-2,52,13);const g=c.createLinearGradient(x-44,0,x+44,0);g.addColorStop(0,"#8a8674");g.addColorStop(.55,"#726e60");g.addColorStop(1,"#4c493f");c.fillStyle=g;c.beginPath();c.moveTo(x-44,y);c.lineTo(x-41,y-74);c.quadraticCurveTo(x-34,y-108,x,y-110);c.quadraticCurveTo(x+36,y-107,x+41,y-72);c.lineTo(x+45,y);c.closePath();c.fill();c.strokeStyle="#35322a";c.lineWidth=3;c.stroke();
   c.strokeStyle="#2f2c25b0";c.lineWidth=2.5;for(let i=0;i<5;i++){const w=[24,30,28,30,20][i];c.beginPath();c.moveTo(x-w,y-86+i*15);c.lineTo(x+w,y-86+i*15);if(i===4&&told)c.strokeStyle="#e5cd8a";c.stroke()}
   if(!told){c.fillStyle="#5d594c";c.fillRect(x-22,y-33,44,11)}c.fillStyle="#5d7a3d99";for(const [a,b,r] of [[-34,-8,11],[-20,-3,9],[33,-6,9],[-38,-40,6]]){c.beginPath();c.ellipse(x+a,y+b,r,r*.6,0,0,7);c.fill()}
   if(Case.open(shop,"tafel"))glint(c,x+38,y-104,t);
  }
 }
 function forest(c,t,areaId){
  if(areaId!=="mist"||st().open!=="glaeser"||Night.active(shop)||Case.has(shop,"laterne"))return;const x=1150,y=632;
  shadow(c,x,y+8,30,8);c.save();c.translate(x,y);c.rotate(.22);const g=c.createLinearGradient(-20,-34,20,8);g.addColorStop(0,"#3d3a36");g.addColorStop(1,"#171513");c.fillStyle=g;c.fillRect(-21,-34,42,40);c.strokeStyle="#a88950";c.lineWidth=4;c.strokeRect(-21,-34,42,40);c.strokeStyle="#cfc4a4aa";c.lineWidth=1.4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-14,-26+i*8);c.lineTo(12-(i%2)*6,-27+i*8);c.stroke()}c.restore();c.fillStyle="#5b7a3f";c.beginPath();c.ellipse(x,y+9,32,7,0,0,7);c.fill();glint(c,x+26,y-32,t);
 }
 // Wer etwas weiß, hebt sich kurz ab.
 function marker(c,p,t){if(!p||!mayTalk(p.name))return;const x=p.x+36,y=p.y-74+Math.sin(t/380)*3;c.save();c.fillStyle="#f3d58a";c.strokeStyle="#2a1b10";c.lineWidth=3;c.beginPath();c.arc(x,y,13,0,7);c.fill();c.stroke();c.fillStyle="#2a1b10";c.font="bold 20px AlchText,sans-serif";c.textAlign="center";c.fillText("?",x,y+7);c.restore()}
 // ---------- Akte ----------
 let message="";
 function boardHTML(){
  const q=Case.active(shop),c=st();if(!q)return historyHTML()||'<div class="empty">Gerade gibt es keine offene Frage.</div>';
  const list=Object.entries(q.clues),open=Case.board(shop);
  const rowsHTML=q.rows.map(([r,name])=>{const lock=c.locked.includes(r),label=r==="veit"&&Case.has(shop,"brief")?"Veit":name;return '<tr class="'+(lock?"locked":"")+'"><th scope="row">'+(lock?"✓ ":"")+label+'</th>'+q.cols.map(col=>{const v=c.rows[r]?.[col.id]||"";return '<td>'+(lock?col.options.find(o=>o[0]===v)[1]:'<select data-case="'+r+":"+col.id+'" aria-label="'+label+' · '+col.label+'"><option value="">—</option>'+col.options.map(([id,t])=>'<option value="'+id+'"'+(v===id?" selected":"")+'>'+t+'</option>').join("")+'</select>')+'</td>'}).join("")+'</tr>'}).join("");
  return '<div class="campaign-hero"><span class="eyebrow">SPURENSUCHE</span><h3>'+q.title+'</h3><p>'+q.question+'</p></div>'
   +(open?'<table class="case-board"><thead><tr><th>Name</th>'+q.cols.map(x=>'<th>'+x.label+'</th>').join("")+'</tr></thead><tbody>'+rowsHTML+'</tbody></table>'
    +(Case.solved(shop)?'<p class="story-clue" role="status">'+(Case.ready(shop)?"Alles passt. "+q.person+" wartet im Laden auf deine Antwort.":"Die Tafel stimmt. Eine Frage ist noch offen.")+'</p>'+(Case.ready(shop)?'<button type="button" class="btn block" data-talk="case-go">Zu '+q.person+'</button>':""):'<p class="caption" role="status">'+(message||"Die Tinte trocknet erst, wenn zwei Zeilen zugleich stimmen. Ausprobieren kostet nichts.")+'</p>')
    :'<p class="caption">Finde mindestens zwei Spuren. Dann kannst du anfangen zuzuordnen.</p>')
   +'<h3>Spuren · '+c.clues.length+'/'+list.length+'</h3>'+list.map(([k,x])=>Case.has(shop,k)?'<article class="case-clue"><strong>'+x.name+'</strong><small>'+x.where+'</small><p>'+x.note+'</p></article>':'<article class="case-clue missing"><strong>◇ Noch nicht gefunden</strong></article>').join("")
   +'<button type="button" class="btn block secondary" data-talk="case-hint">Ich brauche eine Andeutung</button><p class="case-hint" role="status">'+hintText+'</p>';
 }
 let hintText="";
 function historyHTML(){const c=st();return Object.entries(c.done).map(([id,x])=>row(CASES[id].icon,CASES[id].title,{tell:"Auf der Tafel stehen jetzt vier Namen.",keep:"Nur du weißt, wer Ruben ist.",light:"Vor deiner Tür brennt jeden Abend ein Licht.",walk:"Du bist die zehnte Straße mitgegangen."}[x])).join("")}
 function card(){
  const q=Case.active(shop),id=offered();if(q)return '<article class="story-card"><span class="eyebrow">SPURENSUCHE</span><h3>'+q.title+'</h3><p>'+q.question+'</p><p class="caption">'+st().clues.length+'/'+Object.keys(q.clues).length+' Spuren gefunden</p>'+uiButton("case","Akte öffnen",false,"block secondary")+'</article>';
  return id?'<article class="story-card"><span class="eyebrow">SPURENSUCHE</span><h3>'+CASES[id].person+' ist im Laden</h3><p>Jemand hat eine Frage und möchte sie nur dir stellen.</p></article>':"";
 }
 function change_(r,col,value){
  const x=Case.set(shop,r,col,value);if(x===null)return false;
  message={locked:"Zwei Zeilen stimmen. Die Tinte trocknet.",solved:"",open:"Noch passt nicht alles zusammen. Lies die Spuren noch einmal.",set:""}[x]||"";
  if(x==="locked"||x==="solved"){window.alchemistPlayEffect?.("solve");toast(x==="solved"?"Alle Zeilen stimmen.":message)}
  hintText="";document.activeElement?.blur?.();save();renderDrawer(true);updateHUD();return true;
 }
 // Ziel für den Wegweiser, ohne zu verraten, was es dort zu sehen gibt.
 function goal(){
  const id=current();if(!id)return null;const q=CASES[id];
  if(Case.visiting(shop))return {title:(id==="glaeser"?"Veit":"Noor")+" schaut vorbei",detail:"Besuch im Laden.",action:"casehost"};
  if(!st().open)return {title:q.person+" hat eine Frage",detail:"Sprich im Laden mit "+q.person+".",action:"casehost"};
  if(Case.ready(shop))return {title:"Antworte "+q.person,detail:"Alle Zeilen stimmen.",action:"casehost"};
  const left=Case.missing(shop).length;
  return {title:q.title,detail:left?"Noch "+quantityLabel(left,"Spur","Spuren")+" offen. Orte und Menschen wissen mehr.":"Ordne die Spuren in der Akte.",action:"case"};
 }
 // „Zu Ruben“ führt bis vor die Person, auch wenn der Weg durch das Dorf geht.
 let heading=0,headed=0;
 function toHost(){heading=0;if(inShop())return MissionUI.touch("case-host");if(!world.goto("counter"))return false;heading=Date.now()+30000;return true}
 function act(id){
  if(id.startsWith("note-")){Talk.close();found(id.slice(5));return}
  if(id==="hand"){Talk.close();SCENES.hand();return}
  if(id==="board"){Talk.close();openDrawer("case");return}
  if(id==="go"){closeDrawer();toHost();return}
  if(id==="hint"){hintText=Case.hint(shop);save();if(drawer==="case")renderDrawer(true);else say(hostName(),hintText,{hold:true,actions:[{id:"close",label:"Danke"}]})}
 }
 function refresh(){if(world&&!sceneOpen())world.camera();updateHUD();save();if(drawer==="case")renderDrawer(true)}
 function watch(){
  if(heading&&Date.now()>heading)heading=0;
  if(heading&&world&&inShop()&&host&&!sceneOpen()&&!Ways.moving&&!world.player.moving&&!(drawer&&drawer!=="counter")){if(heading<Date.now()+1)heading=0;else if(drawer==="counter"||Date.now()-headed>900){headed=Date.now();if(world.near()&&dist(world.player,HOST)<150)heading=0;MissionUI.touch("case-host")}}
  if(!world||!inShop()||!host||drawer||Talk.current||sceneOpen()||storyPause()||dist(host,HOST)>9)return;
  const key=(Case.visiting(shop)?"v":"m")+current();if(st().open||said===key)return;said=key;
  say(host.name,Case.visiting(shop)?"Hast du kurz Zeit?":current()==="glaeser"?"Der Boden ist neu. … Nein. Nur leiser.":"Psst. Hast du heute Morgen vor deine Tür gesehen?",{actions:[{id:"case-talk",label:"Zuhören"}]});
 }
 // Testmodus: Fall sofort beginnen.
 function test(id){if(!TEST_MODE||!CASES[id])return false;s.onboarding.step=INTRO_COUNT;if(!shop.story.done.includes("lantern"))shop.story.done.push("lantern");shop.story.active=null;shop.night.active=null;shop.day=Math.max(CASES[id].day,shop.day);const f=Case.fresh();if(id==="kerze"){f.done.glaeser="tell";Folk.person("noor").step=Math.max(3,Folk.person("noor").step)}shop.cases=f;Case.start(shop,id);host=null;said="";closeDrawer();if(world.childScene()||world.inCourtyard)world.goto("return");updateHUD();save();return true}
 if(typeof document!=="undefined")document.addEventListener?.("change",e=>{const k=e.target?.dataset?.case;if(!k||drawer!=="case"||!checkSaveAuthority())return;const [r,col]=k.split(":");change_(r,col,e.target.value)});
 return {actors,villagers,spots,floor,outside,forest,marker,talk,mayTalk,speak,meet,solve,visit,plaque,boardHTML,historyHTML,card,goal,act:id=>id==="talk"?(Talk.close(),MissionUI.touch("case-host")):act(id),watch,test,toHost,offered,current,change:change_,get host(){return host}};
})();


// ----- compass.js -----
"use strict";
// Wegweiser: Was lohnt sich als Nächstes, und was fehlt noch? Er nennt Ziele, nie Lösungen.
const Compass=(()=>{
 const need=(label,ok,go="")=>({label,ok:!!ok,go});
 const amount=(have,want,word)=>need(word==="Ruf"?"Ruf "+n(Math.min(have,want))+"/"+n(want):have>=want?n(want)+" "+word:"Noch "+n(want-have)+" "+word,have>=want);
 // Voraussetzungen gesperrter Orte und Ausbauten, immer vollständig und in fester Reihenfolge.
 function needs(id){
  if(id==="greenhouse")return gardenState().built?[]:[amount(shop.rep,1,"Ruf"),amount(s.gold,150,"Gold")];
  if(id==="bed"){const g=gardenState();return !g.built||g.beds>=4?[]:[amount(shop.rep,g.beds===2?8:14,"Ruf"),amount(s.gold,g.beds===2?140:260,"Gold")]}
  if(id==="annex"){const b=Village.nextAnnex(shop);return b?[amount(shop.rep,b.rep,"Ruf"),amount(s.gold,b.gold,"Gold"),amount(s.rp,b.rp,"Forschung"),need(shop.evening?"Feierabend":"Feierabend abwarten",shop.evening)]:[]}
  if(id==="refinery"){const u=STORE_UP.find(x=>x.id==="refinery");return sl("refinery")?[]:[amount(shop.rep,u.rep,"Ruf"),amount(s.gold,shopCost(u).gold,"Gold"),amount(s.rp,shopCost(u).rp,"Forschung")]}
  if(id==="forest")return storyEnabled()?[]:[need("Einführung abgeschlossen",!introActive()),need("Tag "+Math.min(shop.day,Story.quests[0].day)+"/"+Story.quests[0].day,shop.day>=Story.quests[0].day)];
  return [];
 }
 function html(list,title="Dafür brauchst du",done="Alles beisammen"){
  if(!list.length)return "";const open=list.filter(x=>!x.ok).length;
  return '<div class="needs" role="group" aria-label="'+title+'"><strong>'+(open?title:done)+'</strong><ul>'+list.map(x=>'<li class="'+(x.ok?"ok":"")+'"><b aria-hidden="true">'+(x.ok?"✓":"○")+'</b> '+x.label+'</li>').join("")+'</ul></div>';
 }
 const short=list=>list.filter(x=>!x.ok).map(x=>x.label).join(" · ");
 // Warum ein Ort noch zu ist. Leerer Text heißt: Der Weg ist frei.
 function why(id){
  if(TRAINING_MODE)return "";
  if(id==="forest"||childForStation(id)===CHILD_MAPS.forest){
   if(!storyEnabled())return "Der Wald öffnet sich später: "+short(needs("forest"))+".";
   const a=FOREST_PORTALS[id]?.to||forestAreaOf(id);if(a&&!Expedition.allowed(shop,a)){
    if(Mission.active(shop))return Faehre.active(shop)?"Jetzt nicht. Sven wartet am Stillen See.":"Jetzt nicht. Ilvi schläft noch.";const q=Story.byId(Expedition.areas[a].chapter);
    return q?Expedition.areas[a].name+": Der Weg öffnet sich mit der Geschichte „"+q.title+"“.":Expedition.areas[a].name+": Dieser Weg ist noch nicht zu sehen."}
   if(Night.stations[id]&&!Night.visible(shop,id))return "Dort ist gerade nichts zu finden."}
  if(id==="visitor"&&!world.visitorAvailable)return "Im Hof wartet gerade niemand.";
  return "";
 }
 const step=(icon,title,detail,action,button,list=[])=>({icon,title,detail,action,button,needs:list});
 // Alle offenen Fäden, das Dringendste zuerst.
 function steps(){
  if(TRAINING_MODE||introActive()||!world)return [];const out=[],add=(...a)=>out.push(step(...a));
  if(Faehre.active(shop))return [FaehreUI.goal()];
  if(Mission.active(shop)){add("♢",Mission.searching(shop)?MissionUI.goal():{home:"Braue „Heimweg“ für Ilvi",brewing:"„Heimweg“ zieht im Kessel",ready:"Bring Ilvi das Elixier"}[Mission.stage(shop)]||"Hilf Ilvi","Der Laden wartet, bis sie aufwacht.",Mission.searching(shop)?"go:forest":Mission.stage(shop)==="ready"?"go:counter":"go:brew","Hingehen");return out}
  const night=Night.active(shop);
  if(night){const a=Night.state(shop).active,all=Object.keys(night.evidence).length,ready=Night.ready(shop);add("☾",night.title,ready?"Alles gefunden. Jetzt braucht es eine Entscheidung.":Night.allFound(shop)?"Alle Funde sind beisammen. Bringt sie in Ordnung.":a.found.length+"/"+all+" Funde. Folge den Leuchtkäfern.","forestJournal","Fundjournal")}
  if(shop.evening&&Lights.open())add("☼","Lichterabend im Dorf",bagCount()?"Am Stand auf dem Dorfplatz warten Gäste.":"Pack Elixiere in den Rucksack und geh zum Dorfplatz.",bagCount()?"golights":"go:shelf",bagCount()?"Zum Fest":"Zur Auslage");
  const queue=shop.evening?[]:shop.queue,ready=queue.find(q=>arrived(q.uid)&&!q.wish&&canServe(q)),wish=queue.find(q=>arrived(q.uid)&&q.wish);
  if(ready)add(ITEMS[ready.item].icon,ready.name+" bedienen","Die Ware ist bereit.","servego:"+ready.uid,"Bedienen");
  for(const k of ["brew","refine"]){const d=shop.devices[k];if(d&&Date.now()>=d.end)add("⚗",k==="brew"?"Kessel ist fertig":"Veredelung ist fertig","Hole das Ergebnis ab.","pickup:"+k,"Abholen")}
  if(wish)add("❋",wish.name+" zuhören","Jemand beschreibt, was fehlt. Du entscheidest, was hilft.","customer:"+wish.uid,"Zuhören");
  const q=Story.active(shop);
  if(q){const a=Story.state(shop).active,raw=q.qty-s.materials[q.raw];
   if(a.stage==="gather"){const site=Expedition.required(shop)?Expedition.active(shop):null;add("❧",q.title,site?"Etwas im Wald ist noch ungelöst: "+Expedition.areas[site.area].name+".":!Story.gathered(shop)?"Im Wald fehlen noch Zutaten für "+q.person+".":raw>0?"Es fehlen noch "+raw+" "+M[q.raw].name+".":"Alles beisammen. Braue am Kessel.",site||!Story.gathered(shop)?"story":raw>0?(isPlant(q.raw)?"go:plot0":"go:market"):"go:brew",site||!Story.gathered(shop)?"Auftrag ansehen":"Hingehen")}
   else if(a.stage==="ready")add("❧",q.title,Story.nextRitual(shop)?"Das Elixier ist fertig. Bring es zur Lichtung.":q.person+" möchte hören, was geschehen ist.","story","Auftrag ansehen")}
  const c=CaseUI.goal();if(c)add("♢",c.title,c.detail,c.action,c.action==="case"?"Akte öffnen":"Hingehen");
  if(MissionUI.waiting())add("♢","Dorian braucht dich","Er wartet im Laden. Es geht um Ilvi.","go:counter","Hingehen");
  const v=currentVisitor();if(v&&!(night&&v.name.startsWith("Mira")))add("✦",v.name+" wartet im Hof","Besuch bringt Neuigkeiten und Rezepte.","go:visitor","Zum Besucher");
  if(shop.evening){add("☾","Den nächsten Tag planen","Wähle im Tagesbuch einen Schwerpunkt.","daybook","Tagesbuch")}
  const lack=queue.find(q=>!q.wish&&!canServe(q));
  if(lack&&!shop.devices.brew&&template(lack.item))add(ITEMS[lack.item].icon,ITEMS[lack.item].name+" für "+lack.name,Math.min(lack.qty,avail(lack.item))+"/"+lack.qty+" bereit.","prepare:"+lack.item,"Zum Kessel");
  const so=!q&&storyEnabled()?storyOffer():null;if(so)add("❧","Ein Brief von "+so.person,so.title,"story","Brief lesen");
  const no=!night&&nightEnabled()?Night.offer(shop,nightAll()):null;if(no)add("☾",no.person+" schreibt dir","Eine Nachricht aus der Nacht.","story","Lesen");
  if(gardenState().built&&gardenState().plots.some(p=>p&&p.end<=Date.now()))add("🌱","Reife Beete","Im Gewächshaus wartet eine Ernte.","go:plot"+gardenState().plots.findIndex(p=>p&&p.end<=Date.now()),"Ernten");
  const order=Campaign.orders(s.campaign)[0];
  const big=[];
  if(!gardenState().built)big.push(step("🌱","Gewächshaus bauen",needs("greenhouse").every(x=>x.ok)?"Alles beisammen.":"Es fehlt noch etwas.","go:greenhouse","Ansehen",needs("greenhouse")));
  if(!sl("refinery")&&(gardenState().built||shop.rep>=3))big.push(step("⚱","Veredelungswerkstatt",needs("refinery").every(x=>x.ok)?"Alles beisammen.":"Es fehlt noch etwas.","go:research","Zum Skilltree",needs("refinery")));
  else if(!villageState().annex&&shop.rep>=5)big.push(step("▣","Lagerhaus errichten",needs("annex").every(x=>x.ok)?"Alles beisammen.":"Es fehlt noch etwas.","go:builder","Zum Baumeister",needs("annex")));
  // Was sofort geht, steht vor dem, wofür noch gespart wird.
  big.sort((a,b)=>b.needs.every(x=>x.ok)-a.needs.every(x=>x.ok));out.push(...big.filter(x=>x.needs.every(z=>z.ok)));
  if(order)add("✉","Fernauftrag",order.title,"contracts","Ansehen");
  out.push(...big.filter(x=>!x.needs.every(z=>z.ok)));
  const g=goalInfo();if(!shop.evening&&!shop.dayRewarded&&g&&!g.failed)add("☀","Tagesziel: "+g.label,n(Math.min(g.progress,g.target))+"/"+n(g.target)+" geschafft.","daybook","Tagesbuch");
  const nextUp=researchEntries().ready[0];if(nextUp)add(nextUp.u.icon,nextUp.u.name,"Diese Verbesserung kannst du dir jetzt leisten.","go:research","Zum Skilltree");
  for(const g of Extend.allGoals())out[g.first?"unshift":"push"](step(g.icon,g.title,g.detail,g.action,g.button,g.needs||[]));
  if(!out.length)add("⚗","Vorrat brauen","Es ist ruhig. Ein voller Rucksack hilft dem nächsten Kunden.","go:brew","Zum Kessel");
  return out;
 }
 const next=()=>steps()[0]||null;
 function goalsHTML(){
  const list=steps();if(!list.length)return '<div class="empty">Folge zuerst der Einführung.</div>';
  const card=(x,i)=>'<article class="goal-card'+(i?"":" goal-main")+'"><span class="symbol">'+x.icon+'</span><div><strong>'+x.title+'</strong><small>'+x.detail+'</small>'+html(x.needs,"Es fehlt noch")+'</div>'+uiButton(x.action,x.button,false,i?"small secondary":"small")+'</article>';
  return '<p>Du entscheidest, was zuerst kommt.</p>'+card(list[0],0)+(list.length>1?'<h3>Auch möglich</h3>'+list.slice(1,6).map((x,i)=>card(x,i+1)).join(""):"")+(!TRAINING_MODE&&shop.day>=3?uiButton("people","♟ Menschen, die du kennst",false,"block secondary"):"")+(shop.day>=7&&!Lights.today()?'<p class="caption">Nächster Lichterabend im Dorf: Tag '+Lights.nextDay()+'</p>':"");
 }
 let key="";
 function refresh(){
  const b=$("earlyGoal");if(!b)return;const alert=$("visitorAlert")?.hidden===false,g=Mission.active(shop)?null:steps().find(x=>!(alert&&x.action==="go:visitor"))||null;
  b.hidden=!g||!!drawer||sceneOpen();if(!g)return;
  const k=g.icon+g.title+g.detail;if(k!==key){key=k;b.innerHTML='<i aria-hidden="true">'+g.icon+'</i><span><b>'+g.title+'</b><small>'+g.detail+'</small></span>'}
  b.dataset.ui="goals";b.setAttribute("aria-label","Nächstes Ziel: "+g.title+". "+g.detail+" Alle Ziele ansehen");
 }
 return {needs,html,short,why,steps,next,goalsHTML,refresh};
})();
// Wer dir begegnet ist, was du weißt und wie es weitergeht.
const People=(()=>{
 const ROLE={dorian:"Kutscher",yara:"Bäckerin",tarek:"Bote",noor:"Nachtwache",celia:"Briefschreiberin"};
 const NOTES={
  dorian:["Zählt alles zweimal.","Hat eine Tochter: Ilvi.","Ilvi schläft schlecht und hört ein Klingeln.","Seine Großmutter hat Rezepte gesammelt.","Er wollte wissen, was er Ilvi sagen soll.","Aus dem Wald ist etwas Gutes geworden."],
  yara:["Erklärt die Welt mit Teig.","Fragt andere, ob Salz fehlt.","Schmeckt seit dem Winter nichts mehr.","Beim Zwiebelbrot hat sie geweint.","Sie hat ihr Geheimnis mit dir geteilt.","Jeden Morgen steht ein Korb bei dir."],
  tarek:["Beendet fremde Sätze.","Hat angeblich seine Brille vergessen.","Sein Kopf ist voller Straßen.","Er kann nicht lesen.","Ihr habt drei Briefe zusammen gelesen.","Am Hafen kennt man jetzt deinen Namen."],
  noor:["Sagt immer: Alles ruhig.","Zählt neun Straßen. Deine wäre die zehnte.","Der Hals ist wund, das Herz ist schnell.","Ruft Mitternacht wieder ohne Krächzen.","Hat dich um Rat gefragt.","Hat jetzt keine Angst mehr vor der Angst."],
  celia:["Schreibt Liebesbriefe für andere.","Man verliebt sich in ihre Sätze. Nicht in sie.","Kämpfte mit einem leeren Blatt.","Nimmt vier Kupfer, wenn Tränen dabei sind.","Hat einen Brief ohne Auftrag geschrieben.","Schreibt die Anschläge für deinen Laden."]};
 const GIFTS={dorian:["bell","drawing"],yara:["bread"],tarek:["harbour","name"],noor:["stars","doorlight","hours"],celia:["notice"]};
 function hint(k){
  const p=PEOPLE[k],w=Folk.person(k),b=p.beats[w.step];
  if(!b)return "Eure Geschichte ist erzählt. Vorbeischauen lohnt sich trotzdem.";
  if(b.when&&!b.when())return k==="noor"?"Nachts steht etwas vor deiner Tür. Vielleicht hängt das zusammen.":"Hier braucht es noch etwas Zeit.";
  if(b.wish&&w.result==="wrong")return "Sucht noch etwas, das "+b.wish.join(" und ")+".";
  if(b.wish)return "Hat etwas auf dem Herzen. Halte verschiedene Elixiere bereit.";
  return w.next>shop.day?"Kommt frühestens an Tag "+w.next+" wieder.":"Kommt bald wieder in den Laden.";
 }
 function html(){
  const all=Object.keys(PEOPLE),met=all.filter(k=>Folk.person(k).step>0);
  return '<p>Wer öfter kommt, erzählt mehr. Nichts davon hat eine Frist.</p>'+met.map(k=>{const p=PEOPLE[k],w=Folk.person(k),total=p.beats.length,gifts=(GIFTS[k]||[]).filter(Folk.has).map(x=>KEEPSAKES[x]);
   return '<article class="person-card"><img src="'+Characters.src(p.name)+'" alt="" loading="lazy"><div><strong>'+p.name+'</strong><small>'+ROLE[k]+'</small><p class="bond" aria-label="Vertrauen '+w.step+' von '+total+'">'+Array.from({length:total},(_,i)=>'<i class="'+(i<w.step?"on":"")+'"></i>').join("")+'</p><ul>'+NOTES[k].slice(0,w.step).map(x=>'<li>'+x+'</li>').join("")+'</ul>'+(gifts.length?'<p class="caption">Von '+p.name+': '+gifts.join(" · ")+'</p>':"")+'<p class="story-clue">'+hint(k)+'</p></div></article>'}).join("")
   +(met.length<all.length?'<div class="empty">'+(met.length?"Noch "+quantityLabel(all.length-met.length,"Mensch","Menschen")+" mit einer Geschichte. Sie kommen, wenn der Laden bekannter wird.":"Noch kennst du niemanden näher. Bediene Kunden, dann bleiben manche zum Reden.")+'</div>':"")
   +(CaseUI.historyHTML()?'<h3>Gelöste Fragen</h3>'+CaseUI.historyHTML():"")+MissionUI.history();
 }
 return {html,hint,ROLE};
})();


// ----- teile/mission-faehre-bild.js -----
"use strict";
// Der Stille See: gezeichneter Schauplatz, Lichter, Linie über dem Wasser, Andenken im Laden. Nur Zeichnung.
const FaehreBild=(()=>{
 const W=1536,H=1024,HORIZON=236;
 const TINT={gold:"255,205,120",moss:"150,240,140",salt:"222,240,255",ember:"255,120,88"};
 const rnd=seed=>()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
 const make=(w,h)=>{const n=document.createElement("canvas");n.width=w;n.height=h;return n};
 const still=()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const pics={};
 const load=name=>{if(!pics[name]&&typeof Image!=="undefined"){pics[name]=new Image();pics[name].src="assets/"+name+".webp"}const im=pics[name];return im?.complete&&im.naturalWidth?im:null};
 const glow=(c,x,y,r,rgb,a)=>Puzzles.glow(c,x,y,r,rgb,a);

 // ---------- Grundbild: einmal malen, dann wiederverwenden ----------
 // Ferner Wald als Scherenschnitt: dicht stehende Nadelbäume, jeder ein wenig anders.
 function ridge(c,x0,x1,y,low,high,color,seed){
  const r=rnd(seed);c.fillStyle=color;
  for(let x=x0;x<x1;x+=7+r()*13){const h=low+(high-low)*r()*(.6+.4*Math.sin(x/170+seed)),w=h*(.2+r()*.1);c.beginPath();c.moveTo(x,y-h);for(let k=1;k<=5;k++){const f=k/5;c.lineTo(x+w*f*(.72+r()*.4),y-h*(1-f)+2);c.lineTo(x+w*f*.45,y-h*(1-f))}c.lineTo(x-w*.45,y);for(let k=5;k>=1;k--){const f=k/5;c.lineTo(x-w*f*(.72+r()*.4),y-h*(1-f)+2);c.lineTo(x-w*(f-.2)*.45,y-h*(1-f+.1))}c.closePath();c.fill()}
  c.fillRect(x0,y-low*.35,x1-x0,low*.35+2);
 }
 const shoreY=x=>648+(x<330?(330-x)*.42:0)-(x>1250?(x-1250)*.5:0)+Math.sin(x/61)*6+Math.sin(x/23)*3;
 const stars=(()=>{const r=rnd(77);return Array.from({length:120},()=>[r()*W,r()*165,.5+r()*1.3,r()*6])})();
 const MOON=[930,86];
 let base=null,key="";
 function paintBase(){
  const mist=load("forest-mist"),k=mist?"voll":"leer";if(base&&key===k)return base;
  if(typeof document.createElement!=="function")return null;const n=base||make(W,H),c=n.getContext?.("2d");if(!c)return null;base=n;key=k;
  c.globalCompositeOperation="source-over";c.globalAlpha=1;
  // Himmel, kurz nach Abend
  let g=c.createLinearGradient(0,0,0,HORIZON);g.addColorStop(0,"#0a1424");g.addColorStop(.45,"#17304a");g.addColorStop(.8,"#3b5f72");g.addColorStop(1,"#8b9a8c");c.fillStyle=g;c.fillRect(0,0,W,HORIZON+4);
  for(const [x,y,r] of stars){c.fillStyle="rgba(230,238,255,"+(.35+r*.3)+")";c.fillRect(x,y,r+.6,r+.6)}
  glow(c,...MOON,210,"206,222,232",.5);c.fillStyle="#eef0e2";c.beginPath();c.arc(...MOON,27,0,Math.PI*2);c.fill();c.fillStyle="#cfd6cc";for(const [x,y,r] of [[-9,-6,6],[7,5,8],[3,-12,4],[-7,11,4]]){c.beginPath();c.arc(MOON[0]+x,MOON[1]+y,r,0,Math.PI*2);c.fill()}
  for(const [x,y,w,a] of [[790,104,360,.34],[1060,62,300,.25],[330,70,420,.22],[1330,130,340,.3]]){c.save();c.translate(x,y);c.scale(1,.11);glow(c,0,0,w/2,"44,66,88",a*2);c.restore()}
  ridge(c,-20,W+20,HORIZON-14,26,74,"#3a5b69",5);haze(c,HORIZON-22,46,"150,176,178",.34);
  ridge(c,-20,W+20,HORIZON-4,22,86,"#1f3b47",11);haze(c,HORIZON-8,34,"140,170,176",.26);
  ridge(c,-20,W+20,HORIZON+2,10,50,"#10252e",23);
  // Wasser mit dem Spiegelbild des anderen Ufers
  g=c.createLinearGradient(0,HORIZON,0,760);g.addColorStop(0,"#5a7c86");g.addColorStop(.12,"#2f5363");g.addColorStop(.45,"#173443");g.addColorStop(1,"#0a1a23");c.fillStyle=g;c.fillRect(0,HORIZON,W,H-HORIZON);
  const copy=make(W,HORIZON),d=copy.getContext?.("2d");if(d?.drawImage){d.drawImage(n,0,0,W,HORIZON,0,0,W,HORIZON);for(let y=0;y<HORIZON;y+=3){const f=y/HORIZON;c.globalAlpha=.78*(1-f*.72);c.drawImage(copy,0,HORIZON-3-y,W,3,Math.sin(y*.55)*(1+f*5),HORIZON+y*1.32,W,4.2)}c.globalAlpha=1}
  const r=rnd(9);for(let i=0;i<240;i++){const y=HORIZON+8+Math.pow(r(),1.5)*430,f=(y-HORIZON)/430,x=r()*W,w=(18+r()*120)*(.35+f);c.fillStyle=r()<.55?"rgba(8,22,30,"+(.1+.14*f)+")":"rgba(170,205,212,"+(.05+.05*(1-f))+")";c.fillRect(x,y,w,1+f*2)}
  farPier(c);rocks(c,mist,762,486);isle(c);
  if(mist)shore(c,mist);else{c.fillStyle="#2c3a34";c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,shoreY(x));c.lineTo(W,H);c.fill()}
  waterline(c);pier(c);
  // Alles in Abendlicht tauchen, Ränder dunkler
  c.globalCompositeOperation="multiply";g=c.createRadialGradient(780,470,240,780,520,1000);g.addColorStop(0,"#ffffff");g.addColorStop(.6,"#b4c4cf");g.addColorStop(1,"#3d4c5c");c.fillStyle=g;c.fillRect(0,0,W,H);c.globalCompositeOperation="source-over";
  return n;
 }
 function haze(c,y,h,rgb,a){const g=c.createLinearGradient(0,y-h,0,y+h);g.addColorStop(0,"rgba("+rgb+",0)");g.addColorStop(.5,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(0,y-h,W,h*2)}
 // Ufer aus dem Waldbild, gespiegelt, mit weich ausgefranster Kante.
 function shore(c,mist){
  const land=make(W,H),d=land.getContext("2d"),r=rnd(31);d.save();d.translate(W,0);d.scale(-1,1);d.drawImage(mist,0,0,W,H);d.restore();
  const mask=make(W,H),m=mask.getContext("2d"),dab=(x,y,q)=>{const g=m.createRadialGradient(x,y,q*.3,x,y,q);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");m.fillStyle=g;m.fillRect(x-q,y-q,q*2,q*2)};
  m.fillStyle="#000";m.beginPath();m.moveTo(0,H);for(let x=0;x<=W;x+=8)m.lineTo(x,shoreY(x)+16+r()*5);m.lineTo(W,H);m.fill();
  for(let x=-10;x<W+20;x+=9)dab(x,shoreY(x)+18+r()*8,15+r()*12);
  // Der große Baum rechts bleibt stehen, der Rest des Waldbildes verschwindet im See.
  for(let y=-10;y<680;y+=14)dab(1545-Math.max(0,Math.sin(y/210))*18,y,y<120?190-y*.35:y>430?130:118+r()*12);
  d.globalCompositeOperation="destination-in";d.drawImage(mask,0,0);d.globalCompositeOperation="source-atop";d.fillStyle="rgba(20,44,66,.46)";d.fillRect(0,0,W,H);
  let g=d.createLinearGradient(0,620,0,H);g.addColorStop(0,"rgba(120,160,176,.2)");g.addColorStop(.3,"rgba(60,90,110,0)");g.addColorStop(1,"rgba(4,8,16,.5)");d.fillStyle=g;d.fillRect(0,0,W,H);
  c.drawImage(land,0,0);
  // Dunkler Wald am linken Rand
  ridge(c,-60,60,690,260,470,"#0b1a21",41);glow(c,0,560,200,"8,18,26",.7);
 }
 function waterline(c){c.lineCap="round";for(const [o,w,a] of [[10,5,.5],[3,2.5,.34],[-7,1.6,.2]]){c.strokeStyle=o===10?"rgba(8,18,24,"+a+")":"rgba(178,208,214,"+a+")";c.lineWidth=w;c.beginPath();for(let x=0;x<=1400;x+=10)x?c.lineTo(x,shoreY(x)+o+2):c.moveTo(x,shoreY(x)+o+2);c.stroke()}}
 function board(c,pts,color,edge="#0c0d0e"){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
 // Leifs Steg gegenüber: klein, aber da.
 function farPier(c){const x=507,y=262;c.fillStyle="#0c1a20";for(const o of [-26,-10,8,24])c.fillRect(x+o,y-4,4,20);c.fillStyle="#22363c";c.fillRect(x-34,y-8,68,7);c.fillStyle="#49626a";c.fillRect(x-34,y-9,68,2);c.fillStyle="#0c1a20";c.beginPath();c.moveTo(x-64,y-8);c.lineTo(x-64,y-28);c.lineTo(x-48,y-40);c.lineTo(x-32,y-28);c.lineTo(x-32,y-8);c.fill()}
 function rocks(c,mist,x,y){
  c.fillStyle="rgba(5,14,20,.55)";c.beginPath();c.ellipse(x,y+8,74,15,0,0,Math.PI*2);c.fill();
  const lump=(ox,oy,w,h,a)=>{const pts=[[-.5,0],[-.44,-.5],[-.2,-.92],[.08,-1],[.33,-.72],[.5,-.3],[.48,0]];c.save();c.translate(x+ox,y+oy);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]*w,p[1]*h):c.moveTo(p[0]*w,p[1]*h));c.closePath();c.fillStyle="#46565c";c.fill();c.clip();
   if(mist)c.drawImage(mist,345,850,140,90,-w/2,-h,w,h*1.02);c.fillStyle="rgba(24,52,72,"+a+")";c.fillRect(-w/2,-h,w,h);const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,"rgba(214,230,232,.35)");g.addColorStop(.35,"rgba(214,230,232,0)");g.addColorStop(1,"rgba(3,10,16,.72)");c.fillStyle=g;c.fillRect(-w/2,-h,w,h);c.restore()};
  lump(-34,4,62,44,.3);lump(30,6,56,34,.36);lump(0,10,70,66,.22);
  // Der Reiher
  c.strokeStyle="#0d1a20";c.lineWidth=2.5;c.beginPath();c.moveTo(-4+x,y-54);c.lineTo(x-4,y-72);c.moveTo(x+3,y-54);c.lineTo(x+2,y-72);c.stroke();c.fillStyle="#93a9ad";c.beginPath();c.ellipse(x+2,y-80,15,8,-.35,0,Math.PI*2);c.fill();c.strokeStyle="#a9bcbe";c.lineWidth=4;c.beginPath();c.moveTo(x+12,y-86);c.quadraticCurveTo(x+24,y-98,x+14,y-108);c.stroke();c.fillStyle="#c6d3d2";c.beginPath();c.arc(x+14,y-110,4.5,0,7);c.fill();c.strokeStyle="#c79a55";c.lineWidth=2.5;c.beginPath();c.moveTo(x+18,y-110);c.lineTo(x+32,y-107);c.stroke();
 }
 const WILLOW=[1119,385];
 function isle(c){const [x,y]=WILLOW;c.fillStyle="rgba(5,14,20,.5)";c.beginPath();c.ellipse(x,y+6,92,14,0,0,7);c.fill();const g=c.createLinearGradient(0,y-18,0,y+8);g.addColorStop(0,"#42564a");g.addColorStop(1,"#14242a");c.fillStyle=g;c.beginPath();c.ellipse(x,y-2,80,13,0,0,7);c.fill();
  c.strokeStyle="#15211f";c.lineCap="round";for(const [w,p] of [[17,[[0,0],[-7,-44],[5,-86]]],[9,[[3,-78],[24,-108],[44,-112]]],[9,[[0,-74],[-24,-106],[-48,-106]]],[6,[[2,-84],[2,-118],[10,-132]]]]){c.lineWidth=w;c.beginPath();c.moveTo(x+p[0][0],y+p[0][1]);c.quadraticCurveTo(x+p[1][0],y+p[1][1],x+p[2][0],y+p[2][1]);c.stroke()}
  for(const [ox,oy,r] of [[-44,-112,38],[-8,-132,42],[36,-118,40],[62,-98,26],[-66,-94,24]]){const q=c.createRadialGradient(x+ox-8,y+oy-12,4,x+ox,y+oy,r);q.addColorStop(0,"#4f6f62");q.addColorStop(.7,"#264239");q.addColorStop(1,"rgba(24,44,40,0)");c.fillStyle=q;c.beginPath();c.arc(x+ox,y+oy,r,0,7);c.fill()}}
 // Der Steg: Bretter in leichter Aufsicht.
 function pier(c){const x=1206,w=78,top=556,bot=700,r=rnd(3);c.fillStyle="rgba(4,12,18,.5)";c.fillRect(x-w/2+8,top+12,w+8,bot-top-26);c.fillStyle="#141311";for(const y of [top+4,top+62,top+118])for(const s of [-1,1])c.fillRect(x+s*(w/2-4)-6,y-8,12,40);
  for(let y=top;y<bot;y+=13){const t=.8+r()*.35,o=r()*6-3;c.fillStyle="rgb("+Math.round(96*t)+","+Math.round(82*t)+","+Math.round(66*t)+")";c.fillRect(x-w/2+o,y,w,11);c.fillStyle="#1b1612";c.fillRect(x-w/2+o,y+11,w,2);c.fillStyle="rgba(210,220,214,.16)";c.fillRect(x-w/2+o,y,w,2);for(const s of [-1,1]){c.fillStyle="#15110e";c.fillRect(x+s*(w/2-9)+o-1,y+4,3,3)}c.fillStyle="rgba(20,14,10,.35)";c.fillRect(x-w/2+o+10+r()*40,y+3+r()*4,14+r()*18,1)}
  for(const s of [-1,1]){c.fillStyle="#2a221b";c.fillRect(x+s*(w/2)-7,top-26,14,44);c.fillStyle="#6c5d4a";c.fillRect(x+s*(w/2)-7,top-26,4,44);c.fillStyle="#8c7a60";c.fillRect(x+s*(w/2)-8,top-29,16,5)}}

 // ---------- Lebendiges ----------
 const shop_=()=>shop,st=()=>Faehre.state(shop),rgb=()=>TINT[st().tint]||TINT.gold;
 const lampOn=()=>{const k=Faehre.step(shop);return Faehre.STEPS.indexOf(k)>=2};
 function shimmer(c,t){const f=still()?0:t;
  for(let i=0;i<46;i++){const y=HORIZON+10+i*i*.19+((i*37)%11),q=(y-HORIZON)/420,a=.5+.5*Math.sin(f/900+i*1.7);c.fillStyle="rgba(238,240,222,"+(.34*a*(1-q*.75))+")";const w=(10+((i*53)%34))*(.5+q*1.2);c.fillRect(MOON[0]-w/2+Math.sin(f/1300+i*2.1)*(4+q*26),y,w,1.5+q*2)}
  for(let i=0;i<26;i++){const y=HORIZON+30+((i*97)%360),x=((i*263+f/(60+i%5*14))%1500)+10,a=Math.max(0,Math.sin(f/1500+i*2.4));c.fillStyle="rgba(190,222,228,"+.16*a+")";c.fillRect(x,y,30+(i*17)%70,2)}
  // Ab und zu ein Ring, ohne dass etwas gefallen wäre.
  const p=(f%9000)/3200,i=Math.floor(f/9000);if(p<1&&!still()){const x=340+(i*337)%700,y=430+(i*151)%120;c.strokeStyle="rgba(205,228,232,"+.45*(1-p)+")";c.lineWidth=2;for(const o of [0,.28])if(p>o){c.beginPath();c.ellipse(x,y,(p-o)*90,(p-o)*24,0,0,7);c.stroke()}}
 }
 // Die Zweige der Weide. Daran hängen neunzehn kleine Fische.
 function willow(c,t){const [x,y]=WILLOW,f=still()?0:t;c.lineCap="round";for(let i=0;i<26;i++){const q=i/25*2-1,sx=x+q*78,sy=y-116+q*q*30+((i*29)%17),l=44+((i*41)%38),w=Math.sin(f/1400+i*.8)*6;c.strokeStyle=i%3?"rgba(74,108,92,.75)":"rgba(112,146,122,.6)";c.lineWidth=2;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+w*.3,sy+l*.6,sx+w,Math.min(y-10,sy+l));c.stroke();if(i>2&&i<22)fish(c,sx+w*.8,Math.min(y-18,sy+l*.82),5,"#c9ab78",Math.sin(f/700+i)*.5)}}
 function fish(c,x,y,r,color,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=color;c.beginPath();c.ellipse(0,0,r*1.5,r*.72,0,0,7);c.fill();c.beginPath();c.moveTo(-r*1.1,0);c.lineTo(-r*2.3,-r*.8);c.lineTo(-r*2.3,r*.8);c.fill();if(r>7){c.strokeStyle="#5b3a24";c.lineWidth=1.4;for(const o of [-.3,.15]){c.beginPath();c.moveTo(r*o,-r*.5);c.lineTo(r*o,r*.5);c.stroke()}c.fillStyle="#2d1d12";c.beginPath();c.arc(r*.9,-r*.14,1.7,0,7);c.fill()}c.restore()}
 // Der Pfahl, an dem oben nichts hängt und unten eine Lampe brennt.
 const HOOK=[300,622];
 function hookPost(c,t){const [x,y]=HOOK,here=Faehre.step(shop),there=Faehre.active(shop)&&Faehre.STEPS.indexOf(here)<2;c.save();
  c.fillStyle="rgba(6,16,22,.5)";c.fillRect(x-8,y,15,54);
  if(there){const w=Math.sin(t/800)*3;glow(c,x+28+w*.5,y+52,62,TINT.gold,.5+.08*Math.sin(t/300));c.globalAlpha=.9;c.save();c.translate(x+28+w*.4,y+22);c.scale(1,-1);Puzzles.place(c,"haengelaterne",0,-62,58);c.restore();c.globalAlpha=1;c.fillStyle="rgba(20,44,56,.3)";for(let i=0;i<5;i++)c.fillRect(x+2+Math.sin(t/500+i)*5,y+28+i*11,52,3)}
  wood(c,x,y,98,16);c.strokeStyle="#15110e";c.lineWidth=5;c.beginPath();c.moveTo(x+6,y-88);c.lineTo(x+28,y-88);c.quadraticCurveTo(x+35,y-82,x+29,y-76);c.stroke();c.strokeStyle="#7d6a4e";c.lineWidth=2;c.beginPath();c.moveTo(x+6,y-89);c.lineTo(x+28,y-89);c.stroke();
  c.strokeStyle="rgba(190,216,222,.5)";c.lineWidth=2;c.beginPath();c.ellipse(x,y,17,5,0,0,7);c.stroke();c.restore()}
 function wood(c,x,y,h,w){const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,"#8b7657");g.addColorStop(.35,"#5f4d38");g.addColorStop(1,"#241b14");c.fillStyle="#0d0a08";c.fillRect(x-w/2-2,y-h-2,w+4,h+4);c.fillStyle=g;c.fillRect(x-w/2,y-h,w,h);c.fillStyle="#a08a68";c.fillRect(x-w/2,y-h,w,4);c.fillStyle="rgba(20,13,8,.5)";for(let i=0;i<5;i++)c.fillRect(x-w/2+3+(i*5)%(w-5),y-h+9+i*h/6,1.5,h/8)}
 function post(c,t,row,i){
  const m=st(),x=(row==="front"?Faehre.FRONT:Faehre.BACK)[i],y=row==="front"?Faehre.FRONT_Y:Faehre.BACK_Y,h=row==="front"?78:112,lit=m[row]===i;
  c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,22,7,0,0,7);c.fill();wood(c,x,y,h,18);
  c.fillStyle="#f0dfb4";for(let k=0;k<=i;k++){c.fillRect(x-8,y-h+18+k*11,16,4);c.fillStyle="#1a110b";c.fillRect(x-8,y-h+22+k*11,16,2);c.fillStyle="#f0dfb4"}
  c.strokeStyle="#15110e";c.lineWidth=5;c.beginPath();c.moveTo(x+8,y-h+7);c.lineTo(x+25,y-h+7);c.stroke();
  if(lit)lamp(c,t,x+24,y-h+68,58,rgb());
 }
 function lamp(c,t,x,y,h,color,a=1){glow(c,x,y-h*.4,h*1.5,color,(.5+.05*Math.sin(t/260+x))*a);Puzzles.place(c,"haengelaterne",x,y,h,still()?0:Math.sin(t/1100+x)*.03);glow(c,x,y-h*.38,h*.36,color,.85*a)}
 // Die Linie: vom Licht am Hang über das Licht am Wasser hinaus auf den See.
 function beam(c,t){
  const m=st();if(!Faehre.lining(shop)||m.front===null||m.back===null)return;const k=m.step,far={linie1:470,linie2:452,linie3:556}[k],x0=Faehre.BACK[m.back]+24,x1=Faehre.FRONT[m.front]+24,y1=Faehre.FRONT_Y-30,x2=Faehre.reach(m.front,m.back,far);
  c.save();c.globalCompositeOperation="lighter";const g=c.createLinearGradient(0,y1,0,far);g.addColorStop(0,"rgba("+rgb()+",.62)");g.addColorStop(k==="linie1"?.85:.4,"rgba("+rgb()+",.34)");g.addColorStop(1,"rgba("+rgb()+",0)");
  c.strokeStyle="rgba("+rgb()+",.3)";c.lineWidth=5;c.beginPath();c.moveTo(x0,Faehre.BACK_Y-76);c.lineTo(x1,y1);c.stroke();
  c.fillStyle=g;c.beginPath();c.moveTo(x1-9,y1);c.lineTo(x1+9,y1);c.lineTo(x2+5,far);c.lineTo(x2-5,far);c.fill();
  c.fillStyle="rgba("+rgb()+",.5)";for(let i=0;i<14;i++){const f=((still()?0:t/5200)+i/14)%1,y=y1+(far-y1)*f,x=x1+(x2-x1)*f;c.globalAlpha=1-f;c.fillRect(x-11+Math.sin(t/400+i*2)*3,y,22*(1-f*.5),2)}c.restore();
 }
 // Gegenüber winkt jemand: dreimal kurz, dann lange nichts.
 function farLight(c,t){
  const m=st(),k=Faehre.step(shop),i=Faehre.STEPS.indexOf(k);let a=0;
  if(Faehre.done(shop))a=m.end==="bleiben"?.8+.2*Math.sin(t/700):0;
  else if(i>=7&&i<=9){const q=t%6500;a=q<2700&&(q%900)<520?1:.06}
  else if(i>=2)a=t%14000<420?.8:0;
  if(a<=0)return;const x=507+(Faehre.done(shop)?0:Math.sin(t/2000)*2),y=240;glow(c,x,y,46,TINT.gold,a*.75);c.fillStyle="rgba(255,240,200,"+a+")";c.beginPath();c.arc(x,y,4,0,7);c.fill();
  for(let j=0;j<9;j++){c.fillStyle="rgba(255,214,140,"+a*.4*(1-j/9)+")";c.fillRect(x-5-j*.7+Math.sin(t/300+j)*3,272+j*9,10+j*1.4,2)}
 }
 const BOAT=[1052,664];
 function boat(c,t){
  const m=st(),up=Faehre.done(shop)&&m.end==="holen",[x,y]=BOAT,b=still()||up?0:Math.sin(t/1200)*2;c.save();c.translate(x,y+b);
  if(up){ // Umgedreht an Land: Diese Fähre hat Feierabend.
   c.fillStyle="#0009";c.beginPath();c.ellipse(0,8,104,17,0,0,7);c.fill();board(c,[[-100,4],[-82,-22],[-38,-42],[38,-42],[82,-22],[100,4]],"#5c4a36");c.strokeStyle="#2a2018";c.lineWidth=3;for(const k of [-28,-14,0]){c.beginPath();c.moveTo(-88-k*.3,k-4);c.lineTo(88+k*.3,k-4);c.stroke()}c.strokeStyle="#a58f6d";c.beginPath();c.moveTo(-36,-41);c.lineTo(36,-41);c.stroke();c.restore();return}
  c.fillStyle="rgba(4,12,18,.6)";c.beginPath();c.ellipse(0,10,112,17,0,0,7);c.fill();
  c.beginPath();c.moveTo(-108,-26);c.quadraticCurveTo(0,-4,108,-26);c.quadraticCurveTo(92,12,54,15);c.lineTo(-54,15);c.quadraticCurveTo(-92,12,-108,-26);c.closePath();const g=c.createLinearGradient(0,-26,0,16);g.addColorStop(0,"#876f50");g.addColorStop(.5,"#5f4c37");g.addColorStop(1,"#251c15");c.fillStyle=g;c.fill();c.strokeStyle="#0d0a08";c.lineWidth=3;c.stroke();
  c.beginPath();c.moveTo(-108,-26);c.quadraticCurveTo(0,-4,108,-26);c.quadraticCurveTo(0,-50,-108,-26);c.fillStyle="#17120e";c.fill();c.strokeStyle="#a48c69";c.lineWidth=4;c.stroke();
  for(const k of [-46,4,52]){c.fillStyle="#7a654a";c.fillRect(k-9,-37+Math.abs(k)*.05,17,20);c.fillStyle="#ab946f";c.fillRect(k-9,-37+Math.abs(k)*.05,17,3)}
  c.strokeStyle="rgba(15,10,7,.55)";c.lineWidth=2;for(const o of [2,9]){c.beginPath();c.moveTo(-86+o,-8+o);c.quadraticCurveTo(0,8+o,86-o,-8+o);c.stroke()}
  c.strokeStyle="#9d8560";c.lineWidth=5;c.beginPath();c.moveTo(-64,-40);c.lineTo(60,-20);c.stroke();c.restore();
  if(!up){c.strokeStyle="#8c7a5d";c.lineWidth=2.5;c.beginPath();c.moveTo(x+96,y-20+b);c.quadraticCurveTo(x+118,y+10,x+150,y-20);c.stroke()}
 }
 function barrel(c,t){const x=1268,y=748,k=Faehre.step(shop);c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,38,11,0,0,7);c.fill();const g=c.createLinearGradient(x-30,0,x+30,0);g.addColorStop(0,"#7d6446");g.addColorStop(.4,"#5b4631");g.addColorStop(1,"#1f1610");c.fillStyle=g;c.beginPath();c.moveTo(x-25,y-58);c.quadraticCurveTo(x-37,y-28,x-26,y);c.lineTo(x+26,y);c.quadraticCurveTo(x+37,y-28,x+25,y-58);c.closePath();c.fill();c.strokeStyle="#0d0a08";c.lineWidth=2.5;c.stroke();c.strokeStyle="#8b8f88";c.lineWidth=4;for(const o of [-46,-13]){c.beginPath();c.moveTo(x-30,y+o);c.quadraticCurveTo(x,y+o+7,x+30,y+o);c.stroke()}c.fillStyle="#8f7757";c.beginPath();c.ellipse(x,y-58,25,8,0,0,7);c.fill();c.stroke();
  if(k==="buch")glow(c,x,y-74,58,TINT.gold,.4+.1*Math.sin(t/500));Puzzles.place(c,"laborbuch",x,y-54,32)}
 function bucket(c){const x=985,y=835;c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,26,8,0,0,7);c.fill();c.fillStyle="#4d4f4b";c.beginPath();c.moveTo(x-22,y-36);c.lineTo(x-16,y);c.lineTo(x+16,y);c.lineTo(x+22,y-36);c.closePath();c.fill();c.strokeStyle="#0d0c0a";c.lineWidth=2;c.stroke();c.fillStyle="#16303d";c.beginPath();c.ellipse(x,y-36,22,7,0,0,7);c.fill();c.stroke();c.fillStyle="#fff6d2";c.fillRect(x+4,y-38,3,3)}
 function reeds(c,t,x0,x1,seed){const r=rnd(seed),f=still()?0:t;c.lineCap="round";for(let x=x0;x<x1;x+=5+r()*6){const y=shoreY(x)+8+r()*12,h=38+r()*48,w=Math.sin(f/1300+x*.05)*5+r()*12-6;c.strokeStyle=r()<.5?"#4b6350":"#2c443c";c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.2,y-h*.6,x+w,y-h);c.stroke();if(r()<.3){c.strokeStyle="#4e3523";c.lineWidth=6;c.beginPath();c.moveTo(x+w*.86,y-h*.9);c.lineTo(x+w,y-h-8);c.stroke()}}}
 function bag(c,t){const x=1206,y=692;c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,26,8,0,0,7);c.fill();c.fillStyle="#8b6c45";c.fillRect(x-22,y-30,44,30);c.strokeStyle="#1a120b";c.lineWidth=2.5;c.strokeRect(x-22,y-30,44,30);c.strokeStyle="#e3cf9f";c.lineWidth=3;c.beginPath();c.moveTo(x,y-30);c.lineTo(x,y);c.moveTo(x-22,y-15);c.lineTo(x+22,y-15);c.stroke();glow(c,x,y-16,52,TINT.gold,.34+.1*Math.sin(t/500))}

 function ground(c,t){const b=paintBase();if(b)c.drawImage(b,0,0);else{c.fillStyle="#122633";c.fillRect(0,0,W,H)}shimmer(c,t);farLight(c,t);willow(c,t);hookPost(c,t);reeds(c,t,40,255,13);reeds(c,t,1122,1160,19);beam(c,t)}
 // Standobjekte, nach Tiefe sortiert mit den Figuren.
 function actors(){
  const m=st(),on=lampOn(),over=Faehre.done(shop),out=[{y:BOAT[1]-6,prop:boat},{y:748,prop:barrel},{y:835,prop:c=>bucket(c)},{y:shoreY(935)+20,prop:(c,t)=>reeds(c,t,884,962,7)}];
  for(const row of ["front","back"])for(const i of [0,1,2])out.push({y:(row==="front"?Faehre.FRONT_Y:Faehre.BACK_Y)+1,prop:(c,t)=>post(c,t,row,i)});
  // Nach dem Ende brennen die Lichter weiter, in deiner Farbe.
  if(over&&m.end==="bleiben")out.push({y:Faehre.FRONT_Y+2,prop:(c,t)=>lamp(c,t,Faehre.FRONT[0]+24,Faehre.FRONT_Y-10,58,rgb())},{y:Faehre.BACK_Y+2,prop:(c,t)=>lamp(c,t,Faehre.BACK[0]+24,Faehre.BACK_Y-44,58,rgb())});
  if(over&&m.end==="holen")out.push({y:Faehre.FRONT_Y+2,prop:(c,t)=>lamp(c,t,Faehre.FRONT[2]+24,Faehre.FRONT_Y-10,58,rgb())});
  if(Faehre.parcel(shop))out.push({y:700,prop:bag});
  // Solange die Lampen frei sind, stehen sie neben dem Boot bereit.
  if(on&&Faehre.lining(shop)){if(m.front===null)out.push({y:742,prop:(c,t)=>lamp(c,t,1120,742,50,rgb(),.8)});if(m.back===null)out.push({y:752,prop:(c,t)=>lamp(c,t,1152,752,50,rgb(),.8)})}
  return out;
 }
 const puff=(()=>{let n=null;return()=>{if(n)return n;if(typeof document.createElement!=="function")return null;n=make(600,180);const d=n.getContext?.("2d");if(!d)return n=null;d.scale(1,.3);const g=d.createRadialGradient(300,300,10,300,300,296);g.addColorStop(0,"rgba(190,210,220,.3)");g.addColorStop(1,"rgba(190,210,220,0)");d.fillStyle=g;d.fillRect(0,0,600,600);return n}})();
 function air(c,t,player){
  const m=st(),k=Faehre.step(shop),foggy=["linie3","fahrt3"].includes(k),lights=[[player.x,player.y-50,230],[...WILLOW,90],[MOON[0],MOON[1]+20,300],[MOON[0],420,240]];
  if(m.front!==null)lights.push([Faehre.FRONT[m.front]+24,Faehre.FRONT_Y-40,190]);if(m.back!==null)lights.push([Faehre.BACK[m.back]+24,Faehre.BACK_Y-76,210]);if(["buch","lampe"].includes(k))lights.push([HOOK[0]+28,HOOK[1]+52,130]);if(k==="buch")lights.push([1268,690,120]);if(Faehre.lining(shop)&&(m.front===null||m.back===null))lights.push([1136,715,130]);lights.push([507,240,70]);
  Night.darkness(c,t,lights,.34);
  const p=puff(),f=still()?0:t;if(p)for(let i=0;i<(foggy?15:7);i++){const x=((f/(38+i*5)+i*311)%2250)-620,y=foggy?250+(i*71)%290:330+(i*83)%300;c.globalAlpha=foggy?.95:.55;c.drawImage(p,x,y,600,180);if(foggy&&i<8)c.drawImage(p,((i*227-f/60)%1900+1900)%1900-400,270+(i*37)%130,760,190)}c.globalAlpha=1;
  if(foggy)farLight(c,t);
  for(let i=0;i<11;i++){const a=Math.sin(f/620+i*2.3);if(a<.1)continue;const x=300+(i*149)%960+Math.sin(f/1900+i)*34,y=680+(i*67)%200+Math.cos(f/1500+i*2)*18;glow(c,x,y,13,"226,240,150",a*.55);c.fillStyle="rgba(250,252,210,"+a+")";c.fillRect(x-1.2,y-1.2,2.4,2.4)}
 }

 // ---------- Andenken im Laden ----------
 function keepsake(c,t){
  if(!Faehre.done(shop))return;const m=st(),x=1266,y=322;c.save();
  // Gibt es drüben noch ein Licht, antwortet die Lampe ihm alle paar Sekunden.
  const q=t%7000,a=m.end==="bleiben"&&q<1500?(q%500<250?1:.35):.8;c.strokeStyle="#2a2018";c.lineWidth=5;c.beginPath();c.moveTo(x-2,y-64);c.lineTo(x+24,y-64);c.stroke();lamp(c,t,x+22,y,60,rgb(),a*.8);
  if(m.show===1||m.visits){const n=m.end==="holen"?2:1;for(let i=0;i<n;i++){c.strokeStyle="#d8c79a";c.lineWidth=1.5;c.beginPath();c.moveTo(x-6-i*18,y-62);c.lineTo(x-6-i*18,y-34+i*14);c.stroke();fish(c,x-6-i*18,y-28+i*14,9,m.show===1?"#d9b377":"#9a9484",Math.sin(t/900+i)*.18)}}
  c.restore();
 }
 return {W,H,TINT,BOAT,HOOK,WILLOW,rnd,make,still,glow,ridge,fish,lamp,wood,ground,actors,air,keepsake,load,rgb};
})();


// ----- teile/mission-faehre-rudern.js -----
"use strict";
// Die Ruderfahrt: Du sitzt mit dem Rücken zum Ziel und siehst dein Ufer kleiner werden.
// Stehen beide Lampen übereinander, stimmt der Weg. Eigene Bildfläche über dem Spiel.
const FaehreRudern=(()=>{
 const B=FaehreBild,TAU=Math.PI*2;
 let box=null,ctx=null,r=null,trip="",after=null,frame=0,last=0,time=0,input=0,stroke=0,held={},said=-1,ridge=null,seed=null,calm=1,hintAt=0;
 const st=()=>Faehre.state(shop);
 const LINES={
  fahrt1:[[0,"Du sitzt mit dem Rücken zum Ziel. Dein Ufer wird kleiner."],[.16,"Hol das untere Licht unter das obere. Dann stimmt der Weg."],[.5,"Etwas Graues steht im Wasser und tut, als wäre es ein Stein."],[.86,"Der Kiel schabt. Gleich da."]],
  fahrt2:[[0,"Hier zieht der See. Erst sanft."],[.3,"Die Strömung dreht."],[.6,"Sie dreht noch einmal. Sie überlegt."],[.86,"Lange Zweige streifen dein Haar."]],
  fahrt3:[[0,"Der Nebel steht auf dem Wasser wie Milch."],[.16,"Verschwindet ein Licht, schau aufs Wasser. Sein Bild bleibt."],[.4,"Ein drittes Licht am Ufer. Es hat kein Bild im Wasser."],[.66,"Im Kielwasser fährt etwas mit. Es rudert nicht."],[.88,"Hinter dir räuspert sich jemand."]]};
 const TWO={.16:"„Ich rudere gegen den See“, sagt Sven. „Du schaust.“",.66:"Ihr sitzt zu zweit im Boot. Im Wasser sitzen drei."};
 const HELP=["Halte die Seite gedrückt, zu der das untere Licht soll.","Kurze Züge reichen. Lass früh los, das Boot gleitet weiter.","Sven pfeift. Der See zieht jetzt schwächer."];
 const TITLE={fahrt1:"Zum Reiherstein",fahrt2:"Zur Weideninsel",fahrt3:"Zum anderen Ufer"};

 function build(){
  if(box)return box;box=document.createElement("div");box.id="faehreCinema";box.className="faehre-cinema";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Auf dem Stillen See");
  box.innerHTML='<canvas id="faehreCanvas" aria-hidden="true"></canvas><div class="faehre-top"><h2 id="faehreTitle"></h2><div class="faehre-way" id="faehreWay" role="progressbar" aria-label="Weg über den See" aria-valuemin="0" aria-valuemax="100"><i></i></div><p id="faehreSay" aria-live="polite"></p></div><div class="faehre-keys"><button type="button" class="btn" id="faehreLeft" aria-label="Unteres Licht nach links holen">◀ Links</button><div><button type="button" class="btn secondary" id="faehreHelp">Hilfe</button><button type="button" class="btn secondary" id="faehreBack">Zum Ufer</button></div><button type="button" class="btn" id="faehreRight" aria-label="Unteres Licht nach rechts holen">Rechts ▶</button></div>';
  document.body.appendChild(box);ctx=$("faehreCanvas")?.getContext?.("2d")||null;
  const hold=(el,side)=>{if(!el?.addEventListener)return;const off=e=>{delete held[side+(e.pointerId??"")];steer()};el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);held[side+e.pointerId]=side;steer()});for(const n of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(n,off);el.addEventListener("contextmenu",e=>e.preventDefault());
   // Leertaste oder Enter auf dem Knopf: ein kurzer Zug.
   el.addEventListener("click",e=>{if(e.detail)return;held["k"+side]=side;steer();setTimeout(()=>{delete held["k"+side];steer()},260)})};
  hold($("faehreLeft"),"L");hold($("faehreRight"),"R");
  const cv=$("faehreCanvas");cv?.addEventListener?.("pointerdown",e=>{e.preventDefault();cv.setPointerCapture?.(e.pointerId);const side=e.clientX<cv.getBoundingClientRect().width/2?"L":"R";held["c"+e.pointerId]=side;steer()});for(const n of ["pointerup","pointercancel","lostpointercapture"])cv?.addEventListener?.(n,e=>{delete held["c"+e.pointerId];steer()});
  $("faehreBack")?.addEventListener?.("click",()=>leave(false));$("faehreHelp")?.addEventListener?.("click",help);return box;
 }
 const steer=()=>{const v=Object.values(held),L=v.includes("L"),R=v.includes("R");input=L===R?0:L?-1:1;$("faehreLeft")?.classList?.toggle("pressed",L);$("faehreRight")?.classList?.toggle("pressed",R)};
 const open=()=>!!box&&!box.hidden;
 const KEY={ArrowLeft:"L",a:"L",A:"L",ArrowRight:"R",d:"R",D:"R"};
 document.addEventListener?.("keydown",e=>{if(!open())return;const side=KEY[e.key];if(side){e.preventDefault();held["t"+side]=side;steer()}else if(e.key==="Escape"){e.preventDefault();leave(false)}if(side||e.key==="Escape"||e.key.startsWith("Arrow"))e.stopPropagation?.()},true);
 document.addEventListener?.("keyup",e=>{if(!open())return;const side=KEY[e.key];if(side){delete held["t"+side];steer()}},true);
 window.addEventListener?.("blur",()=>{held={};steer()});
 function say(text){const n=$("faehreSay");if(n&&n.textContent!==text)n.textContent=text}
 function help(){const m=st();say(HELP[Math.min(2,m.help)]);m.help=Math.min(3,m.help+1);calm=Faehre.ease(shop);hintAt=time+6;save()}
 // Startet oder setzt die Fahrt am letzten Viertel fort.
 function start(done){
  const t=Faehre.step(shop);if(!Faehre.rowing(shop))return false;build();trip=t;after=done;r=Faehre.boat(st().p);held={};input=0;said=-1;stroke=0;last=0;time=0;hintAt=0;calm=Faehre.ease(shop);
  closeDrawer();Talk.close();world?.keys?.clear?.();world?.cancelRoute?.();$("faehreTitle").textContent=TITLE[t];say("");box.hidden=false;document.body.classList.add("scene-open");$("faehreCanvas")?.focus?.();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);return true;
 }
 function leave(arrived){
  if(!open())return;cancelAnimationFrame(frame);box.hidden=true;held={};input=0;document.body.classList.remove("scene-open");save();const f=after;after=null;
  if(arrived){const t=Faehre.land(shop);save();f?.(t)}else toast("Das Boot treibt zurück ans Ufer. Der See merkt sich, wie weit du warst.");
 }
 function step(dt){
  time+=dt;Faehre.sail(r,input,dt,trip,calm);if(input)stroke+=dt*5.2;else stroke+=dt*2.1;if(Faehre.keep(shop,r.p))save();
  const list=LINES[trip];let i=-1;list.forEach(([p],n)=>{if(r.p>=p)i=n});if(i>said){said=i;const [p,text]=list[i];if(time>=hintAt)say(trip==="fahrt3"&&st().show===1&&TWO[p]||text)}
  if(r.p>=1)leave(true);
 }
 function loop(t){if(!open())return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!document.hidden)step(dt);if(open()){draw(t);frame=requestAnimationFrame(loop)}}

 // ---------- Zeichnung ----------
 const strip=()=>{if(ridge)return ridge;if(typeof document.createElement!=="function")return null;const n=B.make(2200,250),c=n.getContext?.("2d");if(!c)return null;B.ridge(c,-20,2220,236,40,150,"#183441",17);B.ridge(c,-20,2220,244,30,110,"#0c1f28",29);return ridge=n};
 const field=()=>seed||(seed=(()=>{const q=B.rnd(5);return Array.from({length:90},()=>[q(),q(),q(),q()*6])})());
 function draw(t){
  const cv=$("faehreCanvas");if(!ctx||!cv)return;const cw=cv.clientWidth||960,ch=cv.clientHeight||640,k=Math.min(1.5,window.devicePixelRatio||1),W=Math.round(cw*k),H=Math.round(ch*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const c=ctx,quiet=B.still(),f=quiet?0:t,m=st(),color=B.TINT[m.tint]||B.TINT.gold,land=W>H,hz=H*(land?.46:.42),u=Math.min(H*.9,W*1.25)/700,bob=quiet?0:Math.sin(t/1100)*3*u,cx=W/2-r.x*W*.03,away=1-.68*r.p,fog=trip==="fahrt3"?1:0;
  c.save();c.setTransform?.(1,0,0,1,0,0);c.globalAlpha=1;
  // Himmel
  let g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,"#081120");g.addColorStop(.6,"#1a3550");g.addColorStop(1,fog?"#7d97a0":"#6f8b8c");c.fillStyle=g;c.fillRect(0,0,W,hz+bob+2);
  for(const [x,y,s,o] of field()){c.fillStyle="rgba(232,240,255,"+(.3+.5*s*(.7+.3*Math.sin(f/700+o)))*(fog?.5:1)+")";const q=(1+s*1.6)*k;c.fillRect(x*W,y*hz*.8,q,q)}
  const mx=W*(trip==="fahrt2"?.8:.2),my=hz*.3;B.glow(c,mx,my,130*u,"210,226,236",.45);c.fillStyle="#f0f1e4";c.beginPath();c.arc(mx,my,20*u,0,TAU);c.fill();
  // Wasser
  const hy=hz+bob;g=c.createLinearGradient(0,hy,0,H);g.addColorStop(0,fog?"#6d8792":"#4d6e7a");g.addColorStop(.14,"#234656");g.addColorStop(.55,"#102b39");g.addColorStop(1,"#071720");c.fillStyle=g;c.fillRect(0,hy,W,H-hy);
  // Dein Ufer wird kleiner; sein Spiegelbild auch
  const rim=strip(),rs=(.55+.75*away)*u*(land?1.1:.9),rw=2200*rs,rh=250*rs;if(rim){c.drawImage(rim,cx-rw/2,hy-rh*.97,rw,rh);c.save();c.globalAlpha=.5;c.translate(0,hy*2);c.scale(1,-1);c.drawImage(rim,cx-rw/2,hy-rh*.66,rw,rh*.7);c.restore()}
  c.fillStyle="#14262a";c.beginPath();c.ellipse(cx,hy+2*u,W*.34*away+60*u,(5+8*away)*u,0,0,TAU);c.fill();
  // Der Mond im Wasser und die Wellen, die nach hinten weglaufen
  for(let i=0;i<26;i++){const q=(i+.5)/26,y=hy+6*u+q*q*(H-hy)*.9;c.fillStyle="rgba(240,242,226,"+(.3*(1-q)*(.5+.5*Math.sin(f/600+i*1.9)))+")";const w=(12+q*70)*u*(.6+.4*Math.sin(i*2.7));c.fillRect(mx-w/2+Math.sin(f/900+i*2)*(2+q*18)*u,y,w,(1+q*2.4)*k)}
  const run=(quiet?0:r.p*26);for(let i=0;i<34;i++){const q=1-((i/34+run)%1),y=hy+Math.pow(q,2.2)*(H-hy),[a,b,w]=field()[i];c.fillStyle=i%3?"rgba(6,18,26,"+.34*q+")":"rgba(176,212,220,"+.2*q+")";c.fillRect((a*1.3-.15)*W,y,(30+w*190)*q*u,(1+2.4*q)*k);c.fillRect((b*1.3-.15)*W,y+6*q*u,(20+a*140)*q*u,(1+1.6*q)*k)}
  // Kielwasser
  const sy=H*(land?.8:.77)+bob*.5;c.strokeStyle="rgba(200,226,230,.26)";c.lineWidth=2.4*k;for(const s of [-1,1]){c.beginPath();c.moveTo(W/2+s*120*u,sy+30*u);c.quadraticCurveTo(W/2+s*70*u,hy+(sy-hy)*.5,cx-r.v*60*u,hy+14*u);c.stroke()}
  lights(c,f,t,{W,H,hy,cx,u,away,color,m,fog,k});
  if(fog)mist(c,f,W,H,hy,u);
  reeds(c,f,W,H,hy,u);stern(c,f,W,H,sy,u,m,k);cues(c,t,W,sy,u,m);c.restore();
  const way=$("faehreWay");if(way){const p=Math.round(r.p*100);way.setAttribute("aria-valuenow",p);if(way.firstElementChild)way.firstElementChild.style.width=p+"%"}
 }
 // Nebel deckt die Lampen reihum zu. Ihr Spiegelbild bleibt immer zu sehen.
 const veil=(t,o)=>{if(trip!=="fahrt3"||r.p>.94)return 1;const long=st().show===1?.62:.4,q=((t/1000+o)%8.4)/8.4;const e=Math.min(1,Math.abs(q-long/2)<long/2?Math.min(q,long-q)*14:0);return 1-.96*Math.max(0,e)};
 let near=[0,0];
 function lights(c,f,t,{W,H,hy,cx,u,away,color,m,fog,k}){
  const dim=trip==="fahrt3"&&m.show===1?.72:1,hF=(46+96*away)*u,hN=(8+22*away)*u,xN=cx+r.x*Math.min(W*.3,290*u)*(.55+.45*away),size=(15+15*away)*u,va=veil(t,0),vb=veil(t,2.9);near=[xN,hy-hN];
  if(r.on){const g=c.createLinearGradient(0,hy-hF,0,H);g.addColorStop(0,"rgba("+color+",.34)");g.addColorStop(1,"rgba("+color+",.05)");c.fillStyle=g;c.fillRect(cx-5*u,hy-hF,10*u,H-hy+hF)}
  c.strokeStyle="#0a161c";c.lineWidth=4*u;c.beginPath();c.moveTo(cx,hy-hF);c.lineTo(cx,hy-4*u);c.moveTo(xN,hy-hN);c.lineTo(xN,hy+4*u);c.stroke();
  const flame=(x,y,a,s)=>{B.glow(c,x,y,s*4.6,color,.55*a*dim);B.glow(c,x,y,s*1.7,color,.9*a*dim);c.fillStyle="rgba(255,252,236,"+a*dim+")";c.beginPath();c.ellipse(x,y,s*.3,s*.46+Math.sin(t/130+x)*s*.05,0,0,TAU);c.fill()};
  const mirror=(x,h,a,s,off)=>{for(let i=0;i<12;i++){const y=hy+h*.9+i*s*.62,w=s*(1.1-i*.05)*(.7+.3*Math.sin(f/260+i*1.7+off));c.fillStyle="rgba("+color+","+(.62*a*(1-i/12))+")";c.fillRect(x-w/2+Math.sin(f/420+i*1.3+off)*s*(.1+i*.035),y,w,Math.max(1.5,s*.2))}};
  mirror(cx,hF,.8*dim,size,0);mirror(xN,hN,1*dim,size,2);flame(cx,hy-hF,va,size);flame(xN,hy-hN,vb,size*1.08);
  // Das dritte Licht gehört niemandem. Es ist immer golden und hat kein Spiegelbild.
  if(fog&&r.p>.36&&r.p<.84){const a=Math.min(1,(r.p-.36)*12,(.84-r.p)*12),x=cx-r.x*W*.16+Math.sin(t/1700)*W*.13,y=hy-hN*1.15;B.glow(c,x,y,size*4.2,B.TINT.gold,.5*a);B.glow(c,x,y,size*1.5,B.TINT.gold,.8*a);c.fillStyle="rgba(255,250,230,"+a+")";c.beginPath();c.ellipse(x,y,size*.28,size*.42,0,0,TAU);c.fill()}
 }
 function mist(c,f,W,H,hy,u){for(let i=0;i<9;i++){const x=((f/(26+i*4)+i*W*.31)%(W*1.7))-W*.35,y=hy-50*u+((i*47)%170)*u,w=W*.42;c.save();c.translate(x,y);c.scale(1,.2);B.glow(c,0,0,w,"196,212,220",.34);c.restore()}}
 function reeds(c,f,W,H,hy,u){const a=Math.max(0,(Math.abs(r.x)-.7)/.45);if(!a)return;const s=r.x>0?1:-1,edge=s>0?W:0;c.lineCap="round";for(let i=0;i<26;i++){const q=field()[i],x=edge-s*(q[0]*W*.26*a-W*.02),y=H*.99-q[1]*H*.2,h=(150+q[2]*200)*u,w=Math.sin(f/900+i)*12*u;c.strokeStyle=i%2?"#1c352f":"#33503f";c.lineWidth=(4+q[2]*4)*u;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.3,y-h*.6,x+w-s*16*u,y-h);c.stroke()}}
 function stern(c,f,W,H,sy,u,m,k){
  const x=W/2,w=Math.min(W*.46,300*u),d=H-sy+20;
  // Was mitfährt, sieht man nur im Wasser.
  if(trip==="fahrt3"&&r.p>.6&&r.p<.9){const a=Math.min(1,(r.p-.6)*10,(.9-r.p)*10)*.42;c.save();c.globalAlpha=a;c.translate(x+w*.62+Math.sin(f/1500)*6*u,sy-46*u);c.scale(1,-1);Puzzles.place(c,"stiller-kunde",0,-96*u,128*u);c.restore()}
  // Ruder: tauchen ein, wenn du ziehst
  for(const s of [-1,1]){const pull=input===s?1:input?.25:.5,a=Math.sin(stroke)*pull,ox=x+s*w*.92,oy=sy+30*u,ex=ox+s*(130+22*a)*u,ey=oy+(-26+34*Math.max(0,Math.cos(stroke))*pull)*u;c.strokeStyle="#0d0a08";c.lineCap="round";c.lineWidth=13*u;c.beginPath();c.moveTo(ox-s*46*u,oy+34*u);c.lineTo(ex,ey);c.stroke();c.strokeStyle="#8c7453";c.lineWidth=8*u;c.stroke();c.save();c.translate(ex,ey);c.rotate(Math.atan2(ey-oy,ex-ox));c.fillStyle="#6d583e";c.strokeStyle="#0d0a08";c.lineWidth=2.5*u;c.beginPath();c.ellipse(30*u,0,40*u,12*u,0,0,TAU);c.fill();c.stroke();c.restore();
   if(Math.cos(stroke)>.5){c.strokeStyle="rgba(206,230,234,.4)";c.lineWidth=2*k;c.beginPath();c.ellipse(ex+s*26*u,ey+10*u,(22+14*pull)*u,7*u,0,0,TAU);c.stroke()}}
  const sven=m.show===1&&trip==="fahrt3";
  // Heck mit Bank und Bohlen
  c.fillStyle="rgba(3,10,15,.5)";c.beginPath();c.ellipse(x,sy+16*u,w*1.04,22*u,0,0,TAU);c.fill();
  const g=c.createLinearGradient(0,sy-20*u,0,H);g.addColorStop(0,"#9a8160");g.addColorStop(.22,"#5f4b36");g.addColorStop(1,"#21180f");
  c.fillStyle="#140f0b";c.beginPath();c.moveTo(x-w,sy+6*u);c.quadraticCurveTo(x,sy-34*u,x+w,sy+6*u);c.lineTo(x+w*1.14,H+10);c.lineTo(x-w*1.14,H+10);c.fill();
  for(let i=0;i<7;i++){const a=(i-3)/3.5,b=(i-2)/3.5;c.fillStyle=i%2?"#4b3b2a":"#574532";c.beginPath();c.moveTo(x+a*w*.84,sy+16*u);c.lineTo(x+(b*.84-.012)*w,sy+16*u);c.lineTo(x+(b-.012)*w,H+10);c.lineTo(x+a*w,H+10);c.fill()}
  const sh=c.createLinearGradient(0,sy,0,sy+d*.6);sh.addColorStop(0,"rgba(8,5,3,.75)");sh.addColorStop(1,"rgba(8,5,3,.05)");c.fillStyle=sh;c.fillRect(x-w,sy+10*u,w*2,d);
  c.fillStyle="#0d0a08";c.fillRect(x-w*.9,sy+44*u,w*1.8,30*u);c.fillStyle="#7d6748";c.fillRect(x-w*.9,sy+44*u,w*1.8,22*u);c.fillStyle="#ac936d";c.fillRect(x-w*.9,sy+44*u,w*1.8,4*u);
  if(sven){const im=B.load("characters/sven");if(im){const h=188*u,iw=h*im.naturalWidth/im.naturalHeight,cut=.74;c.imageSmoothingEnabled=true;c.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*cut,x-w*.42-iw/2,sy+56*u-h*cut,iw,h*cut)}}
  c.strokeStyle="#0d0a08";c.lineWidth=20*u;c.beginPath();c.moveTo(x-w*1.14,H+10);c.lineTo(x-w,sy+6*u);c.quadraticCurveTo(x,sy-34*u,x+w,sy+6*u);c.lineTo(x+w*1.14,H+10);c.stroke();c.strokeStyle=g;c.lineWidth=14*u;c.stroke();c.strokeStyle="rgba(226,214,180,.35)";c.lineWidth=2.5*u;c.beginPath();c.moveTo(x-w*1.01,sy+2*u);c.quadraticCurveTo(x,sy-39*u,x+w*1.01,sy+2*u);c.stroke();
 }
 // Ab der zweiten Hilfe zeigt ein Pfeil, wohin das untere Licht soll.
 function cues(c,t,W,sy,u,m){
  const two=m.help>=2&&!r.on;if(r.reeds){c.fillStyle="#f0cf7e";c.font="bold "+Math.round(20*u)+"px AlchText,sans-serif";c.textAlign="center";c.fillText("Schilf. Zieh zurück.",W/2,sy-64*u)}
  if(!two)return;const s=r.x>0?-1:1,[x,y]=near,o=Math.sin(t/240)*5*u;c.strokeStyle="#fff1c9";c.lineWidth=5*u;c.lineCap="round";c.beginPath();const ax=x+s*(44*u+o);c.moveTo(ax-s*12*u,y-11*u);c.lineTo(ax,y);c.lineTo(ax-s*12*u,y+11*u);c.stroke();
 }
 return {start,leave,open,step,draw,help,get boat(){return r},set input(v){held=v?{x:v<0?"L":"R"}:{};steer()}};
})();


// ----- teile/mission-faehre-welt.js -----
"use strict";
// Zweiter Missionstag „Zwei Lichter“: Gespräche, Treffpunkte, Hilfe, Folgen. Regeln stehen in mission-faehre.js.
const FaehreUI=(()=>{
 const st=()=>Faehre.state(shop),step=()=>Faehre.step(shop);
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene(),atLake=()=>!!world?.inForest&&world.forestArea==="lake";
 // Sven kommt erst, wenn niemand sonst mit einer Geschichte vor der Tür steht.
 const waiting=()=>!TRAINING_MODE&&!guidedPractice()&&storyEnabled()&&!shop.evening&&Faehre.mayOffer(shop)&&!CaseUI.offered()&&!Find.rain();
 const DOOR={x:768,y:978},SPOT={x:300,y:690},HOME={x:1010,y:752},LEIF={x:1106,y:770};
 let sven=null,leif=null,arrived=false,spoke=false;

 // ---------- Gespräche ----------
 function meet(){
  if(!waiting())return false;spoke=true;
  NightScene.show("Sven und das andere Ufer",[
   ["","Ein breiter Mann steht neben der Tür. Über seiner Schulter liegt ein Ruder. Unter ihm wird der Boden nass."],
   ["Sven","Ich bin der Fährmann vom Stillen See. Du kennst mich nicht. Seit es die Brücke gibt, kennt mich keiner mehr."],
   ["Sven","Drüben winkt jemand mit einem Licht. Die dritte Nacht schon."],
   ["Sven","Dreimal bin ich losgerudert. Dreimal bin ich angekommen."],["Sven","An meinem eigenen Steg."],
   ["Du","Vielleicht bist du im Kreis gefahren."],
   ["Sven","Ich fahre seit vierzig Jahren geradeaus. Der See fährt im Kreis."],
   ["Sven","Früher waren wir zu zweit. Einer am Ruder, einer an den Lichtern. Allein geht das nicht."],
   {line:["Sven","Kommst du mit?"],ask:[{say:"Ich komme mit.",id:"go",reply:[["Sven","Gut. Zieh Schuhe an, die du nicht magst."],["Sven","Der Pfad beginnt auf der Waldlichtung, links. Ich gehe vor."]]},{say:"Ich brauche noch einen Moment.",id:"wait",reply:[["Sven","Dann stehe ich hier. Ich tropfe nur ein bisschen."]]}]}
  ],"","faehre-meet",{answer:id=>{if(id==="go"&&Faehre.start(shop)){log("Sven braucht jemanden für das Ruder. Du gehst mit zum Stillen See.");save()}},done:()=>{if(Faehre.active(shop)){toast("Die Zeit im Laden steht still, bis du vom See zurück bist.");refresh()}}});return true;
 }
 function arrive(){
  st().seen=true;save();NightScene.show("Der Stille See",[
   ["","Ein See, so glatt, dass jeder Stern zweimal da ist. Über dem Wald war eben noch Tag."],
   ["Sven","Hier ist es immer kurz nach Abend. Man gewöhnt sich daran."],["Sven","Ich nicht."],
   ["Sven","Auf dem Fass liegt mein Fahrtenbuch. Lies du es. Ich kann es auswendig, und genau das ist das Problem."]
  ],"","faehre-see",{done:refresh});
 }
 const SCENES={
  book:()=>NightScene.show("Svens Fahrtenbuch",[
   ["Das Fahrtenbuch","„Ein Ruderer sitzt mit dem Rücken zum Ziel. Er sieht nur, wo er herkommt.“"],
   ["Das Fahrtenbuch","„Darum zwei Lichter am Ufer: eins am Wasser, eins am Hang. Stehen sie übereinander, stimmt der Weg.“"],
   ["Das Fahrtenbuch","„Erste Linie: Reiherstein. Zweite Linie: Weideninsel. Dritte Linie:“"],
   ["","Die letzte Seite fehlt. Sie wurde herausgetrennt, sehr ordentlich, mit einem Lineal."],
   ["Sven","Das war Leif. Mein Bruder. Er hat früher die Lichter gemacht."],
   ["Du","Und jetzt hast du nur noch eins."],
   ["Sven","Seit neunzehn Jahren. Das zweite finde ich nicht. Dabei sehe ich es jeden Abend."]
  ],"","faehre-buch",{done:()=>{if(Faehre.read(shop))found("Fund: Svens Fahrtenbuch")}}),
  hook:()=>NightScene.show("Der leere Pfahl",[
   ["","Am Haken hängt nichts."],["","Im Wasser darunter hängt eine Lampe. Sie brennt."],["Du","…"],
   ["","Du greifst hinein. Das Wasser ist kalt. Der Henkel ist warm."],
   ["Sven","Ach."],["Sven","Ich habe neunzehn Jahre lang oben gesucht."],
   ["Sven","Zuerst zum Reiherstein. Häng ein Licht ans Wasser und eins an den Hang. Die Linie zeigt dir, wohin sie will."]
  ],"","faehre-lampe",{done:()=>{if(Faehre.search(shop,"hook")){window.alchemistPlayEffect?.("solve");found("Fund: die zweite Lampe")}}}),
  fahrt1:()=>NightScene.show("Der Reiherstein",[
   ["","Der Reiher sieht dich an und geht einen Schritt zur Seite. Höflich."],
   ["","In einer Ritze klemmt eine Blechdose. Darin liegt ein Zettel. Er ist trocken geblieben."],
   ["Der Zettel","„Sven. Du hast gesagt: am Abend. Es ist Abend. L.“"],
   ["Du","Kein Datum. Aber die Dose hat schon aufgehört zu rosten."],
   ["","Du ruderst zurück. Mit dem Gesicht zum Ufer ist es leicht."],
   ["Sven","Ein Zettel? Ja. Ich wollte ihn holen, noch am selben Abend. Aber da war Nebel."],["Sven","Viel Nebel."],
   ["Sven","Als Nächstes die Weideninsel. Die Linie verblasst unterwegs. Den Rest musst du dir denken."]
  ],"","faehre-stein",{done:refresh}),
  fahrt2:()=>NightScene.show("Die Weideninsel",[
   ["","Eine Weide, mitten im See. In ihren Zweigen hängen kleine Fische aus Holz. Sie schwimmen im Wind."],
   ["Du","Neunzehn."],["","Jeder trägt eine Jahreszahl und ein paar Worte. Der neueste ist noch hell."],
   ["Der neueste Fisch","„Heute winke ich zum letzten Mal. Danach gehört die Lampe der Ziege. L.“"],
   ["Der älteste Fisch","„Kein Nebel heute. Ich habe deinen Steg gesehen. Du standest da. L.“"],
   ["Du","Kein Nebel."],["","Du steckst den ältesten Fisch ein. Er wiegt fast nichts."],
   ["","Am Ufer putzt Sven eine Lampe, die schon sauber ist. Er hat eine Frage, und er traut sich nicht."]
  ],"","faehre-weide",{done:refresh}),
  fish:()=>{
   const colour=["Sven","Drüben liegt Nebel. Da sieht ein Licht aus wie das andere. Hast du etwas, das Flammen färbt?"],pinch=["","Eine Prise in jede Lampe. Dein Vorrat merkt es nicht."];
   NightScene.show("Der älteste Fisch",[
    ["Sven","Und? Was hängt da draußen?"],["","Der Holzfisch liegt in deiner Tasche. „Du standest da“, steht darauf."],
    ...(st().show===null?[{line:["Sven","Sag schon."],ask:[
     {say:"Ihm den Fisch geben",id:"show",reply:[["","Er liest. Dann liest er es noch einmal, obwohl es kurz ist."],["Sven","Ja. Ich stand da."],["Sven","Wir hatten gestritten. Er wollte an der Brücke mitbauen. Ich dachte, er soll eine Nacht warten."],["Sven","Und für die zweite Nacht habe ich mich dann schon geschämt."],["Sven","Ich komme mit ins Boot. Dann hütet niemand die Lichter. Sie werden kleiner brennen."]]},
     {say:"Den Fisch für dich behalten",id:"keep",reply:[["Du","Fische. Aus Holz."],["Sven","Das klingt nach ihm."],["","Er fragt nicht weiter. Er sieht nur auf deine Tasche."],["Sven","Ich bleibe hier und halte die Lichter hell. Eins oben, eins unten. Fahr du."]]}]}]:[]),
    {line:colour,ask:[{say:"Mondmoos. Das brennt grün.",id:"t-moss",reply:[pinch,["Sven","Grün. Wie ein Frosch mit Verantwortung."]]},{say:"Sternensalz. Das brennt weiß.",id:"t-salt",reply:[pinch,["Sven","Weiß. Wie Schnee, der etwas will."]]},{say:"Glutstein. Das brennt rot.",id:"t-ember",reply:[pinch,["Sven","Rot. Das sieht man. Das sieht sogar Leif."]]}]},
    ["Sven","Die dritte Linie steht in keinem Buch mehr. Schau hinüber. Irgendwo winkt es."]
   ],"","faehre-fisch",{answer:id=>{if(id==="show"||id==="keep")Faehre.tell(shop,id==="show"?1:0);else if(id?.startsWith("t-"))Faehre.colour(shop,id.slice(2));save()},done:()=>{if(Faehre.decided(shop)){log(st().show===1?"Du hast Sven den ältesten Fisch gegeben.":"Du hast den ältesten Fisch behalten.");refresh()}}});
  },
  fahrt3:()=>{
   const both=st().show===1;
   NightScene.show("Das andere Ufer",[
    ["","Ein Steg. Am Ende steht ein Mann und hält eine Lampe hoch, als wäre sie schwer."],
    ...(both?[["Leif","Es ist Abend."],["Sven","Ja."],["Leif","Seit neunzehn Jahren."],["Sven","Es war kein Nebel."],["Leif","Ich weiß. Ich habe es auf einen Fisch geschrieben."],["","Danach sagen beide lange nichts. Es klingt wie ein Gespräch."]]
     :[["Leif","Du bist nicht Sven."],["Du","Er hütet die Lichter."],["Leif","Das war immer meine Arbeit. Macht er es gut?"],["Du","Ich bin angekommen."],["Leif","Hat er den Fisch gelesen?"],["Du","Noch nicht."],["Leif","Dann gib ihn ihm. Nicht heute. Aber gib ihn ihm."]]),
    ["Du","Drei Nächte lang hast du gewinkt."],["Leif","Nur heute. Gestern und vorgestern habe ich geschlafen."],
    ["","Ihr seht auf das Wasser. Es sieht zurück."],
    ["Leif","Ich habe hier einen Garten. Und eine Ziege, die mich für ihren Angestellten hält."],
    {line:["Leif","Neunzehn Jahre habe ich gewartet und nie überlegt, was danach kommt. Was würdest du tun?"],ask:[
     {say:"Komm mit hinüber.",id:"holen",reply:[["Leif","Heute?"],["Du","Es ist Abend."],["","Er bläst seine Lampe aus. Die Ziege steigt zuerst ein."],["","Auf dem Rückweg liegt das Boot tiefer, als es müsste. Niemand zählt nach."]]},
     {say:"Bleib. Aber lass das Licht an.",id:"bleiben",reply:[["Leif","Jeden Abend?"],["Du","Und Sven macht seins an. Dann fährt die Fähre wieder."],["Leif","Zwei Ufer, zwei Lichter. Das hätte uns vor neunzehn Jahren einfallen können."],["","Er gibt dir einen Korb Äpfel mit. Das Boot liegt danach tiefer, als Äpfel wiegen."]]}]}
   ],"","faehre-leif",{answer:id=>{if(Faehre.choose(shop,id)){log(id==="holen"?"Leif ist mit zurückgekommen.":"Leif bleibt drüben. Sein Licht bleibt an.");save()}},done:refresh});
  },
  home:()=>{
   const m=st(),both=m.show===1,holen=m.end==="holen";
   NightScene.show("Zwei Lichter",[
    ...(holen&&both?[["","Alle steigen aus. Das Boot schaukelt noch einmal, als käme noch jemand."],["Sven","Du schuldest mir eine Buchseite."],["Leif","Sie ist in der Jacke. Ich habe sie glatt gehalten."]]
     :holen?[["","Sven steht zwischen seinen Lichtern. Er hat keins losgelassen, auch als der Henkel heiß wurde."],["Sven","Du bist spät."],["Leif","Du auch."],["","Der Fisch bleibt in deiner Tasche. Nicht heute, hat Leif gesagt."]]
     :both?[["Sven","Es brennt noch. Drüben."],["Du","Ab jetzt jeden Abend."],["Sven","Dann brauche ich einen Fahrplan."],["Sven","Und eine Mütze. Ein Fährmann mit Fahrplan braucht eine Mütze."]]
     :[["Sven","War er da?"],["Du","Er lässt sein Licht an. Jeden Abend."],["","Sven dreht sich weg und putzt eine Lampe, die schon sauber ist."],["","Der Fisch bleibt in deiner Tasche. Nicht heute, hat Leif gesagt."]]),
    ["Sven","Nimm die Lampe aus dem Wasser mit. Dich hat sie am ersten Abend gefunden. Mich neunzehn Jahre nicht."]
   ],"Über dem Wald ist es wieder Tag. Deine Schuhe sind nass geworden. Beide.","faehre-heim",{done:()=>{const w=Faehre.finish(shop);if(!w)return;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;change("Der See ist still · "+rewardText(w),null,null,true);window.alchemistPlayCelebration?.();refresh()}});
  }
 };
 function found(text){change(text);refresh()}
 // Das Wiedersehen: Wer den Fisch behalten hat, muss ihn jetzt hergeben.
 function visit(){
  if(!Faehre.visiting(shop))return false;const m=st(),holen=m.end==="holen",list=[],give=(i,n)=>{const q=isPlant(i)?Math.min(n,plantRoom(i)):n;if(q){s.materials[i]=(s.materials[i]||0)+q;list.push(M[i].icon+" "+q+" × "+M[i].name)}};
  NightScene.show("Trockene Schuhe",[
   ["",holen?"Sven und Leif stehen im Laden. Beide wollten zuerst durch die Tür.":"Sven steht im Laden. Er trägt eine Mütze. Sie ist neu, und er weiß es."],
   ...(m.show===1?[["Sven","Hier. Der zwanzigste Fisch. Leif hat geschnitzt, ich habe gesagt, wo der Kopf hingehört."],["Der zwanzigste Fisch","„Für den Dritten im Boot.“"],["Du","Wir waren zu zweit im Boot."],["Sven","Auf der Hinfahrt, ja."]]
    :[["Sven","Leif sagt, du hast etwas für mich."],["","Du gibst ihm den ältesten Fisch. Er liest ihn im Stehen."],["Sven","Drei Tage hast du das gewusst."],["Sven","Ich hätte es gern von dir gehört. Aber die Lichter waren hell, weil ich bei ihnen stand. Das stimmt auch."],["Sven","Häng ihn auf. Dort, wo du ihn siehst."]]),
   ...(holen?[["Leif","Er sortiert die Lampen nach Größe. Ich sortiere sie nachts nach Alter."],["Sven","Die Ziege hat das Fahrtenbuch gefressen. Nur die dritte Linie hat sie übrig gelassen."]]
    :[["Sven","Die Fähre fährt wieder. Gestern hatte ich zwei Fahrgäste. Einer davon war die Ziege."],["Sven","Leif legt dir ab und zu etwas an den Steg. Hol es, wann du magst."]])
  ],"","faehre-besuch",{done:()=>{if(!Faehre.visited(shop))return;give(0,4);give(1,4);if(holen)give(10,3);change("Von Sven: "+list.join(" · "),null,null,true);refresh()}});return true;
 }
 function parcel(){
  if(!Faehre.unpack(shop))return false;const n=Math.floor(shop.day/Faehre.PARCEL_EVERY),i=[10,1,9,8][n%4],list=[];s.materials[i]=(s.materials[i]||0)+4;list.push(M[i].icon+" 4 × "+M[i].name);const gold=35;s.gold+=gold;amountLedger("income",gold);list.push("◈ "+gold+" Gold");
  Talk.say("Ein Päckchen von Leif","",["Auf dem Papier steht: „Die Ziege hat unterschrieben.“ Der Rand fehlt.","Auf dem Papier steht: „Zwei Lichter, kein Nebel. L.“","Auf dem Papier steht: „Gestern saß ein Reiher im Boot. Er hat nicht bezahlt.“"][n%3],{list,actions:[{id:"close",label:"Danke, Leif"}]});refresh();return true;
 }
 // Was Sven und Leif am Ufer sagen.
 function chat(who){
  const m=st(),k=step();if(who==="Sven"&&k==="holz")return SCENES.fish();if(who==="Sven"&&k==="heim")return SCENES.home();
  const n=(shop.day+(chat.n=(chat.n||0)+1))%3;
  const text=k?{buch:"Das Buch liegt auf dem Fass. Es beißt nicht. Es ist nur ehrlich.",lampe:"Das zweite Licht? Ich sehe es jeden Abend. Aber wenn ich hingehe, hängt da nichts.",linie1:"Steht das Licht am Hang weiter rechts, zeigt die Linie weiter nach links. Der See hat das nicht erfunden. Er findet es nur gut.",fahrt1:"Das Boot liegt bereit. Ich hüte die Lichter.",linie2:"Die Weideninsel. Leif und ich haben den Baum gepflanzt. Er sagt, er war es.",fahrt2:"Das Boot liegt bereit. Ich hüte die Lichter.",linie3:"Siehst du es winken? Ich schaue lieber nicht zu lange hin.",fahrt3:m.show===1?"Steig ein. Ich sitze hinten und sage nichts.":"Steig ein. Ich lasse die Lichter nicht ausgehen.",drueben:"Er wartet. Das kann er gut."}[k]
   :who==="Leif"?["Der Steg ist schief. Sven sagt, das war das Wasser.","Ich habe neunzehn Jahre dieselbe Ziege. Oder es ist die dritte. Sie sagt es mir nicht.","Hier ist weniger Abend als drüben."][n]:m.end==="holen"?["Er schnarcht. Neunzehn Jahre hatte ich das vergessen.","Die Fähre hat Feierabend. Ich auch. Wir üben noch.","Manchmal winkt es drüben immer noch. Wir winken zurück. Was soll man sonst tun."][n]:["Der Fahrplan hängt am Steg. Er hat eine Zeile.","Zwei Fahrgäste heute. Gewogen haben sie wie drei.","Sein Licht ist an. Mehr wollte ich nicht wissen."][n];
  Talk.say(who,Characters.src(who),text,{ms:6500});return true;
 }
 function boat(){
  const k=step();if(Faehre.rowing(shop))return sail();if(k==="drueben")return SCENES.fahrt3();
  if(!Faehre.lining(shop)){toast(k?"Erst die Lichter, dann das Boot.":st().end==="holen"?"Das Boot liegt umgedreht im Gras. Es sieht zufrieden aus.":"Die nächste Fahrt geht, wenn jemand winkt.");return true}
  const r=Faehre.launch(shop);if(!r){toast("Es fehlt noch ein Licht. Eins gehört ans Wasser, eins an den Hang.");return true}
  if(r==="wrong"){window.alchemistPlayEffect?.("wrong");const m=st(),hit=Object.entries(Faehre.LINES).find(([l,[f,b]])=>l!==step()&&f===m.front&&b===m.back&&l<step());toast(hit?"Diese Linie kennst du schon. Dort wart ihr gerade.":["Die Linie läuft ins Leere. Sven schüttelt den Kopf. Langsam, wie ein Boot.","Schieb das Licht am Hang nach rechts, dann wandert die Linie nach links.","Nur ein Licht umhängen, dann noch einmal schauen."][Math.min(2,m.wrong-1)]);save();return true}
  save();return sail();
 }
 const sail=()=>FaehreRudern.start(trip=>{refresh();SCENES[trip]?.()});
 function hang(line,i){if(!Faehre.hang(shop,line,i))return;window.alchemistPlayEffect?.("click");save();refresh()}
 const LOOK={reeds:"Schilf, eine Feder, ein alter Korken. Kein Licht.",bucket:"Ein Eimer voll Regen. Darin schwimmt ein Stern. Nur der eine."};
 function look(k){const r=Faehre.search(shop,k);if(!r)return;toast(LOOK[k]);save()}

 // ---------- Welt ----------
 const person=(name,p,dir)=>({...p,dir,moving:false,name,guest:true,path:[],color:name==="Sven"?"#7a4a2c":"#8a7448"});
 function shopActors(dt){
  const out=[],come=waiting()||Faehre.visiting(shop)&&!shop.evening,two=come&&Faehre.done(shop)&&st().end==="holen";
  if(come){if(!sven)sven=person("Sven",DOOR,"north");world.walkNpc(sven,SPOT,dt);arrived=dist(sven,SPOT)<9;if(arrived)sven.dir="east";out.push(sven)}
  else if(sven){arrived=false;if(sceneOpen())out.push(sven);else{world.walkNpc(sven,DOOR,dt);if(dist(sven,DOOR)<9)sven=null;else out.push(sven)}}
  const beside={x:SPOT.x-88,y:SPOT.y+34};
  if(two){if(!leif)leif=person("Leif",DOOR,"north");world.walkNpc(leif,beside,dt);if(dist(leif,beside)<9)leif.dir="east";out.push(leif)}
  else if(leif){if(sceneOpen())out.push(leif);else{world.walkNpc(leif,DOOR,dt);if(dist(leif,DOOR)<9)leif=null;else out.push(leif)}}
  return out;
 }
 const figures={Sven:null,Leif:null};
 function lakeActors(){
  if(!atLake())return [];const out=FaehreBild.actors(),both=Faehre.done(shop)&&st().end==="holen";
  out.push(Object.assign(figures.Sven??=person("Sven",HOME,"west"),HOME));if(both)out.push(Object.assign(figures.Leif??=person("Leif",LEIF,"west"),LEIF));return out;
 }
 function spots(){
  const out=[],k=step(),add=(id,x,y,w,h,label,run)=>out.push({id:"faehre-"+id,x,y,w,h,label,run});
  if(inShop()){if(sven&&arrived&&(waiting()||Faehre.visiting(shop)))add("sven",sven.x,sven.y,90,124,"Sven ansprechen",waiting()?meet:visit);return out}
  if(!atLake())return out;
  add("sven",HOME.x,HOME.y+4,86,122,"Sven ansprechen",()=>chat("Sven"));
  if(Faehre.done(shop)){if(st().end==="holen")add("leif",LEIF.x,LEIF.y+4,80,122,"Leif ansprechen",()=>chat("Leif"));if(Faehre.parcel(shop))add("parcel",1206,702,90,70,"Päckchen von Leif öffnen",parcel);add("boat",FaehreBild.BOAT[0],FaehreBild.BOAT[1]+18,200,72,"Boot ansehen",boat);return out}
  if(k==="buch")add("book",1268,756,90,108,"Fahrtenbuch lesen",SCENES.book);
  if(k==="lampe"){add("hook",FaehreBild.HOOK[0]+12,FaehreBild.HOOK[1]+92,110,200,"Leeren Pfahl ansehen",SCENES.hook);if(!st().looked.includes("reeds"))add("reeds",925,700,96,90,"Schilf durchsuchen",()=>look("reeds"));if(!st().looked.includes("bucket"))add("bucket",985,842,64,54,"In den Eimer sehen",()=>look("bucket"))}
  if(Faehre.lining(shop)){const m=st(),names=["einer Kerbe","zwei Kerben","drei Kerben"];for(const i of [0,1,2]){add("front"+i,Faehre.FRONT[i]+8,Faehre.FRONT_Y+14,92,112,(m.front===i?"Licht abnehmen: ":"Licht aufhängen: ")+"Pfahl am Wasser mit "+names[i],()=>hang("front",i));add("back"+i,Faehre.BACK[i]+8,Faehre.BACK_Y+14,92,138,(m.back===i?"Licht abnehmen: ":"Licht aufhängen: ")+"Pfahl am Hang mit "+names[i],()=>hang("back",i))}}
  if(Faehre.lining(shop)||Faehre.rowing(shop)||k==="drueben")add("boat",FaehreBild.BOAT[0],FaehreBild.BOAT[1]+18,200,72,Faehre.lining(shop)?"Mit dem Boot ablegen":"Ins Boot steigen",boat);
  return out;
 }
 const GOALS={buch:"Lies Svens Fahrtenbuch",lampe:"Finde das zweite Licht",linie1:"Lege die Linie zum Reiherstein",fahrt1:"Rudere zum Reiherstein",linie2:"Lege die Linie zur Weideninsel",fahrt2:"Rudere zur Weideninsel",holz:"Sprich mit Sven",linie3:"Lege die Linie zum anderen Ufer",fahrt3:"Rudere zum anderen Ufer",drueben:"Sprich mit dem Mann am anderen Steg",heim:"Sprich mit Sven"};
 // Der Wegweiser nennt das Ziel, nie die Lösung.
 const goal=()=>({icon:"≈",title:GOALS[step()]||"Hilf Sven",detail:"Der Laden wartet, bis du vom See zurück bist.",action:"faehre:chip",button:"Hingehen",needs:[]});
 const HELP={
  buch:["Sven hat von einem Buch gesprochen.","Es liegt dort, wo man am Ufer etwas abstellt.","Das Fahrtenbuch liegt auf dem Fass, rechts am Ufer."],
  lampe:["Sven sieht das Licht jeden Abend. Er hat nur immer an derselben Stelle gesucht.","Nicht alles, was im Wasser zu sehen ist, gibt es auch darüber.","Links steht ein Pfahl im Wasser. Sieh dir sein Spiegelbild an."],
  linie1:["Ein Licht ans Wasser, eins an den Hang. Die Linie läuft vom Hang über das Wasser hinaus.","Der Reiherstein ist der graue Fels in der Mitte. Schiebe die Linie, bis sie ihn trifft.","Am Wasser stimmt der Pfahl mit zwei Kerben. Jetzt fehlt nur der am Hang."],
  linie2:["Die Linie verblasst. Denk sie dir geradeaus weiter.","Die Weideninsel liegt rechts. Ein Licht weit rechts am Wasser hilft.","Am Wasser stimmt der Pfahl mit drei Kerben. Jetzt fehlt nur der am Hang."],
  linie3:["Der Nebel verdeckt das andere Ufer. Bleib stehen und schau hinüber.","Es winkt immer an derselben Stelle, links von der Weide. Dreimal kurz, dann Pause.","Am Wasser stimmt der Pfahl mit einer Kerbe. Jetzt fehlt nur der am Hang."]};
 function helpText(){
  const m=st(),k=step(),list=HELP[k];if(!atLake())return "Der Pfad zum See beginnt links auf der Waldlichtung.";
  if(!list)return k==="holz"||k==="heim"?"Sven steht neben dem Boot.":"Das Boot liegt am Steg bereit.";const n=m.help;m.help=Math.min(3,n+1);save();return list[Math.min(2,n)];
 }
 function chip(){
  if(waiting()||Faehre.visiting(shop)){if(inShop())MissionUI.touch("faehre-sven");else world.goto("counter");return}
  if(!Faehre.active(shop))return;if(atLake())toast(helpText());else world.goto("forestToLake");
 }
 function chipText(){
  if(inShop()&&arrived&&waiting())return "Sven braucht dich";if(inShop()&&arrived&&Faehre.visiting(shop))return st().end==="holen"?"Sven und Leif sind da":"Sven ist da";
  if(!Faehre.active(shop))return "";return atLake()?GOALS[step()]:"Zum Stillen See";
 }
 function watch(){
  if(TRAINING_MODE||!world||typeof document.createElement!=="function"||!document.body?.appendChild)return;
  const open=!sceneOpen()&&!drawer;
  if(waiting()&&arrived&&!spoke&&open&&inShop()&&!Talk.current){spoke=true;Talk.say("Sven",Characters.src("Sven"),"Ist hier jemand, der zwei Dinge gleichzeitig ansehen kann?",{actions:[{id:"faehre-meet",label:"Worum geht es?"}]})}
  if(Faehre.active(shop)&&atLake()&&!st().seen&&open)arrive();
  let n=$("faehreChip");if(!n){n=document.createElement("button");n.id="faehreChip";n.type="button";n.className="btn gift-chip mission-chip";n.dataset.talk="faehre-chip";document.body.appendChild(n)}
  const text=chipText(),busy=$("missionChip")?.hidden===false;n.hidden=!text||!open||!!Talk.current||busy;if(text&&n.textContent!==text)n.textContent=text;
 }
 function refresh(){if(world){world.renderStations();refreshStory()}updateHUD();save()}

 // ---------- Übersicht ----------
 const speaks=()=>Faehre.active(shop)||waiting();
 function card(){
  if(!Faehre.active(shop))return '<article class="story-card"><span class="eyebrow">JEMAND BRAUCHT DICH</span><h3>Sven, der Fährmann</h3><p>Er steht im Laden und tropft. Es geht um ein Licht, das nicht ausgeht.</p></article>';
  const m=st(),i=Faehre.STEPS.indexOf(m.step);
  return '<article class="story-card"><span class="eyebrow">AM STILLEN SEE</span><h3>Zwei Lichter</h3><p>'+GOALS[m.step]+'.</p>'+(i>0?'<p class="story-clue">Eins am Wasser, eins am Hang. Stehen sie übereinander, stimmt der Weg.</p>':"")+(i>3?'<p class="story-clue">Leifs Zettel: „Du hast gesagt: am Abend. Es ist Abend.“</p>':"")+(i>5?'<p class="story-clue">Der älteste Fisch: „Kein Nebel heute. Du standest da.“</p>':"")
   +(atLake()?'<button type="button" class="btn block secondary" data-talk="faehre-help">'+["Ich brauche eine Andeutung","Etwas genauer","Zeig es mir","Noch einmal"][m.help]+'</button>':uiButton("faehre:chip","Zum Stillen See",false,"block"))+'<p class="caption">Keine Frist. Die Zeit im Laden steht still.</p></article>';
 }
 const history=()=>{if(!Faehre.done(shop))return "";const m=st();return row("≈","Zwei Lichter","Tag "+m.doneDay+" · "+(m.end==="holen"?"Leif ist nach neunzehn Jahren mit zurückgekommen.":"Leif ist geblieben, aber die Fähre fährt wieder.")+" "+(m.show===1?"Sven hat die Wahrheit vor der Fahrt gelesen.":"Sven hat die Wahrheit erst Tage später gelesen."))};
 function act(id){if(id==="meet"){Talk.close();MissionUI.touch("faehre-sven")}else if(id==="chip")chip();else if(id==="help")toast(helpText())}
 // Testmodus: Voraussetzungen herstellen und Sven hereinschicken.
 function test(){
  if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;for(const q of ["lantern"])if(!shop.story.done.includes(q))shop.story.done.push(q);shop.story.active=null;shop.night.active=null;if(shop.devices.brew?.kind==="quest")shop.devices.brew=null;if(!s.campaign.seeds.includes(2))s.campaign.seeds.push(2);
  shop.day=Math.max(Faehre.DAY,shop.day);shop.evening=false;if(!Mission.done(shop))shop.mission=Object.assign(Mission.fresh(),{stage:"done",flower:"blossom",choice:0,visits:1});Object.assign(shop.mission,{doneDay:shop.day-Faehre.AFTER,nextVisit:shop.day+9});
  const c=Case.state(shop);c.open="";c.visit=null;for(const k of Object.keys(CASES))c.done[k]??=0;
  shop.faehre=Faehre.fresh();sven=leif=null;arrived=spoke=false;closeDrawer();if(world.childScene()||world.inCourtyard)world.goto("return");updateHUD();save();return true;
 }
 return {waiting,meet,visit,parcel,chat,boat,sail,hang,look,SCENES,shopActors,lakeActors,spots,goal,helpText,chip,chipText,watch,speaks,card,history,act,test,get sven(){return sven},get arrived(){return arrived}};
})();
Extend.people("shop",dt=>FaehreUI.shopActors(dt));
Extend.people("forest",()=>FaehreUI.lakeActors());
Extend.draw("forestGround",(c,t,area)=>{if(area==="lake")FaehreBild.ground(c,t)});
Extend.draw("forest",(c,t,area)=>{if(area==="lake")FaehreBild.air(c,t,world.player)});
Extend.draw("shopFloor",(c,t)=>FaehreBild.keepsake(c,t));
Extend.spots(()=>FaehreUI.spots());
Extend.goal(()=>FaehreUI.waiting()?{icon:"≈",title:"Sven braucht dich",detail:"Er wartet im Laden. Es geht um ein Licht am anderen Ufer.",action:"faehre:chip",button:"Hingehen",first:true}:Faehre.parcel(shop)?{icon:"≈",title:"Ein Päckchen am Stillen See",detail:"Leif hat etwas an den Steg gelegt.",action:"go:forestToLake",button:"Hingehen"}:null);
Extend.talk("faehre-",id=>FaehreUI.act(id));
Extend.action("faehre",id=>{closeDrawer();FaehreUI.act(id)});
Extend.on("tick",()=>FaehreUI.watch());
Extend.test("Missionstag am Stillen See starten",()=>FaehreUI.test());


// ----- teile/mission-faehre.js -----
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


// ----- savegame.js -----
"use strict";
// Spielstand anlegen, laden, umziehen.
const freshShop=()=>({version:2,supplyVersion:1,resourceVersion:2,enterprise:{...Enterprise.fresh(),traffic:NEW_TRAFFIC},village:Village.fresh(),story:Story.fresh(),forest:Forest.fresh(),night:Night.fresh(),mission:Mission.fresh(),gifts:Gifts.fresh(),ways:Ways.fresh(),cases:Case.fresh(),lights:Lights.fresh(),...Extend.fresh(),rep:0,served:0,missed:0,milestones:[],revenue:0,stock:Array(ITEMS.length).fill(0),special:Array(SPECIAL.length).fill(0),discovered:[],up:{},devices:{brew:null,refine:null},queue:[],customerIndex:0,position:{...PLAYER_START},activeMs:0,day:1,daySales:0,dayRevenue:0,dayTarget:2,dayGoal:{kind:"customers"},dayProductSales:Array(ITEMS.length).fill(0),patienceVersion:2,dayRewarded:false,dayElapsed:0,evening:false,dayHistory:[],crates:{},lastRestock:0,lastAutoBrew:Date.now(),lastClerk:0,spawnTimer:0,first:true,resonanceVerified:[],resonanceHints:{},byproducts:{slag:0,odd:0},failedExperiments:0,failedMixes:{},dailyLimits:null,unpaidStaff:[],unpaidNext:[],wageStatement:[],ledger:{},dayLost:0});
const initial=()=>({version:1,gold:100,rp:0,xp:0,materials:[5,5,0,0,0,0,0,0,0,0,0],potions:Array(ITEMS.length).fill(0),known:[],up:{},selection:[],mode:"Fluss",job:null,last:null,lastGather:0,lastAuto:Date.now(),lastAt:Date.now(),logs:[],contracts:0,autoRecipe:null,autoLimits:{},lastBrew:null,brewBatch:1,experiments:0,sold:0,shop:freshShop(),campaign:Campaign.initial({}),tutorial:TRAINING_MODE?{step:0}:null,onboarding:TRAINING_MODE?null:newOnboarding()});
function padded(arr,len){return Array.from({length:len},(_,i)=>Math.max(0,Number(arr?.[i])||0))}
function snapshot(state){return {legacy:!state.campaign,xp:state.xp,rep:state.shop?.rep||0,day:state.shop?.day||1,known:state.known||[],discovered:state.shop?.discovered||[],materials:state.materials||[],served:state.shop?.served||0,contracts:state.contracts||0}}
function normalizeFailedMixes(raw){const result={};for(const [key,value] of Object.entries(raw&&typeof raw==="object"?raw:{})){const match=/^(\d+):(\d+):(Ruhe|Fluss|Impuls)$/.exec(key);if(!match||!M[Number(match[1])]||!M[Number(match[2])]||Number(match[1])>Number(match[2]))continue;const slag=Math.max(0,Math.floor(Number(value?.slag)||0)),odd=Math.max(0,Math.floor(Number(value?.odd)||0)),hint=Math.max(0,Math.floor(Number(value?.hint)||0));if(slag||odd||hint)result[key]={slag,odd,hint}}return result}
function failureKey(mix,mode){return Array.isArray(mix)&&mix.length===2&&mix.every(i=>Number.isInteger(i)&&M[i])?[...mix].sort((a,b)=>a-b).join(":")+":"+mode:null}
// Einzige Tabelle für die Geduld. Alle Hinweise im Spiel lesen diese Zahlen.
const PATIENCE_GRACE=2,PATIENCE=Object.freeze({grace:120000,regular:75000,urgent:45000,stockup:90000,gift:80000,patient:120000,large:180000});
function patienceFor(day,profile){return day<=PATIENCE_GRACE?PATIENCE.grace:PATIENCE[profile]||PATIENCE.regular}
let loadedSaveRaw=null;
// Als Datei geöffnet, liefert mancher Browser beim Neuladen kurz einen leeren Speicher.
// Dann noch einmal laden, statt den Spielstand mit einem neuen Spiel zu überschreiben.
const fileHistory=()=>typeof location!=="undefined"&&location.protocol==="file:"&&typeof history!=="undefined"&&typeof history.replaceState==="function";
// Merkt sich in diesem Fenster, dass schon gespeichert wurde.
function rememberSaved(){if(fileHistory())try{if(history.state?.saved!==KEY)history.replaceState({saved:KEY,tries:0},"")}catch(e){}}
function emptyByAccident(raw){
 if(!fileHistory())return false;
 try{
  const state=history.state||{};if(raw){history.replaceState({saved:KEY,tries:0},"");return false}
  if(state.saved!==KEY||state.tries>=3)return false;
  history.replaceState({saved:KEY,tries:state.tries+1},"");return true;
 }catch(e){return false}
}
function load(){let first=null;try{first=localStorage.getItem(KEY)}catch(e){}if(emptyByAccident(first)){location.reload();throw new Error("empty-storage-reload")}try{const raw=loadedSaveRaw=localStorage.getItem(KEY),d=raw&&JSON.parse(raw);if(d?.version===1&&Array.isArray(d.materials)&&d.materials.length>=5&&Array.isArray(d.potions)&&d.potions.length>=15){let base={...initial(),...d};base.shop={...freshShop(),...(d.shop||{})};base.shop.devices={brew:null,refine:null,...base.shop.devices};base.shop.story=Story.normalize(d.shop?.story);base.shop.forest=Forest.normalize(d.shop?.forest);base.shop.night=Night.normalize(d.shop?.night);base.shop.mission=Mission.normalize(d.shop?.mission);base.shop.gifts=Gifts.normalize(d.shop?.gifts);base.shop.folk=Folk.normalize(d.shop?.folk);base.shop.cases=Case.normalize(d.shop?.cases);Extend.normalize(base.shop,d.shop);base.shop.lights=Lights.normalize(d.shop?.lights);base.shop.ways=Ways.normalize(d.shop?.ways,Number(d.shop?.day)||1);base.shop.weeds=(d.shop?.weeds||[]).map(Number);base.shop.ownMixes=(d.shop?.ownMixes||[]).map(Number);base.shop.reserveDone=!!d.shop?.reserveDone;base.shop.find=d.shop?.find?{step:Number(d.shop.find.step)||0,tried:(d.shop.find.tried||[]).map(Number)}:null;const questJob=base.shop.devices.brew;Mission.repair(base.shop);if(questJob?.kind==="quest"&&questJob.questId!=="ilvi"&&(base.shop.story.active?.stage!=="brewing"||base.shop.story.active.id!==questJob.questId))base.shop.devices.brew=null;if(base.shop.story.active?.stage==="brewing"&&base.shop.devices.brew?.kind!=="quest")base.shop.story.active.stage="gather";base.shop.enterprise=Enterprise.normalize(d.shop?.enterprise,base.shop.up);base.shop.village=Village.normalize(d.shop?.village,base.shop.up);
 if(!TRAINING_MODE&&d.shop?.enterprise?.version!==2){if(!base.shop.dayRewarded&&!base.shop.evening)base.shop.dayTarget=Math.min(base.shop.dayTarget||2,targetForDay(base.shop.rep));base.shop.spawnTimer=Math.max(15000,base.shop.spawnTimer||0);base.shop.queue=base.shop.queue.map(q=>({...q,patience:Math.max(q.patience||0,300000)}));}base.materials=padded(d.materials,M.length);base.potions=padded(d.potions,ITEMS.length);base.shop.stock=padded(d.shop?.stock,ITEMS.length);base.shop.special=padded(d.shop?.special,SPECIAL.length);if(!TRAINING_MODE&&d.shop?.resourceVersion!==2){let converted=0;for(let i=0;i<base.shop.enterprise.garden.plots.length;i++){const p=base.shop.enterprise.garden.plots[i];if(p&&!isPlant(p.material)){const q=Enterprise.cropYield(p.material,base.shop.up.greenhouse||0,p.watered);base.materials[p.material]+=q;converted+=q;base.shop.enterprise.garden.plots[i]=null}}base.shop.resourceVersion=2;if(converted)base.logs.unshift({text:"Gartenumstellung: "+converted+" Mineralien aus alten Beeten geerntet und sicher in den Rucksack gelegt.",time:Date.now()});}base.shop.dayElapsed=d.shop?.dayElapsed??((d.shop?.activeMs||0)%210000);base.campaign=Campaign.normalize(d.campaign,{...snapshot(d),legacy:!d.campaign&&!TRAINING_MODE,testMode:TEST_MODE});if(TEST_MODE&&base.campaign.testUnlockAll&&d.materials.length<11){for(const i of [8,9,10])base.materials[i]=Math.max(8,base.materials[i]||0);base.known=[...new Set([...(base.known||[]),...Forest.recipes.map(r=>r.id)])]}if(!TRAINING_MODE&&d.shop&&!d.shop.supplyVersion){for(let i=0;i<5;i++)if(base.xp>=M[i].xp)base.materials[i]+=12;base.logs.unshift({text:"Neue Versorgung: 12 zusätzliche Rohstoffe je freigeschaltetem Material zum Update.",time:Date.now()});base.shop.supplyVersion=1}if(!d.shop?.dayTarget)base.shop.dayTarget=targetForDay(base.shop.rep);if(!d.campaign&&!TRAINING_MODE)base.logs.unshift({text:"Neue Reise: Besuche den Hof. Dein Labor, Ruf und alle bisherigen Entdeckungen bleiben erhalten.",time:Date.now()});if(!TRAINING_MODE){base.onboarding=normalizeOnboarding(d);if(PRACTICE_MODE&&!d.onboarding&&d.tutorial)base.onboarding.step=Math.max(0,Math.min(INTRO_COUNT,Math.floor(Number(d.tutorial.step)||0)));if(base.shop.enterprise.garden.built&&!base.campaign.seeds.includes(5))base.campaign.seeds.push(5);if(base.shop.up.refinery&&!base.campaign.scrolls.includes(15))base.campaign.scrolls.push(15)}base.shop.resonanceVerified=Array.isArray(d.shop?.resonanceVerified)?[...new Set(d.shop.resonanceVerified.filter(isBase))]:[];if(d.last?.perfect&&isBase(d.last.id)&&!base.shop.resonanceVerified.includes(d.last.id))base.shop.resonanceVerified.push(d.last.id);base.shop.resonanceHints=d.shop?.resonanceHints&&typeof d.shop.resonanceHints==="object"?d.shop.resonanceHints:{};base.shop.byproducts={slag:Math.max(0,Math.floor(Number(d.shop?.byproducts?.slag)||0)),odd:Math.max(0,Math.floor(Number(d.shop?.byproducts?.odd)||0))};base.shop.failedExperiments=Math.max(0,Math.floor(Number(d.shop?.failedExperiments)||0));base.shop.failedMixes=normalizeFailedMixes(d.shop?.failedMixes);base.shop.dayProductSales=padded(d.shop?.dayProductSales,ITEMS.length);if(!d.shop?.dayGoal||!["customers","product","revenue","perfect"].includes(d.shop.dayGoal.kind)||(d.shop.dayGoal.kind==="product"&&!ITEMS[d.shop.dayGoal.item]))base.shop.dayGoal={kind:"customers"};if(!d.shop?.patienceVersion)base.shop.queue=base.shop.queue.map(q=>({...q,patience:Math.max(1,Math.min(Number(q.patience)||patienceFor(base.shop.day,q.profile),patienceFor(base.shop.day,q.profile)))}));if((d.shop?.patienceVersion||0)<2)base.shop.queue=base.shop.queue.map(q=>q.qty>=5?({...q,patience:Math.max(Number(q.patience)||0,180000)}):q);base.shop.patienceVersion=2;base.gold=Math.max(0,Number(base.gold)||0);
 let memory=d.lastBrew,oldJob=base.shop.devices.brew,oldRecipe=oldJob&&baseRecipe(oldJob.id);
 if(!memory&&oldRecipe&&["Ruhe","Fluss","Impuls"].includes(oldJob.mode))memory={mix:[oldRecipe.a,oldRecipe.b],mode:oldJob.mode,batch:oldJob.q};
 base.lastBrew=memory&&Array.isArray(memory.mix)&&memory.mix.length===2&&memory.mix.every(i=>Number.isInteger(i)&&M[i])&&["Ruhe","Fluss","Impuls"].includes(memory.mode)?{mix:memory.mix.slice(),mode:memory.mode,batch:Math.max(1,Math.min(50,Math.floor(Number(memory.batch)||1)))}:null;
 base.brewBatch=Math.max(1,Math.min(50,Math.floor(Number(d.brewBatch)||base.lastBrew?.batch||1)));
 if(!d.lastBrew&&base.lastBrew&&!base.selection?.length){base.selection=base.lastBrew.mix.slice();base.mode=base.lastBrew.mode}
base.autoLimits=base.autoLimits&&typeof base.autoLimits==="object"?base.autoLimits:{};base.shop.unpaidStaff=Array.isArray(base.shop.unpaidStaff)?base.shop.unpaidStaff:[];base.shop.unpaidNext=Array.isArray(base.shop.unpaidNext)?base.shop.unpaidNext:[];base.shop.wageStatement=Array.isArray(base.shop.wageStatement)?base.shop.wageStatement:[];base.shop.ledger=base.shop.ledger&&typeof base.shop.ledger==="object"?base.shop.ledger:{};return base}}catch(e){console.warn("Spielstand konnte nicht gelesen werden",e)}return initial()}

let s=load(),shop=s.shop,drawer=null,world=null,storageOK=true,toastTimer,selectedBatch=s.brewBatch||1,stockQty=5,lastWall=Date.now(),lastHUD=0,lastSave=0,needsDrawer=false,previousArrivals="",selectedUid=null,selectedRefineBatch=1,focusedRefine=null,drawerHTMLCache=null,drawerKey=null,backgroundTick=false,drawerDirty=false,drawerInteractionUntil=0,recipeExpanded=false,recipeQuery="",recipeListKey=null;
const modes=["Ruhe","Fluss","Impuls"],ranks=[[0,"Lehrling"],[35,"Adept"],[75,"Geselle"],[125,"Forscher"],[200,"Magister"],[350,"Meister"],[600,"Großalchemist"],[1000,"Hochmeister"],[1800,"Runengelehrter"],[3000,"Erzalchemist"],[5000,"Sphärenmeister"],[8000,"Großmagister"],[13000,"Hüter der Materie"]],shopRanks=[[0,"Kleiner Laden"],[5,"Bekannte Apotheke"],[12,"Beliebtes Atelier"],[25,"Gildenhaus"],[50,"Meisterapotheke"],[90,"Königlicher Alchemist"],[150,"Legendäre Manufaktur"],[200,"Sphärenkontor"],[260,"Akademie"],[350,"Großgilde"],[500,"Hof der Meister"]];
// Derived ranks are initialized from the saved progress, so a reload does not replay old ranks.
const rankName=(table,score,served=shop.served)=>table.filter((r,i)=>score>=r[0]&&(table!==ranks||served>=(i===0?0:i===1?1:5))).at(-1)[1];
let announcedRank=rankName(ranks,s.xp),announcedShopRank=rankName(shopRanks,shop.rep);
const celebrate=(type,title,detail)=>{if(!TRAINING_MODE)Celebration.enqueue(type,title,detail)};
function checkRankCelebrations(){if(TRAINING_MODE)return;let a=rankName(ranks,s.xp),b=rankName(shopRanks,shop.rep);if(a!==announcedRank){const up=ranks.findIndex(r=>r[1]===a)>ranks.findIndex(r=>r[1]===announcedRank);announcedRank=a;if(up)celebrate("rank",a,n(s.xp)+" EP");}if(b!==announcedShopRank){const up=shopRanks.findIndex(r=>r[1]===b)>shopRanks.findIndex(r=>r[1]===announcedShopRank);announcedShopRank=b;if(up)celebrate("rank",b,n(shop.rep)+" Ladenruf");}}


// ----- brewing.js -----
"use strict";
// Regeln für Bestand, Brauen, Preise und Tagesgrenzen.
const n=x=>Math.floor(Number(x)||0).toLocaleString("de-DE");
const level=id=>s.up[id]||0,sl=id=>shop.up[id]||0,unlocked=i=>!!M[i]&&(TRAINING_MODE?i<5&&s.xp>=M[i].xp:Forest.isMaterial(i)?(Forest.available(shop,Forest.nodeFor(i))||TEST_MODE&&s.campaign.testUnlockAll):Campaign.unlockedMaterial(s.campaign,i));
const total=a=>a.reduce((x,y)=>x+y,0),stockCap=()=>(sl("storage")?180:60)+180*sl("warehouse");
const bag=id=>Number(isBase(id)?s.potions[id]:shop.special[specialIndex(id)])||0,changeBag=(id,v)=>{if(isBase(id))s.potions[id]=bag(id)+v;else if(ITEMS[id])shop.special[specialIndex(id)]=bag(id)+v}
const avail=id=>(shop.stock[id]||0)+bag(id);
const template=id=>revealed(id)&&(id===1||!(shop.ownMixes||[]).includes(id)||Forest.recipeUnlocked(shop,id)||Campaign.events.some(e=>s.campaign.claimed.includes(e.id)&&e.recipes.includes(id)));;
// Selbst gefunden, aber noch ohne Rolle: Die Zutaten dürfen nirgends stehen.
const secretMix=(a,b)=>{const r=BASE.find(r=>Math.min(r.a,r.b)===Math.min(a,b)&&Math.max(r.a,r.b)===Math.max(a,b));return !!r&&s.known.includes(r.id)&&!template(r.id)};
function forgetSecretSelection(){if(s.selection.length===2&&secretMix(...s.selection)){s.selection=[];return true}return false}
const BAG_CAP=60,bagCount=()=>ITEMS.reduce((sum,r)=>sum+bag(r.id),0);
const pendingSpace=(except=null)=>Object.entries(shop.devices).reduce((sum,[key,d])=>sum+(d&&key!==except?Math.max(0,Number(d.reservedSpace??(d.kind==="experiment"?0:d.yield))||0):0),0);
const bagRoom=(except=null)=>Math.max(0,BAG_CAP-bagCount()-pendingSpace(except));
const bagFits=(q,except=null,freed=0)=>bagCount()+pendingSpace(except)+q-freed<=BAG_CAP;
const brewSpace=(q,r=currentRecipe(),mode=s.mode)=>q*(knownMix(r)&&resonanceKnown(r.id)?yieldFor(r,mode):yieldFor({mode},mode));
const refineSpace=q=>q*(sl("apparatus")?2:1);
const capacityText=()=>n(bagCount())+"/"+BAG_CAP+" Elixiere · "+n(bagRoom())+" Plätze frei"+(pendingSpace()?" (inkl. reservierter Kesselplätze)":"");
const capacityNote=(need,freed=0)=>!bagFits(need,null,freed)?'<p class="caption experiment-risk">Rucksack zu voll: '+n(Math.max(0,bagCount()+pendingSpace()+need-freed-BAG_CAP))+' Plätze freimachen oder weniger Chargen wählen. '+capacityText()+'.</p>':'<p class="caption">'+capacityText()+'.</p>';
const guidedPractice=()=>TRAINING_MODE&&tutorialStage()<LESSONS.length;
const maxBatch=()=>guidedPractice()?1:(sl("apparatus")?10:sl("storage")?8:sl("batch")?5:3)+2*sl("warehouse");
const batchChoices=()=>[...new Set([1,2,3,5,8,10,maxBatch(),Math.min(selectedBatch,maxBatch())].filter(q=>q<=maxBatch()))].sort((a,b)=>a-b);
const count=(a,i)=>a.filter(x=>x===i).length;
const currentRecipe=()=>s.selection.length===2?BASE.find(r=>Math.min(r.a,r.b)===Math.min(...s.selection)&&Math.max(r.a,r.b)===Math.max(...s.selection)):null;
const autoLimit=id=>Math.max(1,Math.min(999,Math.floor(Number(s.autoLimits[id])||20)));
const autoInventory=id=>bag(id)+(shop.stock[id]||0)+(villageState().bins[id]||0)+Object.values(shop.crates).reduce((sum,c)=>sum+(c[id]||0),0);
function autoProduce(r,stopped=false){if(!r||!canCraft(r)||!productionAllowed("brew",1,stopped))return false;let qty=yieldFor(r,r.mode);if(autoInventory(r.id)+qty>autoLimit(r.id)||!bagFits(qty))return false;recordProduction("brew",1,stopped);consume(r,1);changeBag(r.id,qty);return true}
const currentMix=()=>s.selection.length===2&&s.selection.every(i=>Number.isInteger(i)&&M[i])?{a:s.selection[0],b:s.selection[1]}:null;
const safePractice=()=>guidedPractice()||introActive();
const BYPRODUCTS=Object.freeze({slag:{name:"Schlacke",icon:"▣",description:"2 Stück zu 1 Glutstein wiederverwerten."},odd:{name:"Seltsamer Trank",icon:"✺",description:"1 Trank untersuchen und 3 Forschung erhalten."}});
function planExperiment(r,mode,roll=Math.random()){
 // Correct resonance is required for a first discovery. Familiar formulas
 // remain safe (imperfect output), but wrong resonance cannot earn research/XP.
 if(r&&mode===r.mode)return "success";
 if(r&&revealed(r.id))return "success";
 if(guidedPractice())return null;
 if(r)return "hint";
 return roll<.60?"slag":"odd";
}
function failureResultText(record){return Object.keys(BYPRODUCTS).filter(k=>record[k]>0).map(k=>BYPRODUCTS[k].name+" ×"+record[k]).concat(record.hint?["Falsche Resonanz ×"+record.hint]:[]).join(" · ")}
function previousMixHTML(){if(TRAINING_MODE||s.selection.length!==2||secretMix(...s.selection))return "";const prefix=[...s.selection].sort((a,b)=>a-b).join(":")+":",matches=Object.entries(shop.failedMixes).filter(([k])=>k.startsWith(prefix));return matches.length?'<p class="caption failed-mix">'+matches.map(([k,v])=>'<b>Schon versucht: '+failureResultText(v)+'</b> · '+k.split(":")[2]).join("<br>")+'</p>':""}
function failedCodexHTML(){const entries=Object.entries(shop.failedMixes).filter(([key])=>!secretMix(...key.split(":").slice(0,2).map(Number)));if(TRAINING_MODE)return "";return '<h3>Fehlversuche</h3>'+(entries.length?entries.map(([key,v])=>{const [a,b,mode]=key.split(":");return row("⚗",M[a].name+" + "+M[b].name,mode+" · "+failureResultText(v)+ (v.slag?" · "+BYPRODUCTS.slag.description:"")+(v.odd?" · "+BYPRODUCTS.odd.description:"")+(v.hint?" · Versuche eine andere Resonanz.":""))}).join(""):'<p class="caption">Noch keine aufgezeichneten Fehlversuche.</p>')}
function missingIngredients(mix,q=1){if(!mix)return [];return [...new Set([mix.a,mix.b])].filter(unlocked).map(id=>({id,qty:Math.max(0,q*((mix.a===id?1:0)+(mix.b===id?1:0))-(s.materials[id]||0))})).filter(x=>x.qty>0)}
const shortageDestination=list=>list.some(x=>!Forest.isMaterial(x.id))?"market":Forest.nodeFor(list[0]?.id)||"market";
const shortageLabel=list=>shortageDestination(list)==="market"?"Zum Markt":"Zum Wald";
const shortageText=list=>list.length===1?(list[0].qty===1?"Es fehlt ":"Es fehlen ")+list[0].qty+" "+M[list[0].id].name:"Es fehlen "+list.map(x=>x.qty+" "+M[x.id].name).join(", ");
function supplyShortage(){return shop.devices.brew?[]:missingIngredients(currentMix(),clamp(selectedBatch,1,maxBatch()))}
function brewBlockReason(q=clamp(selectedBatch,1,maxBatch())){
 const mix=currentMix();if(!mix)return "Wähle zwei Zutaten";if(!unlocked(mix.a)||!unlocked(mix.b))return "Zutat noch gesperrt";
 const missing=missingIngredients(mix,q);if(missing.length)return shortageText(missing);
 if(guidedPractice()&&(tutorialStage()!==1||currentRecipe()?.id!==1||s.mode!=="Fluss"))return "Tutorial: Mondmoos + Sternensalz · Fluss";
 if(!productionAllowed("brew",q))return "Heutiges Chargenlimit erreicht";if(!bagFits(brewSpace(q)))return "Rucksack zu voll";
 return "";
}
function canStartMix(q=1){const mix=currentMix();return !!mix&&canCraft(mix,q)}
const knownMix=r=>!!r&&template(r.id);
function brewJobLabel(d){if(!d)return "";if(d.questId==="ilvi")return "Heimweg";if(d.kind==="quest")return Story.byId(d.questId)?.recipe||"Sonderelixier";if(d.kind==="experiment"||d.kind==="base"&&!knownMix(baseRecipe(d.id)))return "Unbekanntes Gebräu";return ITEMS[d.id]?.name||"Gebräu"}
function useByproduct(kind){
 if(TRAINING_MODE||drawer!=="bag"||!Object.hasOwn(BYPRODUCTS,kind))return false;
 if(kind==="slag"){if(shop.byproducts.slag<2)return false;shop.byproducts.slag-=2;s.materials[2]++;change("Schlacke verwertet: +1 Glutstein",null,null,true)}
 else{if(shop.byproducts.odd<1)return false;shop.byproducts.odd--;s.rp+=3;change("Seltsamen Trank untersucht: +3 Forschung",null,null,true)}
 return true;
}
const canCraft=(r,q=1)=>!!r&&unlocked(r.a)&&unlocked(r.b)&&s.materials[r.a]>=q*(r.a===r.b?2:1)&&s.materials[r.b]>=q;
const dayPlan=()=>guidedPractice()?null:Campaign.activePlan(s.campaign,shop.day);
const duration=()=>Math.round(4200*Math.pow(.75,level("crucible"))*Math.pow(.88,sl("crystal")));
const tradeBonus=()=>.2*level("trade")+.12*sl("merchant");
const cappedBonus=bonus=>Math.max(0,Math.min(1,bonus));
const shopSaleBonus=()=>cappedBonus(.25+tradeBonus()+(sl("ambassador")?.25:0)+(dayPlan()?.trade||0));
const value=r=>Math.round(r.price*(1+cappedBonus(tradeBonus())));
function dailyLimits(){let d=shop.dailyLimits;if(!d||d.day!==shop.day)shop.dailyLimits=d={day:shop.day,wild:0,harvest:0,pausedBrew:0,pausedRefine:0,wholesale:{}};return d}
const wholesaleSold=id=>Math.max(0,Number(dailyLimits().wholesale?.[id])||0);
const wholesalePrice=(r,sold=wholesaleSold(r.id))=>Math.max(1,Math.floor(value(r)*.45*Math.pow(.78,sold)));
function wholesaleQuote(id,q){let r=ITEMS[id],sold=wholesaleSold(id),gold=0;for(let i=0;i<q;i++){let price=wholesalePrice(r,sold+i);if(price===1)return gold+q-i;gold+=price}return gold}
// Eine Regel für die Uhr: Geschichte, Pause, Einführung und Abend halten sie immer an; draußen steht sie nur im Modus „Ruhig“.
const dayRuns=()=>!guidedPractice()&&!introActive()&&!shop.evening&&!storyPause()&&!estate().paused&&!(world?.inCourtyard&&quietTraffic());
const clockStopped=()=>!dayRuns()||document.hidden;
const timeRules=()=>({quiet:"Ruhig: Kunden warten unbegrenzt. Draußen steht auch die Ladenuhr.",normal:"Normal: Draußen läuft die Ladenuhr weiter, aber niemand verliert die Geduld.",busy:"Geschäftig: wie Normal, ab Tag 3 mit 25 % kürzerer Geduld."})[estate().traffic]+" In Geschichten, im Wald, im Skilltree und in der Ladenpause steht immer alles still.";
const patienceRules=()=>{const p=PATIENCE,sec=v=>v/1000;return "An Tag 1–"+PATIENCE_GRACE+" warten alle "+sec(p.grace)+" s, ohne Rufverlust. Danach: Eilige "+sec(p.urgent)+" s, die meisten "+sec(p.regular)+"–"+sec(p.stockup)+" s, Geduldige "+sec(p.patient)+" s, Stammkunden und Großbestellungen "+sec(p.large)+" s. Verlorene Bestellung: −1 Ruf, bei Geschäftig −2."};
const pausedProductionLimit=key=>key==="brew"?30+3*Math.max(0,maxBatch()-3):12+3*Math.max(0,refineMax()-1);
const productionLeft=key=>Math.max(0,pausedProductionLimit(key)-(dailyLimits()[key==="brew"?"pausedBrew":"pausedRefine"]||0));
function productionAllowed(key,q,forceStopped=false){return !(forceStopped||clockStopped())||q<=productionLeft(key)}
function recordProduction(key,q,forceStopped=false){if(forceStopped||clockStopped())dailyLimits()[key==="brew"?"pausedBrew":"pausedRefine"]+=q}
const productionNote=key=>clockStopped()?'<p class="caption">Bei stehender Ladenuhr: '+productionLeft(key)+' / '+pausedProductionLimit(key)+' Chargen heute übrig. Im geöffneten Laden kannst du weiterarbeiten.</p>':"";
const resonanceKnown=id=>TEST_MODE&&s.campaign.testUnlockAll||Forest.recipeUnlocked(shop,id)||!!level("lens")||shop.resonanceVerified?.includes(id)||id===1||Campaign.events.some(e=>s.campaign.claimed.includes(e.id)&&(e.id==="mira"&&Array.isArray(shop.miraScrolls)?shop.miraScrolls:e.recipes).includes(id));
// Ein Hinweis für die Sinne: Er sagt, in welche Richtung es weitergeht, aber nie die Antwort.
const brewSense=(mode,target)=>modes.indexOf(mode)<modes.indexOf(target)?"Der Sud wird ruhig, doch etwas darin will sich noch bewegen.":"Der Sud zischt und weicht dir aus. Er wollte sanfter behandelt werden.";
const resonanceLabel=r=>resonanceKnown(r.id)?r.mode:"Resonanz unbekannt";
const resonanceHint=r=>!resonanceKnown(r.id)?(shop.resonanceHints[r.id]||""):"";
// Teure Rezepte muss das Dorf erst kennenlernen; viel vom Gleichen am selben Tag wird billiger.
const marketFactor=r=>!isBase(r.id)||r.price<60||guidedPractice()?1:(shop.day<=2?.55:shop.day<=4?.75:1)*Math.max(.6,1-.06*(shop.dayProductSales?.[r.id]||0));
const customerValue=r=>Math.round(r.price*marketFactor(r)*Folk.moodFactor(r)*(1+shopSaleBonus()));
const yieldFor=(r,mode)=>1+(r.mode===mode?1:0)+level("atelier")+2*level("master")+sl("apparatus")+sl("sanctuary")+(dayPlan()?.yield||0);
const manualYield=()=>4+2*level("satchel");


// ----- daygoals.js -----
"use strict";
// Tagesziele, Speichern, Meldungen.
function chooseDayGoal(day,rep){
 const tier=Math.floor(rep/30),kind=["customers","product","revenue","perfect"][(day-1)%4],pool=BASE.filter(r=>r.id<40&&template(r.id)&&unlocked(r.a)&&unlocked(r.b));
 const item=(pool.length?pool[(day+Math.floor(rep/15))%pool.length]:baseRecipe(1)).id;
 const target=kind==="customers"?targetForDay(rep):kind==="product"?3+Math.min(9,tier):kind==="revenue"?Math.max(50+Math.floor(rep*4),Math.min(600,Math.round(((shop.dayHistory||[]).slice(-1)[0]?.revenue||0)*.6))):1+Math.min(4,Math.floor(rep/60));
 // An Regen- und Gerüchtetagen wünscht sich das Dorf eine Wirkung statt einer Zahl. Nur, wenn du ein passendes Rezept hast.
 const mood=typeof Folk!=="undefined"&&Folk.mood(day);
 if(mood&&day>9&&pool.some(r=>mood.fits(r))){shop.dayTarget=2+Math.min(3,Math.floor(rep/40));shop.dayGoal={kind:"mood",item:pool.find(r=>mood.fits(r)).id,gold:30+6*tier,rp:4+tier};shop.dayProductSales=Array(ITEMS.length).fill(0);return}
 shop.dayTarget=target;shop.dayGoal={kind,item,gold:24+6*tier,rp:3+tier};shop.dayProductSales=Array(ITEMS.length).fill(0);
}
function goalInfo(){
 const g=shop.dayGoal||{kind:"customers"},target=Math.max(1,shop.dayTarget),perfect=g.kind==="perfect",failed=perfect&&shop.dayLost>0;
 const mood=g.kind==="mood"?Folk.mood():null;
 const label=g.kind==="mood"?(mood?.trait?"Elixiere, die "+({klärt:"klären",wärmt:"wärmen",beruhigt:"beruhigen",kühlt:"kühlen",stärkt:"stärken"}[mood.trait]||"helfen"):"Etwas Warmes oder Beruhigendes"):g.kind==="product"?ITEMS[g.item].name+" verkaufen":g.kind==="revenue"?"Gold Ladenumsatz":perfect?"Keine Bestellung verlieren":"Kunden heute bedienen";
 const progress=g.kind==="mood"?ITEMS.reduce((sum,r)=>sum+(mood?.fits(r)?shop.dayProductSales[r.id]||0:0),0):g.kind==="product"?(shop.dayProductSales[g.item]||0):g.kind==="revenue"?shop.dayRevenue:failed?0:shop.daySales;
 const bonus={gold:g.gold??target*12,rp:g.rp??target+1};
 return {label,progress,target,perfect,failed,bonus,met:!failed&&progress>=target};
}
function goalStatus(){const g=goalInfo();return shop.dayRewarded?"Tagesbonus kassiert ✓":g.failed?"Ziel verfehlt · "+quantityLabel(shop.dayLost,"Bestellung","Bestellungen")+" verloren":g.perfect?"Keine Verluste, mindestens "+g.target+" Kunden · Bonus bei Feierabend":"Tagesbonus: "+rewardText(g.bonus)}
function dailyGoal(finalize=false){const g=goalInfo();if(guidedPractice()||shop.evening||shop.dayRewarded||!g.met||(g.perfect&&!finalize))return false;shop.dayRewarded=true;const {gold,rp}=g.bonus;s.gold+=gold;amountLedger("income",gold);s.rp+=rp;rewardNotice("Tagesziel geschafft: "+rewardText({gold,rp}));return true}

// A stale tab must never continue mutating a save or overwrite it on pagehide.
let lastSavedRaw=loadedSaveRaw,saveConflict=false,saveSequence=0;
const saveSession=typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():REAL_NOW().toString(36)+"-"+Math.random().toString(36).slice(2);
function lockStaleTab(){
 if(saveConflict)return false;saveConflict=true;storageOK=false;
 if(world){world.keys.clear();world.cancelRoute()}
 if($("saveText"))$("saveText").textContent="Anderer Tab speichert · bitte neu laden";
 if($("saveConflictPanel"))$("saveConflictPanel").hidden=false;
 if($("modal")?.open)$("modal").close();
 document.body.classList.add("save-conflict");
 for(const el of document.body.children||[])if(el.id!=="saveConflictPanel")el.inert=true;
 return false;
}
function checkSaveAuthority(){
 if(saveConflict)return false;
 try{if(localStorage.getItem(KEY)!==lastSavedRaw)return lockStaleTab()}catch(e){storageOK=false}
 return true;
}
function save(){
 if(!checkSaveAuthority())return false;
 try{
  s.brewBatch=selectedBatch;s.lastAt=Date.now();s.revision=saveSession+"-"+(++saveSequence);
  const raw=JSON.stringify(s);localStorage.setItem(KEY,raw);lastSavedRaw=raw;storageOK=true;rememberSaved();
 }catch(e){storageOK=false}
 if($("saveText"))$("saveText").textContent=storageOK?(TRAINING_MODE?"Übungsstand gespeichert":"Lokal gespeichert"):"Speichern nicht möglich";
 return storageOK;
}
window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null)checkSaveAuthority()});
function log(text){s.logs.unshift({text,time:Date.now()});s.logs=s.logs.slice(0,30)}
// Record notices immediately; never overwrite a reward before its display time.
const rewardText=w=>[["gold","Gold"],["rp","Forschung"],["xp","EP"],["rep","Ruf"]].filter(([k])=>w[k]>0).map(([k,label])=>"+"+n(w[k])+" "+label).concat((w.materials||[]).map(m=>"+"+m.qty+" "+M[m.id].name)).join(" · ");
const quantityLabel=(qty,singular,plural)=>qty+" "+(qty===1?singular:plural);
const sceneOpen=()=>["nightCinema","forestCinema","faehreCinema"].some(id=>typeof $(id)?.hidden==="boolean"&&!$(id).hidden);
function flushNotices(){if(!currentNotice&&noticesPending.length&&!sceneOpen())showNotice(noticesPending.shift())}
const noticesPending=[],noticeHistory=[];let currentNotice=null;
function showNotice(entry){
 currentNotice=entry;$("toast").textContent=entry.text;$("toast").classList.add("show");
 window.alchemistShowNotice?.(entry.text,entry.reward);clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{currentNotice=null;const next=sceneOpen()?null:noticesPending.shift();if(next)showNotice(next);else{$("toast").classList.remove("show");window.alchemistShowNotice?.("")}},entry.reward?4200:2800);
}
function toast(text,{reward=false}={}){
 text=String(text);noticeHistory.unshift(text);if(noticeHistory.length>40)noticeHistory.pop();window.alchemistNotice?.(text);const entry={text,reward};
 // Während einer Szene bleibt der Bildschirm der Geschichte. Meldungen erscheinen danach.
 if(sceneOpen()||backgroundTick&&storyPause()){if(!noticesPending.some(e=>e.text===text)){noticesPending.push(entry);if(noticesPending.length>6)noticesPending.shift()}return}
 if(!currentNotice){showNotice(entry);return}
 // Rewards take priority; ordinary notices are queued separately, never erase a visible reward.
 if(reward){const i=noticesPending.findIndex(e=>!e.reward);noticesPending.splice(i<0?noticesPending.length:i,0,entry)}
 else if(currentNotice.text!==text&&!noticesPending.some(e=>e.text===text)){if(noticesPending.filter(e=>!e.reward).length>=12){const i=noticesPending.findIndex(e=>!e.reward);noticesPending.splice(i,1)}noticesPending.push(entry)}
}
function rewardNotice(text){log(text);toast(text,{reward:true})}
function trainingAllows(step){if(!TRAINING_MODE||tutorialStage()>=LESSONS.length||tutorialStage()===step)return true;toast("Schließe zuerst den aktuellen Tutorialschritt ab.");return false}


// ----- progress.js -----
"use strict";
// Etappen, Besucher, Studien, Fernaufträge.
const MILESTONES=[
 {id:"first-brew",title:"Erstes Elixier",desc:"Braue und hole dein erstes Elixier ab.",goal:1,value:()=>s.experiments,gold:10,rp:2},
 {id:"first-sale",title:"Ein zufriedener Kunde",desc:"Bediene deinen ersten Kunden.",goal:1,value:()=>shop.served,gold:15,rp:3},
 {id:"first-upgrade",title:"Investiere in dein Labor",desc:"Kaufe den verstärkten Sammelkorb.",goal:1,value:()=>level("satchel"),gold:10,rp:0,go:"research"},
 {id:"known-shop",title:"Bekannt im Viertel",desc:"Erreiche 5 Ladenruf.",goal:5,value:()=>shop.rep,gold:40,rp:8},
 {id:"refinery",title:"Veredelungswerkstatt",desc:"Erforsche die Veredelungswerkstatt.",goal:1,value:()=>sl("refinery"),gold:30,rp:8,go:"research"},
 {id:"special",title:"Meister der Essenzen",desc:"Entdecke dein erstes Meisterelixier.",goal:1,value:()=>shop.discovered.length,gold:50,rp:10,go:"refine"},
 {id:"helper",title:"Dein erster Mitarbeiter",desc:"Stelle einen beliebigen Helfer ein.",goal:1,value:()=>Enterprise.roster(shop).length,gold:70,rp:12,go:"research"},
 {id:"codex",title:"Meister des alten Kodex",desc:"Entdecke alle 23 ursprünglichen Rezepturen.",goal:23,value:()=>s.known.filter(id=>id<15).length+shop.discovered.filter(id=>id<23).length,gold:200,rp:35},
 {id:"royal",title:"Königliche Konzession",desc:"Erwerbe die königliche Konzession.",goal:1,value:()=>sl("ambassador"),gold:350,rp:50,go:"research"},
 {id:"first-shipment",title:"Ein guter Ruf reist weit",desc:"Gib deinen ersten Fernauftrag am Briefkasten ab.",goal:1,value:()=>s.campaign.completed.length,gold:100,rp:15,go:"mailbox"},
 {id:"master-rank",title:"Großmeister des Handels",desc:"Erreiche 150 Ladenruf.",goal:150,value:()=>shop.rep,gold:1400,rp:150},
 {id:"rare-crops",title:"Kenner der Sphären",desc:"Schalte alle acht Rohstoffe bei Besuchern frei.",goal:8,value:()=>M.filter((_,i)=>unlocked(i)).length,gold:2000,rp:200,go:"visitor"},
 {id:"all-codex",title:"Hüter des vollständigen Kodex",desc:"Stelle alle 40 ursprünglichen Rezepturen mindestens einmal her.",goal:40,value:()=>s.known.filter(id=>id<40).length+shop.discovered.length,gold:10000,rp:1000},
 {id:"legacy-500",title:"Eine Legende der Gilde",desc:"Erreiche 500 Ruf.",goal:500,value:()=>shop.rep,gold:30000,rp:2000}
];
function campaignStats(){return snapshot(s)}
function currentVisitor(){return TRAINING_MODE?null:Campaign.nextVisitor(s.campaign,campaignStats())}
function refreshVisitor(){
 if(!world||!world.setVisitorState)return;
 const v=currentVisitor(),away=!!Night.active(shop)&&v?.name.startsWith("Mira"),available=!!v&&!away&&!introActive();world.setVisitorState(!!v&&!away,v?.name||"");
 const button=$("visitorAlert");if(button){button.hidden=!available||!!world?.inCourtyard;button.textContent=available?"✦ "+v.name+" wartet im Hof":""}
 document.querySelectorAll("[data-visitor-shortcut]").forEach(b=>{b.hidden=!available;const label=b.querySelector("span");if(label)label.textContent=available?v.name+" · Zum Besucher":"Zum Besucher"});
 Compass.refresh();
 if(available&&shop.visitorNotice!==v.id){shop.visitorNotice=v.id;toast(v.name+" wartet im Hof · neue Nachricht oder Rezeptrolle.")}
}
function studyForDay(){
 if(TRAINING_MODE||introActive()||shop.day<3||shop.day>13)return null;
 if(shop.study?.day===shop.day&&(shop.study.kind==="garden"||baseRecipe(shop.study.id)))return shop.study;
 const pool=BASE.filter(r=>!s.known.includes(r.id)&&unlocked(r.a)&&unlocked(r.b));
 if(gardenState().built&&shop.day>=5&&([5,8,11].includes(shop.day)||!pool.length))return shop.study={day:shop.day,kind:"garden",done:false};
 if(!pool.length)return null;
 // Prefer an affordable combination, especially the free recovery recipe.
 pool.sort((a,b)=>{const score=r=>missingIngredients(r,1).length?1:0;return score(a)-score(b)||a.id-b.id});
 const first=pool.find(r=>r.id===0),r=first||pool[0];
 return shop.study={day:shop.day,kind:"experiment",id:r.id,done:false};
}
function studyReward(id){
 const st=shop.study;if(!st||st.day!==shop.day||st.done||(st.kind==="garden"?id!=="garden":st.id!==id))return false;
 st.done=true;s.gold+=14;amountLedger("income",14);s.rp+=3;rewardNotice("Laboraufgabe abgeschlossen: +14 Gold · +3 Forschung");return true
}
function studyHTML(){
 const st=studyForDay();if(!st)return "";
 if(st.done)return '<div class="lab-task"><b>Laboraufgabe ✓</b><small>Heute erledigt. Morgen wartet eine neue Idee.</small></div>';
 if(st.kind==="garden")return '<div class="lab-task"><div><b>Gartentag · Ernteprobe</b><small>Ernte heute einmal selbst ein reifes Beet. +14 Gold / +3 Forschung.</small></div>'+uiButton("go:greenhouse","Zum Gewächshaus",false,"small secondary")+'</div>';
 const r=baseRecipe(st.id);return '<div class="lab-task"><div><b>Laboraufgabe · neue Mischung</b><small>'+M[r.a].name+' + '+M[r.b].name+' · Resonanz selbst erproben · +14 Gold / +3 Forschung</small></div>'+uiButton("study","Experiment vorbereiten",false,"small secondary")+'</div>'
}
// Renewable but bounded research-and-plant sink: no extra yield, gold or XP.
const FOCUS_COST={rp:25,moos:12,uses:3,factor:.7};
const focusCharges=()=>Math.max(0,Math.min(FOCUS_COST.uses,Math.floor(Number(shop.focus?.left)||0)));
function activateFocus(){
 if(TRAINING_MODE||introActive()||shop.day<5||drawer!=="brew"||!near("brew")||shop.focus?.day===shop.day||focusCharges()||s.rp<FOCUS_COST.rp||s.materials[0]<FOCUS_COST.moos)return false;
 s.rp-=FOCUS_COST.rp;s.materials[0]-=FOCUS_COST.moos;shop.focus={day:shop.day,left:FOCUS_COST.uses};change("Katalysator angesetzt: drei manuelle Kesselvorgänge 30 % schneller.");return true
}
function focusHTML(){
 if(TRAINING_MODE||introActive()||shop.day<5)return "";
 const left=focusCharges(),claimed=shop.focus?.day===shop.day;
 return '<div class="jobbox lab-focus"><h3>Katalysator</h3><p>12 Mondmoos + 25 Forschung · die nächsten drei manuellen Kesselvorgänge sind 30 % schneller. Höchstens einmal pro Tag; Restladungen bleiben erhalten.</p><p>'+ (left?left+' Ladungen übrig':claimed?'Heute bereits hergestellt.':'Noch kein Katalysator aktiv.')+'</p>'+uiButton("laborfocus","Katalysator herstellen",!!left||claimed||s.rp<25||s.materials[0]<12,"block secondary")+'</div>'
}
function recoveryHTML(){
 if(introActive()||TRAINING_MODE||s.known.includes(0)||s.gold>=marketCost(1,1)||s.materials[1]>0)return "";
 return '<div class="lab-task"><div><b>Kein Gold für Sternensalz?</b><small>Mit zwei Mondmoos lässt sich eine andere Rezeptur entdecken. Sammle täglich deinen kostenlosen Mondmoos-Vorrat und probiere die Resonanzen.</small></div>'+uiButton(s.materials[0]<2&&canGather()?"go:herbs":"prepare:0:1",s.materials[0]<2&&canGather()?"Mondmoos sammeln":"Mondmoos-Experiment",false,"small secondary")+'</div>'
}
function campaignHUDHTML(){let p=Campaign.progress(s.campaign,campaignStats()),o=p.openOrders[0];return `<h4>Chronik · ${p.chapter.name}</h4><div class="campaign-card"><strong>${p.complete?"Chronik abgeschlossen":p.visitor?"Ein Besucher wartet im Hof":o?o.title:"Setze deine Reise fort"}</strong><p>${p.deliveries}/${p.totalDeliveries} Fernaufträge · ${p.visitors}/${p.totalVisitors} Besucher</p>${uiButton(p.visitor?"go:visitor":o?"contracts":"letters",p.visitor?"Zum Besucher":o?"Fernauftrag ansehen":"Nächste Freischaltung",false,"block secondary")}</div>`}
function requirementsHTML(p){if(!p.next)return `<p>Alle Reisenden haben dich besucht.</p>`;if(p.visitor)return `<p>Ein Reisender ist im Vorhof und möchte dich sprechen.</p>${uiButton("go:visitor","Zum Besucher gehen",false,"block")}`;let r=p.requirements;return `<p>Ein weiterer Reisender wird auf dich aufmerksam, sobald du diese Ziele erfüllst:</p><div class="requirement-list"><div>${shop.day>=r.day?"✓":"○"} Tag ${r.day} <span>${shop.day}/${r.day}</span></div><div>${shop.rep>=r.rep?"✓":"○"} Ladenruf ${r.rep} <span>${shop.rep}/${r.rep}</span></div>${r.after.map(o=>`<div>${o.done?"✓":"○"} ${o.title}</div>`).join("")}</div>${r.after.some(o=>!o.done)?uiButton("contracts","Fernaufträge prüfen",false,"block secondary"):shop.day<r.day?uiButton("daybook","Tagesbuch öffnen",false,"block secondary"):""}`}
function lettersHTML(){let p=Campaign.progress(s.campaign,campaignStats());return `<div class="campaign-hero"><span class="eyebrow">KAPITEL ${p.chapterIndex+1} VON ${p.totalChapters}</span><h3>${p.chapter.name}</h3><p>${p.chapter.desc}</p><div class="list-progress"><i style="width:${100*p.visitors/p.totalVisitors}%"></i></div><p>${p.visitors}/${p.totalVisitors} Besucher · ${p.deliveries}/${p.totalDeliveries} Fernaufträge</p></div><div class="jobbox">${requirementsHTML(p)}</div><h3>Deine erhaltenen Rollen</h3>${Campaign.events.filter(e=>s.campaign.claimed.includes(e.id)).slice().reverse().map(e=>row("▤",e.title,e.name+" · "+(grantedVisitorRecipes(e).map(id=>ITEMS[id].name).join(", ")||"Keine neue Rezeptrolle")+(e.materials.length?" · Neue Rohstoffe: "+e.materials.map(i=>M[i].name).join(", "):""))).join("")||'<p class="caption">Noch keine Besucher gesprochen. Mira wartet schon draußen.</p>'}${uiButton("codex","Alle bekannten Rezepte im Kodex",false,"block secondary")}`}
function alreadyDiscovered(id){return isBase(id)?s.known.includes(id)&&template(id):shop.discovered.includes(id)||id===SPECIAL[0].id&&!!shop.up.refinery}
function visitorRepeatCount(e){return e.recipes.filter(alreadyDiscovered).length}
function newVisitorRecipes(e){return e.id==="mira"?e.recipes.filter(id=>!(isBase(id)?template(id):revealed(id))):e.recipes.filter(id=>!alreadyDiscovered(id))}
function grantedVisitorRecipes(e){return e.id==="mira"&&Array.isArray(shop.miraScrolls)?shop.miraScrolls:e.recipes}
function visitorHTML(){let e=currentVisitor();if(!e)return '<div class="empty">Heute wartet niemand hier. Im Journal erfährst du, wann der nächste Besucher kommt.</div>'+uiButton("letters","Chronik ansehen",false,"block secondary");return `<div class="visitor-portrait"><img src="${Characters.src(e.id)}" alt=""><div><span class="eyebrow">BESUCH</span><h3>${e.name}</h3><strong>${e.title}</strong></div></div><div class="visitor-dialogue" data-speaker="${e.id}" data-name="${e.name}"><p aria-label="„${e.text.replace(/"/g,"&quot;")}“">„${e.text}“</p><div class="voice-actions"><button type="button" class="btn secondary voice-skip" data-voice-skip hidden>Text sofort anzeigen</button><button type="button" class="btn secondary voice-replay" data-voice-replay>Wiederholen</button></div></div><details class="visitor-gifts"><summary>Geschenke ansehen</summary>${rewardText(e.reward)?`<p class="caption">${rewardText(e.reward)}</p>`:""}${e.materials.map(i=>row(M[i].icon,M[i].name,isPlant(i)?"Saatgut · im Gewächshaus anbauen":"Mineral · ab jetzt am Dorfmarkt erhältlich")).join("")}${(e.id==="mira"?newVisitorRecipes(e):e.recipes).map(id=>row("❏",ITEMS[id].name, alreadyDiscovered(id)?"Bereits entdeckt · stattdessen +40 Forschung":isBase(id)?"Grundrezept auf einer Rolle":"Meisterrezept auf einer Rolle")).join("")+(e.id==="mira"&&visitorRepeatCount(e)?row("✧","Bereits entdeckte Rezepte","stattdessen +"+40*visitorRepeatCount(e)+" Forschung"):"")+(e.id==="mira"&&!newVisitorRecipes(e).length?'<p class="caption">Du kennst bereits alle ihre Formeln.</p>':"")}</details>${uiButton("claimvisitor:"+e.id,"Geschenke annehmen",false,"block")}`}
function claimVisitor(id){if(!near("visitor")||TRAINING_MODE)return false;let r=Campaign.claim(s.campaign,id,campaignStats());if(!r)return false;let e=r.event,duplicates=visitorRepeatCount(e),granted=newVisitorRecipes(e);if(e.id==="mira"){shop.miraScrolls=granted.slice();r.state.scrolls=r.state.scrolls.filter(id=>!e.recipes.includes(id)||s.campaign.scrolls.includes(id)||granted.includes(id))}s.campaign=r.state;let reward={...e.reward,rp:e.reward.rp+40*duplicates};s.gold+=reward.gold;amountLedger("income",reward.gold);s.rp+=reward.rp;s.xp+=reward.xp;for(let m of reward.materials)s.materials[m.id]=(s.materials[m.id]||0)+m.qty;
 change(e.name.split(" · ")[0]+": "+quantityLabel(granted.length,"Rezeptrolle","Rezeptrollen")+(duplicates?" · "+quantityLabel(duplicates,"bereits entdecktes Rezept","bereits entdeckte Rezepte")+" (+ "+(40*duplicates)+" Forschung enthalten)":"")+(e.materials.length?" · Freigeschaltet: "+e.materials.map(i=>M[i].name).join(", "):"")+(rewardText(reward)?" · "+rewardText(reward):""),null,null,true);openDrawer("letters");Talk.say(e.name.split(" · ")[0],Characters.src(e.id),"Im Geschenk war:",{list:[...granted.map(i=>"❏ Rezept: "+ITEMS[i].name),...reward.materials.map(m=>M[m.id].icon+" "+m.qty+" × "+M[m.id].name),...e.materials.map(i=>"❧ Freigeschaltet: "+M[i].name),rewardText(reward)].filter(Boolean),actions:[{id:"close",label:"Danke!"}]});return true}
const crateFor=id=>shop.crates[id]||{};
const storedForOrder=id=>villageState().bins[id]||0;
const looseForOrder=id=>bag(id)+(shop.stock[id]||0)+storedForOrder(id);
function availableForOrder(o,id){return (crateFor(o.id)[id]||0)+looseForOrder(id)}
function activeOrder(id){return Campaign.orders(s.campaign).find(o=>o.id===id)}
// Move the indicated amount exactly once. Crates are not saleable or stockable.
function takeForOrder(id,needed){const fromBag=Math.min(needed,bag(id)),fromStock=Math.min(needed-fromBag,shop.stock[id]||0),fromWarehouse=Math.min(needed-fromBag-fromStock,storedForOrder(id));changeBag(id,-fromBag);shop.stock[id]-=fromStock;villageState().bins[id]-=fromWarehouse;return fromBag+fromStock+fromWarehouse}
function packOrder(id,remote=false){let o=activeOrder(id);if(TRAINING_MODE||!o||!(remote?drawer==="contracts":near("mailbox")))return false;let c=shop.crates[id]||(shop.crates[id]={}),packed=0;for(let x of o.items){let need=Math.max(0,x.qty-(c[x.id]||0)),moved=takeForOrder(x.id,need);c[x.id]=(c[x.id]||0)+moved;packed+=moved}
 if(packed){markTipUsed("deliveries");change(quantityLabel(packed,"Elixier","Elixiere")+" für den Fernauftrag reserviert. Helfer räumen diese Ware nicht ein.");}else toast("Keine weitere Ware zum Reservieren vorhanden.");return packed>0}
function unpackOrder(id){let o=activeOrder(id),c=crateFor(id);if(!o||!near("mailbox"))return false;let count=0;for(let [k,q] of Object.entries(c)){if(ITEMS[k]&&q>0){let take=Math.min(q,bagRoom());changeBag(Number(k),take);c[k]-=take;count+=take;if(!c[k])delete c[k]}}if(!Object.values(c).some(q=>q>0))delete shop.crates[id];if(count)change(quantityLabel(count,"Elixier","Elixiere")+" zurück in den Rucksack gelegt."+(shop.crates[id]?" Rest bleibt reserviert.":""));else toast("Rucksack voll. Die Ware bleibt reserviert.");return count>0}
function shipOrder(id){let o=activeOrder(id);if(!o||!near("mailbox")||TRAINING_MODE)return false;let r=Campaign.ship(s.campaign,id,k=>availableForOrder(o,k),campaignStats());if(!r){toast("Dieser Auftrag ist noch nicht vollständig.");return false}let c=crateFor(id),extras=Object.entries(c).reduce((sum,[k,q])=>sum+Math.max(0,q-(o.items.find(x=>x.id===Number(k))?.qty||0)),0),freed=o.items.reduce((sum,x)=>sum+Math.min(bag(x.id),Math.max(0,x.qty-(c[x.id]||0))),0);if(extras&&!bagFits(extras,null,freed)){toast("Für überschüssige reservierte Ware fehlt Platz im Rucksack.");return false}for(let x of o.items){let need=x.qty-Math.min(x.qty,c[x.id]||0);takeForOrder(x.id,need);}for(let [k,q] of Object.entries(c)){const extra=Math.max(0,q-(o.items.find(x=>x.id===Number(k))?.qty||0));if(extra&&ITEMS[k])changeBag(Number(k),extra)}delete shop.crates[id];s.campaign=r.state;let w=Folk.has("harbour")?{...o.reward,gold:Math.round(o.reward.gold*1.1)}:o.reward;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;s.sold+=o.items.reduce((z,x)=>z+x.qty,0);markTipUsed("deliveries");change("Fernauftrag: "+o.title+" · "+rewardText(w),null,null,true);return true}
function contractsHTML(atBox=false){let p=Campaign.progress(s.campaign,campaignStats()),orders=p.openOrders;return `${!atBox?Find.card()+MissionUI.card()+CaseUI.card()+Extend.cardHTML()+storyCard():""}${!atBox?uiButton("go:villageBoard","Dorfaufträge am Schwarzen Brett",false,"block secondary"):""}<div class="campaign-hero"><span class="eyebrow">GILDENCHRONIK</span><h3>${atBox?"Briefkasten":"Fernaufträge"}</h3><p>${atBox?"Reservierte Ware bleibt vor Verkäufen geschützt. Gib den vollständigen Auftrag hier ab.":"Reserviere vorhandene Ware aus Rucksack, Auslage und Lagerhaus. Versende den fertigen Fernauftrag am Briefkasten."}</p><div class="list-progress"><i style="width:${100*p.deliveries/p.totalDeliveries}%"></i></div><p>${p.deliveries} / ${p.totalDeliveries} Fernaufträge abgeschlossen</p></div>${orders.map(o=>{let c=crateFor(o.id),totalNeed=o.items.reduce((z,x)=>z+x.qty,0),ready=o.items.every(x=>availableForOrder(o,x.id)>=x.qty),packed=o.items.reduce((z,x)=>z+(c[x.id]||0),0);return `<article class="delivery-card"><span class="eyebrow">${o.client}</span><h3>${o.title}</h3><p>${o.desc}</p><div class="kv"><span>Belohnung</span><b>${rewardText(o.reward)}</b></div><div class="list-progress"><i style="width:${100*Math.min(totalNeed,o.items.reduce((z,x)=>z+Math.min(x.qty,availableForOrder(o,x.id)),0))/totalNeed}%"></i></div>${o.items.map(x=>{let r=ITEMS[x.id],v=availableForOrder(o,x.id),missing=Math.max(0,x.qty-v);return `<div class="delivery-item"><span class="symbol">${r.icon}</span><div><strong>${r.name}</strong><small>${Math.min(x.qty,v)}/${x.qty} verfügbar · ${c[x.id]||0} reserviert · ${storedForOrder(x.id)} im Lagerhaus</small></div>${missing?uiButton("prepare:"+x.id+":"+missing,"Herstellen",false,"small secondary"):'<span class="order-ready">✓</span>'}</div>`}).join("")}<div class="delivery-buttons">${atBox?uiButton("pack:"+o.id,"Für Fernauftrag reservieren",packed>=totalNeed||!o.items.some(x=>looseForOrder(x.id)>0&&(c[x.id]||0)<x.qty),"block secondary")+uiButton("ship:"+o.id,ready?"Kompletten Auftrag versenden":"Noch nicht vollständig",!ready,"block")+(packed?uiButton("unpack:"+o.id,"Paket auspacken",!bagRoom(),"small ghost"):""):uiButton("reserveorder:"+o.id,"Für Fernauftrag reservieren",packed>=totalNeed||!o.items.some(x=>looseForOrder(x.id)>0&&(c[x.id]||0)<x.qty),"block secondary")+uiButton("go:mailbox","Zum Briefkasten",false,"block")+(packed?'<p class="caption">Reservierung am Briefkasten auflösen.</p>':"")}</div></article>`}).join("")||`<div class="jobbox"><h3>${p.complete?"Chronik vollendet!":"Keine offenen Fernaufträge"}</h3>${requirementsHTML(p)}</div>`}${p.deliveries?`<h3>Versandhistorie</h3>${Campaign.allOrders.filter(o=>s.campaign.completed.includes(o.id)).slice().reverse().map(o=>row("✓",o.title,o.client+" · "+n(o.reward.gold)+" Gold")).join("")}`:""}`}


// ----- day.js -----
"use strict";
// Tagesablauf, Lohn und Tagesbuch.
function endDay(automatic=false){if(guidedPractice()||shop.evening)return false;if(Mission.active(shop)){if(!automatic)toast(Faehre.active(shop)?"Sven wartet am Stillen See. Der Tag wartet mit.":"Ilvi schläft noch. Der Tag wartet auf dich.");return false}if(!automatic&&shop.dayElapsed<60000&&!shop.dayRewarded){toast("Der Laden muss mindestens eine Minute geöffnet sein, oder du erfüllst dein Tagesziel.");return false}dailyGoal(true);shop.evening=true;settleWages();Extend.emit("dayEnd",shop.day);shop.dayHistory=[...(shop.dayHistory||[]),{day:shop.day,sales:shop.daySales,revenue:shop.dayRevenue,target:shop.dayTarget,goal:goalInfo().label,met:shop.dayRewarded,wages:shop.wageStatement.filter(p=>p.paid).reduce((a,p)=>a+p.wage,0),unpaid:shop.unpaidNext.slice()}].slice(-30);change("Feierabend! Plane deinen nächsten Tag im Tagesbuch.");return true}
function startDay(planId){if(guidedPractice()||!shop.evening)return false;let next=shop.day+1,c=Campaign.choosePlan(s.campaign,next,planId);if(!c)return false;s.campaign=c;shop.day=next;shop.unpaidStaff=shop.unpaidNext.slice();shop.unpaidNext=[];shop.evening=false;shop.dayElapsed=0;shop.daySales=0;shop.dayRevenue=0;shop.dayLost=0;chooseDayGoal(next,shop.rep);estate().paused=false;shop.dayRewarded=false;shop.spawnTimer=Folk.has("doorlight")?5000:12000;if(Folk.has("hours"))shop.rep++;change("Tag "+next+" beginnt · "+Campaign.activePlan(c,next).name);const mood=Folk.mood();if(mood)toast(mood.text);Extend.emit("dayStart",next);return true}
function refreshDayClock(){let remaining=Math.max(0,Math.ceil((DAY_LENGTH-shop.dayElapsed)/1000)),clock=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,"0")}`;if($("dayClock"))$("dayClock").textContent=shop.evening?"Abend":introActive()||guidedPractice()?"Einführung":clock;if($("dayNumber"))$("dayNumber").textContent=shop.day;document.querySelectorAll("[data-day-clock]").forEach(el=>el.textContent=clock);let e=document.querySelector('[data-ui="endday"]');if(e)e.disabled=shop.dayElapsed<60000&&!shop.dayRewarded;}
function amountLedger(kind,amount){if(!Number.isFinite(amount)||amount<=0)return;const d=shop.ledger[shop.day]||(shop.ledger[shop.day]={income:0,wages:0,purchases:0,served:0,lost:0});d[kind]=(d[kind]||0)+amount}
function settleWages(){
 if(TRAINING_MODE)return;
 shop.unpaidNext=[];shop.wageStatement=[];
 const staff=Enterprise.roster(shop).sort((a,b)=>a.wage-b.wage);
 for(const p of staff){if(p.role==="idle"||shop.unpaidStaff.includes(p.id)){shop.wageStatement.push({id:p.id,name:p.name,wage:0,paid:true,paused:true});continue}const paid=s.gold>=p.wage;if(paid){s.gold-=p.wage;amountLedger("wages",p.wage)}else shop.unpaidNext.push(p.id);shop.wageStatement.push({id:p.id,name:p.name,wage:p.wage,paid})}
 if(staff.length)rewardNotice("Tageslöhne: "+n(shop.wageStatement.filter(p=>p.paid).reduce((a,p)=>a+p.wage,0))+" Gold"+(shop.unpaidNext.length?" · "+staff.filter(p=>shop.unpaidNext.includes(p.id)).map(p=>p.name).join(", ")+" pausiert morgen.":""));
}
function wagesHTML(){let staff=Enterprise.roster(shop);if(!staff.length)return "";const due=p=>p.role==="idle"||shop.unpaidStaff.includes(p.id)?0:p.wage;const total=shop.evening?shop.wageStatement.filter(p=>p.paid).reduce((z,p)=>z+p.wage,0):staff.reduce((z,p)=>z+due(p),0);return '<h3>Tageslöhne</h3>'+staff.map(p=>{let entry=shop.evening?shop.wageStatement.find(x=>x.id===p.id):null;return row("♟",p.name,n(entry?.wage??due(p))+" Gold / Tag"+(entry?(entry.paused?" · Pause (kein Lohn)":entry.paid?" · Bezahlt":" · Morgen pausiert"):(p.role==="idle"?" · Pause (kein Lohn)":shop.unpaidStaff.includes(p.id)?" · Heute pausiert":"")))}).join("")+'<p class="caption">'+(shop.evening?"Heute bezahlt: ":"Abends fällig: ")+n(total)+' Gold. Helfer in Pause erhalten keinen Lohn. Bei zu wenig Gold pausieren sie am Folgetag.</p>'}
function daybookHTML(){let goal=goalInfo(),plan=dayPlan(),prev=(shop.dayHistory||[]).slice(-5).reverse(),canEnd=shop.dayElapsed>=60000||shop.dayRewarded;return `<div class="campaign-hero"><span class="eyebrow">${shop.evening?"ABENDPLANUNG":"GESCHÄFTSTAG"}</span><h3>Tag ${shop.day}</h3>${Folk.moodHTML()}${shop.evening?"<p>Der Laden ist geschlossen. Kunden warten bis morgen. Du kannst mit den verbleibenden Tages-Chargen brauen, ernten und Fernaufträge versenden. Umbauten brauchen die nötigen Voraussetzungen.</p>":'<p>Bis Ladenschluss: <b data-day-clock></b> · '+timeRules()+' Bei erfülltem Tagesziel oder nach einer Minute schließt du früher. Bei stehender Uhr gelten Tageslimits.</p>'}<div class="kv"><span>${shop.daySales===1?"Kunde bedient":"Kunden bedient"}</span><b>${shop.daySales}</b></div><div class="kv"><span>Tagesumsatz</span><b>${n(shop.dayRevenue)} ◈</b></div><div class="kv"><span>${goal.label}</span><b>${n(Math.min(goal.progress,goal.target))}/${n(goal.target)}</b></div><div class="list-progress"><i style="width:${Math.min(100,goal.progress/goal.target*100)}%"></i></div><p>${goalStatus()}${goal.perfect&&!goal.failed&&!shop.dayRewarded?" · "+rewardText(goal.bonus):""}${plan?.name?" · Schwerpunkt: "+plan.name:""}</p></div>${wagesHTML()}${shop.evening?`<h3>Abendliche Investitionen</h3><p>Umbauten sind abends möglich, wenn Ruf, Voraussetzungen, Gold und Forschung ausreichen.</p>${uiButton("go:research","Zum Ausbau gehen",false,"block secondary")+uiButton("go:builder","Zum Baumeister im Dorf",false,"block secondary")}<h3>Schwerpunkt für Tag ${shop.day+1}</h3><p>Wähle, wie dein Betrieb morgen arbeitet. Der Bonus gilt für den ganzen kommenden Tag.</p>${Campaign.dayPlans.map(p=>row(p.icon,p.name,p.desc,uiButton("nextday:"+p.id,"Tag beginnen",false,"block"))).join("")}`:uiButton("endday","Feierabend machen",!canEnd,"block secondary")}${prev.length?`<h3>Letzte Geschäftstage</h3>${prev.map(d=>row(d.met?"✓":"☀","Tag "+d.day,quantityLabel(d.sales,"Verkauf","Verkäufe")+" · "+n(d.revenue)+" Gold · Löhne "+n(d.wages||0)+" Gold · "+(d.met?"Ziel erfüllt":"Tagesziel offen"))).join("")}`:""}`}
function checkMilestones(){if(TRAINING_MODE)return false;let changed=false;for(let m of MILESTONES){if(!shop.milestones.includes(m.id)&&m.value()>=m.goal){shop.milestones.push(m.id);s.gold+=m.gold;amountLedger("income",m.gold);s.rp+=m.rp;rewardNotice("Meilenstein: "+m.title+" · "+rewardText(m));celebrate("milestone",m.title,rewardText(m));changed=true}}return changed}
function change(message,place,particle,reward=false){if(message){toast(message,{reward});log(message)}if(world&&place&&particle){let exterior=world.inCourtyard,st=(exterior?world.currentStations():STATIONS).find(s=>s.id===place);if(st){world.particle(st.x,st.y,particle);if(place==="brew"||place==="refine")window.alchemistPlayEffect?.(particle.includes("Start")?place==="brew"&&shop.devices.brew?.mode||"brew":"collect");else if(place==="herbs"||place.startsWith("plot"))window.alchemistPlayEffect?.("garden")}}if(tutorialAdvance()&&TRAINING_MODE&&tutorialStage()>=LESSONS.length)closeDrawer();checkMilestones();dailyGoal();checkRankCelebrations();save();updateHUD();renderDrawer()}


// ----- production.js -----
"use strict";
// Ernten, Brauen, Veredeln, Großhandel.
function gather(amount){s.materials[0]+=Math.min(amount,plantRoom(0))}
const gatherLeft=()=>Math.max(0,5-(dailyLimits().wild||0));
const canGather=()=>gatherLeft()>0;
const gatherAmount=()=>gatherLeft()*manualYield();
const gatherLabel=()=>canGather()?"❧ Mondmoos sammeln · +"+gatherAmount():"Heute gesammelt · morgen wieder";
function gatherAtStation(){if(!canGather()){toast("Das wilde Mondmoos wächst morgen nach.");openDrawer("herbs");return false}const amount=Math.min(gatherAmount(),plantRoom(0));if(!amount){toast("Lager voll: Mondmoos ("+PLANT_CAP+"). Verbrauche erst etwas.");return false}s.lastGather=Date.now();gather(amount);dailyLimits().wild=5;change("Tagesvorrat Mondmoos gesammelt: +"+amount+".","herbs","+"+amount+" ❧");return true}
function consume(r,q){s.materials[r.a]-=q;s.materials[r.b]-=q}
function creditBase(id,mode,q,{silent=false,yieldCount=null,strict=true}={}){let r=baseRecipe(id),fresh=!s.known.includes(id),qty=yieldCount??yieldFor(r,mode)*q,beforeXP=s.xp,beforeRP=s.rp;if(fresh&&id!==1&&!revealed(id))(shop.ownMixes||=[]).push(id);changeBag(id,qty);if(strict&&mode!==r.mode){const hint=brewSense(mode,r.mode);if(!resonanceKnown(id))shop.resonanceHints[id]=hint;s.last={id,fresh:false,perfect:false,q:qty};if(!silent)log("Unvollkommene Resonanz: "+hint+" Kein EP- oder Forschungsgewinn.");return {r,qty,fresh:false}}s.experiments+=q;s.xp+=(fresh?25:5)+5*(q-1);s.rp+=Math.round(((fresh?12:2)+2*(q-1))*(1+.25*sl("academy")));if(fresh)s.known.push(id);if(mode===r.mode){if(!shop.resonanceVerified.includes(id))shop.resonanceVerified.push(id);delete shop.resonanceHints[id]}else if(!resonanceKnown(id)){shop.resonanceHints[id]=brewSense(mode,r.mode);if(!silent)log(shop.resonanceHints[id])}s.last={id,fresh,perfect:mode===r.mode,q:qty};if(!silent)log((fresh?"Neue Entdeckung: ":"Hergestellt: ")+r.name+" ×"+qty);if(fresh)celebrate("recipe",r.name,(!template(id)?"Deine eigene Entdeckung. Kein Buch kennt sie, also merk sie dir gut. · ":"")+qty+" × hergestellt · "+rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}));return {r,qty,fresh}}
// Das vierte Glas: Der erste Kessel des Tages zieht schneller.
function fourthGlass(){if(!Folk.has("fourth")||shop.fourthDay===shop.day)return 1;shop.fourthDay=shop.day;return .5}
function startBase(){if(!trainingAllows(1))return false;let r=currentRecipe(),mix=currentMix(),q=clamp(selectedBatch,1,maxBatch());if(shop.devices.brew)return false;const blocked=brewBlockReason(q);if(blocked){toast(blocked);return false}
 if(TRAINING_MODE&&tutorialStage()===1&&(r?.id!==1||s.mode!=="Fluss")){toast("Für das Tutorial: Mondmoos, Sternensalz und Fluss wählen.");return false}
 if(!bagFits(brewSpace(q))){toast("Rucksack zu voll. Räume Elixiere ein oder wähle weniger Chargen.");return false}
 if(!productionAllowed("brew",q)){toast("Für heute keine weiteren Pausen-Chargen. Öffne den Laden oder beginne einen neuen Tag.");return false}
 const result=planExperiment(r,s.mode);if(!result)return false;
 recordProduction("brew",q);consume(mix,q);let now=Date.now(),focus=focusCharges();if(focus)shop.focus.left=focus-1;
 // One result per batch, rolled once at start and stored in the save.
 shop.devices.brew={kind:result==="success"?"base":"experiment",id:r?.id??null,mode:s.mode,mix:[mix.a,mix.b],q,resonanceRule:16,reservedSpace:result==="hint"?0:brewSpace(q),yield:result==="success"?yieldFor(r,s.mode)*q:result==="hint"?0:q,outcome:result,start:now,end:now+duration()*Math.pow(q,.65)*(focus?FOCUS_COST.factor:1)*fourthGlass()};
 s.lastBrew={mix:[mix.a,mix.b],mode:s.mode,batch:q};s.brewBatch=q;
 // Leave the selected mixture in place. Picking a new material still replaces both slots.
 change("Der Kessel arbeitet: "+(knownMix(r)?r.name:"Unbekannte Mischung"),"brew","⚗ Start");closeDrawer();return true
}
const revealed=id=>isBase(id)?TEST_MODE&&s.campaign.testUnlockAll||Forest.recipeUnlocked(shop,id)||s.known.includes(id)||Campaign.revealed(s.campaign,id):shop.discovered.includes(id)||Campaign.revealed(s.campaign,id);
const refineAvailable=r=>!!r&&sl("refinery")&&shop.rep>=r.rep&&(TRAINING_MODE||revealed(r.id));
const refineMax=()=>1+2*sl("refinebatch");
function startRefine(idx){if(!trainingAllows(-1))return false;let r=SPECIAL[idx],q=clamp(selectedRefineBatch,1,refineMax());if(!refineAvailable(r)||shop.devices.refine||bag(r.a)<q||bag(r.b)<q)return false;if(!bagFits(refineSpace(q),null,2*q)){toast("Rucksack zu voll für die Veredelung. Räume Elixiere ein.");return false}if(!productionAllowed("refine",q)){toast("Für heute keine weiteren Pausen-Veredelungen. Öffne den Laden oder beginne einen neuen Tag.");return false}recordProduction("refine",q);changeBag(r.a,-q);changeBag(r.b,-q);let now=Date.now();shop.devices.refine={kind:"special",id:r.id,start:now,end:now+Math.max(1800,(6500-level("crucible")*500)*Math.pow(.88,sl("crystal")))*Math.pow(q,.65),q,yield:q*(sl("apparatus")?2:1)};change("Veredelung gestartet.","refine","⚱ Start");closeDrawer();return true}
function collectDevice(key){if(!trainingAllows(2))return false;let d=shop.devices[key];if(!d||Date.now()<d.end)return false;Extend.emit("brewed",{...d,key});
 if(d.questId==="ilvi")return key==="brew"&&MissionUI.collect();
 if(d.kind==="quest"){if(key!=="brew"||!Story.finish(shop,d.questId))return false;shop.devices[key]=null;change("Sonderelixier abgeholt: "+Story.byId(d.questId).recipe+" · in der Auftragstasche",key,"✦",true);return true}
 if(d.kind==="experiment"){
  if(key==="brew"&&d.outcome==="hint"){
   const r=baseRecipe(d.id);if(!r)return false;const hint=brewSense(d.mode,r.mode);
   shop.devices[key]=null;shop.failedExperiments+=d.q;const k=failureKey(d.mix||[r.a,r.b],d.mode);if(k){const rec=shop.failedMixes[k]||(shop.failedMixes[k]={slag:0,odd:0,hint:0});rec.hint=(rec.hint||0)+d.q}
   if(!resonanceKnown(r.id))shop.resonanceHints[r.id]=hint;
   change("Falsche Resonanz: "+hint+" Kein Elixier, keine Entdeckung oder Forschung.",key,"⚗",true);return true
  }
  if(key!=="brew"||!Object.hasOwn(BYPRODUCTS,d.outcome))return false;
  const product=BYPRODUCTS[d.outcome],q=d.q,r=baseRecipe(d.id);
  shop.devices[key]=null;shop.byproducts[d.outcome]+=q;shop.failedExperiments+=q;
  // Older running jobs recorded recipe IDs, or the most recent brew selection.
  const mix=d.mix||(r?[r.a,r.b]:s.lastBrew?.mode===d.mode?s.lastBrew.mix:null),keyForMix=failureKey(mix,d.mode);
  if(mix)setTimeout(()=>toast(BASE.some(x=>[x.a,x.b].sort().join()===[...mix].sort().join())?"Kurz hat es gefunkelt: Diese zwei passen zusammen. Versuch es noch einmal, vielleicht in anderer Resonanz.":"Die beiden Stoffe bleiben sich fremd. Hier hilft keine Resonanz, nimm eine andere Zutat."),900);
  if(keyForMix){const seen=shop.failedMixes[keyForMix]||(shop.failedMixes[keyForMix]={slag:0,odd:0});seen[d.outcome]+=q}
  let hint="Die beiden wenden sich voneinander ab.";
  if(r&&!resonanceKnown(r.id)&&d.mode!==r.mode){hint=brewSense(d.mode,r.mode);shop.resonanceHints[r.id]=hint}
  change("Experiment misslungen: "+product.name+" ×"+q+" · "+hint+" Im Rucksack nutzbar.",key,"+"+q+" "+product.icon,true);return true
 }
 if(!bagFits(d.yield,key)){if(!backgroundTick)toast("Rucksack voll. Dein fertiges Elixier bleibt im Gerät.");return false}
 let r=ITEMS[d.id],q=d.yield,beforeXP=s.xp,beforeRP=s.rp,studyEligible=false;if(d.kind==="base"){let v=creditBase(d.id,d.mode,d.q,{yieldCount:q,strict:d.resonanceRule===16});q=v.qty;studyEligible=v.fresh&&d.mode===r.mode}else{changeBag(d.id,q);const fresh=!shop.discovered.includes(d.id);if(fresh)shop.discovered.push(d.id);s.xp+=(fresh?40:8)+8*((d.q||1)-1);s.rp+=Math.round(((fresh?22:3)+3*((d.q||1)-1))*(1+.25*sl("academy")));log((fresh?"Meisterrezept entdeckt: ":"Veredelt: ")+r.name);if(fresh)celebrate("recipe",r.name,q+" × hergestellt · "+rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}))}shop.devices[key]=null;const craftReward=rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP});if(studyEligible)studyReward(d.id);if(d.kind==="base")forgetSecretSelection();change("Abgeholt: "+r.name+" ×"+q+(d.kind==="base"&&d.mode!==r.mode&&d.resonanceRule===16?" · Falsche Resonanz: kein EP/Forschung":d.kind==="base"&&resonanceHint(r)?" · "+resonanceHint(r):"")+" · "+craftReward,key,"+"+q+" "+r.icon,!backgroundTick);return true}
function offline(){
 let now=Date.now(),since=Math.max(0,Math.min(7200000,now-(s.lastAt||now)));
 if(s.job){const j=s.job,qty=yieldFor(baseRecipe(j.id),j.mode);if(j.end<=now&&bagFits(qty)){creditBase(j.id,j.mode,1,{silent:true,strict:false});s.job=null}else if(!shop.devices.brew){shop.devices.brew={kind:"base",id:j.id,mode:j.mode,q:1,yield:qty,start:j.start,end:j.end};s.job=null}}
 if(!guidedPractice()){
  let attempts=level("automaton")&&s.autoRecipe!==null&&s.known.includes(s.autoRecipe)&&resonanceKnown(s.autoRecipe)?Math.min(800,Math.floor(since/duration())):0,produced=0;
  while(attempts-->0){let r=baseRecipe(s.autoRecipe);if(!autoProduce(r,true))break;produced++}
  if(produced)rewardNotice("Offline: "+produced+" automatische Chargen (ohne EP/Forschung).");
  if(sl("bottler"))for(let key of ["brew","refine"]){if(shop.devices[key]?.end<=now)collectDevice(key)}
 }
 s.lastAuto=now;shop.lastAutoBrew=now;save()
}
function wholesale(id,all){if(!trainingAllows(-1))return;if(!ITEMS[id]||bag(id)<=0)return;let q=all?bag(id):1;let g=wholesaleQuote(id,q);dailyLimits().wholesale[id]=wholesaleSold(id)+q;changeBag(id,-q);s.gold+=g;amountLedger("income",g);s.sold+=q;change(ITEMS[id].name+" verkauft. +"+n(g)+" Gold","guild","+"+n(g)+" ◈")}


// ----- upgrades.js -----
"use strict";
// Ausbauten kaufen.
function cost(u){return {gold:Math.ceil(.75*u.price*Math.pow(u.step,level(u.id))),rp:Math.ceil(u.rp*Math.pow(u.step,level(u.id)))}}
function allowed(u){return shop.rep>=(u.rep||0)&&u.requires.every(id=>level(id)>0)&&(!u.all||recipes.every(r=>s.known.includes(r.id)))}
const PURCHASE_TYPES=new Set(["buy","shopbuy","staffhire","stafftrain","gardenbuild","gardenextend","buildannex","marketbuy","showcase"]);
let purchaseLockedUntil=0,purchaseDrawer=null,purchaseTimer=null;
const purchaseLockActive=()=>REAL_NOW()<purchaseLockedUntil;
function syncPurchaseLock(){
 if(!purchaseLockActive())return;
 document.querySelectorAll("[data-ui]").forEach(b=>{if(PURCHASE_TYPES.has(b.dataset.ui?.split(":")[0]))b.disabled=true});
}
function performPurchase(fn){
 if(purchaseLockActive())return false;
 purchaseDrawer=drawer;purchaseLockedUntil=REAL_NOW()+1000;
 // Der neue Stand erscheint sofort; nur die Kaufknöpfe ruhen eine Sekunde, damit kein Doppelklick zweimal kauft.
 let done;try{done=fn()}catch(err){purchaseLockedUntil=0;purchaseDrawer=null;throw err}
 if(!done){purchaseLockedUntil=0;purchaseDrawer=null;drawerHTMLCache=null;renderDrawer(true);return false}
 drawerHTMLCache=null;renderDrawer(true);updateHUD();syncPurchaseLock();window.alchemistSyncDrawerPrimary?.();
 clearTimeout(purchaseTimer);purchaseTimer=setTimeout(()=>{purchaseLockedUntil=0;purchaseDrawer=null;drawerHTMLCache=null;renderDrawer(true);updateHUD()},1000);
 return true
}
function buyLegacy(id){if(!trainingAllows(5)||TRAINING_MODE&&tutorialStage()===5&&id!=="satchel")return;let u=upgrades.find(z=>z.id===id);if(!u||!allowed(u)||level(id)>=u.max)return;let c=cost(u);if(s.gold<c.gold||s.rp<c.rp)return;s.gold-=c.gold;amountLedger("purchases",c.gold);s.rp-=c.rp;s.up[id]=level(id)+1;change(u.name+" verbessert.","research","✧");return true}
const shopCost=u=>({gold:Math.ceil(u.price*Math.pow(u.step||1,sl(u.id))),rp:Math.ceil(u.rp*Math.pow(u.step||1,sl(u.id)))});
function shopUpgradeAllowed(u){return shop.rep>=u.rep&&(!u.req||sl(u.req))&&(!u.evening||shop.evening)}
function buyShop(id){if(!trainingAllows(-1))return;let u=STORE_UP.find(z=>z.id===id);if(!u||sl(id)>=(u.max||1)||!shopUpgradeAllowed(u))return;let c=shopCost(u);if(s.gold<c.gold||s.rp<c.rp)return;s.gold-=c.gold;amountLedger("purchases",c.gold);s.rp-=c.rp;shop.up[id]=sl(id)+1;if(id==="refinery"&&!s.campaign.scrolls.includes(15))s.campaign.scrolls.push(15);if(id==="greenhouse"){if(!gardenState().built){gardenState().built=true;gardenState().beds=4}if(!s.campaign.seeds.includes(5))s.campaign.seeds.push(5)}if(id==="storage")villageState().annex=Math.max(1,villageState().annex);if(id==="warehouse")villageState().annex=Math.max(villageState().annex,Math.min(3,sl("warehouse")+1));change(u.name+(["restocker","clerk"].includes(id)?" eingestellt!":" verbessert!")+(id==="refinery"?" · Rezeptrolle: Auroradestillat.":""),"research","✦ Upgrade");return true}
// A permanent, purely decorative project. It uses existing purchase/ledger/save
// machinery, leaves the 27 normal upgrade types and all bonuses untouched.
function showcaseStage(){return Workshop.stages[Workshop.showcaseLevel(shop)]||null}
function buyShowcase(requested){
 if(!trainingAllows(-1)||!near("research"))return false;
 const st=showcaseStage();if(!st||st.level!==requested||shop.rep<st.rep||!sl(st.req)||!shop.evening||s.gold<st.gold)return false;
 s.gold-=st.gold;amountLedger("purchases",st.gold);shop.up.showcase=st.level;
 change(st.name+" fertig! Die Theke wurde umgestaltet.","research","✦");
 return true;
}
function showcaseHTML(){
 if(shop.rep<45&&!Workshop.showcaseLevel(shop))return "";
 const st=showcaseStage(),l=Workshop.showcaseLevel(shop);
 if(!st)return '<div class="showcase-card"><h3>Gildenausstattung · 3/3</h3><p>Deine Meistertheke ist vollständig ausgestattet.</p>'+Workshop.preview("showcase")+'</div>';
 const req=STORE_UP.find(u=>u.id===st.req),needs=[];
 if(shop.rep<st.rep)needs.push("Ruf "+shop.rep+"/"+st.rep);
 if(!sl(st.req))needs.push(req.name);
 if(!shop.evening)needs.push("Feierabend");
 if(s.gold<st.gold)needs.push(n(st.gold-s.gold)+" Gold fehlen");
 return '<div class="showcase-card"><h3>Gildenausstattung · '+l+'/3</h3><p class="caption">Freiwillige Verschönerung deiner Theke, ohne Verkaufs- oder Forschungsbonus.</p>'+row("✦",st.name,st.desc+(needs.length?" · Benötigt: "+needs.join(" · "):""),uiButton("showcase:"+st.level,n(st.gold)+" ◈ · Ausstatten",needs.length>0,"block secondary"))+(st.level===1?Workshop.preview("showcase"):"")+'</div>';
}


// ----- skilltree.js -----
"use strict";
// Der Skilltree: alle dauerhaften Verbesserungen als gewachsener Baum.
// Preise, Bedingungen und Wirkung stehen weiter in economy.js und recipes.js. Hier steht nur, wo ein Knoten wächst.
const Skilltree=(()=>{
 const BRANCH=[
  {id:"garden",name:"Garten & Rohstoffe",icon:"🌱",x:1,tone:"#8fae5a"},
  {id:"kettle",name:"Kessel & Lager",icon:"⚗",x:4,tone:"#5fb6a2"},
  {id:"refine",name:"Veredelung",icon:"✦",x:6.5,tone:"#a886c9"},
  {id:"trade",name:"Verkauf",icon:"◈",x:8.5,tone:"#d9ab4f"},
  {id:"staff",name:"Helfer",icon:"♟",x:10.5,tone:"#c98662"}
 ];
 // [Spalte, Höhe, Ast, kurzer Name]
 const PLACE={
  satchel:[1,1,"garden","Sammelkorb"],supplier:[0,1,"garden","Liefervertrag"],apprentice:[1,2,"garden","Werkzeug"],golem:[1,3,"garden","Handelskarren"],greenhouse:[2,4,"garden","Silberhaus"],
  crucible:[3,1,"kettle","Ewigglut"],atelier:[3,2,"kettle","Atelier"],automaton:[3,4,"kettle","Automat"],master:[3,5,"kettle","Meisterlabor"],
  batch:[4,1,"kettle","Doppelkessel"],storage:[4,2,"kettle","Warenlager"],apparatus:[4,3,"kettle","Apparatur"],crystal:[4,5,"kettle","Kristallherd"],sanctuary:[4,6,"kettle","Sphärenlabor"],academy:[4,7,"kettle","Akademie"],
  bottler:[5,2,"kettle","Abfüllung"],warehouse:[5,4,"kettle","Gildenlager"],
  refinery:[6,1,"refine","Werkstatt"],refinebatch:[6,4,"refine","Kaskade"],ambassador:[7,3,"refine","Konzession"],merchant:[7,5,"refine","Kontor"],
  lens:[8,1,"trade","Linse"],trade:[8,2,"trade","Gildenhandel"],window:[9,1,"trade","Schaufenster"],showcase:[9,4,"trade","Goldtheke"],
  restocker:[10,1,"staff","Regalhilfe"],clerk:[11,2,"staff","Ladenhelfer"],masterstaff:[11,6,"staff","Gildenmeister"]
 };
 const COLS=12,ROWS=8,CX=86,CY=78;
 const px=x=>x*CX+CX/2,py=r=>(ROWS-1-r)*CY+46;
 let chosen=null,left=null,top=null;
 const entries=()=>{const g=researchEntries();return [...g.ready,...g.next,...g.later,...g.owned]};
 function showcaseEntry(){
  const l=Workshop.showcaseLevel(shop),st=showcaseStage(),max=Workshop.stages.length,ready=!!st&&shop.rep>=st.rep&&!!sl(st.req)&&shop.evening&&s.gold>=st.gold;
  return {u:{id:"showcase",name:"Gildenausstattung",icon:"❖",rep:st?.rep||0,max},l,full:!st,ready,eligible:ready,parents:[]};
 }
 const parentsOf=x=>x.u.id==="showcase"?[]:x.kind==="labor"?x.u.requires:x.u.req?[x.u.req]:[];
 const owned=id=>id==="showcase"?Workshop.showcaseLevel(shop)>0:upgrades.some(u=>u.id===id)?level(id)>0:sl(id)>0;
 const pick=list=>list.find(x=>x.u.id===chosen)||null;
 const suggestion=()=>{const g=researchEntries();return (g.ready[0]||g.next[0]||g.owned[0])?.u.id};
 // Äste: Stamm unten, jeder Ast wächst zu seinem Zeichen und von dort zu den Knoten.
 function branchPath(x1,y1,x2,y2){const m=(y1+y2)/2;return x1===x2?"M"+x1+" "+y1+"V"+y2:"M"+x1+" "+y1+"C"+x1+" "+m+" "+x2+" "+m+" "+x2+" "+y2}
 function edges(list){
  // Das Holz ist ein gemaltes Bild. Gekaufte Äste zeigt es hell, alle anderen im Schatten.
  const floor=py(0),trunk=px(5.5),ground=ROWS*CY+16,W=COLS*CX,H=ROWS*CY+92;let lit="",glow="",leaves="",cross="";
  const add=(d,on,w,tone)=>{if(on){lit+='<path d="'+d+'" style="stroke-width:'+(w+16)+'"/>';glow+='<path d="'+d+'" class="st-sap" style="stroke:'+tone+'"/>'}};
  for(const b of BRANCH){const on=list.some(x=>PLACE[x.u.id]?.[2]===b.id&&x.l>0),bx=px(b.x),d="M"+trunk+" "+ground+"C"+trunk+" "+(floor+20)+" "+(trunk+(bx-trunk)*.35)+" "+(floor+58)+" "+bx+" "+floor;add(d,on,15,b.tone)}
  for(const x of list){const [cx,r,b]=PLACE[x.u.id],br=BRANCH.find(z=>z.id===b),ps=parentsOf(x).filter(p=>PLACE[p]);
   const main=ps.find(p=>PLACE[p][2]===b),from=main?[px(PLACE[main][0]),py(PLACE[main][1])]:[px(br.x),py(0)],on=x.l>0,d=branchPath(from[0],from[1],px(cx),py(r));
   add(d,on,main?7:9,br.tone);
   for(const p of ps)if(p!==main){const q=PLACE[p];cross+='<path class="st-cross'+(owned(p)?" on":"")+'" d="'+branchPath(px(q[0]),py(q[1]),px(cx),py(r))+'"/>'}
   if(on)for(let i=0;i<Math.min(6,2+x.l);i++){const a=i*2.4+cx,lx=px(cx)+Math.cos(a)*(35+i%2*5),ly=py(r)+Math.sin(a)*(31+i%3*3);leaves+='<path class="st-leaf" style="fill:'+(i%2?"#7f9d4e":"#5f8242")+'" transform="translate('+lx.toFixed(1)+" "+ly.toFixed(1)+") rotate("+Math.round(a*57)+')" d="M0-7C5-4 5 3 0 8C-5 3-5-4 0-7Z"/>'}
  }
  const wood='<image href="assets/skilltree-baum.webp" width="'+W+'" height="'+H+'"';
  return '<svg class="st-lines" viewBox="0 0 '+W+" "+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><mask id="stLit" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'"><g class="st-lit">'+lit+'<ellipse cx="'+trunk+'" cy="'+(ground+22)+'" rx="95" ry="52"/></g></mask>'+wood+' class="st-shade"/>'+wood+' mask="url(#stLit)"/>'+cross+glow+leaves+"</svg>";
 }
 const stateOf=x=>x.full?"owned":x.ready?"ready":x.l>0?"grown":x.eligible?"near":"locked";
 const STATE={owned:"vollständig",ready:"jetzt möglich",grown:"weiter ausbaubar",near:"bald bezahlbar",locked:"noch verschlossen"};
 function nodeHTML(x,sel){
  const [cx,r,b,label]=PLACE[x.u.id],st=stateOf(x),max=x.u.max||1;
  return '<button type="button" class="st-node '+st+(sel?" chosen":"")+'" data-ui="skill:'+x.u.id+'" data-skill="'+x.u.id+'" aria-pressed="'+sel+'" aria-label="'+x.u.name+" · "+STATE[st]+'" style="left:'+px(cx)+"px;top:"+py(r)+"px;--tone:"+BRANCH.find(z=>z.id===b).tone+'"><span class="st-gem"><span class="st-icon">'+x.u.icon+"</span></span>"+(max>1?'<span class="st-pips">'+Array.from({length:max},(_,i)=>"<b"+(i<x.l?' class="on"':"")+"></b>").join("")+"</span>":"")+'<span class="st-name">'+label+"</span></button>";
 }
 function conditions(x){
  if(x.u.id==="showcase"||x.full)return "";
  const u=x.u,need=[],mark=(ok,t)=>need.push('<li class="'+(ok?"ok":"")+'"><span class="st-mark">'+(ok?"✓":"·")+"</span><span>"+t+"</span></li>");
  for(const p of parentsOf(x)){const z=[...upgrades,...STORE_UP].find(z=>z.id===p);mark(owned(p),z.name)}
  if(u.all)mark(x.miss.every(m=>!/Grundrezepte/.test(m)),"Alle 15 ursprünglichen Grundrezepte");
  if(u.rep)mark(shop.rep>=u.rep,"Ruf "+Math.min(shop.rep,u.rep)+"/"+u.rep);
  mark(s.gold>=x.c.gold,"Gold "+n(Math.min(s.gold,x.c.gold))+"/"+n(x.c.gold));
  if(x.c.rp)mark(s.rp>=x.c.rp,"Forschung "+n(Math.min(s.rp,x.c.rp))+"/"+n(x.c.rp));
  if(u.evening)mark(shop.evening,"Nur nach Feierabend");
  return '<ul class="st-needs">'+need.join("")+"</ul>";
 }
 function detailHTML(x){
  if(x.u.id==="showcase")return showcaseHTML()||'<div class="showcase-card"><h3>Gildenausstattung · 0/3</h3><p>Eine freiwillige Verschönerung deiner Theke. Der erste Schritt öffnet sich ab 60 Ruf mit der Meisterapparatur.</p></div>';
  return researchCard(x,true)+conditions(x);
 }
 function html(){
  const list=[...entries(),showcaseEntry()],g=researchEntries();
  if(!chosen||!pick(list))chosen=suggestion();
  const x=pick(list),done=list.reduce((a,z)=>a+z.l,0),all=list.reduce((a,z)=>a+(z.u.max||1),0);
  return '<div class="skilltree"><div class="st-view" tabindex="0" role="group" aria-label="Skilltree"><div class="st-canvas" style="width:'+COLS*CX+"px;height:"+(ROWS*CY+92)+'px">'+edges(list)+
   BRANCH.map(b=>'<div class="st-root" style="left:'+px(b.x)+"px;top:"+py(0)+"px;--tone:"+b.tone+'"><span class="st-icon">'+b.icon+'</span><span class="st-label">'+b.name+"</span></div>").join("")+
   list.map(z=>nodeHTML(z,z===x)).join("")+'</div></div><aside class="st-side"><p class="st-count">'+done+" / "+all+" Stufen gewachsen</p>"+detailHTML(x)+
   (g.ready.length?'<h3>Jetzt möglich</h3><div class="st-ready">'+g.ready.map(z=>uiButton("skill:"+z.u.id,z.u.icon+" "+z.u.name,false,"small secondary")).join("")+"</div>":g.next.length?'<h3>Deine nächsten Ziele</h3><div class="st-ready">'+g.next.map(z=>uiButton("skill:"+z.u.id,z.u.icon+" "+z.u.name,false,"small ghost")).join("")+"</div>":"")+
   (TRAINING_MODE?"":'<div class="research-links">'+uiButton("staff","♟ Personal verwalten",false,"block secondary")+uiButton("daybook","Tagesbuch & Planung",false,"block secondary")+"</div>")+"</aside></div>";
 }
 function choose(id){if(!PLACE[id])return false;chosen=id;renderDrawer(true);return true}
 function center(view,smooth){const p=PLACE[chosen];if(!p)return;const x=px(p[0])-view.clientWidth/2,y=py(p[1])-view.clientHeight/2;if(smooth&&view.scrollTo)view.scrollTo({left:x,top:y,behavior:"smooth"});else{view.scrollLeft=x;view.scrollTop=y}}
 // Nach jedem Neuzeichnen bleibt der Ausschnitt stehen; mit der Maus lässt sich der Baum ziehen.
 function mounted(body){
  const view=body.querySelector?.(".st-view");if(!view?.addEventListener)return;
  if(left===null)center(view);else{view.scrollLeft=left;view.scrollTop=top}
  view.addEventListener("scroll",()=>{left=view.scrollLeft;top=view.scrollTop},{passive:true});
  let drag=null;
  view.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button===0)drag={x:e.clientX+view.scrollLeft,y:e.clientY+view.scrollTop,moved:false}});
  view.addEventListener("pointermove",e=>{if(!drag)return;const l=drag.x-e.clientX,t=drag.y-e.clientY;if(Math.abs(l-view.scrollLeft)+Math.abs(t-view.scrollTop)>5)drag.moved=true;if(drag.moved){view.scrollLeft=l;view.scrollTop=t}});
  for(const k of ["pointerup","pointerleave"])view.addEventListener(k,()=>{if(drag?.moved)view.addEventListener("click",e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true});drag=null;setTimeout(()=>0,0)});
 }
 function opened(){chosen=suggestion();left=top=null}
 return {html,choose,mounted,opened,PLACE,BRANCH,parentsOf};
})();


// ----- customers.js -----
"use strict";
// Auslage, Kunden, Verkauf.
function stock(id,requested){if(!trainingAllows(3))return;if(!ITEMS[id])return;let q=Math.min(requested,bag(id),stockCap()-total(shop.stock));if(q<=0){toast("Kein Platz oder keine Ware.");return}changeBag(id,-q);shop.stock[id]+=q;change(q+" × "+ITEMS[id].name+" eingeräumt.","shelf","+"+q+" ▥")}
function unstock(id){if(!trainingAllows(-1))return;let q=Math.min(shop.stock[id]||0,bagRoom());if(!q){toast("Rucksack voll oder keine Ware.");return}shop.stock[id]-=q;changeBag(id,q);change(q+" × "+ITEMS[id].name+" eingepackt.","shelf","−"+q+" ▥")}
// Wer ein Anliegen hat, bestellt nichts Bestimmtes. Diese Kunden berät nur der Spieler selbst.
const canServe=q=>!q.wish&&avail(q.item)>=q.qty,orderTitle=q=>q.wish?"Ein Anliegen":ITEMS[q.item].name+" ×"+q.qty,orderIcon=q=>q.wish?"❋":ITEMS[q.item].icon;
function pendingDemand(){let demand=Array(ITEMS.length).fill(0);for(let q of shop.queue)if(!q.wish)demand[q.item]+=q.qty;return demand}
function orderStockNeed(){let demand=pendingDemand();return demand.reduce((sum,want,id)=>sum+Math.min(bag(id),Math.max(0,want-shop.stock[id])),0)}
function stockOrders(silent=false){if(!trainingAllows(3))return 0;let demand=pendingDemand(),q=0,required=Math.max(0,orderStockNeed()-(stockCap()-total(shop.stock)));
 if(required){for(let i=0;i<ITEMS.length&&required>0;i++){let move=Math.min(required,Math.max(0,shop.stock[i]-demand[i]));shop.stock[i]-=move;changeBag(i,move);required-=move}}
 for(let customer of shop.queue){let id=customer.item,amount=Math.min(bag(id),Math.max(0,demand[id]-shop.stock[id]),stockCap()-total(shop.stock));if(amount>0){changeBag(id,-amount);shop.stock[id]+=amount;q+=amount}}
 if(q&&!silent)change(quantityLabel(q,"Elixier","Elixiere")+" für Bestellungen eingeräumt.","shelf","+"+q+" ▥");else if(!q&&!silent)toast("Keine offene Bestellung mit vorhandener Ware.");return q;
}
function stockAll(){if(!trainingAllows(3))return;let q=0;function add(i,requested){let size=Math.min(requested,bag(i),stockCap()-total(shop.stock));if(size>0){changeBag(i,-size);shop.stock[i]+=size;q+=size;}}let demand=Array(ITEMS.length).fill(0);for(let customer of shop.queue)demand[customer.item]+=customer.qty;for(let i=0;i<ITEMS.length;i++)add(i,Math.max(0,demand[i]-shop.stock[i]));let prev=-1;while(total(shop.stock)<stockCap()&&q!==prev){prev=q;for(let i=0;i<ITEMS.length;i++)add(i,5);}if(q)change(quantityLabel(q,"Elixier","Elixiere")+" in die Auslage gestellt.","shelf","+"+q+" ▥");else toast("Keine Ware oder Auslage voll.")}
const customerNames=["Lina","Marek","Yara","Dorian","Elara","Tarek","Iris","Niam","Rhea","Finn","Amara","Silas","Mira","Leif","Sven","Noor","Ari","Celia"];
const colors=["#9a695d","#697f9f","#82708e","#9b8a52","#567f6c","#b18b67","#6f947d","#886e4c"];
const CUSTOMER_PROFILES=Object.freeze({
 regular:{label:"",tipWindow:65000,tipRate:.10},
 urgent:{label:"Eilbestellung",tipWindow:45000,tipRate:.20},
 stockup:{label:"Vorratswunsch",tipWindow:90000,tipRate:.15},
 gift:{label:"Geschenkwunsch",tipWindow:60000,tipRate:.12},
 patient:{label:"Geduldiger Kunde",tipWindow:100000,tipRate:.08}
});
const profileFor=seq=>["regular","urgent","stockup","gift","patient"][Math.abs(seq)%5];
const quietTraffic=()=>!TRAINING_MODE&&estate().traffic==="quiet";
const patienceWarning=q=>!!q&&!quietTraffic()&&!shop.evening&&!introActive()&&!guidedPractice()&&q.patience>0&&q.patience<=30000;
const patienceText=q=>shop.evening?"Morgen":quietTraffic()?"∞":(patienceWarning(q)?"⚠ ":"")+Math.max(0,Math.ceil(q.patience/1000))+" s";
const customerPenalty=q=>q?.wish?0:shop.day<=PATIENCE_GRACE?0:Math.min(shop.rep,q?.traffic==="busy"?2:1);
function lostCustomerMessage(q,penalty){if(q.wish)return q.name+" geht leise wieder. Vielleicht ein andermal.";return q.name+(canServe(q)?" wurde nicht rechtzeitig bedient · Bestellung: ":" geht ohne ")+q.qty+" × "+ITEMS[q.item].name+(shop.day<=2?" · kein Rufverlust (Schonfrist Tag 1–2)":" · −"+penalty+" Ruf"+(penalty===0?" (bereits 0)":""))+"."}
const customerProfile=q=>CUSTOMER_PROFILES[q.profile]||CUSTOMER_PROFILES.regular;
const tipTime=q=>Math.max(0,(Number(q.tipWindow)||0)-(Number(q.waited)||0));
const tipAmount=q=>{if(tipTime(q)<=0)return 0;const r=ITEMS[q.item];return Math.max(0,Math.min(Math.round(r.price*q.qty*customerProfile(q).tipRate),2*r.price*q.qty-customerValue(r)*q.qty))};
const WORRIES=["Guten Tag! Die letzten Nächte waren lang.","Guten Tag! Bei mir zu Hause zieht es durch jede Ritze.","Guten Tag! Morgen habe ich einen schweren Weg vor mir.","Guten Tag! Meine Nachbarin schwört auf deine Fläschchen.","Guten Tag! Seit dem Regen will nichts mehr gelingen."];
function customerRequest(q){const name=ITEMS[q.item].name,qty=q.qty;
 if(q.wish)return Folk.wishOf(q).text;
 const past=Folk.recall(q);if(past&&q.profile!=="urgent")return past+"Heute bitte "+qty+" × "+name+".";
 if(q.forestRegular)return "Schön, dich wiederzusehen! Für den Wald brauche ich "+qty+" × "+name+".";
 if(q.profile==="urgent")return "Ich bin auf dem Sprung! "+qty+" × "+name+" wären wunderbar.";
 if(q.profile==="stockup")return "Ich fülle meine Vorräte auf. Bitte "+qty+" × "+name+".";
 if(q.profile==="gift")return "Ein Geschenk für einen Freund – bitte "+qty+" × "+name+".";
 if(q.profile==="patient")return "Ich habe Zeit. "+qty+" × "+name+" genügen mir.";
 const done=shop.story?.done||[],h=[...String(q.uid)].reduce((n,c)=>n+c.charCodeAt(0),0);
 if(h%3===0&&done.includes("lantern"))return "Seit die Waldlaterne wieder brennt, gehe ich den kurzen Weg. Ich hätte gerne "+qty+" × "+name+".";
 if(h%4===0&&done.includes("roots"))return "Die alte Esche treibt wieder aus, hast du gesehen? Bitte "+qty+" × "+name+".";
 return WORRIES[h%WORRIES.length]+" Hast du "+qty+" × "+name+"?";
}
const customerLabel=q=>[q.forestRegular?"Stammkunde · Waldrezept":"",q.qty>=5?"Großbestellung · mehr Zeit":"",q.profile?customerProfile(q).label:""].filter(Boolean).join(" · ");
function tipMarkup(q){return q.tipWindow&&tipText(q)?`<span class="customer-tip" data-tip="${q.uid}">${tipText(q)}</span>`:""}
function tipText(q){if(quietTraffic())return tipAmount(q)?"Trinkgeld bei schneller Bedienung":"";if(shop.evening)return "Trinkgeldfrist pausiert";const amount=tipAmount(q);return amount?"Trinkgeld +"+amount+" ◈ · "+Math.ceil(tipTime(q)/1000)+" s":tipTime(q)>0?"Verkaufsbonus ausgeschöpft":"Trinkgeldfrist vorbei"}

function spawnCustomer(){
 if((shop.evening||customerBreak())&&!guidedPractice())return false;
 if(TRAINING_MODE&&tutorialStage()<LESSONS.length){
  if(shop.queue.length||shop.served>0)return false;
  shop.queue.push({uid:"c0",name:"Lina",color:colors[0],item:1,qty:2,patience:180000});shop.customerIndex=1;return true;
 }
 if(shop.queue.length>=customerCapacity()||shop.day<3&&estate().traffic!=="busy"&&shop.queue.length>0)return false;
 let seq=shop.customerIndex++,id,qty;
 let demand=pendingDemand(),supply=r=>Math.max(0,shop.stock[r.id]+bag(r.id)-demand[r.id]);
 let stocked=ITEMS.filter(r=>supply(r)>0).sort((a,b)=>supply(b)-supply(a));
 if(!seq&&!s.known.length){id=1;qty=2}
 else{
  // Prefer existing stock, especially well-stocked products. Avoid overselling
  // a product already promised to other customers.
  let pool=[...new Set([...s.known,...shop.discovered])].filter(i=>ITEMS[i]&&(isBase(i)?template(i)||supply(ITEMS[i])>0:i<40?supply(ITEMS[i])>0||sl("refinery")>0:supply(ITEMS[i])>0));
  if(!pool.length)pool=[1];
  if(stocked.length&&Math.random()<.82){let choices=stocked.slice(0,Math.max(1,Math.min(4,stocked.length)));id=choices[Math.floor(Math.random()*choices.length)].id}
  else{let unreserved=pool.filter(i=>demand[i]===0);if(unreserved.length)pool=unreserved;id=pool[Math.floor(Math.random()*pool.length)]}
  if((shop.dayGoal.kind==="product"||shop.dayGoal.kind==="mood")&&!shop.dayRewarded&&!(shop.dayProductSales[shop.dayGoal.item]>=shop.dayTarget)&&!demand[shop.dayGoal.item])id=shop.dayGoal.item;
  qty=Enterprise.orderQty(shop,maxBatch(),!isBase(id),refineMax(),supply(ITEMS[id]));
 }
 let regular=null;
 if(!TRAINING_MODE&&!safePractice()&&Story.state(shop).done.length&&Forest.state(shop).regularDay!==shop.day){
  const pool=Forest.recipes.filter(r=>Forest.recipeUnlocked(shop,r.id)&&!shop.queue.some(q=>q.name===r.person)&&!demand[r.id]&&(supply(r)>0||[r.a,r.b].every(i=>(s.materials[i]||0)>0||Forest.isMaterial(i)&&Forest.left(shop,Forest.nodeFor(i))>0)));
  if(pool.length){regular=pool[shop.day%pool.length];id=regular.id;qty=1;Forest.state(shop).regularDay=shop.day;}
 }
 const profile=regular?"patient":safePractice()?null:profileFor(seq),trait=profile?CUSTOMER_PROFILES[profile]:null;
 if(trait&&profile==="stockup"){const ceiling=Enterprise.orderLimit(shop,maxBatch(),!isBase(id),refineMax());qty=Math.min(qty+1,ceiling,Math.max(qty,supply(ITEMS[id])||qty+1))}
 if(trait&&profile==="gift")qty=1;
 // Large orders must be orderable from existing stock; without stock a
 // regular customer can request only a manageable first production run.
 const readyStock=supply(ITEMS[id]),r=ITEMS[id];if(id>=40&&!regular)qty=Math.max(1,Math.min(qty,readyStock||1));
 if(readyStock<5)qty=Math.min(qty,Math.max(readyStock,isBase(id)?Math.min(4,Math.max(2,yieldFor(r,r.mode))):2));
 const traffic=estate().traffic,patience=regular||qty>=5?PATIENCE.large:Math.round(patienceFor(shop.day,profile)*(traffic==="busy"&&shop.day>=3?.75:1))+(Folk.has("bread")?10000:0);
 shop.queue.push({uid:"c"+seq,name:regular?.person||customerNames[seq%customerNames.length],forestRegular:!!regular,color:colors[seq%colors.length],item:id,qty,patience,traffic,...(trait?{profile,tipWindow:trait.tipWindow,waited:0}:{})});return true;
}
function arrived(uid){if(!world)return true;let p=world.npc.get(uid);return !!p&&!p.moving&&!!p.goal&&dist(p,p.goal)<12}
function serve(uid,byClerk=false){if(shop.evening&&!guidedPractice()){toast("Der Laden ist für heute geschlossen.");return false}if(!trainingAllows(4))return false;let q=shop.queue.find(x=>x.uid===uid);if(!q||(byClerk?shop.stock[q.item]:avail(q.item))<q.qty||q.wish||!arrived(uid))return false;Extend.emit("served",{uid,name:q.name,item:q.item,qty:q.qty,byClerk});let r=ITEMS[q.item],baseGold=customerValue(r)*q.qty,tip=byClerk?0:tipAmount(q),gold=baseGold+tip,xp=4+Math.floor((q.qty-1)/3),rp=2+Math.floor((q.qty-1)/4),rep=(isBase(q.item)?(shop.served%2?0:1):1)+Math.min(2,Math.floor((q.qty-1)/5));const fromBag=byClerk?0:Math.min(bag(q.item),q.qty);if(fromBag)changeBag(q.item,-fromBag);shop.stock[q.item]-=q.qty-fromBag;shop.queue=shop.queue.filter(x=>x.uid!==uid);s.gold+=gold;amountLedger("income",gold);s.xp+=xp;s.rp+=rp;s.sold+=q.qty;shop.served++;amountLedger("served",1);shop.rep+=rep;shop.revenue+=gold;shop.daySales++;shop.dayRevenue+=gold;shop.dayProductSales[q.item]=(shop.dayProductSales[q.item]||0)+q.qty;if(uid===selectedUid){if(world?.clearCustomer)world.clearCustomer();else selectedUid=null;if(drawer==="customer")closeDrawer()}if(world&&!world.inCourtyard){const p=world.npc?.get(uid);world.particle(p?.x??590,p?.y??412,"+"+gold+" ◈");window.alchemistPlayEffect?.("sale")}change((byClerk?"Helfer: ":"")+q.name+" kauft "+r.name+" · "+rewardText({gold:baseGold,xp,rp,rep})+(tip?" · Trinkgeld: +"+tip+" Gold":""),null,null,!byClerk);if(!byClerk&&!TRAINING_MODE){Folk.remember(q.name,q.item);if(q.folk)Folk.after(q);else if(Gifts.sale(q))Gifts.offer();else Talk.thank(q);save()}return true}
function selectedOrder(){return shop.queue.find(q=>q.uid===selectedUid)||null}
function nearOrder(uid){if(world?.inCourtyard)return false;const p=world?.npc?.get(uid);return !!p&&dist(world.player,p)<=105&&(typeof directClear!=="function"||directClear(world.player,p))}
function selectOrder(uid){if(drawer==="customer"&&selectedUid!==uid)resetDrawerScroll();selectedUid=uid;if(drawer==="customer"&&!selectedOrder())closeDrawer();updateHUD();if(drawer==="customer")renderDrawer()}
function interactCustomer(uid,quick=false){if(!checkSaveAuthority()||!shop.queue.some(q=>q.uid===uid))return;selectedUid=uid;let q=selectedOrder();if(quick&&nearOrder(uid)&&arrived(uid)&&canServe(q)){serve(uid);return}openDrawer("customer");updateHUD();if(!TRAINING_MODE){Talk.seen(uid);Talk.greet(q)}}
function declineCustomer(uid){if(!trainingAllows(-1))return;let q=shop.queue.find(x=>x.uid===uid);if(!q)return;shop.queue=shop.queue.filter(x=>x.uid!==uid);if(!q.wish){shop.missed++;shop.dayLost++;amountLedger("lost",1)}const lostRep=customerPenalty(q);shop.rep-=lostRep;if(uid===selectedUid){if(world?.clearCustomer)world.clearCustomer();else selectedUid=null;if(drawer==="customer")closeDrawer()}change(lostCustomerMessage(q,lostRep),null,null,true)}


// ----- panels.js -----
"use strict";
// Fenster und ihre Inhalte.
function resetDrawerScroll(){for(const id of ["drawer","drawerScroll","drawerBody","recipeList"]){let el=$(id);if(el)el.scrollTop=0}}
function openDrawer(id){window.alchemistCloseDesktopLayers?.();Ways.arrive();const changed=drawer!==id||$("drawer").hidden;if(changed){window.alchemistStopVoice?.();recipeExpanded=false;recipeQuery="";if($("recipeSearch"))$("recipeSearch").value="";recipeListKey=null;drawerHTMLCache=null;drawerKey=null;resetDrawerScroll()}drawer=id;if(changed&&id==="research")Skilltree.opened();$("drawer").classList.toggle("visitor-sheet",id==="visitor");$("drawer").classList.toggle("skill-sheet",id==="research"&&!TRAINING_MODE);$("drawer").hidden=false;document.body.classList.add("drawer-open");renderDrawer(true);if(id==="customer"&&Talk.current&&!Talk.current.hold&&!Talk.current.actions.length&&Talk.current.name===selectedOrder()?.name)Talk.close();if(changed){resetDrawerScroll();if(world){world.easeCamera?.();world.camera()}}}

function closeDrawer(){const wasOpen=!!drawer;Ways.arrive();if(drawer==="forestKeeper"&&lastStoryEnding){lastStoryEnding=null;refreshStory()}window.alchemistStopVoice?.();$("drawer").classList.remove("visitor-sheet","skill-sheet");drawer=null;drawerKey=null;drawerHTMLCache=null;recipeExpanded=false;recipeQuery="";recipeListKey=null;drawerDirty=false;$("drawer").hidden=true;document.body.classList.remove("drawer-open");resetDrawerScroll();window.alchemistSyncDrawerPrimary?.();renderTutorial();if(wasOpen&&world){world.easeCamera?.();world.camera()}}
function near(id){if(world?.inCourtyard)return !!world.nearExterior(id);let st=STATIONS.find(x=>x.id===id);return st&&world&&dist(world.player,st)<=110}
function interact(id,quick=false){if(!checkSaveAuthority()||!near(id))return;
 if(id==="gate"){closeDrawer();world.enterCourtyard();refreshVisitor();return}
 if(id==="village"){closeDrawer();world.enterVillage();return}
 if(id==="forest"){closeDrawer();world.enterForest();return}
 if(id==="forestKeeper"){if(world.inForest){lastStoryEnding=null;openDrawer(id)}return}
 if(Expedition.nodes[id]||Expedition.consoles[id]){if(world.inForest)openDrawer(id);return}
 if(Object.hasOwn(Story.nodes,id)||id==="forestLantern"){if(world.inForest)openDrawer(id);return}
 if(id==="market"){if(world.inVillage)openDrawer("market");return}
 if(id==="villageBoard"){if(world.inVillage)openVillageBoard();return}
 if(id==="builder"){if(world.inVillage)openDrawer("builder");return}
 if(id==="annex"){if(TRAINING_MODE)return;if(villageState().annex){closeDrawer();world.enterAnnex()}else openDrawer("annex");return}
 if(id==="reserve"){if(world.inAnnex)openDrawer("reserve");return}
 if(id==="greenhouse"){if(TRAINING_MODE)return;if(gardenState().built){closeDrawer();world.enterGarden();return}openDrawer("greenhouse");return}
 if(id.startsWith("plot")){if(world.inGarden)openDrawer(id);return}
 if(id==="mailbox"){openDrawer("mailbox");return}
 if(id==="visitor"){openDrawer("visitor");return}
 if(quick){
  if(id==="shelf"&&quick==="orders"){if(orderStockNeed()>0)stockOrders();else openDrawer("shelf");return}
  if(id==="herbs"){if(canGather())gatherAtStation();else openDrawer("herbs");return}
  if((id==="brew"||id==="refine")&&shop.devices[id]&&Date.now()>=shop.devices[id].end){collectDevice(id);return}
  if(id==="shelf"&&orderStockNeed()>0&&!guidedPractice()){stockOrders();return}
  if(id==="shelf"&&total(shop.stock)<stockCap()&&ITEMS.some(r=>bag(r.id)>0)){stockAll();return}
  if(id==="counter"){let q=shop.queue.find(q=>arrived(q.uid)&&canServe(q));if(q){serve(q.uid);return}}
  if(id==="brew"&&!shop.devices.brew&&!(Story.active(shop)&&Story.gathered(shop)&&Story.state(shop).active.stage==="gather")&&canStartMix(selectedBatch)){startBase();return}
 }
 openDrawer(id)
}
function uiButton(a,txt,disabled=false,style=""){return `<button data-ui="${a}" class="btn ${style}" ${disabled?"disabled":""}>${txt}</button>`}
const row=(symbol,head,text,actions="",extra="")=>`<div class="rowcard ${actions?"vertical":""} ${extra}"><span class="symbol">${symbol}</span><div class="grow"><strong>${head}</strong><small>${text}</small></div>${actions?'<div class="row-actions">'+actions+'</div>':""}</div>`;
const jobBox=(key)=>{let d=shop.devices[key];if(!d)return "";let ready=Date.now()>=d.end,label=key==="brew"?brewJobLabel(d):ITEMS[d.id]?.name;return `<div class="jobbox ${ready?"ready":""}"><h3>${ready?"Fertig!": "Apparatur arbeitet"}</h3><p>${label}${d.kind==="quest"?" · 1 Sonderelixier · Auftragstasche":key==="brew"&&label==="Unbekanntes Gebräu"?" · Ergebnis beim Abholen":" · "+quantityLabel(d.yield,"Elixier","Elixiere")}</p>${ready?uiButton("collect:"+key,!["experiment","quest"].includes(d.kind)&&!bagFits(d.yield,key)?"Rucksack voll · Platz schaffen":"⚗ Ergebnis abholen",!["experiment","quest"].includes(d.kind)&&!bagFits(d.yield,key),"block"):`<div class="list-progress"><i data-progress="${key}"></i></div><p data-job-time="${key}"></p><p>Du kannst dich inzwischen um deinen Laden kümmern.</p>${uiButton("close","Weiterarbeiten",false,"block secondary")}`}</div>`};
function herbsHTML(){return `<div class="jobbox"><h3>Deine Zutaten</h3><div class="materials">${M.map((m,i)=>unlocked(i)?`<div class="material"><span class="symbol" style="color:${m.glow}">${m.icon}</span><strong>${m.name}</strong><small>${n(s.materials[i])} verfügbar</small><small>${materialSource(i)}</small></div>`:"").join("")}</div></div>${uiButton("harvest",gatherLabel(),!canGather(),"block")}${`<h3>Nachschub besorgen</h3>${!TRAINING_MODE?uiButton("go:greenhouse",gardenState().built?"🌱 Pflanzen anbauen und ernten":"🌱 Gewächshaus eröffnen",false,"block secondary"):""}${uiButton("go:market","◈ Mineralien & Pflanzen kaufen",false,"block secondary")}${TRAINING_MODE&&!guidedPractice()?uiButton("daybook","Tagesbuch",false,"block secondary"):""}<p class="caption">Wildes Mondmoos: einmal täglich den gesamten Vorrat sammeln. Im Gewächshaus wachsen Pflanzen; der Dorfmarkt liefert Mineralien und weitere Zutaten.</p>`}`}

function lastBrewReady(){const b=s.lastBrew;if(!b||shop.devices.brew||b.batch>maxBatch()||!productionAllowed("brew",b.batch)||!bagFits(brewSpace(b.batch,BASE.find(r=>[r.a,r.b].sort().join()===b.mix.slice().sort().join()),b.mode)))return false;const [a,c]=b.mix;return unlocked(a)&&unlocked(c)&&s.materials[a]>=b.batch*(a===c?2:1)&&s.materials[c]>=b.batch}
function repeatBrew(){if(!near("brew")||drawer!=="brew"||!s.lastBrew||shop.devices.brew)return false;const b=s.lastBrew;if(secretMix(...b.mix))return false;
 s.selection=b.mix.slice();s.mode=b.mode;selectedBatch=Math.min(maxBatch(),b.batch);save();
 if(!lastBrewReady()){const missing=supplyShortage();toast(missing.length?shortageText(missing)+". "+shortageLabel(missing)+".":brewBlockReason()||"Die letzte Mischung ist noch nicht verfügbar.");if(missing.length)world.goto(shortageDestination(missing));else renderDrawer(true);return false}
 return startBase()
}
function lastBrewHTML(){if(!s.lastBrew||guidedPractice())return "";const b=s.lastBrew,secret=BASE.find(r=>[r.a,r.b].sort().join()===[...b.mix].sort().join());if(secret&&s.known.includes(secret.id)&&!template(secret.id))return "";const mix=b.mix.map(i=>M[i].name).join(" + ");return '<div class="jobbox repeat-brew"><p class="caption">Letzte Mischung: '+mix+' · '+b.mode+' · '+b.batch+'×</p>'+uiButton("repeatbrew","Noch einmal brauen",!!shop.devices.brew,"block secondary")+'</div>'}
function autoHTML(){if(!level("automaton"))return "";const chosen=s.autoRecipe;return '<div class="jobbox"><h3>Aether-Automat</h3><p class="caption">Kein EP- oder Forschungsgewinn · stoppt am Bestandslimit (Rucksack, Auslage, Lager und Fernauftrag) oder bei vollem Rucksack.</p><select id="autoSelect" aria-label="Automatische Rezeptur"><option value="">Pausiert</option>'+s.known.filter(isBase).map(id=>'<option value="'+id+'" '+(chosen===id?"selected":"")+' '+(!resonanceKnown(id)?"disabled":"")+'>'+baseRecipe(id).name+(!resonanceKnown(id)?" · Resonanz unbekannt":"")+'</option>').join("")+'</select>'+(chosen!==null&&isBase(chosen)?'<label class="field-label" for="autoLimit">Bestandslimit · '+autoInventory(chosen)+' vorhanden</label><select id="autoLimit">'+[10,20,30,40,60,100,200,999,...[autoLimit(chosen)]].filter((x,i,arr)=>arr.indexOf(x)===i).sort((a,b)=>a-b).map(q=>'<option value="'+q+'" '+(q===autoLimit(chosen)?"selected":"")+'>'+q+'</option>').join("")+'</select>':"")+'</div>'}
function brewHTML(){if(shop.devices.brew)return jobBox("brew")+autoHTML();let r=currentRecipe(),mix=currentMix(),qty=clamp(selectedBatch,1,maxBatch()),known=knownMix(r),risk=!!mix&&!known&&!guidedPractice(),blocked=brewBlockReason(qty),hint=known&&resonanceKnown(r.id)?"Optimale Resonanz: "+r.mode:mix?"Resonanz unbekannt. "+(r?resonanceHint(r):""):"Wähle zwei Stoffe, auch zweimal denselben.";
 return `<p>Wähle die Stoffe, die du im Kessel verbinden willst.</p><div class="materials">${M.map((m,i)=>unlocked(i)?`<button class="material ${count(s.selection,i)?"selected":""}" data-ui="pick:${i}" ${!unlocked(i)?"disabled":""}><span class="amount">${unlocked(i)?n(s.materials[i]):"🔒"}</span><span class="symbol" style="color:${m.glow}">${unlocked(i)?m.icon:"?"}</span><strong>${unlocked(i)?m.name:"Unbekannter Stoff"}</strong><small>${count(s.selection,i)?count(s.selection,i)+"× ausgewählt":unlocked(i)?traitOf(i):"Noch nicht freigeschaltet"}</small></button>`:"").join("")}</div>${!TRAINING_MODE&&M.some((_,i)=>!unlocked(i))?`<button class="locked-seeds" data-ui="letters">🔒 ${M.filter((_,i)=>!unlocked(i)).length} weitere Rohstoffe · durch Besucher</button>`:""}<div class="slots">${[0,1].map(i=>{let m=M[s.selection[i]];return `<button class="slot ${m?"filled":""}" data-ui="remove:${i}" ${!m?"disabled":""}>${m?m.icon+" "+m.name:"+ Stoff wählen"}</button>`}).join('<span class="plus">+</span>')}</div>${s.selection.length?uiButton("clearSelection","Auswahl leeren",false,"small ghost"):""}<span class="field-label">Resonanz</span><div class="segmented">${modes.map(m=>`<button class="${s.mode===m?"selected":""}" data-ui="mode:${m}">${m}</button>`).join("")}</div><p class="caption">${hint}</p>${previousMixHTML()}${known&&resonanceKnown(r.id)&&s.mode!==r.mode?'<p class="caption experiment-risk">Falsche Resonanz: weniger Elixiere, keine EP oder Forschung.</p>':""}<label class="field-label">Chargen</label><div class="segmented">${batchChoices().map(q=>`<button data-ui="batch:${q}" class="${qty===q?"selected":""}">${q}×</button>`).join("")}</div>${mix?`<p class="caption">${known?r.name:"???"} · ${canStartMix(qty)?"Material vorhanden":"Nicht genügend Rohstoffe"} · ca. ${Math.ceil(duration()*Math.pow(qty,.65)/1000)} s</p><div class="jobbox brew-estimate"><div class="kv"><span>Verbrauch</span><b>${mix.a===mix.b?2*qty+" × "+M[mix.a].name:qty+" × "+M[mix.a].name+" + "+qty+" × "+M[mix.b].name}</b></div><div class="kv"><span>Ergebnis</span><b>${known?(resonanceKnown(r.id)||safePractice()?quantityLabel(yieldFor(r,s.mode)*qty,"Elixier","Elixiere"):(yieldFor(r,r.mode)-1)*qty+"–"+yieldFor(r,r.mode)*qty+" Elixiere"):"???"}</b></div>${risk?`<p class="experiment-risk">Unbekannte Mischungen können misslingen. Bei falscher Resonanz erhältst du nur einen Hinweis; andere Mischungen können Schlacke oder einen seltsamen Trank ergeben. Bekannte Rezepte sind sicher, aber falsche Resonanz bringt keine EP oder Forschung.</p>`:""}${missingIngredients(mix,qty).length?uiButton("go:"+shortageDestination(missingIngredients(mix,qty)),shortageLabel(missingIngredients(mix,qty))+" · "+shortageText(missingIngredients(mix,qty)),false,"block secondary"):""}</div>`:""}${mix?capacityNote(brewSpace(qty)):""}${productionNote("brew")}${lastBrewHTML()}${uiButton("start",blocked|| (risk?"⚗ Experiment starten":"⚗ Kessel bedienen"),!!blocked,"block")}<div style="margin-top:8px">${uiButton("close","Zurück in den Laden",false,"block secondary")}</div>${autoHTML()}`}
function refineHTML(){
 if(shop.devices.refine)return jobBox("refine");
 if(!sl("refinery"))return `<div class="jobbox"><h3>Veredelungswerkstatt</h3><p>Hier entstehen Meisterelixiere aus fertig gebrauten Stoffen. Erforsche die Werkstatt ab 5 Ladenruf. Reisende Meister bringen neue Rezeptrollen.</p>${Compass.html(Compass.needs("refinery"))}</div>${uiButton("go:research","Werkstatt freischalten",false,"block")}`;
 let qty=clamp(selectedRefineBatch,1,refineMax());
 const can=r=>refineAvailable(r)&&bag(r.a)>=qty&&bag(r.b)>=qty&&productionAllowed("refine",qty)&&bagFits(refineSpace(qty),null,2*qty);
 const visible=SPECIAL.filter(r=>revealed(r.id)||TRAINING_MODE).sort((a,b)=>(b.id===focusedRefine)-(a.id===focusedRefine)||Number(can(b))-Number(can(a)));
 return `<p>Veredle zwei fertige Elixiere aus deinem Rucksack. Goldene Rezeptkarten sind sofort herstellbar.</p>${capacityNote(refineSpace(qty),2*qty)}${productionNote("refine")}${refineMax()>1?`<label class="field-label">Veredelungs-Chargen</label><div class="segmented">${[...new Set([1,3,5,7,9,refineMax(),qty])].filter(q=>q<=refineMax()).map(q=>`<button data-ui="refinebatch:${q}" class="${q===qty?"selected":""}">${q}×</button>`).join("")}</div>`:""}${visible.map(r=>{
  let ready=can(r),eligible=refineAvailable(r),missing=[r.a,r.b].filter(i=>bag(i)<qty),selected=r.id===focusedRefine;
  return `<article class="refine-card ${ready?"craftable":""} ${selected?"refine-focus":""} ${!eligible?"locked":""}"><header><span class="symbol">${r.icon}</span><div><h3>${r.name}</h3><small class="refine-status">${ready?"✓ Bereit zum Veredeln":!eligible?"🔒 Ruf "+r.rep+" benötigt":!productionAllowed("refine",qty)?"Pausen-Chargen ausgeschöpft":!bagFits(refineSpace(qty),null,2*qty)?"Rucksack zu voll":"Zutaten fehlen"}</small></div></header><div class="refine-ingredients">${[r.a,r.b].map(i=>`<div class="${bag(i)>=qty?"have":"missing"}"><span>${ITEMS[i].icon} ${ITEMS[i].name}</span><b>${bag(i)}/${qty}</b></div>`).join("")}</div>${uiButton("refine:"+r.idx,ready?"⚱ Jetzt veredeln · "+qty+"×":!eligible?"Ab "+r.rep+" Ruf":!productionAllowed("refine",qty)?"Morgen oder bei geöffnetem Laden":!bagFits(refineSpace(qty),null,2*qty)?"Rucksack zu voll":"Nicht genügend Elixiere",!ready,"block refine-start")}${eligible&&missing.length?`<div class="refine-missing">${[...new Set(missing)].map(i=>shop.stock[i]>0?uiButton("go:shelf",ITEMS[i].name+" aus Auslage holen",false,"block secondary"):uiButton("prepare:"+i+":"+Math.max(1,qty-bag(i)),ITEMS[i].name+" herstellen",false,"block secondary")).join("")}</div>`:""}</article>`;
 }).join("")||'<div class="empty">Dein erster Meister muss dir eine Rezeptrolle überreichen.</div>'}<div class="jobbox"><b>${SPECIAL.length-visible.length} weitere Meisterrezepte noch geheim</b><p>Neue Besucher erscheinen mit höheren Rängen und erledigten Lieferungen.</p>${uiButton("letters","Besucher & Rezeptrollen",false,"block secondary")}</div>`
}


function shelfHTML(){let list=ITEMS.filter(r=>bag(r.id)>0||shop.stock[r.id]>0);return `${!guidedPractice()?'<div class="stock-actions">'+uiButton("bag","Zum Rucksack",false,"small secondary")+(villageState().annex?uiButton("go:annex","Zum Lagerhaus",false,"small secondary"):"")+"</div>":""}<p>Du verkaufst auch direkt aus dem Rucksack. Die Auslage schafft dir Platz im Rucksack, und nur aus ihr verkaufen deine Helfer.</p><div class="jobbox"><strong>${n(total(shop.stock))} / ${stockCap()} Auslageplätze belegt</strong><div class="list-progress"><i style="width:${total(shop.stock)/stockCap()*100}%"></i></div><div class="stock-actions">${guidedPractice()?"":uiButton("stockorders","Bestellungen einräumen",orderStockNeed()<=0,"block")}${uiButton("stockall","Alles einräumen",!list.some(r=>bag(r.id)>0)||total(shop.stock)>=stockCap(),"small secondary")}</div>${!guidedPractice()&&orderStockNeed()>0&&total(shop.stock)>=stockCap()?`<p class="caption">Beim Einräumen der Bestellungen wird freier Platz automatisch geschaffen.</p>`:""}</div><div class="segmented">${[1,5,10].map(q=>`<button class="${stockQty===q?"selected":""}" data-ui="stockqty:${q}">${q}×</button>`).join("")}</div>${list.length?list.map(r=>row(r.icon,r.name,`Rucksack: ${n(bag(r.id))} · Auslage: ${shop.stock[r.id]} · ${customerValue(r)} ◈`,uiButton("stock:"+r.id,"+"+Math.min(stockQty,bag(r.id),stockCap()-total(shop.stock))+" einräumen",bag(r.id)<=0||total(shop.stock)>=stockCap(),"small")+uiButton("unstock:"+r.id,"Einpacken",shop.stock[r.id]<=0||!bagRoom(),"small ghost"))).join(""):`<div class="empty">Noch keine Elixiere. Benutze den Kessel.</div>${uiButton("go:brew","Zum Kessel",false,"block secondary")}`}`}
function orderAction(q){
 if(shop.evening&&!guidedPractice())return uiButton("daybook","Nächsten Tag planen",false,"small secondary");
 if(q.wish)return uiButton("customer:"+q.uid,"Zuhören",false,"small secondary");
 const r=ITEMS[q.item],need=q.qty-shop.stock[q.item],job=shop.devices.brew,ref=shop.devices.refine;
 if(canServe(q)&&safePractice())return uiButton("go:counter","An der Theke bedienen",false,"small secondary");
 if(canServe(q)&&!safePractice())return uiButton("servego:"+q.uid,arrived(q.uid)?"Kunden direkt bedienen":"Zum Kunden gehen",false,"small secondary");
 if(!isBase(q.item)){
  if(ref)return uiButton((Date.now()>=ref.end?"pickup:":"go:")+"refine",Date.now()>=ref.end?"Veredelung abholen":"Zur Veredelung",false,"small secondary");
  if(!sl("refinery"))return uiButton("go:research","Werkstatt erforschen",false,"small secondary");
  let missing=[r.a,r.b].find(i=>bag(i)<1);if(missing!==undefined)return shop.stock[missing]>0?uiButton("go:shelf",ITEMS[missing].name+" einpacken",false,"small secondary"):uiButton(("prepare:"+missing),ITEMS[missing].name+" herstellen",false,"small secondary");
  return uiButton("prepare:"+q.item+":"+Math.max(1,need-bag(q.item)),"Elixier veredeln",false,"small secondary")
 }
 if(job)return uiButton((Date.now()>=job.end?"pickup:":"go:")+"brew",Date.now()>=job.end?"Ergebnis abholen":"Zum arbeitenden Kessel",false,"small secondary");
 if(!template(q.item))return uiButton("go:brew","Selbst mischen",false,"small secondary");
 const perBatch=Math.max(1,resonanceKnown(r.id)?yieldFor(r,r.mode):yieldFor(r,r.mode)-1),batches=Math.max(1,Math.min(maxBatch(),Math.ceil(Math.max(1,need-bag(q.item))/perBatch))),missing=missingIngredients(r,batches);if(missing.length)return uiButton("prepare:"+q.item,shortageLabel(missing)+" · "+shortageText(missing),false,"small secondary");
 return uiButton("prepare:"+q.item,"Bestellung brauen",false,"small secondary");
}
const portrait=q=>Characters.src(q.name);
function customerHTML(){let q=selectedOrder();if(!q)return '<div class="empty">Dieser Kunde hat den Laden verlassen.</div>';let r=ITEMS[q.item],ready=arrived(q.uid),enough=canServe(q),close=nearOrder(q.uid);
 if(q.wish)return wishHTML(q,ready,close);
 return `<div class="selected-order"><img class="customer-avatar" src="${portrait(q)}" alt=""><div><h3>${q.name}</h3><span class="customer-status">${ready?"Wartet auf Bedienung":"Kommt herein"} · <span data-patience="${q.uid}">${patienceText(q)}</span></span><p>„${customerRequest(q)}“</p>${customerLabel(q)?`<small class="customer-trait">${customerLabel(q)}</small>`:""}</div></div><div class="order-detail"><div class="kv"><span>Bestellung</span><b>${r.icon} ${r.name} ×${q.qty}</b></div><div class="kv"><span>In der Auslage</span><b>${shop.stock[q.item]}</b></div><div class="kv"><span>Im Rucksack</span><b>${bag(q.item)}</b></div><div class="kv"><span>Erlös</span> <b>${n(customerValue(r)*q.qty)} ◈</b></div>${tipMarkup(q)}</div><div class="order-actions">${uiButton("serve:"+q.uid,!close?"Geh näher zum Kunden":!ready?"Kunde läuft zur Theke":!enough?"Bestellung noch nicht bereit":"Bedienen · +"+customerValue(r)*q.qty+" ◈",!close||!ready||!enough,"block")}${!close?uiButton("customer:"+q.uid,"Zum Kunden gehen",false,"block secondary"):!enough?orderAction(q):""}${(!TRAINING_MODE||tutorialStage()>=LESSONS.length)&&close?uiButton("decline:"+q.uid,"Bestellung ablehnen",false,"small ghost"):""}</div>`;
}
// Beratung: Der Kunde beschreibt, wie es ihm geht. Welches Elixier hilft, entscheidet der Spieler.
function wishHTML(q,ready,close){const list=ITEMS.filter(r=>avail(r.id)>0);
 return `<div class="selected-order"><img class="customer-avatar" src="${portrait(q)}" alt=""><div><h3>${q.name}</h3><span class="customer-status">${ready?"Sucht deinen Rat":"Kommt herein"} · <span data-patience="${q.uid}">${patienceText(q)}</span></span></div></div><p class="wish-text">„${Folk.wishOf(q).text}“</p>${!close?uiButton("customer:"+q.uid,"Zum Kunden gehen",false,"block"):'<h3>Was gibst du mit?</h3>'+(list.map(r=>row(r.icon,r.name+" ×"+avail(r.id),effectText(r.id)+" · etwa "+customerValue(r)+" ◈",uiButton("wishgive:"+q.uid+":"+r.id,"Empfehlen",!ready,"small"))).join("")||'<p class="empty">Du hast gerade kein Elixier. Es ist noch Zeit zu brauen.</p>')}<p class="caption">Die Wirkung steckt in den Zutaten. Am Kessel siehst du, was jeder Stoff bewirkt.</p>${close?uiButton("decline:"+q.uid,"Heute habe ich nichts Passendes",false,"small ghost"):""}`}
function customersHTML(){return '<h4>Kunden im Laden</h4>'+(shop.queue.length?'<div class="customer-list">'+shop.queue.map(q=>{let r=ITEMS[q.item],ready=arrived(q.uid),enough=canServe(q);return `<button class="customer-chip ${selectedUid===q.uid?"selected":""}" data-ui="customer:${q.uid}" aria-pressed="${selectedUid===q.uid}"><img class="customer-avatar" src="${portrait(q)}" alt=""><span class="customer-info"><b>${q.name}</b><small>${orderIcon(q)} ${orderTitle(q)}</small>${customerLabel(q)?`<small class="customer-trait">${customerLabel(q)}</small>`:""}${tipMarkup(q)}<span class="customer-status ${enough?"ready":""}">${ready?(q.wish?"Sucht deinen Rat":enough?"Bereit zum Verkauf":"Wartet auf Ware"):"Kommt herein"}</span></span><span class="customer-time" data-patience="${q.uid}">${patienceText(q)}</span></button>`}).join("")+"</div>":'<div class="empty">Noch keine Kunden.</div>')}
function nextMajorGoal(){
 if(TRAINING_MODE||introActive())return null;
 const order=Campaign.orders(s.campaign)[0],visitor=currentVisitor(),u=STORE_UP.find(x=>x.id==="refinery");
 if(shop.day===1&&!s.campaign.claimed.includes("mira")&&!visitor)return {title:"Morgen: erster Besuch",detail:"Mira kommt frühestens an Tag 2. Heute hast du Zeit für deinen Laden.",action:"letters",button:"Chronik ansehen"};
 if(!s.campaign.completed.length&&order)return {title:"Erster Fernauftrag",detail:order.title,action:"go:mailbox",button:"Zum Briefkasten"};
 if(!s.campaign.completed.length&&visitor)return {title:"Erster Fernauftrag",detail:visitor.name+" wartet im Hof.",action:"go:visitor",button:"Zum Besucher"};
 if(!sl("refinery"))return {title:"Veredelungswerkstatt",detail:n(Math.min(s.gold,u.price))+"/"+u.price+" Gold · "+n(Math.min(s.rp,u.rp))+"/"+u.rp+" Forschung · "+Math.min(shop.rep,u.rep)+"/"+u.rep+" Ruf",action:"go:research",button:"Zum Skilltree"};
 if(order)return {title:"Nächster Fernauftrag",detail:order.title,action:"go:mailbox",button:"Zum Briefkasten"};
 return null;
}
function progressionHTML(){let m=MILESTONES.find(m=>!shop.milestones.includes(m.id));return '<h4>Dein nächstes Ziel</h4>'+(!m?'<div class="milestone-card"><strong>Meister des Ladens</strong><p>Alle Meilensteine abgeschlossen!</p></div>':`<div class="milestone-card"><strong>${m.title}</strong><p>${m.desc}</p><div class="list-progress milestone-progress"><i style="width:${Math.min(100,m.value()/m.goal*100)}%"></i></div><div class="kv"><span>${Math.min(m.goal,m.value())}/${m.goal}</span><b>+${m.gold} ◈${m.rp?" · +"+m.rp+" ⌬":""}</b></div>${m.go?uiButton("go:"+m.go,"Zur Station",false,"small secondary"):""}</div><p class="caption">${shop.milestones.length}/${MILESTONES.length} Meilensteine erreicht</p>`)}
function counterHTML(){let list=shop.queue;return `${TRAINING_MODE?"":uiButton("staff","♟ Personal & Kundenverkehr",false,"block secondary")}<p>Bediene die eintreffenden Kunden. Du verkaufst aus Rucksack und Auslage; deine Helfer nur aus der Auslage. Jeder zufriedene Kunde steigert deinen Ladenruf.</p><p class="caption">Teure Rezepte bringen erst ab Tag 5 den vollen Preis. Viel vom selben an einem Tag wird billiger.</p><div class="jobbox"><strong>${quantityLabel(shop.served,"Kunde","Kunden")} bedient · ${n(shop.revenue)} ◈ Ladenumsatz</strong><p>Tag ${shop.day}: ${quantityLabel(shop.daySales,"Verkauf","Verkäufe")} · ${n(shop.dayRevenue)} ◈</p></div>${list.length?list.map(q=>{let r=ITEMS[q.item],ready=arrived(q.uid),enough=canServe(q);if(q.wish)return row(orderIcon(q),q.name+" · "+orderTitle(q),"Beschreibt dir, wie es geht. Du entscheidest, was hilft.",uiButton("customer:"+q.uid,"Zuhören",!ready,"block"));return row(r.icon,q.name+" · "+r.name+" ×"+q.qty,`Vorrat: ${avail(q.item)}/${q.qty} · +${customerValue(r)*q.qty} ◈ · ${ready?"Wartet":"Kommt herein"} · <span data-patience="${q.uid}">${patienceText(q)}</span>${customerLabel(q)?" · "+customerLabel(q):""}${tipMarkup(q)}`,uiButton("serve:"+q.uid,!ready?"Kunde läuft zur Theke":enough?"Bedienen · +"+customerValue(r)*q.qty+" ◈":"Nicht genug Ware",!ready||!enough,"block")+(!enough?orderAction(q):"")+uiButton("customer:"+q.uid,"Kunden ansehen",false,"small ghost"))}).join(""):'<div class="empty">Gerade wartet niemand. Neue Kunden kommen von selbst.</div>'}`}
function guildHTML(){let list=ITEMS.filter(r=>bag(r.id)>0);return `<h3>Elixiere an die Gilde verkaufen</h3><p>Verkaufe überschüssige Elixiere aus dem Rucksack. Der Stückpreis fällt nach jedem Verkauf derselben Sorte und erholt sich am nächsten Tag. Ladenkunden zahlen deutlich mehr.</p>`+ (list.length?list.map(r=>row(r.icon,r.name,`${n(bag(r.id))} verfügbar · ${wholesalePrice(r)} ◈ nächstes Stück · Ladenkunde: ${customerValue(r)} ◈`,uiButton("sell:"+r.id,"1 verkaufen",false,"small secondary")+uiButton("sellall:"+r.id,"Alle verkaufen · "+n(wholesaleQuote(r.id,bag(r.id)))+" ◈",false,"small ghost"))).join(""):'<div class="empty">Dein Rucksack enthält keine verkäuflichen Elixiere. Ware in der Auslage und im Lagerhaus bleibt geschützt.</div>')+(!TRAINING_MODE?uiButton("contracts","Fernaufträge ansehen",false,"block secondary"):"")}

function researchEntries(){
 const items=[...upgrades.map(u=>({u,kind:"labor",action:"buy:"+u.id,l:level(u.id),full:level(u.id)>=u.max,eligible:allowed(u),c:cost(u),miss:u.requires.filter(id=>!level(id)).map(id=>upgrades.find(z=>z.id===id).name),repGap:Math.max(0,(u.rep||0)-shop.rep),evening:false})),...STORE_UP.map(u=>({u,kind:"laden",action:"shopbuy:"+u.id,l:sl(u.id),full:sl(u.id)>=(u.max||1),eligible:shopUpgradeAllowed(u),c:shopCost(u),miss:u.req&&!sl(u.req)?[STORE_UP.find(z=>z.id===u.req).name]:[],repGap:Math.max(0,u.rep-shop.rep),evening:!!u.evening&&!shop.evening}))];
 for(const x of items){if(x.u.all&&!recipes.every(r=>s.known.includes(r.id)))x.miss.push("ursprüngliche Grundrezepte "+recipes.filter(r=>s.known.includes(r.id)).length+"/"+recipes.length);x.affordable=s.gold>=x.c.gold&&s.rp>=x.c.rp;x.ready=!x.full&&x.eligible&&x.affordable}
 // Available purchases first; then attainable goals before distant prerequisites.
 const compare=(a,b)=>Number(b.eligible)-Number(a.eligible)||a.miss.length-b.miss.length||a.repGap-b.repGap||Number(a.evening)-Number(b.evening)||a.c.gold-b.c.gold||a.c.rp-b.c.rp;
 return {ready:items.filter(x=>x.ready).sort(compare),next:items.filter(x=>!x.ready&&!x.full).sort(compare).slice(0,3),later:items.filter(x=>!x.ready&&!x.full).sort(compare).slice(3),owned:items.filter(x=>x.full)}
}
function researchCard(x,brief=false){
 const {u,kind,l,full,eligible,c,ready,miss,repGap,evening}=x,maximum=kind==="labor"?u.max:u.max||1;
 const price=n(c.gold)+" ◈ + "+n(c.rp)+" ⌬";
 let needs=[];
 if(repGap)needs.push("Ruf "+shop.rep+"/"+u.rep);
 if(miss.length)needs.push("Benötigt: "+miss.join(", "));
 if(evening)needs.push("Feierabend abwarten");
 if(!full&&!x.affordable){if(s.gold<c.gold)needs.push(n(c.gold-s.gold)+" Gold fehlen");if(s.rp<c.rp)needs.push(n(c.rp-s.rp)+" Forschung fehlen")}
 const label=full?"Erworben":price+(ready?"":!eligible?" · Gesperrt":" · Noch nicht bezahlbar");
 return '<div class="research-item" data-research-id="'+u.id+'" data-research-state="'+(full?"owned":ready?"ready":"locked")+'">'+row(u.icon,u.name+(maximum>1?" · "+l+"/"+maximum:""),u.desc+(brief?"":" · "+(kind==="labor"?"Labor-Technologie":"Ladenausbau")+(u.rep?" · ab "+u.rep+" Ruf":"")+(needs.length&&!full?" · "+needs.join(" · "):"")),uiButton(x.action,label,!ready,ready?"block":"block secondary"),ready?"research-ready":full?"research-owned":"research-locked")+Workshop.preview(u.id)+'</div>';
}
function researchHTML(){
 if(TRAINING_MODE&&tutorialStage()===5){let u=upgrades.find(z=>z.id==="satchel"),c=cost(u);return '<p>Der Skilltree verbessert die Produktion und erschließt später neue Stoffe.</p><h3>Deine erste Investition</h3>'+row(u.icon,u.name,u.desc,uiButton("buy:satchel",c.gold+" ◈ · Sammelkorb kaufen",s.gold<c.gold||s.rp<c.rp,"block"))+'<p class="caption">Im normalen Spiel findest du hier auch Kessel, Automatisierung, Veredelungswerkstatt und Ladenhelfer.</p>'}
 return Skilltree.html();
}

function bagHTML(){return `${!guidedPractice()?'<div class="stock-actions">'+uiButton("go:shelf","Zur Auslage",false,"small secondary")+(villageState().annex?uiButton("go:annex","Zum Lagerhaus",false,"small secondary"):"")+"</div>":""}<p><b>${capacityText()}</b>. ${bagCount()>BAG_CAP?"Dein alter Bestand bleibt vollständig erhalten. Räume zuerst Platz frei.":"Rohstoffe und Nebenprodukte zählen nicht zum Elixierlimit."}</p><h3>Rohstoffe</h3>${M.map((m,i)=>row(unlocked(i)?m.icon:"?",unlocked(i)?m.name:"Unbekannter Stoff",unlocked(i)?n(s.materials[i])+" im Rucksack":"Noch nicht freigeschaltet")).join("")}<h3>Elixiere</h3>${ITEMS.filter(r=>bag(r.id)>0).map(r=>row(r.icon,r.name,n(bag(r.id))+" im Rucksack")).join("")||'<div class="empty">Noch keine Elixiere.</div>'}${!TRAINING_MODE&&(shop.byproducts.slag||shop.byproducts.odd)?`<h3>Nebenprodukte</h3>${Object.entries(BYPRODUCTS).filter(([id])=>shop.byproducts[id]>0).map(([id,b])=>row(b.icon,b.name+" ×"+n(shop.byproducts[id]),b.description,uiButton("byproduct:"+id,id==="slag"?"2 Schlacke verwerten":"Trank untersuchen · +3 Forschung",id==="slag"&&shop.byproducts.slag<2,"block secondary"))).join("")}`:""}`}
function codexHTML(){let shownBase=BASE.filter(r=>template(r.id)),shownSpecial=SPECIAL.filter(r=>revealed(r.id));return `<div class="jobbox"><h3>${s.known.length+shop.discovered.length} / ${ITEMS.length} hergestellt</h3><p>${quantityLabel(shownBase.length+shownSpecial.length,"Rezeptur","Rezepturen")} durch Experimente oder Rollen bekannt. Weitere gibt es von Reisenden und durch Waldgeschichten.</p>${uiButton("letters","Besucher & Rezeptrollen",false,"block secondary")}${TRAINING_MODE?"":uiButton("people","♟ Begegnungen",false,"block secondary")}</div><h3>Grundrezepturen · ${s.known.length}/${BASE.length}</h3>${shownBase.map(r=>row(r.icon,r.name,M[r.a].name+" + "+M[r.b].name+" · "+resonanceLabel(r)+" · "+effectText(r.id)+(resonanceHint(r)?" · "+resonanceHint(r):"")+(s.known.includes(r.id)?" · hergestellt":" · Rezeptrolle"),uiButton("prepare:"+r.id,"Zum Kessel",false,"small secondary"))).join("")}<p class="caption">${BASE.length-shownBase.length} Grundrezepturen noch unentdeckt.</p><h3>Meisterrezepturen · ${shop.discovered.length}/${SPECIAL.length}</h3>${shownSpecial.map(r=>row(r.icon,r.name,ITEMS[r.a].name+" + "+ITEMS[r.b].name+" · "+effectText(r.id)+(shop.discovered.includes(r.id)?" · hergestellt":" · Rezeptrolle")+" · ab "+r.rep+" Ruf",uiButton("go:refine","Zur Veredelung",false,"small secondary"))).join("")}<p class="caption">${SPECIAL.length-shownSpecial.length} Meisterrezepturen noch geheim.</p>${failedCodexHTML()}`}

function renderRecipeControl(force=false){let box=$("recipeControl");if(!box)return;let list=$("recipeList"),toggle=$("recipeToggle"),search=$("recipeSearch"),visible=drawer==="brew"&&!shop.devices.brew&&!guidedPractice();box.hidden=!visible;if(!visible)return;
 let r=currentRecipe(),known=BASE.filter(x=>template(x.id));toggle.textContent=recipeExpanded?"Rezeptliste schließen":r&&template(r.id)?r.icon+" "+r.name+" · Rezept wechseln":"Rezeptbuch öffnen · "+known.length;toggle.setAttribute("aria-expanded",String(recipeExpanded));list.hidden=!recipeExpanded;search.hidden=!recipeExpanded;if(!recipeExpanded)return;
 // While a pointer is selecting a recipe or a search input is focused, leave the same DOM in place.
 let key=known.map(x=>x.id+":"+resonanceLabel(x)+":"+resonanceHint(x)).join(",")+"|"+recipeQuery+"|"+(r?.id??"");if(key===recipeListKey)return;if(backgroundTick&&!force&&recipeListKey!==null)return;
 let q=recipeQuery.toLocaleLowerCase("de-DE").trim();list.innerHTML=known.filter(x=>!q||x.name.toLocaleLowerCase("de-DE").includes(q)).map(x=>`<button type="button" class="recipe-option ${r?.id===x.id?"selected":""}" data-ui="recipe:${x.id}"><span class="recipe-icon">${x.icon}</span><span><b>${x.name}</b><small>${M[x.a].name} + ${M[x.b].name} · ${resonanceLabel(x)}${resonanceHint(x)?" · "+resonanceHint(x):""}${s.known.includes(x.id)?"":" · Rolle"}</small></span></button>`).join("")||'<div class="empty">Keine passende Rezeptur.</div>';recipeListKey=key;
}
function compactStationHelp(body){
 const p=body.querySelector?.(":scope > p:first-of-type:not(.caption)");
 if(!p||!["bag","brew","shelf","guild","counter","refine","research"].includes(drawer))return;
 const wrap=document.createElement("div"),button=document.createElement("button");
 wrap.className="station-help";button.type="button";button.className="mobile-only icon-button station-help-info";button.dataset.ui="stationinfo";button.setAttribute("aria-label","Vollständigen Stationshinweis lesen");button.textContent="i";
 p.parentNode.insertBefore(wrap,p);wrap.appendChild(p);wrap.appendChild(button)
}
function openGameModal(){
 const modal=$("modal"),body=$("modalBody"),heading=body.querySelector?.("h2");
 if(heading){heading.tabIndex=-1;heading.setAttribute("autofocus","")}
 if(!modal.open)modal.showModal();
 heading?.focus({preventScroll:true});body.scrollTop=0;modal.scrollTop=0
}
function showStationInfo(){const p=$("drawerBody").querySelector?.(".station-help p");if(!p)return;const m=$("modal"),b=$("modalBody");b.innerHTML="<h2>Stationshinweis</h2>";let copy=document.createElement("p");copy.textContent=p.textContent;b.appendChild(copy);openGameModal()}
function renderDrawer(force=false){if(!drawer)return;
let st=STATIONS.find(z=>z.id===drawer)||Object.values(FOREST_AREAS).flat().find(z=>z.id===drawer),titles={...Extend.titles(),goals:"Wegweiser",people:"Begegnungen",case:"Akte",lights:"Lichterabend",forestJournal:"Fundjournal",story:"Waldgeschichten",forestLantern:"Waldlaterne",forestKeeper:"Sonderauftrag",forestBloom:"Mondlichtpilze",forestSpring:"Alte Quelle",forestResin:"Bernsteinharz",test:"TESTMODUS",bag:"Rucksack",codex:"Kodex",daybook:"Tagesbuch",contracts:"Fernaufträge",mailbox:"Briefkasten",visitor:"Reisender Besucher",staff:"Personal",market:"Dorfmarkt",villageBoard:"Dorfaufträge",builder:"Baumeister",annex:"Lagerhaus",reserve:"Vorratslager",greenhouse:"Gewächshaus",plot0:"Beet 1",plot1:"Beet 2",plot2:"Beet 3",plot3:"Beet 4",letters:"Besucher & Rollen",customer:(selectedOrder()?.wish?"Anliegen · ":"Bestellung · ")+(selectedOrder()?.name||"Kunde")};let body=$("drawerBody");
 if(!force&&backgroundTick&&(Date.now()<drawerInteractionUntil||body.contains?.(document.activeElement)&&document.activeElement?.matches?.("select,input,textarea"))){drawerDirty=true;updateDynamic();return}
 $("drawerSub").textContent=st?"STATION · "+st.icon:"DEIN LABOR";$("drawerTitle").textContent=st?st.name:titles[drawer]||"Labor";
 let funcs={...Extend.funcs(),goals:Compass.goalsHTML,people:People.html,case:CaseUI.boardHTML,lights:Lights.html,forestJournal:()=>MissionUI.card()+nightHTML()+expeditionHTML(false),nightLamp:()=>nightNodeHTML("nightLamp"),nightHandle:()=>nightNodeHTML("nightHandle"),nightDoor:()=>nightNodeHTML("nightDoor"),nightDiary:()=>nightNodeHTML("nightDiary"),nightMarks:()=>nightNodeHTML("nightMarks"),nightSteps:()=>nightNodeHTML("nightSteps"),nightBox:()=>nightNodeHTML("nightBox"),nightHandle:()=>nightNodeHTML("nightHandle"),nightDoor:()=>nightNodeHTML("nightDoor"),nightCircle:()=>nightNodeHTML("nightCircle"),story:storyHTML,forestKeeper:storyHTML,forestLantern:()=>storyNodeHTML("forestLantern"),forestBloom:()=>storyNodeHTML("forestBloom"),forestSpring:()=>storyNodeHTML("forestSpring"),forestResin:()=>storyNodeHTML("forestResin"),test:testDashboard,market:marketHTML,villageBoard:villageBoardHTML,builder:builderHTML,annex:annexHTML,reserve:reserveHTML,staff:staffHTML,greenhouse:greenhouseHTML,plot0:()=>plotHTML(0),plot1:()=>plotHTML(1),plot2:()=>plotHTML(2),plot3:()=>plotHTML(3),herbs:herbsHTML,brew:()=>MissionUI.brewHTML()+(Mission.stage(shop)==="home"&&!shop.devices.brew?"":storyBrewHTML()+brewHTML()+focusHTML()),shelf:shelfHTML,guild:guildHTML,research:researchHTML,refine:refineHTML,counter:counterHTML,bag:bagHTML,codex:()=>codexHTML()+storyCodexHTML(),customer:customerHTML,daybook:daybookHTML,contracts:()=>contractsHTML(false),mailbox:()=>contractsHTML(true),visitor:visitorHTML,letters:lettersHTML};let html=(Expedition.nodes[drawer]||Expedition.consoles[drawer]?expeditionNodeHTML(drawer):funcs[drawer]?.())||"",scroll=$("drawerScroll").scrollTop,bodyScroll=body.scrollTop,previousKey=drawerKey,detailsOpen=previousKey===drawer&&!!$("researchMore")?.open;
 if(drawerKey!==drawer||drawerHTMLCache!==html){body.innerHTML=html;compactStationHelp(body);if(drawer==="research")Skilltree.mounted(body);if(["visitor","story","forestKeeper"].includes(drawer))window.alchemistAnimateDialogue?.();if(detailsOpen&&$("researchMore"))$("researchMore").open=true;$("drawerScroll").scrollTop=previousKey===drawer?scroll:0;body.scrollTop=previousKey===drawer?bodyScroll:0;drawerHTMLCache=html;drawerKey=drawer}drawerDirty=false;Ways.renderRail();renderRecipeControl(force);syncPurchaseLock();updateDynamic();renderTutorial();window.alchemistSyncDrawerPrimary?.();window.alchemistUpdateContext?.()}
// Aufgeklappte Hinweise bleiben offen, zugeklappte bleiben zu – auch wenn sich das Fenster neu zeichnet.
const keptDetails={};
document.addEventListener("toggle",e=>{const k=e.target?.dataset?.keep;if(k)keptDetails[k]=!!e.target.open},true);
const keepOpen=(key,open=false)=>' data-keep="'+key+'"'+((keptDetails[key]??open)?" open":"");

function updateDynamic(){Talk.watch();if(typeof Find!=="undefined"&&typeof document.createElement==="function"&&document.body?.appendChild){Find.watch();MissionUI.watch()}document.querySelectorAll("[data-progress]").forEach(el=>{let d=shop.devices[el.dataset.progress];if(d)el.style.width=clamp((Date.now()-d.start)/(d.end-d.start)*100,0,100)+"%"});document.querySelectorAll("[data-job-time]").forEach(el=>{let d=shop.devices[el.dataset.jobTime];if(d)el.textContent=Math.max(0,Math.ceil((d.end-Date.now())/1000))+" s verbleibend"});document.querySelectorAll("[data-patience]").forEach(el=>{let q=shop.queue.find(q=>q.uid===el.dataset.patience);if(q)el.textContent=patienceText(q)});document.querySelectorAll("[data-tip]").forEach(el=>{let q=shop.queue.find(q=>q.uid===el.dataset.tip);if(q)el.textContent=tipText(q)});let h=document.querySelector('[data-ui="harvest"]');if(h){h.disabled=!canGather();h.textContent=gatherLabel()}window.alchemistSyncDrawerPrimary?.();window.alchemistUpdateContext?.()}


// ----- hud.js -----
"use strict";
// Anzeigen am Bildschirmrand.
const hudCache=new Map();const setHTML=(id,html)=>{if($(id)&&hudCache.get(id)!==html){$(id).innerHTML=html;hudCache.set(id,html)}};
function onboardingFocusStage(){return s.campaign.testUnlockAll||shop.day>=3||shop.rep>=12||shop.served>=10?3:shop.day===2?2:1}
function updateHUD(){
 $("gold").textContent=n(s.gold);$("rp").textContent=n(s.rp);$("renown").textContent=n(shop.rep);$("rank").textContent=rankName(ranks,s.xp)+" · "+n(s.xp)+" EP";$("rank").title=shop.served<1?"Adept: 35 EP und 1 bedienter Kunde":shop.served<5?"Geselle: 75 EP und 5 bediente Kunden ("+shop.served+"/5)":"Rangfortschritt nach Erfahrungspunkten";$("mapDay").textContent=(shop.evening?"☾ Abend ":"☀ Tag ")+shop.day;$("customerCount").textContent=world?.inForest?"❧ Wald":world?.inGarden?"🌱 Gewächshaus":shop.queue.length+"/"+customerCapacity()+" Kunden im Laden";
 if($("openStatus")){$("openStatus").textContent=shop.evening?"☾ Abendplanung":"● Laden geöffnet";$("openStatus").classList.toggle("evening",shop.evening)}
 let idx=shopRanks.findLastIndex(r=>shop.rep>=r[0]),cur=shopRanks[idx],next=shopRanks[idx+1];$("shopRank").textContent=cur[1];$("reputation").textContent=next?shop.rep+" / "+next[0]+" Ruf":shop.rep+" Ruf · Meisterrang";$("repBar").style.width=(next?(shop.rep-cur[0])/(next[0]-cur[0])*100:100)+"%";
 let t=selectedOrder()||shop.queue.find(q=>arrived(q.uid)&&canServe(q))||shop.queue[0],job=shop.devices.brew,ref=shop.devices.refine;let task="";
 if(t){let item=ITEMS[t.item];task=`<h4>${selectedUid===t.uid?"Ausgewählte Bestellung":"Nächste Bestellung"}</h4><strong class="task-strong">${orderIcon(t)} ${orderTitle(t)}</strong><p>${t.name} · ${t.wish?"sucht deinen Rat":"+"+customerValue(item)*t.qty+" Gold"} ${customerLabel(t)?"· "+customerLabel(t):""}</p>${tipMarkup(t)}${t.wish?"":`<div class="order-meter"><i style="width:${Math.min(100,avail(t.item)/t.qty*100)}%"></i></div><p class="order-count">${Math.min(t.qty,avail(t.item))}/${t.qty} bereit · ${shop.stock[t.item]} Auslage · ${bag(t.item)} Rucksack</p>`}${orderAction(t)}`}
 else task='<h4>Aufgabe</h4><strong class="task-strong">Bereite den Laden vor</strong><p>Neue Kunden betreten den Laden automatisch.</p>';
 if($("nextGoal")){const g=nextMajorGoal();$("nextGoal").hidden=!g;setHTML("nextGoal",g?'<h4>Nächstes großes Ziel</h4><strong>'+g.title+'</strong><p class="caption">'+g.detail+'</p>'+uiButton(g.action,g.button,false,"small secondary"):"")}
 setHTML("task",task+studyHTML()+recoveryHTML()+(storyEnabled()&&(Story.active(shop)||storyOffer())?uiButton("story","❧ Sonderauftrag · Wald",false,"block secondary"):""));setHTML("customers",customersHTML());
 const urgent=shop.queue.slice().sort((a,b)=>a.patience-b.patience)[0];
 if($("desktopOrder")){const show=urgent&&!world?.inCourtyard;$("desktopOrder").hidden=!show;if(show){setHTML("desktopOrder",`<span class="urgent-icon">${orderIcon(urgent)}</span><span class="urgent-copy"><strong>${orderTitle(urgent)}</strong><small>${urgent.name} · <span data-patience="${urgent.uid}">${patienceText(urgent)}</span></small></span><span class="urgent-expand" aria-hidden="true">▾</span>`)}}
 if($("desktopRank"))$("desktopRank").textContent=rankName(ranks,s.xp)+" · "+n(s.xp)+" EP";
 if(!guidedPractice()){
  setHTML("quickTask",t?`<div><strong>${orderIcon(t)} ${orderTitle(t)}</strong><small>${t.name} · ${t.wish?"sucht deinen Rat":Math.min(t.qty,avail(t.item))+"/"+t.qty+" bereit"}${customerLabel(t)?" · "+customerLabel(t):""}</small></div>${orderAction(t)}`:recoveryHTML()||studyHTML()||'<div><strong>Bereit für neue Kunden</strong><small>Produziere auf Vorrat.</small></div>'+uiButton("go:brew","Zum Kessel",false,"small secondary"));
  setHTML("resourceStrip",`<div class="raw-counters">${M.filter((_,i)=>unlocked(i)).map(m=>{let i=M.indexOf(m);return `<button class="raw-counter ${s.materials[i]<3?"low":""}" data-ui="go:${Forest.nodeFor(i)||(s.materials[i]<3?"market":"herbs")}" title="${m.name}: ${n(s.materials[i])}" aria-label="${m.name}: ${n(s.materials[i])}"><span style="color:${m.glow}">${m.icon}</span><span class="raw-name">${m.name}</span><b>${n(s.materials[i])}</b></button>`}).join("")}</div>`);
  const goal=goalInfo();setHTML("daily",`${Folk.moodHTML()}<h4>${shop.evening?"Abendplanung":"Tagesziel"} · Tag ${shop.day}</h4><div class="kv"><span>${shop.dayRewarded?"Abgeschlossen ✓":goal.label}</span><b>${n(Math.min(goal.progress,goal.target))}/${n(goal.target)}</b></div><div class="list-progress"><i style="width:${Math.min(100,goal.progress/goal.target*100)}%"></i></div><p class="caption">${goalStatus()}${goal.perfect&&!goal.failed&&!shop.dayRewarded?" · "+rewardText(goal.bonus):""}</p>${uiButton("daybook",shop.evening?"Abend planen":"Tagesbuch",false,"block secondary")}`);
 }
 if($("quickTask"))$("quickTask").hidden=guidedPractice();
 if($("resourceStrip"))$("resourceStrip").hidden=guidedPractice();
 const stage=onboardingFocusStage();if($("daily"))$("daily").hidden=guidedPractice()||stage<3&&!shop.evening;
 if(!TRAINING_MODE&&stage>=3){setHTML("progression",progressionHTML());$("progression").hidden=false}else if($("progression"))$("progression").hidden=true;
 if($("summary"))$("summary").hidden=stage===1;
 if($("journal"))$("journal").hidden=stage===1;
 if($("customers"))$("customers").hidden=stage===1&&shop.queue.length<=1;
 if($("campaignHUD"))$("campaignHUD").hidden=stage<3;
 if($("jobStatus"))$("jobStatus").hidden=false;
 if($("goalDetails"))$("goalDetails").hidden=stage<3;
 setHTML("jobStatus","<h4>Geräte</h4>"+[["brew",job,"Kessel"],["refine",ref,"Veredelung"]].map(([key,d,label])=>`<div class="kv"><span>${label}</span><b>${key==="refine"&&!sl("refinery")?"Gesperrt":d?Date.now()>=d.end?"Fertig ✓":"Arbeitet…":"Frei"}</b></div>${d&&Date.now()>=d.end?uiButton("pickup:"+key,"Abholen",false,"small secondary"):""}`).join(""));
 setHTML("summary",`<h4>Inventar & Betrieb</h4>${rolePower("sales")>0&&!shop.evening&&shop.queue.length&&!shop.queue.some(q=>canServe(q))?'<p class="caption">Verkaufshelfer wartet auf passende Ware.</p>':""}<div class="kv"><span>Elixiere im Rucksack</span><b>${n(bagCount())}/${BAG_CAP}</b></div><div class="kv"><span>Auslage</span><b>${total(shop.stock)}/${stockCap()}</b></div><div class="kv"><span>${shop.served===1?"Kunde bedient":"Kunden bedient"}</span><b>${shop.served}</b></div><div class="kv"><span>Entgangene Bestellungen</span><b>${shop.missed}</b></div><div class="kv"><span>Rezepte entdeckt</span><b>${s.known.length+shop.discovered.length}/${ITEMS.length}</b></div>${rolePower("sales")||rolePower("stock")||rolePower("garden")||rolePower("supply")||sl("bottler")?`<p class="caption">Automatisiert: ${[rolePower("sales")?"Verkauf":"",rolePower("stock")?"Einräumen":"",rolePower("garden")?"Garten":"",rolePower("supply")?"Nachschub":"",sl("bottler")?"Abfüllen":""].filter(Boolean).join(" · ")}</p>`:""}`);
 if(!TRAINING_MODE){setHTML("campaignHUD",MissionUI.card()+CaseUI.card()+Extend.cardHTML()+storyCard()+campaignHUDHTML());refreshVisitor();refreshStory()}
 setHTML("journal","<h4>Laborjournal</h4>"+(s.logs.slice(0,5).map(e=>"<p>"+String(e.text).replace(/(?:Große )?Lieferaufträge|Großaufträge/g,"Fernaufträge").replace(/Lieferauftrag|Großauftrag/g,"Fernauftrag").replace(/Paketbriefkasten|Abgabebox/g,"Briefkasten").replace(/Dein Laden läuft jetzt selbstst[äa]ndig/g,"Einführung abgeschlossen")+"</p>").join("")||"<p>Dein Laden ist bereit. Geh zum Kessel.</p>"));
 if(world){refreshVillageStations();if(world.inCourtyard&&!world.inGarden)world.setStationState("greenhouse",gardenState().built?"active":shop.rep>=1?"ready":"",gardenState().built?"Gewächshaus":shop.rep<1?"Gewächshaus · 🔒":"Gewächshaus · Bauen");for(let key of ["brew","refine"]){let d=shop.devices[key],ready=d&&Date.now()>=d.end;world.setStationState(key,ready?"ready":d?"busy":"",d?(ready?"Fertig!":"Arbeitet…"):key==="brew"?"Kessel":"Veredelung")}world.setStationState("counter",shop.queue.some(q=>arrived(q.uid)&&canServe(q))?"ready":"",shop.queue.length?"Theke · "+shop.queue.length:"Theke");world.setStationState("shelf",total(shop.stock)>0?"active":"","Auslage · "+total(shop.stock));
 if(!world.inCourtyard){const available=!!sl("refinery"),craftable=available&&SPECIAL.some(r=>refineAvailable(r)&&bag(r.a)>0&&bag(r.b)>0);
  const el=world.validLabels.get("refine"),quick=document.querySelector('[data-go="refine"]');
  for(const node of [el,quick])if(node){node.classList.toggle("refine-unlocked",available);node.classList.toggle("refine-ready",craftable&&!shop.devices.refine);node.classList.toggle("refine-locked",!available)}
  if(!shop.devices.refine)world.setStationState("refine",craftable?"active":"",available?(craftable?"Veredelung · Bereit":"Veredelung"):"Veredelung · 🔒");
 }}
 refreshGarden();refreshCustomerBreak();renderTutorial();
}
function prepare(id,desired=0){
 desired=Math.max(0,Math.floor(Number(desired)||0));
 if(!isBase(id)){let r=ITEMS[id];if(r){focusedRefine=id;selectedRefineBatch=Math.max(1,Math.min(refineMax(),Math.ceil(desired/(sl("apparatus")?2:1))||1));world.goto("refine")}return}
 let r=baseRecipe(id);if(!r)return;
 if(!unlocked(r.a)||!unlocked(r.b)){toast("Dir fehlt noch eine Zutatenfreischaltung für diese Rezeptur.");openDrawer("letters");return}
 if(shop.devices.brew){toast("Der Kessel ist belegt. Hole zuerst das Ergebnis ab.");world.goto("brew");return}
 if(template(id)){s.selection=[r.a,r.b];if(resonanceKnown(id))s.mode=r.mode}else s.selection=[];
 let demand=Math.max(0,pendingDemand()[id]-shop.stock[id]-bag(id)),perBatch=Math.max(1,resonanceKnown(id)?yieldFor(r,r.mode):yieldFor(r,r.mode)-1),target=Math.max(1,Math.ceil((desired||demand)/perBatch));
 selectedBatch=guidedPractice()?1:Math.min(target,maxBatch());
 // For explicit quantities keep requested setting even when ingredients are short.
 save();const missing=missingIngredients(r,selectedBatch);world.goto(missing.length?shortageDestination(missing):"brew")
}


// ----- testmode.js -----
"use strict";
// Testwerkzeuge (nur Testmodus).
function testDashboard(){
 const led=Object.keys(shop.ledger).map(Number).concat(shop.day).filter((x,i,a)=>a.indexOf(x)===i).sort((a,b)=>b-a);
 return '<div class="jobbox"><h3>TESTMODUS · separater Spielstand</h3><p>Wähle einen Starttag. Testwerkzeuge und Tempo kannst du jederzeit über TESTMODUS oben erneut öffnen. Der normale Spielstand bleibt unverändert.</p>'+uiButton("testunlockall","Alles freischalten · Unlock All",false,"block")+(s.campaign.testUnlockAll?'<p class="caption">✓ Unlock All aktiv: alle Rezepte, Ausbauten, Helfer, Räume, Waldaufträge und offenen Fernaufträge verfügbar.</p>':'<p class="caption">Schaltet alle Inhalte sofort frei und füllt Testvorräte auf. Wähle einen Starttag, um regulären Fortschritt zu testen.</p>')+[1,10,20,30].map(day=>uiButton("teststart:"+day,day===1?"Tag 1 · neu":"Tag "+day+" · "+({10:60,20:150,30:250}[day])+" Ruf",false,"block secondary")).join("")+'</div>'+uiButton("close","Zum Spiel · Testmodus bleibt aktiv",false,"block")+'<h3>Testwerkzeuge</h3>'+(storyEnabled()?uiButton("story","Waldgeschichten testen",false,"block secondary"):"")+uiButton("testmission","Missionstag mit Ilvi starten",false,"block secondary")+uiButton("testcase:glaeser","Spurensuche: Vier Gläser",false,"block secondary")+uiButton("testcase:kerze","Spurensuche: Die Kerze",false,"block secondary")+uiButton("testlights","Lichterabend starten",false,"block secondary")+Extend.testHTML()+uiButton("testgold","+1.000 Gold",false,"block")+uiButton("testrp","+100 Forschung",false,"block")+uiButton("testrep","+10 Ruf",false,"block")+uiButton("testend",shop.evening?"Nächsten Tag starten":"Tag beenden",false,"block secondary")+'<div class="segmented">'+[1,4,10].map(x=>uiButton("testspeed:"+x,x+"×"+(testSpeed===x?" ✓":""),false,"small secondary")).join("")+'</div><h3>Klänge</h3><p id="testPlaying">'+testPlayingText()+'</p><p id="testSoundLog">'+testSoundHistory.map(e=>e.time+" · "+e.text).join("<br>")+'</p><h3>Tagesübersicht</h3>'+led.slice(0,30).map(day=>{let l=shop.ledger[day]||{};return row("☀","Tag "+day,"Einnahmen "+n(l.income||0)+" · Löhne "+n(l.wages||0)+" · Einkäufe "+n(l.purchases||0)+" Gold · Bedient "+(l.served||0)+" · Verloren "+(l.lost||0))}).join("")+uiButton("testdelete","Test-Spielstand löschen",false,"block ghost")+'<p class="caption"><a href="index.html?menu=1">Hauptmenü / Spielstände</a> · <a href="game.html?tutorial=1&v=0.42.0">Separaten Übungsladen testen</a></p>';
}
const testSoundHistory=[],testPlaying=new Set();
const testPlayingText=()=>testPlaying.size?"Gerade aktiv: "+[...testPlaying].join(" · "):"Gerade aktiv: kein Dauerton (Ton startet nach Interaktion).";
window.alchemistTestSound=(text)=>{if(!TEST_MODE)return;let split=text.lastIndexOf(" · "),label=split<0?text:text.slice(0,split),status=split<0?"":text.slice(split+3);if(status==="spielt")testPlaying.add(label);if(status==="pausiert"||status==="beendet")testPlaying.delete(label);let active=$("testPlaying");if(active)active.textContent=testPlayingText();testSoundHistory.unshift({time:new Date(REAL_NOW()).toLocaleTimeString("de-DE"),text});if(testSoundHistory.length>24)testSoundHistory.pop();let el=$("testSoundLog");if(el)el.textContent=testSoundHistory.map(e=>e.time+" · "+e.text).join("\n")};
function testStart(day){
 if(!TEST_MODE||![1,10,20,30].includes(day)||saveConflict)return false;
 ForestScene.skip();setTestSpeed(1);clearTimeout(purchaseTimer);purchaseLockedUntil=0;purchaseDrawer=null;if(world?.inCourtyard)world.exitCourtyard();s=initial();shop=s.shop;Celebration.clear();selectedBatch=1;selectedRefineBatch=1;selectedUid=null;previousArrivals="";world.cancelRoute();world.npc.clear();world.departures=[];Object.assign(world.player,PLAYER_START);
 if(day>1){
  const rep={10:60,20:150,30:250}[day];shop.day=day;shop.rep=rep;s.gold={10:6000,20:18000,30:40000}[day];s.rp={10:250,20:750,30:1600}[day];s.xp={10:700,20:2500,30:8000}[day];s.onboarding.step=INTRO_COUNT;shop.served=rep;let events=Campaign.events.filter(x=>x.day<=day&&x.rep<=rep);s.campaign.claimed=events.map(x=>x.id);s.campaign.completed=Campaign.allOrders.filter(o=>events.some(e=>e.id===o.event)).slice(0,Math.max(0,events.length-2)).map(o=>o.id);
  s.campaign.seeds=[...new Set([0,1,2,5,...events.flatMap(x=>x.materials)])];s.campaign.scrolls=[...new Set([1,15,...events.flatMap(x=>x.recipes)])];s.known=BASE.filter(r=>s.campaign.seeds.includes(r.a)&&s.campaign.seeds.includes(r.b)).map(r=>r.id);shop.resonanceVerified=s.known.slice();shop.discovered=SPECIAL.filter(r=>s.campaign.scrolls.includes(r.id)&&r.rep<=rep).map(r=>r.id);s.materials=M.map((_,i)=>s.campaign.seeds.includes(i)?50:0);
  for(const u of upgrades.filter(u=>u.rep<=rep&&(!u.all||recipes.every(r=>s.known.includes(r.id)))))s.up[u.id]=1;for(const u of STORE_UP.filter(u=>u.rep<=rep&&(day===30||u.id!=="academy")))shop.up[u.id]=1;shop.up.refinery=1;shop.enterprise.garden.built=true;shop.enterprise.garden.beds=day>=20?4:2;shop.enterprise.staff.elin={hired:true,role:"garden",level:1,tasks:0};shop.enterprise.staff.varek={hired:true,role:"supply",level:1,tasks:0};shop.village.annex=day>=30?3:day>=20?2:1;
  shop.milestones=MILESTONES.filter(m=>m.value()>=m.goal).map(m=>m.id);s.onboarding.seen=tipCatalog().map(t=>t.id);chooseDayGoal(day,rep);
 }
 announcedRank=rankName(ranks,s.xp);announcedShopRank=rankName(shopRanks,shop.rep);shop.position={...PLAYER_START};$("modal").close();if(drawer!=="test")openDrawer("test");spawnCustomer();lastWall=Date.now();save();updateHUD();renderDrawer(true);world.camera();return true
}
// A sandbox-only action. Never writes to the normal save, never erases a test
// player's existing inventory, jobs, orders or visitors. Normal gameplay limits
// remain in force, making even the fully unlocked shop useful for QA.
function testUnlockAll(){
 if(!TEST_MODE||saveConflict)return false;
 s.campaign.testUnlockAll=true;
 s.campaign.seeds=M.slice(0,8).map((_,i)=>i);
 s.campaign.scrolls=ITEMS.filter(r=>r.id<40).map(r=>r.id);
 s.known=BASE.map(r=>r.id);shop.resonanceVerified=s.known.slice();
 shop.discovered=SPECIAL.map(r=>r.id);
 // Unlock every level and retain any legacy state greater than the current max.
 for(const u of upgrades)s.up[u.id]=Math.max(level(u.id),u.max);
 for(const u of STORE_UP)shop.up[u.id]=Math.max(sl(u.id),u.max||1);
 shop.up.showcase=Math.max(Workshop.showcaseLevel(shop),Workshop.stages.length);
 s.gold=Math.max(s.gold,100000);s.rp=Math.max(s.rp,10000);
 s.xp=Math.max(s.xp,ranks.at(-1)[0]);shop.rep=Math.max(shop.rep,shopRanks.at(-1)[0]);shop.served=Math.max(shop.served,5);
 s.materials=s.materials.map((v,i)=>Math.max(v,Forest.isMaterial(i)?8:100));
 const e=estate();e.garden.built=true;e.garden.beds=4;
 // Unlock All sets the two requested shop roles; garden and supply retain assignments.
 for(const p of Enterprise.PEOPLE){const old=e.staff[p.id];e.staff[p.id]={hired:true,role:p.id==="eda"?"stock":p.id==="jorin"?"sales":old?.role||"idle",level:5,tasks:old?.tasks||0}}
 shop.unpaidStaff=[];shop.unpaidNext=[];
 const v=villageState();v.annex=Village.ANNEX.length;
 // Keep the 60-elixir backpack limit. Test samples go to the warehouse,
 // which remains subject to its real capacity, and existing goods stay put.
 let room=Math.max(0,Village.capacity(shop)-total(v.bins));
 for(let pass=0;pass<10&&room>0;pass++)for(const r of ITEMS){if(room<=0)break;if(v.bins[r.id]<10){v.bins[r.id]++;room--}}
 s.onboarding.step=INTRO_COUNT;s.onboarding.paused=false;
 s.onboarding.seen=[...new Set([...s.onboarding.seen,...tipCatalog().map(t=>t.id)])];s.onboarding.tipSection=null;
 // Unlocking isn't a normal earned milestone. Don't trigger reward cascades.
 shop.milestones=[...new Set([...shop.milestones,...MILESTONES.filter(m=>m.value()>=m.goal).map(m=>m.id)])];
 announcedRank=rankName(ranks,s.xp);announcedShopRank=rankName(shopRanks,shop.rep);
 if(!shop.dayRewarded)chooseDayGoal(shop.day,shop.rep);
 refreshVisitor();save();updateHUD();renderDrawer(true);
 toast("TESTMODUS: Alles freigeschaltet. Lagerhaus: "+total(v.bins)+"/"+Village.capacity(shop)+" Elixiere. Rucksack: "+bagCount()+"/"+BAG_CAP+".");
 return true;
}


// ----- game.js -----
"use strict";
// Aktionen, Spieltakt und Start.
function returnToShop(){closeDrawer();if(world?.inCourtyard)return world.goto("return");return true}
function processAction(a){if(a==="reloadSave"){location.reload?.();return}if(!checkSaveAuthority())return;const [type,v,extra]=a.split(":"),id=Number(v);if(PURCHASE_TYPES.has(type)&&purchaseLockActive())return;
 if(type==="skill"){Skilltree.choose(v);return}
 if(Extend.act(type,v,a))return;
 if(type==="wishgive"){Folk.give(v,Number(extra));return}
 if(type==="foresthelp"){processForestHelp(v);return}
 if(type.startsWith("night")){processNightAction(type,v);return}
 if(type.startsWith("story")){processStoryAction(type,v,extra);return}
 if(type.startsWith("test")){
  if(!TEST_MODE)return;
  if(type==="testopen"){openDrawer("test");return}
  if(type==="testmission"){MissionUI.test();return}
  if(type==="testcase"){CaseUI.test(v);return}
  if(type==="testlights"){Lights.test();return}
  if(type==="exttest"){Extend.tests[id]?.[1]();return}
  if(type==="teststart"){testStart(id);return}
  if(type==="testunlockall"){testUnlockAll();return}
  if(type==="testdelete"){$("modalBody").innerHTML='<h2>Test-Spielstand löschen?</h2><p>Nur der Testmodus wird auf Tag 1 zurückgesetzt. Dein normales Spiel und der Übungsladen bleiben unverändert.</p>'+uiButton("testdeleteconfirm","Test-Spielstand löschen",false,"secondary");openGameModal();return}
  if(type==="testdeleteconfirm"){$("modal").close();if(testStart(1))toast("Nur Test-Spielstand neu gestartet.");return}
  if(type==="testspeed"){setTestSpeed(id);lastWall=Date.now()}
  if(type==="testgold")s.gold+=1000;
  if(type==="testrp")s.rp+=100;
  if(type==="testrep")shop.rep+=10;
  if(type==="testend"){if(shop.evening)startDay("garden");else endDay(true)}
  save();updateHUD();renderDrawer(true);return;
 }
 if(type==="pickup"){if(["brew","refine"].includes(v)&&shop.devices[v]?.end<=Date.now())world.gotoPickup(v,shop.devices[v]);return}
 if(type==="byproduct"){useByproduct(v);return}
 if(type==="coachgo"){guideGo();return}
 if(type==="coachdismiss"){dismissGuide();return}
 if(type==="coachresume"){resumeIntro();return}
 if(type==="staff"){if(!TRAINING_MODE)openDrawer("staff");return}
 if(type==="pauseCustomers"){if(toggleCustomerBreak()!==false)markTipUsed("calm-shop");save();return}
 if(type==="gardenwater"){waterGarden(id);return}
 if(type==="marketbuy"){if(marketBuy(id,Number(extra))){markTipUsed("village","resource-v2","seed-"+id);save();renderDrawer()}return}
 if(type==="villagedeliver"){deliverVillage(v);return}
 if(type==="showcase"&&drawer==="research"){performPurchase(()=>buyShowcase(id));return}
 if(type==="buildannex"){performPurchase(()=>buildAnnex());return}
 if(type==="reserve"){if(reserveMove(id,extra,Number(a.split(":")[3]))){markTipUsed("annex-built");save();renderDrawer()}return}
 if(type==="traffic"){if(setTraffic(v)){markTipUsed("calm-shop","staff-management");save();renderDrawer()}return}
 if(type==="staffhire"){performPurchase(()=>hireStaff(v));return}
 if(type==="staffassign"){if(assignStaff(v,extra)){markTipUsed("staff-management");save();renderDrawer()}return}
 if(type==="stafftrain"){performPurchase(()=>trainStaff(v));return}
 if(type==="gardenbuild"){performPurchase(()=>buildGarden());return}
 if(type==="gardenextend"){performPurchase(()=>extendGarden());return}
 if(type==="gardenplant"){if(plantGarden(id,Number(extra))){markTipUsed("garden-built","resource-v2","seed-"+extra);save();renderDrawer()}return}
 if(type==="gardenharvest"){if(harvestGarden(id)){markTipUsed("garden-built","resource-v2");save();renderDrawer()}return}
 if(type==="close"){closeDrawer();return}
 if(type==="go"){if(!world.goto(v)){const why=Compass.why(v);if(why)toast(why)}return}
 if(type==="rail"){Ways.ride(v);return}
 if(type==="study"){const st=studyForDay();if(st&&!st.done&&st.kind!=="garden")prepare(st.id,1);return}
 if(type==="laborfocus"){activateFocus();return}
 if(type==="prepare"){prepare(id,Number(extra)||0);return}
 if(type==="servego"){world?.gotoCustomer(v,true);return}
 if(type==="stockgo"){world?.gotoQuickStation("shelf");return}
 if(type==="customer"){if(world?.gotoCustomer)world.gotoCustomer(v);else world.goto("counter");return}
 if(type==="casehost"){closeDrawer();CaseUI.toHost();return}
 if(type==="golights"){world.goto("villageBoard");return}
 if(type==="lightgive"){Lights.give(id);renderDrawer(true);updateHUD();return}
 if(type==="lightpass"){Lights.pass();renderDrawer(true);return}
 if(type==="lighthang"){Lights.hang(v);updateHUD();return}
 if(["bag","codex","daybook","contracts","letters","goals","people","case"].includes(type)){if(!guidedPractice()||type==="bag"||type==="codex")openDrawer(type);return}
 if(type==="endday"&&drawer==="daybook"){endDay();return}
 if(type==="nextday"&&drawer==="daybook"){startDay(v);return}
 if(type==="claimvisitor"&&drawer==="visitor"&&near("visitor")){claimVisitor(v);return}
 if(type==="reserveorder"&&drawer==="contracts"){packOrder(v,true);return}
 if(type==="pack"&&drawer==="mailbox"&&near("mailbox")){packOrder(v);return}
 if(type==="unpack"&&drawer==="mailbox"&&near("mailbox")){unpackOrder(v);return}
 if(type==="ship"&&drawer==="mailbox"&&near("mailbox")){shipOrder(v);return}
 if(type==="recipe"&&drawer==="brew"&&near("brew")&&!shop.devices.brew&&isBase(id)&&template(id)){let r=baseRecipe(id);markTipUsed("scrolls");s.selection=[r.a,r.b];if(resonanceKnown(id))s.mode=r.mode;recipeExpanded=false;recipeQuery="";if($("recipeSearch"))$("recipeSearch").value="";recipeListKey=null;save();renderDrawer(true);return}
 if(type==="recipeToggle"&&drawer==="brew"){markTipUsed("scrolls");recipeExpanded=!recipeExpanded;recipeListKey=null;renderRecipeControl(true);save();renderTutorial();return}
 if(type==="guideinfo"){showDrawerGuideInfo();return}
 if(type==="stationinfo"){showStationInfo();return}
 if(type==="help"){help();return}
 if(type==="reset"){reset();return}
 if(type==="confirmReset"){clearTimeout(purchaseTimer);purchaseLockedUntil=0;purchaseDrawer=null;if(saveConflict){toast("Ein anderer Tab hat gespeichert. Bitte Seite neu laden.");$("modal").close();return}if(world?.inCourtyard)world.exitCourtyard();s=initial();shop=s.shop;Celebration.clear();announcedRank=rankName(ranks,s.xp);announcedShopRank=rankName(shopRanks,shop.rep);selectedUid=null;selectedRefineBatch=1;selectedBatch=1;stockQty=5;previousArrivals="";closeDrawer();$("modal").close();if(world){Object.assign(world.player,PLAYER_START);world.clerkActor=null;if(world.clearCustomer)world.clearCustomer();if(world.cancelRoute)world.cancelRoute();world.path=[];world.destination=null;world.npc.clear();world.departures=[];world.camera()}spawnCustomer();change("Neuer Laden eröffnet.");return}
 // Station operations are never available remotely.
 if(type==="harvest"&&drawer==="herbs"&&near("herbs")){gatherAtStation();return}
 if(drawer==="brew"&&near("brew")){if(type==="pick"&&!shop.devices.brew&&unlocked(id)){if(s.selection.length===2)s.selection=[];s.selection.push(id);const r=currentRecipe();if(r&&template(r.id)&&resonanceKnown(r.id))s.mode=r.mode}else if(type==="remove"&&!shop.devices.brew)s.selection.splice(id,1);else if(type==="clearSelection"&&!shop.devices.brew)s.selection=[];else if(type==="batch"&&!shop.devices.brew&&Number.isInteger(id)&&id>=1&&id<=maxBatch())selectedBatch=id;else if(type==="mode"&&!shop.devices.brew&&modes.includes(v))s.mode=v;else if(type==="repeatbrew"){repeatBrew();return}else if(type==="start"){startBase();return}else if(type==="collect"&&v==="brew"){collectDevice("brew");return}}
 if(drawer==="refine"&&near("refine")){if(type==="refinebatch"&&Number.isInteger(id)&&id>=1&&id<=refineMax())selectedRefineBatch=id;if(type==="refine"){startRefine(id);return}if(type==="collect"&&v==="refine"){collectDevice("refine");return}}
 if(drawer==="shelf"&&near("shelf")){if(type==="stock"){stock(id,stockQty);return}if(type==="unstock"){unstock(id);return}if(type==="stockorders"){stockOrders();return}if(type==="stockall"){stockAll();return}if(type==="stockqty"&&[1,5,10].includes(id))stockQty=id}
 if(type==="serve"&&((drawer==="counter"&&near("counter"))||(drawer==="customer"&&v===selectedUid&&nearOrder(v)))){serve(v);return}
 if(type==="decline"&&drawer==="customer"&&v===selectedUid&&nearOrder(v)){declineCustomer(v);return}
 if(drawer==="guild"&&near("guild")){if(type==="sell"||type==="sellall"){wholesale(id,type==="sellall");return}}
 if(drawer==="research"&&near("research")){if(type==="buy"){performPurchase(()=>buyLegacy(v));return}if(type==="shopbuy"){performPurchase(()=>buyShop(v));return}}
 save();renderDrawer(true);updateHUD()
}
function showDrawerGuideInfo(){const guide=$("drawerGuide");if(guide.hidden)return;let copy=guide.querySelector?.(".guide-copy")||guide.querySelector?.("p");if(!copy)return;const modal=$("modal"),body=$("modalBody");body.innerHTML="<h2>Tutorialhinweis</h2>";let p=document.createElement("p");p.textContent=copy.textContent;body.appendChild(p);openGameModal()}
function help(){$("modalBody").innerHTML=`<h2>Dein Laden ist geöffnet</h2><ol><li><b>Laufen:</b> WASD oder Pfeiltasten. Am Smartphone tippe auf den Boden oder eine Station. Dein Alchemist läuft automatisch dorthin. Unter „Orte“ findest du alle Stationen und Orte. Im Spielmenü unter „Ansicht & Steuerung“ kannst du den ganzen Raum anzeigen oder der Figur folgen und den Zoom wählen.</li><li><b>Bedienen:</b> Drücke E oder tippe auf Interagieren. Stationen und Kunden öffnen sich automatisch, sobald du sie per Klick erreichst. E führt schnelle Aktionen direkt aus: ernten, fertigen Kessel leeren, Auslage füllen oder Kunden bedienen.</li><li><b>Produktion:</b> Ernte Rohstoffe, starte den Kessel, arbeite währenddessen weiter und hole die fertigen Elixiere ab. Unbekannte Mischungen können misslingen; Nebenprodukte kannst du im Rucksack nutzen. Bekannte Rezepte bleiben sicher; falsche Resonanz verringert den Ertrag. Ab Tag 3 helfen freiwillige Laboraufgaben beim Entdecken.</li><li><b>Verkauf:</b> Warte, bis Kunden die Theke erreichen, und bediene sie am Tresen oder tippe sie direkt an. Du verkaufst aus Rucksack und Auslage. Die Auslage schafft Platz im Rucksack, und nur aus ihr verkaufen deine Helfer. ${patienceRules()} Schnelle Bedienung kann Trinkgeld bringen.</li><li><b>Ausbau:</b> Sammle Ruf. Erforsche ab 5 Ruf die Veredelungswerkstatt. Besucher im Hof bringen Saatgut, Mineralien und Rezeptrollen. Am Briefkasten verschickst du Fernaufträge. Im Tagesbuch planst du den nächsten Tag und kannst abends Umbauten kaufen, wenn die Voraussetzungen erfüllt sind.</li><li><b>Zeit:</b> ${timeRules()}</li></ol><p>Pflanzen wachsen in deinem Gewächshaus auch offline; Mineralien kaufst du auf dem Dorfmarkt. Automatische Produktion verbraucht vorhandene Zutaten. Es gibt keinen passiven Gratis-Nachschub mehr.</p>${TRAINING_MODE?'<p>Dieser Übungsstand ist vom normalen Spiel getrennt.</p><button class="btn ghost" data-ui="reset">Tutorial neu beginnen</button>':guideHelpHTML()+'<a class="tutorial-link main-menu-link" href="index.html?menu=1">Hauptmenü / Spielstände</a><button class="btn ghost" data-ui="reset">Diesen Spielstand neu beginnen</button>'}`;openGameModal()}
function reset(){$("modalBody").innerHTML=TRAINING_MODE?'<h2>Tutorial neu beginnen?</h2><p>Nur der Übungsstand wird zurückgesetzt. Dein normales Spiel bleibt unverändert.</p>'+uiButton("confirmReset","Übung neu starten",false,"secondary"):'<h2>Neuen Laden beginnen?</h2><p>Nur dieser Spielstand wird zurückgesetzt. Andere Spielplätze, Übung und Testmodus bleiben unverändert.</p>'+uiButton("confirmReset","Spielstand zurücksetzen",false,"secondary");openGameModal()}
function tick(){
 if(!checkSaveAuthority())return;
 backgroundTick=true;try{
 let now=Date.now(),delta=Math.max(0,Math.min(1000*testSpeed,now-lastWall));lastWall=now;let changed=false,drawerChanged=false;
 if(level("automaton")&&s.autoRecipe!==null&&s.known.includes(s.autoRecipe)&&resonanceKnown(s.autoRecipe)&&productionAllowed("brew",1)&&now-shop.lastAutoBrew>=duration()){let r=baseRecipe(s.autoRecipe);shop.lastAutoBrew=now;if(autoProduce(r)){changed=true;drawerChanged=drawer==="brew"||drawer==="herbs"||drawer==="bag"||drawer==="shelf"||drawer==="refine"}}
 for(let key of ["brew","refine"]){let d=shop.devices[key];if(d&&now>=d.end&&sl("bottler")&&!guidedPractice()){if(collectDevice(key)){markTipUsed("bottler");changed=true;drawerChanged=true;continue}}if(d&&now>=d.end&&!d.announced){d.announced=true;toast(key==="brew"?"Der Kessel ist fertig. Hole das Ergebnis ab!":"Die Veredelung ist fertig.");log((key==="brew"?brewJobLabel(d):ITEMS[d.id]?.name)+" kann abgeholt werden.");changed=true;drawerChanged=true}}
 if(!document.hidden){if((!TRAINING_MODE||tutorialStage()>=LESSONS.length)&&!shop.evening){if(dayRuns()){shop.activeMs+=delta;shop.dayElapsed+=delta;}if(!customerBreak())shop.spawnTimer-=delta;if(shop.dayElapsed>=DAY_LENGTH){endDay(true);changed=true;drawerChanged=true;}
 if(!shop.evening&&!customerBreak()&&shop.spawnTimer<=0){if(Folk.spawn()||spawnCustomer()){changed=true;drawerChanged=drawer==="counter"||drawer==="customer"||drawer==="staff"}shop.spawnTimer=Enterprise.spawnInterval(shop)}
 if(!shop.evening&&!introActive()&&!customerBreak()){
  for(const q of shop.queue){if(!quietTraffic())q.patience-=delta;if(q.tipWindow&&arrived(q.uid))q.waited=Math.min(q.tipWindow,(Number(q.waited)||0)+delta)}
  if(!quietTraffic()){const leaving=shop.queue.filter(q=>q.patience<=0);if(leaving.length){
   shop.queue=shop.queue.filter(q=>q.patience>0);for(const q of leaving){const penalty=customerPenalty(q);shop.rep-=penalty;if(!q.wish){shop.missed++;shop.dayLost++;amountLedger("lost",1)}rewardNotice(lostCustomerMessage(q,penalty))}
   changed=true;drawerChanged=drawer==="counter"||drawer==="customer"||drawer==="staff";
  }}
 }
}
 let arrivals=shop.queue.map(q=>q.uid+":"+arrived(q.uid)).join(",");if(arrivals!==previousArrivals){previousArrivals=arrivals;changed=true;drawerChanged=drawer==="counter"||drawer==="customer"||drawer==="staff"}
 if(!guidedPractice()&&rolePower("stock")>0&&now-shop.lastRestock>=Math.max(700,(3000-700*sl("masterstaff"))/rolePower("stock"))){shop.lastRestock=now;let placed=stockOrders(true);if(placed){Enterprise.record(shop,"stock");log("Regalgehilfe: "+quantityLabel(placed,"Elixier","Elixiere")+" für Bestellungen eingeräumt.");changed=true;drawerChanged=true}}
 if((!TRAINING_MODE||tutorialStage()>=LESSONS.length)&&!shop.evening&&!storyPause()&&rolePower("sales")>0&&now-shop.lastClerk>Math.max(1200,(7500-1700*sl("masterstaff"))/rolePower("sales"))){let q=shop.queue.find(q=>arrived(q.uid)&&!q.wish&&shop.stock[q.item]>=q.qty);if(q){shop.lastClerk=now;Enterprise.record(shop,"sales");serve(q.uid,true);changed=true}}
 let cultivated=gardenAutomation(now),supplied=supplyAutomation(now);if(cultivated||supplied){changed=true;drawerChanged=true}
 if(!TRAINING_MODE&&gardenState().built)for(const p of gardenState().plots){if(p&&p.end<=now&&!p.notified){p.notified=true;changed=true;drawerChanged=true;toast(M[p.material].name+" im Gewächshaus ist erntereif!")}}

 }
 if(!document.hidden&&Folk.tick())changed=true;
 if(tutorialAdvance()){changed=true;drawerChanged=true}
 if(checkMilestones())changed=true;if(dailyGoal())changed=true;checkRankCelebrations();
 if(changed){updateHUD();if(TEST_MODE&&drawer==="test")drawerChanged=true;lastHUD=now}
 if(drawerChanged||drawerDirty)renderDrawer();else updateDynamic();Ways.watch();Extend.emit("tick",now);refreshDayClock();refreshGarden(now);refreshCustomerBreak();
 if(changed||now-lastSave>6000){save();lastSave=now}
 }finally{backgroundTick=false}
}
document.addEventListener("pointerdown",e=>{if(e.target.closest?.("#drawer"))drawerInteractionUntil=Date.now()+900},true);
document.addEventListener("focusin",e=>{if(e.target.closest?.("#drawer"))drawerInteractionUntil=Date.now()+500});
$("recipeSearch")?.addEventListener("input",e=>{recipeQuery=e.target.value;renderRecipeControl(true)});
document.addEventListener("click",e=>{let b=e.target.closest("[data-ui]");if(b&&!b.disabled)processAction(b.dataset.ui)});
document.addEventListener("change",e=>{if(!checkSaveAuthority())return;if(e.target.id==="recipeSelect"&&drawer==="brew"&&near("brew")&&!shop.devices.brew){let id=Number(e.target.value);if(e.target.value!==""&&s.known.includes(id)){let r=baseRecipe(id);s.selection=[r.a,r.b];if(resonanceKnown(id))s.mode=r.mode;save();renderDrawer()}return}if(e.target.id==="autoSelect"&&drawer==="brew"&&near("brew")&&level("automaton")){let val=e.target.value;s.autoRecipe=val!==""&&s.known.includes(Number(val))&&resonanceKnown(Number(val))?Number(val):null;if(s.autoRecipe!==null)markTipUsed("automaton");shop.lastAutoBrew=Date.now();save();toast(s.autoRecipe===null?"Automat pausiert":"Automat aktiviert.");renderDrawer(true)}if(e.target.id==="autoLimit"&&drawer==="brew"&&near("brew")&&level("automaton")&&isBase(s.autoRecipe)){s.autoLimits[s.autoRecipe]=Math.max(1,Math.min(999,Math.floor(Number(e.target.value)||20)));save();renderDrawer(true)}});
$("close").onclick=closeDrawer;$("help").onclick=help;$("modalClose").onclick=()=>$("modal").close();
window.addEventListener("keydown",e=>{if(e.key==="Escape")closeDrawer()});window.addEventListener("pagehide",save);
offline();
if(!shop.queue.length&&!shop.evening&&!customerBreak()){spawnCustomer();shop.spawnTimer=Enterprise.spawnInterval(shop)}
// Schließt der erste Klick ein Menü, soll der zweite Klick eines Doppelklicks nicht treffen, was darunter liegt.
if(typeof window.matchMedia==="function")(()=>{let last=null,until=0;for(const type of ["pointerdown","mousedown","pointerup","mouseup","click","dblclick"])window.addEventListener(type,e=>{
 if(!e.isTrusted)return;const now=performance.now();
 if(type==="pointerdown"&&last&&now-last.t<450&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<24&&$("drawer").hidden)until=now+350;
 if(now<until){e.preventDefault();e.stopImmediatePropagation();return}
 if(type==="click")last=e.target.closest?.("#drawer")&&e.detail?{t:now,x:e.clientX,y:e.clientY}:null;
},true)})();
let lastSceneForHUD="shop";world=new ShopWorld({position:shop.position,onStation:interact,onNear:t=>{$("nearHint").textContent=t;const scene=world?.world.dataset.scene;if(scene&&scene!==lastSceneForHUD){lastSceneForHUD=scene;updateHUD()}else{refreshCustomerBreak();refreshVillageStations();renderTutorial()}},onCustomerSelect:selectOrder,onCustomerInteract:interactCustomer,onPosition:p=>shop.position=p,onMove:()=>{if(Ways.riding)return;closeDrawer();window.alchemistCloseDesktopLayers?.()},getCustomers:()=>shop.queue,getShop:()=>shop,getLabor:()=>s.up});
shop.position={x:world.player.x,y:world.player.y};if(TEST_MODE){document.body.classList.add("test-mode");$("testModeButton").hidden=false;document.title="ALCHEMIST – TESTMODUS · "+GAME_VERSION;}checkMilestones();checkRankCelebrations();tutorialAdvance();if(TEST_MODE)openDrawer("test");else tutorialWelcome();updateHUD();refreshDayClock();setInterval(tick,250);save();


// ----- mobile.js -----
"use strict";
// A small responsive shell over the same world and game state. No second save or
// duplicated inventory: the desktop HUD is reused as the touch overview.
(function mobileShell(){
 if(typeof window.matchMedia!=="function"||typeof document.body?.insertAdjacentHTML!=="function")return;
 const hud=document.querySelector(".hud"),panel=document.getElementById("drawer");
 if(!hud||!panel)return;
 const match=window.matchMedia("(max-width: 760px), (max-width: 1000px) and (max-height: 540px) and (orientation: landscape), (pointer: coarse) and (hover: none) and (max-width: 1000px)");
 const body=document.body;
 const practice=typeof TRAINING_MODE!=="undefined"&&TRAINING_MODE;
 body.insertAdjacentHTML("beforeend",`<button id="mobileDimmer" class="mobile-only" type="button" aria-label="Fenster schließen" tabindex="-1" hidden></button>
 <nav id="mobileNav" class="mobile-only mobile-nav" aria-label="Spielbereiche" hidden>
  <button type="button" data-mobile-page="shop" aria-current="page"><i aria-hidden="true">⌂</i><span>Laden</span></button>
  <button type="button" data-mobile-page="orders"><i aria-hidden="true">▤</i><span>Aufträge</span></button>
  <button type="button" data-mobile-page="bag" data-ui="bag"><i aria-hidden="true">▧</i><span>Rucksack</span></button>
  <button type="button" data-mobile-page="codex" data-ui="codex"><i aria-hidden="true">❏</i><span>Kodex</span></button>
  <button type="button" data-mobile-page="places"><i aria-hidden="true">◫</i><span>Orte</span></button>
 </nav>
 <section id="mobilePlaces" class="mobile-only places-sheet" aria-label="Orte und Stationen" hidden><div class="places-head"><div><span class="eyebrow">ORTE</span><h2 id="mobilePlaceTitle">Dein Laden</h2></div><button id="mobilePlacesClose" type="button" class="icon-button" aria-label="Orte schließen">×</button></div><div class="places-scroll"><h3>Stationen hier</h3><div id="mobileStationMount"></div><h3>Andere Orte</h3><div class="places-routes"><button class="flat" data-ui="go:return">⌂ Laden</button><button class="flat" data-ui="go:greenhouse">🌱 Gewächshaus</button><button class="flat" data-ui="go:village">⌂ Dorf</button><button class="flat" data-ui="go:annex">▣ Lagerhaus</button><button class="flat" data-ui="go:forest" data-story-forest hidden>❧ Wald</button><button class="flat" data-ui="staff">♟ Personal</button><button class="flat remote-research" data-ui="go:research">⚙ Ausbau im Laden</button></div></div></section>`);
 hud.insertAdjacentHTML("afterbegin",`<div id="mobileOverviewHead" class="mobile-only mobile-overview-head">
  <div><span class="eyebrow">ALCHEMIST</span><h2>Ladenübersicht</h2></div><div class="sheet-actions"><button id="mobileOverviewSize" class="icon-button sheet-size" type="button" aria-expanded="false" aria-label="Ladenübersicht vergrößern" title="Ladenübersicht vergrößern">▴</button><button id="mobileOverviewClose" type="button" class="icon-button" aria-label="Ladenübersicht schließen">×</button></div>
 </div><div id="mobileOverviewTabs" class="mobile-only mobile-overview-tabs" aria-label="Ladenübersicht filtern">
  <button type="button" data-mobile-group="orders" aria-pressed="true">Aufträge</button><button type="button" data-mobile-group="operations" aria-pressed="false">Betrieb</button>
 </div><div id="mobileOverviewActions" class="mobile-only mobile-overview-actions">
  <button class="btn secondary visitor-shortcut" type="button" data-ui="go:visitor" data-visitor-shortcut hidden><b aria-hidden="true">♟</b><span>Zum Besucher</span></button><button class="btn secondary" type="button" data-ui="contracts"><b aria-hidden="true">▤</b><span>Fernaufträge</span></button><button class="btn secondary" type="button" data-ui="letters"><b aria-hidden="true">✉</b><span>Briefe & Rezepte</span></button><button class="btn secondary" type="button" data-ui="staff"><b aria-hidden="true">♟</b><span>Personal</span></button><span class="mobile-travel-label" aria-hidden="true">Hingehen</span><button class="btn secondary" type="button" data-ui="go:greenhouse"><b aria-hidden="true">🌱</b><span>Gewächshaus</span></button><button class="btn secondary" type="button" data-ui="go:village"><b aria-hidden="true">⌂</b><span>Dorf</span></button><button class="btn secondary" type="button" data-ui="go:annex"><b aria-hidden="true">▣</b><span>Lagerhaus</span></button>
 </div>`);
 const nav=document.getElementById("mobileNav"),dimmer=document.getElementById("mobileDimmer");
 const navButtons=[...nav.querySelectorAll("[data-mobile-page]")];
 const tabButtons=[...hud.querySelectorAll("[data-mobile-group]")];
 let overview=false,places=false,enabled=false,layerKey=null,expanded=false;
 const top=document.querySelector(".top"),viewport=document.getElementById("viewport"),placesPanel=document.getElementById("mobilePlaces");
 top.insertAdjacentHTML("beforeend",`<button id="mobileMenuToggle" class="mobile-only icon-button" type="button" aria-label="Spielmenü öffnen" aria-expanded="false">☰</button><div id="mobileInfo" class="mobile-only"></div><div id="mobileMenu" class="mobile-only hud-popover" hidden><a class="flat" href="index.html?menu=1">Hauptmenü / Spielstände</a><button type="button" class="flat" id="mobileSounds">♫ Klangeinstellungen</button><button type="button" class="flat" id="mobileHelp">Spielhilfe</button><button type="button" class="flat" data-ui="staff">♟ Personal</button><details id="mobileViewSettings"><summary>Ansicht &amp; Steuerung</summary><div class="mobile-view-options"><div class="view-label">Kamera</div><div class="view-choices" role="group" aria-label="Kameraansicht"><button type="button" data-camera-mode="overview" aria-pressed="false">Ganzer Raum</button><button type="button" data-camera-mode="follow" aria-pressed="true">Figur folgen</button></div><div class="view-label">Zoom · Figur folgen</div><div class="view-choices" role="group" aria-label="Kamerazoom"><button type="button" data-camera-zoom="1" aria-pressed="true">100 %</button><button type="button" data-camera-zoom="1.3" aria-pressed="false">130 %</button></div><button type="button" class="flat" id="mobileStickToggle" aria-pressed="false">Steuerstick im Hochformat</button><button type="button" class="flat" id="mobileEdgeToggle" aria-pressed="false">Randhinweise in Nahansicht</button><button type="button" class="flat" id="mobileCelebrationToggle" aria-pressed="false">Große Erfolgskarten</button></div></details></div>`);
 const info=document.getElementById("mobileInfo"),menu=document.getElementById("mobileMenu"),menuToggle=document.getElementById("mobileMenuToggle"),brand=top.querySelector(".brand"),currency=top.querySelector(".currency"),testButton=document.getElementById("testModeButton");
 function closeMenu(){menu.hidden=true;menuToggle.setAttribute("aria-expanded","false")}
 menuToggle.addEventListener("click",()=>{const open=menu.hidden;closeNotices();menu.hidden=!open;menuToggle.setAttribute("aria-expanded",String(open))});
 document.getElementById("mobileSounds").onclick=()=>{closeMenu();document.getElementById("audioSettings").click()};
 document.getElementById("mobileHelp").onclick=()=>{closeMenu();help()};
 menu.addEventListener("click",e=>{if(e.target.closest?.("[data-ui]"))closeMenu()});
 document.addEventListener("pointerdown",e=>{if(!menu.hidden&&!menu.contains(e.target)&&!menuToggle.contains(e.target))closeMenu()});
 const viewSettings=document.getElementById("mobileViewSettings"),modeButtons=[...viewSettings.querySelectorAll("[data-camera-mode]")],zoomButtons=[...viewSettings.querySelectorAll("[data-camera-zoom]")];
 const CAMERA_PREF="alchemist-mobile-camera-v1";let cameraPref={overview:false,zoom:1,celebrations:false,edges:false};
 try{const saved=JSON.parse(localStorage.getItem(CAMERA_PREF)||"{}");cameraPref={overview:saved.overview===true,zoom:saved.zoom===1.3?1.3:1,celebrations:saved.celebrations===true,edges:saved.edges===true}}catch{}
 function saveCameraPref(){try{localStorage.setItem(CAMERA_PREF,JSON.stringify(cameraPref))}catch{}}
 function syncCameraOptions(apply=true){
  for(const b of modeButtons)b.setAttribute("aria-pressed",String((b.dataset.cameraMode==="overview")===cameraPref.overview));
  for(const b of zoomButtons){b.setAttribute("aria-pressed",String(Number(b.dataset.cameraZoom)===cameraPref.zoom));b.disabled=cameraPref.overview}
  body.classList.toggle("mobile-large-celebrations",cameraPref.celebrations);
  body.classList.toggle("mobile-edge-guides",cameraPref.edges);
  const edge=document.getElementById("mobileEdgeToggle");edge.setAttribute("aria-pressed",String(cameraPref.edges));edge.textContent=(cameraPref.edges?"✓ ":"")+"Randhinweise in Nahansicht";
  const c=document.getElementById("mobileCelebrationToggle");c.setAttribute("aria-pressed",String(cameraPref.celebrations));c.textContent=(cameraPref.celebrations?"✓ ":"")+"Große Erfolgskarten";
  if(apply&&enabled)world.setCameraMode(cameraPref.overview,cameraPref.zoom);
 }
 for(const b of modeButtons)b.onclick=()=>{cameraPref.overview=b.dataset.cameraMode==="overview";saveCameraPref();syncCameraOptions();closeMenu()};
 for(const b of zoomButtons)b.onclick=()=>{cameraPref.zoom=Number(b.dataset.cameraZoom);saveCameraPref();syncCameraOptions();closeMenu()};
 document.getElementById("mobileCelebrationToggle").onclick=()=>{cameraPref.celebrations=!cameraPref.celebrations;saveCameraPref();syncCameraOptions(false)};
 document.getElementById("mobileEdgeToggle").onclick=()=>{cameraPref.edges=!cameraPref.edges;saveCameraPref();syncCameraOptions(false);world.camera()};
 syncCameraOptions(false);
 const stickToggle=document.getElementById("mobileStickToggle");let stickOn=false;try{stickOn=localStorage.getItem("alchemist-touch-stick-v1")==="1"}catch{}
 function syncStick(){body.classList.toggle("mobile-stick-on",stickOn);stickToggle.setAttribute("aria-pressed",String(stickOn));stickToggle.textContent=(stickOn?"✓ ":"")+"Steuerstick im Hochformat"}
 stickToggle.onclick=()=>{stickOn=!stickOn;try{localStorage.setItem("alchemist-touch-stick-v1",stickOn?"1":"0")}catch{}syncStick();closeMenu()};syncStick();
 const stick=document.getElementById("mobileStick"),knob=stick?.querySelector(".stick-knob");let stickId=null,stickKeys=new Set();
 function stickMove(e){if(stickId!==e.pointerId||!world)return;const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,lim=r.width*.25,len=Math.hypot(dx,dy),scale=len>lim?lim/len:1;knob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;for(const k of stickKeys)world.keys.delete(k);stickKeys.clear();if(len>8){if(dx< -8)stickKeys.add("arrowleft");if(dx>8)stickKeys.add("arrowright");if(dy< -8)stickKeys.add("arrowup");if(dy>8)stickKeys.add("arrowdown")}for(const k of stickKeys)world.keys.add(k)}
 function releaseStick(){if(world)for(const k of stickKeys)world.keys.delete(k);stickKeys.clear();stickId=null;if(knob)knob.style.transform=""}
 if(stick){stick.addEventListener("pointerdown",e=>{if(!enabled||stickId!==null)return;e.preventDefault();world.onMove();world.cancelRoute();stickId=e.pointerId;stick.setPointerCapture?.(e.pointerId);stickMove(e)});stick.addEventListener("pointermove",stickMove);for(const type of ["pointerup","pointercancel","lostpointercapture"])stick.addEventListener(type,releaseStick);window.addEventListener("blur",releaseStick)}
 const noticeToggle=document.getElementById("mobileNoticeToggle"),noticePanel=document.getElementById("mobileNoticePanel");
 const noticeText=document.getElementById("mobileNoticeText"),noticeCount=document.getElementById("mobileNoticeCount"),noticeList=document.getElementById("mobileNoticeList");
 const notices=[...noticeHistory];let unread=notices.length;if(unread){noticeCount.textContent=String(unread);noticeCount.hidden=false}
 function closeNotices(){noticePanel.hidden=true;noticeToggle.setAttribute("aria-expanded","false")}
 function markRead(){unread=0;noticeCount.hidden=true}
 function renderNotices(){
  noticeList.replaceChildren();
  for(const text of notices.length?notices:["Keine neuen Meldungen."]){const li=document.createElement("li");li.textContent=text;noticeList.append(li)}
 }
 // Keep the latest feedback legible at the top, then return to the quiet bell.
 // Messages are session-only; no game state or storage is changed.
 window.alchemistNotice=(value)=>{
  const text=String(value);notices.unshift(text);if(notices.length>40)notices.pop();
  if(noticePanel.hidden){unread++;noticeCount.textContent=unread>99?"99+":String(unread);noticeCount.hidden=false}else renderNotices();

 };
 window.alchemistShowNotice=(text,reward=false)=>{noticeText.textContent=text||"Meldungen";noticeText.title=text||"Letzte Meldungen öffnen";noticeText.dataset.reward=String(reward);measureTop()};
 noticeToggle.addEventListener("click",()=>{closeMenu();if(!noticePanel.hidden){closeNotices();return}noticePanel.hidden=false;noticeToggle.setAttribute("aria-expanded","true");markRead();renderNotices()});
 document.getElementById("mobileNoticeClose").addEventListener("click",closeNotices);
 document.addEventListener("pointerdown",e=>{if(!noticePanel.hidden&&!noticePanel.contains(e.target)&&!noticeToggle.contains(e.target))closeNotices()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!noticePanel.hidden){closeNotices();noticeToggle.focus()}});
 const coachToggle=document.getElementById("mobileCoachToggle"),coachTitle=document.getElementById("coachTitle");
 let coachExpanded=false;
 function setCoach(open){coachExpanded=open;body.classList.toggle("mobile-coach-expanded",open);coachToggle.setAttribute("aria-expanded",String(open));coachToggle.setAttribute("aria-label",open?"Tutorialhinweis einklappen":"Tutorialhinweis vollständig lesen");coachToggle.title=coachToggle.getAttribute("aria-label")}
 coachToggle.addEventListener("click",()=>setCoach(!coachExpanded));
 let previousCoach=coachTitle.textContent;
 const sizeButtons=[document.getElementById("mobileDrawerSize"),document.getElementById("mobileOverviewSize")];
 function setSize(open){expanded=open;body.classList.toggle("mobile-sheet-expanded",open);for(const b of sizeButtons){const label=open?"Fenster verkleinern":"Fenster vergrößern";b.textContent=open?"▾":"▴";b.setAttribute("aria-expanded",String(open));b.setAttribute("aria-label",label);b.title=label}}
 for(const b of sizeButtons)b.addEventListener("click",()=>setSize(!expanded));
 const mapTop=viewport.querySelector(".map-top"),nearHint=document.getElementById("nearHint"),cameraControls=document.getElementById("cameraControls");
 // All screen overlays stay inside the world viewport in both layouts.
 function placeStatus(){viewport.insertBefore(mapTop,cameraControls);viewport.insertBefore(nearHint,cameraControls)}
 function measureTop(){body.style.setProperty("--mobile-top-height",top.offsetHeight+"px")}
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(measureTop).observe(top);
 viewport.addEventListener("pointerdown",()=>{if(overview)hideOverview();if(places)hidePlaces();closeMenu()});

 const currentDrawer=()=>typeof drawer==="undefined"?null:drawer;
 const footer=document.getElementById("drawerFooter"),primary=document.getElementById("drawerPrimary"),repeat=document.getElementById("drawerRepeat"),content=document.getElementById("drawerBody");
 let source=null,repeatSource=null;
 const exact=(value)=>content.querySelector('button[data-ui="'+value+'"]');
 const starts=(value)=>[...content.querySelectorAll('button[data-ui^="'+value+'"]')];
 const enabledFirst=list=>list.find(b=>!b.disabled)||list[0]||null;
 // Keep the action tied to the exact original button and its current state.
 // Do not guess a purchase, recipe, sale-all or day plan when several choices exist.
 function choosePrimary(id){
  const one=list=>list.length===1?list[0]:null;
  if(id==="brew")return exact("collect:brew")||content.querySelector(".story-brew button[data-ui=\"go:market\"]")||one(starts("storybrew:"))||exact("start");
  if(id==="story"||id==="forestKeeper")return enabledFirst([...starts("storydeliver:"),...starts("storyaccept:")])||content.querySelector("button[data-story-primary]");
  if(id?.startsWith("forest"))return one(starts("storygather:"))||content.querySelector("button[data-story-primary]");
  if(id==="herbs")return exact("harvest");
  if(id==="shelf"){const a=exact("stockorders"),b=exact("stockall");return a&&!a.disabled?a:b||a}
  if(id==="refine")return exact("collect:refine")||exact("go:research")||enabledFirst(starts("refine:").filter(b=>!b.disabled));
  if(id==="counter"||id==="customer")return enabledFirst(starts("serve:").filter(b=>!b.disabled))||(id==="customer"?one(starts("serve:")):null);
  if(id==="guild")return one(starts("sell:"));
  if(id==="research")return guidedPractice()?exact("buy:satchel"):null;
  if(id==="visitor")return one(starts("claimvisitor:"));
  if(id==="mailbox")return one(starts("ship:").filter(b=>!b.disabled));
  if(id==="contracts")return content.querySelector('[data-ui="go:mailbox"]');
  if(id==="daybook")return exact("endday");
  if(id==="greenhouse")return exact("gardenbuild");
  if(id==="builder")return exact("buildannex");
  if(id?.startsWith("plot"))return enabledFirst([...starts("gardenharvest:"),...starts("gardenwater:")])||exact("gardenextend");
  return null;
 }
 function syncDrawerPrimary(){
  const id=currentDrawer(),next=(enabled||id==="brew")&&!panel.hidden&&!overview?choosePrimary(id):null;
  if(source!==next){source?.classList.remove("mobile-primary-source");source=next}
  const nextRepeat=id==="brew"&&!panel.hidden&&!overview?exact("repeatbrew"):null;
  if(repeatSource!==nextRepeat){repeatSource?.classList.remove("mobile-primary-source");repeatSource=nextRepeat}
  repeat.hidden=!repeatSource;repeat.disabled=!!repeatSource?.disabled;repeatSource?.classList.add("mobile-primary-source");
  if(!source){footer.hidden=true;return}
  // Only hide duplicated source controls if their meaning is unambiguous in
  // the footer. Multi-choice cards keep their own buttons and context.
  const context=source.closest(".rowcard,.refine-card,.delivery-card,.selected-order");
  const heading=context?.querySelector(".grow strong,h3")?.textContent?.trim();
  const unique=["brew","herbs","shelf","visitor","daybook","greenhouse","builder","customer"].includes(id)||id?.startsWith("plot")||source.hasAttribute("data-story-primary");
  if(unique)source.classList.add("mobile-primary-source");else source.classList.remove("mobile-primary-source");
  const name=source.textContent.trim(),label=heading&&!unique?heading+" · "+name:name;
  if(primary.textContent!==label)primary.textContent=label;
  primary.disabled=source.disabled;
  primary.classList.toggle("guide-focus",source.classList.contains("guide-focus"));
  footer.hidden=false;
 }
 primary.addEventListener("click",()=>{const current=source;if(!current||!current.isConnected||current.disabled||panel.hidden||!current.dataset.ui)return;processAction(current.dataset.ui)});
 repeat.addEventListener("click",()=>{if(repeatSource?.isConnected&&!repeatSource.disabled&&!panel.hidden)processAction("repeatbrew")});
 window.alchemistSyncDrawerPrimary=syncDrawerPrimary;

 function setPage(name){for(const b of navButtons){if(b.dataset.mobilePage===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}}
 function setGroup(group){hud.dataset.mobileGroup=group;for(const b of tabButtons)b.setAttribute("aria-pressed",String(b.dataset.mobileGroup===group));if(overview)hud.scrollTop=0}
 function syncLayer(){
  const open=enabled&&(overview||places||!panel.hidden);
  const next=enabled?(places?"places":overview?"overview":!panel.hidden?currentDrawer()||"drawer":null):null;
  if(next!==layerKey){layerKey=next;setSize(false);if(next==="overview")hud.scrollTop=0;else if(next&&typeof resetDrawerScroll==="function")resetDrawerScroll()}
  dimmer.hidden=true;body.classList.toggle("mobile-layer-open",open);syncDrawerPrimary();
  if(places){setPage("places");return;}if(overview){setPage("orders");return;}
  const id=panel.hidden?null:currentDrawer();setPage(id==="bag"?"bag":id==="codex"?"codex":id==="daybook"||id==="evening"?"shop":["contracts","story","forestKeeper","forestJournal","letters","mailbox","visitor","customer","staff","greenhouse","market","villageBoard","builder","annex","reserve"].includes(id)?"orders":"shop");
 }
 function hideOverview(){overview=false;body.classList.remove("mobile-overview-open");syncLayer();}
 function hidePlaces(){places=false;placesPanel.hidden=true;syncLayer()}
 function closeLayer(){if(places)hidePlaces();if(overview)hideOverview();if(!panel.hidden&&typeof closeDrawer==="function")closeDrawer();syncLayer()}
 function showPlaces(){if(!enabled||practice)return;closeLayer();closeMenu();places=true;placesPanel.hidden=false;document.getElementById("mobilePlaceTitle").textContent=document.getElementById("gameTitle").textContent;placesPanel.querySelector(".places-scroll").scrollTop=0;syncLayer()}
 document.getElementById("mobilePlacesClose").onclick=hidePlaces;
 
 placesPanel.addEventListener("click",e=>{if(e.target.closest?.("[data-go],[data-ui]"))hidePlaces()});
 document.getElementById("desktopOrder").addEventListener("click",()=>{if(enabled)showOverview()});
 function showOverview(){if(!enabled||practice)return;if(places)hidePlaces();closeMenu();if(!panel.hidden&&typeof closeDrawer==="function")closeDrawer();overview=true;body.classList.add("mobile-overview-open");setGroup("orders");syncLayer();}
 function configure(){
  enabled=match.matches;body.classList.toggle("mobile-ui",enabled);nav.hidden=!enabled||practice;
  if(enabled){document.getElementById("mobileOverviewTabs").after(document.getElementById("nextGoal"));syncCameraOptions();info.append(brand,testButton);const day=document.getElementById("dayControls");info.insertBefore(day,testButton);document.getElementById("mobileStationMount").append(document.getElementById("quickStations"))}
  else{document.getElementById("task").before(document.getElementById("nextGoal"));document.getElementById("use").hidden=false;body.classList.remove("mobile-has-context");overview=false;places=false;placesPanel.hidden=true;body.classList.remove("mobile-overview-open");currency.before(brand);currency.after(testButton);closeMenu();releaseStick()}
  placeStatus();measureTop();if(!enabled)closeNotices();syncLayer();window.alchemistUpdateContext?.();
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{if(typeof world!=="undefined"&&world?.camera)world.camera()});
 }
 for(const b of navButtons)b.addEventListener("click",()=>{
  const page=b.dataset.mobilePage;
  if(page==="orders"){showOverview();return;}if(page==="places"){if(places)hidePlaces();else showPlaces();return;}
  if(places)hidePlaces();hideOverview();
  if(page==="shop"){closeLayer();returnToShop();return;}
  // bag / codex / daybook use the existing global data-ui handler.
  setPage(page);
 });
 for(const b of tabButtons)b.addEventListener("click",()=>setGroup(b.dataset.mobileGroup));
 document.getElementById("mobileOverviewClose").addEventListener("click",hideOverview);dimmer.addEventListener("click",closeLayer);
 hud.addEventListener("click",event=>{
  // A real order/contract click should take the user back to their character or
  // the existing game drawer, rather than leave a second modal in the way.
  const button=event.target.closest?.("[data-ui]");if(overview&&button&&!button.disabled)hideOverview();
 });
 if(typeof MutationObserver!=="undefined"){
  const ob=new MutationObserver(()=>{if(!panel.hidden&&places)hidePlaces();if(!panel.hidden&&overview)hideOverview();else syncLayer()});
  ob.observe(panel,{attributes:true,attributeFilter:["hidden"]});
  const title=document.getElementById("drawerTitle");if(title)ob.observe(title,{childList:true,characterData:true,subtree:true});
  new MutationObserver(()=>{if(previousCoach!==coachTitle.textContent){previousCoach=coachTitle.textContent;setCoach(false)}}).observe(coachTitle,{childList:true,characterData:true,subtree:true});
 }
 if(match.addEventListener)match.addEventListener("change",configure);else match.addListener?.(configure);
 // A deliberate swipe on the sheet header closes it; scrollable contents never
 // trigger dismissal. Upward swipe expands the sheet. No synthetic purchases.
 function swipeHeader(head,close,expand){let y=null,pid=null;head.addEventListener("pointerdown",e=>{if(!enabled||e.target.closest?.("button,a,input"))return;y=e.clientY;pid=e.pointerId;head.setPointerCapture?.(pid)});head.addEventListener("pointerup",e=>{if(pid!==e.pointerId)return;const dy=e.clientY-y;y=null;pid=null;if(dy>55)close();else if(dy< -55)expand?.()});head.addEventListener("pointercancel",()=>{y=null;pid=null})}
 swipeHeader(panel.querySelector(".drawer-head"),closeLayer,()=>setSize(true));swipeHeader(document.getElementById("mobileOverviewHead"),hideOverview,()=>setSize(true));swipeHeader(placesPanel.querySelector(".places-head"),hidePlaces);
 document.addEventListener("keydown",e=>{if(enabled&&e.key==="Escape"){closeMenu();if(places)hidePlaces();if(overview)hideOverview()}});
 const orderNav=nav.querySelector('[data-mobile-page="orders"]');
 window.alchemistUpdateContext=()=>{if(!enabled||!world)return;const btn=document.getElementById("use"),target=world.contextTarget(),customer=target?.customer,p=target?.station;let label="";
  if(customer)label=arrived(customer.uid)&&shop.stock[customer.customer.item]>=customer.customer.qty&&!shop.evening?"Kunden bedienen":"Mit "+customer.customer.name+" sprechen";
  else if(p){const id=p.id,d=shop.devices[id];if(d&&Date.now()>=d.end)label="Elixier abholen";else if(id==="herbs")label=canGather()?"Mondmoos sammeln":"Rohstofflager öffnen";else if(id==="brew")label="Kessel bedienen";else if(id==="shelf")label="Auslage bedienen";else if(id==="counter")label="Theke bedienen";else label=p.name+" öffnen";if(FOREST_PORTALS[id]||["gate","return","village","gardenExit","villageExit","annexExit","forestExit","forest","greenhouse","annex"].includes(id))label=p.name}
  btn.hidden=!label;body.classList.toggle("mobile-has-context",!!label);if(label&&btn.textContent!==label)btn.textContent=label;
  const urgent=shop.queue.some(patienceWarning),visitor=!!currentVisitor()&&!introActive();orderNav.classList.toggle("urgent",urgent);orderNav.classList.toggle("visitor-waiting",visitor);orderNav.setAttribute("aria-label",urgent?"Aufträge · Kunde wird ungeduldig":visitor?"Aufträge · Besucher wartet im Hof":"Aufträge");
 };

 setGroup("orders");configure();if(currentNotice)window.alchemistShowNotice(currentNotice.text,currentNotice.reward);
})();


// ----- desktop.js -----
"use strict";
// World-first shell. It only repositions existing controls and opens the same
// game actions. No new inventory or transaction implementation is introduced.
(function desktopShell(){
 if(typeof window.matchMedia!=="function"||typeof document.body?.insertAdjacentHTML!=="function")return;
 const $=id=>document.getElementById(id);
 const body=document.body,top=document.querySelector(".top"),gamebar=document.querySelector(".gamebar"),currency=document.querySelector(".currency"),controls=document.querySelector(".controls"),hud=$("desktopOverview"),panel=$("drawer"),day=$("dayControls"),quick=$("quickStations");
 const media=window.matchMedia("(max-width: 760px), (max-width: 1000px) and (max-height: 540px) and (orientation: landscape), (pointer: coarse) and (hover: none) and (max-width: 1000px)");
 const menu=$("gameMenuPanel"),travel=$("desktopTravel"),overviewToggle=$("desktopOverviewToggle"),travelToggle=$("desktopTravelToggle"),menuToggle=$("gameMenuToggle");
 let desktop=false;
 const set=(toggle,value)=>toggle.setAttribute("aria-expanded",String(value));
 function closeMenu(){menu.hidden=true;set(menuToggle,false)}
 function closeTravel(){travel.hidden=true;set(travelToggle,false)}
 function closeOverview(){body.classList.remove("desktop-overview-open");set(overviewToggle,false)}
 function closeLayers(){closeMenu();closeTravel();closeOverview()}
 window.alchemistCloseDesktopLayers=closeLayers;
 function showOverview(){if(!desktop)return;const was=body.classList.contains("desktop-overview-open");closeLayers();if(was)return;if(!panel.hidden)closeDrawer();body.classList.add("desktop-overview-open");set(overviewToggle,true);hud.scrollTop=0}
 function showTravel(){if(!desktop)return;const was=!travel.hidden;closeLayers();if(was)return;if(!panel.hidden)closeDrawer();travel.hidden=false;set(travelToggle,true);const ret=travel.querySelector('[data-ui="go:return"]');if(ret)ret.hidden=!world?.inCourtyard}
 function showMenu(){if(!desktop)return;const was=!menu.hidden;closeLayers();if(was)return;menu.hidden=false;set(menuToggle,true);$("desktopSlotLabel").textContent=(TEST_MODE?"Separater Testmodus":PRACTICE_MODE?"Separater Übungsladen":"Spielstand "+SAVE_SLOT)+" · "+($("saveText").textContent||"Lokal gespeichert")}
 function configure(){
  desktop=!media.matches;closeLayers();
  if(desktop){currency.after(day);$("desktopStationMount").append(quick);$("use").textContent="✦ Interagieren"}
  else{$("mobileInfo").insertBefore(day,$("testModeButton"));$("mobileStationMount").append(quick)}
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>world?.camera());
 }
 async function fullscreen(){if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}return}if(!document.documentElement.requestFullscreen){toast("Dein Browser unterstützt hier kein Vollbild.");return}try{await document.documentElement.requestFullscreen()}catch{toast("Vollbild ist in diesem Fenster nicht verfügbar.")}}
 overviewToggle.addEventListener("click",showOverview);$("desktopOrder").addEventListener("click",showOverview);$("desktopOverviewClose").addEventListener("click",closeOverview);
 travelToggle.addEventListener("click",showTravel);$("desktopTravelClose").addEventListener("click",closeTravel);menuToggle.addEventListener("click",showMenu);
 $("desktopHelp").addEventListener("click",()=>{closeLayers();help()});$("desktopFullscreen").addEventListener("click",()=>{closeLayers();fullscreen()});
 // Keep physical navigation and the same click handlers in every scene.
 travel.addEventListener("click",e=>{if(e.target.closest?.("[data-ui],[data-go]"))closeTravel()});
 hud.addEventListener("click",e=>{if(desktop&&e.target.closest?.("[data-ui]:not([disabled])"))closeOverview()});
 $("viewport").addEventListener("pointerdown",()=>{if(desktop)closeLayers()});
 document.addEventListener("pointerdown",e=>{if(!desktop)return;if(!menu.hidden&&!menu.contains(e.target)&&!menuToggle.contains(e.target))closeMenu();if(!travel.hidden&&!travel.contains(e.target)&&!travelToggle.contains(e.target))closeTravel();if(body.classList.contains("desktop-overview-open")&&!hud.contains(e.target)&&!overviewToggle.contains(e.target)&&!$("desktopOrder").contains(e.target))closeOverview()});
 window.addEventListener("keydown",e=>{if(!desktop||e.target?.matches?.("input,textarea,select")||$("modal").open||saveConflict||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key.toLowerCase();if(k==="escape"){closeLayers();return}if(e.repeat)return;if(k==="i"){e.preventDefault();processAction("bag")}else if(k==="k"){e.preventDefault();processAction("codex")}else if(k==="j"){e.preventDefault();showOverview()}else if(k==="m"){e.preventDefault();showTravel()}else if(k==="f"){e.preventDefault();fullscreen()}});
 if(media.addEventListener)media.addEventListener("change",configure);else media.addListener?.(configure);
 configure();
})();


// ----- audio-prefs.js -----
"use strict";
// Shared, backward-compatible audio controls for the title screen and the game.
window.AlchemistAudioPrefs=(()=>{
 const labels={music:"Fantasy-Musik",ambience:"Raumgeräusche",clicks:"Tastenklicks & Aktionen",celebrations:"Erfolgsklänge",voices:"Besucherstimmen"};
 const ids=Object.keys(labels);
 function load(key){const p={volume:{}};let old=null;try{old=JSON.parse(localStorage.getItem(key)||"null")}catch{}for(const id of ids){p[id]=typeof old?.[id]==="boolean"?old[id]:true;const v=old?.volume?.[id];p.volume[id]=typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(100,v)):100}return p}
 function save(key,p){try{localStorage.setItem(key,JSON.stringify(p))}catch{}}
 function render(p){return ids.map(id=>'<div class="sound-setting sound-volume"><div class="sound-title"><strong>'+labels[id]+'</strong><button class="btn secondary" type="button" data-sound="'+id+'" aria-label="'+labels[id]+'" aria-pressed="'+p[id]+'">'+(p[id]?"An":"Aus")+'</button></div><label class="volume-line"><span>Lautstärke</span><input type="range" min="0" max="100" step="5" data-volume="'+id+'" aria-label="Lautstärke '+labels[id]+'" value="'+p.volume[id]+'"><output data-volume-label="'+id+'">'+p.volume[id]+' %</output></label></div>').join("")}
 function interact(event,p,key,onChange=()=>{}){let el=event.target;let id=el.dataset?.sound;if(event.type==="click"&&ids.includes(id)){p[id]=!p[id];el.textContent=p[id]?"An":"Aus";el.setAttribute("aria-pressed",String(p[id]));save(key,p);onChange(id);return true}id=el.dataset?.volume;if(event.type==="input"&&ids.includes(id)){p.volume[id]=Math.max(0,Math.min(100,Number(el.value)||0));const out=el.closest(".sound-setting")?.querySelector("[data-volume-label]");if(out)out.textContent=p.volume[id]+" %";save(key,p);onChange(id);return true}return false}
 return {ids,labels,load,save,render,interact};
})();


// ----- soundscape.js -----
"use strict";
// Original bundled ambience and effects. No autoplay until a deliberate interaction.
(function soundscape(){
 if(typeof Audio!=="function")return;
 const key=TEST_MODE?"alchemist-test-sound-v1":"alchemist-sound-v1",prefs=window.AlchemistAudioPrefs,settings=prefs.load(key);
 const music=new Audio("assets/workshop-music.mp3"),achievement=new Audio("assets/achievement.wav");
 const rooms={shop:["Kessel & Kamin","workshop-ambience.mp3"],courtyard:["Hof · Wind & Vögel","courtyard-ambience.mp3"],garden:["Gewächshaus · Tropfen & Blätter","garden-ambience.mp3"],village:["Dorf · Marktgeräusche","village-ambience.mp3"],annex:["Lager · Holz & Wind","warehouse-ambience.mp3"],forest:["Wald · Wind & Vögel","courtyard-ambience.mp3"]};
 const tracks={};for(const [id,[label,file]] of Object.entries(rooms)){const track=new Audio("assets/"+file);tracks[id]=track;track.loop=true;track.preload="none";watch(label,track)}
 music.loop=true;music.preload="none";achievement.preload="auto";watch("Fantasy-Musik",music);watch("Erfolgsklang",achievement);
 function watch(label,track){for(const event of ["playing","pause","ended"])track.addEventListener(event,()=>window.alchemistTestSound?.(label+" · "+(event==="playing"?"spielt":event==="pause"?"pausiert":"beendet")))}
 const gainFor=(id,original)=>settings[id]?original*settings.volume[id]/100:0;
 let started=false,ctx=null,scene="shop",lastEffect=0,musicPending=new WeakSet();const button=document.getElementById("audioSettings");
 function setTrack(track,active,volume){track.volume=volume;if(active&&volume>0){if(track.paused&&!musicPending.has(track)){musicPending.add(track);try{Promise.resolve(track.play()).catch(()=>{}).finally(()=>musicPending.delete(track))}catch{musicPending.delete(track)}}}else if(!track.paused||musicPending.has(track))track.pause()}
 function playback(){const active=started&&!document.hidden;setTrack(music,active,gainFor("music",.28));for(const [id,track] of Object.entries(tracks))setTrack(track,active&&id===scene,gainFor("ambience",id==="shop"?.26:.27));achievement.volume=gainFor("celebrations",.30);
  if(!achievement.volume||document.hidden)window.alchemistStopCelebration();
  if(button){const on=prefs.ids.some(id=>settings[id]&&settings.volume[id]>0);button.classList.toggle("muted",!on);button.textContent=on?"♫":"♪";button.setAttribute("aria-label",on?"Klangeinstellungen":"Ton aus · Klangeinstellungen")}
 }
 window.alchemistRoomChanged=id=>{if(rooms[id]&&scene!==id){scene=id;playback()}};
 window.alchemistStopCelebration=()=>{try{achievement.pause();achievement.currentTime=0}catch{}};
 window.alchemistPlayCelebration=()=>{if(!gainFor("celebrations",1)||!started||document.hidden)return;try{achievement.currentTime=0;achievement.play().catch(()=>{})}catch{}};
 function context(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!ctx)ctx=new AC();if(ctx.state==="suspended")ctx.resume().catch(()=>{});return ctx}
 function clickSound(){const volume=gainFor("clicks",.085);if(!volume||document.hidden)return;try{if(!context())return;const count=Math.max(1,Math.floor(ctx.sampleRate*.045)),buffer=ctx.createBuffer(1,count,ctx.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<count;i++)samples[i]=(Math.random()*2-1)*Math.exp(-i/(count*.14));const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buffer;filter.type="lowpass";filter.frequency.value=1700;gain.gain.value=volume;src.connect(filter).connect(gain).connect(ctx.destination);src.start();window.alchemistTestSound?.("Tastenklick · gespielt")}catch{}}
 // Short original non-musical action cues, quieter than the UI. Never play for other rooms.
 window.alchemistPlayEffect=(kind)=>{if(kind==="step"){const v=gainFor("clicks",.05);if(!started||!v||document.hidden)return;try{if(!context())return;const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type="triangle";o.frequency.setValueAtTime(95+Math.random()*30,t);o.frequency.exponentialRampToValueAtTime(48,t+.07);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.1)}catch{}return}const volume=gainFor("clicks",.075);if(!started||!volume||document.hidden||Date.now()-lastEffect<180)return;const presets={sale:[880,1320,.18,"Verkauf · Münzen"],brew:[150,370,.27,"Kessel · Anheizen"],Ruhe:[196,147,.6,"Kessel · Ruhe"],Fluss:[220,330,.45,"Kessel · Fluss"],Impuls:[110,660,.2,"Kessel · Impuls"],solve:[392,784,.7,"Rätsel · Es geht auf"],wrong:[180,120,.3,"Rätsel · Noch nicht"],collect:[540,950,.22,"Elixier · Abholen"],garden:[300,600,.18,"Garten · Handgriff"],"klang-hoch":[1318,1310,1.1,"Klanghalm · hoch"],"klang-tief":[523,520,1.3,"Klanghalm · tief"],"klang-mittel":[880,875,1.2,"Klanghalm · Mitte"]},p=presets[kind];if(!p)return;try{if(!context())return;lastEffect=Date.now();const [a,b,d,label]=p,t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type="sine";o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.55);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.018);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d);window.alchemistTestSound?.(label.replace(" · "," – ")+" · gespielt")}catch{}};
 let voiceTimer=null,voiceText=null,voiceFull="",voiceLabel="",voiceNodes=new Set();
 window.alchemistStopVoice=()=>{clearInterval(voiceTimer);voiceTimer=null;if(voiceText){voiceText.textContent=voiceFull;voiceText.style.minHeight="";voiceText.closest(".visitor-dialogue")?.querySelector("[data-voice-skip]")?.setAttribute("hidden","")}voiceText=null;for(const node of voiceNodes){try{node.stop()}catch{}}voiceNodes.clear();if(voiceLabel){window.alchemistTestSound?.(voiceLabel+" · beendet");voiceLabel=""}};
 function syllable(id,i){let volume=gainFor("voices",.045);if(!volume||!started||document.hidden)return;try{if(!context())return;let hash=[...id].reduce((a,c)=>((a*31+c.charCodeAt(0))>>>0),0),base=120+hash%190,t=ctx.currentTime;const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type="triangle";o.frequency.setValueAtTime(base*(1+(i%5)*.045),t);o.frequency.exponentialRampToValueAtTime(base*.82,t+.09);f.type="lowpass";f.frequency.value=900+hash%1100;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.10);o.connect(f).connect(g).connect(ctx.destination);voiceNodes.add(o);o.onended=()=>voiceNodes.delete(o);o.start(t);o.stop(t+.11)}catch{}}
 window.alchemistMumble=(id,i)=>syllable(String(id),i);
 window.alchemistAnimateDialogue=(target)=>{window.alchemistStopVoice();const box=target?.closest?.(".visitor-dialogue[data-speaker]")||document.querySelector(".visitor-dialogue[data-speaker]"),p=box?.querySelector("p");if(!p)return;voiceText=p;voiceFull=window.alchTr?window.alchTr(p.textContent):p.textContent;const full=voiceFull,id=box.dataset.speaker;let i=0,reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;if(!reduced){p.style.minHeight=Math.ceil(p.getBoundingClientRect().height)+"px";p.textContent="";box.querySelector("[data-voice-skip]")?.removeAttribute("hidden")}if(gainFor("voices",1)&&started){voiceLabel="Besucherstimme – "+(box.dataset.name||id);window.alchemistTestSound?.(voiceLabel+" · spielt")}if(reduced&&!voiceLabel){window.alchemistStopVoice();return}voiceTimer=setInterval(()=>{if(!p.isConnected||document.hidden){window.alchemistStopVoice();return}i=Math.min(full.length,i+3);if(!reduced)p.textContent=full.slice(0,i);if(i%9===3)syllable(id,i);if(i>=full.length)window.alchemistStopVoice()},45)};
 document.addEventListener("click",e=>{if(e.target.closest?.("[data-voice-replay]"))window.alchemistAnimateDialogue(e.target);if(e.target.closest?.("[data-voice-skip]"))window.alchemistStopVoice()});
 function openSound(){const modal=document.getElementById("modal");document.getElementById("modalBody").innerHTML='<h2>Klänge</h2>'+prefs.render(settings);if(typeof openGameModal==="function")openGameModal();else{if(!modal.open)modal.showModal();document.getElementById("modalBody").scrollTop=0;}}
 if(button)button.addEventListener("click",openSound);
 const changed=id=>{if(id==="voices"&&!gainFor("voices",1))window.alchemistStopVoice();playback()};
 document.addEventListener("input",e=>prefs.interact(e,settings,key,changed));
 document.addEventListener("click",e=>{const target=e.target.closest?.("button,a,summary");if(target?.disabled)return;if(!started){started=true;scene=document.getElementById("world")?.dataset.scene||"shop";playback()}if(prefs.interact(e,settings,key,changed))return;if(target)clickSound()},true);
 document.addEventListener("visibilitychange",()=>{playback();if(document.hidden)window.alchemistStopVoice()});
 window.addEventListener("pagehide",()=>{music.pause();for(const t of Object.values(tracks))t.pause();window.alchemistStopCelebration();window.alchemistStopVoice()});
// Leise Ortsklänge aus dem Rechner: Regen, Tropfen in der Grotte, das Brummen der langen Nacht.
 let layers=null;
 function placeSounds(){
  const now=window.alchemistPlace?.()||{},base=started&&!document.hidden?gainFor("ambience",1):0;if(!layers&&!(base&&(now.rain||now.night||now.grotto)))return;
  try{if(!context())return;if(!layers){const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const noise=ctx.createBufferSource(),f=ctx.createBiquadFilter(),rain=ctx.createGain();noise.buffer=buf;noise.loop=true;f.type="bandpass";f.frequency.value=2600;f.Q.value=.4;rain.gain.value=0;noise.connect(f).connect(rain).connect(ctx.destination);noise.start();
    const o1=ctx.createOscillator(),o2=ctx.createOscillator(),night=ctx.createGain();o1.frequency.value=55;o2.frequency.value=58.3;night.gain.value=0;o1.connect(night);o2.connect(night);night.connect(ctx.destination);o1.start();o2.start();layers={rain,night}}
   const t=ctx.currentTime;layers.rain.gain.setTargetAtTime(now.rain?base*.035*(now.indoor?.35:1):0,t,.8);layers.night.gain.setTargetAtTime(now.night?base*.05:0,t,1.5);
   if(base&&now.grotto&&Math.random()<.55){const o=ctx.createOscillator(),g=ctx.createGain(),h=900+Math.random()*900;o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(h*1.6,t+.05);g.gain.setValueAtTime(base*.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.3)}
  }catch{}
 }
 setInterval(placeSounds,900);
 playback();
})();
window.alchemistPlace=()=>({rain:!world?.inForest&&typeof Find!=="undefined"&&Find.rain()&&world?.inCourtyard||Ambience.rainy(shop)&&world?.forestArea!=="grotto",indoor:!world?.inCourtyard||world?.inAnnex||world?.inGarden,night:!!world?.inForest&&(Night.dark(shop)||Mission.searching(shop)||world.forestArea==="lake"),grotto:!!world?.inForest&&world.forestArea==="grotto"});
Celebration.start();

