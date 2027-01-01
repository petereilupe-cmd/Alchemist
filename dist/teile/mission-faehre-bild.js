"use strict";
// Der Stille See: gezeichneter Schauplatz, Lichter, Linie über dem Wasser, Andenken im Laden. Nur Zeichnung.
const FaehreBild=(()=>{
 const W=1536,H=1024,HORIZON=236;
 const TINT={gold:"255,205,120",moss:"150,240,140",salt:"222,240,255",ember:"255,120,88"};
 const rnd=seed=>()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
 const make=(w,h)=>{const n=document.createElement("canvas");n.width=w;n.height=h;return n};
 const still=()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const pics={};
 const load=name=>{if(!pics[name]&&typeof Image!=="undefined"){pics[name]=new Image();pics[name].src="assets/"+name+".webp"}const im=pics[name];return im?.complete&&im.naturalWidth?im:null};
 const glow=(c,x,y,r,rgb,a)=>Puzzles.glow(c,x,y,r,rgb,a);

 // ---------- Grundbild: einmal malen, dann wiederverwenden ----------
 // Ferner Wald als Scherenschnitt: dicht stehende Nadelbäume, jeder ein wenig anders.
 function ridge(c,x0,x1,y,low,high,color,seed){
  const r=rnd(seed);c.fillStyle=color;
  for(let x=x0;x<x1;x+=7+r()*13){const h=low+(high-low)*r()*(.6+.4*Math.sin(x/170+seed)),w=h*(.2+r()*.1);c.beginPath();c.moveTo(x,y-h);for(let k=1;k<=5;k++){const f=k/5;c.lineTo(x+w*f*(.72+r()*.4),y-h*(1-f)+2);c.lineTo(x+w*f*.45,y-h*(1-f))}c.lineTo(x-w*.45,y);for(let k=5;k>=1;k--){const f=k/5;c.lineTo(x-w*f*(.72+r()*.4),y-h*(1-f)+2);c.lineTo(x-w*(f-.2)*.45,y-h*(1-f+.1))}c.closePath();c.fill()}
  c.fillRect(x0,y-low*.35,x1-x0,low*.35+2);
 }
 const shoreY=x=>648+(x<330?(330-x)*.42:0)-(x>1250?(x-1250)*.5:0)+Math.sin(x/61)*6+Math.sin(x/23)*3;
 const stars=(()=>{const r=rnd(77);return Array.from({length:120},()=>[r()*W,r()*165,.5+r()*1.3,r()*6])})();
 const MOON=[930,86];
 let base=null,key="";
 function paintBase(){
  const mist=load("forest-mist"),k=mist?"voll":"leer";if(base&&key===k)return base;
  if(typeof document.createElement!=="function")return null;const n=base||make(W,H),c=n.getContext?.("2d");if(!c)return null;base=n;key=k;
  c.globalCompositeOperation="source-over";c.globalAlpha=1;
  // Himmel, kurz nach Abend
  let g=c.createLinearGradient(0,0,0,HORIZON);g.addColorStop(0,"#0a1424");g.addColorStop(.45,"#17304a");g.addColorStop(.8,"#3b5f72");g.addColorStop(1,"#8b9a8c");c.fillStyle=g;c.fillRect(0,0,W,HORIZON+4);
  for(const [x,y,r] of stars){c.fillStyle="rgba(230,238,255,"+(.35+r*.3)+")";c.fillRect(x,y,r+.6,r+.6)}
  glow(c,...MOON,210,"206,222,232",.5);c.fillStyle="#eef0e2";c.beginPath();c.arc(...MOON,27,0,Math.PI*2);c.fill();c.fillStyle="#cfd6cc";for(const [x,y,r] of [[-9,-6,6],[7,5,8],[3,-12,4],[-7,11,4]]){c.beginPath();c.arc(MOON[0]+x,MOON[1]+y,r,0,Math.PI*2);c.fill()}
  for(const [x,y,w,a] of [[790,104,360,.34],[1060,62,300,.25],[330,70,420,.22],[1330,130,340,.3]]){c.save();c.translate(x,y);c.scale(1,.11);glow(c,0,0,w/2,"44,66,88",a*2);c.restore()}
  ridge(c,-20,W+20,HORIZON-14,26,74,"#3a5b69",5);haze(c,HORIZON-22,46,"150,176,178",.34);
  ridge(c,-20,W+20,HORIZON-4,22,86,"#1f3b47",11);haze(c,HORIZON-8,34,"140,170,176",.26);
  ridge(c,-20,W+20,HORIZON+2,10,50,"#10252e",23);
  // Wasser mit dem Spiegelbild des anderen Ufers
  g=c.createLinearGradient(0,HORIZON,0,760);g.addColorStop(0,"#5a7c86");g.addColorStop(.12,"#2f5363");g.addColorStop(.45,"#173443");g.addColorStop(1,"#0a1a23");c.fillStyle=g;c.fillRect(0,HORIZON,W,H-HORIZON);
  const copy=make(W,HORIZON),d=copy.getContext?.("2d");if(d?.drawImage){d.drawImage(n,0,0,W,HORIZON,0,0,W,HORIZON);for(let y=0;y<HORIZON;y+=3){const f=y/HORIZON;c.globalAlpha=.78*(1-f*.72);c.drawImage(copy,0,HORIZON-3-y,W,3,Math.sin(y*.55)*(1+f*5),HORIZON+y*1.32,W,4.2)}c.globalAlpha=1}
  const r=rnd(9);for(let i=0;i<240;i++){const y=HORIZON+8+Math.pow(r(),1.5)*430,f=(y-HORIZON)/430,x=r()*W,w=(18+r()*120)*(.35+f);c.fillStyle=r()<.55?"rgba(8,22,30,"+(.1+.14*f)+")":"rgba(170,205,212,"+(.05+.05*(1-f))+")";c.fillRect(x,y,w,1+f*2)}
  farPier(c);rocks(c,mist,762,486);isle(c);
  if(mist)shore(c,mist);else{c.fillStyle="#2c3a34";c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,shoreY(x));c.lineTo(W,H);c.fill()}
  waterline(c);pier(c);
  // Alles in Abendlicht tauchen, Ränder dunkler
  c.globalCompositeOperation="multiply";g=c.createRadialGradient(780,470,240,780,520,1000);g.addColorStop(0,"#ffffff");g.addColorStop(.6,"#b4c4cf");g.addColorStop(1,"#3d4c5c");c.fillStyle=g;c.fillRect(0,0,W,H);c.globalCompositeOperation="source-over";
  return n;
 }
 function haze(c,y,h,rgb,a){const g=c.createLinearGradient(0,y-h,0,y+h);g.addColorStop(0,"rgba("+rgb+",0)");g.addColorStop(.5,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(0,y-h,W,h*2)}
 // Ufer aus dem Waldbild, gespiegelt, mit weich ausgefranster Kante.
 function shore(c,mist){
  const land=make(W,H),d=land.getContext("2d"),r=rnd(31);d.save();d.translate(W,0);d.scale(-1,1);d.drawImage(mist,0,0,W,H);d.restore();
  const mask=make(W,H),m=mask.getContext("2d"),dab=(x,y,q)=>{const g=m.createRadialGradient(x,y,q*.3,x,y,q);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");m.fillStyle=g;m.fillRect(x-q,y-q,q*2,q*2)};
  m.fillStyle="#000";m.beginPath();m.moveTo(0,H);for(let x=0;x<=W;x+=8)m.lineTo(x,shoreY(x)+16+r()*5);m.lineTo(W,H);m.fill();
  for(let x=-10;x<W+20;x+=9)dab(x,shoreY(x)+18+r()*8,15+r()*12);
  // Der große Baum rechts bleibt stehen, der Rest des Waldbildes verschwindet im See.
  for(let y=-10;y<680;y+=14)dab(1545-Math.max(0,Math.sin(y/210))*18,y,y<120?190-y*.35:y>430?130:118+r()*12);
  d.globalCompositeOperation="destination-in";d.drawImage(mask,0,0);d.globalCompositeOperation="source-atop";d.fillStyle="rgba(20,44,66,.46)";d.fillRect(0,0,W,H);
  let g=d.createLinearGradient(0,620,0,H);g.addColorStop(0,"rgba(120,160,176,.2)");g.addColorStop(.3,"rgba(60,90,110,0)");g.addColorStop(1,"rgba(4,8,16,.5)");d.fillStyle=g;d.fillRect(0,0,W,H);
  c.drawImage(land,0,0);
  // Dunkler Wald am linken Rand
  ridge(c,-60,60,690,260,470,"#0b1a21",41);glow(c,0,560,200,"8,18,26",.7);
 }
 function waterline(c){c.lineCap="round";for(const [o,w,a] of [[10,5,.5],[3,2.5,.34],[-7,1.6,.2]]){c.strokeStyle=o===10?"rgba(8,18,24,"+a+")":"rgba(178,208,214,"+a+")";c.lineWidth=w;c.beginPath();for(let x=0;x<=1400;x+=10)x?c.lineTo(x,shoreY(x)+o+2):c.moveTo(x,shoreY(x)+o+2);c.stroke()}}
 function board(c,pts,color,edge="#0c0d0e"){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=edge;c.lineWidth=2;c.stroke()}
 // Leifs Steg gegenüber: klein, aber da.
 function farPier(c){const x=507,y=262;c.fillStyle="#0c1a20";for(const o of [-26,-10,8,24])c.fillRect(x+o,y-4,4,20);c.fillStyle="#22363c";c.fillRect(x-34,y-8,68,7);c.fillStyle="#49626a";c.fillRect(x-34,y-9,68,2);c.fillStyle="#0c1a20";c.beginPath();c.moveTo(x-64,y-8);c.lineTo(x-64,y-28);c.lineTo(x-48,y-40);c.lineTo(x-32,y-28);c.lineTo(x-32,y-8);c.fill()}
 function rocks(c,mist,x,y){
  c.fillStyle="rgba(5,14,20,.55)";c.beginPath();c.ellipse(x,y+8,74,15,0,0,Math.PI*2);c.fill();
  const lump=(ox,oy,w,h,a)=>{const pts=[[-.5,0],[-.44,-.5],[-.2,-.92],[.08,-1],[.33,-.72],[.5,-.3],[.48,0]];c.save();c.translate(x+ox,y+oy);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]*w,p[1]*h):c.moveTo(p[0]*w,p[1]*h));c.closePath();c.fillStyle="#46565c";c.fill();c.clip();
   if(mist)c.drawImage(mist,345,850,140,90,-w/2,-h,w,h*1.02);c.fillStyle="rgba(24,52,72,"+a+")";c.fillRect(-w/2,-h,w,h);const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,"rgba(214,230,232,.35)");g.addColorStop(.35,"rgba(214,230,232,0)");g.addColorStop(1,"rgba(3,10,16,.72)");c.fillStyle=g;c.fillRect(-w/2,-h,w,h);c.restore()};
  lump(-34,4,62,44,.3);lump(30,6,56,34,.36);lump(0,10,70,66,.22);
  // Der Reiher
  c.strokeStyle="#0d1a20";c.lineWidth=2.5;c.beginPath();c.moveTo(-4+x,y-54);c.lineTo(x-4,y-72);c.moveTo(x+3,y-54);c.lineTo(x+2,y-72);c.stroke();c.fillStyle="#93a9ad";c.beginPath();c.ellipse(x+2,y-80,15,8,-.35,0,Math.PI*2);c.fill();c.strokeStyle="#a9bcbe";c.lineWidth=4;c.beginPath();c.moveTo(x+12,y-86);c.quadraticCurveTo(x+24,y-98,x+14,y-108);c.stroke();c.fillStyle="#c6d3d2";c.beginPath();c.arc(x+14,y-110,4.5,0,7);c.fill();c.strokeStyle="#c79a55";c.lineWidth=2.5;c.beginPath();c.moveTo(x+18,y-110);c.lineTo(x+32,y-107);c.stroke();
 }
 const WILLOW=[1119,385];
 function isle(c){const [x,y]=WILLOW;c.fillStyle="rgba(5,14,20,.5)";c.beginPath();c.ellipse(x,y+6,92,14,0,0,7);c.fill();const g=c.createLinearGradient(0,y-18,0,y+8);g.addColorStop(0,"#42564a");g.addColorStop(1,"#14242a");c.fillStyle=g;c.beginPath();c.ellipse(x,y-2,80,13,0,0,7);c.fill();
  c.strokeStyle="#15211f";c.lineCap="round";for(const [w,p] of [[17,[[0,0],[-7,-44],[5,-86]]],[9,[[3,-78],[24,-108],[44,-112]]],[9,[[0,-74],[-24,-106],[-48,-106]]],[6,[[2,-84],[2,-118],[10,-132]]]]){c.lineWidth=w;c.beginPath();c.moveTo(x+p[0][0],y+p[0][1]);c.quadraticCurveTo(x+p[1][0],y+p[1][1],x+p[2][0],y+p[2][1]);c.stroke()}
  for(const [ox,oy,r] of [[-44,-112,38],[-8,-132,42],[36,-118,40],[62,-98,26],[-66,-94,24]]){const q=c.createRadialGradient(x+ox-8,y+oy-12,4,x+ox,y+oy,r);q.addColorStop(0,"#4f6f62");q.addColorStop(.7,"#264239");q.addColorStop(1,"rgba(24,44,40,0)");c.fillStyle=q;c.beginPath();c.arc(x+ox,y+oy,r,0,7);c.fill()}}
 // Der Steg: Bretter in leichter Aufsicht.
 function pier(c){const x=1206,w=78,top=556,bot=700,r=rnd(3);c.fillStyle="rgba(4,12,18,.5)";c.fillRect(x-w/2+8,top+12,w+8,bot-top-26);c.fillStyle="#141311";for(const y of [top+4,top+62,top+118])for(const s of [-1,1])c.fillRect(x+s*(w/2-4)-6,y-8,12,40);
  for(let y=top;y<bot;y+=13){const t=.8+r()*.35,o=r()*6-3;c.fillStyle="rgb("+Math.round(96*t)+","+Math.round(82*t)+","+Math.round(66*t)+")";c.fillRect(x-w/2+o,y,w,11);c.fillStyle="#1b1612";c.fillRect(x-w/2+o,y+11,w,2);c.fillStyle="rgba(210,220,214,.16)";c.fillRect(x-w/2+o,y,w,2);for(const s of [-1,1]){c.fillStyle="#15110e";c.fillRect(x+s*(w/2-9)+o-1,y+4,3,3)}c.fillStyle="rgba(20,14,10,.35)";c.fillRect(x-w/2+o+10+r()*40,y+3+r()*4,14+r()*18,1)}
  for(const s of [-1,1]){c.fillStyle="#2a221b";c.fillRect(x+s*(w/2)-7,top-26,14,44);c.fillStyle="#6c5d4a";c.fillRect(x+s*(w/2)-7,top-26,4,44);c.fillStyle="#8c7a60";c.fillRect(x+s*(w/2)-8,top-29,16,5)}}

 // ---------- Lebendiges ----------
 const shop_=()=>shop,st=()=>Faehre.state(shop),rgb=()=>TINT[st().tint]||TINT.gold;
 const lampOn=()=>{const k=Faehre.step(shop);return Faehre.STEPS.indexOf(k)>=2};
 function shimmer(c,t){const f=still()?0:t;
  for(let i=0;i<46;i++){const y=HORIZON+10+i*i*.19+((i*37)%11),q=(y-HORIZON)/420,a=.5+.5*Math.sin(f/900+i*1.7);c.fillStyle="rgba(238,240,222,"+(.34*a*(1-q*.75))+")";const w=(10+((i*53)%34))*(.5+q*1.2);c.fillRect(MOON[0]-w/2+Math.sin(f/1300+i*2.1)*(4+q*26),y,w,1.5+q*2)}
  for(let i=0;i<26;i++){const y=HORIZON+30+((i*97)%360),x=((i*263+f/(60+i%5*14))%1500)+10,a=Math.max(0,Math.sin(f/1500+i*2.4));c.fillStyle="rgba(190,222,228,"+.16*a+")";c.fillRect(x,y,30+(i*17)%70,2)}
  // Ab und zu ein Ring, ohne dass etwas gefallen wäre.
  const p=(f%9000)/3200,i=Math.floor(f/9000);if(p<1&&!still()){const x=340+(i*337)%700,y=430+(i*151)%120;c.strokeStyle="rgba(205,228,232,"+.45*(1-p)+")";c.lineWidth=2;for(const o of [0,.28])if(p>o){c.beginPath();c.ellipse(x,y,(p-o)*90,(p-o)*24,0,0,7);c.stroke()}}
 }
 // Die Zweige der Weide. Daran hängen neunzehn kleine Fische.
 function willow(c,t){const [x,y]=WILLOW,f=still()?0:t;c.lineCap="round";for(let i=0;i<26;i++){const q=i/25*2-1,sx=x+q*78,sy=y-116+q*q*30+((i*29)%17),l=44+((i*41)%38),w=Math.sin(f/1400+i*.8)*6;c.strokeStyle=i%3?"rgba(74,108,92,.75)":"rgba(112,146,122,.6)";c.lineWidth=2;c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+w*.3,sy+l*.6,sx+w,Math.min(y-10,sy+l));c.stroke();if(i>2&&i<22)fish(c,sx+w*.8,Math.min(y-18,sy+l*.82),5,"#c9ab78",Math.sin(f/700+i)*.5)}}
 function fish(c,x,y,r,color,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=color;c.beginPath();c.ellipse(0,0,r*1.5,r*.72,0,0,7);c.fill();c.beginPath();c.moveTo(-r*1.1,0);c.lineTo(-r*2.3,-r*.8);c.lineTo(-r*2.3,r*.8);c.fill();if(r>7){c.strokeStyle="#5b3a24";c.lineWidth=1.4;for(const o of [-.3,.15]){c.beginPath();c.moveTo(r*o,-r*.5);c.lineTo(r*o,r*.5);c.stroke()}c.fillStyle="#2d1d12";c.beginPath();c.arc(r*.9,-r*.14,1.7,0,7);c.fill()}c.restore()}
 // Der Pfahl, an dem oben nichts hängt und unten eine Lampe brennt.
 const HOOK=[300,622];
 function hookPost(c,t){const [x,y]=HOOK,here=Faehre.step(shop),there=Faehre.active(shop)&&Faehre.STEPS.indexOf(here)<2;c.save();
  c.fillStyle="rgba(6,16,22,.5)";c.fillRect(x-8,y,15,54);
  if(there){const w=Math.sin(t/800)*3;glow(c,x+28+w*.5,y+52,62,TINT.gold,.5+.08*Math.sin(t/300));c.globalAlpha=.9;c.save();c.translate(x+28+w*.4,y+22);c.scale(1,-1);Puzzles.place(c,"haengelaterne",0,-62,58);c.restore();c.globalAlpha=1;c.fillStyle="rgba(20,44,56,.3)";for(let i=0;i<5;i++)c.fillRect(x+2+Math.sin(t/500+i)*5,y+28+i*11,52,3)}
  wood(c,x,y,98,16);c.strokeStyle="#15110e";c.lineWidth=5;c.beginPath();c.moveTo(x+6,y-88);c.lineTo(x+28,y-88);c.quadraticCurveTo(x+35,y-82,x+29,y-76);c.stroke();c.strokeStyle="#7d6a4e";c.lineWidth=2;c.beginPath();c.moveTo(x+6,y-89);c.lineTo(x+28,y-89);c.stroke();
  c.strokeStyle="rgba(190,216,222,.5)";c.lineWidth=2;c.beginPath();c.ellipse(x,y,17,5,0,0,7);c.stroke();c.restore()}
 function wood(c,x,y,h,w){const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,"#8b7657");g.addColorStop(.35,"#5f4d38");g.addColorStop(1,"#241b14");c.fillStyle="#0d0a08";c.fillRect(x-w/2-2,y-h-2,w+4,h+4);c.fillStyle=g;c.fillRect(x-w/2,y-h,w,h);c.fillStyle="#a08a68";c.fillRect(x-w/2,y-h,w,4);c.fillStyle="rgba(20,13,8,.5)";for(let i=0;i<5;i++)c.fillRect(x-w/2+3+(i*5)%(w-5),y-h+9+i*h/6,1.5,h/8)}
 function post(c,t,row,i){
  const m=st(),x=(row==="front"?Faehre.FRONT:Faehre.BACK)[i],y=row==="front"?Faehre.FRONT_Y:Faehre.BACK_Y,h=row==="front"?78:112,lit=m[row]===i;
  c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,22,7,0,0,7);c.fill();wood(c,x,y,h,18);
  c.fillStyle="#f0dfb4";for(let k=0;k<=i;k++){c.fillRect(x-8,y-h+18+k*11,16,4);c.fillStyle="#1a110b";c.fillRect(x-8,y-h+22+k*11,16,2);c.fillStyle="#f0dfb4"}
  c.strokeStyle="#15110e";c.lineWidth=5;c.beginPath();c.moveTo(x+8,y-h+7);c.lineTo(x+25,y-h+7);c.stroke();
  if(lit)lamp(c,t,x+24,y-h+68,58,rgb());
 }
 function lamp(c,t,x,y,h,color,a=1){glow(c,x,y-h*.4,h*1.5,color,(.5+.05*Math.sin(t/260+x))*a);Puzzles.place(c,"haengelaterne",x,y,h,still()?0:Math.sin(t/1100+x)*.03);glow(c,x,y-h*.38,h*.36,color,.85*a)}
 // Die Linie: vom Licht am Hang über das Licht am Wasser hinaus auf den See.
 function beam(c,t){
  const m=st();if(!Faehre.lining(shop)||m.front===null||m.back===null)return;const k=m.step,far={linie1:470,linie2:452,linie3:556}[k],x0=Faehre.BACK[m.back]+24,x1=Faehre.FRONT[m.front]+24,y1=Faehre.FRONT_Y-30,x2=Faehre.reach(m.front,m.back,far);
  c.save();c.globalCompositeOperation="lighter";const g=c.createLinearGradient(0,y1,0,far);g.addColorStop(0,"rgba("+rgb()+",.62)");g.addColorStop(k==="linie1"?.85:.4,"rgba("+rgb()+",.34)");g.addColorStop(1,"rgba("+rgb()+",0)");
  c.strokeStyle="rgba("+rgb()+",.3)";c.lineWidth=5;c.beginPath();c.moveTo(x0,Faehre.BACK_Y-76);c.lineTo(x1,y1);c.stroke();
  c.fillStyle=g;c.beginPath();c.moveTo(x1-9,y1);c.lineTo(x1+9,y1);c.lineTo(x2+5,far);c.lineTo(x2-5,far);c.fill();
  c.fillStyle="rgba("+rgb()+",.5)";for(let i=0;i<14;i++){const f=((still()?0:t/5200)+i/14)%1,y=y1+(far-y1)*f,x=x1+(x2-x1)*f;c.globalAlpha=1-f;c.fillRect(x-11+Math.sin(t/400+i*2)*3,y,22*(1-f*.5),2)}c.restore();
 }
 // Gegenüber winkt jemand: dreimal kurz, dann lange nichts.
 function farLight(c,t){
  const m=st(),k=Faehre.step(shop),i=Faehre.STEPS.indexOf(k);let a=0;
  if(Faehre.done(shop))a=m.end==="bleiben"?.8+.2*Math.sin(t/700):0;
  else if(i>=7&&i<=9){const q=t%6500;a=q<2700&&(q%900)<520?1:.06}
  else if(i>=2)a=t%14000<420?.8:0;
  if(a<=0)return;const x=507+(Faehre.done(shop)?0:Math.sin(t/2000)*2),y=240;glow(c,x,y,46,TINT.gold,a*.75);c.fillStyle="rgba(255,240,200,"+a+")";c.beginPath();c.arc(x,y,4,0,7);c.fill();
  for(let j=0;j<9;j++){c.fillStyle="rgba(255,214,140,"+a*.4*(1-j/9)+")";c.fillRect(x-5-j*.7+Math.sin(t/300+j)*3,272+j*9,10+j*1.4,2)}
 }
 const BOAT=[1052,664];
 function boat(c,t){
  const m=st(),up=Faehre.done(shop)&&m.end==="holen",[x,y]=BOAT,b=still()||up?0:Math.sin(t/1200)*2;c.save();c.translate(x,y+b);
  if(up){ // Umgedreht an Land: Diese Fähre hat Feierabend.
   c.fillStyle="#0009";c.beginPath();c.ellipse(0,8,104,17,0,0,7);c.fill();board(c,[[-100,4],[-82,-22],[-38,-42],[38,-42],[82,-22],[100,4]],"#5c4a36");c.strokeStyle="#2a2018";c.lineWidth=3;for(const k of [-28,-14,0]){c.beginPath();c.moveTo(-88-k*.3,k-4);c.lineTo(88+k*.3,k-4);c.stroke()}c.strokeStyle="#a58f6d";c.beginPath();c.moveTo(-36,-41);c.lineTo(36,-41);c.stroke();c.restore();return}
  c.fillStyle="rgba(4,12,18,.6)";c.beginPath();c.ellipse(0,10,112,17,0,0,7);c.fill();
  c.beginPath();c.moveTo(-108,-26);c.quadraticCurveTo(0,-4,108,-26);c.quadraticCurveTo(92,12,54,15);c.lineTo(-54,15);c.quadraticCurveTo(-92,12,-108,-26);c.closePath();const g=c.createLinearGradient(0,-26,0,16);g.addColorStop(0,"#876f50");g.addColorStop(.5,"#5f4c37");g.addColorStop(1,"#251c15");c.fillStyle=g;c.fill();c.strokeStyle="#0d0a08";c.lineWidth=3;c.stroke();
  c.beginPath();c.moveTo(-108,-26);c.quadraticCurveTo(0,-4,108,-26);c.quadraticCurveTo(0,-50,-108,-26);c.fillStyle="#17120e";c.fill();c.strokeStyle="#a48c69";c.lineWidth=4;c.stroke();
  for(const k of [-46,4,52]){c.fillStyle="#7a654a";c.fillRect(k-9,-37+Math.abs(k)*.05,17,20);c.fillStyle="#ab946f";c.fillRect(k-9,-37+Math.abs(k)*.05,17,3)}
  c.strokeStyle="rgba(15,10,7,.55)";c.lineWidth=2;for(const o of [2,9]){c.beginPath();c.moveTo(-86+o,-8+o);c.quadraticCurveTo(0,8+o,86-o,-8+o);c.stroke()}
  c.strokeStyle="#9d8560";c.lineWidth=5;c.beginPath();c.moveTo(-64,-40);c.lineTo(60,-20);c.stroke();c.restore();
  if(!up){c.strokeStyle="#8c7a5d";c.lineWidth=2.5;c.beginPath();c.moveTo(x+96,y-20+b);c.quadraticCurveTo(x+118,y+10,x+150,y-20);c.stroke()}
 }
 function barrel(c,t){const x=1268,y=748,k=Faehre.step(shop);c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,38,11,0,0,7);c.fill();const g=c.createLinearGradient(x-30,0,x+30,0);g.addColorStop(0,"#7d6446");g.addColorStop(.4,"#5b4631");g.addColorStop(1,"#1f1610");c.fillStyle=g;c.beginPath();c.moveTo(x-25,y-58);c.quadraticCurveTo(x-37,y-28,x-26,y);c.lineTo(x+26,y);c.quadraticCurveTo(x+37,y-28,x+25,y-58);c.closePath();c.fill();c.strokeStyle="#0d0a08";c.lineWidth=2.5;c.stroke();c.strokeStyle="#8b8f88";c.lineWidth=4;for(const o of [-46,-13]){c.beginPath();c.moveTo(x-30,y+o);c.quadraticCurveTo(x,y+o+7,x+30,y+o);c.stroke()}c.fillStyle="#8f7757";c.beginPath();c.ellipse(x,y-58,25,8,0,0,7);c.fill();c.stroke();
  if(k==="buch")glow(c,x,y-74,58,TINT.gold,.4+.1*Math.sin(t/500));Puzzles.place(c,"laborbuch",x,y-54,32)}
 function bucket(c){const x=985,y=835;c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,26,8,0,0,7);c.fill();c.fillStyle="#4d4f4b";c.beginPath();c.moveTo(x-22,y-36);c.lineTo(x-16,y);c.lineTo(x+16,y);c.lineTo(x+22,y-36);c.closePath();c.fill();c.strokeStyle="#0d0c0a";c.lineWidth=2;c.stroke();c.fillStyle="#16303d";c.beginPath();c.ellipse(x,y-36,22,7,0,0,7);c.fill();c.stroke();c.fillStyle="#fff6d2";c.fillRect(x+4,y-38,3,3)}
 function reeds(c,t,x0,x1,seed){const r=rnd(seed),f=still()?0:t;c.lineCap="round";for(let x=x0;x<x1;x+=5+r()*6){const y=shoreY(x)+8+r()*12,h=38+r()*48,w=Math.sin(f/1300+x*.05)*5+r()*12-6;c.strokeStyle=r()<.5?"#4b6350":"#2c443c";c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.2,y-h*.6,x+w,y-h);c.stroke();if(r()<.3){c.strokeStyle="#4e3523";c.lineWidth=6;c.beginPath();c.moveTo(x+w*.86,y-h*.9);c.lineTo(x+w,y-h-8);c.stroke()}}}
 function bag(c,t){const x=1206,y=692;c.fillStyle="#0008";c.beginPath();c.ellipse(x,y,26,8,0,0,7);c.fill();c.fillStyle="#8b6c45";c.fillRect(x-22,y-30,44,30);c.strokeStyle="#1a120b";c.lineWidth=2.5;c.strokeRect(x-22,y-30,44,30);c.strokeStyle="#e3cf9f";c.lineWidth=3;c.beginPath();c.moveTo(x,y-30);c.lineTo(x,y);c.moveTo(x-22,y-15);c.lineTo(x+22,y-15);c.stroke();glow(c,x,y-16,52,TINT.gold,.34+.1*Math.sin(t/500))}

 function ground(c,t){const b=paintBase();if(b)c.drawImage(b,0,0);else{c.fillStyle="#122633";c.fillRect(0,0,W,H)}shimmer(c,t);farLight(c,t);willow(c,t);hookPost(c,t);reeds(c,t,40,255,13);reeds(c,t,1122,1160,19);beam(c,t)}
 // Standobjekte, nach Tiefe sortiert mit den Figuren.
 function actors(){
  const m=st(),on=lampOn(),over=Faehre.done(shop),out=[{y:BOAT[1]-6,prop:boat},{y:748,prop:barrel},{y:835,prop:c=>bucket(c)},{y:shoreY(935)+20,prop:(c,t)=>reeds(c,t,884,962,7)}];
  for(const row of ["front","back"])for(const i of [0,1,2])out.push({y:(row==="front"?Faehre.FRONT_Y:Faehre.BACK_Y)+1,prop:(c,t)=>post(c,t,row,i)});
  // Nach dem Ende brennen die Lichter weiter, in deiner Farbe.
  if(over&&m.end==="bleiben")out.push({y:Faehre.FRONT_Y+2,prop:(c,t)=>lamp(c,t,Faehre.FRONT[0]+24,Faehre.FRONT_Y-10,58,rgb())},{y:Faehre.BACK_Y+2,prop:(c,t)=>lamp(c,t,Faehre.BACK[0]+24,Faehre.BACK_Y-44,58,rgb())});
  if(over&&m.end==="holen")out.push({y:Faehre.FRONT_Y+2,prop:(c,t)=>lamp(c,t,Faehre.FRONT[2]+24,Faehre.FRONT_Y-10,58,rgb())});
  if(Faehre.parcel(shop))out.push({y:700,prop:bag});
  // Solange die Lampen frei sind, stehen sie neben dem Boot bereit.
  if(on&&Faehre.lining(shop)){if(m.front===null)out.push({y:742,prop:(c,t)=>lamp(c,t,1120,742,50,rgb(),.8)});if(m.back===null)out.push({y:752,prop:(c,t)=>lamp(c,t,1152,752,50,rgb(),.8)})}
  return out;
 }
 const puff=(()=>{let n=null;return()=>{if(n)return n;if(typeof document.createElement!=="function")return null;n=make(600,180);const d=n.getContext?.("2d");if(!d)return n=null;d.scale(1,.3);const g=d.createRadialGradient(300,300,10,300,300,296);g.addColorStop(0,"rgba(190,210,220,.3)");g.addColorStop(1,"rgba(190,210,220,0)");d.fillStyle=g;d.fillRect(0,0,600,600);return n}})();
 function air(c,t,player){
  const m=st(),k=Faehre.step(shop),foggy=["linie3","fahrt3"].includes(k),lights=[[player.x,player.y-50,230],[...WILLOW,90],[MOON[0],MOON[1]+20,300],[MOON[0],420,240]];
  if(m.front!==null)lights.push([Faehre.FRONT[m.front]+24,Faehre.FRONT_Y-40,190]);if(m.back!==null)lights.push([Faehre.BACK[m.back]+24,Faehre.BACK_Y-76,210]);if(["buch","lampe"].includes(k))lights.push([HOOK[0]+28,HOOK[1]+52,130]);if(k==="buch")lights.push([1268,690,120]);if(Faehre.lining(shop)&&(m.front===null||m.back===null))lights.push([1136,715,130]);lights.push([507,240,70]);
  Night.darkness(c,t,lights,.34);
  const p=puff(),f=still()?0:t;if(p)for(let i=0;i<(foggy?15:7);i++){const x=((f/(38+i*5)+i*311)%2250)-620,y=foggy?250+(i*71)%290:330+(i*83)%300;c.globalAlpha=foggy?.95:.55;c.drawImage(p,x,y,600,180);if(foggy&&i<8)c.drawImage(p,((i*227-f/60)%1900+1900)%1900-400,270+(i*37)%130,760,190)}c.globalAlpha=1;
  if(foggy)farLight(c,t);
  for(let i=0;i<11;i++){const a=Math.sin(f/620+i*2.3);if(a<.1)continue;const x=300+(i*149)%960+Math.sin(f/1900+i)*34,y=680+(i*67)%200+Math.cos(f/1500+i*2)*18;glow(c,x,y,13,"226,240,150",a*.55);c.fillStyle="rgba(250,252,210,"+a+")";c.fillRect(x-1.2,y-1.2,2.4,2.4)}
 }

 // ---------- Andenken im Laden ----------
 function keepsake(c,t){
  if(!Faehre.done(shop))return;const m=st(),x=1266,y=322;c.save();
  // Gibt es drüben noch ein Licht, antwortet die Lampe ihm alle paar Sekunden.
  const q=t%7000,a=m.end==="bleiben"&&q<1500?(q%500<250?1:.35):.8;c.strokeStyle="#2a2018";c.lineWidth=5;c.beginPath();c.moveTo(x-2,y-64);c.lineTo(x+24,y-64);c.stroke();lamp(c,t,x+22,y,60,rgb(),a*.8);
  if(m.show===1||m.visits){const n=m.end==="holen"?2:1;for(let i=0;i<n;i++){c.strokeStyle="#d8c79a";c.lineWidth=1.5;c.beginPath();c.moveTo(x-6-i*18,y-62);c.lineTo(x-6-i*18,y-34+i*14);c.stroke();fish(c,x-6-i*18,y-28+i*14,9,m.show===1?"#d9b377":"#9a9484",Math.sin(t/900+i)*.18)}}
  c.restore();
 }
 return {W,H,TINT,BOAT,HOOK,WILLOW,rnd,make,still,glow,ridge,fish,lamp,wood,ground,actors,air,keepsake,load,rgb};
})();
