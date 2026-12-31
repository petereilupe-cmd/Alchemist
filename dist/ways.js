"use strict";
// Laufwege. Neue Orte, der Wald und jede Geschichte bleiben zu Fuß.
// Wege, die man schon kennt und auf denen nichts wartet, werden kurz überblendet.
const Ways=(()=>{
 const PLACES=["yard","garden","village","annex","forest"];
 const normalize=(raw,day=1)=>{const w={};for(const p of PLACES)w[p]=raw&&typeof raw==="object"?Math.min(9,Math.max(0,Math.floor(Number(raw[p])||0))):day>=3?2:0;return w};
 const state=shop=>shop.ways??=normalize(null,shop.day);
 const visit=(shop,place)=>{const w=state(shop);if(place in w)w[place]=Math.min(9,w[place]+1)};
 // Nacht, Mission und Irrwege leben vom Gehen.
 const story=shop=>!!Night.active(shop)||!!Night.lost(shop)||!!Mission.active(shop);
 const known=(shop,place)=>place==="shop"||state(shop)[place]>=2;
 const PASSAGE=new Set(["gate","return","village","greenhouse","annex","forest","gardenExit","villageExit","annexExit","forestExit"]);
 const home=w=>w.pendingAfterGarden||w.pendingGardenCustomer!=null;
 const onward=w=>home(w)||w.pendingInteriorStation||w.pendingInteriorCustomer!=null||w.pendingExteriorStation||w.pendingChildStation;
 const START=260,CUT=170;
 // Prüft, ob der Rest dieses Weges nur noch Wartezeit wäre.
 function shortcut(world,t){
  const id=world.destination,shop=world.getShop();
  if(!id||!world.path.length||world.pickupIntent&&!onward(world)){world.wayId=null;return false}
  if(world.wayId!==id){world.wayId=id;world.waySince=t}
  const chained=t-(world.lastCut??-1e9)<900;
  const skip=PASSAGE.has(id)?onward(world)||chained:!!FOREST_PORTALS[id]&&home(world);
  if(!skip||story(shop)||TRAINING_MODE||!known(shop,world.childScene()||(world.inCourtyard?"yard":"shop")))return false;
  if(t-world.waySince<START)return false;
  world.lastCut=t;world.wayId=null;fade(world);
  const end=world.path.at(-1);world.path=[end];Object.assign(world.player,{x:end.x,y:end.y});return true;
 }
 function fade(world){
  const el=$("wayFade");if(!el?.classList)return;el.hidden=false;el.classList.remove("way-out");void el.offsetWidth;el.classList.add("way-out");clearTimeout(world.fadeTimer);world.fadeTimer=setTimeout(()=>{el.hidden=true},CUT*2);
 }
 // Auf langen Strecken fällt die Figur in Trab und wird vor dem Ziel wieder langsamer.
 function pace(world){
  if(!world.path.length||story(world.getShop()))return 360;
  let left=0,from=world.player;for(const q of world.path){left+=dist(from,q);from=q}
  return 360+clamp((left-140)*.8,0,230);
 }
 // ---------- Schneller Wechsel im Fenster ----------
 const RAILS=()=>[["herbs","brew","shelf","counter",...(sl("refinery")?["refine"]:[])],["market","villageBoard","builder"],Array.from({length:gardenState().beds||0},(_,i)=>"plot"+i)];
 const allowed=()=>!TRAINING_MODE&&!introActive()&&!guidedPractice()&&!story(shop);
 let riding=false,moving=false;
 function mark(id){
  const d=shop.devices[id];if(d)return Date.now()>=d.end?"✓":"…";
  if(id==="counter")return shop.queue.some(q=>arrived(q.uid)&&canServe(q))?"!":"";
  if(id.startsWith("plot")){const p=gardenState().plots?.[Number(id.slice(4))];return p?p.end<=Date.now()?"✓":"…":""}
  return "";
 }
 function railHTML(){
  const list=allowed()&&RAILS().find(r=>r.includes(drawer));if(!list||list.length<2)return "";
  const all=world.currentStations();
  return list.map(id=>{const st=all.find(z=>z.id===id);if(!st)return "";const m=mark(id);return '<button type="button" data-ui="rail:'+id+'"'+(id===drawer?' aria-current="page"':"")+' aria-label="'+st.name+'"><i aria-hidden="true">'+st.icon+'</i><span>'+(CAMERA_SHORT[id]||st.name)+'</span>'+(m?'<b class="'+(m==="…"?"":"ready")+'" aria-hidden="true">'+m+'</b>':"")+'</button>'}).join("");
 }
 let railKey="";
 function renderRail(){const el=$("stationRail");if(!el)return;const html=world&&drawer?railHTML():"";if(html!==railKey){railKey=html;el.innerHTML=html;}el.hidden=!html}
 // Das Fenster bleibt beim Wechsel stehen, die Figur läuft sichtbar hinüber.
 function ride(id){
  if(id===drawer||!allowed()||!RAILS().some(r=>r.includes(drawer)&&r.includes(id)))return false;
  riding=true;let ok=false;try{ok=world.goto(id)}finally{riding=false}
  if(ok&&world.destination===id){moving=true;$("drawer").classList.add("on-the-way");$("drawerTitle").textContent=STATION_NAME(id);world.camera()}else if(!ok)toast("Dorthin führt gerade kein Weg.");
  return ok;
 }
 const STATION_NAME=id=>world.currentStations().find(z=>z.id===id)?.name||"";
 function arrive(){if(moving){moving=false;$("drawer").classList.remove("on-the-way")}}
 const watch=()=>{if(moving&&world&&!world.path.length&&!world.destination){arrive();closeDrawer()}renderRail()};
 return {fresh:()=>normalize(null,1),normalize,state,visit,known,story,shortcut,pace,ride,arrive,watch,renderRail,railHTML,get riding(){return riding},get moving(){return moving}};
})();
