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
function help(){$("modalBody").innerHTML=`<h2>Spielhilfe</h2><details class="more" open><summary>Laufen</summary><p>WASD oder Pfeiltasten. Am Smartphone tippe auf den Boden oder eine Station. Dein Alchemist läuft automatisch dorthin. Unter „Orte“ findest du alle Stationen und Orte. Im Spielmenü unter „Ansicht & Steuerung“ kannst du den ganzen Raum anzeigen oder der Figur folgen und den Zoom wählen.</p></details><details class="more"><summary>Bedienen</summary><p>Drücke E oder tippe auf Interagieren. Stationen und Kunden öffnen sich automatisch, sobald du sie per Klick erreichst. E führt schnelle Aktionen direkt aus: ernten, fertigen Kessel leeren, Auslage füllen oder Kunden bedienen.</p></details><details class="more"><summary>Produktion</summary><p>Ernte Rohstoffe, starte den Kessel, arbeite währenddessen weiter und hole die fertigen Elixiere ab. Unbekannte Mischungen können misslingen; Nebenprodukte kannst du im Rucksack nutzen. Bekannte Rezepte bleiben sicher; falsche Resonanz verringert den Ertrag. Ab Tag 3 helfen freiwillige Laboraufgaben beim Entdecken.</p></details><details class="more"><summary>Verkauf</summary><p>Warte, bis Kunden die Theke erreichen, und bediene sie am Tresen oder tippe sie direkt an. Du verkaufst aus Rucksack und Auslage. Die Auslage schafft Platz im Rucksack, und nur aus ihr verkaufen deine Helfer. ${patienceRules()} Schnelle Bedienung kann Trinkgeld bringen.</p></details><details class="more"><summary>Ausbau</summary><p>Sammle Ruf. Erforsche ab 5 Ruf die Veredelungswerkstatt. Besucher im Hof bringen Saatgut, Mineralien und Rezeptrollen. Am Briefkasten verschickst du Fernaufträge. Im Tagesbuch planst du den nächsten Tag und kannst abends Umbauten kaufen, wenn die Voraussetzungen erfüllt sind.</p></details><details class="more"><summary>Zeit</summary><p>${timeRules()}</p></details><details class="more"><summary>Tasten</summary><div class="keys">${[["WASD · Pfeile","Laufen"],["E","Benutzen"],["1 bis 5","Station im Fenster wechseln"],["I","Rucksack"],["K","Kodex"],["J","Aufträge"],["M","Orte"],["F","Vollbild"],["Esc","Schließen"]].map(k=>"<div><kbd>"+k[0]+"</kbd><span>"+k[1]+"</span></div>").join("")}</div></details><p>Pflanzen wachsen in deinem Gewächshaus auch offline; Mineralien kaufst du auf dem Dorfmarkt. Automatische Produktion verbraucht vorhandene Zutaten. Es gibt keinen passiven Gratis-Nachschub mehr.</p>${TRAINING_MODE?'<p>Dieser Übungsstand ist vom normalen Spiel getrennt.</p><button class="btn ghost" data-ui="reset">Tutorial neu beginnen</button>':guideHelpHTML()+'<a class="tutorial-link main-menu-link" href="index.html?menu=1">Hauptmenü / Spielstände</a><button class="btn ghost" data-ui="reset">Diesen Spielstand neu beginnen</button>'}`;openGameModal()}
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
