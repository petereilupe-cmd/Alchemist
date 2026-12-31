"use strict";
// Lebendige Waldkulisse: rein visuell, ohne Einfluss auf Spielregeln.
const Ambience=(()=>{
 const rainy=shop=>(shop.day||1)%5===3;
 const evening=shop=>Math.max(0,Math.min(1,((shop.dayElapsed||0)/(typeof DAY_LENGTH==="number"?DAY_LENGTH:240000)-.55)/.45));
 const waters={clearing:[[768,235,62,20],[880,300,48,16]],ruins:[[370,335,85,22],[768,215,90,18],[1185,335,85,22]],grotto:[[768,215,150,26],[1300,440,70,24],[230,560,40,60],[1260,830,90,30]],mist:[],mirror:[]};
 function ground(c,t,shop,area){
  c.save();c.lineWidth=2;
  for(const [x,y,w,h] of waters[area]||[])for(let i=0;i<6;i++){const p=(t/1900+i/6)%1;c.strokeStyle="rgba(205,250,255,"+(.55*Math.sin(p*Math.PI))+")";c.beginPath();c.ellipse(x+Math.sin(i*2.3)*w*.45,y+Math.cos(i*1.7)*h*.5,4+p*22,2+p*7,0,0,Math.PI*2);c.stroke()}
  c.restore();
 }
 function air(c,t,shop,area){
  c.save();
  const eve=evening(shop);if(eve&&area!=="mirror"&&area!=="grotto"){c.fillStyle="rgba(38,24,70,"+(.32*eve)+")";c.fillRect(0,0,1536,1024)}
  if(area==="clearing"||area==="mist"){for(let i=0;i<22;i++){const x=90+(i*263)%1360+Math.sin(t/1700+i)*46,y=180+(i*149)%760+Math.cos(t/1300+i*1.6)*34,a=Math.max(0,Math.sin(t/700+i*2.1));c.fillStyle="rgba(255,233,150,"+(a*(.35+.55*eve))+")";c.beginPath();c.arc(x,y,3.2,0,Math.PI*2);c.fill()}}
  if(area==="mist"){for(let i=0;i<6;i++){const x=((t/(38+i*7)+i*340)%2100)-280,y=330+i*120,g=c.createRadialGradient(x,y,10,x,y,260);g.addColorStop(0,"rgba(190,205,225,.17)");g.addColorStop(1,"rgba(190,205,225,0)");c.fillStyle=g;c.fillRect(x-260,y-260,520,520)}}
  if(area==="ruins"){for(let i=0;i<18;i++){const y=((t/(26+i%5*6)+i*97)%1080)-30,x=(i*331)%1500+Math.sin(t/600+i)*40;c.fillStyle=i%2?"#b98a3ecc":"#7d9a4ccc";c.beginPath();c.ellipse(x,y,7,3.5,t/500+i,0,Math.PI*2);c.fill()}}
  if(area==="grotto"){c.fillStyle="#c9f2ffcc";for(let i=0;i<9;i++){const p=(t/1500+i*.37)%1;c.beginPath();c.ellipse(140+(i*173)%1260,40+p*p*520,2,6,0,0,Math.PI*2);c.fill()}}
  if(area==="mirror"){for(let i=0;i<30;i++){const x=(i*211)%1500+Math.sin(t/2600+i)*30,y=1000-((t/(70+i%7*9)+i*83)%1020);c.fillStyle="rgba(200,215,255,"+(.25+.3*Math.abs(Math.sin(i+t/900)))+")";c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill()}}
  else if(area==="frost")snow(c,t);
  else if(rainy(shop)&&area!=="grotto")rain(c,t);
  c.restore();
 }
 function snow(c,t){c.fillStyle="#eef8fd";for(let i=0;i<90;i++){const k=1+i%3,y=((t/(34-k*8)+i*131)%1100)-40,x=(i*211)%1560+Math.sin(t/1400+i)*26;c.globalAlpha=.25+k*.17;c.beginPath();c.arc(x,y,k*1.15,0,Math.PI*2);c.fill()}c.globalAlpha=1}
 // Regen für alle Orte unter freiem Himmel: Streifen in drei Tiefen, Aufschlag und Ringe am Boden.
 function rain(c,t,glass=false){
  c.save();c.fillStyle=glass?"rgba(40,60,90,.10)":"rgba(34,50,78,.24)";c.fillRect(0,0,1536,1024);c.lineCap="round";
  for(const [n,len,w,a,v] of [[90,20,1.5,.30,.75],[80,32,2.2,.48,1],[38,48,3,.62,1.3]]){c.strokeStyle="rgba(206,228,255,"+(glass?a*.35:a)+")";c.lineWidth=w;c.beginPath();for(let i=0;i<n;i++){const y=((t*v+i*(173+n))%1140)-70,x=(i*(269+n))%1640-y*.12;c.moveTo(x,y);c.lineTo(x-len*.14,y+len)}c.stroke()}
  if(!glass){c.lineWidth=1.6;for(let i=0;i<46;i++){const p=((t/620)+i*.37)%1,k=Math.floor(t/620+i*.37),x=(i*331+k*197)%1500+18,y=330+((i*149+k*83)%670);c.strokeStyle="rgba(214,234,255,"+(.65*(1-p))+")";c.beginPath();c.ellipse(x,y,3+p*15,1.5+p*6,0,0,Math.PI*2);c.stroke()}}
  c.restore();
 }
 return {rain,ground,air,rainy,evening};
})();
