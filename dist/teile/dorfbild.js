"use strict";
// Alles Sichtbare zu dorf.js: was die Leute in der Hand haben und was auf dem Platz stehen bleibt.
const DorfBild=(()=>{
 const INK="#2b1a10",WOOD="#8a5a32",WOOD_HI="#b57f49",WOOD_LO="#54331d";
 const shadow=(c,x,y,rx,ry)=>{c.fillStyle="#0006";c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
 const box=(c,x,y,w,h,fill,edge=INK,lw=2)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);c.strokeStyle=edge;c.lineWidth=lw;c.strokeRect(x,y,w,h)};
 const line=(c,pts,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=c.lineJoin="round";c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
 const rod=(c,pts,w,color=WOOD)=>{line(c,pts,INK,w+3);line(c,pts,color,w)};
 const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 const shape=(c,pts,fill,edge=INK,lw=2)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=lw;c.stroke()};
 const glow=(c,x,y,r,rgb,a)=>{const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const still=()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 function lantern(c,x,y,t){shadow(c,x,y,13,4);glow(c,x,y-15,66,"255,205,115",.5+.05*Math.sin(t/230));box(c,x-8,y-25,16,22,"#ffdf8f");box(c,x-10,y-5,20,5,"#4a3520");box(c,x-10,y-29,20,5,"#4a3520");c.strokeStyle="#4a3520";c.lineWidth=2.5;c.beginPath();c.arc(x,y-30,7,Math.PI,0);c.stroke()}
 function crate(c,x,y,w=40,h=30){shadow(c,x+w/2,y,w*.6,6);box(c,x,y-h,w,h,WOOD);line(c,[[x+2,y-h*.66],[x+w-2,y-h*.66]],WOOD_LO,1.6);line(c,[[x+2,y-h*.33],[x+w-2,y-h*.33]],WOOD_LO,1.6);box(c,x,y-h,7,h,WOOD_HI);box(c,x+w-7,y-h,7,h,WOOD_HI)}
 const leaves=(c,x,y,list)=>{for(const [dx,dy,r,col] of list){c.fillStyle=col;c.beginPath();c.ellipse(x+dx,y+dy,r,r*.62,dx*.05,0,7);c.fill()}};
 // ---------- In der Hand oder daneben, vor der Figur gezeichnet ----------
 const ACT={
  sortieren(c,x,y,t){crate(c,x-66,y+5,42,26);leaves(c,x-45,y-22,[[-13,0,8,"#5f8a3c"],[-3,-4,9,"#7fa84b"],[9,-1,8,"#8f6bb0"],[14,-5,6,"#b596d6"]]);rod(c,[[x-18,y-42],[x-27,y-50-Math.abs(Math.sin(t/500))*7]],2,"#7fa84b")},
  kehren(c,x,y,t){const s=Math.sin(t/340)*8;rod(c,[[x+13,y-58],[x+27+s,y-9]],4,WOOD_HI);shape(c,[[x+21+s,y-12],[x+34+s,y-10],[x+42+s*1.2,y+5],[x+16+s*1.2,y+4]],"#d1aa5b");for(let i=0;i<3;i++)line(c,[[x+25+s+i*3,y-8],[x+23+s*1.2+i*6,y+2]],"#8d6a2c",1.4);leaves(c,x+54,y+1,[[0,0,5,"#b98a3e"],[11,3,4,"#7d9a4c"]])},
  wiegen(c,x,y,t){const s=Math.sin(t/700)*4,cx=x+31;rod(c,[[cx,y-62],[cx,y-34]],2.5,"#d6b05a");rod(c,[[cx-17,y-58+s],[cx+17,y-58-s]],2.5,"#d6b05a");for(const [dx,d] of [[-17,s],[17,-s]]){line(c,[[cx+dx,y-58+d],[cx+dx-7,y-42+d]],INK,1);line(c,[[cx+dx,y-58+d],[cx+dx+7,y-42+d]],INK,1);c.fillStyle="#d6b05a";c.beginPath();c.arc(cx+dx,y-43+d,8,0,Math.PI);c.fill();c.strokeStyle=INK;c.lineWidth=1.5;c.stroke()}dot(c,cx-17,y-46+s,4,"#7fa84b")},
  giessen(c,x,y,t){const px=x-52;box(c,px-13,y-14,26,16,"#a8553a");leaves(c,px,y-22,[[-9,2,8,"#4f7d38"],[8,1,8,"#5f8f42"],[0,-7,8,"#76a851"]]);for(const [a,b] of [[-7,-9],[5,-13],[10,-5]])dot(c,px+a,y-17+b,3.6,"#f2dfe8");shape(c,[[x-30,y-58],[x-12,y-58],[x-14,y-40],[x-28,y-40]],"#7c93a0");rod(c,[[x-29,y-45],[x-42,y-57]],3,"#7c93a0");for(let i=0;i<5;i++){const f=(t/620+i/5)%1;c.fillStyle="rgba(190,226,245,"+(1-f*.7)+")";c.fillRect(x-44-f*6-i%2*3,y-55+f*32,2,5)}},
  zaehlen(c,x,y,t){crate(c,x+26,y+5,40,24);for(let i=0;i<3;i++)for(let k=0;k<3-i;k++){c.fillStyle="#e2b94f";c.beginPath();c.ellipse(x+36+i*10,y-21-k*3.4,5,2.5,0,0,7);c.fill();c.strokeStyle="#7a581c";c.lineWidth=1;c.stroke()}lantern(c,x-40,y+4,t)},
  haemmern(c,x,y,t){const k=Math.sin(t/190),hit=k>.93;shadow(c,x-46,y+2,22,6);box(c,x-64,y-20,36,20,WOOD_LO);box(c,x-68,y-27,44,8,"#7b7f84");rod(c,[[x-20,y-48],[x-38-k*3,y-46+k*11]],3.5,WOOD_HI);c.save();c.translate(x-40-k*3,y-46+k*11);c.rotate(-.2+k*.25);box(c,-6,-7,12,14,"#9aa0a5");c.restore();if(hit)for(let i=0;i<5;i++)dot(c,x-46+(i-2)*8,y-32-(i%2)*7,2,"#ffd98a")},
  saegen(c,x,y,t){const s=Math.sin(t/220)*9;shadow(c,x+4,y+10,62,8);for(const dx of [-34,34]){rod(c,[[x+dx-11,y+11],[x+dx+5,y-17]],5);rod(c,[[x+dx+11,y+11],[x+dx-5,y-17]],5)}box(c,x-60,y-26,122,11,WOOD_HI);shape(c,[[x-4+s,y-46],[x+40+s,y-35],[x+38+s,y-27],[x-4+s,y-31]],"#b8c0c4");box(c,x-14+s,y-48,12,17,WOOD_LO);for(let i=0;i<4;i++){const f=(t/700+i/4)%1;c.fillStyle="#e2bd80";c.fillRect(x+14+i*4,y-15+f*24,3,3)}},
  leiter(c,x,y){const X=x+46,T=y-226;for(const dx of [0,26])rod(c,[[X+dx,y+2],[X+dx+12,T]],6,WOOD_HI);for(let i=0;i<9;i++)rod(c,[[X+1+i*1.25,y-16-i*24],[X+27+i*1.25,y-16-i*24]],4)},
  kisten(c,x,y){crate(c,x+28,y+4,44,34);crate(c,x+40,y-30,36,28);crate(c,x-72,y+6,40,30)},
  spiel(c,x,y,t){const X=x+65,Y=y+4;shadow(c,X,Y,34,8);for(const dx of [-22,18])box(c,X+dx,Y-28,5,28,WOOD_LO);shape(c,[[X-32,Y-38],[X+32,Y-38],[X+37,Y-26],[X-37,Y-26]],WOOD_HI);for(let i=0;i<8;i++)if(i%2)box(c,X-24+i*6,Y-36,6,4,WOOD_LO,WOOD_LO,0);for(const [a,b,col] of [[-17,-32,"#e9ddbd"],[-4,-34,"#5b2f22"],[9,-31,"#e9ddbd"],[19,-33,"#5b2f22"]]){box(c,X+a-2.5,Y+b-7,5,8,col,INK,1.2);dot(c,X+a,Y+b-9,3.4,col)}lantern(c,X+2,Y+20,t)},
  lesen(c,x,y,t){const f=Math.sin(t/1700)>.96?4:0;shape(c,[[x-17,y-58],[x,y-53],[x,y-37],[x-17,y-42]],"#f0e5c6");shape(c,[[x+17,y-58-f],[x,y-53],[x,y-37],[x+17,y-42]],"#f7eed6");for(let i=0;i<3;i++){line(c,[[x-13,y-52+i*4],[x-4,y-49.5+i*4]],"#8d7a58",1);line(c,[[x+13,y-52+i*4],[x+4,y-49.5+i*4]],"#8d7a58",1)}line(c,[[x-18,y-40],[x,y-35],[x+18,y-40]],"#7b3030",3)},
  sammeln(c,x,y){shadow(c,x+42,y+3,20,5);c.strokeStyle=WOOD;c.lineWidth=3;c.beginPath();c.arc(x+42,y-16,15,Math.PI,0);c.stroke();shape(c,[[x+24,y-17],[x+60,y-17],[x+55,y+3],[x+29,y+3]],"#b98a4c");leaves(c,x+42,y-20,[[-11,1,7,"#5f8a3c"],[-2,-4,8,"#7fa84b"],[9,0,7,"#4f7d38"]]);dot(c,x+35,y-23,2.5,"#efe3c0");dot(c,x+48,y-24,2.5,"#efe3c0")},
  karte(c,x,y,t){shape(c,[[x-20,y-60],[x+18,y-57],[x+21,y-34],[x-18,y-36]],"#e9d9ab");line(c,[[x-13,y-52],[x-3,y-46],[x+4,y-50],[x+14,y-42]],"#9c5a3a",1.8);dot(c,x-13,y-52,2.2,"#5b3a24");line(c,[[x-14,y-40],[x-5,y-40]],"#8d7a58",1);rod(c,[[x+15+Math.sin(t/260)*2,y-45],[x+25,y-62]],2,"#efe3c8")},
  laterne(c,x,y,t){lantern(c,x+38,y+3,t)},
  blatt(c,x,y,t){const s=Math.sin(t/800)*2;rod(c,[[x+15,y-44],[x+9+s,y-106]],3,"#5f8a3c");c.fillStyle="#6f9d45";c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x-38+s,y-94);c.quadraticCurveTo(x-22+s,y-126,x+9+s,y-122);c.quadraticCurveTo(x+38+s,y-124,x+46+s,y-90);c.quadraticCurveTo(x+4+s,y-106,x-38+s,y-94);c.fill();c.stroke();line(c,[[x-30+s,y-98],[x+9+s,y-112],[x+39+s,y-97]],"#476b2b",1.6)},
  blumen(c,x,y,t){const s=Math.sin(t/900)*2;for(const [a,b,col] of [[-5,-12,"#f4f0dd"],[3,-18,"#c9a5e0"],[10,-10,"#f2c86b"]]){line(c,[[x+19,y-40],[x+19+a+s,y-44+b]],"#4f7d38",2);for(let i=0;i<5;i++)dot(c,x+19+a+s+Math.cos(i*1.26)*3.6,y-44+b+Math.sin(i*1.26)*3.6,2.7,col);dot(c,x+19+a+s,y-44+b,2,"#c8862c")}},
  brot(c,x,y){shadow(c,x+44,y+4,24,6);Puzzles.place(c,"brotkorb",x+44,y+6,42)},
  briefe(c,x,y){for(const [a,b,r] of [[32,0,-.2],[50,5,.25],[40,-6,.05]]){c.save();c.translate(x+a,y+b);c.rotate(r);box(c,-11,-7,22,14,"#efe3c4",INK,1.5);line(c,[[-11,-7],[0,2],[11,-7]],"#8d7a58",1.2);dot(c,0,2,2.4,"#9c3a2e");c.restore()}}
 };
 // Ein kleines Zeichen über den Köpfen: Hier wird geredet, oder hier möchte jemand reden.
 function bubble(c,x,y,t,kind){
  const b=Math.sin(t/480)*2;c.save();c.translate(x,y+b);c.fillStyle="#f5e8c4";c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.ellipse(0,0,kind==="viel"?25:16,13,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-5,11);c.lineTo(-9,21);c.lineTo(4,12);c.closePath();c.fill();c.stroke();c.fillRect(-7,7,11,5);
  if(kind==="viel")for(let i=0;i<3;i++)dot(c,-11+i*11,still()?0:-Math.max(0,Math.sin(t/260-i*.9))*4,3.1,"#6b4426");else{c.fillStyle="#9c3a2e";c.beginPath();c.moveTo(0,7);c.bezierCurveTo(-13,-2,-6,-9,0,-3);c.bezierCurveTo(6,-9,13,-2,0,7);c.fill()}
  c.restore();
 }
 function front(c,p,t){
  if(p.act&&ACT[p.act])ACT[p.act](c,p.x,p.y,still()?0:t);
  if(p.label)Lights.drawMask(c,p.x,p.y-82,Lights.maskOf(p.name),.62);
  if(!Talk.current&&p.chat&&p.dir==="east"&&Dorf.pair())bubble(c,p.x+62,p.y-112,t,"viel");
  else if(!Talk.current&&!p.chat&&Dorf.STORY.includes(p.name)&&Dorf.ready(p.name))bubble(c,p.x-44,p.y-84,t,"herz");
 }
 // ---------- Was bleibt ----------
 function basket(c,t){ // Nahlas Korb
  const x=462,y=424,e=Dorf.end("Nahla");shadow(c,x,y,24,6);shape(c,[[x-22,y-22],[x+22,y-22],[x+17,y],[x-17,y]],"#a97840");line(c,[[x-20,y-14],[x+20,y-14]],"#6d4822",1.5);line(c,[[x-18,y-7],[x+18,y-7]],"#6d4822",1.5);
  if(e===1){for(const [a,b,r,col] of [[-12,-25,7,"#c4472f"],[2,-27,8,"#d89a3c"],[13,-24,6,"#7fa84b"],[-4,-33,6,"#c4472f"]]){dot(c,x+a,y+b,r+1.3,INK);dot(c,x+a,y+b,r,col)}rod(c,[[x+27,y+2],[x+27,y-40]],3);box(c,x+11,y-58,34,20,"#ead9ae");c.fillStyle="#9c3a2e";c.beginPath();c.moveTo(x+28,y-42);c.bezierCurveTo(x+15,y-51,x+22,y-57,x+28,y-51);c.bezierCurveTo(x+34,y-57,x+41,y-51,x+28,y-42);c.fill()}
  else{const col=e===0?"#4b7fb5":"#e6dcc2",lo=e===0?"#2e5683":"#b9a985";shape(c,[[x-24,y-21],[x-14,y-32],[x+5,y-35],[x+20,y-30],[x+25,y-20],[x+17,y-9],[x+6,y-18],[x-6,y-10],[x-15,y-18]],col);line(c,[[x-12,y-27],[x+2,y-23],[x+15,y-27]],lo,1.6);if(e===0){rod(c,[[x-29,y+2],[x-29,y-50]],2.5);const w=still()?0:Math.sin(t/500)*4;shape(c,[[x-28,y-50],[x-4,y-46+w],[x-28,y-37]],"#4b7fb5")}}
 }
 function awning(c){ // Flicken auf Nahlas Dach, zuletzt die Schale
  const n=Dorf.heard("markise");for(const [x,y,r,col] of [[285,140,.05,"#8a6a3c"],[228,151,-.08,"#7d5b66"],[352,149,.1,"#5f7f94"]].slice(0,Math.min(3,n))){c.save();c.translate(x,y);c.rotate(r);box(c,-15,-12,30,24,col);c.setLineDash?.([4,3]);c.strokeStyle="#ead9ae";c.lineWidth=1.5;c.strokeRect(-11,-8,22,16);c.setLineDash?.([]);c.restore()}
  if(n>=5){shadow(c,118,424,17,5);c.fillStyle="#c9b48a";c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(101,411);c.quadraticCurveTo(118,433,135,411);c.closePath();c.fill();c.stroke();c.fillStyle="#7a9fb0";c.beginPath();c.ellipse(118,411,15,3.5,0,0,7);c.fill()}
 }
 function herb(c,t){const n=Dorf.heard("kraut");if(!n)return;const x=150,y=556;shadow(c,x,y,22,6);if(n>=5)glow(c,x,y-44,64,"186,160,255",.34+.1*Math.sin(t/900));Puzzles.place(c,n<3?"pflanze-keimling":"pflanze-halb",x,y-12,n<3?34:n<5?52:60,Math.sin(t/1300)*.05);shape(c,[[x-17,y-22],[x+17,y-22],[x+12,y],[x-12,y]],"#a8553a");box(c,x-19,y-27,38,7,"#bd6748");if(n>=5)for(let i=0;i<5;i++){const a=i*1.256+t/4000;dot(c,x+Math.cos(a)*9,y-66+Math.sin(a)*6,4,i%2?"#d9c6ff":"#aef0e0")}}
 function snail(c,t){const n=Dorf.heard("schnecke");if(!n)return;const x=[0,210,290,370,450,560][n],y=[0,868,884,872,888,876][n],f=still()?0:Math.sin(t/900)*2;
  if(n<3)line(c,[[196,846],[200,900]],"#eee6d2",4);if(n>=5){rod(c,[[x+54,y+6],[x+54,y-44]],3);shape(c,[[x+54,y-44],[x+84,y-36],[x+54,y-27]],"#c4472f")}
  for(let i=0;i<7;i++){c.fillStyle="rgba(225,240,240,"+(.34-i*.045)+")";c.beginPath();c.ellipse(x-26-i*13,y+4,7,2,0,0,7);c.fill()}
  shadow(c,x,y+6,24,4);c.fillStyle="#cdb27e";c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x-25-f,y+5);c.quadraticCurveTo(x-4,y-4,x+15,y-2);c.quadraticCurveTo(x+24+f,y-15,x+29+f,y-3);c.quadraticCurveTo(x+27,y+6,x+12,y+6);c.closePath();c.fill();c.stroke();line(c,[[x+24+f,y-9],[x+27+f,y-19]],INK,1.8);line(c,[[x+27+f,y-7],[x+34+f,y-16]],INK,1.8);
  dot(c,x-2,y-12,15.5,INK);dot(c,x-2,y-12,13.5,n>=5?"#b4604a":"#a8774a");c.strokeStyle="#5f3c20";c.lineWidth=2;c.beginPath();for(let a=0;a<11;a+=.4){const r=1+a;c.lineTo(x-2+Math.cos(a)*r,y-12+Math.sin(a)*r)}c.stroke();
 }
 function bench(c){const n=Dorf.heard("bank");if(!n)return;const x=1215,y=636;shadow(c,x,y,70,9);if(n===1){for(let i=0;i<3;i++)box(c,x-58+i*4,y-9-i*9,112,8,i%2?WOOD:WOOD_HI);return}
  c.save();if(n<4){c.translate(x+52,y);c.rotate(n===2?.085:-.035);c.translate(-x-52,-y)}for(const [dx,ok] of [[-52,1],[-36,1],[36,1],[50,n>2]])if(ok)box(c,x+dx-4,y-28,8,28,WOOD_LO);box(c,x-64,y-38,128,11,WOOD_HI);line(c,[[x-58,y-32],[x+56,y-33]],WOOD,1.5);
  if(n>=3){for(const dx of [-50,48])box(c,x+dx-4,y-70,8,33,WOOD);box(c,x-62,y-73,124,13,WOOD_HI);line(c,[[x-56,y-66],[x+54,y-67]],WOOD,1.5)}c.restore();
  if(n>=4){c.fillStyle="#8d8a80";c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.ellipse(x+50,y+1,12,5,0,0,7);c.fill();c.stroke()}if(n>=5){dot(c,x+38,y-42,4,"#f2c86b");line(c,[[x+38,y-39],[x+48,y-38]],"#4f7d38",2)}
 }
 function leaf(c,x,y,w,h,open=0){ // Brans Türblatt
  box(c,x,y-h,w-open,h,"#7a4a2a",INK,3);for(let i=1;i<4;i++)line(c,[[x+(w-open)*i/4,y-h+4],[x+(w-open)*i/4,y-4]],WOOD_LO,1.6);for(const f of [.2,.78])box(c,x,y-h*f-4,(w-open)*.72,6,"#42464a");dot(c,x+w-open-10,y-h*.48,4.5,"#d6b05a");c.strokeStyle="#d6b05a";c.lineWidth=2;c.beginPath();c.arc(x+w-open-10,y-h*.48+5,5,0,7);c.stroke()}
 function wallDoor(c,t){ // vor der Entscheidung lehnt die Tür an der Wand, später brennt dort Licht oder sie steht frei
  const e=Dorf.end("Bran"),x=1222,y=398;
  if(e===null){c.save();c.translate(x-22,y);c.rotate(-.07);leaf(c,0,0,44,92);c.restore();return}
  if(e===0){c.save();c.globalAlpha=.55+.35*Ambience.evening(shop)+(shop.evening?.1:0);glow(c,1304,280,150,"255,190,95",.6);c.restore();box(c,1289,246,30,26,"#ffd987",INK,3);line(c,[[1304,246],[1304,272]],INK,2.5);line(c,[[1289,259],[1319,259]],INK,2);shape(c,[[1290,247],[1301,247],[1291,262]],"#c4472f",INK,1);shape(c,[[1318,247],[1307,247],[1317,262]],"#c4472f",INK,1);box(c,1278,384,52,8,"#9c5a3a");Puzzles.place(c,"setzling-topf",1372,402,52);lantern(c,1246,404,t)}
 }
 function freeDoor(c,t){const {x,y}=Dorf.DOOR;shadow(c,x,y,50,9);const g=c.createLinearGradient(0,y-108,0,y);g.addColorStop(0,"#ffe6a6");g.addColorStop(1,"#c98a4a");c.fillStyle=g;c.fillRect(x-32,y-106,64,106);glow(c,x+20,y-50,72,"255,214,130",.35+.06*Math.sin(t/1100));leaf(c,x-32,y,64,106,20);for(const s of [-40,32])box(c,x+s,y-114,8,115,WOOD_HI,INK,2.5);box(c,x-46,y-124,92,12,WOOD_HI,INK,2.5);box(c,x-42,y-3,84,6,"#8d8a80");line(c,[[x+12,y+4],[x+30,y+22]],"#ffe6a655",9)}
 function signpost(c){const x=600,y=905;shadow(c,x,y,20,6);rod(c,[[x,y],[x,y-96]],7,WOOD);shape(c,[[x-52,y-88],[x+28,y-88],[x+28,y-64],[x-52,y-64],[x-66,y-76]],WOOD_HI);c.fillStyle="#3a2413";c.font="italic 600 16px AlchTitel,serif";c.textAlign="center";c.fillText("Garten",x-15,y-71);c.save();c.translate(x+10,y-94);shape(c,[[-20,0],[20,0],[11,-5],[8,-17],[-8,-17],[-11,-5]],"#6e6a3d");line(c,[[-10,-6],[10,-6]],"#c9a24d",2.5);c.restore();leaves(c,x,y-3,[[-15,0,8,"#5f8a3c"],[13,1,8,"#7fa84b"]]);for(const a of [-19,-9,11,19])dot(c,x+a,y-8,3,"#f4f0dd")}
 function footprint(c,t){const x=600,y=905;shadow(c,x,y,20,6);glow(c,x,y-50,60,"160,205,255",.34+.08*Math.sin(t/1000));shape(c,[[x-20,y-20],[x+20,y-20],[x+15,y],[x-15,y]],"#6d7b85");const s=still()?0:Math.sin(t/1200)*3;line(c,[[x,y-20],[x-3,y-40],[x+s,y-58]],"#4f7d38",4);leaves(c,x,y-34,[[-11,0,10,"#5f8a3c"],[10,-5,9,"#7fa84b"]]);for(let i=0;i<7;i++){const a=i*.898;c.fillStyle=i%2?"#cfe4ff":"#a9c9f5";c.beginPath();c.ellipse(x+s+Math.cos(a)*10,y-62+Math.sin(a)*8,8,5,a,0,7);c.fill()}dot(c,x+s,y-62,5,"#f5dd8a")}
 // Flaches liegt unter allen Figuren, Hohes wird nach Tiefe mit ihnen zusammen gezeichnet.
 function floor(c,t){if(!Dorf.enabled())return;awning(c);basket(c,t);wallDoor(c,t);herb(c,t);snail(c,t)}
 function things(){if(!Dorf.enabled())return [];const out=[],add=(y,prop)=>out.push({x:0,y,prop});if(Dorf.heard("bank"))add(636,bench);if(Dorf.end("Bran")===1)add(Dorf.DOOR.y,freeDoor);const l=Dorf.end("Lior");if(l!==null)add(905,l?footprint:signpost);return out}
 return {front,floor,things,lantern,ACT};
})();
Extend.draw("village",(c,t)=>DorfBild.floor(c,t));
Extend.people("village",()=>DorfBild.things());
