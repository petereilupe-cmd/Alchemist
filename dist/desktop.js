"use strict";
// World-first shell. It only repositions existing controls and opens the same
// game actions. No new inventory or transaction implementation is introduced.
(function desktopShell(){
 if(typeof window.matchMedia!=="function"||typeof document.body?.insertAdjacentHTML!=="function")return;
 const $=id=>document.getElementById(id);
 const body=document.body,top=document.querySelector(".top"),gamebar=document.querySelector(".gamebar"),currency=document.querySelector(".currency"),controls=document.querySelector(".controls"),hud=$("desktopOverview"),panel=$("drawer"),day=$("dayControls"),quick=$("quickStations");
 const media=window.matchMedia("(max-width: 760px), (max-width: 1000px) and (max-height: 540px) and (orientation: landscape), (pointer: coarse) and (hover: none) and (max-width: 1000px)");
 const menu=$("gameMenuPanel"),travel=$("desktopTravel"),overviewToggle=$("desktopOverviewToggle"),travelToggle=$("desktopTravelToggle"),menuToggle=$("gameMenuToggle");
 let desktop=false;
 const set=(toggle,value)=>toggle.setAttribute("aria-expanded",String(value));
 function closeMenu(){menu.hidden=true;set(menuToggle,false)}
 function closeTravel(){travel.hidden=true;set(travelToggle,false)}
 function closeOverview(){body.classList.remove("desktop-overview-open");set(overviewToggle,false)}
 function closeLayers(){closeMenu();closeTravel();closeOverview()}
 window.alchemistCloseDesktopLayers=closeLayers;
 function showOverview(){if(!desktop)return;const was=body.classList.contains("desktop-overview-open");closeLayers();if(was)return;if(!panel.hidden)closeDrawer();body.classList.add("desktop-overview-open");set(overviewToggle,true);hud.scrollTop=0}
 function showTravel(){if(!desktop)return;const was=!travel.hidden;closeLayers();if(was)return;if(!panel.hidden)closeDrawer();travel.hidden=false;set(travelToggle,true);const ret=travel.querySelector('[data-ui="go:return"]');if(ret)ret.hidden=!world?.inCourtyard}
 function showMenu(){if(!desktop)return;const was=!menu.hidden;closeLayers();if(was)return;menu.hidden=false;set(menuToggle,true);$("desktopSlotLabel").textContent=(TEST_MODE?"Separater Testmodus":PRACTICE_MODE?"Separater Übungsladen":"Spielstand "+SAVE_SLOT)+" · "+($("saveText").textContent||"Lokal gespeichert")}
 function configure(){
  desktop=!media.matches;closeLayers();
  if(desktop){currency.after(day);$("desktopStationMount").append(quick);$("use").textContent="✦ Interagieren"}
  else{$("mobileInfo").insertBefore(day,$("testModeButton"));$("mobileStationMount").append(quick)}
  if(typeof requestAnimationFrame==="function")requestAnimationFrame(()=>world?.camera());
 }
 async function fullscreen(){if(document.fullscreenElement){try{await document.exitFullscreen()}catch{}return}if(!document.documentElement.requestFullscreen){toast("Dein Browser unterstützt hier kein Vollbild.");return}try{await document.documentElement.requestFullscreen()}catch{toast("Vollbild ist in diesem Fenster nicht verfügbar.")}}
 overviewToggle.addEventListener("click",showOverview);$("desktopOrder").addEventListener("click",showOverview);$("desktopOverviewClose").addEventListener("click",closeOverview);
 travelToggle.addEventListener("click",showTravel);$("desktopTravelClose").addEventListener("click",closeTravel);menuToggle.addEventListener("click",showMenu);
 $("desktopSettings").addEventListener("click",()=>{closeLayers();$("audioSettings").click()});$("desktopHelp").addEventListener("click",()=>{closeLayers();help()});$("desktopFullscreen").addEventListener("click",()=>{closeLayers();fullscreen()});
 // Keep physical navigation and the same click handlers in every scene.
 travel.addEventListener("click",e=>{if(e.target.closest?.("[data-ui],[data-go]"))closeTravel()});
 hud.addEventListener("click",e=>{if(desktop&&e.target.closest?.("[data-ui]:not([disabled])"))closeOverview()});
 $("viewport").addEventListener("pointerdown",()=>{if(desktop)closeLayers()});
 document.addEventListener("pointerdown",e=>{if(!desktop)return;if(!menu.hidden&&!menu.contains(e.target)&&!menuToggle.contains(e.target))closeMenu();if(!travel.hidden&&!travel.contains(e.target)&&!travelToggle.contains(e.target))closeTravel();if(body.classList.contains("desktop-overview-open")&&!hud.contains(e.target)&&!overviewToggle.contains(e.target)&&!$("desktopOrder").contains(e.target))closeOverview()});
 window.addEventListener("keydown",e=>{if(!desktop||e.target?.matches?.("input,textarea,select")||$("modal").open||saveConflict||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key.toLowerCase();if(k==="escape"){closeLayers();return}if(e.repeat)return;if(k==="i"){e.preventDefault();processAction("bag")}else if(k==="k"){e.preventDefault();processAction("codex")}else if(k==="j"){e.preventDefault();showOverview()}else if(k==="m"){e.preventDefault();showTravel()}else if(k==="f"){e.preventDefault();fullscreen()}});
 if(media.addEventListener)media.addEventListener("change",configure);else media.addListener?.(configure);
 configure();
})();
