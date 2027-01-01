module.exports=({test,eachGame,createGame,assert})=>{
 const fs=require('node:fs'),path=require('node:path'),dist=path.join(__dirname,'../../dist');
 const files=fs.readdirSync(dist).filter(f=>/\.js$/.test(f)&&!/^alchemist-|^lang\.js/.test(f)).concat(fs.readdirSync(path.join(dist,'teile')).filter(f=>f.endsWith('.js')).map(f=>'teile/'+f));
 test('Klang: jeder im Spiel verlangte Klang ist vorhanden',()=>{
  const g=createGame(),known=new Set(JSON.parse(g.run('JSON.stringify(Object.keys(Klang.KINDS))')));known.add('step');known.add('click');
  for(const f of files)for(const m of fs.readFileSync(path.join(dist,f),'utf8').matchAll(/alchemistPlayEffect\?\.\("([^"]+)"\)/g))assert(known.has(m[1]),f+': '+m[1]);
 });
 test('Klang: ohne Eingabe und ohne Tonausgabe bleibt alles still und fehlerfrei',()=>{
  createGame().run(`assert.equal(Klang.play("fund"),false);assert.equal(Klang.effect("step"),false);Klang.tick();
   let asked=0;Klang.start({context:()=>{asked++;return null},gain:()=>1,active:()=>false});Klang.play("fund");Klang.tick();assert.equal(asked,0);
   Klang.start({context:()=>{asked++;return null},gain:()=>0,active:()=>true});Klang.play("fund");Klang.tick();assert.equal(asked,0);`);
 });
 eachGame('Klang: Untergrund und Stimmung folgen dem Ort',`
  s.onboarding.step=INTRO_COUNT;world.player.x=768;world.player.y=930;assert.equal(Klang.surface(world),"holz");world.player.y=740;assert.equal(Klang.surface(world),"teppich");assert.equal(Klang.mood(world),"laden");
  world.enterCourtyard();assert.equal(Klang.surface(world),"stein");assert.equal(Klang.mood(world),"dorf");shop.evening=true;assert.equal(Klang.mood(world),"abend");shop.evening=false;
  world.inForest=true;world.player.x=60;for(const [a,f,m] of [["clearing","laub","wald"],["mist","moos","wald"],["ruins","stein","wald"],["grotto","nass","grotte"],["frost","schnee","frost"],["mirror","holz","spiegel"]]){world.forestArea=a;assert.equal(Klang.surface(world),f);assert.equal(Klang.mood(world),m);const x=Klang.mix("forest");assert(x.ambience>=0&&x.ambience<=1);assert.equal(x.music,0)}
  for(const m of Object.values(Klang.MOODS))assert(m.chords.length&&m.every[0]<=m.every[1]&&m.v<=.02);
 `);
 eachGame('Klang: gleiche Klänge halten Mindestabstand',`
  let made=0;const par=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  const node=()=>({gain:par(),frequency:par(),detune:par(),Q:par(),delayTime:par(),connect(n){return n},disconnect(){},start(){made++},stop(){}});
  const ctx={currentTime:0,sampleRate:100,destination:node(),createGain:node,createOscillator:node,createBiquadFilter:node,createBufferSource:node,createDelay:node,createWaveShaper:node,createBuffer:(a,n)=>({getChannelData:()=>new Float32Array(n)})};
  Klang.start({context:()=>ctx,gain:()=>1,active:()=>true});
  assert(Klang.play("fund"));const before=made;assert(before>0);assert(!Klang.play("fund"));assert.equal(made,before);advance(500);assert(Klang.play("fund"));
  for(let i=0;i<40;i++){advance(10);Klang.play("richtig");Klang.play("tuer");Klang.play("sale")}assert(made<200);
 `);
};
