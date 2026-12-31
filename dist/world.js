"use strict";
// World geometry uses the painted shop floor in logical coordinates.
// The economy has no dependency on this renderer, so a later 3D client can reuse it.
const WORLD_W=1536,WORLD_H=1024;
const PLAYER_START={x:690,y:390};
const STATIONS=[
 {id:"herbs",name:"Rohstofflager",icon:"❧",x:350,y:350,lx:265,ly:248,desc:"Vorräte prüfen und Zutaten beschaffen"},
 {id:"brew",name:"Kessel",icon:"⚗",x:762,y:355,lx:762,ly:235,desc:"Alchemistische Experimente durchführen"},
 {id:"shelf",name:"Auslage",icon:"▧",x:1110,y:350,lx:1113,ly:250,desc:"Elixiere ins Verkaufsregal einräumen"},
 {id:"guild",name:"Großhandel",icon:"◇",x:1235,y:350,lx:1379,ly:238,desc:"Überschüssige Elixiere verkaufen"},
 {id:"research",name:"Ausbau",icon:"✧",x:1239,y:495,lx:1391,ly:476,desc:"Technologien und Ladenausbau"},
 {id:"refine",name:"Veredelung",icon:"✦",x:310,y:470,lx:153,ly:510,desc:"Meisterelixiere herstellen"},
 {id:"counter",name:"Theke",icon:"◈",x:590,y:412,lx:767,ly:548,desc:"Kunden bedienen und Gold verdienen"},
 {id:"gate",name:"Zum Hof",icon:"↟",x:768,y:930,lx:768,ly:900,desc:"Zum Vorhof hinausgehen"}
];
// The courtyard deliberately has a separate walkable surface; the interior NPCs
// continue walking behind the scenes and the saved position is always indoors.
const COURTYARD_STATIONS=[
 {id:"return",name:"Zum Laden",icon:"⌂",x:768,y:410,lx:768,ly:319,desc:"Den Laden betreten"},
 {id:"mailbox",name:"Briefkasten",icon:"✉",x:1245,y:550,lx:1330,ly:415,desc:"Fernaufträge abgeben"},
 {id:"greenhouse",name:"Gewächshaus",icon:"🌱",x:335,y:415,lx:332,ly:347,desc:"Ein begehbares Gewächshaus errichten oder betreten"},
 {id:"annex",name:"Lagerhaus",icon:"▧",x:1070,y:415,lx:1050,ly:347,desc:"Dein Lagerhaus betreten oder errichten"},
 {id:"village",name:"Zum Dorf",icon:"⌂",x:768,y:889,lx:768,ly:880,desc:"Zum Dorfplatz gehen"},
 {id:"forest",name:"Zum Wald",icon:"❧",x:1085,y:865,lx:1085,ly:815,desc:"Die alte Waldlichtung besuchen"},
 {id:"visitor",name:"Reisender",icon:"✧",x:490,y:660,lx:400,ly:525,desc:"Einen Besucher begrüßen"}
];
const GARDEN_STATIONS=[
 {id:"gardenExit",name:"Zum Hof",icon:"↟",x:768,y:392,lx:768,ly:300,desc:"Zurück in den Hof"},
 {id:"plot0",name:"Beet 1",icon:"❧",x:580,y:430,lx:346,ly:287,desc:"Aussäen und ernten"},
 {id:"plot1",name:"Beet 2",icon:"❧",x:955,y:430,lx:1195,ly:287,desc:"Aussäen und ernten"},
 {id:"plot2",name:"Beet 3",icon:"❧",x:580,y:630,lx:302,ly:500,desc:"Aussäen und ernten"},
 {id:"plot3",name:"Beet 4",icon:"❧",x:955,y:630,lx:1220,ly:500,desc:"Aussäen und ernten"}
];
const VILLAGE_STATIONS=[
 {id:"villageExit",name:"Zum Hof",icon:"↟",x:768,y:930,lx:768,ly:950,desc:"Zum eigenen Laden zurückgehen"},
 {id:"market",name:"Dorfmarkt",icon:"❧",x:325,y:510,lx:260,ly:334,desc:"Nahla besuchen und Rohstoffe kaufen"},
 {id:"villageBoard",name:"Schwarzes Brett",icon:"▤",x:738,y:442,lx:738,ly:298,desc:"Freiwillige Dorfaufträge annehmen und abgeben"},
 {id:"builder",name:"Baumeister",icon:"⚒",x:1150,y:510,lx:1150,ly:334,desc:"Bran besuchen und das Lagerhaus ausbauen"}
];
const ANNEX_STATIONS=[
 {id:"annexExit",name:"Zum Hof",icon:"↟",x:768,y:425,lx:768,ly:320,desc:"Zurück in den Hof"},
 {id:"reserve",name:"Vorratsregal",icon:"▧",x:1150,y:485,lx:1185,ly:345,desc:"Waren sicher einlagern oder zurückholen"},
 {id:"annexBuild",name:"Ausbau",icon:"⚒",x:410,y:475,lx:365,ly:345,desc:"Den Baumeister aufsuchen"}
];
const FOREST_STATIONS=[
 {id:"forestExit",name:"Zum Hof",icon:"↟",x:768,y:900,lx:768,ly:940,desc:"Zurück zum Laden"},
 {id:"forestBloom",name:"Mondlichtpilze",icon:"✿",x:300,y:458,lx:235,ly:340,desc:"Seltene Pilze sammeln"},
 {id:"forestSpring",name:"Alte Quelle",icon:"≋",x:768,y:335,lx:768,ly:250,desc:"Quellwasser holen"},
 {id:"forestResin",name:"Bernsteinharz",icon:"◆",x:1210,y:455,lx:1320,ly:350,desc:"Harz am alten Baum sammeln"},
 {id:"forestLantern",name:"Waldlaterne",icon:"✧",x:420,y:420,lx:390,ly:275,desc:"Die alte Laterne am Waldweg untersuchen"},
 {id:"forestKeeper",name:"Auftraggeber",icon:"✧",x:820,y:680,lx:918,ly:445,desc:"Über den Sonderauftrag sprechen"}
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
 forestStation("forestMistWest","Nachtstein","☾",330,465,290,355,"Das westliche Wegzeichen"),
 forestStation("forestMistMid","Schweigestein","◇",770,525,770,438,"Das mittlere Wegzeichen"),
 forestStation("forestMistEast","Sternstein","✶",1210,465,1250,355,"Das östliche Wegzeichen"),
 forestStation("forestMistGate","Wegtor","✧",768,335,768,255,"Die drei Zeichen prüfen"),
 forestStation("forestMistToRuins","Wurzelarchiv","↗",1030,390,1100,255,"Dem alten Wasserlauf folgen")],
 ruins:[
 forestStation("forestRuinsBack","Zum Nebelpfad","↟",768,900,768,955,"Zurück zum Nebelpfad"),
 forestStation("forestRuinWest","Linkes Becken","≋︎",330,465,290,355,"Das linke Ventil regulieren"),
 forestStation("forestRuinMid","Mittleres Becken","≋︎",768,535,768,435,"Das mittlere Ventil regulieren"),
 forestStation("forestRuinEast","Rechtes Becken","≋︎",1210,465,1250,355,"Das rechte Ventil regulieren"),
 forestStation("forestRuinConsole","Wasserwerk","⚙",768,335,768,255,"Die Wasserrinne öffnen"),
 forestStation("forestRuinsToGrotto","Quellgrotte","↗",1110,805,1210,780,"Zur verborgenen Quelle")],
 grotto:[
 forestStation("forestGrottoBack","Zum Wurzelarchiv","↟",768,900,768,955,"Zurück zum Archiv"),
 forestStation("forestGrottoWest","Laternenfragment","✧",330,465,280,345,"Eine alte Steintafel lesen"),
 forestStation("forestGrottoEast","Mondfragment","☾",1210,465,1250,345,"Ein eingeritztes Siegel lesen"),
 forestStation("forestGrottoTrace","Quellenfragment","≋︎",1060,690,1190,645,"Spuren im Stein untersuchen"),
 forestStation("forestGrottoAltar","Quellenaltar","✶",768,335,768,255,"Den Strom durch die Siegel lenken")]
};
// Orte des zweiten Handlungsbogens "Die lange Nacht"
FOREST_AREAS.mist.push(forestStation("nightLamp","Zerbrochene Lampe","☗",450,720,450,625,"Etwas glimmt im Moos"));
FOREST_AREAS.ruins.push(forestStation("nightMarks","Kreidestriche","▤",450,750,450,625,"Striche an der Mauer"));
FOREST_AREAS.grotto.push(forestStation("nightSteps","Nasse Spuren","∴",840,600,880,520,"Spuren aus dem Wasser"),forestStation("nightCircle","Steinkreis","◎",560,710,560,575,"Zehn Steine im Kreis"));
FOREST_AREAS.ruins.push(forestStation("nightHandle","Etwas Glänzendes","⚿",1070,740,1110,640,"Zwischen den Strichen"));
FOREST_AREAS.grotto.push(forestStation("nightDoor","Tür im Wasser","▯",1150,520,1180,340,"Eine Tür, wo keine war"),forestStation("forestGrottoToMirror","Der zweite Laden","↗",1180,585,1215,560,"Durch das Wasser"));
FOREST_AREAS.mirror=[forestStation("forestMirrorBack","Zurück zur Grotte","↟",768,900,768,955,"Hinaus durch das Wasser"),forestStation("nightBox","Spieluhr","♪",505,720,505,625,"Es klimpert leise"),forestStation("nightDiary","Laborbuch","▤",1080,740,1100,640,"Deine Schrift")];
const forestAreaOf=id=>Object.keys(FOREST_AREAS).find(area=>FOREST_AREAS[area].some(st=>st.id===id));
function forestRoutePortal(from,to){const order=Object.keys(FOREST_AREAS),i=order.indexOf(from),j=order.indexOf(to);return i===j?null:i<j?["forestToMist","forestMistToRuins","forestRuinsToGrotto","forestGrottoToMirror"][i]:[null,"forestMistBack","forestRuinsBack","forestGrottoBack","forestMirrorBack"][i]}
const FOREST_HOST_HOME={x:918,y:560},FOREST_HOST_ENTRANCE={x:1210,y:630};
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
const CAMERA_SHORT={herbs:"Rohstoffe",brew:"Kessel",shelf:"Auslage",guild:"Handel",research:"Ausbau",refine:"Veredeln",counter:"Theke",gate:"Hof",return:"Laden",mailbox:"Post",greenhouse:"Garten",annex:"Lager",village:"Dorf",visitor:"Besucher",gardenExit:"Hof",villageExit:"Hof",annexExit:"Hof",market:"Markt",villageBoard:"Brett",builder:"Baumeister",reserve:"Regal",annexBuild:"Ausbau",plot0:"Beet 1",plot1:"Beet 2",plot2:"Beet 3",plot3:"Beet 4"};
function packCameraRail(entries,top,bottom,gap=48){
 if(!entries.length)return [];
 const order=entries.slice().sort((a,b)=>a.y-b.y),spacing=Math.min(gap,Math.max(1,(bottom-top)/(Math.max(1,order.length-1))));
 const positions=order.map((e,i)=>clamp(e.y,top+i*spacing,bottom-(order.length-1-i)*spacing));
 for(let i=1;i<positions.length;i++)positions[i]=Math.max(positions[i],positions[i-1]+spacing);
 return order.map((e,i)=>({...e,y:positions[i]}));
}
class ShopWorld{
 constructor({onStation,onNear,onPosition,onMove,onReady,getCustomers,getShop,getLabor=()=>({}),position,onCustomerSelect=()=>{},onCustomerInteract=()=>{}}){
  this.onStation=onStation;this.onNear=onNear;this.onPosition=onPosition;this.onMove=onMove;this.onReady=onReady;this.getCustomers=getCustomers;this.getShop=getShop;this.getLabor=getLabor;this.upgradeArt=new Image();this.upgradeArt.src=Workshop.art;this.onCustomerSelect=onCustomerSelect;this.onCustomerInteract=onCustomerInteract;
  this.viewport=$("viewport");this.world=$("world");this.canvas=$("scene");this.ctx=this.canvas.getContext("2d");this.ctx.imageSmoothingEnabled=false;this.shopArt=$("shopArt");this.yardArt=$("courtyardArt");this.gardenArt=$("gardenArt");this.villageArt=$("villageArt");this.annexArt=$("annexArt");this.forestArt=$("forestArt");this.sceneRevision=0;
  this.player={x:position?.x??PLAYER_START.x,y:position?.y??PLAYER_START.y,dir:"south",moving:false};if(!validPoint(this.player.x,this.player.y))Object.assign(this.player,PLAYER_START);this.keys=new Set();this.path=[];this.destination=null;this.pickupIntent=null;this.selectedCustomer=null;this.customerDestination=null;this.customerApproach=null;this.customerAnchor=null;this.hoverCustomer=null;this.npc=new Map();this.departures=[];this.particles=[];this.lastNear="";this.validLabels=new Map();this.scale=1;this.camX=0;this.camY=0;this.cameraZoom=1;this.cameraOverview=false;this.cameraPeek=false;this.cameraPeekTimer=null;this.touchPoints=new Map();this.touchGesture=false;this.pinchStart=0;this.pinchZoom=1;this.now=performance.now();this.sprite={};this.characterSprites=new Map();this.clerkActor=null;this.active=true;this.inCourtyard=false;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;this.forestArea="clearing";this.pendingForestTarget=null;this.pendingChildStation=null;this.staffActors=new Map();this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.visitorAvailable=false;this.visitorLabel="Reisender";this.pendingExteriorStation=null;this.pendingInteriorStation=null;this.pendingInteriorCustomer=null;this.courtyardArt=this.yardArt||new Image();if(!this.yardArt)this.courtyardArt.src="assets/courtyard.webp";this.syncSceneGraphics();
  ["south","north","west","east"].forEach(dir=>{let img=new Image();img.src="assets/alchemist-"+dir+".webp";this.sprite[dir]=img});for(const src of new Set(Object.values(Characters.roster))){const im=new Image();im.src=src;this.characterSprites.set(src,im)}
  this.renderStations();
  const logical=e=>{const rect=this.world.getBoundingClientRect();return {x:(e.clientX-rect.left)*WORLD_W/rect.width,y:(e.clientY-rect.top)*WORLD_H/rect.height}};
  const walkAt=e=>{if(e.target.closest?.("button")||e.button>0)return;const p=logical(e);if(p.x<0||p.x>WORLD_W||p.y<0||p.y>WORLD_H)return;if(this.inCourtyard){if(!this.childScene()&&this.visitorAvailable&&dist(p,{x:VISITOR_POSITION.x,y:VISITOR_POSITION.y-52})<80){this.goto("visitor");return}if(this.inVillage){let npc=[{id:"market",x:325,y:480},{id:"builder",x:1150,y:480}].find(z=>dist(p,{x:z.x,y:z.y-47})<83);if(npc){this.goto(npc.id);return}}
  let st=this.currentStations().find(s=>dist(p,{x:s.lx,y:s.ly})<85);if(st){this.goto(st.id);return}if(this.inGarden){let i=GARDEN_BEDS.findIndex(b=>p.x>=b.x-30&&p.x<=b.x+b.w+30&&p.y>=b.y-30&&p.y<=b.y+b.h+30);if(i>=0){this.goto("plot"+i);return}}this.moveTo(p);return}const uid=this.hitCustomer(p);if(uid!==null){this.gotoCustomer(uid);return}let st=STATIONS.find(s=>dist(p,{x:s.lx,y:s.ly})<85);if(st){this.goto(st.id);return}this.moveTo(p)};
  const pinchDistance=()=>{const p=[...this.touchPoints.values()];return p.length>=2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};
  this.viewport.addEventListener("pointerdown",e=>{if(e.target.closest?.("button")||e.button>0)return;if(e.pointerType!=="touch"){walkAt(e);return}e.preventDefault();this.touchPoints.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});this.viewport.setPointerCapture?.(e.pointerId);if(this.touchPoints.size>=2){this.touchGesture=true;this.pinchStart=pinchDistance();this.pinchZoom=this.cameraZoom}});
  this.viewport.addEventListener("pointermove",e=>{if(e.pointerType==="touch"){const p=this.touchPoints.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.sx,p.y-p.sy)>12)this.touchGesture=true;if(!document.body.classList.contains("mobile-ui")&&this.touchPoints.size>=2&&this.pinchStart>0){const ratio=pinchDistance()/this.pinchStart;if(ratio>1.17)this.setCameraZoom(1.3);else if(ratio<.86)this.setCameraZoom(1); }return}const uid=e.target.closest?.("button")||this.inCourtyard?null:this.hitCustomer(logical(e));this.hoverCustomer=uid;this.viewport.style.cursor=uid!==null?"pointer":""});
  const releaseTouch=(e,cancel=false)=>{if(!this.touchPoints.has(e.pointerId))return;const wasTap=!cancel&&!this.touchGesture&&this.touchPoints.size===1;this.touchPoints.delete(e.pointerId);if(!this.touchPoints.size){this.touchGesture=false;this.pinchStart=0}if(wasTap)walkAt(e)};
  this.viewport.addEventListener("pointerup",e=>releaseTouch(e));this.viewport.addEventListener("pointercancel",e=>releaseTouch(e,true));this.viewport.addEventListener("lostpointercapture",e=>releaseTouch(e,true));
  this.viewport.addEventListener("pointerleave",()=>{this.hoverCustomer=null;this.viewport.style.cursor=""});
  this.viewport.addEventListener("wheel",e=>{if(document.body.classList.contains("mobile-ui")||e.target.closest?.("button"))return;e.preventDefault();this.setCameraZoom(e.deltaY<0?1.3:1)},{passive:false});
  $("center").onclick=()=>{this.cameraOverview=false;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()};
  $("cameraZoom").onclick=()=>this.setCameraZoom(this.cameraZoom===1?1.3:1);
  $("cameraOverview").onclick=()=>{this.cameraOverview=!this.cameraOverview;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()};
  const keys=["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"];
  window.addEventListener("keydown",e=>{const target=e.target;if(target?.matches?.("input,select,textarea")||$("modal").open)return;let k=e.key.toLowerCase();if(keys.includes(k)){e.preventDefault();if(!this.keys.size){this.onMove();this.cancelRoute()}this.keys.add(k)}else if(k==="e"&&!e.repeat){e.preventDefault();this.use()}else if(k==="escape"){this.cancelRoute();this.clearCustomer()}});
  document.querySelectorAll("[data-key]").forEach(b=>{const k=b.dataset.key;b.addEventListener("pointerdown",e=>{e.preventDefault();this.onMove();this.cancelRoute();this.keys.add(k);b.setPointerCapture?.(e.pointerId)});const release=()=>this.keys.delete(k);b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);b.addEventListener("lostpointercapture",release)});window.addEventListener("keyup",e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener("blur",()=>this.keys.clear());$("use").onclick=()=>this.use();
  window.addEventListener("resize",()=>this.camera());if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>this.camera()).observe(this.viewport);
  this.camera();requestAnimationFrame(t=>this.loop(t));
 }
 // The two image elements keep their sources for the entire session. Replacing
 // the source of a transformed image can strand a blank compositor layer on
 // mobile WebViews. Explicitly reset the canvas and layer on scene changes.
 syncSceneGraphics(){
  this.sceneRevision++;
  this.viewport.classList.toggle("courtyard",this.inCourtyard);
  const scene=this.childScene()|| (this.inCourtyard?"courtyard":"shop");this.world.dataset.scene=scene;this.viewport.dataset.scene=scene;this.viewport.dataset.forestArea=this.inForest?this.forestArea:"";const journal=$("forestJournalButton");if(journal){journal.hidden=!this.inForest;if(this.inForest)journal.textContent="❧ "+Expedition.areas[this.forestArea].name+" · Journal"}this.world.dataset.forestArea=this.viewport.dataset.forestArea;window.alchemistRoomChanged?.(scene);
  if($("gameTitle"))$("gameTitle").textContent=({garden:"Dein Gewächshaus",village:"Dorfplatz",annex:"Dein Lagerhaus",forest:Expedition.areas[this.forestArea||"clearing"].name,courtyard:"Dein Vorhof",shop:"Dein Alchemistenladen"})[scene];
  if($("customerCount"))$("customerCount").textContent=this.inGarden?"🌱 Gewächshaus":this.getCustomers().length+"/"+customerCapacity()+" Kunden";
  if(this.shopArt)this.shopArt.hidden=this.inCourtyard;
  if(this.yardArt)this.yardArt.hidden=scene!=="courtyard";
  if(this.gardenArt)this.gardenArt.hidden=!this.inGarden;
  if(this.villageArt)this.villageArt.hidden=!this.inVillage;
  if(this.annexArt)this.annexArt.hidden=!this.inAnnex;
  if(this.forestArt){this.forestArt.hidden=!this.inForest;if(this.inForest)this.syncForestArt()}
  this.canvas.width=WORLD_W;this.canvas.height=WORLD_H;
  this.ctx=this.canvas.getContext("2d");
  this.ctx.setTransform?.(1,0,0,1,0,0);this.ctx.globalAlpha=1;this.ctx.globalCompositeOperation="source-over";this.ctx.imageSmoothingEnabled=false;
  this.ctx.clearRect(0,0,WORLD_W,WORLD_H);
  this.hoverCustomer=null;this.viewport.style.cursor="";
  this.camera();
  // Redraw after room changes without overriding the selected camera.
  const revision=this.sceneRevision;
  
  requestAnimationFrame(()=>{if(this.sceneRevision===revision)this.camera()});
 }
 childScene(){return this.inGarden?"garden":this.inVillage?"village":this.inAnnex?"annex":this.inForest?"forest":null}
 exteriorClamp(p){return (this.inGarden?gardenPoint:this.inVillage?villagePoint:this.inAnnex?annexPoint:this.inForest?forestPoint:exteriorPoint)(p)}
 currentStations(){if(this.inForest)return FOREST_AREAS[this.forestArea||"clearing"].filter(st=>(!FOREST_PORTALS[st.id]||Expedition.allowed(this.getShop(),FOREST_PORTALS[st.id].to))&&(!Night.stations[st.id]||Night.visible(this.getShop(),st.id)));const child=CHILD_MAPS[this.childScene()];return child?(TRAINING_MODE&&this.inVillage?child.stations.filter(st=>["market","villageExit"].includes(st.id)):child.stations):this.inCourtyard?COURTYARD_STATIONS.filter(s=>(s.id!=="visitor"||this.visitorAvailable)&&(s.id!=="forest"||(!TRAINING_MODE&&storyEnabled()))&&(!TRAINING_MODE||!["greenhouse","annex","forest"].includes(s.id))):STATIONS}
 renderStations(){
  const visible=this.currentStations();this.validLabels.clear();document.body.classList.toggle("in-shop-scene",!this.inCourtyard);
  const label=st=>st.id==="visitor"?this.visitorLabel:Night.label(this.getShop(),st.id)||Expedition.stationLabel(this.getShop(),st.id)||st.name;
  $("stations").innerHTML=visible.map(st=>`<button class="station" style="left:${st.lx}px;top:${st.ly}px" data-short="${CAMERA_SHORT[st.id]||st.name}" data-station="${st.id}" aria-label="${label(st)}: ${st.desc}" title="${st.desc}"><span class="st-icon">${st.icon}</span><span>${label(st)}</span></button>`).join("");
  $("quickStations").innerHTML=visible.map(st=>`<button class="quick" data-go="${st.id}" title="${st.desc}">${st.icon} ${label(st)}</button>`).join("");
  document.querySelectorAll("[data-station]").forEach(b=>{this.validLabels.set(b.dataset.station,b);b.addEventListener("pointerdown",e=>e.stopPropagation());b.addEventListener("click",()=>this.goto(b.dataset.station))});
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>this.goto(b.dataset.go));
  this.lastNear="";this.positionStationLabels();
 }
 setVisitorState(available,label="Reisender"){
  available=!!available;label=String(label||"Reisender");
  if(available===this.visitorAvailable&&label===this.visitorLabel)return;
  this.visitorAvailable=available;this.visitorLabel=label;
  if(this.inCourtyard&&!this.childScene()){if(!available&&this.destination==="visitor")this.cancelRoute();this.renderStations()}
 }
 nearExterior(id){const st=this.currentStations().find(s=>s.id===id);return this.inCourtyard&&!!st&&(id!=="visitor"||this.visitorAvailable)&&dist(this.player,st)<=110}
 enterCourtyard(){
  if(this.inCourtyard)return false;
  const next=this.pendingExteriorStation;
  this.onMove();this.keys.clear();this.cancelRoute();this.clearCustomer();
  this.inCourtyard=true;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;this.player={...OUTSIDE_START,dir:"south",moving:false};
  this.onPosition({x:768,y:930});this.particles=[];this.syncSceneGraphics();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens. Tippe auf den Briefkasten, einen Besucher oder den Eingang.");
  this.renderStations();this.camera();this.onNear("Du bist im Vorhof. Tippe auf den Briefkasten oder den Eingang.");
  if(next)this.goto(next);
  return true;
 }
 exitCourtyard(){
  if(!this.inCourtyard)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inCourtyard=false;this.inGarden=false;this.inVillage=false;this.inAnnex=false;this.inForest=false;
  this.player={x:768,y:930,dir:"north",moving:false};
  this.onPosition({x:768,y:930});this.particles=[];this.syncSceneGraphics();
  this.viewport.setAttribute("aria-label","Alchemistenladen. Tippe auf Stationen und Kunden, oder benutze WASD und E.");
  this.renderStations();this.camera();this.onNear("Zurück im Laden.");return true;
 }
 enterGarden(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!Enterprise.state(this.getShop()).garden.built)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inGarden=true;this.player={x:768,y:430,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Gewächshaus des Alchemisten. Tippe auf ein Beet oder den Eingang.");this.onNear("Im Gewächshaus: Wähle ein freies Beet.");return true;
 }
 exitGarden(){
  if(!this.inGarden)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inGarden=false;this.player={x:335,y:435,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterVillage(){
  if(!this.inCourtyard||this.childScene())return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inVillage=true;this.player={x:768,y:870,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Dorfplatz mit Dorfmarkt, schwarzem Brett und Baumeister");this.onNear("Willkommen im Dorf. Der Laden pausiert, solange du hier bist.");return true;
 }
 exitVillage(){
  if(!this.inVillage)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inVillage=false;this.player={x:768,y:865,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterAnnex(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!Village.state(this.getShop()).annex)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inAnnex=true;this.player={x:768,y:470,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();
  this.viewport.setAttribute("aria-label","Vorratslager mit geschütztem Regal.");this.onNear("Dein Lagerhaus. Lagere am Vorratsregal Elixiere ein.");return true;
 }
 exitAnnex(){
  if(!this.inAnnex)return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inAnnex=false;this.inForest=false;this.player={x:1070,y:440,dir:"south",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 enterForest(){
  if(!this.inCourtyard||this.childScene()||TRAINING_MODE||!storyEnabled())return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.inForest=true;this.forestArea="clearing";Expedition.visit(this.getShop(),"clearing");this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:768,y:870,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Alte Waldlichtung. Sammelstellen und Auftraggeber.");this.onNear("Willkommen im Wald.");return true;
 }
 changeForestArea(id){
  const portal=FOREST_PORTALS[id];if(!portal||!this.inForest||!this.nearExterior(id)||!Expedition.allowed(this.getShop(),portal.to))return false;
  this.onMove();this.keys.clear();this.cancelRoute();this.forestArea=portal.to;Expedition.visit(this.getShop(),portal.to);
  this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:portal.spawn[0],y:portal.spawn[1],dir:"north",moving:false};this.particles=[];
  this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label",Expedition.areas[portal.to].name+" · Wald");this.onNear(Expedition.areas[portal.to].name);refreshStory();save();return true;
 }
 exitForest(){
  if(!this.inForest)return false;this.onMove();this.keys.clear();this.cancelRoute();this.inForest=false;this.forestHostActor=null;this.forestHostInitialized=false;this.player={x:1085,y:845,dir:"north",moving:false};this.particles=[];this.syncSceneGraphics();this.renderStations();this.camera();this.viewport.setAttribute("aria-label","Vorhof des Alchemistenladens.");this.onNear("Zurück im Hof.");return true;
 }
 near(){return this.currentStations().map(s=>({s,d:dist(this.player,s)})).sort((a,b)=>a.d-b.d)[0]}
 customerInfo(uid){return this.getCustomers().find(q=>q.uid===uid)||null}
 customerTarget(uid){const i=this.getCustomers().findIndex(q=>q.uid===uid);return i<0?null:CUSTOMER_TARGETS[Math.min(i,CUSTOMER_TARGETS.length-1)]}
 nearCustomer(maxDistance=NPC_RANGE,selectedFirst=true){if(this.inCourtyard)return null;const live=new Map(this.getCustomers().map(q=>[q.uid,q]));const nearby=[...this.npc.entries()].filter(([uid])=>live.has(uid)).map(([uid,p])=>({uid,p,d:dist(this.player,p),customer:live.get(uid)})).filter(a=>a.d<=maxDistance&&directClear(this.player,a.p)).sort((a,b)=>a.d-b.d);return (selectedFirst?nearby.find(a=>a.uid===this.selectedCustomer):null)||nearby[0]||null}
 orderText(p){const r=ITEMS[p.item];return (r?.icon||"?")+" "+(r?.name||"Elixier")+" ×"+p.qty}
 orderBubbleWidth(p){this.ctx.save();this.ctx.font="bold 19px system-ui";let w=clamp(this.ctx.measureText(this.orderText(p)).width+20,112,220);this.ctx.restore();return w}
 customerSignGeometry(p){let bw=this.orderBubbleWidth(p),x=p.x,top=p.y-160,dir="",visible=true;
  const w=this.viewport.clientWidth,h=this.viewport.clientHeight,sc=this.scale;
  if(document.body.classList.contains("mobile-ui")&&sc>0&&h>0){
   const b=this.cameraBounds(w,h),left=Math.max(0,-this.camX/sc),right=Math.min(WORLD_W,(w-this.camX)/sc),upper=Math.max(0,(b.top-this.camY)/sc),lower=Math.min(WORLD_H,(b.bottom-this.camY)/sc);
   const off=a=>a.x<left-25||a.x>right+25||a.y<upper||a.y-105>lower;
   if(off(p)){const hidden=[...this.npc.values()].filter(off),selected=hidden.find(a=>a.uid===this.selectedCustomer),urgent=hidden.find(a=>patienceWarning(this.customerInfo(a.uid)));visible=p.uid===(selected||urgent||hidden[0])?.uid;dir=p.x<left?"←":p.x>right?"→":p.y<upper?"↑":"↓";bw=Math.min(245,bw+25)}
   if(right-left>16){bw=Math.min(bw,right-left-12);x=clamp(x,left+bw/2+6,right-bw/2-6)}
   if(lower-upper>90)top=clamp(top,upper+25,lower-65);
  }else if(sc>0&&w>0){const l=Math.max(0,-this.camX/sc),e=Math.min(WORLD_W,(w-this.camX)/sc);if(e-l>bw+12)x=clamp(x,l+bw/2+6,e-bw/2-6)}return {x,top,bw,dir,visible};
 }
 hitCustomer(point){if(this.inCourtyard)return null;const live=new Set(this.getCustomers().map(q=>q.uid));const actors=[...this.npc.entries()].filter(([uid])=>live.has(uid)).sort((a,b)=>b[1].y-a[1].y);
  for(const [uid,p] of actors){const sprite=this.characterSprites.get(Characters.actor(p));const width=sprite?.naturalWidth&&sprite.naturalHeight?Math.max(28,101*sprite.naturalWidth/sprite.naturalHeight/2+6):30;const dx=Math.abs(point.x-p.x),dy=p.y-point.y;const selected=uid===this.selectedCustomer;
   const sign=this.customerSignGeometry(p),signDx=Math.abs(point.x-sign.x);if((dy>=-15&&dy<=106&&dx<=width)||(sign.visible&&point.y>=sign.top+40&&point.y<=sign.top+64&&signDx<=Math.max(34,(p.name?.length||0)*5+10))||(sign.visible&&point.y>=sign.top-23&&point.y<=sign.top+37&&signDx<=sign.bw/2+4))return uid;
  }return null
 }
 selectCustomer(uid){if(uid===null||!this.customerInfo(uid))return false;if(this.selectedCustomer!==uid){this.selectedCustomer=uid;this.onCustomerSelect(uid)}return true}
 cancelRoute(){this.pendingForestTarget=null;this.path=[];this.destination=null;this.pickupIntent=null;this.customerDestination=null;this.customerQuick=false;this.pendingCustomerQuick=false;this.customerApproach=null;this.customerAnchor=null;this.pendingExteriorStation=null;this.pendingInteriorStation=null;this.pendingInteriorCustomer=null;this.pendingAfterGarden=null;this.pendingGardenCustomer=null;this.pendingChildStation=null}
 clearCustomer(){if(this.customerDestination!==null)this.cancelRoute();if(this.selectedCustomer!==null){this.selectedCustomer=null;this.onCustomerSelect(null)}}
 // Find a walkable spot beside the person, not on their sprite or behind the counter.
 approachCustomer(anchor){const points=[];for(const radius of [68,83,52])for(let i=0;i<16;i++){const angle=i*Math.PI/8,p={x:anchor.x+radius*Math.cos(angle),y:anchor.y+radius*Math.sin(angle)};if(validPoint(p.x,p.y)&&directClear(p,anchor))points.push(p)}
  points.sort((a,b)=>dist(this.player,a)-dist(this.player,b));for(const p of points){const path=pathfind(this.player,p);if(path.length)return {p,path}}return null;
 }
 gotoCustomer(uid,quick=false){const child=CHILD_MAPS[this.childScene()];if(child){if(!this.customerInfo(uid))return false;this.goto(child.exit);if(!this.childScene())return this.gotoCustomer(uid,quick);this.pendingGardenCustomer=uid;this.pendingCustomerQuick=quick;return true}if(this.inCourtyard){if(!this.customerInfo(uid))return false;this.goto("return");if(!this.inCourtyard)return this.gotoCustomer(uid,quick);this.pendingInteriorCustomer=uid;this.pendingCustomerQuick=quick;return true}if(!this.customerInfo(uid)){if(uid===this.selectedCustomer)this.clearCustomer();return false}this.onMove();this.keys.clear();this.cancelRoute();this.selectCustomer(uid);this.customerQuick=quick;
  const p=this.npc.get(uid);if(p&&dist(this.player,p)<=NPC_RANGE&&directClear(this.player,p)){this.onCustomerInteract(uid,quick);return true}
  const anchor=p&&(!p.moving||dist(this.player,p)<180)?p:this.customerTarget(uid);if(!anchor){this.onCustomerInteract(uid,quick);return true}
  const approach=this.approachCustomer(anchor);if(!approach){this.onCustomerInteract(uid,quick);return true}
  this.path=approach.path;this.customerDestination=uid;this.customerApproach=approach.p;this.customerAnchor={x:anchor.x,y:anchor.y};return true
 }
 finishCustomerRoute(){const uid=this.customerDestination,anchor=this.customerAnchor,quick=this.customerQuick;this.customerDestination=null;this.customerApproach=null;this.customerAnchor=null;if(uid===null||!this.customerInfo(uid))return;
  const p=this.npc.get(uid),target=this.customerTarget(uid);if(p&&dist(this.player,p)>NPC_RANGE&&target&&anchor&&dist(target,anchor)>45){const approach=this.approachCustomer(target);if(approach&&dist(this.player,approach.p)>8){this.path=approach.path;this.customerDestination=uid;this.customerApproach=approach.p;this.customerAnchor={...target};return}}
  this.onCustomerInteract(uid,quick)
 }
 gotoQuickStation(id){
  if(id!=="shelf")return false;const st=STATIONS.find(s=>s.id===id);
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,"orders");return true}
  if(!this.goto(id))return false;
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,"orders");return true}
  this.pickupIntent={id,quick:true};return true
 }
 gotoPickup(id,job){
  const st=STATIONS.find(s=>s.id===id);if(!st||!["brew","refine"].includes(id)||this.getShop().devices[id]!==job||job.end>Date.now())return false;
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();this.onStation(id,true);return true}
  if(!this.goto(id))return false;
  // Some scene transitions can finish synchronously.
  if(!this.inCourtyard&&dist(this.player,st)<=110){this.cancelRoute();this.keys.clear();if(this.getShop().devices[id]===job)this.onStation(id,true);return true}
  this.pickupIntent={id,job};return true;
 }
 finishPickup(id,intent){if(intent.quick){this.onStation(id,"orders");return}if(this.getShop().devices[id]===intent.job&&intent.job.end<=Date.now())this.onStation(id,true)}
 goto(id){
  const child=CHILD_MAPS[this.childScene()],targetChild=childForStation(id),yard=COURTYARD_STATIONS.find(s=>s.id===id),indoor=STATIONS.find(s=>s.id===id);
  if(!yard&&!indoor&&!targetChild)return false;
  if((id==="forest"||targetChild===CHILD_MAPS.forest)&&(TRAINING_MODE||!storyEnabled()))return false;
  if(Night.stations[id]&&!Night.visible(this.getShop(),id))return false;
  if(targetChild===CHILD_MAPS.forest){const target=forestAreaOf(id),current=this.forestArea||"clearing";if(!Expedition.allowed(this.getShop(),target))return false;if(FOREST_PORTALS[id]&&!Expedition.allowed(this.getShop(),FOREST_PORTALS[id].to))return false;
   if(this.inForest&&target!==current){const portal=forestRoutePortal(current,target);if(!portal||!this.goto(portal))return false;if(this.forestArea!==current)return this.goto(id);this.pendingForestTarget=id;return true}
  }
  if(TRAINING_MODE&&(targetChild&&(!["market","villageExit"].includes(id))||["greenhouse","annex"].includes(id)))return false;
  if(this.inCourtyard){
   if(child&&id===child.entry)return this.goto(TRAINING_MODE&&this.inVillage?"market":child.first);
   if(child&&!this.currentStations().some(s=>s.id===id)){
    const dest=id==="gate"?"return":id;
    this.goto(child.exit);if(!this.childScene())return this.goto(dest);this.pendingAfterGarden=dest;return true;
   }
   if(id==="gate")id="return";
   const st=this.currentStations().find(s=>s.id===id);
   if(!st){
    if(!child&&targetChild){this.goto(targetChild.entry);if(this.childScene())return this.goto(id);if(this.destination===targetChild.entry)this.pendingChildStation=id;return true}
    if(indoor){this.goto("return");if(!this.inCourtyard)return this.goto(id);this.pendingInteriorStation=id;return true}
    return false;
   }
   this.onMove();this.keys.clear();this.cancelRoute();
   if(dist(this.player,st)<64){this.finishExteriorStation(id);return true}
   this.path=[{x:st.x,y:st.y}];this.destination=id;return true;
  }
  if(yard||targetChild){
   if(id==="return"||id==="visitor"&&!this.visitorAvailable)return false;
   this.goto("gate");if(this.inCourtyard)return this.goto(id);this.pendingExteriorStation=id;return true;
  }
  let st=STATIONS.find(s=>s.id===id);if(!st)return false;this.onMove();this.keys.clear();this.cancelRoute();if(dist(this.player,st)<64){this.onStation(st.id);return true}this.path=pathfind(this.player,{x:st.x,y:st.y});this.destination=this.path.length?id:null;if(!this.path.length)this.onNear("Kein Weg frei. Tippe auf den Boden.");return !!this.path.length;
 }
 moveTo(p){this.onMove();this.keys.clear();this.cancelRoute();this.path=this.inCourtyard?[this.exteriorClamp(p)]:pathfind(this.player,p)}
 finishExteriorStation(id){
  if(this.inForest&&FOREST_PORTALS[id]){
   const next=this.pendingForestTarget,after=this.pendingAfterGarden,customer=this.pendingGardenCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   if(!this.changeForestArea(id))return;
   if(next)this.goto(next);
   this.pendingAfterGarden=after;this.pendingGardenCustomer=customer;this.pickupIntent=pickup;this.pendingCustomerQuick=quick;return
  }
  if(["gardenExit","villageExit","annexExit","forestExit"].includes(id)){
   const next=this.pendingAfterGarden,customer=this.pendingGardenCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   if(id==="gardenExit")this.exitGarden();else if(id==="villageExit")this.exitVillage();else if(id==="forestExit")this.exitForest();else this.exitAnnex();
   if(next){if(pickup?.id===next){if(pickup.quick)this.gotoQuickStation(next);else this.gotoPickup(next,pickup.job)}else this.goto(next)}else if(customer!==null)this.gotoCustomer(customer,quick);return;
  }
  if(id==="annexBuild"){this.goto("builder");return}
  if(id==="return"){
   const next=this.pendingInteriorStation,customer=this.pendingInteriorCustomer,pickup=this.pickupIntent,quick=this.pendingCustomerQuick;
   this.exitCourtyard();if(next){if(pickup?.id===next){if(pickup.quick)this.gotoQuickStation(next);else this.gotoPickup(next,pickup.job)}else this.goto(next)}else if(customer!==null)this.gotoCustomer(customer,quick);return;
  }
  if(this.nearExterior(id)){const next=this.pendingChildStation;this.onStation(id,false);this.pendingChildStation=null;if(next&&this.childScene())this.goto(next);}
 }
 use(){if(this.inCourtyard){const near=this.near();if(near.d<=98){this.cancelRoute();this.keys.clear();this.finishExteriorStation(near.s.id)}else this.goto(near.s.id);return}const npc=this.nearCustomer();if(npc){this.cancelRoute();this.keys.clear();this.selectCustomer(npc.uid);this.onCustomerInteract(npc.uid,true);return}const near=this.near();if(near.d<=98){this.cancelRoute();this.onStation(near.s.id,true)}else if(this.customerDestination!==null){this.onNear("Du läufst zu "+(this.customerInfo(this.customerDestination)?.name||"deinem Kunden")+" …")}else if(this.destination){this.onNear("Du läufst zu "+(STATIONS.find(x=>x.id===this.destination)?.name||"deinem Ziel")+" …")}else if(this.selectedCustomer!==null){this.gotoCustomer(this.selectedCustomer)}else{this.goto(near.s.id)}}
 contextTarget(){if(this.player.moving||this.path.length||this.destination||this.customerDestination!==null)return null;const customer=this.nearCustomer();if(customer)return {customer};const near=this.near();return near?.d<=98?{station:near.s}:null}
 setCameraMode(overview,zoom=this.cameraZoom){this.cameraOverview=!!overview;this.cameraZoom=zoom>1?1.3:1;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()}
 setCameraZoom(value){const z=value>1?1.3:1;if(z===this.cameraZoom&&!this.cameraOverview&&!this.cameraPeek)return;this.cameraZoom=z;this.cameraOverview=false;this.cameraPeek=false;clearTimeout(this.cameraPeekTimer);this.camera()}
 cameraBounds(w,h){const mobile=document.body.classList.contains("mobile-ui"),head=document.querySelector(".top")?.offsetHeight||88,portrait=w<h;const top=mobile?Math.min(h*.34,head+(portrait?48:8)):76;const bottom=h-(mobile?Math.min(h*.31,portrait?(document.body.classList.contains("guiding")?170:114):102):138);return {mobile,top:Math.max(4,top),bottom:Math.max(top+48,bottom)}}
 camera(){let w=this.viewport.clientWidth,h=this.viewport.clientHeight;if(!w||!h)return;const b=this.cameraBounds(w,h),overview=this.cameraOverview||this.cameraPeek;
  const frame=cameraFrame(w,h,this.player,this.cameraZoom,overview,b.mobile||overview?b.top:0,b.mobile||overview?b.bottom:h);
  // While speaking, temporarily raise the unchanged full-room composition above the sheet.
  // Never switch the player's chosen camera mode or zoom.
  const sheet=$("drawer");
  if(sheet?.classList.contains("visitor-sheet")&&!sheet.hidden){
   if(b.mobile&&overview&&w<h)frame.y=Math.min(frame.y,Math.max(4,b.top-30));
   const rect=sheet.getBoundingClientRect?.(),view=this.viewport.getBoundingClientRect?.();
   if(rect&&view&&rect.height>0){
    const visitor=this.currentStations().find(st=>st.id==="visitor"),ground=Math.max(this.player.y,visitor?.y||0),limit=rect.top-view.top-48;
    if(limit>b.top+48)frame.y=Math.min(frame.y,limit-ground*frame.scale);
   }
  }
  this.scale=frame.scale;this.camX=frame.x;this.camY=frame.y;
  this.world.style.transform=`translate(${this.camX}px,${this.camY}px) scale(${this.scale})`;
  this.viewport.classList.toggle("camera-overview",overview);$("stations").style.setProperty?.("--label-inverse",String(1/this.scale));
  $("cameraZoom").textContent=Math.round(this.cameraZoom*100)+"%";$("cameraOverview").setAttribute("aria-pressed",String(this.cameraOverview));this.positionStationLabels();
 }
 // Actual station anchors are projected into screen pixels. Off-screen or HUD-
 // covered targets become compact directional buttons (physical walks, not teleport).
 positionStationLabels(){const w=this.viewport.clientWidth,h=this.viewport.clientHeight,sc=this.scale;if(!w||!h||!sc)return;
  const b=this.cameraBounds(w,h),overview=b.mobile&&this.cameraOverview,top=Math.min(h-50,Math.max(b.top+22,overview?this.camY+22:0)),bottom=Math.max(top,Math.min(b.bottom-22,overview?this.camY+WORLD_H*sc-22:h)),rails={left:[],right:[]},visible=[];
  for(const st of this.currentStations()){const el=this.validLabels.get(st.id);if(!el)continue;const x=this.camX+st.lx*sc,y=this.camY+st.ly*sc,edge=!overview&&(x<16||x>w-16||y<top||y>bottom);el.style.visibility="";
   const dir=edge?(x<16?"left":x>w-16?"right":y<top?"up":"down"):"";el.dataset.edge=dir;el.classList.toggle("camera-edge",edge);
   if(edge){const neededForest=this.inForest&&(Story.target(this.getShop(),st.id)||FOREST_PORTALS[st.id]||Expedition.required(this.getShop())&&Expedition.primaryNode(this.getShop())===st.id);el.classList.toggle("story-needed-edge",!!neededForest);if(!b.mobile||document.body.classList.contains("mobile-edge-guides")||el.classList.contains("tutorial-target")||neededForest)rails[x<w/2?"left":"right"].push({el,x,y});else el.style.visibility="hidden";continue}
   const normalized=b.mobile,hw=Math.min(w/2-5,(el.offsetWidth||90)*(normalized?1:sc)/2),hh=Math.min(h/2-5,Math.max(normalized?22:0,(el.offsetHeight||44)*(normalized?1:sc)/2));
   visible.push({el,x:clamp(x,hw+4,w-hw-4),y:clamp(y,top,bottom),hw,hh});
  }
  const cap=Math.max(1,Math.floor((bottom-top)/48)+1);for(const side of ["left","right"]){const other=side==="left"?"right":"left";while(rails[side].length>cap&&rails[other].length<cap)rails[other].push(rails[side].pop())}
  const laid=[];const view=this.viewport.getBoundingClientRect?.();
  if(view)for(const id of ["desktopOrder","visitorAlert","earlyGoal","cameraControls","use","nearHint","tutorialBanner","forestJournalButton"]){const el=$(id),r=el?.getBoundingClientRect?.();if(r&&r.width>0&&r.height>0&&el.hidden!==true&&r.bottom>view.top&&r.top<view.bottom){laid.push({x:(r.left+r.right)/2-view.left,y:(r.top+r.bottom)/2-view.top,hw:r.width/2,hh:r.height/2})}}
  const place=(el,x,y)=>{el.style.left=(x-this.camX)/sc+"px";el.style.top=(y-this.camY)/sc+"px"};
  for(const side of ["left","right"])for(const e of packCameraRail(rails[side],top,bottom)){const hw=Math.min(w/3,(e.el.offsetWidth||70)/2),x=side==="left"?hw+5:w-hw-5;let y=e.y;
   const overlap=(yy)=>laid.some(l=>Math.abs(l.x-x)<l.hw+hw+3&&Math.abs(l.y-yy)<l.hh+25);
   if(overlap(y))for(let d=48;d<=h;d+=48){const yy=[y+d,y-d].find(v=>v>=top&&v<=bottom&&!overlap(v));if(yy!==undefined){y=yy;break}}
   place(e.el,x,y);laid.push({x,y,hw,hh:22})}
  for(const e of visible){let y=e.y,x=e.x;const overlaps=(px,py)=>laid.some(l=>Math.abs(l.x-px)<l.hw+e.hw+3&&Math.abs(l.y-py)<l.hh+e.hh+3);if(overlaps(x,y)){const candidates=[];for(let d=48;d<=Math.max(w,h);d+=48)candidates.push([x,y+d],[x,y-d],[x+d,y],[x-d,y]);for(const [xx,yy] of candidates)if(yy>=top&&yy<=bottom&&xx>=e.hw+4&&xx<=w-e.hw-4&&!overlaps(xx,yy)){x=xx;y=yy;break}}place(e.el,x,y);laid.push({...e,x,y})}
  this.stationScreenRects=laid;
 }
 staffLabelAnchor(p,width){
  const sc=this.scale||1,hw=width*sc/2,hh=10*sc,rects=[...(this.stationScreenRects||[]),...(this.staffNameRects||[])];
  const candidates=[[p.x,p.y-128],[p.x,p.y+6],[p.x+width*.62,p.y-95],[p.x-width*.62,p.y-95],[p.x,p.y-155],[p.x+width*.72,p.y+20],[p.x-width*.72,p.y+20],[p.x,p.y+32]];
  const fits=([x,y])=>{const sx=this.camX+x*sc,sy=this.camY+(y+10)*sc;return sx-hw>=3&&sx+hw<=this.viewport.clientWidth-3&&sy-hh>=3&&sy+hh<=this.viewport.clientHeight-3&&!rects.some(r=>Math.abs(sx-r.x)<hw+r.hw+3&&Math.abs(sy-r.y)<hh+r.hh+3)};
  const pos=candidates.find(fits)||candidates[1];(this.staffNameRects??=[]).push({x:this.camX+pos[0]*sc,y:this.camY+(pos[1]+10)*sc,hw,hh});return pos
 }
 vector(){const has=(...ks)=>ks.some(k=>this.keys.has(k));return {x:(has("d","arrowright")?1:0)-(has("a","arrowleft")?1:0),y:(has("s","arrowdown")?1:0)-(has("w","arrowup")?1:0)}}
 loop(t){if(saveConflict){this.now=t;requestAnimationFrame(next=>this.loop(next));return}let dt=clamp((t-this.now)/1000,0,.4);this.now=t;if(this.inCourtyard){this.loopExterior(t,dt);return}let p=this.player,v=this.vector(),moving=false,spd=360;if(v.x||v.y){const l=Math.hypot(v.x,v.y);let dx=v.x/l*spd*dt,dy=v.y/l*spd*dt;let parts=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));for(let j=0;j<parts;j++){if(validPoint(p.x+dx/parts,p.y))p.x+=dx/parts;if(validPoint(p.x,p.y+dy/parts))p.y+=dy/parts;}moving=true;p.dir=Math.abs(v.x)>Math.abs(v.y)?v.x<0?"west":"east":v.y<0?"north":"south"}else if(this.path.length){let q=this.path[0],d=dist(p,q);if(d<Math.max(3,spd*dt)){p.x=q.x;p.y=q.y;this.path.shift()}else{let dx=(q.x-p.x)/d*spd*dt,dy=(q.y-p.y)/d*spd*dt;p.x+=dx;p.y+=dy;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}moving=true;if(!this.path.length){if(this.customerDestination!==null){this.finishCustomerRoute()}else if(this.destination){let id=this.destination,intent=this.pickupIntent;this.destination=null;this.pickupIntent=null;if(intent?.id===id)this.finishPickup(id,intent);else this.onStation(id)}}}if(this.inCourtyard){this.drawCourtyard(t,dt);requestAnimationFrame(next=>this.loop(next));return}p.moving=moving;
  if(moving){this.onPosition({x:p.x,y:p.y});this.camera()}
  const near=this.near(),npc=this.nearCustomer();const n=near.d<=98?near.s.id:"";let h=this.customerDestination!==null?"Auf dem Weg: "+(this.customerInfo(this.customerDestination)?.name||"Kunde"):this.destination?"Auf dem Weg: "+(STATIONS.find(s=>s.id===this.destination)?.name||"Station"):npc?"E / Interagieren · "+npc.customer.name:n?"E / Interagieren · "+near.s.name:"Tippe auf einen Kunden, eine Station oder auf den Boden.";
  if(h!==this.lastNear){this.lastNear=h;this.onNear(h);window.alchemistUpdateContext?.();for(let st of STATIONS){this.validLabels.get(st.id)?.classList.toggle("near",st.id===n);document.querySelector(`[data-go="${st.id}"]`)?.classList.toggle("active",st.id===n)}}
  this.draw(t,dt);requestAnimationFrame(next=>this.loop(next));
 }
 setStationState(id,state,label){let el=this.validLabels.get(id);if(!el)return;el.classList.toggle("busy",state==="busy");el.classList.toggle("ready",state==="ready");el.classList.toggle("active",state==="active");if(label&&el.lastElementChild.textContent!==label){el.lastElementChild.textContent=label;this.positionStationLabels()}}
 particle(x,y,text,color="#ffe6aa"){this.particles.push({x,y,text,color,time:performance.now(),life:1900})}
 drawSprite(p,color,isPlayer,t){let c=this.ctx,bob=p.moving?Math.sin(t/85)*2:0,y=p.y+bob; c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(p.x,p.y-2,26,10,0,0,Math.PI*2);c.fill();
  const img=isPlayer?this.sprite[p.dir||"south"]:this.characterSprites.get(Characters.actor(p));if(img?.complete&&img.naturalWidth){let h=isPlayer?112:p.clerk?112:101,w=h*img.naturalWidth/img.naturalHeight;c.imageSmoothingEnabled=false;
   // Animate the feet separately from the body; idle frames remain crisp.
   if(p.moving&&isPlayer){let iw=img.naturalWidth,ih=img.naturalHeight,cut=Math.round(ih*.83),dh=h*cut/ih,foot=h-dh,shift=Math.sin(t/80)*3,half=Math.floor(iw/2);c.drawImage(img,0,0,iw,cut,p.x-w/2,y-h,w,dh);c.drawImage(img,0,cut,half,ih-cut,p.x-w/2+shift,y-foot-shift/2,w*half/iw,foot+shift/2);c.drawImage(img,half,cut,iw-half,ih-cut,p.x-w/2+w*half/iw-shift,y-foot+shift/2,w*(iw-half)/iw,foot-shift/2);
   }else{if(!isPlayer&&p.dir==="west"){c.translate(p.x,0);c.scale(-1,1);c.drawImage(img,-w/2,y-h,w,h);c.scale(-1,1);c.translate(-p.x,0)}else c.drawImage(img,p.x-w/2,y-h,w,h)}
  }else{
   // Hand-drawn compact pixel sprites for customers and fallback avatar.
   const x=Math.round(p.x/2)*2,y0=Math.round(y/2)*2;
   let rect=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y0+dy,w,h)};
   let step=p.moving?Math.floor(t/110)%2:0,back=p.dir==="north",side=p.dir==="east"||p.dir==="west";
   rect(-16,-11-(step?3:0),13,10,"#33241a");rect(3,-11-(step?0:3),13,10,"#33241a");rect(-20,-47,40,36,"#1b241b");rect(-18,-45,36,32,color);rect(-24,-40,8,20,color);rect(16,-40,8,20,color);rect(-23,-24,7,9,"#d4ab80");rect(16,-24,7,9,"#d4ab80");rect(-16,-18,32,5,"#b39250");rect(-3,-42,6,26,"#d2b778");rect(-13,-72,26,27,"#4c3525");rect(-12,-66,24,22,back?"#573d2b":"#d6a77a");rect(-14,-72,28,8,"#453023");rect(-16,-68,5,11,"#453023");rect(10,-68,5,11,"#453023");if(!back){rect(-7,-57,4,4,"#25231f");rect(3,-57,4,4,"#25231f");rect(-6,-47,12,4,"#8c5a3e")};if(side){rect(p.dir==="east"?7:-12,-59,5,4,"#312c22")}
  }if(isPlayer){c.font="bold 15px system-ui";let txt="DU";c.textAlign="center";c.fillStyle="#101b15e8";c.fillRect(p.x-20,y-123,40,20);c.fillStyle="#f1d89c";c.fillText(txt,p.x,y-108)}c.restore();
 }
 drawBottle(c,x,y,color,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle="#130f0a70";c.beginPath();c.ellipse(0,1,11,3,0,0,Math.PI*2);c.fill();c.fillStyle="#553c27";c.fillRect(-3,-27,6,5);c.fillStyle="#d7ddc4";c.fillRect(-3,-22,6,7);c.fillStyle="#192e27";c.strokeStyle="#d8cbb0";c.lineWidth=1.5;c.beginPath();c.moveTo(-3,-15);c.lineTo(-9,-7);c.quadraticCurveTo(-11,0,0,0);c.quadraticCurveTo(11,0,9,-7);c.lineTo(3,-15);c.closePath();c.fill();c.stroke();c.fillStyle=color;c.beginPath();c.ellipse(0,-5,7,4,0,0,Math.PI*2);c.fill();c.fillStyle="#faf9de";c.fillRect(-5,-11,2,5);c.restore()}
 drawStock(c,shop){
  const stock=shop.stock||[],ids=[];
  // At most 20 visible bottles, balanced across genuinely stocked varieties.
  for(let pass=0;ids.length<20;pass++){let added=false;for(let i=0;i<stock.length&&ids.length<20;i++)if(stock[i]>pass){ids.push(i);added=true}if(!added)break}
  const slots=[...Array.from({length:6},(_,i)=>[1038+i*31,101,1.08]),...Array.from({length:6},(_,i)=>[1038+i*31,154,1.08]),...Array.from({length:4},(_,i)=>[608+i*46,481,1.16]),...Array.from({length:4},(_,i)=>[874+i*35,478,1.10])];
  const order=[0,12,1,16,2,13,3,17,4,14,5,18,6,15,7,19,8,9,10,11];ids.forEach((id,i)=>{const [x,y,z]=slots[order[i]],item=ITEMS[id],color=item?.glow||item?.color||["#7dbb89","#e5bd64","#a38bbd","#91c7cd","#dc8875","#d7dd92"][id%6];this.drawBottle(c,x,y,color,z)})
 }
 drawStaffWork(c,p,t){if(!p.clerk||!p.work||p.moving)return;const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,phase=reduced?0:t/260;let x=p.x+(p.dir==="west"?-1:1)*27,y=p.y-49+Math.sin(phase)*5;c.save();if(p.role==="garden"){for(let j=0;j<3;j++){c.fillStyle="#9dd9df";c.globalAlpha=.55;c.beginPath();c.arc(x+5+j*4,y+12+j*4+(reduced?0:(t/80+j*3)%9),2.5,0,Math.PI*2);c.fill()}}else if(p.role==="sales"){c.fillStyle="#edca7d";c.strokeStyle="#78562d";c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,7,5,0,0,Math.PI*2);c.fill();c.stroke()}else if(p.role==="stock")this.drawBottle(c,x,y,"#93d7a1",.62);else if(p.role==="supply"){c.fillStyle="#b18d58";c.fillRect(x-9,y-9,18,16);c.strokeStyle="#61482f";c.strokeRect(x-9,y-9,18,16);c.fillStyle="#7cb477";c.fillRect(x-5,y-12,9,6)}c.restore()}
 drawAtmosphere(c,t,shop,yard=false){
  // Draw into the existing canvas, behind actors and labels; no extra GPU layer.
  const reduced=typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phase=reduced?0:t/1000,day=clamp((shop.dayElapsed||0)/240000,0,1),dusk=shop.evening?1:Math.max(0,(day-.7)/.3)*.65;
  c.save();
  const morning=Math.max(0,1-day/.38)*(shop.evening?0:1);if(morning){c.fillStyle="rgba(255,195,112,"+(morning*.16).toFixed(3)+")";c.fillRect(0,0,WORLD_W,WORLD_H)}
  if(dusk>0){c.fillStyle="rgba(13,25,48,"+(dusk*(yard?.39:.24)).toFixed(3)+")";c.fillRect(0,0,WORLD_W,WORLD_H)}
  const halo=(x,y,r,strength,color)=>{
   const glow=c.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,"rgba("+color+","+strength.toFixed(3)+")");glow.addColorStop(.55,"rgba("+color+","+(strength*.35).toFixed(3)+")");glow.addColorStop(1,"rgba("+color+",0)");c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
  };
  if(yard){
   halo(566,230,190,.12+dusk*.15,"255,188,100");halo(970,230,190,.12+dusk*.15,"255,188,100");
  }else{
   halo(759,161,205,.14+(shop.devices?.brew?.end>Date.now()?.07:0)+.025*Math.sin(phase*3),"145,240,175");
   halo(737,504,280,.075+dusk*.13+.015*Math.sin(phase*2),"255,189,101");
   halo(768,915,215,.12+dusk*.08,"255,204,120");
   if(shop.devices?.refine)halo(152,445,165,.13+.04*Math.sin(phase*2),"195,146,255");
  }
  for(let i=0;i<18;i++){
   let f=(phase*.027+i*.173)%1,x=120+(i*179)%1280+Math.sin(phase*.24+i)*22,y=150+(i*67)%700-f*48;
   c.globalAlpha=(.06+Math.sin(f*Math.PI)*.17)*(yard?.8:1);
   c.fillStyle=i%4?"#ffeac4":"#c0f1b1";c.beginPath();c.arc(x,y,1.3+(i%3)*.65,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 draw(t,dt){let c=this.ctx;c.clearRect(0,0,WORLD_W,WORLD_H);
  let shop=this.getShop(),customers=this.getCustomers();
  Workshop.draw(c,shop,this.getLabor(),this.upgradeArt);
  this.drawStock(c,shop);
  this.drawAtmosphere(c,t,shop);
  this.drawEcho(c,shop,t);
  // Animated light, steam, and collection markers stay visible while the player walks away.
  let glow=c.createRadialGradient(760,156,6,760,156,90);glow.addColorStop(0,"#a2ffe62b");glow.addColorStop(1,"#63efd400");c.fillStyle=glow;c.fillRect(665,60,190,190);
  for(let i=0;i<6;i++){let f=((t/1200+i/6)%1);c.globalAlpha=(1-f)*.38;c.fillStyle=shop.devices?.brew?"#a8ffe5":"#a8d7a1";c.beginPath();c.arc(734+i*9+Math.sin(f*3+i)*8,150-f*72,3+f*10,0,Math.PI*2);c.fill()}c.globalAlpha=1;
  for(let [key,d] of Object.entries(shop.devices||{}).filter(([,d])=>!!d)){if(key==="refine"&&!shop.up?.refinery)continue;let st=STATIONS.find(x=>x.id===key),pct=clamp((Date.now()-d.start)/(d.end-d.start),0,1);c.fillStyle="#101b14ed";c.fillRect(st.lx-66,st.ly+29,132,15);c.fillStyle=pct===1?"#eac56e":"#95e0b5";c.fillRect(st.lx-62,st.ly+33,124*pct,7);if(pct===1){c.font="bold 22px system-ui";c.fillStyle="#ffdda0";c.textAlign="center";c.fillText("✦ Bereit",st.lx,st.ly+68)}}
  const target=this.destination?STATIONS.find(s=>s.id===this.destination):this.customerApproach;if(target){c.save();c.strokeStyle=this.customerDestination!==null?"#9ff4cbe0":"#f7d58ec0";c.lineWidth=3;c.beginPath();c.ellipse(target.x,target.y+4,29+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke();if(this.customerDestination!==null){c.setLineDash([6,7]);c.beginPath();c.ellipse(target.x,target.y+4,42,19,0,0,Math.PI*2);c.stroke()}c.restore()}
  let actors=this.advanceInteriorActors(shop,customers,dt);
  actors.sort((a,b)=>a.y-b.y).forEach(p=>{const selected=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.selectedCustomer,hovered=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.hoverCustomer;
   if(p.clerk){c.save();c.strokeStyle="#c2dda2";c.fillStyle="#a5d59a32";c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-2,30,12,0,0,Math.PI*2);c.fill();c.stroke();c.restore()}
   if(selected||hovered){c.save();c.fillStyle=selected?"#e6c87735":"#c5edcd25";c.strokeStyle=selected?"#ffe1a0":"#badac2";c.lineWidth=selected?3:2;c.beginPath();c.ellipse(p.x,p.y-2,33,12,0,0,Math.PI*2);c.fill();c.stroke();if(selected){c.globalAlpha=.55+.3*Math.sin(t/280);c.beginPath();c.ellipse(p.x,p.y-2,42,16,0,0,Math.PI*2);c.stroke()}c.restore()}
   this.drawSprite(p,p.color||"#517e54",p===this.player,t);this.drawStaffWork(c,p,t);
  });
  this.staffNameRects=[];
  actors.forEach(p=>{const selected=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.selectedCustomer,hovered=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.hoverCustomer;
   if(p!==this.player&&!p.exit){if(!p.clerk&&!this.customerSignGeometry(p).visible)return;c.save();c.font="bold 16px system-ui";c.textAlign="center";let name=p.clerk?(p.staffName||"Helfer"):p.name;let w=c.measureText(name).width+14,sign=p.clerk?null:this.customerSignGeometry(p),nameX=sign?.x??p.x,nameY=sign?sign.top+43:p.y-128;if(p.clerk)[nameX,nameY]=this.staffLabelAnchor(p,w);c.fillStyle=p.clerk?"#38522feb":selected?"#473918f2":hovered?"#213b2af0":"#101711df";c.fillRect(nameX-w/2,nameY,w,20);if(selected||hovered){c.strokeStyle=selected?"#f6cf83":"#b3dcc1";c.lineWidth=1.5;c.strokeRect(nameX-w/2,nameY,w,20)}c.fillStyle=selected?"#fff1c8":"#e9ddbd";c.fillText(name,nameX,nameY+15);
    if(!p.clerk&&!p.guest){let text=(sign.dir?sign.dir+" ":"")+this.orderText(p),bw=sign.bw,ready=shop.stock?.[p.item]>=p.qty;let left=sign.x-bw/2,top=sign.top,signX=sign.x;
     c.fillStyle=ready?"#d1ebbd":selected?"#ffe3a2":"#f2dfb6";c.fillRect(left,top,bw,31);c.strokeStyle=ready?"#659254":"#8f794b";c.lineWidth=2;c.strokeRect(left,top,bw,31);c.beginPath();c.moveTo(signX-6,top+31);c.lineTo(signX+6,top+31);c.lineTo(signX,top+37);c.fill();c.fillStyle="#2b271a";c.font="bold 19px system-ui";c.fillText(text,signX,top+21,bw-10);const q=customers.find(q=>q.uid===p.uid);if(patienceWarning(q)){c.fillStyle="#a2412a";c.fillRect(left,top-23,bw,21);c.fillStyle="#fff1d2";c.font="bold 17px system-ui";c.fillText("⚠ Noch "+Math.ceil(q.patience/1000)+" s",signX,top-7,bw-8)}}
c.restore()}
  });
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(let p of this.particles){let f=(t-p.time)/p.life;c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#1a2417";c.lineWidth=4;c.font="bold 26px system-ui";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 advanceInteriorActors(shop,customers,dt){
  let live=new Set(customers.map(q=>q.uid));
  for(let [uid,p] of this.npc){if(!live.has(uid)){this.departures.push({...p,exit:true});this.npc.delete(uid)}}
  if(this.selectedCustomer!==null&&!live.has(this.selectedCustomer))this.clearCustomer();
  if(this.hoverCustomer!==null&&!live.has(this.hoverCustomer)){this.hoverCustomer=null;this.viewport.style.cursor=""}
  customers.forEach((q,i)=>{if(!this.npc.has(q.uid))this.npc.set(q.uid,{uid:q.uid,x:768,y:978,dir:"north",moving:true,color:q.color,name:q.name,item:q.item,qty:q.qty,path:[]});let p=this.npc.get(q.uid);p.target=CUSTOMER_TARGETS[Math.min(i,CUSTOMER_TARGETS.length-1)];p.name=q.name;p.qty=q.qty;p.item=q.item;this.walkNpc(p,p.target,dt)});
  this.departures.forEach(p=>{this.walkNpc(p,{x:768,y:984},dt)});this.departures=this.departures.filter(p=>dist(p,{x:768,y:984})>8);
  let actors=[...this.npc.values(),...this.departures];if(!this.inCourtyard)actors.push(this.player);
  const guest=typeof Find!=="undefined"?Find.actor(this,dt):null;if(guest){actors.push(guest);this.guestActor=guest}else this.guestActor=null;
  const staff=Enterprise.roster(shop).filter(p=>p.role!=="garden"),staffIds=new Set(staff.map(p=>p.id));
  for(const id of this.staffActors.keys())if(!staffIds.has(id))this.staffActors.delete(id);
  this.clerkActor=null;
  // Reserve distinct walkable positions; two workers with the same role use separate slots.
  const posts=[{x:350,y:390},{x:500,y:400},{x:650,y:400},{x:800,y:400},{x:950,y:400},{x:1100,y:390},{x:1230,y:400}];
  const preference={sales:800,stock:1100,supply:350,idle:950};
  const used=[];
  staff.forEach((worker,i)=>{
   const preferred=preference[worker.role]||950;
   const home=posts.filter(a=>validPoint(a.x,a.y)&&!used.includes(a)).sort((a,b)=>Math.abs(a.x-preferred)-Math.abs(b.x-preferred))[0]||posts[i%posts.length];used.push(home);
   let p=this.staffActors.get(worker.id);
   if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)){p={...home,dir:"south",color:"#8f9365",clerk:true,moving:false,path:[]};this.staffActors.set(worker.id,p)}
   p.staffName=worker.name;p.role=worker.role;
   if(worker.id==="jorin")this.clerkActor=p;
   const now=Date.now();
   let ready=customers.some(q=>shop.stock?.[q.item]>=q.qty);p.work=worker.role==="sales"?(now-shop.lastClerk<3000||ready):worker.role==="stock"?now-shop.lastRestock<2200:worker.role==="supply"?now-Enterprise.state(shop).lastSupply<2400:false;
   let target={x:home.x,y:p.work&&worker.role!=="sales"?350:home.y};
   this.walkNpc(p,target,dt);actors.push(p);
  });
  return actors;
 }
 loopExterior(t,dt){
  let p=this.player,v=this.vector(),moving=false,spd=360;
  if(v.x||v.y){const l=Math.hypot(v.x,v.y),dx=v.x/l*spd*dt,dy=v.y/l*spd*dt;const q=this.exteriorClamp({x:p.x+dx,y:p.y+dy});moving=dist(p,q)>0;p.x=q.x;p.y=q.y;p.dir=Math.abs(v.x)>Math.abs(v.y)?v.x<0?"west":"east":v.y<0?"north":"south"}
  else if(this.path.length){
   const q=this.path[0],d=dist(p,q);
   if(d<=Math.max(3,spd*dt)){p.x=q.x;p.y=q.y;this.path.shift()}else{let dx=(q.x-p.x)/d*spd*dt,dy=(q.y-p.y)/d*spd*dt;p.x+=dx;p.y+=dy;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}
   moving=true;
   if(!this.path.length&&this.destination){const destination=this.destination;this.destination=null;this.finishExteriorStation(destination)}
  }
  if(!this.inCourtyard){this.draw(t,dt);requestAnimationFrame(next=>this.loop(next));return}
  p.moving=moving;if(moving)this.camera();
  if(moving&&t-(this.lastStep||0)>340){this.lastStep=t;window.alchemistPlayEffect?.("step")}
  const near=this.near(),active=near.d<=98?near.s.id:"";const h=this.destination?"Auf dem Weg: "+(this.currentStations().find(s=>s.id===this.destination)?.name||"Station"):active?"E / Interagieren · "+(active==="visitor"?this.visitorLabel:near.s.name):this.inGarden?"Tippe auf ein Beet oder den Eingang.":this.inVillage?"Besuche Nahla, Bran oder das Schwarze Brett.":this.inAnnex?"Lagere Waren am Vorratsregal ein.":"Tippe auf eine Station oder den Eingang.";
  if(h!==this.lastNear){this.lastNear=h;this.onNear(h);window.alchemistUpdateContext?.();for(let st of this.currentStations()){this.validLabels.get(st.id)?.classList.toggle("near",st.id===active);document.querySelector(`[data-go="${st.id}"]`)?.classList.toggle("active",st.id===active)}}
  this.drawCourtyard(t,dt);requestAnimationFrame(next=>this.loop(next));
 }
 drawCourtyard(t,dt){
  if(this.inGarden){this.drawGarden(t,dt);return}
  if(this.inVillage||this.inAnnex){this.drawVillageRoom(t,dt);return}
  if(this.inForest){this.drawForest(t,dt);return}
  const c=this.ctx,shop=this.getShop(),customers=this.getCustomers();
  this.advanceInteriorActors(shop,customers,dt);
  c.clearRect(0,0,WORLD_W,WORLD_H);
  // A deliberately painted fallback also makes the yard playable before the
  // image is loaded — no network dependency other than the local game bundle.
  if(this.yardArt?.complete&&this.yardArt.naturalWidth){/* Permanent background layer. */}
  else if(this.courtyardArt.complete&&this.courtyardArt.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(this.courtyardArt,0,0,WORLD_W,WORLD_H)}
  else{
   c.fillStyle="#3b4235";c.fillRect(0,0,WORLD_W,WORLD_H);
   c.fillStyle="#544536";c.fillRect(0,0,WORLD_W,320);
   for(let j=0;j<20;j++)for(let i=0;i<30;i++){const x=i*58+(j%2)*29,y=320+j*36,k=(i*17+j*11)%4;c.fillStyle=["#797365","#726c5e","#827765","#69685d"][k];c.fillRect(x+3,y+3,54,32)}
   for(let j=0;j<7;j++)for(let i=0;i<18;i++){let x=i*95+(j%2)*48,y=j*46;c.fillStyle=["#4b4032","#504435","#62503d"][(i+j*2)%3];c.fillRect(x+2,y+2,91,42)}
   c.fillStyle="#302823";c.fillRect(679,116,178,204);c.fillStyle="#6a4e36";c.fillRect(693,132,150,187);c.strokeStyle="#cdaa6b";c.lineWidth=7;c.strokeRect(692,131,152,188);
   c.fillStyle="#e0b36b";c.beginPath();c.arc(818,245,7,0,Math.PI*2);c.fill();
   for(let x of [180,465,1070,1350]){c.fillStyle="#335b42";c.fillRect(x-58,110,116,116);c.strokeStyle="#a08b60";c.lineWidth=12;c.strokeRect(x-58,110,116,116);c.fillStyle="#e7bc6c";c.fillRect(x-47,120,31,34);c.fillRect(x+16,172,31,42)}
   for(let i=0;i<120;i++){let x=(i%2?110:1415)+Math.sin(i*37)*150,y=340+(i*137)%662;c.fillStyle=["#243d28","#365734","#5a7641","#8a8b4b"][(i*7)%4];c.beginPath();c.arc(x,y,18+(i*13)%31,0,Math.PI*2);c.fill()}
   c.fillStyle="#765131";c.fillRect(1174,378,113,102);c.fillStyle="#bca161";c.fillRect(1164,377,132,21);c.strokeStyle="#cea668";c.lineWidth=5;c.strokeRect(1180,404,103,63);c.fillStyle="#211d16";c.fillRect(1197,420,68,12);
  }
  this.drawAtmosphere(c,t,shop,true);
  if(typeof Find!=="undefined"&&Find.rain())this.drawRain(c,t,Find.has()?null:Find.spot());
  const shade=c.createRadialGradient(768,610,140,768,610,850);shade.addColorStop(0,"#0000");shade.addColorStop(1,"#11231848");c.fillStyle=shade;c.fillRect(0,0,WORLD_W,WORLD_H);
  if(this.destination){const target=this.currentStations().find(s=>s.id===this.destination);if(target){c.save();c.strokeStyle="#ffdc9b";c.lineWidth=3;c.beginPath();c.ellipse(target.x,target.y+4,30+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke();c.restore()}}
  const people=[this.player];
  if(this.visitorAvailable)people.push({...VISITOR_POSITION,dir:"east",moving:false,name:this.visitorLabel,color:"#b28c58"});
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);if(p!==this.player){c.save();c.strokeStyle="#e0c77c";c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-2,30,12,0,0,Math.PI*2);c.stroke();c.restore()}});
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#192316";c.lineWidth=4;c.font="bold 26px system-ui";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 // Nasser Hof mit einer trockenen, leicht glühenden Stelle über dem Glutstein.
 drawRain(c,t,spot){const rx=62,ry=34;
  c.save();c.beginPath();c.rect(0,0,WORLD_W,WORLD_H);if(spot){c.moveTo(spot.x+rx,spot.y);c.ellipse(spot.x,spot.y,rx,ry,0,0,Math.PI*2)}
  c.fillStyle="#10203a5c";c.fill("evenodd");
  if(spot){const pulse=.5+Math.sin(t/420)*.18,g=c.createRadialGradient(spot.x,spot.y,4,spot.x,spot.y,rx+14);g.addColorStop(0,"rgba(255,150,50,"+pulse+")");g.addColorStop(.6,"rgba(255,120,40,"+pulse*.35+")");g.addColorStop(1,"rgba(255,120,40,0)");c.fillStyle=g;c.beginPath();c.ellipse(spot.x,spot.y,rx+14,ry+10,0,0,Math.PI*2);c.fill()}
  c.strokeStyle="#cfe2ff8c";c.lineWidth=2;c.beginPath();
  for(let i=0;i<260;i++){const x=(i*397)%WORLD_W,y=(i*263+t*.9+(i%7)*31)%WORLD_H;if(spot&&Math.abs(x-spot.x)<rx+8&&y>spot.y-230&&y<spot.y+ry)continue;c.moveTo(x,y);c.lineTo(x-7,y+24)}
  c.stroke();
  c.strokeStyle="#cfe2ff55";c.beginPath();for(let i=0;i<34;i++){const x=(i*461)%WORLD_W,y=330+(i*211)%680,f=((t/650+i*.37)%1);if(spot&&Math.hypot(x-spot.x,(y-spot.y)*1.8)<rx+20)continue;c.moveTo(x+3+f*14,y);c.ellipse(x,y,3+f*14,1+f*5,0,0,Math.PI*2)}c.stroke();
  c.restore();
 }
 // The old host leaves before a new one walks in. Never spawn at the player's interaction point.
 forestHostReady(q){return !q||!this.forestHostInitialized||!!this.forestHostActor&&this.forestHostActor.id===q.id&&dist(this.forestHostActor,FOREST_HOST_HOME)<=2}
 advanceForestHost(q,dt){
  const make=(from)=>({...from,id:q.id,name:q.person,dir:"south",moving:false,color:"#b28c58"});
  if(!this.forestHostInitialized){this.forestHostInitialized=true;this.forestHostActor=q?make(FOREST_HOST_HOME):null}
  let a=this.forestHostActor;
  if(!a&&q){a=this.forestHostActor=make(FOREST_HOST_ENTRANCE)}
  if(!a)return null;
  const departing=a.id!==q?.id,target=departing?FOREST_HOST_ENTRANCE:FOREST_HOST_HOME,d=dist(a,target),step=210*dt;
  a.moving=d>2;a.dir=a.moving?(target.x<a.x?"west":"east"):"south";
  if(d<=Math.max(1,step)){Object.assign(a,target);a.moving=false;if(departing){this.forestHostActor=q?make(FOREST_HOST_ENTRANCE):null;return this.forestHostActor}}
  else {a.x+=(target.x-a.x)*step/d;a.y+=(target.y-a.y)*step/d}
  return a;
 }
 syncForestArt(){const stage=Forest.shown(this.getShop()),area=this.forestArea||"clearing",key=area==="clearing"?String(stage):area;if(this.forestArt&&this.forestArt.dataset.stage!==key){this.forestArt.dataset.stage=key;this.forestArt.src=area==="clearing"?Forest.art(stage):"assets/forest-"+area+".png";this.forestArt.alt=Expedition.areas[area].name;if(area==="clearing"&&stage<3){this.forestNextArt=new Image();this.forestNextArt.src=Forest.art(stage+1)}}}
 drawForest(t,dt){
  const c=this.ctx,shop=this.getShop(),q=this.forestArea==="clearing"&&!Night.active(shop)?forestHostQuest(shop):null;this.syncForestArt();
  this.advanceInteriorActors(shop,this.getCustomers(),dt);c.clearRect(0,0,WORLD_W,WORLD_H);
  if(!this.forestArt?.complete||!this.forestArt.naturalWidth){c.fillStyle="#3c4830";c.fillRect(0,0,WORLD_W,WORLD_H)}
  
  for(const st of this.currentStations()){if(!Night.marked(shop,st.id)&&!Story.target(shop,st.id)&&!(Expedition.required(shop)&&Expedition.primaryNode(shop)===st.id))continue;c.save();let r=26+Math.sin(t/480)*5;c.strokeStyle="#f1d58cb0";c.lineWidth=3;if(Math.hypot(this.player.x-st.x,this.player.y-st.y)<230){c.beginPath();c.ellipse(st.x,st.y+4,r,12,0,0,Math.PI*2);c.stroke()}for(let i=0;i<5;i++){let x=st.x+Math.sin(t/1300+i*2)*28,y=st.y-20-((t/85+i*14)%58);c.fillStyle="#f5d992";c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill()}c.restore()}
  const wasReady=this.forestHostReady(q),people=[this.player],host=this.forestArea==="clearing"?this.advanceForestHost(q,dt):null;if(host)people.push(host);people.push(...Night.actors(shop,this.forestArea||"clearing",this.player,dt));if(wasReady!==this.forestHostReady(q)){refreshStory();if(drawer==="forestKeeper")renderDrawer(true)}
  if(this.forestArea==="mist")this.drawOpenGate(c,t,shop);
  Night.ground(c,t,shop,this.forestArea||"clearing");
  Ambience.ground(c,t,shop,this.forestArea||"clearing");
  people.sort((a,b)=>a.y-b.y).forEach(p=>this.drawSprite(p,p.color||"#517e54",p===this.player,t));
  Ambience.air(c,t,shop,this.forestArea||"clearing");
  Night.draw(c,t,shop,this.forestArea||"clearing",this.player);
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30,14,0,0,Math.PI*2);c.stroke()}}
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#192316";c.lineWidth=4;c.font="bold 26px system-ui";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 // Das Wegtor steht offen, sobald die drei Zeichen richtig liegen.
 drawOpenGate(c,t,shop){const a=shop.story?.active;if(!(shop.story?.done?.includes("lantern")||a?.id==="lantern"&&a.expedition?.solved))return;
  const art=this.forestArt,k=art?.naturalWidth?art.naturalWidth/WORLD_W:0,L=700,R=892,T=76,B=308,M=(L+R)/2,arch=()=>{c.beginPath();c.moveTo(L,B);c.lineTo(L,T+78);c.quadraticCurveTo(L+6,T+6,M,T);c.quadraticCurveTo(R-6,T+6,R,T+78);c.lineTo(R,B);c.closePath()};
  c.save();arch();c.clip();const g=c.createRadialGradient(M,B-60,10,M,B-80,190);g.addColorStop(0,"#ffe9ae");g.addColorStop(.35,"#a98a55");g.addColorStop(1,"#0b1416");c.fillStyle=g;c.fillRect(L,T,R-L,B-T);
  if(k){c.drawImage(art,L*k,T*k,(M-L)*k,(B-T)*k,L,T,28,B-T);c.drawImage(art,M*k,T*k,(R-M)*k,(B-T)*k,R-28,T,28,B-T)}
  c.globalAlpha=.7;c.fillStyle="#ffe7a8";for(let i=0;i<14;i++)c.fillRect(L+34+(i*47)%124,B-((t/40+i*29)%200),3,3);c.restore();
 }
 villagerHit(name,p){const id="hit"+name;let n=document.getElementById(id);if(!n){n=document.createElement("button");n.id=id;n.type="button";n.className="villagerHit";n.setAttribute("aria-label",name+" ansprechen");
   const line={Nahla:"Frische Ware kommt jeden Morgen. Schau in Ruhe.",Bran:"Wenn du umbauen willst, weißt du, wo du mich findest.",Lior:"Ich kenne jede Abkürzung. Fast jede.",Mira:"Schön, dich hier zu sehen. Im Wald ist es stiller als sonst."}[name];
   n.addEventListener("pointerdown",e=>e.stopPropagation());n.addEventListener("click",e=>{e.stopPropagation();Talk.say(name,"assets/characters/"+name.toLowerCase()+".webp",line,{actions:[{id:"close",label:"Bis dann"}]})});document.getElementById("world")?.appendChild(n)}
  n.hidden=!p||!this.inVillage;if(p){n.style.left=p.x+"px";n.style.top=p.y+"px"}}
 hideVillagers(){if(!this.inVillage)for(const n of document.querySelectorAll?.(".villagerHit")||[])n.hidden=true}
 // Was im Wald geschafft wurde, ist im Laden zu sehen; der Kessel zeigt, was er tut.
 drawEcho(c,shop,t){const done=shop.story?.done||[],orb=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};c.save();
  if(done.includes("lantern")){const x=925,y=170;orb(x,y,70,"#ffd27a80");c.strokeStyle="#3a2a18";c.lineWidth=4;c.beginPath();c.moveTo(x,y-58);c.lineTo(x,y-24);c.stroke();c.fillStyle="#3a2a18";c.fillRect(x-18,y-28,36,8);c.fillRect(x-18,y+20,36,8);c.fillStyle="#ffdc8c";c.fillRect(x-13,y-20,26,40);c.strokeRect(x-13,y-20,26,40);c.beginPath();c.moveTo(x,y-20);c.lineTo(x,y+20);c.stroke()}
  if(done.includes("roots")){const x=610,y=190;c.fillStyle="#8a5a36";c.fillRect(x-16,y,32,22);c.strokeStyle="#5f7d3a";c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y-24,x,y-44);c.stroke();c.fillStyle="#9cc66a";for(const [dx,dy,a] of [[-12,-18,-.7],[13,-26,.7],[-9,-38,-.6],[5,-48,.2]]){c.beginPath();c.ellipse(x+dx,y+dy,11,5,a,0,Math.PI*2);c.fill()}}
  if(done.includes("heart"))orb(760,70+Math.sin(t/900)*6,38,"#b8f5ffcc");
  const d=shop.devices?.brew;if(d){const hue=["#8fe39a","#ffe59a","#ff9a6a","#9ad8ff","#c9a6ff","#e6e6e6"];for(let i=0;i<14;i++){const f=(t/900+i/14)%1;c.globalAlpha=1-f;c.fillStyle=hue[(d.mix?.[i%2]??i)%hue.length];c.beginPath();c.arc(762+Math.sin(i*2.3+f*4)*34,205-f*110,3+(i%3)*2,0,Math.PI*2);c.fill()}}
  c.restore();
 }
 drawVillageRoom(t,dt){
  const c=this.ctx,shop=this.getShop();this.advanceInteriorActors(shop,this.getCustomers(),dt);c.clearRect(0,0,WORLD_W,WORLD_H);
  this.drawAtmosphere(c,t,shop,this.inVillage);
  const people=[this.player];
  if(this.inVillage){
   people.push({x:325,y:480,dir:"south",moving:false,name:"Nahla"},{x:1150,y:480,dir:"south",moving:false,name:"Bran"});
   const p=t/6500;people.push({x:470+170*Math.sin(p),y:710+70*Math.cos(p*.6),dir:Math.cos(p)>0?"east":"west",moving:true,name:"Lior"});if(shop.day>=2)people.push({x:1080+130*Math.sin(p*.7+2),y:770+65*Math.sin(p*.8),dir:Math.cos(p*.7+2)>0?"east":"west",moving:true,name:"Mira"});
   for(const who of ["Nahla","Bran","Lior","Mira"])this.villagerHit(who,people.find(z=>z.name===who));
  }else{
   // Extra bins and brass bands visibly appear after paid warehouse expansions.
   const v=Village.state(shop),crate=(x,y,w,h)=>{
    const d=Math.round(w*.22),face=h*.72,poly=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.fill()};
    c.save();c.fillStyle="#140f0b77";c.beginPath();c.ellipse(x+w*.58,y+h+5,w*.66,h*.25,0,0,Math.PI*2);c.fill();
    if(this.annexArt?.complete&&this.annexArt.naturalWidth===1536){c.imageSmoothingEnabled=true;c.drawImage(this.annexArt,366,190,79,86,x,y,w,h);c.restore();return}
    poly([[x,y+d],[x+w-d,y+d],[x+w-d,y+face+d],[x,y+face+d]],"#85552f");
    poly([[x+w-d,y+d],[x+w,y],[x+w,y+face],[x+w-d,y+face+d]],"#51321d");
    poly([[x,y+d],[x+d,y],[x+w,y],[x+w-d,y+d]],"#b38850");
    c.strokeStyle="#4a2d1b";c.lineWidth=2;for(let j=1;j<3;j++){c.beginPath();c.moveTo(x,y+d+face*j/3);c.lineTo(x+w-d,y+d+face*j/3);c.stroke()}
    c.strokeStyle="#bc9259";c.lineWidth=5;c.strokeRect(x+3,y+d+3,w-d-6,face-6);c.beginPath();c.moveTo(x+4,y+d+face-4);c.lineTo(x+w-d-4,y+d+4);c.stroke();
    c.fillStyle="#cbb07a";c.fillRect(x+(w-d)/2-5,y+d+6,10,7);c.restore();
   };
   for(let i=0;i<Math.max(0,v.annex-1);i++){crate(105+i*55,540+i*86,74,68);crate(1310-i*45,590+i*86,82,74)}
   let filled=v.bins.reduce((a,b)=>a+b,0);if(filled){let count=Math.min(5,Math.ceil(filled/Math.max(1,Village.capacity(shop))*5));for(let i=0;i<count;i++)crate(1020+i*55,396,47,37)}
  }
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke()}}
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);if(p.name){c.save();c.font="bold 17px system-ui";let w=c.measureText(p.name).width+14;c.fillStyle="#263626ed";c.fillRect(p.x-w/2,p.y-127,w,22);c.fillStyle="#f2dfa6";c.textAlign="center";c.fillText(p.name,p.x,p.y-111);c.restore()}});
 }
 drawGarden(t,dt){
  const c=this.ctx,shop=this.getShop(),g=Enterprise.state(shop).garden,now=Date.now();this.advanceInteriorActors(shop,this.getCustomers(),dt);
  c.clearRect(0,0,WORLD_W,WORLD_H);
  this.drawAtmosphere(c,t,shop,true);
  g.plots.forEach((crop,i)=>{
   if(!crop||i>=g.beds)return;
   let b=GARDEN_BEDS[i],material=M[crop.material],stage=clamp((now-crop.start)/(crop.end-crop.start),.04,1);
   c.save();for(let j=0;j<8;j++){
    const row=Math.floor(j/4),col=j%4,x=b.x+32+col*(b.w-64)/3+Math.sin(j*12.7+i)*5+(row?9:-5),y=b.y+34+row*(b.h-44);
    drawPlant(c,x,y,crop.material,stage,material.glow||"#d6ce92",j+i*8,crop.watered&&j%3===0);
   }c.restore()
  });
  const staff=Enterprise.workers(shop,"garden"),people=[this.player];staff.forEach((w,i)=>{const a=t/2200+i*2.7,active=g.plots.map((p,j)=>p?j:null).filter(j=>j!==null),bed=active.length?active[i%active.length]:i%g.beds,b=GARDEN_BEDS[bed],left=bed%2===0,working=Math.sin(a)>.2&&active.length>0,offset=Math.max(0,.2-Math.sin(a))*55;people.push({x:left?b.x+b.w+45+offset:b.x-45-offset,y:b.y+b.h+10,dir:left?"west":"east",moving:!working,work:working,role:"garden",clerk:true,staffName:w.name,color:"#8f9365"})});
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);this.drawStaffWork(c,p,t);if(p.staffName){c.save();c.font="bold 17px system-ui";c.textAlign="center";let label=p.staffName+" · Garten",w=c.measureText(label).width+14;c.fillStyle="#38522feb";c.fillRect(p.x-w/2,p.y-128,w,23);c.fillStyle="#f1e8c5";c.fillText(label,p.x,p.y-111);c.restore()}});
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30,14,0,0,Math.PI*2);c.stroke()}}
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.font="bold 26px system-ui";c.textAlign="center";c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 walkNpc(p,target,dt){if(!p.goal||dist(p.goal,target)>3){p.goal={...target};p.path=pathfind(p,target)}if(!p.path?.length){p.moving=false;return}let q=p.path[0],d=dist(p,q),step=220*dt;if(d<=Math.max(1,step)){p.x=q.x;p.y=q.y;p.path.shift()}else{let dx=(q.x-p.x)/d,dy=(q.y-p.y)/d;p.x+=dx*step;p.y+=dy*step;p.dir=Math.abs(dx)>Math.abs(dy)?dx<0?"west":"east":dy<0?"north":"south"}p.moving=!!p.path.length;if(!p.moving)p.dir="south"}
}

