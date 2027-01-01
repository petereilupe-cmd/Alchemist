"use strict";
// Sprechblasen unten im Bild (mit Quasselstimme) und Dankesgeschenke der Kundschaft.
const Talk=(()=>{
 let timer=null,hide=null,full="",textEl=null,current=null;const greeted=new Set();
 const pick=(list,n)=>list[Math.abs(n)%list.length];
 const hash=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0);
 const thanks=["Danke dir! Genau das habe ich gebraucht.","Wunderbar. Bis bald!","Du rettest mir den Abend.","Das riecht besser als beim alten Händler.","Stimmt so. Ich komme wieder.","Meine Nachbarn werden neidisch sein.","Das wärmt schon beim Ansehen.","Ich erzähle es niemandem. Sonst ist morgen alles weg.","Sorgfältig verkorkt. So mag ich das.","Dafür bin ich gern durch den Regen gelaufen."];
 function stop(){clearInterval(timer);timer=null;if(textEl)textEl.textContent=full}
 function close(){stop();clearTimeout(hide);current=null;textEl=null;const box=$("talkBubble");if(box){box.hidden=true;box.innerHTML=""}}
 function say(name,src,text,{actions=[],list=[],ms=7000,hold=false}={}){
  const box=$("talkBubble");if(!box)return false;stop();clearTimeout(hide);full=String(text);current={name,hold,text:full,actions:actions.map(a=>a.id)};
  box.innerHTML=(src?'<img src="'+src+'" alt="">':"")+'<div class="talk-body"><b></b><p class="talk-text" aria-live="polite"></p>'+(list.length?'<ul>'+list.map(l=>'<li>'+l+'</li>').join("")+'</ul>':"")+'<div class="talk-actions">'+actions.map(a=>'<button type="button" class="btn'+(a.second?" secondary":"")+'" data-talk="'+a.id+'">'+a.label+'</button>').join("")+'</div></div><button type="button" class="talk-x" data-talk="close" aria-label="Sprechblase schließen">×</button>';
  box.hidden=false;const title=box.querySelector?.("b");if(title)title.textContent=name;textEl=box.querySelector?.(".talk-text")||null;
  if(textEl){const full2=window.alchTr?window.alchTr(full):full;if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)textEl.textContent=full2;else{let i=0;textEl.textContent="";timer=setInterval(()=>{i+=2;textEl.textContent=full2.slice(0,i);if(i%6===0&&/\p{L}/u.test(full2[i-1]||""))window.alchemistMumble?.(name,i/2);if(i>=full2.length)stop()},45)}}
  if(!actions.length)hide=setTimeout(close,ms+full.length*30);
  return true;
 }
 function greet(q){return say(q.name,portrait(q),customerRequest(q))}
 // Sagt einmal Hallo, sobald jemand an der Theke angekommen ist.
 function watch(){
  const chip=$("giftChip");if(chip)chip.hidden=!shop.gifts?.pending||!!current||!!drawer||storyPause()||TRAINING_MODE;
  if(!world||drawer||current||world.inCourtyard||world.childScene()||storyPause()||introActive()||TRAINING_MODE)return;
  const q=shop.queue.find(x=>!greeted.has(x.uid)&&arrived(x.uid));if(!q)return;greeted.add(q.uid);greet(q);
 }
 // Gespräche einer Geschichte halten die Zeit an; Grüße und Geschenke an der Theke nicht.
 const dialogue=()=>!!current?.hold;
 return {say,close,stop,greet,watch,dialogue,thank:q=>say(q.name,portrait(q),pick(thanks,(shop.day||1)*3+shop.served)),seen:uid=>greeted.add(uid),get current(){return current}};
})();
const Gifts=(()=>{
 const EVERY=4;
 const fresh=()=>({sales:0,count:0,day:0,pending:null});
 const normalize=raw=>{const g=fresh();if(!raw||typeof raw!=="object")return g;for(const k of ["sales","count","day","lastRecipe"])if(k!=="lastRecipe"||raw[k]!=null)g[k]=Math.max(0,Math.floor(Number(raw[k])||0));if(raw.visits&&typeof raw.visits==="object")g.visits={...raw.visits};const p=raw.pending;if(p&&typeof p==="object"&&typeof p.name==="string")g.pending={name:p.name.slice(0,60),src:String(p.src||""),trust:!!p.trust};return g};
 const state=()=>shop.gifts||(shop.gifts=fresh());
 // Höchstens ein Geschenk pro Spieltag, nur nach selbst bedienten Verkäufen.
 function sale(q){const g=state();g.sales++;g.visits||={};g.visits[q.name]=(g.visits[q.name]||0)+1;if(g.pending||g.day===shop.day||g.sales<EVERY)return false;g.sales=0;g.day=shop.day;g.pending={name:q.name,src:portrait(q),trust:g.visits[q.name]>=2};return true}
 function offer(){const g=state();if(!g.pending)return false;return Talk.say(g.pending.name,g.pending.src,g.pending.trust?"Du hast mir jetzt schon öfter geholfen. Zu Hause lag etwas, das bei dir besser aufgehoben ist.":"Warte kurz! Ich habe dir etwas mitgebracht. Als Dank.",{actions:[{id:"gift",label:"🎁 Geschenk annehmen"},{id:"close",label:"Später",second:true}]})}
 function recipePool(){return ITEMS.map((r,id)=>id).filter(id=>isBase(id)&&!template(id)&&unlocked(ITEMS[id].a)&&unlocked(ITEMS[id].b))}
 function accept(){
  const g=state(),p=g.pending;if(!p)return null;g.pending=null;g.count++;const list=[];
  const mats=M.map((m,i)=>i).filter(i=>unlocked(i)),i=mats[(g.count*3+shop.day)%mats.length],qty=Math.min(4+g.count%3,isPlant(i)?plantRoom(i):99);
  if(qty>0){s.materials[i]=(s.materials[i]||0)+qty;list.push(M[i].icon+" "+qty+" × "+M[i].name)}
  const gold=12+(g.count%4)*6;s.gold+=gold;amountLedger("income",gold);list.push("◈ "+gold+" Gold");
  // Jedes dritte Geschenk (und das erste) enthält eine Rezeptrolle, solange es passende gibt.
  const pool=recipePool();if((p.trust||g.count>=3)&&g.count-(g.lastRecipe??-9)>=2&&pool.length){g.lastRecipe=g.count;const id=pool[0];s.campaign.scrolls.push(id);shop.ownMixes=(shop.ownMixes||[]).filter(x=>x!==id);list.push("❏ Neues Rezept: "+ITEMS[id].name)}
  Talk.say(p.name,p.src,"Im Geschenk war:",{list,actions:[{id:"close",label:"Danke!"}]});save();updateHUD();return list;
 }
 return {EVERY,fresh,normalize,sale,offer,accept};
})();
if(typeof document!=="undefined")document.addEventListener?.("click",e=>{const id=e.target.closest?.("[data-talk]")?.dataset.talk;if(id==="close")Talk.close();else if(id==="gift")Gifts.accept();else if(/^(folk|event)-/.test(id||""))Folk.act(id);else if(id?.startsWith("find-"))Find.act(id.slice(5));else if(Extend.talkAct(id));else if(id?.startsWith("case-"))CaseUI.act(id.slice(5));else if(id?.startsWith("mission-"))MissionUI.act(id.slice(8));else if(id==="reopen"){$("giftChip").hidden=true;Gifts.offer()}else if(e.target.closest?.("#talkBubble"))Talk.stop()});
