"use strict";
// Auslage, Kunden, Verkauf.
function stock(id,requested){if(!trainingAllows(3))return;if(!ITEMS[id])return;let q=Math.min(requested,bag(id),stockCap()-total(shop.stock));if(q<=0){toast("Kein Platz oder keine Ware.");return}changeBag(id,-q);shop.stock[id]+=q;change(q+" × "+ITEMS[id].name+" eingeräumt.","shelf","+"+q+" ▥")}
function unstock(id){if(!trainingAllows(-1))return;let q=Math.min(shop.stock[id]||0,bagRoom());if(!q){toast("Rucksack voll oder keine Ware.");return}shop.stock[id]-=q;changeBag(id,q);change(q+" × "+ITEMS[id].name+" eingepackt.","shelf","−"+q+" ▥")}
// Wer ein Anliegen hat, bestellt nichts Bestimmtes. Diese Kunden berät nur der Spieler selbst.
const canServe=q=>!q.wish&&avail(q.item)>=q.qty,orderTitle=q=>q.wish?"Ein Anliegen":Kunden.title(q)?Kunden.title(q):ITEMS[q.item].name+" ×"+q.qty,orderIcon=q=>q.wish?"❋":Kunden.title(q)?"?":ITEMS[q.item].icon;
function pendingDemand(){let demand=Array(ITEMS.length).fill(0);for(let q of shop.queue)if(!q.wish)demand[q.item]+=q.qty;return demand}
function orderStockNeed(){let demand=pendingDemand();return demand.reduce((sum,want,id)=>sum+Math.min(bag(id),Math.max(0,want-shop.stock[id])),0)}
function stockOrders(silent=false){if(!trainingAllows(3))return 0;let demand=pendingDemand(),q=0,required=Math.max(0,orderStockNeed()-(stockCap()-total(shop.stock)));
 if(required){for(let i=0;i<ITEMS.length&&required>0;i++){let move=Math.min(required,Math.max(0,shop.stock[i]-demand[i]));shop.stock[i]-=move;changeBag(i,move);required-=move}}
 for(let customer of shop.queue){let id=customer.item,amount=Math.min(bag(id),Math.max(0,demand[id]-shop.stock[id]),stockCap()-total(shop.stock));if(amount>0){changeBag(id,-amount);shop.stock[id]+=amount;q+=amount}}
 if(q&&!silent)change(quantityLabel(q,"Elixier","Elixiere")+" für Bestellungen eingeräumt.","shelf","+"+q+" ▥");else if(!q&&!silent)toast("Keine offene Bestellung mit vorhandener Ware.");return q;
}
function stockAll(){if(!trainingAllows(3))return;let q=0;function add(i,requested){let size=Math.min(requested,bag(i),stockCap()-total(shop.stock));if(size>0){changeBag(i,-size);shop.stock[i]+=size;q+=size;}}let demand=Array(ITEMS.length).fill(0);for(let customer of shop.queue)demand[customer.item]+=customer.qty;for(let i=0;i<ITEMS.length;i++)add(i,Math.max(0,demand[i]-shop.stock[i]));let prev=-1;while(total(shop.stock)<stockCap()&&q!==prev){prev=q;for(let i=0;i<ITEMS.length;i++)add(i,5);}if(q)change(quantityLabel(q,"Elixier","Elixiere")+" in die Auslage gestellt.","shelf","+"+q+" ▥");else toast("Keine Ware oder Auslage voll.")}
const customerNames=["Lina","Marek","Yara","Dorian","Elara","Tarek","Iris","Niam","Rhea","Finn","Amara","Silas","Mira","Leif","Sven","Noor","Ari","Celia"];
const colors=["#9a695d","#697f9f","#82708e","#9b8a52","#567f6c","#b18b67","#6f947d","#886e4c"];
const CUSTOMER_PROFILES=Object.freeze({
 regular:{label:"",tipWindow:65000,tipRate:.10},
 urgent:{label:"Eilbestellung",tipWindow:45000,tipRate:.20},
 stockup:{label:"Vorratswunsch",tipWindow:90000,tipRate:.15},
 gift:{label:"Geschenkwunsch",tipWindow:60000,tipRate:.12},
 patient:{label:"Geduldiger Kunde",tipWindow:100000,tipRate:.08}
});
const profileFor=seq=>["regular","urgent","stockup","gift","patient"][Math.abs(seq)%5];
const quietTraffic=()=>!TRAINING_MODE&&estate().traffic==="quiet";
const patienceWarning=q=>!!q&&!quietTraffic()&&!shop.evening&&!introActive()&&!guidedPractice()&&q.patience>0&&q.patience<=30000;
const patienceText=q=>shop.evening?"Morgen":quietTraffic()?"∞":(patienceWarning(q)?"⚠ ":"")+Math.max(0,Math.ceil(q.patience/1000))+" s";
const customerPenalty=q=>q?.wish?0:shop.day<=PATIENCE_GRACE?0:Math.min(shop.rep,q?.traffic==="busy"?2:1);
function lostCustomerMessage(q,penalty){if(q.wish)return q.name+" geht leise wieder. Vielleicht ein andermal.";return q.name+(canServe(q)?" wurde nicht rechtzeitig bedient · Bestellung: ":" geht ohne ")+q.qty+" × "+ITEMS[q.item].name+(shop.day<=2?" · kein Rufverlust (Schonfrist Tag 1–2)":" · −"+penalty+" Ruf"+(penalty===0?" (bereits 0)":""))+"."}
const customerProfile=q=>CUSTOMER_PROFILES[q.profile]||CUSTOMER_PROFILES.regular;
const tipTime=q=>Math.max(0,(Number(q.tipWindow)||0)-(Number(q.waited)||0));
const tipAmount=q=>{if(tipTime(q)<=0)return 0;const r=ITEMS[q.item];return Math.max(0,Math.min(Math.round(r.price*q.qty*customerProfile(q).tipRate),2*r.price*q.qty-customerValue(r)*q.qty))};
const WORRIES=["Guten Tag! Die letzten Nächte waren lang.","Guten Tag! Bei mir zu Hause zieht es durch jede Ritze.","Guten Tag! Morgen habe ich einen schweren Weg vor mir.","Guten Tag! Meine Nachbarin schwört auf deine Fläschchen.","Guten Tag! Seit dem Regen will nichts mehr gelingen."];
function customerRequest(q){const name=ITEMS[q.item].name,qty=q.qty;
 if(q.wish)return Folk.wishOf(q).text;
 const own=Kunden.speech(q);if(own)return own;
 const past=Folk.recall(q);if(past&&q.profile!=="urgent")return past+"Heute bitte "+qty+" × "+name+".";
 if(q.forestRegular)return "Schön, dich wiederzusehen! Für den Wald brauche ich "+qty+" × "+name+".";
 if(q.profile==="urgent")return "Ich bin auf dem Sprung! "+qty+" × "+name+" wären wunderbar.";
 if(q.profile==="stockup")return "Ich fülle meine Vorräte auf. Bitte "+qty+" × "+name+".";
 if(q.profile==="gift")return "Ein Geschenk für einen Freund – bitte "+qty+" × "+name+".";
 if(q.profile==="patient")return "Ich habe Zeit. "+qty+" × "+name+" genügen mir.";
 const done=shop.story?.done||[],h=[...String(q.uid)].reduce((n,c)=>n+c.charCodeAt(0),0);
 if(h%3===0&&done.includes("lantern"))return "Seit die Waldlaterne wieder brennt, gehe ich den kurzen Weg. Ich hätte gerne "+qty+" × "+name+".";
 if(h%4===0&&done.includes("roots"))return "Die alte Esche treibt wieder aus, hast du gesehen? Bitte "+qty+" × "+name+".";
 return WORRIES[h%WORRIES.length]+" Hast du "+qty+" × "+name+"?";
}
const customerLabel=q=>[q.forestRegular?"Stammkunde · Waldrezept":"",q.qty>=5?"Großbestellung · mehr Zeit":"",q.profile?customerProfile(q).label:"",Kunden.label(q)].filter(Boolean).join(" · ");
function tipMarkup(q){return q.tipWindow&&tipText(q)?`<span class="customer-tip" data-tip="${q.uid}">${tipText(q)}</span>`:""}
function tipText(q){if(quietTraffic())return tipAmount(q)?"Trinkgeld bei schneller Bedienung":"";if(shop.evening)return "Trinkgeldfrist pausiert";const amount=tipAmount(q);return amount?"Trinkgeld +"+amount+" ◈ · "+Math.ceil(tipTime(q)/1000)+" s":tipTime(q)>0?"Verkaufsbonus ausgeschöpft":"Trinkgeldfrist vorbei"}

