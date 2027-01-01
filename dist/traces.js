"use strict";
// Wege im Wald: Leuchtkäfer zeigen, wo es weitergeht. Hilfe gibt es nur auf Wunsch und in drei Stufen.
const FOREST_CHAIN=["clearing","mist","ruins","grotto","mirror"];
// Das nächste Ziel der laufenden Geschichte, unabhängig vom eigenen Standort.
function forestGoal(shop){
 if(Mission.active(shop))return null;
 if(Night.active(shop))return Night.nextStation(shop);
 const q=Story.active(shop),a=Story.state(shop).active;if(!q||!a)return storyOffer()?"forestKeeper":null;
 if(Expedition.required(shop))return Expedition.primaryNode(shop);
 if(a.stage==="gather")return q.gather.find(([id])=>Story.remaining(shop,id)>0)?.[0]||null;
 if(a.stage==="ready")return Story.nextRitual(shop)?.node||"forestKeeper";
 return null;
}
// Führt das Ziel in ein anderes Gebiet, liegt die Spur am Weg dorthin.
function forestTrace(shop,area){
 if(Mission.active(shop))return Mission.trace(shop,area);
 const goal=forestGoal(shop);if(!goal)return null;
 if(area==="frost"||area==="lake")return FOREST_AREAS[area][0];
 const target=forestAreaOf(goal),here=FOREST_CHAIN.indexOf(area),there=FOREST_CHAIN.indexOf(target);if(here<0||there<0)return null;
 if(here===there)return FOREST_AREAS[area].find(st=>st.id===goal)||null;
 const next=FOREST_CHAIN[here+(there>here?1:-1)];
 return FOREST_AREAS[area].find(st=>FOREST_PORTALS[st.id]?.to===next)||null;
}
const forestPlaceName=id=>Night.stations[id]?.name||Expedition.nodes[id]?.name||Expedition.consoles[id]?.name||Story.nodes[id]?.name||(id==="forestLantern"?"Waldlaterne":id==="forestKeeper"?"dein Auftraggeber":"");
const forestWhisper=id=>({
 nightLamp:"Zwischen den alten Stelen schwimmt ein Licht, das zu niemandem gehört.",nightHandle:"Wer Tage zählt, steht lange an derselben Stelle. Dabei fällt einem leicht etwas aus der Tasche.",nightDoor:"Die Grotte hat eine Wand, die hohl klingt.",
 nightDiary:"Auf der Theke liegt etwas, das du heute noch nicht geschrieben hast.",nightMarks:"Jemand hat an der Mauer des Wurzelarchivs gezählt.",nightSteps:"Dort, wo das Wasser aus dem Fels kommt, trocknet kein Schritt.",nightBox:"Bei den Steinen im Nebel klimpert es.",nightCircle:"In der Grotte stehen zehn Steine. Sie warten auf euch.",
 forestMistWest:"Links am Weg verbirgt das Moos eine Zeile.",forestMistMid:"Der Stein in der Mitte schweigt. Lies ihn trotzdem.",forestMistEast:"Rechts hängen silberne Fäden im Geäst.",forestMistGate:"Alle drei Steine reden mit dem Tor.",
 forestRuinWest:"Auf der linken Seite hat jemand Maße in den Rand geritzt.",forestRuinMid:"Folge der breitesten Rinne nach oben.",forestRuinEast:"Das rechte Becken hat einen Zwilling.",forestRuinConsole:"Wo die drei Rinnen zusammenlaufen, wartet der Hebel.",
 forestGrottoWest:"Links glimmt eine zerbrochene Tafel.",forestGrottoEast:"Rechts sammelt sich blaues Wasser in einer Zeichnung.",forestGrottoTrace:"Unten am nassen Stein schimmern drei Zeichen.",forestGrottoAltar:"Der Altar in der Mitte kennt alle neun Zeichen.",
 forestBloom:"Pilze mögen es dunkel, feucht und unter Holz.",forestSpring:"Hörst du das Wasser?",forestResin:"Die Esche weint golden.",forestLantern:"Am Rand der Lichtung steht etwas, das einmal Licht gab.",forestKeeper:"Jemand möchte hören, was du erlebt hast."
})[id]||"Die Leuchtkäfer sammeln sich dort, wo der Wald auf dich wartet.";
// Stand der Hilfe je Ziel, nur für diese Sitzung.
const forestHelpSteps={};
function forestGuideHTML(id=forestGoal(shop)){
 if(!id)return "";const n=forestHelpSteps[id]||0,area=forestAreaOf(id);
 return '<div class="forest-guide">'+(n>0?'<p class="story-clue">'+forestWhisper(id)+'</p>':"")
  +(n>1?'<p><b>'+forestPlaceName(id)+'</b> · '+(Expedition.areas[area]?.name||"Wald")+'</p>':"")
  +(n>2?uiButton("go:"+id,"Dorthin laufen",false,"block secondary"):uiButton("foresthelp:"+id,["Ich brauche eine Andeutung","Wo genau?","Zeig mir den Weg"][n],false,"block secondary"))+'</div>';
}
function processForestHelp(id){if(id!==forestGoal(shop))return false;forestHelpSteps[id]=Math.min(3,(forestHelpSteps[id]||0)+1);renderDrawer(true);return true}
