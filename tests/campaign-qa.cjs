#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const code=fs.readFileSync(path.resolve(__dirname,"../dist/campaign.js"),"utf8");
const ctx=vm.createContext({});
vm.runInContext(code+"\nglobalThis.testCampaign=Campaign;",ctx);
const C=ctx.testCampaign;
const same=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
let tests=0;
function test(name,fn){fn();console.log("PASS",name);tests++}
test("new campaign seeds only three initial materials and gives safe starter hint",()=>{
 const c=C.initial();same(c.seeds,[0,1]);same(c.scrolls,[1]);
 assert.equal(C.unlockedMaterial(c,3),false);assert.equal(C.revealed(c,15),false);
 assert.equal(C.nextVisitor(c,{day:1,rep:0}),null);
 assert.equal(C.claim(c,"mira",{day:1,rep:100}),null);
 assert.equal(C.nextVisitor(c,{day:2,rep:0}).id,"mira");
});
test("migration preserves XP-based material access, discovered recipes, and old rep-available refinements",()=>{
 const c=C.initial({legacy:true,xp:130,rep:23,known:[2,4,13],discovered:[22],materials:[0,0,0,0,0]});
 same(c.seeds,[0,1,2,3,4]);for(const i of [1,2,4,13,15,16,17,18,19,22])assert(C.revealed(c,i));assert(!C.revealed(c,20));
 const q=C.initial({legacy:true,xp:0,materials:[0,0,0,5,0]});assert(C.unlockedMaterial(q,3));
});
test("visitor gating is sequential and deterministic; grants exactly once with no mutation",()=>{
 const c=C.initial(),clock={day:2,rep:0};
 assert.equal(C.claim(c,"lior",clock),null);
 const result=C.claim(c,"mira",clock);assert(result);same(c.claimed,[]);same(result.state.claimed,["mira"]);
 assert(C.revealed(result.state,0));assert(!C.revealed(result.state,15));
 assert.equal(C.claim(result.state,"mira",clock),null);assert.equal(C.nextVisitor(result.state,clock),null);
 assert.equal(C.nextVisitor(result.state,{day:2,rep:2}),null);
 assert.equal(C.claim(result.state,"lior",{day:2,rep:3}).state.seeds.includes(3),true);
});
test("shipment insufficient inventory, replay, and stage ordering fail safely",()=>{
 const c=C.claim(C.initial(),"mira",{day:2,rep:0}).state;
 assert.equal(C.ship(c,"forge",Array(40).fill(100)),null);
 assert.equal(C.ship(c,"forest-care",[5,100]),null);
 assert.equal(C.ship(c,"forest-care",[Infinity,100]),null);
 assert.equal(C.ship(c,"forest-care",[NaN,100]),null);
 const shipped=C.ship(c,"forest-care",[6,5]);assert(shipped);
 same(c.completed,[]);same(shipped.state.completed,["forest-care"]);
 assert.equal(C.ship(shipped.state,"forest-care",[100,100]),null);
});
test("campaign is logically completable with only the revealed seeds and refinement formulas",()=>{
 const combos=[[0,0],[0,1],[0,2],[0,3],[0,4],[1,1],[1,2],[1,3],[1,4],[2,2],[2,3],[2,4],[3,3],[3,4],[4,4]];
 const newCombos={23:[5,0],24:[5,1],25:[5,3],26:[6,0],27:[6,2],28:[6,5],29:[7,1],30:[7,4],31:[7,6]};
 const refineInputs={15:[0,1],16:[2,6],17:[5,9],18:[3,12],19:[7,8],20:[10,11],21:[4,13],22:[14,8],32:[23,24],33:[25,7],34:[26,27],35:[28,16],36:[29,30],37:[31,26],38:[32,34],39:[36,38]};
 const refineRep={15:5,16:8,17:12,18:16,19:22,20:30,21:40,22:55,32:30,33:30,34:40,35:40,36:70,37:70,38:85,39:100};
 function valid(c,id,rep){
   if(id<15)return combos[id].every(i=>C.unlockedMaterial(c,i));
   if(id>=23&&id<=31)return newCombos[id].every(i=>C.unlockedMaterial(c,i));
   return C.revealed(c,id)&&rep>=refineRep[id]&&refineInputs[id]?.every(i=>valid(c,i,rep));
 }
 let c={...C.initial(),seeds:[0,1,2]},shipCount=0,visitorCount=0,rep=0;
 // Days cannot advance faster than one per iteration. Rep grows by serving,
 // then order bonuses. Required deliveries can be prepared from current content.
 for(let day=1;day<=40;day++){
  rep+=4;
  for(let guard=0;guard<50;guard++){
   const event=C.nextVisitor(c,{day,rep});
   if(event){c=C.claim(c,event.id,{day,rep}).state;visitorCount++;continue}
   const o=C.orders(c)[0];
   if(o){
    for(const item of o.items)assert(valid(c,item.id,rep),`order ${o.id} requires unavailable recipe ${item.id} at day ${day} / rep ${rep}`);
    const inv=[];for(const x of o.items)inv[x.id]=x.qty;
    c=C.ship(c,o.id,inv,{day,rep}).state;rep+=o.reward.rep;shipCount++;continue;
   }
   break;
  }
 }
 assert.equal(visitorCount,C.events.length);
 assert.equal(shipCount,C.allOrders.length);
 assert(C.progress(c,{day:40,rep}).complete);
 same(c.seeds,[0,1,2,3,4,5,6,7]);
 for(let id=0;id<40;id++)assert(C.revealed(c,id),`missing hint ${id}`);
 const restored=C.normalize(JSON.parse(JSON.stringify(c)));same(restored,c);
});
test("daily plan modifiers are available exactly on chosen day",()=>{
 const c=C.initial();assert.equal(C.activePlan(c,2).supply,0);
 const d=C.choosePlan(c,2,"garden");assert.equal(C.activePlan(d,2).supply,1);assert.equal(C.activePlan(d,3).supply,0);
 assert.equal(C.choosePlan(d,2,"market"),null);assert.equal(C.choosePlan(d,1,"market"),null);
 assert.equal(C.choosePlan(d,3,"invalid"),null);
 const e=C.choosePlan(d,3,"market");assert.equal(C.activePlan(e,3).trade,.15);
 assert.equal(C.activePlan(e,3).yield,0);
});
console.log(`${tests}/${tests} campaign scenarios passed.`);
