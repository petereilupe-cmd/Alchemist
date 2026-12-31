"use strict";
// Regeln für Bestand, Brauen, Preise und Tagesgrenzen.
const n=x=>Math.floor(Number(x)||0).toLocaleString("de-DE");
const level=id=>s.up[id]||0,sl=id=>shop.up[id]||0,unlocked=i=>!!M[i]&&(TRAINING_MODE?i<5&&s.xp>=M[i].xp:Forest.isMaterial(i)?(Forest.available(shop,Forest.nodeFor(i))||TEST_MODE&&s.campaign.testUnlockAll):Campaign.unlockedMaterial(s.campaign,i));
const total=a=>a.reduce((x,y)=>x+y,0),stockCap=()=>(sl("storage")?180:60)+180*sl("warehouse");
const bag=id=>Number(isBase(id)?s.potions[id]:shop.special[specialIndex(id)])||0,changeBag=(id,v)=>{if(isBase(id))s.potions[id]=bag(id)+v;else if(ITEMS[id])shop.special[specialIndex(id)]=bag(id)+v}
const avail=id=>(shop.stock[id]||0)+bag(id);
const template=id=>revealed(id)&&(id===1||!(shop.ownMixes||[]).includes(id)||Forest.recipeUnlocked(shop,id)||Campaign.events.some(e=>s.campaign.claimed.includes(e.id)&&e.recipes.includes(id)));;
// Selbst gefunden, aber noch ohne Rolle: Die Zutaten dürfen nirgends stehen.
const secretMix=(a,b)=>{const r=BASE.find(r=>Math.min(r.a,r.b)===Math.min(a,b)&&Math.max(r.a,r.b)===Math.max(a,b));return !!r&&s.known.includes(r.id)&&!template(r.id)};
function forgetSecretSelection(){if(s.selection.length===2&&secretMix(...s.selection)){s.selection=[];return true}return false}
const BAG_CAP=60,bagCount=()=>ITEMS.reduce((sum,r)=>sum+bag(r.id),0);
const pendingSpace=(except=null)=>Object.entries(shop.devices).reduce((sum,[key,d])=>sum+(d&&key!==except?Math.max(0,Number(d.reservedSpace??(d.kind==="experiment"?0:d.yield))||0):0),0);
const bagRoom=(except=null)=>Math.max(0,BAG_CAP-bagCount()-pendingSpace(except));
const bagFits=(q,except=null,freed=0)=>bagCount()+pendingSpace(except)+q-freed<=BAG_CAP;
const brewSpace=(q,r=currentRecipe(),mode=s.mode)=>q*(knownMix(r)&&resonanceKnown(r.id)?yieldFor(r,mode):yieldFor({mode},mode));
const refineSpace=q=>q*(sl("apparatus")?2:1);
const capacityText=()=>n(bagCount())+"/"+BAG_CAP+" Elixiere · "+n(bagRoom())+" Plätze frei"+(pendingSpace()?" (inkl. reservierter Kesselplätze)":"");
const capacityNote=(need,freed=0)=>!bagFits(need,null,freed)?'<p class="caption experiment-risk">Rucksack zu voll: '+n(Math.max(0,bagCount()+pendingSpace()+need-freed-BAG_CAP))+' Plätze freimachen oder weniger Chargen wählen. '+capacityText()+'.</p>':'<p class="caption">'+capacityText()+'.</p>';
const guidedPractice=()=>TRAINING_MODE&&tutorialStage()<LESSONS.length;
const maxBatch=()=>guidedPractice()?1:(sl("apparatus")?10:sl("storage")?8:sl("batch")?5:3)+2*sl("warehouse");
const batchChoices=()=>[...new Set([1,2,3,5,8,10,maxBatch(),Math.min(selectedBatch,maxBatch())].filter(q=>q<=maxBatch()))].sort((a,b)=>a-b);
const count=(a,i)=>a.filter(x=>x===i).length;
const currentRecipe=()=>s.selection.length===2?BASE.find(r=>Math.min(r.a,r.b)===Math.min(...s.selection)&&Math.max(r.a,r.b)===Math.max(...s.selection)):null;
const autoLimit=id=>Math.max(1,Math.min(999,Math.floor(Number(s.autoLimits[id])||20)));
const autoInventory=id=>bag(id)+(shop.stock[id]||0)+(villageState().bins[id]||0)+Object.values(shop.crates).reduce((sum,c)=>sum+(c[id]||0),0);
function autoProduce(r,stopped=false){if(!r||!canCraft(r)||!productionAllowed("brew",1,stopped))return false;let qty=yieldFor(r,r.mode);if(autoInventory(r.id)+qty>autoLimit(r.id)||!bagFits(qty))return false;recordProduction("brew",1,stopped);consume(r,1);changeBag(r.id,qty);return true}
const currentMix=()=>s.selection.length===2&&s.selection.every(i=>Number.isInteger(i)&&M[i])?{a:s.selection[0],b:s.selection[1]}:null;
const safePractice=()=>guidedPractice()||introActive();
const BYPRODUCTS=Object.freeze({slag:{name:"Schlacke",icon:"▣",description:"2 Stück zu 1 Glutstein wiederverwerten."},odd:{name:"Seltsamer Trank",icon:"✺",description:"1 Trank untersuchen und 3 Forschung erhalten."}});
function planExperiment(r,mode,roll=Math.random()){
 // Correct resonance is required for a first discovery. Familiar formulas
 // remain safe (imperfect output), but wrong resonance cannot earn research/XP.
 if(r&&mode===r.mode)return "success";
 if(r&&revealed(r.id))return "success";
 if(guidedPractice())return null;
 if(r)return "hint";
 return roll<.60?"slag":"odd";
}
function failureResultText(record){return Object.keys(BYPRODUCTS).filter(k=>record[k]>0).map(k=>BYPRODUCTS[k].name+" ×"+record[k]).concat(record.hint?["Falsche Resonanz ×"+record.hint]:[]).join(" · ")}
function previousMixHTML(){if(TRAINING_MODE||s.selection.length!==2||secretMix(...s.selection))return "";const prefix=[...s.selection].sort((a,b)=>a-b).join(":")+":",matches=Object.entries(shop.failedMixes).filter(([k])=>k.startsWith(prefix));return matches.length?'<p class="caption failed-mix">'+matches.map(([k,v])=>'<b>Schon versucht: '+failureResultText(v)+'</b> · '+k.split(":")[2]).join("<br>")+'</p>':""}
function failedCodexHTML(){const entries=Object.entries(shop.failedMixes).filter(([key])=>!secretMix(...key.split(":").slice(0,2).map(Number)));if(TRAINING_MODE)return "";return '<h3>Fehlversuche</h3>'+(entries.length?entries.map(([key,v])=>{const [a,b,mode]=key.split(":");return row("⚗",M[a].name+" + "+M[b].name,mode+" · "+failureResultText(v)+ (v.slag?" · "+BYPRODUCTS.slag.description:"")+(v.odd?" · "+BYPRODUCTS.odd.description:"")+(v.hint?" · Versuche eine andere Resonanz.":""))}).join(""):'<p class="caption">Noch keine aufgezeichneten Fehlversuche.</p>')}
function missingIngredients(mix,q=1){if(!mix)return [];return [...new Set([mix.a,mix.b])].filter(unlocked).map(id=>({id,qty:Math.max(0,q*((mix.a===id?1:0)+(mix.b===id?1:0))-(s.materials[id]||0))})).filter(x=>x.qty>0)}
const shortageDestination=list=>list.some(x=>!Forest.isMaterial(x.id))?"market":Forest.nodeFor(list[0]?.id)||"market";
const shortageLabel=list=>shortageDestination(list)==="market"?"Zum Markt":"Zum Wald";
const shortageText=list=>list.length===1?(list[0].qty===1?"Es fehlt ":"Es fehlen ")+list[0].qty+" "+M[list[0].id].name:"Es fehlen "+list.map(x=>x.qty+" "+M[x.id].name).join(", ");
function supplyShortage(){return shop.devices.brew?[]:missingIngredients(currentMix(),clamp(selectedBatch,1,maxBatch()))}
function brewBlockReason(q=clamp(selectedBatch,1,maxBatch())){
 const mix=currentMix();if(!mix)return "Wähle zwei Zutaten";if(!unlocked(mix.a)||!unlocked(mix.b))return "Zutat noch gesperrt";
 const missing=missingIngredients(mix,q);if(missing.length)return shortageText(missing);
 if(guidedPractice()&&(tutorialStage()!==1||currentRecipe()?.id!==1||s.mode!=="Fluss"))return "Tutorial: Mondmoos + Sternensalz · Fluss";
 if(!productionAllowed("brew",q))return "Heutiges Chargenlimit erreicht";if(!bagFits(brewSpace(q)))return "Rucksack zu voll";
 return "";
}
function canStartMix(q=1){const mix=currentMix();return !!mix&&canCraft(mix,q)}
const knownMix=r=>!!r&&template(r.id);
function brewJobLabel(d){if(!d)return "";if(d.questId==="ilvi")return "Heimweg";if(d.kind==="quest")return Story.byId(d.questId)?.recipe||"Sonderelixier";if(d.kind==="experiment"||d.kind==="base"&&!knownMix(baseRecipe(d.id)))return "Unbekanntes Gebräu";return ITEMS[d.id]?.name||"Gebräu"}
function useByproduct(kind){
 if(TRAINING_MODE||drawer!=="bag"||!Object.hasOwn(BYPRODUCTS,kind))return false;
 if(kind==="slag"){if(shop.byproducts.slag<2)return false;shop.byproducts.slag-=2;s.materials[2]++;change("Schlacke verwertet: +1 Glutstein",null,null,true)}
 else{if(shop.byproducts.odd<1)return false;shop.byproducts.odd--;s.rp+=3;change("Seltsamen Trank untersucht: +3 Forschung",null,null,true)}
 return true;
}
const canCraft=(r,q=1)=>!!r&&unlocked(r.a)&&unlocked(r.b)&&s.materials[r.a]>=q*(r.a===r.b?2:1)&&s.materials[r.b]>=q;
const dayPlan=()=>guidedPractice()?null:Campaign.activePlan(s.campaign,shop.day);
const duration=()=>Math.round(4200*Math.pow(.75,level("crucible"))*Math.pow(.88,sl("crystal")));
const tradeBonus=()=>.2*level("trade")+.12*sl("merchant");
const cappedBonus=bonus=>Math.max(0,Math.min(1,bonus));
const shopSaleBonus=()=>cappedBonus(.25+tradeBonus()+(sl("ambassador")?.25:0)+(dayPlan()?.trade||0));
const value=r=>Math.round(r.price*(1+cappedBonus(tradeBonus())));
function dailyLimits(){let d=shop.dailyLimits;if(!d||d.day!==shop.day)shop.dailyLimits=d={day:shop.day,wild:0,harvest:0,pausedBrew:0,pausedRefine:0,wholesale:{}};return d}
const wholesaleSold=id=>Math.max(0,Number(dailyLimits().wholesale?.[id])||0);
const wholesalePrice=(r,sold=wholesaleSold(r.id))=>Math.max(1,Math.floor(value(r)*.45*Math.pow(.78,sold)));
function wholesaleQuote(id,q){let r=ITEMS[id],sold=wholesaleSold(id),gold=0;for(let i=0;i<q;i++){let price=wholesalePrice(r,sold+i);if(price===1)return gold+q-i;gold+=price}return gold}
// Eine Regel für die Uhr: Geschichte, Pause, Einführung und Abend halten sie immer an; draußen steht sie nur im Modus „Ruhig“.
const dayRuns=()=>!guidedPractice()&&!introActive()&&!shop.evening&&!storyPause()&&!estate().paused&&!(world?.inCourtyard&&quietTraffic());
const clockStopped=()=>!dayRuns()||document.hidden;
const timeRules=()=>({quiet:"Ruhig: Kunden warten unbegrenzt. Draußen steht auch die Ladenuhr.",normal:"Normal: Draußen läuft die Ladenuhr weiter, aber niemand verliert die Geduld.",busy:"Geschäftig: wie Normal, ab Tag 3 mit 25 % kürzerer Geduld."})[estate().traffic]+" In Geschichten, im Wald, im Skilltree und in der Ladenpause steht immer alles still.";
const patienceRules=()=>{const p=PATIENCE,sec=v=>v/1000;return "An Tag 1–"+PATIENCE_GRACE+" warten alle "+sec(p.grace)+" s, ohne Rufverlust. Danach: Eilige "+sec(p.urgent)+" s, die meisten "+sec(p.regular)+"–"+sec(p.stockup)+" s, Geduldige "+sec(p.patient)+" s, Stammkunden und Großbestellungen "+sec(p.large)+" s. Verlorene Bestellung: −1 Ruf, bei Geschäftig −2."};
const pausedProductionLimit=key=>key==="brew"?30+3*Math.max(0,maxBatch()-3):12+3*Math.max(0,refineMax()-1);
const productionLeft=key=>Math.max(0,pausedProductionLimit(key)-(dailyLimits()[key==="brew"?"pausedBrew":"pausedRefine"]||0));
function productionAllowed(key,q,forceStopped=false){return !(forceStopped||clockStopped())||q<=productionLeft(key)}
function recordProduction(key,q,forceStopped=false){if(forceStopped||clockStopped())dailyLimits()[key==="brew"?"pausedBrew":"pausedRefine"]+=q}
const productionNote=key=>clockStopped()?'<p class="caption">Bei stehender Ladenuhr: '+productionLeft(key)+' / '+pausedProductionLimit(key)+' Chargen heute übrig. Im geöffneten Laden kannst du weiterarbeiten.</p>':"";
const resonanceKnown=id=>TEST_MODE&&s.campaign.testUnlockAll||Forest.recipeUnlocked(shop,id)||!!level("lens")||shop.resonanceVerified?.includes(id)||id===1||Campaign.events.some(e=>s.campaign.claimed.includes(e.id)&&(e.id==="mira"&&Array.isArray(shop.miraScrolls)?shop.miraScrolls:e.recipes).includes(id));
// Ein Hinweis für die Sinne: Er sagt, in welche Richtung es weitergeht, aber nie die Antwort.
const brewSense=(mode,target)=>modes.indexOf(mode)<modes.indexOf(target)?"Der Sud wird ruhig, doch etwas darin will sich noch bewegen.":"Der Sud zischt und weicht dir aus. Er wollte sanfter behandelt werden.";
const resonanceLabel=r=>resonanceKnown(r.id)?r.mode:"Resonanz unbekannt";
const resonanceHint=r=>!resonanceKnown(r.id)?(shop.resonanceHints[r.id]||""):"";
// Teure Rezepte muss das Dorf erst kennenlernen; viel vom Gleichen am selben Tag wird billiger.
const marketFactor=r=>!isBase(r.id)||r.price<60||guidedPractice()?1:(shop.day<=2?.55:shop.day<=4?.75:1)*Math.max(.6,1-.06*(shop.dayProductSales?.[r.id]||0));
const customerValue=r=>Math.round(r.price*marketFactor(r)*Folk.moodFactor(r)*(1+shopSaleBonus()));
const yieldFor=(r,mode)=>1+(r.mode===mode?1:0)+level("atelier")+2*level("master")+sl("apparatus")+sl("sanctuary")+(dayPlan()?.yield||0);
const manualYield=()=>4+2*level("satchel");
