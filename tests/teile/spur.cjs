// Spurensuche „Fünf Dinge fehlen“: Die Lösung folgt lückenlos aus den Spuren, und es gibt nur eine.
//
// Herleitung (so soll der Spieler denken):
//  Zettel      Jede Stunde kommt genau einer, jeder trägt genau ein Ding, keiner sein eigenes.
//  Zettel 2    Über sich selbst lügt jeder, über die anderen sagt jeder die Wahrheit.
//  Geld        Zwei gleiche Stapel, zweimal gezählt: Dorian zählt immer zweimal. Also Dorian = Topf.
//  Lior        Das Gespenst (Tischtuch) fürchtet dunkle Ecken: Noor. Die Laterne kam davor.
//  Bran        Er „gesteht“ die Laterne. Gelogen. Die Bank ist seine eigene, also Bran = Glocke.
//  Yara        Nahla trug etwas Kleines: nicht die Bank. Also Nahla = Laterne, Yara = Bank.
//  Noor        Yara war die Letzte: zwei Uhr.
//  Dorian      Bran kam nach Noor. Dazu Lior: Nahla kam vor Noor.
//  Nahla       „Ich war um zehn unterwegs, als Erste.“ Gelogen. Also kam Dorian um zehn, Nahla um elf, Noor um zwölf, Bran um eins.
// Wer die zweite Hälfte nicht hat und alles glaubt, findet gar keine Lösung: Irgendjemand muss lügen.
const P=["nahla","bran","yara","dorian","noor"],THINGS=["cloth","bench","pot","lamp","bell"],HOURS=["10","11","12","1","2"];
const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const who=(t,x)=>P.find(p=>t[p]===x);
const RULES={
 eigenes:t=>t.nahla!=="cloth"&&t.bran!=="bench"&&t.yara!=="pot"&&t.dorian!=="lamp"&&t.noor!=="bell",
 geld:t=>t.dorian==="pot",
 lior:(t,h)=>t.noor==="cloth"&&h[who(t,"lamp")]<h[who(t,"cloth")],
 bran:t=>t.bran!=="lamp",
 yara:t=>t.nahla!=="bench",
 noor:(t,h)=>h.yara===4&&P.every(p=>p==="yara"||h[p]<4),
 dorian:(t,h)=>h.bran>h.noor,
 nahla:(t,h)=>h.nahla!==0
};
const solve=rules=>{const out=[],hs=perms([0,1,2,3,4]);for(const a of perms(THINGS)){const t=Object.fromEntries(P.map((p,i)=>[p,a[i]]));for(const b of hs){const h=Object.fromEntries(P.map((p,i)=>[p,b[i]]));if(rules.every(f=>f(t,h)))out.push(Object.fromEntries(P.map(p=>[p,{thing:t[p],hour:HOURS[h[p]]}])))}}return out};
module.exports=({test,eachGame,createGame,assert})=>{
 test("Spur: von allen 14.400 Zuordnungen passt genau eine, und sie steht im Spiel",()=>{
  const all=solve(Object.values(RULES));assert.equal(all.length,1);
  const g=createGame();g.run(`globalThis.__answer=JSON.stringify(CASES.dinge.answer)`);
  const answer=JSON.parse(g.run('JSON.stringify(CASES.dinge.answer)'));assert.deepEqual(all[0],answer);
 });
 test("Spur: jede Aussage wird gebraucht, und wer alles glaubt, landet im Widerspruch",()=>{
  for(const k of Object.keys(RULES))if(k!=="eigenes")assert(solve(Object.entries(RULES).filter(([x])=>x!==k).map(x=>x[1])).length>1,k+" ist überflüssig");
  const naive={...RULES,bran:t=>t.bran==="lamp",nahla:(t,h)=>h.nahla===0};assert.equal(solve(Object.values(naive)).length,0);
 });
 eachGame("Spur: großer Fall erst ab Tag 20 nach der Kerze; die Plane bleibt zu, bis die Tafel stimmt",`
  s.onboarding.step=INTRO_COUNT;shop.story.done=["lantern"];shop.cases=Case.fresh();shop.cases.done={glaeser:"tell",kerze:"light"};shop.day=19;assert.equal(Case.offer(shop),null);shop.day=20;assert.equal(Case.offer(shop),"dinge");shop.cases.done={glaeser:"tell"};assert.notEqual(Case.offer(shop,id=>id==="dinge"),"dinge");
  shop.cases.done.kerze="walk";assert(Case.start(shop,"dinge"));assert(!Case.open(shop,"rest"));const q=CASES.dinge;
  for(const k of ["zettel","liste","sims","lior","nahla","bran"]){assert(Case.find(shop,k));assert(!Case.open(shop,"rest"))}Case.find(shop,"yara");assert(Case.open(shop,"rest"));
  for(const k of ["dorian","noor","rillen","rest"])assert(Case.find(shop,k));assert(!Case.open(shop,"plane"));assert(!Case.find(shop,"plane"));
  for(const [r] of q.rows)for(const c of q.cols)Case.set(shop,r,c.id,q.answer[r][c.id]);assert(Case.solved(shop)&&!Case.ready(shop));
  for(let i=0;i<3;i++){const h=Case.hint(shop);assert(!/Plane|Hof/.test(h),h)}
  assert(Case.find(shop,"plane"));assert(Case.ready(shop));
 `);
 eachGame("Spur: Hilfe nennt zuerst, wen man gerade treffen kann",`
  s.onboarding.step=INTRO_COUNT;Case.start(shop,"dinge");for(const k of Object.keys(CASES.dinge.clues))if(!["yara","noor"].includes(k))Case.find(shop,k);
  shop.evening=false;shop.cases.help=0;assert.equal(Case.hint(shop),CASES.dinge.clues.yara.hint);shop.evening=true;shop.cases.help=0;assert.equal(Case.hint(shop),CASES.dinge.clues.noor.hint);
 `);
 eachGame("Spur: Ausschließen ist nur eine Notiz, übersteht Speichern und heilt Unsinn",`
  Case.start(shop,"dinge");assert.equal(Case.strike(shop,"bran","thing","bench"),null);Case.find(shop,"zettel");Case.find(shop,"liste");assert.equal(Case.strike(shop,"bran","thing","bench"),true);assert.equal(Case.strike(shop,"bran","thing","quatsch"),null);assert.equal(shop.cases.locked.length,0);
  const c=JSON.parse(JSON.stringify(shop.cases));assert.deepEqual(JSON.parse(JSON.stringify(Case.normalize(c))),c);
  const n=Case.normalize({...c,marks:{"bran:thing:bench":1,"x:y:z":1}});assert.equal(Object.keys(n.marks).length,1);assert(!("marks" in {...Case.normalize({...c,marks:7}).marks}));
  Case.set(shop,"bran","thing","bench");assert(!shop.cases.marks["bran:thing:bench"]);assert.equal(Case.strike(shop,"bran","thing","bench"),true);assert(!shop.cases.rows.bran.thing);
 `);
 eachGame("Spur: Akte und alte Akten zeigen alles, aber keine Zusammenhänge, die der Spieler nicht gelesen hat",`
  s.onboarding.step=INTRO_COUNT;for(const id of Case.IDS){shop.cases=Case.fresh();Case.start(shop,id);for(let r=0;r<9;r++)for(const k in CASES[id].clues)Case.find(shop,k);const h=CaseUI.boardHTML();assert(h.includes("akte-strip"));assert(!/undefined|\\[object/.test(h));shop.cases.done[id]=({glaeser:"tell",kerze:"light",dinge:"yard"})[id];assert(CaseUI.oldHTML().includes(CASES[id].title));assert(!/undefined/.test(CaseUI.historyHTML()))}
 `);
 eachGame("Spur: fünf Platten lassen sich aus jeder erreichbaren Lage lösen",`
  const full=v=>v.every(Boolean),seen=new Map([["00000",[0,0,0,0,0]]]),list=[[0,0,0,0,0]];while(list.length){const v=list.pop();for(let i=0;i<5;i++){const n=Spur.turn(v,i);if(!seen.has(n.join(""))){seen.set(n.join(""),n);list.push(n)}}}
  for(const v of seen.values()){let ok=false;for(let m=0;m<32&&!ok;m++){let n=v;for(let i=0;i<5;i++)if(m>>i&1)n=Spur.turn(n,i);ok=full(n)}assert(ok)}
  let one=false;for(let i=0;i<5;i++)one||=full(Spur.turn([0,0,0,0,0],i));assert(!one,"nicht mit einem Schritt");
 `);
 eachGame("Spur: Krähe will drei verschiedene Wirkungen, ein Irrtum kostet keinen Vorrat; Stand heilt",`
  assert.deepEqual(JSON.parse(JSON.stringify(Spur.normalize(undefined))),JSON.parse(JSON.stringify(Spur.fresh())));for(const bad of [null,7,"x",[],{plates:{on:"a"},crow:{step:99},knock:{step:-3},seat:5}]){const n=Spur.normalize(bad);assert.equal(n.plates.on.length,5);assert(n.crow.step<=3&&n.knock.step>=0)}
  s.onboarding.step=INTRO_COUNT;s.materials=s.materials.map(()=>5);world.enterCourtyard();let d=6;
  for(let i=0;i<3;i++){while(d*3%4)d++;shop.day=d;assert(Spur.perch());const o=Spur.offers(),right=o.find(x=>traitOf(x)===Spur.CROW[i]),wrong=o.find(x=>traitOf(x)!==Spur.CROW[i]);assert(right!==undefined);
   const sum=s.materials.join();Spur.feed(wrong);assert.equal(s.materials.join(),sum);assert(!Spur.perch());d+=4;shop.day=d;Spur.feed(right);assert.equal(shop.spur.crow.step,i+1);d++}
  assert(Folk.has("kraehe"));assert(!Spur.perch());
 `);
 eachGame("Spur: am Tisch gibt es einmal am Abend etwas, jede Zeile ist vollständig, kein Wegweiser zu den Randrätseln",`
  s.onboarding.step=INTRO_COUNT;for(const end of ["yard","square"])for(const g of ["tell","keep"]){shop.cases=Case.fresh();shop.cases.done={glaeser:g,kerze:"walk",dinge:end};for(let i=0;i<9;i++){const l=Spur.line(i);assert(l[0]&&l[1]);if(g==="keep")assert(!l.join(" ").includes("Veit"))}}
  shop.evening=true;shop.day=30;const rep=shop.rep;Spur.sit();Spur.sit();assert.equal(shop.rep,rep+1);
  assert(!/Krähe|Platte|klopf/.test(JSON.stringify(Compass.steps())));
 `);
};
