"use strict";
// Lichterabend: alle sechs Tage ein freiwilliger Abend auf dem Dorfplatz.
// Fünf Gäste beschreiben, was ihnen fehlt. Man gibt, was man im Rucksack hat. Nichts drängt, nichts kostet Ruf.
// Ab dem zweiten Mal hat jeder Abend ein eigenes Motto mit einer kleinen Besonderheit.
const Lights=(()=>{
 const FIRST=10,EVERY=6,GUESTS=5,TRAIT_CHOICES=["beruhigt","klärt","wärmt","kühlt"];
 const MOTTOS=[
  {id:"laternen",name:"Laternenabend",text:"Einmal in sechs Tagen hängt das Dorf Laternen auf. Heute verkaufst du nicht. Du hörst zu."},
  {id:"tausch",name:"Tauschabend",text:"Heute zählt Gold nur halb. Bezahlt wird mit dem, was in den Manteltaschen steckt."},
  {id:"masken",name:"Abend der Masken",text:"Heute trägt jeder eine Maske aus Papier. Man darf raten, wer darunter steckt. Man darf sich auch irren."},
  {id:"dunkel",name:"Die dunkle Stunde",text:"Alle Laternen sind aus. So ist es Brauch. Jeder Gast, der etwas von dir bekommt, zündet eine wieder an."},
  {id:"geschichte",name:"Abend der einen Geschichte",text:"Heute erzählt das ganze Dorf zusammen eine Geschichte. Zwischen den Gästen bist du an der Reihe."}];
 const AGAIN=["masken","geschichte","tausch","dunkel"];
 const MASKS=[
  {who:"Nahla",mask:"Fuchs",color:"#c96a35",ear:"spitz",clue:"Der Fuchs rechnet beim Reden an den Fingern mit."},
  {who:"Bran",mask:"Bär",color:"#7b5233",ear:"rund",clue:"Der Bär klopft prüfend gegen den Stand und nickt."},
  {who:"Lior",mask:"Eule",color:"#9a865f",ear:"feder",clue:"Die Eule erklärt dir, welche Abkürzung sie hierher genommen hat. Es dauert."},
  {who:"Mira",mask:"Maus",color:"#a7a2a8",ear:"rund",clue:"Die Maus grüßt zuerst eine Schnecke. Dann dich."},
  {who:"Yara",mask:"Hase",color:"#d9c7a8",ear:"lang",clue:"Vom Hasen rieselt Mehl.",met:"yara"},
  {who:"Tarek",mask:"Hirsch",color:"#a3703f",ear:"geweih",clue:"Der Hirsch ist außer Atem und beendet deinen … genau.",met:"tarek"},
  {who:"Dorian",mask:"Wolf",color:"#6d7480",ear:"spitz",clue:"Der Wolf zählt die Flaschen auf deinem Tisch. Zweimal.",met:"dorian"},
  {who:"Noor",mask:"Katze",color:"#3d3f55",ear:"spitz",clue:"Die Katze sieht nach, ob hinter dir alles ruhig ist.",met:"noor"},
  {who:"Celia",mask:"Elster",color:"#39465a",ear:"feder",clue:"Die Elster schreibt sich auf die Hand, was du sagst.",met:"celia"}];
 const TALE=[
  {ask:"„Es war einmal …“, sagt jemand am Rand des Platzes und sieht dich an.",say:["ein Fuchs, der fand eine Tür ohne Haus.","eine Tür ohne Haus, die fand ein Fuchs."]},
  {ask:"„Und was war dahinter?“",say:["Dahinter war es Winter, und jemand hatte für zwei gedeckt.","Dahinter lag derselbe Platz. Nur kannten ihn dort schon alle."]},
  {ask:"„Und dann?“, fragt ein Kind, das längst schlafen sollte.",say:["Er ließ die Tür einen Spalt offen. Man weiß ja nie.","Er ging zurück und verriet es keinem. Deshalb erzählen wir es heute."]}];
 const STRANGER={bottle:["Eine Flasche schenken","Er hält die Flasche gegen den Himmel. Wo er hinsieht, geht ein Stern an. Vielleicht war der auch schon vorher da.",10],lamp:["Dein eigenes Licht abgeben","Jetzt steht er im Licht und du im Dunkeln. Man sieht nur Schuhe. Nasse. Morgens hängt dein Licht wieder am Haken, geputzt.",6],ask:["Fragen, wer da ist","„Ich war letztes Mal auch schon da“, sagt er. Du zählst nach. Er hat recht.",4]};
 const int=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({last:0,count:0,run:null,trait:"",traitDay:0,told:0,tale:[]});
 const taleOf=raw=>(Array.isArray(raw)?raw:[]).slice(0,3).filter(x=>x===0||x===1);
 // Eine offene Zwischenfrage muss zum Motto und zum Stand des Abends passen.
 function repair(l){const r=l.run,m=mottoAt(l.count).id;if(r.ask==="who"&&(m!=="masken"||!r.guests[r.i]||!maskBy(r.guests[r.i].name))||r.ask==="tale"&&(m!=="geschichte"||r.tale.length>2))r.ask="";if(m!=="dunkel")r.extra=0;if(m!=="geschichte")r.tale=[]}
 const mottoAt=n=>MOTTOS[n]||MOTTOS.find(m=>m.id===AGAIN[(n-MOTTOS.length)%AGAIN.length]);
 const maskOf=who=>MASKS.find(m=>m.who===who),maskBy=mask=>MASKS.find(m=>m.mask===mask);
 function normalize(raw){
  const l=fresh();if(!raw||typeof raw!=="object")return l;l.last=int(raw.last);l.count=int(raw.count);l.told=int(raw.told);l.tale=taleOf(raw.tale);
  if(TRAIT_CHOICES.includes(raw.trait)){l.trait=raw.trait;l.traitDay=int(raw.traitDay)}
  const r=raw.run;if(r&&Array.isArray(r.guests)){const guests=r.guests.filter(g=>g&&typeof g.name==="string"&&WISHES.some(w=>w.id===g.wish)).slice(0,GUESTS).map(g=>({name:g.name.slice(0,30),wish:g.wish}));if(guests.length)l.run={day:int(r.day),i:Math.min(guests.length,int(r.i)),guests,good:Math.min(GUESTS,int(r.good)),gold:int(r.gold),reply:typeof r.reply==="string"?r.reply.slice(0,300):"",ask:["who","tale"].includes(r.ask)?r.ask:"",right:Math.min(GUESTS,int(r.right)),lit:Math.min(GUESTS,int(r.lit)),extra:Math.min(2,int(r.extra)),tale:taleOf(r.tale)};if(l.run)repair(l)}
  return l;
 }
 const state=()=>shop.lights||(shop.lights=fresh());
 const motto=()=>mottoAt(state().count);
 const isDay=(day=shop.day)=>day>=FIRST&&(day-FIRST)%EVERY===0;
 const nextDay=()=>shop.day<FIRST?FIRST:shop.day+((EVERY-(shop.day-FIRST)%EVERY)%EVERY||(state().last===shop.day?EVERY:0));
 const today=()=>!TRAINING_MODE&&!introActive()&&isDay()&&state().last!==shop.day&&!Mission.active(shop)&&!Night.active(shop);
 const open=()=>today()&&!!shop.evening;
 const trait=day=>{const l=shop.lights;return l&&l.trait&&l.traitDay===day?l.trait:""};
 function guests(){
  const pool=WISHES.filter(w=>w.want.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))),names=customerNames.filter(n=>!Object.values(PEOPLE).some(p=>p.name===n)&&n!=="Mira"),k=state().count;
  if(motto().id==="masken"){const known=MASKS.filter(m=>!m.met||Folk.person(m.met).step>0);return Array.from({length:Math.min(GUESTS,known.length)},(_,i)=>({name:known[(k+i*(known.length%2?2:1))%known.length].mask,wish:pool[(k*2+i)%pool.length].id})).filter((g,i,l)=>l.findIndex(z=>z.name===g.name)===i)}
  return Array.from({length:Math.min(GUESTS,Math.max(3,pool.length))},(_,i)=>({name:names[(k*3+i*2+shop.day)%names.length],wish:pool[(k*2+i)%pool.length].id})).filter((g,i,l)=>l.findIndex(z=>z.name===g.name)===i);
 }
 function begin(){if(!open())return false;const l=state();if(l.run?.day!==shop.day)l.run={day:shop.day,i:0,guests:guests(),good:0,gold:0,reply:"",ask:"",right:0,lit:0,extra:0,tale:[]};return true}
 const guest=()=>{const r=state().run;return r&&r.day===shop.day?r.guests[r.i]||null:null};
 const REPLY={perfect:["Oh. Genau so fühlt sich ein guter Abend an.","Das ist es. Ich wusste nicht, dass es das gibt.","Jetzt kann das Fest anfangen."],fitting:["Das hilft ein Stück. Den Rest macht die Musik.","Nicht ganz, aber ich nehme es gern."],wrong:["Hm. Hübsche Flasche jedenfalls.","Das war lieb gemeint. Ich halte sie einfach ins Licht."]};
 function give(id){
  const g=guest(),r=state().run;if(!g||r.ask||!open()||drawer!=="lights"||!ITEMS[id]||bag(id)<1)return null;
  const w=WISHES.find(x=>x.id===g.wish),result=Folk.judge(w.want,id),full=Math.max(1,Math.round(customerValue(ITEMS[id])*({perfect:1.25,fitting:.9,wrong:.5})[result])),goods=motto().id==="tausch"?swap(full):null,gold=goods?Math.ceil(full/2):full;
  changeBag(id,-1);s.sold++;s.gold+=gold;amountLedger("income",gold);s.xp+=3;r.gold+=gold;if(result==="perfect"){r.good++;shop.rep++}
  if(goods)s.materials[goods.id]=(s.materials[goods.id]||0)+goods.q;r.lit++;
  r.reply=g.name+": „"+REPLY[result][(r.i+shop.day)%REPLY[result].length]+"“ +"+gold+" Gold"+(goods?" · "+goods.q+" × "+M[goods.id].name+" aus der Manteltasche":"");next();return result;
 }
 // Beim Tauschen kommt die andere Hälfte des Werts als Rohstoff zurück, nie mehr.
 function swap(full){const pool=M.map((_,i)=>i).filter(i=>unlocked(i)&&!Forest.isMaterial(i)&&(!isPlant(i)||plantRoom(i)>0)&&Village.marketPrice(i,1)<=full/2);if(!pool.length)return null;const r=state().run,id=pool[(r.i*3+shop.day)%pool.length],q=Math.min(5,Math.floor(full/2/Village.marketPrice(id,1)),isPlant(id)?plantRoom(id):5);return q>0?{id,q}:null}
 // Nach jedem Gast: erst die Besonderheit des Abends, dann der nächste.
 function next(){
  const r=state().run,m=motto().id;if(m==="masken"){r.ask="who";save();return}
  r.i++;if(m==="geschichte"&&r.tale.length<3&&r.i<=3)r.ask="tale";if(m==="dunkel"&&!guest()&&!r.extra)r.extra=1;save();
 }
 const live=()=>open()&&drawer==="lights"&&state().run?.day===shop.day;
 const choices=g=>{const a=MASKS.findIndex(m=>m.mask===g.name),n=MASKS.length,l=[a,(a+2+shop.day%3)%n,(a+5+shop.day%2)%n];return l.map((_,i)=>MASKS[l[(i+shop.day+a)%3]].who)};
 function guess(who){
  const r=state().run,g=guest();if(!live()||r.ask!=="who"||!g)return false;const m=maskBy(g.name),ok=m?.who===who;if(!m||!choices(g).includes(who))return false;
  if(ok){r.right++;s.rp+=3}r.reply=ok?"Die Maske bleibt auf. Aber darunter lacht jemand, und das Lachen kennst du. +3 Forschung":"Die Maske schüttelt langsam den Kopf. Wer es war, erfährst du heute nicht.";r.ask="";r.i++;updateHUD();save();return ok?"right":"wrong";
 }
 function tell(i){const r=state().run;if(!live()||r.ask!=="tale"||!TALE[r.tale.length]?.say[i])return false;r.tale.push(i);r.ask="";r.reply="Ein Murmeln geht über den Platz. So also war das.";save();return true}
 const story=t=>t.length===3?"Es war einmal "+t.map((x,i)=>TALE[i].say[x]).join(" "):"";
 function stranger(k){
  const r=state().run,x=STRANGER[k];if(!live()||r.extra!==1||!x)return false;
  if(k==="bottle"){const it=ITEMS.filter(z=>bag(z.id)>0).sort((a,b)=>a.price-b.price)[0];if(!it)return false;changeBag(it.id,-1)}
  s.rp+=x[2];r.extra=2;r.reply=x[1]+" +"+x[2]+" Forschung";updateHUD();save();return true;
 }
 function pass(){const r=state().run;if(!guest()||r.ask||!open()||drawer!=="lights")return false;r.reply="Du schenkst ein Glas warmen Tee ein. Das ist auch etwas.";next();return true}
 function hang(t){
  const l=state(),r=l.run;if(!open()||!r||guest()||r.ask||r.extra===1||!TRAIT_CHOICES.includes(t)||!available().includes(t))return false;
  l.trait=t;l.traitDay=shop.day+1;l.last=shop.day;if(motto().id==="geschichte"&&r.tale.length===3)l.tale=r.tale.slice();l.count++;const bonus=r.good>=4?25:r.good>=2?12:5;s.rp+=bonus;l.run=null;
  change("Lichterabend: "+r.good+" Gäste genau verstanden · +"+bonus+" Forschung · Morgen bringt mehr, was "+t+".",null,null,true);closeDrawer();return true;
 }
 const available=()=>TRAIT_CHOICES.filter(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)));
 function html(){
  if(!open())return '<div class="empty">Der Platz ist leer. Der nächste Lichterabend ist an Tag '+nextDay()+'.</div>';
  begin();const r=state().run,g=guest(),dots='<p class="lights-dots" aria-label="Gast '+Math.min(r.i+1,r.guests.length)+' von '+r.guests.length+'">'+r.guests.map((_,i)=>'<i class="'+(i<r.i?"done":i===r.i?"now":"")+'"></i>').join("")+'</p>';
  const head='<div class="campaign-hero lights-hero"><span class="eyebrow">LICHTERABEND · '+motto().name+'</span><h3>'+(g?"Gast "+(r.i+1)+" von "+r.guests.length:"Die letzten Lichter")+'</h3>'+dots+(r.reply?'<p role="status">'+r.reply+'</p>':'<p>'+motto().text+'</p>')+'</div>';
  if(r.ask==="tale"){const q=TALE[r.tale.length];return head+'<h3>Erzähl weiter</h3><p class="lights-tale">'+q.ask+'</p>'+q.say.map((t,i)=>uiButton("lighttell:"+i,(r.tale.length?"":"… ")+t,false,"block secondary")).join("")}
  if(r.ask==="who")return head+'<div class="selected-order lights-guest">'+maskSVG(maskBy(g.name))+'<div><strong>'+g.name+'</strong><p class="wish-text">'+maskBy(g.name).clue+'</p></div></div><h3>Wer steckt darunter?</h3>'+choices(g).map(n=>uiButton("lightguess:"+n,n,false,"block secondary")).join("");
  if(!g&&r.extra===1)return head+'<h3>Ein Gast zu viel</h3><p class="lights-tale">Du hast mitgezählt. Alle waren da. Trotzdem steht noch jemand vor dem Stand, genau dort, wo das Licht aufhört. „Ich nehme, was übrig ist.“</p>'+Object.entries(STRANGER).map(([k,x])=>uiButton("lightstranger:"+k,x[0],k==="bottle"&&!bagCount(),"block secondary")).join("");
  if(!g)return head+(motto().id==="masken"?'<p>Erkannt: '+r.right+' von '+r.guests.length+'. Beim Gehen hängt jemand seine Maske an deinen Stand.</p>':"")+(story(r.tale)?'<p class="lights-tale">„'+story(r.tale)+'“</p>':"")+'<h3>Welches Licht hängst du auf?</h3><p>'+(r.good>=4?"Die Leute bleiben noch, obwohl die Musik schon aus ist.":r.good>=2?"Ein paar Gäste winken dir vom Brunnen aus zu.":"Es war ein stiller Abend. Auch das ist einer.")+' Deine Laterne bestimmt, worüber das Dorf morgen redet.</p>'+available().map(t=>uiButton("lighthang:"+t,({"beruhigt":"Grünes Licht · was beruhigt","klärt":"Weißes Licht · was klärt","wärmt":"Rotes Licht · was wärmt","kühlt":"Blaues Licht · was kühlt"})[t],false,"block secondary")).join("")+'<p class="caption">Morgen bringt die gewählte Wirkung 15 % mehr.</p>';
  const w=WISHES.find(x=>x.id===g.wish),have=ITEMS.filter(x=>bag(x.id)>0);
  return head+'<div class="selected-order lights-guest">'+(maskBy(g.name)?maskSVG(maskBy(g.name)):'<img src="'+Characters.src(g.name)+'" alt="">')+'<div><strong>'+g.name+'</strong><p class="wish-text">„'+w.text+'“</p></div></div><h3>Aus deinem Rucksack</h3>'
   +(have.length?have.map(x=>row(x.icon,x.name+" ×"+bag(x.id),effectText(x.id),uiButton("lightgive:"+x.id,"Geben",false,"small"))).join(""):'<div class="empty">Dein Rucksack ist leer. Du kannst Elixiere holen und wiederkommen. Der Abend wartet.</div>'+uiButton("go:shelf","Zur Auslage",false,"block secondary"))
   +uiButton("lightpass","Nur Tee anbieten",false,"block ghost");
 }
