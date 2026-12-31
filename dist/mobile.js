"use strict";
// A small responsive shell over the same world and game state. No second save or
// duplicated inventory: the desktop HUD is reused as the touch overview.
(function mobileShell(){
 if(typeof window.matchMedia!=="function"||typeof document.body?.insertAdjacentHTML!=="function")return;
 const hud=document.querySelector(".hud"),panel=document.getElementById("drawer");
 if(!hud||!panel)return;
 const match=window.matchMedia("(max-width: 760px), (max-width: 1000px) and (max-height: 540px) and (orientation: landscape), (pointer: coarse) and (hover: none) and (max-width: 1000px)");
 const body=document.body;
 const practice=typeof TRAINING_MODE!=="undefined"&&TRAINING_MODE;
 body.insertAdjacentHTML("beforeend",`<button id="mobileDimmer" class="mobile-only" type="button" aria-label="Fenster schließen" tabindex="-1" hidden></button>
 <nav id="mobileNav" class="mobile-only mobile-nav" aria-label="Spielbereiche" hidden>
  <button type="button" data-mobile-page="shop" aria-current="page"><i aria-hidden="true">⌂</i><span>Laden</span></button>
  <button type="button" data-mobile-page="orders"><i aria-hidden="true">▤</i><span>Aufträge</span></button>
  <button type="button" data-mobile-page="bag" data-ui="bag"><i aria-hidden="true">▧</i><span>Rucksack</span></button>
  <button type="button" data-mobile-page="codex" data-ui="codex"><i aria-hidden="true">❏</i><span>Kodex</span></button>
  <button type="button" data-mobile-page="places"><i aria-hidden="true">◫</i><span>Karte</span></button>
 </nav>
 <section id="mobilePlaces" class="mobile-only places-sheet" aria-label="Karte und Stationen" hidden><div class="places-head"><div><span class="eyebrow">KARTE</span><h2 id="mobilePlaceTitle">Dein Laden</h2></div><button id="mobilePlacesClose" type="button" class="icon-button" aria-label="Karte schließen">×</button></div><div class="places-scroll"><h3>Stationen hier</h3><div id="mobileStationMount"></div><h3>Andere Orte</h3><div class="places-routes"><button class="flat" data-ui="go:return">⌂ Laden</button><button class="flat" data-ui="go:greenhouse">🌱 Gewächshaus</button><button class="flat" data-ui="go:village">⌂ Dorf</button><button class="flat" data-ui="go:annex">▣ Lagerhaus</button><button class="flat" data-ui="go:forest" data-story-forest hidden>❧ Wald</button><button class="flat" data-ui="staff">♟ Personal</button><button class="flat remote-research" data-ui="go:research">⚙ Ausbau im Laden</button></div></div></section>`);
 hud.insertAdjacentHTML("afterbegin",`<div id="mobileOverviewHead" class="mobile-only mobile-overview-head">
  <div><span class="eyebrow">ALCHEMIST</span><h2>Ladenübersicht</h2></div><div class="sheet-actions"><button id="mobileOverviewSize" class="icon-button sheet-size" type="button" aria-expanded="false" aria-label="Ladenübersicht vergrößern" title="Ladenübersicht vergrößern">▴</button><button id="mobileOverviewClose" type="button" class="icon-button" aria-label="Ladenübersicht schließen">×</button></div>
 </div><div id="mobileOverviewTabs" class="mobile-only mobile-overview-tabs" aria-label="Ladenübersicht filtern">
  <button type="button" data-mobile-group="orders" aria-pressed="true">Aufträge</button><button type="button" data-mobile-group="operations" aria-pressed="false">Betrieb</button>
 </div><div id="mobileOverviewActions" class="mobile-only mobile-overview-actions">
  <button class="btn secondary visitor-shortcut" type="button" data-ui="go:visitor" data-visitor-shortcut hidden><b aria-hidden="true">♟</b><span>Zum Besucher</span></button><button class="btn secondary" type="button" data-ui="contracts"><b aria-hidden="true">▤</b><span>Fernaufträge</span></button><button class="btn secondary" type="button" data-ui="letters"><b aria-hidden="true">✉</b><span>Briefe & Rezepte</span></button><button class="btn secondary" type="button" data-ui="staff"><b aria-hidden="true">♟</b><span>Personal</span></button><span class="mobile-travel-label" aria-hidden="true">Hingehen</span><button class="btn secondary" type="button" data-ui="go:greenhouse"><b aria-hidden="true">🌱</b><span>Gewächshaus</span></button><button class="btn secondary" type="button" data-ui="go:village"><b aria-hidden="true">⌂</b><span>Dorf</span></button><button class="btn secondary" type="button" data-ui="go:annex"><b aria-hidden="true">▣</b><span>Lagerhaus</span></button>
 </div>`);
 const nav=document.getElementById("mobileNav"),dimmer=document.getElementById("mobileDimmer");
 const navButtons=[...nav.querySelectorAll("[data-mobile-page]")];
 const tabButtons=[...hud.querySelectorAll("[data-mobile-group]")];
 let overview=false,places=false,enabled=false,layerKey=null,expanded=false;
 const top=document.querySelector(".top"),viewport=document.getElementById("viewport"),placesPanel=document.getElementById("mobilePlaces");
 top.insertAdjacentHTML("beforeend",`<button id="mobileMenuToggle" class="mobile-only icon-button" type="button" aria-label="Spielmenü öffnen" aria-expanded="false">☰</button><div id="mobileInfo" class="mobile-only"></div><div id="mobileMenu" class="mobile-only hud-popover" hidden><a class="flat" href="index.html?menu=1">Hauptmenü / Spielstände</a><button type="button" class="flat" id="mobileSounds">♫ Klangeinstellungen</button><button type="button" class="flat" id="mobileHelp">Spielhilfe</button><button type="button" class="flat" data-ui="staff">♟ Personal</button><details id="mobileViewSettings"><summary>Ansicht &amp; Steuerung</summary><div class="mobile-view-options"><div class="view-label">Kamera</div><div class="view-choices" role="group" aria-label="Kameraansicht"><button type="button" data-camera-mode="overview" aria-pressed="false">Ganzer Raum</button><button type="button" data-camera-mode="follow" aria-pressed="true">Figur folgen</button></div><div class="view-label">Zoom · Figur folgen</div><div class="view-choices" role="group" aria-label="Kamerazoom"><button type="button" data-camera-zoom="1" aria-pressed="true">100 %</button><button type="button" data-camera-zoom="1.3" aria-pressed="false">130 %</button></div><button type="button" class="flat" id="mobileStickToggle" aria-pressed="false">Steuerstick im Hochformat</button><button type="button" class="flat" id="mobileEdgeToggle" aria-pressed="false">Randhinweise in Nahansicht</button><button type="button" class="flat" id="mobileCelebrationToggle" aria-pressed="false">Große Erfolgskarten</button></div></details></div>`);
 const info=document.getElementById("mobileInfo"),menu=document.getElementById("mobileMenu"),menuToggle=document.getElementById("mobileMenuToggle"),brand=top.querySelector(".brand"),currency=top.querySelector(".currency"),testButton=document.getElementById("testModeButton");
 function closeMenu(){menu.hidden=true;menuToggle.setAttribute("aria-expanded","false")}
 menuToggle.addEventListener("click",()=>{const open=menu.hidden;closeNotices();menu.hidden=!open;menuToggle.setAttribute("aria-expanded",String(open))});
 document.getElementById("mobileSounds").onclick=()=>{closeMenu();document.getElementById("audioSettings").click()};
 document.getElementById("mobileHelp").onclick=()=>{closeMenu();help()};
 menu.addEventListener("click",e=>{if(e.target.closest?.("[data-ui]"))closeMenu()});
 document.addEventListener("pointerdown",e=>{if(!menu.hidden&&!menu.contains(e.target)&&!menuToggle.contains(e.target))closeMenu()});
 const viewSettings=document.getElementById("mobileViewSettings"),modeButtons=[...viewSettings.querySelectorAll("[data-camera-mode]")],zoomButtons=[...viewSettings.querySelectorAll("[data-camera-zoom]")];
 const CAMERA_PREF="alchemist-mobile-camera-v1";let cameraPref={overview:false,zoom:1,celebrations:false,edges:false};
 try{const saved=JSON.parse(localStorage.getItem(CAMERA_PREF)||"{}");cameraPref={overview:saved.overview===true,zoom:saved.zoom===1.3?1.3:1,celebrations:saved.celebrations===true,edges:saved.edges===true}}catch{}
 function saveCameraPref(){try{localStorage.setItem(CAMERA_PREF,JSON.stringify(cameraPref))}catch{}}
 function syncCameraOptions(apply=true){
  for(const b of modeButtons)b.setAttribute("aria-pressed",String((b.dataset.cameraMode==="overview")===cameraPref.overview));
  for(const b of zoomButtons){b.setAttribute("aria-pressed",String(Number(b.dataset.cameraZoom)===cameraPref.zoom));b.disabled=cameraPref.overview}
  body.classList.toggle("mobile-large-celebrations",cameraPref.celebrations);
  body.classList.toggle("mobile-edge-guides",cameraPref.edges);
  const edge=document.getElementById("mobileEdgeToggle");edge.setAttribute("aria-pressed",String(cameraPref.edges));edge.textContent=(cameraPref.edges?"✓ ":"")+"Randhinweise in Nahansicht";
  const c=document.getElementById("mobileCelebrationToggle");c.setAttribute("aria-pressed",String(cameraPref.celebrations));c.textContent=(cameraPref.celebrations?"✓ ":"")+"Große Erfolgskarten";
  if(apply&&enabled)world.setCameraMode(cameraPref.overview,cameraPref.zoom);
 }
 for(const b of modeButtons)b.onclick=()=>{cameraPref.overview=b.dataset.cameraMode==="overview";saveCameraPref();syncCameraOptions();closeMenu()};
 for(const b of zoomButtons)b.onclick=()=>{cameraPref.zoom=Number(b.dataset.cameraZoom);saveCameraPref();syncCameraOptions();closeMenu()};
 document.getElementById("mobileCelebrationToggle").onclick=()=>{cameraPref.celebrations=!cameraPref.celebrations;saveCameraPref();syncCameraOptions(false)};
 document.getElementById("mobileEdgeToggle").onclick=()=>{cameraPref.edges=!cameraPref.edges;saveCameraPref();syncCameraOptions(false);world.camera()};
 syncCameraOptions(false);
 const stickToggle=document.getElementById("mobileStickToggle");let stickOn=false;try{stickOn=localStorage.getItem("alchemist-touch-stick-v1")==="1"}catch{}
 function syncStick(){body.classList.toggle("mobile-stick-on",stickOn);stickToggle.setAttribute("aria-pressed",String(stickOn));stickToggle.textContent=(stickOn?"✓ ":"")+"Steuerstick im Hochformat"}
 stickToggle.onclick=()=>{stickOn=!stickOn;try{localStorage.setItem("alchemist-touch-stick-v1",stickOn?"1":"0")}catch{}syncStick();closeMenu()};syncStick();
 const stick=document.getElementById("mobileStick"),knob=stick?.querySelector(".stick-knob");let stickId=null,stickKeys=new Set();
 function stickMove(e){if(stickId!==e.pointerId||!world)return;const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,lim=r.width*.25,len=Math.hypot(dx,dy),scale=len>lim?lim/len:1;knob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;for(const k of stickKeys)world.keys.delete(k);stickKeys.clear();if(len>8){if(dx< -8)stickKeys.add("arrowleft");if(dx>8)stickKeys.add("arrowright");if(dy< -8)stickKeys.add("arrowup");if(dy>8)stickKeys.add("arrowdown")}for(const k of stickKeys)world.keys.add(k)}
 function releaseStick(){if(world)for(const k of stickKeys)world.keys.delete(k);stickKeys.clear();stickId=null;if(knob)knob.style.transform=""}
 if(stick){stick.addEventListener("pointerdown",e=>{if(!enabled||stickId!==null)return;e.preventDefault();world.onMove();world.cancelRoute();stickId=e.pointerId;stick.setPointerCapture?.(e.pointerId);stickMove(e)});stick.addEventListener("pointermove",stickMove);for(const type of ["pointerup","pointercancel","lostpointercapture"])stick.addEventListener(type,releaseStick);window.addEventListener("blur",releaseStick)}
 const noticeToggle=document.getElementById("mobileNoticeToggle"),noticePanel=document.getElementById("mobileNoticePanel");
 const noticeText=document.getElementById("mobileNoticeText"),noticeCount=document.getElementById("mobileNoticeCount"),noticeList=document.getElementById("mobileNoticeList");
 const notices=[...noticeHistory];let unread=notices.length;if(unread){noticeCount.textContent=String(unread);noticeCount.hidden=false}
 function closeNotices(){noticePanel.hidden=true;noticeToggle.setAttribute("aria-expanded","false")}
 function markRead(){unread=0;noticeCount.hidden=true}
 function renderNotices(){
  noticeList.replaceChildren();
  for(const text of notices.length?notices:["Keine neuen Meldungen."]){const li=document.createElement("li");li.textContent=text;noticeList.append(li)}
 }
 // Keep the latest feedback legible at the top, then return to the quiet bell.
 // Messages are session-only; no game state or storage is changed.
 window.alchemistNotice=(value)=>{
  const text=String(value);notices.unshift(text);if(notices.length>40)notices.pop();
  if(noticePanel.hidden){unread++;noticeCount.textContent=unread>99?"99+":String(unread);noticeCount.hidden=false}else renderNotices();

 };
 window.alchemistShowNotice=(text,reward=false)=>{noticeText.textContent=text||"Meldungen";noticeText.title=text||"Letzte Meldungen öffnen";noticeText.dataset.reward=String(reward);measureTop()};
 noticeToggle.addEventListener("click",()=>{closeMenu();if(!noticePanel.hidden){closeNotices();return}noticePanel.hidden=false;noticeToggle.setAttribute("aria-expanded","true");markRead();renderNotices()});
 document.getElementById("mobileNoticeClose").addEventListener("click",closeNotices);
 document.addEventListener("pointerdown",e=>{if(!noticePanel.hidden&&!noticePanel.contains(e.target)&&!noticeToggle.contains(e.target))closeNotices()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!noticePanel.hidden){closeNotices();noticeToggle.focus()}});
 const coachToggle=document.getElementById("mobileCoachToggle"),coachTitle=document.getElementById("coachTitle");
 let coachExpanded=false;
 function setCoach(open){coachExpanded=open;body.classList.toggle("mobile-coach-expanded",open);coachToggle.setAttribute("aria-expanded",String(open));coachToggle.setAttribute("aria-label",open?"Tutorialhinweis einklappen":"Tutorialhinweis vollständig lesen");coachToggle.title=coachToggle.getAttribute("aria-label")}
 coachToggle.addEventListener("click",()=>setCoach(!coachExpanded));
 let previousCoach=coachTitle.textContent;
 const sizeButtons=[document.getElementById("mobileDrawerSize"),document.getElementById("mobileOverviewSize")];
 function setSize(open){expanded=open;body.classList.toggle("mobile-sheet-expanded",open);for(const b of sizeButtons){const label=open?"Fenster verkleinern":"Fenster vergrößern";b.textContent=open?"▾":"▴";b.setAttribute("aria-expanded",String(open));b.setAttribute("aria-label",label);b.title=label}}
 for(const b of sizeButtons)b.addEventListener("click",()=>setSize(!expanded));
 const mapTop=viewport.querySelector(".map-top"),nearHint=document.getElementById("nearHint"),cameraControls=document.getElementById("cameraControls");
 // All screen overlays stay inside the world viewport in both layouts.
 function placeStatus(){viewport.insertBefore(mapTop,cameraControls);viewport.insertBefore(nearHint,cameraControls)}
 function measureTop(){body.style.setProperty("--mobile-top-height",top.offsetHeight+"px")}
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(measureTop).observe(top);
 viewport.addEventListener("pointerdown",()=>{if(overview)hideOverview();if(places)hidePlaces();closeMenu()});

 const currentDrawer=()=>typeof drawer==="undefined"?null:drawer;
 const footer=document.getElementById("drawerFooter"),primary=document.getElementById("drawerPrimary"),repeat=document.getElementById("drawerRepeat"),content=document.getElementById("drawerBody");
 let source=null,repeatSource=null;
 const exact=(value)=>content.querySelector('button[data-ui="'+value+'"]');
 const starts=(value)=>[...content.querySelectorAll('button[data-ui^="'+value+'"]')];
 const enabledFirst=list=>list.find(b=>!b.disabled)||list[0]||null;
 // Keep the action tied to the exact original button and its current state.
 // Do not guess a purchase, recipe, sale-all or day plan when several choices exist.
 function choosePrimary(id){
  const one=list=>list.length===1?list[0]:null;
  if(id==="brew")return exact("collect:brew")||content.querySelector(".story-brew button[data-ui=\"go:market\"]")||one(starts("storybrew:"))||exact("start");
  if(id==="story"||id==="forestKeeper")return enabledFirst([...starts("storydeliver:"),...starts("storyaccept:")])||content.querySelector("button[data-story-primary]");
  if(id?.startsWith("forest"))return one(starts("storygather:"))||content.querySelector("button[data-story-primary]");
  if(id==="herbs")return exact("harvest");
  if(id==="shelf"){const a=exact("stockorders"),b=exact("stockall");return a&&!a.disabled?a:b||a}
  if(id==="refine")return exact("collect:refine")||exact("go:research")||enabledFirst(starts("refine:").filter(b=>!b.disabled));
  if(id==="counter"||id==="customer")return enabledFirst(starts("serve:").filter(b=>!b.disabled))||(id==="customer"?one(starts("serve:")):null);
  if(id==="guild")return one(starts("sell:"));
  if(id==="research")return content.querySelector('[data-research-state="ready"] button[data-ui]')||(guidedPractice()?exact("buy:satchel"):null);
  if(id==="visitor")return one(starts("claimvisitor:"));
  if(id==="mailbox")return one(starts("ship:").filter(b=>!b.disabled));
  if(id==="contracts")return content.querySelector('[data-ui="go:mailbox"]');
  if(id==="daybook")return exact("endday");
  if(id==="greenhouse")return exact("gardenbuild");
  if(id==="builder")return exact("buildannex");
  if(id?.startsWith("plot"))return enabledFirst([...starts("gardenharvest:"),...starts("gardenwater:")])||exact("gardenextend");
  return null;
 }
 function syncDrawerPrimary(){
  const id=currentDrawer(),next=(enabled||id==="brew")&&!panel.hidden&&!overview?choosePrimary(id):null;
  if(source!==next){source?.classList.remove("mobile-primary-source");source=next}
  const nextRepeat=id==="brew"&&!panel.hidden&&!overview?exact("repeatbrew"):null;
  if(repeatSource!==nextRepeat){repeatSource?.classList.remove("mobile-primary-source");repeatSource=nextRepeat}
  repeat.hidden=!repeatSource;repeat.disabled=!!repeatSource?.disabled;repeatSource?.classList.add("mobile-primary-source");
  if(!source){footer.hidden=true;return}
  // Only hide duplicated source controls if their meaning is unambiguous in
  // the footer. Multi-choice cards keep their own buttons and context.
  const context=source.closest(".rowcard,.refine-card,.delivery-card,.selected-order");
  const heading=context?.querySelector(".grow strong,h3")?.textContent?.trim();
  const unique=["brew","herbs","shelf","visitor","daybook","greenhouse","builder","customer"].includes(id)||id?.startsWith("plot")||source.hasAttribute("data-story-primary");
  if(unique)source.classList.add("mobile-primary-source");else source.classList.remove("mobile-primary-source");
  const name=source.textContent.trim(),label=heading&&!unique?heading+" · "+name:name;
  if(primary.textContent!==label)primary.textContent=label;
  primary.disabled=source.disabled;
  primary.classList.toggle("guide-focus",source.classList.contains("guide-focus"));
  footer.hidden=false;
 }
 primary.addEventListener("click",()=>{const current=source;if(!current||!current.isConnected||current.disabled||panel.hidden||!current.dataset.ui)return;processAction(current.dataset.ui)});
 repeat.addEventListener("click",()=>{if(repeatSource?.isConnected&&!repeatSource.disabled&&!panel.hidden)processAction("repeatbrew")});
 window.alchemistSyncDrawerPrimary=syncDrawerPrimary;

 function setPage(name){for(const b of navButtons){if(b.dataset.mobilePage===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}}
 function setGroup(group){hud.dataset.mobileGroup=group;for(const b of tabButtons)b.setAttribute("aria-pressed",String(b.dataset.mobileGroup===group));if(overview)hud.scrollTop=0}
 function syncLayer(){
  const open=enabled&&(overview||places||!panel.hidden);
  const next=enabled?(places?"places":overview?"overview":!panel.hidden?currentDrawer()||"drawer":null):null;
  if(next!==layerKey){layerKey=next;setSize(false);if(next==="overview")hud.scrollTop=0;else if(next&&typeof resetDrawerScroll==="function")resetDrawerScroll()}
  dimmer.hidden=true;body.classList.toggle("mobile-layer-open",open);syncDrawerPrimary();
  if(places){setPage("places");return;}if(overview){setPage("orders");return;}
  const id=panel.hidden?null:currentDrawer();setPage(id==="bag"?"bag":id==="codex"?"codex":id==="daybook"||id==="evening"?"shop":["contracts","story","forestKeeper","forestJournal","letters","mailbox","visitor","customer","staff","greenhouse","market","villageBoard","builder","annex","reserve"].includes(id)?"orders":"shop");
 }
 function hideOverview(){overview=false;body.classList.remove("mobile-overview-open");syncLayer();}
 function hidePlaces(){places=false;placesPanel.hidden=true;syncLayer()}
 function closeLayer(){if(places)hidePlaces();if(overview)hideOverview();if(!panel.hidden&&typeof closeDrawer==="function")closeDrawer();syncLayer()}
 function showPlaces(){if(!enabled||practice)return;closeLayer();closeMenu();places=true;placesPanel.hidden=false;document.getElementById("mobilePlaceTitle").textContent=document.getElementById("gameTitle").textContent;placesPanel.querySelector(".places-scroll").scrollTop=0;syncLayer()}
 document.getElementById("mobilePlacesClose").onclick=hidePlaces;
 
 placesPanel.addEventListener("click",e=>{if(e.target.closest?.("[data-go],[data-ui]"))hidePlaces()});
 document.getElementById("desktopOrder").addEventListener("click",()=>{if(enabled)showOverview()});
 function showOverview(){if(!enabled||practice)return;if(places)hidePlaces();closeMenu();if(!panel.hidden&&typeof closeDrawer==="function")closeDrawer();overview=true;body.classList.add("mobile-overview-open");setGroup("orders");syncLayer();}
 function configure(){
  enabled=match.matches;body.classList.toggle("mobile-ui",enabled);nav.hidden=!enabled||practice;
  if(enabled){document.getElementById("mobileOverviewTabs").after(document.getElementById("nextGoal"));syncCameraOptions();info.append(brand,testButton);const day=document.getElementById("dayControls");info.insertBefore(day,testButton);document.getElementById("mobileStationMount").append(document.getElementById("quickStations"))}
  else{document.getElementById("task").before(document.getElementById("nextGoal"));document.getElementById("use").hidden=false;body.classList.remove("mobile-has-context");overview=false;places=false;placesPanel.hidden=true;body.classList.remove("mobile-overview-open");currency.before(brand);currency.after(testButton);closeMenu();releaseStick()}
  placeStatus();measureTop();if(!enabled)closeNotices();syncLayer();window.alchemistUpdateContext?.();
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>{if(typeof world!=="undefined"&&world?.camera)world.camera()});
 }
 for(const b of navButtons)b.addEventListener("click",()=>{
  const page=b.dataset.mobilePage;
  if(page==="orders"){showOverview();return;}if(page==="places"){if(places)hidePlaces();else showPlaces();return;}
  if(places)hidePlaces();hideOverview();
  if(page==="shop"){closeLayer();returnToShop();return;}
  // bag / codex / daybook use the existing global data-ui handler.
  setPage(page);
 });
 for(const b of tabButtons)b.addEventListener("click",()=>setGroup(b.dataset.mobileGroup));
 document.getElementById("mobileOverviewClose").addEventListener("click",hideOverview);dimmer.addEventListener("click",closeLayer);
 hud.addEventListener("click",event=>{
  // A real order/contract click should take the user back to their character or
  // the existing game drawer, rather than leave a second modal in the way.
  const button=event.target.closest?.("[data-ui]");if(overview&&button&&!button.disabled)hideOverview();
 });
 if(typeof MutationObserver!=="undefined"){
  const ob=new MutationObserver(()=>{if(!panel.hidden&&places)hidePlaces();if(!panel.hidden&&overview)hideOverview();else syncLayer()});
  ob.observe(panel,{attributes:true,attributeFilter:["hidden"]});
  const title=document.getElementById("drawerTitle");if(title)ob.observe(title,{childList:true,characterData:true,subtree:true});
  new MutationObserver(()=>{if(previousCoach!==coachTitle.textContent){previousCoach=coachTitle.textContent;setCoach(false)}}).observe(coachTitle,{childList:true,characterData:true,subtree:true});
 }
 if(match.addEventListener)match.addEventListener("change",configure);else match.addListener?.(configure);
 // A deliberate swipe on the sheet header closes it; scrollable contents never
 // trigger dismissal. Upward swipe expands the sheet. No synthetic purchases.
 function swipeHeader(head,close,expand){let y=null,pid=null;head.addEventListener("pointerdown",e=>{if(!enabled||e.target.closest?.("button,a,input"))return;y=e.clientY;pid=e.pointerId;head.setPointerCapture?.(pid)});head.addEventListener("pointerup",e=>{if(pid!==e.pointerId)return;const dy=e.clientY-y;y=null;pid=null;if(dy>55)close();else if(dy< -55)expand?.()});head.addEventListener("pointercancel",()=>{y=null;pid=null})}
 swipeHeader(panel.querySelector(".drawer-head"),closeLayer,()=>setSize(true));swipeHeader(document.getElementById("mobileOverviewHead"),hideOverview,()=>setSize(true));swipeHeader(placesPanel.querySelector(".places-head"),hidePlaces);
 document.addEventListener("keydown",e=>{if(enabled&&e.key==="Escape"){closeMenu();if(places)hidePlaces();if(overview)hideOverview()}});
 const orderNav=nav.querySelector('[data-mobile-page="orders"]');
 window.alchemistUpdateContext=()=>{if(!enabled||!world)return;const btn=document.getElementById("use"),target=world.contextTarget(),customer=target?.customer,p=target?.station;let label="";
  if(customer)label=arrived(customer.uid)&&shop.stock[customer.customer.item]>=customer.customer.qty&&!shop.evening?"Kunden bedienen":"Mit "+customer.customer.name+" sprechen";
  else if(p){const id=p.id,d=shop.devices[id];if(d&&Date.now()>=d.end)label="Elixier abholen";else if(id==="herbs")label=canGather()?"Mondmoos sammeln":"Rohstofflager öffnen";else if(id==="brew")label="Kessel bedienen";else if(id==="shelf")label="Auslage bedienen";else if(id==="counter")label="Theke bedienen";else label=p.name+" öffnen";if(FOREST_PORTALS[id]||["gate","return","village","gardenExit","villageExit","annexExit","forestExit","forest","greenhouse","annex"].includes(id))label=p.name}
  btn.hidden=!label;body.classList.toggle("mobile-has-context",!!label);if(label&&btn.textContent!==label)btn.textContent=label;
  const urgent=shop.queue.some(patienceWarning),visitor=!!currentVisitor()&&!introActive();orderNav.classList.toggle("urgent",urgent);orderNav.classList.toggle("visitor-waiting",visitor);orderNav.setAttribute("aria-label",urgent?"Aufträge · Kunde wird ungeduldig":visitor?"Aufträge · Besucher wartet im Hof":"Aufträge");
 };

 setGroup("orders");configure();if(currentNotice)window.alchemistShowNotice(currentNotice.text,currentNotice.reward);
})();
