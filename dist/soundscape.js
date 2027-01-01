"use strict";
// Original bundled ambience and effects. No autoplay until a deliberate interaction.
(function soundscape(){
 if(typeof Audio!=="function")return;
 const key=TEST_MODE?"alchemist-test-sound-v1":"alchemist-sound-v1",prefs=window.AlchemistAudioPrefs,settings=prefs.load(key);
 const music=new Audio("assets/workshop-music.mp3"),achievement=new Audio("assets/achievement.wav");
 const rooms={shop:["Kessel & Kamin","workshop-ambience.mp3"],courtyard:["Hof · Wind & Vögel","courtyard-ambience.mp3"],garden:["Gewächshaus · Tropfen & Blätter","garden-ambience.mp3"],village:["Dorf · Marktgeräusche","village-ambience.mp3"],annex:["Lager · Holz & Wind","warehouse-ambience.mp3"],forest:["Wald · Wind & Vögel","courtyard-ambience.mp3"]};
 const tracks={};for(const [id,[label,file]] of Object.entries(rooms)){const track=new Audio("assets/"+file);tracks[id]=track;track.loop=true;track.preload="none";watch(label,track)}
 music.loop=true;music.preload="none";achievement.preload="auto";watch("Fantasy-Musik",music);watch("Erfolgsklang",achievement);
 function watch(label,track){for(const event of ["playing","pause","ended"])track.addEventListener(event,()=>window.alchemistTestSound?.(label+" · "+(event==="playing"?"spielt":event==="pause"?"pausiert":"beendet")))}
 const gainFor=(id,original)=>settings[id]?original*settings.volume[id]/100:0;
 let started=false,ctx=null,scene="shop",musicPending=new WeakSet();const button=document.getElementById("audioSettings");
 // Aufnahmen werden weich ein- und ausgeblendet; der Regler in den Einstellungen wirkt sofort.
 const fade=new Map(),retry=new Map();
 function setTrack(track,active,volume,share,slow){let f=fade.get(track)||0;const goal=active&&volume>0?share:0;f=Math.abs(goal-f)<=slow?goal:f+Math.sign(goal-f)*slow;if(!active||!volume)f=0;fade.set(track,f);track.volume=Math.max(0,Math.min(1,volume*f*f));
  if(f>0||goal>0){if(track.paused&&!musicPending.has(track)&&Date.now()>=(retry.get(track)||0)){musicPending.add(track);try{Promise.resolve(track.play()).catch(()=>retry.set(track,Date.now()+4000)).finally(()=>musicPending.delete(track))}catch{musicPending.delete(track)}}}else if(!track.paused||musicPending.has(track))track.pause()}
 function mixTracks(){const active=started&&!document.hidden,part=Klang.mix(scene);setTrack(music,active,gainFor("music",.28),part.music,.03);for(const [id,track] of Object.entries(tracks))setTrack(track,active,gainFor("ambience",id==="shop"?.26:.27),id===scene?part.ambience:0,.07)}
 function playback(){mixTracks();achievement.volume=gainFor("celebrations",.85);if(ctx&&(document.hidden||!prefs.ids.some(id=>gainFor(id,1))))ctx.suspend().catch(()=>{});else if(ctx&&started&&ctx.state!=="running")ctx.resume().catch(()=>{});
  if(!achievement.volume||document.hidden)window.alchemistStopCelebration();
  if(button){const on=prefs.ids.some(id=>settings[id]&&settings.volume[id]>0);button.classList.toggle("muted",!on);button.textContent=on?"♫":"♪";button.setAttribute("aria-label",on?"Klangeinstellungen":"Ton aus · Klangeinstellungen")}
 }
 window.alchemistRoomChanged=id=>{if(rooms[id]&&scene!==id){scene=id;playback()}};
 window.alchemistStopCelebration=()=>{try{achievement.pause();achievement.currentTime=0}catch{}};
 window.alchemistPlayCelebration=()=>{if(!gainFor("celebrations",1)||!started||document.hidden)return;try{achievement.currentTime=0;achievement.play().catch(()=>{})}catch{}};
 function context(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!ctx)ctx=new AC();if(ctx.state!=="running"&&!document.hidden)ctx.resume().catch(()=>{});return ctx}
 function clickSound(){const volume=gainFor("clicks",.085);if(!volume||document.hidden)return;try{if(!context())return;const count=Math.max(1,Math.floor(ctx.sampleRate*.045)),buffer=ctx.createBuffer(1,count,ctx.sampleRate),samples=buffer.getChannelData(0);for(let i=0;i<count;i++)samples[i]=(Math.random()*2-1)*Math.exp(-i/(count*.14));const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buffer;filter.type="lowpass";filter.frequency.value=1700;gain.gain.value=volume*(.85+Math.random()*.15);src.connect(filter).connect(gain).connect(Klang.out());src.start();window.alchemistTestSound?.("Tastenklick · gespielt")}catch{}}
 // Effekte, Schritte und die erzeugte Musik stehen in teile/klang.js.
 window.alchemistPlayEffect=kind=>{Klang.effect(kind)};
 let voiceTimer=null,voiceText=null,voiceFull="",voiceLabel="",voiceNodes=new Set();
 window.alchemistStopVoice=()=>{clearInterval(voiceTimer);voiceTimer=null;if(voiceText){voiceText.textContent=voiceFull;voiceText.style.minHeight="";voiceText.closest(".visitor-dialogue")?.querySelector("[data-voice-skip]")?.setAttribute("hidden","")}voiceText=null;for(const node of voiceNodes){try{node.stop()}catch{}}voiceNodes.clear();if(voiceLabel){window.alchemistTestSound?.(voiceLabel+" · beendet");voiceLabel=""}};
 function syllable(id,i){let volume=gainFor("voices",.045);if(!volume||!started||document.hidden)return;try{if(!context())return;let hash=[...id].reduce((a,c)=>((a*31+c.charCodeAt(0))>>>0),0),base=120+hash%190,t=ctx.currentTime;const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type="triangle";o.frequency.setValueAtTime(base*(1+(i%5)*.045),t);o.frequency.exponentialRampToValueAtTime(base*.82,t+.09);f.type="lowpass";f.frequency.value=900+hash%1100;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.10);o.connect(f).connect(g).connect(Klang.out());voiceNodes.add(o);o.onended=()=>voiceNodes.delete(o);o.start(t);o.stop(t+.11)}catch{}}
 window.alchemistMumble=(id,i)=>syllable(String(id),i);
 window.alchemistAnimateDialogue=(target)=>{window.alchemistStopVoice();const box=target?.closest?.(".visitor-dialogue[data-speaker]")||document.querySelector(".visitor-dialogue[data-speaker]"),p=box?.querySelector("p");if(!p)return;voiceText=p;voiceFull=window.alchTr?window.alchTr(p.textContent):p.textContent;const full=voiceFull,id=box.dataset.speaker;let i=0,reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;if(!reduced){p.style.minHeight=Math.ceil(p.getBoundingClientRect().height)+"px";p.textContent="";box.querySelector("[data-voice-skip]")?.removeAttribute("hidden")}if(gainFor("voices",1)&&started){voiceLabel="Besucherstimme – "+(box.dataset.name||id);window.alchemistTestSound?.(voiceLabel+" · spielt")}if(reduced&&!voiceLabel){window.alchemistStopVoice();return}voiceTimer=setInterval(()=>{if(!p.isConnected||document.hidden){window.alchemistStopVoice();return}i=Math.min(full.length,i+3);if(!reduced)p.textContent=full.slice(0,i);if(i%9===3)syllable(id,i);if(i>=full.length)window.alchemistStopVoice()},45)};
 document.addEventListener("click",e=>{if(e.target.closest?.("[data-voice-replay]"))window.alchemistAnimateDialogue(e.target);if(e.target.closest?.("[data-voice-skip]"))window.alchemistStopVoice()});
 function openSound(){const modal=document.getElementById("modal");document.getElementById("modalBody").innerHTML='<h2>Klänge</h2>'+prefs.render(settings);if(typeof openGameModal==="function")openGameModal();else{if(!modal.open)modal.showModal();document.getElementById("modalBody").scrollTop=0;}}
 if(button)button.addEventListener("click",openSound);
 const changed=id=>{if(id==="clicks")Klang.play("collect");if(id==="voices"&&!gainFor("voices",1))window.alchemistStopVoice();playback()};
 document.addEventListener("input",e=>prefs.interact(e,settings,key,changed));
 function begin(){if(started)return;started=true;scene=document.getElementById("world")?.dataset.scene||"shop";context();playback()}
 document.addEventListener("keydown",e=>{if(e.isTrusted&&!["Escape","Tab","Shift","Control","Alt","Meta"].includes(e.key))begin()},true);
 document.addEventListener("click",e=>{const target=e.target.closest?.("button,a,summary");if(target?.disabled)return;begin();retry.clear();if(prefs.interact(e,settings,key,changed))return;if(target)clickSound()},true);
 document.addEventListener("visibilitychange",()=>{playback();if(document.hidden)window.alchemistStopVoice()});
 window.addEventListener("pagehide",()=>{music.pause();for(const t of Object.values(tracks))t.pause();window.alchemistStopCelebration();window.alchemistStopVoice()});
