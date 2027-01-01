"use strict";
const nightAll=()=>TEST_MODE&&s.campaign.testUnlockAll;
const nightEnabled=()=>storyEnabled()&&(nightAll()||Night.started(shop)||Story.state(shop).done.includes("heart"));
const nightMissing=o=>Object.entries(o.requires).filter(([k,v])=>Night.state(shop).choices[k]!==v).map(([k])=>({loop:"Miras Vertrauen aus der ersten Nacht",voice:"der Schlüssel aus der zweiten Nacht"})[k]).join(" und ");
const nightSpeaker=(q,words)=>storyDialogue(q,words);
const nightCost=o=>Object.entries(o.cost).map(([i,n])=>'<small class="'+((s.materials[i]||0)>=n?"":"night-missing")+'">'+M[i].icon+" "+M[i].name+" "+Math.min(n,s.materials[i]||0)+"/"+n+'</small>').join(" ");
function nightGiftHTML(){const n=Night.giftLeft(shop),e=Night.ending(shop);if(!e?.gift)return "";return uiButton("nightgift",n?"Gabe des Waldes abholen · "+n+" Gold":"Gabe heute schon abgeholt",!n,"block secondary")}
function nightGoButton(){const k=Night.nextStation(shop);return k?forestGuideHTML(k):""}
function nightHTML(){
 if(!nightEnabled())return "";
 const x=Night.state(shop),q=Night.active(shop),offer=Night.offer(shop,nightAll()),end=Night.ending(shop);
 const history=x.done.length?'<details class="night-history"><summary>Was du getan hast</summary>'+x.done.map((id,i)=>{const c=Night.chapters[i],o=c.decide.options.find(o=>o.id===x.choices[id]);return '<p><b>'+c.title+':</b> '+o.label+'</p>'}).join("")+'</details>':"";
 let main="";
 if(end)main='<h4>Ende: '+end.title+'</h4><p>'+end.text+'</p>'+nightGiftHTML();
 else if(q){const a=x.active,keys=Object.keys(q.evidence);main='<h4>Kapitel '+(x.done.length+1)+' · '+q.title+'</h4><p>'+q.goal+'</p>'+nightCarried()+'<ul class="night-clues">'+keys.map(k=>'<li>'+(!a.found.includes(k)&&Night.stations[k].area==="mirror"&&!Night.mirrorOpen(shop)?"◇ ???":a.found.includes(k)?"✓ <b>"+Night.stations[k].name+":</b> "+q.evidence[k].text:"◇ "+Night.stations[k].name+" – noch nicht gefunden")+'</li>').join("")+'</ul>'+nightGoButton()+'<details><summary>Die Nachricht von '+q.person+'</summary><p>'+q.letter+'</p></details>'}
 else if(offer)main='<h4>Kapitel '+(x.done.length+1)+' · '+offer.title+'</h4>'+nightSpeaker(offer,offer.letter)+'<p class="caption">Unheimliche Geschichte. Nimm dir Zeit und lies mit.</p>'+storyPrimary("nightaccept:"+offer.id,x.done.length?"Wieder in die Nacht":"Zu Mira in die Nacht");
 else main='<p>Die Nächte sind ruhig. Die nächste Nachricht kommt frühestens an Tag '+Night.unlockDay(shop)+'.</p>';
 return '<article class="story-card night-card"><span class="eyebrow">DIE LANGE NACHT</span>'+main+history+'</article>';
}
function nightCarried(){const c=Night.carried(shop);return c.length?'<p class="night-carried">Bei dir: '+c.join(", ")+'</p>':""}
function nightNodeHTML(k){
 const node=Night.stations[k],q=Night.active(shop),x=Night.state(shop),a=x.active;let body="";
 if(q&&Night.needs(shop,k)&&Night.blocked(shop,k))body='<p>Mitten im Quellwasser steht eine Tür. Dort, wo der Griff sein müsste, ist nur ein viereckiges Loch.</p><p class="story-clue">Du brauchst etwas, das hier hineinpasst.</p>'+nightGoButton();
 else if(q&&Night.needs(shop,k))body='<p>'+({nightLamp:"Im Moos glimmt etwas.",nightHandle:"Etwas blitzt zwischen den Strichen.",nightDoor:"Das Loch in der Tür hat genau die Form eines Türgriffs.",nightDiary:"Ein aufgeschlagenes Buch. Die Tinte ist noch feucht.",nightMarks:"Weiße Striche leuchten an der Mauer.",nightSteps:"Der Boden glänzt nass.",nightBox:"Irgendwo klimpert es, ganz leise.",nightCircle:"Ein Kreis aus Steinen. Jemand wartet."})[k]+'</p>'+storyPrimary("nightexamine:"+k,"Untersuchen");
 else{
  if(q&&a.found.includes(k))body+='<p class="story-clue">'+q.evidence[k].text+'</p>'+uiButton("nightreplay:"+k,"Gespräch noch einmal",false,"block secondary");
  if(q&&k==="nightCircle"&&Night.needsCircle(shop)&&Night.allFound(shop)){
   body+='<p><b>Lege die Nacht in ihre Reihenfolge.</b> Deine Funde verraten, was zuerst geschah.</p><ol class="night-order">'+[0,1,2,3,4].map(i=>'<li>'+(a.order[i]?Night.items[a.order[i]].icon+" "+Night.items[a.order[i]].name:"—")+'</li>').join("")+'</ol>'
    +(a.order.length<5?'<div class="night-items">'+["chalk","mirror","bell","key","lamp"].map(i=>uiButton("nightplace:"+i,Night.items[i].icon+" "+Night.items[i].name,a.order.includes(i),"secondary")).join("")+'</div>':'<p class="story-feedback" role="status">Die Stimme lacht. '+a.correct+' von 5 liegen richtig.</p>')
    +uiButton("nightclear","Kreis leeren",!a.order.length,"block secondary")
    +'<details'+keepOpen("night-clues",true)+'><summary>Gesammelte Hinweise</summary>'+Object.values(q.evidence).map(v=>'<p>'+v.text+'</p>').join("")+'</details>';
  }else if(q&&Night.ready(shop)&&q.decide.at===k){
   body+='<p><b>'+q.decide.prompt+'</b></p>'+q.decide.options.map(o=>{const ok=Night.meets(shop,o),pay=Night.affordable(o,s.materials);return '<div class="night-choice"><strong>'+o.label+'</strong><p>'+o.info+'</p>'+(Object.keys(o.cost).length?'<p>'+nightCost(o)+'</p>':"")+uiButton("nightdecide:"+o.id,!ok?"Es fehlt: "+nightMissing(o):!pay?"Zutaten fehlen":"So entscheiden",!ok||!pay,"block")+'</div>'}).join("")+'<p class="caption">Diese Entscheidung bleibt. Du kannst auch später wiederkommen.</p>';
  }else if(q)body+=nightGoButton();
  else{
   body+='<p>'+(x.choices.dawn==="stay"?"Jemand summt. Es klingt genau wie Mira.":x.choices.dawn==="together"?"Die Steine sind warm. Hier liegt ein Päckchen ohne Absender.":x.done.length===3?"Der Kreis ist leer. Die Spuren trocknen nie.":"Zehn Steine. Bei Tag wirkt alles harmlos.")+'</p>'+nightGiftHTML();
  }
 }
 return '<article class="story-card night-card"><span class="eyebrow">DIE LANGE NACHT</span><h3>'+node.icon+' '+node.name+'</h3>'+body+uiButton("story","Zur Waldchronik",false,"block secondary")+'</article>';
}
// Gesprächsszenen: Zeile für Zeile, mit Portrait, jederzeit überspringbar.
const NightScene=(()=>{
 let lines=[],i=0,title="",outro="",key="",own=null;
 const el=id=>$(id);
 function render(){
  const ask=lines[i]?.ask,box=el("nightCinemaChoices");
  if(box){box.hidden=!ask;box.innerHTML=ask?ask.map((o,n)=>'<button type="button" class="btn secondary" data-answer="'+n+'">'+o.say+'</button>').join(""):"";el("nightCinemaClose").hidden=!!ask}
  const last=i>=lines.length,[who,text]=last?["",outro]:ask?lines[i].line||["Du","…"]:lines[i];
  el("nightCinemaTitle").textContent=title;el("nightCinemaName").textContent=who==="???"?"Die andere Stimme":who;el("nightCinemaText").textContent=text;
  const img=el("nightCinemaFace");img.hidden=!["Mira","???","Dorian","Ilvi","Ruben","Veit","Noor"].includes(who);if(!img.hidden)img.src=Characters.face(who==="???"?"Mira":who);
  el("nightCinema").dataset.who=who==="???"?"other":who==="Du"?"you":who?"mira":"story";
  el("nightCinemaClose").textContent=i>=lines.length-(outro?0:1)?"Schließen":"Weiter";
 }
 function close(){const d=el("nightCinema");if(d)d.hidden=true;document.body.classList.remove("scene-open");const after=own?.done;own=null;flushNotices();after?.()}
 function choose(n){const o=lines[i]?.ask?.[n];if(!o)return;if(own)own.answer?.(o.id);else Night.answer_(shop,key+":"+i,o.trust);save();const again=o.again?[{...lines[i],ask:lines[i].ask.filter(x=>x!==o)}]:[];lines=[...lines.slice(0,i),["Du",o.say.replace(/[„“]/g,"")],...o.reply,...again,...lines.slice(i+1)];render()}
 function next(){if(lines[i]?.ask)return;i++;window.alchemistPlayEffect?.("seite");if(i>=lines.length+(outro?1:0))close();else render()}
 function show(head,script,end="",id=head,handlers=null){if(!el("nightCinema"))return;title=head;key=id;own=handlers;lines=script.filter((l,n)=>own||!l.ask||!Night.state(shop).asked.includes(id+":"+n));outro=end;i=0;el("nightCinema").hidden=false;document.body.classList.add("scene-open");Talk.close();render();world?.keys.clear();el("nightCinemaClose")?.focus?.()}
 $("nightCinemaClose")?.addEventListener("click",next);$("nightCinemaSkip")?.addEventListener("click",close);
 $("nightCinemaChoices")?.addEventListener("click",e=>{const b=e.target.closest?.("[data-answer]");if(b){e.stopPropagation?.();choose(Number(b.dataset.answer))}});
 document.addEventListener("keydown",e=>{if($("nightCinema")?.hidden!==false)return;if(e.key==="Escape"){e.preventDefault();close()}else if(e.key==="Enter"||e.key===" "){e.preventDefault();next()}e.stopPropagation?.()},true);
 return {show,close,next,choose};
})();
function nightGoForest(){if(!world||world.inForest)return;if(!world.inCourtyard)world.enterCourtyard();world.inGarden=world.inVillage=world.inAnnex=false;world.enterForest()}
function nightRefreshWorld(){if(world?.inForest){world.renderStations();refreshStory()}}
function processNightAction(type,v){
 if(!nightEnabled())return false;
 const here=k=>drawer===k&&world.inForest&&near(k)&&Night.visible(shop,k);
 if(type==="nightaccept"){
  if(!["story","forestKeeper","forestJournal"].includes(drawer)||!Night.accept(shop,v,nightAll()))return false;
  const q=Night.active(shop);closeDrawer();Night.echo(false);nightGoForest();nightRefreshWorld();change("Die lange Nacht · "+q.title);NightScene.show(q.title,q.scene);return true;
 }
 if(type==="nightexamine"){if(!here(v)||!Night.examine(shop,v))return false;window.alchemistPlayEffect?.("fund");nightRefreshWorld();change("Fund · "+Night.stations[v].name,v,"✧");NightScene.show(Night.stations[v].name,Night.active(shop).evidence[v].talk);return true}
 if(type==="nightreplay"){const q=Night.active(shop);if(!q?.evidence[v])return false;NightScene.show(Night.stations[v].name,q.evidence[v].talk);return true}
 if(type==="nightplace"||type==="nightclear"){
  if(!here("nightCircle"))return false;const ok=type==="nightplace"?Night.place(shop,v):Night.clearCircle(shop);if(!ok)return false;
  window.alchemistPlayEffect?.(Night.state(shop).active.solved?"solve":"click");save();nightRefreshWorld();if(Night.state(shop).active.solved)change("Die Nacht ist geordnet","nightCircle","◎",true);else renderDrawer(true);return true;
 }
 if(type==="nightdecide"){
  const q=Night.active(shop);if(!q||!here(q.decide.at))return false;
  const o=Night.decide(shop,s.materials,v);if(!o)return false;
  if(o.gold){s.gold+=o.gold;amountLedger("income",o.gold)}
  if(o.rep)shop.rep=Math.max(0,shop.rep+o.rep);
  s.rp+=40;s.xp+=60;
  const end=Night.ending(shop),parts=["+40 Forschung","+60 EP"];if(o.gold)parts.unshift("+"+o.gold+" Gold");if(o.rep)parts.push((o.rep>0?"+":"−")+Math.abs(o.rep)+" Ruf");
  closeDrawer();nightRefreshWorld();change(q.title+" · "+parts.join(" · "),null,null,true);
  NightScene.show(end?"Ende: "+end.title:q.title,o.scene,end?end.text:"");return true;
 }
 if(type==="nightgift"){const n=Night.takeGift(shop);if(!n)return false;s.gold+=n;amountLedger("income",n);change("Gabe des Waldes: +"+n+" Gold",null,null,true);renderDrawer(true);return true}
 return false;
}
function nightAnnounce(){const q=Night.offer(shop,nightAll());if(!nightEnabled()||!q)return;const n=Night.state(shop).done.length+1;if(Night.state(shop).announced<n){Night.state(shop).announced=n;toast("Nachricht von Mira, mitten in der Nacht · Aufträge → Waldgeschichten");log("Die lange Nacht: neue Nachricht")}}
