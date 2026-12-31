"use strict";
const KEY=TEST_MODE?TEST_KEY:PRACTICE_MODE?TUTORIAL_KEY:NORMAL_KEY,SPECIAL=[
 {name:"Auroradestillat",icon:"✺",a:0,b:1,rep:5,price:58,desc:"Ein flüssiger Morgenstern."},
 {name:"Glasblüte",icon:"✿",a:2,b:6,rep:8,price:73,desc:"Eine Blüte aus schimmerndem Phönixglas."},
 {name:"Sonnenanker",icon:"☀",a:5,b:9,rep:12,price:80,desc:"Verdichtete, warme Sonnenenergie."},
 {name:"Mondperlenfluid",icon:"☾",a:3,b:12,rep:16,price:110,desc:"Das Leuchten einer nebelverhangenen Nacht."},
 {name:"Astralfaser",icon:"✵",a:7,b:8,rep:22,price:145,desc:"Silberne Fäden aus der Sternensphäre."},
 {name:"Drachenquarz",icon:"♦",a:10,b:11,rep:30,price:175,desc:"Ein Kristall mit einer glühenden Seele."},
 {name:"Traumharz",icon:"❧",a:4,b:13,rep:40,price:225,desc:"Eine seltene Erinnerung in Aether."},
 {name:"Opus Magnum",icon:"♛",a:14,b:8,rep:55,price:330,desc:"Das legendäre Meisterelixier."}
].map((r,i)=>({...r,id:15+i,idx:i}));
const EXTRA_BASE=[
 {a:5,b:0,name:"Silbertau",icon:"❧",mode:"Ruhe",price:30,desc:"Tau aus den silbernen Wurzeln des Mondwaldes."},
 {a:5,b:1,name:"Lichtseide",icon:"✶",mode:"Fluss",price:85,desc:"Weiches Licht, zu Fäden gesponnen."},
 {a:5,b:3,name:"Nebelrune",icon:"◈",mode:"Impuls",price:98,desc:"Ein Siegel, das in feinem Nebel schwebt."},
 {a:6,b:0,name:"Traumblüte",icon:"✿",mode:"Ruhe",price:118,desc:"Blüten, die nur im Traum aufgehen."},
 {a:6,b:2,name:"Nachtfeuer",icon:"♨",mode:"Impuls",price:132,desc:"Eine dunkelviolette Flamme ohne Hitze."},
 {a:6,b:5,name:"Ewigmond",icon:"☾",mode:"Fluss",price:150,desc:"Das Licht eines immerwährenden Mondes."},
 {a:7,b:1,name:"Sphärenstaub",icon:"✧",mode:"Impuls",price:195,desc:"Ein Funke aus dem oberen Firmament."},
 {a:7,b:4,name:"Kosmoskern",icon:"✷",mode:"Ruhe",price:225,desc:"Ein Miniaturkosmos in einem Kristall."},
 {a:7,b:6,name:"Sternenlotus",icon:"✺",mode:"Fluss",price:255,desc:"Ein Lotus, dessen Blätter den Nachthimmel tragen."}
].map((r,i)=>({...r,id:23+i}));
const EXTRA_SPECIAL=[
 {a:23,b:24,name:"Silberphiole",icon:"◈",rep:30,price:310,desc:"Eine zerbrechliche Phiole aus purem Silberlicht."},
 {a:25,b:7,name:"Mondspiegel",icon:"☾",rep:30,price:375,desc:"Er spiegelt den Mond auch unter Wolken."},
 {a:26,b:27,name:"Nox Aeterna",icon:"✿",rep:40,price:490,desc:"Das dunkle Leuchten einer endlosen Nacht."},
 {a:28,b:16,name:"Ewigblüte",icon:"✺",rep:40,price:610,desc:"Eine Blüte, die niemals ihre Form verliert."},
 {a:29,b:30,name:"Himmelskrone",icon:"♛",rep:70,price:800,desc:"Ein Kranz von Sternen in einer goldenen Essenz."},
 {a:31,b:26,name:"Traumkompass",icon:"✵",rep:70,price:970,desc:"Weist den Weg durch vergessene Träume."},
 {a:32,b:34,name:"Stein der Ewigkeit",icon:"◆",rep:85,price:1450,desc:"Ein Stein mit der Erinnerung tausendjähriger Wälder."},
 {a:36,b:38,name:"Prima Materia",icon:"✷",rep:100,price:2500,desc:"Das Geheimnis, aus dem alle Materie hervorgeht."}
].map((r,i)=>({...r,id:32+i,idx:8+i}));
SPECIAL.push(...EXTRA_SPECIAL);
const BASE=[...recipes,...EXTRA_BASE,...Forest.recipes],ITEMS=[...BASE,...SPECIAL].sort((a,b)=>a.id-b.id),BASE_BY_ID=Object.fromEntries(BASE.map(r=>[r.id,r]));
// Recipes are in dependency order; every ingredient of a master recipe already has a price.
for(const r of SPECIAL){const nested=[r.a,r.b].some(id=>!BASE_BY_ID[id]);r.price=Math.round((ITEMS[r.a].price+ITEMS[r.b].price)*(nested?1.5:2))}
const isBase=id=>!!BASE_BY_ID[id],baseRecipe=id=>BASE_BY_ID[id],specialIndex=id=>id<23?id-15:id-32+8;
const DAY_LENGTH=240000;

const STORE_UP=[
 {id:"window",name:"Vergoldetes Schaufenster",icon:"✧",rep:3,price:300,rp:0,desc:"Etwas kürzere Zeit zwischen Kundenbesuchen."},
 {id:"batch",name:"Doppelkessel",icon:"⚗",rep:6,price:540,rp:20,desc:"Braue bis zu fünf Chargen auf einmal."},
 {id:"supplier",name:"Liefervertrag",icon:"❧",rep:4,price:360,rp:12,desc:"20 % Rabatt beim Dorfmarkt und 30 zusätzliche Einheiten je Rohstoff pro Tag."},
 {id:"refinery",name:"Veredelungswerkstatt",icon:"✦",rep:5,price:700,rp:25,desc:"Schaltet die Veredelungswerkstatt mit dem ersten Meisterrezept Auroradestillat frei."},
 {id:"storage",name:"Großes Warenlager",icon:"▧",rep:15,price:1400,rp:45,desc:"180 statt 60 Plätze in der Auslage und bis zu acht Chargen.",req:"batch"},
 {id:"restocker",name:"Regalgehilfe",icon:"▧",rep:8,price:680,rp:25,desc:"Räumt alle 3 Sekunden die aktuelle Bestellware aus deinem Rucksack automatisch ein."},
 {id:"bottler",name:"Abfüllapparatur",icon:"⚗",rep:18,price:1250,rp:40,desc:"Fertige Elixiere landen automatisch im Rucksack, auch wenn du gerade im Laden arbeitest."},
 {id:"clerk",name:"Ladenhelfer",icon:"♟",rep:22,price:1500,rp:50,desc:"Dein angestellter Helfer steht hinter der Theke und bedient wartende Kunden automatisch aus der Auslage."},
 {id:"apparatus",name:"Meisterapparatur",icon:"♜",rep:40,price:4200,rp:90,desc:"Bis zu zehn Chargen und +1 Elixier pro Charge.",req:"storage"},
 {id:"ambassador",name:"Königliche Konzession",icon:"♛",rep:65,price:6000,rp:130,desc:"+25 % Kundenerlös (gemeinsame Bonusgrenze +100 %). Ruhiges Arbeitstempo bleibt erhalten.",req:"refinery"},
 {id:"greenhouse",name:"Silbernes Gewächshaus",icon:"❧",rep:45,price:4000,rp:100,desc:"Je Stufe schnelleres Pflanzenwachstum und +5 Zutaten pro Ernte.",max:3,step:1.35,evening:true},
 {id:"warehouse",name:"Gildenlager",icon:"▧",rep:75,price:5500,rp:120,desc:"Je Stufe +180 Plätze in der Auslage und +2 mögliche Kesselchargen.",req:"storage",max:3,step:1.35,evening:true},
 {id:"refinebatch",name:"Kaskaden-Destille",icon:"⚗",rep:90,price:7800,rp:150,desc:"Je Stufe +2 parallele Veredelungschargen.",req:"refinery",max:4,step:1.35,evening:true},
 {id:"crystal",name:"Kristallherd",icon:"✧",rep:115,price:10000,rp:190,desc:"Je Stufe 12 % kürzere Verarbeitung in beiden Geräten.",req:"apparatus",max:5,step:1.3,evening:true},
 {id:"merchant",name:"Handelskontor",icon:"◈",rep:135,price:12500,rp:240,desc:"Je Stufe +12 % Verkaufserlös bei Kunden und Großhandel (gemeinsame Bonusgrenze +100 %).",req:"ambassador",max:5,step:1.3,evening:true},
 {id:"masterstaff",name:"Gildenmeister als Helfer",icon:"♟",rep:150,price:14500,rp:270,desc:"Je Stufe schnellerer automatischer Verkauf und Einräumen.",req:"clerk",max:3,step:1.3,evening:true},
 {id:"sanctuary",name:"Sphärenlabor",icon:"♜",rep:175,price:22000,rp:325,desc:"Je Stufe +1 Elixier pro Kesselcharge.",req:"crystal",max:4,step:1.3,evening:true},
 {id:"academy",name:"Akademie der Alchemie",icon:"♛",rep:210,price:30000,rp:400,desc:"Je Stufe +25 % Forschungspunkte für erfolgreiche Produktion.",req:"sanctuary",max:3,step:1.3,evening:true}
];
const freshShop=()=>({version:2,supplyVersion:1,resourceVersion:2,enterprise:{...Enterprise.fresh(),traffic:NEW_TRAFFIC},village:Village.fresh(),story:Story.fresh(),forest:Forest.fresh(),night:Night.fresh(),gifts:Gifts.fresh(),rep:0,served:0,missed:0,milestones:[],revenue:0,stock:Array(ITEMS.length).fill(0),special:Array(SPECIAL.length).fill(0),discovered:[],up:{},devices:{brew:null,refine:null},queue:[],customerIndex:0,position:{...PLAYER_START},activeMs:0,day:1,daySales:0,dayRevenue:0,dayTarget:2,dayGoal:{kind:"customers"},dayProductSales:Array(ITEMS.length).fill(0),patienceVersion:2,dayRewarded:false,dayElapsed:0,evening:false,dayHistory:[],crates:{},lastRestock:0,lastAutoBrew:Date.now(),lastClerk:0,spawnTimer:0,first:true,resonanceVerified:[],resonanceHints:{},byproducts:{slag:0,odd:0},failedExperiments:0,failedMixes:{},dailyLimits:null,unpaidStaff:[],unpaidNext:[],wageStatement:[],ledger:{},dayLost:0});
const initial=()=>({version:1,gold:100,rp:0,xp:0,materials:[5,5,0,0,0,0,0,0,0,0,0],potions:Array(ITEMS.length).fill(0),known:[],up:{},selection:[],mode:"Fluss",job:null,last:null,lastGather:0,lastAuto:Date.now(),lastAt:Date.now(),logs:[],contracts:0,autoRecipe:null,autoLimits:{},lastBrew:null,brewBatch:1,experiments:0,sold:0,shop:freshShop(),campaign:Campaign.initial({}),tutorial:TRAINING_MODE?{step:0}:null,onboarding:TRAINING_MODE?null:newOnboarding()});
function padded(arr,len){return Array.from({length:len},(_,i)=>Math.max(0,Number(arr?.[i])||0))}
function snapshot(state){return {legacy:!state.campaign,xp:state.xp,rep:state.shop?.rep||0,day:state.shop?.day||1,known:state.known||[],discovered:state.shop?.discovered||[],materials:state.materials||[],served:state.shop?.served||0,contracts:state.contracts||0}}
function normalizeFailedMixes(raw){const result={};for(const [key,value] of Object.entries(raw&&typeof raw==="object"?raw:{})){const match=/^(\d+):(\d+):(Ruhe|Fluss|Impuls)$/.exec(key);if(!match||!M[Number(match[1])]||!M[Number(match[2])]||Number(match[1])>Number(match[2]))continue;const slag=Math.max(0,Math.floor(Number(value?.slag)||0)),odd=Math.max(0,Math.floor(Number(value?.odd)||0)),hint=Math.max(0,Math.floor(Number(value?.hint)||0));if(slag||odd||hint)result[key]={slag,odd,hint}}return result}
function failureKey(mix,mode){return Array.isArray(mix)&&mix.length===2&&mix.every(i=>Number.isInteger(i)&&M[i])?[...mix].sort((a,b)=>a-b).join(":")+":"+mode:null}
function patienceFor(day,profile){return day<=2?120000:({regular:75000,urgent:45000,stockup:90000,gift:80000,patient:120000}[profile]||75000)}
let loadedSaveRaw=null;
function load(){try{const raw=loadedSaveRaw=localStorage.getItem(KEY),d=raw&&JSON.parse(raw);if(d?.version===1&&Array.isArray(d.materials)&&d.materials.length>=5&&Array.isArray(d.potions)&&d.potions.length>=15){let base={...initial(),...d};base.shop={...freshShop(),...(d.shop||{})};base.shop.devices={brew:null,refine:null,...base.shop.devices};base.shop.story=Story.normalize(d.shop?.story);base.shop.forest=Forest.normalize(d.shop?.forest);base.shop.night=Night.normalize(d.shop?.night);base.shop.gifts=Gifts.normalize(d.shop?.gifts);base.shop.weeds=(d.shop?.weeds||[]).map(Number);base.shop.ownMixes=(d.shop?.ownMixes||[]).map(Number);base.shop.reserveDone=!!d.shop?.reserveDone;base.shop.find=d.shop?.find?{step:Number(d.shop.find.step)||0,tried:(d.shop.find.tried||[]).map(Number)}:null;const questJob=base.shop.devices.brew;if(questJob?.kind==="quest"&&(base.shop.story.active?.stage!=="brewing"||base.shop.story.active.id!==questJob.questId))base.shop.devices.brew=null;if(base.shop.story.active?.stage==="brewing"&&base.shop.devices.brew?.kind!=="quest")base.shop.story.active.stage="gather";base.shop.enterprise=Enterprise.normalize(d.shop?.enterprise,base.shop.up);base.shop.village=Village.normalize(d.shop?.village,base.shop.up);
 if(!TRAINING_MODE&&d.shop?.enterprise?.version!==2){if(!base.shop.dayRewarded&&!base.shop.evening)base.shop.dayTarget=Math.min(base.shop.dayTarget||2,targetForDay(base.shop.rep));base.shop.spawnTimer=Math.max(15000,base.shop.spawnTimer||0);base.shop.queue=base.shop.queue.map(q=>({...q,patience:Math.max(q.patience||0,300000)}));}base.materials=padded(d.materials,M.length);base.potions=padded(d.potions,ITEMS.length);base.shop.stock=padded(d.shop?.stock,ITEMS.length);base.shop.special=padded(d.shop?.special,SPECIAL.length);if(!TRAINING_MODE&&d.shop?.resourceVersion!==2){let converted=0;for(let i=0;i<base.shop.enterprise.garden.plots.length;i++){const p=base.shop.enterprise.garden.plots[i];if(p&&!isPlant(p.material)){const q=Enterprise.cropYield(p.material,base.shop.up.greenhouse||0,p.watered);base.materials[p.material]+=q;converted+=q;base.shop.enterprise.garden.plots[i]=null}}base.shop.resourceVersion=2;if(converted)base.logs.unshift({text:"Gartenumstellung: "+converted+" Mineralien aus alten Beeten geerntet und sicher in den Rucksack gelegt.",time:Date.now()});}base.shop.dayElapsed=d.shop?.dayElapsed??((d.shop?.activeMs||0)%210000);base.campaign=Campaign.normalize(d.campaign,{...snapshot(d),legacy:!d.campaign&&!TRAINING_MODE,testMode:TEST_MODE});if(TEST_MODE&&base.campaign.testUnlockAll&&d.materials.length<11){for(const i of [8,9,10])base.materials[i]=Math.max(8,base.materials[i]||0);base.known=[...new Set([...(base.known||[]),...Forest.recipes.map(r=>r.id)])]}if(!TRAINING_MODE&&d.shop&&!d.shop.supplyVersion){for(let i=0;i<5;i++)if(base.xp>=M[i].xp)base.materials[i]+=12;base.logs.unshift({text:"Neue Versorgung: 12 zusätzliche Rohstoffe je freigeschaltetem Material zum Update.",time:Date.now()});base.shop.supplyVersion=1}if(!d.shop?.dayTarget)base.shop.dayTarget=targetForDay(base.shop.rep);if(!d.campaign&&!TRAINING_MODE)base.logs.unshift({text:"Neue Reise: Besuche den Hof. Dein Labor, Ruf und alle bisherigen Entdeckungen bleiben erhalten.",time:Date.now()});if(!TRAINING_MODE){base.onboarding=normalizeOnboarding(d);if(PRACTICE_MODE&&!d.onboarding&&d.tutorial)base.onboarding.step=Math.max(0,Math.min(INTRO_COUNT,Math.floor(Number(d.tutorial.step)||0)));if(base.shop.enterprise.garden.built&&!base.campaign.seeds.includes(5))base.campaign.seeds.push(5);if(base.shop.up.refinery&&!base.campaign.scrolls.includes(15))base.campaign.scrolls.push(15)}base.shop.resonanceVerified=Array.isArray(d.shop?.resonanceVerified)?[...new Set(d.shop.resonanceVerified.filter(isBase))]:[];if(d.last?.perfect&&isBase(d.last.id)&&!base.shop.resonanceVerified.includes(d.last.id))base.shop.resonanceVerified.push(d.last.id);base.shop.resonanceHints=d.shop?.resonanceHints&&typeof d.shop.resonanceHints==="object"?d.shop.resonanceHints:{};base.shop.byproducts={slag:Math.max(0,Math.floor(Number(d.shop?.byproducts?.slag)||0)),odd:Math.max(0,Math.floor(Number(d.shop?.byproducts?.odd)||0))};base.shop.failedExperiments=Math.max(0,Math.floor(Number(d.shop?.failedExperiments)||0));base.shop.failedMixes=normalizeFailedMixes(d.shop?.failedMixes);base.shop.dayProductSales=padded(d.shop?.dayProductSales,ITEMS.length);if(!d.shop?.dayGoal||!["customers","product","revenue","perfect"].includes(d.shop.dayGoal.kind)||(d.shop.dayGoal.kind==="product"&&!ITEMS[d.shop.dayGoal.item]))base.shop.dayGoal={kind:"customers"};if(!d.shop?.patienceVersion)base.shop.queue=base.shop.queue.map(q=>({...q,patience:Math.max(1,Math.min(Number(q.patience)||patienceFor(base.shop.day,q.profile),patienceFor(base.shop.day,q.profile)))}));if((d.shop?.patienceVersion||0)<2)base.shop.queue=base.shop.queue.map(q=>q.qty>=5?({...q,patience:Math.max(Number(q.patience)||0,180000)}):q);base.shop.patienceVersion=2;base.gold=Math.max(0,Number(base.gold)||0);
 let memory=d.lastBrew,oldJob=base.shop.devices.brew,oldRecipe=oldJob&&baseRecipe(oldJob.id);
 if(!memory&&oldRecipe&&["Ruhe","Fluss","Impuls"].includes(oldJob.mode))memory={mix:[oldRecipe.a,oldRecipe.b],mode:oldJob.mode,batch:oldJob.q};
 base.lastBrew=memory&&Array.isArray(memory.mix)&&memory.mix.length===2&&memory.mix.every(i=>Number.isInteger(i)&&M[i])&&["Ruhe","Fluss","Impuls"].includes(memory.mode)?{mix:memory.mix.slice(),mode:memory.mode,batch:Math.max(1,Math.min(50,Math.floor(Number(memory.batch)||1)))}:null;
 base.brewBatch=Math.max(1,Math.min(50,Math.floor(Number(d.brewBatch)||base.lastBrew?.batch||1)));
 if(!d.lastBrew&&base.lastBrew&&!base.selection?.length){base.selection=base.lastBrew.mix.slice();base.mode=base.lastBrew.mode}
base.autoLimits=base.autoLimits&&typeof base.autoLimits==="object"?base.autoLimits:{};base.shop.unpaidStaff=Array.isArray(base.shop.unpaidStaff)?base.shop.unpaidStaff:[];base.shop.unpaidNext=Array.isArray(base.shop.unpaidNext)?base.shop.unpaidNext:[];base.shop.wageStatement=Array.isArray(base.shop.wageStatement)?base.shop.wageStatement:[];base.shop.ledger=base.shop.ledger&&typeof base.shop.ledger==="object"?base.shop.ledger:{};return base}}catch(e){console.warn("Spielstand konnte nicht gelesen werden",e)}return initial()}

