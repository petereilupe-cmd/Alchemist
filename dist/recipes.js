"use strict";
// Rezepte, Ausbauten, feste Zahlen.
const KEY=TEST_MODE?TEST_KEY:PRACTICE_MODE?TUTORIAL_KEY:NORMAL_KEY,SPECIAL=[
 {name:"Auroradestillat",icon:"✺",a:0,b:1,rep:5,price:58,desc:"Ein flüssiger Morgenstern."},
 {name:"Glasblüte",icon:"✿",a:2,b:6,rep:8,price:73,desc:"Eine Blüte aus schimmerndem Phönixglas."},
 {name:"Sonnenanker",icon:"☀",a:5,b:9,rep:12,price:80,desc:"Verdichtete, warme Sonnenenergie."},
 {name:"Mondperlenfluid",icon:"☾",a:3,b:12,rep:16,price:110,desc:"Das Leuchten einer nebelverhangenen Nacht."},
 {name:"Astralfaser",icon:"✵",a:7,b:8,rep:22,price:145,desc:"Silberne Fäden aus der Sternensphäre."},
 {name:"Drachenquarz",icon:"♦",a:10,b:11,rep:30,price:175,desc:"Ein Kristall mit einer glühenden Seele."},
 {name:"Traumharz",icon:"♧",a:4,b:13,rep:40,price:225,desc:"Eine seltene Erinnerung in Aether."},
 {name:"Opus Magnum",icon:"♛",a:14,b:8,rep:55,price:330,desc:"Das legendäre Meisterelixier."}
].map((r,i)=>({...r,id:15+i,idx:i}));
const EXTRA_BASE=[
 {a:5,b:0,name:"Silbertau",icon:"💧",mode:"Ruhe",price:30,desc:"Tau aus den silbernen Wurzeln des Mondwaldes."},
 {a:5,b:1,name:"Lichtseide",icon:"✶",mode:"Fluss",price:85,desc:"Weiches Licht, zu Fäden gesponnen."},
 {a:5,b:3,name:"Nebelrune",icon:"✥",mode:"Impuls",price:98,desc:"Ein Siegel, das in feinem Nebel schwebt."},
 {a:6,b:0,name:"Traumblüte",icon:"✿",mode:"Ruhe",price:118,desc:"Blüten, die nur im Traum aufgehen."},
 {a:6,b:2,name:"Nachtfeuer",icon:"♨",mode:"Impuls",price:132,desc:"Eine dunkelviolette Flamme ohne Hitze."},
 {a:6,b:5,name:"Ewigmond",icon:"☾",mode:"Fluss",price:150,desc:"Das Licht eines immerwährenden Mondes."},
 {a:7,b:1,name:"Sphärenstaub",icon:"✧",mode:"Impuls",price:195,desc:"Ein Funke aus dem oberen Firmament."},
 {a:7,b:4,name:"Kosmoskern",icon:"✷",mode:"Ruhe",price:225,desc:"Ein Miniaturkosmos in einem Kristall."},
 {a:7,b:6,name:"Sternenlotus",icon:"✺",mode:"Fluss",price:255,desc:"Ein Lotus, dessen Blätter den Nachthimmel tragen."}
].map((r,i)=>({...r,id:23+i}));
const EXTRA_SPECIAL=[
 {a:23,b:24,name:"Silberphiole",icon:"⚱",rep:30,price:310,desc:"Eine zerbrechliche Phiole aus purem Silberlicht."},
 {a:25,b:7,name:"Mondspiegel",icon:"☾",rep:30,price:375,desc:"Er spiegelt den Mond auch unter Wolken."},
 {a:26,b:27,name:"Nox Aeterna",icon:"✿",rep:40,price:490,desc:"Das dunkle Leuchten einer endlosen Nacht."},
 {a:28,b:16,name:"Ewigblüte",icon:"✺",rep:40,price:610,desc:"Eine Blüte, die niemals ihre Form verliert."},
 {a:29,b:30,name:"Himmelskrone",icon:"♛",rep:70,price:800,desc:"Ein Kranz von Sternen in einer goldenen Essenz."},
 {a:31,b:26,name:"Traumkompass",icon:"✵",rep:70,price:970,desc:"Weist den Weg durch vergessene Träume."},
 {a:32,b:34,name:"Stein der Ewigkeit",icon:"◆",rep:85,price:1450,desc:"Ein Stein mit der Erinnerung tausendjähriger Wälder."},
 {a:36,b:38,name:"Prima Materia",icon:"✷",rep:100,price:2500,desc:"Das Geheimnis, aus dem alle Materie hervorgeht."}
].map((r,i)=>({...r,id:32+i,idx:8+i}));
SPECIAL.push(...EXTRA_SPECIAL);
const BASE=[...recipes,...EXTRA_BASE,...Forest.recipes],ITEMS=[...BASE,...SPECIAL].sort((a,b)=>a.id-b.id),BASE_BY_ID=Object.fromEntries(BASE.map(r=>[r.id,r]));
// Recipes are in dependency order; every ingredient of a master recipe already has a price.
for(const r of SPECIAL){const nested=[r.a,r.b].some(id=>!BASE_BY_ID[id]);r.price=Math.round((ITEMS[r.a].price+ITEMS[r.b].price)*(nested?1.5:2))}
const isBase=id=>!!BASE_BY_ID[id],baseRecipe=id=>BASE_BY_ID[id],specialIndex=id=>id<23?id-15:id-32+8;
const DAY_LENGTH=240000;

