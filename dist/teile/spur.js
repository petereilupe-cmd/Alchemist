"use strict";
// Spurensuche „Fünf Dinge fehlen“ (Regeln: case.js) und drei kleine Rätsel am Rand,
// für die es weder Auftrag noch Wegweiser gibt: ein Fenster, fünf Steinplatten, eine Krähe.
const Spur=(()=>{
 const int=v=>Math.max(0,Math.floor(Number(v)||0));
 const KNOCKS=[2,5,3],CROW=["wärmt","klärt","beruhigt"];
 const fresh=()=>({seat:{day:0,n:0},knock:{step:0,done:false},plates:{on:[0,0,0,0,0],done:false},crow:{step:0,day:0}});
 function normalize(raw){
  const f=fresh();if(!raw||typeof raw!=="object")return f;
  f.seat={day:int(raw.seat?.day),n:int(raw.seat?.n)};
  f.knock={step:Math.min(KNOCKS.length-1,int(raw.knock?.step)),done:raw.knock?.done===true};
  if(Array.isArray(raw.plates?.on))f.plates.on=f.plates.on.map((_,i)=>raw.plates.on[i]?1:0);f.plates.done=raw.plates?.done===true;
  f.crow={step:Math.min(CROW.length,int(raw.crow?.step)),day:int(raw.crow?.day)};return f;
 }
 const st=()=>shop.spur||(shop.spur=fresh());
 const still=()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const settled=()=>!!world&&!TRAINING_MODE&&!introActive()&&!safePractice();
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene(),inYard=()=>!!world?.inCourtyard&&!world.childScene(),inVillage=()=>!!world?.inVillage;
 const forest=()=>world?.inForest&&!Night.active(shop)&&!Mission.active(shop)?world.forestArea||"clearing":null;
 const running=()=>Case.state(shop).open==="dinge",known=k=>Case.has(shop,k);
 const oldMan=()=>Case.state(shop).done.glaeser==="keep"?"Ruben":"Veit";
 const TABLE={yard:{x:345,y:800},square:{x:1180,y:700}},TARP={x:330,y:806},GROOVE={x:590,y:800};
 const where=()=>Case.state(shop).done.dinge||"";

 // ---------- Der Fall ----------
 const take=(k,title,lines)=>CaseUI.take(k,title,lines);
 const scenes={
  zettel:()=>take("zettel","Ein halber Zettel",[["","Das Papier ist weich vom vielen Falten. Quer durch den letzten Satz geht ein Riss."],["Der Zettel","„Kommt einzeln, zu jeder Stunde einer. Der Erste um zehn, der Letzte um zwei. Jeder trägt ein Ding.“"],["Der Zettel","„Nichts Eigenes, das fällt auf. Nehmt es euch von den anderen vieren. Und wenn euch jemand fragt –“"],["Du","Und wenn euch jemand fragt, was?"],["Tarek","Da hat der Wind … genau. Die andere Hälfte ist weggeflogen. Richtung Bäume."]]),
  liste:()=>take("liste","Vermisst",[["","Ein Anschlag, mit fünf verschiedenen Nägeln befestigt."],["Der Anschlag","„Vermisst: Nahlas Tischtuch. Brans Bank. Yaras Topf. Dorians Laterne. Noors Glocke.“"],["Der Anschlag","„Eilt nicht.“ „Eilt nicht.“ „Eilt nicht.“ „Eilt wirklich nicht.“ „Eilt nicht.“"],["Du","Fünf Bestohlene. Und keiner hat es eilig."]]),
  sims:()=>take("sims","Geld am Fenster",[["","Auf dem Sims ist ein runder, sauberer Fleck. Hier stand lange ein Topf."],["","Daneben liegen zwei gleiche Stapel Münzen."],["Ein Zettel","„Leihgebühr. Gezählt.“"],["Ein zweiter Zettel","„Noch einmal gezählt.“"],["Du","Ein Dieb, der zahlt. Zweimal."]]),
  rillen:()=>take("rillen","Zwei Rillen",[["","Zwei lange Rillen ziehen sich durch das Moos. Sie sind frisch."],["Du","Hier hat jemand etwas Schweres gezogen. Vom Dorf her. Allein, und mit vielen Pausen."],["","Mitten in deinem Hof hören die Rillen auf."],["Du","Ich habe geschlafen. Direkt über der Tür."]]),
  rest:()=>take("rest","Ein Zweig, der hier nicht wächst",[["","Ein Zweig steckt aufrecht im Boden. Daran hängt Papier. Jemand hat es glatt gestrichen."],["Das Papier","„– dann lügt über euch selbst, so viel ihr wollt. Über die anderen sagt ihr die Wahrheit. Ein Dorf muss sich auf etwas verlassen können.“"],["Das Papier","„Stellt alles dorthin, wo die ganze Nacht ein Licht brennt und nie jemand sitzt.“"],["Das Papier","„Wer bleibt, braucht nichts? Das stimmt nicht.“"],["Du","Celias Schrift. Aber Celia schreibt immer für andere."],["Du","Und wer hat den Zettel hier aufgehängt? Ordentlich. Auf Augenhöhe."]]),
  plane:()=>{
   if(!Case.open(shop,"plane")){Talk.say("Eine Plane","",known("plane")?"Die Plane liegt wieder ordentlich darüber. Die fünf haben es ja geheim gehalten.":"Eine Plane mit fünf Knoten. Jeder ist anders gebunden. Die lasse ich zu, bis ich weiß, wer sie gemacht hat.",{ms:6000});return true}
   return take("plane","Unter der Plane",[["","Fünf Knoten, von fünf Leuten. Du kennst sie jetzt alle."],["","Nahlas Tischtuch, gefaltet. Yaras Topf. Dorians Laterne. Noors Glocke, mit einer Socke darin, damit sie schweigt. Und Brans Bank."],["Du","Das steht seit Tagen hier. Ich bin jeden Morgen daran vorbeigegangen."],["","In die Lehne der Bank ist etwas geschnitzt. „Hier sitzt der Laden.“"],["","Ein Stapel Teller steht auch da. Acht passen zusammen. Der neunte ist aus Zinn. Er ist nass, die anderen nicht."],["Du","Fünf haben getragen. Einer ist gelaufen. Einer hat schreiben lassen. Mit mir sind das acht."],["Du","…"]])}
 };
 CaseUI.add("dinge",{
  when:()=>!shop.queue.some(q=>q.folk==="tarek"),
  greet:()=>"Hast du … kurz? Ich bleibe auch stehen.",
  meet:()=>({title:"Tarek steht still",lines:[["","Tarek steht im Laden. Er steht. Das hat er noch nie getan."],
   ["Tarek","Ich habe neulich fünf Zettel ausgetragen. Ohne Absender. Und am nächsten Morgen … genau. In allen fünf Häusern fehlte etwas."],
   ["Tarek","Fünf Türen. Und an jeder stand zuletzt ich."],["Du","Jetzt glauben alle, du warst es."],
   ["Tarek","Nein. Das ist ja das Komische. Sie sagen, es eilt nicht. Und dann sehen sie auf den Boden."],
   Folk.person("tarek").choice===0?["Tarek","Einen halben Zettel habe ich noch. Ich habe ihn selbst gelesen! Ich verstehe jedes Wort. Nur nicht alle zusammen."]:["Tarek","Einen halben Zettel habe ich noch. Lies du ihn. Meine Brille ist … genau."],
   {line:["Tarek","Findest du heraus, wer es war? Bevor ich noch selbst glaube, dass ich es war?"],ask:[{say:"Ich gehe der Sache nach.",id:"go",reply:[["Tarek","Danke. Ich warte hier. Im Stehen. Das übe ich gerade."]]},{say:"Nicht heute.",id:"wait",reply:[["Tarek","Gut. Die Sachen laufen ja nicht weg. Also, nicht noch einmal."]]}]}]}),
  line:n=>n<2?"Fünf Dinge. Ich habe nur Papier getragen. Papier ist leicht, genau.":n<8?"Sie grüßen mich alle sehr freundlich. Das ist verdächtig.":"Weißt du, was das Schlimmste ist? Stehen. Ich stehe seit Stunden.",
  actions:()=>Case.open(shop,"zettel")?[{id:"case-zettel",label:"Zeig mir den Zettel"}]:[],
  act:id=>{if(id!=="zettel")return false;Talk.close();scenes.zettel();return true},
  solve:no=>{const V=oldMan();return [["Tarek","Und? War ich es?"],["Du","Nein. Die fünf waren es selbst. Jeder hat bei einem anderen zugegriffen. Im Kreis herum."],["Tarek","Also fehlt jedem etwas, weil jeder etwas … genau. Und für wen?"],
   {line:["Tarek","Für wen schleppt man nachts eine Bank durchs Dorf?"],ask:[no("Für Noor. Sie ist nachts allein.","Tarek","Noor hat doch selbst getragen. Niemand trägt zu seiner eigenen … genau."),no("Für Bran. Er braucht Holz.","Tarek","Dann stünde sie jetzt bei Bran. Und Bran wäre weniger rot im Gesicht."),{say:"Für mich. Alles steht in meinem Hof.",id:"ok",reply:[["","Tarek sieht hinter deine Theke. Dann sieht er dich an."],["Tarek","Da ist kein Stuhl. Ich komme seit Wochen her, und da war nie ein Stuhl. Ich dachte, du bist einfach … so."]]}]},
   {line:["Tarek","Und wer hat sich das ausgedacht?"],ask:[no("Celia. Es ist ihre Schrift.","Tarek","Celia schreibt für andere. Drei Kupfer das Blatt. Jemand hat bezahlt."),no("Der Wald. Dort hing die zweite Hälfte.","Tarek","Der Wald lädt niemanden ein. … Oder? Sag bitte schnell Nein."),{say:"Einer, der selbst einmal geblieben ist.",id:"ok",reply:[["","An der Tür räuspert sich jemand. "+V+" steht dort. Er hat eine saubere Schürze an."],[V,"„Wer bleibt, braucht nichts.“ Das habe ich einmal auf einen Zettel geschrieben. Zwanzig Winter lang hielt ich es für einen klugen Satz."],[V,"Dann habe ich dich gesehen. Morgens hinter der Theke. Abends hinter der Theke. Niemand hier hat dich je sitzen sehen."]]}]},
   ["","Hinter ihm stehen fünf Leute und sehen auf den Boden."],["Bran","Ich war es nicht."],["Nahla","Ich auch nicht. Ich war die Allererste."],["Noor","Alles ruhig."],
   {line:[V,"Der Tisch ist gedeckt. Wo soll er stehen?"],ask:[{say:"Hier im Hof. Unter meinem Licht.",id:"yard",reply:[[V,"Dann weißt du abends, wo dein Platz ist. Das ist mehr, als die meisten wissen."]]},{say:"Auf dem Dorfplatz. Da fehlt sicher noch jemand.",id:"square",reply:[[V,"Ein Tisch für alle, die übrig bleiben. Bran, wir brauchen mehr Bank."],["Bran","Ich habe keine Bank. Mir wurde eine gestohlen."]]}]},
   ["","Dorian zählt die Teller. Er zählt sie zweimal."],["Dorian","Acht. … Neun."],["Dorian","Das hatte ich noch nie."]]},
  ends:{yard:{keep:"hoftisch",text:"Ich habe vorhin gesessen. Fünf Minuten! Am … Stück. Genau.",list:["▤ Ein gedeckter Tisch in deinem Hof: Nach Feierabend ist dort ein Platz für dich frei","♟ Brans Hocker steht jetzt hinter deiner Theke"]},
   square:{keep:"platztisch",text:"Ich trage jetzt Einladungen aus. Mit Absender. Das ist viel … leichter, genau.",list:["▤ Ein langer Tisch auf dem Dorfplatz: Nach Feierabend ist dort ein Platz für dich frei","♟ Brans Hocker steht jetzt hinter deiner Theke"]}},
  visit:choice=>choice==="yard"?"Gestern war ich als Erster an deinem Tisch. Also, fast. Jemand hatte schon gegessen. Der neunte Teller war leer und ganz … sauber. Das hier lag darunter.":"Am langen Tisch saß gestern einer, den keiner kannte. Er hat gegessen, sich verbeugt und ist in den Wald … genau. Das hier lag unter seinem Teller.",
  history:{yard:"In deinem Hof steht ein gedeckter Tisch. Neun Teller.",square:"Auf dem Dorfplatz steht ein langer Tisch. Neun Teller."},
  margin:()=>[st().knock.done&&row("▤","Das gemalte Licht","Hinter einem Fenster am Dorfplatz klopft es. Dahinter ist Mauer."),st().plates.done&&row("◇","Fünf Platten","Wer in der Mitte steht, den fängt keiner."),st().crow.step>=CROW.length&&row("♟","Die Krähe","Sie ist zu Fuß mitgekommen.")].filter(Boolean).join(""),
  voices:{
   lior:"Ich habe neulich ein Gespenst gesehen. Weiß, bis zum Boden. An jeder dunklen Ecke blieb es stehen und holte Luft. Ich habe mitgeatmet. Und lange davor kam ein Licht vorbei. Eine Laterne, aber keine Kutsche dazu.",
   nahla:"Ich war um zehn unterwegs, als Allererste. Na und? Ich habe Petersilie gesucht. Im Dunkeln schmeckt sie besser. Und lass mir den Tarek in Ruhe. Der war es nicht. Der kann nicht leise.",
   bran:"Gut. Ich gebe es zu. Dorians Laterne, das war ich. Schreib es auf, dann ist Ruhe. … Warum siehst du mich so an? Ich bin ein sehr schlechter Mensch.",
   yara:"Ich? Ich habe geschlafen wie ein Teig. Aber Nahla ging vorbei. Sie hatte etwas unter der Schürze, nicht größer als ein Brotlaib. Nein, ich stand nicht am Fenster. Ich habe ja geschlafen.",
   dorian:"Eins. Eins. Ich zähle immer zweimal. Ich war die ganze Nacht zu Hause. Bran kam erst nach Noor vorbei. Seine Stiefel knarren auch zweimal. Woher ich das weiß, wenn ich zu Hause war? Gute Frage. Gute Frage.",
   noor:()=>"Alles ruhig. Ich habe nichts getragen. Ich stehe auch nur zufällig unter der einzigen Lampe. "+(Case.state(shop).done.kerze==="walk"?"Du weißt, warum. ":"")+"Aber Yara war die Letzte. Nach ihr kam nur noch der Hahn."},
  scenes,
  spots:addSpot=>{
   if(inVillage()){addSpot("liste",652,338,92,104,"Zettel „Vermisst“ lesen");addSpot("sims",902,345,110,100,"Geld am Fenster ansehen")}
   else if(inYard())addSpot("rillen",GROOVE.x,GROOVE.y+28,190,74,"Rillen im Moos ansehen");
   else if(forest()==="clearing")addSpot("rest",1120,668,92,110,"Papier am Zweig ansehen");
  }
 });
 // Wer befragt werden kann, steht im Dorf. Yara nur bei Tag, Noor nur nach Feierabend.
 const PLACES={Yara:{x:800,y:545,dir:"south",when:()=>!shop.evening},Dorian:{x:1330,y:690,dir:"west",when:()=>true},Noor:{x:1385,y:520,dir:"south",when:()=>!!shop.evening}};
 const AGAIN={Yara:"Ich schlafe. Siehst du doch.",Dorian:"Zu Hause war ich. Zu Hause.",Noor:"Alles ruhig. Immer noch."};
 const witnesses=()=>running()?Object.entries(PLACES).filter(([,p])=>p.when()).map(([name,p])=>({name,x:p.x,y:p.y,dir:p.dir,moving:false})):[];
 Extend.people("village",()=>witnesses());

 // ---------- Der Tisch danach ----------
 KEEPSAKES.hoftisch="Der Tisch im Hof";KEEPSAKES.platztisch="Der lange Tisch auf dem Dorfplatz";KEEPSAKES.kraehe="Die Krähe";
 const LINES=[
  ()=>[oldMan(),"Ich sitze gern am Ende. Von hier sieht man, wer fehlt. Heute keiner."],
  ()=>["Bran","Ich war es nicht. … Die Bank? Doch, die Bank ist gut geworden."],
  ()=>["Dorian","Ich zähle die Teller nicht mehr. Es gibt Zahlen, die soll man in Ruhe lassen."],
  ()=>["Nahla","Mein Tischtuch hat jetzt einen Fleck. Ich habe ihn nach dir benannt."],
  ()=>["Tarek","Ich sitze! Siehst du das? Seit einer ganzen … genau. Jetzt muss ich weiter."],
  ()=>["Der neunte Teller","Er ist leer gegessen. Niemand hat gesehen, von wem. Daneben liegt ein Blatt, das hier an keinem Baum wächst."],
  ()=>["Noor",shop.cases.done.kerze==="walk"?"Zehn Straßen, dann Suppe. Die Reihenfolge hätte ich früher wissen sollen.":"Dein Licht, und jetzt noch eine Laterne dazu. So hell war die zehnte Straße noch nie."],
  ()=>["Yara",Folk.person("yara").step>=4?"Es fehlt Salz. Ha! Ich darf das wieder sagen.":"Ich bleibe nur kurz. Der Teig wartet nicht. Doch, er wartet. Ich bleibe."],
  ()=>["Mira","Ich bin nur vorbeigekommen. Mit Löffel. Zufällig."]
 ];
 const tableHere=()=>where()==="yard"&&inYard()||where()==="square"&&inVillage();
 const seats=()=>where()==="yard"?["Bran","Dorian",oldMan()]:["Dorian","Yara","Celia"];
 function sit(){
  if(!shop.evening){Talk.say("Der Tisch","","Neun Teller, sauber gestapelt. Abends ist hier mehr los.",{ms:5000});return true}
  const t=st().seat,fresh=t.day!==shop.day,[who,text]=LINES[(fresh?t.n:Math.max(0,t.n-1))%LINES.length](),list=[];
  if(fresh){t.day=shop.day;t.n++;if(where()==="yard"){s.rp+=6;list.push("⌬ 6 Forschung")}else{shop.rep++;list.push("♛ +1 Ruf")}updateHUD();save()}
  Talk.say(who,Characters.roster[who.toLowerCase()]||who==="Veit"?Characters.face(who):"",text,{list,hold:true,actions:[{id:"close",label:"Noch kurz sitzen bleiben"}]});return true;
 }

 // ---------- Rand 1: Das Fenster, das zurückklopft ----------
 let mine=0,knockTimer=null,answering=false,heard=false,misses=0;
 const WINDOW={x:555,y:330};
 const tock=(own)=>{window.alchemistPlayEffect?.("step");world.particle(WINDOW.x+(own?34:-8),WINDOW.y+(own?60:10),own?"Klopf":"Tock",own?"#f3e3bd":"#9ad8ff")};
 function reply(n,after){
  answering=true;let i=0;const beat=()=>{if(!inVillage()){answering=false;return}if(i++<n){tock(false);setTimeout(beat,470)}else{answering=false;after?.()}};setTimeout(beat,500);
 }
 function knock(){
  const k=st().knock;if(k.done){tock(true);setTimeout(()=>{if(inVillage())tock(false)},700);return true}if(answering)return true;
  mine++;tock(true);clearTimeout(knockTimer);knockTimer=setTimeout(listen,1500);return true;
 }
 function listen(){
  const k=st().knock,n=mine;mine=0;if(!inVillage()||k.done)return;
  if(!heard){heard=true;reply(KNOCKS[k.step],()=>toast("Hinter diesem Fenster wohnt niemand. Trotzdem klopft es zurück."));return}
  if(n!==KNOCKS[k.step]){misses++;reply(KNOCKS[k.step],()=>{if(misses%3===0)toast("Es klopft noch einmal genau dasselbe. Sehr geduldig.")});return}
  misses=0;if(k.step<KNOCKS.length-1){k.step++;save();reply(KNOCKS[k.step]);return}
  k.done=true;s.rp+=15;window.alchemistPlayEffect?.("solve");save();
  CaseUI.scene("Das gemalte Licht",[["","Das Fenster geht einen Spalt auf. Das gelbe Licht ist nur gemalt. Dahinter ist Mauer."],["","Auf dem Sims liegt ein Zinnlöffel. Er ist nass."],["Du","Danke?"],["","Von innen klopft es. Einmal."]],"window",{done:()=>{toast("+15 Forschung");updateHUD()}});
 }

 // ---------- Rand 2: Fünf Platten im Hof ----------
 // Jede Ecke nimmt ihre Nachbarin und die Mitte mit, die Mitte zwei gegenüberliegende Ecken.
 const PLATES=[[513,433],[1023,433],[1047,715],[488,715],[766,567]],LINKS=[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[4,0,2]];
 const turn=(on,i)=>on.map((v,k)=>LINKS[i].includes(k)?1-v:v);
 function step(i){
  const p=st().plates;if(p.done){world.particle(...PLATES[i],["H","O","J","V","Frei"][i],"#ffe08a");return true}
  p.on=turn(p.on,i);window.alchemistPlayEffect?.("klang-"+["hoch","mittel","tief","mittel","hoch"][i]);
  if(p.on.every(Boolean)){p.done=true;s.rp+=20;save();setTimeout(()=>CaseUI.scene("Fünf Platten",[["","Alle fünf leuchten. Die mittlere gibt nach, einen Fingerbreit. Darunter liegt eine Glasmurmel in einem Stück Leinen."],["","In die Ecken sind Buchstaben geritzt: H, O, J, V. In die Mitte ein ganzes Wort: „Frei.“"],["Du","Ein Kinderspiel. Wer in der Mitte steht, den fängt keiner."],["","Die Murmel ist warm. Du legst sie zurück."]],"plates",{done:()=>{toast("+20 Forschung");updateHUD()}}),700)}
  else save();return true;
 }

 // ---------- Rand 3: Die Krähe ----------
 // Sie sitzt jeden Tag woanders. Was sie will, sagt sie nicht. Man sieht es ihr an.
 const PERCH=[{at:"yard",x:150,y:400},{at:"village",x:255,y:928},{at:"clearing",x:1075,y:955},{at:"mist",x:372,y:905}];
 const POSE={"wärmt":"Die Krähe hat sich zu einer Kugel aufgeplustert und klappert mit dem Schnabel. Dann sieht sie auf deine Tasche.","klärt":"Die Krähe rührt mit dem Fuß in einer Pfütze, bis sie nichts mehr darin erkennt. Sie blinzelt. Dann sieht sie auf deine Tasche.","beruhigt":"Die Krähe tritt von einem Bein auf das andere. Jedes Blatt, das fällt, ist ihr zu laut. Dann sieht sie auf deine Tasche."};
 const crowHome=()=>st().crow.step>=CROW.length;
 function perch(){if(!settled()||shop.day<6||crowHome()||st().crow.day===shop.day)return null;const p=PERCH[shop.day*3%4],here=p.at==="yard"?inYard():p.at==="village"?inVillage():forest()===p.at;return here?p:null}
 const offers=()=>{const want=CROW[st().crow.step],have=M.map((_,i)=>i).filter(i=>unlocked(i)&&(s.materials[i]||0)>0&&i<8),right=have.filter(i=>traitOf(i)===want).slice(0,1);return [...right,...have.filter(i=>traitOf(i)!==want).slice(0,3)].sort((a,b)=>a-b)};
 function crow(){
  if(crowHome()){const c=st().crow;if(c.day===shop.day){Talk.say("Die Krähe","","Sie putzt sich. Du bist gerade nicht wichtig.",{ms:4500});return true}
   c.day=shop.day;const i=shop.day%3;s.materials[i]=(s.materials[i]||0)+1;updateHUD();save();Talk.say("Die Krähe","","Sie legt dir etwas hin und sieht weg, als wäre es nicht von ihr.",{list:[M[i].icon+" 1 × "+M[i].name],ms:5000});return true}
  Talk.say("Eine Krähe","",POSE[CROW[st().crow.step]],{hold:true,actions:[...offers().map(i=>({id:"spur-crow-"+i,label:M[i].name+" hinlegen"})),{id:"close",label:"Weitergehen",second:true}]});return true;
 }
 function feed(i){
  const c=st().crow,want=CROW[c.step];if(!perch()||!offers().includes(i)){Talk.close();return}
  if(traitOf(i)!==want){c.day=shop.day;save();Talk.say("Eine Krähe","","Sie sieht es lange an. Dann sieht sie dich lange an. Dann fliegt sie weg. Dein Beutel bleibt liegen.",{ms:5500});return}
  s.materials[i]--;c.step++;c.day=shop.day;window.alchemistPlayEffect?.("solve");const list=[];
  if(c.step===1){s.rp+=5;list.push("⌬ 5 Forschung")}else if(c.step===2){s.gold+=20;amountLedger("income",20);list.push("◈ 20 Gold")}else{Folk.keep("kraehe");list.push("♟ Die Krähe wohnt jetzt am Eingang deines Ladens")}
  Talk.say("Eine Krähe","",["Genau das. Sie nimmt es und lässt dafür einen Knopf fallen. Er hat keine Löcher.","Genau das. Sie nimmt es und lässt dafür einen Ring fallen. Er passt auf keinen Finger, den du kennst.","Genau das. Diesmal lässt sie nichts fallen. Sie steigt herunter und geht zu Fuß neben dir her."][c.step-1],{list,hold:true,actions:[{id:"close",label:"Danke"}]});updateHUD();save();
 }
 Extend.talk("spur-crow-",x=>feed(Number(x)));

 // ---------- Antippbares ----------
 Extend.spots(()=>{
  if(!settled())return [];const out=[];
  if(inVillage()){
   for(const w of witnesses())out.push({id:"spur-"+w.name,x:w.x,y:w.y,w:84,h:118,label:w.name+" ansprechen",run:()=>{if(!CaseUI.talk(w.name))Talk.say(w.name,Characters.face(w.name),AGAIN[w.name],{ms:4000})}});
   if(shop.day>=5)out.push({id:"spur-window",...WINDOW,w:88,h:128,label:"An das Fenster klopfen",run:knock});
  }
  if(inYard()){
   if(running())out.push({id:"spur-plane",...TARP,w:200,h:112,label:"Plane ansehen",run:()=>scenes.plane()});
   if(shop.day>=5)PLATES.forEach(([x,y],i)=>out.push({id:"spur-plate-"+i,x,y:y+(i===4?50:32),w:i===4?120:92,h:i===4?100:70,label:"Verzierte Steinplatte berühren",run:()=>step(i)}));
  }
  if(tableHere()){const p=TABLE[where()];out.push({id:"spur-table",x:p.x,y:p.y+14,w:250,h:110,label:"Am Tisch Platz nehmen",run:sit})}
  const p=perch();if(p)out.push({id:"spur-crow",x:p.x,y:p.y+8,w:84,h:84,label:"Krähe ansehen",run:crow});
  if(inShop()&&crowHome())out.push({id:"spur-crow-home",x:868,y:908,w:70,h:74,label:"Krähe ansehen",run:crow});
  return out;
 });

 // ---------- Zeichnen ----------
 const poly=(c,pts,fill)=>{c.fillStyle=fill;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const glow=(c,x,y,r,col)=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const paper=(c,x,y,w,h,a,lines=4)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle="#0005";c.fillRect(-w/2+2,-h/2+3,w,h);c.fillStyle="#ead9ae";c.fillRect(-w/2,-h/2,w,h);c.strokeStyle="#6b4a2c";c.lineWidth=1.5;for(let i=0;i<lines;i++){c.beginPath();c.moveTo(-w/2+5,-h/2+8+i*(h-12)/lines);c.lineTo(w/2-(i%2?10:5),-h/2+8+i*(h-12)/lines);c.stroke()}c.restore()};
 function crowDraw(c,x,y,t,pose=""){
  const puff=pose==="wärmt"?1.25:1,hop=pose==="beruhigt"?Math.abs(Math.sin(t/170))*3:0,look=Math.sin(t/1700)>.2?1:-1;
  CaseUI.shadow(c,x,y,17,5);c.save();c.translate(x,y-hop);c.scale(look*1.3,1.3);
  c.strokeStyle="#2b2520";c.lineWidth=2.5;c.beginPath();c.moveTo(-3,0);c.lineTo(-3,-8);c.moveTo(4,0);c.lineTo(4,-8);c.stroke();
  poly(c,[[-10,-14],[-27,-6],[-25,-12],[-12,-22]],"#15171d");c.fillStyle="#1d2029";c.beginPath();c.ellipse(0,-18,14*puff,11*puff,-.35,0,7);c.fill();
  c.fillStyle="#2c3242";c.beginPath();c.ellipse(-3,-18,10*puff,6*puff,-.5,0,7);c.fill();c.fillStyle="#1d2029";c.beginPath();c.arc(11,-31,8,0,7);c.fill();
  poly(c,[[17,-34],[28,-29],[17,-27]],"#4a4d57");c.fillStyle="#f4e7b0";c.beginPath();c.arc(13,-32,2.1,0,7);c.fill();c.fillStyle="#000";c.beginPath();c.arc(13.6,-32,1,0,7);c.fill();c.restore();
  if(pose==="klärt"){c.strokeStyle="#9ad8ff99";c.lineWidth=2;const f=(t%1500)/1500;c.beginPath();c.ellipse(x+14*look,y+4,8+f*18,2+f*6,0,0,7);c.stroke()}
 }
 function tarp(c){
  const {x,y}=TARP;CaseUI.shadow(c,x,y+2,112,16);
  poly(c,[[x-104,y],[x-96,y-52],[x-58,y-74],[x-20,y-66],[x+14,y-88],[x+52,y-70],[x+94,y-58],[x+106,y]],"#6d6a4c");
  poly(c,[[x-104,y],[x-96,y-52],[x-58,y-74],[x-62,y-30],[x-84,y]],"#5a583f");poly(c,[[x+14,y-88],[x+52,y-70],[x+94,y-58],[x+40,y-44]],"#827f5d");
  c.strokeStyle="#4a4833";c.lineWidth=3;for(const [a,b,d,e] of [[-58,-74,-62,-4],[-20,-66,-16,-4],[14,-88,40,-4],[52,-70,76,-4]]){c.beginPath();c.moveTo(x+a,y+b);c.quadraticCurveTo(x+(a+d)/2+6,y-34,x+d,y+e);c.stroke()}
  c.strokeStyle="#c9b07a";c.lineWidth=4;c.beginPath();c.moveTo(x-101,y-20);c.quadraticCurveTo(x,y-34,x+103,y-22);c.stroke();
  for(let i=0;i<5;i++){const a=x-76+i*38,b=y-26-Math.sin((i+.6)/5*Math.PI)*3;c.fillStyle=["#e8d6a0","#d8bd7c","#f0e2b8","#c9a765","#e2c98d"][i];c.beginPath();c.arc(a,b,5+i%2,0,7);c.fill();c.strokeStyle="#6b5330";c.lineWidth=1.5;c.stroke();if(i%2){c.beginPath();c.moveTo(a,b);c.lineTo(a-7,b+11);c.moveTo(a,b);c.lineTo(a+6,b+12);c.stroke()}}
 }
 function table(c,t){
  const {x,y}=TABLE[where()],eve=!!shop.evening,W=118;
  if(eve)seats().forEach((name,i)=>{const px=x+[-82,8,88][i];world.drawSprite({name,x:px,y:y-26,dir:"south",moving:false},"#6d5a3a",false,t);c.save();c.font="bold 15px AlchText,sans-serif";c.textAlign="center";const w=c.measureText(name).width+12;c.fillStyle="#1d140de6";c.fillRect(px-w/2,y-150,w,20);c.fillStyle="#f2dfa6";c.fillText(name,px,y-135);c.restore()});
  CaseUI.shadow(c,x,y+6,W+14,17);
  for(const a of [-W+10,W-20]){c.fillStyle="#4a2d1b";c.fillRect(x+a,y-36,10,40)}
  c.fillStyle="#7a4f2c";c.fillRect(x-W,y-56,W*2,22);
  // Nahlas Tischtuch hängt vorn über die Kante.
  c.fillStyle="#efe6cf";c.fillRect(x-W+14,y-58,W*2-28,20);c.beginPath();c.moveTo(x-W+14,y-38);for(let i=0;i<8;i++){const a=x-W+14+i*(W*2-28)/8,b=(W*2-28)/8;c.quadraticCurveTo(a+b/2,y-20,a+b,y-38)}c.fill();c.strokeStyle="#9c3a2e";c.lineWidth=2;c.beginPath();c.moveTo(x-W+14,y-41);c.lineTo(x+W-14,y-41);c.stroke();
  for(let i=0;i<9;i++){const px=x-88+i*22,tin=i===8;c.fillStyle="#0003";c.beginPath();c.ellipse(px,y-48,9,4,0,0,7);c.fill();c.fillStyle=tin?"#8d98a3":"#fbf6e8";c.beginPath();c.ellipse(px,y-50,9,4,0,0,7);c.fill();c.strokeStyle=tin?"#55606b":"#b9a57c";c.lineWidth=1.2;c.stroke()}
  // Yaras Topf, Dorians Laterne, Noors Glocke
  c.fillStyle="#3b3e44";c.beginPath();c.ellipse(x-46,y-64,17,13,0,0,7);c.fill();c.fillStyle="#24262b";c.fillRect(x-64,y-78,36,5);if(eve){c.fillStyle="#ffffff30";for(let i=0;i<3;i++){const f=(t/2400+i/3)%1;c.beginPath();c.ellipse(x-46+Math.sin(f*5+i)*5,y-82-f*34,5+f*7,3+f*5,0,0,7);c.fill()}}
  c.fillStyle="#6b4a2c";c.fillRect(x+30,y-84,20,26);c.fillStyle=eve?"#ffd98a":"#4b3b28";c.fillRect(x+33,y-80,14,18);c.strokeStyle="#c9a24a";c.lineWidth=2;c.strokeRect(x+30,y-84,20,26);c.beginPath();c.arc(x+40,y-86,7,Math.PI,0);c.stroke();
  c.fillStyle="#c9a24a";c.beginPath();c.moveTo(x+68,y-56);c.quadraticCurveTo(x+72,y-76,x+78,y-76);c.quadraticCurveTo(x+84,y-76,x+88,y-56);c.closePath();c.fill();
  // Brans Bank, ein Platz ist frei
  c.fillStyle="#8a5c34";c.fillRect(x-W+4,y+6,W*2-8,11);c.fillStyle="#5b3a20";c.fillRect(x-W+18,y+17,9,15);c.fillRect(x+W-27,y+17,9,15);
  if(eve){glow(c,x+40,y-70,150+Math.sin(t/300)*4,"#ffcf7a66")}
 }
 Extend.draw("yard",(c,t0)=>{
  const t=still()?0:t0,on=st().plates;
  // Die Platten glimmen erst, wenn man in ihre Nähe kommt.
  if(shop.day>=5)PLATES.forEach(([x,y],i)=>{const near=Math.hypot(world.player.x-x,world.player.y-y)<70,lit=on.done?shop.evening?.45:0:on.on[i]?.85:near?.22:0;if(!lit)return;c.save();c.globalAlpha=lit*(.88+.12*Math.sin(t/500+i));glow(c,x,y,i===4?105:72,"#ffd98a");c.strokeStyle="#ffe9b0";c.lineWidth=3;const a=i===4?70:30,b=i===4?50:23;c.strokeRect(x-a,y-b,a*2,b*2);c.restore()});
  if(running()){
   c.strokeStyle="#1c1710aa";c.lineWidth=6;c.lineCap="round";for(const d of [0,22]){c.beginPath();c.moveTo(752+d,958);c.quadraticCurveTo(742+d,842+d,GROOVE.x-60+d,GROOVE.y-6+d);c.stroke()}c.strokeStyle="#8a8f5a66";c.lineWidth=2;for(const d of [4,26]){c.beginPath();c.moveTo(752+d,958);c.quadraticCurveTo(742+d,842+d,GROOVE.x-58+d,GROOVE.y-6+d);c.stroke()}
   if(Case.open(shop,"rillen"))CaseUI.glint(c,GROOVE.x+24,GROOVE.y-14,t);tarp(c);if(Case.open(shop,"plane"))CaseUI.glint(c,TARP.x+80,TARP.y-82,t);
  }
  if(where()==="yard")table(c,t);const p=perch();if(p)crowDraw(c,p.x,p.y,t,CROW[st().crow.step]);
 });
 Extend.draw("village",(c,t0)=>{
  const t=still()?0:t0;
  if(st().knock.done){glow(c,WINDOW.x,262,64,"#7fc4ff88");c.strokeStyle="#aeb8c2";c.lineWidth=3;c.beginPath();c.moveTo(WINDOW.x+4,300);c.lineTo(WINDOW.x+24,297);c.stroke();c.fillStyle="#aeb8c2";c.beginPath();c.ellipse(WINDOW.x+1,300,6,3.5,0,0,7);c.fill()}
  if(running()){
   paper(c,652,288,44,58,-.06,6);for(let i=0;i<5;i++){c.fillStyle=["#9c3a2e","#c9a24a","#55606b","#4f7a4a","#7a4f2c"][i];c.beginPath();c.arc(635+i*9,262+(i%2)*3,2.6,0,7);c.fill()}if(Case.open(shop,"liste"))CaseUI.glint(c,676,258,t);
   for(const x of [890,914])for(let i=0;i<4;i++){c.fillStyle=i%2?"#d8a93c":"#f0cf7e";c.beginPath();c.ellipse(x,300-i*4,8,3.5,0,0,7);c.fill();c.strokeStyle="#7a5418";c.lineWidth=1;c.stroke()}paper(c,936,292,20,17,.1,2);if(Case.open(shop,"sims"))CaseUI.glint(c,930,272,t);
   if(shop.evening)glow(c,1440,430,170,"#ffd98a55");
  }
  if(where()==="square")table(c,t);const p=perch();if(p)crowDraw(c,p.x,p.y,t,CROW[st().crow.step]);
 });
 Extend.draw("forest",(c,t0,area)=>{
  const t=still()?0:t0;if(!forest())return;
  if(area==="clearing"&&Case.open(shop,"rest")&&running()){const x=1120,y=650;CaseUI.shadow(c,x,y,16,5);c.strokeStyle="#4b3420";c.lineWidth=6;c.lineCap="round";c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-5,y-50,x+4,y-98);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(x,y-62);c.lineTo(x+26,y-82);c.stroke();paper(c,x+28,y-60+Math.sin(t/700)*1.5,36,42,Math.sin(t/900)*.07,5);CaseUI.glint(c,x+50,y-84,t)}
  const p=perch();if(p)crowDraw(c,p.x,p.y,t,CROW[st().crow.step]);
 });
 Extend.draw("shopFloor",(c,t0)=>{
  const t=still()?0:t0;
  if(where()){const x=505,y=432;CaseUI.shadow(c,x,y,22,6);c.strokeStyle="#4a2d1b";c.lineWidth=5;for(const a of [-13,0,13]){c.beginPath();c.moveTo(x+a*.6,y-28);c.lineTo(x+a,y);c.stroke()}c.fillStyle="#6b4324";c.beginPath();c.ellipse(x,y-28,21,8,0,0,7);c.fill();c.fillStyle="#9a6a3c";c.beginPath();c.ellipse(x,y-32,21,8,0,0,7);c.fill()}
  if(crowHome())crowDraw(c,868,893,t);
 });
 Extend.save("spur",fresh,normalize);
 Extend.test("Spurensuche: Fünf Dinge fehlen",()=>CaseUI.test("dinge"));
 return {KNOCKS,CROW,LINKS,PERCH,fresh,normalize,turn,knock,listen,step,crow,feed,offers,perch,sit,scenes,witnesses,line:i=>LINES[i%LINES.length]()};
})();
