#!/usr/bin/env node
// Reproducible, informed-player simulation using the production bundle + QA VM.
// No test cheats, no fabricated stock/cash/rep; station movement is abstracted.
// Seeded demand, actual crafting, market, deliveries, bonuses, daily timers,
// payroll and upgrades. A player makes one coordinated investment round
// whenever worthwhile. Individual purchased levels are logged separately.
const {createGame}=require('./game-qa.cjs');
const g=createGame();
const out=g.run(`
(() => {
 let seed=94221; Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let villageGold=0;
 const rows=[], bought=[], priceRows=SPECIAL.map(r=>({name:r.name,id:r.id,price:r.price}));
 const at=id=>{
  const hs=STATIONS.some(z=>z.id===id);
  if(hs){if(world.inCourtyard)world.exitCourtyard()}
  else{
   if(!world.inCourtyard)world.enterCourtyard();
   if(world.inGarden)world.exitGarden();if(world.inAnnex)world.exitAnnex();if(world.inVillage)world.exitVillage();
   if(["market","villageBoard","builder"].includes(id))world.enterVillage();
   if(id.startsWith("plot"))world.enterGarden();
   if(id==="reserve")world.enterAnnex();
  }
  let st=world.currentStations().find(z=>z.id===id);if(!st)throw Error("station "+id);
  Object.assign(world.player,st);openDrawer(id);
 };
 const actorStep=()=>{if(!world.inCourtyard)world.advanceInteriorActors(shop,shop.queue,1)};
 const wait=ms=>{for(let left=ms;left>0;){let dt=Math.min(1000,left);advance(dt);left-=dt;actorStep();tick()}};
 const loadStock=(id,q)=>{if(q>0){at("shelf");stock(id,q)}};
 const tendGarden=()=>{if(!gardenState().built)return;let g=gardenState();for(let i=0;i<g.beds;i++){
  at("plot"+i);let p=g.plots[i];if(p&&p.end<=Date.now()&&gardenHarvestLeft()>0)harvestGarden(i);
  if(!g.plots[i]){let plants=M.map((_,j)=>j).filter(j=>unlocked(j)&&isPlant(j)).sort((a,b)=>s.materials[a]-s.materials[b]);if(plants.length)plantGarden(i,plants[0])}
  p=g.plots[i];if(p&&!p.watered&&p.end>Date.now()+2000)waterGarden(i);
 }};
 const buyRaw=(id,need)=>{if(!unlocked(id))return false;
  if(s.materials[id]<need&&id===0&&canGather()){at("herbs");gatherAtStation()}
  if(s.materials[id]<need&&isPlant(id)&&gardenState().built)tendGarden();
  while(s.materials[id]<need){let left=need-s.materials[id],q=left>10?30:left>5?10:5;if(q>marketAvailable(id)||s.gold<marketCost(id,q))q=[30,10,5,1].find(x=>x<=marketAvailable(id)&&x<=Math.max(left,5)&&s.gold>=marketCost(id,x))||0;if(!q)return false;
   at("market");if(!marketBuy(id,q))return false;
  }return true
 };
 function craft(id,needed,depth=0){
  if(depth>8)return false;const r=ITEMS[id];if(!r)return false;
  let attempt=0;
  while(bag(id)<needed&&attempt++<30){
   if(bagRoom()===0)return false;
   if(isBase(id)){
    if(!unlocked(r.a)||!unlocked(r.b))return false;
    let q=Math.min(maxBatch(),Math.ceil((needed-bag(id))/yieldFor(r,r.mode)),Math.floor(bagRoom()/yieldFor(r,r.mode)));if(clockStopped())q=Math.min(q,productionLeft("brew"));if(q<=0)return false;
    if(!buyRaw(r.a,q*(r.a===r.b?2:1))||!buyRaw(r.b,q))return false;
    at("brew");s.selection=[r.a,r.b];s.mode=r.mode;selectedBatch=q;if(!startBase())return false;
    let ms=shop.devices.brew.end-Date.now();wait(ms+10);if(shop.devices.brew&&!collectDevice("brew"))return false;
   }else{
    if(!refineAvailable(r))return false;
    let q=Math.min(refineMax(),Math.ceil((needed-bag(id))/(sl("apparatus")?2:1)));if(clockStopped())q=Math.min(q,productionLeft("refine"));if(q<=0)return false;
    if(!craft(r.a,q,depth+1)||!craft(r.b,q,depth+1))return false;
    at("refine");selectedRefineBatch=q;if(!startRefine(r.idx))return false;let ms=shop.devices.refine.end-Date.now();wait(ms+10);if(shop.devices.refine&&!collectDevice("refine"))return false;
   }
   if(shop.evening&&depth===0&&productionLeft(isBase(id)?"brew":"refine")===0&&bag(id)<needed)return false;
  }
  return bag(id)>=needed
 }
 const visit=()=>{let e=currentVisitor();if(e){at("visitor");claimVisitor(e.id);return true}return false};
 const ship=()=>{let o=Campaign.orders(s.campaign)[0];if(!o||!o.items.every(x=>isBase(x.id)?unlocked(ITEMS[x.id].a)&&unlocked(ITEMS[x.id].b):refineAvailable(ITEMS[x.id])))return false;
  for(let x of o.items){let need=Math.max(0,x.qty-availableForOrder(o,x.id));if(need&&!craft(x.id,bag(x.id)+need))return false;at("mailbox");packOrder(o.id)}
  at("mailbox");return shipOrder(o.id)
 };
 const village=()=>{at("villageBoard");let raw=villageOrder("raw"),el=villageOrder("elixir");if(raw&&buyRaw(raw.item,raw.qty)){at("villageBoard");if(deliverVillage("raw"))villageGold+=raw.gold}
  if(el&&craft(el.item,el.qty)){at("villageBoard");if(deliverVillage("elixir"))villageGold+=el.gold}
 };
 const list=()=>[...upgrades.map(u=>({u,kind:"legacy",lev:level(u.id),price:cost(u),ready:allowed(u),max:u.max})),...STORE_UP.map(u=>({u,kind:"shop",lev:sl(u.id),price:shopCost(u),ready:shopUpgradeAllowed(u),max:u.max||1}))];
 const note=(name,price,rp)=>bought.push({day:shop.day,name,price,rp});
 const invest=()=>{
  // Prefer production / sales basics within the budget rather than blindly
  // maxing levels, then higher tiers. Keep a working reserve for next day.
  let reserve=shop.day<4?45:shop.day<10?100:180;
  const priority=["satchel","refinery","batch","supplier","restocker","crucible","atelier","clerk","storage","bottler","lens","apprentice","trade","apparatus","golem","automaton","greenhouse","ambassador","warehouse","refinebatch","master","crystal","merchant","masterstaff","sanctuary","academy","window"];
  let num=0;
  while(num<3){
   let a=list().filter(x=>x.lev===0&&x.ready&&s.gold>=x.price.gold+reserve&&s.rp>=x.price.rp).sort((a,b)=>priority.indexOf(a.u.id)-priority.indexOf(b.u.id));
   if(!a.length)break;
   let x=a[0];at("research");if(!(x.kind==="legacy"?buyLegacy(x.u.id):buyShop(x.u.id)))break;note(x.u.name,x.price.gold,x.price.rp);num++;
  }
  // Higher levels when the business has a significant surplus. Prioritize
  // material/output upgrades rather than every decorative level.
  if(num===0&&shop.day>=7){
   let x=list().filter(x=>x.lev>0&&x.lev<x.max&&x.ready&&s.gold>=x.price.gold*2+reserve&&s.rp>=x.price.rp*2).sort((a,b)=>priority.indexOf(a.u.id)-priority.indexOf(b.u.id))[0];
   if(x){at("research");if(x.kind==="legacy"?buyLegacy(x.u.id):buyShop(x.u.id))note(x.u.name+" "+(x.lev+1),x.price.gold,x.price.rp)}
  }
 };
 // Actual onboarding from new normal save.
 at("herbs");gatherAtStation();at("brew");s.selection=[0,1];s.mode="Fluss";selectedBatch=1;assert(startBase());wait(5000);if(shop.devices.brew)assert(collectDevice("brew"));at("shelf");stockAll();
 at("counter");while(!arrived(shop.queue[0].uid)){wait(1000)}assert(serve(shop.queue[0].uid));at("research");assert(buyLegacy("satchel"));note(upgrades[0].name,35,0);
 for(let day=1;day<=30;day++){
  assert.equal(shop.day,day);villageGold=0;if(day>=2)visit();
  if(day>=3&&${process.argv.includes("--busy")}){at("counter");openDrawer("staff");setTraffic("busy")}
  if(day>=2&&!gardenState().built&&shop.rep>=1&&s.gold>=100){at("greenhouse");if(buildGarden())note("Gewächshaus",60,0)}
  if(day>=2)tendGarden();
  // Make new discoveries from received scrolls, up to 2 each day, plus
  // deliberate known-formula experiments. They consume real materials/time.
  if(day>1){
   let can=BASE.filter(r=>!s.known.includes(r.id)&&unlocked(r.a)&&unlocked(r.b));
   can.sort((a,b)=>Number(revealed(b.id))-Number(revealed(a.id))||a.id-b.id);
   for(let r of can.slice(0,2)){if(bagRoom()<8)break;craft(r.id,1)}
  }
  // Operating shift; actual customer spawn timing and actual orders.
  let guard=0;
  while(!shop.evening&&guard++<500){
   if(${process.argv.includes("--short")}&&day>=2&&shop.dayElapsed>=(day>=5?110000:170000)){endDay();break}
   if(world.inCourtyard)world.exitCourtyard();actorStep();
   let q=shop.queue.find(q=>arrived(q.uid))||shop.queue[0];
   if(q){let need=Math.max(0,q.qty-shop.stock[q.item]);if(need&&bag(q.item)<need){craft(q.item,need)}
    if(shop.evening)break;
    if(bag(q.item)>0&&need)loadStock(q.item,Math.min(need,bag(q.item)));
    if(world.inCourtyard)world.exitCourtyard();at("counter");actorStep();
    if(arrived(q.uid)&&shop.stock[q.item]>=q.qty)serve(q.uid);
   }
   // Unreserved surplus enters shelves, freeing backpack room.
   if(bagCount()>35){at("shelf");stockAll()}
   wait(3000);
  }
  if(!shop.evening)throw Error("day did not close "+day);
  // Evening: reserve and ship at most two available contracts; do village
  // board tasks; real paused production limits and market stock enforced.
  if(day>=2)tendGarden();
  if(day>=3){for(let i=0;i<2;i++){if(!ship())break;visit()}village()}
  // Sell only a limited surplus (wholesale has diminishing prices).
  at("guild");for(const r of ITEMS){if(bag(r.id)>5)wholesale(r.id,true)}
  invest();
  let l=shop.ledger[day]||{};
  rows.push({day,villageGold,shiftSeconds:Math.round(shop.dayElapsed/1000),income:l.income||0,wages:l.wages||0,purchases:l.purchases||0,served:l.served||0,lost:l.lost||0,rep:shop.rep,gold:s.gold,rp:s.rp,orders:s.campaign.completed.length,bought:bought.filter(x=>x.day===day)});
  if(day<30){if(world.inCourtyard)world.exitCourtyard();assert(startDay("workshop"))}
 }
 return JSON.stringify({rows,priceRows,totals:{served:shop.served,rep:shop.rep,gold:s.gold,rp:s.rp,orders:s.campaign.completed.length,firstTier:list().filter(x=>x.lev).length,totalTypes:list().length,upgrades:list().filter(x=>x.lev).map(x=>[x.u.id,x.lev]),unbought:list().filter(x=>!x.lev).map(x=>({id:x.u.id,rep:x.u.rep,gold:x.price.gold,rp:x.price.rp,ready:x.ready}))}})
})()
`);
console.log(JSON.stringify(JSON.parse(out),null,2));
