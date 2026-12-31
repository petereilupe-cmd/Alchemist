"use strict";
// Alles, was in der Spielwelt gezeichnet wird.
class ShopWorld extends WorldCore{
 particle(x,y,text,color="#ffe6aa"){this.particles.push({x,y,text,color,time:performance.now(),life:1900})}
 drawSprite(p,color,isPlayer,t){let c=this.ctx,bob=p.moving?Math.sin(t/85)*2:0,y=p.y+bob; c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(p.x,p.y-2,26,10,0,0,Math.PI*2);c.fill();
  const img=isPlayer?this.sprite[p.dir||"south"]:this.characterSprites.get(Characters.actor(p));if(img?.complete&&img.naturalWidth){let h=isPlayer?112:p.clerk?112:101,w=h*img.naturalWidth/img.naturalHeight;c.imageSmoothingEnabled=false;
   // Animate the feet separately from the body; idle frames remain crisp.
   if(p.moving&&isPlayer){let iw=img.naturalWidth,ih=img.naturalHeight,cut=Math.round(ih*.83),dh=h*cut/ih,foot=h-dh,shift=Math.sin(t/80)*3,half=Math.floor(iw/2);c.drawImage(img,0,0,iw,cut,p.x-w/2,y-h,w,dh);c.drawImage(img,0,cut,half,ih-cut,p.x-w/2+shift,y-foot-shift/2,w*half/iw,foot+shift/2);c.drawImage(img,half,cut,iw-half,ih-cut,p.x-w/2+w*half/iw-shift,y-foot+shift/2,w*(iw-half)/iw,foot-shift/2);
   }else{if(!isPlayer&&p.dir==="west"){c.translate(p.x,0);c.scale(-1,1);c.drawImage(img,-w/2,y-h,w,h);c.scale(-1,1);c.translate(-p.x,0)}else{const br=p.moving?0:Math.sin(t/900+(p.x||0)*.05)*1.1;c.drawImage(img,p.x-w/2,y-h-br,w,h+br)}}
  }else{
   // Hand-drawn compact pixel sprites for customers and fallback avatar.
   const x=Math.round(p.x/2)*2,y0=Math.round(y/2)*2;
   let rect=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y0+dy,w,h)};
   let step=p.moving?Math.floor(t/110)%2:0,back=p.dir==="north",side=p.dir==="east"||p.dir==="west";
   rect(-16,-11-(step?3:0),13,10,"#33241a");rect(3,-11-(step?0:3),13,10,"#33241a");rect(-20,-47,40,36,"#1b241b");rect(-18,-45,36,32,color);rect(-24,-40,8,20,color);rect(16,-40,8,20,color);rect(-23,-24,7,9,"#d4ab80");rect(16,-24,7,9,"#d4ab80");rect(-16,-18,32,5,"#b39250");rect(-3,-42,6,26,"#d2b778");rect(-13,-72,26,27,"#4c3525");rect(-12,-66,24,22,back?"#573d2b":"#d6a77a");rect(-14,-72,28,8,"#453023");rect(-16,-68,5,11,"#453023");rect(10,-68,5,11,"#453023");if(!back){rect(-7,-57,4,4,"#25231f");rect(3,-57,4,4,"#25231f");rect(-6,-47,12,4,"#8c5a3e")};if(side){rect(p.dir==="east"?7:-12,-59,5,4,"#312c22")}
  }if(isPlayer){c.font="bold 15px AlchText,sans-serif";let txt="DU";c.textAlign="center";c.fillStyle="#1d140de8";c.fillRect(p.x-20,y-123,40,20);c.fillStyle="#f1d89c";c.fillText(txt,p.x,y-108)}c.restore();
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
  for(let [key,d] of Object.entries(shop.devices||{}).filter(([,d])=>!!d)){if(key==="refine"&&!shop.up?.refinery)continue;let st=STATIONS.find(x=>x.id===key),pct=clamp((Date.now()-d.start)/(d.end-d.start),0,1);c.fillStyle="#1d140ded";c.fillRect(st.lx-66,st.ly+29,132,15);c.fillStyle=pct===1?"#eac56e":"#95e0b5";c.fillRect(st.lx-62,st.ly+33,124*pct,7);if(pct===1){c.font="bold 22px AlchText,sans-serif";c.fillStyle="#ffdda0";c.textAlign="center";c.fillText("✦ Bereit",st.lx,st.ly+68)}}
  const target=this.destination?STATIONS.find(s=>s.id===this.destination):this.customerApproach;if(target){c.save();c.strokeStyle=this.customerDestination!==null?"#9ff4cbe0":"#f7d58ec0";c.lineWidth=3;c.beginPath();c.ellipse(target.x,target.y+4,29+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke();if(this.customerDestination!==null){c.setLineDash([6,7]);c.beginPath();c.ellipse(target.x,target.y+4,42,19,0,0,Math.PI*2);c.stroke()}c.restore()}
  let actors=this.advanceInteriorActors(shop,customers,dt);
  actors.sort((a,b)=>a.y-b.y).forEach(p=>{if(p.prop){p.prop(c,t);return}const selected=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.selectedCustomer,hovered=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.hoverCustomer;
   if(p.clerk){c.save();c.strokeStyle="#c2dda2";c.fillStyle="#a5d59a32";c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-2,30,12,0,0,Math.PI*2);c.fill();c.stroke();c.restore()}
   if(selected||hovered){c.save();c.fillStyle=selected?"#e6c87735":"#c5edcd25";c.strokeStyle=selected?"#ffe1a0":"#badac2";c.lineWidth=selected?3:2;c.beginPath();c.ellipse(p.x,p.y-2,33,12,0,0,Math.PI*2);c.fill();c.stroke();if(selected){c.globalAlpha=.55+.3*Math.sin(t/280);c.beginPath();c.ellipse(p.x,p.y-2,42,16,0,0,Math.PI*2);c.stroke()}c.restore()}
   this.drawSprite(p,p.color||"#517e54",p===this.player,t);this.drawStaffWork(c,p,t);
  });
  this.staffNameRects=[];
  actors.filter(p=>!p.prop).forEach(p=>{const selected=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.selectedCustomer,hovered=!p.exit&&!p.clerk&&p.uid!==undefined&&p.uid===this.hoverCustomer;
   if(p!==this.player&&!p.exit){if(!p.clerk&&!this.customerSignGeometry(p).visible)return;c.save();c.font="bold 16px AlchText,sans-serif";c.textAlign="center";let name=p.clerk?(p.staffName||"Helfer"):p.name;let w=c.measureText(name).width+14,sign=p.clerk?null:this.customerSignGeometry(p),nameX=sign?.x??p.x,nameY=sign?sign.top+43:p.y-128;if(p.clerk)[nameX,nameY]=this.staffLabelAnchor(p,w);c.fillStyle=p.clerk?"#4a3320f0":selected?"#5a4120f5":hovered?"#3a281af0":"#1d140de6";c.fillRect(nameX-w/2,nameY,w,20);if(selected||hovered){c.strokeStyle=selected?"#f6cf83":"#b3dcc1";c.lineWidth=1.5;c.strokeRect(nameX-w/2,nameY,w,20)}c.fillStyle=selected?"#fff1c8":"#e9ddbd";c.fillText(name,nameX,nameY+15);
    if(!p.clerk&&!p.guest){let text=(sign.dir?sign.dir+" ":"")+this.orderText(p),bw=sign.bw,ready=!p.wish&&avail(p.item)>=p.qty;let left=sign.x-bw/2,top=sign.top,signX=sign.x;
     c.fillStyle=ready?"#d1ebbd":selected?"#ffe3a2":"#f2dfb6";c.fillRect(left,top,bw,31);c.strokeStyle=ready?"#659254":"#8f794b";c.lineWidth=2;c.strokeRect(left,top,bw,31);c.beginPath();c.moveTo(signX-6,top+31);c.lineTo(signX+6,top+31);c.lineTo(signX,top+37);c.fill();c.fillStyle="#2b271a";c.font="bold 19px AlchText,sans-serif";c.fillText(text,signX,top+21,bw-10);const q=customers.find(q=>q.uid===p.uid);if(patienceWarning(q)){c.fillStyle="#a2412a";c.fillRect(left,top-23,bw,21);c.fillStyle="#fff1d2";c.font="bold 17px AlchText,sans-serif";c.fillText("⚠ Noch "+Math.ceil(q.patience/1000)+" s",signX,top-7,bw-8)}}
c.restore()}
  });
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(let p of this.particles){let f=(t-p.time)/p.life;c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#1a2417";c.lineWidth=4;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 advanceInteriorActors(shop,customers,dt){
  let live=new Set(customers.map(q=>q.uid));
  for(let [uid,p] of this.npc){if(!live.has(uid)){this.departures.push({...p,exit:true});this.npc.delete(uid)}}
  if(this.selectedCustomer!==null&&!live.has(this.selectedCustomer))this.clearCustomer();
  if(this.hoverCustomer!==null&&!live.has(this.hoverCustomer)){this.hoverCustomer=null;this.viewport.style.cursor=""}
  customers.forEach((q,i)=>{if(!this.npc.has(q.uid))this.npc.set(q.uid,{uid:q.uid,x:768,y:978,dir:"north",moving:true,color:q.color,name:q.name,item:q.item,qty:q.qty,wish:q.wish,path:[]});let p=this.npc.get(q.uid);p.target=CUSTOMER_TARGETS[Math.min(i,CUSTOMER_TARGETS.length-1)];p.name=q.name;p.qty=q.qty;p.item=q.item;this.walkNpc(p,p.target,dt)});
  this.departures.forEach(p=>{this.walkNpc(p,{x:768,y:984},dt)});this.departures=this.departures.filter(p=>dist(p,{x:768,y:984})>8);
  let actors=[...this.npc.values(),...this.departures];if(!this.inCourtyard)actors.push(this.player);
  const guest=typeof Find!=="undefined"?Find.actor(this,dt):null;if(guest){actors.push(guest);this.guestActor=guest}else this.guestActor=null;actors.push(...MissionUI.actors(this,dt));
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
  if(typeof Find!=="undefined"&&Find.rain())this.drawRain(c,t,Find.has()?null:Find.spot());else if(Ambience.rainy(shop))Ambience.rain(c,t);
  const shade=c.createRadialGradient(768,610,140,768,610,850);shade.addColorStop(0,"#0000");shade.addColorStop(1,"#11231848");c.fillStyle=shade;c.fillRect(0,0,WORLD_W,WORLD_H);
  if(this.destination){const target=this.currentStations().find(s=>s.id===this.destination);if(target){c.save();c.strokeStyle="#ffdc9b";c.lineWidth=3;c.beginPath();c.ellipse(target.x,target.y+4,30+Math.sin(t/300)*4,14,0,0,Math.PI*2);c.stroke();c.restore()}}
  const people=[this.player];
  if(this.visitorAvailable)people.push({...VISITOR_POSITION,dir:"east",moving:false,name:this.visitorLabel,color:"#b28c58"});
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);if(p!==this.player){c.save();c.strokeStyle="#e0c77c";c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-2,30,12,0,0,Math.PI*2);c.stroke();c.restore()}});
  if(Ambience.rainy(shop))Ambience.rain(c,t,true);
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#192316";c.lineWidth=4;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 // Nasser Hof. Über dem Glutstein bleibt eine Stelle trocken: kein Tropfen, keine Pfütze, nur etwas Dunst.
 drawRain(c,t,spot){const rx=62,ry=34;
  c.save();c.beginPath();c.rect(0,0,WORLD_W,WORLD_H);if(spot){c.moveTo(spot.x+rx,spot.y);c.ellipse(spot.x,spot.y,rx,ry,0,0,Math.PI*2)}
  c.fillStyle="#10203a5c";c.fill("evenodd");
  if(spot){c.fillStyle="#e9eef21c";for(let i=0;i<4;i++){const f=(t/2600+i/4)%1;c.beginPath();c.ellipse(spot.x-20+i*13+Math.sin(f*5+i)*7,spot.y-f*70,5+f*13,4+f*9,0,0,Math.PI*2);c.fill()}}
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
 syncForestArt(){const stage=Forest.shown(this.getShop()),area=this.forestArea||"clearing",key=area==="clearing"?String(stage):area;if(this.forestArt&&this.forestArt.dataset.stage!==key){this.forestArt.dataset.stage=key;this.forestArt.src=area==="clearing"?Forest.art(stage):"assets/forest-"+area+".webp";this.forestArt.alt=Expedition.areas[area].name;if(area==="clearing"&&stage<3){this.forestNextArt=new Image();this.forestNextArt.src=Forest.art(stage+1)}}}
 drawForest(t,dt){
  const c=this.ctx,shop=this.getShop(),q=this.forestArea==="clearing"&&!Night.active(shop)&&!Mission.active(shop)?forestHostQuest(shop):null;this.syncForestArt();
  this.advanceInteriorActors(shop,this.getCustomers(),dt);c.clearRect(0,0,WORLD_W,WORLD_H);
  if(!this.forestArt?.complete||!this.forestArt.naturalWidth){c.fillStyle="#3c4830";c.fillRect(0,0,WORLD_W,WORLD_H)}
  
  for(const st of this.currentStations()){if(!Night.marked(shop,st.id)&&!Story.target(shop,st.id)&&!(Expedition.required(shop)&&Expedition.primaryNode(shop)===st.id))continue;Puzzles.trail(c,t,st.x,st.y)}
  const trace=forestTrace(shop,this.forestArea||"clearing");if(trace)Puzzles.trail(c,t,trace.x,trace.y,Night.active(shop)?"#b9c8ff":"#f5d992");
  const wasReady=this.forestHostReady(q),people=[this.player],host=this.forestArea==="clearing"?this.advanceForestHost(q,dt):null;if(host)people.push(host);people.push(...Night.actors(shop,this.forestArea||"clearing",this.player,dt),...Puzzles.actors(shop,this.forestArea||"clearing"),...Mission.actors(shop,this.forestArea||"clearing"));if(wasReady!==this.forestHostReady(q)){refreshStory();if(drawer==="forestKeeper")renderDrawer(true)}
  if(this.forestArea==="mist")this.drawOpenGate(c,t,shop);
  Puzzles.ground(c,t,shop,this.forestArea||"clearing");
  Night.ground(c,t,shop,this.forestArea||"clearing");
  Mission.ground(c,t,shop,this.forestArea||"clearing");
  Ambience.ground(c,t,shop,this.forestArea||"clearing");
  people.sort((a,b)=>a.y-b.y).forEach(p=>p.prop?p.prop(c,t):this.drawSprite(p,p.color||"#517e54",p===this.player,t));
  Ambience.air(c,t,shop,this.forestArea||"clearing");
  Night.draw(c,t,shop,this.forestArea||"clearing",this.player);
  Mission.draw(c,t,shop,this.forestArea||"clearing",this.player,this);
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30,14,0,0,Math.PI*2);c.stroke()}}
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.strokeStyle="#192316";c.lineWidth=4;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.strokeText(p.text,p.x,p.y-80-f*55);c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
 // Das Wegtor steht offen, sobald die drei Zeichen richtig liegen.
 drawOpenGate(c,t,shop){const a=shop.story?.active;if(!(shop.story?.done?.includes("lantern")||a?.id==="lantern"&&a.expedition?.solved))return;
  const art=this.forestArt,k=art?.naturalWidth?art.naturalWidth/WORLD_W:0,L=700,R=892,T=76,B=308,M=(L+R)/2,arch=()=>{c.beginPath();c.moveTo(L,B);c.lineTo(L,T+78);c.quadraticCurveTo(L+6,T+6,M,T);c.quadraticCurveTo(R-6,T+6,R,T+78);c.lineTo(R,B);c.closePath()};
  c.save();arch();c.clip();const g=c.createRadialGradient(M,B-60,10,M,B-80,190);g.addColorStop(0,"#ffe9ae");g.addColorStop(.35,"#a98a55");g.addColorStop(1,"#0b1416");c.fillStyle=g;c.fillRect(L,T,R-L,B-T);
  if(k){c.drawImage(art,L*k,T*k,(M-L)*k,(B-T)*k,L,T,28,B-T);c.drawImage(art,M*k,T*k,(R-M)*k,(B-T)*k,R-28,T,28,B-T)}
  c.globalAlpha=.7;c.fillStyle="#ffe7a8";for(let i=0;i<14;i++)c.fillRect(L+34+(i*47)%124,B-((t/40+i*29)%200),3,3);c.restore();
 }
 villagerHit(name,p){const id="hit"+name;let n=document.getElementById(id);if(!n){n=document.createElement("button");n.id=id;n.type="button";n.className="villagerHit";n.setAttribute("aria-label",name+" ansprechen");
   n.addEventListener("pointerdown",e=>e.stopPropagation());n.addEventListener("click",e=>{e.stopPropagation();villageTalk(name)});document.getElementById("world")?.appendChild(n)}
  n.hidden=!p||!this.inVillage;if(p){n.style.left=p.x+"px";n.style.top=p.y+"px"}}
 hideVillagers(){if(!this.inVillage)for(const n of document.querySelectorAll?.(".villagerHit")||[])n.hidden=true}
 // Was im Wald geschafft wurde, ist im Laden zu sehen; der Kessel zeigt, was er tut.
 drawEcho(c,shop,t){const done=shop.story?.done||[],orb=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color);g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};c.save();
  if(done.includes("lantern")){const x=925,y=170;orb(x,y,70,"#ffd27a80");c.strokeStyle="#3a2a18";c.lineWidth=4;c.beginPath();c.moveTo(x,y-58);c.lineTo(x,y-24);c.stroke();c.fillStyle="#3a2a18";c.fillRect(x-18,y-28,36,8);c.fillRect(x-18,y+20,36,8);c.fillStyle="#ffdc8c";c.fillRect(x-13,y-20,26,40);c.strokeRect(x-13,y-20,26,40);c.beginPath();c.moveTo(x,y-20);c.lineTo(x,y+20);c.stroke()}
  if(done.includes("roots")){const x=610,y=190;c.fillStyle="#8a5a36";c.fillRect(x-16,y,32,22);c.strokeStyle="#5f7d3a";c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y-24,x,y-44);c.stroke();c.fillStyle="#9cc66a";for(const [dx,dy,a] of [[-12,-18,-.7],[13,-26,.7],[-9,-38,-.6],[5,-48,.2]]){c.beginPath();c.ellipse(x+dx,y+dy,11,5,a,0,Math.PI*2);c.fill()}}
  if(done.includes("heart"))orb(760,70+Math.sin(t/900)*6,38,"#b8f5ffcc");
  Keepsakes.draw(c,shop,t);const d=shop.devices?.brew;if(d&&d.mode&&Date.now()<d.end)Keepsakes.resonance(c,d.mode,t);if(d){const hue=["#8fe39a","#ffe59a","#ff9a6a","#9ad8ff","#c9a6ff","#e6e6e6"];for(let i=0;i<14;i++){const f=(t/900+i/14)%1;c.globalAlpha=1-f;c.fillStyle=hue[(d.mix?.[i%2]??i)%hue.length];c.beginPath();c.arc(762+Math.sin(i*2.3+f*4)*34,205-f*110,3+(i%3)*2,0,Math.PI*2);c.fill()}}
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
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);if(p.name){c.save();c.font="bold 17px AlchText,sans-serif";let w=c.measureText(p.name).width+14;c.fillStyle="#1d140de6";c.fillRect(p.x-w/2,p.y-127,w,22);c.fillStyle="#f2dfa6";c.textAlign="center";c.fillText(p.name,p.x,p.y-111);c.restore()}});
  if(this.inVillage&&Ambience.rainy(shop))Ambience.rain(c,t);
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
  people.sort((a,b)=>a.y-b.y).forEach(p=>{this.drawSprite(p,p.color||"#517e54",p===this.player,t);this.drawStaffWork(c,p,t);if(p.staffName){c.save();c.font="bold 17px AlchText,sans-serif";c.textAlign="center";let label=p.staffName+" · Garten",w=c.measureText(label).width+14;c.fillStyle="#4a3320f0";c.fillRect(p.x-w/2,p.y-128,w,23);c.fillStyle="#f1e8c5";c.fillText(label,p.x,p.y-111);c.restore()}});
  if(this.destination){let st=this.currentStations().find(s=>s.id===this.destination);if(st){c.strokeStyle="#e9c882";c.lineWidth=3;c.beginPath();c.ellipse(st.x,st.y+4,30,14,0,0,Math.PI*2);c.stroke()}}
  this.particles=this.particles.filter(p=>t-p.time<p.life);for(const p of this.particles){let f=clamp((t-p.time)/p.life,0,1);c.globalAlpha=1-f;c.fillStyle=p.color;c.font="bold 26px AlchText,sans-serif";c.textAlign="center";c.fillText(p.text,p.x,p.y-80-f*55)}c.globalAlpha=1;
 }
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
