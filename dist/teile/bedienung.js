"use strict";
// Tastatur, Fokus und Einstellungen. Ändert nichts am Spielstand.
const Bedienung=(()=>{
 const open=id=>{const el=$(id);return !!el&&el.hidden===false};
 // Escape schließt immer genau das oberste Fenster.
 function top(){
  if($("modal")?.open)return "modal";
  if(open("nightCinema")||open("forestCinema"))return "film";
  if(open("mobileMenu"))return "mobileMenu";
  if(open("mobileNoticePanel"))return "notices";
  if(open("gameMenuPanel")||open("desktopTravel")||document.body.classList.contains("desktop-overview-open"))return "layer";
  if(open("mobilePlaces"))return "places";
  if(document.body.classList.contains("mobile-overview-open"))return "overview";
  if(open("drawer"))return "drawer";
  if(open("talkBubble"))return "talk";
  return null;
 }
 const click=id=>$(id)?.click();
 function escape(){
  const t=top();
  if(t==="modal")return true; // der Dialog schließt sich selbst, das Fenster darunter bleibt
  if(!t||t==="film")return false;
  ({mobileMenu:()=>click("mobileMenuToggle"),notices:()=>click("mobileNoticeClose"),layer:()=>window.alchemistCloseDesktopLayers?.(),places:()=>click("mobilePlacesClose"),overview:()=>click("mobileOverviewClose"),drawer:closeDrawer,talk:Talk.close})[t]();
  return true;
 }
 const typing=e=>!!e.target?.matches?.("input,textarea,select");
 let keys=false;
 function onKey(e){
  if(e.ctrlKey||e.altKey||e.metaKey)return;keys=true;
  if(e.key==="Escape"){if(escape())e.stopPropagation();return}
  // Ziffern wechseln in der Leiste des offenen Fensters die Station.
  if(!typing(e)&&!e.repeat&&/^[1-9]$/.test(e.key)&&top()==="drawer"&&open("stationRail")){const b=[...$("stationRail").querySelectorAll("button")][Number(e.key)-1];if(b&&!b.disabled){e.preventDefault();b.click()}}
 }
 const MAIN=".btn:not(.secondary):not(.ghost):not(:disabled):not(.mobile-primary-source)";
 const shown=el=>!!el&&el.getClientRects().length>0;
 // Nach Tastendruck liegt der Fokus auf der Haupthandlung, sonst auf der Überschrift.
 function focusMain(){
  const p=$("drawerPrimary"),main=!$("drawerFooter").hidden&&!p.disabled?p:[...$("drawerBody").querySelectorAll(MAIN)].find(shown),title=$("drawerTitle");
  title.tabIndex=-1;(main||title).focus({preventScroll:!main});
 }
 // Beim Neuzeichnen verschwindet der gedrückte Knopf. Der Fokus soll trotzdem dort bleiben.
 function keep(body){
  const a=document.activeElement;if(!keys||!a?.dataset||!body.contains?.(a)||!a.dataset.ui)return null;const ui=a.dataset.ui;
  return ()=>{const b=[...body.querySelectorAll("[data-ui]")].find(x=>x.dataset.ui===ui&&!x.disabled&&shown(x));if(b)b.focus({preventScroll:true});else focusMain()};
 }
 function settings(){
  const body=$("modalBody");if(!body.querySelector(".sound-setting")||body.querySelector(".view-settings"))return;
  const h=body.querySelector("h2");if(h){h.textContent="Einstellungen";h.insertAdjacentHTML("afterend",AlchemistView.render()+"<h3>Klänge</h3>")}
  body.insertAdjacentHTML("beforeend",'<p class="caption">Version '+GAME_VERSION+'</p>');
 }
 function start(){
  window.addEventListener("keydown",onKey,true);
  window.addEventListener("pointerdown",()=>{keys=false},true);
  document.addEventListener("click",e=>{if(e.target.closest?.("#audioSettings"))settings()});
  let was=false;new MutationObserver(()=>{const now=open("drawer");if(now===was)return;was=now;if(!keys||$("modal").open)return;if(now)setTimeout(()=>{if(open("drawer")&&!$("drawer").contains(document.activeElement))focusMain()},0);else $("viewport").focus({preventScroll:true})}).observe($("drawer"),{attributes:true,attributeFilter:["hidden"]});
 }
 if(typeof MutationObserver!=="undefined"&&typeof window.matchMedia==="function"&&typeof document.body?.insertAdjacentHTML==="function")start();
 return {top,escape,keep,focusMain};
})();
