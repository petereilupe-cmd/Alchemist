"use strict";
// Schriftgröße und Bewegung. Gilt auf diesem Gerät für Startmenü und Spiel, gehört nicht zum Spielstand.
window.AlchemistView=window.AlchemistView||(()=>{
 const KEY="alchemist-view-v1",TEXT={"100":"Normal","115":"Groß","130":"Sehr groß"},MOTION={auto:"Wie im Gerät",less:"Wenig"};
 const root=typeof document!=="undefined"?document.documentElement:null;
 function load(){let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY)||"null")}catch{}return {text:Object.hasOwn(TEXT,String(raw?.text))?String(raw.text):"100",motion:raw?.motion==="less"?"less":"auto"}}
 let pref=load();
 function apply(){if(!root?.classList?.toggle)return;root.classList.toggle("text-115",pref.text==="115");root.classList.toggle("text-130",pref.text==="130");root.classList.toggle("less-motion",pref.motion==="less")}
 function set(k,v){if(!(k==="text"?TEXT:k==="motion"?MOTION:{})[v])return false;pref={...pref,[k]:v};try{localStorage.setItem(KEY,JSON.stringify(pref))}catch{}apply();return true}
 const group=(k,title,list)=>'<div class="view-setting"><strong>'+title+'</strong><div class="segmented" role="group" aria-label="'+title+'">'+Object.entries(list).map(([v,l])=>'<button type="button" data-view-set="'+k+':'+v+'" aria-pressed="'+(pref[k]===v)+'">'+l+'</button>').join("")+'</div></div>';
 const render=()=>'<div class="view-settings"><h3>Ansicht</h3>'+group("text","Schriftgröße",TEXT)+group("motion","Bewegung",MOTION)+'</div>';
 // „Wenig Bewegung“ gilt auch für alles, was im Programm nach der Geräteeinstellung fragt.
 const real=typeof window.matchMedia==="function"?window.matchMedia.bind(window):null;
 if(real)window.matchMedia=q=>{const m=real(q);return pref.motion==="less"&&/prefers-reduced-motion:\s*reduce/.test(q)?{matches:true,media:q,onchange:null,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}:m};
 if(typeof document!=="undefined")document.addEventListener?.("click",e=>{const b=e.target?.closest?.("[data-view-set]");if(!b)return;const [k,v]=b.dataset.viewSet.split(":");if(set(k,v))for(const x of b.parentNode.querySelectorAll("[data-view-set]"))x.setAttribute("aria-pressed",String(x===b))});
 apply();
 return {KEY,load,set,render,get pref(){return {...pref}}};
})();
