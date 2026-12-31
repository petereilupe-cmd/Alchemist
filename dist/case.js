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
   brief:{name:"Ein Brief von J.",where:"Im Briefkasten",hint:"Wer viel fragt, bekommt irgendwann Post.",after:4,note:"J. schreibt: Als sie losrannte, stand Veit noch am Kessel. „Wenn der ausgeht, haben die im Boot nichts Warmes.“ Später stand das Wasser bis zur Theke, und er war fort."},
   hand:{name:"Rubens Hand",where:"Im Laden",hint:"Sieh dir an, wer die Frage stellt.",needs:"brief",note:"Über Rubens Handfläche läuft eine alte Narbe. Sie ist so rund wie ein Kesselrand."}},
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
  reward:{gold:90,rp:25,rep:4}}
};
const Case=(()=>{
 const IDS=Object.keys(CASES),int=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({open:"",clues:[],rows:{},locked:[],help:0,done:{},visit:null,day:0});
 const choices={glaeser:["tell","keep"],kerze:["light","walk"]};
 function normalize(raw){
  const c=fresh();if(!raw||typeof raw!=="object")return c;
  if(raw.done&&typeof raw.done==="object")for(const id of IDS)if(choices[id].includes(raw.done[id]))c.done[id]=raw.done[id];
  if(IDS.includes(raw.open)&&!c.done[raw.open]){c.open=raw.open;const q=CASES[c.open];
   c.clues=[...new Set(Array.isArray(raw.clues)?raw.clues:[])].filter(k=>Object.hasOwn(q.clues,k));
   for(const [r] of q.rows){const v=raw.rows?.[r],row={};for(const col of q.cols)if(col.options.some(o=>o[0]===v?.[col.id]))row[col.id]=v[col.id];c.rows[r]=row}
   c.locked=[...new Set(Array.isArray(raw.locked)?raw.locked:[])].filter(r=>q.answer[r]&&right(q,c.rows,r));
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
 function start(shop,id){const c=state(shop);if(c.open||c.done[id]||!CASES[id])return false;Object.assign(c,{open:id,clues:[],locked:[],help:0,rows:Object.fromEntries(CASES[id].rows.map(([r])=>[r,{}]))});return true}
 const has=(shop,k)=>state(shop).clues.includes(k);
 // Ein Fund ist erst da, wenn die Spur zu ihm führt.
 function open(shop,k){const q=active(shop),x=q?.clues[k];return !!x&&!has(shop,k)&&(!x.after||state(shop).clues.length>=x.after)&&(!x.needs||has(shop,x.needs))}
 function find(shop,k){if(!open(shop,k))return false;state(shop).clues.push(k);state(shop).help=0;return true}
 const board=shop=>{const q=active(shop);return !!q&&state(shop).clues.length>=2};
 // Bestätigt wird immer nur im Paar. So verrät kein einzelner Versuch eine Zeile.
 function set(shop,r,col,value){
  const q=active(shop),c=state(shop);if(!q||!board(shop)||!q.answer[r]||c.locked.includes(r))return null;
  const cc=q.cols.find(x=>x.id===col);if(!cc)return null;
  if(cc.options.some(o=>o[0]===value))c.rows[r][col]=value;else delete c.rows[r][col];
  const free=q.rows.map(x=>x[0]).filter(x=>!c.locked.includes(x)),good=free.filter(x=>right(q,c.rows,x));
  if(good.length>=Math.min(2,free.length)){c.locked.push(...good);return c.locked.length===q.rows.length?"solved":"locked"}
  return free.every(x=>q.cols.every(y=>c.rows[x][y.id]))?"open":"set";
 }
 const solved=shop=>{const q=active(shop);return !!q&&state(shop).locked.length===q.rows.length};
 const missing=shop=>{const q=active(shop);return q?Object.keys(q.clues).filter(k=>!has(shop,k)):[]};
 // Bereit für das letzte Gespräch: alles zugeordnet und alles gefunden.
 const ready=shop=>solved(shop)&&!missing(shop).length;
 function finish(shop,choice){
  const c=state(shop),id=c.open,q=active(shop);if(!q||!ready(shop)||!choices[id].includes(choice))return null;
  c.done[id]=choice;Object.assign(c,{open:"",clues:[],rows:{},locked:[],help:0,visit:{id,day:shop.day+3},day:shop.day+5});return q.reward;
 }
 const visiting=shop=>{const v=state(shop).visit;return v&&shop.day>=v.day&&!Mission.active(shop)&&!Night.active(shop)?v.id:null};
 function visited(shop){const v=visiting(shop);if(!v)return null;state(shop).visit=null;return v}
 // Hilfe in drei Stufen: wo suchen, wie denken, was genau vergleichen. Nie die Zuordnung selbst.
 function hint(shop){
  const q=active(shop),c=state(shop);if(!q)return "";
  const next=Object.keys(q.clues).find(k=>open(shop,k));
  c.help=Math.min(9,c.help+1);
  if(next)return c.help===1?q.clues[next].hint:c.help===2?q.clues[next].where+" findest du noch etwas.":q.clues[next].name+" · "+q.clues[next].where+".";
  if(solved(shop))return "Alles passt zusammen. "+q.person+" wartet auf deine Antwort.";
  return c.open==="glaeser"?["Der Zettel erklärt die Gläser. Die Orte erklären, wer sie trank.","Überlege, was jeder Rohstoff bewirkt: Was wärmt, was klärt, was kühlt?","Beginne mit dem, der bleiben musste. Danach mit dem, der im Dunkeln steuerte."][Math.min(2,c.help-1)]:["Jede Spur auf der Schwelle gehört zu einer anderen Arbeit.","Wer backt, wer rennt, wer ein Licht trägt?","Rechne zurück: Wann muss die Kerze angezündet worden sein?"][Math.min(2,c.help-1)];
 }
 return Object.freeze({fresh,normalize,state,active,offer,start,has,open,find,board,set,solved,ready,missing,finish,visiting,visited,hint,IDS});
})();
