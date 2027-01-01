"use strict";
// Orte, Stationen, Wege und Kamera-Rechnung. Reine Daten und Funktionen, kein Zeichnen.
const WORLD_W=1536,WORLD_H=1024;
const PLAYER_START={x:690,y:390};
const STATIONS=[
 {id:"herbs",name:"Rohstofflager",icon:"🌿",x:350,y:350,lx:265,ly:248,desc:"Vorräte prüfen und Zutaten beschaffen"},
 {id:"brew",name:"Kessel",icon:"⚗",x:762,y:355,lx:762,ly:235,desc:"Alchemistische Experimente durchführen"},
 {id:"shelf",name:"Auslage",icon:"▥",x:1110,y:350,lx:1113,ly:250,desc:"Elixiere ins Verkaufsregal einräumen"},
 {id:"guild",name:"Großhandel",icon:"▣",x:1235,y:350,lx:1379,ly:238,desc:"Überschüssige Elixiere verkaufen"},
 {id:"research",name:"Skilltree",icon:"✦",x:1239,y:495,lx:1391,ly:476,desc:"Alle Verbesserungen für Labor und Laden"},
 {id:"refine",name:"Veredelung",icon:"⚱",x:310,y:470,lx:153,ly:510,desc:"Meisterelixiere herstellen"},
 {id:"counter",name:"Theke",icon:"◈",x:590,y:412,lx:767,ly:548,desc:"Kunden bedienen und Gold verdienen"},
 {id:"gate",name:"Zum Hof",icon:"↟",x:768,y:930,lx:768,ly:900,desc:"Zum Vorhof hinausgehen"}
];
// The courtyard deliberately has a separate walkable surface; the interior NPCs
// continue walking behind the scenes and the saved position is always indoors.
const COURTYARD_STATIONS=[
 {id:"return",name:"Zum Laden",icon:"⌂",x:768,y:410,lx:768,ly:319,desc:"Den Laden betreten"},
 {id:"mailbox",name:"Briefkasten",icon:"✉",x:1245,y:550,lx:1330,ly:415,desc:"Fernaufträge abgeben"},
 {id:"greenhouse",name:"Gewächshaus",icon:"🌱",x:335,y:415,lx:332,ly:347,desc:"Ein begehbares Gewächshaus errichten oder betreten"},
 {id:"annex",name:"Lagerhaus",icon:"▣",x:1070,y:415,lx:1050,ly:347,desc:"Dein Lagerhaus betreten oder errichten"},
 {id:"village",name:"Zum Dorf",icon:"⌂",x:768,y:889,lx:768,ly:880,desc:"Zum Dorfplatz gehen"},
 {id:"forest",name:"Zum Wald",icon:"❧",x:1085,y:865,lx:1085,ly:815,desc:"Die alte Waldlichtung besuchen"},
 {id:"visitor",name:"Reisender",icon:"♟",x:490,y:660,lx:400,ly:525,desc:"Einen Besucher begrüßen"}
];
const GARDEN_STATIONS=[
 {id:"gardenExit",name:"Zum Hof",icon:"↟",x:768,y:392,lx:768,ly:300,desc:"Zurück in den Hof"},
 {id:"plot0",name:"Beet 1",icon:"🌱",x:580,y:430,lx:346,ly:287,desc:"Aussäen und ernten"},
 {id:"plot1",name:"Beet 2",icon:"🌱",x:955,y:430,lx:1195,ly:287,desc:"Aussäen und ernten"},
 {id:"plot2",name:"Beet 3",icon:"🌱",x:580,y:630,lx:302,ly:500,desc:"Aussäen und ernten"},
 {id:"plot3",name:"Beet 4",icon:"🌱",x:955,y:630,lx:1220,ly:500,desc:"Aussäen und ernten"}
];
const VILLAGE_STATIONS=[
 {id:"villageExit",name:"Zum Hof",icon:"↟",x:768,y:930,lx:768,ly:950,desc:"Zum eigenen Laden zurückgehen"},
 {id:"market",name:"Dorfmarkt",icon:"🌿",x:325,y:510,lx:260,ly:334,desc:"Nahla besuchen und Rohstoffe kaufen"},
 {id:"villageBoard",name:"Schwarzes Brett",icon:"▤",x:738,y:442,lx:738,ly:298,desc:"Freiwillige Dorfaufträge annehmen und abgeben"},
 {id:"builder",name:"Baumeister",icon:"⚒",x:1150,y:510,lx:1150,ly:334,desc:"Bran besuchen und das Lagerhaus ausbauen"}
];
const ANNEX_STATIONS=[
 {id:"annexExit",name:"Zum Hof",icon:"↟",x:768,y:425,lx:768,ly:320,desc:"Zurück in den Hof"},
 {id:"reserve",name:"Vorratsregal",icon:"▥",x:1150,y:485,lx:1185,ly:345,desc:"Waren sicher einlagern oder zurückholen"},
 {id:"annexBuild",name:"Ausbau",icon:"⚒",x:410,y:475,lx:365,ly:345,desc:"Den Baumeister aufsuchen"}
];
const FOREST_STATIONS=[
 {id:"forestExit",name:"Zum Hof",icon:"↟",x:768,y:900,lx:768,ly:940,desc:"Zurück zum Laden"},
 {id:"forestBloom",name:"Mondlichtpilze",icon:"♠",x:300,y:458,lx:235,ly:340,desc:"Seltene Pilze sammeln"},
 {id:"forestSpring",name:"Alte Quelle",icon:"≋",x:768,y:335,lx:768,ly:250,desc:"Quellwasser holen"},
 {id:"forestResin",name:"Bernsteinharz",icon:"⬢",x:1210,y:455,lx:1320,ly:350,desc:"Harz am alten Baum sammeln"},
 {id:"forestLantern",name:"Waldlaterne",icon:"☼",x:420,y:420,lx:390,ly:275,desc:"Die alte Laterne am Waldweg untersuchen"},
 {id:"forestKeeper",name:"Auftraggeber",icon:"♟",x:820,y:680,lx:918,ly:445,desc:"Über den Sonderauftrag sprechen"}
];
const forestStation=(id,name,icon,x,y,lx,ly,desc)=>({id,name,icon,x,y,lx,ly,desc});
const FOREST_PORTALS={
 forestToMist:{to:"mist",spawn:[768,870]},forestMistBack:{to:"clearing",spawn:[1080,790]},
 forestMistToRuins:{to:"ruins",spawn:[768,870]},forestRuinsBack:{to:"mist",spawn:[950,460]},
 forestRuinsToGrotto:{to:"grotto",spawn:[768,870]},forestGrottoBack:{to:"ruins",spawn:[1060,760]},forestGrottoToMirror:{to:"mirror",spawn:[768,860]},forestMirrorBack:{to:"grotto",spawn:[1100,620]}
};
FOREST_STATIONS.push(forestStation("forestToMist","Nebelpfad","↗",1110,805,1215,780,"Tiefer in den Wald"));
const FOREST_AREAS={
 clearing:FOREST_STATIONS,
 mist:[
 forestStation("forestMistBack","Zur Lichtung","↟",768,900,768,955,"Zurück zur Lichtung"),
 forestStation("forestMistWest","Nachtstein","☾",430,540,430,318,"Das westliche Wegzeichen"),
 forestStation("forestMistMid","Schweigestein","◇",770,525,770,305,"Das mittlere Wegzeichen"),
 forestStation("forestMistEast","Sternstein","✶",1120,540,1120,318,"Das östliche Wegzeichen"),
 forestStation("forestMistGate","Wegtor","⛩",768,335,768,255,"Die drei Zeichen prüfen"),
 forestStation("forestMistToRuins","Wurzelarchiv","↗",1030,390,1100,255,"Dem alten Wasserlauf folgen")],
 ruins:[
 forestStation("forestRuinsBack","Zum Nebelpfad","↟",768,900,768,955,"Zurück zum Nebelpfad"),
 forestStation("forestRuinWest","Linkes Becken","≋",330,465,290,355,"Das linke Ventil regulieren"),
 forestStation("forestRuinMid","Mittleres Becken","≋",920,345,935,215,"Das mittlere Ventil regulieren"),
 forestStation("forestRuinEast","Rechtes Becken","≋",1210,465,1250,355,"Das rechte Ventil regulieren"),
 forestStation("forestRuinConsole","Wasserwerk","⚙",768,335,768,255,"Die Wasserrinne öffnen"),
 forestStation("forestRuinsToGrotto","Quellgrotte","↗",1110,805,1210,780,"Zur verborgenen Quelle")],
 grotto:[
 forestStation("forestGrottoBack","Zum Wurzelarchiv","↟",768,900,768,955,"Zurück zum Archiv"),
 forestStation("forestGrottoWest","Laternenfragment","☼",330,465,280,345,"Eine alte Steintafel lesen"),
 forestStation("forestGrottoEast","Mondfragment","☾",1210,465,1250,345,"Ein eingeritztes Siegel lesen"),
 forestStation("forestGrottoTrace","Quellenfragment","≋",1060,690,1190,645,"Spuren im Stein untersuchen"),
 forestStation("forestGrottoAltar","Quellenaltar","◉",768,335,768,255,"Den Strom durch die Siegel lenken")]
};
// Orte des zweiten Handlungsbogens "Die lange Nacht"
FOREST_AREAS.mist.push(forestStation("nightLamp","Zerbrochene Lampe","☗",450,720,450,625,"Etwas glimmt im Moos"));
FOREST_AREAS.ruins.push(forestStation("nightMarks","Kreidestriche","✎",450,750,450,540,"Striche an der Mauer"));
FOREST_AREAS.grotto.push(forestStation("nightSteps","Nasse Spuren","∴",840,600,880,520,"Spuren aus dem Wasser"),forestStation("nightCircle","Steinkreis","◎",560,710,560,575,"Zehn Steine im Kreis"));
FOREST_AREAS.ruins.push(forestStation("nightHandle","Etwas Glänzendes","⚿",540,750,540,540,"Zwischen den Strichen"));
FOREST_AREAS.grotto.push(forestStation("nightDoor","Tür im Wasser","▯",1150,520,1275,190,"Eine Tür, wo keine war"),forestStation("forestGrottoToMirror","Der zweite Laden","↗",1180,585,1215,560,"Durch das Wasser"));
FOREST_AREAS.mirror=[forestStation("forestMirrorBack","Zurück zur Grotte","↟",768,900,768,955,"Hinaus durch das Wasser"),forestStation("nightBox","Spieluhr","♪",505,720,505,625,"Es klimpert leise"),forestStation("nightDiary","Laborbuch","❏",1080,740,1100,640,"Deine Schrift")];
// Der Glockenhain liegt neben dem Nebelpfad. Er öffnet sich erst mit Ilvis Lied und bleibt danach begehbar.
FOREST_PORTALS.forestMistToFrost={to:"frost",spawn:[768,850]};FOREST_PORTALS.forestFrostBack={to:"mist",spawn:[400,660]};
FOREST_AREAS.mist.push(forestStation("forestMistToFrost","Glockenhain","❄",320,640,255,600,"Wo der Nebel aufgegangen ist"));
FOREST_AREAS.frost=[forestStation("forestFrostBack","Zum Nebelpfad","↟",768,900,768,955,"Zurück durch den Nebel")];
const forestAreaOf=id=>Object.keys(FOREST_AREAS).find(area=>FOREST_AREAS[area].some(st=>st.id===id));
function forestRoutePortal(from,to){if(from===to)return null;if(from==="lake")return "forestLakeBack";if(to==="lake")return from==="clearing"?"forestToLake":forestRoutePortal(from,"clearing");if(from==="frost"&&to!=="frost")return "forestFrostBack";if(to==="frost"&&from!=="frost")return from==="mist"?"forestMistToFrost":forestRoutePortal(from,"mist");const order=Object.keys(FOREST_AREAS),i=order.indexOf(from),j=order.indexOf(to);return i===j?null:i<j?["forestToMist","forestMistToRuins","forestRuinsToGrotto","forestGrottoToMirror"][i]:[null,"forestMistBack","forestRuinsBack","forestGrottoBack","forestMirrorBack"][i]}
const FOREST_HOST_HOME={x:918,y:560},FOREST_HOST_ENTRANCE={x:1210,y:630};
const frostPoint=p=>({x:clamp(p.x,300,1240),y:clamp(p.y,455,920)}); // nicht auf den zugefrorenen Teich
const forestPoint=p=>({x:clamp(p.x,270,1240),y:clamp(p.y,320,920)});
const CHILD_MAPS={garden:{entry:"greenhouse",exit:"gardenExit",first:"plot0",stations:GARDEN_STATIONS},village:{entry:"village",exit:"villageExit",first:"villageBoard",stations:VILLAGE_STATIONS},annex:{entry:"annex",exit:"annexExit",first:"reserve",stations:ANNEX_STATIONS},forest:{entry:"forest",exit:"forestExit",first:"forestKeeper",stations:Object.values(FOREST_AREAS).flat()}};
const childForStation=id=>Object.values(CHILD_MAPS).find(a=>a.stations.some(s=>s.id===id));
const villagePoint=p=>({x:clamp(p.x,130,1400),y:clamp(p.y,425,944)});
const annexPoint=p=>({x:clamp(p.x,280,1270),y:clamp(p.y,410,905)});
const GARDEN_BEDS=[{x:172,y:342,w:348,h:91},{x:1015,y:342,w:348,h:91},{x:103,y:562,w:404,h:108},{x:1030,y:562,w:400,h:108}];
const gardenPoint=p=>({x:clamp(p.x,565,970),y:clamp(p.y,365,910)});
const OUTSIDE_START={x:768,y:445};
const VISITOR_POSITION={x:400,y:660};
const exteriorPoint=(p)=>({x:clamp(p.x,270,1260),y:clamp(p.y,365,900)});
const validExteriorPoint=(p)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=270&&p.x<=1260&&p.y>=365&&p.y<=900;
const CUSTOMER_TARGETS=[{x:420,y:755},{x:650,y:772},{x:880,y:755},{x:1110,y:772},{x:175,y:810},{x:1350,y:810}];
const CLERK_HOME={x:985,y:421},CLERK_DESK={x:835,y:420};
const NPC_RANGE=100;
const BLOCKS=[{x:0,y:0,w:1536,h:318},{x:0,y:300,w:263,h:315},{x:1295,y:327,w:241,h:276},{x:430,y:443,w:674,h:181},{x:0,y:960,w:674,h:64},{x:862,y:960,w:674,h:64}];
function validPoint(x,y,pad=14){return x>=47+pad&&x<=1489-pad&&y>=320+pad&&y<=1006-pad&&!BLOCKS.some(b=>x>b.x-pad&&x<b.x+b.w+pad&&y>b.y-pad&&y<b.y+b.h+pad)}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function directClear(a,b){const length=dist(a,b);for(let t=0;t<=length;t+=6){let r=length?t/length:0;if(!validPoint(a.x+(b.x-a.x)*r,a.y+(b.y-a.y)*r))return false}return validPoint(b.x,b.y)}
function pathfind(from,to){
 if(!validPoint(to.x,to.y)){let best=null;for(let x=64;x<=1472;x+=24)for(let y=336;y<=984;y+=24)if(validPoint(x,y)){let d=dist({x,y},to);if(!best||d<best.d)best={x,y,d}}if(!best)return [];to={x:best.x,y:best.y}}
 if(directClear(from,to))return [to];
 const step=24,cols=64,rows=43,key=(x,y)=>y*cols+x,pt=(x,y)=>({x:x*step+12,y:y*step+12});
 function nearest(p){let best;for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let q=pt(x,y);if(validPoint(q.x,q.y)){let d=dist(p,q);if(!best||d<best.d)best={x,y,d}}}return best}
 let a=nearest(from),b=nearest(to);if(!a||!b)return [];
 const begin=key(a.x,a.y),end=key(b.x,b.y),front=[{x:a.x,y:a.y,f:0}],cost=new Map([[begin,0]]),prev=new Map(),closed=new Set();let found=false;
 while(front.length){front.sort((a,b)=>b.f-a.f);let cur=front.pop(),k=key(cur.x,cur.y);if(closed.has(k))continue;closed.add(k);if(k===end){found=true;break}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let x=cur.x+dx,y=cur.y+dy;if(x<0||x>=cols||y<0||y>=rows)continue;let q=pt(x,y);if(!validPoint(q.x,q.y)||!directClear(pt(cur.x,cur.y),q))continue;let nk=key(x,y),g=cost.get(k)+Math.hypot(dx,dy);if(g<(cost.get(nk)??Infinity)){cost.set(nk,g);prev.set(nk,k);front.push({x,y,f:g+Math.hypot(x-b.x,y-b.y)})}}}
 if(!found)return [];
 let seq=[to],k=end;while(k!==begin&&prev.has(k)){seq.push(pt(k%cols,Math.floor(k/cols)));k=prev.get(k)}seq.reverse();
 let smooth=[],cur=from;while(seq.length){let i=seq.length-1;while(i>0&&!directClear(cur,seq[i]))i--;if(!directClear(cur,seq[i]))return [];cur=seq[i];smooth.push(cur);seq.splice(0,i+1)}return smooth;
}
// Presentation-only camera. Logical positions, paths, interactions and saves are unchanged.
function cameraFrame(w,h,player,zoom=1,overview=false,top=0,bottom=h){
 const usable=Math.max(1,bottom-top),scale=overview?Math.min(w/WORLD_W,usable/WORLD_H):Math.max(w/WORLD_W,h/WORLD_H)*zoom;
 const sw=WORLD_W*scale,sh=WORLD_H*scale,centerY=top+usable/2;
 return {scale,x:sw>w?clamp(w/2-player.x*scale,w-sw,0):(w-sw)/2,y:sh>h?clamp(centerY-player.y*scale,h-sh,0):overview?top+(usable-sh)/2:(h-sh)/2};
}
const CAMERA_SHORT={herbs:"Rohstoffe",brew:"Kessel",shelf:"Auslage",guild:"Handel",research:"Skilltree",refine:"Veredeln",counter:"Theke",gate:"Hof",return:"Laden",mailbox:"Post",greenhouse:"Garten",annex:"Lager",village:"Dorf",visitor:"Besucher",gardenExit:"Hof",villageExit:"Hof",annexExit:"Hof",market:"Markt",villageBoard:"Brett",builder:"Baumeister",reserve:"Regal",annexBuild:"Ausbau",plot0:"Beet 1",plot1:"Beet 2",plot2:"Beet 3",plot3:"Beet 4"};
function packCameraRail(entries,top,bottom,gap=48){
 if(!entries.length)return [];
 const order=entries.slice().sort((a,b)=>a.y-b.y),spacing=Math.min(gap,Math.max(1,(bottom-top)/(Math.max(1,order.length-1))));
 const positions=order.map((e,i)=>clamp(e.y,top+i*spacing,bottom-(order.length-1-i)*spacing));
 for(let i=1;i<positions.length;i++)positions[i]=Math.max(positions[i],positions[i-1]+spacing);
 return order.map((e,i)=>({...e,y:positions[i]}));
}
