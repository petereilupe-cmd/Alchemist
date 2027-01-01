"use strict";
// Die Spielwelt: Eingaben, Laufen, Raumwechsel, Kamera und Schilder. Gezeichnet wird in world-draw.js.
class WorldCore{
 constructor({onStation,onNear,onPosition,onMove,onReady,getCustomers,getShop,getLabor=()=>({}),position,onCustomerSelect=()=>{},onCustomerInteract=()=>{}}){
  this.onStation=onStation;this.onNear=onNear;this.onPosition=onPosition;this.onMove=onMove;this.onReady=onReady;this.getCustomers=getCustomers;this.getShop=getShop;this.getLabor=getLabor;this.upgradeArt=new Image();this.upgradeArt.src=Workshop.art;this.onCustomerSelect=onCustomerSelect;this.onCustomerInteract=onCustomerInteract;
  this.viewport=$("viewport");this.world=$("world");this.canvas=$("scene");this.ctx=this.canvas.getContext("2d");this.ctx.imageSmoothingEnabled=false;this.shopArt=$("shopArt");this.yardArt=$("courtyardArt");this.gardenArt=$("gardenArt");this.villageArt=$("villageArt");this.annexArt=$("annexArt");this.forestArt=$("forestArt");this.sceneRevision=0;
  this.player={x:position?.x??PLAYER_START.x,y:position?.y??PLAYER_START.y,dir:"south",moving:false};if(!validPoint(this.player.x,this.player.y))Object.assign(this.player,PLAYER_START);this.keys=new Set();this.path=[];this.destination=null;this.pickupIntent=null;this.selectedCustomer=null;this.customerDestination=null;this.customerApproach=null;this.customerAnchor=null;this.hoverCustomer=null;this.npc=new Map();this.departures=[];this.particles=[];this.lastNear="";this.validLabels=new Map();this.scale=1;this.camX=0;this.camY=0;this.cameraZoom=1;this.cameraOverview=false;this.cameraPeek=false;this.cameraPeekTimer=null;this.touchPoints=new Map();this.touchGesture=false;this.pinchStart=0;this.pinchZoom=1;this.now=performance.now();this.sprite={};this.characterSprites=new Map();this.clerkActor=null;this.active=true;this.inCourtyard=false;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;this.forestArea="clearing";this.pendingForestTarget=null;this.pendingChildStation=null;this.staffActors=new Map();this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.visitorAvailable=false;this.visitorLabel="Reisender";this.pendingExteriorStation=null;this.pendingInteriorStation=null;this.pendingInteriorCustomer=null;this.courtyardArt=this.yardArt||new Image();if(!this.yardArt)this.courtyardArt.src="assets/courtyard.webp";this.syncSceneGraphics();
  ["south","north","west","east"].forEach(dir=>{let img=new Image();img.src="assets/alchemist-"+dir+".webp";this.sprite[dir]=img});for(const src of new Set(Object.values(Characters.roster))){const im=new Image();im.src=src;this.characterSprites.set(src,im)}
  this.renderStations();
  const logical=e=>{const rect=this.world.getBoundingClientRect();return {x:(e.clientX-rect.left)*WORLD_W/rect.width,y:(e.clientY-rect.top)*WORLD_H/rect.height}};
  const walkAt=e=>{if(e.target.closest?.("button")||e.button>0)return;const p=logical(e);if(p.x<0||p.x>WORLD_W||p.y<0||p.y>WORLD_H)return;if(this.inCourtyard){if(!this.childScene()&&this.visitorAvailable&&dist(p,{x:VISITOR_POSITION.x,y:VISITOR_POSITION.y-52})<80){this.goto("visitor");return}if(this.inVillage){let npc=[{id:"market",x:325,y:480},{id:"builder",x:1150,y:480}].find(z=>dist(p,{x:z.x,y:z.y-47})<83);if(npc){this.goto(npc.id);return}}
  let st=this.currentStations().find(s=>dist(p,{x:s.lx,y:s.ly})<85);if(st){this.goto(st.id);return}if(this.inGarden){let i=GARDEN_BEDS.findIndex(b=>p.x>=b.x-30&&p.x<=b.x+b.w+30&&p.y>=b.y-30&&p.y<=b.y+b.h+30);if(i>=0){this.goto("plot"+i);return}}this.moveTo(p);return}const uid=this.hitCustomer(p);if(uid!==null){this.gotoCustomer(uid);return}let st=STATIONS.find(s=>dist(p,{x:s.lx,y:s.ly})<85);if(st){this.goto(st.id);return}this.moveTo(p)};
  const pinchDistance=()=>{const p=[...this.touchPoints.values()];return p.length>=2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};
  this.viewport.addEventListener("pointerdown",e=>{if(e.target.closest?.("button")||e.button>0)return;if(e.pointerType!=="touch"){walkAt(e);return}e.preventDefault();this.touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});this.viewport.setPointerCapture?.(e.pointerId);if(this.touchPoints.size>=2){this.touchGesture=true;this.pinchStart=pinchDistance();this.pinchZoom=this.cameraZoom}});
  this.viewport.addEventListener("pointermove",e=>{if(e.pointerType==="touch"){const p=this.touchPoints.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>12)this.touchGesture=true;if(!document.body.classList.contains("mobile-ui")&&this.touchPoints.size>=2&&this.pinchStart>0){const ratio=pinchDistance()/this.pinchStart;if(ratio>1.17)this.setCameraZoom(1.3);else if(ratio<.86)this.setCameraZoom(1); }return}const uid=e.target.closest?.("button")||this.inCourtyard?null:this.hitCustomer(logical(e));this.hoverCustomer=uid;this.viewport.style.cursor=uid!==null?"pointer":""});
  const releaseTouch=(e,cancel=false)=>{if(!this.touchPoints.has(e.pointerId))return;const wasTap=!cancel&&!this.touchGesture&&this.touchPoints.size===1;this.touchPoints.delete(e.pointerId);if(!this.touchPoints.size){this.touchGesture=false;this.pinchStart=0}if(wasTap)walkAt(e)};
  this.viewport.addEventListener("pointerup",e=>releaseTouch(e));this.viewport.addEventListener("pointercancel",e=>releaseTouch(e,true));this.viewport.addEventListener("lostpointercapture",e=>releaseTouch(e,true));
  this.viewport.addEventListener("pointerleave",()=>{this.hoverCustomer=null;this.viewport.style.cursor=""});
  this.viewport.addEventListener("wheel",e=>{if(document.body.classList.contains("mobile-ui")||e.target.closest?.("button"))return;e.preventDefault();this.setCameraZoom(e.deltaY<0?1.3:1)},{passive:false});
  $("center").onclick=()=>{this.cameraOverview=false;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()};
  $("cameraZoom").onclick=()=>this.setCameraZoom(this.cameraZoom===1?1.3:1);
  $("cameraOverview").onclick=()=>{this.cameraOverview=!this.cameraOverview;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()};
  const keys=["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"];
  window.addEventListener("keydown",e=>{const target=e.target;if(target?.matches?.("input,select,textarea")||$("modal").open)return;let k=e.key.toLowerCase();if(keys.includes(k)){e.preventDefault();if(!this.keys.size){this.onMove();this.cancelRoute()}this.keys.add(k)}else if(k==="e"&&!e.repeat){e.preventDefault();this.use()}else if(k==="escape"){this.cancelRoute();this.clearCustomer()}});
  document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();this.onMove();this.cancelRoute();this.keys.add(k);b.setPointerCapture?.(e.pointerId)});const release=()=>this.keys.delete(k);b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);b.addEventListener("lostpointercapture",release)});window.addEventListener("keyup",e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener("blur",()=>this.keys.clear());$("use").onclick=()=>this.use();
  window.addEventListener("resize",()=>this.camera());if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>this.camera()).observe(this.viewport);View.observe(this);
  this.camera();requestAnimationFrame(t=>this.loop(t));
 }
 // The two image elements keep their sources for the entire session. Replacing
 // the source of a transformed image can strand a blank compositor layer on
 // mobile WebViews. Explicitly reset the canvas and layer on scene changes.
 syncSceneGraphics(){
  this.sceneRevision++;
  this.viewport.classList.toggle("courtyard",this.inCourtyard);
  const scene=this.childScene()|| (this.inCourtyard?"courtyard":"shop");this.world.dataset.scene=scene;this.viewport.dataset.scene=scene;this.viewport.dataset.forestArea=this.inForest?this.forestArea:"";const journal=$("forestJournalButton");if(journal){journal.hidden=!this.inForest;if(this.inForest)journal.textContent="❧ "+Expedition.areas[this.forestArea].name+" · Journal"}this.world.dataset.forestArea=this.viewport.dataset.forestArea;window.alchemistRoomChanged?.(scene);
  if($("gameTitle"))$("gameTitle").textContent=({garden:"Dein Gewächshaus",village:"Dorfplatz",annex:"Dein Lagerhaus",forest:Expedition.areas[this.forestArea||"clearing"].name,courtyard:"Dein Vorhof",shop:"Dein Alchemistenladen"})[scene];
  if($("customerCount"))$("customerCount").textContent=this.inGarden?"🌱 Gewächshaus":this.getCustomers().length+"/"+customerCapacity()+" Kunden";
  if(this.shopArt)this.shopArt.hidden=this.inCourtyard;
  if(this.yardArt)this.yardArt.hidden=scene!=="courtyard";
  if(this.gardenArt)this.gardenArt.hidden=!this.inGarden;
  if(this.villageArt)this.villageArt.hidden=!this.inVillage;
  if(this.annexArt)this.annexArt.hidden=!this.inAnnex;
  if(this.forestArt){this.forestArt.hidden=!this.inForest;if(this.inForest)this.syncForestArt()}
  this.canvas.width=WORLD_W;this.canvas.height=WORLD_H;
  this.ctx=this.canvas.getContext("2d");
  this.ctx.setTransform?.(1,0,0,1,0,0);this.ctx.globalAlpha=1;this.ctx.globalCompositeOperation="source-over";this.ctx.imageSmoothingEnabled=false;
  this.ctx.clearRect(0,0,WORLD_W,WORLD_H);
  this.hoverCustomer=null;this.viewport.style.cursor="";
  this.camera();
  // Redraw after room changes without overriding the selected camera.
  const revision=this.sceneRevision;
  
  requestAnimationFrame(()=>{if(this.sceneRevision===revision)this.camera()});
 }
 childScene(){return this.inGarden?"garden":this.inVillage?"village":this.inAnnex?"annex":this.inForest?"forest":null}
 exteriorClamp(p){return (this.inGarden?gardenPoint:this.inVillage?villagePoint:this.inAnnex?annexPoint:this.inForest?(this.forestArea==="frost"?frostPoint:forestPoint):exteriorPoint)(p)}
 currentStations(){if(this.inForest)return FOREST_AREAS[this.forestArea||"clearing"].filter(st=>(!Mission.active(this.getShop())||!!FOREST_PORTALS[st.id]||st.id==="forestExit")&&(!FOREST_PORTALS[st.id]||Expedition.allowed(this.getShop(),FOREST_PORTALS[st.id].to))&&(!Night.stations[st.id]||Night.visible(this.getShop(),st.id))&&(!Night.dark(this.getShop())||!!Night.stations[st.id]||!!FOREST_PORTALS[st.id]||st.id==="forestExit"||!Night.active(this.getShop())&&!!Story.active(this.getShop())));const child=CHILD_MAPS[this.childScene()];return child?(TRAINING_MODE&&this.inVillage?child.stations.filter(st=>["market","villageExit"].includes(st.id)):child.stations):this.inCourtyard?COURTYARD_STATIONS.filter(s=>(s.id!=="visitor"||this.visitorAvailable)&&(s.id!=="forest"||(!TRAINING_MODE&&storyEnabled()))&&(!TRAINING_MODE||!["greenhouse","annex","forest"].includes(s.id))):STATIONS}
 renderStations(){
  const visible=this.currentStations();this.validLabels.clear();document.body.classList.toggle("in-shop-scene",!this.inCourtyard);
  const label=st=>st.id==="visitor"?this.visitorLabel:Night.label(this.getShop(),st.id)||Expedition.stationLabel(this.getShop(),st.id)||st.name;
  $("stations").innerHTML=visible.map(st=>`<button class="station" style="left:${st.lx}px;top:${st.ly}px" data-short="${CAMERA_SHORT[st.id]||st.name}" data-station="${st.id}" aria-label="${label(st)}: ${st.desc}" title="${st.desc}"><span class="st-icon">${st.icon}</span><span>${label(st)}</span></button>`).join("");
  $("quickStations").innerHTML=visible.map(st=>`<button class="quick" data-go="${st.id}" title="${st.desc}">${st.icon} ${label(st)}</button>`).join("");
  document.querySelectorAll("[data-station]").forEach(b=>{this.validLabels.set(b.dataset.station,b);b.addEventListener("pointerdown",e=>e.stopPropagation());b.addEventListener("click",()=>this.goto(b.dataset.station))});
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{if(!this.goto(b.dataset.go)){const why=Compass.why(b.dataset.go);if(why)toast(why)}});
  this.lastNear="";this.positionStationLabels();
 }
 setVisitorState(available,label="Reisender"){
  available=!!available;label=String(label||"Reisender");
  if(available===this.visitorAvailable&&label===this.visitorLabel)return;
  this.visitorAvailable=available;this.visitorLabel=label;
  if(this.inCourtyard&&!this.childScene()){if(!available&&this.destination==="visitor")this.cancelRoute();this.renderStations()}
 }
 nearExterior(id){const st=this.currentStations().find(s=>s.id===id);return this.inCourtyard&&!!st&&(id!=="visitor"||this.visitorAvailable)&&dist(this.player,st)<=110}
 enterCourtyard(){
  if(this.inCourtyard)return false;
  const next=this.pendingExteriorStation;
  this.onMove();this.keys.clear();this.cancelRoute();this.clearCustomer();
  this.inCourtyard=true;Ways.visit(this.getShop(),"yard");this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;this.player={...OUTSIDE_START,dir:"south",moving:false};
  this.onPosition({x:768,y:930});this.particles=[];this.syncSceneGraphics();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens. Tippe auf den Briefkasten, einen Besucher oder den Eingang.");
  this.renderStations();this.camera();this.onNear("Du bist im Vorhof. Tippe auf den Briefkasten oder den Eingang.");
  if(next)this.goto(next);
  return true;
 }
 exitCourtyard(){
  if(!this.inCourtyard)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inCourtyard=false;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;
  this.player={x:768,y:930,dir:"north",moving:false};
  this.onPosition({x:768,y:930});this.particles=[];this.syncSceneGraphics();
  this.viewport.setAttribute("aria-label","Alchemistenladen. Tippe auf Stationen und Kunden, oder benutze WASD und E.");
  this.renderStations();this.camera();this.onNear("Zurück im Laden.");return true;
 }
 enterGarden(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!Enterprise.state(this.getShop()).garden.built)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inGarden=true;Ways.visit(this.getShop(),"garden");this.player={x:768,y:430,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Gewächshaus des Alchemisten. Tippe auf ein Beet oder den Eingang.");this.onNear("Im Gewächshaus: Wähle ein freies Beet.");return true;
 }
 exitGarden(){
  if(!this.inGarden)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inGarden=false;this.player={x:335,y:435,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterVillage(){
  if(!this.inCourtyard||this.childScene())return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inVillage=true;Ways.visit(this.getShop(),"village");this.player={x:768,y:870,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Dorfplatz mit Dorfmarkt, schwarzem Brett und Baumeister");this.onNear("Willkommen im Dorf. Der Laden pausiert, solange du hier bist.");return true;
 }
 exitVillage(){
  if(!this.inVillage)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inVillage=false;this.player={x:768,y:865,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterAnnex(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!Village.state(this.getShop()).annex)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inAnnex=true;Ways.visit(this.getShop(),"annex");this.player={x:768,y:470,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorratslager mit geschütztem Regal.");this.onNear("Dein Lagerhaus. Lagere am Vorratsregal Elixiere ein.");return true;
 }
 exitAnnex(){
  if(!this.inAnnex)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inAnnex=false;this.inForest=false;this.player={x:1070,y:440,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterForest(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!storyEnabled())return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inForest=true;Ways.visit(this.getShop(),"forest");this.forestArea="clearing";Expedition.visit(this.getShop(),"clearing");this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:768,y:870,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Alte Waldlichtung. Sammelstellen und Auftraggeber.");this.onNear("Willkommen im Wald.");return true;
 }
 changeForestArea(id){
  const portal=FOREST_PORTALS[id];if(!portal||!this.inForest||!this.nearExterior(id)||!Expedition.allowed(this.getShop(),portal.to))return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.forestArea=portal.to;Expedition.visit(this.getShop(),portal.to);
  this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:portal.spawn[0],y:portal.spawn[1],dir:"north",moving:false};this.particles=[];
  this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label",Expedition.areas[portal.to].name+" · Wald");this.onNear(Expedition.areas[portal.to].name);refreshStory();save();return true;
 }
 // Im ersten Nachtkapitel führt der Weg zum Hof wieder auf die Lichtung.
 walkInCircle(){
  this.onMove();this.keys.clear();this.cancelRoute();this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.pickupIntent=null;this.pendingCustomerQuick=false;
  this.player={x:FOREST_PORTALS.forestMistBack.spawn[0],y:FOREST_PORTALS.forestMistBack.spawn[1],dir:"south",moving:false};this.particles=[];
  this.viewport.animate?.([{opacity:0},{opacity:1}],{duration:900,easing:"ease-out"});this.camera();this.onNear("Wieder auf der Lichtung.");
  Talk.say("Mira",Characters.src("Mira"),Night.circleLine());
 }
 exitForest(){
  if(!this.inForest)return false;Night.echo(false);this.onMove();this.keys.clear();this.cancelRoute();this.inForest=false;this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:1085,y:845,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 near(){return this.currentStations().map(s=>({s,d:dist(this.player,s)})).sort((a,b)=>a.d-b.d)[0]}
 customerInfo(uid){return this.getCustomers().find(q=>q.uid===uid)||null}
 customerTarget(uid){const i=this.getCustomers().findIndex(q=>q.uid===uid);return i<0?null:CUSTOMER_TARGETS[Math.min(i,CUSTOMER_TARGETS.length-1)]}
 nearCustomer(maxDistance=NPC_RANGE,selectedFirst=true){if(this.inCourtyard)return null;const live=new Map(this.getCustomers().map(q=>[q.uid,q]));const nearby=[...this.npc.entries()].filter(([uid])=>live.has(uid)).map(([uid,p])=>({uid,p,d:dist(this.player,p),customer:live.get(uid)})).filter(a=>a.d<=maxDistance&&directClear(this.player,a.p)).sort((a,b)=>a.d-b.d);return (selectedFirst?nearby.find(a=>a.uid===this.selectedCustomer):null)||nearby[0]||null}
 orderText(p){if(p.wish)return "❋ Ein Anliegen";const own=Kunden.title(shop.queue.find(q=>q.uid===p.uid));if(own)return own;const r=ITEMS[p.item];return (r?.icon||"?")+" "+(r?.name||"Elixier")+" ×"+p.qty}
 orderBubbleWidth(p){this.ctx.save();this.ctx.font="bold 19px AlchText,sans-serif";let w=clamp(this.ctx.measureText(this.orderText(p)).width+20,112,220);this.ctx.restore();return w}
 customerSignGeometry(p){let bw=this.orderBubbleWidth(p),x=p.x,top=p.y-160,dir="",visible=true;
  const w=this.viewport.clientWidth,h=this.viewport.clientHeight,sc=this.scale;
  if(document.body.classList.contains("mobile-ui")&&sc>0&&h>0){
   const b=this.cameraBounds(w,h),left=Math.max(0,(b.left-this.camX)/sc),right=Math.min(WORLD_W,(b.right-this.camX)/sc),upper=Math.max(0,(b.top-this.camY)/sc),lower=Math.min(WORLD_H,(b.bottom-this.camY)/sc);
   const off=a=>a.x<left-25||a.x>right+25||a.y<upper||a.y-105>lower;
   if(off(p)){const hidden=[...this.npc.values()].filter(off),selected=hidden.find(a=>a.uid===this.selectedCustomer),urgent=hidden.find(a=>patienceWarning(this.customerInfo(a.uid)));visible=p.uid===(selected||urgent||hidden[0])?.uid;dir=p.x<left?"←":p.x>right?"→":p.y<upper?"↑":"↓";bw=Math.min(245,bw+25)}
   if(right-left>16){bw=Math.min(bw,right-left-12);x=clamp(x,left+bw/2+6,right-bw/2-6)}
   if(lower-upper>90)top=clamp(top,upper+25,lower-65);
  }else if(sc>0&&w>0){const f=this.freeRect,l=Math.max(0,((f?.left||0)-this.camX)/sc),e=Math.min(WORLD_W,((f?f.right:w)-this.camX)/sc);if(f){top=clamp(top,(f.top-this.camY)/sc+25,Math.max((f.top-this.camY)/sc+25,(f.bottom-this.camY)/sc-65))}if(e-l>bw+12)x=clamp(x,l+bw/2+6,e-bw/2-6)}return {x,top,bw,dir,visible};
 }
 hitCustomer(point){if(this.inCourtyard)return null;const live=new Set(this.getCustomers().map(q=>q.uid));const actors=[...this.npc.entries()].filter(([uid])=>live.has(uid)).sort((a,b)=>b[1].y-a[1].y);
  for(const [uid,p] of actors){const sprite=this.characterSprites.get(Characters.actor(p));const width=sprite?.naturalWidth&&sprite.naturalHeight?Math.max(28,101*sprite.naturalWidth/sprite.naturalHeight/2+6):30;const dx=Math.abs(point.x-p.x),dy=p.y-point.y;const selected=uid===this.selectedCustomer;
   const sign=this.customerSignGeometry(p),signDx=Math.abs(point.x-sign.x);if((dy>=-15&&dy<=106&&dx<=width)||(sign.visible&&point.y>=sign.top+40&&point.y<=sign.top+64&&signDx<=Math.max(34,(p.name?.length||0)*5+10))||(sign.visible&&point.y>=sign.top-23&&point.y<=sign.top+37&&signDx<=sign.bw/2+4))return uid;
  }return null
 }
 selectCustomer(uid){if(uid===null||!this.customerInfo(uid))return false;if(this.selectedCustomer!==uid){this.selectedCustomer=uid;this.onCustomerSelect(uid)}return true}
 cancelRoute(){this.pendingForestTarget=null;this.path=[];this.destination=null;this.pickupIntent=null;this.customerDestination=null;this.customerQuick=false;this.pendingCustomerQuick=false;this.customerApproach=null;this.customerAnchor=null;this.pendingExteriorStation=null;this.pendingInteriorStation=null;this.pendingInteriorCustomer=null;this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.pendingChildStation=null}
 clearCustomer(){if(this.customerDestination!==null)this.cancelRoute();if(this.selectedCustomer!==null){this.selectedCustomer=null;this.onCustomerSelect(null)}}
 // Find a walkable spot beside the person, not on their sprite or behind the counter.
 approachCustomer(anchor){const points=[];for(const radius of [68,83,52])for(let i=0;i<16;i++){const angle=i*Math.PI/8,p={x:anchor.x+radius*Math.cos(angle),y:anchor.y+radius*Math.sin(angle)};if(validPoint(p.x,p.y)&&directClear(p,anchor))points.push(p)}
  points.sort((a,b)=>dist(this.player,a)-dist(this.player,b));for(const p of points){const path=pathfind(this.player,p);if(path.length)return {p,path}}return null;
 }
 gotoCustomer(uid,quick=false){const child=CHILD_MAPS[this.childScene()];if(child){if(!this.customerInfo(uid))return false;this.goto(child.exit);if(!this.childScene())return this.gotoCustomer(uid,quick);this.pendingGardenCustomer=uid;this.pendingCustomerQuick=quick;return true}if(this.inCourtyard){if(!this.customerInfo(uid))return false;this.goto("return");if(!this.inCourtyard)return this.gotoCustomer(uid,quick);this.pendingInteriorCustomer=uid;this.pendingCustomerQuick=quick;return true}if(!this.customerInfo(uid)){if(uid===this.selectedCustomer)this.clearCustomer();return false}this.onMove();this.keys.clear();this.cancelRoute();this.selectCustomer(uid);this.customerQuick=quick;
  const p=this.npc.get(uid);if(p&&dist(this.player,p)<=NPC_RANGE&&directClear(this.player,p)){this.onCustomerInteract(uid,quick);return true}
  const anchor=p&&(!p.moving||dist(this.player,p)<180)?p:this.customerTarget(uid);if(!anchor){this.onCustomerInteract(uid,quick);return true}
  const approach=this.approachCustomer(anchor);if(!approach){this.onCustomerInteract(uid,quick);return true}
  this.path=approach.path;this.customerDestination=uid;this.customerApproach=approach.p;this.customerAnchor={x:anchor.x,y:anchor.y};return true
 }
 finishCustomerRoute(){const uid=this.customerDestination,anchor=this.customerAnchor,quick=this.customerQuick;this.customerDestination=null;this.customerApproach=null;this.customerAnchor=null;if(uid===null||!this.customerInfo(uid))return;
  const p=this.npc.get(uid),target=this.customerTarget(uid);if(p&&dist(this.player,p)>NPC_RANGE&&target&&anchor&&dist(target,anchor)>45){const approach=this.approachCustomer(target);if(approach&&dist(this.player,approach.p)>8){this.path=approach.path;this.customerDestination=uid;this.customerApproach=approach.p;this.customerAnchor={...target};return}}
  this.onCustomerInteract(uid,quick)
 }
 gotoQuickStation(id){
  if(id!=="shelf")return false;const st=STATIONS.find(s=>s.id===id);
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,"orders");return true}
  if(!this.goto(id))return false;
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,"orders");return true}
  this.pickupIntent={id,quick:true};return true
 }
 gotoPickup(id,job){
  const st=STATIONS.find(s=>s.id===id);if(!st||!["brew","refine"].includes(id)||this.getShop().devices[id]!==job||job.end>Date.now())return false;
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,true);return true}
  if(!this.goto(id))return false;
  // Some scene transitions can finish synchronously.
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();if(this.getShop().devices[id]===job)this.onStation(id,true);return true}
  this.pickupIntent={id,job};return true;
 }
 finishPickup(id,intent){if(intent.quick){this.onStation(id,"orders");return}if(this.getShop().devices[id]===intent.job&&intent.job.end<=Date.now())this.onStation(id,true)}
 goto(id){
  const child=CHILD_MAPS[this.childScene()],targetChild=childForStation(id),yard=COURTYARD_STATIONS.find(s=>s.id===id),indoor=STATIONS.find(s=>s.id===id);
  if(!yard&&!indoor&&!targetChild)return false;
  if((id==="forest"||targetChild===CHILD_MAPS.forest)&&(TRAINING_MODE||!storyEnabled()))return false;
  if(Night.stations[id]&&!Night.visible(this.getShop(),id))return false;
  if(targetChild===CHILD_MAPS.forest){const target=forestAreaOf(id),current=this.forestArea||"clearing";if(!Expedition.allowed(this.getShop(),target))return false;if(FOREST_PORTALS[id]&&!Expedition.allowed(this.getShop(),FOREST_PORTALS[id].to))return false;
   if(this.inForest&&target!==current){const portal=forestRoutePortal(current,target);if(!portal||!this.goto(portal))return false;if(this.forestArea!==current)return this.goto(id);this.pendingForestTarget=id;return true}
  }
  if(TRAINING_MODE&&(targetChild&&(!["market","villageExit"].includes(id))||["greenhouse","annex"].includes(id)))return false;
  if(this.inCourtyard){
   if(child&&id===child.entry)return this.goto(TRAINING_MODE&&this.inVillage?"market":child.first);
   if(child&&!this.currentStations().some(s=>s.id===id)){
    const dest=id==="gate"?"return":id;
    this.goto(child.exit);if(!this.childScene())return this.goto(dest);this.pendingAfterGarden=dest;return true;
   }
   if(id==="gate")id="return";
   const st=this.currentStations().find(s=>s.id===id);
   if(!st){
    if(!child&&targetChild){this.goto(targetChild.entry);if(this.childScene())return this.goto(id);if(this.destination===targetChild.entry)this.pendingChildStation=id;return true}
    if(indoor){this.goto("return");if(!this.inCourtyard)return this.goto(id);this.pendingInteriorStation=id;return true}
    return false;
   }
   this.onMove();this.keys.clear();this.cancelRoute();
   if(dist(this.player,st)<64){this.finishExteriorStation(id);return true}
   this.path=[{x:st.x,y:st.y}];this.destination=id;return true;
  }
  if(yard||targetChild){
   if(id==="return"||id==="visitor"&&!this.visitorAvailable)return false;
   this.goto("gate");if(this.inCourtyard)return this.goto(id);this.pendingExteriorStation=id;return true;
  }
  let st=STATIONS.find(s=>s.id===id);if(!st)return false;this.onMove();this.keys.clear();this.cancelRoute();if(dist(this.player,st)<64){this.onStation(st.id);return true}this.path=pathfind(this.player,{x:st.x,y:st.y});this.destination=this.path.length?id:null;if(!this.path.length)this.onNear("Kein Weg frei. Tippe auf den Boden.");return !!this.path.length;
 }
 moveTo(p){this.onMove();this.keys.clear();this.cancelRoute();this.path=this.inCourtyard?[this.exteriorClamp(p)]:pathfind(this.player,p)}
 finishExteriorStation(id){
  if(this.inForest&&FOREST_PORTALS[id]){
   const next=this.pendingForestTarget,after=this.pendingAfterGarden,customer=this.pendingGardenCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   if(!this.changeForestArea(id))return;
   if(next)this.goto(next);
   this.pendingAfterGarden=after;this.pendingGardenCustomer=customer;this.pickupIntent=pickup;this.pendingCustomerQuick=quick;return
  }
  if(id==="forestExit"&&Night.lost(this.getShop())){this.walkInCircle();return}
  if(["gardenExit","villageExit","annexExit","forestExit"].includes(id)){
   const next=this.pendingAfterGarden,customer=this.pendingGardenCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   if(id==="gardenExit")this.exitGarden();else if(id==="villageExit")this.exitVillage();else if(id==="forestExit")this.exitForest();else this.exitAnnex();
   if(next){if(pickup?.id===next){if(pickup.quick)this.gotoQuickStation(next);else this.gotoPickup(next,pickup.job)}else this.goto(next)}else if(customer!==null)this.gotoCustomer(customer,quick);return;
  }
  if(id==="annexBuild"){this.goto("builder");return}
  if(id==="return"){
   const next=this.pendingInteriorStation,customer=this.pendingInteriorCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   this.exitCourtyard();if(next){if(pickup?.id===next){if(pickup.quick)this.gotoQuickStation(next);else this.gotoPickup(next,pickup.job)}else this.goto(next)}else if(customer!==null)this.gotoCustomer(customer,quick);return;
  }
  if(this.nearExterior(id)){const next=this.pendingChildStation;this.onStation(id,false);this.pendingChildStation=null;if(next&&this.childScene())this.goto(next);}
 }
 use(){if(MissionUI.use())return;if(this.inCourtyard){const near=this.near();if(near.d<=98){this.cancelRoute();this.keys.clear();this.finishExteriorStation(near.s.id)}else this.goto(near.s.id);return}const npc=this.nearCustomer();if(npc){this.cancelRoute();this.keys.clear();this.selectCustomer(npc.uid);this.onCustomerInteract(npc.uid,true);return}const near=this.near();if(near.d<=98){this.cancelRoute();this.onStation(near.s.id,true)}else if(this.customerDestination!==null){this.onNear("Du läufst zu "+(this.customerInfo(this.customerDestination)?.name||"deinem Kunden")+" …")}else if(this.destination){this.onNear("Du läufst zu "+(STATIONS.find(x=>x.id===this.destination)?.name||"deinem Ziel")+" …")}else if(this.selectedCustomer!==null){this.gotoCustomer(this.selectedCustomer)}else{this.goto(near.s.id)}}
 contextTarget(){if(this.player.moving||this.path.length||this.destination||this.customerDestination!==null)return null;const customer=this.nearCustomer();if(customer)return {customer};const near=this.near();return near?.d<=98?{station:near.s}:null}
 setCameraMode(overview,zoom=this.cameraZoom){this.cameraOverview=!!overview;this.cameraZoom=zoom>1?1.3:1;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()}
 setCameraZoom(value){const z=value>1?1.3:1;if(z===this.cameraZoom&&!this.cameraOverview&&!this.cameraPeek)return;this.cameraZoom=z;this.cameraOverview=false;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()}
 cameraBounds(w,h){const mobile=document.body.classList.contains("mobile-ui"),head=document.querySelector(".top")?.offsetHeight||88,portrait=w<h;const top=mobile?Math.min(h*.34,head+(portrait?48:8)):76;const bottom=h-(mobile?Math.min(h*.31,portrait?(document.body.classList.contains("guiding")?170:114):102):138);const free=this.freeRect;if(free)return {mobile,left:free.left,right:free.right,top:Math.max(4,free.top),bottom:free.bottom};return {mobile,left:0,right:w,top:Math.max(4,top),bottom:Math.max(top+48,bottom)}}
 camera(){let w=this.viewport.clientWidth,h=this.viewport.clientHeight;if(!w||!h)return;this.freeRect=null;const b=this.cameraBounds(w,h),overview=this.cameraOverview||this.cameraPeek;
  let frame=cameraFrame(w,h,this.player,this.cameraZoom,overview,b.mobile||overview?b.top:0,b.mobile||overview?b.bottom:h);
  // Offene Fenster und Sprechblasen verschieben den Ausschnitt, siehe view.js.
  frame=View.adjust(this,frame,w,h,b);this.viewport.classList.toggle("window-free",!!this.freeRect);
  this.scale=frame.scale;this.camX=frame.x;this.camY=frame.y;
  this.world.style.transform=`translate(${this.camX}px,${this.camY}px) scale(${this.scale})`;
  this.viewport.classList.toggle("camera-overview",overview);$("stations").style.setProperty?.("--label-inverse",String(1/this.scale));
  $("cameraZoom").textContent=Math.round(this.cameraZoom*100)+"%";$("cameraOverview").setAttribute("aria-pressed",String(this.cameraOverview));this.positionStationLabels();
 }
 // Actual station anchors are projected into screen pixels. Off-screen or HUD-
 // covered targets become compact directional buttons (physical walks, not teleport).
 // Weicher Schwenk, wenn ein Fenster auf- oder zugeht. Beim Laufen folgt die Kamera direkt.
 easeCamera(){if(this.path.length||this.keys.size)return;this.world.classList.add("cam-ease");clearTimeout(this.easeTimer);this.easeTimer=setTimeout(()=>this.world.classList.remove("cam-ease"),280)}
 positionStationLabels(){const w=this.viewport.clientWidth,h=this.viewport.clientHeight,sc=this.scale;if(!w||!h||!sc)return;
  const b=this.cameraBounds(w,h),overview=b.mobile&&this.cameraOverview,top=Math.min(h-50,Math.max(b.top+22,overview?this.camY+22:0)),bottom=Math.max(top,Math.min(b.bottom-22,overview?this.camY+WORLD_H*sc-22:h)),rails={left:[],right:[]},visible=[];
  for(const st of this.currentStations()){const el=this.validLabels.get(st.id);if(!el)continue;const x=this.camX+st.lx*sc,y=this.camY+st.ly*sc,edge=!overview&&(x<16||x>w-16||y<top||y>bottom);el.style.visibility="";
   const free=this.freeRect;if(free&&(x<free.left+8||x>free.right-8||y<free.top-4||y>free.bottom+4)){el.dataset.edge="";el.classList.remove("camera-edge");el.style.visibility="hidden";continue}
   const dir=edge?(x<16?"left":x>w-16?"right":y<top?"up":"down"):"";el.dataset.edge=dir;el.classList.toggle("camera-edge",edge);
   if(edge){const neededForest=this.inForest&&(Story.target(this.getShop(),st.id)||FOREST_PORTALS[st.id]||Expedition.required(this.getShop())&&Expedition.primaryNode(this.getShop())===st.id);el.classList.toggle("story-needed-edge",!!neededForest);if(!b.mobile||document.body.classList.contains("mobile-edge-guides")||el.classList.contains("tutorial-target")||neededForest)rails[x<w/2?"left":"right"].push({el,x,y});else el.style.visibility="hidden";continue}
   const normalized=b.mobile,hw=Math.min(w/2-5,(el.offsetWidth||90)*(normalized?1:sc)/2),hh=Math.min(h/2-5,Math.max(normalized?22:0,(el.offsetHeight||44)*(normalized?1:sc)/2));
   visible.push({el,x:clamp(x,hw+4,w-hw-4),y:clamp(y,top,bottom),hw,hh});
  }
  const cap=Math.max(1,Math.floor((bottom-top)/48)+1);for(const side of ["left","right"]){const other=side==="left"?"right":"left";while(rails[side].length>cap&&rails[other].length<cap)rails[other].push(rails[side].pop())}
  const laid=[];const view=this.viewport.getBoundingClientRect?.();
  if(view)for(const id of ["desktopOrder","visitorAlert","earlyGoal","cameraControls","use","nearHint","tutorialBanner","forestJournalButton"]){const el=$(id),r=el?.getBoundingClientRect?.();if(r&&r.width>0&&r.height>0&&el.hidden!==true&&r.bottom>view.top&&r.top<view.bottom){laid.push({x:(r.left+r.right)/2-view.left,y:(r.top+r.bottom)/2-view.top,hw:r.width/2,hh:r.height/2})}}
  const place=(el,x,y)=>{el.style.left=(x-this.camX)/sc+"px";el.style.top=(y-this.camY)/sc+"px"};
  for(const side of ["left","right"])for(const e of packCameraRail(rails[side],top,bottom)){const hw=Math.min(w/3,(e.el.offsetWidth||70)/2),x=side==="left"?hw+5:w-hw-5;let y=e.y;
   const overlap=(yy)=>laid.some(l=>Math.abs(l.x-x)<l.hw+hw+3&&Math.abs(l.y-yy)<l.hh+25);
   if(overlap(y))for(let d=48;d<=h;d+=48){const yy=[y+d,y-d].find(v=>v>=top&&v<=bottom&&!overlap(v));if(yy!==undefined){y=yy;break}}
   place(e.el,x,y);laid.push({x,y,hw,hh:22})}
  for(const e of visible){let y=e.y,x=e.x;const overlaps=(px,py)=>laid.some(l=>Math.abs(l.x-px)<l.hw+e.hw+3&&Math.abs(l.y-py)<l.hh+e.hh+3);if(overlaps(x,y)){const candidates=[];for(let d=48;d<=Math.max(w,h);d+=48)candidates.push([x,y+d],[x,y-d],[x+d,y],[x-d,y]);for(const [xx,yy] of candidates)if(yy>=top&&yy<=bottom&&xx>=e.hw+4&&xx<=w-e.hw-4&&!overlaps(xx,yy)){x=xx;y=yy;break}}place(e.el,x,y);laid.push({...e,x,y})}
  this.stationScreenRects=laid;
 }
 staffLabelAnchor(p,width){
  const sc=this.scale||1,hw=width*sc/2,hh=10*sc,rects=[...(this.stationScreenRects||[]),...(this.staffNameRects||[])];
  const candidates=[[p.x,p.y-128],[p.x,p.y+6],[p.x+width*.62,p.y-95],[p.x-width*.62,p.y-95],[p.x,p.y-155],[p.x+width*.72,p.y+20],[p.x-width*.72,p.y+20],[p.x,p.y+32]];
  const fits=([x,y])=>{const sx=this.camX+x*sc,sy=this.camY+(y+10)*sc;return sx-hw>=3&&sx+hw<=this.viewport.clientWidth-3&&sy-hh>=3&&sy+hh<=this.viewport.clientHeight-3&&!rects.some(r=>Math.abs(sx-r.x)<hw+r.hw+3&&Math.abs(sy-r.y)<hh+r.hh+3)};
  const pos=candidates.find(fits)||candidates[1];(this.staffNameRects??=[]).push({x:this.camX+pos[0]*sc,y:this.camY+(pos[1]+10)*sc,hw,hh});return pos
 }
 vector(){const has=(...ks)=>ks.some(k=>this.keys.has(k));return {x:(has("d","arrowright")?1:0)-(has("a","arrowleft")?1:0),y:(has("s","arrowdown")?1:0)-(has("w","arrowup")?1:0)}}
 loop(t){if(saveConflict){this.now=t;requestAnimationFrame(next=>this.loop(next));return}let dt=clamp((t-this.now)/1000,0,.4);this.now=t;if(this.inCourtyard){this.loopExterior(t,dt);return}let p=this.player,v=this.vector(),moving=false,spd=360;if(!(v.x||v.y)&&this.path.length){Ways.shortcut(this,t);spd=Ways.pace(this)}if(v.x||v.y){const l=Math.hypot(v.x,v.y);let dx=v.x/l*spd*dt,dy=v.y/l*spd*dt;let parts=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));for(let j=0;j<parts;j++){if(validPoint(p.x+dx/parts,p.y))p.x+=dx/parts;if(validPoint(p.x,p.y+dy/parts))p.y+=dy/parts;}moving=true;p.dir=Math.abs(v.x)>Math.abs(v.y)?v.x<0?"west":"east":v.y<0?"north":"south"}else if(this.path.length){let q=this.path[0],d=dist(p,q);if(d<Math.max(3,spd*dt)){p.x=q.x;p.y=q.y;this.path.shift()}else{let dx=(q.x-p.x)/d*spd*dt,dy=(q.y-p.y)/d*spd*dt;p.x+=dx;p.y+=dy;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}moving=true;if(!this.path.length){if(this.customerDestination!==null){this.finishCustomerRoute()}else if(this.destination){let id=this.destination,intent=this.pickupIntent;this.destination=null;this.pickupIntent=null;if(intent?.id===id)this.finishPickup(id,intent);else this.onStation(id)}}}if(this.inCourtyard){this.drawCourtyard(t,dt);requestAnimationFrame(next=>this.loop(next));return}p.moving=moving;
  if(moving){this.onPosition({x:p.x,y:p.y});this.camera()}
  const near=this.near(),npc=this.nearCustomer();const n=near.d<=98?near.s.id:"";let h=this.customerDestination!==null?"Auf dem Weg: "+(this.customerInfo(this.customerDestination)?.name||"Kunde"):this.destination?"Auf dem Weg: "+(STATIONS.find(s=>s.id===this.destination)?.name||"Station"):npc?"E / Interagieren · "+npc.customer.name:n?"E / Interagieren · "+near.s.name:"Tippe auf einen Kunden, eine Station oder auf den Boden.";
  if(h!==this.lastNear){this.lastNear=h;this.onNear(h);window.alchemistUpdateContext?.();for(let st of STATIONS){this.validLabels.get(st.id)?.classList.toggle("near",st.id===n);document.querySelector(`[data-go="${st.id}"]`)?.classList.toggle("active",st.id===n)}}
  this.draw(t,dt);requestAnimationFrame(next=>this.loop(next));
 }
 setStationState(id,state,label){let el=this.validLabels.get(id);if(!el)return;el.classList.toggle("busy",state==="busy");el.classList.toggle("ready",state==="ready");el.classList.toggle("active",state==="active");if(label&&el.lastElementChild.textContent!==label){el.lastElementChild.textContent=label;this.positionStationLabels()}}
 loopExterior(t,dt){
  let p=this.player,v=this.vector(),moving=false,spd=360;
  if(v.x||v.y){const l=Math.hypot(v.x,v.y),dx=v.x/l*spd*dt,dy=v.y/l*spd*dt;const q=this.exteriorClamp({x:p.x+dx,y:p.y+dy});moving=dist(p,q)>0;p.x=q.x;p.y=q.y;p.dir=Math.abs(v.x)>Math.abs(v.y)?v.x<0?"west":"east":v.y<0?"north":"south"}
  else if(this.path.length){
   Ways.shortcut(this,t);spd=Ways.pace(this);const q=this.path[0],d=dist(p,q);
   if(d<=Math.max(3,spd*dt)){p.x=q.x;p.y=q.y;this.path.shift()}else{let dx=(q.x-p.x)/d*spd*dt,dy=(q.y-p.y)/d*spd*dt;p.x+=dx;p.y+=dy;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}
   moving=true;
   if(!this.path.length&&this.destination){const destination=this.destination;this.destination=null;this.finishExteriorStation(destination)}
  }
  if(!this.inCourtyard){this.draw(t,dt);requestAnimationFrame(next=>this.loop(next));return}
  p.moving=moving;if(moving)this.camera();
  if(moving&&t-(this.lastStep||0)>340){this.lastStep=t;window.alchemistPlayEffect?.("step")}
  const near=this.near(),active=near.d<=98?near.s.id:"";const h=this.destination?"Auf dem Weg: "+(this.currentStations().find(s=>s.id===this.destination)?.name||"Station"):active?"E / Interagieren · "+(active==="visitor"?this.visitorLabel:near.s.name):this.inGarden?"Tippe auf ein Beet oder den Eingang.":this.inVillage?"Besuche Nahla, Bran oder das Schwarze Brett.":this.inAnnex?"Lagere Waren am Vorratsregal ein.":"Tippe auf eine Station oder den Eingang.";
  if(h!==this.lastNear){this.lastNear=h;this.onNear(h);window.alchemistUpdateContext?.();for(let st of this.currentStations()){this.validLabels.get(st.id)?.classList.toggle("near",st.id===active);document.querySelector(`[data-go="${st.id}"]`)?.classList.toggle("active",st.id===active)}}
  this.drawCourtyard(t,dt);requestAnimationFrame(next=>this.loop(next));
 }
 walkNpc(p,target,dt){if(!p.goal||dist(p.goal,target)>3){p.goal={...target};p.path=pathfind(p,target)}if(!p.path?.length){p.moving=false;return}let q=p.path[0],d=dist(p,q),step=220*dt;if(d<=Math.max(1,step)){p.x=q.x;p.y=q.y;p.path.shift()}else{let dx=(q.x-p.x)/d,dy=(q.y-p.y)/d;p.x+=dx*step;p.y+=dy*step;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}p.moving=!!p.path.length;if(!p.moving)p.dir="south"}
}