let s=load(),shop=s.shop,drawer=null,world=null,storageOK=true,toastTimer,selectedBatch=s.brewBatch||1,stockQty=5,lastWall=Date.now(),lastHUD=0,lastSave=0,needsDrawer=false,previousArrivals="",selectedUid=null,selectedRefineBatch=1,focusedRefine=null,drawerHTMLCache=null,drawerKey=null,backgroundTick=false,drawerDirty=false,drawerInteractionUntil=0,recipeExpanded=false,recipeQuery="",recipeListKey=null;
const modes=["Ruhe","Fluss","Impuls"],ranks=[[0,"Lehrling"],[35,"Adept"],[75,"Geselle"],[125,"Forscher"],[200,"Magister"],[350,"Meister"],[600,"Großalchemist"],[1000,"Hochmeister"],[1800,"Runengelehrter"],[3000,"Erzalchemist"],[5000,"Sphärenmeister"],[8000,"Großmagister"],[13000,"Hüter der Materie"]],shopRanks=[[0,"Kleiner Laden"],[5,"Bekannte Apotheke"],[12,"Beliebtes Atelier"],[25,"Gildenhaus"],[50,"Meisterapotheke"],[90,"Königlicher Alchemist"],[150,"Legendäre Manufaktur"],[200,"Sphärenkontor"],[260,"Akademie"],[350,"Großgilde"],[500,"Hof der Meister"]];
// Derived ranks are initialized from the saved progress, so a reload does not replay old ranks.
const rankName=(table,score,served=shop.served)=>table.filter((r,i)=>score>=r[0]&&(table!==ranks||served>=(i===0?0:i===1?1:5))).at(-1)[1];
let announcedRank=rankName(ranks,s.xp),announcedShopRank=rankName(shopRanks,shop.rep);
const celebrate=(type,title,detail)=>{if(!TRAINING_MODE)Celebration.enqueue(type,title,detail)};
function checkRankCelebrations(){if(TRAINING_MODE)return;let a=rankName(ranks,s.xp),b=rankName(shopRanks,shop.rep);if(a!==announcedRank){const up=ranks.findIndex(r=>r[1]===a)>ranks.findIndex(r=>r[1]===announcedRank);announcedRank=a;if(up)celebrate("rank",a,n(s.xp)+" EP");}if(b!==announcedShopRank){const up=shopRanks.findIndex(r=>r[1]===b)>shopRanks.findIndex(r=>r[1]===announcedShopRank);announcedShopRank=b;if(up)celebrate("rank",b,n(shop.rep)+" Ladenruf");}}
const n=x=>Math.floor(Number(x)||0).toLocaleString("de-DE");
const level=id=>s.up[id]||0,sl=id=>shop.up[id]||0,unlocked=i=>!!M[i]&&(TRAINING_MODE?i<5&&s.xp>=M[i].xp:Forest.isMaterial(i)?(Forest.available(shop,Forest.nodeFor(i))||TEST_MODE&&s.campaign.testUnlockAll):Campaign.unlockedMaterial(s.campaign,i));
const total=a=>a.reduce((x,y)=>x+y,0),stockCap=()=>(sl("storage")?180:60)+180*sl("warehouse");
const bag=id=>Number(isBase(id)?s.potions[id]:shop.special[specialIndex(id)])||0,changeBag=(id,v)=>{if(isBase(id))s.potions[id]=bag(id)+v;else if(ITEMS[id])shop.special[specialIndex(id)]=bag(id)+v}
const avail=id=>(shop.stock[id]||0)+bag(id);
const template=id=>revealed(id)&&(id===1||!(shop.ownMixes||[]).includes(id)||Forest.recipeUnlocked(shop,id)||Campaign.events.some(e=>s.campaign.claimed.includes(e.id)&&e.recipes.includes(id)));;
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
const BYPRODUCTS=Object.freeze({slag:{name:"Schlacke",icon:"◆",description:"2 Stück zu 1 Glutstein wiederverwerten."},odd:{name:"Seltsamer Trank",icon:"✺",description:"1 Trank untersuchen und 3 Forschung erhalten."}});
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
function previousMixHTML(){if(TRAINING_MODE||s.selection.length!==2)return "";const prefix=[...s.selection].sort((a,b)=>a-b).join(":")+":",matches=Object.entries(shop.failedMixes).filter(([k])=>k.startsWith(prefix));return matches.length?'<p class="caption failed-mix">'+matches.map(([k,v])=>'<b>Schon versucht: '+failureResultText(v)+'</b> · '+k.split(":")[2]).join("<br>")+'</p>':""}
function failedCodexHTML(){const entries=Object.entries(shop.failedMixes);if(TRAINING_MODE)return "";return '<h3>Fehlversuche</h3>'+(entries.length?entries.map(([key,v])=>{const [a,b,mode]=key.split(":");return row("⚗",M[a].name+" + "+M[b].name,mode+" · "+failureResultText(v)+ (v.slag?" · "+BYPRODUCTS.slag.description:"")+(v.odd?" · "+BYPRODUCTS.odd.description:"")+(v.hint?" · Versuche eine andere Resonanz.":""))}).join(""):'<p class="caption">Noch keine aufgezeichneten Fehlversuche.</p>')}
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
function brewJobLabel(d){if(!d)return "";if(d.kind==="quest")return Story.byId(d.questId)?.recipe||"Sonderelixier";if(d.kind==="experiment"||d.kind==="base"&&!knownMix(baseRecipe(d.id)))return "Unbekanntes Gebräu";return ITEMS[d.id]?.name||"Gebräu"}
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
const clockStopped=()=>guidedPractice()||introActive()||shop.evening||customerBreak()||document.hidden;
const pausedProductionLimit=key=>key==="brew"?30+3*Math.max(0,maxBatch()-3):12+3*Math.max(0,refineMax()-1);
const productionLeft=key=>Math.max(0,pausedProductionLimit(key)-(dailyLimits()[key==="brew"?"pausedBrew":"pausedRefine"]||0));
function productionAllowed(key,q,forceStopped=false){return !(forceStopped||clockStopped())||q<=productionLeft(key)}
function recordProduction(key,q,forceStopped=false){if(forceStopped||clockStopped())dailyLimits()[key==="brew"?"pausedBrew":"pausedRefine"]+=q}
const productionNote=key=>clockStopped()?'<p class="caption">Bei stehender Ladenuhr: '+productionLeft(key)+' / '+pausedProductionLimit(key)+' Chargen heute übrig. Im geöffneten Laden kannst du weiterarbeiten.</p>':"";
const resonanceKnown=id=>TEST_MODE&&s.campaign.testUnlockAll||Forest.recipeUnlocked(shop,id)||!!level("lens")||shop.resonanceVerified?.includes(id)||id===1||Campaign.events.some(e=>s.campaign.claimed.includes(e.id)&&(e.id==="mira"&&Array.isArray(shop.miraScrolls)?shop.miraScrolls:e.recipes).includes(id));
const resonanceLabel=r=>resonanceKnown(r.id)?r.mode:"Resonanz unbekannt";
const resonanceHint=r=>!resonanceKnown(r.id)?(shop.resonanceHints[r.id]||""):"";
// Teure Rezepte muss das Dorf erst kennenlernen; viel vom Gleichen am selben Tag wird billiger.
const marketFactor=r=>!isBase(r.id)||r.price<60||guidedPractice()?1:(shop.day<=2?.55:shop.day<=4?.75:1)*Math.max(.6,1-.06*(shop.dayProductSales?.[r.id]||0));
const customerValue=r=>Math.round(r.price*marketFactor(r)*(1+shopSaleBonus()));
const yieldFor=(r,mode)=>1+(r.mode===mode?1:0)+level("atelier")+2*level("master")+sl("apparatus")+sl("sanctuary")+(dayPlan()?.yield||0);
const manualYield=()=>4+2*level("satchel");
function chooseDayGoal(day,rep){
 const tier=Math.floor(rep/30),kind=["customers","product","revenue","perfect"][(day-1)%4],pool=BASE.filter(r=>r.id<40&&template(r.id)&&unlocked(r.a)&&unlocked(r.b));
 const item=(pool.length?pool[(day+Math.floor(rep/15))%pool.length]:baseRecipe(1)).id;
 const target=kind==="customers"?targetForDay(rep):kind==="product"?3+Math.min(9,tier):kind==="revenue"?Math.max(50+Math.floor(rep*4),Math.min(600,Math.round(((shop.dayHistory||[]).slice(-1)[0]?.revenue||0)*.6))):1+Math.min(4,Math.floor(rep/60));
 shop.dayTarget=target;shop.dayGoal={kind,item,gold:24+6*tier,rp:3+tier};shop.dayProductSales=Array(ITEMS.length).fill(0);
}
function goalInfo(){
 const g=shop.dayGoal||{kind:"customers"},target=Math.max(1,shop.dayTarget),perfect=g.kind==="perfect",failed=perfect&&shop.dayLost>0;
 const label=g.kind==="product"?ITEMS[g.item].name+" verkaufen":g.kind==="revenue"?"Gold Ladenumsatz":perfect?"Keine Bestellung verlieren":"Kunden heute bedienen";
 const progress=g.kind==="product"?(shop.dayProductSales[g.item]||0):g.kind==="revenue"?shop.dayRevenue:failed?0:shop.daySales;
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
  const raw=JSON.stringify(s);localStorage.setItem(KEY,raw);lastSavedRaw=raw;storageOK=true;
 }catch(e){storageOK=false}
 if($("saveText"))$("saveText").textContent=storageOK?(TRAINING_MODE?"Übungsstand gespeichert":"Lokal gespeichert"):"Speichern nicht möglich";
 return storageOK;
}
window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null)checkSaveAuthority()});
function log(text){s.logs.unshift({text,time:Date.now()});s.logs=s.logs.slice(0,30)}
// Record notices immediately; never overwrite a reward before its display time.
const rewardText=w=>[["gold","Gold"],["rp","Forschung"],["xp","EP"],["rep","Ruf"]].filter(([k])=>w[k]>0).map(([k,label])=>"+"+n(w[k])+" "+label).concat((w.materials||[]).map(m=>"+"+m.qty+" "+M[m.id].name)).join(" · ");
const quantityLabel=(qty,singular,plural)=>qty+" "+(qty===1?singular:plural);
const noticesPending=[],noticeHistory=[];let currentNotice=null;
function showNotice(entry){
 currentNotice=entry;$("toast").textContent=entry.text;$("toast").classList.add("show");
 window.alchemistShowNotice?.(entry.text,entry.reward);clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{currentNotice=null;const next=noticesPending.shift();if(next)showNotice(next);else{$("toast").classList.remove("show");window.alchemistShowNotice?.("")}},entry.reward?4200:2800);
}
function toast(text,{reward=false}={}){
 text=String(text);noticeHistory.unshift(text);if(noticeHistory.length>40)noticeHistory.pop();window.alchemistNotice?.(text);const entry={text,reward};
 if(!currentNotice){showNotice(entry);return}
 // Rewards take priority; ordinary notices are queued separately, never erase a visible reward.
 if(reward){const i=noticesPending.findIndex(e=>!e.reward);noticesPending.splice(i<0?noticesPending.length:i,0,entry)}
 else if(currentNotice.text!==text&&!noticesPending.some(e=>e.text===text)){if(noticesPending.filter(e=>!e.reward).length>=12){const i=noticesPending.findIndex(e=>!e.reward);noticesPending.splice(i,1)}noticesPending.push(entry)}
}
function rewardNotice(text){log(text);toast(text,{reward:true})}
function trainingAllows(step){if(!TRAINING_MODE||tutorialStage()>=LESSONS.length||tutorialStage()===step)return true;toast("Schließe zuerst den aktuellen Tutorialschritt ab.");return false}
const MILESTONES=[
 {id:"first-brew",title:"Erstes Elixier",desc:"Braue und hole dein erstes Elixier ab.",goal:1,value:()=>s.experiments,gold:10,rp:2},
 {id:"first-sale",title:"Ein zufriedener Kunde",desc:"Bediene deinen ersten Kunden.",goal:1,value:()=>shop.served,gold:15,rp:3},
 {id:"first-upgrade",title:"Investiere in dein Labor",desc:"Kaufe den verstärkten Sammelkorb.",goal:1,value:()=>level("satchel"),gold:10,rp:0,go:"research"},
 {id:"known-shop",title:"Bekannt im Viertel",desc:"Erreiche 5 Ladenruf.",goal:5,value:()=>shop.rep,gold:40,rp:8},
 {id:"refinery",title:"Veredelungswerkstatt",desc:"Erforsche die Veredelungswerkstatt.",goal:1,value:()=>sl("refinery"),gold:30,rp:8,go:"research"},
 {id:"special",title:"Meister der Essenzen",desc:"Entdecke dein erstes Meisterelixier.",goal:1,value:()=>shop.discovered.length,gold:50,rp:10,go:"refine"},
 {id:"helper",title:"Dein erster Mitarbeiter",desc:"Stelle einen beliebigen Helfer ein.",goal:1,value:()=>Enterprise.roster(shop).length,gold:70,rp:12,go:"research"},
 {id:"codex",title:"Meister des alten Kodex",desc:"Entdecke alle 23 ursprünglichen Rezepturen.",goal:23,value:()=>s.known.filter(id=>id<15).length+shop.discovered.filter(id=>id<23).length,gold:200,rp:35},
 {id:"royal",title:"Königliche Konzession",desc:"Erwerbe die königliche Konzession.",goal:1,value:()=>sl("ambassador"),gold:350,rp:50,go:"research"},
 {id:"first-shipment",title:"Ein guter Ruf reist weit",desc:"Gib deinen ersten Fernauftrag am Briefkasten ab.",goal:1,value:()=>s.campaign.completed.length,gold:100,rp:15,go:"mailbox"},
 {id:"master-rank",title:"Großmeister des Handels",desc:"Erreiche 150 Ladenruf.",goal:150,value:()=>shop.rep,gold:1400,rp:150},
 {id:"rare-crops",title:"Kenner der Sphären",desc:"Schalte alle acht Rohstoffe bei Besuchern frei.",goal:8,value:()=>M.filter((_,i)=>unlocked(i)).length,gold:2000,rp:200,go:"visitor"},
 {id:"all-codex",title:"Hüter des vollständigen Kodex",desc:"Stelle alle 40 ursprünglichen Rezepturen mindestens einmal her.",goal:40,value:()=>s.known.filter(id=>id<40).length+shop.discovered.length,gold:10000,rp:1000},
 {id:"legacy-500",title:"Eine Legende der Gilde",desc:"Erreiche 500 Ruf.",goal:500,value:()=>shop.rep,gold:30000,rp:2000}
];
function campaignStats(){return snapshot(s)}
function currentVisitor(){return TRAINING_MODE?null:Campaign.nextVisitor(s.campaign,campaignStats())}
function refreshVisitor(){
 if(!world||!world.setVisitorState)return;
 const v=currentVisitor(),available=!!v&&!introActive();world.setVisitorState(!!v,v?.name||"");
 const button=$("visitorAlert");if(button){button.hidden=!available||!!world?.inCourtyard;button.textContent=available?"✦ "+v.name+" wartet im Hof":""}
 document.querySelectorAll("[data-visitor-shortcut]").forEach(b=>{b.hidden=!available;const label=b.querySelector("span");if(label)label.textContent=available?v.name+" · Zum Besucher":"Zum Besucher"});
 const goal=$("earlyGoal"),g=nextMajorGoal();if(goal){goal.hidden=!g||shop.day>5||!button?.hidden||!!world?.inCourtyard;goal.textContent=g?"✦ "+g.title:"";if(g)goal.dataset.ui=g.action}
 if(available&&shop.visitorNotice!==v.id){shop.visitorNotice=v.id;toast(v.name+" wartet im Hof · neue Nachricht oder Rezeptrolle.")}
}
function studyForDay(){
 if(TRAINING_MODE||introActive()||shop.day<3||shop.day>13)return null;
 if(shop.study?.day===shop.day&&(shop.study.kind==="garden"||baseRecipe(shop.study.id)))return shop.study;
 const pool=BASE.filter(r=>!s.known.includes(r.id)&&unlocked(r.a)&&unlocked(r.b));
 if(gardenState().built&&shop.day>=5&&([5,8,11].includes(shop.day)||!pool.length))return shop.study={day:shop.day,kind:"garden",done:false};
 if(!pool.length)return null;
 // Prefer an affordable combination, especially the free recovery recipe.
 pool.sort((a,b)=>{const score=r=>missingIngredients(r,1).length?1:0;return score(a)-score(b)||a.id-b.id});
 const first=pool.find(r=>r.id===0),r=first||pool[0];
 return shop.study={day:shop.day,kind:"experiment",id:r.id,done:false};
}
function studyReward(id){
 const st=shop.study;if(!st||st.day!==shop.day||st.done||(st.kind==="garden"?id!=="garden":st.id!==id))return false;
 st.done=true;s.gold+=14;amountLedger("income",14);s.rp+=3;rewardNotice("Laboraufgabe abgeschlossen: +14 Gold · +3 Forschung");return true
}
function studyHTML(){
 const st=studyForDay();if(!st)return "";
 if(st.done)return '<div class="lab-task"><b>Laboraufgabe ✓</b><small>Heute erledigt. Morgen wartet eine neue Idee.</small></div>';
 if(st.kind==="garden")return '<div class="lab-task"><div><b>Gartentag · Ernteprobe</b><small>Ernte heute einmal selbst ein reifes Beet. +14 Gold / +3 Forschung.</small></div>'+uiButton("go:greenhouse","Zum Gewächshaus",false,"small secondary")+'</div>';
 const r=baseRecipe(st.id);return '<div class="lab-task"><div><b>Laboraufgabe · neue Mischung</b><small>'+M[r.a].name+' + '+M[r.b].name+' · Resonanz selbst erproben · +14 Gold / +3 Forschung</small></div>'+uiButton("study","Experiment vorbereiten",false,"small secondary")+'</div>'
}
// Renewable but bounded research-and-plant sink: no extra yield, gold or XP.
const FOCUS_COST={rp:25,moos:12,uses:3,factor:.7};
const focusCharges=()=>Math.max(0,Math.min(FOCUS_COST.uses,Math.floor(Number(shop.focus?.left)||0)));
function activateFocus(){
 if(TRAINING_MODE||introActive()||shop.day<5||drawer!=="brew"||!near("brew")||shop.focus?.day===shop.day||focusCharges()||s.rp<FOCUS_COST.rp||s.materials[0]<FOCUS_COST.moos)return false;
 s.rp-=FOCUS_COST.rp;s.materials[0]-=FOCUS_COST.moos;shop.focus={day:shop.day,left:FOCUS_COST.uses};change("Katalysator angesetzt: drei manuelle Kesselvorgänge 30 % schneller.");return true
}
function focusHTML(){
 if(TRAINING_MODE||introActive()||shop.day<5)return "";
 const left=focusCharges(),claimed=shop.focus?.day===shop.day;
 return '<div class="jobbox lab-focus"><h3>Katalysator</h3><p>12 Mondmoos + 25 Forschung · die nächsten drei manuellen Kesselvorgänge sind 30 % schneller. Höchstens einmal pro Tag; Restladungen bleiben erhalten.</p><p>'+ (left?left+' Ladungen übrig':claimed?'Heute bereits hergestellt.':'Noch kein Katalysator aktiv.')+'</p>'+uiButton("laborfocus","Katalysator herstellen",!!left||claimed||s.rp<25||s.materials[0]<12,"block secondary")+'</div>'
}
function recoveryHTML(){
 if(introActive()||TRAINING_MODE||s.known.includes(0)||s.gold>=marketCost(1,1)||s.materials[1]>0)return "";
 return '<div class="lab-task"><div><b>Kein Gold für Sternensalz?</b><small>Mit zwei Mondmoos lässt sich eine andere Rezeptur entdecken. Sammle täglich deinen kostenlosen Mondmoos-Vorrat und probiere die Resonanzen.</small></div>'+uiButton(s.materials[0]<2&&canGather()?"go:herbs":"prepare:0:1",s.materials[0]<2&&canGather()?"Mondmoos sammeln":"Mondmoos-Experiment",false,"small secondary")+'</div>'
}
function campaignHUDHTML(){let p=Campaign.progress(s.campaign,campaignStats()),o=p.openOrders[0];return `<h4>Chronik · ${p.chapter.name}</h4><div class="campaign-card"><strong>${p.complete?"Chronik abgeschlossen":p.visitor?"Ein Besucher wartet im Hof":o?o.title:"Setze deine Reise fort"}</strong><p>${p.deliveries}/${p.totalDeliveries} Fernaufträge · ${p.visitors}/${p.totalVisitors} Besucher</p>${uiButton(p.visitor?"go:visitor":o?"contracts":"letters",p.visitor?"Zum Besucher":o?"Fernauftrag ansehen":"Nächste Freischaltung",false,"block secondary")}</div>`}
function requirementsHTML(p){if(!p.next)return `<p>Alle Reisenden haben dich besucht.</p>`;if(p.visitor)return `<p>Ein Reisender ist im Vorhof und möchte dich sprechen.</p>${uiButton("go:visitor","Zum Besucher gehen",false,"block")}`;let r=p.requirements;return `<p>Ein weiterer Reisender wird auf dich aufmerksam, sobald du diese Ziele erfüllst:</p><div class="requirement-list"><div>${shop.day>=r.day?"✓":"○"} Tag ${r.day} <span>${shop.day}/${r.day}</span></div><div>${shop.rep>=r.rep?"✓":"○"} Ladenruf ${r.rep} <span>${shop.rep}/${r.rep}</span></div>${r.after.map(o=>`<div>${o.done?"✓":"○"} ${o.title}</div>`).join("")}</div>${r.after.some(o=>!o.done)?uiButton("contracts","Fernaufträge prüfen",false,"block secondary"):shop.day<r.day?uiButton("daybook","Tagesbuch öffnen",false,"block secondary"):""}`}
function lettersHTML(){let p=Campaign.progress(s.campaign,campaignStats());return `<div class="campaign-hero"><span class="eyebrow">KAPITEL ${p.chapterIndex+1} VON ${p.totalChapters}</span><h3>${p.chapter.name}</h3><p>${p.chapter.desc}</p><div class="list-progress"><i style="width:${100*p.visitors/p.totalVisitors}%"></i></div><p>${p.visitors}/${p.totalVisitors} Besucher · ${p.deliveries}/${p.totalDeliveries} Fernaufträge</p></div><div class="jobbox">${requirementsHTML(p)}</div><h3>Deine erhaltenen Rollen</h3>${Campaign.events.filter(e=>s.campaign.claimed.includes(e.id)).slice().reverse().map(e=>row("▤",e.title,e.name+" · "+(grantedVisitorRecipes(e).map(id=>ITEMS[id].name).join(", ")||"Keine neue Rezeptrolle")+(e.materials.length?" · Neue Rohstoffe: "+e.materials.map(i=>M[i].name).join(", "):""))).join("")||'<p class="caption">Noch keine Besucher gesprochen. Mira wartet schon draußen.</p>'}${uiButton("codex","Alle bekannten Rezepte im Kodex",false,"block secondary")}`}
function alreadyDiscovered(id){return isBase(id)?s.known.includes(id)&&template(id):shop.discovered.includes(id)||id===SPECIAL[0].id&&!!shop.up.refinery}
function visitorRepeatCount(e){return e.recipes.filter(alreadyDiscovered).length}
function newVisitorRecipes(e){return e.id==="mira"?e.recipes.filter(id=>!(isBase(id)?template(id):revealed(id))):e.recipes.filter(id=>!alreadyDiscovered(id))}
function grantedVisitorRecipes(e){return e.id==="mira"&&Array.isArray(shop.miraScrolls)?shop.miraScrolls:e.recipes}
function visitorHTML(){let e=currentVisitor();if(!e)return '<div class="empty">Heute wartet niemand hier. Im Journal erfährst du, wann der nächste Besucher kommt.</div>'+uiButton("letters","Chronik ansehen",false,"block secondary");return `<div class="visitor-portrait"><img src="${Characters.src(e.id)}" alt=""><div><span class="eyebrow">BESUCH</span><h3>${e.name}</h3><strong>${e.title}</strong></div></div><div class="visitor-dialogue" data-speaker="${e.id}" data-name="${e.name}"><p aria-label="„${e.text.replace(/"/g,"&quot;")}“">„${e.text}“</p><div class="voice-actions"><button type="button" class="btn secondary voice-skip" data-voice-skip hidden>Text sofort anzeigen</button><button type="button" class="btn secondary voice-replay" data-voice-replay>Wiederholen</button></div></div><details class="visitor-gifts"><summary>Geschenke ansehen</summary>${rewardText(e.reward)?`<p class="caption">${rewardText(e.reward)}</p>`:""}${e.materials.map(i=>row(M[i].icon,M[i].name,isPlant(i)?"Saatgut · im Gewächshaus anbauen":"Mineral · ab jetzt am Dorfmarkt erhältlich")).join("")}${(e.id==="mira"?newVisitorRecipes(e):e.recipes).map(id=>row("▤",ITEMS[id].name, alreadyDiscovered(id)?"Bereits entdeckt · stattdessen +40 Forschung":isBase(id)?"Grundrezept auf einer Rolle":"Meisterrezept auf einer Rolle")).join("")+(e.id==="mira"&&visitorRepeatCount(e)?row("✧","Bereits entdeckte Rezepte","stattdessen +"+40*visitorRepeatCount(e)+" Forschung"):"")+(e.id==="mira"&&!newVisitorRecipes(e).length?'<p class="caption">Du kennst bereits alle ihre Formeln.</p>':"")}</details>${uiButton("claimvisitor:"+e.id,"Geschenke annehmen",false,"block")}`}
function claimVisitor(id){if(!near("visitor")||TRAINING_MODE)return false;let r=Campaign.claim(s.campaign,id,campaignStats());if(!r)return false;let e=r.event,duplicates=visitorRepeatCount(e),granted=newVisitorRecipes(e);if(e.id==="mira"){shop.miraScrolls=granted.slice();r.state.scrolls=r.state.scrolls.filter(id=>!e.recipes.includes(id)||s.campaign.scrolls.includes(id)||granted.includes(id))}s.campaign=r.state;let reward={...e.reward,rp:e.reward.rp+40*duplicates};s.gold+=reward.gold;amountLedger("income",reward.gold);s.rp+=reward.rp;s.xp+=reward.xp;for(let m of reward.materials)s.materials[m.id]=(s.materials[m.id]||0)+m.qty;
 change(e.name.split(" · ")[0]+": "+quantityLabel(granted.length,"Rezeptrolle","Rezeptrollen")+(duplicates?" · "+quantityLabel(duplicates,"bereits entdecktes Rezept","bereits entdeckte Rezepte")+" (+ "+(40*duplicates)+" Forschung enthalten)":"")+(e.materials.length?" · Freigeschaltet: "+e.materials.map(i=>M[i].name).join(", "):"")+(rewardText(reward)?" · "+rewardText(reward):""),null,null,true);openDrawer("letters");Talk.say(e.name.split(" · ")[0],Characters.src(e.id),"Im Geschenk war:",{list:[...granted.map(i=>"▤ Rezept: "+ITEMS[i].name),...reward.materials.map(m=>M[m.id].icon+" "+m.qty+" × "+M[m.id].name),...e.materials.map(i=>"❧ Freigeschaltet: "+M[i].name),rewardText(reward)].filter(Boolean),actions:[{id:"close",label:"Danke!"}]});return true}
