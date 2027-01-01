// Besucher bringt die dritte Zutat: privater Auftrag, dann Suche im Hof.
const Find=(()=>{
const NEED=3,HOME={x:1120,y:600},DOOR={x:768,y:978},YARD={x:920,y:470},SPOTS=[{x:640,y:610},{x:930,y:720},{x:600,y:830},{x:900,y:560}];
const has=()=>s.campaign.seeds.includes(2),state=()=>shop.find||(shop.find={step:0,tried:[]});
const src=()=>"assets/characters/bran.webp",face=()=>"assets/characters/kaze-face.webp";
let ninja=null,announced=false,yardSaid=false;
const ready=()=>!TRAINING_MODE&&!has()&&shop.served>=3;
const spot=()=>{const g=state();if(!Number.isInteger(g.spot)||!SPOTS[g.spot])g.spot=(shop.day+shop.served)%SPOTS.length;return SPOTS[g.spot]};
// Regen: bis der Stein gefunden ist, danach noch bis zum nächsten Tag.
const rain=()=>{const g=shop.find;return !!g&&(g.step===2||g.step===3&&g.rainDay>=shop.day)};
const PSST="Psst. Ich kenne einen Stein, der nie kalt wird.";
const say=(text,opt)=>Talk.say("Kaze",face(),text,{hold:!!opt?.actions,...opt});
function card(){const g=shop.find;if(!g||has()||g.step<1||g.step>2)return "";
 return '<div class="jobbox"><h3>Kazes Auftrag</h3><p>'+(g.step===1?"Braue "+NEED+" Lebenslicht und gib sie Kaze im Laden. Im Rucksack: "+Math.min(bag(1),NEED)+" / "+NEED+".":"Suche im Hof die Stelle, die im Regen trocken bleibt.")+'</p></div>'}
function offer(){const g=state();
 if(g.step===0)return say(PSST+" Braue mir privat "+NEED+" Lebenslicht, dann verrate ich dir, wo er liegt.",{actions:[{id:"find-yes",label:"Auftrag annehmen"}]});
 if(g.step===1)return say(bag(1)>=NEED?"Du hast die drei Lebenslichter dabei. Her damit!":"Ich brauche "+NEED+" Lebenslicht aus deinem Rucksack. Du hast "+bag(1)+".",{actions:bag(1)>=NEED?[{id:"find-give",label:"Übergeben"}]:[{id:"close",label:"Später",second:true}]});
 return say(PSST+" Finde ihn! Er liegt im Hof. Wo der Regen den Boden nicht nass macht, da drückst du drauf.");}
// Kaze läuft wirklich durch den Laden: herein durch die Tür, nach der Übergabe wieder hinaus.
function actor(w,dt){const g=shop.find;if(!ready())return ninja=null;
 const leaving=!!g&&g.step>=2;
 if(!ninja){if(leaving)return null;ninja={...DOOR,dir:"north",moving:true,color:"#2b2f42",name:"Kaze",guest:true,path:[]}}
 w.walkNpc(ninja,leaving?DOOR:HOME,dt);
 if(leaving&&dist(ninja,DOOR)<9)return ninja=null;
 return ninja;}
function button(id,label,attr){let n=document.getElementById(id);if(!n){n=document.createElement("button");n.id=id;n.type="button";n.setAttribute("aria-label",label);n.dataset.talk=attr;document.getElementById("world")?.appendChild(n)}return n}
function place(){world?.hideVillagers?.();const inShop=!!world&&!world.inCourtyard&&!world.childScene?.(),yard=!!world?.inCourtyard&&!world.childScene?.();
 const g=state(),hit=button("kazeHit","Kaze ansprechen","find-open");
 hit.hidden=!(inShop&&ninja&&g.step<2);if(!hit.hidden){hit.style.left=ninja.x+"px";hit.style.top=ninja.y+"px"}
 const dry=button("drySpot","Trockene Stelle untersuchen","find-dig"),open=yard&&!has()&&g.step===2;
 dry.hidden=!open||!!drawer;if(open){const p=spot();dry.style.left=p.x+"px";dry.style.top=p.y+"px"}
 if(!yard)yardSaid=false;else if(open&&!yardSaid&&!drawer){yardSaid=true;offer()}
 if(inShop&&ninja&&g.step===0&&!announced&&!drawer&&!Talk.current&&dist(ninja,HOME)<9){announced=true;offer()}}
function dig(){const g=state(),p=spot();
 if(dist(world.player,p)>120){world.moveTo(p);toast("Geh zur trockenen Stelle und drücke noch einmal.");return}
 g.step=3;g.rainDay=shop.day;window.alchemistPlayEffect?.("fund");s.campaign.seeds.push(2);s.materials[2]=(s.materials[2]||0)+5;if(!s.campaign.scrolls.includes(2))s.campaign.scrolls.push(2);shop.ownMixes=(shop.ownMixes||[]).filter(x=>x!==2);
 say("Du hast ihn gefunden! Hier sind fünf Glutsteine und das Rezept für "+ITEMS[2].name+". Es steht jetzt in deinem Rezeptbuch am Kessel.");place();}
function act(id){if(id.startsWith("weed")){clean(Number(id.slice(4)));return}const g=state();if(has())return;if(id==="open"){offer();return}
 if(id==="yes"&&g.step===0){g.step=1;say("Gut. Braue sie und behalte sie im Rucksack.")}
 else if(id==="give"&&g.step===1&&bag(1)>=NEED){changeBag(1,-NEED);s.gold+=45;amountLedger("income",45);g.step=2;spot();say("Danke! Der Glutstein liegt im Hof. Geh hinaus und finde ihn.")}
 else if(id==="dig"&&g.step===2)dig();
 updateHUD();save();}
 function clean(i){if(s.campaign.seeds.includes(5))return;const done=shop.weeds||(shop.weeds=[]);if(!done.includes(i))done.push(i);const need=gardenState().beds;
  if(done.length>=need){s.campaign.seeds.push(5);s.materials[5]=(s.materials[5]||0)+3;Talk.say("Bran",src(),"Sieh an! Unter dem letzten Unkraut steckte eine Silberwurzel. Du hast 3 Stück, und ab jetzt kannst du sie anbauen.")}
  else toast("Beet gesäubert ("+done.length+"/"+need+"). Irgendetwas glitzert noch in der Erde.");
  updateHUD();save();renderDrawer();}
 const weedHTML=i=>s.campaign.seeds.includes(5)?"":(shop.weeds||[]).includes(i)?"<p>Dieses Beet ist gesäubert.</p>":'<div class="jobbox"><p>Im Beet liegen alte Rückstände.</p><button type="button" class="btn block" data-talk="find-weed'+i+'">Beet säubern</button></div>';
 function watch(){place();let c=document.getElementById("findChip");if(!c){c=document.createElement("button");c.id="findChip";c.type="button";c.className="btn gift-chip find-chip";c.dataset.talk="find-open";document.body.appendChild(c)}
 const g=state(),show=ready()&&!drawer&&$("talkBubble")?.hidden!==false&&!world?.childScene?.()&&(g.step<2||!!world?.inCourtyard);
 c.hidden=!show;if(show)c.textContent=g.step===0?"Kaze will dich sprechen":g.step===1?"Privatauftrag: "+Math.min(bag(1),NEED)+"/"+NEED+" Lebenslicht":"Finde die trockene Stelle";}
return{card,offer,act,watch,state,has,weedHTML,actor,rain,spot};
})();
