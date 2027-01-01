"use strict";
// Missionstag mit Ilvi: Gespräche, Treffpunkte in der Welt, Kessel-Fenster, Folgen.
const MissionUI=(()=>{
 const st=()=>Mission.state(shop);
 // Dorian kommt erst, wenn seine eigene Geschichte erzählt ist, und nie mitten in eine andere.
 const waiting=()=>!TRAINING_MODE&&!guidedPractice()&&storyEnabled()&&!Mission.stage(shop)&&!shop.evening&&Folk.person("dorian").step>=6&&shop.day>=Folk.person("dorian").next&&Story.state(shop).done.includes("lantern")&&!Story.active(shop)&&!Night.active(shop)&&!Find.rain();
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene();
 const area=()=>world?.inForest?world.forestArea||"clearing":null;
 let father=null,child=null,arrivedOnce=false,entered=false,pending=null,ghostChild=false;

 // ---------- Gespräche ----------
 const why=()=>({0:["Dorian","Ich habe ihr die Wahrheit gesagt, wie du wolltest: Es klingelt aus dem Wald. Da ist sie nachsehen gegangen."],1:["Dorian","Es ist der Wind, habe ich gesagt, wie du wolltest. Da ist sie losgegangen, um den Wind zu fragen."]})[Folk.person("dorian").choice]||["Dorian","Sie wollte wissen, wer da klingelt."];
 function meet(){
  if(!waiting())return false;entered=true;
  NightScene.show("Dorian zählt nicht",[
   ["","Dorian steht an einem Lager aus Stroh. Unter der roten Decke liegt ein Kind. Es trägt nur einen Fäustling."],
   ["Dorian","Eins."],["Dorian","…"],["Dorian","Ich komme nicht bis zwei."],
   ["Dorian","Ilvi war heute Nacht im Wald. Um fünf stand sie wieder in der Küche und hat geschlafen. Im Stehen."],why(),
   ["Dorian","Ihre Hände sind kalt wie Schlüssel. Und sie summt. Immer dasselbe: erst hoch, dann tief, dann in der Mitte."],
   ["Dorian","Meine Großmutter nannte das Frostschlaf. Dagegen hilft die Blume, die einen hineingesungen hat. Eine Frostglocke. Und etwas Warmes dazu."],
   ["Dorian","Ich würde selbst gehen. Aber ich zähle die Bäume, und der Wald zählt zurück."],
   {line:["Dorian","Hilfst du ihr?"],ask:[{say:"Bleib bei ihr. Ich gehe sofort.",id:"go",reply:[["Dorian","Gut. Ich halte ihre Hand. Die eine. Die andere sucht noch ihren Fäustling."]]},{say:"Ich brauche noch einen Moment.",id:"wait",reply:[["Dorian","Natürlich. Ich warte. Ich warte genau hier."]]}]}
  ],"","ilvi-meet",{answer:id=>{if(id==="go"&&Mission.start(shop,Folk.person("dorian").choice)){log("Ilvi schläft. Du suchst im Wald eine Frostglocke.");save()}},done:()=>{if(Mission.searching(shop)){toast("Die Zeit im Laden steht still, bis Ilvi aufwacht.");updateHUD();save()}}});return true;
 }
 function mitten(){
  NightScene.show("Ein roter Fäustling",[["","Steif gefroren. Innen steckt ein Zettel in Kinderschrift."],["Ilvis Zettel","Falls ich mich verlaufe: Sieben klingeln. Eine hört zu. Die will ich Papa zeigen."],["Du","Die Spuren führen zum Nebelpfad. Kleine Schritte."],["Du","Und daneben noch welche. Gleich groß. Aber erst seit eben."]],"","ilvi-note",{done:()=>{if(Mission.read(shop)){change("Fund: Ilvis Fäustling");refresh()}}});
 }
 function stalk(id){
  const r=Mission.ring(shop,id);if(!r)return;Mission.strike(id);window.alchemistPlayEffect?.("klang-"+id);const spot=Mission.STALKS.find(s=>s.id===id);world.particle(spot.x,spot.y-spot.h+60,"♪",r==="wrong"?"#8fc6ea":"#ffe08a");save();
  if(r==="wrong")toast(["Das war nicht Ilvis Lied. Der Nebel fängt noch einmal an zu zählen.","Kleine Glocken singen hoch, große singen tief.","Ilvi summt: erst hoch, dann tief, dann in der Mitte."][Math.min(2,st().tuneWrong-1)]);
  if(r==="open"){refresh();setTimeout(()=>{window.alchemistPlayEffect?.("solve");NightScene.show("Der Nebel geht auf",[["","Die drei Halme klingen nach. Zwischen den Stämmen teilt sich der Nebel wie ein Vorhang."],["","Etwas summt mit. Es kennt einen Ton mehr als Ilvi."]],"Links ist ein Weg frei, den es gestern nicht gab.","ilvi-open",{done:refresh})},700)}
 }
 function flower(i){
  const r=Mission.touch(shop,i);if(!r)return;
  if(r==="broken"){window.alchemistPlayEffect?.("wrong");world.particle(...Mission.BELLS[i],"Klirr","#bfe6f7");toast(["Reif rieselt über deine Finger. Diese hat geläutet.","Auf Ilvis Zettel steht: Sieben klingeln. Eine hört zu.","Bleib stehen und schau. Eine bewegt sich nie."][Math.min(2,st().wrong-1)]);save();return}
  NightScene.show("Die achte Blume",[["","Diese läutet nicht. Sie hat dir den Kopf zugedreht."],["","Im Eis der größten Blüte ist ein kleiner Finger abgedrückt. Ilvi hat sie angefasst. Mehr nicht."],["Du","Mit der Wurzel wäre sie stark. Aber dann läutet hier nie wieder etwas."],["Du","Eine einzelne Blüte wäre schwach. Der Rest bliebe stehen."],
   {line:["Du","Ganz? Oder nur ein Stück?"],ask:[{say:"Die ganze Blume ausgraben",id:"whole",reply:[["","Es knackt wie ein zugefrorener See. Dann ist der Wald still. Auch das, was gezählt hat, hört auf."],["Du","Nach Hause. Schnell."]]},{say:"Nur eine Blüte abschneiden",id:"blossom",reply:[["","Die Blüte löst sich fast von selbst. Sie ist so leicht, dass du nachsiehst, ob sie noch da ist."],["","Hinter dir läutet es einmal. Es klingt wie „Bitte“."]]}]}
  ],"","ilvi-flower",{answer:id=>{if(Mission.take(shop,id)){log(id==="whole"?"Du hast die ganze Frostglocke ausgegraben.":"Du hast eine einzelne Frostblüte genommen.");save()}},done:()=>{if(st().flower){change("Frostglocke gefunden. Zurück zum Kessel!",null,null,true);refresh()}}});
 }
 function grove(){st().counted=true;save();NightScene.show("Winter, nur hier",[["","Eine Senke, die auf keiner Karte steht. Im Eis steckt eine Glocke, groß wie ein Haus. Sie hat einen Sprung."],["","Um sie herum stehen Blumen aus Reif. Sie läuten reihum, als hätten sie es von ihr gelernt."],["Du","Sieben."],["Du","…"],["Du","Acht."]],"","ilvi-grove")}
 function hand(){
  if(Mission.stage(shop)!=="ready")return false;const again=n=>[["Dorian",n],["","Ilvi summt weiter. Hoch. Tief. In der Mitte."]];const m=st();
  NightScene.show("Heimweg",[["Dorian","Du bist da. Ich habe nicht gezählt, wie lange."],["Dorian","Wie viel gebe ich ihr? Auf Großmutters Zettel steht nur: So viele Tropfen, wie das Kind Töne summt."],
   {line:["Dorian","Also. Wie viele?"],ask:[{say:"Einen Tropfen",id:"no",again:true,reply:again("Einen. Hm. Sie schläft weiter. Hör noch einmal hin.")},{say:"Zwei Tropfen",id:"no",again:true,reply:again("Zwei. Das wäre meine Zahl. Aber es ist nicht ihre.")},{say:"Drei Tropfen",id:"yes",reply:[
    ["Dorian","Eins."],["Dorian","Zwei."],["Dorian","Drei."],["","Er zählt nicht noch einmal nach."],
    ["Ilvi","Papa? Deine Hand ist ganz heiß."],["Dorian","Deine ist kalt. Das ist der Unterschied. Der geht weg."],
    ...(m.choice===0?[["Ilvi","Du hast mir die Wahrheit gesagt. Da dachte ich, ich bin groß genug dafür."],["Ilvi","Fast."]]:m.choice===1?[["Ilvi","Es war nicht der Wind. Ich habe ihn gefragt."],["Dorian","Nein. Es war nicht der Wind. Das hätte ich dir selbst sagen sollen."]]:[]),
    m.flower==="whole"?["Ilvi","Es ist so still draußen. Habt ihr das Klingeln ausgemacht?"]:["Ilvi","Sie läutet noch. Ganz weit weg. Aber jetzt klingt sie nicht mehr allein."],
    ["Dorian","Nach Hause. Du gehst. Ich trage dich trotzdem."]]}]}
  ],"","ilvi-hand",{answer:id=>{if(id!=="yes")return;const w=Mission.heal(shop);if(!w)return;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;father={...Mission.WATCH,dir:"south",moving:false,name:"Dorian",guest:true,path:[],color:"#6d5a3a"};child={x:Mission.BED[0]-90,y:Mission.BED[1]+20,dir:"south",moving:false,name:"Ilvi",guest:true,path:[],color:"#7c2f35"};ghostChild=true;save()},done:()=>{if(Mission.done(shop)&&!st().thanked){st().thanked=true;change("Ilvi ist wach · "+rewardText(Mission.REWARD),null,null,true);window.alchemistPlayCelebration?.();refresh()}}});return true;
 }
 function visit(){
  if(!Mission.visiting(shop))return false;const m=st(),whole=m.flower==="whole",n=m.visits;Mission.visited(shop);const list=[];
  if(whole){Folk.keep("vase");list.push("♢ Die Frostglocke steht jetzt auf deiner Theke. Sie läutet, wenn jemand ein Anliegen hat: +1 Ruf, wenn du genau das Richtige findest.")}
  else{const i=0,qty=Math.min(4,plantRoom(i));if(qty){s.materials[i]=(s.materials[i]||0)+qty;list.push(M[i].icon+" "+qty+" × "+M[i].name)}const g=1;s.materials[g]=(s.materials[g]||0)+3;list.push(M[g].icon+" 3 × "+M[g].name)}
  const text=whole?"Papa sagt, ich darf her, wenn es hell ist. Draußen klingelt nichts mehr. Ich schlafe gut. Fast zu gut. Stell die Blume auf die Theke, ja? Dann hat sie wieder jemanden zum Zuhören.":n===0?"Ich war noch einmal da. Mit Papa an der Hand, am Tag. Sie ist gewachsen! Wer sie stehen lässt, dem legt sie etwas hin. Das hier lag für dich da.":["Heute hat sie zweimal geläutet. Papa hat mitgezählt. Einmal. Das hier ist für dich.","Neben ihr wächst eine kleine. Die übt noch. Ich habe dir etwas mitgebracht."][n%2];
  Talk.say("Ilvi",Characters.face("Ilvi"),text,{list,actions:[{id:"close",label:"Danke, Ilvi"}]});updateHUD();save();return true;
 }

 // ---------- Welt ----------
 // Dorian und Ilvi gehen wirklich durch den Laden.
 function actors(w,dt){
  const out=[],bedOn=arrivedOnce||Mission.own(shop);
  if(waiting()||Mission.own(shop)){
   if(!father){father=Mission.own(shop)?{...Mission.WATCH}:{...Mission.DOORSTEP};Object.assign(father,{dir:"north",moving:false,color:"#6d5a3a",name:"Dorian",guest:true,path:[]})}
   w.walkNpc(father,Mission.WATCH,dt);if(dist(father,Mission.WATCH)<9){arrivedOnce=true;father.dir="east"}out.push(father);
   if(bedOn)out.push({y:Mission.BED[1]-20,x:Mission.BED[0],prop:(c,t)=>Mission.bed(c,t)});
  }else{
   arrivedOnce=false;
   // Erst wenn das Gespräch zu Ende ist, gehen beide.
   if(father&&ghostChild&&sceneOpen())return [father,child].filter(Boolean);
   if(father){w.walkNpc(father,Mission.DOORSTEP,dt);if(dist(father,Mission.DOORSTEP)<9)father=null;else out.push(father)}
   if(ghostChild&&child){w.walkNpc(child,Mission.DOORSTEP,dt);if(dist(child,Mission.DOORSTEP)<9){child=null;ghostChild=false}else out.push(child)}
   else if(Mission.visiting(shop)&&!shop.evening){if(!child)child={...Mission.DOORSTEP,dir:"north",moving:true,color:"#7c2f35",name:"Ilvi",guest:true,path:[]};w.walkNpc(child,{x:1210,y:700},dt);out.push(child)}
   else if(child){ghostChild=true;out.push(child)}
  }
  return out;
 }
 // Anfassbare Dinge: Kennung, Ort, Größe, Beschriftung für Vorleser.
 function spots(){
  const a=area(),out=[],m=shop.mission;
  if(inShop()){
   if(waiting()&&father&&arrivedOnce)out.push({id:"meet",x:father.x,y:father.y,w:90,h:124,label:"Dorian ansprechen",run:meet},{id:"bed",x:Mission.BED[0],y:Mission.BED[1],w:170,h:92,label:"Nach Ilvi sehen",run:meet});
   if(Mission.own(shop))out.push({id:"bed",x:Mission.BED[0],y:Mission.BED[1],w:170,h:92,label:"Nach Ilvi sehen",run:look},{id:"meet",x:father?.x??Mission.WATCH.x,y:father?.y??Mission.WATCH.y,w:90,h:124,label:"Dorian ansprechen",run:look});
   if(Mission.visiting(shop)&&child&&!ghostChild&&!father)out.push({id:"visit",x:child.x,y:child.y,w:90,h:110,label:"Ilvi ansprechen",run:visit});
  }else if(a&&Mission.searching(shop)){
   if(a==="clearing"&&!m.note)out.push({id:"note",x:Mission.MITTEN[0],y:Mission.MITTEN[1]+12,w:90,h:80,label:"Roten Fäustling aufheben",run:mitten});
   if(a==="mist"&&!m.open)for(const s of Mission.STALKS)out.push({id:"stalk-"+s.id,x:s.x,y:s.y+6,w:100,h:s.h+10,label:({hoch:"Kleinen",mittel:"Mittleren",tief:"Großen"})[s.id]+" Klanghalm anschlagen",run:()=>stalk(s.id)});
   if(a==="frost"&&m.open)for(const i of Mission.bells(shop))out.push({id:"bell-"+i,x:Mission.BELLS[i][0],y:Mission.BELLS[i][1]+6,w:104,h:126,label:"Frostglocke "+(i+1)+" berühren",run:()=>flower(i)});
  }
  out.push(...CaseUI.spots(),...Lights.spots(),...Extend.allSpots());return out;
 }
 function look(){
  const k=Mission.stage(shop);if(k==="ready")return hand();
  Talk.say("Dorian",Characters.src("Dorian"),k==="forest"?"Sie summt noch. Erst hoch, dann tief, dann in der Mitte. Beeil dich, aber zähl nicht laut.":k==="home"?"Du hast sie! Der Kessel ist warm. Ich habe ihn angesehen, bis er warm war.":"Es riecht nach Schnee und nach Ofen. Gleich, Ilvi.",{ms:6000});return true;
 }
 const RANGE=150,close=p=>Math.hypot(world.player.x-p.x,world.player.y-(p.y+10))<=RANGE;
 function touch(id){const p=spots().find(s=>s.id===id);if(!p||sceneOpen())return false;closeDrawer();if(close(p)){pending=null;world.cancelRoute();p.run();return true}world.moveTo({x:p.x+(p.x>1200?-120:0),y:p.y+40});pending={id,until:Date.now()+9000};return true}
 // Taste E und der Knopf „Interagieren“ greifen nach dem nächsten Fundstück.
 function use(){if(sceneOpen())return false;const near=spots().filter(close).sort((a,b)=>Math.hypot(a.x-world.player.x,a.y-world.player.y)-Math.hypot(b.x-world.player.x,b.y-world.player.y))[0];if(!near)return false;const st=world.near();if(st&&st.d<Math.hypot(near.x-world.player.x,near.y-world.player.y))return false;return touch(near.id)}
 const nodes=new Map();
 function watch(){
  if(TRAINING_MODE||!world||typeof document.createElement!=="function")return;
  const open=!sceneOpen()&&!drawer,list=open?spots():[],host=$("world");
  for(const [id,n] of nodes)if(!list.some(p=>p.id===id))n.hidden=true;
  for(const p of list){let n=nodes.get(p.id);if(!n){n=document.createElement("button");n.type="button";n.className="missionHit";n.addEventListener("pointerdown",e=>e.stopPropagation());n.addEventListener("click",e=>{e.stopPropagation();touch(p.id)});host?.appendChild(n);nodes.set(p.id,n)}
   n.hidden=false;n.setAttribute("aria-label",p.label);Object.assign(n.style,{left:p.x+"px",top:p.y+"px",width:p.w+"px",height:p.h+"px"})}
  if(pending&&!sceneOpen()){const p=spots().find(s=>s.id===pending.id);if(!p||Date.now()>pending.until)pending=null;else if(close(p)){pending=null;world.cancelRoute();p.run();return}}
  if(waiting()&&arrivedOnce&&!entered&&open&&inShop()&&!Talk.current){entered=true;Talk.say("Dorian",Characters.src("Dorian"),"Bitte. Es ist Ilvi.",{actions:[{id:"mission-meet",label:"Was ist passiert?"}]})}
  if(Mission.searching(shop)&&area()==="frost"&&st().open&&!st().counted&&!sceneOpen())grove();
  if(!spin&&drawer==="brew"&&$("stirSpoon")&&typeof requestAnimationFrame==="function")turn();
  let chip=$("missionChip");if(!chip){chip=document.createElement("button");chip.id="missionChip";chip.type="button";chip.className="btn gift-chip mission-chip";chip.dataset.talk="mission-chip";document.body.appendChild(chip)}
  CaseUI.watch();Lights.watch();Compass.refresh();const text=chipText();chip.hidden=!text||!open||!!Talk.current;if(text&&chip.textContent!==text)chip.textContent=text;
 }
 function chipText(){
  const k=Mission.stage(shop);if(inShop()&&waiting()&&arrivedOnce)return "Dorian braucht dich";if(inShop()&&Mission.visiting(shop)&&child&&!ghostChild&&!father)return "Ilvi ist da";
  if(k==="forest")return world?.inForest?goal():"Zu Ilvis Spuren im Wald";if(k==="home")return "Frostglocke zum Kessel bringen";if(k==="ready")return "Zu Ilvi und Dorian";if(k==="brewing"&&shop.devices.brew?.end<=Date.now())return "„Heimweg“ abholen";return "";
 }
 const goal=()=>{const m=st();return !m.note?"Suche Ilvis Spuren":!m.open?area()==="mist"?"Spiele Ilvis Lied":"Folge den Spuren zum Nebelpfad":!m.counted?"Geh durch den offenen Nebel":"Finde die stille Blume"};
 // Hilfe nur auf Wunsch, in drei Stufen.
 function helpText(){
  const m=st(),n=m.help,list=!m.note?["Auf der Lichtung liegt etwas Rotes.","Sie kam vom unteren Weg. Geh ein Stück nach links oben.","Der Fäustling liegt links von der Mitte. Tippe ihn an."]:!m.open?["Auf dem Nebelpfad stehen drei Halme. Ilvi hat ihr Lied hier gelernt.","Sie summt: erst hoch, dann tief, dann in der Mitte. Kleine Glocken klingen hoch.","Tippe zuerst den kleinsten Halm an, dann den größten, dann den mittleren."]:!m.counted?["Der Nebel ist an einer Stelle aufgegangen.","Auf dem Nebelpfad, ganz links. Folge den Leuchtkäfern.","Nimm auf dem Nebelpfad den Weg zum Glockenhain."]:["Sieben klingeln. Eine hört zu.","Schau eine Weile, ohne dich zu bewegen. Sieben Blumen schwingen reihum.","Such die Blume, um die nie ein Klang aufsteigt. "+(Mission.BELLS[m.silent][0]<768?"Sie steht links.":"Sie steht rechts.")];
  m.help=Math.min(3,n+1);save();return list[Math.min(2,n)];
 }
 function act(id){
  if(id==="meet"){Talk.close();touch("meet");return}
  if(id==="chip"){const k=Mission.stage(shop);if(waiting())touch("meet");else if(k==="ready"){if(inShop())touch("bed");else world.goto("counter")}else if(k==="home"||k==="brewing")world.goto("brew");else if(k==="forest"){if(world.inForest)toast(helpText());else world.goto("forest")}else if(Mission.visiting(shop))touch("visit");return}
  if(id==="help"){toast(helpText());return}
  if(k_(id,"pick")||k_(id,"tone")||id==="brew"||id==="stir")kettle(id);
 }
 const k_=(id,p)=>id.startsWith(p+"-");
 function refresh(){if(world){world.renderStations();refreshStory()}updateHUD();save()}

 // ---------- Kessel ----------
 function brewHTML(){
  const m=shop.mission;if(m?.stage==="brewing")return stirHTML(m);if(m?.stage!=="home")return "";const whole=m.flower==="whole",b=(id,txt,on)=>'<button type="button" class="btn small'+(on?"":" secondary")+'" data-talk="mission-'+id+'">'+txt+(on?" ✓":"")+'</button>';
  const busy=!!shop.devices.brew;
  return '<div class="story-card story-brew"><span class="eyebrow">FÜR ILVI · NUR EINMAL</span><img class="brew-flower" alt="" src="assets/prop-'+(whole?"frostglocke":"frostbluete")+'.webp"><h3>Heimweg</h3><p>'+(whole?"Die ganze Frostglocke läutet so laut, dass die Flaschen zittern.":"Die einzelne Frostblüte ist kaum zu hören. Du hältst den Atem an.")+'</p>'
   +'<h4>Was kommt dazu?</h4><div class="segmented">'+Object.entries(Mission.MIX).map(([k,v])=>b("pick-"+k,v.icon+" "+v.name+" · "+v.info,m.mix===k)).join("")+'</div>'
   +'<h4>Wie soll der Kessel klingen?</h4><div class="segmented">'+modes.map(k=>b("tone-"+k,k,m.mode===k)).join("")+'</div>'
   +(m.hint?'<p class="experiment-risk" role="status">'+(m.hint==="mix"?(m.mix==="moss"?"Noch mehr Schlaf hilft ihr nicht. Ihre Hände sind kalt.":"Klar wäre ihr Kopf dann. Ihre Hände blieben kalt."):whole?"Die Blume dröhnt im Kessel. Sie braucht etwas, das sie leiser macht.":"Die Blüte ist noch immer kaum zu hören. Sie braucht einen Stoß.")+' Es wurde nichts verbraucht.</p>':"")
   +'<p class="caption">Eine Prise reicht. Dein Vorrat bleibt unberührt.</p>'
   +'<button type="button" class="btn block" data-talk="mission-brew"'+(busy||!m.mix||!m.mode?" disabled":"")+'>'+(busy?"Der Kessel ist noch belegt":!m.mix||!m.mode?"Wähle Zutat und Klang":"„Heimweg“ brauen")+'</button></div>';
 }
 // Das Rühren ersetzt das Warten: drei Töne, drei Treffer.
 function stirHTML(m){
  if(m.stir>=3||(shop.devices.brew?.end||0)<=Date.now())return "";const id=Mission.MELODY[m.stir],y=k=>(100-Mission.TARGET[k]*100)+"%";
  return '<div class="story-card stir-card"><span class="eyebrow">FÜR ILVI</span><h3>Rühre ihr Lied in den Kessel</h3><p>Erst hoch, dann tief, dann in der Mitte. Rühre, wenn der Löffel auf dem Ton steht.</p><div class="stir-row"><div class="stir-track" aria-hidden="true"><i class="stir-goal" style="top:'+y(id)+'"></i><b id="stirSpoon"></b></div><ol class="stir-notes">'+Mission.MELODY.map((k,i)=>'<li class="'+(i<m.stir?"done":i===m.stir?"now":"")+'">'+(i<m.stir?"✓ ":"♪ ")+({hoch:"Hoch",tief:"Tief",mittel:"In der Mitte"})[k]+'</li>').join("")+'</ol></div><button type="button" class="btn block" data-talk="mission-stir">Rühren</button><p class="caption">Jeder Treffer spart Zeit. Du kannst auch einfach warten.</p></div>';
 }
 let spin=0;
 function turn(){const n=$("stirSpoon");if(!n||drawer!=="brew"){spin=0;return}n.style.top=(100-Mission.spoon(performance.now())*100)+"%";spin=requestAnimationFrame(turn)}
 function stir(){
  const d=shop.devices.brew;if(!d||d.questId!=="ilvi")return;const r=Mission.stir(shop,Mission.spoon(performance.now()));if(!r)return;
  if(r==="miss"){window.alchemistPlayEffect?.("wrong");world.particle(762,240,"…","#bfae8b");return}
  window.alchemistPlayEffect?.("klang-"+r);world.particle(762,250,"♪","#ffe08a");d.end=st().stir>=3?Date.now():Math.max(Date.now()+3000,d.end-Mission.DURATION*.3);save();renderDrawer(true);
 }
 function kettle(id){
  if(drawer!=="brew"||!near("brew"))return;if(id==="stir"){stir();return}
  if(k_(id,"pick"))Mission.pick(shop,id.slice(5));else if(k_(id,"tone"))Mission.tone(shop,id.slice(5));
  else{if(shop.devices.brew)return;const r=Mission.brew(shop);if(r==="ok"){const now=Date.now();shop.devices.brew={kind:"quest",id:-1,questId:"ilvi",start:now,end:now+Mission.DURATION,q:1,yield:0,reservedSpace:0,mode:st().mode};change("„Heimweg“ wird gebraut","brew","⚗ Start");document.querySelector(".stir-card")?.scrollIntoView?.({block:"start"});return}if(r)window.alchemistPlayEffect?.("wrong")}
  save();renderDrawer(true);
 }
 function collect(){if(!Mission.finish(shop))return false;shop.devices.brew=null;change("„Heimweg“ ist fertig. Bring es Ilvi.","brew","✦",true);closeDrawer();return true}

 // ---------- Übersicht ----------
 function card(){
  if(FaehreUI.speaks())return FaehreUI.card();
  const k=Mission.stage(shop);if(!Mission.own(shop))return waiting()?'<article class="story-card"><span class="eyebrow">JEMAND BRAUCHT DICH</span><h3>Dorian und Ilvi</h3><p>Dorian wartet im Laden. Es ist etwas mit seiner Tochter.</p></article>':"";
  const m=st(),text={forest:goal()+".",home:"Du hast "+(m.flower==="whole"?"die ganze Frostglocke":"eine Frostblüte")+". Braue daraus am Kessel etwas, das Ilvi wärmt.",brewing:"„Heimweg“ ist im Kessel.",ready:"„Heimweg“ ist fertig. Bring es zu Ilvi."}[k];
  return '<article class="story-card"><span class="eyebrow">ILVI SCHLÄFT</span><h3>Die Frostglocke</h3><p>'+text+'</p>'+(m.note?'<p class="story-clue">Ilvis Zettel: Sieben klingeln. Eine hört zu.</p>':"")+(k==="forest"?'<p class="story-clue">Ilvi summt: erst hoch, dann tief, dann in der Mitte.</p>'+(world?.inForest?'<button type="button" class="btn block secondary" data-talk="mission-help">'+["Ich brauche eine Andeutung","Etwas genauer","Zeig es mir","Noch einmal"][m.help]+'</button>':uiButton("go:forest","Zum Wald",false,"block")):k==="ready"?'<button type="button" class="btn block" data-talk="mission-chip">Zu Ilvi</button>':uiButton("go:brew","Zum Kessel",false,"block"))+'<p class="caption">Keine Frist. Die Zeit im Laden steht still.</p></article>';
 }
 const history=()=>{const m=shop.mission;if(!Mission.done(shop))return "";return '<h3>Missionstage</h3>'+FaehreUI.history()+row("♢","Ilvi und die Frostglocke","Tag "+m.doneDay+" · "+(m.flower==="whole"?"Du hast die ganze Blume ausgegraben. Der Wald ist dort still geworden.":"Du hast eine Blüte genommen. Die Blume läutet weiter."))};
 // Testmodus: Voraussetzungen herstellen und Dorian hereinschicken.
 function test(){if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;const w=Folk.person("dorian");w.step=6;w.next=0;w.choice??=0;if(!shop.story.done.includes("lantern"))shop.story.done.push("lantern");shop.story.active=null;shop.night.active=null;if(shop.devices.brew?.kind==="quest")shop.devices.brew=null;if(!s.campaign.seeds.includes(2))s.campaign.seeds.push(2);shop.day=Math.max(12,shop.day);shop.evening=false;shop.mission=Mission.fresh();father=child=null;arrivedOnce=entered=ghostChild=false;closeDrawer();if(world.childScene()||world.inCourtyard)world.goto("return");updateHUD();save();return true}
 return {waiting,meet,actors,spots,touch,use,watch,act,brewHTML,collect,card,history,test,visit,hand,goal,helpText,get father(){return father},get child(){return child}};
})();
