"use strict";
// Zweiter Missionstag „Zwei Lichter“: Gespräche, Treffpunkte, Hilfe, Folgen. Regeln stehen in mission-faehre.js.
const FaehreUI=(()=>{
 const st=()=>Faehre.state(shop),step=()=>Faehre.step(shop);
 const inShop=()=>!!world&&!world.inCourtyard&&!world.childScene(),atLake=()=>!!world?.inForest&&world.forestArea==="lake";
 // Sven kommt erst, wenn niemand sonst mit einer Geschichte vor der Tür steht.
 const waiting=()=>!TRAINING_MODE&&!guidedPractice()&&storyEnabled()&&!shop.evening&&Faehre.mayOffer(shop)&&!CaseUI.offered()&&!Find.rain();
 const DOOR={x:768,y:978},SPOT={x:300,y:690},HOME={x:1010,y:752},LEIF={x:1106,y:770};
 let sven=null,leif=null,arrived=false,spoke=false;

 // ---------- Gespräche ----------
 function meet(){
  if(!waiting())return false;spoke=true;
  NightScene.show("Sven und das andere Ufer",[
   ["","Ein breiter Mann steht neben der Tür. Über seiner Schulter liegt ein Ruder. Unter ihm wird der Boden nass."],
   ["Sven","Ich bin der Fährmann vom Stillen See. Du kennst mich nicht. Seit es die Brücke gibt, kennt mich keiner mehr."],
   ["Sven","Drüben winkt jemand mit einem Licht. Die dritte Nacht schon."],
   ["Sven","Dreimal bin ich losgerudert. Dreimal bin ich angekommen."],["Sven","An meinem eigenen Steg."],
   ["Du","Vielleicht bist du im Kreis gefahren."],
   ["Sven","Ich fahre seit vierzig Jahren geradeaus. Der See fährt im Kreis."],
   ["Sven","Früher waren wir zu zweit. Einer am Ruder, einer an den Lichtern. Allein geht das nicht."],
   {line:["Sven","Kommst du mit?"],ask:[{say:"Ich komme mit.",id:"go",reply:[["Sven","Gut. Zieh Schuhe an, die du nicht magst."],["Sven","Der Pfad beginnt auf der Waldlichtung, links. Ich gehe vor."]]},{say:"Ich brauche noch einen Moment.",id:"wait",reply:[["Sven","Dann stehe ich hier. Ich tropfe nur ein bisschen."]]}]}
  ],"","faehre-meet",{answer:id=>{if(id==="go"&&Faehre.start(shop)){log("Sven braucht jemanden für das Ruder. Du gehst mit zum Stillen See.");save()}},done:()=>{if(Faehre.active(shop)){toast("Die Zeit im Laden steht still, bis du vom See zurück bist.");refresh()}}});return true;
 }
 function arrive(){
  st().seen=true;save();NightScene.show("Der Stille See",[
   ["","Ein See, so glatt, dass jeder Stern zweimal da ist. Über dem Wald war eben noch Tag."],
   ["Sven","Hier ist es immer kurz nach Abend. Man gewöhnt sich daran."],["Sven","Ich nicht."],
   ["Sven","Auf dem Fass liegt mein Fahrtenbuch. Lies du es. Ich kann es auswendig, und genau das ist das Problem."]
  ],"","faehre-see",{done:refresh});
 }
 const SCENES={
  book:()=>NightScene.show("Svens Fahrtenbuch",[
   ["Das Fahrtenbuch","„Ein Ruderer sitzt mit dem Rücken zum Ziel. Er sieht nur, wo er herkommt.“"],
   ["Das Fahrtenbuch","„Darum zwei Lichter am Ufer: eins am Wasser, eins am Hang. Stehen sie übereinander, stimmt der Weg.“"],
   ["Das Fahrtenbuch","„Erste Linie: Reiherstein. Zweite Linie: Weideninsel. Dritte Linie:“"],
   ["","Die letzte Seite fehlt. Sie wurde herausgetrennt, sehr ordentlich, mit einem Lineal."],
   ["Sven","Das war Leif. Mein Bruder. Er hat früher die Lichter gemacht."],
   ["Du","Und jetzt hast du nur noch eins."],
   ["Sven","Seit neunzehn Jahren. Das zweite finde ich nicht. Dabei sehe ich es jeden Abend."]
  ],"","faehre-buch",{done:()=>{if(Faehre.read(shop))found("Fund: Svens Fahrtenbuch")}}),
  hook:()=>NightScene.show("Der leere Pfahl",[
   ["","Am Haken hängt nichts."],["","Im Wasser darunter hängt eine Lampe. Sie brennt."],["Du","…"],
   ["","Du greifst hinein. Das Wasser ist kalt. Der Henkel ist warm."],
   ["Sven","Ach."],["Sven","Ich habe neunzehn Jahre lang oben gesucht."],
   ["Sven","Zuerst zum Reiherstein. Häng ein Licht ans Wasser und eins an den Hang. Die Linie zeigt dir, wohin sie will."]
  ],"","faehre-lampe",{done:()=>{if(Faehre.search(shop,"hook")){window.alchemistPlayEffect?.("solve");found("Fund: die zweite Lampe")}}}),
  fahrt1:()=>NightScene.show("Der Reiherstein",[
   ["","Der Reiher sieht dich an und geht einen Schritt zur Seite. Höflich."],
   ["","In einer Ritze klemmt eine Blechdose. Darin liegt ein Zettel. Er ist trocken geblieben."],
   ["Der Zettel","„Sven. Du hast gesagt: am Abend. Es ist Abend. L.“"],
   ["Du","Kein Datum. Aber die Dose hat schon aufgehört zu rosten."],
   ["","Du ruderst zurück. Mit dem Gesicht zum Ufer ist es leicht."],
   ["Sven","Ein Zettel? Ja. Ich wollte ihn holen, noch am selben Abend. Aber da war Nebel."],["Sven","Viel Nebel."],
   ["Sven","Als Nächstes die Weideninsel. Die Linie verblasst unterwegs. Den Rest musst du dir denken."]
  ],"","faehre-stein",{done:refresh}),
  fahrt2:()=>NightScene.show("Die Weideninsel",[
   ["","Eine Weide, mitten im See. In ihren Zweigen hängen kleine Fische aus Holz. Sie schwimmen im Wind."],
   ["Du","Neunzehn."],["","Jeder trägt eine Jahreszahl und ein paar Worte. Der neueste ist noch hell."],
   ["Der neueste Fisch","„Heute winke ich zum letzten Mal. Danach gehört die Lampe der Ziege. L.“"],
   ["Der älteste Fisch","„Kein Nebel heute. Ich habe deinen Steg gesehen. Du standest da. L.“"],
   ["Du","Kein Nebel."],["","Du steckst den ältesten Fisch ein. Er wiegt fast nichts."],
   ["","Am Ufer putzt Sven eine Lampe, die schon sauber ist. Er hat eine Frage, und er traut sich nicht."]
  ],"","faehre-weide",{done:refresh}),
  fish:()=>{
   const colour=["Sven","Drüben liegt Nebel. Da sieht ein Licht aus wie das andere. Hast du etwas, das Flammen färbt?"],pinch=["","Eine Prise in jede Lampe. Dein Vorrat merkt es nicht."];
   NightScene.show("Der älteste Fisch",[
    ["Sven","Und? Was hängt da draußen?"],["","Der Holzfisch liegt in deiner Tasche. „Du standest da“, steht darauf."],
    ...(st().show===null?[{line:["Sven","Sag schon."],ask:[
     {say:"Ihm den Fisch geben",id:"show",reply:[["","Er liest. Dann liest er es noch einmal, obwohl es kurz ist."],["Sven","Ja. Ich stand da."],["Sven","Wir hatten gestritten. Er wollte an der Brücke mitbauen. Ich dachte, er soll eine Nacht warten."],["Sven","Und für die zweite Nacht habe ich mich dann schon geschämt."],["Sven","Ich komme mit ins Boot. Dann hütet niemand die Lichter. Sie werden kleiner brennen."]]},
     {say:"Den Fisch für dich behalten",id:"keep",reply:[["Du","Fische. Aus Holz."],["Sven","Das klingt nach ihm."],["","Er fragt nicht weiter. Er sieht nur auf deine Tasche."],["Sven","Ich bleibe hier und halte die Lichter hell. Eins oben, eins unten. Fahr du."]]}]}]:[]),
    {line:colour,ask:[{say:"Mondmoos. Das brennt grün.",id:"t-moss",reply:[pinch,["Sven","Grün. Wie ein Frosch mit Verantwortung."]]},{say:"Sternensalz. Das brennt weiß.",id:"t-salt",reply:[pinch,["Sven","Weiß. Wie Schnee, der etwas will."]]},{say:"Glutstein. Das brennt rot.",id:"t-ember",reply:[pinch,["Sven","Rot. Das sieht man. Das sieht sogar Leif."]]}]},
    ["Sven","Die dritte Linie steht in keinem Buch mehr. Schau hinüber. Irgendwo winkt es."]
   ],"","faehre-fisch",{answer:id=>{if(id==="show"||id==="keep")Faehre.tell(shop,id==="show"?1:0);else if(id?.startsWith("t-"))Faehre.colour(shop,id.slice(2));save()},done:()=>{if(Faehre.decided(shop)){log(st().show===1?"Du hast Sven den ältesten Fisch gegeben.":"Du hast den ältesten Fisch behalten.");refresh()}}});
  },
  fahrt3:()=>{
   const both=st().show===1;
   NightScene.show("Das andere Ufer",[
    ["","Ein Steg. Am Ende steht ein Mann und hält eine Lampe hoch, als wäre sie schwer."],
    ...(both?[["Leif","Es ist Abend."],["Sven","Ja."],["Leif","Seit neunzehn Jahren."],["Sven","Es war kein Nebel."],["Leif","Ich weiß. Ich habe es auf einen Fisch geschrieben."],["","Danach sagen beide lange nichts. Es klingt wie ein Gespräch."]]
     :[["Leif","Du bist nicht Sven."],["Du","Er hütet die Lichter."],["Leif","Das war immer meine Arbeit. Macht er es gut?"],["Du","Ich bin angekommen."],["Leif","Hat er den Fisch gelesen?"],["Du","Noch nicht."],["Leif","Dann gib ihn ihm. Nicht heute. Aber gib ihn ihm."]]),
    ["Du","Drei Nächte lang hast du gewinkt."],["Leif","Nur heute. Gestern und vorgestern habe ich geschlafen."],
    ["","Ihr seht auf das Wasser. Es sieht zurück."],
    ["Leif","Ich habe hier einen Garten. Und eine Ziege, die mich für ihren Angestellten hält."],
    {line:["Leif","Neunzehn Jahre habe ich gewartet und nie überlegt, was danach kommt. Was würdest du tun?"],ask:[
     {say:"Komm mit hinüber.",id:"holen",reply:[["Leif","Heute?"],["Du","Es ist Abend."],["","Er bläst seine Lampe aus. Die Ziege steigt zuerst ein."],["","Auf dem Rückweg liegt das Boot tiefer, als es müsste. Niemand zählt nach."]]},
     {say:"Bleib. Aber lass das Licht an.",id:"bleiben",reply:[["Leif","Jeden Abend?"],["Du","Und Sven macht seins an. Dann fährt die Fähre wieder."],["Leif","Zwei Ufer, zwei Lichter. Das hätte uns vor neunzehn Jahren einfallen können."],["","Er gibt dir einen Korb Äpfel mit. Das Boot liegt danach tiefer, als Äpfel wiegen."]]}]}
   ],"","faehre-leif",{answer:id=>{if(Faehre.choose(shop,id)){log(id==="holen"?"Leif ist mit zurückgekommen.":"Leif bleibt drüben. Sein Licht bleibt an.");save()}},done:refresh});
  },
  home:()=>{
   const m=st(),both=m.show===1,holen=m.end==="holen";
   NightScene.show("Zwei Lichter",[
    ...(holen&&both?[["","Alle steigen aus. Das Boot schaukelt noch einmal, als käme noch jemand."],["Sven","Du schuldest mir eine Buchseite."],["Leif","Sie ist in der Jacke. Ich habe sie glatt gehalten."]]
     :holen?[["","Sven steht zwischen seinen Lichtern. Er hat keins losgelassen, auch als der Henkel heiß wurde."],["Sven","Du bist spät."],["Leif","Du auch."],["","Der Fisch bleibt in deiner Tasche. Nicht heute, hat Leif gesagt."]]
     :both?[["Sven","Es brennt noch. Drüben."],["Du","Ab jetzt jeden Abend."],["Sven","Dann brauche ich einen Fahrplan."],["Sven","Und eine Mütze. Ein Fährmann mit Fahrplan braucht eine Mütze."]]
     :[["Sven","War er da?"],["Du","Er lässt sein Licht an. Jeden Abend."],["","Sven dreht sich weg und putzt eine Lampe, die schon sauber ist."],["","Der Fisch bleibt in deiner Tasche. Nicht heute, hat Leif gesagt."]]),
    ["Sven","Nimm die Lampe aus dem Wasser mit. Dich hat sie am ersten Abend gefunden. Mich neunzehn Jahre nicht."]
   ],"Über dem Wald ist es wieder Tag. Deine Schuhe sind nass geworden. Beide.","faehre-heim",{done:()=>{const w=Faehre.finish(shop);if(!w)return;s.gold+=w.gold;amountLedger("income",w.gold);s.rp+=w.rp;s.xp+=w.xp;shop.rep+=w.rep;change("Der See ist still · "+rewardText(w),null,null,true);window.alchemistPlayCelebration?.();refresh()}});
  }
 };
 function found(text){change(text);refresh()}
 // Das Wiedersehen: Wer den Fisch behalten hat, muss ihn jetzt hergeben.
 function visit(){
  if(!Faehre.visiting(shop))return false;const m=st(),holen=m.end==="holen",list=[],give=(i,n)=>{const q=isPlant(i)?Math.min(n,plantRoom(i)):n;if(q){s.materials[i]=(s.materials[i]||0)+q;list.push(M[i].icon+" "+q+" × "+M[i].name)}};
  NightScene.show("Trockene Schuhe",[
   ["",holen?"Sven und Leif stehen im Laden. Beide wollten zuerst durch die Tür.":"Sven steht im Laden. Er trägt eine Mütze. Sie ist neu, und er weiß es."],
   ...(m.show===1?[["Sven","Hier. Der zwanzigste Fisch. Leif hat geschnitzt, ich habe gesagt, wo der Kopf hingehört."],["Der zwanzigste Fisch","„Für den Dritten im Boot.“"],["Du","Wir waren zu zweit im Boot."],["Sven","Auf der Hinfahrt, ja."]]
    :[["Sven","Leif sagt, du hast etwas für mich."],["","Du gibst ihm den ältesten Fisch. Er liest ihn im Stehen."],["Sven","Drei Tage hast du das gewusst."],["Sven","Ich hätte es gern von dir gehört. Aber die Lichter waren hell, weil ich bei ihnen stand. Das stimmt auch."],["Sven","Häng ihn auf. Dort, wo du ihn siehst."]]),
   ...(holen?[["Leif","Er sortiert die Lampen nach Größe. Ich sortiere sie nachts nach Alter."],["Sven","Die Ziege hat das Fahrtenbuch gefressen. Nur die dritte Linie hat sie übrig gelassen."]]
    :[["Sven","Die Fähre fährt wieder. Gestern hatte ich zwei Fahrgäste. Einer davon war die Ziege."],["Sven","Leif legt dir ab und zu etwas an den Steg. Hol es, wann du magst."]])
  ],"","faehre-besuch",{done:()=>{if(!Faehre.visited(shop))return;give(0,4);give(1,4);if(holen)give(10,3);change("Von Sven: "+list.join(" · "),null,null,true);refresh()}});return true;
 }
 function parcel(){
  if(!Faehre.unpack(shop))return false;const n=Math.floor(shop.day/Faehre.PARCEL_EVERY),i=[10,1,9,8][n%4],list=[];s.materials[i]=(s.materials[i]||0)+4;list.push(M[i].icon+" 4 × "+M[i].name);const gold=35;s.gold+=gold;amountLedger("income",gold);list.push("◈ "+gold+" Gold");
  Talk.say("Ein Päckchen von Leif","",["Auf dem Papier steht: „Die Ziege hat unterschrieben.“ Der Rand fehlt.","Auf dem Papier steht: „Zwei Lichter, kein Nebel. L.“","Auf dem Papier steht: „Gestern saß ein Reiher im Boot. Er hat nicht bezahlt.“"][n%3],{list,actions:[{id:"close",label:"Danke, Leif"}]});refresh();return true;
 }
 // Was Sven und Leif am Ufer sagen.
 function chat(who){
  const m=st(),k=step();if(who==="Sven"&&k==="holz")return SCENES.fish();if(who==="Sven"&&k==="heim")return SCENES.home();
  const n=(shop.day+(chat.n=(chat.n||0)+1))%3;
  const text=k?{buch:"Das Buch liegt auf dem Fass. Es beißt nicht. Es ist nur ehrlich.",lampe:"Das zweite Licht? Ich sehe es jeden Abend. Aber wenn ich hingehe, hängt da nichts.",linie1:"Steht das Licht am Hang weiter rechts, zeigt die Linie weiter nach links. Der See hat das nicht erfunden. Er findet es nur gut.",fahrt1:"Das Boot liegt bereit. Ich hüte die Lichter.",linie2:"Die Weideninsel. Leif und ich haben den Baum gepflanzt. Er sagt, er war es.",fahrt2:"Das Boot liegt bereit. Ich hüte die Lichter.",linie3:"Siehst du es winken? Ich schaue lieber nicht zu lange hin.",fahrt3:m.show===1?"Steig ein. Ich sitze hinten und sage nichts.":"Steig ein. Ich lasse die Lichter nicht ausgehen.",drueben:"Er wartet. Das kann er gut."}[k]
   :who==="Leif"?["Der Steg ist schief. Sven sagt, das war das Wasser.","Ich habe neunzehn Jahre dieselbe Ziege. Oder es ist die dritte. Sie sagt es mir nicht.","Hier ist weniger Abend als drüben."][n]:m.end==="holen"?["Er schnarcht. Neunzehn Jahre hatte ich das vergessen.","Die Fähre hat Feierabend. Ich auch. Wir üben noch.","Manchmal winkt es drüben immer noch. Wir winken zurück. Was soll man sonst tun."][n]:["Der Fahrplan hängt am Steg. Er hat eine Zeile.","Zwei Fahrgäste heute. Gewogen haben sie wie drei.","Sein Licht ist an. Mehr wollte ich nicht wissen."][n];
  Talk.say(who,Characters.src(who),text,{ms:6500});return true;
 }
 function boat(){
  const k=step();if(Faehre.rowing(shop))return sail();if(k==="drueben")return SCENES.fahrt3();
  if(!Faehre.lining(shop)){toast(k?"Erst die Lichter, dann das Boot.":st().end==="holen"?"Das Boot liegt umgedreht im Gras. Es sieht zufrieden aus.":"Die nächste Fahrt geht, wenn jemand winkt.");return true}
  const r=Faehre.launch(shop);if(!r){toast("Es fehlt noch ein Licht. Eins gehört ans Wasser, eins an den Hang.");return true}
  if(r==="wrong"){window.alchemistPlayEffect?.("wrong");const m=st(),hit=Object.entries(Faehre.LINES).find(([l,[f,b]])=>l!==step()&&f===m.front&&b===m.back&&l<step());toast(hit?"Diese Linie kennst du schon. Dort wart ihr gerade.":["Die Linie läuft ins Leere. Sven schüttelt den Kopf. Langsam, wie ein Boot.","Schieb das Licht am Hang nach rechts, dann wandert die Linie nach links.","Nur ein Licht umhängen, dann noch einmal schauen."][Math.min(2,m.wrong-1)]);save();return true}
  save();return sail();
 }
 const sail=()=>FaehreRudern.start(trip=>{refresh();SCENES[trip]?.()});
 function hang(line,i){if(!Faehre.hang(shop,line,i))return;window.alchemistPlayEffect?.("click");save();refresh()}
 const LOOK={reeds:"Schilf, eine Feder, ein alter Korken. Kein Licht.",bucket:"Ein Eimer voll Regen. Darin schwimmt ein Stern. Nur der eine."};
 function look(k){const r=Faehre.search(shop,k);if(!r)return;toast(LOOK[k]);save()}

 // ---------- Welt ----------
 const person=(name,p,dir)=>({...p,dir,moving:false,name,guest:true,path:[],color:name==="Sven"?"#7a4a2c":"#8a7448"});
 function shopActors(dt){
  const out=[],come=waiting()||Faehre.visiting(shop)&&!shop.evening,two=come&&Faehre.done(shop)&&st().end==="holen";
  if(come){if(!sven)sven=person("Sven",DOOR,"north");world.walkNpc(sven,SPOT,dt);arrived=dist(sven,SPOT)<9;if(arrived)sven.dir="east";out.push(sven)}
  else if(sven){arrived=false;if(sceneOpen())out.push(sven);else{world.walkNpc(sven,DOOR,dt);if(dist(sven,DOOR)<9)sven=null;else out.push(sven)}}
  const beside={x:SPOT.x-88,y:SPOT.y+34};
  if(two){if(!leif)leif=person("Leif",DOOR,"north");world.walkNpc(leif,beside,dt);if(dist(leif,beside)<9)leif.dir="east";out.push(leif)}
  else if(leif){if(sceneOpen())out.push(leif);else{world.walkNpc(leif,DOOR,dt);if(dist(leif,DOOR)<9)leif=null;else out.push(leif)}}
  return out;
 }
 const figures={Sven:null,Leif:null};
 function lakeActors(){
  if(!atLake())return [];const out=FaehreBild.actors(),both=Faehre.done(shop)&&st().end==="holen";
  out.push(Object.assign(figures.Sven??=person("Sven",HOME,"west"),HOME));if(both)out.push(Object.assign(figures.Leif??=person("Leif",LEIF,"west"),LEIF));return out;
 }
 function spots(){
  const out=[],k=step(),add=(id,x,y,w,h,label,run)=>out.push({id:"faehre-"+id,x,y,w,h,label,run});
  if(inShop()){if(sven&&arrived&&(waiting()||Faehre.visiting(shop)))add("sven",sven.x,sven.y,90,124,"Sven ansprechen",waiting()?meet:visit);return out}
  if(!atLake())return out;
  add("sven",HOME.x,HOME.y+4,86,122,"Sven ansprechen",()=>chat("Sven"));
  if(Faehre.done(shop)){if(st().end==="holen")add("leif",LEIF.x,LEIF.y+4,80,122,"Leif ansprechen",()=>chat("Leif"));if(Faehre.parcel(shop))add("parcel",1206,702,90,70,"Päckchen von Leif öffnen",parcel);add("boat",FaehreBild.BOAT[0],FaehreBild.BOAT[1]+18,200,72,"Boot ansehen",boat);return out}
  if(k==="buch")add("book",1268,756,90,108,"Fahrtenbuch lesen",SCENES.book);
  if(k==="lampe"){add("hook",FaehreBild.HOOK[0]+12,FaehreBild.HOOK[1]+92,110,200,"Leeren Pfahl ansehen",SCENES.hook);if(!st().looked.includes("reeds"))add("reeds",925,700,96,90,"Schilf durchsuchen",()=>look("reeds"));if(!st().looked.includes("bucket"))add("bucket",985,842,64,54,"In den Eimer sehen",()=>look("bucket"))}
  if(Faehre.lining(shop)){const m=st(),names=["einer Kerbe","zwei Kerben","drei Kerben"];for(const i of [0,1,2]){add("front"+i,Faehre.FRONT[i]+8,Faehre.FRONT_Y+14,92,112,(m.front===i?"Licht abnehmen: ":"Licht aufhängen: ")+"Pfahl am Wasser mit "+names[i],()=>hang("front",i));add("back"+i,Faehre.BACK[i]+8,Faehre.BACK_Y+14,92,138,(m.back===i?"Licht abnehmen: ":"Licht aufhängen: ")+"Pfahl am Hang mit "+names[i],()=>hang("back",i))}}
  if(Faehre.lining(shop)||Faehre.rowing(shop)||k==="drueben")add("boat",FaehreBild.BOAT[0],FaehreBild.BOAT[1]+18,200,72,Faehre.lining(shop)?"Mit dem Boot ablegen":"Ins Boot steigen",boat);
  return out;
 }
 const GOALS={buch:"Lies Svens Fahrtenbuch",lampe:"Finde das zweite Licht",linie1:"Lege die Linie zum Reiherstein",fahrt1:"Rudere zum Reiherstein",linie2:"Lege die Linie zur Weideninsel",fahrt2:"Rudere zur Weideninsel",holz:"Sprich mit Sven",linie3:"Lege die Linie zum anderen Ufer",fahrt3:"Rudere zum anderen Ufer",drueben:"Sprich mit dem Mann am anderen Steg",heim:"Sprich mit Sven"};
 // Der Wegweiser nennt das Ziel, nie die Lösung.
 const goal=()=>({icon:"≈",title:GOALS[step()]||"Hilf Sven",detail:"Der Laden wartet, bis du vom See zurück bist.",action:"faehre:chip",button:"Hingehen",needs:[]});
 const HELP={
  buch:["Sven hat von einem Buch gesprochen.","Es liegt dort, wo man am Ufer etwas abstellt.","Das Fahrtenbuch liegt auf dem Fass, rechts am Ufer."],
  lampe:["Sven sieht das Licht jeden Abend. Er hat nur immer an derselben Stelle gesucht.","Nicht alles, was im Wasser zu sehen ist, gibt es auch darüber.","Links steht ein Pfahl im Wasser. Sieh dir sein Spiegelbild an."],
  linie1:["Ein Licht ans Wasser, eins an den Hang. Die Linie läuft vom Hang über das Wasser hinaus.","Der Reiherstein ist der graue Fels in der Mitte. Schiebe die Linie, bis sie ihn trifft.","Am Wasser stimmt der Pfahl mit zwei Kerben. Jetzt fehlt nur der am Hang."],
  linie2:["Die Linie verblasst. Denk sie dir geradeaus weiter.","Die Weideninsel liegt rechts. Ein Licht weit rechts am Wasser hilft.","Am Wasser stimmt der Pfahl mit drei Kerben. Jetzt fehlt nur der am Hang."],
  linie3:["Der Nebel verdeckt das andere Ufer. Bleib stehen und schau hinüber.","Es winkt immer an derselben Stelle, links von der Weide. Dreimal kurz, dann Pause.","Am Wasser stimmt der Pfahl mit einer Kerbe. Jetzt fehlt nur der am Hang."]};
 function helpText(){
  const m=st(),k=step(),list=HELP[k];if(!atLake())return "Der Pfad zum See beginnt links auf der Waldlichtung.";
  if(!list)return k==="holz"||k==="heim"?"Sven steht neben dem Boot.":"Das Boot liegt am Steg bereit.";const n=m.help;m.help=Math.min(3,n+1);save();return list[Math.min(2,n)];
 }
 function chip(){
  if(waiting()||Faehre.visiting(shop)){if(inShop())MissionUI.touch("faehre-sven");else world.goto("counter");return}
  if(!Faehre.active(shop))return;if(atLake())toast(helpText());else world.goto("forestToLake");
 }
 function chipText(){
  if(inShop()&&arrived&&waiting())return "Sven braucht dich";if(inShop()&&arrived&&Faehre.visiting(shop))return st().end==="holen"?"Sven und Leif sind da":"Sven ist da";
  if(!Faehre.active(shop))return "";return atLake()?GOALS[step()]:"Zum Stillen See";
 }
 function watch(){
  if(TRAINING_MODE||!world||typeof document.createElement!=="function"||!document.body?.appendChild)return;
  const open=!sceneOpen()&&!drawer;
  if(waiting()&&arrived&&!spoke&&open&&inShop()&&!Talk.current){spoke=true;Talk.say("Sven",Characters.src("Sven"),"Ist hier jemand, der zwei Dinge gleichzeitig ansehen kann?",{actions:[{id:"faehre-meet",label:"Worum geht es?"}]})}
  if(Faehre.active(shop)&&atLake()&&!st().seen&&open)arrive();
  let n=$("faehreChip");if(!n){n=document.createElement("button");n.id="faehreChip";n.type="button";n.className="btn gift-chip mission-chip";n.dataset.talk="faehre-chip";document.body.appendChild(n)}
  const text=chipText(),busy=$("missionChip")?.hidden===false;n.hidden=!text||!open||!!Talk.current||busy;if(text&&n.textContent!==text)n.textContent=text;
 }
 function refresh(){if(world){world.renderStations();refreshStory()}updateHUD();save()}

 // ---------- Übersicht ----------
 const speaks=()=>Faehre.active(shop)||waiting();
 function card(){
  if(!Faehre.active(shop))return '<article class="story-card"><span class="eyebrow">JEMAND BRAUCHT DICH</span><h3>Sven, der Fährmann</h3><p>Er steht im Laden und tropft. Es geht um ein Licht, das nicht ausgeht.</p></article>';
  const m=st(),i=Faehre.STEPS.indexOf(m.step);
  return '<article class="story-card"><span class="eyebrow">AM STILLEN SEE</span><h3>Zwei Lichter</h3><p>'+GOALS[m.step]+'.</p>'+(i>0?'<p class="story-clue">Eins am Wasser, eins am Hang. Stehen sie übereinander, stimmt der Weg.</p>':"")+(i>3?'<p class="story-clue">Leifs Zettel: „Du hast gesagt: am Abend. Es ist Abend.“</p>':"")+(i>5?'<p class="story-clue">Der älteste Fisch: „Kein Nebel heute. Du standest da.“</p>':"")
   +(atLake()?'<button type="button" class="btn block secondary" data-talk="faehre-help">'+["Ich brauche eine Andeutung","Etwas genauer","Zeig es mir","Noch einmal"][m.help]+'</button>':uiButton("faehre:chip","Zum Stillen See",false,"block"))+'<p class="caption">Keine Frist. Die Zeit im Laden steht still.</p></article>';
 }
 const history=()=>{if(!Faehre.done(shop))return "";const m=st();return row("≈","Zwei Lichter","Tag "+m.doneDay+" · "+(m.end==="holen"?"Leif ist nach neunzehn Jahren mit zurückgekommen.":"Leif ist geblieben, aber die Fähre fährt wieder.")+" "+(m.show===1?"Sven hat die Wahrheit vor der Fahrt gelesen.":"Sven hat die Wahrheit erst Tage später gelesen."))};
 function act(id){if(id==="meet"){Talk.close();MissionUI.touch("faehre-sven")}else if(id==="chip")chip();else if(id==="help")toast(helpText())}
 // Testmodus: Voraussetzungen herstellen und Sven hereinschicken.
 function test(){
  if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;for(const q of ["lantern"])if(!shop.story.done.includes(q))shop.story.done.push(q);shop.story.active=null;shop.night.active=null;if(shop.devices.brew?.kind==="quest")shop.devices.brew=null;if(!s.campaign.seeds.includes(2))s.campaign.seeds.push(2);
  shop.day=Math.max(Faehre.DAY,shop.day);shop.evening=false;if(!Mission.done(shop))shop.mission=Object.assign(Mission.fresh(),{stage:"done",flower:"blossom",choice:0,visits:1});Object.assign(shop.mission,{doneDay:shop.day-Faehre.AFTER,nextVisit:shop.day+9});
  const c=Case.state(shop);c.open="";c.visit=null;for(const k of Object.keys(CASES))c.done[k]??=0;
  shop.faehre=Faehre.fresh();sven=leif=null;arrived=spoke=false;closeDrawer();if(world.childScene()||world.inCourtyard)world.goto("return");updateHUD();save();return true;
 }
 return {waiting,meet,visit,parcel,chat,boat,sail,hang,look,SCENES,shopActors,lakeActors,spots,goal,helpText,chip,chipText,watch,speaks,card,history,act,test,get sven(){return sven},get arrived(){return arrived}};
})();
Extend.people("shop",dt=>FaehreUI.shopActors(dt));
Extend.people("forest",()=>FaehreUI.lakeActors());
Extend.draw("forestGround",(c,t,area)=>{if(area==="lake")FaehreBild.ground(c,t)});
Extend.draw("forest",(c,t,area)=>{if(area==="lake")FaehreBild.air(c,t,world.player)});
Extend.draw("shopFloor",(c,t)=>FaehreBild.keepsake(c,t));
Extend.spots(()=>FaehreUI.spots());
Extend.goal(()=>FaehreUI.waiting()?{icon:"≈",title:"Sven braucht dich",detail:"Er wartet im Laden. Es geht um ein Licht am anderen Ufer.",action:"faehre:chip",button:"Hingehen",first:true}:Faehre.parcel(shop)?{icon:"≈",title:"Ein Päckchen am Stillen See",detail:"Leif hat etwas an den Steg gelegt.",action:"go:forestToLake",button:"Hingehen"}:null);
Extend.talk("faehre-",id=>FaehreUI.act(id));
Extend.action("faehre",id=>{closeDrawer();FaehreUI.act(id)});
Extend.on("tick",()=>FaehreUI.watch());
Extend.test("Missionstag am Stillen See starten",()=>FaehreUI.test());
