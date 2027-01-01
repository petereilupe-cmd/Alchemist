"use strict";
// Ernten, Brauen, Veredeln, Großhandel.
function gather(amount){s.materials[0]+=Math.min(amount,plantRoom(0))}
const gatherLeft=()=>Math.max(0,5-(dailyLimits().wild||0));
const canGather=()=>gatherLeft()>0;
const gatherAmount=()=>gatherLeft()*manualYield();
const gatherLabel=()=>canGather()?"❧ Mondmoos sammeln · +"+gatherAmount():"Heute gesammelt · morgen wieder";
function gatherAtStation(){if(!canGather()){toast("Das wilde Mondmoos wächst morgen nach.");openDrawer("herbs");return false}const amount=Math.min(gatherAmount(),plantRoom(0));if(!amount){toast("Lager voll: Mondmoos ("+PLANT_CAP+"). Verbrauche erst etwas.");return false}s.lastGather=Date.now();gather(amount);dailyLimits().wild=5;change("Tagesvorrat Mondmoos gesammelt: +"+amount+".","herbs","+"+amount+" ❧");return true}
function consume(r,q){s.materials[r.a]-=q;s.materials[r.b]-=q}
function creditBase(id,mode,q,{silent=false,yieldCount=null,strict=true}={}){let r=baseRecipe(id),fresh=!s.known.includes(id),qty=yieldCount??yieldFor(r,mode)*q,beforeXP=s.xp,beforeRP=s.rp;if(fresh&&id!==1&&!revealed(id))(shop.ownMixes||=[]).push(id);changeBag(id,qty);if(strict&&mode!==r.mode){const hint=brewSense(mode,r.mode);if(!resonanceKnown(id))shop.resonanceHints[id]=hint;s.last={id,fresh:false,perfect:false,q:qty};if(!silent)log("Unvollkommene Resonanz: "+hint+" Kein EP- oder Forschungsgewinn.");return {r,qty,fresh:false}}s.experiments+=q;s.xp+=(fresh?25:5)+5*(q-1);s.rp+=Math.round(((fresh?12:2)+2*(q-1))*(1+.25*sl("academy")));if(fresh)s.known.push(id);if(mode===r.mode){if(!shop.resonanceVerified.includes(id))shop.resonanceVerified.push(id);delete shop.resonanceHints[id]}else if(!resonanceKnown(id)){shop.resonanceHints[id]=brewSense(mode,r.mode);if(!silent)log(shop.resonanceHints[id])}s.last={id,fresh,perfect:mode===r.mode,q:qty};if(!silent)log((fresh?"Neue Entdeckung: ":"Hergestellt: ")+r.name+" ×"+qty);if(fresh&&(silent||!Kessel.discovery(r,qty,rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}))))celebrate("recipe",r.name,(!template(id)?"Deine eigene Entdeckung. Kein Buch kennt sie, also merk sie dir gut. · ":"")+qty+" × hergestellt · "+rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}));return {r,qty,fresh}}
// Das vierte Glas: Der erste Kessel des Tages zieht schneller.
function fourthGlass(){if(!Folk.has("fourth")||shop.fourthDay===shop.day)return 1;shop.fourthDay=shop.day;return .5}
function startBase(){if(!trainingAllows(1))return false;let r=currentRecipe(),mix=currentMix(),q=clamp(selectedBatch,1,maxBatch());if(shop.devices.brew)return false;const blocked=brewBlockReason(q);if(blocked){toast(blocked);return false}
 if(TRAINING_MODE&&tutorialStage()===1&&(r?.id!==1||s.mode!=="Fluss")){toast("Für das Tutorial: Mondmoos, Sternensalz und Fluss wählen.");return false}
 if(!bagFits(brewSpace(q))){toast("Rucksack zu voll. Räume Elixiere ein oder wähle weniger Chargen.");return false}
 if(!productionAllowed("brew",q)){toast("Für heute keine weiteren Pausen-Chargen. Öffne den Laden oder beginne einen neuen Tag.");return false}
 const result=planExperiment(r,s.mode);if(!result)return false;
 recordProduction("brew",q);consume(mix,q);let now=Date.now(),focus=focusCharges();if(focus)shop.focus.left=focus-1;
 // One result per batch, rolled once at start and stored in the save.
 shop.devices.brew={kind:result==="success"?"base":"experiment",id:r?.id??null,mode:s.mode,mix:[mix.a,mix.b],q,resonanceRule:16,reservedSpace:result==="hint"?0:brewSpace(q),yield:result==="success"?yieldFor(r,s.mode)*q:result==="hint"?0:q,outcome:result,start:now,end:now+duration()*Math.pow(q,.65)*(focus?FOCUS_COST.factor:1)*fourthGlass()};
 s.lastBrew={mix:[mix.a,mix.b],mode:s.mode,batch:q};s.brewBatch=q;
 // Leave the selected mixture in place. Picking a new material still replaces both slots.
 change("Der Kessel arbeitet: "+(knownMix(r)?r.name:"Unbekannte Mischung"),"brew","⚗ Start");closeDrawer();return true
}
const revealed=id=>isBase(id)?TEST_MODE&&s.campaign.testUnlockAll||Forest.recipeUnlocked(shop,id)||s.known.includes(id)||Campaign.revealed(s.campaign,id):shop.discovered.includes(id)||Campaign.revealed(s.campaign,id);
const refineAvailable=r=>!!r&&sl("refinery")&&shop.rep>=r.rep&&(TRAINING_MODE||revealed(r.id));
const refineMax=()=>1+2*sl("refinebatch");
function startRefine(idx){if(!trainingAllows(-1))return false;let r=SPECIAL[idx],q=clamp(selectedRefineBatch,1,refineMax());if(!refineAvailable(r)||shop.devices.refine||bag(r.a)<q||bag(r.b)<q)return false;if(!bagFits(refineSpace(q),null,2*q)){toast("Rucksack zu voll für die Veredelung. Räume Elixiere ein.");return false}if(!productionAllowed("refine",q)){toast("Für heute keine weiteren Pausen-Veredelungen. Öffne den Laden oder beginne einen neuen Tag.");return false}recordProduction("refine",q);changeBag(r.a,-q);changeBag(r.b,-q);let now=Date.now();shop.devices.refine={kind:"special",id:r.id,start:now,end:now+Math.max(1800,(6500-level("crucible")*500)*Math.pow(.88,sl("crystal")))*Math.pow(q,.65),q,yield:q*(sl("apparatus")?2:1)};change("Veredelung gestartet.","refine","⚱ Start");closeDrawer();return true}
function collectDevice(key){if(!trainingAllows(2))return false;let d=shop.devices[key];if(!d||Date.now()<d.end)return false;Extend.emit("brewed",{...d,key});
 if(d.questId==="ilvi")return key==="brew"&&MissionUI.collect();
 if(d.kind==="quest"){if(key!=="brew"||!Story.finish(shop,d.questId))return false;shop.devices[key]=null;change("Sonderelixier abgeholt: "+Story.byId(d.questId).recipe+" · in der Auftragstasche",key,"✦",true);return true}
 if(d.kind==="experiment"){
  if(key==="brew"&&d.outcome==="hint"){
   const r=baseRecipe(d.id);if(!r)return false;const hint=brewSense(d.mode,r.mode);
   shop.devices[key]=null;shop.failedExperiments+=d.q;const k=failureKey(d.mix||[r.a,r.b],d.mode);if(k){const rec=shop.failedMixes[k]||(shop.failedMixes[k]={slag:0,odd:0,hint:0});rec.hint=(rec.hint||0)+d.q}
   if(!resonanceKnown(r.id))shop.resonanceHints[r.id]=hint;
   change("Falsche Resonanz: "+hint+" Kein Elixier, keine Entdeckung oder Forschung.",key,"⚗",true);return true
  }
  if(key!=="brew"||!Object.hasOwn(BYPRODUCTS,d.outcome))return false;
  const product=BYPRODUCTS[d.outcome],q=d.q,r=baseRecipe(d.id);
  shop.devices[key]=null;shop.byproducts[d.outcome]+=q;shop.failedExperiments+=q;
  // Older running jobs recorded recipe IDs, or the most recent brew selection.
  const mix=d.mix||(r?[r.a,r.b]:s.lastBrew?.mode===d.mode?s.lastBrew.mix:null),keyForMix=failureKey(mix,d.mode);
  if(mix&&drawer!=="brew")setTimeout(()=>toast(BASE.some(x=>[x.a,x.b].sort().join()===[...mix].sort().join())?"Kurz hat es gefunkelt: Diese zwei passen zusammen. Versuch es noch einmal, vielleicht in anderer Resonanz.":"Die beiden Stoffe bleiben sich fremd. Hier hilft keine Resonanz, nimm eine andere Zutat."),900);
  if(keyForMix){const seen=shop.failedMixes[keyForMix]||(shop.failedMixes[keyForMix]={slag:0,odd:0});seen[d.outcome]+=q}
  let hint="Die beiden wenden sich voneinander ab.";
  if(r&&!resonanceKnown(r.id)&&d.mode!==r.mode){hint=brewSense(d.mode,r.mode);shop.resonanceHints[r.id]=hint}
  change("Experiment misslungen: "+product.name+" ×"+q+" · "+hint+" Im Rucksack nutzbar.",key,"+"+q+" "+product.icon,true);return true
 }
 if(!bagFits(d.yield,key)){if(!backgroundTick)toast("Rucksack voll. Dein fertiges Elixier bleibt im Gerät.");return false}
 let r=ITEMS[d.id],q=d.yield,beforeXP=s.xp,beforeRP=s.rp,studyEligible=false;if(d.kind==="base"){let v=creditBase(d.id,d.mode,d.q,{yieldCount:q,strict:d.resonanceRule===16});q=v.qty;studyEligible=v.fresh&&d.mode===r.mode}else{changeBag(d.id,q);const fresh=!shop.discovered.includes(d.id);if(fresh)shop.discovered.push(d.id);s.xp+=(fresh?40:8)+8*((d.q||1)-1);s.rp+=Math.round(((fresh?22:3)+3*((d.q||1)-1))*(1+.25*sl("academy")));log((fresh?"Meisterrezept entdeckt: ":"Veredelt: ")+r.name);if(fresh&&!Kessel.discovery(r,q,rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP})))celebrate("recipe",r.name,q+" × hergestellt · "+rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}))}shop.devices[key]=null;const craftReward=rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP});if(studyEligible)studyReward(d.id);if(d.kind==="base")forgetSecretSelection();change("Abgeholt: "+r.name+" ×"+q+(d.kind==="base"&&d.mode!==r.mode&&d.resonanceRule===16?" · Falsche Resonanz: kein EP/Forschung":d.kind==="base"&&resonanceHint(r)?" · "+resonanceHint(r):"")+" · "+craftReward,key,"+"+q+" "+r.icon,!backgroundTick);return true}