const crateFor=id=>shop.crates[id]||{};
const storedForOrder=id=>villageState().bins[id]||0;
const looseForOrder=id=>bag(id)+(shop.stock[id]||0)+storedForOrder(id);
function availableForOrder(o,id){return (crateFor(o.id)[id]||0)+looseForOrder(id)}
function activeOrder(id){return Campaign.orders(s.campaign).find(o=>o.id===id)}
// Move the indicated amount exactly once. Crates are not saleable or stockable.
function takeForOrder(id,needed){const fromBag=Math.min(needed,bag(id)),fromStock=Math.min(needed-fromBag,shop.stock[id]||0),fromWarehouse=Math.min(needed-fromBag-fromStock,storedForOrder(id));changeBag(id,-fromBag);shop.stock[id]-=fromStock;villageState().bins[id]-=fromWarehouse;return fromBag+fromStock+fromWarehouse}
function packOrder(id,remote=false){let o=activeOrder(id);if(TRAINING_MODE||!o||!(remote?drawer==="contracts":near("mailbox")))return false;let c=shop.crates[id]||(shop.crates[id]={}),packed=0;for(let x of o.items){let need=Math.max(0,x.qty-(c[x.id]||0)),moved=takeForOrder(x.id,need);c[x.id]=(c[x.id]||0)+moved;packed+=moved}
 if(packed){markTipUsed("deliveries");change(quantityLabel(packed,"Elixier","Elixiere")+" für den Fernauftrag reserviert. Helfer räumen diese Ware nicht ein.");}else toast("Keine weitere Ware zum Reservieren vorhanden.");return packed>0}
