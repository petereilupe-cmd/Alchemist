"use strict";
// Zweiter Handlungsbogen nach den drei Waldgeschichten: "Die lange Nacht".
// Eigene Figuren und Handlung. Entscheidungen werden in shop.night gespeichert.
const Night=(()=>{
 const items={bell:{name:"Die Glocke",icon:"♢"},lamp:{name:"Die Laterne",icon:"☼"},chalk:{name:"Die Kreide",icon:"✎"},mirror:{name:"Der Spiegel",icon:"◇"},key:{name:"Der Schlüssel",icon:"⚿"}};
 const answer=["bell","lamp","chalk","mirror","key"];
 const M_="Mira",Y="Du",V="???";
 const chapters=[
  {id:"loop",title:"Kein Weg zurück",person:"Mira",
   letter:"Komm zur Lichtung. Allein. Ich würde dich nicht fragen, wenn ich jemand anderen hätte. Ich habe nachgesehen. Ich habe niemand anderen.",
   scene:[[M_,"Da bist du ja. Du siehst furchtbar aus."],[Y,"Du hast mich mitten in der Nacht gerufen."],[M_,"Und du bist gekommen. Selbst schuld."],[M_,"Dreh dich um. Siehst du den Weg zum Hof?"],[Y,"… Nein."],[M_,"Gut. Dann werde ich nicht verrückt. Wir nur beide."],{ask:[{say:"„Ich bleibe bei dir, bis es hell ist.“",trust:1,reply:[[M_,"Das ist furchtbar nett. Hör sofort auf damit."],[M_,"… Aber halt dich dran."]]},{say:"„Du schuldest mir eine Nacht Schlaf.“",trust:0,reply:[[M_,"Setz es auf die Liste. Gleich unter das Salz von letztem Winter."]]},{say:"„Warum hast du niemand anderen?“",trust:-1,reply:[[M_,"Nächste Frage."],[Y,"Das war meine einzige."],[M_,"Dann sind wir ja fertig."]]}]}],
   goal:"Der Weg zum Laden führt im Kreis. Suche Miras Lampe am Nebelpfad, die Zeichen im Wurzelarchiv und die Spuren in der Quellgrotte.",
   evidence:{
    nightLamp:{text:"Miras Lampe liegt im Moos. Das Glas ist zerbrochen, der Docht noch warm.",talk:[[Y,"Ist das deine?"],[M_,"Meine hängt an meinem Gürtel."],[Y,"Und die hier?"],[M_,"… Hat denselben Kratzer."],{ask:[{say:"„Wir finden heraus, was das ist. Zusammen.“",trust:1,reply:[[M_,"Zusammen. Du sagst das, als wäre es ein Plan."]]},{say:"„Geh weiter. Nicht hinschauen.“",trust:0,reply:[[M_,"Endlich ein vernünftiger Vorschlag."]]}]}]},
    nightMarks:{text:"Kreidestriche auf den Steinplatten, in Fünferbündeln. Es sind vierundvierzig. Die Kreide ist frisch.",talk:[[M_,"Jemand zählt die Nächte."],[Y,"Vierundvierzig?"],[M_,"Vielleicht zählt er schlecht. Sag mir, dass er schlecht zählt."],{ask:[{say:"„Er zählt bestimmt schlecht.“",trust:0,reply:[[M_,"Du lügst miserabel. Trotzdem danke."]]},{say:"„Ich weiß es nicht. Aber ich zähle mit.“",trust:1,reply:[[M_,"…"],[M_,"Fünfundvierzig machen wir nicht voll. Abgemacht?"]]}]}]},
    nightSteps:{text:"Nasse Fußspuren führen aus der Quelle heraus. Zwei Paar. Sie passen genau zu euren Schuhen.",talk:[[M_,"Und? Was steht da?"],[Y,"Gib mir einen Moment."],[M_,"Du machst dieses Gesicht. Ich hasse dieses Gesicht."]]}},
   decide:{at:"nightSteps",prompt:"Mira hat die Spuren noch nicht gesehen.",options:[
    {id:"honest",label:"„Das sind unsere. Wir waren schon hier.“",info:"Die Wahrheit. Mira wird Angst haben, aber sie weiß Bescheid.",cost:{},scene:[[Y,"Das sind unsere Spuren. Wir waren schon einmal hier."],[M_,"…"],[M_,"Danke."],[Y,"Wofür?"],[M_,"Dass du mich nicht anlügst. Fang nicht damit an. Egal, was noch kommt."]]},
    {id:"hide",label:"„Nur Tierspuren. Weiter.“",info:"Du ersparst ihr den Schreck. Vielleicht merkt sie es.",cost:{},scene:[[Y,"Nur ein Tier. Lass uns weitergehen."],[M_,"Ein Tier mit Schnürsenkeln."],[Y,"…"],[M_,"Schon gut. Behalt deine Geheimnisse. Ich behalte meine."]]}]}},
  {id:"voice",title:"Die zweite Stimme",person:"Mira",
   letter:"Ich habe dich heute Nacht rufen hören. Du standest neben mir und hattest den Mund zu. Komm wieder. Bitte. Das Bitte streichst du danach.",
   scene:[[M_,"Regel eins: Wir trennen uns nicht."],[Y,"Einverstanden."],[M_,"Regel zwei: Wenn ich dich rufe und du mich nicht siehst, antwortest du nicht."],[V,"(von weit hinten, mit Miras Stimme) Regel drei: Glaub ihr nicht."],[M_,"… Das war ich nicht."],{ask:[{say:"„Gib mir deine Hand. Dann weiß ich, wo du bist.“",trust:1,reply:[[M_,"Du hast kalte Finger."],[M_,"Nicht loslassen. Das ist keine Bitte. Gut, doch."]]},{say:"„Woher weiß ich, dass du Regel eins nicht selbst gebrochen hast?“",trust:-1,reply:[[M_,"Gar nicht."],[M_,"Schön, dass wir darüber gesprochen haben."]]}]}],
   goal:"Finde heraus, was der Wald nachspricht. Hinter dem Wasser der Grotte soll es eine Tür geben. Ordne danach im Steinkreis die Nacht so, wie sie wirklich geschah.",
   evidence:{
    nightLamp:{text:"In den Lampenfuß ist geritzt: „Zuerst läutet es. Ganz zuletzt wird aufgeschlossen.“",talk:[[M_,"Ich habe keine Glocke gehört."],[V,"(leise) Doch."]]},
    nightHandle:{item:"Türgriff aus Messing",text:"Zwischen den Kreidestrichen hängt ein Türgriff aus Messing. Es ist der Griff deiner Ladentür.",talk:[[Y,"Der gehört an meine Tür."],[M_,"Ist deine Tür noch da, wenn du nachher heimkommst?"],[Y,"Ich habe abgeschlossen."],[M_,"Das war nicht die Frage."]]},
    nightDoor:{needs:"nightHandle",text:"Der Griff passt in den nassen Fels. Hinter dem Wasser liegt ein Raum. Er riecht nach deinem Laden, nur kalt.",talk:[[M_,"Nein."],[Y,"Du weißt nicht einmal, was drin ist."],[M_,"Ich sehe einen Tresen. Ich sehe deinen Tresen. Seitenverkehrt."],[M_,"… Du gehst zuerst."]]},
    nightBox:{text:"Eine Spieluhr auf dem verkehrten Tresen. Im Deckel: „Die Kreide kam genau in der Mitte.“",talk:[[M_,"Mach sie zu."],[Y,"Kennst du das Lied?"],[M_,"Meine Mutter hat es gesungen. Niemand hier kennt das."],{ask:[{say:"„Erzähl mir von ihr.“",trust:1,reply:[[M_,"Sie ging Holz holen. Neun Winter her."],[M_,"Mach trotzdem zu."]]},{say:"Die Spieluhr wortlos schließen.",trust:0,reply:[[M_,"Danke."]]}]}]},
    nightDiary:{text:"Dein Laborbuch, in deiner Schrift. Die letzte Seite, datiert auf morgen: „Erst Licht, später Spiegel.“",talk:[[Y,"Das habe ich nicht geschrieben."],[M_,"Noch nicht."],[M_,"Steht da auch, ob wir es schaffen?"],[Y,"Die nächste Seite ist herausgerissen."],[M_,"Natürlich ist sie das."]]}},
   decide:{at:"nightCircle",prompt:"Die Nacht liegt in der richtigen Reihenfolge. Nur der Schlüssel fehlt noch. Aus dem Wasser streckt sich eine Hand, die wie Miras aussieht.",options:[
    {id:"keep",label:"Den Schlüssel behalten",info:"10 Mondmoos für eine Fackel, die die Hand vertreibt.",cost:{0:10},scene:[[Y,"Nein."],[V,"(mit deiner Stimme) Du hast doch schon einmal Ja gesagt."],[M_,"Hör nicht hin. Sieh mich an. Die mit den Augenringen. Das bin ich."]]},
    {id:"give",label:"Der Hand den Schlüssel geben",info:"Sie verspricht den Weg. Am Rand liegen 300 Gold.",cost:{},gold:300,scene:[[V,"Braver Gast."],[M_,"Was hast du getan?"],[Y,"Sie zeigt uns den Weg."],[M_,"Wem? „Sie“ sieht aus wie ich. Merk dir das."]]}]}},
  {id:"dawn",title:"Vor dem Morgen",person:"Mira",
   letter:"Es wird nicht hell. Ich sitze im Kreis und warte. Wenn jemand anderes an meiner Stelle sitzt, wirst du es merken. Hoffe ich.",
   scene:[[M_,"Du bist spät. Oder früh. Hier weiß man das nicht."],[V,"Du bist spät. Oder früh."],[M_,"Zwei von uns. Na wunderbar."],[V,"Nur eine von uns geht mit dir hinaus. Such aus."]],
   goal:"Geh zum Steinkreis in der Quellgrotte. Zwei warten dort.",
   evidence:{nightCircle:{text:"Zwei Miras sitzen Rücken an Rücken. Eine lächelt geduldig. Die andere verdreht die Augen.",talk:[[V,"Bleib doch. Hier wird niemand alt, und niemand geht fort."],[M_,"Klingt grauenhaft. Du stirbst hier vor Langeweile, und ich muss zusehen."]]}},
   decide:{at:"nightCircle",prompt:"Wessen Hand nimmst du?",options:[
    {id:"together",label:"Die, die die Augen verdreht – und gemeinsam aufschließen",info:"Nur möglich, wenn du ehrlich warst und den Schlüssel behalten hast.",cost:{},gold:900,rep:12,requires:{loop:"honest",voice:"keep"},scene:[[Y,"Du hast gesagt, ich soll nicht anfangen zu lügen."],[M_,"Hab ich."],[Y,"Ich habe nicht angefangen."],[M_,"Dann dreh den verdammten Schlüssel um, bevor ich rührselig werde."]]},
    {id:"alone",label:"Allein gehen",info:"Du findest hinaus. 400 Gold, die du in deiner Tasche findest, ohne zu wissen woher.",cost:{},gold:400,scene:[[Y,"Ich kann euch nicht unterscheiden."],[M_,"…"],[M_,"Dann geh. Ernsthaft. Einer muss den Laden aufmachen."],[V,"Sie wird hier sein. Wir beide."]]},
    {id:"stay",label:"Die geduldige Hand nehmen",info:"Der Wald wird freundlich. Sehr freundlich.",cost:{},scene:[[V,"Gute Wahl."],[V,"Morgen rufst du mich wieder. Und gestern auch."],[Y,"… Mira? Warum verdrehst du nicht die Augen?"],[V,"Warum sollte ich?"]]}]}}
 ];
 const endings={together:{title:"Morgengrauen",text:"Der Weg liegt da, als wäre er nie weg gewesen. Mira stellt dir manchmal etwas an die Grotte und behauptet, es sei Abfall.",gift:40},alone:{title:"Ein Paar Schuhe",text:"Du öffnest morgens den Laden. Vor der Tür stehen nasse Fußspuren. Nur ein Paar. Sie führen wieder fort.",gift:0},stay:{title:"Die fünfundvierzigste Nacht",text:"Alles ist schön und niemand widerspricht dir. An der Mauer kommt ein Kreidestrich dazu.",gift:60}};
 const stations={nightLamp:{area:"mist",name:"Zerbrochene Lampe",icon:"☗"},nightMarks:{area:"ruins",name:"Kreidestriche",icon:"✎"},nightSteps:{area:"grotto",name:"Nasse Spuren",icon:"∴"},nightHandle:{area:"ruins",name:"Etwas Glänzendes",icon:"⚿"},nightDoor:{area:"grotto",name:"Tür im Fels",icon:"▯"},nightDiary:{area:"mirror",name:"Laborbuch",icon:"❏"},nightBox:{area:"mirror",name:"Spieluhr",icon:"♪"},nightCircle:{area:"grotto",name:"Steinkreis",icon:"◎"}};
 const fresh=()=>({done:[],active:null,trust:0,asked:[],door:false,choices:{},doneDay:0,giftDay:0,announced:0});
 function normalize(raw){
  const x=fresh();x.trust=Math.max(-9,Math.min(9,Math.floor(Number(raw?.trust)||0)));x.asked=Array.isArray(raw?.asked)?raw.asked.filter(k=>typeof k==="string").slice(0,40):[];x.door=!!raw?.door;
  for(const [i,q] of chapters.entries()){const c=raw?.choices?.[q.id];if(raw?.done?.[i]===q.id&&q.decide.options.some(o=>o.id===c)){x.done.push(q.id);x.choices[q.id]=c}else break}
  x.doneDay=Math.max(0,Math.floor(Number(raw?.doneDay)||0));x.giftDay=Math.max(0,Math.floor(Number(raw?.giftDay)||0));x.announced=Math.max(0,Math.floor(Number(raw?.announced)||0));
  const a=raw?.active,q=chapters[x.done.length];
  if(q&&a?.id===q.id)x.active={id:q.id,found:Object.keys(q.evidence).filter(k=>a.found?.includes?.(k)),order:Array.isArray(a.order)?a.order.filter((v,i,l)=>items[v]&&l.indexOf(v)===i).slice(0,5):[],solved:!!a.solved,attempts:Math.max(0,Math.floor(Number(a.attempts)||0)),correct:Math.max(0,Math.min(5,Math.floor(Number(a.correct)||0)))};
  return x;
 }
 const state=shop=>shop.night||(shop.night=fresh());
 const current=shop=>chapters[state(shop).done.length]||null;
 const active=shop=>state(shop).active?current(shop):null;
 const started=shop=>!!(state(shop).active||state(shop).done.length);
 const unlockDay=shop=>state(shop).done.length?state(shop).doneDay+2:22;
 const offer=(shop,all=false)=>{const q=current(shop),x=state(shop);if(!q||x.active||Mission.active(shop))return null;if(all)return q;return shop.story?.done?.includes("heart")&&shop.day>=unlockDay(shop)?q:null};
 function accept(shop,id,all=false){const q=offer(shop,all);if(q?.id!==id)return false;state(shop).active={id,found:[],order:[],solved:false,attempts:0,correct:0};return true}
 const needs=(shop,k)=>{const q=active(shop);return !!(q&&q.evidence[k]&&!state(shop).active.found.includes(k))};
 const blocked=(shop,k)=>{const n=active(shop)?.evidence[k]?.needs;return !!n&&!state(shop).active.found.includes(n)};
 const mirrorOpen=shop=>!!shop.night?.door;
 const carried=shop=>{const q=active(shop);return q?state(shop).active.found.filter(k=>q.evidence[k].item).map(k=>q.evidence[k].item):[]};
 function answer_(shop,key,trust){const x=state(shop);if(x.asked.includes(key))return false;x.asked.push(key);x.trust=Math.max(-9,Math.min(9,x.trust+trust));return true}
 function examine(shop,k){if(!needs(shop,k)||blocked(shop,k))return false;state(shop).active.found.push(k);if(k==="nightDoor")state(shop).door=true;return true}
 const allFound=shop=>{const q=active(shop);return !!q&&Object.keys(q.evidence).every(k=>state(shop).active.found.includes(k))};
 const needsCircle=shop=>active(shop)?.id==="voice"&&!state(shop).active.solved;
 function place(shop,item){const a=state(shop).active;if(!needsCircle(shop)||!allFound(shop)||!items[item]||a.order.includes(item)||a.order.length>=5)return false;a.order.push(item);if(a.order.length===5){a.attempts++;a.correct=a.order.filter((v,i)=>v===answer[i]).length;if(a.correct===5)a.solved=true}return true}
 function clearCircle(shop){const a=state(shop).active;if(!needsCircle(shop)||!a.order.length)return false;a.order=[];return true}
 const ready=shop=>allFound(shop)&&!needsCircle(shop);
 const option=(shop,id)=>active(shop)?.decide.options.find(o=>o.id===id);
 const meets=(shop,o)=>!o.requires||Object.entries(o.requires).every(([k,v])=>state(shop).choices[k]===v);
 const affordable=(o,materials)=>Object.entries(o.cost).every(([i,n])=>(materials[i]||0)>=n);
 function decide(shop,materials,id){
  const o=option(shop,id),x=state(shop),q=active(shop);if(!o||!ready(shop)||!meets(shop,o)||!affordable(o,materials))return null;
  for(const [i,n] of Object.entries(o.cost))materials[i]-=n;
  x.choices[q.id]=o.id;x.done.push(q.id);x.active=null;x.doneDay=shop.day;echo(x.choices.dawn!=="alone");return o;
 }
 const ending=shop=>state(shop).done.length===3?endings[state(shop).choices.dawn]:null;
 const giftLeft=shop=>{const e=ending(shop);return e?.gift&&state(shop).giftDay!==shop.day?e.gift+(state(shop).trust>=3?20:0):0};
 function takeGift(shop){const n=giftLeft(shop);if(n)state(shop).giftDay=shop.day;return n}
 // Welche Orte sind gerade sichtbar?
 function visible(shop,id){
  if(!stations[id]||!started(shop))return false;
  const q=active(shop);
  if(id==="nightCircle")return true;
  if(id==="nightDoor"&&mirrorOpen(shop))return true;
  return !!(q&&(q.evidence[id]||q.decide.at===id));
 }
 const marked=(shop,id)=>needs(shop,id)&&!blocked(shop,id)||ready(shop)&&active(shop).decide.at===id||needsCircle(shop)&&allFound(shop)&&id==="nightCircle";
 function label(shop,id){return stations[id]?(marked(shop,id)?"! ":"")+stations[id].name:null}
 // Nächstes Ziel für den Wegweiser-Knopf
 const nextStation=shop=>{const q=active(shop);if(!q)return null;return Object.keys(q.evidence).find(k=>needs(shop,k)&&!blocked(shop,k))||(needsCircle(shop)?"nightCircle":q.decide.at)};

 // ---------- Zeichnung in der Spielwelt ----------
 function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color+"aa");g.addColorStop(1,color+"00");c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function prop(c,id,t){
  if(id==="nightHandle"){const x=548,y=640;glow(c,x,y-6,48,"#ffd87a");c.strokeStyle="#d9a94a";c.lineWidth=8;c.lineCap="round";c.beginPath();c.moveTo(x-22,y);c.lineTo(x+14,y);c.stroke();c.beginPath();c.arc(x+24,y,11,0,Math.PI*2);c.stroke()}
  if(id==="nightDoor"){const x=1180,y=470;glow(c,x,y-70,90,"#7fd8ff");c.fillStyle="#1a100cee";c.beginPath();c.moveTo(x-42,y);c.lineTo(x-42,y-104);c.quadraticCurveTo(x,y-150,x+42,y-104);c.lineTo(x+42,y);c.closePath();c.fill();c.strokeStyle="#8a6a3a";c.lineWidth=6;c.stroke();c.fillStyle="#d9a94a";c.beginPath();c.arc(x+22,y-52,6,0,Math.PI*2);c.fill();c.strokeStyle="#bfefff66";c.lineWidth=2;for(let i=0;i<9;i++){const dx=-38+i*9.5,o=(t/6+i*41)%120;c.beginPath();c.moveTo(x+dx,y-130+o);c.lineTo(x+dx,y-112+o);c.stroke()}}
  if(id==="nightDiary"){const x=1080,y=728;glow(c,x,y-8,55,"#e8dcb0");c.fillStyle="#e9dfc2";c.beginPath();c.moveTo(x-34,y-14);c.lineTo(x,y-8);c.lineTo(x+34,y-14);c.lineTo(x+34,y+12);c.lineTo(x,y+18);c.lineTo(x-34,y+12);c.closePath();c.fill();c.strokeStyle="#5a3824";c.lineWidth=3;c.stroke();c.beginPath();c.moveTo(x,y-8);c.lineTo(x,y+18);c.stroke()}
  if(id==="nightLamp"){const x=450,y=718;glow(c,x,y-10,55,"#ffb866");c.save();c.translate(x,y);c.rotate(1.25);c.fillStyle="#2d241a";c.fillRect(-16,-30,32,52);c.fillStyle="#f0b355";c.fillRect(-9,-20,18,30);c.strokeStyle="#c9d8dd";c.lineWidth=2;c.beginPath();c.moveTo(-9,-20);c.lineTo(3,-4);c.lineTo(-5,8);c.moveTo(3,-4);c.lineTo(9,-12);c.stroke();c.restore()}
  if(id==="nightSteps"){// zwei Paar nasse Schuhabdrücke
   for(let i=0;i<7;i++)for(const [ox,oy] of [[0,0],[42,20]]){const x=905-i*34+ox,y=505+i*31+oy+(i%2?13:-4),foot=i%2?1:-1;c.save();c.translate(x,y);c.rotate(.78);c.globalAlpha=1-i*.07;c.fillStyle="#0c1c24b8";c.beginPath();c.ellipse(foot*5,-7,8,13,foot*.12,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(foot*5,13,6,6,0,0,Math.PI*2);c.fill();c.strokeStyle="#bfe9f2aa";c.lineWidth=1.5;c.beginPath();c.ellipse(foot*5-1,-9,6,10,foot*.12,Math.PI,Math.PI*1.8);c.stroke();c.restore()}}
  if(id==="nightBox"){const x=505,y=700;glow(c,x,y-12,60,"#b9a0ff");c.fillStyle="#5a3824";c.fillRect(x-26,y-18,52,28);c.fillStyle="#7a5030";c.fillRect(x-26,y-40,52,16);c.strokeStyle="#e0b860";c.lineWidth=3;c.strokeRect(x-26,y-18,52,28);c.strokeRect(x-26,y-40,52,16);c.fillStyle="#efe6c8";c.font="24px AlchText,sans-serif";c.textAlign="center";c.fillText("♪",x+Math.sin(t/500)*12,y-52-((t/40)%26))}
 }
 function circle(c,shop,t){
  const x=560,y=690,a=state(shop).active;
const ring=[...Array(10).keys()].map(i=>[x+Math.cos(i*Math.PI/5)*165,y+Math.sin(i*Math.PI/5)*80,i]).sort((p,q)=>p[1]-q[1]);for(const [px,py,i] of ring)Puzzles.stone(c,px,py+8,66+(i*7)%20,["☾","✦","◈","≋","☼"][i%5],false,t);
  for(let i=0;i<5;i++){const w=-Math.PI/2+i*Math.PI*2/5,item=a?.order?.[i];if(!item)continue;c.font="bold 36px AlchText,sans-serif";c.textAlign="center";c.strokeStyle="#140f16";c.lineWidth=5;c.fillStyle="#fff1c9";const ix=x+Math.cos(w)*100,iy=y+Math.sin(w)*46+12;c.strokeText(items[item].icon,ix,iy);c.fillText(items[item].icon,ix,iy)}
 }
 function shade(c,x,y,t,patient){
  // die zweite Mira: eine ruhige Silhouette über dem Wasser
  c.save();glow(c,x,y-60,120,patient?"#6b4aa8":"#d8a35a");c.fillStyle="#0d0814ee";c.beginPath();c.ellipse(x,y-116,20,23,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(x-18,y-96);c.quadraticCurveTo(x-52,y-20,x-40+Math.sin(t/600)*6,y);c.lineTo(x+40+Math.sin(t/500)*6,y);c.quadraticCurveTo(x+52,y-20,x+18,y-96);c.fill();
  if((t%5200)>160){c.fillStyle="#f4f0ff";for(const s of [-7,7]){c.beginPath();c.arc(x+s,y-118,3,0,Math.PI*2);c.fill()}}
  c.strokeStyle="#f4f0ff";c.lineWidth=2;c.beginPath();c.arc(x,y-112,9,.25,Math.PI-.25);c.stroke();c.restore();
 }
 let veil=null;
 function darkness(c,t,lights,depth){
  if(typeof document.createElement!=="function")return;
  if(!veil){veil=document.createElement("canvas");if(!veil?.getContext)return;veil.width=1536;veil.height=1024}
  const d=veil.getContext("2d");if(!d)return;d.globalCompositeOperation="source-over";d.clearRect(0,0,1536,1024);d.fillStyle="rgba(5,4,16,"+depth+")";d.fillRect(0,0,1536,1024);d.globalCompositeOperation="destination-out";
  for(const [x,y,r] of lights){const rr=r+Math.sin(t/190+x)*4,g=d.createRadialGradient(x,y,rr*.25,x,y,rr);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");d.fillStyle=g;d.beginPath();d.arc(x,y,rr,0,Math.PI*2);d.fill()}
  c.drawImage?.(veil,0,0);
 }
 function eyes(c,t){for(const [i,x,y] of [[0,190,330],[1,1345,290],[2,1380,720],[3,170,760]]){if(Math.sin(t/1700+i*1.9)<.55)continue;c.fillStyle="#f3eccb";for(const s of [-9,9]){c.beginPath();c.ellipse(x+s,y,4,2.5,0,0,Math.PI*2);c.fill()}}}
 // ---------- Mira als Begleiterin ----------
 let buddy=null,buddyArea="",after=null;
 const echo=on=>{after=on?{t:0}:null};
 // Dunkel ist es im Kapitel und noch eine Weile danach, bis du den Wald verlässt.
 const dark=shop=>!!active(shop)||!!after;
 function actors(shop,area,player,dt){
  const q=shop.night&&active(shop);
  if(!q&&!after){buddy=null;return []}
  if(q?.id==="dawn")return area==="grotto"?[{x:455,y:668,dir:"south",moving:false,name:"Mira"},{x:668,y:668,dir:"south",moving:false,name:"Mira"}]:[];
  const goal={x:player.x+(player.x>768?-78:78),y:player.y+14};
  if(!buddy||buddyArea!==area){buddy={...goal,dir:"south",moving:false,name:"Mira"};buddyArea=area}
  const dx=goal.x-buddy.x,dy=goal.y-buddy.y,d=Math.hypot(dx,dy),step=Math.min(d,Math.max(0,(dt||16))*.34);if(d>420){Object.assign(buddy,goal)}
  buddy.moving=d>14;if(buddy.moving){buddy.x+=dx/d*step;buddy.y+=dy/d*step;buddy.dir=dx<0?"west":"east"}else buddy.dir=player.x<buddy.x?"west":"east";
  return [buddy];
 }
 const banter={
  loop:["Wenn wir sterben, sage ich, es war deine Idee.","Langsamer. Ich habe kurze Beine und lange Beschwerden.","Du summst. Hör auf zu summen.","Bleib da, wo ich dich sehen kann."],
  voice:["Frag mich was, das nur ich weiß. Später. Ich weiß gerade nichts.","Hast du das gehört? Sag nein.","Wenn ich plötzlich nett werde, lauf.","Ich traue dem Wald nicht. Dir nur knapp mehr."]
 };
 function bubble(c,t,shop){
  const q=active(shop),v=state(shop).trust,lines=banter[q?.id]&&(v>=2?["Du bist noch da. Gut.","Wenn wir rauskommen, koche ich. Einmal.",...banter[q.id]]:v<0?["Geh ruhig vor. Ich behalte dich im Auge.",...banter[q.id]]:banter[q.id]);if(!lines||!buddy||(t%13000)>4800)return;
  const text=lines[Math.floor(t/13000)%lines.length];c.font="19px AlchTitel,serif";c.textAlign="center";
  const words=text.split(" "),rows=[""];for(const w of words){const r=rows.length-1;if((rows[r]+" "+w).length>30&&rows[r])rows.push(w);else rows[r]=rows[r]?rows[r]+" "+w:w}
  const width=Math.max(...rows.map(r=>c.measureText(r).width))+26,x=Math.max(width/2+8,Math.min(1528-width/2,buddy.x)),y=buddy.y-135-rows.length*23;
  c.fillStyle="#12101ff0";c.strokeStyle="#8f85d0";c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(x-width/2,y,width,rows.length*23+14,10):c.rect(x-width/2,y,width,rows.length*23+14);c.fill();c.stroke();
  c.fillStyle="#eeeaf8";rows.forEach((r,i)=>c.fillText(r,x,y+24+i*23));
 }
 // Gegenstände am Boden: vor den Figuren zeichnen
// Der Laden hinter der Tür: gleich eingerichtet, aber bewohnt von etwas anderem.
 function otherShop(c,t){
  c.save();
  // Im Kessel liegt kein Sud, sondern ein Nachthimmel.
  const kx=776,ky=172;c.fillStyle="#070b1c";c.beginPath();c.ellipse(kx,ky,56,19,0,0,Math.PI*2);c.fill();
  for(let i=0;i<16;i++){const a=i*2.4+t/9000,r=(i%5+1)/5.6;c.fillStyle="rgba(225,232,255,"+(.45+.5*Math.sin(t/500+i*1.7))+")";c.fillRect(kx+Math.cos(a)*52*r,ky+Math.sin(a)*16*r,2.5,2.5)}
  // Drei Kunden stehen still und warten. Keiner atmet.
  for(const [x,y,h] of [[1190,640,1],[1290,690,1.06],[1100,745,.94]]){c.save();c.translate(x,y);c.scale(h,h);c.fillStyle="#0006";c.beginPath();c.ellipse(0,2,30,8,0,0,Math.PI*2);c.fill();c.fillStyle="#141021e8";c.beginPath();c.ellipse(0,-92,16,18,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-15,-76);c.quadraticCurveTo(-32,-30,-24,0);c.lineTo(24,0);c.quadraticCurveTo(32,-30,15,-76);c.fill();c.restore()}
  const tag=(x,y,text)=>{c.font="600 20px AlchText,sans-serif";c.textAlign="center";const w=c.measureText(text).width+22;c.fillStyle="#1b1830e8";c.fillRect(x-w/2,y-20,w,29);c.strokeStyle="#7f78b8";c.lineWidth=1.5;c.strokeRect(x-w/2,y-20,w,29);c.save();c.translate(x,0);c.scale(-1,1);c.fillStyle="#cfc8f0";c.fillText(text,0,y+1);c.restore()};
  tag(1190,505,"Lebenslicht ×44");
  // Nasse Abdrücke führen von der Tür zur Theke. Zurück führt keiner.
  c.fillStyle="#0a0f1c88";for(let i=0;i<9;i++){c.beginPath();c.ellipse(760+(i%2?13:-13),905-i*34,7,12,0,0,Math.PI*2);c.fill()}
  // Ein Name am Türrahmen, spiegelverkehrt.
  c.save();c.translate(632,905);c.scale(-1,1);c.rotate(-.06);c.fillStyle="#d8d2f2";c.font="italic 600 18px AlchTitel,serif";c.textAlign="center";c.fillText("Mira",0,0);c.restore();
  c.restore();
 }
 function ground(c,t,shop,area){
  if(area==="mirror")otherShop(c,t);
  if(!shop.night||!started(shop))return;
  if(area==="ruins"){Puzzles.wall(c,450,712);Puzzles.chalk(c,450,712,ending(shop)&&state(shop).choices.dawn==="stay"?45:44)}
  for(const id of Object.keys(stations))if(id!=="nightCircle"&&stations[id].area===area&&visible(shop,id))prop(c,id,t);
  if(area==="grotto")circle(c,shop,t);
 }
 function draw(c,t,shop,area,player){
  if(!shop.night||!started(shop))return;
  const x=state(shop),q=active(shop),end=x.done.length===3?x.choices.dawn:null;
  c.save();
  if(area==="grotto"){if(q?.id==="dawn"){glow(c,455,610,110,"#6b4aa8");glow(c,668,610,110,"#6b4aa8")}else if(q?.id==="voice"&&ready(shop))shade(c,768,330,t,true)}
  if(!q&&after){// Das Ende klingt nach: Es wird langsam heller, erst draußen ist wieder Tag.
   const busy=document.getElementById?.("nightCinema")?.hidden===false;if(busy||!after.t)after.t=t;
   const lights=[[player?.x??768,(player?.y??700)-50,300]];if(buddy)lights.push([buddy.x,buddy.y-50,170]);
   darkness(c,t,lights,.8-.42*Math.min(1,(t-after.t)/26000));
  }
  if(q){
   const lights=[[player?.x??768,(player?.y??700)-50,285]];
   for(const id of Object.keys(stations))if(stations[id].area===area&&visible(shop,id)&&marked(shop,id)){const p=positions[id];lights.push([p[0],p[1],170])}
   if(q?.id==="dawn"&&area==="grotto")lights.push([455,615,140],[668,615,140]);
   if(buddy)lights.push([buddy.x,buddy.y-50,150]);
   if(area==="mirror"){lights[0][2]=420;lights.push([768,480,460])}darkness(c,t,lights,area==="mirror"?.5:.8);eyes(c,t);bubble(c,t,shop);
  }
  if(end==="stay"){c.fillStyle="#6a3fb02e";c.fillRect(0,0,1536,1024)}
  if(end==="alone"){c.fillStyle="#50607058";c.fillRect(0,0,1536,1024)}
  if(end==="together"){c.fillStyle="#ffc86a1c";c.fillRect(0,0,1536,1024)}
  c.restore();
 }
 const positions={nightHandle:[545,690],nightDoor:[1090,470],nightDiary:[1080,720],nightLamp:[450,700],nightMarks:[450,650],nightSteps:[800,610],nightBox:[505,690],nightCircle:[560,670]};
 return {darkness,items,answer,chapters,endings,stations,fresh,normalize,state,current,active,started,unlockDay,offer,accept,needs,examine,allFound,blocked,mirrorOpen,carried,answer_,actors,ground,needsCircle,place,clearCircle,ready,option,meets,affordable,decide,ending,giftLeft,takeGift,visible,marked,label,nextStation,draw,echo,dark};
})();
