"use strict";
// Ausbauten kaufen.
function cost(u){return {gold:Math.ceil(.75*u.price*Math.pow(u.step,level(u.id))),rp:Math.ceil(u.rp*Math.pow(u.step,level(u.id)))}}
function allowed(u){return shop.rep>=(u.rep||0)&&u.requires.every(id=>level(id)>0)&&(!u.all||recipes.every(r=>s.known.includes(r.id)))}
const PURCHASE_TYPES=new Set(["buy","shopbuy","staffhire","stafftrain","gardenbuild","gardenextend","buildannex","marketbuy","showcase","moebel"]);
let purchaseLockedUntil=0,purchaseDrawer=null,purchaseTimer=null;
const purchaseLockActive=()=>REAL_NOW()<purchaseLockedUntil;
function syncPurchaseLock(){
 if(!purchaseLockActive())return;
 document.querySelectorAll("[data-ui]").forEach(b=>{if(PURCHASE_TYPES.has(b.dataset.ui?.split(":")[0]))b.disabled=true});
}
function performPurchase(fn){
 if(purchaseLockActive())return false;
 purchaseDrawer=drawer;purchaseLockedUntil=REAL_NOW()+1000;
 // Der neue Stand erscheint sofort; nur die Kaufknöpfe ruhen eine Sekunde, damit kein Doppelklick zweimal kauft.
 let done;try{done=fn()}catch(err){purchaseLockedUntil=0;purchaseDrawer=null;throw err}
 if(!done){purchaseLockedUntil=0;purchaseDrawer=null;drawerHTMLCache=null;renderDrawer(true);return false}
 drawerHTMLCache=null;renderDrawer(true);updateHUD();syncPurchaseLock();window.alchemistSyncDrawerPrimary?.();
 clearTimeout(purchaseTimer);purchaseTimer=setTimeout(()=>{purchaseLockedUntil=0;purchaseDrawer=null;drawerHTMLCache=null;renderDrawer(true);updateHUD()},1000);
 return true
}
function buyLegacy(id){if(!trainingAllows(5)||TRAINING_MODE&&tutorialStage()===5&&id!=="satchel")return;let u=upgrades.find(z=>z.id===id);if(!u||!allowed(u)||level(id)>=u.max)return;let c=cost(u);if(s.gold<c.gold||s.rp<c.rp)return;s.gold-=c.gold;amountLedger("purchases",c.gold);s.rp-=c.rp;s.up[id]=level(id)+1;change(u.name+" verbessert.","research","✧");return true}
const shopCost=u=>({gold:Math.ceil(u.price*Math.pow(u.step||1,sl(u.id))),rp:Math.ceil(u.rp*Math.pow(u.step||1,sl(u.id)))});
function shopUpgradeAllowed(u){return shop.rep>=u.rep&&(!u.req||sl(u.req))&&(!u.evening||shop.evening)}
function buyShop(id){if(!trainingAllows(-1))return;let u=STORE_UP.find(z=>z.id===id);if(!u||sl(id)>=(u.max||1)||!shopUpgradeAllowed(u))return;let c=shopCost(u);if(s.gold<c.gold||s.rp<c.rp)return;s.gold-=c.gold;amountLedger("purchases",c.gold);s.rp-=c.rp;shop.up[id]=sl(id)+1;if(id==="refinery"&&!s.campaign.scrolls.includes(15))s.campaign.scrolls.push(15);if(id==="greenhouse"){if(!gardenState().built){gardenState().built=true;gardenState().beds=4}if(!s.campaign.seeds.includes(5))s.campaign.seeds.push(5)}if(id==="storage")villageState().annex=Math.max(1,villageState().annex);if(id==="warehouse")villageState().annex=Math.max(villageState().annex,Math.min(3,sl("warehouse")+1));change(u.name+(["restocker","clerk"].includes(id)?" eingestellt!":" verbessert!")+(id==="refinery"?" · Rezeptrolle: Auroradestillat.":""),"research","✦ Upgrade");return true}
// A permanent, purely decorative project. It uses existing purchase/ledger/save
// machinery, leaves the 27 normal upgrade types and all bonuses untouched.
function showcaseStage(){return Workshop.stages[Workshop.showcaseLevel(shop)]||null}
function buyShowcase(requested){
 if(!trainingAllows(-1)||!near("research"))return false;
 const st=showcaseStage();if(!st||st.level!==requested||shop.rep<st.rep||!sl(st.req)||!shop.evening||s.gold<st.gold)return false;
 s.gold-=st.gold;amountLedger("purchases",st.gold);shop.up.showcase=st.level;
 change(st.name+" fertig! Die Theke wurde umgestaltet.","research","✦");
 return true;
}
function showcaseHTML(){
 if(shop.rep<45&&!Workshop.showcaseLevel(shop))return "";
 const st=showcaseStage(),l=Workshop.showcaseLevel(shop);
 if(!st)return '<div class="showcase-card"><h3>Gildenausstattung · 3/3</h3><p>Deine Meistertheke ist vollständig ausgestattet.</p>'+Workshop.preview("showcase")+'</div>';
 const req=STORE_UP.find(u=>u.id===st.req),needs=[];
 if(shop.rep<st.rep)needs.push("Ruf "+shop.rep+"/"+st.rep);
 if(!sl(st.req))needs.push(req.name);
 if(!shop.evening)needs.push("Feierabend");
 if(s.gold<st.gold)needs.push(n(st.gold-s.gold)+" Gold fehlen");
 return '<div class="showcase-card"><h3>Gildenausstattung · '+l+'/3</h3><p class="caption">Freiwillige Verschönerung deiner Theke, ohne Verkaufs- oder Forschungsbonus.</p>'+row("✦",st.name,st.desc+(needs.length?" · Benötigt: "+needs.join(" · "):""),uiButton("showcase:"+st.level,n(st.gold)+" ◈ · Ausstatten",needs.length>0,"block secondary"))+(st.level===1?Workshop.preview("showcase"):"")+'</div>';
}