function unpackOrder(id){let o=activeOrder(id),c=crateFor(id);if(!o||!near("mailbox"))return false;let count=0;for(let [k,q] of Object.entries(c)){if(ITEMS[k]&&q>0){let take=Math.min(q,bagRoom());changeBag(Number(k),take);c[k]-=take;count+=take;if(!c[k])delete c[k]}}if(!Object.values(c).some(q=>q>0))delete shop.crates[id];if(count)change(quantityLabel(count,"Elixier","Elixiere")+" zurück in den Rucksack gelegt."+(shop.crates[id]?" Rest bleibt reserviert.":""));else toast("Rucksack voll. Die Ware bleibt reserviert.");return count>0}
function shipOrder(id){let o=activeOrder(id);if(!o||!near("mailbox")||TRAINING_MODE)return false;let r=Campaign.ship(s.campaign,id,k=>availableForOrder(o,k),campaignStats());if(!r){toast("Dieser Auftrag ist noch nicht vollständig.");return false}let c=crateFor(id),extras=Object.entries(c).reduce((sum,[k,q])=>sum+Math.max(0,q-(o.items.find(x=>x.id===Number(k))?.qty||0)),0),freed=o.items.reduce((sum,x)=>sum+Math.min(bag(x.id),Math.max(0,x.qty-(c[x.id]||0))),0);if(extras&&!bagFits(extras,null,freed)){toast("Für überschüssige reservierte Ware fehlt Platz im Rucksack.");return false}for(let x of o.items){let need=x.qty-Math.min(x.qty,c[x.id]||0);takeForOrder(x.id,need);}for(let [k,q] of Object.entries(c)){const extra=Math.max(0,q-(o.items.find(x=>x.id===Number(k))?.qty||0));if(extra&&ITEMS[k])changeBag(Number(k),extra)}delete shop.crates[id];s.campaign=r.state;let w=o.reward;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;s.sold+=o.items.reduce((z,x)=>z+x.qty,0);markTipUsed("deliveries");change("Fernauftrag: "+o.title+" · "+rewardText(w),null,null,true);return true}
function contractsHTML(atBox=false){let p=Campaign.progress(s.campaign,campaignStats()),orders=p.openOrders;return `${!atBox?Find.card()+storyCard():""}${!atBox?uiButton("go:villageBoard","Dorfaufträge am Schwarzen Brett",false,"block secondary"):""}<div class="campaign-hero"><span class="eyebrow">GILDENCHRONIK</span><h3>${atBox?"Briefkasten":"Fernaufträge"}</h3><p>${atBox?"Reservierte Ware bleibt vor Verkäufen geschützt. Gib den vollständigen Auftrag hier ab.":"Reserviere vorhandene Ware aus Rucksack, Auslage und Lagerhaus. Versende den fertigen Fernauftrag am Briefkasten."}</p><div class="list-progress"><i style="width:${100*p.deliveries/p.totalDeliveries}%"></i></div><p>${p.deliveries} / ${p.totalDeliveries} Fernaufträge abgeschlossen</p></div>${orders.map(o=>{let c=crateFor(o.id),totalNeed=o.items.reduce((z,x)=>z+x.qty,0),ready=o.items.every(x=>availableForOrder(o,x.id)>=x.qty),packed=o.items.reduce((z,x)=>z+(c[x.id]||0),0);return `<article class="delivery-card"><span class="eyebrow">${o.client}</span><h3>${o.title}</h3><p>${o.desc}</p><div class="kv"><span>Belohnung</span><b>${rewardText(o.reward)}</b></div><div class="list-progress"><i style="width:${100*Math.min(totalNeed,o.items.reduce((z,x)=>z+Math.min(x.qty,availableForOrder(o,x.id)),0))/totalNeed}%"></i></div>${o.items.map(x=>{let r=ITEMS[x.id],v=availableForOrder(o,x.id),missing=Math.max(0,x.qty-v);return `<div class="delivery-item"><span class="symbol">${r.icon}</span><div><strong>${r.name}</strong><small>${Math.min(x.qty,v)}/${x.qty} verfügbar · ${c[x.id]||0} reserviert · ${storedForOrder(x.id)} im Lagerhaus</small></div>${missing?uiButton("prepare:"+x.id+":"+missing,"Herstellen",false,"small secondary"):'<span class="order-ready">✓</span>'}</div>`}).join("")}<div class="delivery-buttons">${atBox?uiButton("pack:"+o.id,"Für Fernauftrag reservieren",packed>=totalNeed||!o.items.some(x=>looseForOrder(x.id)>0&&(c[x.id]||0)<x.qty),"block secondary")+uiButton("ship:"+o.id,ready?"Kompletten Auftrag versenden":"Noch nicht vollständig",!ready,"block")+(packed?uiButton("unpack:"+o.id,"Paket auspacken",!bagRoom(),"small ghost"):""):uiButton("reserveorder:"+o.id,"Für Fernauftrag reservieren",packed>=totalNeed||!o.items.some(x=>looseForOrder(x.id)>0&&(c[x.id]||0)<x.qty),"block secondary")+uiButton("go:mailbox","Zum Briefkasten",false,"block")+(packed?'<p class="caption">Reservierung am Briefkasten auflösen.</p>':"")}</div></article>`}).join("")||`<div class="jobbox"><h3>${p.complete?"Chronik vollendet!":"Keine offenen Fernaufträge"}</h3>${requirementsHTML(p)}</div>`}${p.deliveries?`<h3>Versandhistorie</h3>${Campaign.allOrders.filter(o=>s.campaign.completed.includes(o.id)).slice().reverse().map(o=>row("✓",o.title,o.client+" · "+n(o.reward.gold)+" Gold")).join("")}`:""}`}
function endDay(automatic=false){if(guidedPractice()||shop.evening)return false;if(!automatic&&shop.dayElapsed<60000&&!shop.dayRewarded){toast("Der Laden muss mindestens eine Minute geöffnet sein, oder du erfüllst dein Tagesziel.");return false}dailyGoal(true);shop.evening=true;settleWages();shop.dayHistory=[...(shop.dayHistory||[]),{day:shop.day,sales:shop.daySales,revenue:shop.dayRevenue,target:shop.dayTarget,goal:goalInfo().label,met:shop.dayRewarded,wages:shop.wageStatement.filter(p=>p.paid).reduce((a,p)=>a+p.wage,0),unpaid:shop.unpaidNext.slice()}].slice(-30);change("Feierabend! Plane deinen nächsten Tag im Tagesbuch.");return true}
function startDay(planId){if(guidedPractice()||!shop.evening)return false;let next=shop.day+1,c=Campaign.choosePlan(s.campaign,next,planId);if(!c)return false;s.campaign=c;shop.day=next;shop.unpaidStaff=shop.unpaidNext.slice();shop.unpaidNext=[];shop.evening=false;shop.dayElapsed=0;shop.daySales=0;shop.dayRevenue=0;shop.dayLost=0;chooseDayGoal(next,shop.rep);estate().paused=false;shop.dayRewarded=false;shop.spawnTimer=12000;change("Tag "+next+" beginnt · "+Campaign.activePlan(c,next).name);return true}
function refreshDayClock(){let remaining=Math.max(0,Math.ceil((DAY_LENGTH-shop.dayElapsed)/1000)),clock=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,"0")}`;if($("dayClock"))$("dayClock").textContent=shop.evening?"Abend":introActive()||guidedPractice()?"Einführung":clock;if($("dayNumber"))$("dayNumber").textContent=shop.day;document.querySelectorAll("[data-day-clock]").forEach(el=>el.textContent=clock);let e=document.querySelector('[data-ui="endday"]');if(e)e.disabled=shop.dayElapsed<60000&&!shop.dayRewarded;}
function amountLedger(kind,amount){if(!Number.isFinite(amount)||amount<=0)return;const d=shop.ledger[shop.day]||(shop.ledger[shop.day]={income:0,wages:0,purchases:0,served:0,lost:0});d[kind]=(d[kind]||0)+amount}
function settleWages(){
 if(TRAINING_MODE)return;
 shop.unpaidNext=[];shop.wageStatement=[];
 const staff=Enterprise.roster(shop).sort((a,b)=>a.wage-b.wage);
 for(const p of staff){if(p.role==="idle"||shop.unpaidStaff.includes(p.id)){shop.wageStatement.push({id:p.id,name:p.name,wage:0,paid:true,paused:true});continue}const paid=s.gold>=p.wage;if(paid){s.gold-=p.wage;amountLedger("wages",p.wage)}else shop.unpaidNext.push(p.id);shop.wageStatement.push({id:p.id,name:p.name,wage:p.wage,paid})}
 if(staff.length)rewardNotice("Tageslöhne: "+n(shop.wageStatement.filter(p=>p.paid).reduce((a,p)=>a+p.wage,0))+" Gold"+(shop.unpaidNext.length?" · "+staff.filter(p=>shop.unpaidNext.includes(p.id)).map(p=>p.name).join(", ")+" pausiert morgen.":""));
}
function wagesHTML(){let staff=Enterprise.roster(shop);if(!staff.length)return "";const due=p=>p.role==="idle"||shop.unpaidStaff.includes(p.id)?0:p.wage;const total=shop.evening?shop.wageStatement.filter(p=>p.paid).reduce((z,p)=>z+p.wage,0):staff.reduce((z,p)=>z+due(p),0);return '<h3>Tageslöhne</h3>'+staff.map(p=>{let entry=shop.evening?shop.wageStatement.find(x=>x.id===p.id):null;return row("♟",p.name,n(entry?.wage??due(p))+" Gold / Tag"+(entry?(entry.paused?" · Pause (kein Lohn)":entry.paid?" · Bezahlt":" · Morgen pausiert"):(p.role==="idle"?" · Pause (kein Lohn)":shop.unpaidStaff.includes(p.id)?" · Heute pausiert":"")))}).join("")+'<p class="caption">'+(shop.evening?"Heute bezahlt: ":"Abends fällig: ")+n(total)+' Gold. Helfer in Pause erhalten keinen Lohn. Bei zu wenig Gold pausieren sie am Folgetag.</p>'}
function daybookHTML(){let goal=goalInfo(),plan=dayPlan(),prev=(shop.dayHistory||[]).slice(-5).reverse(),canEnd=shop.dayElapsed>=60000||shop.dayRewarded;return `<div class="campaign-hero"><span class="eyebrow">${shop.evening?"ABENDPLANUNG":"GESCHÄFTSTAG"}</span><h3>Tag ${shop.day}</h3>${shop.evening?"<p>Der Laden ist geschlossen. Kunden warten bis morgen. Du kannst mit den verbleibenden Tages-Chargen brauen, ernten und Fernaufträge versenden. Umbauten brauchen die nötigen Voraussetzungen.</p>":'<p>Bis Ladenschluss: <b data-day-clock></b> · Bei Ladenpause, im Wald und während Geschichten steht alles still. Im Hof und Gewächshaus läuft die Uhr weiter (Ruhig: steht), Kunden warten aber ohne Zeitdruck. Bei erfülltem Tagesziel oder nach einer Minute schließt du früher. Bei stehender Uhr gelten Tageslimits.</p>'}<div class="kv"><span>${shop.daySales===1?"Kunde bedient":"Kunden bedient"}</span><b>${shop.daySales}</b></div><div class="kv"><span>Tagesumsatz</span><b>${n(shop.dayRevenue)} ◈</b></div><div class="kv"><span>${goal.label}</span><b>${n(Math.min(goal.progress,goal.target))}/${n(goal.target)}</b></div><div class="list-progress"><i style="width:${Math.min(100,goal.progress/goal.target*100)}%"></i></div><p>${goalStatus()}${goal.perfect&&!goal.failed&&!shop.dayRewarded?" · "+rewardText(goal.bonus):""}${plan?.name?" · Schwerpunkt: "+plan.name:""}</p></div>${wagesHTML()}${shop.evening?`<h3>Abendliche Investitionen</h3><p>Umbauten sind abends möglich, wenn Ruf, Ausbau, Gold und Forschung ausreichen.</p>${uiButton("go:research","Zum Ausbau gehen",false,"block secondary")+uiButton("go:builder","Zum Baumeister im Dorf",false,"block secondary")}<h3>Schwerpunkt für Tag ${shop.day+1}</h3><p>Wähle, wie dein Betrieb morgen arbeitet. Der Bonus gilt für den ganzen kommenden Tag.</p>${Campaign.dayPlans.map(p=>row(p.icon,p.name,p.desc,uiButton("nextday:"+p.id,"Tag beginnen",false,"block"))).join("")}`:uiButton("endday","Feierabend machen",!canEnd,"block secondary")}${prev.length?`<h3>Letzte Geschäftstage</h3>${prev.map(d=>row(d.met?"✓":"☀","Tag "+d.day,quantityLabel(d.sales,"Verkauf","Verkäufe")+" · "+n(d.revenue)+" Gold · Löhne "+n(d.wages||0)+" Gold · "+(d.met?"Ziel erfüllt":"Tagesziel offen"))).join("")}`:""}`}
function checkMilestones(){if(TRAINING_MODE)return false;let changed=false;for(let m of MILESTONES){if(!shop.milestones.includes(m.id)&&m.value()>=m.goal){shop.milestones.push(m.id);s.gold+=m.gold;amountLedger("income",m.gold);s.rp+=m.rp;rewardNotice("Meilenstein: "+m.title+" · "+rewardText(m));celebrate("milestone",m.title,rewardText(m));changed=true}}return changed}
function change(message,place,particle,reward=false){if(message){toast(message,{reward});log(message)}if(world&&place&&particle){let exterior=world.inCourtyard,st=(exterior?world.currentStations():STATIONS).find(s=>s.id===place);if(st){world.particle(st.x,st.y,particle);if(place==="brew"||place==="refine")window.alchemistPlayEffect?.(particle.includes("Start")?"brew":"collect");else if(place==="herbs"||place.startsWith("plot"))window.alchemistPlayEffect?.("garden")}}if(tutorialAdvance()&&TRAINING_MODE&&tutorialStage()>=LESSONS.length)closeDrawer();checkMilestones();dailyGoal();checkRankCelebrations();save();updateHUD();renderDrawer()}
function gather(amount){s.materials[0]+=Math.min(amount,plantRoom(0))}
const gatherLeft=()=>Math.max(0,5-(dailyLimits().wild||0));
const canGather=()=>gatherLeft()>0;
const gatherAmount=()=>gatherLeft()*manualYield();
const gatherLabel=()=>canGather()?"❧ Mondmoos sammeln · +"+gatherAmount():"Heute gesammelt · morgen wieder";
function gatherAtStation(){if(!canGather()){toast("Das wilde Mondmoos wächst morgen nach.");openDrawer("herbs");return false}const amount=Math.min(gatherAmount(),plantRoom(0));if(!amount){toast("Lager voll: Mondmoos ("+PLANT_CAP+"). Verbrauche erst etwas.");return false}s.lastGather=Date.now();gather(amount);dailyLimits().wild=5;change("Tagesvorrat Mondmoos gesammelt: +"+amount+".","herbs","+"+amount+" ❧");return true}
function consume(r,q){s.materials[r.a]-=q;s.materials[r.b]-=q}
function creditBase(id,mode,q,{silent=false,yieldCount=null,strict=true}={}){let r=baseRecipe(id),fresh=!s.known.includes(id),qty=yieldCount??yieldFor(r,mode)*q,beforeXP=s.xp,beforeRP=s.rp;if(fresh&&id!==1&&!revealed(id))(shop.ownMixes||=[]).push(id);changeBag(id,qty);if(strict&&mode!==r.mode){const hint=modes.indexOf(mode)<modes.indexOf(r.mode)?"Der Sud blieb zu ruhig.":"Der Sud war zu heftig.";if(!resonanceKnown(id))shop.resonanceHints[id]=hint;s.last={id,fresh:false,perfect:false,q:qty};if(!silent)log("Unvollkommene Resonanz: "+hint+" Kein EP- oder Forschungsgewinn.");return {r,qty,fresh:false}}s.experiments+=q;s.xp+=(fresh?25:5)+5*(q-1);s.rp+=Math.round(((fresh?12:2)+2*(q-1))*(1+.25*sl("academy")));if(fresh)s.known.push(id);if(mode===r.mode){if(!shop.resonanceVerified.includes(id))shop.resonanceVerified.push(id);delete shop.resonanceHints[id]}else if(!resonanceKnown(id)){shop.resonanceHints[id]=modes.indexOf(mode)<modes.indexOf(r.mode)?"Der Sud blieb zu ruhig.":"Der Sud war zu heftig.";if(!silent)log(shop.resonanceHints[id])}s.last={id,fresh,perfect:mode===r.mode,q:qty};if(!silent)log((fresh?"Neue Entdeckung: ":"Hergestellt: ")+r.name+" ×"+qty);if(fresh)celebrate("recipe",r.name,qty+" × hergestellt · "+rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}));return {r,qty,fresh}}
function startBase(){if(!trainingAllows(1))return false;let r=currentRecipe(),mix=currentMix(),q=clamp(selectedBatch,1,maxBatch());if(shop.devices.brew)return false;const blocked=brewBlockReason(q);if(blocked){toast(blocked);return false}
 if(TRAINING_MODE&&tutorialStage()===1&&(r?.id!==1||s.mode!=="Fluss")){toast("Für das Tutorial: Mondmoos, Sternensalz und Fluss wählen.");return false}
 if(!bagFits(brewSpace(q))){toast("Rucksack zu voll. Räume Elixiere ein oder wähle weniger Chargen.");return false}
 if(!productionAllowed("brew",q)){toast("Für heute keine weiteren Pausen-Chargen. Öffne den Laden oder beginne einen neuen Tag.");return false}
 const result=planExperiment(r,s.mode);if(!result)return false;
 recordProduction("brew",q);consume(mix,q);let now=Date.now(),focus=focusCharges();if(focus)shop.focus.left=focus-1;
 // One result per batch, rolled once at start and stored in the save.
 shop.devices.brew={kind:result==="success"?"base":"experiment",id:r?.id??null,mode:s.mode,mix:[mix.a,mix.b],q,resonanceRule:16,reservedSpace:result==="hint"?0:brewSpace(q),yield:result==="success"?yieldFor(r,s.mode)*q:result==="hint"?0:q,outcome:result,start:now,end:now+duration()*Math.pow(q,.65)*(focus?FOCUS_COST.factor:1)};
 s.lastBrew={mix:[mix.a,mix.b],mode:s.mode,batch:q};s.brewBatch=q;
 // Leave the selected mixture in place. Picking a new material still replaces both slots.
 change("Der Kessel arbeitet: "+(knownMix(r)?r.name:"Unbekannte Mischung"),"brew","⚗ Start");closeDrawer();return true
}
const revealed=id=>isBase(id)?TEST_MODE&&s.campaign.testUnlockAll||Forest.recipeUnlocked(shop,id)||s.known.includes(id)||Campaign.revealed(s.campaign,id):shop.discovered.includes(id)||Campaign.revealed(s.campaign,id);
const refineAvailable=r=>!!r&&sl("refinery")&&shop.rep>=r.rep&&(TRAINING_MODE||revealed(r.id));
const refineMax=()=>1+2*sl("refinebatch");
function startRefine(idx){if(!trainingAllows(-1))return false;let r=SPECIAL[idx],q=clamp(selectedRefineBatch,1,refineMax());if(!refineAvailable(r)||shop.devices.refine||bag(r.a)<q||bag(r.b)<q)return false;if(!bagFits(refineSpace(q),null,2*q)){toast("Rucksack zu voll für die Veredelung. Räume Elixiere ein.");return false}if(!productionAllowed("refine",q)){toast("Für heute keine weiteren Pausen-Veredelungen. Öffne den Laden oder beginne einen neuen Tag.");return false}recordProduction("refine",q);changeBag(r.a,-q);changeBag(r.b,-q);let now=Date.now();shop.devices.refine={kind:"special",id:r.id,start:now,end:now+Math.max(1800,(6500-level("crucible")*500)*Math.pow(.88,sl("crystal")))*Math.pow(q,.65),q,yield:q*(sl("apparatus")?2:1)};change("Veredelung gestartet.","refine","✦ Start");closeDrawer();return true}
function collectDevice(key){if(!trainingAllows(2))return false;let d=shop.devices[key];if(!d||Date.now()<d.end)return false;
 if(d.kind==="quest"){if(key!=="brew"||!Story.finish(shop,d.questId))return false;shop.devices[key]=null;change("Sonderelixier abgeholt: "+Story.byId(d.questId).recipe+" · in der Auftragstasche",key,"✦",true);return true}
 if(d.kind==="experiment"){
  if(key==="brew"&&d.outcome==="hint"){
   const r=baseRecipe(d.id);if(!r)return false;const hint=modes.indexOf(d.mode)<modes.indexOf(r.mode)?"Der Sud blieb zu ruhig.":"Der Sud war zu heftig.";
   shop.devices[key]=null;shop.failedExperiments+=d.q;const k=failureKey(d.mix||[r.a,r.b],d.mode);if(k){const rec=shop.failedMixes[k]||(shop.failedMixes[k]={slag:0,odd:0,hint:0});rec.hint=(rec.hint||0)+d.q}
   if(!resonanceKnown(r.id))shop.resonanceHints[r.id]=hint;
   change("Falsche Resonanz: "+hint+" Kein Elixier, keine Entdeckung oder Forschung.",key,"⚗",true);return true
  }
  if(key!=="brew"||!Object.hasOwn(BYPRODUCTS,d.outcome))return false;
  const product=BYPRODUCTS[d.outcome],q=d.q,r=baseRecipe(d.id);
  shop.devices[key]=null;shop.byproducts[d.outcome]+=q;shop.failedExperiments+=q;
  // Older running jobs recorded recipe IDs, or the most recent brew selection.
  const mix=d.mix||(r?[r.a,r.b]:s.lastBrew?.mode===d.mode?s.lastBrew.mix:null),keyForMix=failureKey(mix,d.mode);
  if(mix)setTimeout(()=>toast(BASE.some(x=>[x.a,x.b].sort().join()===[...mix].sort().join())?"Kurz hat es gefunkelt: Diese zwei passen zusammen. Versuch es noch einmal, vielleicht in anderer Resonanz.":"Die beiden Stoffe bleiben sich fremd. Hier hilft keine Resonanz, nimm eine andere Zutat."),900);
  if(keyForMix){const seen=shop.failedMixes[keyForMix]||(shop.failedMixes[keyForMix]={slag:0,odd:0});seen[d.outcome]+=q}
  let hint="Diese Mischung ergab kein reguläres Elixier.";
  if(r&&!resonanceKnown(r.id)&&d.mode!==r.mode){hint=modes.indexOf(d.mode)<modes.indexOf(r.mode)?"Der Sud blieb zu ruhig.":"Der Sud war zu heftig.";shop.resonanceHints[r.id]=hint}
  change("Experiment misslungen: "+product.name+" ×"+q+" · "+hint+" Im Rucksack nutzbar.",key,"+"+q+" "+product.icon,true);return true
 }
 if(!bagFits(d.yield,key)){if(!backgroundTick)toast("Rucksack voll. Dein fertiges Elixier bleibt im Gerät.");return false}
 let r=ITEMS[d.id],q=d.yield,beforeXP=s.xp,beforeRP=s.rp,studyEligible=false;if(d.kind==="base"){let v=creditBase(d.id,d.mode,d.q,{yieldCount:q,strict:d.resonanceRule===16});q=v.qty;studyEligible=v.fresh&&d.mode===r.mode}else{changeBag(d.id,q);const fresh=!shop.discovered.includes(d.id);if(fresh)shop.discovered.push(d.id);s.xp+=(fresh?40:8)+8*((d.q||1)-1);s.rp+=Math.round(((fresh?22:3)+3*((d.q||1)-1))*(1+.25*sl("academy")));log((fresh?"Meisterrezept entdeckt: ":"Veredelt: ")+r.name);if(fresh)celebrate("recipe",r.name,q+" × hergestellt · "+rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP}))}shop.devices[key]=null;const craftReward=rewardText({xp:s.xp-beforeXP,rp:s.rp-beforeRP});if(studyEligible)studyReward(d.id);change("Abgeholt: "+r.name+" ×"+q+(d.kind==="base"&&d.mode!==r.mode&&d.resonanceRule===16?" · Falsche Resonanz: kein EP/Forschung":d.kind==="base"&&resonanceHint(r)?" · "+resonanceHint(r):"")+" · "+craftReward,key,"+"+q+" "+r.icon,!backgroundTick);return true}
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
function cost(u){return {gold:Math.ceil(.75*u.price*Math.pow(u.step,level(u.id))),rp:Math.ceil(u.rp*Math.pow(u.step,level(u.id)))}}
function allowed(u){return shop.rep>=(u.rep||0)&&u.requires.every(id=>level(id)>0)&&(!u.all||recipes.every(r=>s.known.includes(r.id)))}
const PURCHASE_TYPES=new Set(["buy","shopbuy","staffhire","stafftrain","gardenbuild","gardenextend","buildannex","marketbuy","showcase"]);
let purchaseLockedUntil=0,purchaseDrawer=null,purchaseTimer=null;
const purchaseLockActive=()=>REAL_NOW()<purchaseLockedUntil;
function syncPurchaseLock(){
 if(!purchaseLockActive())return;
 document.querySelectorAll("[data-ui]").forEach(b=>{if(PURCHASE_TYPES.has(b.dataset.ui?.split(":")[0]))b.disabled=true});
}
function performPurchase(fn){
 if(purchaseLockActive())return false;
 purchaseDrawer=drawer;purchaseLockedUntil=REAL_NOW()+1000;
 // Set before the transaction invokes change() so the pre-purchase list remains mounted.
 let done;try{done=fn()}catch(err){purchaseLockedUntil=0;purchaseDrawer=null;throw err}
 if(!done){purchaseLockedUntil=0;purchaseDrawer=null;drawerHTMLCache=null;renderDrawer(true);return false}
 syncPurchaseLock();window.alchemistSyncDrawerPrimary?.();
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
function stock(id,requested){if(!trainingAllows(3))return;if(!ITEMS[id])return;let q=Math.min(requested,bag(id),stockCap()-total(shop.stock));if(q<=0){toast("Kein Platz oder keine Ware.");return}changeBag(id,-q);shop.stock[id]+=q;change(q+" × "+ITEMS[id].name+" eingeräumt.","shelf","+"+q+" ▧")}
function unstock(id){if(!trainingAllows(-1))return;let q=Math.min(shop.stock[id]||0,bagRoom());if(!q){toast("Rucksack voll oder keine Ware.");return}shop.stock[id]-=q;changeBag(id,q);change(q+" × "+ITEMS[id].name+" eingepackt.","shelf","−"+q+" ▧")}
function pendingDemand(){let demand=Array(ITEMS.length).fill(0);for(let q of shop.queue)demand[q.item]+=q.qty;return demand}
function orderStockNeed(){let demand=pendingDemand();return demand.reduce((sum,want,id)=>sum+Math.min(bag(id),Math.max(0,want-shop.stock[id])),0)}
function stockOrders(silent=false){if(!trainingAllows(3))return 0;let demand=pendingDemand(),q=0,required=Math.max(0,orderStockNeed()-(stockCap()-total(shop.stock)));
 if(required){for(let i=0;i<ITEMS.length&&required>0;i++){let move=Math.min(required,Math.max(0,shop.stock[i]-demand[i]));shop.stock[i]-=move;changeBag(i,move);required-=move}}
 for(let customer of shop.queue){let id=customer.item,amount=Math.min(bag(id),Math.max(0,demand[id]-shop.stock[id]),stockCap()-total(shop.stock));if(amount>0){changeBag(id,-amount);shop.stock[id]+=amount;q+=amount}}
 if(q&&!silent)change(quantityLabel(q,"Elixier","Elixiere")+" für Bestellungen eingeräumt.","shelf","+"+q+" ▧");else if(!q&&!silent)toast("Keine offene Bestellung mit vorhandener Ware.");return q;
}
function stockAll(){if(!trainingAllows(3))return;let q=0;function add(i,requested){let size=Math.min(requested,bag(i),stockCap()-total(shop.stock));if(size>0){changeBag(i,-size);shop.stock[i]+=size;q+=size;}}let demand=Array(ITEMS.length).fill(0);for(let customer of shop.queue)demand[customer.item]+=customer.qty;for(let i=0;i<ITEMS.length;i++)add(i,Math.max(0,demand[i]-shop.stock[i]));let prev=-1;while(total(shop.stock)<stockCap()&&q!==prev){prev=q;for(let i=0;i<ITEMS.length;i++)add(i,5);}if(q)change(quantityLabel(q,"Elixier","Elixiere")+" in die Auslage gestellt.","shelf","+"+q+" ▧");else toast("Keine Ware oder Auslage voll.")}
const customerNames=["Lina","Marek","Yara","Dorian","Elara","Tarek","Iris","Niam","Rhea","Finn","Amara","Silas","Mira","Leif","Sven","Noor","Ari","Celia"];
const colors=["#9a695d","#697f9f","#82708e","#9b8a52","#567f6c","#b18b67","#6f947d","#886e4c"];
const CUSTOMER_PROFILES=Object.freeze({
 regular:{label:"",patience:90000,tipWindow:65000,tipRate:.10},
 urgent:{label:"Eilbestellung",patience:60000,tipWindow:45000,tipRate:.20},
 stockup:{label:"Vorratswunsch",patience:120000,tipWindow:90000,tipRate:.15},
 gift:{label:"Geschenkwunsch",patience:100000,tipWindow:60000,tipRate:.12},
 patient:{label:"Geduldiger Kunde",patience:180000,tipWindow:100000,tipRate:.08}
});
const profileFor=seq=>["regular","urgent","stockup","gift","patient"][Math.abs(seq)%5];
const quietTraffic=()=>!TRAINING_MODE&&estate().traffic==="quiet";
const patienceWarning=q=>!!q&&!quietTraffic()&&!shop.evening&&!introActive()&&!guidedPractice()&&q.patience>0&&q.patience<=30000;
const patienceText=q=>shop.evening?"Morgen":quietTraffic()?"∞":(patienceWarning(q)?"⚠ ":"")+Math.max(0,Math.ceil(q.patience/1000))+" s";
const customerPenalty=q=>shop.day<=2?0:Math.min(shop.rep,q?.traffic==="busy"?2:1);
function lostCustomerMessage(q,penalty){return q.name+(avail(q.item)>=q.qty?" wurde nicht rechtzeitig bedient · Bestellung: ":" geht ohne ")+q.qty+" × "+ITEMS[q.item].name+(shop.day<=2?" · kein Rufverlust (Schonfrist Tag 1–2)":" · −"+penalty+" Ruf"+(penalty===0?" (bereits 0)":""))+"."}
const customerProfile=q=>CUSTOMER_PROFILES[q.profile]||CUSTOMER_PROFILES.regular;
const tipTime=q=>Math.max(0,(Number(q.tipWindow)||0)-(Number(q.waited)||0));
const tipAmount=q=>{if(tipTime(q)<=0)return 0;const r=ITEMS[q.item];return Math.max(0,Math.min(Math.round(r.price*q.qty*customerProfile(q).tipRate),2*r.price*q.qty-customerValue(r)*q.qty))};
const WORRIES=["Guten Tag! Die letzten Nächte waren lang.","Guten Tag! Bei mir zu Hause zieht es durch jede Ritze.","Guten Tag! Morgen habe ich einen schweren Weg vor mir.","Guten Tag! Meine Nachbarin schwört auf deine Fläschchen.","Guten Tag! Seit dem Regen will nichts mehr gelingen."];
function customerRequest(q){const name=ITEMS[q.item].name,qty=q.qty;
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
const customerLabel=q=>[q.forestRegular?"Stammkunde · Waldrezept":"",q.qty>=5?"Großbestellung · mehr Zeit":"",q.profile?customerProfile(q).label:""].filter(Boolean).join(" · ");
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
  if(shop.dayGoal.kind==="product"&&!shop.dayRewarded&&!(shop.dayProductSales[shop.dayGoal.item]>=shop.dayTarget)&&!demand[shop.dayGoal.item])id=shop.dayGoal.item;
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
 const traffic=estate().traffic,patience=regular?180000:qty>=5?180000:Math.round(patienceFor(shop.day,profile)*(traffic==="busy"&&shop.day>=3?.75:1));
 shop.queue.push({uid:"c"+seq,name:regular?.person||customerNames[seq%customerNames.length],forestRegular:!!regular,color:colors[seq%colors.length],item:id,qty,patience,traffic,...(trait?{profile,tipWindow:trait.tipWindow,waited:0}:{})});return true;
}
function arrived(uid){if(!world)return true;let p=world.npc.get(uid);return !!p&&!p.moving&&!!p.goal&&dist(p,p.goal)<12}
function serve(uid,byClerk=false){if(shop.evening&&!guidedPractice()){toast("Der Laden ist für heute geschlossen.");return false}if(!trainingAllows(4))return false;let q=shop.queue.find(x=>x.uid===uid);if(!q||(byClerk?shop.stock[q.item]:avail(q.item))<q.qty||!arrived(uid))return false;let r=ITEMS[q.item],baseGold=customerValue(r)*q.qty,tip=byClerk?0:tipAmount(q),gold=baseGold+tip,xp=4+Math.floor((q.qty-1)/3),rp=2+Math.floor((q.qty-1)/4),rep=(isBase(q.item)?(shop.served%2?0:1):1)+Math.min(2,Math.floor((q.qty-1)/5));const fromBag=byClerk?0:Math.min(bag(q.item),q.qty);if(fromBag)changeBag(q.item,-fromBag);shop.stock[q.item]-=q.qty-fromBag;shop.queue=shop.queue.filter(x=>x.uid!==uid);s.gold+=gold;amountLedger("income",gold);s.xp+=xp;s.rp+=rp;s.sold+=q.qty;shop.served++;amountLedger("served",1);shop.rep+=rep;shop.revenue+=gold;shop.daySales++;shop.dayRevenue+=gold;shop.dayProductSales[q.item]=(shop.dayProductSales[q.item]||0)+q.qty;if(uid===selectedUid){if(world?.clearCustomer)world.clearCustomer();else selectedUid=null;if(drawer==="customer")closeDrawer()}if(world&&!world.inCourtyard){const p=world.npc?.get(uid);world.particle(p?.x??590,p?.y??412,"+"+gold+" ◈");window.alchemistPlayEffect?.("sale")}change((byClerk?"Helfer: ":"")+q.name+" kauft "+r.name+" · "+rewardText({gold:baseGold,xp,rp,rep})+(tip?" · Trinkgeld: +"+tip+" Gold":""),null,null,!byClerk);if(!byClerk&&!TRAINING_MODE){if(Gifts.sale(q))Gifts.offer();else Talk.thank(q);save()}return true}
function selectedOrder(){return shop.queue.find(q=>q.uid===selectedUid)||null}
function nearOrder(uid){if(world?.inCourtyard)return false;const p=world?.npc?.get(uid);return !!p&&dist(world.player,p)<=105&&(typeof directClear!=="function"||directClear(world.player,p))}
function selectOrder(uid){if(drawer==="customer"&&selectedUid!==uid)resetDrawerScroll();selectedUid=uid;if(drawer==="customer"&&!selectedOrder())closeDrawer();updateHUD();if(drawer==="customer")renderDrawer()}
function interactCustomer(uid,quick=false){if(!checkSaveAuthority()||!shop.queue.some(q=>q.uid===uid))return;selectedUid=uid;let q=selectedOrder();if(quick&&nearOrder(uid)&&arrived(uid)&&avail(q.item)>=q.qty){serve(uid);return}openDrawer("customer");updateHUD();if(!TRAINING_MODE){Talk.seen(uid);Talk.greet(q)}}
function declineCustomer(uid){if(!trainingAllows(-1))return;let q=shop.queue.find(x=>x.uid===uid);if(!q)return;shop.queue=shop.queue.filter(x=>x.uid!==uid);shop.missed++;shop.dayLost++;const lostRep=customerPenalty(q);shop.rep-=lostRep;amountLedger("lost",1);if(uid===selectedUid){if(world?.clearCustomer)world.clearCustomer();else selectedUid=null;if(drawer==="customer")closeDrawer()}change(lostCustomerMessage(q,lostRep),null,null,true)}
function resetDrawerScroll(){for(const id of ["drawer","drawerScroll","drawerBody","recipeList"]){let el=$(id);if(el)el.scrollTop=0}}
function openDrawer(id){window.alchemistCloseDesktopLayers?.();const changed=drawer!==id||$("drawer").hidden;if(changed){window.alchemistStopVoice?.();recipeExpanded=false;recipeQuery="";if($("recipeSearch"))$("recipeSearch").value="";recipeListKey=null;drawerHTMLCache=null;drawerKey=null;resetDrawerScroll()}drawer=id;$("drawer").classList.toggle("visitor-sheet",id==="visitor");$("drawer").hidden=false;document.body.classList.add("drawer-open");renderDrawer(true);if(changed){resetDrawerScroll();if(id==="visitor")world?.camera()}}

function closeDrawer(){const wasVisitor=drawer==="visitor";if(drawer==="forestKeeper"&&lastStoryEnding){lastStoryEnding=null;refreshStory()}window.alchemistStopVoice?.();$("drawer").classList.remove("visitor-sheet");drawer=null;drawerKey=null;drawerHTMLCache=null;recipeExpanded=false;recipeQuery="";recipeListKey=null;drawerDirty=false;$("drawer").hidden=true;document.body.classList.remove("drawer-open");resetDrawerScroll();window.alchemistSyncDrawerPrimary?.();renderTutorial();if(wasVisitor)world?.camera()}
function near(id){if(world?.inCourtyard)return !!world.nearExterior(id);let st=STATIONS.find(x=>x.id===id);return st&&world&&dist(world.player,st)<=110}
function interact(id,quick=false){if(!checkSaveAuthority()||!near(id))return;
 if(id==="gate"){closeDrawer();world.enterCourtyard();refreshVisitor();return}
 if(id==="village"){closeDrawer();world.enterVillage();return}
 if(id==="forest"){closeDrawer();world.enterForest();return}
 if(id==="forestKeeper"){if(world.inForest){lastStoryEnding=null;openDrawer(id)}return}
 if(Expedition.nodes[id]||Expedition.consoles[id]){if(world.inForest)openDrawer(id);return}
 if(Object.hasOwn(Story.nodes,id)||id==="forestLantern"){if(world.inForest)openDrawer(id);return}
 if(id==="market"){if(world.inVillage)openDrawer("market");return}
 if(id==="villageBoard"){if(world.inVillage)openVillageBoard();return}
 if(id==="builder"){if(world.inVillage)openDrawer("builder");return}
 if(id==="annex"){if(TRAINING_MODE)return;if(villageState().annex){closeDrawer();world.enterAnnex()}else openDrawer("annex");return}
 if(id==="reserve"){if(world.inAnnex)openDrawer("reserve");return}
 if(id==="greenhouse"){if(TRAINING_MODE)return;if(gardenState().built){closeDrawer();world.enterGarden();return}openDrawer("greenhouse");return}
 if(id.startsWith("plot")){if(world.inGarden)openDrawer(id);return}
 if(id==="mailbox"){openDrawer("mailbox");return}
 if(id==="visitor"){openDrawer("visitor");return}
 if(quick){
  if(id==="shelf"&&quick==="orders"){if(orderStockNeed()>0)stockOrders();else openDrawer("shelf");return}
  if(id==="herbs"){if(canGather())gatherAtStation();else openDrawer("herbs");return}
  if((id==="brew"||id==="refine")&&shop.devices[id]&&Date.now()>=shop.devices[id].end){collectDevice(id);return}
  if(id==="shelf"&&orderStockNeed()>0&&!guidedPractice()){stockOrders();return}
  if(id==="shelf"&&total(shop.stock)<stockCap()&&ITEMS.some(r=>bag(r.id)>0)){stockAll();return}
  if(id==="counter"){let q=shop.queue.find(q=>arrived(q.uid)&&avail(q.item)>=q.qty);if(q){serve(q.uid);return}}
  if(id==="brew"&&!shop.devices.brew&&!(Story.active(shop)&&Story.gathered(shop)&&Story.state(shop).active.stage==="gather")&&canStartMix(selectedBatch)){startBase();return}
 }
 openDrawer(id)
}
function uiButton(a,txt,disabled=false,style=""){return `<button data-ui="${a}" class="btn ${style}" ${disabled?"disabled":""}>${txt}</button>`}
const row=(symbol,head,text,actions="",extra="")=>`<div class="rowcard ${actions?"vertical":""} ${extra}"><span class="symbol">${symbol}</span><div class="grow"><strong>${head}</strong><small>${text}</small></div>${actions?'<div class="row-actions">'+actions+'</div>':""}</div>`;
const jobBox=(key)=>{let d=shop.devices[key];if(!d)return "";let ready=Date.now()>=d.end,label=key==="brew"?brewJobLabel(d):ITEMS[d.id]?.name;return `<div class="jobbox ${ready?"ready":""}"><h3>${ready?"Fertig!": "Apparatur arbeitet"}</h3><p>${label}${d.kind==="quest"?" · 1 Sonderelixier · Auftragstasche":key==="brew"&&label==="Unbekanntes Gebräu"?" · Ergebnis beim Abholen":" · "+quantityLabel(d.yield,"Elixier","Elixiere")}</p>${ready?uiButton("collect:"+key,!["experiment","quest"].includes(d.kind)&&!bagFits(d.yield,key)?"Rucksack voll · Platz schaffen":"✦ Ergebnis abholen",!["experiment","quest"].includes(d.kind)&&!bagFits(d.yield,key),"block"):`<div class="list-progress"><i data-progress="${key}"></i></div><p data-job-time="${key}"></p><p>Du kannst dich inzwischen um deinen Laden kümmern.</p>${uiButton("close","Weiterarbeiten",false,"block secondary")}`}</div>`};
function herbsHTML(){return `<div class="jobbox"><h3>Deine Zutaten</h3><div class="materials">${M.map((m,i)=>unlocked(i)?`<div class="material"><span class="symbol" style="color:${m.glow}">${m.icon}</span><strong>${m.name}</strong><small>${n(s.materials[i])} verfügbar</small><small>${materialSource(i)}</small></div>`:"").join("")}</div></div>${uiButton("harvest",gatherLabel(),!canGather(),"block")}${`<h3>Nachschub besorgen</h3>${!TRAINING_MODE?uiButton("go:greenhouse",gardenState().built?"🌱 Pflanzen anbauen und ernten":"🌱 Gewächshaus eröffnen",false,"block secondary"):""}${uiButton("go:market","◈ Mineralien & Pflanzen kaufen",false,"block secondary")}${TRAINING_MODE&&!guidedPractice()?uiButton("daybook","Tagesbuch",false,"block secondary"):""}<p class="caption">Wildes Mondmoos: einmal täglich den gesamten Vorrat sammeln. Im Gewächshaus wachsen Pflanzen; der Dorfmarkt liefert Mineralien und weitere Zutaten.</p>`}`}

function lastBrewReady(){const b=s.lastBrew;if(!b||shop.devices.brew||b.batch>maxBatch()||!productionAllowed("brew",b.batch)||!bagFits(brewSpace(b.batch,BASE.find(r=>[r.a,r.b].sort().join()===b.mix.slice().sort().join()),b.mode)))return false;const [a,c]=b.mix;return unlocked(a)&&unlocked(c)&&s.materials[a]>=b.batch*(a===c?2:1)&&s.materials[c]>=b.batch}
function repeatBrew(){if(!near("brew")||drawer!=="brew"||!s.lastBrew||shop.devices.brew)return false;const b=s.lastBrew;
 s.selection=b.mix.slice();s.mode=b.mode;selectedBatch=Math.min(maxBatch(),b.batch);save();
 if(!lastBrewReady()){const missing=supplyShortage();toast(missing.length?shortageText(missing)+". "+shortageLabel(missing)+".":brewBlockReason()||"Die letzte Mischung ist noch nicht verfügbar.");if(missing.length)world.goto(shortageDestination(missing));else renderDrawer(true);return false}
 return startBase()
}
function lastBrewHTML(){if(!s.lastBrew||guidedPractice())return "";const b=s.lastBrew,secret=BASE.find(r=>[r.a,r.b].sort().join()===[...b.mix].sort().join());if(secret&&s.known.includes(secret.id)&&!template(secret.id))return "";const mix=b.mix.map(i=>M[i].name).join(" + ");return '<div class="jobbox repeat-brew"><p class="caption">Letzte Mischung: '+mix+' · '+b.mode+' · '+b.batch+'×</p>'+uiButton("repeatbrew","Noch einmal brauen",!!shop.devices.brew,"block secondary")+'</div>'}
function autoHTML(){if(!level("automaton"))return "";const chosen=s.autoRecipe;return '<div class="jobbox"><h3>Aether-Automat</h3><p class="caption">Kein EP- oder Forschungsgewinn · stoppt am Bestandslimit (Rucksack, Auslage, Lager und Fernauftrag) oder bei vollem Rucksack.</p><select id="autoSelect" aria-label="Automatische Rezeptur"><option value="">Pausiert</option>'+s.known.filter(isBase).map(id=>'<option value="'+id+'" '+(chosen===id?"selected":"")+' '+(!resonanceKnown(id)?"disabled":"")+'>'+baseRecipe(id).name+(!resonanceKnown(id)?" · Resonanz unbekannt":"")+'</option>').join("")+'</select>'+(chosen!==null&&isBase(chosen)?'<label class="field-label" for="autoLimit">Bestandslimit · '+autoInventory(chosen)+' vorhanden</label><select id="autoLimit">'+[10,20,30,40,60,100,200,999,...[autoLimit(chosen)]].filter((x,i,arr)=>arr.indexOf(x)===i).sort((a,b)=>a-b).map(q=>'<option value="'+q+'" '+(q===autoLimit(chosen)?"selected":"")+'>'+q+'</option>').join("")+'</select>':"")+'</div>'}
function brewHTML(){if(shop.devices.brew)return jobBox("brew")+autoHTML();let r=currentRecipe(),mix=currentMix(),qty=clamp(selectedBatch,1,maxBatch()),known=knownMix(r),risk=!!mix&&!known&&!guidedPractice(),blocked=brewBlockReason(qty),hint=known&&resonanceKnown(r.id)?"Optimale Resonanz: "+r.mode:mix?"Resonanz unbekannt. "+(r?resonanceHint(r):""):"Wähle zwei Stoffe, auch zweimal denselben.";
 return `<p>Wähle die Stoffe, die du im Kessel verbinden willst.</p><div class="materials">${M.map((m,i)=>unlocked(i)?`<button class="material ${count(s.selection,i)?"selected":""}" data-ui="pick:${i}" ${!unlocked(i)?"disabled":""}><span class="amount">${unlocked(i)?n(s.materials[i]):"🔒"}</span><span class="symbol" style="color:${m.glow}">${unlocked(i)?m.icon:"?"}</span><strong>${unlocked(i)?m.name:"Unbekannter Stoff"}</strong><small>${count(s.selection,i)?count(s.selection,i)+"× ausgewählt":unlocked(i)?m.type:"Noch nicht freigeschaltet"}</small></button>`:"").join("")}</div>${!TRAINING_MODE&&M.some((_,i)=>!unlocked(i))?`<button class="locked-seeds" data-ui="letters">🔒 ${M.filter((_,i)=>!unlocked(i)).length} weitere Rohstoffe · durch Besucher</button>`:""}<div class="slots">${[0,1].map(i=>{let m=M[s.selection[i]];return `<button class="slot ${m?"filled":""}" data-ui="remove:${i}" ${!m?"disabled":""}>${m?m.icon+" "+m.name:"+ Stoff wählen"}</button>`}).join('<span class="plus">+</span>')}</div>${s.selection.length?uiButton("clearSelection","Auswahl leeren",false,"small ghost"):""}<span class="field-label">Resonanz</span><div class="segmented">${modes.map(m=>`<button class="${s.mode===m?"selected":""}" data-ui="mode:${m}">${m}</button>`).join("")}</div><p class="caption">${hint}</p>${previousMixHTML()}${known&&resonanceKnown(r.id)&&s.mode!==r.mode?'<p class="caption experiment-risk">Falsche Resonanz: weniger Elixiere, keine EP oder Forschung.</p>':""}<label class="field-label">Chargen</label><div class="segmented">${batchChoices().map(q=>`<button data-ui="batch:${q}" class="${qty===q?"selected":""}">${q}×</button>`).join("")}</div>${mix?`<p class="caption">${known?r.name:"???"} · ${canStartMix(qty)?"Material vorhanden":"Nicht genügend Rohstoffe"} · ca. ${Math.ceil(duration()*Math.pow(qty,.65)/1000)} s</p><div class="jobbox brew-estimate"><div class="kv"><span>Verbrauch</span><b>${mix.a===mix.b?2*qty+" × "+M[mix.a].name:qty+" × "+M[mix.a].name+" + "+qty+" × "+M[mix.b].name}</b></div><div class="kv"><span>Ergebnis</span><b>${known?(resonanceKnown(r.id)||safePractice()?quantityLabel(yieldFor(r,s.mode)*qty,"Elixier","Elixiere"):(yieldFor(r,r.mode)-1)*qty+"–"+yieldFor(r,r.mode)*qty+" Elixiere"):"???"}</b></div>${risk?`<p class="experiment-risk">Unbekannte Mischungen können misslingen. Bei falscher Resonanz erhältst du nur einen Hinweis; andere Mischungen können Schlacke oder einen seltsamen Trank ergeben. Bekannte Rezepte sind sicher, aber falsche Resonanz bringt keine EP oder Forschung.</p>`:""}${missingIngredients(mix,qty).length?uiButton("go:"+shortageDestination(missingIngredients(mix,qty)),shortageLabel(missingIngredients(mix,qty))+" · "+shortageText(missingIngredients(mix,qty)),false,"block secondary"):""}</div>`:""}${mix?capacityNote(brewSpace(qty)):""}${productionNote("brew")}${lastBrewHTML()}${uiButton("start",blocked|| (risk?"⚗ Experiment starten":"⚗ Kessel bedienen"),!!blocked,"block")}<div style="margin-top:8px">${uiButton("close","Zurück in den Laden",false,"block secondary")}</div>${autoHTML()}`}
function refineHTML(){
 if(shop.devices.refine)return jobBox("refine");
 if(!sl("refinery"))return `<div class="jobbox"><h3>Veredelungswerkstatt</h3><p>Hier entstehen Meisterelixiere aus fertig gebrauten Stoffen. Erforsche die Werkstatt ab 5 Ladenruf. Reisende Meister bringen neue Rezeptrollen.</p><div class="kv"><span>Ladenruf</span><b>${shop.rep}/5</b></div></div>${uiButton("go:research","Werkstatt freischalten",false,"block")}`;
 let qty=clamp(selectedRefineBatch,1,refineMax());
 const can=r=>refineAvailable(r)&&bag(r.a)>=qty&&bag(r.b)>=qty&&productionAllowed("refine",qty)&&bagFits(refineSpace(qty),null,2*qty);
 const visible=SPECIAL.filter(r=>revealed(r.id)||TRAINING_MODE).sort((a,b)=>(b.id===focusedRefine)-(a.id===focusedRefine)||Number(can(b))-Number(can(a)));
 return `<p>Veredle zwei fertige Elixiere aus deinem Rucksack. Goldene Rezeptkarten sind sofort herstellbar.</p>${capacityNote(refineSpace(qty),2*qty)}${productionNote("refine")}${refineMax()>1?`<label class="field-label">Veredelungs-Chargen</label><div class="segmented">${[...new Set([1,3,5,7,9,refineMax(),qty])].filter(q=>q<=refineMax()).map(q=>`<button data-ui="refinebatch:${q}" class="${q===qty?"selected":""}">${q}×</button>`).join("")}</div>`:""}${visible.map(r=>{
  let ready=can(r),eligible=refineAvailable(r),missing=[r.a,r.b].filter(i=>bag(i)<qty),selected=r.id===focusedRefine;
  return `<article class="refine-card ${ready?"craftable":""} ${selected?"refine-focus":""} ${!eligible?"locked":""}"><header><span class="symbol">${r.icon}</span><div><h3>${r.name}</h3><small class="refine-status">${ready?"✓ Bereit zum Veredeln":!eligible?"🔒 Ruf "+r.rep+" benötigt":!productionAllowed("refine",qty)?"Pausen-Chargen ausgeschöpft":!bagFits(refineSpace(qty),null,2*qty)?"Rucksack zu voll":"Zutaten fehlen"}</small></div></header><div class="refine-ingredients">${[r.a,r.b].map(i=>`<div class="${bag(i)>=qty?"have":"missing"}"><span>${ITEMS[i].icon} ${ITEMS[i].name}</span><b>${bag(i)}/${qty}</b></div>`).join("")}</div>${uiButton("refine:"+r.idx,ready?"✦ Jetzt veredeln · "+qty+"×":!eligible?"Ab "+r.rep+" Ruf":!productionAllowed("refine",qty)?"Morgen oder bei geöffnetem Laden":!bagFits(refineSpace(qty),null,2*qty)?"Rucksack zu voll":"Nicht genügend Elixiere",!ready,"block refine-start")}${eligible&&missing.length?`<div class="refine-missing">${[...new Set(missing)].map(i=>shop.stock[i]>0?uiButton("go:shelf",ITEMS[i].name+" aus Auslage holen",false,"block secondary"):uiButton("prepare:"+i+":"+Math.max(1,qty-bag(i)),ITEMS[i].name+" herstellen",false,"block secondary")).join("")}</div>`:""}</article>`;
 }).join("")||'<div class="empty">Dein erster Meister muss dir eine Rezeptrolle überreichen.</div>'}<div class="jobbox"><b>${SPECIAL.length-visible.length} weitere Meisterrezepte noch geheim</b><p>Neue Besucher erscheinen mit höheren Rängen und erledigten Lieferungen.</p>${uiButton("letters","Besucher & Rezeptrollen",false,"block secondary")}</div>`
}


function shelfHTML(){let list=ITEMS.filter(r=>bag(r.id)>0||shop.stock[r.id]>0);return `${!guidedPractice()?'<div class="stock-actions">'+uiButton("bag","Zum Rucksack",false,"small secondary")+(villageState().annex?uiButton("go:annex","Zum Lagerhaus",false,"small secondary"):"")+"</div>":""}<p>Stelle Waren aus dem Rucksack in die Auslage, damit Kunden sie kaufen können.</p><div class="jobbox"><strong>${n(total(shop.stock))} / ${stockCap()} Auslageplätze belegt</strong><div class="list-progress"><i style="width:${total(shop.stock)/stockCap()*100}%"></i></div><div class="stock-actions">${guidedPractice()?"":uiButton("stockorders","Bestellungen einräumen",orderStockNeed()<=0,"block")}${uiButton("stockall","Alles einräumen",!list.some(r=>bag(r.id)>0)||total(shop.stock)>=stockCap(),"small secondary")}</div>${!guidedPractice()&&orderStockNeed()>0&&total(shop.stock)>=stockCap()?`<p class="caption">Beim Einräumen der Bestellungen wird freier Platz automatisch geschaffen.</p>`:""}</div><div class="segmented">${[1,5,10].map(q=>`<button class="${stockQty===q?"selected":""}" data-ui="stockqty:${q}">${q}×</button>`).join("")}</div>${list.length?list.map(r=>row(r.icon,r.name,`Rucksack: ${n(bag(r.id))} · Auslage: ${shop.stock[r.id]} · ${customerValue(r)} ◈`,uiButton("stock:"+r.id,"+"+Math.min(stockQty,bag(r.id),stockCap()-total(shop.stock))+" einräumen",bag(r.id)<=0||total(shop.stock)>=stockCap(),"small")+uiButton("unstock:"+r.id,"Einpacken",shop.stock[r.id]<=0||!bagRoom(),"small ghost"))).join(""):`<div class="empty">Noch keine Elixiere. Benutze den Kessel.</div>${uiButton("go:brew","Zum Kessel",false,"block secondary")}`}`}
function orderAction(q){
 if(shop.evening&&!guidedPractice())return uiButton("daybook","Nächsten Tag planen",false,"small secondary");
 const r=ITEMS[q.item],need=q.qty-shop.stock[q.item],job=shop.devices.brew,ref=shop.devices.refine;
 if(need<=0&&safePractice())return uiButton("go:counter","An der Theke bedienen",false,"small secondary");
 if(need<=0)return uiButton("servego:"+q.uid,arrived(q.uid)?"Kunden direkt bedienen":"Zum Kunden gehen",false,"small secondary");
 if(bag(q.item)>=need&&safePractice())return uiButton("go:shelf","Ware einräumen",false,"small secondary");
 if(bag(q.item)>=need)return uiButton("stockgo",total(shop.stock)>=stockCap()?"Auslage: Platz schaffen":"Bestellungen direkt einräumen",false,"small secondary");
 if(!isBase(q.item)){
  if(ref)return uiButton((Date.now()>=ref.end?"pickup:":"go:")+"refine",Date.now()>=ref.end?"Veredelung abholen":"Zur Veredelung",false,"small secondary");
  if(!sl("refinery"))return uiButton("go:research","Werkstatt erforschen",false,"small secondary");
  let missing=[r.a,r.b].find(i=>bag(i)<1);if(missing!==undefined)return shop.stock[missing]>0?uiButton("go:shelf",ITEMS[missing].name+" einpacken",false,"small secondary"):uiButton(("prepare:"+missing),ITEMS[missing].name+" herstellen",false,"small secondary");
  return uiButton("prepare:"+q.item+":"+Math.max(1,need-bag(q.item)),"Elixier veredeln",false,"small secondary")
 }
 if(job)return uiButton((Date.now()>=job.end?"pickup:":"go:")+"brew",Date.now()>=job.end?"Ergebnis abholen":"Zum arbeitenden Kessel",false,"small secondary");
 const perBatch=Math.max(1,resonanceKnown(r.id)?yieldFor(r,r.mode):yieldFor(r,r.mode)-1),batches=Math.max(1,Math.min(maxBatch(),Math.ceil(Math.max(1,need-bag(q.item))/perBatch))),missing=missingIngredients(r,batches);if(missing.length)return uiButton("prepare:"+q.item,shortageLabel(missing)+" · "+shortageText(missing),false,"small secondary");
 return uiButton("prepare:"+q.item,"Bestellung brauen",false,"small secondary");
}
const portrait=q=>Characters.src(q.name);
function customerHTML(){let q=selectedOrder();if(!q)return '<div class="empty">Dieser Kunde hat den Laden verlassen.</div>';let r=ITEMS[q.item],ready=arrived(q.uid),enough=avail(q.item)>=q.qty,close=nearOrder(q.uid);
 return `<div class="selected-order"><img class="customer-avatar" src="${portrait(q)}" alt=""><div><h3>${q.name}</h3><span class="customer-status">${ready?"Wartet auf Bedienung":"Kommt herein"} · <span data-patience="${q.uid}">${patienceText(q)}</span></span><p>„${customerRequest(q)}“</p>${customerLabel(q)?`<small class="customer-trait">${customerLabel(q)}</small>`:""}</div></div><div class="order-detail"><div class="kv"><span>Bestellung</span><b>${r.icon} ${r.name} ×${q.qty}</b></div><div class="kv"><span>In der Auslage</span><b>${shop.stock[q.item]} / ${q.qty}</b></div><div class="kv"><span>Im Rucksack</span><b>${bag(q.item)}</b></div><div class="kv"><span>Erlös</span> <b>${n(customerValue(r)*q.qty)} ◈</b></div>${tipMarkup(q)}</div><div class="order-actions">${uiButton("serve:"+q.uid,!close?"Geh näher zum Kunden":!ready?"Kunde läuft zur Theke":!enough?"Bestellung noch nicht bereit":"Bedienen · +"+customerValue(r)*q.qty+" ◈",!close||!ready||!enough,"block")}${!close?uiButton("customer:"+q.uid,"Zum Kunden gehen",false,"block secondary"):!enough?orderAction(q):""}${(!TRAINING_MODE||tutorialStage()>=LESSONS.length)&&close?uiButton("decline:"+q.uid,"Bestellung ablehnen",false,"small ghost"):""}</div>`;
}
function customersHTML(){return '<h4>Kunden im Laden</h4>'+(shop.queue.length?'<div class="customer-list">'+shop.queue.map(q=>{let r=ITEMS[q.item],ready=arrived(q.uid),enough=avail(q.item)>=q.qty;return `<button class="customer-chip ${selectedUid===q.uid?"selected":""}" data-ui="customer:${q.uid}" aria-pressed="${selectedUid===q.uid}"><img class="customer-avatar" src="${portrait(q)}" alt=""><span class="customer-info"><b>${q.name}</b><small>${r.icon} ${r.name} ×${q.qty}</small>${customerLabel(q)?`<small class="customer-trait">${customerLabel(q)}</small>`:""}${tipMarkup(q)}<span class="customer-status ${enough?"ready":""}">${ready?(enough?"Bereit zum Verkauf":"Wartet auf Ware"):"Kommt herein"}</span></span><span class="customer-time" data-patience="${q.uid}">${patienceText(q)}</span></button>`}).join("")+"</div>":'<div class="empty">Noch keine Kunden.</div>')}
function nextMajorGoal(){
 if(TRAINING_MODE||introActive())return null;
 const order=Campaign.orders(s.campaign)[0],visitor=currentVisitor(),u=STORE_UP.find(x=>x.id==="refinery");
 if(shop.day===1&&!s.campaign.claimed.includes("mira")&&!visitor)return {title:"Morgen: erster Besuch",detail:"Mira kommt frühestens an Tag 2. Heute hast du Zeit für deinen Laden.",action:"letters",button:"Chronik ansehen"};
 if(!s.campaign.completed.length&&order)return {title:"Erster Fernauftrag",detail:order.title,action:"go:mailbox",button:"Zum Briefkasten"};
 if(!s.campaign.completed.length&&visitor)return {title:"Erster Fernauftrag",detail:visitor.name+" wartet im Hof.",action:"go:visitor",button:"Zum Besucher"};
 if(!sl("refinery"))return {title:"Veredelungswerkstatt",detail:n(Math.min(s.gold,u.price))+"/"+u.price+" Gold · "+n(Math.min(s.rp,u.rp))+"/"+u.rp+" Forschung · "+Math.min(shop.rep,u.rep)+"/"+u.rep+" Ruf",action:"go:research",button:"Zum Ausbau"};
 if(order)return {title:"Nächster Fernauftrag",detail:order.title,action:"go:mailbox",button:"Zum Briefkasten"};
 return null;
}
function progressionHTML(){let m=MILESTONES.find(m=>!shop.milestones.includes(m.id));return '<h4>Dein nächstes Ziel</h4>'+(!m?'<div class="milestone-card"><strong>Meister des Ladens</strong><p>Alle Meilensteine abgeschlossen!</p></div>':`<div class="milestone-card"><strong>${m.title}</strong><p>${m.desc}</p><div class="list-progress milestone-progress"><i style="width:${Math.min(100,m.value()/m.goal*100)}%"></i></div><div class="kv"><span>${Math.min(m.goal,m.value())}/${m.goal}</span><b>+${m.gold} ◈${m.rp?" · +"+m.rp+" ✧":""}</b></div>${m.go?uiButton("go:"+m.go,"Zur Station",false,"small secondary"):""}</div><p class="caption">${shop.milestones.length}/${MILESTONES.length} Meilensteine erreicht</p>`)}
function counterHTML(){let list=shop.queue;return `${TRAINING_MODE?"":uiButton("staff","♟ Personal & Kundenverkehr",false,"block secondary")}<p>Bediene die eintreffenden Kunden. Du verkaufst direkt aus dem Rucksack oder aus der Auslage; dein Personal braucht die Auslage. Jeder zufriedene Kunde steigert deinen Ladenruf.</p><p class="caption">Teure Rezepte bringen erst ab Tag 5 den vollen Preis. Viel vom selben an einem Tag wird billiger.</p><div class="jobbox"><strong>${quantityLabel(shop.served,"Kunde","Kunden")} bedient · ${n(shop.revenue)} ◈ Ladenumsatz</strong><p>Tag ${shop.day}: ${quantityLabel(shop.daySales,"Verkauf","Verkäufe")} · ${n(shop.dayRevenue)} ◈</p></div>${list.length?list.map(q=>{let r=ITEMS[q.item],ready=arrived(q.uid),enough=avail(q.item)>=q.qty;return row(r.icon,q.name+" · "+r.name+" ×"+q.qty,`Auslage: ${shop.stock[q.item]}/${q.qty} · +${customerValue(r)*q.qty} ◈ · ${ready?"Wartet":"Kommt herein"} · <span data-patience="${q.uid}">${patienceText(q)}</span>${customerLabel(q)?" · "+customerLabel(q):""}${tipMarkup(q)}`,uiButton("serve:"+q.uid,!ready?"Kunde läuft zur Theke":enough?"Bedienen · +"+customerValue(r)*q.qty+" ◈":"Nicht genug in der Auslage",!ready||!enough,"block")+(!enough?orderAction(q):"")+uiButton("customer:"+q.uid,"Kunden ansehen",false,"small ghost"))}).join(""):'<div class="empty">Gerade wartet niemand. Neue Kunden kommen von selbst.</div>'}`}
function guildHTML(){let list=ITEMS.filter(r=>bag(r.id)>0);return `<h3>Elixiere an die Gilde verkaufen</h3><p>Verkaufe überschüssige Elixiere aus dem Rucksack. Der Stückpreis fällt nach jedem Verkauf derselben Sorte und erholt sich am nächsten Tag. Ladenkunden zahlen deutlich mehr.</p>`+ (list.length?list.map(r=>row(r.icon,r.name,`${n(bag(r.id))} verfügbar · ${wholesalePrice(r)} ◈ nächstes Stück · Ladenkunde: ${customerValue(r)} ◈`,uiButton("sell:"+r.id,"1 verkaufen",false,"small secondary")+uiButton("sellall:"+r.id,"Alle verkaufen · "+n(wholesaleQuote(r.id,bag(r.id)))+" ◈",false,"small ghost"))).join(""):'<div class="empty">Dein Rucksack enthält keine verkäuflichen Elixiere. Ware in der Auslage und im Lagerhaus bleibt geschützt.</div>')+(!TRAINING_MODE?uiButton("contracts","Fernaufträge ansehen",false,"block secondary"):"")}

function researchEntries(){
 const items=[...upgrades.map(u=>({u,kind:"labor",action:"buy:"+u.id,l:level(u.id),full:level(u.id)>=u.max,eligible:allowed(u),c:cost(u),miss:u.requires.filter(id=>!level(id)).map(id=>upgrades.find(z=>z.id===id).name),repGap:Math.max(0,(u.rep||0)-shop.rep),evening:false})),...STORE_UP.map(u=>({u,kind:"laden",action:"shopbuy:"+u.id,l:sl(u.id),full:sl(u.id)>=(u.max||1),eligible:shopUpgradeAllowed(u),c:shopCost(u),miss:u.req&&!sl(u.req)?[STORE_UP.find(z=>z.id===u.req).name]:[],repGap:Math.max(0,u.rep-shop.rep),evening:!!u.evening&&!shop.evening}))];
 for(const x of items){if(x.u.all&&!recipes.every(r=>s.known.includes(r.id)))x.miss.push("ursprüngliche Grundrezepte "+recipes.filter(r=>s.known.includes(r.id)).length+"/"+recipes.length);x.affordable=s.gold>=x.c.gold&&s.rp>=x.c.rp;x.ready=!x.full&&x.eligible&&x.affordable}
 // Available purchases first; then attainable goals before distant prerequisites.
 const compare=(a,b)=>Number(b.eligible)-Number(a.eligible)||a.miss.length-b.miss.length||a.repGap-b.repGap||Number(a.evening)-Number(b.evening)||a.c.gold-b.c.gold||a.c.rp-b.c.rp;
 return {ready:items.filter(x=>x.ready).sort(compare),next:items.filter(x=>!x.ready&&!x.full).sort(compare).slice(0,3),later:items.filter(x=>!x.ready&&!x.full).sort(compare).slice(3),owned:items.filter(x=>x.full)}
}
function researchCard(x){
 const {u,kind,l,full,eligible,c,ready,miss,repGap,evening}=x,maximum=kind==="labor"?u.max:u.max||1;
 const price=n(c.gold)+" ◈ + "+n(c.rp)+" ✧";
 let needs=[];
 if(repGap)needs.push("Ruf "+shop.rep+"/"+u.rep);
 if(miss.length)needs.push("Benötigt: "+miss.join(", "));
 if(evening)needs.push("Feierabend abwarten");
 if(!full&&!x.affordable){if(s.gold<c.gold)needs.push(n(c.gold-s.gold)+" Gold fehlen");if(s.rp<c.rp)needs.push(n(c.rp-s.rp)+" Forschung fehlen")}
 const label=full?"Erworben":price+(ready?"":!eligible?" · Gesperrt":" · Noch nicht bezahlbar");
 return '<div class="research-item" data-research-id="'+u.id+'" data-research-state="'+(full?"owned":ready?"ready":"locked")+'">'+row(u.icon,u.name+(maximum>1?" · "+l+"/"+maximum:""),u.desc+" · "+(kind==="labor"?"Labor-Technologie":"Ladenausbau")+(u.rep?" · ab "+u.rep+" Ruf":"")+(needs.length&&!full?" · "+needs.join(" · "):""),uiButton(x.action,label,!ready,ready?"block":"block secondary"),ready?"research-ready":full?"research-owned":"research-locked")+Workshop.preview(u.id)+'</div>';
}
function researchHTML(){
 if(TRAINING_MODE&&tutorialStage()===5){let u=upgrades.find(z=>z.id==="satchel"),c=cost(u);return '<p>Forschung und Ausbau verbessern die Produktion und erschließen später neue Stoffe.</p><h3>Deine erste Investition</h3>'+row(u.icon,u.name,u.desc,uiButton("buy:satchel",c.gold+" ◈ · Sammelkorb kaufen",s.gold<c.gold||s.rp<c.rp,"block"))+'<p class="caption">Im normalen Spiel findest du hier auch Kessel, Automatisierung, Veredelungswerkstatt und Ladenhelfer.</p>'}
 let g=researchEntries();
 return `<div class="research-heading"><h3>Jetzt verfügbar <span>${g.ready.length}</span></h3>${g.ready.map(researchCard).join("")||'<p class="empty">Aktuell ist kein Ausbau bezahlbar und freigeschaltet.</p>'}</div>${g.next.length?'<h3>Deine nächsten Ziele</h3>'+g.next.map(researchCard).join(""):""}${g.later.length||g.owned.length?'<details id="researchMore" class="research-more"><summary>Weitere Ausbauten ('+g.later.length+') · Erworben ('+g.owned.length+')</summary>'+g.later.map(researchCard).join("")+(g.owned.length?'<h3>Erworben</h3>'+g.owned.map(researchCard).join(""):"")+'</details>':""}${TRAINING_MODE?"":showcaseHTML()+'<div class="research-links">'+uiButton("staff","♟ Personal verwalten",false,"block secondary")+uiButton("daybook","Tagesbuch & Planung",false,"block secondary")+'</div>'}`;
}

function bagHTML(){return `${!guidedPractice()?'<div class="stock-actions">'+uiButton("go:shelf","Zur Auslage",false,"small secondary")+(villageState().annex?uiButton("go:annex","Zum Lagerhaus",false,"small secondary"):"")+"</div>":""}<p><b>${capacityText()}</b>. ${bagCount()>BAG_CAP?"Dein alter Bestand bleibt vollständig erhalten. Räume zuerst Platz frei.":"Rohstoffe und Nebenprodukte zählen nicht zum Elixierlimit."}</p><h3>Rohstoffe</h3>${M.map((m,i)=>row(unlocked(i)?m.icon:"?",unlocked(i)?m.name:"Unbekannter Stoff",unlocked(i)?n(s.materials[i])+" im Rucksack":"Noch nicht freigeschaltet")).join("")}<h3>Elixiere</h3>${ITEMS.filter(r=>bag(r.id)>0).map(r=>row(r.icon,r.name,n(bag(r.id))+" im Rucksack")).join("")||'<div class="empty">Noch keine Elixiere.</div>'}${!TRAINING_MODE&&(shop.byproducts.slag||shop.byproducts.odd)?`<h3>Nebenprodukte</h3>${Object.entries(BYPRODUCTS).filter(([id])=>shop.byproducts[id]>0).map(([id,b])=>row(b.icon,b.name+" ×"+n(shop.byproducts[id]),b.description,uiButton("byproduct:"+id,id==="slag"?"2 Schlacke verwerten":"Trank untersuchen · +3 Forschung",id==="slag"&&shop.byproducts.slag<2,"block secondary"))).join("")}`:""}`}
function codexHTML(){let shownBase=BASE.filter(r=>template(r.id)),shownSpecial=SPECIAL.filter(r=>revealed(r.id));return `<div class="jobbox"><h3>${s.known.length+shop.discovered.length} / ${ITEMS.length} hergestellt</h3><p>${quantityLabel(shownBase.length+shownSpecial.length,"Rezeptur","Rezepturen")} durch Experimente oder Rollen bekannt. Weitere gibt es von Reisenden und durch Waldgeschichten.</p>${uiButton("letters","Besucher & Rezeptrollen",false,"block secondary")}</div><h3>Grundrezepturen · ${s.known.length}/${BASE.length}</h3>${shownBase.map(r=>row(r.icon,r.name,M[r.a].name+" + "+M[r.b].name+" · "+resonanceLabel(r)+(resonanceHint(r)?" · "+resonanceHint(r):"")+(s.known.includes(r.id)?" · hergestellt":" · Rezeptrolle"),uiButton("prepare:"+r.id,"Zum Kessel",false,"small secondary"))).join("")}<p class="caption">${BASE.length-shownBase.length} Grundrezepturen noch unentdeckt.</p><h3>Meisterrezepturen · ${shop.discovered.length}/${SPECIAL.length}</h3>${shownSpecial.map(r=>row(r.icon,r.name,ITEMS[r.a].name+" + "+ITEMS[r.b].name+(shop.discovered.includes(r.id)?" · hergestellt":" · Rezeptrolle")+" · ab "+r.rep+" Ruf",uiButton("go:refine","Zur Veredelung",false,"small secondary"))).join("")}<p class="caption">${SPECIAL.length-shownSpecial.length} Meisterrezepturen noch geheim.</p>${failedCodexHTML()}`}

function renderRecipeControl(force=false){let box=$("recipeControl");if(!box)return;let list=$("recipeList"),toggle=$("recipeToggle"),search=$("recipeSearch"),visible=drawer==="brew"&&!shop.devices.brew&&!guidedPractice();box.hidden=!visible;if(!visible)return;
 let r=currentRecipe(),known=BASE.filter(x=>template(x.id));toggle.textContent=recipeExpanded?"Rezeptliste schließen":r&&template(r.id)?r.icon+" "+r.name+" · Rezept wechseln":"Rezeptbuch öffnen · "+known.length;toggle.setAttribute("aria-expanded",String(recipeExpanded));list.hidden=!recipeExpanded;search.hidden=!recipeExpanded;if(!recipeExpanded)return;
 // While a pointer is selecting a recipe or a search input is focused, leave the same DOM in place.
 let key=known.map(x=>x.id+":"+resonanceLabel(x)+":"+resonanceHint(x)).join(",")+"|"+recipeQuery+"|"+(r?.id??"");if(key===recipeListKey)return;if(backgroundTick&&!force&&recipeListKey!==null)return;
 let q=recipeQuery.toLocaleLowerCase("de-DE").trim();list.innerHTML=known.filter(x=>!q||x.name.toLocaleLowerCase("de-DE").includes(q)).map(x=>`<button type="button" class="recipe-option ${r?.id===x.id?"selected":""}" data-ui="recipe:${x.id}"><span class="recipe-icon">${x.icon}</span><span><b>${x.name}</b><small>${M[x.a].name} + ${M[x.b].name} · ${resonanceLabel(x)}${resonanceHint(x)?" · "+resonanceHint(x):""}${s.known.includes(x.id)?"":" · Rolle"}</small></span></button>`).join("")||'<div class="empty">Keine passende Rezeptur.</div>';recipeListKey=key;
}
function compactStationHelp(body){
 const p=body.querySelector?.(":scope > p:first-of-type:not(.caption)");
 if(!p||!["bag","brew","shelf","guild","counter","refine","research"].includes(drawer))return;
 const wrap=document.createElement("div"),button=document.createElement("button");
 wrap.className="station-help";button.type="button";button.className="mobile-only icon-button station-help-info";button.dataset.ui="stationinfo";button.setAttribute("aria-label","Vollständigen Stationshinweis lesen");button.textContent="i";
 p.parentNode.insertBefore(wrap,p);wrap.appendChild(p);wrap.appendChild(button)
}
function openGameModal(){
 const modal=$("modal"),body=$("modalBody"),heading=body.querySelector?.("h2");
 if(heading){heading.tabIndex=-1;heading.setAttribute("autofocus","")}
 if(!modal.open)modal.showModal();
 heading?.focus({preventScroll:true});body.scrollTop=0;modal.scrollTop=0
}
function showStationInfo(){const p=$("drawerBody").querySelector?.(".station-help p");if(!p)return;const m=$("modal"),b=$("modalBody");b.innerHTML="<h2>Stationshinweis</h2>";let copy=document.createElement("p");copy.textContent=p.textContent;b.appendChild(copy);openGameModal()}
function renderDrawer(force=false){if(!drawer)return;
 if(purchaseLockActive()&&purchaseDrawer===drawer&&drawerKey===drawer){syncPurchaseLock();updateDynamic();renderTutorial();return}
let st=STATIONS.find(z=>z.id===drawer)||Object.values(FOREST_AREAS).flat().find(z=>z.id===drawer),titles={forestJournal:"Fundjournal",story:"Waldgeschichten",forestLantern:"Waldlaterne",forestKeeper:"Sonderauftrag",forestBloom:"Mondlichtpilze",forestSpring:"Alte Quelle",forestResin:"Bernsteinharz",test:"TESTMODUS",bag:"Rucksack",codex:"Kodex",daybook:"Tagesbuch",contracts:"Fernaufträge",mailbox:"Briefkasten",visitor:"Reisender Besucher",staff:"Personal",market:"Dorfmarkt",villageBoard:"Dorfaufträge",builder:"Baumeister",annex:"Lagerhaus",reserve:"Vorratslager",greenhouse:"Gewächshaus",plot0:"Beet 1",plot1:"Beet 2",plot2:"Beet 3",plot3:"Beet 4",letters:"Besucher & Rollen",customer:"Bestellung · "+(selectedOrder()?.name||"Kunde")};let body=$("drawerBody");
 if(!force&&backgroundTick&&(Date.now()<drawerInteractionUntil||body.contains?.(document.activeElement)&&document.activeElement?.matches?.("select,input,textarea"))){drawerDirty=true;updateDynamic();return}
 $("drawerSub").textContent=st?"STATION · "+st.icon:"DEIN LABOR";$("drawerTitle").textContent=st?st.name:titles[drawer]||"Labor";
 let funcs={forestJournal:()=>nightHTML()+expeditionHTML(false),nightLamp:()=>nightNodeHTML("nightLamp"),nightHandle:()=>nightNodeHTML("nightHandle"),nightDoor:()=>nightNodeHTML("nightDoor"),nightDiary:()=>nightNodeHTML("nightDiary"),nightMarks:()=>nightNodeHTML("nightMarks"),nightSteps:()=>nightNodeHTML("nightSteps"),nightBox:()=>nightNodeHTML("nightBox"),nightHandle:()=>nightNodeHTML("nightHandle"),nightDoor:()=>nightNodeHTML("nightDoor"),nightCircle:()=>nightNodeHTML("nightCircle"),story:storyHTML,forestKeeper:storyHTML,forestLantern:()=>storyNodeHTML("forestLantern"),forestBloom:()=>storyNodeHTML("forestBloom"),forestSpring:()=>storyNodeHTML("forestSpring"),forestResin:()=>storyNodeHTML("forestResin"),test:testDashboard,market:marketHTML,villageBoard:villageBoardHTML,builder:builderHTML,annex:annexHTML,reserve:reserveHTML,staff:staffHTML,greenhouse:greenhouseHTML,plot0:()=>plotHTML(0),plot1:()=>plotHTML(1),plot2:()=>plotHTML(2),plot3:()=>plotHTML(3),herbs:herbsHTML,brew:()=>storyBrewHTML()+brewHTML()+focusHTML(),shelf:shelfHTML,guild:guildHTML,research:researchHTML,refine:refineHTML,counter:counterHTML,bag:bagHTML,codex:()=>codexHTML()+storyCodexHTML(),customer:customerHTML,daybook:daybookHTML,contracts:()=>contractsHTML(false),mailbox:()=>contractsHTML(true),visitor:visitorHTML,letters:lettersHTML};let html=(Expedition.nodes[drawer]||Expedition.consoles[drawer]?expeditionNodeHTML(drawer):funcs[drawer]?.())||"",scroll=$("drawerScroll").scrollTop,bodyScroll=body.scrollTop,previousKey=drawerKey,detailsOpen=previousKey===drawer&&!!$("researchMore")?.open;
 if(drawerKey!==drawer||drawerHTMLCache!==html){body.innerHTML=html;compactStationHelp(body);if(["visitor","story","forestKeeper"].includes(drawer))window.alchemistAnimateDialogue?.();if(detailsOpen&&$("researchMore"))$("researchMore").open=true;$("drawerScroll").scrollTop=previousKey===drawer?scroll:0;body.scrollTop=previousKey===drawer?bodyScroll:0;drawerHTMLCache=html;drawerKey=drawer}drawerDirty=false;renderRecipeControl(force);syncPurchaseLock();updateDynamic();renderTutorial();window.alchemistSyncDrawerPrimary?.();window.alchemistUpdateContext?.()}

function updateDynamic(){Talk.watch();if(typeof Find!=="undefined"&&typeof document.createElement==="function"&&document.body?.appendChild)Find.watch();document.querySelectorAll("[data-progress]").forEach(el=>{let d=shop.devices[el.dataset.progress];if(d)el.style.width=clamp((Date.now()-d.start)/(d.end-d.start)*100,0,100)+"%"});document.querySelectorAll("[data-job-time]").forEach(el=>{let d=shop.devices[el.dataset.jobTime];if(d)el.textContent=Math.max(0,Math.ceil((d.end-Date.now())/1000))+" s verbleibend"});document.querySelectorAll("[data-patience]").forEach(el=>{let q=shop.queue.find(q=>q.uid===el.dataset.patience);if(q)el.textContent=patienceText(q)});document.querySelectorAll("[data-tip]").forEach(el=>{let q=shop.queue.find(q=>q.uid===el.dataset.tip);if(q)el.textContent=tipText(q)});let h=document.querySelector('[data-ui="harvest"]');if(h){h.disabled=!canGather();h.textContent=gatherLabel()}window.alchemistSyncDrawerPrimary?.();window.alchemistUpdateContext?.()}
const hudCache=new Map();const setHTML=(id,html)=>{if($(id)&&hudCache.get(id)!==html){$(id).innerHTML=html;hudCache.set(id,html)}};
function onboardingFocusStage(){return s.campaign.testUnlockAll||shop.day>=3||shop.rep>=12||shop.served>=10?3:shop.day===2?2:1}
function updateHUD(){
 $("gold").textContent=n(s.gold);$("rp").textContent=n(s.rp);$("renown").textContent=n(shop.rep);$("rank").textContent=rankName(ranks,s.xp)+" · "+n(s.xp)+" EP";$("rank").title=shop.served<1?"Adept: 35 EP und 1 bedienter Kunde":shop.served<5?"Geselle: 75 EP und 5 bediente Kunden ("+shop.served+"/5)":"Rangfortschritt nach Erfahrungspunkten";$("mapDay").textContent=(shop.evening?"☾ Abend ":"☀ Tag ")+shop.day;$("customerCount").textContent=world?.inForest?"❧ Wald":world?.inGarden?"🌱 Gewächshaus":shop.queue.length+"/"+customerCapacity()+" Kunden im Laden";
 if($("openStatus")){$("openStatus").textContent=shop.evening?"☾ Abendplanung":"● Laden geöffnet";$("openStatus").classList.toggle("evening",shop.evening)}
 let idx=shopRanks.findLastIndex(r=>shop.rep>=r[0]),cur=shopRanks[idx],next=shopRanks[idx+1];$("shopRank").textContent=cur[1];$("reputation").textContent=next?shop.rep+" / "+next[0]+" Ruf":shop.rep+" Ruf · Meisterrang";$("repBar").style.width=(next?(shop.rep-cur[0])/(next[0]-cur[0])*100:100)+"%";
 let t=selectedOrder()||shop.queue.find(q=>arrived(q.uid)&&avail(q.item)>=q.qty)||shop.queue[0],job=shop.devices.brew,ref=shop.devices.refine;let task="";
 if(t){let item=ITEMS[t.item];task=`<h4>${selectedUid===t.uid?"Ausgewählte Bestellung":"Nächste Bestellung"}</h4><strong class="task-strong">${item.icon} ${item.name} ×${t.qty}</strong><p>${t.name} · +${customerValue(item)*t.qty} Gold ${customerLabel(t)?"· "+customerLabel(t):""}</p>${tipMarkup(t)}<div class="order-meter"><i style="width:${Math.min(100,shop.stock[t.item]/t.qty*100)}%"></i></div><p class="order-count">${Math.min(t.qty,shop.stock[t.item])}/${t.qty} in Auslage · ${bag(t.item)} Rucksack</p>${orderAction(t)}`}
 else task='<h4>Aufgabe</h4><strong class="task-strong">Bereite den Laden vor</strong><p>Neue Kunden betreten den Laden automatisch.</p>';
 if($("nextGoal")){const g=nextMajorGoal();$("nextGoal").hidden=!g;setHTML("nextGoal",g?'<h4>Nächstes großes Ziel</h4><strong>'+g.title+'</strong><p class="caption">'+g.detail+'</p>'+uiButton(g.action,g.button,false,"small secondary"):"")}
 setHTML("task",task+studyHTML()+recoveryHTML()+(storyEnabled()&&(Story.active(shop)||storyOffer())?uiButton("story","❧ Sonderauftrag · Wald",false,"block secondary"):""));setHTML("customers",customersHTML());
 const urgent=shop.queue.slice().sort((a,b)=>a.patience-b.patience)[0];
 if($("desktopOrder")){const show=urgent&&!world?.inCourtyard;$("desktopOrder").hidden=!show;if(show){const item=ITEMS[urgent.item];setHTML("desktopOrder",`<span class="urgent-icon">${item.icon}</span><span class="urgent-copy"><strong>${item.name} ×${urgent.qty}</strong><small>${urgent.name} · <span data-patience="${urgent.uid}">${patienceText(urgent)}</span></small></span><span class="urgent-expand" aria-hidden="true">▾</span>`)}}
 if($("desktopRank"))$("desktopRank").textContent=rankName(ranks,s.xp)+" · "+n(s.xp)+" EP";
 if(!guidedPractice()){
  setHTML("quickTask",t?`<div><strong>${ITEMS[t.item].icon} ${ITEMS[t.item].name} ×${t.qty}</strong><small>${t.name} · ${Math.min(t.qty,shop.stock[t.item])}/${t.qty} in Auslage${customerLabel(t)?" · "+customerLabel(t):""}</small></div>${orderAction(t)}`:recoveryHTML()||studyHTML()||'<div><strong>Bereit für neue Kunden</strong><small>Produziere auf Vorrat.</small></div>'+uiButton("go:brew","Zum Kessel",false,"small secondary"));
  setHTML("resourceStrip",`<div class="raw-counters">${M.filter((_,i)=>unlocked(i)).map(m=>{let i=M.indexOf(m);return `<button class="raw-counter ${s.materials[i]<3?"low":""}" data-ui="go:${Forest.nodeFor(i)||(s.materials[i]<3?"market":"herbs")}" title="${m.name}: ${n(s.materials[i])}" aria-label="${m.name}: ${n(s.materials[i])}"><span style="color:${m.glow}">${m.icon}</span><span class="raw-name">${m.name}</span><b>${n(s.materials[i])}</b></button>`}).join("")}</div>`);
  const goal=goalInfo();setHTML("daily",`<h4>${shop.evening?"Abendplanung":"Tagesziel"} · Tag ${shop.day}</h4><div class="kv"><span>${shop.dayRewarded?"Abgeschlossen ✓":goal.label}</span><b>${n(Math.min(goal.progress,goal.target))}/${n(goal.target)}</b></div><div class="list-progress"><i style="width:${Math.min(100,goal.progress/goal.target*100)}%"></i></div><p class="caption">${goalStatus()}${goal.perfect&&!goal.failed&&!shop.dayRewarded?" · "+rewardText(goal.bonus):""}</p>${uiButton("daybook",shop.evening?"Abend planen":"Tagesbuch",false,"block secondary")}`);
 }
 if($("quickTask"))$("quickTask").hidden=guidedPractice();
 if($("resourceStrip"))$("resourceStrip").hidden=guidedPractice();
 const stage=onboardingFocusStage();if($("daily"))$("daily").hidden=guidedPractice()||stage<3&&!shop.evening;
 if(!TRAINING_MODE&&stage>=3){setHTML("progression",progressionHTML());$("progression").hidden=false}else if($("progression"))$("progression").hidden=true;
 if($("summary"))$("summary").hidden=stage===1;
 if($("journal"))$("journal").hidden=stage===1;
 if($("customers"))$("customers").hidden=stage===1&&shop.queue.length<=1;
 if($("campaignHUD"))$("campaignHUD").hidden=stage<3;
 if($("jobStatus"))$("jobStatus").hidden=false;
 if($("goalDetails"))$("goalDetails").hidden=stage<3;
 setHTML("jobStatus","<h4>Geräte</h4>"+[["brew",job,"Kessel"],["refine",ref,"Veredelung"]].map(([key,d,label])=>`<div class="kv"><span>${label}</span><b>${key==="refine"&&!sl("refinery")?"Gesperrt":d?Date.now()>=d.end?"Fertig ✓":"Arbeitet…":"Frei"}</b></div>${d&&Date.now()>=d.end?uiButton("pickup:"+key,"Abholen",false,"small secondary"):""}`).join(""));
 setHTML("summary",`<h4>Inventar & Betrieb</h4>${rolePower("sales")>0&&!shop.evening&&shop.queue.length&&!shop.queue.some(q=>avail(q.item)>=q.qty)?'<p class="caption">Verkaufshelfer wartet auf passende Ware.</p>':""}<div class="kv"><span>Elixiere im Rucksack</span><b>${n(bagCount())}/${BAG_CAP}</b></div><div class="kv"><span>Auslage</span><b>${total(shop.stock)}/${stockCap()}</b></div><div class="kv"><span>${shop.served===1?"Kunde bedient":"Kunden bedient"}</span><b>${shop.served}</b></div><div class="kv"><span>Entgangene Bestellungen</span><b>${shop.missed}</b></div><div class="kv"><span>Rezepte entdeckt</span><b>${s.known.length+shop.discovered.length}/${ITEMS.length}</b></div>${rolePower("sales")||rolePower("stock")||rolePower("garden")||rolePower("supply")||sl("bottler")?`<p class="caption">Automatisiert: ${[rolePower("sales")?"Verkauf":"",rolePower("stock")?"Einräumen":"",rolePower("garden")?"Garten":"",rolePower("supply")?"Nachschub":"",sl("bottler")?"Abfüllen":""].filter(Boolean).join(" · ")}</p>`:""}`);
 if(!TRAINING_MODE){setHTML("campaignHUD",storyCard()+campaignHUDHTML());refreshVisitor();refreshStory()}
 setHTML("journal","<h4>Laborjournal</h4>"+(s.logs.slice(0,5).map(e=>"<p>"+String(e.text).replace(/(?:Große )?Lieferaufträge|Großaufträge/g,"Fernaufträge").replace(/Lieferauftrag|Großauftrag/g,"Fernauftrag").replace(/Paketbriefkasten|Abgabebox/g,"Briefkasten").replace(/Dein Laden läuft jetzt selbstst[äa]ndig/g,"Einführung abgeschlossen")+"</p>").join("")||"<p>Dein Laden ist bereit. Geh zum Kessel.</p>"));
 if(world){refreshVillageStations();if(world.inCourtyard&&!world.inGarden)world.setStationState("greenhouse",gardenState().built?"active":shop.rep>=1?"ready":"",gardenState().built?"Gewächshaus":shop.rep<1?"Gewächshaus · 🔒":"Gewächshaus · Bauen");for(let key of ["brew","refine"]){let d=shop.devices[key],ready=d&&Date.now()>=d.end;world.setStationState(key,ready?"ready":d?"busy":"",d?(ready?"Fertig!":"Arbeitet…"):key==="brew"?"Kessel":"Veredelung")}world.setStationState("counter",shop.queue.some(q=>arrived(q.uid)&&avail(q.item)>=q.qty)?"ready":"",shop.queue.length?"Theke · "+shop.queue.length:"Theke");world.setStationState("shelf",total(shop.stock)>0?"active":"","Auslage · "+total(shop.stock));
 if(!world.inCourtyard){const available=!!sl("refinery"),craftable=available&&SPECIAL.some(r=>refineAvailable(r)&&bag(r.a)>0&&bag(r.b)>0);
  const el=world.validLabels.get("refine"),quick=document.querySelector('[data-go="refine"]');
  for(const node of [el,quick])if(node){node.classList.toggle("refine-unlocked",available);node.classList.toggle("refine-ready",craftable&&!shop.devices.refine);node.classList.toggle("refine-locked",!available)}
  if(!shop.devices.refine)world.setStationState("refine",craftable?"active":"",available?(craftable?"Veredelung · Bereit":"Veredelung"):"Veredelung · 🔒");
 }}
 refreshGarden();refreshCustomerBreak();renderTutorial();
}
function prepare(id,desired=0){
 desired=Math.max(0,Math.floor(Number(desired)||0));
 if(!isBase(id)){let r=ITEMS[id];if(r){focusedRefine=id;selectedRefineBatch=Math.max(1,Math.min(refineMax(),Math.ceil(desired/(sl("apparatus")?2:1))||1));world.goto("refine")}return}
 let r=baseRecipe(id);if(!r)return;
 if(!unlocked(r.a)||!unlocked(r.b)){toast("Dir fehlt noch eine Zutatenfreischaltung für diese Rezeptur.");openDrawer("letters");return}
 if(shop.devices.brew){toast("Der Kessel ist belegt. Hole zuerst das Ergebnis ab.");world.goto("brew");return}
 if(template(id)){s.selection=[r.a,r.b];if(resonanceKnown(id))s.mode=r.mode}else s.selection=[];
 let demand=Math.max(0,pendingDemand()[id]-shop.stock[id]-bag(id)),perBatch=Math.max(1,resonanceKnown(id)?yieldFor(r,r.mode):yieldFor(r,r.mode)-1),target=Math.max(1,Math.ceil((desired||demand)/perBatch));
 selectedBatch=guidedPractice()?1:Math.min(target,maxBatch());
 // For explicit quantities keep requested setting even when ingredients are short.
 save();const missing=missingIngredients(r,selectedBatch);world.goto(missing.length?shortageDestination(missing):"brew")
}
function testDashboard(){
 const led=Object.keys(shop.ledger).map(Number).concat(shop.day).filter((x,i,a)=>a.indexOf(x)===i).sort((a,b)=>b-a);
 return '<div class="jobbox"><h3>TESTMODUS · separater Spielstand</h3><p>Wähle einen Starttag. Testwerkzeuge und Tempo kannst du jederzeit über TESTMODUS oben erneut öffnen. Der normale Spielstand bleibt unverändert.</p>'+uiButton("testunlockall","Alles freischalten · Unlock All",false,"block")+(s.campaign.testUnlockAll?'<p class="caption">✓ Unlock All aktiv: alle Rezepte, Ausbauten, Helfer, Räume, Waldaufträge und offenen Fernaufträge verfügbar.</p>':'<p class="caption">Schaltet alle Inhalte sofort frei und füllt Testvorräte auf. Wähle einen Starttag, um regulären Fortschritt zu testen.</p>')+[1,10,20,30].map(day=>uiButton("teststart:"+day,day===1?"Tag 1 · neu":"Tag "+day+" · "+({10:60,20:150,30:250}[day])+" Ruf",false,"block secondary")).join("")+'</div>'+uiButton("close","Zum Spiel · Testmodus bleibt aktiv",false,"block")+'<h3>Testwerkzeuge</h3>'+(storyEnabled()?uiButton("story","Waldgeschichten testen",false,"block secondary"):"")+''+uiButton("testgold","+1.000 Gold",false,"block")+uiButton("testrp","+100 Forschung",false,"block")+uiButton("testrep","+10 Ruf",false,"block")+uiButton("testend",shop.evening?"Nächsten Tag starten":"Tag beenden",false,"block secondary")+'<div class="segmented">'+[1,4,10].map(x=>uiButton("testspeed:"+x,x+"×"+(testSpeed===x?" ✓":""),false,"small secondary")).join("")+'</div><h3>Klänge</h3><p id="testPlaying">'+testPlayingText()+'</p><p id="testSoundLog">'+testSoundHistory.map(e=>e.time+" · "+e.text).join("<br>")+'</p><h3>Tagesübersicht</h3>'+led.slice(0,30).map(day=>{let l=shop.ledger[day]||{};return row("☀","Tag "+day,"Einnahmen "+n(l.income||0)+" · Löhne "+n(l.wages||0)+" · Einkäufe "+n(l.purchases||0)+" Gold · Bedient "+(l.served||0)+" · Verloren "+(l.lost||0))}).join("")+uiButton("testdelete","Test-Spielstand löschen",false,"block ghost")+'<p class="caption"><a href="index.html?menu=1&v=0.36.0">Hauptmenü / Spielstände</a> · <a href="game.html?tutorial=1&v=0.36.0">Separaten Übungsladen testen</a></p>';
}
const testSoundHistory=[],testPlaying=new Set();
const testPlayingText=()=>testPlaying.size?"Gerade aktiv: "+[...testPlaying].join(" · "):"Gerade aktiv: kein Dauerton (Ton startet nach Interaktion).";
window.alchemistTestSound=(text)=>{if(!TEST_MODE)return;let split=text.lastIndexOf(" · "),label=split<0?text:text.slice(0,split),status=split<0?"":text.slice(split+3);if(status==="spielt")testPlaying.add(label);if(status==="pausiert"||status==="beendet")testPlaying.delete(label);let active=$("testPlaying");if(active)active.textContent=testPlayingText();testSoundHistory.unshift({time:new Date(REAL_NOW()).toLocaleTimeString("de-DE"),text});if(testSoundHistory.length>24)testSoundHistory.pop();let el=$("testSoundLog");if(el)el.textContent=testSoundHistory.map(e=>e.time+" · "+e.text).join("\n")};
function testStart(day){
 if(!TEST_MODE||![1,10,20,30].includes(day)||saveConflict)return false;
 ForestScene.skip();setTestSpeed(1);clearTimeout(purchaseTimer);purchaseLockedUntil=0;purchaseDrawer=null;if(world?.inCourtyard)world.exitCourtyard();s=initial();shop=s.shop;Celebration.clear();selectedBatch=1;selectedRefineBatch=1;selectedUid=null;previousArrivals="";world.cancelRoute();world.npc.clear();world.departures=[];Object.assign(world.player,PLAYER_START);
 if(day>1){
  const rep={10:60,20:150,30:250}[day];shop.day=day;shop.rep=rep;s.gold={10:6000,20:18000,30:40000}[day];s.rp={10:250,20:750,30:1600}[day];s.xp={10:700,20:2500,30:8000}[day];s.onboarding.step=INTRO_COUNT;shop.served=rep;let events=Campaign.events.filter(x=>x.day<=day&&x.rep<=rep);s.campaign.claimed=events.map(x=>x.id);s.campaign.completed=Campaign.allOrders.filter(o=>events.some(e=>e.id===o.event)).slice(0,Math.max(0,events.length-2)).map(o=>o.id);
  s.campaign.seeds=[...new Set([0,1,2,5,...events.flatMap(x=>x.materials)])];s.campaign.scrolls=[...new Set([1,15,...events.flatMap(x=>x.recipes)])];s.known=BASE.filter(r=>s.campaign.seeds.includes(r.a)&&s.campaign.seeds.includes(r.b)).map(r=>r.id);shop.resonanceVerified=s.known.slice();shop.discovered=SPECIAL.filter(r=>s.campaign.scrolls.includes(r.id)&&r.rep<=rep).map(r=>r.id);s.materials=M.map((_,i)=>s.campaign.seeds.includes(i)?50:0);
  for(const u of upgrades.filter(u=>u.rep<=rep&&(!u.all||recipes.every(r=>s.known.includes(r.id)))))s.up[u.id]=1;for(const u of STORE_UP.filter(u=>u.rep<=rep&&(day===30||u.id!=="academy")))shop.up[u.id]=1;shop.up.refinery=1;shop.enterprise.garden.built=true;shop.enterprise.garden.beds=day>=20?4:2;shop.enterprise.staff.elin={hired:true,role:"garden",level:1,tasks:0};shop.enterprise.staff.varek={hired:true,role:"supply",level:1,tasks:0};shop.village.annex=day>=30?3:day>=20?2:1;
  shop.milestones=MILESTONES.filter(m=>m.value()>=m.goal).map(m=>m.id);s.onboarding.seen=tipCatalog().map(t=>t.id);chooseDayGoal(day,rep);
 }
 announcedRank=rankName(ranks,s.xp);announcedShopRank=rankName(shopRanks,shop.rep);shop.position={...PLAYER_START};$("modal").close();if(drawer!=="test")openDrawer("test");spawnCustomer();lastWall=Date.now();save();updateHUD();renderDrawer(true);world.camera();return true
}
// A sandbox-only action. Never writes to the normal save, never erases a test
// player's existing inventory, jobs, orders or visitors. Normal gameplay limits
// remain in force, making even the fully unlocked shop useful for QA.
function testUnlockAll(){
 if(!TEST_MODE||saveConflict)return false;
 s.campaign.testUnlockAll=true;
 s.campaign.seeds=M.slice(0,8).map((_,i)=>i);
 s.campaign.scrolls=ITEMS.filter(r=>r.id<40).map(r=>r.id);
 s.known=BASE.map(r=>r.id);shop.resonanceVerified=s.known.slice();
 shop.discovered=SPECIAL.map(r=>r.id);
 // Unlock every level and retain any legacy state greater than the current max.
 for(const u of upgrades)s.up[u.id]=Math.max(level(u.id),u.max);
 for(const u of STORE_UP)shop.up[u.id]=Math.max(sl(u.id),u.max||1);
 shop.up.showcase=Math.max(Workshop.showcaseLevel(shop),Workshop.stages.length);
 s.gold=Math.max(s.gold,100000);s.rp=Math.max(s.rp,10000);
 s.xp=Math.max(s.xp,ranks.at(-1)[0]);shop.rep=Math.max(shop.rep,shopRanks.at(-1)[0]);shop.served=Math.max(shop.served,5);
 s.materials=s.materials.map((v,i)=>Math.max(v,Forest.isMaterial(i)?8:100));
 const e=estate();e.garden.built=true;e.garden.beds=4;
 // Unlock All sets the two requested shop roles; garden and supply retain assignments.
 for(const p of Enterprise.PEOPLE){const old=e.staff[p.id];e.staff[p.id]={hired:true,role:p.id==="eda"?"stock":p.id==="jorin"?"sales":old?.role||"idle",level:5,tasks:old?.tasks||0}}
 shop.unpaidStaff=[];shop.unpaidNext=[];
 const v=villageState();v.annex=Village.ANNEX.length;
 // Keep the 60-elixir backpack limit. Test samples go to the warehouse,
 // which remains subject to its real capacity, and existing goods stay put.
 let room=Math.max(0,Village.capacity(shop)-total(v.bins));
 for(let pass=0;pass<10&&room>0;pass++)for(const r of ITEMS){if(room<=0)break;if(v.bins[r.id]<10){v.bins[r.id]++;room--}}
 s.onboarding.step=INTRO_COUNT;s.onboarding.paused=false;
 s.onboarding.seen=[...new Set([...s.onboarding.seen,...tipCatalog().map(t=>t.id)])];s.onboarding.tipSection=null;
 // Unlocking isn't a normal earned milestone. Don't trigger reward cascades.
 shop.milestones=[...new Set([...shop.milestones,...MILESTONES.filter(m=>m.value()>=m.goal).map(m=>m.id)])];
 announcedRank=rankName(ranks,s.xp);announcedShopRank=rankName(shopRanks,shop.rep);
 if(!shop.dayRewarded)chooseDayGoal(shop.day,shop.rep);
 refreshVisitor();save();updateHUD();renderDrawer(true);
 toast("TESTMODUS: Alles freigeschaltet. Lagerhaus: "+total(v.bins)+"/"+Village.capacity(shop)+" Elixiere. Rucksack: "+bagCount()+"/"+BAG_CAP+".");
 return true;
}
function returnToShop(){closeDrawer();if(world?.inCourtyard)return world.goto("return");return true}
function processAction(a){if(a==="reloadSave"){location.reload?.();return}if(!checkSaveAuthority())return;const [type,v,extra]=a.split(":"),id=Number(v);if(PURCHASE_TYPES.has(type)&&purchaseLockActive())return;
 if(type.startsWith("night")){processNightAction(type,v);return}
 if(type.startsWith("story")){processStoryAction(type,v,extra);return}
 if(type.startsWith("test")){
  if(!TEST_MODE)return;
  if(type==="testopen"){openDrawer("test");return}
  if(type==="teststart"){testStart(id);return}
  if(type==="testunlockall"){testUnlockAll();return}
  if(type==="testdelete"){$("modalBody").innerHTML='<h2>Test-Spielstand löschen?</h2><p>Nur der Testmodus wird auf Tag 1 zurückgesetzt. Dein normales Spiel und der Übungsladen bleiben unverändert.</p>'+uiButton("testdeleteconfirm","Test-Spielstand löschen",false,"secondary");openGameModal();return}
  if(type==="testdeleteconfirm"){$("modal").close();if(testStart(1))toast("Nur Test-Spielstand neu gestartet.");return}
  if(type==="testspeed"){setTestSpeed(id);lastWall=Date.now()}
  if(type==="testgold")s.gold+=1000;
  if(type==="testrp")s.rp+=100;
  if(type==="testrep")shop.rep+=10;
  if(type==="testend"){if(shop.evening)startDay("garden");else endDay(true)}
  save();updateHUD();renderDrawer(true);return;
 }
 if(type==="pickup"){if(["brew","refine"].includes(v)&&shop.devices[v]?.end<=Date.now())world.gotoPickup(v,shop.devices[v]);return}
 if(type==="byproduct"){useByproduct(v);return}
 if(type==="coachgo"){guideGo();return}
 if(type==="coachdismiss"){dismissGuide();return}
 if(type==="coachresume"){resumeIntro();return}
 if(type==="staff"){if(!TRAINING_MODE)openDrawer("staff");return}
 if(type==="pauseCustomers"){if(toggleCustomerBreak()!==false)markTipUsed("calm-shop");save();return}
 if(type==="gardenwater"){waterGarden(id);return}
 if(type==="marketbuy"){if(marketBuy(id,Number(extra))){markTipUsed("village","resource-v2","seed-"+id);save();renderDrawer()}return}
 if(type==="villagedeliver"){deliverVillage(v);return}
 if(type==="showcase"&&drawer==="research"){performPurchase(()=>buyShowcase(id));return}
 if(type==="buildannex"){performPurchase(()=>buildAnnex());return}
 if(type==="reserve"){if(reserveMove(id,extra,Number(a.split(":")[3]))){markTipUsed("annex-built");save();renderDrawer()}return}
 if(type==="traffic"){if(setTraffic(v)){markTipUsed("calm-shop","staff-management");save();renderDrawer()}return}
 if(type==="staffhire"){performPurchase(()=>hireStaff(v));return}
 if(type==="staffassign"){if(assignStaff(v,extra)){markTipUsed("staff-management");save();renderDrawer()}return}
 if(type==="stafftrain"){performPurchase(()=>trainStaff(v));return}
 if(type==="gardenbuild"){performPurchase(()=>buildGarden());return}
 if(type==="gardenextend"){performPurchase(()=>extendGarden());return}
 if(type==="gardenplant"){if(plantGarden(id,Number(extra))){markTipUsed("garden-built","resource-v2","seed-"+extra);save();renderDrawer()}return}
 if(type==="gardenharvest"){if(harvestGarden(id)){markTipUsed("garden-built","resource-v2");save();renderDrawer()}return}
 if(type==="close"){closeDrawer();return}
 if(type==="go"){world.goto(v);return}
 if(type==="study"){const st=studyForDay();if(st&&!st.done&&st.kind!=="garden")prepare(st.id,1);return}
 if(type==="laborfocus"){activateFocus();return}
 if(type==="prepare"){prepare(id,Number(extra)||0);return}
 if(type==="servego"){world?.gotoCustomer(v,true);return}
 if(type==="stockgo"){world?.gotoQuickStation("shelf");return}
 if(type==="customer"){if(world?.gotoCustomer)world.gotoCustomer(v);else world.goto("counter");return}
 if(["bag","codex","daybook","contracts","letters"].includes(type)){if(!guidedPractice()||type==="bag"||type==="codex")openDrawer(type);return}
 if(type==="endday"&&drawer==="daybook"){endDay();return}
 if(type==="nextday"&&drawer==="daybook"){startDay(v);return}
 if(type==="claimvisitor"&&drawer==="visitor"&&near("visitor")){claimVisitor(v);return}
 if(type==="reserveorder"&&drawer==="contracts"){packOrder(v,true);return}
 if(type==="pack"&&drawer==="mailbox"&&near("mailbox")){packOrder(v);return}
 if(type==="unpack"&&drawer==="mailbox"&&near("mailbox")){unpackOrder(v);return}
 if(type==="ship"&&drawer==="mailbox"&&near("mailbox")){shipOrder(v);return}
 if(type==="recipe"&&drawer==="brew"&&near("brew")&&!shop.devices.brew&&isBase(id)&&template(id)){let r=baseRecipe(id);markTipUsed("scrolls");s.selection=[r.a,r.b];if(resonanceKnown(id))s.mode=r.mode;recipeExpanded=false;recipeQuery="";if($("recipeSearch"))$("recipeSearch").value="";recipeListKey=null;save();renderDrawer(true);return}
 if(type==="recipeToggle"&&drawer==="brew"){markTipUsed("scrolls");recipeExpanded=!recipeExpanded;recipeListKey=null;renderRecipeControl(true);save();renderTutorial();return}
 if(type==="guideinfo"){showDrawerGuideInfo();return}
 if(type==="stationinfo"){showStationInfo();return}
 if(type==="help"){help();return}
 if(type==="reset"){reset();return}
 if(type==="confirmReset"){clearTimeout(purchaseTimer);purchaseLockedUntil=0;purchaseDrawer=null;if(saveConflict){toast("Ein anderer Tab hat gespeichert. Bitte Seite neu laden.");$("modal").close();return}if(world?.inCourtyard)world.exitCourtyard();s=initial();shop=s.shop;Celebration.clear();announcedRank=rankName(ranks,s.xp);announcedShopRank=rankName(shopRanks,shop.rep);selectedUid=null;selectedRefineBatch=1;selectedBatch=1;stockQty=5;previousArrivals="";closeDrawer();$("modal").close();if(world){Object.assign(world.player,PLAYER_START);world.clerkActor=null;if(world.clearCustomer)world.clearCustomer();if(world.cancelRoute)world.cancelRoute();world.path=[];world.destination=null;world.npc.clear();world.departures=[];world.camera()}spawnCustomer();change("Neuer Laden eröffnet.");return}
 // Station operations are never available remotely.
 if(type==="harvest"&&drawer==="herbs"&&near("herbs")){gatherAtStation();return}
 if(drawer==="brew"&&near("brew")){if(type==="pick"&&!shop.devices.brew&&unlocked(id)){if(s.selection.length===2)s.selection=[];s.selection.push(id);const r=currentRecipe();if(r&&template(r.id)&&resonanceKnown(r.id))s.mode=r.mode}else if(type==="remove"&&!shop.devices.brew)s.selection.splice(id,1);else if(type==="clearSelection"&&!shop.devices.brew)s.selection=[];else if(type==="batch"&&!shop.devices.brew&&Number.isInteger(id)&&id>=1&&id<=maxBatch())selectedBatch=id;else if(type==="mode"&&!shop.devices.brew&&modes.includes(v))s.mode=v;else if(type==="repeatbrew"){repeatBrew();return}else if(type==="start"){startBase();return}else if(type==="collect"&&v==="brew"){collectDevice("brew");return}}
 if(drawer==="refine"&&near("refine")){if(type==="refinebatch"&&Number.isInteger(id)&&id>=1&&id<=refineMax())selectedRefineBatch=id;if(type==="refine"){startRefine(id);return}if(type==="collect"&&v==="refine"){collectDevice("refine");return}}
 if(drawer==="shelf"&&near("shelf")){if(type==="stock"){stock(id,stockQty);return}if(type==="unstock"){unstock(id);return}if(type==="stockorders"){stockOrders();return}if(type==="stockall"){stockAll();return}if(type==="stockqty"&&[1,5,10].includes(id))stockQty=id}
 if(type==="serve"&&((drawer==="counter"&&near("counter"))||(drawer==="customer"&&v===selectedUid&&nearOrder(v)))){serve(v);return}
 if(type==="decline"&&drawer==="customer"&&v===selectedUid&&nearOrder(v)){declineCustomer(v);return}
 if(drawer==="guild"&&near("guild")){if(type==="sell"||type==="sellall"){wholesale(id,type==="sellall");return}}
 if(drawer==="research"&&near("research")){if(type==="buy"){performPurchase(()=>buyLegacy(v));return}if(type==="shopbuy"){performPurchase(()=>buyShop(v));return}}
 save();renderDrawer(true);updateHUD()
}
function showDrawerGuideInfo(){const guide=$("drawerGuide");if(guide.hidden)return;let copy=guide.querySelector?.(".guide-copy")||guide.querySelector?.("p");if(!copy)return;const modal=$("modal"),body=$("modalBody");body.innerHTML="<h2>Tutorialhinweis</h2>";let p=document.createElement("p");p.textContent=copy.textContent;body.appendChild(p);openGameModal()}
function help(){$("modalBody").innerHTML=`<h2>Dein Laden ist geöffnet</h2><ol><li><b>Laufen:</b> WASD oder Pfeiltasten. Am Smartphone tippe auf den Boden oder eine Station. Dein Alchemist läuft automatisch dorthin. Unter „Karte“ findest du alle Stationen und Orte. Im Spielmenü unter „Ansicht & Steuerung“ kannst du den ganzen Raum anzeigen oder der Figur folgen und den Zoom wählen.</li><li><b>Bedienen:</b> Drücke E oder tippe auf Interagieren. Stationen und Kunden öffnen sich automatisch, sobald du sie per Klick erreichst. E führt schnelle Aktionen direkt aus: ernten, fertigen Kessel leeren, Auslage füllen oder Kunden bedienen.</li><li><b>Produktion:</b> Ernte Rohstoffe, starte den Kessel, arbeite währenddessen weiter und hole die fertigen Elixiere ab. Unbekannte Mischungen können misslingen; Nebenprodukte kannst du im Rucksack nutzen. Bekannte Rezepte bleiben sicher; falsche Resonanz verringert den Ertrag. Ab Tag 3 helfen freiwillige Laboraufgaben beim Entdecken.</li><li><b>Verkauf:</b> Räume Elixiere in die Auslage. Warte, bis Kunden die Theke erreichen, und bediene sie am Tresen oder direkt, indem du den Kunden anklickst. Nach der Einführung haben Kunden wechselnde Geduld und Sonderwünsche. Schnelle Bedienung kann Trinkgeld bringen.</li><li><b>Ausbau:</b> Sammle Ruf. Erforsche ab 5 Ruf die Veredelungswerkstatt. Besucher im Hof bringen Saatgut, Mineralien und Rezeptrollen. Am Briefkasten verschickst du Fernaufträge. Im Tagesbuch planst du den nächsten Tag und kannst abends Umbauten kaufen, wenn die Voraussetzungen erfüllt sind.</li></ol><p>Pflanzen wachsen in deinem Gewächshaus auch offline; Mineralien kaufst du auf dem Dorfmarkt. Automatische Produktion verbraucht vorhandene Zutaten. Es gibt keinen passiven Gratis-Nachschub mehr.</p>${TRAINING_MODE?'<p>Dieser Übungsstand ist vom normalen Spiel getrennt.</p><button class="btn ghost" data-ui="reset">Tutorial neu beginnen</button>':guideHelpHTML()+'<a class="tutorial-link main-menu-link" href="index.html?menu=1&v=0.36.0">Hauptmenü / Spielstände</a><button class="btn ghost" data-ui="reset">Diesen Spielstand neu beginnen</button>'}`;openGameModal()}
function reset(){$("modalBody").innerHTML=TRAINING_MODE?'<h2>Tutorial neu beginnen?</h2><p>Nur der Übungsstand wird zurückgesetzt. Dein normales Spiel bleibt unverändert.</p>'+uiButton("confirmReset","Übung neu starten",false,"secondary"):'<h2>Neuen Laden beginnen?</h2><p>Nur dieser Spielstand wird zurückgesetzt. Andere Spielplätze, Übung und Testmodus bleiben unverändert.</p>'+uiButton("confirmReset","Spielstand zurücksetzen",false,"secondary");openGameModal()}
function tick(){
 if(!checkSaveAuthority())return;
 backgroundTick=true;try{
 let now=Date.now(),delta=Math.max(0,Math.min(1000*testSpeed,now-lastWall));lastWall=now;let changed=false,drawerChanged=false;
 if(level("automaton")&&s.autoRecipe!==null&&s.known.includes(s.autoRecipe)&&resonanceKnown(s.autoRecipe)&&productionAllowed("brew",1)&&now-shop.lastAutoBrew>=duration()){let r=baseRecipe(s.autoRecipe);shop.lastAutoBrew=now;if(autoProduce(r)){changed=true;drawerChanged=drawer==="brew"||drawer==="herbs"||drawer==="bag"||drawer==="shelf"||drawer==="refine"}}
 for(let key of ["brew","refine"]){let d=shop.devices[key];if(d&&now>=d.end&&sl("bottler")&&!guidedPractice()){if(collectDevice(key)){markTipUsed("bottler");changed=true;drawerChanged=true;continue}}if(d&&now>=d.end&&!d.announced){d.announced=true;toast(key==="brew"?"Der Kessel ist fertig. Hole das Ergebnis ab!":"Die Veredelung ist fertig.");log((key==="brew"?brewJobLabel(d):ITEMS[d.id]?.name)+" kann abgeholt werden.");changed=true;drawerChanged=true}}
 if(!document.hidden){if((!TRAINING_MODE||tutorialStage()>=LESSONS.length)&&!shop.evening){if(!introActive()&&!storyPause()&&!(estate().traffic==="quiet"?customerBreak():estate().paused)){shop.activeMs+=delta;shop.dayElapsed+=delta;}if(!customerBreak())shop.spawnTimer-=delta;if(shop.dayElapsed>=DAY_LENGTH){endDay(true);changed=true;drawerChanged=true;}
 if(!shop.evening&&!customerBreak()&&shop.spawnTimer<=0){if(spawnCustomer()){changed=true;drawerChanged=drawer==="counter"||drawer==="customer"||drawer==="staff"}shop.spawnTimer=Enterprise.spawnInterval(shop)}
 if(!shop.evening&&!introActive()&&!customerBreak()){
  for(const q of shop.queue){if(!quietTraffic())q.patience-=delta;if(q.tipWindow&&arrived(q.uid))q.waited=Math.min(q.tipWindow,(Number(q.waited)||0)+delta)}
  if(!quietTraffic()){const leaving=shop.queue.filter(q=>q.patience<=0);if(leaving.length){
   shop.queue=shop.queue.filter(q=>q.patience>0);for(const q of leaving){const penalty=customerPenalty(q);shop.rep-=penalty;shop.missed++;shop.dayLost++;amountLedger("lost",1);rewardNotice(lostCustomerMessage(q,penalty))}
   changed=true;drawerChanged=drawer==="counter"||drawer==="customer"||drawer==="staff";
  }}
 }
}
 let arrivals=shop.queue.map(q=>q.uid+":"+arrived(q.uid)).join(",");if(arrivals!==previousArrivals){previousArrivals=arrivals;changed=true;drawerChanged=drawer==="counter"||drawer==="customer"||drawer==="staff"}
 if(!guidedPractice()&&rolePower("stock")>0&&now-shop.lastRestock>=Math.max(700,(3000-700*sl("masterstaff"))/rolePower("stock"))){shop.lastRestock=now;let placed=stockOrders(true);if(placed){Enterprise.record(shop,"stock");log("Regalgehilfe: "+quantityLabel(placed,"Elixier","Elixiere")+" für Bestellungen eingeräumt.");changed=true;drawerChanged=true}}
 if((!TRAINING_MODE||tutorialStage()>=LESSONS.length)&&!shop.evening&&!storyPause()&&rolePower("sales")>0&&now-shop.lastClerk>Math.max(1200,(7500-1700*sl("masterstaff"))/rolePower("sales"))){let q=shop.queue.find(q=>arrived(q.uid)&&shop.stock[q.item]>=q.qty);if(q){shop.lastClerk=now;Enterprise.record(shop,"sales");serve(q.uid,true);changed=true}}
 let cultivated=gardenAutomation(now),supplied=supplyAutomation(now);if(cultivated||supplied){changed=true;drawerChanged=true}
 if(!TRAINING_MODE&&gardenState().built)for(const p of gardenState().plots){if(p&&p.end<=now&&!p.notified){p.notified=true;changed=true;drawerChanged=true;toast(M[p.material].name+" im Gewächshaus ist erntereif!")}}

 }
 if(tutorialAdvance()){changed=true;drawerChanged=true}
 if(checkMilestones())changed=true;if(dailyGoal())changed=true;checkRankCelebrations();
 if(changed){updateHUD();if(TEST_MODE&&drawer==="test")drawerChanged=true;lastHUD=now}
 if(drawerChanged||drawerDirty)renderDrawer();else updateDynamic();refreshDayClock();refreshGarden(now);refreshCustomerBreak();
 if(changed||now-lastSave>6000){save();lastSave=now}
 }finally{backgroundTick=false}
}
document.addEventListener("pointerdown",e=>{if(e.target.closest?.("#drawer"))drawerInteractionUntil=Date.now()+900},true);
document.addEventListener("focusin",e=>{if(e.target.closest?.("#drawer"))drawerInteractionUntil=Date.now()+500});
$("recipeSearch")?.addEventListener("input",e=>{recipeQuery=e.target.value;renderRecipeControl(true)});
document.addEventListener("click",e=>{let b=e.target.closest("[data-ui]");if(b&&!b.disabled)processAction(b.dataset.ui)});
document.addEventListener("change",e=>{if(!checkSaveAuthority())return;if(e.target.id==="recipeSelect"&&drawer==="brew"&&near("brew")&&!shop.devices.brew){let id=Number(e.target.value);if(e.target.value!==""&&s.known.includes(id)){let r=baseRecipe(id);s.selection=[r.a,r.b];if(resonanceKnown(id))s.mode=r.mode;save();renderDrawer()}return}if(e.target.id==="autoSelect"&&drawer==="brew"&&near("brew")&&level("automaton")){let val=e.target.value;s.autoRecipe=val!==""&&s.known.includes(Number(val))&&resonanceKnown(Number(val))?Number(val):null;if(s.autoRecipe!==null)markTipUsed("automaton");shop.lastAutoBrew=Date.now();save();toast(s.autoRecipe===null?"Automat pausiert":"Automat aktiviert.");renderDrawer(true)}if(e.target.id==="autoLimit"&&drawer==="brew"&&near("brew")&&level("automaton")&&isBase(s.autoRecipe)){s.autoLimits[s.autoRecipe]=Math.max(1,Math.min(999,Math.floor(Number(e.target.value)||20)));save();renderDrawer(true)}});
$("close").onclick=closeDrawer;$("help").onclick=help;$("modalClose").onclick=()=>$("modal").close();
window.addEventListener("keydown",e=>{if(e.key==="Escape")closeDrawer()});window.addEventListener("pagehide",save);
offline();
if(!shop.queue.length&&!shop.evening&&!customerBreak()){spawnCustomer();shop.spawnTimer=Enterprise.spawnInterval(shop)}
let lastSceneForHUD="shop";world=new ShopWorld({position:shop.position,onStation:interact,onNear:t=>{$("nearHint").textContent=t;const scene=world?.world.dataset.scene;if(scene&&scene!==lastSceneForHUD){lastSceneForHUD=scene;updateHUD()}else{refreshCustomerBreak();refreshVillageStations();renderTutorial()}},onCustomerSelect:selectOrder,onCustomerInteract:interactCustomer,onPosition:p=>shop.position=p,onMove:()=>{closeDrawer();window.alchemistCloseDesktopLayers?.()},getCustomers:()=>shop.queue,getShop:()=>shop,getLabor:()=>s.up});
shop.position={x:world.player.x,y:world.player.y};if(TEST_MODE){document.body.classList.add("test-mode");$("testModeButton").hidden=false;document.title="ALCHEMIST – TESTMODUS · 0.36.0";}checkMilestones();checkRankCelebrations();tutorialAdvance();if(TEST_MODE)openDrawer("test");else tutorialWelcome();updateHUD();refreshDayClock();setInterval(tick,250);save();
