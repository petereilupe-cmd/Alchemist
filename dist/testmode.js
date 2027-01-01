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
