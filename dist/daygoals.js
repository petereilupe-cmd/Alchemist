"use strict";
// Tagesziele, Speichern, Meldungen.
function chooseDayGoal(day,rep){
 const tier=Math.floor(rep/30),kind=["customers","product","revenue","perfect"][(day-1)%4],pool=BASE.filter(r=>r.id<40&&template(r.id)&&unlocked(r.a)&&unlocked(r.b));
 const item=(pool.length?pool[(day+Math.floor(rep/15))%pool.length]:baseRecipe(1)).id;
 const target=kind==="customers"?targetForDay(rep):kind==="product"?3+Math.min(9,tier):kind==="revenue"?Math.max(50+Math.floor(rep*4),Math.min(600,Math.round(((shop.dayHistory||[]).slice(-1)[0]?.revenue||0)*.6))):1+Math.min(4,Math.floor(rep/60));
 const special=Kunden.goalFor(day);if(special){shop.dayTarget=special.target;shop.dayGoal={kind:"laden",item,gold:special.gold,rp:special.rp};shop.dayProductSales=Array(ITEMS.length).fill(0);return}
 // An Regen- und Gerüchtetagen wünscht sich das Dorf eine Wirkung statt einer Zahl. Nur, wenn du ein passendes Rezept hast.
 const mood=typeof Folk!=="undefined"&&Folk.mood(day);
 if(mood&&day>9&&pool.some(r=>mood.fits(r))){shop.dayTarget=2+Math.min(3,Math.floor(rep/40));shop.dayGoal={kind:"mood",item:pool.find(r=>mood.fits(r)).id,gold:30+6*tier,rp:4+tier};shop.dayProductSales=Array(ITEMS.length).fill(0);return}
 shop.dayTarget=target;shop.dayGoal={kind,item,gold:24+6*tier,rp:3+tier};shop.dayProductSales=Array(ITEMS.length).fill(0);
}
function goalInfo(){
 const g=shop.dayGoal||{kind:"customers"},target=Math.max(1,shop.dayTarget),perfect=g.kind==="perfect",failed=perfect&&shop.dayLost>0;
 const mood=g.kind==="mood"?Folk.mood():null;
 const label=g.kind==="laden"?Kunden.goalLabel():g.kind==="mood"?(mood?.trait?"Elixiere, die "+({klärt:"klären",wärmt:"wärmen",beruhigt:"beruhigen",kühlt:"kühlen",stärkt:"stärken"}[mood.trait]||"helfen"):"Etwas Warmes oder Beruhigendes"):g.kind==="product"?ITEMS[g.item].name+" verkaufen":g.kind==="revenue"?"Gold Ladenumsatz":perfect?"Keine Bestellung verlieren":"Kunden heute bedienen";
 const progress=g.kind==="laden"?Kunden.goalProgress():g.kind==="mood"?ITEMS.reduce((sum,r)=>sum+(mood?.fits(r)?shop.dayProductSales[r.id]||0:0),0):g.kind==="product"?(shop.dayProductSales[g.item]||0):g.kind==="revenue"?shop.dayRevenue:failed?0:shop.daySales;
 const bonus={gold:g.gold??target*12,rp:g.rp??target+1};
 return {label,progress,target,perfect,failed,bonus,met:!failed&&progress>=target};
}
function goalStatus(){const g=goalInfo();return shop.dayRewarded?"Tagesbonus kassiert ✓":g.failed?"Ziel verfehlt · "+quantityLabel(shop.dayLost,"Bestellung","Bestellungen")+" verloren":g.perfect?"Keine Verluste, mindestens "+g.target+" Kunden · Bonus bei Feierabend":"Tagesbonus: "+rewardText(g.bonus)}
function dailyGoal(finalize=false){const g=goalInfo();if(guidedPractice()||shop.evening||shop.dayRewarded||!g.met||(g.perfect&&!finalize))return false;shop.dayRewarded=true;const {gold,rp}=g.bonus;s.gold+=gold;amountLedger("income",gold);s.rp+=rp;rewardNotice("Tagesziel geschafft: "+rewardText({gold,rp}));return true}

