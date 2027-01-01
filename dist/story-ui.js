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
  recordProduction("brew",1);const now=Date.now();shop.devices.brew={kind:"quest",id:-1,questId:q.id,start:now,end:now+q.duration,q:1,yield:0,reservedSpace:0,mode:q.mode};change(q.recipe+" wird gebraut","brew","⚗ Start");closeDrawer();Extend.emit("brewStart");return true
 }
 if(type==="storydeliver"&&drawer==="forestKeeper"&&world.inForest&&near("forestKeeper")&&world.forestHostReady(q)){
  const result=Story.deliver(shop,v);if(!result)return false;
  const w=result.reward;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;lastStoryEnding=result.id;change("Sonderauftrag erfüllt: "+result.title+" · "+rewardText(w),"forestKeeper","✓",true);world.syncForestArt();ForestScene.show(result);return true
 }
 return false
}
