"use strict";
// Zweite Sicherung: Zu jedem Tagesbeginn liegt eine Kopie des Spielstands bereit.
// Ist der Stand beim Laden unlesbar, bleibt er unberührt, bis der Spieler entscheidet.
const Rescue=(()=>{
 const key=()=>KEY+"-sicherung";
 const read=()=>{try{return localStorage.getItem(key())}catch(e){return null}};
 // Erst nach dem Speichern des eigentlichen Stands. Reicht der Platz nicht, entfällt nur die Kopie.
 function keep(){
  if(TRAINING_MODE||saveConflict||!storageOK||!lastSavedRaw)return false;
  try{localStorage.setItem(key(),lastSavedRaw);return true}catch(e){return false}
 }
 // Der Spielstand geht vor: Ist der Speicher voll, weicht die Kopie.
 function yieldSpace(){try{if(localStorage.getItem(key())===null)return false;localStorage.removeItem(key());return true}catch(e){return false}}
 function first(){if(read()===null)keep()}
 // Nur anbieten, was sich wirklich laden lässt.
 function offer(){const raw=read(),state=raw?restore(raw):null;return state?{raw,day:state.shop.day}:null}
 function use(){const o=offer();if(!o)return false;try{localStorage.setItem(KEY,o.raw)}catch(e){return false}location.reload?.();return true}
 function fresh(){try{localStorage.setItem(KEY,JSON.stringify(initial()))}catch(e){return false}location.reload?.();return true}
 let sure=false;
 const html=o=>'<div style="display:grid;gap:10px"><h2 id="rescueTitle">Dieser Spielstand ist beschädigt</h2><p>'+(o?"Er lässt sich nicht öffnen. Zum Glück liegt eine Kopie im Regal.":"Er lässt sich nicht öffnen, und eine Kopie gibt es noch nicht.")+' Bis du wählst, wird nichts verändert.</p>'
  +(o?'<button type="button" class="btn block" data-rescue="use">Sicherung laden · Beginn von <span>Tag '+n(o.day)+'</span></button>':"")
  +'<button type="button" class="btn block secondary" data-rescue="new">'+(sure?"Wirklich neu beginnen? Der alte Stand ist dann fort.":"Neu beginnen")+'</button><a class="btn block ghost" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="index.html?menu=1">Zum Hauptmenü</a></div>';
 function show(){
  if(damagedSave===null||typeof document==="undefined"||!document.body?.appendChild)return false;
  let p=$("rescuePanel");
  if(!p){p=document.createElement("section");p.id="rescuePanel";p.className="save-conflict-panel rescue-panel";p.setAttribute("role","alertdialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby","rescueTitle");p.addEventListener("click",e=>{const k=e.target.closest?.("[data-rescue]")?.dataset.rescue;if(k==="use"){if(!use())toast("Die Sicherung ließ sich nicht laden.")}else if(k==="new"){if(sure)fresh();else{sure=true;p.innerHTML=html(offer());p.querySelector?.('[data-rescue="new"]')?.focus?.()}}});document.body.appendChild(p)}
  p.innerHTML=html(offer());p.hidden=false;if($("modal")?.open)$("modal").close();
  for(const el of document.body.children||[])if(el!==p)el.inert=true;
  p.querySelector?.("button")?.focus?.();return true;
 }
 Extend.on("dayStart",keep);
 if(typeof setTimeout==="function")setTimeout(()=>{if(damagedSave!==null)show();else first()},0);
 return {key,keep,yieldSpace,offer,use,fresh,show,first};
})();
