"use strict";
// Ladeneinrichtung: fünf Plätze, je zwei Möglichkeiten. Was du aussuchst, sieht man, und es lockt andere Leute an.
const Moebel=(()=>{
 const SLOTS=[
  {id:"teppich",name:"Der Teppich",gold:220,rp:30,rep:8,a:"rot",b:"blau"},
  {id:"licht",name:"Zwei Lampen",gold:650,rp:60,rep:25,a:"bernstein",b:"mond"},
  {id:"sitz",name:"Ein Platz zum Sitzen",gold:1400,rp:110,rep:50,a:"bank",b:"sessel"},
  {id:"ecke",name:"Die freie Ecke",gold:2800,rp:180,rep:90,a:"tausch",b:"packen"},
  {id:"prunk",name:"Das Prachtstück",gold:5500,rp:260,rep:140,a:"fische",b:"uhr"}];
 const ITEMS2={
  rot:{slot:"teppich",name:"Teppich Abendrot",icon:"▤",desc:"Eilige kommen öfter und bleiben etwas länger.",lockt:"eile",blick:"Der Teppich ist neu, oder? Ich habe mir draußen extra die Schuhe abgetreten. Beide."},
  blau:{slot:"teppich",name:"Teppich Sternennacht",icon:"✧",desc:"Guter Rat bringt dir jedes Mal 4 Forschung.",blick:"Ich bin gerade auf einen Stern getreten. Entschuldigung. An wen richtet man das?"},
  bernstein:{slot:"licht",name:"Bernsteinlampen",icon:"☼",desc:"Wer handelt, wird milder: Die Mitte kostet dich nur noch 5 %.",lockt:"feilsch",blick:"In diesem Licht sehe ich ausgeschlafen aus. Kann ich die Lampe mitnehmen? Nein? Schade."},
  mond:{slot:"licht",name:"Mondlampen",icon:"☾",desc:"Niemand schaut mehr auf die Uhr: 20 s länger Zeit für Trinkgeld.",blick:"Bei dir ist es so still hell. Ich habe ganz vergessen, leise zu reden."},
  bank:{slot:"sitz",name:"Lange Ofenbank",icon:"▬",desc:"Alle Kunden warten 15 s länger.",blick:"Eine warme Bank! Ich wollte nur kurz herein. Jetzt wohne ich hier."},
  sessel:{slot:"sitz",name:"Alter Ohrensessel",icon:"♜",desc:"Wer Rat sucht, kommt öfter. Guter Rat bringt 1 Ruf mehr.",lockt:"rat",blick:"Der Sessel hat mich angesehen, als wüsste er etwas über mich."},
  tausch:{slot:"ecke",name:"Tauschregal",icon:"▣",desc:"Mehr Leute bringen etwas mit, und mehr davon.",lockt:"tausch",blick:"In deinem Regal steht mein Kerzenhalter. Den habe ich nie hergebracht."},
  packen:{slot:"ecke",name:"Packtisch",icon:"♥",desc:"Mehr Geschenkkäufer. Passend verpackt geben sie mehr.",lockt:"geschenk",blick:"So viele Bänder. Ich bekomme sofort Lust, jemandem zu verzeihen."},
  fische:{slot:"prunk",name:"Becken mit Leuchtfischen",icon:"≈",desc:"Das Dorf kommt zum Schauen: jeden Morgen 1 Ruf.",blick:"Der kleine Fisch hat mir zugenickt. Der große hat es gesehen."},
  uhr:{slot:"prunk",name:"Standuhr mit dreizehn Stunden",icon:"◷",desc:"Gegen Abend kommt jemand zur dreizehnten Stunde und zahlt 40 % mehr.",blick:"Deine Uhr hat eben dreizehn geschlagen. Ich tue so, als hätte ich es nicht gehört."}};
 const slotOf=id=>SLOTS.find(x=>x.id===ITEMS2[id]?.slot);
 const fresh=()=>({have:[],use:{},said:[]});
 function normalize(raw){const f=fresh();if(!raw||typeof raw!=="object")return f;const ok=x=>typeof x==="string"&&Object.hasOwn(ITEMS2,x),list=v=>[...new Set((Array.isArray(v)?v:[]).filter(ok))];f.have=list(raw.have);f.said=list(raw.said);for(const sl of SLOTS){const u=raw.use?.[sl.id],own=f.have.filter(x=>ITEMS2[x].slot===sl.id);if(own.length)f.use[sl.id]=own.includes(u)?u:own[0]}return f}
 const state=()=>Kunden.state().ein;
 const has=id=>state().use[ITEMS2[id]?.slot]===id;
 const active=()=>Object.values(state().use);
 const draws=()=>active().map(x=>ITEMS2[x].lockt).filter(Boolean);
 const unseen=()=>active().find(x=>!state().said.includes(x))||null;
 // Die zweite Möglichkeit an einem Platz kostet die Hälfte; zurückwechseln ist frei.
 const price=id=>{const sl=slotOf(id),half=state().have.some(x=>ITEMS2[x].slot===sl.id);return {gold:half?Math.round(sl.gold/2):sl.gold,rp:half?0:sl.rp}};
 const ready=id=>{const p=price(id);return shop.rep>=slotOf(id).rep&&s.gold>=p.gold&&s.rp>=p.rp};
 const enabled=()=>!TRAINING_MODE&&!introActive()&&shop.day>=4;
 function buy(id){
  if(!Object.hasOwn(ITEMS2,id)||!enabled()||state().have.includes(id)||!ready(id))return false;
  const p=price(id),sl=slotOf(id),first=!state().have.some(x=>ITEMS2[x].slot===sl.id);s.gold-=p.gold;s.rp-=p.rp;amountLedger("purchases",p.gold);state().have.push(id);state().use[sl.id]=id;
  const rep=first?2+SLOTS.indexOf(sl):0;shop.rep+=rep;change(ITEMS2[id].name+" steht im Laden."+(rep?" +"+rep+" Ruf":""),null,null,true);window.alchemistPlayEffect?.("collect");return true}
 function swap(id){if(!Object.hasOwn(ITEMS2,id)||!state().have.includes(id)||has(id))return false;state().use[ITEMS2[id].slot]=id;save();updateHUD();renderDrawer(true);return true}
 function html(){
  if(!enabled())return '<div class="empty">Ab Tag 4 kannst du deinen Laden einrichten.</div>';
  const next=SLOTS.filter(x=>shop.rep<x.rep)[0];
  return '<p>Fünf Plätze sind frei. Für jeden gibt es zwei Möglichkeiten. Was du wählst, entscheidet, wer gern zu dir kommt.</p>'+SLOTS.filter(x=>shop.rep>=x.rep).map(sl=>'<h3>'+sl.name+(state().use[sl.id]?" ✓":"")+'</h3>'+[sl.a,sl.b].map(id=>{const i=ITEMS2[id],p=price(id),own=state().have.includes(id);
   return row(i.icon,i.name,i.desc,own?uiButton("moebelwahl:"+id,has(id)?"Steht im Laden":"Aufstellen",has(id),"small secondary"):uiButton("moebel:"+id,n(p.gold)+" ◈"+(p.rp?" + "+p.rp+" ⌬":"")+(ready(id)?"":s.gold<p.gold?" · "+n(p.gold-s.gold)+" Gold fehlen":" · "+n(p.rp-s.rp)+" Forschung fehlen"),!ready(id),"block"))}).join("")).join("")+
   (next?'<p class="caption">'+next.name+': ab '+next.rep+' Ruf.</p>':"")+'<p class="caption">Die zweite Möglichkeit an einem Platz kostet die Hälfte. Umstellen ist jederzeit frei.</p>';
 }
 const next=()=>enabled()?SLOTS.find(x=>!state().use[x.id]&&shop.rep>=x.rep):null;
 // ---------- Zeichnen ----------
 const still=()=>typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const RUG=[500,640,532,216];let base=null;const rugs={};
 // Der vorhandene Teppich wird umgefärbt, damit Gewebe und Muster bleiben.
 function rug(c,id){
  if(!rugs[id]){if(!base){if(typeof Image!=="function")return;base=new Image();base.src=Workshop.original}if(!base.complete||base.naturalWidth!==1536||typeof document.createElement!=="function")return;
   const o=document.createElement("canvas");o.width=RUG[2];o.height=RUG[3];const g=o.getContext?.("2d");if(!g)return;g.drawImage(base,...RUG,0,0,RUG[2],RUG[3]);
   const box=[26,6,480,204],f=g.createLinearGradient(0,0,0,RUG[3]);if(id==="rot"){f.addColorStop(0,"#a8432f");f.addColorStop(1,"#8d2f35")}else{f.addColorStop(0,"#34508f");f.addColorStop(1,"#41407f")}
   g.globalCompositeOperation="color";g.globalAlpha=.86;g.fillStyle=f;g.fillRect(...box);g.globalCompositeOperation="soft-light";g.globalAlpha=.75;g.fillStyle=id==="rot"?"#ff9a5a":"#4d6bd0";g.fillRect(...box);g.globalCompositeOperation="source-over";g.globalAlpha=1;
   if(id==="blau"){for(let i=0;i<46;i++){const x=52+(i*97)%428,y=30+(i*53)%156,r=i%7?1.3+i%3*.6:4.2;star(g,x,y,r,i%7?"#dbe3ff":"#f2d58a")}moon(g,266,104,27)}
   else{g.save();g.translate(266,104);for(let i=0;i<16;i++){g.rotate(Math.PI/8);g.fillStyle=i%2?"#f0b65a":"#e0803f";g.beginPath();g.moveTo(-5,-22);g.lineTo(0,i%2?-46:-37);g.lineTo(5,-22);g.fill()}g.fillStyle="#f3c46d";g.beginPath();g.arc(0,0,20,0,7);g.fill();g.fillStyle="#c65a38";g.beginPath();g.arc(0,0,13,0,7);g.fill();g.restore()}
   rugs[id]=o}
  c.drawImage(rugs[id],RUG[0],RUG[1]);
 }
 function star(c,x,y,r,col){c.fillStyle=col;if(r<3){c.beginPath();c.arc(x,y,r,0,7);c.fill();return}c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?r*.38:r*1.5;c[i?"lineTo":"moveTo"](x+Math.sin(a)*k,y-Math.cos(a)*k)}c.closePath();c.fill()}
 function moon(c,x,y,r){c.fillStyle="#223569";c.beginPath();c.arc(x,y,r+12,0,7);c.fill();c.strokeStyle="#e5c987";c.lineWidth=2;c.stroke();c.fillStyle="#f2d99a";c.beginPath();c.arc(x,y,r,Math.PI*.35,Math.PI*1.65);c.arc(x+r*.55,y,r*.9,Math.PI*1.62,Math.PI*.38,true);c.closePath();c.fill()}
 const shade=(c,x,y,rx,ry=10)=>{c.fillStyle="#0007";c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
 const wood=(c,x,w,a="#5a3519",b="#9a6232",d="#47280f")=>{const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,a);g.addColorStop(.35,b);g.addColorStop(1,d);return g};
 const box=(c,x,y,w,h,r,f,line="#26160c")=>{c.fillStyle=f;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill();if(line){c.strokeStyle=line;c.lineWidth=2.5;c.stroke()}};
 const halo=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(1,"rgba("+col+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const LAMPS=[[312,652],[1222,652]];
 function lamp(c,x,y,t,id){const warm=id==="bernstein",f=still()?.5:.5+.5*Math.sin(t/700+x),metal=warm?["#6d4718","#e3b45c","#5b3a13"]:["#59616f","#d6deea","#4b5361"];
  shade(c,x,y,26,8);const m=wood(c,x-22,44,...metal);c.fillStyle=m;c.beginPath();c.moveTo(x-22,y);c.quadraticCurveTo(x-6,y-6,x-4,y-20);c.lineTo(x+4,y-20);c.quadraticCurveTo(x+6,y-6,x+22,y);c.closePath();c.fill();c.strokeStyle="#22180f";c.lineWidth=2;c.stroke();
  c.fillStyle=wood(c,x-4,8,...metal);c.fillRect(x-3.5,y-112,7,94);for(const k of [30,70,104]){c.beginPath();c.ellipse(x,y-k,7,4,0,0,7);c.fill();c.stroke()}
  halo(c,x,y-132,120,warm?"255,176,80":"170,205,255",.34+.08*f);
  if(warm){const g=c.createRadialGradient(x-5,y-140,2,x,y-132,24);g.addColorStop(0,"#fff3c4");g.addColorStop(.45,"#ffb84e");g.addColorStop(1,"#a94e17");c.fillStyle=g;c.beginPath();c.moveTo(x-13,y-114);c.bezierCurveTo(x-30,y-136,x-12,y-158,x,y-160);c.bezierCurveTo(x+12,y-158,x+30,y-136,x+13,y-114);c.closePath();c.fill();c.strokeStyle="#6b4214";c.lineWidth=2.5;c.stroke();c.strokeStyle="#c98a3a";c.lineWidth=1.6;for(const k of [-8,0,8]){c.beginPath();c.moveTo(x+k*.8,y-115);c.quadraticCurveTo(x+k*2,y-138,x,y-159);c.stroke()}box(c,x-14,y-117,28,7,2,wood(c,x-14,28,...metal));box(c,x-5,y-166,10,8,3,wood(c,x-5,10,...metal))}
  else{c.strokeStyle="#22283a";c.lineWidth=2;c.fillStyle=wood(c,x-24,48,...metal);c.beginPath();c.arc(x,y-136,26,Math.PI*.18,Math.PI*1.32);c.arc(x+7,y-139,20,Math.PI*1.28,Math.PI*.22,true);c.closePath();c.fill();c.stroke();const g=c.createRadialGradient(x+3,y-142,1,x+7,y-137,15);g.addColorStop(0,"#ffffff");g.addColorStop(.5,"#cfe3ff");g.addColorStop(1,"#7d9fd8");c.fillStyle=g;c.beginPath();c.arc(x+7,y-137,14,0,7);c.fill();c.strokeStyle="#5f7cb0";c.stroke()}
 }
 function bank(c,t){const x=152,y=772;shade(c,x,y,104,13);
  // Kleiner Eisenofen neben der Bank
  const f=still()?0:t;halo(c,76,736,70,"255,140,60",.34+.06*Math.sin(f/300));box(c,50,690,52,74,7,wood(c,50,52,"#1d1c1f","#57555c","#141316"));box(c,58,706,36,28,5,"#1a0d07");for(let i=0;i<4;i++){const h=12+Math.sin(f/140+i*2)*4;c.fillStyle=i%2?"#ffc057":"#ff7c33";c.beginPath();c.moveTo(61+i*8,733);c.quadraticCurveTo(64+i*8,733-h,66+i*8,731-h);c.quadraticCurveTo(69+i*8,733-h*.4,70+i*8,733);c.fill()}c.strokeStyle="#8e8a92";c.lineWidth=2.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(63+i*9,707);c.lineTo(63+i*9,733);c.stroke()}box(c,69,620,14,72,3,wood(c,69,14,"#1d1c1f","#57555c","#141316"));box(c,46,684,60,9,3,"#3d3b41");c.fillStyle="#1b191c";c.fillRect(55,764,8,9);c.fillRect(89,764,8,9);
  // Bank
  box(c,118,690,142,44,6,wood(c,118,142));c.strokeStyle="#3b200d88";c.lineWidth=2;for(const k of [704,719]){c.beginPath();c.moveTo(122,k);c.lineTo(256,k);c.stroke()}for(const k of [122,246]){box(c,k,682,10,90,3,wood(c,k,10))}box(c,114,736,150,15,4,wood(c,114,150,"#6b4021","#b57a42","#54300f"));
  for(const [k,a,b] of [[128,"#b5523d","#7d2d27"],[176,"#5d8a64","#345a42"],[220,"#c9963f","#8a5f20"]]){const g=c.createLinearGradient(0,702,0,740);g.addColorStop(0,a);g.addColorStop(1,b);c.save();c.translate(k+14,722);c.rotate((k-176)*.0025);box(c,-17,-17,34,33,9,g,"#2d1a10");c.fillStyle="#f4dca055";c.fillRect(-10,-12,20,2);c.fillRect(-10,10,20,2);c.restore()}
  c.fillStyle="#8c9fb4";c.beginPath();c.moveTo(232,736);c.lineTo(264,736);c.lineTo(266,762);c.quadraticCurveTo(250,757,234,763);c.closePath();c.fill();c.strokeStyle="#dfe7ee";c.lineWidth=2;for(const k of [743,751]){c.beginPath();c.moveTo(234,k);c.lineTo(264,k);c.stroke()}}
 function sessel(c){const x=140,y=776;shade(c,x+10,y,92,13);
  const v=(a,b)=>{const g=c.createLinearGradient(0,a,0,b);g.addColorStop(0,"#5c8a63");g.addColorStop(.5,"#3b6547");g.addColorStop(1,"#234130");return g};c.strokeStyle="#14251b";c.lineWidth=3;
  for(const k of [-44,38]){c.fillStyle=wood(c,x+k,9);c.beginPath();c.moveTo(x+k,y-18);c.lineTo(x+k+9,y-18);c.lineTo(x+k+6,y);c.lineTo(x+k+2,y);c.closePath();c.fill();c.stroke()}
  c.fillStyle=v(y-150,y-20);c.beginPath();c.moveTo(x-46,y-44);c.bezierCurveTo(x-62,y-112,x-52,y-148,x-26,y-142);c.bezierCurveTo(x-10,y-158,x+14,y-158,x+28,y-142);c.bezierCurveTo(x+54,y-148,x+64,y-112,x+48,y-44);c.closePath();c.fill();c.stroke();
  c.fillStyle="#2c4e39";c.beginPath();c.moveTo(x-30,y-50);c.bezierCurveTo(x-38,y-110,x-26,y-132,x+1,y-134);c.bezierCurveTo(x+28,y-132,x+40,y-110,x+32,y-50);c.closePath();c.fill();c.fillStyle="#d8b565";for(const [a,b] of [[-13,-112],[1,-116],[15,-112],[-15,-90],[1,-92],[17,-90],[-8,-70],[10,-70]]){c.beginPath();c.arc(x+a,y+b,2.4,0,7);c.fill()}
  c.fillStyle=v(y-66,y-18);c.beginPath();c.ellipse(x+1,y-46,40,14,0,0,7);c.fill();c.stroke();c.fillStyle="#3f6c4c";c.beginPath();c.moveTo(x-38,y-44);c.quadraticCurveTo(x+1,y-26,x+40,y-44);c.lineTo(x+38,y-16);c.quadraticCurveTo(x+1,y-8,x-36,y-16);c.closePath();c.fill();c.stroke();
  for(const k of [-1,1]){c.fillStyle=v(y-82,y-14);c.beginPath();c.ellipse(x+1+k*49,y-64,13,15,0,0,7);c.fill();c.stroke();box(c,x+1+k*49-10,y-62,20,46,6,v(y-62,y-14),"#14251b");c.fillStyle="#d8b565";c.beginPath();c.arc(x+1+k*49,y-64,4,0,7);c.fill()}
  c.fillStyle="#b5523d";c.save();c.translate(x+2,y-62);c.rotate(.2);box(c,-16,-15,32,28,8,"#b5523d","#3a1712");c.restore();
  // Beistelltisch mit Buch und Tasse
  const k=x+94;c.fillStyle=wood(c,k-4,8);c.fillRect(k-4,y-44,8,38);c.beginPath();c.ellipse(k,y-3,18,6,0,0,7);c.fill();c.strokeStyle="#26160c";c.lineWidth=2;c.stroke();c.fillStyle=wood(c,k-28,56,"#6b4021","#b57a42","#54300f");c.beginPath();c.ellipse(k,y-46,29,10,0,0,7);c.fill();c.stroke();box(c,k-20,y-58,26,8,2,"#7a3550");box(c,k-17,y-65,24,7,2,"#3f5f86");box(c,k+9,y-61,12,13,3,"#e9dcc0");c.beginPath();c.arc(k+22,y-55,4,0,7);c.stroke()}
 function regal(c,t){const x=1400,y=790,L=x-70,T=y-166;shade(c,x,y,80,12);box(c,L,T,140,162,5,"#2c190d");box(c,L-6,T-10,152,14,4,wood(c,L,152,"#6b4021","#b57a42","#54300f"));for(const k of [L-2,L+130])box(c,k,T,12,164,3,wood(c,k,12));
  const shelf=k=>box(c,L+6,k,128,9,2,wood(c,L,140,"#6b4021","#a86d38","#54300f"));shelf(T+50);shelf(T+102);shelf(T+152);
  Puzzles.place(c,"spieluhr",L+34,T+50,38);Puzzles.place(c,"gloeckchen",L+72,T+50,32);Puzzles.place(c,"mondscherbe",L+108,T+50,34);Puzzles.place(c,"laborbuch",L+36,T+102,34);Puzzles.place(c,"pflanze-silberwurzel",L+76,T+102,42);Puzzles.place(c,"flasche",L+110,T+102,38);Puzzles.place(c,"faeustling",L+34,T+152,32);Puzzles.place(c,"brotkorb",L+96,T+152,36);
  c.save();c.translate(x,T-12);c.rotate(-.03);box(c,-46,-16,92,24,3,"#e8d6a8","#6b4a24");c.fillStyle="#5b3317";c.font="bold 15px AlchText,sans-serif";c.textAlign="center";c.fillText("Nimm & gib",0,1);c.restore()}
 function packen(c){const x=1398,y=790,L=x-82;shade(c,x,y,92,13);for(const k of [L+4,L+150])box(c,k,y-72,11,72,3,wood(c,k,11));box(c,L-2,y-88,168,20,5,wood(c,L,168,"#6b4021","#b57a42","#54300f"));box(c,L+18,y-24,130,8,2,wood(c,L,140));
  // Bänderrollen an der Stange
  box(c,L+2,y-160,7,76,2,wood(c,L,7));box(c,L+156,y-160,7,76,2,wood(c,L+156,7));box(c,L-2,y-164,170,8,3,wood(c,L,168));["#c4523f","#e0b25f","#4f8f7a","#7c6ab0","#d88aa0"].forEach((col,i)=>{const k=L+30+i*26;c.fillStyle=col;c.beginPath();c.moveTo(k-4,y-148);c.quadraticCurveTo(k-10,y-126,k-2,y-112+i%2*8);c.lineTo(k+5,y-113+i%2*8);c.quadraticCurveTo(k-2,y-128,k+5,y-148);c.fill();c.beginPath();c.ellipse(k,y-152,11,13,0,0,7);c.fill();c.strokeStyle="#26160c";c.lineWidth=2;c.stroke();c.fillStyle="#f3e5c0";c.beginPath();c.arc(k,y-152,4,0,7);c.fill()});
  const gift=(a,b,w,h,col,band)=>{box(c,a,b-h,w,h,3,col);c.fillStyle=band;c.fillRect(a+w/2-3,b-h,6,h);c.fillRect(a,b-h/2-3,w,6);for(const k of [-1,1]){c.beginPath();c.ellipse(a+w/2+k*8,b-h-4,8,5,k*.5,0,7);c.fill();c.strokeStyle="#0004";c.lineWidth=1.5;c.stroke()}};
  gift(L+12,y-87,40,30,"#d9c39a","#c4523f");gift(L+62,y-87,28,40,"#567f8f","#f0d28a");gift(L+30,y-24,44,28,"#8a4a5c","#e9dcc0");gift(L+92,y-24,36,34,"#d9c39a","#4f8f7a");c.fillStyle="#efe3c2";c.save();c.translate(L+124,y-92);c.rotate(-.12);c.fillRect(-20,-4,40,9);c.fillStyle="#6b4a24";c.fillRect(-14,0,24,1.5);c.restore();Puzzles.place(c,"flasche",L+146,y-87,34)}
 function fische(c,t){const x=262,y=944,L=x-98,T=y-142,f=still()?0:t;shade(c,x,y,112,13);halo(c,x,T+50,150,"90,220,215",.28);
  box(c,L-4,y-48,204,46,6,wood(c,L,204));for(const k of [L+10,L+76,L+142]){box(c,k,y-40,50,30,4,"#3e2412aa","#26160c");c.fillStyle="#d8b565";c.beginPath();c.arc(k+25,y-25,3.5,0,7);c.fill()}
  c.save();c.beginPath();c.roundRect?c.roundRect(L,T,196,96,10):c.rect(L,T,196,96);c.clip();const g=c.createLinearGradient(0,T,0,T+96);g.addColorStop(0,"#2f8f97");g.addColorStop(.6,"#15505f");g.addColorStop(1,"#0c2f3b");c.fillStyle=g;c.fillRect(L,T,196,96);c.fillStyle="#c2a672";c.beginPath();c.moveTo(L,T+96);for(let i=0;i<=14;i++)c.lineTo(L+i*14,T+84+Math.sin(i*1.7)*4);c.lineTo(L+196,T+96);c.fill();
  for(let i=0;i<9;i++){const a=L+14+i*21;c.strokeStyle=i%2?"#4fae7a":"#2f7d68";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(a,T+90);c.quadraticCurveTo(a+Math.sin(f/900+i)*9,T+66,a+Math.sin(f/900+i+1)*12,T+44-(i%3)*9);c.stroke()}Puzzles.place(c,"mondscherbe",L+150,T+92,34);
  for(let i=0;i<6;i++){const sp=f/(2300+i*420)+i*1.9,a=x+Math.sin(sp)*74,b=T+24+i*9+Math.sin(f/800+i*2)*5,d=Math.cos(sp)>0?1:-1,k=i===0?1.5:.8+i%3*.16,col=["255,196,92","120,240,225","255,140,160","180,160,255","140,240,140","255,230,140"][i];halo(c,a,b,28*k,col,.55);c.fillStyle="rgb("+col+")";c.beginPath();c.ellipse(a,b,10*k,5.4*k,0,0,7);c.fill();c.beginPath();c.moveTo(a-d*8*k,b);c.lineTo(a-d*17*k,b-6*k+Math.sin(f/110+i)*2);c.lineTo(a-d*17*k,b+6*k+Math.sin(f/110+i)*2);c.fill();c.fillStyle="#12202a";c.beginPath();c.arc(a+d*5*k,b-1,1.5*k,0,7);c.fill()}
  for(let i=0;i<7;i++){const q=(f/2600+i/7)%1;c.strokeStyle="rgba(220,255,250,"+(.6*(1-q))+")";c.lineWidth=1.4;c.beginPath();c.arc(L+34+(i%2)*5,T+86-q*80,2+i%3,0,7);c.stroke()}
  c.fillStyle="#ffffff26";c.beginPath();c.moveTo(L+14,T);c.lineTo(L+44,T);c.lineTo(L+16,T+96);c.lineTo(L-14,T+96);c.fill();c.restore();
  c.strokeStyle="#c6964a";c.lineWidth=6;c.beginPath();c.roundRect?c.roundRect(L,T,196,96,10):c.rect(L,T,196,96);c.stroke();c.strokeStyle="#5d3d16";c.lineWidth=1.5;c.stroke()}
 function uhr(c,t){const x=236,y=944,T=y-214,now=still()?0:t;shade(c,x,y,46,11);
  box(c,x-38,y-34,76,32,4,wood(c,x-38,76));box(c,x-28,y-146,56,114,4,wood(c,x-28,56));box(c,x-18,y-136,36,94,4,"#170d07","#c6964a");
  const a=Math.sin(now/520)*.24;c.save();c.translate(x,y-134);c.rotate(a);c.strokeStyle="#d9ab55";c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(0,66);c.stroke();const g=c.createRadialGradient(-3,63,1,0,66,12);g.addColorStop(0,"#fff0bd");g.addColorStop(.5,"#d9a23f");g.addColorStop(1,"#7a4e16");c.fillStyle=g;c.beginPath();c.arc(0,68,11,0,7);c.fill();c.restore();
  c.fillStyle=wood(c,x-42,84);c.beginPath();c.moveTo(x-42,y-144);c.lineTo(x-42,y-204);c.quadraticCurveTo(x-34,T-6,x,T-14);c.quadraticCurveTo(x+34,T-6,x+42,y-204);c.lineTo(x+42,y-144);c.closePath();c.fill();c.strokeStyle="#26160c";c.lineWidth=2.5;c.stroke();
  const cx=x,cy=y-180;halo(c,cx,cy,70,"255,214,140",.2);c.fillStyle="#f1e3bd";c.beginPath();c.arc(cx,cy,30,0,7);c.fill();c.strokeStyle="#c6964a";c.lineWidth=4;c.stroke();c.fillStyle="#3a2312";c.font="bold 8px AlchText,sans-serif";c.textAlign="center";for(let i=1;i<=13;i++){const w=i/13*Math.PI*2;c.fillStyle=i===13?"#b03a2e":"#3a2312";c.fillText(String(i),cx+Math.sin(w)*23,cy-Math.cos(w)*23+3)}
  const day=Math.min(1,(shop.evening?DAY_LENGTH:shop.dayElapsed||0)/DAY_LENGTH),h=(6+day*7)/13*Math.PI*2,m=day*7*Math.PI*2;c.strokeStyle="#241408";c.lineCap="round";for(const [w,l,b] of [[h,12,3.4],[m,19,2]]){c.lineWidth=b;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.sin(w)*l,cy-Math.cos(w)*l);c.stroke()}c.fillStyle="#b03a2e";c.beginPath();c.arc(cx,cy,2.6,0,7);c.fill()}
 // Freier Platz: nur ein Kreidestrich auf dem Boden.
 const PLACE={sitz:{x:150,y:772,w:190,h:120,draw:{bank,sessel},say:{bank:"Die Bank knarrt. Sie meint es nett.",sessel:"Der Sessel riecht nach Pfeife. Niemand hier raucht."}},ecke:{x:1400,y:790,w:150,h:160,draw:{tausch:regal,packen},say:{tausch:"Da steht etwas Neues. Und etwas Altes fehlt.",packen:"Eine Schleife hat sich von selbst gebunden. Gut gemacht, Schleife."}},prunk:{x:250,y:944,w:190,h:150,draw:{fische,uhr},say:{fische:"Der größte Fisch schwimmt vor. Er möchte vorgestellt werden.",uhr:"Tick. Tack. Tuck. Der dritte Ton gehört dir."}}};
 function chalk(c,p){c.save();c.setLineDash([11,9]);c.strokeStyle="#f1e3bd88";c.lineWidth=3;c.beginPath();c.ellipse(p.x,p.y-26,p.w*.42,26,0,0,7);c.stroke();c.setLineDash([]);c.fillStyle="#f1e3bdaa";c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.fillText("+",p.x,p.y-17);c.restore()}
 const inside=()=>world&&!world.inCourtyard&&enabled();
 Extend.draw("shopFloor",(c)=>{if(!inside())return;const u=state().use;if(u.teppich)rug(c,u.teppich);const x=next();if(x&&PLACE[x.id])chalk(c,PLACE[x.id])});
 Extend.people("shop",()=>{if(!inside())return [];const u=state().use,out=[];if(u.licht)for(const [x,y] of LAMPS)out.push({y,prop:(c,t)=>lamp(c,x,y,t,u.licht)});for(const k in PLACE){const f=PLACE[k].draw[u[k]];if(f)out.push({y:PLACE[k].y,prop:f})}return out});
 Extend.spots(()=>{if(!inside()||Mission.active(shop)||MissionUI.waiting())return [];const u=state().use,x=next(),out=[];for(const k in PLACE){const p=PLACE[k];if(u[k])out.push({id:"moebel-"+k,x:p.x,y:p.y,w:p.w,h:p.h,label:ITEMS2[u[k]].name,run:()=>Talk.say(ITEMS2[u[k]].name,"",p.say[u[k]],{ms:3500})});else if(x?.id===k)out.push({id:"moebel-"+k,x:p.x,y:p.y,w:p.w,h:70,label:"Freier Platz: "+x.name,run:()=>openDrawer("einrichten")})}return out});
 Extend.drawer("einrichten","Laden einrichten",html);
 Extend.action("einrichten",()=>openDrawer("einrichten"));
 Extend.action("moebel",id=>{if(drawer==="einrichten")performPurchase(()=>buy(id))});
 Extend.action("moebelwahl",id=>{if(drawer==="einrichten")swap(id)});
 Extend.goal(()=>{const x=next();return x&&(ready(x.a)||ready(x.b))?{icon:"✦",title:x.name+" für deinen Laden",detail:"Zwei Möglichkeiten stehen zur Wahl. Du kannst dir eine leisten.",action:"einrichten",button:"Aussuchen"}:null});
 Extend.on("dayStart",()=>{if(has("fische"))shop.rep++});
 Extend.test("Laden einrichten",()=>{s.onboarding.step=INTRO_COUNT;shop.day=Math.max(5,shop.day);shop.rep=Math.max(150,shop.rep);s.gold=Math.max(30000,s.gold);s.rp=Math.max(2000,s.rp);openDrawer("einrichten")});
 return {SLOTS,ITEMS:ITEMS2,fresh,normalize,state,has,draws,unseen,price,ready,buy,swap,html,next,active};
})();
