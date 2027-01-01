"use strict";
// Three connected exploration areas. The evidence and apparatus state are saved
// with their chapter, not with the camera or the transient world actor.
const Expedition=(()=>{
 const areas={clearing:{name:"Waldlichtung",chapter:null},mist:{name:"Nebelpfad",chapter:"lantern"},ruins:{name:"Wurzelarchiv",chapter:"roots"},grotto:{name:"Quellgrotte",chapter:"heart"},mirror:{name:"Der zweite Laden",chapter:"night"},frost:{name:"Glockenhain",chapter:"ilvi"}};
 const chapters={
  lantern:{area:"mist",title:"Das Siegel der Wegwächter",goal:"Entziffere die drei Wegzeichen. Richte die Zeichensteine aus und prüfe sie am Tor.",console:"forestMistGate",resolution:"Unter dem Siegel liegt ein alter Lichtleiter. Sein blasser Schein weist zurück zur Quelle: Die Laterne war nicht zerstört, sondern vom Waldweg getrennt.",nodes:[
   {id:"forestMistWest",name:"Nachtstein",clue:"Das erste Zeichen spendet Licht, ohne zu wärmen. Es folgt niemals dem Tageslicht.",desc:"Moos verdeckt eine Zeile unter der Drehscheibe."},
   {id:"forestMistMid",name:"Schweigestein",clue:"Der mittlere Stein trägt kein Lichtzeichen. Zwischen den Bäumen bleibt das Dunkel ungestört.",desc:"Ein nahezu unbeschrifteter Stein steht am Weg."},
   {id:"forestMistEast",name:"Sternstein",clue:"An letzter Stelle leuchtet das Zeichen des kleinen Sterns, nicht das Auge der Sonne.",desc:"Über den eingeritzten Worten hängen silberne Fäden."}
  ],answer:[1,3,2],hints:["Vergleiche die Begriffe Licht, Wärme und Dunkel bei den drei Inschriften.","Der erste Stein gehört zur Nacht. Der mittlere darf weder Sonne, Mond noch Stern zeigen.","Links der Mond, in der Mitte die Leere, rechts der Stern."]},
  roots:{area:"ruins",title:"Die durstige Esche",goal:"Lies die alten Wassermaße. Öffne und schließe die drei Ventile, bis der Zulauf stimmt.",console:"forestRuinConsole",resolution:"Die Rinnen füllen sich. Zwischen den Wurzeln findest du den Abdruck eines alten Siegels – der Brunnen hat einst die Esche und die Laterne gemeinsam versorgt.",nodes:[
   {id:"forestRuinWest",name:"Linkes Becken",clue:"Acht Maße insgesamt genügen, um die Wurzeln zu benetzen. Kein Tropfen mehr.",desc:"Am Rand des Beckens sind verblasste Maßstriche."},
   {id:"forestRuinMid",name:"Mittleres Becken",clue:"Der mittlere Zulauf führt doppelt so viel Wasser wie jeder einzelne äußere Zulauf.",desc:"Das breite Mittelventil ist mit einem alten Messrad verbunden."},
   {id:"forestRuinEast",name:"Rechtes Becken",clue:"Die beiden äußeren Becken müssen denselben Pegel haben. Nur so verteilt sich das Wasser gleichmäßig.",desc:"Ein Zwillingszeichen verbindet die beiden Außenrinnen."}
  ],answer:[2,4,2],hints:["Die Summe muss acht sein; beide äußeren Werte sind gleich.","Denk an vier gleich große Teile: einer links, zwei in der Mitte, einer rechts.","Links 2, in der Mitte 4, rechts 2."]},
  heart:{area:"grotto",title:"Der Kreis der Quelle",goal:"Entdecke die drei Fragmente. Verbinde die Siegel zu einem einzigen ununterbrochenen Strom.",console:"forestGrottoAltar",resolution:"Ein goldener Strom läuft durch die Siegel. Die Laterne und die Esche waren Teile desselben Kreises. Ein letztes Elixier kann die Quelle dauerhaft wieder mit ihnen verbinden.",nodes:[
   {id:"forestGrottoWest",name:"Laternenfragment",clue:"Beginne am Ursprung. Schon einst führte uns die Laterne zuerst, danach trug uns die Wurzel.",desc:"Ein warmes Licht fällt auf eine zerbrochene Steintafel."},
   {id:"forestGrottoEast",name:"Mondfragment",clue:"Der Mond verbindet Wurzel und Siegel. Sonnen- und Kristallzeichen dürfen den Strom nicht berühren.",desc:"In den Rillen dieser Zeichnung sammelt sich blaues Wasser."},
   {id:"forestGrottoTrace",name:"Quellenfragment",clue:"Hinter dem Siegel folgt die Quelle. Erst dann erreicht der Strom das Herz.",desc:"Drei feine Zeichen schimmern im nassen Stein."}
  ],answer:[6,3,0,1,4,5,2],hints:["Der Strom kann nur orthogonal in ein benachbartes Feld fließen. Verknüpfe die drei Fragmente in der Reihenfolge des Weges.","Beginne links unten. Vermeide Sonne und Kristall; der Strom muss alle anderen Zeichen genau einmal verbinden.","Ursprung, Laterne, Wurzel, Mond, Siegel, Quelle, Herz."]}
 };
 const symbols=[["☀","Sonne"],["☾","Mond"],["✶","Stern"],["◇","Leere"]];
 const tiles=[["⚘","Wurzel"],["☾","Mond"],["♦","Herz"],["☼","Laterne"],["◇","Siegel"],["≋","Quelle"],["◉","Ursprung"],["◆","Kristall"],["☀","Sonne"]];
 const nodes={},consoles={};
 for(const [chapter,q] of Object.entries(chapters)){q.nodes.forEach((n,index)=>nodes[n.id]={...n,index,chapter});consoles[q.console]={chapter,name:chapter==="lantern"?"Wegtor":chapter==="roots"?"Wasserwerk":"Quellenaltar"}}
 const fresh=()=>({version:1,evidence:[],values:[0,0,0],path:[6],solved:false,attempts:0,hints:0});
 const adjacent=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
 const exact=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
 const validPath=p=>Array.isArray(p)&&p[0]===6&&p.length<=9&&p.every((n,i)=>Number.isInteger(n)&&n>=0&&n<9&&p.indexOf(n)===i&&(!i||adjacent(p[i-1],n)));
 const maxFor=id=>id==="roots"?4:3;
 const int=(n,max)=>Math.min(max,Math.max(0,Math.floor(Number(n)||0)));
 function normalize(id,raw){
  const q=chapters[id],x=fresh();if(!q)return x;
  if(!raw||raw.legacy)return {...x,legacy:true,solved:true};
  x.evidence=q.nodes.filter(n=>raw.evidence?.includes?.(n.id)).map(n=>n.id);
  x.values=x.values.map((_,i)=>int(raw.values?.[i],maxFor(id)));
  x.path=validPath(raw.path)?[...raw.path]:[6];x.attempts=int(raw.attempts,9999);x.hints=int(raw.hints,3);
  x.solved=!!raw.solved&&x.evidence.length===3&&exact(id==="heart"?x.path:x.values,q.answer);
  return x;
 }
 const status=shop=>shop.story?.active?.expedition;
 const active=shop=>chapters[shop.story?.active?.id];
 const required=shop=>!!(active(shop)&&shop.story.active.stage==="gather"&&status(shop)&&!status(shop).solved);
 const allowed=(shop,area)=>Mission.active(shop)?Mission.allowed(shop,area):area==="frost"?Mission.done(shop):area==="lake"?Faehre.done(shop):area==="mirror"?!!shop.night?.door:!!areas[area]&&(!areas[area].chapter||shop.story?.done?.includes(areas[area].chapter)||shop.story?.active?.id===areas[area].chapter||!!(shop.night?.active||shop.night?.done?.length));
 function visit(shop,area){if(!allowed(shop,area))return false;let x=Story.state(shop);x.visited??=["clearing"];if(!x.visited.includes(area))x.visited.push(area);return true}
 const at=(shop,id)=>required(shop)&&(nodes[id]||consoles[id])?.chapter===shop.story.active.id;
 function record(shop,id){const x=status(shop);if(!at(shop,id)||!nodes[id]||x.evidence.includes(id))return false;x.evidence.push(id);return true}
 function adjust(shop,id,delta){const n=nodes[id],x=status(shop);if(!n||!at(shop,id)||n.chapter==="heart"||![-1,1].includes(delta))return false;const v=x.values[n.index],max=maxFor(n.chapter),next=n.chapter==="lantern"?(v+delta+4)%4:int(v+delta,max);if(v===next)return false;x.values[n.index]=next;return true}
 function tile(shop,id,i){const x=status(shop);if(id!=="forestGrottoAltar"||!at(shop,id)||!Number.isInteger(i)||i<0||i>8)return false;const p=x.path;if(i===p.at(-2)){p.pop();return true}if(p.includes(i)||!adjacent(p.at(-1),i))return false;p.push(i);return true}
 function reset(shop,id,undo=false){const x=status(shop);if(id!=="forestGrottoAltar"||!at(shop,id)||x.path.length<=1)return false;if(undo)x.path.pop();else x.path=[6];return true}
 function hint(shop,id){const x=status(shop);if(!consoles[id]||!at(shop,id)||x.evidence.length<3||x.hints>=3)return false;x.hints++;return true}
 function solve(shop,id){
  const x=status(shop),q=active(shop);if(!consoles[id]||!at(shop,id)||x.evidence.length!==3)return false;
  x.attempts++;if(!exact(shop.story.active.id==="heart"?x.path:x.values,q.answer))return false;
  x.solved=true;shop.story.active.investigated=Story.active(shop).gather.map(([k])=>k);return true
 }
 const primaryNode=shop=>{const q=active(shop),x=status(shop);return q?.nodes?.find(n=>!x?.evidence.includes(n.id))?.id||q?.console};
 function stationLabel(shop,id){const n=nodes[id],x=status(shop);if(!n||!at(shop,id))return null;if(n.chapter==="lantern")return n.name+" · "+symbols[x.values[n.index]][0];if(n.chapter==="roots")return n.name+" · "+x.values[n.index];return n.name+(x.evidence.includes(id)?" ✓":"")}
 return {areas,chapters,nodes,consoles,symbols,tiles,fresh,normalize,status,active,required,allowed,visit,at,record,adjust,tile,reset,hint,solve,primaryNode,stationLabel,adjacent};
})();
