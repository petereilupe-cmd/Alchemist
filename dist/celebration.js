"use strict";
// Short, non-modal achievement cards. Rewards are credited by the game,
// never by this queue, and skipping cannot affect progress.
const Celebration=(()=>{
 const pending=[],labels={rank:"Rangaufstieg",recipe:"Neue Entdeckung",milestone:"Meilenstein"};
 const card=document.getElementById("celebration"),img=document.getElementById("celebrationImage"),kind=document.getElementById("celebrationKind"),title=document.getElementById("celebrationTitle"),detail=document.getElementById("celebrationDetail");
 let current=null,timer=null,ready=false;
 function blocked(){return document.hidden||document.body.classList.contains("guiding")||document.body.classList.contains("drawer-open")}
 function showNext(){
  if(!ready||current||blocked()||!pending.length)return;
  current=pending.shift();img.src="assets/celebration-"+current.type+".webp";
  kind.textContent=labels[current.type];title.textContent=current.title;detail.textContent=current.detail||"";
  detail.hidden=!current.detail;
  const quiet=document.body.classList.contains("mobile-ui")&&!document.body.classList.contains("mobile-large-celebrations");
  if(quiet&&current.type==="rank")window.alchemistNotice?.(labels[current.type]+": "+current.title+(current.detail?" · "+current.detail:""));
  card.hidden=quiet;window.alchemistPlayCelebration?.();
  timer=setTimeout(skip,quiet?1500:3400);
 }
 function enqueue(type,heading,info=""){if(!labels[type]||typeof heading!=="string")return;pending.push({type,title:heading,detail:info});showNext()}
 function skip(){window.alchemistStopCelebration?.();clearTimeout(timer);timer=null;current=null;card.hidden=true;showNext()}
 function refresh(){if(current&&blocked()){window.alchemistStopCelebration?.();clearTimeout(timer);timer=null;pending.unshift(current);current=null;card.hidden=true}else showNext()}
 function start(){ready=true;showNext()}
 function clear(){window.alchemistStopCelebration?.();pending.length=0;clearTimeout(timer);timer=null;current=null;card.hidden=true}
 document.getElementById("celebrationSkip").addEventListener("click",skip);
 document.addEventListener("visibilitychange",refresh);
 return Object.freeze({enqueue,skip,start,clear,refresh,get current(){return current},get queued(){return pending.slice()}});
})();
