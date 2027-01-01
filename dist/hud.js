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