function offline(){
 let now=Date.now(),since=Math.max(0,Math.min(7200000,now-(s.lastAt||now)));
 if(s.job){const j=s.job,qty=yieldFor(baseRecipe(j.id),j.mode);if(j.end<=now&&bagFits(qty)){creditBase(j.id,j.mode,1,{silent:true,strict:false});s.job=null}else if(!shop.devices.brew){shop.devices.brew={kind:"base",id:j.id,mode:j.mode,q:1,yield:qty,start:j.start,end:j.end};s.job=null}}
 if(!guidedPractice()){
  let attempts=level("automaton")&&s.autoRecipe!==null&&s.known.includes(s.autoRecipe)&&resonanceKnown(s.autoRecipe)?Math.min(800,Math.floor(since/duration())):0,produced=0;
  while(attempts-->0){let r=baseRecipe(s.autoRecipe);if(!autoProduce(r,true))break;produced++}
  if(produced)rewardNotice("Offline: "+produced+" automatische Chargen (ohne EP/Forschung).");
  if(sl("bottler"))for(let key of ["brew","refine"]){if(shop.devices[key]?.end<=now)collectDevice(key)}
 }
 s.lastAuto=now;shop.lastAutoBrew=now;save()
}
function wholesale(id,all){if(!trainingAllows(-1))return;if(!ITEMS[id]||bag(id)<=0)return;let q=all?bag(id):1;let g=wholesaleQuote(id,q);dailyLimits().wholesale[id]=wholesaleSold(id)+q;changeBag(id,-q);s.gold+=g;amountLedger("income",g);s.sold+=q;change(ITEMS[id].name+" verkauft. +"+n(g)+" Gold","guild","+"+n(g)+" ◈")}
