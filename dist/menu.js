"use strict";
(()=>{const $=id=>document.getElementById(id);
 if(document.documentElement.classList.contains("routing"))return;
 const key=i=>i===1?"alchemist-0.3-normal":"alchemist-0.3-normal-slot-"+i;
 const names={quiet:"Ruhig",normal:"Normal",busy:"Geschäftig"};
 const fmt=n=>Math.max(0,Math.floor(Number(n)||0)).toLocaleString("de-DE");
 let chosen=1;
 function readSlot(i){try{const raw=localStorage.getItem(key(i));if(raw===null)return null;const p=JSON.parse(raw);return p?.version===1&&Array.isArray(p.materials)&&p.materials.length>=5&&Array.isArray(p.potions)&&p.potions.length>=15?p:{invalid:true}}catch{return {invalid:true}}}
 // Zu einem unlesbaren Stand bietet das Spiel selbst die Sicherung an.
 const hasCopy=i=>{try{return !!localStorage.getItem(key(i)+"-sicherung")}catch{return false}};
 const nameKey=i=>"alchemist-slot-name-"+i;
 const slotName=i=>{try{return localStorage.getItem(nameKey(i))||"Spielstand "+i}catch{return "Spielstand "+i}};
 function el(tag,props){return Object.assign(document.createElement(tag),props||{})}
 function page(name){for(const [id,n] of [["startHome","home"],["slotPage","slots"],["modePage","mode"],["settingsPage","settings"]])$(id).hidden=n!==name;if(name==="slots")renderSlots();if(name==="settings")renderSettings()}
 function go(i,mode){const q=new URLSearchParams({play:"1",slot:String(i),v:"0.42.0"});if(mode)q.set("traffic",mode);start(String(q))}
 // Online startet das Spiel in derselben Seite, offline in game.html.
 function start(q){if(window.alchStart)window.alchStart(q);else location.href="game.html?"+q}
 // Welten werden über ihren Namen geöffnet. Gleicher Name = gleiche Welt (nur auf diesem Gerät).
 const WORLDS=20;
 const worlds=()=>{const a=[];for(let i=1;i<=WORLDS;i++){const p=readSlot(i);if(p)a.push({i,p,name:slotName(i)})}return a};
 function openWorld(name,say){name=name.trim();if(!name){say("Bitte zuerst einen Namen eintippen.");return}
  const hit=worlds().find(w=>w.name.toLowerCase()===name.toLowerCase());
  if(hit){if(hit.p.invalid&&!hasCopy(hit.i)){say("Dieser Stand ist nicht lesbar. Er wird nicht überschrieben.");return}go(hit.i);return}
  let i=1;while(i<=WORLDS&&readSlot(i))i++;if(i>WORLDS){say("Alle "+WORLDS+" Plätze sind belegt.");return}
  chosen=i;try{localStorage.setItem(nameKey(i),name)}catch{}$("modeHeading").textContent="Neue Welt: "+name;page("mode")}
 function renderSlots(){const list=$("slotList");list.replaceChildren();
  const input=el("input",{type:"text",maxLength:24,placeholder:"Name deiner Welt",ariaLabel:"Name deiner Welt",autocomplete:"off"}),play=el("button",{type:"submit",className:"menu-main",textContent:"Los geht’s"}),info=el("small",{className:"world-info"}),say=t=>info.textContent=t,form=el("form",{className:"world-form"});
  form.append(input,play,info);form.onsubmit=e=>{e.preventDefault();openWorld(input.value,say)};list.append(form);
  const all=worlds();if(all.length){list.append(el("p",{className:"detail",textContent:"Oder antippen:"}));const row=el("div",{className:"world-list"});
   for(const w of all){const b=el("button",{type:"button",className:"menu-button",textContent:w.name+(w.p.shop?.day?" · Tag "+w.p.shop.day:"")});b.onclick=()=>openWorld(w.name,say);row.append(b)}list.append(row)}
  const more=el("details",{className:"world-backup"}),area=el("textarea",{rows:4,ariaLabel:"Sicherungscode"}),copy=el("button",{type:"button",textContent:"Code kopieren"}),load=el("button",{type:"button",textContent:"Code laden"}),note=el("small");
  more.append(el("summary",{textContent:"Sicherung (nur wenn nötig)"}),el("small",{textContent:"Name oben eintippen, dann Code kopieren oder einen kopierten Code hier einfügen und laden."}),area,copy,load,note);list.append(more);
  const find=()=>all.find(w=>w.name.toLowerCase()===input.value.trim().toLowerCase());
  copy.onclick=async()=>{const w=find();if(!w){note.textContent="Tippe oben den Namen einer vorhandenen Welt ein.";return}area.value=localStorage.getItem(key(w.i));area.select();try{await navigator.clipboard.writeText(area.value);note.textContent="Kopiert."}catch{note.textContent="Bitte alles markieren und kopieren."}};
  load.onclick=()=>{const name=input.value.trim();if(!name){note.textContent="Tippe oben einen neuen Namen ein.";return}if(find()){note.textContent="Diesen Namen gibt es schon. Nimm einen neuen.";return}
   try{const d=JSON.parse(area.value.trim());if(!(d?.version===1&&Array.isArray(d.materials)&&Array.isArray(d.potions)))throw 0;let i=1;while(i<=WORLDS&&readSlot(i))i++;if(i>WORLDS)throw 0;localStorage.setItem(key(i),JSON.stringify(d));localStorage.setItem(nameKey(i),name);renderSlots()}catch{note.textContent="Der Code ist unvollständig oder ungültig."}};
 }
 $("playButton").onclick=()=>page("slots");$("settingsButton").onclick=()=>page("settings");
 for(const b of document.querySelectorAll("[data-back]"))b.onclick=()=>page(b.dataset.back);
 for(const b of document.querySelectorAll("[data-mode]"))b.onclick=()=>{const mode=b.dataset.mode;if(mode==="test"){start("test=1");return}const current=readSlot(chosen);if(current){page("slots");return}go(chosen,mode)};
 const soundKey="alchemist-sound-v1",audioPrefs=window.AlchemistAudioPrefs;
 function renderSettings(){const settings=audioPrefs.load(soundKey),options=$("soundOptions");options.innerHTML=audioPrefs.render(settings);options.onclick=e=>audioPrefs.interact(e,settings,soundKey);options.oninput=e=>audioPrefs.interact(e,settings,soundKey)}
 window.addEventListener("storage",()=>{if(!$("slotPage").hidden)renderSlots()});
})();
