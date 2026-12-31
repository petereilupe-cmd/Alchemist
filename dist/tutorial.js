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
 {title:"Die Auslage befüllen",station:"shelf",action:"Zur Auslage",intro:"Die Elixiere liegen in deinem Rucksack. Gehe zum Regal und (Später verkaufst du auch direkt aus dem Rucksack, die Auslage braucht vor allem dein Personal.) Stelle sie jetzt in die Verkaufsauslage."},
 {title:"Den ersten Kunden bedienen",station:"counter",action:"Zur Theke",intro:"Lina wartet vor der Theke auf ihr Lebenslicht. Geh zur Verkaufstheke und bediene sie von der Arbeitsseite. Alternativ kannst du Lina direkt anklicken."},
 {title:"Das Labor ausbauen",station:"research",action:"Zum Ausbau",intro:"Benutze dein Gold für bessere Ausrüstung. Kaufe den Sammelkorb am Ausbaupult."}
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
 if(stage===3&&drawer==="shelf")return {...base,text:"Tippe auf „Alles einräumen“. Damit werden die zwei Lebenslichter ins Verkaufsregal gestellt.",focus:"stockall"};
 if(stage===4&&(drawer==="counter"||drawer==="customer"))return {...base,showGo:false,text:avail(1)<2?"Du brauchst zwei Lebenslichter in der Auslage. Räume sie zuerst am Regal ein.":"Sobald Lina an der Theke angekommen ist, tippe auf „Bedienen“. Der Laden erhält Gold und Ruf.",focus:shop.queue[0]?"serve:"+shop.queue[0].uid:null};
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
 else{if(PRACTICE_MODE){document.title="Übungsladen — ALCHEMIST · 0.25.0";$("gameTitle").textContent="Dein Übungsladen";link.textContent="Zum Spiel";link.href="index.html?menu=1"}else{link.textContent="Tutorial";link.href="index.html?tutorial=1";link.onclick=e=>{e.preventDefault();help()}}renderIntegratedTutorial()}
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
   g.step=stock>=2?4:stock+carried>=2?3:job?.id===1?2:1;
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
 if(stage===3)g.text=drawer==="shelf"?"Tippe auf „Alles einräumen“ oder „Bestellungen einräumen“. Damit ist das Lebenslicht für Kunden verfügbar.":"Geh zur Auslage. Stelle die fertigen Lebenslichter aus dem Rucksack ins Regal.";
 if(stage===4){
  const q=shop.queue.find(x=>x.item===1)||shop.queue[0];
  g.text=drawer==="counter"||drawer==="customer"?(q?"Sobald "+q.name+" angekommen ist, tippe auf „Bedienen“. Du erhältst Gold, Forschung und Ladenruf.":"Warte kurz, bis ein neuer Kunde hereinkommt."):"Geh zur Theke. Die Sprechblasen über den Kunden zeigen, welches Elixier und wie viele sie benötigen.";
  g.focus=q&&["counter","customer"].includes(drawer)?"serve:"+q.uid:null;
 }
 if(stage===5)g.text=drawer==="research"?"Kaufe den verstärkten Sammelkorb. Er kostet "+cost(upgrades.find(u=>u.id==="satchel")).gold+" Gold und verbessert deine Ernte dauerhaft.":"Investiere in den Sammelkorb. Am Ausbaupult findest du weitere Upgrades, die durch Ruf und Forschung verfügbar werden.";
 if(!TRAINING_MODE&&stage===5&&!shop.reserveDone){
  if((shop.stock[1]||0)>=3)shop.reserveDone=true;
  else if(avail(1)>=3)return {...g,text:"Lege jetzt einen Vorrat an: Tippe am Regal auf „Alles einräumen“.",target:"shelf",action:"Zum Regal",showGo:drawer!=="shelf",focus:drawer==="shelf"?"stockall":null};
  else{const low=[0,1].filter(i=>(s.materials[i]||0)<2);
   if(low.length&&!shop.devices.brew)return {...g,text:"Kaufe am Dorfmarkt: "+low.map(i=>M[i].name).join(" und ")+" (mindestens je 2). Daraus braust du deinen Vorrat.",target:"market",action:"Zum Markt",showGo:drawer!=="market",focus:drawer==="market"?"marketbuy:"+low[0]+":5":null};
   return {...g,text:"Braue Vorrat, bis du 3 Lebenslicht hast: Mondmoos + Sternensalz, „Fluss“. Ein Sud gibt 2 Stück, danach abholen.",target:"brew",action:"Zum Kessel",showGo:drawer!=="brew",focus:null};}
 }
 return g;
}
function tipCatalog(){
 const tip=(id,ready,title,text,action,label,panels,station=null,focus=null)=>({id,ready,title,text,action,label,panels,station,focus});
 const tips=[
  tip("intro-done",s.onboarding.step===INTRO_COUNT,"Einführung abgeschlossen","Ein Ladentag dauert vier Minuten; in der Ladenpause steht die Uhr still (im Ruhig-Modus auch draußen). Kaufe Mineralien am Dorfmarkt. Ab 1 Ruf kannst du im Hof für 150 Gold ein Gewächshaus bauen. Jetzt können zwei Kunden gleichzeitig kommen.","go:market","Zum Markt",["market","daybook","greenhouse"],"market"),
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
  tip("calm-shop",true,"Spiele in deinem Tempo","Im Personalmenü kannst du die Kundenzahl einstellen. Wenn du Pause drückst oder den Laden verlässt, stehen Kundenwartezeit und Ladenuhr still. Die Arbeiter helfen weiter, soweit vorhandene Ware reicht.","staff","Kundenverkehr ansehen",["staff"]),
  tip("village",true,"Das Dorf ist geöffnet","Verlasse den Hof über den Weg zum Dorf. Dort gibt es frische Rohstoffe, kleine Aufträge ohne Frist und einen Baumeister. Während deines Ausflugs pausiert der Laden.","go:village","Ins Dorf gehen",["market","villageBoard","builder"],"village"),
  tip("annex-unlock",shop.rep>=8&&!villageState().annex,"Platz für deine Vorräte","Der Baumeister im Dorf kann dir ab 8 Ladenruf ein Lagerhaus errichten. Besuche ihn am Abend, um den Bau zu beauftragen.","go:builder","Zum Baumeister",["builder","annex"],"builder","buildannex"),
  tip("annex-built",villageState().annex>0,"Dein eigenes Lagerhaus","Gehe zum Lagerhaus im Hof. Lagere am Vorratsregal Elixiere ein, die deine Helfer nicht verkaufen sollen. Hole sie bei Bedarf zurück in den Rucksack.","go:annex","Zum Lagerhaus",["reserve"],"annex"),
  tip("refinery-buy",shop.rep>=5&&!sl("refinery"),"Veredelung freigeschaltet","Ab 5 Ladenruf kannst du die Veredelungswerkstatt am Ausbaupult kaufen. Sie kombiniert fertige Elixiere statt Rohstoffe. Beim Kauf erhältst du Auroradestillat; weitere Meisterrezepte schenken Reisende.","go:research","Werkstatt kaufen",["research","refine"],"research","shopbuy:refinery"),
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
