"use strict";
// Hand am Kessel: Regeln der drei Handgriffe, Belohnung, Grenzen und Verschwiegenheit.
module.exports=({eachGame,test,createGame,assert})=>{
 const ready=`s.onboarding.step=INTRO_COUNT;shop.day=6;shop.milestones=MILESTONES.map(m=>m.id);s.materials.fill(40);s.campaign.seeds.push(2,3,4,5);Object.assign(world.player,STATIONS.find(z=>z.id==="brew"));const brew=(a,b,mode,q=1)=>{drawer="brew";shop.devices.brew=null;s.selection=[a,b];s.mode=mode;selectedBatch=q;assert(startBase(),brewBlockReason());drawer="brew";return shop.devices.brew};`;
 eachGame("Kessel: jeder Modus lässt sich meistern, Patzen und Nichtstun enden ohne Sieg",ready+`
  const play=(mode,each)=>{const a=Kessel.begin(mode);Kessel.press(a);let r;for(let i=0;i<2000;i++){each?.(a);r=Kessel.step(a,10);if(r==="end")break}assert.equal(r,"end",mode+" endet");return Kessel.grade(Kessel.score(a))};
  assert.equal(play("Ruhe",a=>{if(a.held&&a.ring>=1)Kessel.release(a);else if(!a.held&&!a.rest&&a.points.length<3)Kessel.press(a)}),2);
  assert.equal(play("Ruhe",a=>{if(a.held&&a.ring>=.4)Kessel.release(a);else if(!a.held&&!a.rest)Kessel.press(a)}),0);
  assert.equal(play("Ruhe",a=>{if(a.held)Kessel.release(a)}),0);
  assert.equal(play("Fluss",a=>{if(a.w<.8)Kessel.press(a)}),2);assert.equal(play("Fluss"),0);assert.equal(play("Fluss",a=>Kessel.press(a)),0,"Hast zählt nicht");
  assert.equal(play("Impuls",a=>{if(Kessel.BEATS.includes(a.t))Kessel.press(a)}),2);assert.equal(play("Impuls"),0);assert.equal(play("Impuls",a=>{if(a.t%50===0)Kessel.press(a)}),0,"Trommeln zählt nicht");
 `);
 eachGame("Kessel: Gelingen spart Zeit, höchstens dreimal am Tag ein Elixier mehr, Patzen kostet nichts",ready+`
  for(let i=0;i<4;i++){const d=brew(0,1,"Fluss",3),y=d.yield;assert.equal(Kessel.settle(2).extra,i<3);assert.equal(d.end,Date.now());assert.equal(d.yield,y+(i<3?1:0));assert.equal(Kessel.settle(2),null,"nur einmal je Kessel");const have=bag(1);assert(collectDevice("brew"));assert.equal(bag(1),have+d.yield);changeBag(1,-bag(1))}
  let d=brew(0,1,"Fluss",3),y=d.yield,e=d.end;Kessel.settle(0);assert.equal(d.end,e);assert.equal(d.yield,y);
  d=brew(0,1,"Fluss",3);Kessel.settle(1);assert.equal(d.end,Date.now());assert.equal(d.yield,y);
  shop.day++;assert.equal(Kessel.left(),3);d=brew(0,1,"Fluss");changeBag(1,bagRoom());y=d.yield;assert(!Kessel.settle(2).extra);assert.equal(d.yield,y,"voller Rucksack läuft nicht über");
 `);
 eachGame("Kessel: unbekannte Mischungen verraten vor dem Abholen nichts und retten beim Misslingen höchstens eine Zutat",ready+`
  Math.random=()=>.3;const texts=[[5,5,"Ruhe"],[2,3,"Ruhe"],[2,3,"Fluss"]].map(([a,b,m])=>{shop.kessel.n=0;const d=brew(a,b,m);d.mode="Ruhe";Kessel.settle(2);const t=Kessel.running(()=>"");d.mode=m;if(d.kind==="experiment"){const have=s.materials[a];assert(collectDevice("brew"));assert.equal(s.materials[a],have+1);assert(Kessel.resultHTML().includes("DEIN VERSUCH"))}return t});
  assert.equal(new Set(texts).size,1);
 `);
 eachGame("Kessel: Gedächtnis zeigt nur eigene Versuche und schweigt über geheime Mischungen",ready+`
  const r=baseRecipe(10),wrong="Ruhe";s.selection=[r.a];assert.equal(Kessel.partnerNote(r.b),"");assert.equal(Kessel.partnerNote(5),"");
  brew(r.a,r.b,wrong);advance(9000);assert(collectDevice("brew"));assert.equal(Kessel.modeNote(wrong)," ✗");assert.equal(Kessel.modeNote(r.mode),"");assert(!Kessel.resultHTML().includes(r.name));s.selection=[r.a];assert.equal(Kessel.partnerNote(r.b),"Hier regte sich etwas");
  brew(r.a,r.b,r.mode);advance(9000);assert(collectDevice("brew"));assert(s.known.includes(10)&&!template(10));s.selection=[r.a];assert.equal(Kessel.partnerNote(r.b),"");s.selection=[r.a,r.b];assert.equal(Kessel.modeNote(wrong),"");assert.equal(Kessel.resultHTML(),"");
  s.selection=[0];assert.equal(Kessel.partnerNote(1),baseRecipe(1).name);
 `);
 test("Kessel: Einstellung bleibt gespeichert, kaputte und alte Stände laden",()=>{
  const local={};createGame({local}).run(ready+`processAction("kessel:off");assert.equal(shop.kessel.on,false);brew(0,1,"Fluss");Kessel.settle(2);save()`);
  const key=Object.keys(local).find(k=>{try{return JSON.parse(local[k]).shop?.kessel}catch{return false}});assert(key);
  createGame({local}).run(`assert.equal(shop.kessel.on,false);assert.equal(shop.kessel.n,1);assert.equal(shop.devices.brew.hand,2)`);
  const d=JSON.parse(local[key]);d.shop.devices.brew.hand="x";d.shop.kessel={on:0,skip:-4,n:99,day:"?"};local[key]=JSON.stringify(d);
  createGame({local}).run(`assert.equal(shop.kessel.on,true);assert.equal(shop.kessel.skip,0);assert.equal(shop.kessel.n,3);Kessel.running(()=>"");assert.equal(shop.devices.brew.hand,undefined)`);
  delete d.shop.kessel;local[key]=JSON.stringify(d);createGame({local}).run(`assert.equal(shop.kessel.on,true)`);
 });
};
