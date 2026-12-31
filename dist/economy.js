"use strict";
const GAME_VERSION="0.41.0"; // wird von build.cjs gesetzt
const $=id=>document.getElementById(id);
const M=[
 {name:"Mondmoos",icon:"🌿",type:"Leben",xp:0,glow:"#8cdba8"},
 {name:"Sternensalz",icon:"❇",type:"Licht",xp:0,glow:"#dfeabd"},
 {name:"Glutstein",icon:"◆",type:"Feuer",xp:0,glow:"#ff976d"},
 {name:"Nebelkristall",icon:"❄",type:"Nebel",xp:50,glow:"#85d7e5"},
 {name:"Aethersplitter",icon:"❖",type:"Aether",xp:125,glow:"#bb9fe7"},
 {name:"Silberwurzel",icon:"⚘",type:"Silber",xp:300,glow:"#c8d6e7"},
 {name:"Nachtlotus",icon:"✿",type:"Traum",xp:750,glow:"#dba6ef"},
 {name:"Himmelsopal",icon:"◇",type:"Sphäre",xp:1500,glow:"#9be5ee"},
 {name:"Mondlichtpilz",icon:"♠",type:"Wald",xp:0,glow:"#b5e1b5"},
 {name:"Bernsteinharz",icon:"⬢",type:"Wald",xp:0,glow:"#f0b765"},
 {name:"Quellwasser",icon:"≋",type:"Wald",xp:0,glow:"#85d7e5"}
];
const isPlant=i=>[0,5,6].includes(i);
const materialSource=i=>i>=8?"Wald · Tagesernte":isPlant(i)?"Pflanze · Gewächshaus":"Mineral · Dorfmarkt";
const recipes=[
 [0,0,"Waldessenz","❧","Ruhe",8,"Ein lebendiger, smaragdgrüner Tropfen."],
 [0,1,"Lebenslicht","✺","Fluss",13,"Ein Leuchten, das selbst im Dunkeln nicht erlischt."],
 [0,2,"Flammenblüte","🌺","Impuls",14,"Ein goldrotes Blütenextrakt mit tanzenden Funken."],
 [0,3,"Dämmertrank","☾","Ruhe",21,"Eine kühle Essenz aus der Grenze von Traum und Wirklichkeit."],
 [0,4,"Seelenharz","♧","Fluss",34,"Ein seltener, schillernder Stoff aus lebendem Aether."],
 [1,1,"Sonnenstaub","☀","Impuls",9,"Kleine Funken, eingefangen in reinem Licht."],
 [1,2,"Phönixglas","✹","Impuls",16,"Goldenes Glas, das in seinem Inneren pulsiert."],
 [1,3,"Silberne Träne","💧","Ruhe",25,"Flüssiges Mondlicht mit silbernem Schimmer."],
 [1,4,"Sternennektar","✴","Fluss",38,"Ein kostbares Licht-Elixier aus ferner Sphäre."],
 [2,2,"Glutkern","🔥","Ruhe",10,"Eine sanft glühende Verdichtung der Flammenkraft."],
 [2,3,"Polarflamme","♨","Fluss",27,"Feuer und Frost in vollkommenem Gleichgewicht."],
 [2,4,"Drachenherz","♦","Impuls",42,"Eine seltene, tiefrote Kristallisation."],
 [3,3,"Nebelperle","●","Fluss",22,"Ein winziger, milchiger Nebel in geschlossener Form."],
 [3,4,"Astralspiegel","✵","Ruhe",45,"Eine glatte, unmögliche Reflexion des Sternenhimmels."],
 [4,4,"Stein der Meister","✷","Impuls",65,"Das Meisterstück: verdichtete, reine Aetherkraft."]
].map((r,id)=>({id,a:r[0],b:r[1],name:r[2],icon:r[3],mode:r[4],price:r[5],desc:r[6]}));
const upgrades=[
 {id:"satchel",icon:"▧",name:"Verstärkter Sammelkorb",desc:"+2 Zutaten je Pflanzen-Ernte und Stufe.",price:35,rep:0,rp:0,max:3,step:1.55,requires:[]},
 {id:"lens",icon:"⌖",name:"Resonanzlinse",desc:"Zeigt die exakte Resonanz unbekannter Elixiere an.",price:250,rep:2,rp:12,max:1,step:1,requires:[]},
 {id:"crucible",icon:"⚗",name:"Ewigglut-Kessel",desc:"Experimente dauern pro Stufe 25 % kürzer.",price:260,rep:3,rp:12,max:3,step:1.5,requires:[]},
 {id:"apprentice",icon:"♟",name:"Gärtnerwerkzeug",desc:"+3 Zutaten pro Gewächshausernte.",price:400,rep:5,rp:20,max:1,step:1,requires:["satchel"]},
 {id:"atelier",icon:"♜",name:"Aether-Atelier",desc:"+1 Elixier pro Experiment und Stufe.",price:750,rep:10,rp:30,max:3,step:1.5,requires:["crucible"]},
 {id:"trade",icon:"◈",name:"Gildenhandel",desc:"+20 % Verkaufserlös je Stufe (gemeinsame Bonusgrenze +100 %).",price:850,rep:12,rp:25,max:3,step:1.5,requires:["lens"]},
 {id:"golem",icon:"⚙",name:"Handelskarren",desc:"60 zusätzliche Einheiten je Rohstoff am Dorfmarkt pro Tag.",price:2100,rep:30,rp:65,max:1,step:1,requires:["apprentice"]},
 {id:"automaton",icon:"✵",name:"Aether-Automat",desc:"Braut am Kessel ein bekanntes Rezept bis zum Lagerlimit (Standard 20), ohne EP.",price:2500,rep:60,rp:100,max:1,step:1,requires:["atelier","apprentice"]},
 {id:"master",icon:"♛",name:"Meisterlabor",desc:"+2 Elixiere je Experiment. Erfordert alle 15 ursprünglichen Grundrezepte (von 44 Rezepten im Kodex).",price:14000,rep:110,rp:230,max:1,step:1,requires:["automaton","trade"],all:true}
];