// A stale tab must never continue mutating a save or overwrite it on pagehide.
let lastSavedRaw=loadedSaveRaw,saveConflict=false,saveSequence=0;
const saveSession=typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():REAL_NOW().toString(36)+"-"+Math.random().toString(36).slice(2);
function lockStaleTab(){
 if(saveConflict)return false;saveConflict=true;storageOK=false;
 if(world){world.keys.clear();world.cancelRoute()}
 if($("saveText"))$("saveText").textContent="Anderer Tab speichert · bitte neu laden";
 if($("saveConflictPanel"))$("saveConflictPanel").hidden=false;
 if($("modal")?.open)$("modal").close();
 document.body.classList.add("save-conflict");
 for(const el of document.body.children||[])if(el.id!=="saveConflictPanel")el.inert=true;
 return false;
}
function checkSaveAuthority(){
 if(saveConflict)return false;
 try{if(localStorage.getItem(KEY)!==lastSavedRaw)return lockStaleTab()}catch(e){storageOK=false}
 return true;
}
function save(){
 if(!checkSaveAuthority())return false;
 try{
  s.brewBatch=selectedBatch;s.lastAt=Date.now();s.revision=saveSession+"-"+(++saveSequence);
  const raw=JSON.stringify(s);localStorage.setItem(KEY,raw);lastSavedRaw=raw;storageOK=true;rememberSaved();
 }catch(e){storageOK=false}
 if($("saveText"))$("saveText").textContent=storageOK?(TRAINING_MODE?"Übungsstand gespeichert":"Lokal gespeichert"):"Speichern nicht möglich";
 return storageOK;
}
window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null)checkSaveAuthority()});
function log(text){s.logs.unshift({text,time:Date.now()});s.logs=s.logs.slice(0,30)}
// Record notices immediately; never overwrite a reward before its display time.
const rewardText=w=>[["gold","Gold"],["rp","Forschung"],["xp","EP"],["rep","Ruf"]].filter(([k])=>w[k]>0).map(([k,label])=>"+"+n(w[k])+" "+label).concat((w.materials||[]).map(m=>"+"+m.qty+" "+M[m.id].name)).join(" · ");
const quantityLabel=(qty,singular,plural)=>qty+" "+(qty===1?singular:plural);
const sceneOpen=()=>["nightCinema","forestCinema"].some(id=>typeof $(id)?.hidden==="boolean"&&!$(id).hidden);
function flushNotices(){if(!currentNotice&&noticesPending.length&&!sceneOpen())showNotice(noticesPending.shift())}
const noticesPending=[],noticeHistory=[];let currentNotice=null;
function showNotice(entry){
 currentNotice=entry;$("toast").textContent=entry.text;$("toast").classList.add("show");
 window.alchemistShowNotice?.(entry.text,entry.reward);clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{currentNotice=null;const next=sceneOpen()?null:noticesPending.shift();if(next)showNotice(next);else{$("toast").classList.remove("show");window.alchemistShowNotice?.("")}},entry.reward?4200:2800);
}
function toast(text,{reward=false}={}){
 text=String(text);noticeHistory.unshift(text);if(noticeHistory.length>40)noticeHistory.pop();window.alchemistNotice?.(text);const entry={text,reward};
 // Während einer Szene bleibt der Bildschirm der Geschichte. Meldungen erscheinen danach.
 if(sceneOpen()||backgroundTick&&storyPause()){if(!noticesPending.some(e=>e.text===text)){noticesPending.push(entry);if(noticesPending.length>6)noticesPending.shift()}return}
 if(!currentNotice){showNotice(entry);return}
 // Rewards take priority; ordinary notices are queued separately, never erase a visible reward.
 if(reward){const i=noticesPending.findIndex(e=>!e.reward);noticesPending.splice(i<0?noticesPending.length:i,0,entry)}
 else if(currentNotice.text!==text&&!noticesPending.some(e=>e.text===text)){if(noticesPending.filter(e=>!e.reward).length>=12){const i=noticesPending.findIndex(e=>!e.reward);noticesPending.splice(i,1)}noticesPending.push(entry)}
}
function rewardNotice(text){log(text);toast(text,{reward:true})}
function trainingAllows(step){if(!TRAINING_MODE||tutorialStage()>=LESSONS.length||tutorialStage()===step)return true;toast("Schließe zuerst den aktuellen Tutorialschritt ab.");return false}
