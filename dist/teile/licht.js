"use strict";
// Licht und Leben: Tagesverlauf, Lampen, Nebel, Wind, kleine Tiere und die Bewegung der Figuren.
// Nur Zeichnung, ohne Einfluss auf Regeln. Das Licht eines Ortes wird auf eine eigene Fläche gemalt
// und erst neu gemalt, wenn der Tag ein Stück weiter ist. Je Bild bleibt ein einziges Auflegen.
const Mood=(()=>{
 const W=1536,H=1024,TAU=Math.PI*2;
 let mq=null;const still=()=>{mq??=typeof window.matchMedia==="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};return !!mq?.matches};
 const sheet=(w,h)=>{const n=document.createElement("canvas");n.width=Math.max(1,Math.round(w));n.height=Math.max(1,Math.round(h));return n};
 const mix=(a,b,f)=>a+(b-a)*f,hold=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ramp=(v,a,b)=>hold((v-a)/(b-a));
 // ---------- Tageszeit: 0 früh, 1 Ladenschluss, 1.12 Nacht, 1.3 ist wieder früh ----------
 const NIGHT=1.12,LOOP=1.3;
 let sun=null,sunAt=0,step=0;
 function daytime(shop,t){
  const goal=shop.evening?NIGHT:hold((shop.dayElapsed||0)/240000)*.98;step=hold((t-sunAt)/1000,0,.4);sunAt=t;
  if(sun===null||still())return sun=goal;
  // Der neue Tag kommt aus der Nacht, nicht rückwärts über den Mittag.
  const aim=goal<sun-.35?goal+LOOP:goal;sun+=hold(aim-sun,-step*.3,step*.3);if(sun>=LOOP)sun-=LOOP;return sun;
 }
 // Zeit, Farbe oben, Farbe unten, Dunkelheit der Ränder
 const SKY=[
  [0,[255,176,120,.20],[122,146,196,.22],.20],[.13,[255,206,136,.16],[255,206,150,.08],.12],[.34,[255,252,232,.06],[255,250,230,.02],.08],
  [.58,[255,214,138,.08],[255,202,128,.06],.12],[.78,[255,138,62,.25],[226,104,74,.17],.20],[.90,[196,92,82,.30],[92,62,98,.32],.28],
  [1,[52,46,108,.43],[30,30,74,.46],.38],[NIGHT,[16,24,66,.50],[10,16,46,.53],.42],[1.24,[60,64,112,.36],[44,58,104,.38],.34],[LOOP,[255,176,120,.20],[122,146,196,.22],.20]];
 function sky(d){let i=1;while(i<SKY.length-1&&SKY[i][0]<d)i++;const a=SKY[i-1],b=SKY[i],f=ramp(d,a[0],b[0]),m=(p,q)=>p.map((v,k)=>mix(v,q[k],f));return {top:m(a[1],b[1]),low:m(a[2],b[2]),edge:mix(a[3],b[3],f)}}
 const dark=d=>d>1.12?1-ramp(d,1.12,1.27):ramp(d,.72,1);
 // ---------- Orte: Lampen [x,y,Radius,Stärke,Farbe], Laub, das sich regt ----------
 const WARM="255,186,98",GOLD="255,206,122",MINT="130,240,190",FIRE="255,138,58",VIOLET="190,140,255";
 const PLACES={
  shop:{in:.62,lamps:[[134,86,150,1,WARM],[1442,140,150,.9,GOLD],[1412,368,165,1,GOLD],[766,252,135,1,FIRE],[758,158,215,1,MINT],[768,985,190,.8,WARM]]},
  annex:{in:.55,lamps:[[613,140,150,1,WARM],[925,140,150,1,WARM],[100,252,140,.9,GOLD],[1445,252,140,.9,GOLD],[122,905,140,.9,GOLD]]},
  garden:{in:.8,lamps:[[546,142,140,1,WARM],[984,142,140,1,WARM],[76,252,120,.8,GOLD],[1462,252,120,.8,GOLD],[74,880,150,1,GOLD],[1460,880,150,1,GOLD]]},
  yard:{in:1,lamps:[[636,190,185,1,WARM],[914,190,185,1,WARM],[420,175,215,.85,GOLD],[1130,175,215,.85,GOLD],[170,186,80,.6,GOLD],[1377,186,80,.6,GOLD]],leaves:[[1452,104,96,100,0],[1310,40,90,52,2],[78,62,86,70,4],[1462,876,92,92,1],[62,896,78,96,3]]},
  village:{in:1,lamps:[[72,102,170,1,WARM],[1472,92,170,1,WARM],[640,92,105,.9,GOLD],[816,92,105,.9,GOLD],[557,255,130,1,GOLD],[903,255,130,1,GOLD]],leaves:[[178,24,86,34,0],[1400,200,70,56,2],[56,880,78,88,3],[1470,880,84,92,1],[1370,44,62,44,5]]},
  clearing:{in:.9,lamps:[],leaves:[[92,892,100,88,0],[1440,896,96,88,2]]},
  mist:{in:.6,lamps:[],leaves:[[60,520,62,80,1],[1470,640,70,70,4]]},
  ruins:{in:.9,lamps:[],leaves:[]}
 };
 const where=w=>w.inForest?w.forestArea||"clearing":w.inGarden?"garden":w.inVillage?"village":w.inAnnex?"annex":w.inCourtyard?"yard":"shop";
 const lampsAt=(area,shop)=>area==="clearing"&&Forest.shown(shop)>0?[[318,280,210,1,WARM]]:PLACES[area].lamps;
 const open=area=>area==="yard"||area==="village"||area==="clearing"||area==="ruins";
 // ---------- Vorgemalte Teile ----------
 const glows=new Map();
 function glow(c,x,y,r,rgb,a){if(a<=.004)return;let g=glows.get(rgb);if(!g){g=sheet(128,128);const d=g.getContext("2d");if(!d)return;const f=d.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,"rgba("+rgb+",1)");f.addColorStop(.3,"rgba("+rgb+",.55)");f.addColorStop(.62,"rgba("+rgb+",.17)");f.addColorStop(1,"rgba("+rgb+",0)");d.fillStyle=f;d.fillRect(0,0,128,128);glows.set(rgb,g)}c.globalAlpha=Math.min(1,a);c.drawImage(g,x-r,y-r,r*2,r*2);c.globalAlpha=1}
 // Ein Nebelballen aus vielen weichen Flecken, unten dichter.
 const banks={};
 function bank(c,x,y,w,h,a,rgb="206,216,232"){if(a<=.004)return;let g=banks[rgb];if(!g){g=sheet(320,120);const d=g.getContext("2d");if(!d)return;for(let i=0;i<15;i++){const px=54+(i*71)%212,py=62+Math.sin(i*2.7)*20,r=26+(i*13)%26,f=d.createRadialGradient(px,py,0,px,py,r);f.addColorStop(0,"rgba("+rgb+",.34)");f.addColorStop(1,"rgba("+rgb+",0)");d.fillStyle=f;d.fillRect(px-r,py-r,r*2,r*2)}banks[rgb]=g}c.globalAlpha=Math.min(1,a);c.drawImage(g,x-w/2,y-h/2,w,h);c.globalAlpha=1}
 const LEAF=["#b9893c","#8a9a48","#c46f35","#6f8a46"],leafs=[];
 function leaf(i){if(!leafs[i]){const n=sheet(20,12),d=n.getContext("2d");d.fillStyle=LEAF[i];d.beginPath();d.moveTo(1,6);d.quadraticCurveTo(9,-2,19,6);d.quadraticCurveTo(9,14,1,6);d.fill();d.strokeStyle="#0004";d.lineWidth=1;d.beginPath();d.moveTo(1,6);d.lineTo(18,6);d.stroke();leafs[i]=n}return leafs[i]}
 // Eine Kerze ist nie ganz ruhig: zwei langsame Wellen, ein Zittern und selten ein Zucken.
 const flicker=(t,i)=>{const gust=Math.sin(t/2300+i*5.1);return .8+.1*Math.sin(t/310+i*7)+.07*Math.sin(t/127+i*3.3)+(gust>.93?-.28*Math.abs(Math.sin(t/61)):0)};
 // Wind: meist fast still, dann eine Böe.
 const wind=t=>{const a=Math.sin(t/5300)+Math.sin(t/3100+1.7)*.7;return .22+.78*Math.pow(hold(a/1.7),2)};
 // ---------- Das Licht des Ortes, einmal gemalt ----------
 let layer=null,layerKey="";
 function shaft(d,x0,x1,x2,x3,y1,rgb,a){const g=d.createLinearGradient(0,0,0,y1);g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");for(const [s,k] of [[0,.45],[.16,.55]]){const w=x1-x0,v=x3-x2;d.fillStyle=g;d.globalAlpha=k;d.beginPath();d.moveTo(x0+w*s,0);d.lineTo(x1-w*s,0);d.lineTo(x3-v*s,y1);d.lineTo(x2+v*s,y1);d.closePath();d.fill()}d.globalAlpha=1}
 // Das Dachfenster: sein Lichtfleck wandert über den Boden, von links am Morgen nach rechts am Abend.
 function pane(sunny,night){const f=night?.28:ramp(sunny,0,.92);return {x:mix(300,1210,f),y:742,w:118,h:62,lean:mix(-58,58,f),from:mix(470,1060,f)}}
 function skylight(d,day,wet){
  const night=day>1,a=night?.15*ramp(day,1,1.1)*(1-ramp(day,1.14,1.28)):(1-ramp(day,.84,1))*(day<.08?.5+day*6:1)*(1-wet*.72),late=ramp(day,.5,.82),rgb=night?"150,184,246":wet>.3?"196,212,226":"255,"+Math.round(mix(mix(206,234,ramp(day,0,.3)),158,late))+","+Math.round(mix(mix(128,182,ramp(day,0,.3)),78,late));if(a<.01)return;
  const p=pane(day,night),cell=(u0,v0,u1,v1)=>{const at=(u,v)=>[p.x+(u-.5)*p.w*2+(v-.5)*p.lean*2,p.y+(v-.5)*p.h*2];d.beginPath();d.moveTo(...at(u0,v0));d.lineTo(...at(u1,v0));d.lineTo(...at(u1,v1));d.lineTo(...at(u0,v1));d.closePath();d.fill()};
  for(const [g,k] of [[.05,.05],[.02,.07],[0,.30]]){d.fillStyle="rgba("+rgb+","+(a*k).toFixed(3)+")";for(const u of [0,.36,.72])for(const v of [0,.54])cell(u-g,v-g,u+.28+g,v+.46+g)}
  const s=d.createLinearGradient(0,0,0,p.y+p.h);s.addColorStop(0,"rgba("+rgb+",0)");s.addColorStop(.5,"rgba("+rgb+","+(a*.055).toFixed(3)+")");s.addColorStop(1,"rgba("+rgb+","+(a*.10).toFixed(3)+")");d.fillStyle=s;d.beginPath();d.moveTo(p.from-62,0);d.lineTo(p.from+62,0);d.lineTo(p.x+p.w+p.lean,p.y+p.h);d.lineTo(p.x-p.w+p.lean,p.y+p.h);d.closePath();d.fill();
 }
 const rgba=(v,k)=>"rgba("+v[0].toFixed(0)+","+v[1].toFixed(0)+","+v[2].toFixed(0)+","+(v[3]*k).toFixed(3)+")";
 function paint(area,shop,day,wet,fest){
  if(!layer){layer=sheet(W,H)}const d=layer.getContext("2d");if(!d)return;const p=PLACES[area],s=sky(day),n=dark(day),k=p.in*(fest?.45:1);
  d.globalAlpha=1;d.globalCompositeOperation="source-over";d.clearRect(0,0,W,H);
  const g=d.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(s.top,k*(1-wet*(1-n)*.6)));g.addColorStop(1,rgba(s.low,k*(1-wet*(1-n)*.6)));d.fillStyle=g;d.fillRect(0,0,W,H);
  if(wet&&(open(area)||area==="mist")){d.fillStyle="rgba(34,50,78,"+(wet*.27).toFixed(3)+")";d.fillRect(0,0,W,H)}
  else if(wet){d.fillStyle="rgba(40,54,84,"+(wet*.10).toFixed(3)+")";d.fillRect(0,0,W,H)}
  const e=d.createRadialGradient(768,600,230,768,600,960);e.addColorStop(0,"rgba(8,14,24,0)");e.addColorStop(1,"rgba(8,14,24,"+(s.edge*(area==="shop"?.8:1)).toFixed(3)+")");d.fillStyle=e;d.fillRect(0,0,W,H);
  // Wo eine Lampe brennt, bleibt es hell.
  const lamps=lampsAt(area,shop);
  if(n>.02){d.globalCompositeOperation="destination-out";for(const [x,y,r,a] of lamps)glow(d,x,y,r*1.25,"0,0,0",n*a*.95);d.globalCompositeOperation="source-over"}
  for(const [x,y,r,a,rgb] of lamps)glow(d,x,y,r*(1+n*.2),rgb,a*(.10+n*.20)*(rgb===MINT?.8:1));
  if(area==="shop"){if(shop.devices?.refine)glow(d,152,445,165,VIOLET,.17);skylight(d,day,wet)}
  else if(open(area)||area==="garden"){
   const am=(1-ramp(day,.16,.36))*(1-wet)*(day>1?0:1),pm=ramp(day,.56,.76)*(1-ramp(day,.84,.97))*(1-wet);
   if(am)for(const [a,b] of [[-40,150],[230,330],[420,600]])shaft(d,a,b,a+430,b+560,900,"255,226,164",.20*am*(.5+ramp(day,0,.06)*.5));
   if(pm)for(const [a,b] of [[1390,1580],[1200,1310],[930,1110]])shaft(d,a,b,a-620,b-470,900,"255,172,86",.24*pm);
  }
 }
 function light(c,t,shop,area){
  const day=daytime(shop,t),wet=Ambience.wet(shop,t),fest=area==="village"&&typeof Lights!=="undefined"&&Lights.open();
  const key=area+"|"+Math.round(day*130)+"|"+Math.round(wet*14)+"|"+fest+"|"+!!shop.devices?.refine+"|"+(area==="clearing"?Forest.shown(shop):0);
  if(key!==layerKey){layerKey=key;paint(area,shop,day,wet,fest)}
  c.globalAlpha=1;if(layer)c.drawImage(layer,0,0);return {day,wet,n:dark(day)};
 }
 // ---------- Laub: ein weich gerandetes Stück des gemalten Bildes, das sich leise verschiebt ----------
 const tufts=new Map();
 function tuft(img,area,i,[x,y,rx,ry]){const k=img.src+i;if(tufts.has(k))return tufts.get(k);if(tufts.size>24)tufts.clear();const n=sheet(rx*2,ry*2),d=n.getContext("2d");if(!d)return null;const f=img.naturalWidth/W;d.drawImage(img,(x-rx)*f,(y-ry)*f,rx*2*f,ry*2*f,0,0,rx*2,ry*2);d.globalCompositeOperation="destination-in";d.save();d.translate(rx,ry);d.scale(rx,ry);const g=d.createRadialGradient(0,0,.5,0,0,1);g.addColorStop(0,"#000");g.addColorStop(1,"#0000");d.fillStyle=g;d.fillRect(-1,-1,2,2);d.restore();tufts.set(k,n);return n}
 function foliage(c,t,img,area){if(still()||!img?.complete||!img.naturalWidth)return;const list=PLACES[area]?.leaves||[];c.imageSmoothingEnabled=true;c.globalAlpha=1;list.forEach((l,i)=>{const n=tuft(img,area,i,l);if(!n)return;const g=wind(t-l[0]*1.1),dx=Math.sin(t/(620-g*160)+l[4])*(1+g*3.4)+g*2,dy=Math.sin(t/910+l[4]*2)*(.6+g);c.drawImage(n,l[0]-l[2]+dx,l[1]-l[3]+dy)})}
 // ---------- Was in der Luft ist ----------
 function dust(c,t,day,wet,area){
  const p=area==="shop"&&day<1?pane(day,false):null,beam=p?(1-ramp(day,.84,1))*(1-wet):0;
  for(let i=0;i<22;i++){
   const f=(t/37000+i*.173)%1;let x,y,a=.05+Math.sin(f*Math.PI)*.13;
   if(beam>.1&&i<14){const v=1-f;x=mix(p.from,p.x,v)+Math.sin(i*4.7)*(50+v*62)+Math.sin(t/2400+i)*14;y=90+v*700-Math.sin(t/3100+i)*16;a=(.14+.34*Math.sin(f*Math.PI))*beam*(.65+.35*Math.sin(t/700+i*2))}
   else{x=120+(i*179)%1280+Math.sin(t/4200+i)*22;y=150+(i*67)%700-f*48}
   c.globalAlpha=a;c.fillStyle=i%4?"#ffeac4":"#d6f0c0";const r=i%3?2:3;c.fillRect(x,y,r,r)}c.globalAlpha=1;
 }
 function fogAt(c,t,a,rgb){if(a<.01)return;const w=still()?0:t;for(let i=0;i<4;i++){const x=((w/(64+i*15)+i*560)%2240)-340;bank(c,x,560+i*120+Math.sin(w/5200+i)*14,720,210,a*(i%2?.8:1),rgb)}}
 function leaves(c,t,n,many){if(still())return;const g=wind(t);for(let i=0;i<9;i++){const need=i<many?0:.42+(i%4)*.1,a=ramp(g,need-.08,need+.1);if(need&&!a)continue;const f=(t/(9800+i*1300)+i*.137)%1,x=-60+((i*467)%1500)+f*420+Math.sin(t/1100+i)*30*(1+g),y=-20+f*1040;c.save();c.translate(x,y);c.rotate(Math.sin(t/740+i*2)*1.1+i);c.scale(1,.35+.65*Math.abs(Math.sin(t/520+i)));c.globalAlpha=(need?a:1)*Math.sin(f*Math.PI)*(1-n*.45);c.drawImage(leaf(i%4),-9,-6,18,11);c.restore()}}
 const BUSH={yard:[[210,420],[1420,540],[110,800],[1400,880],[330,960],[1150,960]],village:[[110,820],[330,930],[1250,920],[1430,800],[1440,330],[230,450]]};
 function glimmer(c,t,a,spots){if(a<.03||still())return;for(let i=0;i<14;i++){const [bx,by]=spots[i%spots.length],x=bx+Math.sin(t/(2300+i*90)+i*2.1)*78,y=by+Math.cos(t/(1900+i*70)+i*1.3)*46,b=Math.max(0,Math.sin(t/820+i*1.9))*a;if(b<.05)continue;glow(c,x,y,13,"226,246,130",b*.75);c.globalAlpha=b;c.fillStyle="#fbffce";c.fillRect(x-1.5,y-1.5,3,3)}c.globalAlpha=1}
 // Rauch aus den Kaminen: steigt, und der Wind drückt ihn über das Dach.
 function smoke(c,t,n){if(still())return;const g=wind(t);for(const [x0,y0,o] of [[376,10,0],[1278,8,.4]])for(let i=0;i<7;i++){const f=(t/7600+i/7+o)%1,x=x0+f*(120+g*80)+Math.sin(f*6+i*2)*9,y=y0-16*f+Math.sin(f*3)*(16+g*16);bank(c,x,y,44+f*110,30+f*52,Math.sin(Math.min(1,f*1.25)*Math.PI)*(.62-n*.2),"214,210,214")}}
 // ---------- Vögel: suchen Körner, fliegen auf, wenn jemand kommt ----------
 const PERCH={yard:{n:2,spots:[[455,520],[600,800],[1010,470],[330,680],[1120,640]],coat:["#6b4f38","#c98a5a","#3b2b20"]},village:{n:3,spots:[[600,560],[690,600],[930,520],[420,560],[1240,620]],coat:["#7d8594","#a8adb8","#4a5160"]}};
 let birds=[],birdArea="";
 function bird(c,b,coat,t){
  const up=b.fly,beat=Math.sin(t/46),hop=up?0:b.hop>0?Math.abs(Math.sin(b.hop*Math.PI))*7:0,peck=!up&&b.peck>0?Math.abs(Math.sin(b.peck*9)):0,y=b.y-b.z-hop;
  if(b.z<200){c.fillStyle="rgba(0,0,0,"+(.28*(1-b.z/200)).toFixed(3)+")";c.beginPath();c.ellipse(b.x,b.y+1,10,3.4,0,0,TAU);c.fill()}
  c.save();c.translate(b.x,y);c.scale(b.face*1.25,1.25);c.fillStyle=coat[2];c.beginPath();c.moveTo(-7,-9);c.lineTo(-17,-10+(up?2:0));c.lineTo(-7,-5);c.fill();
  c.fillStyle=coat[0];c.beginPath();c.ellipse(0,-8,9,5.6,-.18,0,TAU);c.fill();c.fillStyle=coat[1];c.beginPath();c.ellipse(3,-6.3,5.4,3.8,-.1,0,TAU);c.fill();
  const hx=8+peck*2.5,hy=-13+peck*9;c.fillStyle=coat[0];c.beginPath();c.arc(hx,hy,4.3,0,TAU);c.fill();c.fillStyle="#e0a84e";c.beginPath();c.moveTo(hx+3.6,hy-1.6);c.lineTo(hx+8.2,hy+.4+peck);c.lineTo(hx+3.4,hy+1.7);c.fill();c.fillStyle="#120d0a";c.fillRect(hx+.8,hy-1.8,1.8,1.8);
  if(up){c.fillStyle=coat[2];c.beginPath();c.moveTo(-5,-10);c.quadraticCurveTo(-4,-12-beat*17,-13,-11-beat*21);c.quadraticCurveTo(2,-9-beat*9,5,-10);c.fill()}
  else{c.fillStyle=coat[2];c.beginPath();c.ellipse(-2,-8.6,6.3,3,.1,0,TAU);c.fill();c.fillRect(-1,-3,1.3,3.6);c.fillRect(2.4,-3,1.3,3.6)}c.restore();
 }
 // Liefert Standobjekte, damit Vögel richtig vor oder hinter den Figuren stehen.
 function creatures(world,t,area,walkers){
  const p=PERCH[area];if(!p||still())return [];const shop=world.getShop(),calm=Ambience.wet(shop,t)<.25&&sun>.03&&sun<.86;
  if(birdArea!==area){birdArea=area;birds=Array.from({length:p.n},(_,i)=>({wait:i*1.1+(calm?0:9),on:false,x:0,y:0,z:0,face:1,hop:0,peck:0,next:1,i}));if(calm)for(const b of birds){const s=p.spots[b.i];Object.assign(b,{on:true,x:s[0],y:s[1],stay:22+b.i*9})}}
  for(const b of birds){
   if(!b.on){b.wait-=step;if(b.wait<=0&&calm){const free=p.spots.filter(s=>walkers.every(w=>Math.hypot(w.x-s[0],w.y-s[1])>260)&&birds.every(o=>o===b||!o.on||Math.hypot(o.x-s[0],o.y-s[1])>50));const s=free[Math.floor(t/1000+b.i*3)%free.length];if(s){const side=s[0]<768?-1:1;Object.assign(b,{on:true,fly:"in",x:s[0]+side*300,y:s[1],z:330,face:-side,tx:s[0],stay:16+(t/977+b.i*7)%22})}else b.wait=3}continue}
   if(b.fly==="in"){const d=b.tx-b.x,v=Math.min(1,step*1.9);b.x+=d*v;b.z+=(0-b.z)*v;if(b.z<5){b.fly=null;b.z=0;b.next=.6}continue}
   if(b.fly==="out"){b.v+=step*240;b.z+=b.v*step;b.x+=b.face*(150+b.v*.5)*step;if(b.y-b.z<-60||b.x<-60||b.x>W+60){b.on=false;b.fly=null;b.wait=9+(t/613+b.i*5)%14}continue}
   b.stay-=step;const near=walkers.find(w=>Math.hypot(w.x-b.x,(w.y-b.y)*1.25)<(w===world.player?150:92));
   if(near||b.stay<0||!calm){b.fly="out";b.v=120;b.face=near?(near.x<b.x?1:-1):b.x<768?-1:1;continue}
   if(b.hop>0){b.hop=Math.max(0,b.hop-step*3.4);b.x+=b.face*34*step}if(b.peck>0)b.peck=Math.max(0,b.peck-step*.8);
   b.next-=step;if(b.next<=0){const r=(Math.sin(t*.013+b.i*9)+1)/2;if(r<.45)b.peck=1;else{b.hop=1;if(r>.8)b.face*=-1}b.next=.5+r*2.1}
  }
  return birds.filter(b=>b.on).map(b=>({y:b.fly?b.y+60:b.y,prop:(c,tt)=>bird(c,b,p.coat,tt)}));
 }
 // Zwei Falter über den Blumen, abends Motten an den Laternen.
 function wings(c,t,n,wet,area){
  if(still()||wet>.3)return;const day=1-ramp(n,0,.2);
  if(day>.05)for(const [i,x0,y0,col] of area==="yard"?[[0,1420,470,"#f2d27a"],[1,180,600,"#dfe9f5"]]:[[0,230,900,"#f2d27a"],[1,1330,880,"#e9b6d2"]]){const x=x0+Math.sin(t/2900+i)*70+Math.sin(t/830+i)*20,y=y0+Math.sin(t/2100+i*2)*40+Math.sin(t/410)*8,w=Math.abs(Math.sin(t/88+i))*6+1;c.globalAlpha=day*.9;c.fillStyle=col;c.beginPath();c.ellipse(x-w/2,y,w*.62,5,.5,0,TAU);c.ellipse(x+w/2,y,w*.62,5,-.5,0,TAU);c.fill();c.fillStyle="#2b2118";c.fillRect(x-.8,y-4,1.6,8)}
  if(n>.3)for(const [x0,y0] of PLACES[area].lamps.slice(0,2))for(let i=0;i<3;i++){const a=t/(260+i*70)+i*2.1,x=x0+Math.cos(a)*(18+i*9)+Math.sin(t/97+i)*4,y=y0+Math.sin(a*1.3)*(14+i*6);c.globalAlpha=(n-.3)*1.1;c.fillStyle="#f6e5bd";c.fillRect(x,y,2.4,2.4)}c.globalAlpha=1;
 }
 // ---------- Der Waldrand: selten steht dort etwas. Es kommt nie näher und verschwindet, wenn man hingeht. ----------
 const EDGE={clearing:[[548,212,96],[1048,206,92],[418,232,98]],mist:[[486,300,112],[1064,292,108]],yard:[[1462,820,0]]};
 let omen=null,omenWait=48,omenArea="";
 const quiet=(world,shop)=>!Night.active(shop)&&!Night.dark(shop)&&!Mission.active(shop)&&!drawer&&!(typeof Talk!=="undefined"&&Talk.current);
 function summon(area,t){const list=EDGE[area];if(!list)return false;const k=Math.floor(t/1000)%list.length;omen={p:list[k],age:0,gone:0,area};return true}
 function omens(c,t,world,shop,area){
  if(still()||!EDGE[area])return 0;if(omenArea!==area){omenArea=area;omen=null;omenWait=Math.max(omenWait,26)}
  if(!omen){if(quiet(world,shop)&&(area!=="yard"||sun>.9))omenWait-=step;if(omenWait<=0){omenWait=150+(t/331)%130;summon(area,t)}return ramp(omenWait,3,0)*(quiet(world,shop)?1:0)}
  const o=omen,[x,y,h]=o.p,near=Math.hypot(world.player.x-x,(world.player.y-y)*1.2)<330;o.age+=step;if((near||o.age>8.5)&&!o.gone)o.gone=.001;if(o.gone)o.gone+=step*(near?1.7:.6);if(o.gone>=1){omen=null;return 0}
  const a=ramp(o.age,.6,3)*(1-o.gone),seen=!!shop.story?.done?.includes("lantern");
  if(h&&seen){c.imageSmoothingEnabled=true;Puzzles.place(c,"stiller-kunde",x+Math.sin(t/2600)*1.5,y-o.gone*5,h,Math.sin(t/3300)*.012,a*.78)}
  // Augen, die erst offen sind, dann blinzeln, dann dich ansehen.
  const lid=Math.sin(t/1900)>.96||h&&seen&&o.age<3.4?0:1,look=hold((world.player.x-x)/260,-1,1)*1.4,ey=h?y-h*.8:y;if(lid&&a>.05){c.globalAlpha=a*.95;for(const s of [-5.5,5.5]){glow(c,x+s,ey,11,"236,226,170",a*.35);c.globalAlpha=a*.95;c.fillStyle="#f4edc9";c.beginPath();c.ellipse(x+s,ey,3.1,2.2,0,0,TAU);c.fill();c.fillStyle="#15120c";c.fillRect(x+s+look-.7,ey-1.5,1.5,3)}c.globalAlpha=1}
  return 1;
 }
 // ---------- Ein Aufruf je Ort ----------
 function atmosphere(c,t,world,shop){
  const area=where(world),live=still()?0:t,out=area==="yard"||area==="village";c.save();c.imageSmoothingEnabled=true;
  if(out)foliage(c,live,area==="yard"?world.yardArt||world.courtyardArt:world.villageArt,area);
  const {day,wet,n}=light(c,t,shop,area),lamps=lampsAt(area,shop),boost=area==="shop"&&shop.devices?.brew?.end>Date.now()?1.5:1;
  // Das Flackern liegt über dem gemalten Licht: nur der veränderliche Teil.
  lamps.forEach(([x,y,r,a,rgb],i)=>{const f=still()?.8:rgb===MINT?.8+.18*Math.sin(live/760+i):flicker(live,i);glow(c,x,y+(rgb===FIRE?6:0),r*(.5+f*.16),rgb,a*(.07+n*.17)*f*(rgb===MINT||rgb===FIRE?boost*1.25:1))});
  if(out){
   if(area==="village")smoke(c,live,n);
   const early=(day>1.2?ramp(day,1.2,1.28):1-ramp(day,.05,.24))*(1-wet*.5),after=Ambience.damp()*(1-wet);
   if(!(typeof Find!=="undefined"&&Find.rain()&&area==="yard"))fogAt(c,t,early*.30+after*.22+n*.07);
   leaves(c,t,n,wet>.3?0:2);glimmer(c,t,n*(1-wet),BUSH[area]);wings(c,t,n,wet,area);if(area==="yard")omens(c,t,world,shop,area);
  }else if(area==="garden"){glimmer(c,t,n*.7,[[120,420],[1410,420],[768,620]]);dust(c,live,day,wet,area)}
  else dust(c,live,day,wet,area);
  c.restore();
 }
 // Im Wald liegt das Licht unter Figuren und Rätseln, damit beides lesbar bleibt.
 function forest(c,t,world,shop){
  const area=where(world);if(!PLACES[area]){daytime(shop,t);return}c.save();c.imageSmoothingEnabled=true;foliage(c,t,world.forestArt,area);
  const {n}=light(c,t,shop,area);for(const [i,[x,y,r,a,rgb]] of lampsAt(area,shop).entries())glow(c,x,y,r*.62,rgb,a*(.08+n*.18)*(still()?.8:flicker(t,i)));
  hush=omens(c,t,world,shop,area);c.restore();
 }
 let hush=0;
 // ---------- Figuren ----------
 // Figuren werden einmal fein verkleinert; das ist ruhiger und billiger, als das große Bild je Bild neu zu rastern.
 const cut=new Map();
 function figure(img,h){let m=cut.get(img);if(m&&m.h===h)return m;const w=h*img.naturalWidth/img.naturalHeight,z=1.5,n=sheet(w*z,h*z),d=n.getContext("2d");if(!d)return null;d.imageSmoothingEnabled=true;d.imageSmoothingQuality="high";d.drawImage(img,0,0,n.width,n.height);
  const s=sheet(w*.5,h*.5),e=s.getContext("2d");e.imageSmoothingEnabled=true;e.drawImage(img,0,0,s.width,s.height);e.globalCompositeOperation="source-in";e.fillStyle="#0b1020";e.fillRect(0,0,s.width,s.height);m={h,w,img:n,shade:s};cut.set(img,m);return m}
 const poses=new Map();
 // Drehen wie ein Blatt Papier, Wippen beim Gehen, Atmen im Stehen; wer wartet, sieht zu dir her.
 function pose(p,hero,player,t){
  const id=hero?"du":p.uid??p.staffName??p.name??"?",calm=still();let q=poses.get(id);if(!q){if(poses.size>60)poses.clear();q={turn:p.dir==="west"?-1:1,t,walk:0};poses.set(id,q)}
  const dt=hold((t-q.t)/1000,0,.1);q.t=t;let side=q.side||1;if(p.dir==="west")side=-1;else if(p.dir==="east")side=1;
  if(!hero&&!p.moving&&!p.work&&player&&p!==player){const dx=player.x-p.x;if(Math.hypot(dx,player.y-p.y)<250&&Math.abs(dx)>22)side=dx<0?-1:1}
  q.side=side;if(calm)return {turn:side,lift:0,tilt:0,breath:0,walk:0};
  q.turn+=hold(side-q.turn,-dt*9,dt*9);q.walk+=hold((p.moving?1:0)-q.walk,-dt*7,dt*7);
  const ph=(typeof id==="string"?id.length*1.7:id)%6.28,w=t/(hero?104:118)+ph;
  return {turn:Math.abs(q.turn)<.24?(q.turn<0?-.24:.24):q.turn,lift:Math.abs(Math.sin(w))*3.2*q.walk,tilt:Math.sin(w)*.034*q.walk+Math.sin(t/2700+ph)*.007*(1-q.walk),breath:(1-q.walk)*(.5+.5*Math.sin(t/880+ph))*1.5,walk:q.walk};
 }
 // Draußen wandert der Schatten mit der Sonne; nachts und bei Regen bleibt nur der weiche Fleck.
 function shadow(c,f,p,world){
  const area=world&&typeof world==="object"?where(world):"shop";if(sun===null||!(area==="yard"||area==="village"||area==="clearing"))return;const shop=world.getShop(),a=(sun>1?0:.30*(1-ramp(sun,.84,.96))*ramp(sun,-.01,.04))*(1-Ambience.wet(shop));if(a<.02)return;
  const low=Math.abs(sun-.42)/.42;c.save();c.globalAlpha=a;c.imageSmoothingEnabled=true;c.translate(p.x,p.y-4);c.transform(1,0,mix(1.05,-1.25,hold(sun/.86)),-(.2+low*.12),0,0);c.drawImage(f.shade,-f.w/2,-f.h,f.w,f.h);c.restore();
 }
 function sprite(c,img,p,hero,t,world){
  const h=hero||p.clerk?112:101,f=figure(img,h);if(!f)return;const q=pose(p,hero,world.player,t),w=f.w;
  shadow(c,f,p,world);const k=1-q.lift*.035;c.fillStyle="#0006";c.beginPath();c.ellipse(p.x,p.y-2,25*k,9*k,0,0,TAU);c.fill();
  c.save();c.imageSmoothingEnabled=true;c.translate(p.x,p.y-q.lift);c.rotate(q.tilt);if(!hero)c.scale(q.turn,1);
  const top=h+q.breath,iw=f.img.width,ih=f.img.height;
  // Die Füße setzen einzeln auf.
  if(hero&&q.walk>.1){const y=Math.round(ih*.83),dh=h*y/ih,foot=h-dh,s=Math.sin(t/80)*3*q.walk,half=Math.floor(iw/2);c.drawImage(f.img,0,y,half,ih-y,-w/2+s,-foot-s/2,w*half/iw,foot+s/2);c.drawImage(f.img,half,y,iw-half,ih-y,-w/2+w*half/iw-s,-foot+s/2,w*(iw-half)/iw,foot-s/2);c.drawImage(f.img,0,0,iw,y+1,-w/2,-h,w,dh+.8)}
  else c.drawImage(f.img,-w/2,-top,w,top);c.restore();
 }
 if(typeof Extend!=="undefined")Extend.test("Etwas am Waldrand zeigen",()=>{closeDrawer();const a=where(world);if(!summon(a,performance.now()))toast("Dafür musst du auf der Lichtung, im Nebelweg oder im Hof sein.")});
 return {atmosphere,forest,sprite,creatures,bank,glow,wind,still,get sun(){return sun},get hush(){return hush}};
})();
