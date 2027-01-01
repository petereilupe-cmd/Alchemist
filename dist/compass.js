"use strict";
// Wegweiser: Was lohnt sich als Nächstes, und was fehlt noch? Er nennt Ziele, nie Lösungen.
const Compass=(()=>{
 const need=(label,ok,go="")=>({label,ok:!!ok,go});
 const amount=(have,want,word)=>need(word==="Ruf"?"Ruf "+n(Math.min(have,want))+"/"+n(want):have>=want?n(want)+" "+word:"Noch "+n(want-have)+" "+word,have>=want);
 // Voraussetzungen gesperrter Orte und Ausbauten, immer vollständig und in fester Reihenfolge.
 function needs(id){
  if(id==="greenhouse")return gardenState().built?[]:[amount(shop.rep,1,"Ruf"),amount(s.gold,150,"Gold")];
  if(id==="bed"){const g=gardenState();return !g.built||g.beds>=4?[]:[amount(shop.rep,g.beds===2?8:14,"Ruf"),amount(s.gold,g.beds===2?140:260,"Gold")]}
  if(id==="annex"){const b=Village.nextAnnex(shop);return b?[amount(shop.rep,b.rep,"Ruf"),amount(s.gold,b.gold,"Gold"),amount(s.rp,b.rp,"Forschung"),need(shop.evening?"Feierabend":"Feierabend abwarten",shop.evening)]:[]}
  if(id==="refinery"){const u=STORE_UP.find(x=>x.id==="refinery");return sl("refinery")?[]:[amount(shop.rep,u.rep,"Ruf"),amount(s.gold,shopCost(u).gold,"Gold"),amount(s.rp,shopCost(u).rp,"Forschung")]}
  if(id==="forest")return storyEnabled()?[]:[need("Einführung abgeschlossen",!introActive()),need("Tag "+Math.min(shop.day,Story.quests[0].day)+"/"+Story.quests[0].day,shop.day>=Story.quests[0].day)];
  return [];
 }
 function html(list,title="Dafür brauchst du",done="Alles beisammen"){
  if(!list.length)return "";const open=list.filter(x=>!x.ok).length;
  return '<div class="needs" role="group" aria-label="'+title+'"><strong>'+(open?title:done)+'</strong><ul>'+list.map(x=>'<li class="'+(x.ok?"ok":"")+'"><b aria-hidden="true">'+(x.ok?"✓":"○")+'</b> '+x.label+'</li>').join("")+'</ul></div>';
 }
 const short=list=>list.filter(x=>!x.ok).map(x=>x.label).join(" · ");
 // Warum ein Ort noch zu ist. Leerer Text heißt: Der Weg ist frei.
 function why(id){
  if(TRAINING_MODE)return "";
  if(id==="forest"||childForStation(id)===CHILD_MAPS.forest){
   if(!storyEnabled())return "Der Wald öffnet sich später: "+short(needs("forest"))+".";
   const a=FOREST_PORTALS[id]?.to||forestAreaOf(id);if(a&&!Expedition.allowed(shop,a)){
    if(Mission.active(shop))return Faehre.active(shop)?"Jetzt nicht. Sven wartet am Stillen See.":"Jetzt nicht. Ilvi schläft noch.";const q=Story.byId(Expedition.areas[a].chapter);
    return q?Expedition.areas[a].name+": Der Weg öffnet sich mit der Geschichte „"+q.title+"“.":Expedition.areas[a].name+": Dieser Weg ist noch nicht zu sehen."}
   if(Night.stations[id]&&!Night.visible(shop,id))return "Dort ist gerade nichts zu finden."}
  if(id==="visitor"&&!world.visitorAvailable)return "Im Hof wartet gerade niemand.";
  return "";
 }
 const step=(icon,title,detail,action,button,list=[])=>({icon,title,detail,action,button,needs:list});
 // Alle offenen Fäden, das Dringendste zuerst.
 function steps(){
  if(TRAINING_MODE||introActive()||!world)return [];const out=[],add=(...a)=>out.push(step(...a));
  if(Faehre.active(shop))return [FaehreUI.goal()];
  if(Mission.active(shop)){add("♢",Mission.searching(shop)?MissionUI.goal():{home:"Braue „Heimweg“ für Ilvi",brewing:"„Heimweg“ zieht im Kessel",ready:"Bring Ilvi das Elixier"}[Mission.stage(shop)]||"Hilf Ilvi","Der Laden wartet, bis sie aufwacht.",Mission.searching(shop)?"go:forest":Mission.stage(shop)==="ready"?"go:counter":"go:brew","Hingehen");return out}
  const night=Night.active(shop);
  if(night){const a=Night.state(shop).active,all=Object.keys(night.evidence).length,ready=Night.ready(shop);add("☾",night.title,ready?"Alles gefunden. Jetzt braucht es eine Entscheidung.":Night.allFound(shop)?"Alle Funde sind beisammen. Bringt sie in Ordnung.":a.found.length+"/"+all+" Funde. Folge den Leuchtkäfern.","forestJournal","Fundjournal")}
  if(shop.evening&&Lights.open())add("☼","Lichterabend im Dorf",bagCount()?"Am Stand auf dem Dorfplatz warten Gäste.":"Pack Elixiere in den Rucksack und geh zum Dorfplatz.",bagCount()?"golights":"go:shelf",bagCount()?"Zum Fest":"Zur Auslage");
  const queue=shop.evening?[]:shop.queue,ready=queue.find(q=>arrived(q.uid)&&!q.wish&&canServe(q)),wish=queue.find(q=>arrived(q.uid)&&q.wish);
  if(ready)add(ITEMS[ready.item].icon,ready.name+" bedienen","Die Ware ist bereit.","servego:"+ready.uid,"Bedienen");
  for(const k of ["brew","refine"]){const d=shop.devices[k];if(d&&Date.now()>=d.end)add("⚗",k==="brew"?"Kessel ist fertig":"Veredelung ist fertig","Hole das Ergebnis ab.","pickup:"+k,"Abholen")}
  if(wish)add("❋",wish.name+" zuhören","Jemand beschreibt, was fehlt. Du entscheidest, was hilft.","customer:"+wish.uid,"Zuhören");
  const q=Story.active(shop);
  if(q){const a=Story.state(shop).active,raw=q.qty-s.materials[q.raw];
   if(a.stage==="gather"){const site=Expedition.required(shop)?Expedition.active(shop):null;add("❧",q.title,site?"Etwas im Wald ist noch ungelöst: "+Expedition.areas[site.area].name+".":!Story.gathered(shop)?"Im Wald fehlen noch Zutaten für "+q.person+".":raw>0?"Es fehlen noch "+raw+" "+M[q.raw].name+".":"Alles beisammen. Braue am Kessel.",site||!Story.gathered(shop)?"story":raw>0?(isPlant(q.raw)?"go:plot0":"go:market"):"go:brew",site||!Story.gathered(shop)?"Auftrag ansehen":"Hingehen")}
   else if(a.stage==="ready")add("❧",q.title,Story.nextRitual(shop)?"Das Elixier ist fertig. Bring es zur Lichtung.":q.person+" möchte hören, was geschehen ist.","story","Auftrag ansehen")}
  const c=CaseUI.goal();if(c)add("♢",c.title,c.detail,c.action,c.action==="case"?"Akte öffnen":"Hingehen");
  if(MissionUI.waiting())add("♢","Dorian braucht dich","Er wartet im Laden. Es geht um Ilvi.","go:counter","Hingehen");
  const v=currentVisitor();if(v&&!(night&&v.name.startsWith("Mira")))add("✦",v.name+" wartet im Hof","Besuch bringt Neuigkeiten und Rezepte.","go:visitor","Zum Besucher");
  if(shop.evening){add("☾","Den nächsten Tag planen","Wähle im Tagesbuch einen Schwerpunkt.","daybook","Tagesbuch")}
  const lack=queue.find(q=>!q.wish&&!canServe(q));
  if(lack&&!shop.devices.brew&&template(lack.item))add(ITEMS[lack.item].icon,ITEMS[lack.item].name+" für "+lack.name,Math.min(lack.qty,avail(lack.item))+"/"+lack.qty+" bereit.","prepare:"+lack.item,"Zum Kessel");
  const so=!q&&storyEnabled()?storyOffer():null;if(so)add("❧","Ein Brief von "+so.person,so.title,"story","Brief lesen");
  const no=!night&&nightEnabled()?Night.offer(shop,nightAll()):null;if(no)add("☾",no.person+" schreibt dir","Eine Nachricht aus der Nacht.","story","Lesen");
  if(gardenState().built&&gardenState().plots.some(p=>p&&p.end<=Date.now()))add("🌱","Reife Beete","Im Gewächshaus wartet eine Ernte.","go:plot"+gardenState().plots.findIndex(p=>p&&p.end<=Date.now()),"Ernten");
  const order=Campaign.orders(s.campaign)[0];
  const big=[];
  if(!gardenState().built)big.push(step("🌱","Gewächshaus bauen",needs("greenhouse").every(x=>x.ok)?"Alles beisammen.":"Es fehlt noch etwas.","go:greenhouse","Ansehen",needs("greenhouse")));
  if(!sl("refinery")&&(gardenState().built||shop.rep>=3))big.push(step("⚱","Veredelungswerkstatt",needs("refinery").every(x=>x.ok)?"Alles beisammen.":"Es fehlt noch etwas.","go:research","Zum Skilltree",needs("refinery")));
  else if(!villageState().annex&&shop.rep>=5)big.push(step("▣","Lagerhaus errichten",needs("annex").every(x=>x.ok)?"Alles beisammen.":"Es fehlt noch etwas.","go:builder","Zum Baumeister",needs("annex")));
  // Was sofort geht, steht vor dem, wofür noch gespart wird.
  big.sort((a,b)=>b.needs.every(x=>x.ok)-a.needs.every(x=>x.ok));out.push(...big.filter(x=>x.needs.every(z=>z.ok)));
  if(order)add("✉","Fernauftrag",order.title,"contracts","Ansehen");
  out.push(...big.filter(x=>!x.needs.every(z=>z.ok)));
  const g=goalInfo();if(!shop.evening&&!shop.dayRewarded&&g&&!g.failed)add("☀","Tagesziel: "+g.label,n(Math.min(g.progress,g.target))+"/"+n(g.target)+" geschafft.","daybook","Tagesbuch");
  const nextUp=researchEntries().ready[0];if(nextUp)add(nextUp.u.icon,nextUp.u.name,"Diese Verbesserung kannst du dir jetzt leisten.","go:research","Zum Skilltree");
  for(const g of Extend.allGoals())out[g.first?"unshift":"push"](step(g.icon,g.title,g.detail,g.action,g.button,g.needs||[]));
  if(!out.length)add("⚗","Vorrat brauen","Es ist ruhig. Ein voller Rucksack hilft dem nächsten Kunden.","go:brew","Zum Kessel");
  return out;
 }
 const next=()=>steps()[0]||null;
 function goalsHTML(){
  const list=steps();if(!list.length)return '<div class="empty">Folge zuerst der Einführung.</div>';
  const card=(x,i)=>'<article class="goal-card'+(i?"":" goal-main")+'"><span class="symbol">'+x.icon+'</span><div><strong>'+x.title+'</strong><small>'+x.detail+'</small>'+html(x.needs,"Es fehlt noch")+'</div>'+uiButton(x.action,x.button,false,i?"small secondary":"small")+'</article>';
  return '<p>Du entscheidest, was zuerst kommt.</p>'+card(list[0],0)+(list.length>1?'<h3>Auch möglich</h3>'+list.slice(1,6).map((x,i)=>card(x,i+1)).join(""):"")+(!TRAINING_MODE&&shop.day>=3?uiButton("people","♟ Menschen, die du kennst",false,"block secondary"):"")+(shop.day>=7&&!Lights.today()?'<p class="caption">Nächster Lichterabend im Dorf: Tag '+Lights.nextDay()+'</p>':"");
 }
 let key="";
 function refresh(){
  const b=$("earlyGoal");if(!b)return;const alert=$("visitorAlert")?.hidden===false,g=Mission.active(shop)?null:steps().find(x=>!(alert&&x.action==="go:visitor"))||null;
  b.hidden=!g||!!drawer||sceneOpen();if(!g)return;
  const k=g.icon+g.title+g.detail;if(k!==key){key=k;b.innerHTML='<i aria-hidden="true">'+g.icon+'</i><span><b>'+g.title+'</b><small>'+g.detail+'</small></span>'}
  b.dataset.ui="goals";b.setAttribute("aria-label","Nächstes Ziel: "+g.title+". "+g.detail+" Alle Ziele ansehen");
 }
 return {needs,html,short,why,steps,next,goalsHTML,refresh};
})();
// Wer dir begegnet ist, was du weißt und wie es weitergeht.
const People=(()=>{
 const ROLE={dorian:"Kutscher",yara:"Bäckerin",tarek:"Bote",noor:"Nachtwache",celia:"Briefschreiberin"};
 const NOTES={
  dorian:["Zählt alles zweimal.","Hat eine Tochter: Ilvi.","Ilvi schläft schlecht und hört ein Klingeln.","Seine Großmutter hat Rezepte gesammelt.","Er wollte wissen, was er Ilvi sagen soll.","Aus dem Wald ist etwas Gutes geworden."],
  yara:["Erklärt die Welt mit Teig.","Fragt andere, ob Salz fehlt.","Schmeckt seit dem Winter nichts mehr.","Beim Zwiebelbrot hat sie geweint.","Sie hat ihr Geheimnis mit dir geteilt.","Jeden Morgen steht ein Korb bei dir."],
  tarek:["Beendet fremde Sätze.","Hat angeblich seine Brille vergessen.","Sein Kopf ist voller Straßen.","Er kann nicht lesen.","Ihr habt drei Briefe zusammen gelesen.","Am Hafen kennt man jetzt deinen Namen."],
  noor:["Sagt immer: Alles ruhig.","Zählt neun Straßen. Deine wäre die zehnte.","Der Hals ist wund, das Herz ist schnell.","Ruft Mitternacht wieder ohne Krächzen.","Hat dich um Rat gefragt.","Hat jetzt keine Angst mehr vor der Angst."],
  celia:["Schreibt Liebesbriefe für andere.","Man verliebt sich in ihre Sätze. Nicht in sie.","Kämpfte mit einem leeren Blatt.","Nimmt vier Kupfer, wenn Tränen dabei sind.","Hat einen Brief ohne Auftrag geschrieben.","Schreibt die Anschläge für deinen Laden."]};
 const GIFTS={dorian:["bell","drawing"],yara:["bread"],tarek:["harbour","name"],noor:["stars","doorlight","hours"],celia:["notice"]};
 function hint(k){
  const p=PEOPLE[k],w=Folk.person(k),b=p.beats[w.step];
  if(!b)return "Eure Geschichte ist erzählt. Vorbeischauen lohnt sich trotzdem.";
  if(b.when&&!b.when())return k==="noor"?"Nachts steht etwas vor deiner Tür. Vielleicht hängt das zusammen.":"Hier braucht es noch etwas Zeit.";
  if(b.wish&&w.result==="wrong")return "Sucht noch etwas, das "+b.wish.join(" und ")+".";
  if(b.wish)return "Hat etwas auf dem Herzen. Halte verschiedene Elixiere bereit.";
  return w.next>shop.day?"Kommt frühestens an Tag "+w.next+" wieder.":"Kommt bald wieder in den Laden.";
 }
 function html(){
  const all=Object.keys(PEOPLE),met=all.filter(k=>Folk.person(k).step>0);
  return '<p>Wer öfter kommt, erzählt mehr. Nichts davon hat eine Frist.</p>'+met.map(k=>{const p=PEOPLE[k],w=Folk.person(k),total=p.beats.length,gifts=(GIFTS[k]||[]).filter(Folk.has).map(x=>KEEPSAKES[x]);
   return '<article class="person-card"><img src="'+Characters.src(p.name)+'" alt="" loading="lazy"><div><strong>'+p.name+'</strong><small>'+ROLE[k]+'</small><p class="bond" aria-label="Vertrauen '+w.step+' von '+total+'">'+Array.from({length:total},(_,i)=>'<i class="'+(i<w.step?"on":"")+'"></i>').join("")+'</p><ul>'+NOTES[k].slice(0,w.step).map(x=>'<li>'+x+'</li>').join("")+'</ul>'+(gifts.length?'<p class="caption">Von '+p.name+': '+gifts.join(" · ")+'</p>':"")+'<p class="story-clue">'+hint(k)+'</p></div></article>'}).join("")
   +(met.length<all.length?'<div class="empty">'+(met.length?"Noch "+quantityLabel(all.length-met.length,"Mensch","Menschen")+" mit einer Geschichte. Sie kommen, wenn der Laden bekannter wird.":"Noch kennst du niemanden näher. Bediene Kunden, dann bleiben manche zum Reden.")+'</div>':"")
   +(CaseUI.historyHTML()?'<h3>Gelöste Fragen</h3>'+CaseUI.historyHTML():"")+MissionUI.history();
 }
 return {html,hint,ROLE};
})();