// Leise Ortsklänge aus dem Rechner: Regen, Tropfen in der Grotte, das Brummen der langen Nacht.
 let layers=null;
 function placeSounds(){
  const now=window.alchemistPlace?.()||{},base=started&&!document.hidden?gainFor("ambience",1):0;if(!layers&&!(base&&(now.rain||now.night||now.grotto)))return;
  try{if(!context())return;if(!layers){const len=ctx.sampleRate*2,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    const noise=ctx.createBufferSource(),f=ctx.createBiquadFilter(),rain=ctx.createGain();noise.buffer=buf;noise.loop=true;f.type="bandpass";f.frequency.value=2600;f.Q.value=.4;rain.gain.value=0;noise.connect(f).connect(rain).connect(Klang.out());noise.start();
    const o1=ctx.createOscillator(),o2=ctx.createOscillator(),night=ctx.createGain();o1.frequency.value=55;o2.frequency.value=58.3;night.gain.value=0;o1.connect(night);o2.connect(night);night.connect(Klang.out());o1.start();o2.start();layers={rain,night}}
   const t=ctx.currentTime;layers.rain.gain.setTargetAtTime(now.rain?base*.035*(now.indoor?.35:1):0,t,.8);layers.night.gain.setTargetAtTime(now.night?base*.025:0,t,1.5);
   if(base&&now.grotto&&Math.random()<.35)Klang.play("tropfen");
  }catch{}
 }
 Klang.start({context,gain:gainFor,active:()=>started&&!document.hidden,log:t=>window.alchemistTestSound?.(t)});
 setInterval(()=>{if(started&&!document.hidden)mixTracks()},120);
 setInterval(()=>{placeSounds();try{Klang.tick()}catch(e){console.error(e)}},900);
 playback();
})();
window.alchemistPlace=()=>({rain:!world?.inForest&&typeof Find!=="undefined"&&Find.rain()&&world?.inCourtyard||Ambience.rainy(shop)&&world?.forestArea!=="grotto",indoor:!world?.inCourtyard||world?.inAnnex||world?.inGarden,night:!!world?.inForest&&(Night.dark(shop)||Mission.searching(shop)),grotto:!!world?.inForest&&world.forestArea==="grotto"});
Celebration.start();
