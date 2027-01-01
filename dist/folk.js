"use strict";
// Menschen im Laden: Stammkunden mit eigener Geschichte, Kunden mit einem Anliegen,
// kleine Begebenheiten, Tageslaune (Wetter, Gerücht) und Gespräche im Dorf.
const TRAITS=Object.freeze(["beruhigt","klärt","wärmt","kühlt","belebt","stärkt","bringt Träume","erhellt","beruhigt","stärkt","klärt"]);
const traitOf=i=>TRAITS[i]||"";
// Wirkung eines Elixiers: aus seinen Zutaten, bei Meisterelixieren aus beiden Vorstufen.
const effectsOf=(id,depth=0)=>{const r=ITEMS[id];if(!r||depth>5)return [];return [...new Set(isBase(id)?[traitOf(r.a),traitOf(r.b)]:[...effectsOf(r.a,depth+1),...effectsOf(r.b,depth+1)])]};
const effectsKnown=id=>isBase(id)?template(id):revealed(id);
// Wirkung nur zeigen, wenn das Rezept als Rolle vorliegt. Eigene Mischungen merkt man sich selbst.
const effectText=id=>effectsKnown(id)?effectsOf(id).join(" · "):"Deine eigene Mischung. Du weißt, was darin ist.";
const WISHES=[
 {id:"gedanken",want:["beruhigt","klärt"],text:"Nachts kreisen meine Gedanken wie Motten. Hast du etwas, das sie leise macht und trotzdem klar?"},
 {id:"kohlen",want:["wärmt","klärt"],text:"In meiner Stube ist es kalt, und im Kopf ist Nebel. Beides hätte ich gern los."},
 {id:"fieber",want:["kühlt","beruhigt"],text:"Meine Stirn glüht, und die Hände wollen nicht still sein."},
 {id:"traenen",want:["kühlt","klärt"],text:"Ich habe zu lange ins Feuer gesehen. Meine Augen brennen, und alles verschwimmt."},
 {id:"glut",want:["beruhigt","wärmt"],text:"Ein Tag am Fluss, und die Kälte sitzt mir noch in den Knochen. Dabei möchte ich nur schlafen."},
 {id:"muede",want:["belebt","wärmt"],text:"Ich schlafe im Stehen ein. Und kalt ist mir dabei auch noch."},
 {id:"mut",want:["stärkt","beruhigt"],text:"Morgen muss ich etwas sagen, das ich seit Jahren verschweige. Meine Knie wissen es schon."},
 {id:"traum",want:["bringt Träume","beruhigt"],text:"Ich habe früher vom Meer geträumt. Jetzt träume ich gar nichts mehr."},
 {id:"weg",want:["erhellt","klärt"],text:"Mein Weg führt durch eine Schlucht, in der selbst die Laterne den Mut verliert."},
 {id:"buehne",want:["stärkt","klärt"],text:"Heute Abend soll ich vor allen singen. Meine Stimme ist da. Nur mein Rücken möchte nach Hause, und den Text habe ich halb vergessen."},
 {id:"stuehle",want:["belebt","stärkt"],text:"Der Meister will zwölf Stühle bis morgen früh. Ich habe zwei Arme, und einen davon spüre ich nicht mehr."},
 {id:"keller",want:["erhellt","wärmt"],text:"Im Keller ist es dunkel und klamm. Ausgerechnet dort steht der gute Wein."},
 {id:"schmiede",want:["kühlt","belebt"],text:"Den ganzen Tag am Schmiedefeuer. Ich tropfe, und die Schicht geht noch bis Mitternacht."},
 {id:"pruefung",want:["beruhigt","belebt"],text:"Morgen ist Prüfung. Ich muss wach bleiben, ohne vor Angst die Wand hochzugehen."}
];
const Folk=(()=>{
 const clean=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({who:{},wishDay:0,folkDay:0,wishes:[],last:"",event:{day:0,seen:[],later:[]},memory:{},keep:[],said:{}});
 function normalize(raw){
  const f=fresh();if(!raw||typeof raw!=="object")return f;
  for(const k of Object.keys(PEOPLE)){const w=raw.who?.[k];if(w&&typeof w==="object")f.who[k]={step:Math.min(PEOPLE[k].beats.length,clean(w.step)),next:clean(w.next),result:["perfect","fitting","wrong"].includes(w.result)?w.result:null,choice:w.choice===0||w.choice===1?w.choice:null}}
  f.wishDay=clean(raw.wishDay);f.folkDay=clean(raw.folkDay);f.last=typeof raw.last==="string"?raw.last.slice(0,20):"";
  f.wishes=Array.isArray(raw.wishes)?raw.wishes.filter(x=>WISHES.some(w=>w.id===x)).slice(-5):[];
  const e=raw.event;if(e&&typeof e==="object"){f.event.day=clean(e.day);f.event.seen=(Array.isArray(e.seen)?e.seen:[]).filter(x=>EVENTS.some(z=>z.id===x));f.event.later=(Array.isArray(e.later)?e.later:[]).filter(x=>x&&EVENTS.some(z=>z.id===x.id)&&(x.pick===0||x.pick===1)).map(x=>({id:x.id,pick:x.pick,day:clean(x.day)}))}
  if(raw.memory&&typeof raw.memory==="object")for(const [k,m] of Object.entries(raw.memory).slice(0,40))if(m&&ITEMS[m.item])f.memory[String(k).slice(0,40)]={item:m.item,day:clean(m.day),n:clean(m.n)};
  f.keep=(Array.isArray(raw.keep)?raw.keep:[]).filter(x=>Object.hasOwn(KEEPSAKES,x));
  if(raw.said&&typeof raw.said==="object")for(const [k,v] of Object.entries(raw.said).slice(0,20))f.said[String(k).slice(0,20)]=clean(v);
  return f;
 }
 const state=()=>shop.folk||(shop.folk=fresh());
 const has=id=>state().keep.includes(id);
 function keep(id){if(!has(id))state().keep.push(id)}
 // Eine Rolle wechselt den Besitzer immer mit einem Grund, nie zufällig.
 function scroll(){const id=ITEMS.map((_,i)=>i).find(i=>isBase(i)&&!template(i)&&!Forest.recipes.some(r=>r.id===i)&&unlocked(ITEMS[i].a)&&unlocked(ITEMS[i].b));if(id===undefined){s.rp+=25;return "⌬ 25 Forschung"}s.campaign.scrolls.push(id);shop.ownMixes=(shop.ownMixes||[]).filter(x=>x!==id);return "❏ Rezept: "+ITEMS[id].name}
 // --- Stammkunden: wer, Stand, nächster Besuch ---
 const person=k=>state().who[k]||(state().who[k]={step:0,next:0,result:null,choice:null});
 const due=()=>Object.keys(PEOPLE).filter(k=>{const w=person(k),b=PEOPLE[k].beats[w.step];return b&&shop.day>=Math.max(3,PEOPLE[k].from||3,w.next)&&(!b.when||b.when())&&(!b.wish||b.wish.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i))))});
 function spawn(){
  const f=state();if(TRAINING_MODE||safePractice()||shop.evening||customerBreak()||shop.day<3||shop.queue.length>=customerCapacity()||!ITEMS.some(r=>avail(r.id)>0))return false;
  // Je Tag höchstens ein Stammkunde und jeden zweiten Tag ein Anliegen; beide nicht gleichzeitig.
  if(shop.queue.some(q=>q.folk||q.wish))return false;
  const seq=shop.customerIndex,base={uid:"c"+seq,color:colors[seq%colors.length],qty:1,patience:PATIENCE.large,traffic:estate().traffic,waited:0,tipWindow:0};let q=null;
  const list=f.folkDay===shop.day?[]:due().sort((a,b)=>(a===f.last)-(b===f.last)||person(a).step-person(b).step);
  if(list.length){const k=list[0],b=PEOPLE[k].beats[person(k).step];f.last=k;f.folkDay=shop.day;q={...base,name:PEOPLE[k].name,folk:k,item:pickStock(),...(b.wish?{wish:"folk:"+k}:{})}}
  else if(f.wishDay<shop.day-1&&shop.dayElapsed>40000){
   const open=WISHES.filter(w=>w.want.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))),pool=open.filter(w=>!f.wishes.includes(w.id)),w=(pool.length?pool:open)[shop.day%(pool.length||open.length||1)];if(!w)return false;
   f.wishes.push(w.id);if(f.wishes.length>4)f.wishes.shift();f.wishDay=shop.day;
   const free=customerNames.filter(n=>!Object.values(PEOPLE).some(p=>p.name===n)&&!["Mira"].includes(n)&&!shop.queue.some(x=>x.name===n));q={...base,name:free[(shop.day*5+3)%free.length],item:pickStock(),wish:w.id}}
  if(!q)return false;
  shop.customerIndex++;shop.queue.push(q);return true;
 }
 const pickStock=()=>ITEMS.filter(r=>avail(r.id)>0).sort((a,b)=>avail(b.id)-avail(a.id)||a.id-b.id)[0].id;
 const wishOf=q=>{if(!q?.wish)return null;if(q.wish.startsWith("folk:")){const p=PEOPLE[q.wish.slice(5)],b=p&&p.beats[person(q.wish.slice(5)).step];return b?.wish?{want:b.wish,text:b.ask}:WISHES[0]}return WISHES.find(w=>w.id===q.wish)||WISHES[0]};
 const judge=(want,id)=>{const e=effectsOf(id),hits=want.filter(t=>e.includes(t)).length;return hits===want.length?"perfect":hits?"fitting":"wrong"};
 const REPLY={
  perfect:["Ich spüre es schon beim Öffnen. Genau das.","Oh. Das ist, als hätte jemand ein Fenster aufgemacht.","Woher wusstest du das? Ich wusste es selbst nicht so genau."],
  fitting:["Das hilft. Nicht ganz, aber es hilft.","Besser als gestern. Danke dir.","Eine Hälfte ist schon mal gut. Um die andere kümmere ich mich."],
  wrong:["Hm. Freundlich gemeint, das merke ich.","Das ist etwas anderes. Aber danke, dass du zugehört hast.","Nein. Aber es riecht nett. Lass gut sein."]};
 // Der Spieler wählt selbst, was hilft. Falsch kostet nichts außer dem halben Erlös.
 function give(uid,id){
  const q=shop.queue.find(x=>x.uid===uid);if(!q?.wish||shop.evening||avail(id)<1||!arrived(uid)||!nearOrder(uid))return false;
  const w=wishOf(q),result=judge(w.want,id),full=customerValue(ITEMS[id]),gold=result==="perfect"?Math.round(full*1.3):result==="fitting"?full:Math.ceil(full/2);
  if(bag(id)>0)changeBag(id,-1);else shop.stock[id]--;
  shop.queue=shop.queue.filter(x=>x.uid!==uid);s.gold+=gold;amountLedger("income",gold);amountLedger("served",1);s.sold++;s.xp+=5;s.rp+=result==="perfect"?4:2;shop.rep+=result==="perfect"?has("vase")?3:2:result==="fitting"?1:0;
  shop.served++;shop.daySales++;shop.dayRevenue+=gold;shop.revenue+=gold;shop.dayProductSales[id]=(shop.dayProductSales[id]||0)+1;if(result==="perfect")shop.dayWish=shop.day;
  remember(q.name,id);if(uid===selectedUid){world?.clearCustomer?.();selectedUid=null}closeDrawer();
  world?.particle?.(world.npc?.get(uid)?.x??590,world.npc?.get(uid)?.y??412,"+"+gold+" ◈");window.alchemistPlayEffect?.("sale");
  change(q.name+" · "+({perfect:"Genau das Richtige",fitting:"Es hilft ein wenig",wrong:"Das war es nicht"})[result]+" · +"+gold+" Gold",null,null,result==="perfect");
  if(q.folk){person(q.folk).result=result;after(q)}else Talk.say(q.name,portrait(q),REPLY[result][(shop.day+id)%3]);
  save();return result;
 }
 // Nach dem Kauf spricht die Person ihren nächsten Satz.
 function after(q){
  const k=q.folk,p=PEOPLE[k];if(!p)return false;const w=person(k),b=p.beats[w.step];if(!b)return false;
  const list=[],text=typeof b.text==="function"?b.text(w):b.wish?b.reply[w.result||"fitting"]:b.text;
  if(b.wish&&w.result==="wrong"){w.next=shop.day+1;Talk.say(p.name,portrait(p),text);return true}
  if(b.gift)list.push(...b.gift(w));
  if(b.options){Talk.say(p.name,portrait(p),text,{hold:true,actions:b.options.map((o,i)=>({id:"folk-"+k+"-"+i,label:o,second:i>0}))});return true}
  w.step++;w.next=shop.day+(p.beats[w.step]?.wait||1);
  Talk.say(p.name,portrait(p),text,list.length?{list,hold:true,actions:[{id:"close",label:"Danke, "+p.name}]}:{ms:9000});return true;
 }
 function choose(k,i){const p=PEOPLE[k],w=person(k),b=p?.beats[w.step];if(!b?.options||!b.options[i])return false;w.choice=i;w.step++;w.next=shop.day+(p.beats[w.step]?.wait||1);Talk.say(p.name,portrait(p),b.answer[i],{ms:9000});save();return true}
 // Offene Entscheidung nach dem Neuladen: Der Besuch wird einfach wiederholt.
 function remember(name,item){const m=state().memory;m[name]={item,day:shop.day,n:(m[name]?.n||0)+1}}
 function recall(q){const m=state().memory[q.name];if(!m||shop.day-m.day<1||m.n%2)return "";const it=ITEMS[m.item].name;return m.item===q.item?"Wieder dasselbe wie beim letzten Mal. Es hat gewirkt. ":["Dein "+it+" steht bei mir noch am Fenster. ","Vom "+it+" ist kein Tropfen übrig. "][m.n%4?0:1]}
 // --- Begebenheiten zwischen zwei Kunden ---
 function tick(){
  const f=state(),e=f.event;if(TRAINING_MODE||safePractice()||shop.day<3||shop.evening||storyPause()||drawer||Talk.current||!world||world.inCourtyard||world.childScene())return false;
  const back=e.later.find(x=>x.day<=shop.day);
  if(back&&shop.dayElapsed>30000){e.later=e.later.filter(x=>x!==back);const ev=EVENTS.find(z=>z.id===back.id),r=ev.later[back.pick];const list=r.give?r.give():[];Talk.say(ev.name,ev.src,r.text,{list,hold:true,actions:[{id:"close",label:"Gut so"}]});updateHUD();save();return true}
  if(e.day>=shop.day-1&&e.day||shop.dayElapsed<100000||shop.queue.some(q=>arrived(q.uid)))return false;
  const ev=EVENTS.find(z=>!e.seen.includes(z.id)&&(!z.when||z.when()));if(!ev)return false;
  e.day=shop.day;Talk.say(ev.name,ev.src,ev.text,{hold:true,actions:ev.options.map((o,i)=>({id:"event-"+ev.id+"-"+i,label:o.label,second:i>0}))});return true;
 }
 function pick(id,i){
  const ev=EVENTS.find(z=>z.id===id),e=state().event,o=ev?.options[i];if(!o||e.seen.includes(id))return false;if(o.can&&!o.can()){toast(o.need);return false}
  e.seen.push(id);o.act?.();if(ev.later?.[i])e.later.push({id,pick:i,day:shop.day+(ev.wait||2)});
  Talk.say(ev.name,ev.src,o.reply,{ms:6000});updateHUD();save();return true;
 }
 function act(id){const [kind,a,i]=id.split("-");return kind==="folk"?choose(a,Number(i)):kind==="event"?pick(a,Number(i)):false}
 // --- Tageslaune: höchstens eine kleine Besonderheit am Tag, nie zum Nachteil ---
 function mood(day=shop.day){
  if(day<3)return null;
  const lamp=Lights.trait(day);if(lamp)return {kind:"lantern",icon:"☼",text:"Deine Laterne vom Lichterabend hängt noch.",trait:lamp,fits:r=>effectsOf(r.id).includes(lamp),bonus:.15};
  if(Ambience.rainy({day}))return {kind:"rain",icon:"≋",text:"Regen. Wer hereinkommt, möchte es warm oder ruhig haben.",fits:r=>effectsOf(r.id).some(t=>["wärmt","beruhigt"].includes(t)),bonus:.12};
  if(day%5===0){const t=["klärt","beruhigt","kühlt","wärmt"].filter(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))[Math.floor(day/5)%3]||"klärt";return {kind:"rumour",icon:"✉",text:{"klärt":"Ein Gerücht im Dorf: Klarer Kopf bringt Glück beim Würfeln.","beruhigt":"Ein Gerücht im Dorf: Der Nachtwächter schläft besser als alle anderen. Nun wollen es alle.","kühlt":"Ein Gerücht im Dorf: Die Schmiede glüht seit gestern ohne Pause.","wärmt":"Ein Gerücht im Dorf: Der erste Frost kommt heute Nacht."}[t],trait:t,fits:r=>effectsOf(r.id).includes(t),bonus:.15}}
  return null;
 }
 const moodFactor=r=>{const m=mood();return m&&!safePractice()&&m.fits(r)?1+m.bonus:1};
 const moodHTML=()=>{const m=mood();return m?'<p class="day-mood"><span class="symbol">'+m.icon+'</span> '+m.text+(m.trait?" <b>Was "+m.trait+", bringt heute mehr.</b>":" <b>Was wärmt oder beruhigt, bringt heute mehr.</b>")+'</p>':""};
 return {fresh,normalize,state,has,keep,scroll,person,due,spawn,wishOf,judge,give,after,choose,remember,recall,tick,pick,act,mood,moodFactor,moodHTML};
})();
// Drei Menschen, denen der Laden etwas bedeutet. wait = Tage bis zum nächsten Schritt.
const PEOPLE={
 // Kutscher. Zählt alles zweimal, redet ungern über sich.
 dorian:{name:"Dorian",beats:[
  {text:"Eins. Eins. Stimmt. Ich zähle immer zweimal. … Frag nicht, für wen es ist. Noch nicht."},
  {text:"Eins. Eins. Es war für Ilvi, meine Tochter. Sie sagt, dein Zeug schmeckt nach Laterne. Das war ein Lob, glaube ich."},
  {wait:2,wish:["beruhigt","klärt"],ask:"Ilvi schläft nicht mehr. Drei Nächte. Ich habe zweimal gezählt. Sie sitzt am Fenster und hört etwas klingeln. Gib mir nichts Schweres. Etwas, das still macht und den Kopf klar lässt.",
   reply:{perfect:"Still und klar. Ja. Ich fahre heute langsam, damit nichts verschüttet.",fitting:"Gut. Ich gebe es ihr heute Abend. Dann setze ich mich dazu und zähle Schafe. Zweimal.",wrong:"Hm. Das riecht nicht nach Schlaf. Ich nehme es mit. Aber ich komme morgen noch einmal, ja?"}},
  {wait:2,text:w=>w.result==="perfect"?"Sie hat geschlafen, bis der Hahn heiser war. Das hier lag in der Truhe meiner Großmutter. Ich kann es nicht lesen. Du schon.":"Sie schläft wieder. Unruhig, aber sie schläft. Das hier lag in der Truhe meiner Großmutter. Vielleicht wird mit deiner Hilfe etwas Besseres daraus.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Ilvi will wissen, ob das Klingeln aus dem Wald kommt. Du warst dort. Was soll ich ihr sagen?",options:["Sag ihr die Wahrheit","Sag, es war der Wind"],answer:["Die Wahrheit. Gut. Sie fragt sowieso, bis man sie sagt.","Der Wind. Hm. Sie wird mich ansehen, wie sie mich immer ansieht."]},
  {wait:3,text:w=>w.choice===0?"Sie hat keine Angst mehr. Sie hat zwei Glocken gekauft. Eine hängt an ihrem Fenster, eine ist für dich. Damit der Wald weiß, dass jemand zuhört.":"Sie hat mir nicht geglaubt. Kinder hören, wenn man lügt. Trotzdem schickt sie dir dieses Bild. Das bist du. Das daneben ist der Wind, sagt sie.",gift:w=>{Folk.keep(w.choice===0?"bell":"drawing");return [w.choice===0?"♪ Ilvis Glocke für deine Theke":"✎ Ilvis Bild für deine Wand"]}}
 ]},
 // Bäckerin. Erklärt die Welt mit Teig, verschweigt, dass sie nichts mehr schmeckt.
 yara:{name:"Yara",beats:[
  {text:"Ein Laden braucht Zeit wie ein guter Teig. Deiner geht gerade erst auf. Das wird."},
  {text:"Probier du mein Brot und sag mir, ob Salz fehlt. … Nein, ich frage nur so. Bäcker fragen immer."},
  {wait:2,wish:["wärmt","klärt"],ask:"Ich sage es nur dir: Seit dem Winter schmecke ich nichts mehr. Ich backe aus dem Gedächtnis. Hast du etwas, das warm ist und den Nebel von der Zunge nimmt?",
   reply:{perfect:"Warte. … Da war etwas. Ganz hinten. Rauch? Nein. Kruste!",fitting:"Es kribbelt. Wie Hefe, kurz bevor sie sich entscheidet.",wrong:"Nichts. Aber warm in der Hand ist es. Ich komme wieder, wenn du noch eine Idee hast."}},
  {wait:3,text:w=>w.result==="perfect"?"Gestern habe ich geweint. Beim Zwiebelbrot! Ich habe die Zwiebeln geschmeckt. Hier, das stand hinten in meinem Backbuch. Dafür fehlte mir immer der Kessel.":"Salz schmecke ich wieder. Süß noch nicht. Man soll den Ofen nicht zu früh öffnen. Hier, das stand hinten in meinem Backbuch.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Soll ich den Leuten sagen, dass ich monatelang blind gebacken habe? Oder bleibt das unter uns?",options:["Erzähl es ihnen","Das bleibt unter uns"],answer:["Dann erzähle ich es. Mit Mehl im Gesicht glaubt man mir alles.","Unter uns. Wie ein Sauerteig. Den zeigt man auch nicht jedem."]},
  {wait:3,text:w=>w.choice===0?"Weißt du, was sie gesagt haben? „Das Brot war trotzdem gut.“ Ab heute steht jeden Morgen ein Korb bei dir. Wer etwas zu kauen hat, wartet lieber.":"Niemand hat etwas gemerkt. Fast niemand. Ab heute steht jeden Morgen ein Korb bei dir. Fürs Zuhören.",gift:()=>{Folk.keep("bread");return ["❧ Yaras Brotkorb: Kunden warten 10 s länger"]}}
 ]},
 // Bote. Immer in Eile, beendet fremde Sätze. Kann die Briefe nicht lesen, die er trägt.
 tarek:{name:"Tarek",beats:[
  {text:"Eins davon, schnell, ich muss … weiter, genau. Siehst du, du kannst das auch."},
  {text:"Sag mal, was steht hier drauf? Ich habe meine Brille … genau. Vergessen. Mühlenweg? Danke. Ich war gestern in der Mühlen… gasse."},
  {wait:2,wish:["kühlt","klärt"],ask:"Mein Kopf glüht vor lauter Straßen. Links, rechts, Brunnen, wieder links. Ich brauche etwas Kühles, das … ordnet. Genau.",
   reply:{perfect:"Oh. Still da drin. Alle Straßen liegen nebeneinander wie Besteck.",fitting:"Besser. Zwei Gassen streiten noch, aber besser.",wrong:"Jetzt sind es mehr Straßen. Interessant! Ich komme noch mal, ja?"}},
  {wait:2,text:"Ich sag es, bevor ich wieder renne: Ich habe keine Brille. Ich kann nicht lesen. Dieses Blatt trage ich seit Wochen herum, und es ist wohl … für dich. Genau.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Drei Briefe noch. Hilfst du mir?",options:["Ich bringe dir das Lesen bei","Ich lese sie dir vor"],answer:["Das dauert doch … ewig. … Na gut. Fangen wir mit T an.","Schneller, ja. Mühle, Schmiede, Brunnen. Im Kopf behalte ich alles."]},
  {wait:3,text:w=>w.choice===0?"T-a-r-e-k. Das habe ich an deinen Türrahmen geschrieben. Und am Hafen habe ich ein Schild gelesen: Die zahlen besser für Fernaufträge. Ich habe dich eingetragen!":"Kein Brief ist mehr falsch gelandet. Der Hafenmeister war so verblüfft, dass er dir jetzt mehr für Fernaufträge zahlt.",gift:w=>{Folk.keep("harbour");if(w.choice===0)Folk.keep("name");return ["▣ Tareks Kontakt: Fernaufträge bringen 10 % mehr Gold"]}}
 ]},
 // Nachtwache. Sagt immer „Alles ruhig“, auch wenn es nicht stimmt. Fürchtet sich im Dunkeln.
 noor:{name:"Noor",from:9,beats:[
  {text:"Alles ruhig. Das ist mein Satz. Ich sage ihn jede Nacht. Auch wenn er nicht stimmt."},
  {text:"Neun Straßen hin, neun zurück. Deine wäre die zehnte. Die zähle ich nicht mit. Frag nicht."},
  {wait:2,wish:["kühlt","beruhigt"],ask:"Mein Hals ist wund vom Stundenrufen. Und mein Herz ruft immer etwas schneller als ich. Hast du etwas Kühles, das ruhig macht?",
   reply:{perfect:"Ah. Das läuft hinunter wie Mondlicht an einer Regenrinne.",fitting:"Der Hals sagt danke. Das Herz überlegt noch.",wrong:"Hm. Jetzt krächze ich in einer anderen Farbe. Ich komme noch einmal vorbei."}},
  {wait:2,text:"Letzte Nacht habe ich Mitternacht gerufen, ohne zu krächzen. Zwei Leute haben sich beschwert, dass sie jetzt wissen, wie spät es ist. Hier, das lag im Wachhaus.",gift:()=>[Folk.scroll()]},
  {wait:2,when:()=>!!shop.cases?.done?.kerze,text:"Der Rat sucht jemanden für die Tagwache. Weniger dunkel, mehr Lohn. Was meinst du?",options:["Nimm den Tag","Bleib bei der Nacht"],answer:["Der Tag. Dann muss ich mir einen neuen Satz ausdenken. „Alles laut“ vielleicht.","Die Nacht. Ja. Jemand sollte dort sein, der weiß, wie sie sich anfühlt."]},
  {wait:3,text:w=>w.choice===0?"Bei Tag sieht das Dorf aus, als hätte es nie Angst gehabt. Ich verrate es nicht. Vom ersten Lohn ist das hier für dich.":"Ein Kind hat mich gefragt, ob ich mich fürchte. Ich habe Ja gesagt. Jetzt winkt es mir jede Nacht aus dem Fenster. Das hier hat es für dich gemalt. Es sind Sterne. Oder Kekse.",gift:w=>{if(w.choice===0){s.gold+=80;amountLedger("income",80);return ["◈ 80 Gold"]}Folk.keep("stars");s.rp+=20;return ["▥ Ein Sternenbild für deine Wand","⌬ 20 Forschung"]}}
 ]},
 // Schreibt Liebesbriefe für andere. Hat selbst noch nie einen bekommen.
 celia:{name:"Celia",from:13,beats:[
  {text:"Ich schreibe Liebesbriefe. Für andere. Drei Kupfer das Blatt, mit Tränen vier."},
  {text:"Gestern hat sich jemand in meinen Satz verliebt. Nicht in mich. Das passiert ständig."},
  {wait:2,wish:["belebt","klärt"],ask:"Vor mir liegt seit Tagen ein leeres Blatt und sieht zufrieden aus. Ich brauche etwas, das wach macht und Ordnung in die Wörter bringt.",
   reply:{perfect:"Oh! Da sind sie ja alle. Hintereinander. Und sie halten sich an den Händen.",fitting:"Drei Wörter sind schon wieder da. Zwei davon passen zusammen.",wrong:"Mir fällt jetzt ein sehr guter Einkaufszettel ein. Immerhin. Bis bald."}},
  {wait:2,text:"Der Brief ist fertig. Der Kunde hat geweint, seine Frau hat geweint, und ich habe vier Kupfer genommen. Das hier stand auf der Rückseite von meinem Löschblatt.",gift:()=>[Folk.scroll()]},
  {wait:2,text:"Ich habe einen Brief geschrieben, den niemand bestellt hat. Er ist von mir. Soll ich ihn abschicken?",options:["Schick ihn ab","Leg ihn in die Schublade"],answer:["Abschicken. Ohne Kupfer. Das ist ja unerhört. Ich gehe sofort, sonst gehe ich nie.","In die Schublade. Dort liegt es sich weich. Da liegen noch andere."]},
  {wait:3,text:w=>w.choice===0?"Es kam eine Antwort. Ein Einkaufszettel. Auf der Rückseite stand: „Ja. Wann?“ Ich schreibe jetzt fröhlichere Sachen. Zum Beispiel Anschläge für deinen Laden.":"Die Schublade klemmt. Ich glaube, sie hat ihn gelesen. Dafür habe ich jetzt Zeit für ehrliche Arbeit. Ich schreibe die Anschläge für deinen Laden.",gift:()=>{Folk.keep("notice");return ["▤ Celias Anschläge: Dorfaufträge bringen 15 % mehr Gold"]}}
 ]}
};
const KEEPSAKES={bell:"Ilvis Glocke",drawing:"Ilvis Bild",bread:"Yaras Brotkorb",harbour:"Tareks Kontakt",name:"Tareks Name am Türrahmen",cat:"Die graue Katze",glove:"Ein gerahmter Handschuh",vase:"Die Frostglocke im Topf",plaque:"Vier Namen auf der Tafel",fourth:"Das vierte Glas",doorlight:"Ein Licht vor der Tür",hours:"Noor ruft deinen Laden aus",stars:"Ein Bild voller Sterne",notice:"Celias Anschläge"};
const EVENTS=[
 {id:"cat",name:"Die graue Katze",src:"",text:"Eine graue Katze sitzt vor dem Kessel. Sie sieht hinein, als hätte sie dort etwas bestellt.",options:[{label:"Platz am Feuer anbieten",reply:"Sie dreht sich dreimal im Kreis. Beim zweiten Mal tritt sie auf dein Rezeptbuch."},{label:"Die Tür öffnen",reply:"Sie geht. Langsam. Es war ihre Idee, das ist wichtig."}],
  later:[{text:"Die Katze ist zurück. Sie hat eine Maus mitgebracht und legt sich ans Feuer, als hätte sie nie woanders gewohnt.",give:()=>{Folk.keep("cat");return ["♟ Die graue Katze wohnt jetzt bei dir"]}},{text:"Vor der Tür liegt ein Bündel Mondmoos mit kleinen Zahnabdrücken.",give:()=>{s.materials[0]=(s.materials[0]||0)+4;return ["+4 Mondmoos"]}}]},
 {id:"child",name:"Ein Mädchen",src:"assets/characters/niam.webp",text:"Meine Oma sagt, dein Licht hilft gegen dunkle Ecken. Ich habe nur einen Knopf. Es ist aber ein guter Knopf.",options:[{label:"Lebenslicht schenken",can:()=>avail(1)>0,need:"Du hast gerade kein Lebenslicht.",act:()=>{if(bag(1)>0)changeBag(1,-1);else shop.stock[1]--;shop.rep++},reply:"Du bekommst trotzdem den Knopf. Oma sagt, man bleibt niemandem etwas schuldig."},{label:"Den Knopf bewundern",reply:"Ja, nicht wahr? Er ist von einem Kapitän. Vielleicht."}],
  later:[{text:"Oma lässt grüßen. In allen vier Ecken ist es jetzt hell. Sie hat Plätzchen geschickt und es der ganzen Straße erzählt.",give:()=>{shop.rep+=2;return ["+2 Ruf"]}},{text:"Oma sagt, ich soll dir den Knopf zeigen, wenn er geputzt ist. Schau! Jetzt sieht man sogar den Anker.",give:()=>{s.rp+=5;return ["+5 Forschung"]}}]},
 {id:"glove",name:"Unter der Theke",src:"",text:"Unter der Theke liegt ein einzelner Handschuh. Er ist warm.",options:[{label:"An die Tür hängen",reply:"Er schaukelt ein wenig. Es zieht hier doch gar nicht."},{label:"In die Schublade legen",reply:"Du schließt die Schublade. Nach kurzem Zögern schiebst du einen Stuhl davor."}],
  later:[{text:"Der Handschuh ist weg. Am Haken hängt ein Beutel Münzen und ein Zettel: „Meine Hand hat euch zuerst gefunden.“",give:()=>{s.gold+=30;amountLedger("income",30);return ["◈ 30 Gold"]}},{text:"In der Schublade liegen jetzt zwei Handschuhe. Beide warm. Du rahmst sie lieber ein.",give:()=>{Folk.keep("glove");return ["▥ Ein Bild für deine Wand"]}}]},
 {id:"gust",name:"Ein Windstoß",src:"",text:"Ein Windstoß löscht alle Kerzen. Einen Augenblick lang hörst du den Laden atmen.",options:[{label:"Kerzen anzünden",reply:"Eine nach der anderen. Bei der letzten zögert die Flamme, dann bleibt sie."},{label:"Im Dunkeln lauschen",act:()=>{s.rp+=6},reply:"Der Kessel summt eine Melodie. Drei Töne, dann eine Pause. Du schreibst sie auf. +6 Forschung"}]},
 {id:"cart",name:"Nahla",src:"assets/characters/nahla.webp",text:"Mein Karren steckt fest, direkt vor deiner Tür. Hast du zwei Hände frei?",options:[{label:"Anpacken",act:()=>{s.materials[1]=(s.materials[1]||0)+5},reply:"Hauruck! … Da ist mir glatt ein Beutel Sternensalz heruntergefallen. Behalt ihn, ich habe nichts gesehen. +5 Sternensalz"},{label:"Aus der Tür anfeuern",reply:"Danke. Sehr. Der Karren hat sich gerührt. Vor Rührung, vermutlich."}]},
 {id:"letter",name:"Ein Brief",src:"",when:()=>(shop.night?.done?.length||0)>0,text:"Auf der Theke liegt ein Brief. Deine Handschrift. Du hast ihn nicht geschrieben.",options:[{label:"Lesen",act:()=>{s.rp+=10},reply:"„Vergiss die Milch für die Katze. Und dreh dich im Wald nicht um, wenn sie deinen Namen richtig ausspricht.“ +10 Forschung"},{label:"Ins Feuer legen",reply:"Er brennt nicht sofort. Es sieht aus, als lese das Feuer ihn erst zu Ende."}]},
 {id:"painter",name:"Eine Malerin",src:"",when:()=>shop.day>=8,text:"Dein Fenster wirft einen schönen Schatten auf den Hof. Darf ich ihn mitnehmen?",options:[{label:"Nimm ihn mit",reply:"Sie rollt ein Blatt aus, zeichnet lange und sagt dann „Danke“ zum Fenster."},{label:"Der Schatten bleibt hier",reply:"Verständlich. Man gewöhnt sich ja an seine Schatten."}],
  later:[{text:"Im Gasthaus hängt jetzt ein Bild von deinem Fenster. Alle fragen, wem das Licht gehört.",give:()=>{shop.rep+=3;return ["+3 Ruf"]}},{text:"Sie hat stattdessen deinen Kessel gemalt. Von unten. Dort steht etwas eingeritzt, das du noch nie gesehen hast.",give:()=>{s.rp+=8;return ["+8 Forschung"]}}]},
 {id:"snow",name:"Zwei Nachbarn",src:"",when:()=>shop.day>=11,text:"„Der Ast gehört mir, er wächst in meinem Garten!“ – „Aber die Äpfel fallen in meinen!“ Beide sehen dich an.",options:[{label:"Dem, der sie aufhebt",reply:"Sie rennen gleichzeitig los. In der Tür bleiben sie stecken."},{label:"Macht Kuchen daraus",reply:"Darauf ist noch niemand gekommen. Man hört, wie sie sich über Zimt streiten."}],
  later:[{text:"Der Ast ist leer, und beide haben Rückenschmerzen. Sie haben dir einen Korb hingestellt. Darunter liegt Silber. Für die Mühe.",give:()=>{s.gold+=35;amountLedger("income",35);return ["◈ 35 Gold"]}},{text:"Sie backen jetzt jeden Freitag. Zusammen. Es ist sehr laut und riecht wunderbar. Das ganze Dorf weiß, wessen Idee das war.",give:()=>{shop.rep+=2;return ["+2 Ruf"]}}]},
 {id:"moth",name:"Eine Motte",src:"",when:()=>shop.day>=14,text:"Eine Motte, groß wie deine Hand, sitzt auf der hellsten Flasche. Sie bewegt die Flügel im Takt des Kessels.",options:[{label:"Das Licht löschen",reply:"Sie wartet im Dunkeln. Du auch. Einer von euch summt."},{label:"Die Flasche ans Fenster stellen",reply:"Sie fliegt nicht hinaus. Aber draußen fliegen jetzt andere heran, um zuzusehen."}],
  later:[{text:"Die Motte ist weg. Auf der Flasche liegt Staub, der nicht aus diesem Raum stammt.",give:()=>{if(unlocked(3)){s.materials[3]=(s.materials[3]||0)+4;return ["+4 Nebelkristall"]}s.rp+=8;return ["+8 Forschung"]}},{text:"Am Morgen kleben sieben Flügelabdrücke am Glas. Wenn man sie abzeichnet, ergeben sie eine Formel.",give:()=>{s.rp+=10;return ["+10 Forschung"]}}]},
 {id:"coin",name:"Auf der Theke",src:"",when:()=>shop.day>=17,text:"Jemand hat mit einer viel zu großen Münze bezahlt. Auf der Rückseite ist dein Laden abgebildet. Mit einem Fenster mehr.",options:[{label:"Hinterherlaufen",reply:"Auf der Straße ist niemand. Nur ein Fenster, das eben noch offen war."},{label:"Auf der Theke liegen lassen",reply:"Du legst sie hin. Sie dreht sich noch eine Weile. Länger als eine Münze sollte."}],
  later:[{text:"Eine Frau bedankt sich, weil du ihr nachgelaufen bist. Sie war gestern gar nicht hier. Sie erzählt es trotzdem allen.",give:()=>{shop.rep+=2;return ["+2 Ruf"]}},{text:"Am Morgen liegen zwei Münzen dort. Die zweite ist ganz gewöhnlich. Du bist erleichtert.",give:()=>{s.gold+=40;amountLedger("income",40);return ["◈ 40 Gold"]}}]}
];
// --- Dorf: Jeder sagt etwas anderes, je nachdem, was gerade passiert ist. ---
function villageLines(name){
 const ilvi=Mission.done(shop)?shop.mission.flower:null,done=shop.story?.done||[],night=shop.night?.done||[],rain=Ambience.rainy(shop),a=shop.story?.active,cases=shop.cases?.done||{},tale=(shop.lights?.tale?.length||0)===3,L=[],add=(ok,t)=>{if(ok)L.push(t)};
 if(name==="Mira"){
  add(ilvi==="whole","Im Glockenhain ist es jetzt so still, dass ich dort niesen musste. Nur damit etwas passiert.");
  add(ilvi==="blossom","Im Glockenhain läutet eine Blume. Ich läute nicht zurück. Ich nicke.");
  add(night.length>=3,"Ich zähle nur noch Tage, die schön waren. Heute zählt.");
  add(night.length===1||night.length===2,"Sag niemandem, dass ich nachts Licht brauche. Ich sage es nur dir, weil du auch welches brauchst.");
  add(a?.id==="lantern","Die Laterne? Geh nur. Ich warte hier. Ich warte gern. Es ist nur … geh bald.");
  add(done.includes("lantern"),"Letzte Nacht bin ich den Waldweg gegangen. Den ganzen. Ohne zu rennen.");
  add(done.includes("roots"),"An der Esche ist ein Blatt, das aussieht wie ein Ohr. Ich habe ihm Guten Morgen gesagt.");
  add(rain,"Regen riecht nach Büchern, die man draußen vergessen hat. Ich mag das.");
  add(shop.day<6,"Ich bringe allen etwas mit, dann merkt keiner, dass ich eigentlich nur schauen will, ob sie da sind.");
  add(cases.glaeser==="tell","Veit steht jetzt manchmal auf dem Platz. Er grüßt mich zuerst. Das schaffen nur wenige.");
  add(Folk.has("cat"),"Die graue Katze hat mir erzählt, dass du schnarchst. Nein. Sie hat nur so geschaut.");
  add(tale,"Die Kinder spielen die Geschichte vom Lichterabend nach. Keiner will die Tür sein. Ich war die Tür.");
  add(true,"Ich habe heute siebzehn Schnecken gegrüßt. Eine hat gewartet.");
  add(true,"Wenn du Moos schneidest, lass die Mitte stehen. Die Mitte erinnert sich.");
  add(shop.rep>=12,"Drei Leute haben mich nach deinem Laden gefragt. Ich habe allen einen anderen Weg erklärt. Damit sie ankommen, muss man sie suchen lassen.");
 }
 if(name==="Lior"){
  add(a?.id==="roots","Beide Außenbecken gleich hoch, hat mein Lehrer gesagt. Oder war es die Suppe? Nein, die Becken.");
  add(done.includes("roots"),"Die Esche treibt! Ich habe ihr einen Vortrag gehalten, vierzig Minuten. Sie hat nicht unterbrochen.");
  add(done.includes("lantern"),"Seit die Laterne brennt, finde ich meine eigenen Abkürzungen nicht mehr. Bei Licht sind es Umwege.");
  add(night.length>0,"Im Nebel klimpert nachts etwas. Botanisch ist das nicht zu erklären. Ich habe es versucht.");
  add(rain,"Bei Regen öffnet das Moos kleine Münder. Schau nicht zu genau hin, es ist schüchtern.");
  add(s.campaign.seeds.includes(5),"Silberwurzel in deinem Beet! Unter Unkraut! Die Natur versteckt ihr Bestes immer dort, wo man fegen müsste.");
  add(!!ilvi,"Dorians Tochter hat mich gefragt, ob Blumen zuhören. Ich habe eine Stunde geantwortet. Sie hat bis zum Schluss aufgepasst. Glaube ich.");
  add(cases.glaeser==="tell","Ein vierter Name auf der Tafel! Ich muss meinen ganzen Rundgang umschreiben. Endlich.");
  add(!!cases.kerze,"Seit vor deiner Tür alles geklärt ist, liege ich nachts anders wach. Auf der linken Seite.");
  add(shop.rep>=25,"Ich führe Reisende jetzt an deinem Laden vorbei. Auf dem Umweg. Der Umweg ist das Schöne daran.");
  add(true,"Ich kenne jede Abkürzung. Fast jede. Von der fast jeden erzähle ich ein andermal.");
  add(true,"Nebelkristall schmeckt nach Metall. Frag nicht, warum ich das weiß.");
 }
 if(name==="Nahla"){
  add(!!ilvi,"Dorian hat bei mir gekauft und nur einmal gezählt. Einmal! Ich habe ihm vor Schreck Rabatt gegeben.");
  add(rain,"Kundschaft? Bei dem Wetter? Dann verkaufe ich heute eben Regen. Der ist frisch.");
  add(gardenState().built,"Du baust selbst an? Gut. Dann kaufst du bei mir nur noch, was sich nicht gießen lässt.");
  add(cases.glaeser==="tell","Großmutter hatte recht mit dem Mädchen an der Glocke. Und mit dem vierten Namen. Ich hätte ihr Rabatt geben sollen.");
  add(Folk.has("harbour"),"Tarek bringt mir jetzt die richtigen Briefe. Ich vermisse die falschen ein wenig. Die waren spannender.");
  add(Folk.has("notice"),"Celia hat mir ein Schild geschrieben: Frisch. Nur das eine Wort. Drei Leute haben davor geseufzt.");
  add(shop.rep>=25,"Seit dein Laden so bekannt ist, fragen mich die Leute, ob mein Salz von dir ist. Dein Salz ist von mir!");
  add(shop.day%2===0,"Glutstein immer unten in die Tasche. Oben brennt er dir ein Loch in die Laune.");
  add(true,"Frische Ware kommt jeden Morgen. Ich auch, aber weniger frisch.");
  add(true,"Wer handelt, verliert. Wer gar nicht fragt, verliert auch. Also frag wenigstens freundlich.");
  add(Folk.has("bread"),"Yara hat wieder gelacht. Beim Backen! Man hört es bis hierher.");
 }
 if(name==="Veit"){
  add(rain,"Regen. Heute bleibt er, wo er hingehört.");
  add(true,"Jemand hat mich nach dem Weg gefragt. Ich kannte ihn noch.");
  add(true,"Ich lese die Tafel jetzt nur noch jeden zweiten Tag.");
  add(true,"Dein Kessel zieht nach links. Meiner auch. Das liegt am Haus.");
 }
 if(name==="Bran"){
  add(!!ilvi,"Dorian wollte ein Schloss für Ilvis Tür. Dann hat er es umgetauscht. Gegen ein Fenster, das leichter aufgeht.");
  add(villageState().annex>0,"Das Lagerhaus hält. Wenn es knarrt, ist es zufrieden.");
  add(shop.rep>=8&&!villageState().annex,"Du brauchst Platz. Ich sehe das an deinem Rucksack. Komm abends, dann reden wir.");
  add(rain,"Regen zeigt jedes Loch im Dach. Ehrlichster Lehrling, den ich je hatte.");
  add(done.includes("lantern"),"Die alte Laterne brennt? Die hat mein Großvater gebaut. Eine Schraube fehlt. Er hat sie in der Tasche gelassen.");
  add(cases.glaeser==="tell","Den vierten Namen auf der Tafel habe ich nachgezogen. Der Stein war weicher als bei den anderen drei.");
  add(shop.rep>=25,"So viele Leute auf deiner Diele. Sie knarrt jetzt zweistimmig. Lass sie. Das ist selten.");
  add(Dorf.heard("bank")>=5,"Auf der Bank sitzt ständig jemand. Immer ganz links. Rechts ist frei, sagen sie, da sei besetzt.");
  add(true,"Miss zweimal, säge einmal, fluche nach Bedarf.");
  add(true,"Dein Laden steht ein wenig schief. Das habe ich so gebaut. Gerade Häuser haben nichts zu erzählen.");
 }
 return L;
}
function villageTalk(name){if(CaseUI.talk(name))return "";const own=Dorf.talk(name);if(own)return own;const L=villageLines(name),f=Folk.state(),i=f.said[name]||0;f.said[name]=i+1;const t=L[i%L.length];Talk.say(name,Characters.src(name),t,{actions:Dorf.bye(name)});save();return t}
