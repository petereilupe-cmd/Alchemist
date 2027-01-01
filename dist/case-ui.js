"use strict";
// Spurensuche: Orte in der Welt, Gespräche, Zuordnungstafel und Folgen.
const CaseUI=(()=>{
 // Weitere Fälle hängen sich mit add() ein (dist/teile/spur.js): Szenen, Stimmen, Orte, Anfang und Ende.
 const MORE={};
 const add=(id,def)=>{MORE[id]=def;Object.assign(SCENES,def.scenes||{});VOICES[id]=def.voices||{}};
 const HOST={x:1310,y:650},DOOR={x:768,y:978};
 const st=()=>Case.state(shop);
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene();
 const inYard=()=>!!world?.inCourtyard&&!world.childScene();
 const area=()=>world?.inForest?world.forestArea||"clearing":null;
 const enabled=()=>!TRAINING_MODE&&!introActive()&&!safePractice();
 // Niemand tritt ein, solange Dorian auf Hilfe wartet. Noor braucht erst Vertrauen.
 const offered=()=>enabled()&&!MissionUI.waiting()&&!Mission.visiting(shop)?Case.offer(shop,id=>(id!=="kerze"||Folk.person("noor").step>=3)&&(!MORE[id]?.when||MORE[id].when())):null;
 const current=()=>st().open||offered()||Case.visiting(shop);
 const hostName=()=>{const id=current();return id?CASES[id].person:""};
 let host=null,said="";
 // Ruben heißt am Ende Veit, aber nur, wenn das Dorf es weiß.
 const guestName=id=>id==="glaeser"?"Veit":CASES[id].person;
 const say=(who,text,opt)=>Talk.say(who,Characters.face(who),text,opt);
 const scene=(title,lines,id,handlers)=>NightScene.show(title,lines,"","case-"+id,handlers||{done:()=>{}});
 // ---------- Fundstücke ----------
 function found(k){
  const q=Case.active(shop),before=q?Object.keys(q.clues).filter(x=>Case.open(shop,x)):[];if(!Case.find(shop,k))return false;desk=[...desk,k].slice(-2);window.alchemistPlayEffect?.("solve");log("Spur notiert: "+q.clues[k].name);
  toast("Spur notiert: "+q.clues[k].name+(st().clues.length===2?" · Die Akte ist offen.":""));
  const news=Object.keys(q.clues).find(x=>q.clues[x].notice&&Case.open(shop,x)&&!before.includes(x));if(news)setTimeout(()=>toast(q.clues[news].notice),2600);
  refresh();return true;
 }
 const take=(k,title,lines)=>{const fresh=Case.open(shop,k);scene(title,lines,k,{done:()=>{if(fresh)found(k)}});return true};
 const SCENES={
  diele:()=>take("diele","Die dritte Diele",[["","Die Diele lässt sich anheben. Darunter liegt ein Tuch. Im Tuch liegen vier kleine Gläser."],["","Im ersten klebt roter Satz. Er ist noch lauwarm. Nach zwanzig Wintern."],["","Im zweiten sitzen weiße Krusten. Das dritte hat einen blauen Rand und ist kalt wie ein Löffel im Schnee."],["","Das vierte ist voll. Niemand hat daraus getrunken."],["Du","Um das volle Glas ist ein Zettel gewickelt."],["Der Zettel","„Wer in die Kälte geht, trinkt warm. Wer laufen muss, trinkt kühl. Wer steuert, braucht klare Augen. Wer bleibt, braucht nichts.“"],["Du","Wer hebt ein volles Glas zwanzig Winter lang auf?"]]),
  laterne:()=>take("laterne","Scheibe im Moos",[["","Im Moos steckt die Scheibe einer Laterne. Innen ist sie schwarz vor Ruß."],["","Jemand hat mit dem Fingernagel hineingeschrieben."],["Die Scheibe","„H. war hier. Finger taub. Licht brennt. Sie kommen.“"],["Du","Das letzte Wort ist kaum noch zu lesen. Sie hat es trotzdem geschrieben."]]),
  brief:()=>take("brief","Ein Brief von J.",[["","Der Umschlag ist an „den Laden mit der knarrenden Diele“ adressiert."],["Der Brief","„Man sagt mir, jemand fragt nach der Nacht. Ich bin alt und wohne weit weg. Aber meine Beine kennen noch jeden Stein.“"],["Der Brief","„Als ich losrannte, stand Veit am Kessel. Ich rief: Komm mit! Er sagte: Wenn der ausgeht, haben die im Boot nichts Warmes.“"],["Der Brief","„Als ich zurückkam, stand das Wasser bis zur Theke. Er war fort. Den Rest haben andere erzählt. Die waren nicht dabei. J.“"]]),
  hand:()=>take("hand","Rubens Hand",[["Du","Was ist mit deiner Hand passiert?"],["","Er dreht sie um, als gehöre sie jemand anderem. Über die Handfläche läuft ein Bogen, glatt und weiß."],["Ruben","Ein alter Kessel. Ich habe zu lange festgehalten."],["Du","Der Bogen ist genau so rund wie ein Kesselrand."],["","Ruben sieht zu deinem Kessel hinüber. Dann schnell woandershin."]]),
  stummel:()=>take("stummel","Der Kerzenstummel",[["","Auf der Schwelle steht eine heruntergebrannte Kerze. Sie ist noch weich."],["Du","So eine Kerze brennt sechs Stunden. Beim Öffnen war sie gerade ausgegangen."],["","Daneben: ein Tropfen Wachs. Etwas Mehl. Getrockneter Schlamm."],["Du","Drei Leute standen heute Nacht vor meiner Tür. Nur einer hat Licht gebracht."]])
 };
 function plaque(){
  if(Case.open(shop,"tafel"))return take("tafel","Die Gedenktafel",[["","Ein Stein, halb im Boden. Moos in den Buchstaben."],["Die Tafel","„Zum Gedenken an die Nacht, als der Fluss kam. Drei haben geholfen: Hedda, Osric, Juna. Einer lief davon.“"],["Du","Vor dem letzten Satz stand einmal ein vierter Name. Jemand hat ihn weggemeißelt."],["Du","Nur ein V ist noch zu ahnen."]]);
  const told=st().done.glaeser==="tell";
  Talk.say("Die Gedenktafel","",told?"„In der Nacht, als der Fluss kam, haben vier geholfen: Hedda, Osric, Juna und Veit. Einer blieb, bis der Kessel kalt war.“":"„In der Nacht, als der Fluss kam: Drei haben geholfen: Hedda, Osric, Juna. Einer lief davon.“",{ms:9000});return true;
 }
 // Im Dorf erzählt jeder nur, was er weiß.
 const VOICES={glaeser:{nahla:"Die Tafel? Meine Großmutter stand in jener Nacht im Hemd auf dem Platz. Sie sagte immer, das Mädchen an der Glocke habe gekeucht wie ein Blasebalg. Vom Laden bis hierher ist es weit, wenn der Fluss schneller ist.",bran:"Osrics Ruder hängt über meiner Werkbank. Also, die Hälfte. Die andere hat er in jener Nacht verloren. Er ist trotzdem viermal gefahren. Im Dunkeln. Kein einziger Stein getroffen."},
  kerze:{nahla:"Vor dem ersten Hahn? Da ist nur Yara wach. Sie bringt Brot herum. Ihr Korb staubt wie ein Wintertag, ich kann ihr nachgehen, ohne hinzusehen.",bran:"Im Morgengrauen rennt Tarek hier vorbei. Immer durch die Pfütze. Ich habe ein Brett darübergelegt. Er rennt neben dem Brett.",lior:"Ich liege oft wach. Um Mitternacht ruft Noor die Stunde aus. Vor deinem Laden wird sie auf einmal leise. Als wollte sie jemanden nicht wecken. Oder etwas."}};
 const mayTalk=name=>{const k=name.toLowerCase();return !!VOICES[st().open]?.[k]&&Case.open(shop,k)};
 function talk(name){if(!mayTalk(name))return false;const k=name.toLowerCase();const v=VOICES[st().open][k];say(name,typeof v==="function"?v():v,{hold:true,actions:[{id:"case-note-"+k,label:"Das schreibe ich auf"}]});return true}
 // ---------- Der Mensch hinter der Frage ----------
 function meet(){
  const id=offered();if(!id)return false;desk=[];focus="";cell="";
  const yes=(a,b)=>({answer:x=>{if(x==="go"&&Case.start(shop,id)){log("Neue Spurensuche: "+CASES[id].title);save()}},done:()=>{if(st().open){toast("Neue Akte: "+CASES[id].title);refresh()}}});
  if(id==="glaeser")scene("Ein alter Mann am Regal",[["","Ein alter Mann steht zwischen den Regalen. Er sieht nicht die Flaschen an. Er sieht den Boden an."],["Ruben","Die dritte Diele knarrt nicht mehr. Früher hat sie geknarrt."],["Du","Du kennst den Laden?"],["Ruben","Jeder kennt ihn. Er steht auf der Tafel im Dorf. „Drei haben geholfen. Einer lief davon.“ Zwanzig Winter lese ich das schon."],["Ruben","Und jedes Mal denke ich: Wer hat das eigentlich gezählt?"],
   {line:["Ruben","Findest du es heraus?"],ask:[{say:"Ich sehe mich um.",id:"go",reply:[["Ruben","Fang unten an. Die Wahrheit liegt meistens unter etwas."]]},{say:"Heute nicht.",id:"wait",reply:[["Ruben","Ich habe zwanzig Winter gewartet. Einer mehr fällt nicht auf."]]}]}],"meet",yes());
  else if(MORE[id]){const m=MORE[id].meet();scene(m.title,m.lines,"meet-"+id,yes())}
  else scene("Noor flüstert",[["","Noor steht bei den Regalen. Sie trägt ihre Laterne, obwohl es hell ist."],["Noor","Du hast da etwas vor der Tür. Jeden Morgen. Eine Kerze."],["Du","Weißt du, wer sie hinstellt?"],["Noor","Ich bin nur die Nachtwache. Ich sehe alles, was mit Löchern in Zäunen zu tun hat."],
   {line:["Noor","Willst du es denn wissen?"],ask:[{say:"Ja. Ich gehe der Sache nach.",id:"go",reply:[["Noor","Gut. Oder nicht gut. Such sorgfältig."]]},{say:"Später.",id:"wait",reply:[["Noor","Später ist eine Uhrzeit, die ich nie ausrufe."]]}]}],"meet2",yes());
  return true;
 }
 function speak(){
  if(Case.visiting(shop))return visit();
  const c=st();if(!c.open)return meet();
  if(Case.ready(shop))return solve();
  const actions=[{id:"case-board",label:Case.board(shop)?"Akte öffnen":"Notizen ansehen"}];
  if(Case.open(shop,"hand"))actions.unshift({id:"case-hand",label:"Was ist mit deiner Hand?"});
  if(MORE[c.open]?.actions)actions.unshift(...MORE[c.open].actions());
  actions.push({id:"case-hint",label:"Ich brauche eine Andeutung",second:true});
  const line=MORE[c.open]?MORE[c.open].line(c.clues.length):c.open==="glaeser"?(c.clues.length<2?"Hat der Boden schon geredet?":c.clues.length<6?"Du sammelst Dinge auf, die andere liegen gelassen haben. Das ist selten.":"Du siehst mich an, als stünde ich auf der Tafel."):(c.clues.length<2?"Ich habe heute Nacht nichts gesehen. Das habe ich sehr genau nicht gesehen.":"Du fragst im Dorf herum. Man hört dich bis Mitternacht.");
  say(hostName(),line,{hold:true,actions});return true;
 }
 function solve(){
  const id=st().open,q=CASES[id];let picked=null;
  const no=(say,who,text)=>({say,id:"no",again:true,reply:[[who,text]]});
  const lines=MORE[id]?MORE[id].solve(no):id==="glaeser"?[["Ruben","Du hast lange auf den Boden gesehen. Hat er geantwortet?"],
   {line:["Ruben","Also. Wer lief davon?"],ask:[no("Hedda. Der Nebel war ihr zu viel.","Ruben","Ihre Finger waren taub, und das Licht brannte. Lies noch einmal."),no("Osric. Er hatte ja ein Boot.","Ruben","Viermal hin, viermal zurück. Davonlaufen geht kürzer."),no("Juna. Sie ist gerannt.","Ruben","Gerannt, ja. Aber zur Glocke hin."),{say:"Niemand. Veit blieb am Kessel.",id:"ok",reply:[["Ruben","…"],["Ruben","Bis das Wasser an der Theke stand. Er hat den Kessel gehalten, bis er kalt war."]]}]},
   {line:["Ruben","Und woher weiß ich das wohl?"],ask:[no("Du hast die Tafel oft gelesen.","Ruben","Davon steht nichts auf der Tafel."),no("Jemand hat es dir erzählt.","Ruben","Wer denn? Es war niemand mehr da."),{say:"Du bist Veit.",id:"ok",reply:[["","Er sieht auf seine Hand. Dann nickt er der Hand zu, nicht dir."],["Veit","Am Morgen kam keiner, um mich zu suchen. Sie hatten genug zu zählen. Da bin ich gegangen."],["Veit","Einer lief davon. Es stimmt ja. Nur die Nacht stimmt nicht."],["Du","Und das volle Glas?"],["Veit","Das war meins. Gegen die Angst. Ich habe es aufgehoben. Für jemanden, der sie nötiger hat."]]}]},
   {line:["Veit","Was machen wir jetzt mit der Tafel?"],ask:[{say:"Wir ändern den letzten Satz.",id:"tell",reply:[["Veit","Dann nimm einen kleinen Meißel. Ich mag keine großen Worte."]]},{say:"Das bleibt unter uns.",id:"keep",reply:[["Veit","Gut. Auf einer Tafel steht man nur herum. Hier könnte ich etwas umrühren."]]}]}]
  :[["Noor","Du hast es also ausgerechnet."],["Du","Sechs Stunden. Ein Tropfen Wachs. Du wirst vor meiner Tür leise."],
   {line:["Noor","Dann weißt du ja auch, warum."],ask:[no("Du willst mich erschrecken.","Noor","Mit einer Kerze? Ich erschrecke Leute mit der Uhrzeit."),no("Du hast sie jedes Mal vergessen.","Noor","Ich vergesse nichts. Das ist ja das Problem mit den Nächten."),{say:"Du hast Angst im Dunkeln.",id:"ok",reply:[["","Noor stellt die Laterne ab. Zum ersten Mal, seit du sie kennst."],["Noor","Neun Straßen gehen gut. Die zehnte ist deine. Dahinter fängt der Wald an."],["Noor","Wenn dort eine Kerze steht, sehe ich beim Rückweg, dass jemand da war. Auch wenn ich es selbst war."]]}]},
   {line:["Noor","Lachst du jetzt?"],ask:[{say:"Ich stelle dir jeden Abend ein Licht hinaus.",id:"light",reply:[["Noor","…"],["Noor","Dann ist es kein Trick mehr. Dann ist wirklich jemand da."]]},{say:"Heute Nacht gehe ich die zehnte Straße mit.",id:"walk",reply:[["Noor","Gut. Du trägst die Laterne. Ich trage die Uhrzeit."]]}]}];
  scene(q.title,lines,"solve",{answer:x=>{if(x!=="ok"&&x!=="no")picked=x},done:()=>{if(!picked)return;const w=Case.finish(shop,picked);if(!w)return;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.rp;shop.rep+=w.rep;
   const end=ENDS[picked]||MORE[id].ends[picked];Folk.keep(end.keep);rewardNotice(q.title+" · gelöst · "+rewardText(w));celebrate("milestone",q.title,rewardText(w));
   Talk.say(guestName(id),Characters.face(guestName(id)),end.text,{list:[].concat(end.list),hold:true,actions:[{id:"close",label:"Bis bald"}]});refresh()}});
  return true;
 }
 const ENDS={tell:{keep:"plaque",text:"Ich komme abends auf den Dorfplatz. Mal sehen, ob mich jemand erkennt.",list:"▤ Neue Inschrift: Dorfaufträge bringen +1 Ruf"},keep:{keep:"fourth",text:"Wo ist der Löffel? … Ach. Immer noch derselbe Haken.",list:"♢ Das vierte Glas: Der erste Kessel des Tages braucht nur halb so lang"},light:{keep:"doorlight",text:"Zehn Straßen, zehn Lichter. Das ist zum ersten Mal eine runde Zahl.",list:"☼ Ein Licht vor deiner Tür: Morgens kommt der erste Kunde früher"},walk:{keep:"hours",text:"Um Mitternacht. Zieh feste Schuhe an.",list:"♪ Noor ruft deinen Laden aus: jeden Morgen +1 Ruf"}};
 function visit(){
  const id=Case.visited(shop);if(!id)return false;const choice=st().done[id],list=[Folk.scroll()];
  if(MORE[id])say(guestName(id),MORE[id].visit(choice),{list,hold:true,actions:[{id:"close",label:"Danke, "+guestName(id)}]});
  else if(id==="glaeser")say("Veit",choice==="tell"?"Juna war da. Sie ist immer noch schneller als ich. Wir standen vor der Tafel und haben nichts gesagt. Ziemlich lange. Sie hat das hier zwanzig Winter für mich aufgehoben.":"Ich habe umgerührt, während du auf dem Markt warst. Links herum. Frag nicht, wieso. Das hier steckte noch in meiner alten Schürze.",{list,hold:true,actions:[{id:"close",label:"Danke, Veit"}]});
  else say("Noor",choice==="light"?"Gestern war dein Licht schon da, bevor ich kam. Ich bin stehen geblieben und habe die Stunde richtig laut gerufen. Der Hund vom Schmied ist jetzt mein Feind. Das hier lag am Ende der zehnten Straße.":"Seit wir zusammen gegangen sind, hat die zehnte Straße ein Ende. Vorher war sie nur dunkel. Das hier lag dort, wo wir umgedreht haben.",{list,hold:true,actions:[{id:"close",label:"Danke, Noor"}]});
  refresh();return true;
 }
 // ---------- Welt ----------
 function actors(w,dt){
  const name=inShop()?hostName():"";
  if(!name){if(!host)return [];w.walkNpc(host,DOOR,dt);if(dist(host,DOOR)<9){host=null;return []}return [host]}
  if(!host)host={...DOOR,dir:"north",moving:true,color:"#4b5563",name,guest:true,path:[]};
  host.name=name==="Ruben"&&Case.visiting(shop)?"Veit":name;w.walkNpc(host,HOST,dt);return [host];
 }
 // Wer im Dorf lebt, sitzt abends auf dem Platz.
 const villagers=()=>st().done.glaeser==="tell"&&!Case.visiting(shop)&&!st().visit?[{x:640,y:520,dir:"south",moving:false,name:"Veit",color:"#4b5563"}]:[];
 function spots(){
  if(!world||!enabled())return [];const out=[],c=st();
  const add=(k,x,y,w,h,label,run)=>{if(Case.open(shop,k))out.push({id:"case-"+k,x,y,w,h,label,run:run||SCENES[k]})};
  if(inShop()){add("diele",262,772,130,70,"Lose Diele anheben");if(host&&current()&&dist(host,HOST)<9)out.push({id:"case-host",x:host.x,y:host.y,w:92,h:124,label:host.name+" ansprechen",run:speak})}
  else if(inYard()){add("brief",1330,565,96,70,"Brief von J. lesen");add("stummel",868,418,90,80,"Kerzenstummel ansehen")}
  else if(world.inVillage){out.push({id:"case-plaque",x:560,y:452,w:104,h:120,label:"Gedenktafel lesen",run:plaque})}
  else if(area()==="mist"&&!Night.active(shop))add("laterne",1150,650,100,80,"Scheibe im Moos ansehen");
  for(const id in MORE)if(st().open===id)MORE[id].spots?.(add);
  return out;
 }
 // ---------- Zeichnen ----------
 const glint=(c,x,y,t)=>{const f=.55+.45*Math.sin(t/420);c.save();c.globalAlpha=f;c.fillStyle="#ffe7a8";c.translate(x,y);for(const a of [0,Math.PI/2]){c.rotate(a);c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(1.5,-1.5,3,0);c.quadraticCurveTo(1.5,1.5,0,11);c.quadraticCurveTo(-1.5,1.5,-3,0);c.quadraticCurveTo(-1.5,-1.5,0,-11);c.fill()}c.restore()};
 const shadow=(c,x,y,rx,ry)=>{c.fillStyle="#0007";c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 function floor(c,t){
  const c_=st(),open=c_.open==="glaeser",seen=open&&Case.has(shop,"diele")||!!c_.done.glaeser;if(!open&&!c_.done.glaeser)return;
  const x=205,y=742;c.save();
  if(!seen){c.fillStyle="#1a0f0a";c.fillRect(x,y,114,24);c.fillStyle="#6d3f28";c.save();c.translate(x,y+22);c.rotate(-.05);c.fillRect(0,-21,114,20);c.strokeStyle="#8f5a3a";c.lineWidth=2;c.strokeRect(1,-20,112,18);c.restore();glint(c,x+96,y-4,t)}
  else if(open){c.fillStyle="#0005";c.beginPath();c.ellipse(x+57,y+20,72,15,0,0,7);c.fill();c.fillStyle="#b9a888";c.beginPath();c.moveTo(x-8,y+6);c.quadraticCurveTo(x+50,y-4,x+118,y+4);c.lineTo(x+126,y+25);c.quadraticCurveTo(x+60,y+33,x-14,y+27);c.closePath();c.fill();c.strokeStyle="#8b7a5c";c.lineWidth=2;c.stroke();const g=[["#b5452f",.4],["#e9e4d4",.35],["#6fa8d6",.35],["#9fd4a0",.95]];g.forEach(([col,f],i)=>{const gx=x+17+i*27;c.fillStyle="#cfe3e855";c.fillRect(gx-7,y-10,14,26);c.fillStyle=col;c.fillRect(gx-6,y+15-24*f,12,24*f);c.strokeStyle="#e8f4f5aa";c.lineWidth=1.5;c.strokeRect(gx-7,y-10,14,26)})}
  c.restore();
 }
 function outside(c,t){
  if(inYard()){
   if(Case.open(shop,"brief")){const y=548+Math.sin(t/500)*2;c.save();c.translate(1330,y);c.rotate(-.12);c.fillStyle="#efe0bb";c.fillRect(-25,-16,50,32);c.strokeStyle="#8d6b3f";c.lineWidth=2;c.strokeRect(-25,-16,50,32);c.beginPath();c.moveTo(-25,-16);c.lineTo(0,4);c.lineTo(25,-16);c.stroke();c.fillStyle="#9c3a2e";c.beginPath();c.arc(0,3,5,0,7);c.fill();c.restore();glint(c,1356,y-20,t)}
   const lit=Folk.has("doorlight"),stub=st().open==="kerze"||offered()==="kerze";
   if(lit||stub){const x=868,y=412;shadow(c,x,y,15,5);c.fillStyle="#efe3c4";c.fillRect(x-6,y-(lit?26:9),12,lit?26:9);c.beginPath();c.ellipse(x,y,12,4,0,0,7);c.fill();
    if(lit){const f=Math.sin(t/140)*2,g=c.createRadialGradient(x,y-34,2,x,y-34,74);g.addColorStop(0,"#ffd98a99");g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-74,y-108,148,148);c.fillStyle="#ffcf6b";c.beginPath();c.ellipse(x+f*.3,y-33,4,8+f*.6,0,0,7);c.fill()}else if(Case.open(shop,"stummel"))glint(c,x+16,y-18,t)}
  }else if(world.inVillage){
   const x=560,y=448,told=st().done.glaeser==="tell";shadow(c,x,y-2,52,13);const g=c.createLinearGradient(x-44,0,x+44,0);g.addColorStop(0,"#8a8674");g.addColorStop(.55,"#726e60");g.addColorStop(1,"#4c493f");c.fillStyle=g;c.beginPath();c.moveTo(x-44,y);c.lineTo(x-41,y-74);c.quadraticCurveTo(x-34,y-108,x,y-110);c.quadraticCurveTo(x+36,y-107,x+41,y-72);c.lineTo(x+45,y);c.closePath();c.fill();c.strokeStyle="#35322a";c.lineWidth=3;c.stroke();
   c.strokeStyle="#2f2c25b0";c.lineWidth=2.5;for(let i=0;i<5;i++){const w=[24,30,28,30,20][i];c.beginPath();c.moveTo(x-w,y-86+i*15);c.lineTo(x+w,y-86+i*15);if(i===4&&told)c.strokeStyle="#e5cd8a";c.stroke()}
   if(!told){c.fillStyle="#5d594c";c.fillRect(x-22,y-33,44,11)}c.fillStyle="#5d7a3d99";for(const [a,b,r] of [[-34,-8,11],[-20,-3,9],[33,-6,9],[-38,-40,6]]){c.beginPath();c.ellipse(x+a,y+b,r,r*.6,0,0,7);c.fill()}
   if(Case.open(shop,"tafel"))glint(c,x+38,y-104,t);
  }
 }
 function forest(c,t,areaId){
  if(areaId!=="mist"||st().open!=="glaeser"||Night.active(shop)||Case.has(shop,"laterne"))return;const x=1150,y=632;
  shadow(c,x,y+8,30,8);c.save();c.translate(x,y);c.rotate(.22);const g=c.createLinearGradient(-20,-34,20,8);g.addColorStop(0,"#3d3a36");g.addColorStop(1,"#171513");c.fillStyle=g;c.fillRect(-21,-34,42,40);c.strokeStyle="#a88950";c.lineWidth=4;c.strokeRect(-21,-34,42,40);c.strokeStyle="#cfc4a4aa";c.lineWidth=1.4;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-14,-26+i*8);c.lineTo(12-(i%2)*6,-27+i*8);c.stroke()}c.restore();c.fillStyle="#5b7a3f";c.beginPath();c.ellipse(x,y+9,32,7,0,0,7);c.fill();glint(c,x+26,y-32,t);
 }
 // Wer etwas weiß, hebt sich kurz ab.
 function marker(c,p,t){if(!p||!mayTalk(p.name))return;const x=p.x+36,y=p.y-74+Math.sin(t/380)*3;c.save();c.fillStyle="#f3d58a";c.strokeStyle="#2a1b10";c.lineWidth=3;c.beginPath();c.arc(x,y,13,0,7);c.fill();c.stroke();c.fillStyle="#2a1b10";c.font="bold 20px AlchText,sans-serif";c.textAlign="center";c.fillText("?",x,y+7);c.restore()}
 // ---------- Akte ----------
 let message="";
 function boardHTML(){
  const q=Case.active(shop),c=st();if(!q)return (historyHTML()||'<div class="empty">Gerade gibt es keine offene Frage.</div>');
  const solved=Case.solved(shop),ready=Case.ready(shop),left=Case.missing(shop).length;
  return '<div class="akte"><header class="akte-head"><h3>'+q.title+'</h3><p>'+(solved&&!ready&&q.last||q.question)+'</p></header>'
   +stripHTML(q,c.clues,left)+'<div class="akte-main">'+deskHTML(q)
   +'<section class="akte-side" aria-label="Zuordnung">'+(Case.board(shop)?tableHTML(q,c)+(solved?'<p class="story-clue" role="status">'+(ready?"Alles passt. "+q.person+" wartet im Laden auf deine Antwort.":"Die Tafel stimmt. Eine Frage ist noch offen.")+'</p>'+(ready?'<button type="button" class="btn block" data-talk="case-go">Zu '+q.person+'</button>':""):'<p class="caption" role="status">'+(message||"Die Tinte trocknet erst, wenn zwei Zeilen zugleich stimmen. Ausprobieren kostet nichts.")+'</p>'):'<p class="caption">Finde mindestens zwei Spuren. Dann kannst du anfangen zuzuordnen.</p>')
   +'<button type="button" class="btn block secondary" data-talk="case-hint">Ich brauche eine Andeutung</button><p class="case-hint" role="status">'+hintText+'</p>'
   +(Object.keys(c.done).length?'<button type="button" class="btn block ghost" data-talk="case-old">Alte Akten lesen</button>':"")+'</section></div></div>';
 }
 // Der Schreibtisch: Höchstens zwei Spuren liegen offen nebeneinander. Die übrigen stecken als Karteikarten im Kasten.
 let desk=[],focus="",cell="",strikeMode=false;
 const tr=x=>window.alchTr?window.alchTr(x):x;
 const rowName=(r,name)=>r==="veit"&&Case.has(shop,"brief")?"Veit":name;
 // „Gehört zusammen“ heißt nur: Der Name steht wörtlich in der Notiz. Mehr wird nicht verraten.
 const mentions=(q,k,r)=>{const name=q.rows.find(x=>x[0]===r)?.[1]||"";return name.length>2&&(q.clues[k].note+" "+q.clues[k].name).includes(name)};
 const escape=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 function noteHTML(q,text){
  const words=[...q.rows.map(x=>x[1]),...q.cols.flatMap(x=>x.options.map(o=>o[1]))].filter(x=>x.length>2).map(x=>escape(tr(x))).sort((a,b)=>b.length-a.length),edge="[\\p{L}\\p{N}]";
  return '<p data-nolang>'+tr(text).replace(new RegExp("(?<!"+edge+")("+words.join("|")+")(?:s)?(?!"+edge+")","giu"),"<b>$&</b>")+'</p>';
 }
 function stripHTML(q,clues,left){
  const list=[...clues].sort((a,b)=>focus?mentions(q,b,focus)-mentions(q,a,focus):0);
  return '<div class="akte-strip" role="group" aria-label="Gefundene Spuren">'+list.map(k=>{const i=desk.indexOf(k);return '<button type="button" class="akte-card'+(i>=0?" on":"")+(focus&&!mentions(q,k,focus)?" dim":"")+'" data-talk="case-pin-'+k+'" aria-pressed="'+(i>=0)+'">'+q.clues[k].name+'</button>'}).join("")+(left?'<span class="akte-left">Noch '+quantityLabel(left,"Spur","Spuren")+' offen</span>':"")+'</div>';
 }
 function deskHTML(q){
  desk=desk.filter(k=>Case.has(shop,k)).slice(-2);
  return '<section class="akte-desk" aria-label="Auf dem Tisch" aria-live="polite">'+(desk.length?desk.map(k=>'<article class="akte-note"><button type="button" class="akte-x" data-talk="case-pin-'+k+'" aria-label="Zurücklegen">×</button><strong>'+q.clues[k].name+'</strong><small>'+q.clues[k].where+'</small>'+noteHTML(q,q.clues[k].note)+'</article>').join(""):'<p class="akte-empty">Tippe auf eine Spur, um sie zu lesen. Zwei passen nebeneinander auf den Tisch.</p>')+'</section>';
 }
 function tableHTML(q,c){
  const body=q.rows.map(([r,name])=>{
   const lock=c.locked.includes(r),label=rowName(r,name),on=focus===r;
   const cells=q.cols.map(col=>{const v=c.rows[r]?.[col.id]||"",key=r+":"+col.id,text=v?col.options.find(o=>o[0]===v)[1]:"?";return lock?'<span class="akte-cell">'+text+'</span>':'<button type="button" class="akte-cell'+(v?" set":"")+(cell===key?" on":"")+'" data-talk="case-cell-'+key+'" aria-expanded="'+(cell===key)+'" aria-label="'+label+' · '+col.label+'">'+text+'</button>'}).join("");
   const open=!lock&&cell.startsWith(r+":")?pickerHTML(q,c,r,cell.split(":")[1],label):"";
   return '<div class="akte-row'+(lock?" locked":"")+'"><button type="button" class="akte-who'+(on?" on":"")+'" data-talk="case-who-'+r+'" aria-pressed="'+on+'" title="Spuren zu diesem Namen">'+(lock?"✓ ":"")+label+'</button>'+cells+'</div>'+open}).join("");
  return '<div class="akte-board" style="--cols:'+q.cols.length+'"><div class="akte-row akte-labels"><span>Name</span>'+q.cols.map(x=>'<span>'+x.label+'</span>').join("")+'</div>'+body+'</div>';
 }
 function pickerHTML(q,c,r,id,label){
  const col=q.cols.find(x=>x.id===id),v=c.rows[r]?.[id]||"";
  return '<div class="akte-pick" role="group" aria-label="'+label+' · '+col.label+'"><div class="akte-mode"><button type="button" data-talk="case-mode-set" aria-pressed="'+!strikeMode+'">Eintragen</button><button type="button" data-talk="case-mode-strike" aria-pressed="'+strikeMode+'">Ausschließen</button></div><div class="akte-options">'
   +col.options.map(([o,text])=>{const by=q.rows.find(([x])=>x!==r&&c.rows[x]?.[id]===o),gone=!!c.marks?.[r+":"+id+":"+o];return '<button type="button" class="akte-option'+(v===o?" on":"")+(gone?" gone":"")+'" data-talk="case-pick-'+r+":"+id+":"+o+'" aria-pressed="'+(v===o)+'"'+(gone?' aria-description="ausgeschlossen"':"")+'>'+text+(by?'<small>'+rowName(...by)+'</small>':"")+'</button>'}).join("")+'</div></div>';
 }
 // Alte Akten bleiben lesbar. Manchmal braucht man einen Satz ein zweites Mal.
 function oldHTML(){
  const done=Object.keys(st().done);if(!done.length)return '<div class="empty">Noch keine gelöste Frage.</div>';
  return done.map(id=>{const q=CASES[id];return '<details class="akte-old"'+keepOpen("akte-"+id,done.length===1)+'><summary>'+q.title+'</summary><ul>'+q.rows.map(([r,name])=>'<li><b>'+(r==="veit"?"Veit":name)+'</b> <span>'+q.cols.map(c=>c.options.find(o=>o[0]===q.answer[r][c.id])[1]).join('</span> · <span>')+'</span></li>').join("")+'</ul>'+Object.values(q.clues).map(x=>'<article class="akte-note"><strong>'+x.name+'</strong><small>'+x.where+'</small><p>'+x.note+'</p></article>').join("")+'</details>'}).join("")+(st().open?'<button type="button" class="btn block secondary" data-talk="case-board">Zur offenen Akte</button>':"");
 }
 Extend.drawer("caseold","Alte Akten",oldHTML);
 let hintText="";
 function historyHTML(){const c=st();return Object.entries(c.done).map(([id,x])=>row(CASES[id].icon,CASES[id].title,{tell:"Auf der Tafel stehen jetzt vier Namen.",keep:"Nur du weißt, wer Ruben ist.",light:"Vor deiner Tür brennt jeden Abend ein Licht.",walk:"Du bist die zehnte Straße mitgegangen."}[x]||MORE[id]?.history[x]||"")).join("")+Object.values(MORE).map(m=>m.margin?.()||"").join("")+(Object.keys(c.done).length?'<button type="button" class="btn block ghost" data-talk="case-old">Alte Akten lesen</button>':"")}
 function card(){
  const q=Case.active(shop),id=offered();if(q)return '<article class="story-card"><span class="eyebrow">SPURENSUCHE</span><h3>'+q.title+'</h3><p>'+q.question+'</p><p class="caption">'+st().clues.length+'/'+Object.keys(q.clues).length+' Spuren gefunden</p>'+uiButton("case","Akte öffnen",false,"block secondary")+'</article>';
  return id?'<article class="story-card"><span class="eyebrow">SPURENSUCHE</span><h3>'+CASES[id].person+' ist im Laden</h3><p>Jemand hat eine Frage und möchte sie nur dir stellen.</p></article>':"";
 }
 function change_(r,col,value){
  const x=Case.set(shop,r,col,value);if(x===null)return false;
  message={locked:"Zwei Zeilen stimmen. Die Tinte trocknet.",solved:"",open:"Noch passt nicht alles zusammen. Lies die Spuren noch einmal.",set:""}[x]||"";
  if(x==="locked"||x==="solved"){window.alchemistPlayEffect?.("solve");toast(x==="solved"?"Alle Zeilen stimmen.":message)}
  hintText="";save();renderDrawer(true);updateHUD();return true;
 }
 // Ziel für den Wegweiser, ohne zu verraten, was es dort zu sehen gibt.
 function goal(){
  const id=current();if(!id)return null;const q=CASES[id];
  if(Case.visiting(shop))return {title:guestName(id)+" schaut vorbei",detail:"Besuch im Laden.",action:"casehost"};
  if(!st().open)return {title:q.person+" hat eine Frage",detail:"Sprich im Laden mit "+q.person+".",action:"casehost"};
  if(Case.ready(shop))return {title:"Antworte "+q.person,detail:"Alle Zeilen stimmen.",action:"casehost"};
  const left=Case.missing(shop).length;
  return {title:q.title,detail:Case.solved(shop)&&q.last?q.last:left?"Noch "+quantityLabel(left,"Spur","Spuren")+" offen. Orte und Menschen wissen mehr.":"Ordne die Spuren in der Akte.",action:"case"};
 }
 // „Zu Ruben“ führt bis vor die Person, auch wenn der Weg durch das Dorf geht.
 let heading=0,headed=0;
 function toHost(){heading=0;if(inShop())return MissionUI.touch("case-host");if(!world.goto("counter"))return false;heading=Date.now()+30000;return true}
 // Nach dem Neuzeichnen bleiben Tastaturplatz und Kartenkasten, wo sie waren.
 function keepFocus(id){
  const find=()=>[...(document.querySelectorAll?.("#drawerBody [data-talk]")||[])].find(b=>b.dataset.talk===id),x=document.querySelector?.(".akte-strip")?.scrollLeft||0;
  renderDrawer(true);const strip=document.querySelector?.(".akte-strip");if(strip)strip.scrollLeft=id.startsWith("case-who-")?0:x;find()?.focus?.({preventScroll:true});
  if(cell)document.querySelector?.(".akte-pick")?.scrollIntoView?.({block:"nearest"});
 }
 function act(id){
  if(id.startsWith("note-")){Talk.close();found(id.slice(5));return}
  if(id==="old"){Talk.close();openDrawer("caseold");return}
  if(MORE[st().open]?.act?.(id))return;
  const [,kind,key]=/^(pin|who|cell|pick|mode)-(.+)$/.exec(id)||[];
  if(kind&&drawer==="case"){
   if(kind==="pin"){if(!Case.has(shop,key))return;desk=desk.includes(key)?desk.filter(k=>k!==key):[...desk,key].slice(-2)}
   // Ein Tipp auf den Namen legt zwei Spuren hin, in denen er vorkommt; noch ein Tipp die nächsten.
   if(kind==="who"){const q=Case.active(shop),l=st().clues.filter(k=>mentions(q,k,key));if(focus!==key){focus=key;if(l.length)desk=l.slice(0,2)}else{const i=l.indexOf(desk[desk.length-1])+1;if(i>0&&i<l.length)desk=l.slice(i,i+2);else focus=""}}
   if(kind==="cell")cell=cell===key?"":key;
   if(kind==="mode")strikeMode=key==="strike";
   if(kind==="pick"){const [r,col,o]=key.split(":");if(strikeMode){Case.strike(shop,r,col,o);save()}else{const same=st().rows[r]?.[col]===o;cell="";change_(r,col,same?"":o);keepFocus("case-cell-"+r+":"+col);return}}
   keepFocus("case-"+id);return;
  }
  if(id==="hand"){Talk.close();SCENES.hand();return}
  if(id==="board"){Talk.close();openDrawer("case");return}
  if(id==="go"){closeDrawer();toHost();return}
  if(id==="hint"){hintText=Case.hint(shop);save();if(drawer==="case")renderDrawer(true);else say(hostName(),hintText,{hold:true,actions:[{id:"close",label:"Danke"}]})}
 }
 function refresh(){if(world&&!sceneOpen())world.camera();updateHUD();save();if(drawer==="case")renderDrawer(true)}
 function watch(){
  if(heading&&Date.now()>heading)heading=0;
  if(heading&&world&&inShop()&&host&&!sceneOpen()&&!Ways.moving&&!world.player.moving&&!(drawer&&drawer!=="counter")){if(heading<Date.now()+1)heading=0;else if(drawer==="counter"||Date.now()-headed>900){headed=Date.now();if(world.near()&&dist(world.player,HOST)<150)heading=0;MissionUI.touch("case-host")}}
  if(!world||!inShop()||!host||drawer||Talk.current||sceneOpen()||storyPause()||dist(host,HOST)>9)return;
  const key=(Case.visiting(shop)?"v":"m")+current();if(st().open||said===key)return;said=key;
  say(host.name,Case.visiting(shop)?"Hast du kurz Zeit?":MORE[current()]?MORE[current()].greet():current()==="glaeser"?"Der Boden ist neu. … Nein. Nur leiser.":"Psst. Hast du heute Morgen vor deine Tür gesehen?",{actions:[{id:"case-talk",label:"Zuhören"}]});
 }
 // Testmodus: Fall sofort beginnen.
 function test(id){if(!TEST_MODE||!CASES[id])return false;s.onboarding.step=INTRO_COUNT;if(!shop.story.done.includes("lantern"))shop.story.done.push("lantern");shop.story.active=null;shop.night.active=null;shop.day=Math.max(CASES[id].day,shop.day);const f=Case.fresh();if(id==="kerze"){f.done.glaeser="tell";Folk.keep("plaque");Folk.person("noor").step=Math.max(3,Folk.person("noor").step)}if(MORE[id]){Object.assign(f.done,{glaeser:"tell",kerze:"light"});Folk.keep("plaque");Folk.keep("doorlight")}desk=[];focus="";cell="";shop.cases=f;Case.start(shop,id);host=null;said="";closeDrawer();if(world.childScene()||world.inCourtyard)world.goto("return");updateHUD();save();return true}
 return {add,found,scene,take,say,shadow,glint,oldHTML,actors,villagers,spots,floor,outside,forest,marker,talk,mayTalk,speak,meet,solve,visit,plaque,boardHTML,historyHTML,card,goal,act:id=>id==="talk"?(Talk.close(),MissionUI.touch("case-host")):act(id),watch,test,toHost,offered,current,change:change_,get host(){return host}};
})();
