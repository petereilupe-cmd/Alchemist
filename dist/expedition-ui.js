"use strict";
function expeditionHTML(compact=false){
 const q=Expedition.active(shop),x=Expedition.status(shop),a=Story.state(shop).active,archive=Story.state(shop).archive||{};
 const names=Object.entries(Expedition.areas),visited=Story.state(shop).visited||["clearing"];
 const map='<div class="expedition-map" aria-label="Waldkarte">'+names.map(([id,n])=>'<div class="expedition-map-node '+(world?.inForest&&world.forestArea===id?'here':visited.includes(id)?'visited':'')+'"><span class="expedition-dot">'+(visited.includes(id)?"◆":Expedition.allowed(shop,id)?"◇":"·")+'</span><span>'+ (Expedition.allowed(shop,id)?n.name:"Unerforscht")+'</span></div>').join("")+'</div>';
 const history=Object.entries(archive).map(([id,e])=>'<details class="expedition-entry"><summary>'+Expedition.chapters[id].title+' · abgeschlossen</summary>'+Expedition.chapters[id].nodes.filter(n=>e.evidence.includes(n.id)).map(n=>'<p><b>'+n.name+'</b> · '+n.clue+'</p>').join("")+'</details>').join("");
 if(!q||!x||x.legacy)return '<section class="story-card"><h3>Fundjournal</h3>'+map+'<p>'+(x?.legacy?"Dein bereits begonnener Auftrag bleibt unverändert.":"Neue Spuren erscheinen mit den nächsten Geschichten.")+'</p>'+history+uiButton("story","Waldchronik",false,"block secondary")+'</section>';
 const stage=a.id,found=q.nodes.filter(n=>x.evidence.includes(n.id));
 const data=stage==="lantern"?Expedition.symbols:null;
 const state=stage==="lantern"?x.values.map((n,i)=>q.nodes[i].name+" "+data[n][0]).join(" · "):stage==="roots"?x.values.join(" + ")+" = "+x.values.reduce((n,v)=>n+v,0)+" Maße":x.path.map(n=>Expedition.tiles[n][0]).join(" → ");
 const next=Expedition.primaryNode(shop),nextName=Expedition.nodes[next]?.name||Expedition.consoles[next]?.name;
 return '<section class="story-card expedition-journal"><span class="eyebrow">'+Expedition.areas[q.area].name+'</span><h3>'+q.title+'</h3><p>'+ (x.solved?q.resolution+" Sichere jetzt die Zutaten auf der Lichtung.":q.goal)+'</p>'+map+'<div class="expedition-status"><strong>Fundsachen</strong><span>'+found.length+' / 3</span></div><div class="expedition-meter"><i style="width:'+100*found.length/3+'%"></i></div>'+q.nodes.map(n=>'<article class="expedition-entry"><strong>'+ (x.evidence.includes(n.id)?"✓ ":"◇ ")+n.name+'</strong><p>'+(x.evidence.includes(n.id)?n.clue:"Noch nicht untersucht.")+'</p></article>').join("")+'<p class="expedition-state">'+state+'</p>'+(!x.solved?(world?.inForest?forestGuideHTML(next):storyPrimary("go:"+q.nodes[0].id,"In den Wald · "+Expedition.areas[q.area].name)):storyPrimary("go:"+(a.stage==="gather"?Story.active(shop).gather.find(([id])=>Story.remaining(shop,id)>0)?.[0]||"brew":a.stage==="brewing"?"brew":Story.nextRitual(shop)?.node||"forestKeeper"),"Weiter zur Geschichte"))+(!compact?history+uiButton("story","Waldchronik",false,"block secondary"):"")+'</section>';
}
function expeditionNodeHTML(id){
 const n=Expedition.nodes[id],consoleNode=Expedition.consoles[id],entry=n||consoleNode,q=Expedition.chapters[entry.chapter],x=Expedition.status(shop);
 const headline='<section class="story-card expedition-station"><span class="eyebrow">'+Expedition.areas[q.area].name+'</span>';
 const journal=uiButton("storyjournal","Fundjournal öffnen",false,"block secondary");
 const archived=Story.state(shop).archive?.[entry.chapter];const clue=n&&(x?.evidence.includes(id)||archived?.evidence.includes(id))?'<p class="story-clue">'+n.clue+'</p>':"";
 if(!Expedition.at(shop,id))return headline+'<p>'+ (n?n.desc:"Der alte Mechanismus ruht.")+'</p>'+clue+'<p>'+(Story.state(shop).done.includes(entry.chapter)||x?.solved&&!x.legacy&&Story.active(shop)?.id===entry.chapter?q.resolution:"Aktuell gibt es hier nichts zu verändern.")+'</p>'+(consoleNode&&x?.solved&&!x.legacy&&Story.active(shop)?.id===entry.chapter&&Story.state(shop).active.stage==="gather"?storyNextAction(Story.active(shop)):"")+journal+'</section>';
 if(n){
  const seen=x.evidence.includes(id);
  let apparatus="";
  if(n.chapter==="lantern"){const v=Expedition.symbols[x.values[n.index]];apparatus='<div class="expedition-dial"><span class="dial-glyph">'+v[0]+'</span><strong>'+v[1]+'</strong></div><div class="expedition-adjust">'+uiButton("storyadjust:"+id+":-1","↶ Drehen",false,"secondary")+uiButton("storyadjust:"+id+":1","Drehen ↷",false,"secondary")+'</div>'}
  if(n.chapter==="roots"){const v=x.values[n.index];apparatus='<div class="expedition-basin"><div class="basin-water" style="height:'+v*25+'%"></div><strong>'+v+' / 4</strong></div><div class="expedition-adjust">'+uiButton("storyadjust:"+id+":-1","− Wasser",v===0,"secondary")+uiButton("storyadjust:"+id+":1","+ Wasser",v===4,"secondary")+'</div>'}
  return headline+'<p>'+n.desc+'</p>'+ (seen?clue:storyPrimary("storyevidence:"+id,"Inschrift untersuchen"))+apparatus+journal+'</section>';
 }
 const seen=x.evidence.length===3;
 let mechanism="";
 if(entry.chapter==="lantern"){mechanism='<div class="expedition-summary">'+x.values.map((v,i)=>'<div><span>'+Expedition.symbols[v][0]+'</span><small>'+["Links","Mitte","Rechts"][i]+'</small></div>').join("")+'</div><p>Drehe die Zeichen direkt an den drei Steinen.</p>'}
 if(entry.chapter==="roots"){const sum=x.values.reduce((n,v)=>n+v,0);mechanism='<div class="expedition-summary">'+x.values.map((v,i)=>'<div><span>'+v+'</span><small>'+["Links","Mitte","Rechts"][i]+'</small></div>').join("")+'</div><p>Aktuelle Wassermenge: <b>'+sum+' Maße</b>. Reguliere die Ventile an den Becken.</p>'}
 if(entry.chapter==="heart"){const p=x.path;mechanism='<p>Verbinde benachbarte Siegel anhand der Fragmente.</p><div class="expedition-grid" aria-label="Siegel-Leitung">'+Expedition.tiles.map(([icon,name],i)=>{
  const ix=p.indexOf(i),prev=p[ix-1],next=ix>=0?p[ix+1]:undefined,dirs=[prev,next].filter(v=>Number.isInteger(v)&&Expedition.adjacent(i,v)).map(v=>v===i-3?"north":v===i+3?"south":v===i-1?"west":"east"),can=!p.includes(i)&&Expedition.adjacent(p.at(-1),i)||i===p.at(-2);
  return '<button type="button" class="expedition-tile '+(ix>=0?"linked ":"")+(i===p.at(-1)?"endpoint ":"")+dirs.join(" ")+'" data-ui="storytile:'+id+':'+i+'" aria-label="'+name+(ix>=0?", verbunden":"")+'" '+(!can?"disabled":"")+'><span>'+icon+'</span><small>'+name+'</small></button>'
 }).join("")+'</div><div class="expedition-adjust">'+uiButton("storyundo:"+id,"↶ Zurück",p.length<2,"secondary")+uiButton("storyreset:"+id,"Neu beginnen",p.length<2,"secondary")+'</div>'}
 const feedback=x.attempts?'<p class="story-feedback" role="status">'+(entry.chapter==="lantern"?"Das Tor bleibt still. Prüfe die Reihenfolge der Zeichen.":entry.chapter==="roots"?"Der Wasserlauf stockt. Vergleiche Mengen und Verteilung.":"Der Strom erlischt. Prüfe die Reihenfolge der Fragmente.")+' Kein Material verbraucht.</p>':"";
 const hints=x.hints?'<div class="story-clue">'+q.hints.slice(0,x.hints).map(y=>'<p>'+y+'</p>').join("")+'</div>':"";
 return headline+mechanism+'<p>'+x.evidence.length+' / 3 Inschriften gefunden'+(seen?" – bereit zur Prüfung.":" – erkunde zuerst die Umgebung.")+'</p>'+feedback+hints+(seen&&x.hints<3?uiButton("storyhint:"+id,["Andeutung","Deutlicherer Hinweis","Lösung zeigen"][x.hints],false,"block secondary"):"")+(seen?storyPrimary("storysolve:"+id,entry.chapter==="lantern"?"Zeichen prüfen":entry.chapter==="roots"?"Wasser freigeben":"Strom freigeben"):uiButton("storysolve:"+id,"Erst alle Fragmente finden",true,"block"))+journal+'</section>';
}
const expeditionActions=new Set(["storyevidence","storyadjust","storytile","storyundo","storyreset","storyhint","storysolve"]);
function processExpeditionAction(type,id,extra){
 if(drawer!==id||!world?.inForest||!near(id)||!Expedition.at(shop,id))return false;
 let success=false;
 if(type==="storyevidence")success=Expedition.record(shop,id);
 else if(type==="storyadjust")success=Expedition.adjust(shop,id,Number(extra));
 else if(type==="storytile")success=Expedition.tile(shop,id,Number(extra));
 else if(type==="storyundo"||type==="storyreset")success=Expedition.reset(shop,id,type==="storyundo");
 else if(type==="storyhint")success=Expedition.hint(shop,id);
 else if(type==="storysolve"){success=Expedition.solve(shop,id);if(!success){save();renderDrawer(true);window.alchemistPlayEffect?.("click");return false}}
 if(!success)return false;
 if(type==="storyevidence"){window.alchemistPlayEffect?.("garden");change("Inschrift im Fundjournal · "+Expedition.nodes[id].name,id,"✧")}
 else if(type==="storysolve"){window.alchemistPlayEffect?.("garden");change("Mechanismus geöffnet · Die Auftragszutaten sind erreichbar",id,"✧",true)}
 else{save();refreshStory();renderDrawer(true);window.alchemistPlayEffect?.("click")}
 return true;
}