// Pixel-Pflanzen: gezackte Blätter mit Umriss und Mittelrippe, je Art eigene Blüte.
function drawPlant(c,x,y,kind,stage,bloom,seed,wet){
 const u=3,X=Math.round(x),Y=Math.round(y),R=(px,py,w,h,col)=>{c.fillStyle=col;c.fillRect(X+px*u,Y+py*u,w*u,h*u)};
 const tone=kind===5?["#1e332f","#5f8578","#93b7a6","#cfe3d6"]:kind===6?["#1d2b33","#3d6660","#5d8f7c","#a4c9a8"]:["#17301c","#3f6b35","#669648","#a9c96a"];
 const leaf=(dx,dy,dir,len)=>{for(let k=0;k<len;k++){const t=k<2?k+1:len-k>1?2:1,lx=dx+dir*k,ly=dy-Math.floor(k/2);R(lx,ly-t,1,t*2+1,tone[0]);if(t>1||k<len-1){R(lx,ly-t+1,1,t*2-1,tone[1]);R(lx,ly-t+1,1,1,tone[2]);R(lx,ly,1,1,k%2?tone[3]:tone[2])}}};
 R(-4,1,9,1,"#00000055");R(-3,2,7,1,"#00000033");
 if(stage<.25){R(0,-2,1,3,tone[1]);leaf(1,-2,1,3);leaf(-1,-2,-1,3);return}
 const h=Math.round(4+stage*7)+seed%2;
 R(-1,1-h,3,h,tone[0]);R(0,1-h,1,h,tone[2]);
 leaf(1,-1,1,3+Math.round(stage*3));leaf(-1,-2,-1,3+Math.round(stage*3));
 if(stage>.45){leaf(1,-Math.round(h*.55),1,2+Math.round(stage*2));leaf(-1,-Math.round(h*.7),-1,2+Math.round(stage*2))}
 const top=-h;
 if(stage<.75){R(-1,top-1,3,2,tone[2]);R(0,top-2,1,1,tone[3])}
 else if(kind===6){[-3,0,3].forEach((d,k)=>{R(d-1,top-2-(k===1?2:0),3,3,"#4a2f66");R(d,top-3-(k===1?2:0),1,3,bloom);R(d,top-1-(k===1?2:0),1,1,"#f6e4ff")})}
 else if(kind===5){for(let k=0;k<4;k++){R(-2+(k%2)*3,top-k*2,2,2,"#e6eef8");R(-2+(k%2)*3,top-k*2+1,2,1,"#8fa3bd")}}
 else{[[-3,0],[2,-1],[0,-4]].forEach(([dx,dy])=>{R(dx,top+dy,3,3,"#2c5a44");R(dx+1,top+dy,1,3,bloom);R(dx,top+dy+1,3,1,bloom);R(dx+1,top+dy+1,1,1,"#f4fff2")})}
 if(wet){R(4,-4,1,2,"#9fe0ea");R(4,-5,1,1,"#e6fbff")}
}