// Papiermasken: einmal als Bild im Fenster, einmal auf dem Platz.
 const SHAPES={spitz:"M-30-8L-27-43L-8-25ZM30-8L27-43L8-25Z",rund:"M-37-27a13 13 0 1 0 26 0a13 13 0 1 0-26 0ZM11-27a13 13 0 1 0 26 0a13 13 0 1 0-26 0Z",lang:"M-22-18Q-30-66-15-64Q-4-58-6-24ZM22-18Q30-66 15-64Q4-58 6-24Z",geweih:"M-12-24L-18-44L-34-52L-19-50L-18-64L-12-47L-4-27ZM12-24L18-44L34-52L19-50L18-64L12-47L4-27Z",feder:"M-28-12L-36-38L-22-27L-18-44L-6-26ZM28-12L36-38L22-27L18-44L6-26Z"},FACE="M-32-14Q0-36 32-14Q34 12 0 32Q-34 12-32-14Z";
 const maskSVG=m=>'<svg class="lights-mask" viewBox="-44 -70 88 108" aria-hidden="true"><g stroke="#2b1a10" stroke-width="3" stroke-linejoin="round" fill="'+m.color+'"><path d="'+SHAPES[m.ear]+'"/><path d="'+FACE+'"/></g><path d="M-16 8Q0 0 16 8Q10 27 0 31Q-10 27-16 8Z" fill="#f5ead0"/><path d="M-22-6q8-8 15 2q-8 6-15-2ZM22-6q-8-8-15 2q8 6 15-2Z" fill="#1a110c"/><path d="M-5 11h10L0 18Z" fill="#2b1a10"/></svg>';
 const paths=new Map();
 function drawMask(c,x,y,m,k=1){
  if(!m||typeof Path2D==="undefined")return;const p=d=>paths.get(d)||paths.set(d,new Path2D(d)).get(d);c.save();c.translate(x,y);c.scale(k,k);c.strokeStyle="#2b1a10";c.lineWidth=3;c.lineJoin="round";c.fillStyle=m.color;
  for(const d of [SHAPES[m.ear],FACE]){c.fill(p(d));c.stroke(p(d))}c.fillStyle="#f5ead0";c.fill(p("M-16 8Q0 0 16 8Q10 27 0 31Q-10 27-16 8Z"));c.fillStyle="#1a110c";c.fill(p("M-22-6q8-8 15 2q-8 6-15-2ZM22-6q-8-8-15 2q8 6 15-2ZM-5 11h10L0 18Z"));c.restore();
 }
 // Buden, Lichterketten und Abendrot auf dem Platz. In der dunklen Stunde brennt nur, was Gäste angezündet haben.
 function draw(c,t){
  if(!open())return;const m=motto().id,run=state().run?.day===shop.day?state().run:null,dark=m==="dunkel",share=dark?(run?.lit||0)/GUESTS:1;let no=0;
  c.save();c.fillStyle=dark?"rgba(10,9,30,"+(.68-.36*share).toFixed(2)+")":"#14122e5c";c.fillRect(0,0,WORLD_W,WORLD_H);
  const lamp=(x,y,col,i)=>{const s=Math.sin(t/900+i)*3,on=!dark||no++%5<Math.round(share*5);if(on){const g=c.createRadialGradient(x+s,y,2,x+s,y,64);g.addColorStop(0,col+"b0");g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-70,y-70,140,140)}c.fillStyle=on?col:"#3a3442";c.beginPath();if(m==="geschichte")c.rect(x+s-9,y-12,18,24);else c.ellipse(x+s,y,9,12,0,0,7);c.fill();if(m==="geschichte"){c.strokeStyle="#6b4426";c.lineWidth=1.4;for(let k=0;k<4;k++){c.beginPath();c.moveTo(x+s-5,y-7+k*5);c.lineTo(x+s+(k%2?2:5),y-7+k*5);c.stroke()}}c.fillStyle="#3b2818";c.fillRect(x+s-6,y-15,12,4)};
  c.strokeStyle="#2a1c12";c.lineWidth=2.5;const cols=m==="geschichte"?["#ffe9b0","#f6dca0","#ffe2c0","#f2e3bc","#ffeec8"]:["#ffcf6b","#ff9a6a","#9ad8ff","#b8f0a0","#ffe9b0"];
  for(const [x0,x1,y] of [[90,700,400],[700,1420,392]]){c.strokeStyle="#2a1c12";c.lineWidth=2.5;c.beginPath();c.moveTo(x0,y-60);c.quadraticCurveTo((x0+x1)/2,y+40,x1,y-60);c.stroke();for(let i=1;i<7;i++){const f=i/7,x=x0+(x1-x0)*f,yy=y-60+200*f*(1-f)*.5*2;if(m==="masken"&&i%2===0)drawMask(c,x+Math.sin(t/900+i)*3,yy+16,MASKS[(i/2+(x0>100?3:0))%MASKS.length],.5);else if(m==="tausch"&&i%2===0)ware(c,x+Math.sin(t/900+i)*3,yy+4,(i/2+(x0>100?2:0))%4);else lamp(x,yy+8,cols[i%5],i+x0)}}
  const x=880,y=640;c.fillStyle="#0007";c.beginPath();c.ellipse(x,y+4,100,20,0,0,7);c.fill();c.fillStyle="#6a4326";c.fillRect(x-84,y-62,168,62);c.fillStyle="#83562f";c.fillRect(x-90,y-72,180,14);c.strokeStyle="#3d2614";c.lineWidth=3;c.strokeRect(x-84,y-62,168,62);for(const p of [-82,74]){c.fillStyle="#4e311c";c.fillRect(x+p,y-178,9,112)}
  const cloth={laternen:"#8c3f34",tausch:"#4f7d5a",masken:"#7a4a8c",dunkel:"#2d3050",geschichte:"#3f6a8c"}[m];for(let i=0;i<6;i++){c.fillStyle=i%2?"#e8d6ae":cloth;c.beginPath();c.moveTo(x-96+i*32,y-184);c.lineTo(x-64+i*32,y-184);c.lineTo(x-64+i*32,y-150);c.quadraticCurveTo(x-80+i*32,y-138,x-96+i*32,y-150);c.closePath();c.fill()}
  for(let i=0;i<5;i++)lamp(x-56+i*28,y-88,cols[i],i);
  // Der Gast, den keiner gezählt hat: nur ein Umriss am Rand des Lichts.
  if(run?.extra===1){const gx=760,gy=655;c.globalAlpha=.82;c.fillStyle="#07060f";c.beginPath();c.ellipse(gx,gy-84,13,16,0,0,7);c.fill();c.beginPath();c.moveTo(gx-26,gy);c.quadraticCurveTo(gx-24,gy-70,gx,gy-74);c.quadraticCurveTo(gx+24,gy-70,gx+26,gy);c.closePath();c.fill();c.fillStyle="#cfe3ff";c.globalAlpha=.5+.3*Math.sin(t/700);c.fillRect(gx-6,gy-87,3,3);c.fillRect(gx+4,gy-87,3,3)}
  c.restore();
 }
 // Was am Tauschabend an der Leine hängt.
 function ware(c,x,y,k){c.save();c.strokeStyle="#2b1a10";c.lineWidth=2;c.beginPath();if(k===0){c.fillStyle="#b9553f";c.moveTo(x-10,y);c.lineTo(x+2,y);c.lineTo(x+2,y+16);c.lineTo(x+12,y+21);c.lineTo(x+8,y+28);c.lineTo(x-10,y+24)}else if(k===1){c.fillStyle="#9aa7ad";c.ellipse(x,y+18,10,8,0,0,7);c.moveTo(x-2,y+12);c.lineTo(x-2,y);c.lineTo(x+2,y);c.lineTo(x+2,y+12)}else if(k===2){c.fillStyle="#5f84a8";c.rect(x-12,y,24,26)}else{c.fillStyle="#d1a14a";c.moveTo(x-11,y+20);c.quadraticCurveTo(x-10,y+2,x,y);c.quadraticCurveTo(x+10,y+2,x+11,y+20)}c.closePath();c.fill();c.stroke();c.restore()}
 const spots=()=>world?.inVillage&&open()?[{id:"lights",x:880,y:644,w:190,h:190,label:"Zum Lichterstand",run:()=>{begin();openDrawer("lights")}}]:[];
 function watch(){const l=state();if(today()&&!shop.evening&&l.told!==shop.day&&!sceneOpen()){l.told=shop.day;toast("Heute ist Lichterabend. Nimm nach Feierabend Elixiere mit ins Dorf."+(l.count?" Diesmal: "+motto().name+".":""));log("Heute ist Lichterabend auf dem Dorfplatz.")}}
 function test(n=0){if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;shop.day=FIRST+EVERY*Math.max(0,Math.ceil((shop.day-FIRST)/EVERY));shop.night.active=null;shop.lights={...fresh(),count:Math.max(0,Math.min(60,int(n)))};shop.evening=true;for(const r of BASE.slice(0,10))if(bag(r.id)<2&&bagRoom()>2)changeBag(r.id,2);closeDrawer();updateHUD();save();world.goto("villageBoard");return true}
 return {fresh,normalize,state,isDay,nextDay,today,open,trait,begin,guest,give,pass,hang,guess,tell,stranger,story,choices,motto,mottoAt,maskOf,drawMask,MOTTOS,MASKS,html,draw,spots,watch,test};
})();
