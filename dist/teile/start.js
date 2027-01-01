"use strict";
// Die ersten Abende: Nach Feierabend tritt man kurz vor die Tür und sieht zum Waldrand.
// Drei kleine Bilder (Tag 1 bis 3) führen zu Miras erstem Brief an Tag 4. Nichts davon kostet etwas.
const Dusk=(()=>{
 const LAST=3,$id=id=>document.getElementById(id);
 const fresh=()=>({seen:[],light:null,child:null,note:false,hello:false});
 const pick=v=>v===0||v===1?v:null;
 function normalize(raw){
  const d=fresh();if(!raw||typeof raw!=="object")return d;
  d.seen=Array.isArray(raw.seen)?[1,2,3].filter(x=>raw.seen.includes(x)):[];d.light=pick(raw.light);d.child=pick(raw.child);d.note=raw.note===true;d.hello=raw.hello===true;return d;
 }
 const state=()=>shop.dusk||(shop.dusk=fresh());
 const lit=()=>state().light===0;
 const due=()=>!TRAINING_MODE&&!introActive()&&shop.evening&&shop.day<=LAST&&!state().seen.includes(shop.day);
 // --- Die drei Abende ---
 const SCENES={
  1:{lines:()=>["Der erste Tag ist geschafft. Du trittst noch kurz vor die Tür.","Drüben, wo der Wald anfängt, brennt eine alte Laterne. Jemand steht darunter und sieht zu dir herüber."],
   options:["Ein Fläschchen Lebenslicht an die Tür hängen","Nur nicken"],pick:i=>{state().light=i},
   reply:i=>i===0?"Die Gestalt hebt die Hand. Dann zieht Nebel auf, und unter der Laterne steht niemand mehr.":"Die Gestalt nickt zurück. Dann zieht Nebel auf, und unter der Laterne steht niemand mehr."},
  2:{lines:()=>[(lit()?"Dein Fläschchen leuchtet an der Tür. Unter der Laterne steht wieder jemand.":"Unter der Laterne steht wieder jemand.")+" Diesmal rührt er sich nicht.","Ein Karren rollt vorbei. Der Kutscher zählt leise die Räder. Zweimal. Neben ihm sitzt ein Kind in einer Decke und horcht zum Wald."],
   options:["„Gute Nacht!“ rufen","Mithorchen"],pick:i=>{state().child=i;if(i===1)window.alchemistPlayEffect?.("klang-hoch")},
   reply:i=>i===0?"Das Kind winkt mit der ganzen Decke. Der Kutscher fängt noch einmal von vorn an zu zählen.":"Erst ist es still. Dann, weit hinten zwischen den Bäumen, ein einziger heller Ton. Das Kind nickt dir zu, als hättet ihr jetzt ein Geheimnis."},
  3:{lines:()=>[state().child===1?"Da ist der helle Ton wieder. Heute zweimal, und näher.":state().child===0?"Im Dorf geht ein Fenster auf. Jemand winkt dir mit einer ganzen Decke. Das Fenster geht wieder zu.":"Es ist still draußen. Stiller als gestern.","Die Laterne am Waldrand flackert. Dann geht sie aus.",lit()?"Nur dein Fläschchen leuchtet noch. Etwas Kleines, Weißes liegt jetzt auf dem Weg. Morgen, wenn es hell ist.":"Jetzt ist es dort drüben ganz dunkel. Etwas Kleines, Weißes liegt auf dem Weg. Morgen, wenn es hell ist."]}
 };
 // --- Fenster über dem Spiel ---
 let run=null,since=0,frame=0,last=0;
 function box(){
  let b=$id("dusk");if(b)return b;b=document.createElement("div");b.id="dusk";b.hidden=true;b.tabIndex=-1;b.setAttribute("role","dialog");b.setAttribute("aria-modal","true");b.setAttribute("aria-label","Der Abend vor deiner Tür");
  b.innerHTML='<canvas aria-hidden="true"></canvas><div class="dusk-box"><span class="eyebrow"></span><p aria-live="polite"></p><div class="dusk-actions"></div></div>';
  b.addEventListener("click",e=>{e.stopPropagation();const n=e.target.closest?.("[data-dusk]")?.dataset.dusk;if(n!==undefined)step(Number(n));else if(run&&run.at!=="ask")step(-1)});
  // Tasten bleiben im Bild: sonst liefe die Figur dahinter los.
  b.addEventListener("keydown",e=>{e.stopPropagation();const list=[...b.querySelectorAll("button")];if(e.key==="Tab"||/^Arrow/.test(e.key)){e.preventDefault();const back=e.shiftKey||/Up|Left/.test(e.key),i=list.indexOf(document.activeElement);list[(i+(back?-1:1)+list.length)%list.length]?.focus()}else if(e.key==="Escape"&&run?.at!=="ask")step(-1)});
  b.addEventListener("keyup",e=>{if(!/^(Enter| |Arrow.*|Tab)$/.test(e.key))e.stopPropagation()});
  document.body.appendChild(b);return b;
 }
 function open(){
  if(run||!due())return false;if(drawer)closeDrawer();Talk.close();world?.cancelRoute?.();
  run={day:shop.day,at:0,start:performance.now(),chosen:null,out:0};const b=box();b.hidden=false;document.body.classList.add("dusk-open");show();last=0;frame=requestAnimationFrame(loop);return true;
 }
 function show(){
  const b=box(),sc=SCENES[run.day],lines=sc.lines(),p=b.querySelector?.("p"),a=b.querySelector?.(".dusk-actions"),eye=b.querySelector?.(".eyebrow");since=performance.now();
  if(run.at==="reply"){if(p)p.textContent=sc.reply(run.chosen)}else{if(p)p.textContent=lines[run.at==="ask"?lines.length-1:run.at]}
  if(eye)eye.textContent="Abend · Tag "+run.day;
  const end=run.at==="reply"||!sc.options&&run.at===lines.length-1;
  if(a)a.innerHTML=run.at==="ask"?sc.options.map((o,i)=>'<button type="button" class="btn secondary" data-dusk="'+i+'">'+o+'</button>').join(""):'<button type="button" class="btn" data-dusk="-1">'+(end?"Gute Nacht":"Weiter")+'</button>';
  (run.at==="ask"?b:a?.querySelector?.("button"))?.focus?.({preventScroll:true});
 }
 function step(i){
  if(!run)return false;const sc=SCENES[run.day],n=sc.lines().length;if(performance.now()-since<280)return false;
  if(run.at==="ask"){if(!sc.options[i])return false;sc.pick(i);run.chosen=i;run.at="reply";run.out=performance.now();done(run.day)}
  else if(run.at==="reply"||run.at===n-1)return close();
  else{run.at++;if(sc.options&&run.at===n-1)run.at="ask";if(!sc.options&&run.at===n-2)run.out=performance.now()}
  show();return true;
 }
 function done(day){if(!state().seen.includes(day))state().seen.push(day);save()}
 function close(){
  if(!run)return false;done(run.day);if(run.day===1&&lit())log("Ein Fläschchen Lebenslicht hängt jetzt an deiner Tür.");run=null;cancelAnimationFrame?.(frame);box().hidden=true;document.body.classList.remove("dusk-open");updateHUD();save();return true;
 }
 // --- Das Bild: kleine Auflösung, hart vergrößert, damit es zum Spiel passt ---
 const HORSE=["..........##.","..........###",".########.#..","##########...","#.#######....","..##...##....","..#.....#....","..#.....#...."];
 const CART=["....................",".####............#..",".####............#..","##################..","####################",".################...","...##.......##......","..####.....####.....","...##.......##......"];
 const DRIVER=[".##.",".##.","####","####","####"],CHILD=[".#.","###","###"];
 const MAN=["..##..","..##..",".####.",".####.",".####.",".####.","######","######","######",".####."];
 const art=(c,map,x,y,col)=>{c.fillStyle=col;map.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==="#")c.fillRect(Math.round(x)+i,Math.round(y)+j,1,1)})};
 const noise=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
 function firs(c,w,base,min,max,gap,col,seed){c.fillStyle=col;for(let i=0;i*gap<w+20;i++){const x=Math.round(i*gap-10+noise(i+seed)*gap),h=Math.round(min+noise(i*3+seed)*(max-min));for(let j=0;j<h;j++){const r=Math.max(0,Math.round((j%5)/5*2.4+j/h*h*.2));c.fillRect(x-r,base-h+j,r*2+1,1)}c.fillRect(x,base,1,3)}c.fillRect(0,base,w,40)}
 function fog(c,w,y,h,a,t,k){c.fillStyle="rgba(168,186,204,"+a+")";for(let x=0;x<w;x+=2){const d=Math.sin(x*.045+t*k)+Math.sin(x*.021-t*k*.7+2);c.fillRect(x,Math.round(y+d*2.2),2,Math.round(h+d*1.6))}}
 function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(1,"rgba("+col+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 function paint(c,w,h,t,day,r,now){
  const ease=x=>Math.max(0,Math.min(1,x)),age=(now-r.start)/1000,after=r.out?(now-r.out)/1000:0,cx=Math.round(w/2),g=c.createLinearGradient(0,0,0,96);
  const sky={1:["#141b33","#3a3a5e","#b0705a"],2:["#0d1428","#232c4c","#5c4a5e"],3:["#080d1a","#121b30","#25314a"]}[day];sky.forEach((x,i)=>g.addColorStop(i/2,x));c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<50;i++){const a=(.25+.5*noise(i))*(day===1?.5:1)*(.75+.25*Math.sin(t*1.4+i*2));c.fillStyle="rgba(240,236,214,"+a.toFixed(2)+")";c.fillRect(Math.floor(noise(i+9)*w),Math.floor(noise(i+70)*58),1,1)}
  const mx=cx-Math.min(44,w*.24);c.fillStyle="#efe6c4";c.beginPath();c.arc(mx,30,6,0,7);c.fill();c.fillStyle=day===1?"#232846":day===2?"#151d36":"#0b1222";c.beginPath();c.arc(mx+5-day*2,28,6,0,7);c.fill();
  const tone={1:["#33405a","#1f3040","#122029"],2:["#22304a","#162433","#0d1820"],3:["#141f33","#0d1824","#080f16"]}[day];
  firs(c,w,88,16,30,9,tone[0],3);fog(c,w,82,8,.10,t,.5);firs(c,w,100,22,44,13,tone[1],17);fog(c,w,98,7,.13,t,.8);
  // Wiese und Weg
  c.fillStyle=tone[2];c.fillRect(0,104,w,h-104);const lx=cx+Math.round(Math.min(34,w*.2)),ground=112;
  c.fillStyle=day===1?"#3b3a3a":day===2?"#262b33":"#171d25";for(let y=ground-4;y<h;y++){const f=(y-ground+4)/(h-ground+4),half=3+f*f*w*.18+f*12,mid=lx-6+(cx-lx+6)*Math.min(1,f*1.5)+Math.sin(f*6)*5*(1-f);c.fillRect(Math.round(mid-half),y,Math.round(half*2),1)}
  for(let i=0;i<70;i++){const y=112+Math.floor(noise(i+200)*(h-118));c.fillStyle=i%3?"#00000030":"#ffffff0c";c.fillRect(Math.floor(noise(i+300)*w),y,2+i%3,1)}
  // Laterne am Waldrand
  let power=1;if(day===3)power=r.out?Math.max(0,after<2.4?(Math.sin(after*19)>-.2?1-after/3:.08):0):1;else power=.9+.1*Math.sin(t*7)*Math.sin(t*3.1);
  if(power>.02){glow(c,lx,86,44,"255,190,96",.42*power);glow(c,lx,112,30,"255,180,90",.20*power)}
  c.fillStyle="#0a0d10";c.fillRect(lx-7,82,1,31);c.fillRect(lx-7,81,8,1);c.fillRect(lx-2,82,5,1);c.fillRect(lx-2,89,5,1);c.fillStyle=power>.02?"rgb("+Math.round(90+165*power)+","+Math.round(70+140*power)+","+Math.round(50+70*power)+")":"#1c2228";c.fillRect(lx-1,83,3,6);
  // Die Gestalt
  if(day<3){const gone=day===1&&r.at==="reply"?1-ease((after-1.6)/1.6):1;if(gone>0){c.save();c.globalAlpha=gone*ease(age/2);art(c,MAN,lx+3,104,"#06090c");if(day===1&&r.chosen===0&&after>.3){c.fillStyle="#06090c";c.fillRect(lx+9,104-Math.round(ease((after-.3)*3)*2),1,7)}c.restore()}}
  // Der Karren
  if(day===2){const wait=w*.5-22,go=r.at==="reply"?Math.max(0,after-3.2)*13:0,x=r.at===0?-60:Math.min(wait,-50+(now-(r.cart??=now))/1000*26)+go,y=124,bob=(x<wait||go)&&Math.sin(now/90)>0?1:0;
   if(x<w+10){c.fillStyle="#00000055";c.fillRect(Math.round(x)+2,y+9,34,2);art(c,CART,x,y-bob,"#07090c");art(c,HORSE,x+21,y+1,"#07090c");art(c,DRIVER,x+12,y-4-bob,"#07090c");const wave=r.at==="reply"&&r.chosen===0?Math.round(Math.abs(Math.sin(now/170))*3):0;art(c,CHILD,x+7,y-1-bob,"#9a4f45");c.fillStyle="#e7c7a2";c.fillRect(Math.round(x)+8,y-2-bob,1,1);if(wave){c.fillStyle="#9a4f45";c.fillRect(Math.round(x)+6,y-1-wave-bob,1,wave+1);c.fillRect(Math.round(x)+10,y-1-wave-bob,1,wave+1)}glow(c,Math.round(x)+20,y+2,12,"255,196,110",.35);c.fillStyle="#ffd98a";c.fillRect(Math.round(x)+20,y+1,1,2)}
   if(r.at==="reply"&&r.chosen===1&&after<3.4){const f=after/3.4;c.strokeStyle="rgba(206,234,248,"+(1-f)*.7+")";c.lineWidth=1;for(let k=0;k<2;k++){c.beginPath();c.arc(cx-Math.min(40,w*.2),78,f*46+k*7,Math.PI*1.1,Math.PI*1.9);c.stroke()}}}
  if(day===3&&(r.at===2)){c.fillStyle="#dfe3dc";c.fillRect(cx+4,131,4,2);c.fillRect(cx+5,130,3,1)}
  fog(c,w,106,9,day===1&&r.at==="reply"?.14+.34*ease(after/2.4):.13,t,1.1);
  // Türrahmen, Schwelle und das warme Licht aus dem Laden
  const side=Math.max(9,Math.round(w*.07)),wood="#2a1a10",edge="#4a2f1b";glow(c,cx,h+6,Math.min(90,w*.5),"255,176,92",.26);
  c.fillStyle=wood;c.fillRect(0,0,side,h);c.fillRect(w-side,0,side,h);c.fillRect(0,0,w,7);c.fillStyle=edge;c.fillRect(side-2,7,2,h);c.fillRect(w-side,7,2,h);c.fillRect(side-2,7,w-side*2+4,2);c.fillStyle="#00000044";for(let y=12;y<h;y+=17){c.fillRect(1,y,side-4,1);c.fillRect(w-side+3,y+7,side-4,1)}
  c.fillStyle="#3b2617";c.fillRect(0,h-5,w,5);c.fillStyle="#6a4526";c.fillRect(0,h-6,w,1);
  if(lit()||r.day===1&&r.chosen===0){const f=r.day===1?ease(after*2):1,x=side+7,y=Math.round(36+Math.sin(t*1.1)*.8);c.globalAlpha=f;flask(c,x,y,t,1);c.globalAlpha=1}
 }
 function flask(c,x,y,t,k){const a=.5+.08*Math.sin(t*2.3);glow(c,x,y+6*k,26*k,"255,222,120",a);c.fillStyle="#1b120b";c.fillRect(x,y-27*k,k,27*k);c.fillStyle="#8a6238";c.fillRect(x-k,y,3*k,2*k);c.fillStyle="#fff3b8";c.fillRect(x-2*k,y+3*k,5*k,6*k);c.fillStyle="#f6c04f";c.fillRect(x-2*k,y+6*k,5*k,3*k);c.fillStyle="#ffffff";c.fillRect(x-k,y+4*k,k,2*k)}
 const calm=()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 function loop(now){
  if(!run)return;frame=requestAnimationFrame(loop);if(now-last<(calm()?400:33))return;last=now;
  const cv=box().querySelector?.("canvas");if(!cv?.getContext)return;const r=cv.getBoundingClientRect?.();if(!r?.width||!r.height)return;
  const h=150,w=Math.max(80,Math.min(420,Math.round(h*r.width/r.height)));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  // Ohne Bewegung: gleiches Bild, aber jeder Schritt sofort fertig.
  const c=cv.getContext("2d");c.imageSmoothingEnabled=false;c.globalAlpha=1;paint(c,w,h,calm()?1:now/1000,run.day,calm()?{...run,start:now-9e3,out:run.out?now-3000:0,cart:now-9e3}:run,now);
  if(calm())return;
 }
 // --- Einhängen ---
 let ready=0;
 function tick(now){
  const d=state();if(run){if(!due()&&!shop.evening)close();return}
  // Lina sagt zuerst, warum sie hier ist. Dann führt die Einführung weiter.
  if(!d.hello&&!TRAINING_MODE&&introActive()){if(s.onboarding.step===0&&!shop.served&&!drawer&&!Talk.current&&!world?.path?.length&&arrived(shop.queue[0]?.uid)){d.hello=true;const q=shop.queue[0];Talk.seen(q.uid);Talk.say(q.name,portrait(q),"Hier brennt ja wieder Licht! Dann bist du der neue Alchemist. Bei mir zu Hause ist es abends stockfinster. Hast du zwei Lebenslicht?",{actions:[{id:"dusk-go",label:"Ich braue dir welches"}]})}else if(s.onboarding.step>0)d.hello=true}
  if(due()){
   const free=world&&!world.inCourtyard&&!world.childScene?.()&&!Talk.current&&(!drawer||drawer==="daybook")&&!Celebration.current&&!Celebration.queued.length&&!sceneOpen()&&!$id("modal")?.open&&!Mission.active(shop);
   if(!free)ready=0;else if(!ready)ready=now;else if(now-ready>1200){ready=0;open()}
   return;
  }
  if(shop.day===LAST+1&&!shop.evening&&!d.note&&d.seen.length&&shop.dayElapsed>2500&&!drawer&&!Talk.current&&!storyPause()&&!world?.inCourtyard&&storyOffer()?.id==="lantern"){
   d.note=true;save();Talk.say("Mira",Characters.src("Mira"),(d.light===null?"Die Laterne am Waldrand ist aus.":d.light===0?"Am ersten Abend stand ich unter der Laterne und habe dein Licht gesehen. Jetzt ist sie aus.":"Am ersten Abend stand ich unter der Laterne. Danke fürs Nicken. Jetzt ist sie aus.")+(d.seen.includes(2)?" Und am zweiten Abend lag ich im Bett. Wen hast du da gesehen?":""),{hold:true,actions:[{id:"dusk-letter",label:"Ihren Brief lesen"},{id:"close",label:"Später",second:true}]});
  }
 }
 // Nach dem allerersten Verkauf ein Satz, der neugierig macht, und an den ersten Tagen weniger Leerlauf.
 function served(q){
  if(q.byClerk||TRAINING_MODE)return;if(!shop.served&&shop.day===1)setTimeout(()=>{if(shop.served===1)Talk.say(q.name,portrait(q),"Oh. Das leuchtet ja bis in den Ärmel. Ich erzähle es weiter. Und sieh heute Abend mal vor die Tür. Zum Wald hin.")},0);
  if(shop.day<LAST&&!introActive()&&shop.queue.length<2)shop.spawnTimer=Math.min(shop.spawnTimer,16000);
 }
 function goal(){
  if(due())return {first:true,icon:"☾",title:"Vor die Tür treten",detail:"Der Laden ist zu. Draußen brennt noch Licht.",action:world?.inCourtyard||world?.childScene?.()?"go:counter":"dusk:open",button:"Nachsehen"};
  if(shop.day<=LAST&&state().seen.length&&!storyEnabled())return {icon:"❧",title:shop.evening&&shop.day===LAST?"Die Laterne ist aus":"Die Laterne am Waldrand",detail:"Noch ist der Weg dorthin zugewachsen.",action:"go:gate",button:"Zum Hof",needs:Compass.needs("forest").filter(x=>!x.ok)};
  return null;
 }
 // Eine neue Rolle soll nicht ungelesen im Buch liegen: an den ersten Tagen steht sie im Wegweiser.
 function recipeGoal(){
  if(TRAINING_MODE||introActive()||shop.evening||shop.day>LAST+1||shop.devices.brew||shop.queue.some(q=>arrived(q.uid)))return null;
  const id=s.campaign.scrolls.find(i=>isBase(i)&&!s.known.includes(i)&&!missingIngredients(baseRecipe(i)).length);if(id===undefined)return null;
  return {first:true,icon:ITEMS[id].icon,title:"Neues Rezept: "+ITEMS[id].name,detail:"Hast du noch nie gebraut. Danach fragen Kunden auch danach.",action:"prepare:"+id,button:"Zum Kessel"};
 }
 // Das Fläschchen hängt ab dem ersten Abend sichtbar am Eingang.
 function keep(c,t){if(!shop.dusk||!lit())return;flask(c,618,868,t/1000,3)}
 Extend.save("dusk",fresh,normalize);Extend.on("tick",()=>tick(Date.now()));Extend.on("served",served);Extend.goal(recipeGoal);Extend.goal(goal);Extend.draw("shopFloor",keep);
 Extend.action("dusk",()=>open());Extend.talk("dusk-",id=>{Talk.close();if(id==="go")guideGo();else if(id==="letter")processAction("story")});
 Extend.test("Erste Abende ansehen",()=>{if(!TEST_MODE)return;closeDrawer();s.onboarding.step=INTRO_COUNT;const n=state().seen.length%3;shop.day=n+1;shop.evening=true;state().seen=[1,2,3].slice(0,n);updateHUD();open()});
 return {state,due,open,step,close,goal,tick,get run(){return run}};
})();
