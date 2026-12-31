"use strict";
// Shared, backward-compatible audio controls for the title screen and the game.
window.AlchemistAudioPrefs=(()=>{
 const labels={music:"Fantasy-Musik",ambience:"Raumgeräusche",clicks:"Tastenklicks & Aktionen",celebrations:"Erfolgsklänge",voices:"Besucherstimmen"};
 const ids=Object.keys(labels);
 function load(key){const p={volume:{}};let old=null;try{old=JSON.parse(localStorage.getItem(key)||"null")}catch{}for(const id of ids){p[id]=typeof old?.[id]==="boolean"?old[id]:true;const v=old?.volume?.[id];p.volume[id]=typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(100,v)):100}return p}
 function save(key,p){try{localStorage.setItem(key,JSON.stringify(p))}catch{}}
 function render(p){return ids.map(id=>'<div class="sound-setting sound-volume"><div class="sound-title"><strong>'+labels[id]+'</strong><button class="btn secondary" type="button" data-sound="'+id+'" aria-label="'+labels[id]+'" aria-pressed="'+p[id]+'">'+(p[id]?"An":"Aus")+'</button></div><label class="volume-line"><span>Lautstärke</span><input type="range" min="0" max="100" step="5" data-volume="'+id+'" aria-label="Lautstärke '+labels[id]+'" value="'+p.volume[id]+'"><output data-volume-label="'+id+'">'+p.volume[id]+' %</output></label></div>').join("")}
 function interact(event,p,key,onChange=()=>{}){let el=event.target;let id=el.dataset?.sound;if(event.type==="click"&&ids.includes(id)){p[id]=!p[id];el.textContent=p[id]?"An":"Aus";el.setAttribute("aria-pressed",String(p[id]));save(key,p);onChange(id);return true}id=el.dataset?.volume;if(event.type==="input"&&ids.includes(id)){p.volume[id]=Math.max(0,Math.min(100,Number(el.value)||0));const out=el.closest(".sound-setting")?.querySelector("[data-volume-label]");if(out)out.textContent=p.volume[id]+" %";save(key,p);onChange(id);return true}return false}
 return {ids,labels,load,save,render,interact};
})();
