"use strict";
// Lebendige Waldkulisse: rein visuell, ohne Einfluss auf Spielregeln.
const Ambience=(()=>{
 const rainy=shop=>(shop.day||1)%5===3;
 // Wie nass es gerade ist (0..1). Regen setzt langsam ein, schwankt und hört langsam auf.
 let wetNow=null,wetAt=0,soaked=0;
 function wet(shop,t){
  if(t===undefined)return wetNow??(rainy(shop)?.8:0);const goal=rainy(shop)?.72+.28*Math.sin(t/21000):0,dt=Math.max(0,Math.min(.4,(t-wetAt)/1000));wetAt=t;
  if(wetNow===null){wetNow=goal;soaked=goal?1:0}wetNow+=Math.max(-dt*.14,Math.min(dt*.14,goal-wetNow));if(wetNow<.01&&!goal)wetNow=0;
  soaked=wetNow>.3?1:Math.max(0,soaked-dt/70);return wetNow;
 }
 // Nach dem Regen dampft der Boden noch eine gute Minute.
 const damp=()=>soaked;
 const waters={clearing:[[768,235,62,20],[880,300,48,16]],ruins:[[370,335,85,22],[768,215,90,18],[1185,335,85,22]],grotto:[[768,215,150,26],[1300,440,70,24],[230,560,40,60],[1260,830,90,30]],mist:[],mirror:[]};
 function ground(c,t,shop,area){
  c.save();c.lineWidth=2;
  for(const [x,y,w,h] of waters[area]||[])for(let i=0;i<6;i++){const p=(t/1900+i/6)%1;c.strokeStyle="rgba(205,250,255,"+(.55*Math.sin(p*Math.PI))+")";c.beginPath();c.ellipse(x+Math.sin(i*2.3)*w*.45,y+Math.cos(i*1.7)*h*.5,4+p*22,2+p*7,0,0,Math.PI*2);c.stroke()}
  c.restore();
 }
 function air(c,t,shop,area){
  c.save();
  // Kurz bevor am Waldrand etwas steht, gehen die Glühwürmchen aus.
  const sun=Mood.sun??.5,eve=Math.max(0,Math.min(1,(sun-.55)/.4)),hush=1-Mood.hush;
  if(area==="clearing"||area==="mist"){for(let i=0;i<22;i++){const x=90+(i*263)%1360+Math.sin(t/1700+i)*46,y=180+(i*149)%760+Math.cos(t/1300+i*1.6)*34,a=Math.max(0,Math.sin(t/700+i*2.1))*hush;if(a<.06)continue;Mood.glow(c,x,y,15,"255,233,150",a*(.2+.45*eve));c.fillStyle="rgba(255,240,180,"+(a*(.4+.55*eve))+")";c.fillRect(x-1.7,y-1.7,3.4,3.4)}}
  if(area==="mist")for(let i=0;i<6;i++)Mood.bank(c,((t/(38+i*7)+i*340)%2200)-330,330+i*120+Math.sin(t/4300+i)*16,680,230,.62);
  if(area==="ruins"){for(let i=0;i<18;i++){const y=((t/(26+i%5*6)+i*97)%1080)-30,x=(i*331)%1500+Math.sin(t/600+i)*40;c.fillStyle=i%2?"#b98a3ecc":"#7d9a4ccc";c.beginPath();c.ellipse(x,y,7,3.5,t/500+i,0,Math.PI*2);c.fill()}}
  if(area==="grotto"){c.fillStyle="#c9f2ffcc";for(let i=0;i<9;i++){const p=(t/1500+i*.37)%1;c.beginPath();c.ellipse(140+(i*173)%1260,40+p*p*520,2,6,0,0,Math.PI*2);c.fill()}}
  if(area==="mirror"){for(let i=0;i<30;i++){const x=(i*211)%1500+Math.sin(t/2600+i)*30,y=1000-((t/(70+i%7*9)+i*83)%1020);c.fillStyle="rgba(200,215,255,"+(.25+.3*Math.abs(Math.sin(i+t/900)))+")";c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill()}}
  else if(area==="frost")snow(c,t);
  else if(area!=="grotto")rain(c,t);
  c.restore();
 }
 function snow(c,t){c.fillStyle="#eef8fd";for(let i=0;i<90;i++){const k=1+i%3,y=((t/(34-k*8)+i*131)%1100)-40,x=(i*211)%1560+Math.sin(t/1400+i)*26;c.globalAlpha=.25+k*.17;c.beginPath();c.arc(x,y,k*1.15,0,Math.PI*2);c.fill()}c.globalAlpha=1}
 // Regen für alle Orte unter freiem Himmel: Streifen in drei Tiefen, Aufschlag und Ringe am Boden.
 // Der graue Himmel dazu steckt schon im Licht des Ortes.
 function rain(c,t,glass=false){
  const k=wetNow||0;if(k<.03||Mood.still())return;const lean=.10+Mood.wind(t)*.10;
  c.save();c.lineCap="round";
  for(const [n,len,w,a,v] of [[90,20,1.5,.30,.75],[80,32,2.2,.48,1],[38,48,3,.62,1.3]]){c.strokeStyle="rgba(206,228,255,"+(glass?a*.35:a)*Math.min(1,.35+k)+")";c.lineWidth=w;c.beginPath();for(let i=0;i<n*k;i++){const y=((t*v+i*(173+n))%1140)-70,x=(i*(269+n))%1700-y*lean;c.moveTo(x,y);c.lineTo(x-len*(lean+.03),y+len)}c.stroke()}
  if(!glass){c.lineWidth=1.6;for(let i=0;i<46*k;i++){const p=((t/620)+i*.37)%1,k2=Math.floor(t/620+i*.37),x=(i*331+k2*197)%1500+18,y=330+((i*149+k2*83)%670);c.strokeStyle="rgba(214,234,255,"+(.65*(1-p))+")";c.beginPath();c.ellipse(x,y,3+p*15,1.5+p*6,0,0,Math.PI*2);c.stroke()}}
  c.restore();
 }
 return {rain,ground,air,rainy,wet,damp};
})();
