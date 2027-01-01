"use strict";
// Die Ruderfahrt: Du sitzt mit dem Rücken zum Ziel und siehst dein Ufer kleiner werden.
// Stehen beide Lampen übereinander, stimmt der Weg. Eigene Bildfläche über dem Spiel.
const FaehreRudern=(()=>{
 const B=FaehreBild,TAU=Math.PI*2;
 let box=null,ctx=null,r=null,trip="",after=null,frame=0,last=0,time=0,input=0,stroke=0,held={},said=-1,ridge=null,seed=null,calm=1,hintAt=0;
 const st=()=>Faehre.state(shop);
 const LINES={
  fahrt1:[[0,"Du sitzt mit dem Rücken zum Ziel. Dein Ufer wird kleiner."],[.16,"Hol das untere Licht unter das obere. Dann stimmt der Weg."],[.5,"Etwas Graues steht im Wasser und tut, als wäre es ein Stein."],[.86,"Der Kiel schabt. Gleich da."]],
  fahrt2:[[0,"Hier zieht der See. Erst sanft."],[.3,"Die Strömung dreht."],[.6,"Sie dreht noch einmal. Sie überlegt."],[.86,"Lange Zweige streifen dein Haar."]],
  fahrt3:[[0,"Der Nebel steht auf dem Wasser wie Milch."],[.16,"Verschwindet ein Licht, schau aufs Wasser. Sein Bild bleibt."],[.4,"Ein drittes Licht am Ufer. Es hat kein Bild im Wasser."],[.66,"Im Kielwasser fährt etwas mit. Es rudert nicht."],[.88,"Hinter dir räuspert sich jemand."]]};
 const TWO={.16:"„Ich rudere gegen den See“, sagt Sven. „Du schaust.“",.66:"Ihr sitzt zu zweit im Boot. Im Wasser sitzen drei."};
 const HELP=["Halte die Seite gedrückt, zu der das untere Licht soll.","Kurze Züge reichen. Lass früh los, das Boot gleitet weiter.","Sven pfeift. Der See zieht jetzt schwächer."];
 const TITLE={fahrt1:"Zum Reiherstein",fahrt2:"Zur Weideninsel",fahrt3:"Zum anderen Ufer"};

 function build(){
  if(box)return box;box=document.createElement("div");box.id="faehreCinema";box.className="faehre-cinema";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-label","Auf dem Stillen See");
  box.innerHTML='<canvas id="faehreCanvas" aria-hidden="true"></canvas><div class="faehre-top"><h2 id="faehreTitle"></h2><div class="faehre-way" id="faehreWay" role="progressbar" aria-label="Weg über den See" aria-valuemin="0" aria-valuemax="100"><i></i></div><p id="faehreSay" aria-live="polite"></p></div><div class="faehre-keys"><button type="button" class="btn" id="faehreLeft" aria-label="Unteres Licht nach links holen">◀ Links</button><div><button type="button" class="btn secondary" id="faehreHelp">Hilfe</button><button type="button" class="btn secondary" id="faehreBack">Zum Ufer</button></div><button type="button" class="btn" id="faehreRight" aria-label="Unteres Licht nach rechts holen">Rechts ▶</button></div>';
  document.body.appendChild(box);ctx=$("faehreCanvas")?.getContext?.("2d")||null;
  const hold=(el,side)=>{if(!el?.addEventListener)return;const off=e=>{delete held[side+(e.pointerId??"")];steer()};el.addEventListener("pointerdown",e=>{e.preventDefault();el.setPointerCapture?.(e.pointerId);held[side+e.pointerId]=side;steer()});for(const n of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(n,off);el.addEventListener("contextmenu",e=>e.preventDefault());
   // Leertaste oder Enter auf dem Knopf: ein kurzer Zug.
   el.addEventListener("click",e=>{if(e.detail)return;held["k"+side]=side;steer();setTimeout(()=>{delete held["k"+side];steer()},260)})};
  hold($("faehreLeft"),"L");hold($("faehreRight"),"R");
  const cv=$("faehreCanvas");cv?.addEventListener?.("pointerdown",e=>{e.preventDefault();cv.setPointerCapture?.(e.pointerId);const side=e.clientX<cv.getBoundingClientRect().width/2?"L":"R";held["c"+e.pointerId]=side;steer()});for(const n of ["pointerup","pointercancel","lostpointercapture"])cv?.addEventListener?.(n,e=>{delete held["c"+e.pointerId];steer()});
  $("faehreBack")?.addEventListener?.("click",()=>leave(false));$("faehreHelp")?.addEventListener?.("click",help);return box;
 }
 const steer=()=>{const v=Object.values(held),L=v.includes("L"),R=v.includes("R");input=L===R?0:L?-1:1;$("faehreLeft")?.classList?.toggle("pressed",L);$("faehreRight")?.classList?.toggle("pressed",R)};
 const open=()=>!!box&&!box.hidden;
 const KEY={ArrowLeft:"L",a:"L",A:"L",ArrowRight:"R",d:"R",D:"R"};
 document.addEventListener?.("keydown",e=>{if(!open())return;const side=KEY[e.key];if(side){e.preventDefault();held["t"+side]=side;steer()}else if(e.key==="Escape"){e.preventDefault();leave(false)}if(side||e.key==="Escape"||e.key.startsWith("Arrow"))e.stopPropagation?.()},true);
 document.addEventListener?.("keyup",e=>{if(!open())return;const side=KEY[e.key];if(side){delete held["t"+side];steer()}},true);
 window.addEventListener?.("blur",()=>{held={};steer()});
 function say(text){const n=$("faehreSay");if(n&&n.textContent!==text)n.textContent=text}
 function help(){const m=st();say(HELP[Math.min(2,m.help)]);m.help=Math.min(3,m.help+1);calm=Faehre.ease(shop);hintAt=time+6;save()}
 // Startet oder setzt die Fahrt am letzten Viertel fort.
 function start(done){
  const t=Faehre.step(shop);if(!Faehre.rowing(shop))return false;build();trip=t;after=done;r=Faehre.boat(st().p);held={};input=0;said=-1;stroke=0;last=0;time=0;hintAt=0;calm=Faehre.ease(shop);
  closeDrawer();Talk.close();world?.keys?.clear?.();world?.cancelRoute?.();$("faehreTitle").textContent=TITLE[t];say("");box.hidden=false;document.body.classList.add("scene-open");$("faehreCanvas")?.focus?.();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);return true;
 }
 function leave(arrived){
  if(!open())return;cancelAnimationFrame(frame);box.hidden=true;held={};input=0;document.body.classList.remove("scene-open");save();const f=after;after=null;
  if(arrived){const t=Faehre.land(shop);save();f?.(t)}else toast("Das Boot treibt zurück ans Ufer. Der See merkt sich, wie weit du warst.");
 }
 function step(dt){
  time+=dt;Faehre.sail(r,input,dt,trip,calm);if(input)stroke+=dt*5.2;else stroke+=dt*2.1;if(Faehre.keep(shop,r.p))save();
  const list=LINES[trip];let i=-1;list.forEach(([p],n)=>{if(r.p>=p)i=n});if(i>said){said=i;const [p,text]=list[i];if(time>=hintAt)say(trip==="fahrt3"&&st().show===1&&TWO[p]||text)}
  if(r.p>=1)leave(true);
 }
 function loop(t){if(!open())return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!document.hidden)step(dt);if(open()){draw(t);frame=requestAnimationFrame(loop)}}

 // ---------- Zeichnung ----------
 const strip=()=>{if(ridge)return ridge;if(typeof document.createElement!=="function")return null;const n=B.make(2200,250),c=n.getContext?.("2d");if(!c)return null;B.ridge(c,-20,2220,236,40,150,"#183441",17);B.ridge(c,-20,2220,244,30,110,"#0c1f28",29);return ridge=n};
 const field=()=>seed||(seed=(()=>{const q=B.rnd(5);return Array.from({length:90},()=>[q(),q(),q(),q()*6])})());
 function draw(t){
  const cv=$("faehreCanvas");if(!ctx||!cv)return;const cw=cv.clientWidth||960,ch=cv.clientHeight||640,k=Math.min(1.5,window.devicePixelRatio||1),W=Math.round(cw*k),H=Math.round(ch*k);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const c=ctx,quiet=B.still(),f=quiet?0:t,m=st(),color=B.TINT[m.tint]||B.TINT.gold,land=W>H,hz=H*(land?.46:.42),u=Math.min(H*.9,W*1.25)/700,bob=quiet?0:Math.sin(t/1100)*3*u,cx=W/2-r.x*W*.03,away=1-.68*r.p,fog=trip==="fahrt3"?1:0;
  c.save();c.setTransform?.(1,0,0,1,0,0);c.globalAlpha=1;
  // Himmel
  let g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,"#081120");g.addColorStop(.6,"#1a3550");g.addColorStop(1,fog?"#7d97a0":"#6f8b8c");c.fillStyle=g;c.fillRect(0,0,W,hz+bob+2);
  for(const [x,y,s,o] of field()){c.fillStyle="rgba(232,240,255,"+(.3+.5*s*(.7+.3*Math.sin(f/700+o)))*(fog?.5:1)+")";const q=(1+s*1.6)*k;c.fillRect(x*W,y*hz*.8,q,q)}
  const mx=W*(trip==="fahrt2"?.8:.2),my=hz*.3;B.glow(c,mx,my,130*u,"210,226,236",.45);c.fillStyle="#f0f1e4";c.beginPath();c.arc(mx,my,20*u,0,TAU);c.fill();
  // Wasser
  const hy=hz+bob;g=c.createLinearGradient(0,hy,0,H);g.addColorStop(0,fog?"#6d8792":"#4d6e7a");g.addColorStop(.14,"#234656");g.addColorStop(.55,"#102b39");g.addColorStop(1,"#071720");c.fillStyle=g;c.fillRect(0,hy,W,H-hy);
  // Dein Ufer wird kleiner; sein Spiegelbild auch
  const rim=strip(),rs=(.55+.75*away)*u*(land?1.1:.9),rw=2200*rs,rh=250*rs;if(rim){c.drawImage(rim,cx-rw/2,hy-rh*.97,rw,rh);c.save();c.globalAlpha=.5;c.translate(0,hy*2);c.scale(1,-1);c.drawImage(rim,cx-rw/2,hy-rh*.66,rw,rh*.7);c.restore()}
  c.fillStyle="#14262a";c.beginPath();c.ellipse(cx,hy+2*u,W*.34*away+60*u,(5+8*away)*u,0,0,TAU);c.fill();
  // Der Mond im Wasser und die Wellen, die nach hinten weglaufen
  for(let i=0;i<26;i++){const q=(i+.5)/26,y=hy+6*u+q*q*(H-hy)*.9;c.fillStyle="rgba(240,242,226,"+(.3*(1-q)*(.5+.5*Math.sin(f/600+i*1.9)))+")";const w=(12+q*70)*u*(.6+.4*Math.sin(i*2.7));c.fillRect(mx-w/2+Math.sin(f/900+i*2)*(2+q*18)*u,y,w,(1+q*2.4)*k)}
  const run=(quiet?0:r.p*26);for(let i=0;i<34;i++){const q=1-((i/34+run)%1),y=hy+Math.pow(q,2.2)*(H-hy),[a,b,w]=field()[i];c.fillStyle=i%3?"rgba(6,18,26,"+.34*q+")":"rgba(176,212,220,"+.2*q+")";c.fillRect((a*1.3-.15)*W,y,(30+w*190)*q*u,(1+2.4*q)*k);c.fillRect((b*1.3-.15)*W,y+6*q*u,(20+a*140)*q*u,(1+1.6*q)*k)}
  // Kielwasser
  const sy=H*(land?.8:.77)+bob*.5;c.strokeStyle="rgba(200,226,230,.26)";c.lineWidth=2.4*k;for(const s of [-1,1]){c.beginPath();c.moveTo(W/2+s*120*u,sy+30*u);c.quadraticCurveTo(W/2+s*70*u,hy+(sy-hy)*.5,cx-r.v*60*u,hy+14*u);c.stroke()}
  lights(c,f,t,{W,H,hy,cx,u,away,color,m,fog,k});
  if(fog)mist(c,f,W,H,hy,u);
  reeds(c,f,W,H,hy,u);stern(c,f,W,H,sy,u,m,k);cues(c,t,W,sy,u,m);c.restore();
  const way=$("faehreWay");if(way){const p=Math.round(r.p*100);way.setAttribute("aria-valuenow",p);if(way.firstElementChild)way.firstElementChild.style.width=p+"%"}
 }
 // Nebel deckt die Lampen reihum zu. Ihr Spiegelbild bleibt immer zu sehen.
 const veil=(t,o)=>{if(trip!=="fahrt3"||r.p>.94)return 1;const long=st().show===1?.62:.4,q=((t/1000+o)%8.4)/8.4;const e=Math.min(1,Math.abs(q-long/2)<long/2?Math.min(q,long-q)*14:0);return 1-.96*Math.max(0,e)};
 let near=[0,0];
 function lights(c,f,t,{W,H,hy,cx,u,away,color,m,fog,k}){
  const dim=trip==="fahrt3"&&m.show===1?.72:1,hF=(46+96*away)*u,hN=(8+22*away)*u,xN=cx+r.x*Math.min(W*.3,290*u)*(.55+.45*away),size=(15+15*away)*u,va=veil(t,0),vb=veil(t,2.9);near=[xN,hy-hN];
  if(r.on){const g=c.createLinearGradient(0,hy-hF,0,H);g.addColorStop(0,"rgba("+color+",.34)");g.addColorStop(1,"rgba("+color+",.05)");c.fillStyle=g;c.fillRect(cx-5*u,hy-hF,10*u,H-hy+hF)}
  c.strokeStyle="#0a161c";c.lineWidth=4*u;c.beginPath();c.moveTo(cx,hy-hF);c.lineTo(cx,hy-4*u);c.moveTo(xN,hy-hN);c.lineTo(xN,hy+4*u);c.stroke();
  const flame=(x,y,a,s)=>{B.glow(c,x,y,s*4.6,color,.55*a*dim);B.glow(c,x,y,s*1.7,color,.9*a*dim);c.fillStyle="rgba(255,252,236,"+a*dim+")";c.beginPath();c.ellipse(x,y,s*.3,s*.46+Math.sin(t/130+x)*s*.05,0,0,TAU);c.fill()};
  const mirror=(x,h,a,s,off)=>{for(let i=0;i<12;i++){const y=hy+h*.9+i*s*.62,w=s*(1.1-i*.05)*(.7+.3*Math.sin(f/260+i*1.7+off));c.fillStyle="rgba("+color+","+(.62*a*(1-i/12))+")";c.fillRect(x-w/2+Math.sin(f/420+i*1.3+off)*s*(.1+i*.035),y,w,Math.max(1.5,s*.2))}};
  mirror(cx,hF,.8*dim,size,0);mirror(xN,hN,1*dim,size,2);flame(cx,hy-hF,va,size);flame(xN,hy-hN,vb,size*1.08);
  // Das dritte Licht gehört niemandem. Es ist immer golden und hat kein Spiegelbild.
  if(fog&&r.p>.36&&r.p<.84){const a=Math.min(1,(r.p-.36)*12,(.84-r.p)*12),x=cx-r.x*W*.16+Math.sin(t/1700)*W*.13,y=hy-hN*1.15;B.glow(c,x,y,size*4.2,B.TINT.gold,.5*a);B.glow(c,x,y,size*1.5,B.TINT.gold,.8*a);c.fillStyle="rgba(255,250,230,"+a+")";c.beginPath();c.ellipse(x,y,size*.28,size*.42,0,0,TAU);c.fill()}
 }
 function mist(c,f,W,H,hy,u){for(let i=0;i<9;i++){const x=((f/(26+i*4)+i*W*.31)%(W*1.7))-W*.35,y=hy-50*u+((i*47)%170)*u,w=W*.42;c.save();c.translate(x,y);c.scale(1,.2);B.glow(c,0,0,w,"196,212,220",.34);c.restore()}}
 function reeds(c,f,W,H,hy,u){const a=Math.max(0,(Math.abs(r.x)-.7)/.45);if(!a)return;const s=r.x>0?1:-1,edge=s>0?W:0;c.lineCap="round";for(let i=0;i<26;i++){const q=field()[i],x=edge-s*(q[0]*W*.26*a-W*.02),y=H*.99-q[1]*H*.2,h=(150+q[2]*200)*u,w=Math.sin(f/900+i)*12*u;c.strokeStyle=i%2?"#1c352f":"#33503f";c.lineWidth=(4+q[2]*4)*u;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.3,y-h*.6,x+w-s*16*u,y-h);c.stroke()}}
 function stern(c,f,W,H,sy,u,m,k){
  const x=W/2,w=Math.min(W*.46,300*u),d=H-sy+20;
  // Was mitfährt, sieht man nur im Wasser.
  if(trip==="fahrt3"&&r.p>.6&&r.p<.9){const a=Math.min(1,(r.p-.6)*10,(.9-r.p)*10)*.42;c.save();c.globalAlpha=a;c.translate(x+w*.62+Math.sin(f/1500)*6*u,sy-46*u);c.scale(1,-1);Puzzles.place(c,"stiller-kunde",0,-96*u,128*u);c.restore()}
  // Ruder: tauchen ein, wenn du ziehst
  for(const s of [-1,1]){const pull=input===s?1:input?.25:.5,a=Math.sin(stroke)*pull,ox=x+s*w*.92,oy=sy+30*u,ex=ox+s*(130+22*a)*u,ey=oy+(-26+34*Math.max(0,Math.cos(stroke))*pull)*u;c.strokeStyle="#0d0a08";c.lineCap="round";c.lineWidth=13*u;c.beginPath();c.moveTo(ox-s*46*u,oy+34*u);c.lineTo(ex,ey);c.stroke();c.strokeStyle="#8c7453";c.lineWidth=8*u;c.stroke();c.save();c.translate(ex,ey);c.rotate(Math.atan2(ey-oy,ex-ox));c.fillStyle="#6d583e";c.strokeStyle="#0d0a08";c.lineWidth=2.5*u;c.beginPath();c.ellipse(30*u,0,40*u,12*u,0,0,TAU);c.fill();c.stroke();c.restore();
   if(Math.cos(stroke)>.5){c.strokeStyle="rgba(206,230,234,.4)";c.lineWidth=2*k;c.beginPath();c.ellipse(ex+s*26*u,ey+10*u,(22+14*pull)*u,7*u,0,0,TAU);c.stroke()}}
  const sven=m.show===1&&trip==="fahrt3";
  // Heck mit Bank und Bohlen
  c.fillStyle="rgba(3,10,15,.5)";c.beginPath();c.ellipse(x,sy+16*u,w*1.04,22*u,0,0,TAU);c.fill();
  const g=c.createLinearGradient(0,sy-20*u,0,H);g.addColorStop(0,"#9a8160");g.addColorStop(.22,"#5f4b36");g.addColorStop(1,"#21180f");
  c.fillStyle="#140f0b";c.beginPath();c.moveTo(x-w,sy+6*u);c.quadraticCurveTo(x,sy-34*u,x+w,sy+6*u);c.lineTo(x+w*1.14,H+10);c.lineTo(x-w*1.14,H+10);c.fill();
  for(let i=0;i<7;i++){const a=(i-3)/3.5,b=(i-2)/3.5;c.fillStyle=i%2?"#4b3b2a":"#574532";c.beginPath();c.moveTo(x+a*w*.84,sy+16*u);c.lineTo(x+(b*.84-.012)*w,sy+16*u);c.lineTo(x+(b-.012)*w,H+10);c.lineTo(x+a*w,H+10);c.fill()}
  const sh=c.createLinearGradient(0,sy,0,sy+d*.6);sh.addColorStop(0,"rgba(8,5,3,.75)");sh.addColorStop(1,"rgba(8,5,3,.05)");c.fillStyle=sh;c.fillRect(x-w,sy+10*u,w*2,d);
  c.fillStyle="#0d0a08";c.fillRect(x-w*.9,sy+44*u,w*1.8,30*u);c.fillStyle="#7d6748";c.fillRect(x-w*.9,sy+44*u,w*1.8,22*u);c.fillStyle="#ac936d";c.fillRect(x-w*.9,sy+44*u,w*1.8,4*u);
  if(sven){const im=B.load("characters/sven");if(im){const h=188*u,iw=h*im.naturalWidth/im.naturalHeight,cut=.74;c.imageSmoothingEnabled=true;c.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*cut,x-w*.42-iw/2,sy+56*u-h*cut,iw,h*cut)}}
  c.strokeStyle="#0d0a08";c.lineWidth=20*u;c.beginPath();c.moveTo(x-w*1.14,H+10);c.lineTo(x-w,sy+6*u);c.quadraticCurveTo(x,sy-34*u,x+w,sy+6*u);c.lineTo(x+w*1.14,H+10);c.stroke();c.strokeStyle=g;c.lineWidth=14*u;c.stroke();c.strokeStyle="rgba(226,214,180,.35)";c.lineWidth=2.5*u;c.beginPath();c.moveTo(x-w*1.01,sy+2*u);c.quadraticCurveTo(x,sy-39*u,x+w*1.01,sy+2*u);c.stroke();
 }
 // Ab der zweiten Hilfe zeigt ein Pfeil, wohin das untere Licht soll.
 function cues(c,t,W,sy,u,m){
  const two=m.help>=2&&!r.on;if(r.reeds){c.fillStyle="#f0cf7e";c.font="bold "+Math.round(20*u)+"px AlchText,sans-serif";c.textAlign="center";c.fillText("Schilf. Zieh zurück.",W/2,sy-64*u)}
  if(!two)return;const s=r.x>0?-1:1,[x,y]=near,o=Math.sin(t/240)*5*u;c.strokeStyle="#fff1c9";c.lineWidth=5*u;c.lineCap="round";c.beginPath();const ax=x+s*(44*u+o);c.moveTo(ax-s*12*u,y-11*u);c.lineTo(ax,y);c.lineTo(ax-s*12*u,y+11*u);c.stroke();
 }
 return {start,leave,open,step,draw,help,get boat(){return r},set input(v){held=v?{x:v<0?"L":"R"}:{};steer()}};
})();
