"use strict";
// Hand am Kessel: eine kurze, freiwillige Handlung je Resonanz, der Moment einer Entdeckung und das Gedächtnis für Fehlversuche.
// Ruhe: halten und loslassen. Fluss: gleichmäßig rühren. Impuls: im richtigen Augenblick tippen.
// Gelingen macht den Sud sofort fertig; sehr gutes Gelingen bringt bis zu dreimal am Tag ein wenig mehr. Weglassen und Patzen kosten nichts.
const Kessel=(()=>{
 const DAILY=3,IGNORED=3,BREATH=1400,BREATHS=3,STIR=5000,BEATS=[1200,2000,2600,3500],FALL=800,REST=3200;
 const int=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
 const fresh=()=>({on:true,skip:0,day:0,n:0});
 const normalize=raw=>({on:raw?.on!==false,skip:int(raw?.skip,IGNORED),day:int(raw?.day,1e6),n:int(raw?.n,DAILY)});
 Extend.save("kessel",fresh,normalize);
 const st=()=>shop.kessel||(shop.kessel=fresh());
 const clamp01=v=>Math.max(0,Math.min(1,v)),live=()=>typeof window.matchMedia==="function";
 const calm=()=>live()&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const job=()=>{const d=shop.devices.brew;if(d?.hand!==undefined&&![0,1,2].includes(d.hand))delete d.hand;return d&&d.questId!=="ilvi"&&modes.includes(d.mode)&&!guidedPractice()&&!introActive()?d:null};
 const left=()=>{const k=st();return k.day===shop.day?DAILY-k.n:DAILY};

 // ---------- Regeln (ohne Bild prüfbar) ----------
 // act.t zählt nur die Zeit, in der man den Kessel wirklich sieht.
 let act=null,last=null,opened=0,flash=0;
 const begin=mode=>({mode,t:0,idle:0,points:[],held:false,ring:0,w:0,angle:0,good:0,drag:false,beats:BEATS.map(()=>null),stray:0,note:""});
 const breathPoints=f=>{const e=Math.abs(f-1);return e<.14?1:e<.32?.6:0};
 const beatPoints=ms=>{const e=Math.abs(ms);return e<=130?1:e<=250?.6:0};
 const steady=w=>w>=.45&&w<=1.5;
 function press(a){
  a.idle=0;
  if(a.mode==="Ruhe"){if(a.points.length<BREATHS&&!a.rest){a.held=true;a.ring=0}return null}
  if(a.mode==="Fluss"){a.w=Math.min(2.4,a.w+.45);return null}
  let best=-1;BEATS.forEach((b,i)=>{if(a.beats[i]===null&&(best<0||Math.abs(b-a.t)<Math.abs(BEATS[best]-a.t)))best=i});
  if(a.t<60)return null;// Der erste Tipp eröffnet nur.
  const p=best<0?0:beatPoints(a.t-BEATS[best]);if(!p){a.stray++;return "miss"}a.beats[best]=p;return p===1?"great":"good";
 }
 function release(a){
  a.drag=false;if(a.mode!=="Ruhe"||!a.held)return null;a.held=false;
  if(a.ring<.15){a.ring=0;return null}// Ein bloßer Tipp zählt nicht.
  const p=breathPoints(a.ring);a.points.push(p);a.rest=450;return p===1?"great":p?"good":"miss";
 }
 // Gibt zurück, was gerade geschehen ist, oder "end".
 function step(a,ms){
  a.t+=ms;a.idle+=ms;
  if(a.mode==="Ruhe"){
   if(a.rest){a.rest=Math.max(0,a.rest-ms);if(!a.rest)a.ring=0}
   if(a.held){a.idle=0;a.ring+=ms/BREATH;if(a.ring>1.4)return release(a)}
   return a.points.length>=BREATHS&&!a.rest||a.idle>REST?"end":null;
  }
  if(a.mode==="Fluss"){if(!a.drag||a.t-a.moved>120)a.w*=Math.exp(-ms/(a.drag?350:1400));if(!a.drag)a.angle+=a.w*ms/1000*Math.PI*2*(a.way||1);if(steady(a.w))a.good+=ms;return a.t>=STIR?"end":null}
  let missed=null;BEATS.forEach((b,i)=>{if(a.beats[i]===null&&a.t-b>250){a.beats[i]=0;missed="miss"}});
  return a.t>BEATS.at(-1)+350?"end":missed;
 }
 function score(a){
  if(a.mode==="Ruhe")return total(a.points)/BREATHS;
  if(a.mode==="Fluss")return clamp01(a.good/(STIR-900));
  return clamp01(total(a.beats)/BEATS.length-Math.max(0,a.stray-1)*.15);
 }
 const grade=v=>v>=.82?2:v>=.5?1:0;
 // Das Ergebnis hängt am laufenden Kessel. Ob eine unbekannte Mischung glückt, verrät es nicht.
 function settle(hand){
  const d=job();if(!d||d.hand!==undefined)return null;d.hand=hand;const k=st();k.skip=0;let extra=false;
  if(hand){d.end=Math.min(d.end,Date.now());d.announced=true}
  if(hand===2&&d.kind!=="quest"&&left()>0){
   if(d.kind==="base"&&bagRoom()>0){d.reservedSpace=Math.max(0,Number(d.reservedSpace??d.yield)||0)+1;d.yield++;extra=true}
   if(d.kind==="experiment"){d.rescue=true;extra=true}
   if(extra||d.kind==="base"&&!knownMix(baseRecipe(d.id))){if(k.day!==shop.day){k.day=shop.day;k.n=0}k.n++;d.extra=true}
  }
  return {hand,extra};
 }

 // ---------- Ablauf ----------
 const can=()=>{const d=job();return !!d&&d.hand===undefined&&drawer==="brew"&&near("brew")};
 const el=()=>live()?document.getElementById("kesselView"):null;
 // Selbstabholer warten einen Augenblick, solange man zusieht oder rührt.
 const holds=()=>{const d=job();return !!d&&drawer==="brew"&&(!!act||d.hand===undefined&&Date.now()-opened<9000||d.hand!==undefined&&Date.now()-opened<2600)};
 const busy=()=>!!act;
 Extend.on("brewStart",()=>{last=null;const d=job();if(!d||!st().on||!live()||!near("brew"))return;d.shown=true;openDrawer("brew");opened=Date.now();$("drawerScroll").scrollTop=0;el()?.focus?.({preventScroll:true});run()});
 Extend.on("brewed",d=>{
  if(d.key!=="brew")return;act=null;last=null;
  if(d.kind==="experiment"){const mix=Array.isArray(d.mix)?d.mix:null;let saved=null;if(d.rescue&&mix){saved=mix.find(i=>!isPlant(i)||plantRoom(i)>0)??null;if(saved!==null)s.materials[saved]++}last={mix,mode:d.mode,q:d.q,outcome:d.outcome,id:d.id,saved}}
  const k=st();if(d.shown&&d.hand===undefined&&++k.skip>=IGNORED){k.on=false;k.skip=0;toast("Der Kessel braut ab jetzt allein. Im Kesselfenster kannst du wieder mithelfen.")}
 });
 Extend.action("kessel",id=>{if(id==="on"||id==="off"){st().on=id==="on";st().skip=0;save();renderDrawer(true)}});
 function finish(){
  const a=act;act=null;const r=settle(grade(score(a)));if(!r)return;opened=Date.now();
  if(r.hand){splash(r.hand===2?34:16);flash=1}window.alchemistPlayEffect?.(r.hand===2?"solve":r.hand?"collect":"wrong");save();renderDrawer(true);
 }
 function react(what){
  if(!what||what==="end")return;const a=act,m=a.mode;
  a.note=what==="miss"?{Ruhe:"Kurz übergeschäumt. Atme mit.",Impuls:"Daneben. Der nächste kommt schon."}[m]:what==="great"?{Ruhe:"Genau so.",Impuls:"Genau getroffen!"}[m]:{Ruhe:"Fast am Rand.",Impuls:"Knapp, aber es zischt."}[m];
  if(what!=="miss"){splash(m==="Impuls"?what==="great"?22:12:what==="great"?8:4);flash=Math.max(flash,what==="great"?.9:.5);window.alchemistPlayEffect?.(m)}else window.alchemistPlayEffect?.("wrong");
 }
 function down(){
  if(act){react(press(act));return true}
  if(!can())return false;
  act=begin(job().mode);press(act);window.alchemistPlayEffect?.(act.mode);return true;
 }
 const up=()=>{if(act)react(release(act))};

 // ---------- Fenster ----------
 const PROMPT={Ruhe:["Halte den Kessel gedrückt, bis der Ring den Rand berührt. Dann lass los. Dreimal.","Oder halte die Leertaste."],Fluss:["Rühre im Kreis, ruhig und gleichmäßig, bis der Sud von selbst mitläuft.","Oder tippe die Leertaste im Takt."],Impuls:["Tippe einmal, dann fällt etwas in den Kessel. Tippe wieder, sobald es den Sud trifft. Viermal.","Oder nimm die Leertaste."]};
 const SAID={
  Ruhe:["Etwas ist übergeschäumt. Dem Trank schadet es nicht.","Der Sud atmet ruhig.","Der Sud liegt still wie ein Teich. Selbst der Löffel traut sich nicht."],
  Fluss:["Der Sud ist aus dem Tritt gekommen. Dem Trank schadet es nicht.","Der Sud läuft rund.","Der Sud dreht sich allein weiter. Du hast den Löffel längst weggelegt."],
  Impuls:["Es hat gespritzt, mehr nicht. Dem Trank schadet es nicht.","Der Sud ist wach.","Jeder Schlag saß. Im Regal klirrt etwas Beifall."]};
 const view=label=>'<canvas id="kesselView" tabindex="0" role="button" aria-label="'+label+'"></canvas>';
 function parts(){
  const d=job();let html="";if(!d)return html;
  if(d.hand===undefined)html='<p class="kessel-say" id="kesselSay" role="status">'+PROMPT[d.mode][0]+'</p><p class="caption"><span class="kessel-key">'+PROMPT[d.mode][1]+'</span> <span>Gelingt es, ist der Sud sofort fertig. Du kannst auch einfach warten.</span></p>';
  else html='<p class="kessel-say'+(d.hand?" good":"")+'" id="kesselSay" role="status">'+SAID[d.mode][d.hand]+'</p>'+(d.hand?'<p class="caption"><span>Sofort fertig.</span>'+(d.extra?' <span>'+(d.kind==="base"&&knownMix(baseRecipe(d.id))?"Und ein Elixier mehr im Kessel.":"Und deine ruhige Hand zahlt sich aus: ein Elixier mehr, oder eine gerettete Zutat, falls es misslingt.")+'</span> <span>Heute noch '+left()+'× möglich.</span>':"")+'</p>':"");
  return '<div class="kessel-box">'+view({Ruhe:"Kessel: halten und loslassen",Fluss:"Kessel: gleichmäßig rühren",Impuls:"Kessel: im richtigen Moment tippen"}[d.mode])+html+'</div>';
 }
 // Während der Handlung bleibt das Fenster, wie es ist, damit kein Finger ins Leere greift.
 let whole=null;
 function running(rest){
  if(!job())return rest();if(act&&whole)return whole;
  return whole=parts()+rest();
 }
 const pairOf=mix=>BASE.find(r=>Math.min(r.a,r.b)===Math.min(...mix)&&Math.max(r.a,r.b)===Math.max(...mix));
 // Was bei diesem Paar schon versucht wurde. Nur eigene Versuche, nie ein Hinweis auf Unversuchtes.
 function tries(mix){
  if(TRAINING_MODE||!mix||mix.length!==2||secretMix(...mix))return null;const seen=modes.filter(m=>shop.failedMixes[failureKey(mix,m)]);
  return seen.length?{seen,fits:!!pairOf(mix)}:null;
 }
 function partnerNote(i){
  if(TRAINING_MODE||s.selection.length!==1)return "";const mix=[s.selection[0],i];if(secretMix(...mix))return "";
  const r=pairOf(mix);if(r&&template(r.id))return r.name;const t=tries(mix);return !t?"":t.fits?"Hier regte sich etwas":"Passt nicht dazu";
 }
 const modeNote=m=>{const mix=s.selection;if(mix.length!==2)return "";const r=currentRecipe();if(r&&template(r.id))return "";return tries(mix)?.seen.includes(m)?" ✗":""};
 const optionHTML=()=>guidedPractice()||introActive()?"":'<button type="button" class="btn small secondary kessel-option" data-ui="kessel:'+(st().on?"off":"on")+'" aria-pressed="'+st().on+'">'+(st().on?"☑ Am Kessel mithelfen":"☐ Am Kessel mithelfen")+'</button>';
 function resultHTML(){
  if(!last||!last.mix||TRAINING_MODE||secretMix(...last.mix))return "";const r=pairOf(last.mix),names=last.mix.map(i=>M[i].name),t=tries(last.mix);
  const same=last.mix[0]===last.mix[1],pair=same?"<b>"+names[0]+"</b> <span>mit sich selbst</span>":"<b>"+names[0]+"</b> + <b>"+names[1]+"</b>";
  const got=BYPRODUCTS[last.outcome];
  return '<div class="kessel-box kessel-result">'+view("Blick in den Kessel")+'<span class="eyebrow">DEIN VERSUCH</span><p>'+pair+' · <span>'+last.mode+'</span></p>'
   +(r?'<h3>Da regt sich etwas</h3><p>'+brewSense(last.mode,r.mode)+'</p><p>Die Zutaten passen. Nur die Resonanz noch nicht.</p>':'<h3>Die beiden bleiben sich fremd</h3><p>Hier hilft keine Resonanz. Nimm eine andere Zutat.</p>')
   +(r&&t?'<div class="kessel-tries">'+modes.map(m=>'<span class="'+(t.seen.includes(m)?"no":"")+'"><b>'+m+'</b> <small>'+(t.seen.includes(m)?"✗ versucht":"offen")+'</small></span>').join("")+'</div>':"")
   +'<p class="caption">'+(got?'<span>'+got.icon+" "+got.name+" ×"+last.q+'</span> <span>liegt im Rucksack.</span>':'<span>Notiert. Auch im Kodex unter Fehlversuche.</span>')+(last.saved!==null?' <span>Gerettet:</span> <span>1 × '+M[last.saved].name+'</span>':"")+'</p></div>';
 }

 // ---------- Zeichnung ----------
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixed=(a,b,f)=>a.map((v,i)=>Math.round(v+(b[i]-v)*f)),css=(c,a=1)=>"rgba("+c.join(",")+","+a+")";
 const pics={},pic=n=>{if(!pics[n]){pics[n]=new Image();pics[n].src="assets/"+n+".webp"}return pics[n].complete&&pics[n].naturalWidth?pics[n]:null};
 // Kräftiger als die Symbole, damit man zwei Farben ineinanderlaufen sieht.
 const vivid=c=>{const m=(c[0]+c[1]+c[2])/3;return c.map(v=>Math.max(20,Math.min(255,Math.round(m*.9+(v-m)*2.1))))};
 const DARK=[12,16,20],PALE=[255,244,205];
 let bits=[],swirl=0,frame=0,lastT=0,shown="";
 const cauldron=()=>sl("batch")?{art:"shop-upgraded-v22",x:757,y:149,rx:55,ry:16}:{art:"shop-stock-v21",x:756,y:153,rx:52,ry:19.5};
 function splash(n){if(calm())return;const k=cauldron();for(let i=0;i<n;i++)bits.push({x:k.x+(Math.random()-.5)*k.rx*1.3,y:k.y,vx:(Math.random()-.5)*46,vy:-38-Math.random()*62,life:1,r:.8+Math.random()*1.5,hot:Math.random()<.4});if(bits.length>90)bits.splice(0,bits.length-90)}
 function colors(d){const mix=d?.mix||(last&&!d?last.mix:null);return mix?mix.map(i=>vivid(rgb(M[i].glow))):[[120,232,190],[246,214,128]]}
 function paint(n,dt){
  const box=n.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(box.width*dpr),H=Math.round(box.height*dpr);if(!W||!H)return;if(n.width!==W||n.height!==H){n.width=W;n.height=H}
  const c=n.getContext("2d"),k=cauldron(),z=Math.min(W/136,H/92),t=lastT,quiet=calm(),d=job(),a=act,done=d?.hand!==undefined,after=!d&&last;
  c.setTransform(1,0,0,1,0,0);c.fillStyle="#17110c";c.fillRect(0,0,W,H);c.setTransform(z,0,0,z,W/2-k.x*z,H*.55-k.y*z);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
  const im=pic(k.art);if(im)c.drawImage(im,0,0);
  const prog=d?clamp01((Date.now()-d.start)/Math.max(1,d.end-d.start)):1,cols=colors(d),pairMix=mixed(cols[0],cols[1],.5);
  const heat=a?(a.mode==="Ruhe"?a.ring*.6:a.mode==="Fluss"?Math.min(1,a.w/1.2)*.7:total(a.beats)/4*.8)+flash*.4:done&&d.hand?.55+.15*d.hand+flash*.3:flash*.4+.15;
  let base=pairMix;if(after)base=last.outcome==="slag"?[92,84,76]:last.outcome==="odd"?[150,104,176]:pairMix;
  // Schein an der Wand
  c.save();c.globalCompositeOperation="lighter";let g=c.createRadialGradient(k.x,k.y-6,8,k.x,k.y-6,95);g.addColorStop(0,css(base,after&&last.outcome==="slag"?.05:.16+.3*clamp01(heat)));g.addColorStop(1,css(base,0));c.fillStyle=g;c.fillRect(k.x-120,k.y-110,240,220);c.restore();
  // Der Sud: erst zwei Farben, mit der Zeit eine
  const lift=a?.mode==="Ruhe"?Math.min(1.25,a.ring)*2.2:0,rx=k.rx+lift*.6,ry=k.ry+lift*.35,cy=k.y-lift;
  swirl+=dt*(a?.mode==="Fluss"?0:.35+(done&&d.mode==="Fluss"?d.hand*.9:0));if(a?.mode==="Fluss")swirl=a.angle*.8;
  c.save();c.beginPath();c.ellipse(k.x,cy,rx,ry,0,0,Math.PI*2);c.clip();
  g=c.createRadialGradient(k.x,cy,2,k.x,cy,rx);g.addColorStop(0,css(mixed(base,PALE,.22+.35*clamp01(heat))));g.addColorStop(.55,css(mixed(base,DARK,.18)));g.addColorStop(1,css(mixed(base,DARK,.62)));
  c.save();c.translate(0,cy);c.scale(1,ry/rx);c.translate(0,-cy);c.fillStyle=g;c.fillRect(k.x-rx-2,cy-rx-2,rx*2+4,rx*2+4);
  c.translate(k.x,cy);c.rotate(quiet?0:swirl);c.lineCap="round";const apart=after?(last.outcome==="hint"?.9:.25):1-prog*.75;
  for(let arm=0;arm<4;arm++){c.strokeStyle=css(mixed(cols[arm%2],PALE,.12),.2+.5*apart);c.lineWidth=5.5-(arm>1?2.5:0);c.beginPath();for(let i=0;i<=16;i++){const f=i/16,r=4+f*(rx-7),an=arm*Math.PI/2+f*(a?.mode==="Fluss"?1.4+a.w*1.3:1.7);i?c.lineTo(Math.cos(an)*r,Math.sin(an)*r):c.moveTo(Math.cos(an)*r,Math.sin(an)*r)}c.stroke()}
  c.restore();
  if(after&&last.outcome==="slag"){c.fillStyle="#3b342ecc";for(let i=0;i<9;i++){const an=i*2.4;c.beginPath();c.ellipse(k.x+Math.cos(an)*rx*(.25+i%3*.25),cy+Math.sin(an)*ry*(.25+i%3*.25),9+i%4*2,3+i%3,an,0,Math.PI*2);c.fill()}}
  // Blasen nach Art der Resonanz
  const wild=(d?.mode||last?.mode)==="Impuls"?14:(d?.mode||last?.mode)==="Fluss"?9:6;
  for(let i=0;i<wild+(a?6:0);i++){const f=quiet?.5:(t/(wild>10?700:wild>6?1200:2100)+i*.37)%1,an=i*2.399+Math.floor(t/2100+i*.37),r=Math.sqrt((i*.618)%1)*.88,x=k.x+Math.cos(an)*r*rx,y=cy+Math.sin(an)*r*ry,s2=(.7+f*(wild>10?2.6:2))*(1+clamp01(heat)*.5);c.globalAlpha=f<.85?.75:(1-f)*5*.75;c.strokeStyle=css(mixed(base,PALE,.6));c.lineWidth=.6;c.fillStyle=css(mixed(base,PALE,.3),.5);c.beginPath();c.ellipse(x,y,s2,s2*.72,0,0,Math.PI*2);c.fill();c.stroke()}c.globalAlpha=1;
  // Die Zutaten schwimmen noch, bis sie sich lösen. Eigene, geheime Mischungen zeigen nur Splitter.
  if(d?.mix&&prog<1){const secret=secretMix(...d.mix),p=a?.mode==="Impuls"?0:1-prog;c.textAlign="center";c.font="bold 11px AlchText,sans-serif";c.strokeStyle="#0b1210b0";c.lineWidth=1.6;for(let i=0;i<6&&p;i++){const m=d.mix[i%2],an=i*1.047+(quiet?0:swirl*.9),x=k.x+Math.cos(an)*rx*.58,y=cy+Math.sin(an)*ry*.58+(quiet?0:Math.sin(t/420+i)*.8);c.globalAlpha=Math.min(1,p*1.6);c.fillStyle=M[m].glow;if(secret){c.beginPath();c.arc(x,y,1.6,0,7);c.fill()}else{c.strokeText(M[m].icon,x,y+4);c.fillText(M[m].icon,x,y+4)}}c.globalAlpha=1}
  if(a?.mode==="Impuls"||flash>.02&&d?.mode==="Impuls"){c.strokeStyle=css(PALE,.8*flash);c.lineWidth=1.4;c.beginPath();c.ellipse(k.x,cy,rx*(1.05-flash),ry*(1.05-flash),0,0,Math.PI*2);c.stroke()}
  if(done&&d.hand===2){c.globalCompositeOperation="lighter";for(let i=0;i<12;i++){const tw=quiet?.6:.5+.5*Math.sin(t/260+i*1.9),an=i*2.4;c.fillStyle="rgba(255,232,160,"+(.75*tw)+")";c.fillRect(k.x+Math.cos(an)*rx*((i*.31)%.9),cy+Math.sin(an)*ry*((i*.31)%.9),1.3,1.3)}}
  c.restore();
  // Was die Hand tun soll
  const offer=d&&d.hand===undefined,mode=d?.mode,ring=(f,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(k.x,cy,rx*f,ry*f,0,0,Math.PI*2);c.stroke()};
  if(offer&&mode==="Ruhe"){const f=a?a.ring:quiet?.6:(t/2200)%1,hit=a&&Math.abs(f-1)<.14;ring(1,hit?"#fff3bf":"rgba(240,207,126,.75)",hit?2.4:1.3);if(!a||a.held||a.rest)ring(Math.max(.06,Math.min(1.16,f)),a&&f>1.15?"#ff9a6a":a?"#fff8dd":"rgba(255,248,221,.45)",a?2.2:1.4);
   for(let i=0;i<BREATHS;i++){const p=a?.points[i];c.fillStyle=p===1?"#f0cf7e":p?"#a9d69c":p===0?"#8a5a48":"#0008";c.strokeStyle="#f0cf7e99";c.lineWidth=.6;c.beginPath();c.arc(k.x+(i-1)*9,k.y+k.ry+14,2.6,0,7);c.fill();c.stroke()}}
  if(offer&&mode==="Fluss"){const an=a?a.angle:quiet?.6:t/1000*.95*Math.PI*2,ok=a&&steady(a.w);for(let i=quiet&&!a?1:7;i>0;i--){const b=an-i*.16*(a?.way||1);c.fillStyle=a?(ok?"rgba(255,236,160,":"rgba(240,154,106,")+(.5-i*.06)+")":"rgba(255,248,221,"+(.35-i*.04)+")";c.beginPath();c.ellipse(k.x+Math.cos(b)*rx*.72,cy+Math.sin(b)*ry*.72,2.6,1.7,0,0,7);c.fill()}
   spoon(c,k.x+Math.cos(an)*rx*.72,cy+Math.sin(an)*ry*.72,a?1:.8);
   if(a){const wd=64,x=k.x-wd/2,y=k.y+k.ry+12,at=v=>x+wd*Math.min(1,v/2);c.fillStyle="#000a";c.fillRect(x-1,y-1,wd+2,5);c.fillStyle="#8a7340";c.fillRect(at(.45),y,at(1.5)-at(.45),3);c.fillStyle=ok?"#fff1c9":"#f09a6a";c.fillRect(at(a.w)-1,y-2,2.4,7);c.fillStyle="#a9d69c";c.fillRect(x,y+5.5,wd*clamp01(a.t/STIR),1.3)}}
  if(offer&&mode==="Impuls"){
   if(a)BEATS.forEach((b,i)=>{const f=(a.t-(b-FALL))/FALL,tx=k.x+[-.42,.4,-.1,.18][i]*rx,ty=cy+[.1,.25,.45,-.1][i]*ry;if(a.beats[i]!==null||f<0)return;const u=Math.min(1,f);c.strokeStyle=u>.8?"#fff3bf":"rgba(240,207,126,.8)";c.lineWidth=1.5;const r=4+(1-u)*17;c.beginPath();c.ellipse(tx,ty,r,r*.42,0,0,Math.PI*2);c.stroke();chunk(c,d,i,tx+(1-u)*(i%2?16:-16),ty-(1-u*u)*52,u*3)});
   else{const f=quiet?.55:(t/1500)%1;c.globalAlpha=.55;chunk(c,d,0,k.x,cy-(1-f*f)*46,f*3);c.globalAlpha=1}
   for(let i=0;i<4;i++){const p=a?.beats[i];c.fillStyle=p===1?"#f0cf7e":p?"#a9d69c":p===0?"#8a5a48":"#0008";c.strokeStyle="#f0cf7e99";c.lineWidth=.6;c.beginPath();c.arc(k.x+(i-1.5)*9,k.y+k.ry+14,2.6,0,7);c.fill();c.stroke()}}
  // Dampf und Spritzer
  if(!quiet){const smoke=after?[120,112,110]:base;for(let i=0;i<9;i++){const f=(t/3600+i/9)%1,x=k.x+Math.sin(i*2.1+f*3)*(16+f*14),y=k.y-8-f*62;g=c.createRadialGradient(x,y,0,x,y,7+f*13);g.addColorStop(0,css(mixed(smoke,[255,255,255],.35),(.10+.14*clamp01(heat))*Math.sin(f*Math.PI)));g.addColorStop(1,css(smoke,0));c.fillStyle=g;c.fillRect(x-22,y-22,44,44)}
   bits=bits.filter(b=>{b.life-=dt*1.5;b.vy+=dt*150;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.life<=0||b.vy>0&&b.y>k.y+4)return false;c.fillStyle=b.hot?css(PALE,Math.min(1,b.life*1.5)):css(mixed(base,PALE,.35),Math.min(1,b.life*1.5));c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();return true})}
  c.setTransform(1,0,0,1,0,0);g=c.createRadialGradient(W/2,H*.5,H*.35,W/2,H*.5,W*.62);g.addColorStop(0,"#0000");g.addColorStop(1,"#0b0704c8");c.fillStyle=g;c.fillRect(0,0,W,H);
 }
 function chunk(c,d,i,x,y,rot){const m=d.mix?.[i%2],secret=d.mix&&secretMix(...d.mix);c.save();c.translate(x,y);c.rotate(rot*.5);c.fillStyle=m===undefined?"#f0cf7e":M[m].glow;c.shadowColor=c.fillStyle;c.shadowBlur=10;if(m===undefined||secret){c.fillRect(-2.6,-2.6,5.2,5.2)}else{c.font="bold 13px AlchText,sans-serif";c.textAlign="center";c.fillText(M[m].icon,0,4.5)}c.restore()}
 function spoon(c,x,y,alpha){c.save();c.globalAlpha=alpha;c.lineCap="round";c.strokeStyle="#2a1a0e";c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(x+13,y-44);c.stroke();c.strokeStyle="#a8743f";c.lineWidth=3.2;c.stroke();c.strokeStyle="#d9a768";c.lineWidth=1;c.beginPath();c.moveTo(x+.2,y-3);c.lineTo(x+12.4,y-43);c.stroke();c.restore()}
 function say(){
  const n=document.getElementById("kesselSay");if(!n||!act)return;const a=act;let text=a.note;
  if(a.mode==="Fluss")text=a.w>1.5?"Langsamer, es schwappt.":a.w<.45?"Etwas schneller, der Sud wird träge.":"Gut so, genau dieses Tempo.";
  else if(a.mode==="Ruhe"&&a.held)text=Math.abs(a.ring-1)<.14?"Jetzt loslassen":"Halten …";
  else if(a.mode==="Ruhe"&&!a.rest)text="Noch einmal halten.";else if(a.mode==="Impuls"&&!text)text="Gleich fällt etwas …";
  if(text&&text!==shown){shown=text;n.textContent=text}
 }
 function turn(now){
  frame=0;const n=el();if(!n){act=null;bits=[];return}
  const ms=Math.min(60,Math.max(0,now-lastT));lastT=now;flash*=Math.exp(-ms/420);
  if(act&&!can()){act=null}
  if(act){const r=step(act,ms);if(r==="end")finish();else{react(r);say()}}else shown="";
  const view=el();if(view)paint(view,ms/1000);run();
 }
 function run(){if(!frame&&live()&&el())frame=requestAnimationFrame(turn)}
 Extend.on("tick",run);
 // Auch der Kessel im Laden merkt, dass jemand rührt.
 Extend.draw("shopFloor",c=>{const d=job(),v=Math.max(flash,act?.35:0,d?.hand===2&&Date.now()>=d.end?.3:0);if(v<.03)return;const g=c.createRadialGradient(757,150,6,757,150,150);g.addColorStop(0,"rgba(255,232,160,"+.6*v+")");g.addColorStop(1,"rgba(255,232,160,0)");c.globalCompositeOperation="lighter";c.fillStyle=g;c.fillRect(600,0,320,300)});

 // ---------- Eingabe ----------
 const spot=e=>{const b=el().getBoundingClientRect(),k=cauldron(),z=Math.min(b.width/136,b.height/92);return Math.atan2((e.clientY-b.top-b.height*.55)/(z*k.ry),(e.clientX-b.left-b.width/2)/(z*k.rx))};
 let finger=null;
 if(live()){
  document.addEventListener("pointerdown",e=>{if(e.target?.id!=="kesselView"||finger!==null||e.button)return;if(!down())return;e.preventDefault();e.target.focus?.({preventScroll:true});finger={id:e.pointerId,a:spot(e),t:performance.now(),moved:0};try{e.target.setPointerCapture(e.pointerId)}catch{}});
  document.addEventListener("pointermove",e=>{if(finger?.id!==e.pointerId||!act||act.mode!=="Fluss"||!el())return;const a=spot(e),now=performance.now(),dt=now-finger.t;if(dt<12)return;let da=a-finger.a;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;finger.a=a;finger.t=now;finger.moved+=Math.abs(da);if(finger.moved<.25)return;
   act.drag=true;act.moved=act.t;act.way=Math.abs(da)>.01?Math.sign(da):act.way;const v=Math.abs(da)/(Math.PI*2)/(dt/1000),f=1-Math.exp(-dt/130);act.w+=(Math.min(3,v)-act.w)*f;act.angle=a;});
  for(const type of ["pointerup","pointercancel"])document.addEventListener(type,e=>{if(finger?.id!==e.pointerId)return;finger=null;up()});
  let keyDown=false;
  window.addEventListener("keydown",e=>{
   if(finding){if(e.key==="Tab"){e.preventDefault()}else if([" ","Enter","Escape","e","E"].includes(e.key)&&!e.repeat){e.preventDefault();closeFind()}e.stopImmediatePropagation();return}
   const n=el();if(!n||e.ctrlKey||e.metaKey||e.altKey||$("modal").open||e.key!==" "&&!(e.key==="Enter"&&e.target===n))return;if(e.target!==n&&e.target?.closest?.("button,a,input,select,textarea,summary"))return;
   if(!act&&!can())return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!keyDown){keyDown=true;down()}},true);
  window.addEventListener("keyup",e=>{if(keyDown&&(e.key===" "||e.key==="Enter")){keyDown=false;e.preventDefault();up()}},true);
  window.addEventListener("blur",()=>{keyDown=false;finger=null;up()});
 }

 // ---------- Der Augenblick einer Entdeckung ----------
 let finding=null,seed=0;
 const showing=()=>!!finding;
 const tint=r=>r.glow||r.color||["#7dbb89","#e5bd64","#a38bbd","#91c7cd","#dc8875","#d7dd92"][r.id%6];
 function discovery(r,qty,won){
  if(!live()||!world||TRAINING_MODE||introActive()||guidedPractice()||backgroundTick||document.hidden)return false;
  const own=isBase(r.id)&&!template(r.id),n0=s.known.length+shop.discovered.length,node=document.createElement("div");closeFind();
  node.id="kesselFund";node.setAttribute("role","dialog");node.setAttribute("aria-modal","true");node.setAttribute("aria-labelledby","kesselFundName");
  node.innerHTML='<div class="fund-card"><canvas width="640" height="560" aria-hidden="true"></canvas><div class="fund-text"><small>'+(isBase(r.id)?"Neue Entdeckung":"Neues Meisterelixier")+'</small><h2 id="kesselFundName">'+r.name+'</h2><p>'+(own?"Deine eigene Entdeckung. Kein Buch kennt sie, also merk sie dir gut.":r.desc||"")+'</p><p class="fund-won"><span>'+qty+" × hergestellt"+'</span>'+(won?" · <span>"+won+"</span>":"")+'</p><p class="caption"><span>'+n0+" / "+ITEMS.length+'</span> <span>Elixiere entdeckt</span></p><button type="button" class="btn">Weiter</button></div></div>';
  document.body.appendChild(node);world.keys?.clear?.();finding={node,r,t0:performance.now(),sound:false,own};seed=Math.random()*9;node.addEventListener("click",e=>{if(performance.now()-finding?.t0>700)closeFind();e.stopPropagation()});node.addEventListener("pointerdown",e=>e.stopPropagation());node.querySelector("button").focus({preventScroll:true});
  if(calm())node.classList.add("lit");requestAnimationFrame(shine);return true;
 }
 function closeFind(){if(!finding||performance.now()-finding.t0<350)return;finding.node.remove();finding=null;flushNotices();Celebration.refresh();el()?.focus?.({preventScroll:true})}
 function shine(now){
  const f=finding;if(!f)return;const c=f.node.querySelector("canvas").getContext("2d"),quiet=calm(),t=quiet?9000:now-f.t0,col=rgb(tint(f.r)),x=320,y=372,hush=clamp01(t/850),out=clamp01((t-850)/700),ease=1-Math.pow(1-out,3);
  if(t>850&&!f.sound){f.sound=true;f.node.classList.add("lit");window.alchemistPlayCelebration?.()}
  c.clearRect(0,0,640,560);const glow=(r,a,k=col)=>{const g=c.createRadialGradient(x,y-60*ease,2,x,y-60*ease,r);g.addColorStop(0,css(mixed(k,PALE,.35),a));g.addColorStop(1,css(k,0));c.fillStyle=g;c.fillRect(0,0,640,560)};
  // Erst wird es still und das Licht zieht sich zusammen, dann geht es auf.
  if(!out){for(let i=0;i<26;i++){const an=i*2.399+seed,r=(1-hush)*(150+(i*37)%130)+6;c.fillStyle=css(i%3?col:PALE,.3+.6*hush);c.beginPath();c.arc(x+Math.cos(an)*r,y-10+Math.sin(an)*r*.7,2+(i%3),0,7);c.fill()}glow(40+30*hush,.9*hush)}
  else{
   c.save();c.translate(x,y-70);c.rotate(quiet?0:t/9000);c.globalCompositeOperation="lighter";for(let i=0;i<14;i++){c.rotate(Math.PI/7);const len=(210+(i%3)*45)*ease,g=c.createLinearGradient(0,0,len,0);g.addColorStop(0,css(mixed(col,PALE,.5),.34));g.addColorStop(1,css(col,0));c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(len,-len*.07);c.lineTo(len,len*.07);c.fill()}c.restore();
   glow(250,.55*ease);if(t<1150){c.fillStyle="rgba(255,250,225,"+(1-(t-850)/300)*.75+")";c.fillRect(0,0,640,560)}
   const flask=Puzzles.flask(tint(f.r)),h=250*(.55+.45*ease),w=h*81/110,fy=y+60-ease*26+(quiet?0:Math.sin(t/700)*5);c.fillStyle="#0007";c.beginPath();c.ellipse(x,y+78,76*ease,13*ease,0,0,7);c.fill();c.globalAlpha=Math.min(1,out*3);if(flask){c.imageSmoothingQuality="high";c.drawImage(flask,x-w/2,fy-h,w,h)}
   c.font="bold 54px AlchText,sans-serif";c.textAlign="center";c.fillStyle="#fff6d8";c.shadowColor="#0009";c.shadowBlur=8;c.fillText(f.r.icon,x,fy-h*.2);c.shadowBlur=0;c.globalAlpha=1;
   if(!quiet)for(let i=0;i<34;i++){const p=((t-850)/(1900+(i%5)*300)+i*.13)%1,an=i*2.399+seed,r=40+p*(190+(i%4)*40);c.fillStyle=css(i%2?PALE:col,(1-p)*.9*ease);c.beginPath();c.arc(x+Math.cos(an)*r,y-70+Math.sin(an)*r*.85+p*p*60,1.5+(i%3),0,7);c.fill()}
  }
  if(!(quiet&&Puzzles.flask(tint(f.r))))requestAnimationFrame(shine);
 }
 Extend.test("Entdeckung am Kessel zeigen",()=>{closeDrawer();discovery(ITEMS[13],2,"+25 EP")});
 return {fresh,normalize,begin,press,release,step,score,grade,settle,running,resultHTML,optionHTML,partnerNote,modeNote,discovery,showing,holds,busy,left,STIR,BEATS,BREATH,get act(){return act},get last(){return last}};
})();
