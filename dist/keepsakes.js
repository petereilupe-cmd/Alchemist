"use strict";
// Erinnerungsstücke im Laden und das Verhalten des Kessels. Nur Zeichnung.
const Keepsakes=(()=>{
 const px=(c,x,y,u)=>(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x+dx*u),Math.round(y+dy*u),w*u,h*u)};
 // k Umriss, g Fell, l helles Fell, s Streifen, y Auge, n Nase
 const CAT=["..k....k..............","..kk..kk..............",".kggkkggk..kkkkkkk....",".kgsggsgk.kgsggsggk...",".kygggygkkgsggsggsgk..",".kglnnlgkggsggsggsggk.","..kglglkggggggggggggk.","...kkkkgggggggggggggk.","....kglggggggggggggkkk","....kllgklllgggggggksgk","....kkkk.kkkkkkkkkkkksk",".............kkkkkkkkk."];
 const TONE={k:"#26232a",g:"#7d7a85",l:"#c9c4c2",s:"#5b5763",y:"#f2d774",n:"#d99a92"};
 function cat(c,x,y,t){const u=3,blink=t%5200<240,br=Math.sin(t/900)>.3?1:0;c.fillStyle="#0006";c.beginPath();c.ellipse(x+33,y+34,38,8,0,0,Math.PI*2);c.fill();
  CAT.forEach((row,j)=>[...row].forEach((k,i)=>{if(!TONE[k])return;c.fillStyle=TONE[k==="y"&&blink?"s":k];c.fillRect(x+i*u,y+j*u-(i>9&&j<7?br:0),u,u+(i>9&&j===6?br:0))}))}
 function draw(c,shop,t){
  const keep=shop.folk?.keep||[];if(!keep.length)return;c.save();
  if(keep.includes("bell")){const x=688,y=458,sw=Math.sin(t/1600)*.08;c.translate(x,y);c.rotate(sw);c.fillStyle="#6b4720";c.fillRect(-3,-26,6,8);c.fillStyle="#c08a35";c.beginPath();c.moveTo(-14,2);c.quadraticCurveTo(-11,-20,0,-20);c.quadraticCurveTo(11,-20,14,2);c.fill();c.fillStyle="#f1cf78";c.fillRect(-7,-14,3,12);c.fillStyle="#8a5d23";c.fillRect(-15,1,30,4);c.fillStyle="#f1cf78";c.beginPath();c.arc(0,7,3,0,Math.PI*2);c.fill()}
  c.restore();c.save();
  if(keep.includes("bread")){const x=810,y=462;c.fillStyle="#6b4522";c.beginPath();c.ellipse(x,y,30,11,0,0,Math.PI);c.fill();c.fillStyle="#8d6132";c.fillRect(x-30,y-6,60,7);for(const [dx,dy] of [[-15,-9],[3,-12],[17,-8]]){c.fillStyle="#8a5527";c.beginPath();c.ellipse(x+dx,y+dy,13,8,0,0,Math.PI*2);c.fill();c.fillStyle="#d59a4e";c.beginPath();c.ellipse(x+dx,y+dy-2,11,6,0,0,Math.PI*2);c.fill();c.fillStyle="#f0cb8a";c.fillRect(x+dx-5,y+dy-5,3,2);c.fillRect(x+dx+1,y+dy-5,3,2)}}
  // Die Frostglocke läutet, sobald jemand mit einem Anliegen im Laden steht.
  if(keep.includes("vase")){const im=Puzzles.art("glockenvase"),x=915,y=470,call=(shop.queue||[]).some(q=>q.wish),h=78;if(im){const w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(x,y);c.rotate(call?Math.sin(t/110)*.04:0);c.drawImage(im,-w/2,-h,w,h);c.restore();if(call){const f=(t%1400)/1400;c.globalAlpha=1-f;c.fillStyle="#cfeaf8";c.font="bold 22px AlchText,sans-serif";c.textAlign="center";c.fillText("♪",x-8,y-h-f*22);c.globalAlpha=1}}}
  const frame=(x,y,fn)=>{c.fillStyle="#2a1a0e";c.fillRect(x-25,y-21,50,42);c.fillStyle="#a87a3a";c.fillRect(x-23,y-19,46,38);c.fillStyle="#ead9ae";c.fillRect(x-18,y-14,36,28);fn(x,y)};
  if(keep.includes("drawing"))frame(415,150,(x,y)=>{c.fillStyle="#7a5230";c.fillRect(x-10,y-4,6,14);c.beginPath();c.arc(x-7,y-7,4,0,Math.PI*2);c.fill();c.strokeStyle="#5f8fb0";c.lineWidth=2;c.beginPath();for(let k=0;k<3;k++){c.moveTo(x,y-7+k*6);c.quadraticCurveTo(x+7,y-13+k*6,x+15,y-6+k*6)}c.stroke()});
  if(keep.includes("glove"))frame(478,150,(x,y)=>{c.fillStyle="#5b3a52";c.fillRect(x-7,y-2,14,13);for(let k=0;k<4;k++)c.fillRect(x-7+k*4,y-11+(k===0||k===3?2:0),3,10);c.fillRect(x+7,y+1,4,6)});
  if(keep.includes("name")){c.fillStyle="#f0e2b8";c.font="italic 600 17px AlchTitel,serif";c.textAlign="center";c.save();c.translate(905,905);c.rotate(-.06);c.fillText("Tarek",0,0);c.restore()}
  if(keep.includes("cat"))cat(c,560,590,t);
  c.restore();
 }
 // Ruhe: Schleier, die um den Kessel ziehen. Fluss: kreisende Wellen. Impuls: Funken, die hochspringen.
 function resonance(c,mode,t){
  const x=760,y=176;c.save();
  if(mode==="Ruhe")for(let i=0;i<5;i++){const f=(t/4200+i/5)%1;c.fillStyle="rgba(150,205,235,"+(.20*Math.sin(f*Math.PI))+")";c.beginPath();c.ellipse(x+Math.sin(i*2+t/2400)*26,y-10-f*70,46-f*16,13,0,0,Math.PI*2);c.fill()}
  if(mode==="Fluss"){c.lineWidth=4;c.lineCap="round";for(let i=0;i<3;i++){const a=t/620+i*2.09;c.strokeStyle="rgba(150,245,205,.7)";c.beginPath();c.ellipse(x,y-i*16,48-i*9,15-i*3,0,a,a+1.7);c.stroke()}}
  if(mode==="Impuls")for(let i=0;i<14;i++){const f=(t/640+i*.31)%1,a=-Math.PI/2+Math.sin(i*7.3)*1.05,d=f*105;c.fillStyle=i%3?"rgba(255,178,84,"+(1-f)+")":"rgba(255,240,180,"+(1-f)+")";c.fillRect(x+Math.cos(a)*d-2,y+Math.sin(a)*d+f*f*46-2,5,5)}
  c.restore();
 }
 return {draw,resonance,cat};
})();