const STORE_UP=[
 {id:"window",name:"Vergoldetes Schaufenster",icon:"▥",rep:3,price:300,rp:0,desc:"Etwas kürzere Zeit zwischen Kundenbesuchen."},
 {id:"batch",name:"Doppelkessel",icon:"⚗",rep:6,price:540,rp:20,desc:"Braue bis zu fünf Chargen auf einmal."},
 {id:"supplier",name:"Liefervertrag",icon:"✉",rep:4,price:360,rp:12,desc:"20 % Rabatt beim Dorfmarkt und 30 zusätzliche Einheiten je Rohstoff pro Tag."},
 {id:"refinery",name:"Veredelungswerkstatt",icon:"✦",rep:5,price:700,rp:25,desc:"Schaltet die Veredelungswerkstatt mit dem ersten Meisterrezept Auroradestillat frei."},
 {id:"storage",name:"Großes Warenlager",icon:"▥",rep:15,price:1400,rp:45,desc:"180 statt 60 Plätze in der Auslage und bis zu acht Chargen.",req:"batch"},
 {id:"restocker",name:"Regalgehilfe",icon:"♟",rep:8,price:680,rp:25,desc:"Räumt alle 3 Sekunden die aktuelle Bestellware aus deinem Rucksack automatisch ein."},
 {id:"bottler",name:"Abfüllapparatur",icon:"⚗",rep:18,price:1250,rp:40,desc:"Fertige Elixiere landen automatisch im Rucksack, auch wenn du gerade im Laden arbeitest."},
 {id:"clerk",name:"Ladenhelfer",icon:"♟",rep:22,price:1500,rp:50,desc:"Dein angestellter Helfer steht hinter der Theke und bedient wartende Kunden automatisch aus der Auslage."},
 {id:"apparatus",name:"Meisterapparatur",icon:"♜",rep:40,price:4200,rp:90,desc:"Bis zu zehn Chargen und +1 Elixier pro Charge.",req:"storage"},
 {id:"ambassador",name:"Königliche Konzession",icon:"♛",rep:65,price:6000,rp:130,desc:"+25 % Kundenerlös (gemeinsame Bonusgrenze +100 %). Ruhiges Arbeitstempo bleibt erhalten.",req:"refinery"},
 {id:"greenhouse",name:"Silbernes Gewächshaus",icon:"🌱",rep:45,price:4000,rp:100,desc:"Je Stufe schnelleres Pflanzenwachstum und +5 Zutaten pro Ernte.",max:3,step:1.35,evening:true},
 {id:"warehouse",name:"Gildenlager",icon:"▣",rep:75,price:5500,rp:120,desc:"Je Stufe +180 Plätze in der Auslage und +2 mögliche Kesselchargen.",req:"storage",max:3,step:1.35,evening:true},
 {id:"refinebatch",name:"Kaskaden-Destille",icon:"⚗",rep:90,price:7800,rp:150,desc:"Je Stufe +2 parallele Veredelungschargen.",req:"refinery",max:4,step:1.35,evening:true},
 {id:"crystal",name:"Kristallherd",icon:"❖",rep:115,price:10000,rp:190,desc:"Je Stufe 12 % kürzere Verarbeitung in beiden Geräten.",req:"apparatus",max:5,step:1.3,evening:true},
 {id:"merchant",name:"Handelskontor",icon:"◈",rep:135,price:12500,rp:240,desc:"Je Stufe +12 % Verkaufserlös bei Kunden und Großhandel (gemeinsame Bonusgrenze +100 %).",req:"ambassador",max:5,step:1.3,evening:true},
 {id:"masterstaff",name:"Gildenmeister als Helfer",icon:"♟",rep:150,price:14500,rp:270,desc:"Je Stufe schnellerer automatischer Verkauf und Einräumen.",req:"clerk",max:3,step:1.3,evening:true},
 {id:"sanctuary",name:"Sphärenlabor",icon:"♜",rep:175,price:22000,rp:325,desc:"Je Stufe +1 Elixier pro Kesselcharge.",req:"crystal",max:4,step:1.3,evening:true},
 {id:"academy",name:"Akademie der Alchemie",icon:"♛",rep:210,price:30000,rp:400,desc:"Je Stufe +25 % Forschungspunkte für erfolgreiche Produktion.",req:"sanctuary",max:3,step:1.3,evening:true}
];
