"use strict";
// Zeigt den Stand jedes Waldrätsels direkt im Bild. Nur Zeichnung: Regeln stehen in expedition.js, story.js, night.js.
const Puzzles=(()=>{
 const img={};
 const art=name=>{if(!img[name]&&typeof Image!=="undefined"){img[name]=new Image();img[name].src="assets/prop-"+name+".webp"}return img[name]?.complete&&img[name].naturalWidth?img[name]:null};
 // Setzt ein Bild auf den Punkt (x,y): Mitte unten, h hoch, bei Bedarf um diesen Punkt geneigt.
 function place(c,name,x,y,h,rot=0,alpha=1){const im=art(name);if(!im)return false;const w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(im,-w/2,-h,w,h);c.restore();return true}
 // Eine Flasche in der Farbe ihres Elixiers. Jede Farbe wird nur einmal gemischt.
 const flasks=new Map();
 function flask(color){
  if(flasks.has(color))return flasks.get(color);const base=art("flasche"),juice=art("flasche-saft");if(!base||!juice)return null;
  const make=()=>{const n=document.createElement("canvas");n.width=base.naturalWidth;n.height=base.naturalHeight;return n},tint=make(),out=make(),d=tint.getContext("2d"),o=out.getContext("2d");
  d.drawImage(juice,0,0);d.globalCompositeOperation="multiply";d.fillStyle=color;d.fillRect(0,0,tint.width,tint.height);d.globalCompositeOperation="destination-in";d.drawImage(juice,0,0);
  o.drawImage(base,0,0);o.drawImage(tint,0,0);flasks.set(color,out);return out;
 }
 const glow=(c,x,y,r,rgb,a)=>{const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,"rgba("+rgb+","+a+")");g.addColorStop(1,"rgba("+rgb+",0)");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 function sign(c,text,x,y,size,color,light=0){c.save();if(light)glow(c,x,y,size*1.5,"255,214,120",light);c.font="bold "+size+"px AlchText,sans-serif";c.textAlign="center";c.fillStyle=color;c.fillText(text,x,y+size*.36);c.restore()}
 // Ein Zeichenstein steht auf (x,y); das Zeichen sitzt in der Fassung.
 function stone(c,x,y,h,text,light,t=0){const im=art("stone"),w=h*264/550;c.save();c.fillStyle="#0007";c.beginPath();c.ellipse(x,y,w*.55,h*.07,0,0,Math.PI*2);c.fill();
  if(im)c.drawImage(im,x-w/2,y-h,w,h);else{c.fillStyle="#57564e";c.beginPath();c.moveTo(x-w*.45,y);c.lineTo(x-w*.3,y-h*.8);c.lineTo(x,y-h);c.lineTo(x+w*.35,y-h*.75);c.lineTo(x+w*.42,y);c.fill()}
  if(text)sign(c,text,x+w*.075,y-h*.53,h*.25,light?"#ffe9a8":"#b8c7bd",light?.35+Math.sin(t/500)*.08:.08);c.restore()}
 function wall(c,x,y){const im=art("wall");c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(x,y,160,16,0,0,Math.PI*2);c.fill();if(im)c.drawImage(im,x-150,y-140,300,142);else{c.fillStyle="#4d4a40";c.fillRect(x-146,y-140,292,140)}c.restore()}
 // Kreidestriche in Fünferbündeln auf der Mauer.
 function chalk(c,x,y,count){c.save();c.lineCap="round";for(let k=0;k<count;k++){const g=Math.floor(k/5),i=k%5,gx=x-122+(g%5)*50,gy=y-104+Math.floor(g/5)*48;c.strokeStyle=k>=44?"#fff":"#e9e5d6";c.lineWidth=k>=44?4:3;c.beginPath();if(i<4){c.moveTo(gx+i*9,gy);c.lineTo(gx+i*9-2+(k%3),gy+30)}else{c.moveTo(gx-6,gy+25);c.lineTo(gx+34,gy+5)}c.stroke()}c.restore()}
 const flow=(c,t,pts,rgb,width=6)=>{c.save();c.lineCap=c.lineJoin="round";for(const [w,a] of [[width*3,.16],[width,.55]]){c.strokeStyle="rgba("+rgb+","+a+")";c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
  if(c.setLineDash){c.setLineDash([12,26]);c.lineDashOffset=-t/22;c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=width*.45;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.setLineDash([])}c.restore()};
 const chapterState=(shop,id)=>{const a=shop.story?.active,done=!!shop.story?.done?.includes(id),x=a?.id===id?a.expedition:null;return {done,x,solved:done||!!x?.solved,open:done||a?.id===id}};
 const PADS=[725,775,825].flatMap((_,r)=>[725,775,825].map(x=>[x,[161,194,232][r]])),STONES={forestMistWest:[430,500],forestMistMid:[770,485],forestMistEast:[1120,500]};
 // Standobjekte: werden mit den Figuren nach Tiefe sortiert.
 function actors(shop,area){
  if(area!=="mist")return [];
  const st=chapterState(shop,"lantern"),answer=Expedition.chapters.lantern.answer;
  return Expedition.chapters.lantern.nodes.map((n,i)=>({y:STONES[n.id][1],prop:(c,t)=>{const v=st.solved?answer[i]:st.x?st.x.values[i]:0,seen=st.solved||st.x?.evidence.includes(n.id);stone(c,...STONES[n.id],158,Expedition.symbols[v][0],st.solved,t);if(seen&&!st.solved){c.save();c.strokeStyle="#d9b45e";c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(STONES[n.id][0]-22,STONES[n.id][1]-34+k*8);c.lineTo(STONES[n.id][0]+18-k*7,STONES[n.id][1]-34+k*8);c.stroke()}c.restore()}}}));
 }
 function basin(c,t,x,y,rx,ry,v,lit){
  c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.clip();
  if(v<4){c.fillStyle="rgba(47,38,25,"+(.86-.12*v)+")";c.fillRect(x-rx,y-ry,rx*2,ry*2);if(v){c.fillStyle="rgba(74,160,158,.8)";c.beginPath();c.ellipse(x,y+ry*.25,rx*(.3+v*.17),ry*(.28+v*.17),0,0,Math.PI*2);c.fill()}}
  else{c.fillStyle="rgba(120,235,225,.22)";c.fillRect(x-rx,y-ry,rx*2,ry*2)}
  if(v)for(let i=0;i<3;i++){const p=(t/1500+i/3)%1;c.strokeStyle="rgba(210,250,250,"+(.6*(1-p))+")";c.lineWidth=2;c.beginPath();c.ellipse(x,y+ry*.25,rx*.8*p*(.4+v*.15),ry*.8*p*(.4+v*.15),0,0,Math.PI*2);c.stroke()}
  c.restore();
  for(let i=0;i<4;i++){c.fillStyle="#120d09";c.fillRect(x-33+i*18,y+ry+12,12,12);c.fillStyle=i<v?(lit?"#ffe08a":"#7fe0dc"):"#4b4334";c.fillRect(x-31+i*18,y+ry+14,8,8)}
 }
 function ground(c,t,shop,area){
  if(area==="ruins"){
   const st=chapterState(shop,"roots"),v=st.solved?Expedition.chapters.roots.answer:st.x?.values||[0,0,0];
   if(st.open){basin(c,t,375,258,84,33,v[0],st.solved);basin(c,t,783,137,112,18,v[1],st.solved);basin(c,t,1213,262,80,32,v[2],st.solved)}
   if(st.solved){for(const p of [[[783,312],[783,345],[783,425]],[[783,340],[748,362],[728,350]],[[783,340],[820,362],[838,350]],[[783,362],[752,392]],[[783,362],[814,392]]])flow(c,t,p,"150,240,190",4);glow(c,783,370,130,"150,240,170",.22+.06*Math.sin(t/700));
    c.save();c.fillStyle="#a9d96c";for(let i=0;i<9;i++){const a=i*.7+Math.sin(t/900+i)*.12,x=783+Math.cos(a)*(58+i%3*22),y=356+Math.sin(a)*(20+i%3*12);c.beginPath();c.ellipse(x,y,8,4,a,0,Math.PI*2);c.fill()}c.restore()}
  }
  if(area==="grotto"){
   const st=chapterState(shop,"heart"),p=st.solved?Expedition.chapters.heart.answer:st.x?.path||[];
   if(!st.solved){c.save();const g=c.createRadialGradient(775,170,40,775,180,230);g.addColorStop(0,"rgba(8,14,18,.62)");g.addColorStop(.7,"rgba(8,14,18,.45)");g.addColorStop(1,"rgba(8,14,18,0)");c.fillStyle=g;c.fillRect(545,0,460,410);c.restore()}
   if(st.open){if(p.length>1)flow(c,t,p.map(i=>PADS[i]),st.solved?"255,205,100":"140,225,230",7);Expedition.tiles.forEach(([icon],i)=>sign(c,icon,...PADS[i],24,p.includes(i)?(st.solved?"#ffe9a8":"#bff3f2"):"#7f7a6a",p.includes(i)?.4:0))}
   if(st.solved)flow(c,t,[[775,262],[775,300],[775,420]],"255,205,100",10);
   const seen=id=>st.solved||st.x?.evidence.includes(id);
   for(const [id,x,y,icon] of [["forestGrottoWest",284,165,"☼"],["forestGrottoEast",1330,200,"☾"],["forestGrottoTrace",1065,640,"≋"]])if(st.open)sign(c,icon,x,y,34,seen(id)?"#ffe9a8":"#6e8f8c",seen(id)?.4:.05);
  }
  if(area==="clearing"){
   const a=shop.story?.active,step=a?.stage==="ready"?a.ritual||0:0;
   if(a?.id==="lantern"&&step>=1){c.save();c.globalAlpha=.75;flow(c,t,[[768,262],[315,272]],"255,226,150",step>1?3:7);c.restore();place(c,"mondscherbe",768,280,38);glow(c,768,262,60,"255,240,190",.5)}
   if(a?.id==="roots"&&step>=1){flow(c,t,[[840,330],[930,365],[1050,372],[1190,410]],"120,215,235",7);if(step>=2)glow(c,1250,400,150,"255,205,110",.4)}
   if(a?.id==="heart"&&step>=1){glow(c,315,300,150,"255,220,140",.5);if(step>=2){glow(c,1260,400,150,"170,240,150",.5);flow(c,t,[[340,430],[560,400],[768,345]],"255,220,140",5);flow(c,t,[[1210,430],[980,400],[768,345]],"170,240,150",5)}}
  }
 }
 // Eine Spur statt eines Wegweisers: Leuchtkäfer sammeln sich dort, wo es weitergeht.
 function trail(c,t,x,y,color="#f5d992"){c.save();for(let i=0;i<9;i++){const a=t/1400+i*2.4,r=18+(i*13)%34;c.globalAlpha=.35+.6*Math.max(0,Math.sin(t/420+i*1.9));c.fillStyle=color;c.beginPath();c.arc(x+Math.cos(a)*r,y-38-((t/60+i*17)%64)+Math.sin(a*1.7)*6,2.4,0,Math.PI*2);c.fill()}c.restore()}
 return {art,place,flask,actors,ground,trail,stone,wall,chalk,glow,sign,STONES};
})();
