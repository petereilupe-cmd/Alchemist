"use strict";
// Lichterabend: alle sechs Tage ein freiwilliger Abend auf dem Dorfplatz.
// Fünf Gäste beschreiben, was ihnen fehlt. Man gibt, was man im Rucksack hat. Nichts drängt, nichts kostet Ruf.
const Lights=(()=>{
 const FIRST=10,EVERY=6,GUESTS=5,TRAIT_CHOICES=["beruhigt","klärt","wärmt","kühlt"];
 const int=v=>Math.max(0,Math.floor(Number(v)||0));
 const fresh=()=>({last:0,count:0,run:null,trait:"",traitDay:0,told:0});
 function normalize(raw){
  const l=fresh();if(!raw||typeof raw!=="object")return l;l.last=int(raw.last);l.count=int(raw.count);l.told=int(raw.told);
  if(TRAIT_CHOICES.includes(raw.trait)){l.trait=raw.trait;l.traitDay=int(raw.traitDay)}
  const r=raw.run;if(r&&Array.isArray(r.guests)){const guests=r.guests.filter(g=>g&&typeof g.name==="string"&&WISHES.some(w=>w.id===g.wish)).slice(0,GUESTS).map(g=>({name:g.name.slice(0,30),wish:g.wish}));if(guests.length)l.run={day:int(r.day),i:Math.min(guests.length,int(r.i)),guests,good:Math.min(GUESTS,int(r.good)),gold:int(r.gold),reply:typeof r.reply==="string"?r.reply.slice(0,200):""}}
  return l;
 }
 const state=()=>shop.lights||(shop.lights=fresh());
 const isDay=(day=shop.day)=>day>=FIRST&&(day-FIRST)%EVERY===0;
 const nextDay=()=>shop.day<FIRST?FIRST:shop.day+((EVERY-(shop.day-FIRST)%EVERY)%EVERY||(state().last===shop.day?EVERY:0));
 const today=()=>!TRAINING_MODE&&!introActive()&&isDay()&&state().last!==shop.day&&!Mission.active(shop)&&!Night.active(shop);
 const open=()=>today()&&!!shop.evening;
 const trait=day=>{const l=shop.lights;return l&&l.trait&&l.traitDay===day?l.trait:""};
 function guests(){
  const pool=WISHES.filter(w=>w.want.every(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)))),names=customerNames.filter(n=>!Object.values(PEOPLE).some(p=>p.name===n)&&n!=="Mira"),k=state().count;
  return Array.from({length:Math.min(GUESTS,Math.max(3,pool.length))},(_,i)=>({name:names[(k*3+i*2+shop.day)%names.length],wish:pool[(k*2+i)%pool.length].id})).filter((g,i,l)=>l.findIndex(z=>z.name===g.name)===i);
 }
 function begin(){if(!open())return false;const l=state();if(l.run?.day!==shop.day)l.run={day:shop.day,i:0,guests:guests(),good:0,gold:0,reply:""};return true}
 const guest=()=>{const r=state().run;return r&&r.day===shop.day?r.guests[r.i]||null:null};
 const REPLY={perfect:["Oh. Genau so fühlt sich ein guter Abend an.","Das ist es. Ich wusste nicht, dass es das gibt.","Jetzt kann das Fest anfangen."],fitting:["Das hilft ein Stück. Den Rest macht die Musik.","Nicht ganz, aber ich nehme es gern."],wrong:["Hm. Hübsche Flasche jedenfalls.","Das war lieb gemeint. Ich halte sie einfach ins Licht."]};
 function give(id){
  const g=guest(),r=state().run;if(!g||!open()||drawer!=="lights"||!ITEMS[id]||bag(id)<1)return null;
  const w=WISHES.find(x=>x.id===g.wish),result=Folk.judge(w.want,id),gold=Math.max(1,Math.round(customerValue(ITEMS[id])*({perfect:1.25,fitting:.9,wrong:.5})[result]));
  changeBag(id,-1);s.sold++;s.gold+=gold;amountLedger("income",gold);s.xp+=3;r.gold+=gold;if(result==="perfect"){r.good++;shop.rep++}
  r.reply=g.name+": „"+REPLY[result][(r.i+shop.day)%REPLY[result].length]+"“ +"+gold+" Gold";r.i++;save();return result;
 }
 function pass(){const r=state().run;if(!guest()||!open()||drawer!=="lights")return false;r.reply="Du schenkst ein Glas warmen Tee ein. Das ist auch etwas.";r.i++;save();return true}
 function hang(t){
  const l=state(),r=l.run;if(!open()||!r||guest()||!TRAIT_CHOICES.includes(t)||!available().includes(t))return false;
  l.trait=t;l.traitDay=shop.day+1;l.last=shop.day;l.count++;const bonus=r.good>=4?25:r.good>=2?12:5;s.rp+=bonus;l.run=null;
  change("Lichterabend: "+r.good+" Gäste genau verstanden · +"+bonus+" Forschung · Morgen bringt mehr, was "+t+".",null,null,true);closeDrawer();return true;
 }
 const available=()=>TRAIT_CHOICES.filter(t=>TRAITS.some((x,i)=>x===t&&unlocked(i)));
 function html(){
  if(!open())return '<div class="empty">Der Platz ist leer. Der nächste Lichterabend ist an Tag '+nextDay()+'.</div>';
  begin();const r=state().run,g=guest(),dots='<p class="lights-dots" aria-label="Gast '+Math.min(r.i+1,r.guests.length)+' von '+r.guests.length+'">'+r.guests.map((_,i)=>'<i class="'+(i<r.i?"done":i===r.i?"now":"")+'"></i>').join("")+'</p>';
  const head='<div class="campaign-hero lights-hero"><span class="eyebrow">LICHTERABEND</span><h3>'+(g?"Gast "+(r.i+1)+" von "+r.guests.length:"Die letzten Lichter")+'</h3>'+dots+(r.reply?'<p role="status">'+r.reply+'</p>':'<p>Einmal in sechs Tagen hängt das Dorf Laternen auf. Heute verkaufst du nicht. Du hörst zu.</p>')+'</div>';
  if(!g)return head+'<h3>Welches Licht hängst du auf?</h3><p>'+(r.good>=4?"Die Leute bleiben noch, obwohl die Musik schon aus ist.":r.good>=2?"Ein paar Gäste winken dir vom Brunnen aus zu.":"Es war ein stiller Abend. Auch das ist einer.")+' Deine Laterne bestimmt, worüber das Dorf morgen redet.</p>'+available().map(t=>uiButton("lighthang:"+t,({"beruhigt":"Grünes Licht · was beruhigt","klärt":"Weißes Licht · was klärt","wärmt":"Rotes Licht · was wärmt","kühlt":"Blaues Licht · was kühlt"})[t],false,"block secondary")).join("")+'<p class="caption">Morgen bringt die gewählte Wirkung 15 % mehr.</p>';
  const w=WISHES.find(x=>x.id===g.wish),have=ITEMS.filter(x=>bag(x.id)>0);
  return head+'<div class="selected-order lights-guest"><img src="'+Characters.src(g.name)+'" alt=""><div><strong>'+g.name+'</strong><p class="wish-text">„'+w.text+'“</p></div></div><h3>Aus deinem Rucksack</h3>'
   +(have.length?have.map(x=>row(x.icon,x.name+" ×"+bag(x.id),effectText(x.id),uiButton("lightgive:"+x.id,"Geben",false,"small"))).join(""):'<div class="empty">Dein Rucksack ist leer. Du kannst Elixiere holen und wiederkommen. Der Abend wartet.</div>'+uiButton("go:shelf","Zur Auslage",false,"block secondary"))
   +uiButton("lightpass","Nur Tee anbieten",false,"block ghost");
 }
 // Buden, Lichterketten und Abendrot auf dem Platz.
 function draw(c,t){
  if(!open())return;c.save();c.fillStyle="#14122e5c";c.fillRect(0,0,WORLD_W,WORLD_H);
  const lamp=(x,y,col,i)=>{const s=Math.sin(t/900+i)*3,g=c.createRadialGradient(x+s,y,2,x+s,y,64);g.addColorStop(0,col+"b0");g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(x-70,y-70,140,140);c.fillStyle=col;c.beginPath();c.ellipse(x+s,y,9,12,0,0,7);c.fill();c.fillStyle="#3b2818";c.fillRect(x+s-6,y-15,12,4)};
  c.strokeStyle="#2a1c12";c.lineWidth=2.5;const cols=["#ffcf6b","#ff9a6a","#9ad8ff","#b8f0a0","#ffe9b0"];
  for(const [x0,x1,y] of [[90,700,400],[700,1420,392]]){c.beginPath();c.moveTo(x0,y-60);c.quadraticCurveTo((x0+x1)/2,y+40,x1,y-60);c.stroke();for(let i=1;i<7;i++){const f=i/7,x=x0+(x1-x0)*f,yy=y-60+200*f*(1-f)*.5*2;lamp(x,yy+8,cols[i%5],i+x0)}}
  const x=880,y=640;c.fillStyle="#0007";c.beginPath();c.ellipse(x,y+4,100,20,0,0,7);c.fill();c.fillStyle="#6a4326";c.fillRect(x-84,y-62,168,62);c.fillStyle="#83562f";c.fillRect(x-90,y-72,180,14);c.strokeStyle="#3d2614";c.lineWidth=3;c.strokeRect(x-84,y-62,168,62);for(const p of [-82,74]){c.fillStyle="#4e311c";c.fillRect(x+p,y-178,9,112)}
  for(let i=0;i<6;i++){c.fillStyle=i%2?"#e8d6ae":"#8c3f34";c.beginPath();c.moveTo(x-96+i*32,y-184);c.lineTo(x-64+i*32,y-184);c.lineTo(x-64+i*32,y-150);c.quadraticCurveTo(x-80+i*32,y-138,x-96+i*32,y-150);c.closePath();c.fill()}
  for(let i=0;i<5;i++)lamp(x-56+i*28,y-88,cols[i],i);c.restore();
 }
 const spots=()=>world?.inVillage&&open()?[{id:"lights",x:880,y:644,w:190,h:190,label:"Zum Lichterstand",run:()=>{begin();openDrawer("lights")}}]:[];
 function watch(){const l=state();if(today()&&!shop.evening&&l.told!==shop.day&&!sceneOpen()){l.told=shop.day;toast("Heute ist Lichterabend. Nimm nach Feierabend Elixiere mit ins Dorf.");log("Heute ist Lichterabend auf dem Dorfplatz.")}}
 function test(){if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;shop.day=FIRST+EVERY*Math.max(0,Math.ceil((shop.day-FIRST)/EVERY));shop.night.active=null;shop.lights=fresh();shop.evening=true;for(const r of BASE.slice(0,10))if(bag(r.id)<2&&bagRoom()>2)changeBag(r.id,2);closeDrawer();updateHUD();save();world.goto("villageBoard");return true}
 return {fresh,normalize,state,isDay,nextDay,today,open,trait,begin,guest,give,pass,hang,html,draw,spots,watch,test};
})();