function spawnCustomer(){
 if((shop.evening||customerBreak())&&!guidedPractice())return false;
 if(TRAINING_MODE&&tutorialStage()<LESSONS.length){
  if(shop.queue.length||shop.served>0)return false;
  shop.queue.push({uid:"c0",name:"Lina",color:colors[0],item:1,qty:2,patience:180000});shop.customerIndex=1;return true;
 }
 if(shop.queue.length>=customerCapacity()||shop.day<3&&estate().traffic!=="busy"&&shop.queue.length>0)return false;
 let seq=shop.customerIndex++,id,qty;
 let demand=pendingDemand(),supply=r=>Math.max(0,shop.stock[r.id]+bag(r.id)-demand[r.id]);
 let stocked=ITEMS.filter(r=>supply(r)>0).sort((a,b)=>supply(b)-supply(a));
 if(!seq&&!s.known.length){id=1;qty=2}
 else{
  // Prefer existing stock, especially well-stocked products. Avoid overselling
  // a product already promised to other customers.
  let pool=[...new Set([...s.known,...shop.discovered])].filter(i=>ITEMS[i]&&(isBase(i)?template(i)||supply(ITEMS[i])>0:i<40?supply(ITEMS[i])>0||sl("refinery")>0:supply(ITEMS[i])>0));
  if(!pool.length)pool=[1];
  if(stocked.length&&Math.random()<.82){let choices=stocked.slice(0,Math.max(1,Math.min(4,stocked.length)));id=choices[Math.floor(Math.random()*choices.length)].id}
  else{let unreserved=pool.filter(i=>demand[i]===0);if(unreserved.length)pool=unreserved;id=pool[Math.floor(Math.random()*pool.length)]}
  if((shop.dayGoal.kind==="product"||shop.dayGoal.kind==="mood")&&!shop.dayRewarded&&!(shop.dayProductSales[shop.dayGoal.item]>=shop.dayTarget)&&!demand[shop.dayGoal.item])id=shop.dayGoal.item;
  qty=Enterprise.orderQty(shop,maxBatch(),!isBase(id),refineMax(),supply(ITEMS[id]));
 }
 let regular=null;
 if(!TRAINING_MODE&&!safePractice()&&Story.state(shop).done.length&&Forest.state(shop).regularDay!==shop.day){
  const pool=Forest.recipes.filter(r=>Forest.recipeUnlocked(shop,r.id)&&!shop.queue.some(q=>q.name===r.person)&&!demand[r.id]&&(supply(r)>0||[r.a,r.b].every(i=>(s.materials[i]||0)>0||Forest.isMaterial(i)&&Forest.left(shop,Forest.nodeFor(i))>0)));
  if(pool.length){regular=pool[shop.day%pool.length];id=regular.id;qty=1;Forest.state(shop).regularDay=shop.day;}
 }
 const profile=regular?"patient":safePractice()?null:profileFor(seq),trait=profile?CUSTOMER_PROFILES[profile]:null;
 if(trait&&profile==="stockup"){const ceiling=Enterprise.orderLimit(shop,maxBatch(),!isBase(id),refineMax());qty=Math.min(qty+1,ceiling,Math.max(qty,supply(ITEMS[id])||qty+1))}
 if(trait&&profile==="gift")qty=1;
 // Large orders must be orderable from existing stock; without stock a
 // regular customer can request only a manageable first production run.
 const readyStock=supply(ITEMS[id]),r=ITEMS[id];if(id>=40&&!regular)qty=Math.max(1,Math.min(qty,readyStock||1));
 if(readyStock<5)qty=Math.min(qty,Math.max(readyStock,isBase(id)?Math.min(4,Math.max(2,yieldFor(r,r.mode))):2));
 const traffic=estate().traffic,patience=regular||qty>=5?PATIENCE.large:Math.round(patienceFor(shop.day,profile)*(traffic==="busy"&&shop.day>=3?.75:1))+(Folk.has("bread")?10000:0)+Kunden.bonusWait();
 shop.queue.push(Kunden.dress({uid:"c"+seq,name:regular?.person||customerNames[seq%customerNames.length],forestRegular:!!regular,color:colors[seq%colors.length],item:id,qty,patience,traffic,...(trait?{profile,tipWindow:trait.tipWindow+(Moebel.has("mond")?20000:0),waited:0}:{})}));return true;
}
function arrived(uid){if(!world)return true;let p=world.npc.get(uid);return !!p&&!p.moving&&!!p.goal&&dist(p,p.goal)<12}
function serve(uid,byClerk=false){if(shop.evening&&!guidedPractice()){toast("Der Laden ist für heute geschlossen.");return false}if(!trainingAllows(4))return false;let q=shop.queue.find(x=>x.uid===uid);if(!q||(byClerk?shop.stock[q.item]:avail(q.item))<q.qty||q.wish||!arrived(uid))return false;Extend.emit("served",{uid,name:q.name,item:q.item,qty:q.qty,byClerk});let r=ITEMS[q.item],baseGold=q.factor===undefined?customerValue(r)*q.qty:Kunden.gold(q,q.factor),tip=byClerk?0:tipAmount(q),gold=baseGold+tip,xp=4+Math.floor((q.qty-1)/3),rp=2+Math.floor((q.qty-1)/4),rep=(isBase(q.item)?(shop.served%2?0:1):1)+Math.min(2,Math.floor((q.qty-1)/5));const fromBag=byClerk?0:Math.min(bag(q.item),q.qty);if(fromBag)changeBag(q.item,-fromBag);shop.stock[q.item]-=q.qty-fromBag;shop.queue=shop.queue.filter(x=>x.uid!==uid);s.gold+=gold;amountLedger("income",gold);s.xp+=xp;s.rp+=rp;s.sold+=q.qty;shop.served++;amountLedger("served",1);shop.rep+=rep;shop.revenue+=gold;shop.daySales++;shop.dayRevenue+=gold;shop.dayProductSales[q.item]=(shop.dayProductSales[q.item]||0)+q.qty;if(uid===selectedUid){if(world?.clearCustomer)world.clearCustomer();else selectedUid=null;if(drawer==="customer")closeDrawer()}if(world&&!world.inCourtyard){const p=world.npc?.get(uid);world.particle(p?.x??590,p?.y??412,gold?"+"+gold+" ◈":"✓");window.alchemistPlayEffect?.("sale")}const extra=Kunden.after(q);change((byClerk?"Helfer: ":"")+q.name+" kauft "+r.name+" · "+rewardText({gold:baseGold,xp,rp,rep})+(tip?" · Trinkgeld: +"+tip+" Gold":""),null,null,!byClerk);if(!byClerk&&!TRAINING_MODE){Folk.remember(q.name,q.item);if(q.folk)Folk.after(q);else if(extra)Talk.say(q.name,portrait(q),extra.say,{list:extra.list,ms:5000});else if(Gifts.sale(q))Gifts.offer();else Talk.thank(q);save()}return true}
function selectedOrder(){return shop.queue.find(q=>q.uid===selectedUid)||null}
function nearOrder(uid){if(world?.inCourtyard)return false;const p=world?.npc?.get(uid);return !!p&&dist(world.player,p)<=105&&(typeof directClear!=="function"||directClear(world.player,p))}
function selectOrder(uid){if(drawer==="customer"&&selectedUid!==uid)resetDrawerScroll();selectedUid=uid;if(drawer==="customer"&&!selectedOrder())closeDrawer();updateHUD();if(drawer==="customer")renderDrawer()}
function interactCustomer(uid,quick=false){if(!checkSaveAuthority()||!shop.queue.some(q=>q.uid===uid))return;selectedUid=uid;let q=selectedOrder();if(quick&&!Kunden.open(q)&&nearOrder(uid)&&arrived(uid)&&canServe(q)){serve(uid);return}openDrawer("customer");updateHUD();if(!TRAINING_MODE){Talk.seen(uid);Talk.greet(q)}}
function declineCustomer(uid){if(!trainingAllows(-1))return;let q=shop.queue.find(x=>x.uid===uid);if(!q)return;shop.queue=shop.queue.filter(x=>x.uid!==uid);if(!q.wish){shop.missed++;shop.dayLost++;amountLedger("lost",1)}const lostRep=customerPenalty(q);shop.rep-=lostRep;if(uid===selectedUid){if(world?.clearCustomer)world.clearCustomer();else selectedUid=null;if(drawer==="customer")closeDrawer()}change(lostCustomerMessage(q,lostRep),null,null,true)}
