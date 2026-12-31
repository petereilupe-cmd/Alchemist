"use strict";
// Shared business rules. Existing shop upgrades continue to own their original
// benefits; the roster simply gives the player control over the human employees.
const Enterprise=(()=>{
 const ROLES={sales:{name:"Verkauf",icon:"◈",description:"Bedient Kunden aus der Auslage."},stock:{name:"Regal",icon:"▧",description:"Räumt bestellte Elixiere ein."},supply:{name:"Einkauf",icon:"◈",description:"Kauft fehlende Mineralien beim Dorfhändler; bezahlt mit Gold und lässt mindestens 35 Gold übrig."},garden:{name:"Garten",icon:"🌱",description:"Erntet bis zu 60 Stück je Pflanze und sät die knappste bekannte Pflanze. Überschuss bleibt ungesammelt; manuelle Ernten sind unbegrenzt innerhalb des Tageslimits."},idle:{name:"Pause",icon:"Ⅱ",description:"Keine automatische Arbeit."}};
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
