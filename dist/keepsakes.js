"use strict";
// Erinnerungsstücke im Laden und das Verhalten des Kessels. Nur Zeichnung.
const Keepsakes=(()=>{
 const frame=(c,x,y,inside)=>{c.fillStyle="#0006";c.fillRect(x-3,y+1,56,48);c.fillStyle="#7a5630";c.fillRect(x-5,y-5,56,48);c.strokeStyle="#c79a55";c.lineWidth=2;c.strokeRect(x-4,y-4,54,46);inside(x,y)};
 // Die Katze liegt auf dem Teppichrand und atmet.
 function cat(c,x,y,t){c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(x+34,y+38,42,8,0,0,Math.PI*2);c.fill();c.restore();Puzzles.place(c,"katze",x+34,y+42,49+Math.sin(t/900)*.7)}
 function draw(c,shop,t){
  const keep=shop.folk?.keep||[];if(!keep.length)return;c.save();
  if(keep.includes("bell")){c.save();c.translate(688,424);c.rotate(Math.sin(t/1600)*.08);Puzzles.place(c,"gloeckchen",0,48,50);c.restore()}
  if(keep.includes("bread"))Puzzles.place(c,"brotkorb",810,474,44);
  // Die Frostglocke läutet, sobald jemand mit einem Anliegen im Laden steht.
  if(keep.includes("vase")){const im=Puzzles.art("glockenvase"),x=915,y=470,call=(shop.queue||[]).some(q=>q.wish),h=78;if(im){const w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(x,y);c.rotate(call?Math.sin(t/110)*.04:0);c.drawImage(im,-w/2,-h,w,h);c.restore();if(call){const f=(t%1400)/1400;c.globalAlpha=1-f;c.fillStyle="#cfeaf8";c.font="bold 22px AlchText,sans-serif";c.textAlign="center";c.fillText("♪",x-8,y-h-f*22);c.globalAlpha=1}}}
  if(keep.includes("drawing"))Puzzles.place(c,"bild-ilvi",413,178,56);
  if(keep.includes("glove"))Puzzles.place(c,"bild-handschuh",480,178,56);
  if(keep.includes("name")){c.fillStyle="#f0e2b8";c.font="italic 600 17px AlchTitel,serif";c.textAlign="center";c.save();c.translate(905,905);c.rotate(-.06);c.fillText("Tarek",0,0);c.restore()}
  if(keep.includes("stars"))frame(c,547,120,(x,y)=>{c.fillStyle="#1c2a4a";c.fillRect(x,y,46,38);c.fillStyle="#f5d77f";for(const [a,b,r] of [[10,10,4],[24,20,5],[37,9,3.4],[14,29,3],[36,30,4]]){c.beginPath();c.arc(x+a,y+b,r,0,7);c.fill()}});
  if(keep.includes("notice")){c.save();c.translate(612,880);c.rotate(.03);c.fillStyle="#ead9ae";c.fillRect(-24,-34,48,60);c.strokeStyle="#8d6b3f";c.lineWidth=1.5;c.strokeRect(-24,-34,48,60);c.strokeStyle="#5b3a24";for(let i=0;i<5;i++){c.beginPath();c.moveTo(-17,-20+i*9);c.lineTo(i%2?10:17,-20+i*9);c.stroke()}c.fillStyle="#9c3a2e";c.beginPath();c.arc(0,-31,4,0,7);c.fill();c.restore()}
  // Das vierte Glas steht auf der Theke und ist noch immer voll.
  if(keep.includes("fourth")){const x=640,y=476;c.fillStyle="#0006";c.beginPath();c.ellipse(x,y,14,4,0,0,7);c.fill();const g=c.createLinearGradient(x-9,0,x+9,0);g.addColorStop(0,"#dff6ea");g.addColorStop(.4,"#8fd0a4");g.addColorStop(1,"#4c8f6a");c.fillStyle=g;c.fillRect(x-8,y-22,16,21);c.strokeStyle="#eefaf6cc";c.lineWidth=2;c.strokeRect(x-9,y-28,18,28);c.fillStyle="#ffffff88";c.fillRect(x-5,y-25,3,20)}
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
