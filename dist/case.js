"use strict";
// Spurensuche: Fundstücke, Gespräche und Orte ergeben zusammen eine Antwort.
// Reine Regeln und Texte. Anzeige und Orte in der Welt: case-ui.js.
const CASES={
 glaeser:{title:"Vier Gläser",person:"Ruben",icon:"♢",day:8,
  question:"Wer trug welches Glas, und wohin ging der Weg?",
  rows:[["hedda","Hedda"],["osric","Osric"],["juna","Juna"],["veit","V…"]],
  cols:[
   {id:"glass",label:"Glas",options:[["red","Roter Satz"],["white","Weiße Krusten"],["blue","Blauer Rand"],["full","Noch voll"]]},
   {id:"place",label:"Ort",options:[["mist","Nebelpfad"],["river","Am Fluss"],["bell","Dorfglocke"],["shop","Laden"]]}],
  answer:{hedda:{glass:"red",place:"mist"},osric:{glass:"white",place:"river"},juna:{glass:"blue",place:"bell"},veit:{glass:"full",place:"shop"}},
  clues:{
   diele:{name:"Die dritte Diele",where:"Im Laden",hint:"Im Laden knarrt eine Diele nicht mehr.",note:"Vier Gläser im Tuch: eines mit rotem Satz, eines mit weißen Krusten, eines mit blauem Rand, eines noch voll. Auf dem Zettel steht: „Wer in die Kälte geht, trinkt warm. Wer laufen muss, trinkt kühl. Wer steuert, braucht klare Augen. Wer bleibt, braucht nichts.“"},
   tafel:{name:"Die Gedenktafel",where:"Auf dem Dorfplatz",hint:"Im Dorf steht die Nacht in Stein.",note:"„Drei haben geholfen: Hedda, Osric, Juna. Einer lief davon.“ Der vierte Name ist weggemeißelt. Nur ein V ist noch zu ahnen."},
   nahla:{name:"Nahla erinnert sich",where:"Am Dorfmarkt",hint:"Nahlas Familie wohnt schon lange am Platz.",note:"An der Dorfglocke stand ein Mädchen. Sie war den ganzen Weg vom Laden gerannt und keuchte wie ein Blasebalg."},
   bran:{name:"Brans Werkbank",where:"Beim Baumeister",hint:"Bran wirft nichts weg, was einmal nützlich war.",note:"Osrics halbes Ruder hängt bei Bran. Osric fuhr in jener Nacht viermal, im Dunkeln, ohne einen Stein zu treffen."},
   laterne:{name:"Scheibe im Moos",where:"Auf dem Nebelpfad",hint:"Auf dem Nebelpfad hat jemand lange gewartet.",note:"Im Ruß einer Laternenscheibe: „H. war hier. Finger taub. Licht brennt. Sie kommen.“"},
   brief:{name:"Ein Brief von J.",where:"Im Briefkasten",hint:"Wer viel fragt, bekommt irgendwann Post.",after:4,notice:"Im Briefkasten klappert etwas.",note:"J. schreibt: Als sie losrannte, stand Veit noch am Kessel. „Wenn der ausgeht, haben die im Boot nichts Warmes.“ Später stand das Wasser bis zur Theke, und er war fort."},
   hand:{name:"Rubens Hand",where:"Im Laden",hint:"Sieh dir an, wer die Frage stellt.",needs:"brief",note:"Über Rubens Handfläche läuft eine alte Narbe. Sie ist so rund wie ein Kesselrand."}},
  think:["Der Zettel erklärt die Gläser. Die Orte erklären, wer sie trank.","Überlege, was jeder Rohstoff bewirkt: Was wärmt, was klärt, was kühlt?","Beginne mit dem, der bleiben musste. Danach mit dem, der im Dunkeln steuerte."],
  reward:{gold:120,rp:30,rep:6}},
 kerze:{title:"Die Kerze vor der Tür",person:"Noor",icon:"☼",day:14,after:"glaeser",
  question:"Drei Leute waren nachts an deiner Tür. Wer war wann da, und was blieb zurück?",
  rows:[["yara","Yara"],["tarek","Tarek"],["noor","Noor"]],
  cols:[
   {id:"time",label:"Zeit",options:[["midnight","Um Mitternacht"],["cock","Vor dem ersten Hahn"],["dawn","Im Morgengrauen"]]},
   {id:"trace",label:"Spur",options:[["flour","Mehl"],["mud","Schlamm"],["wax","Wachs"]]}],
  answer:{yara:{time:"cock",trace:"flour"},tarek:{time:"dawn",trace:"mud"},noor:{time:"midnight",trace:"wax"}},
  clues:{
   stummel:{name:"Der Kerzenstummel",where:"Im Hof, vor der Ladentür",hint:"Sieh nach, was auf der Schwelle steht.",note:"Auf der Schwelle: ein Tropfen Wachs, etwas Mehl und getrockneter Schlamm. So eine Kerze brennt sechs Stunden. Beim Öffnen war sie gerade ausgegangen."},
   nahla:{name:"Nahla steht früh auf",where:"Am Dorfmarkt",hint:"Wer Markt macht, sieht, wer vor ihm wach ist.",note:"Vor dem ersten Hahn ist nur Yara unterwegs. Ihr Korb staubt wie ein Wintertag."},
   bran:{name:"Bran und die Pfütze",where:"Beim Baumeister",hint:"Bran ärgert sich jeden Morgen über dieselbe Sache.",note:"Im Morgengrauen läuft Tarek am Bauhof vorbei. Immer durch die Pfütze."},
   lior:{name:"Lior schläft schlecht",where:"Auf dem Dorfplatz",hint:"Wer nicht schlafen kann, hört die Stunden.",note:"Um Mitternacht ruft Noor die Stunde aus. Vor deinem Laden wird sie leise."}},
  think:["Jede Spur auf der Schwelle gehört zu einer anderen Arbeit.","Wer backt, wer rennt, wer ein Licht trägt?","Rechne zurück: Wann muss die Kerze angezündet worden sein?"],
  reward:{gold:90,rp:25,rep:4}},
 // Der große Fall. Regeln der Lösung und der Beweis, dass es nur eine gibt: tests/teile/spur.cjs.
 dinge:{title:"Fünf Dinge fehlen",person:"Tarek",icon:"▤",day:20,after:"kerze",
  question:"In einer Nacht verschwanden fünf Dinge. Wer trug was, und wann?",
  last:"Die Tafel stimmt. Aber wohin ging das alles?",
  rows:[["nahla","Nahla"],["bran","Bran"],["yara","Yara"],["dorian","Dorian"],["noor","Noor"]],
  cols:[
   {id:"thing",label:"Trug",options:[["cloth","Tischtuch"],["bench","Bank"],["pot","Topf"],["lamp","Laterne"],["bell","Glocke"]]},
   {id:"hour",label:"Stunde",options:[["10","Um zehn"],["11","Um elf"],["12","Um zwölf"],["1","Um eins"],["2","Um zwei"]]}],
  answer:{nahla:{thing:"lamp",hour:"11"},bran:{thing:"bell",hour:"1"},yara:{thing:"bench",hour:"2"},dorian:{thing:"pot",hour:"10"},noor:{thing:"cloth",hour:"12"}},
  clues:{
   zettel:{name:"Tareks halber Zettel",where:"Bei Tarek im Laden",hint:"Tarek hat noch etwas in der Tasche.",note:"„Kommt einzeln, zu jeder Stunde einer. Der Erste um zehn, der Letzte um zwei. Jeder trägt ein Ding. Nichts Eigenes, das fällt auf. Nehmt es euch von den anderen vieren. Und wenn euch jemand fragt –“ Hier ist das Papier abgerissen."},
   liste:{name:"Vermisst",where:"Am Schwarzen Brett",hint:"Was im Dorf fehlt, steht im Dorf geschrieben.",note:"„Vermisst: Nahlas Tischtuch. Brans Bank. Yaras Topf. Dorians Laterne. Noors Glocke.“ Darunter steht fünfmal, in fünf Handschriften: „Eilt nicht.“"},
   sims:{name:"Geld am Fenster",where:"An Yaras Fenster im Dorf",hint:"Wer etwas nimmt, lässt manchmal etwas da.",note:"Wo sonst Yaras Topf steht, liegen zwei gleiche Stapel Münzen. Auf einem Zettel daneben: „Leihgebühr. Gezählt.“ Und darunter: „Noch einmal gezählt.“"},
   lior:{name:"Lior sah ein Gespenst",where:"Auf dem Dorfplatz",hint:"Wer nicht schlafen kann, steht am Fenster.",note:"Lior sagt: „Ein Gespenst ging über den Platz, weiß bis zum Boden. An jeder dunklen Ecke blieb es stehen und holte Luft. Lange davor kam ein Licht vorbei. Eine Laterne, ganz ohne Kutsche.“"},
   nahla:{name:"Was Nahla sagt",where:"Am Dorfmarkt",hint:"Frag jeden, dem etwas fehlt.",note:"Nahla sagt: „Ich war um zehn unterwegs, als Allererste. Na und? Ich habe Petersilie gesucht. Und Tarek war es nicht. Der kann nicht leise.“"},
   bran:{name:"Was Bran sagt",where:"Beim Baumeister",hint:"Frag jeden, dem etwas fehlt.",note:"Bran sagt: „Gut. Ich gebe es zu. Dorians Laterne, das war ich. Schreib es auf, dann ist Ruhe.“"},
   yara:{name:"Was Yara sagt",where:"Auf dem Dorfplatz, bei Tag",daytime:true,hint:"Die Bäckerin schläft abends schon. Komm bei Tag.",note:"Yara sagt: „Ich habe geschlafen wie ein Teig. Aber Nahla ging vorbei. Sie hatte etwas unter der Schürze, nicht größer als ein Brotlaib.“"},
   dorian:{name:"Was Dorian sagt",where:"Auf dem Dorfplatz",hint:"Der Kutscher wartet im Dorf auf seine Laterne.",note:"Dorian sagt: „Eins. Eins. Ich zähle immer zweimal. Ich war die ganze Nacht zu Hause. Bran kam erst nach Noor vorbei. Seine Stiefel knarren auch zweimal.“"},
   noor:{name:"Was Noor sagt",where:"Auf dem Dorfplatz, nach Feierabend",evening:true,hint:"Die Nachtwache schläft am Tag. Komm nach Feierabend ins Dorf.",note:"Noor sagt: „Ich habe nichts getragen. Ich stehe auch nur zufällig unter der einzigen Lampe. Aber Yara war die Letzte. Nach ihr kam nur noch der Hahn.“"},
   rillen:{name:"Zwei Rillen",where:"In deinem Hof",hint:"Manche Spur beginnt vor der eigenen Tür.",note:"Zwei lange Rillen im Moos zwischen den Steinen. Hier wurde etwas Schweres gezogen. Es kam vom Dorf. Mitten in deinem Hof hören die Rillen auf."},
   rest:{name:"Die andere Hälfte",where:"Auf der Waldlichtung",hint:"Der Wind trägt Papier gern zwischen die Bäume.",after:7,notice:"Zwischen den Bäumen hinter dem Hof flattert etwas Helles.",note:"„– dann lügt über euch selbst, so viel ihr wollt. Über die anderen sagt ihr die Wahrheit. Ein Dorf muss sich auf etwas verlassen können. Stellt alles dorthin, wo die ganze Nacht ein Licht brennt und nie jemand sitzt. Wer bleibt, braucht nichts? Das stimmt nicht.“ Die Schrift ist Celias. Aber Celia schreibt immer für andere."},
   plane:{name:"Unter der Plane",where:"In deinem Hof",solved:true,hint:"Wo brennt die ganze Nacht ein Licht, und niemand sitzt je dort?",tips:["Wo brennt die ganze Nacht ein Licht, und niemand sitzt je dort?","Die Rillen kommen vom Dorf. Sieh nach, wo sie aufhören.","Da steht etwas herum, das du nie bestellt hast. Du gehst jeden Morgen daran vorbei."],note:"Alles ist da: Tischtuch, Bank, Topf, Laterne, Glocke. Dazu ein langer Tisch und Teller. Acht gehören zusammen. Der neunte ist aus Zinn. Er ist nass, die anderen nicht."}},
  think:["Irgendjemand lügt. Lies beide Hälften vom Zettel noch einmal.","Dreh um, was jeder über sich selbst sagt. Was er über andere sagt, lass stehen.","Fang mit den Dingen an. Bran gibt etwas zu. Was heißt das, wenn er lügt?"],
  reward:{gold:160,rp:40,rep:6}}
};
const Case=(()=>{
 const IDS=Object.keys(CASES),int=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({open:"",clues:[],rows:{},locked:[],marks:{},help:0,done:{},visit:null,day:0});
 const choices={glaeser:["tell","keep"],kerze:["light","walk"],dinge:["yard","square"]};
 function normalize(raw){
  const c=fresh();if(!raw||typeof raw!=="object")return c;
  if(raw.done&&typeof raw.done==="object")for(const id of IDS)if(choices[id].includes(raw.done[id]))c.done[id]=raw.done[id];
  if(IDS.includes(raw.open)&&!c.done[raw.open]){c.open=raw.open;const q=CASES[c.open];
   c.clues=[...new Set(Array.isArray(raw.clues)?raw.clues:[])].filter(k=>Object.hasOwn(q.clues,k));
   for(const [r] of q.rows){const v=raw.rows?.[r],row={};for(const col of q.cols)if(col.options.some(o=>o[0]===v?.[col.id]))row[col.id]=v[col.id];c.rows[r]=row}
   c.locked=[...new Set(Array.isArray(raw.locked)?raw.locked:[])].filter(r=>q.answer[r]&&right(q,c.rows,r));
   if(raw.marks&&typeof raw.marks==="object")for(const [r] of q.rows)for(const col of q.cols)for(const [o] of col.options){const k=r+":"+col.id+":"+o;if(raw.marks[k])c.marks[k]=true}
   c.help=Math.min(9,int(raw.help))}
  const v=raw.visit;if(v&&IDS.includes(v.id)&&c.done[v.id])c.visit={id:v.id,day:int(v.day)};
  c.day=int(raw.day);return c;
 }
 const state=shop=>shop.cases??=fresh();
 const active=shop=>CASES[state(shop).open]||null;
 const right=(q,rows,r)=>q.cols.every(c=>rows[r]?.[c.id]===q.answer[r][c.id]);
 // Der nächste Fall. Er wartet geduldig und drängt sich nie in eine andere Geschichte.
 function offer(shop,extra=()=>true){
  const c=state(shop);if(c.open||c.visit||Mission.active(shop)||Night.active(shop)||!shop.story?.done?.includes("lantern"))return null;
  const id=IDS.find(k=>!c.done[k]);if(!id)return null;const q=CASES[id];
  return shop.day>=q.day&&(!q.after||c.done[q.after])&&shop.day>=(c.day||0)&&extra(id)?id:null;
 }
 function start(shop,id){const c=state(shop);if(c.open||c.done[id]||!CASES[id])return false;Object.assign(c,{open:id,clues:[],locked:[],marks:{},help:0,rows:Object.fromEntries(CASES[id].rows.map(([r])=>[r,{}]))});return true}
 const has=(shop,k)=>state(shop).clues.includes(k);
 // Ein Fund ist erst da, wenn die Spur zu ihm führt.
 function open(shop,k){const q=active(shop),x=q?.clues[k];return !!x&&!has(shop,k)&&(!x.after||state(shop).clues.length>=x.after)&&(!x.needs||has(shop,x.needs))&&(!x.solved||solved(shop))}
 function find(shop,k){if(!open(shop,k))return false;state(shop).clues.push(k);state(shop).help=0;return true}
 const board=shop=>{const q=active(shop);return !!q&&state(shop).clues.length>=2};
 // Bestätigt wird immer nur im Paar. So verrät kein einzelner Versuch eine Zeile.
 function set(shop,r,col,value){
  const q=active(shop),c=state(shop);if(!q||!board(shop)||!q.answer[r]||c.locked.includes(r))return null;
  const cc=q.cols.find(x=>x.id===col);if(!cc)return null;
  if(cc.options.some(o=>o[0]===value)){c.rows[r][col]=value;delete c.marks?.[r+":"+col+":"+value]}else delete c.rows[r][col];
  const free=q.rows.map(x=>x[0]).filter(x=>!c.locked.includes(x)),good=free.filter(x=>right(q,c.rows,x));
  if(good.length>=Math.min(2,free.length)){c.locked.push(...good);return c.locked.length===q.rows.length?"solved":"locked"}
  return free.every(x=>q.cols.every(y=>c.rows[x][y.id]))?"open":"set";
 }
 // Ausschließen ist nur eine Notiz. Es bestätigt nichts und verrät nichts.
 function strike(shop,r,col,value){
  const q=active(shop),c=state(shop);if(!q||!board(shop)||!q.answer[r]||c.locked.includes(r)||!q.cols.find(x=>x.id===col)?.options.some(o=>o[0]===value))return null;
  const k=r+":"+col+":"+value;c.marks??={};if(c.marks[k]){delete c.marks[k];return false}c.marks[k]=true;if(c.rows[r][col]===value)delete c.rows[r][col];return true;
 }
 const solved=shop=>{const q=active(shop);return !!q&&state(shop).locked.length===q.rows.length};
 const missing=shop=>{const q=active(shop);return q?Object.keys(q.clues).filter(k=>!has(shop,k)):[]};
 // Bereit für das letzte Gespräch: alles zugeordnet und alles gefunden.
 const ready=shop=>solved(shop)&&!missing(shop).length;
 function finish(shop,choice){
  const c=state(shop),id=c.open,q=active(shop);if(!q||!ready(shop)||!choices[id].includes(choice))return null;
  c.done[id]=choice;Object.assign(c,{open:"",clues:[],rows:{},locked:[],marks:{},help:0,visit:{id,day:shop.day+3},day:shop.day+5});return q.reward;
 }
 const visiting=shop=>{const v=state(shop).visit;return v&&shop.day>=v.day&&!Mission.active(shop)&&!Night.active(shop)?v.id:null};
 function visited(shop){const v=visiting(shop);if(!v)return null;state(shop).visit=null;return v}
 // Hilfe in drei Stufen: wo suchen, wie denken, was genau vergleichen. Nie die Zuordnung selbst.
 function hint(shop){
  const q=active(shop),c=state(shop);if(!q)return "";
  // Zuerst, was jetzt erreichbar ist: Manche trifft man nur bei Tag, manche nur nach Feierabend.
  const now=k=>q.clues[k].evening?!!shop.evening:q.clues[k].daytime?!shop.evening:true,left=Object.keys(q.clues).filter(k=>open(shop,k)),next=left.find(now)||left[0];
  c.help=Math.min(9,c.help+1);
  if(q.clues[next]?.tips)return q.clues[next].tips[Math.min(2,c.help-1)];
  if(next)return c.help===1?q.clues[next].hint:c.help===2?q.clues[next].where+" findest du noch etwas.":q.clues[next].name+" · "+q.clues[next].where+".";
  if(solved(shop))return "Alles passt zusammen. "+q.person+" wartet auf deine Antwort.";
  return q.think[Math.min(2,c.help-1)];
 }
 return Object.freeze({fresh,normalize,state,active,offer,start,has,open,find,board,set,strike,solved,ready,missing,finish,visiting,visited,hint,IDS});
})();
