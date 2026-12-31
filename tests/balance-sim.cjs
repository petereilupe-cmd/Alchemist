#!/usr/bin/env node
/* Rechnet 30 Ladentage mit einem fleißigen, aber nicht perfekten Spieler durch.
 * Aufruf: node tests/balance-sim.cjs [normal|busy] [lichtseide]  – ohne Angabe alle vier Läufe.
 * Verkauf, Preise, Kunden, Löhne und Ausbauten kommen aus dem echten Spiel; nur Laufwege sind durch Handgriffzeiten ersetzt. */
const {createGame}=require('./game-qa.cjs');
const DAYS=30;
function run(traffic,early){
 const g=createGame();
 return JSON.parse(g.run(`(()=>{
 let seed=7;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 s.onboarding.step=INTRO_COUNT;estate().traffic="${traffic}";arrived=()=>true;nearOrder=()=>true;near=()=>true;shop.tutorialGift=true;
 const EARLY=${early},rows=[];let hands=0;const learn=id=>{if(!s.campaign.scrolls.includes(id))s.campaign.scrolls.push(id)};
 const usable=()=>BASE.filter(r=>template(r.id)&&unlocked(r.a)&&unlocked(r.b)&&!Forest.isMaterial(r.a)&&!Forest.isMaterial(r.b)&&resonanceKnown(r.id));
 const unit=r=>(marketCost(r.a,1)+marketCost(r.b,1));
 const buy=(i,q)=>{q=Math.min(q,marketAvailable(i),Math.floor((s.gold-4)/marketCost(i,1)));if(q>0){const c=marketCost(i,q);if(c>s.gold)return;s.gold-=c;amountLedger("purchases",c);s.materials[i]+=q;Village.recordPurchase(shop,i,q)}};
 const brew=()=>{
  const want=pendingDemand(),rate=r=>{const y=yieldFor(r,r.mode),have=avail(r.id)-want[r.id];return customerValue(r)*(have<0?3:have>8?.05:have>4?.4:1)-unit(r)/y};
  const list=usable().sort((a,b)=>rate(b)-rate(a));for(const r of list){if(rate(r)<=0)break;let q=Math.min(maxBatch(),Math.max(1,Math.floor(bagRoom()/yieldFor(r,r.mode))));for(;q>0;q--){for(const i of new Set([r.a,r.b])){const need=q*((r.a===i)+(r.b===i))-s.materials[i];if(need>0)buy(i,need)}if(canCraft(r,q))break}if(q<1)continue;s.selection=[r.a,r.b];s.mode=r.mode;selectedBatch=q;if(startBase()){hands+=6;return}}
 };
 const upgradesBuy=()=>{for(const u of STORE_UP){if(["refinery"].includes(u.id)&&shop.rep<5)continue;if((u.evening&&!shop.evening)||sl(u.id)>=(u.max||1)||!shopUpgradeAllowed(u))continue;const c=shopCost(u);if(s.gold>c.gold*1.25+40&&s.rp>=c.rp){drawer="research";buyShop(u.id);drawer=null;return}}
  for(const u of upgrades){if(!allowed(u)||level(u.id)>=u.max)continue;const c=cost(u);if(s.gold>c.gold*1.25+40&&s.rp>=c.rp){drawer="research";buyLegacy(u.id);drawer=null;return}}
  const b=Village.nextAnnex(shop);if(shop.evening&&b&&shop.rep>=b.rep&&s.gold>b.gold*1.3&&s.rp>=b.rp){s.gold-=b.gold;amountLedger("purchases",b.gold);s.rp-=b.rp;villageState().annex=b.level}};
 for(let d=1;d<=${DAYS};d++){
  if(EARLY&&d===3){s.campaign.seeds.push(5);learn(24);shop.resonanceVerified.push(24)}
  if(d===2){s.campaign.seeds.push(2);s.campaign.scrolls.push(2)}
  s.materials[0]+=gatherAmount();dailyLimits().wild=5;
  if(gardenState().built){for(const i of [0,5,6])if(unlocked(i))s.materials[i]=Math.min(60,s.materials[i]+20)}else if(shop.rep>=1&&s.gold>230){s.gold-=150;amountLedger("purchases",150);gardenState().built=true}
  const v=currentVisitor();if(v)claimVisitor(v.id);
  drawer=null;let lost=shop.missed,spec=0;
  for(let t=0;t<300&&!shop.evening;t++){
   advance(1000);if(hands>0)hands--;Talk.close();$("nightCinema").hidden=true;tick();drawer=null;if(shop.evening)break;
   if(hands>0)continue;
   const j=shop.devices.brew;if(j&&Date.now()>=j.end){if(!collectDevice("brew")){const r=ITEMS.filter(r=>bag(r.id)>0).sort((a,b)=>bag(b.id)-bag(a.id))[0];if(r)stock(r.id,20);if(bagRoom()<8)wholesale(r.id,false)}hands+=4;continue}
   const q=shop.queue.find(q=>q.wish?ITEMS.some(r=>avail(r.id)>0):canServe(q));
   if(q){if(q.wish){const w=Folk.wishOf(q),best=ITEMS.filter(r=>avail(r.id)>0).sort((a,b)=>["wrong","fitting","perfect"].indexOf(Folk.judge(w.want,b.id))-["wrong","fitting","perfect"].indexOf(Folk.judge(w.want,a.id)))[0];Folk.give(q.uid,best.id)}else serve(q.uid);if(shop.gifts.pending)Gifts.accept();Folk.state().event.day=shop.day;hands+=4;continue}
   if(sl("refinery")&&!shop.devices.refine){const r=SPECIAL.filter(r=>refineAvailable(r)&&bag(r.a)>=1&&bag(r.b)>=1&&avail(r.id)<4).sort((a,b)=>b.price-a.price)[0];if(r){selectedRefineBatch=Math.min(refineMax(),bag(r.a),bag(r.b));if(startRefine(r.idx)){hands+=4;continue}}}
   if(shop.devices.refine&&Date.now()>=shop.devices.refine.end){collectDevice("refine");hands+=3;continue}
   if(bagRoom()<8){const r=ITEMS.filter(r=>bag(r.id)>0).sort((a,b)=>bag(b.id)-bag(a.id))[0];if(r){stock(r.id,20);if(bagRoom()<8)wholesale(r.id,false);hands+=3}}
   if(!shop.devices.brew){brew();continue}
   if(t%20===0)upgradesBuy();
  }
  const o=Campaign.orders(s.campaign)[0];if(o&&o.items.every(x=>availableForOrder(o,x.id)>=x.qty))shipOrder(o.id);
  if(!shop.evening)endDay(true);for(let i=0;i<4;i++)upgradesBuy();
  const l=shop.ledger[shop.day]||{};rows.push({day:d,gold:Math.round(s.gold),rep:shop.rep,rp:s.rp,sales:shop.daySales,revenue:shop.dayRevenue,lost:shop.missed-lost,goal:!!shop.dayRewarded,income:l.income||0,spent:(l.purchases||0)+(l.wages||0)});
  drawer="daybook";startDay(Campaign.dayPlans[0].id);drawer=null;
 }
 return JSON.stringify({rows,known:usable().length,up:Object.keys(shop.up).filter(k=>shop.up[k]).length+Object.keys(s.up).filter(k=>s.up[k]).length});
 })()`));
}
const args=process.argv.slice(2),runs=args.length?[[args[0],args.includes('lichtseide')]]:[['normal',false],['normal',true],['busy',false],['busy',true]];
const all=runs.map(([t,e])=>[t,e,run(t,e)]);
for(const [t,e,r] of all){console.log(`\n${t==='busy'?'Geschäftig':'Normal'} · ${e?'mit früher Lichtseide':'ohne Lichtseide'} · ${r.known} Rezepte · ${r.up} Ausbauten`);console.log(' Tag   Gold    Ruf  Forsch  Verk  Umsatz  Verl  Ziel  Ausgaben');for(const x of r.rows)if(x.day<=8||x.day%3===0)console.log([x.day,x.gold,x.rep,x.rp,x.sales,x.revenue,x.lost,x.goal?'ja':'–',x.spent].map((v,i)=>String(v).padStart([4,7,6,7,6,8,6,6,9][i])).join(' '))}
// Grenzen: keine Sackgasse, kein endloser Geldtrick.
let bad=0;const fail=m=>{bad++;console.log('AUFFÄLLIG: '+m)};
for(const [t,e,r] of all){const name=t+(e?'+Lichtseide':''),rows=r.rows;if(rows.some((x,i)=>i>2&&x.sales===0))fail(name+': Tag ohne Verkauf');const w=k=>rows.slice(k,k+7).reduce((n,x)=>n+x.income,0);for(let k=7;k+14<=rows.length;k+=7)if(w(k+7)>w(k)*4)fail(name+': Einnahmen vervierfachen sich in Woche '+(k/7+2));if(rows.at(-1).gold<100&&rows.at(-1).revenue<100)fail(name+': pleite')}
for(const t of ['normal','busy']){const a=all.find(x=>x[0]===t&&!x[1]),b=all.find(x=>x[0]===t&&x[1]);if(a&&b){const sum=z=>z[2].rows.slice(0,10).reduce((n,x)=>n+x.income,0),f=sum(b)/sum(a);console.log(`\n${t}: Lichtseide bringt in 10 Tagen das ${f.toFixed(2)}-Fache`);if(f>2)fail(t+': frühe Lichtseide zu stark')}}
console.log(bad?`\n${bad} Auffälligkeiten`:'\nKeine Auffälligkeiten.');process.exitCode=bad?1:0;
