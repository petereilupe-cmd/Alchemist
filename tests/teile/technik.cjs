// Zuverlässigkeit: zweite Sicherung, Rundlauf des Spielstands, beschädigte Stände.
module.exports=({test,eachGame,createGame,assert})=>{
 const KEY='alchemist-0.3-normal',COPY=KEY+'-sicherung';
 test('0.42 Sicherung: Tagesbeginn legt eine Kopie an, der Stand selbst bleibt unter seinem Schlüssel',()=>{
  const local={},g=createGame({local});assert.equal(local[COPY],undefined);
  g.run(`s.onboarding.step=INTRO_COUNT;s.gold=432;shop.evening=true;assert(startDay('market'));assert.equal(shop.day,2);`);
  assert.equal(JSON.parse(local[COPY]).shop.day,2);assert.equal(JSON.parse(local[COPY]).gold,432);assert.equal(JSON.parse(local[KEY]).shop.day,2);
  g.run(`s.gold=999;save()`);assert.equal(JSON.parse(local[COPY]).gold,432);assert.deepEqual(Object.keys(local).sort(),[KEY,COPY].sort());
 });
 test('0.42 Sicherung: beschädigter Stand bleibt unberührt, bis der Spieler wählt',()=>{
  const local={},g=createGame({local});g.run(`s.onboarding.step=INTRO_COUNT;s.gold=432;shop.evening=true;startDay('market')`);
  for(const broken of [local[KEY].slice(0,900),'{kaputt','null',JSON.stringify({version:1,materials:3})]){
   const l={...local,[KEY]:broken},b=createGame({local:l});
   b.run(`assert.notEqual(damagedSave,null);advance(9000);tick();save();emitWindow('pagehide',{});assert.equal(Rescue.offer().day,2);assert(Rescue.show())`);assert.equal(l[KEY],broken);
   b.run(`assert(Rescue.use());save()`);assert.equal(l[KEY],l[COPY]);
   createGame({local:l}).run(`assert.equal(damagedSave,null);assert.equal(shop.day,2);assert.equal(s.gold,432);assert(save())`);
  }
  const l={[KEY]:'{kaputt',[COPY]:'auch kaputt'},c=createGame({local:l});c.run(`assert.equal(Rescue.offer(),null);assert(!Rescue.use());assert(Rescue.fresh())`);
  createGame({local:l}).run(`assert.equal(damagedSave,null);assert.equal(shop.day,1);assert.equal(s.gold,100);assert(save())`);
 });
 test('0.42 Sicherung: voller Speicher opfert die Kopie, nie den Spielstand',()=>{
  const local={},g=createGame({local});
  g.run(`assert(Rescue.keep());const put=localStorage.setItem;localStorage.setItem=(k,v)=>{if(localStorage.getItem(Rescue.key())!==null)throw Error('voll');put(k,v)};s.gold=555;assert(save());assert(storageOK)`);
  assert.equal(local[COPY],undefined);assert.equal(JSON.parse(local[KEY]).gold,555);
 });
 test('0.42 Neuladen behält den Dorfwunsch des Tages mit Fortschritt und Belohnung',()=>{
  const local={},g=createGame({local});
  const before=g.run(`s.onboarding.step=INTRO_COUNT;s.campaign.scrolls=[0,1,2,5,6,9];shop.rep=40;shop.day=10;chooseDayGoal(10,40);assert.equal(shop.dayGoal.kind,'mood');for(const r of BASE)if(Folk.mood().fits(r)){shop.dayProductSales[r.id]=2;break}save();JSON.stringify([shop.dayGoal,goalInfo().progress,goalInfo().bonus])`);
  assert.equal(createGame({local}).run(`JSON.stringify([shop.dayGoal,goalInfo().progress,goalInfo().bonus])`),before);
 });
 test('0.42 Neuladen ändert nichts daran, wann ein Geschenk ein Rezept enthält',()=>{
  const local={},g=createGame({local});g.run(`assert.equal(shop.gifts.lastRecipe,undefined);save()`);createGame({local}).run(`assert.equal(shop.gifts.lastRecipe,undefined)`);
 });
 test('0.42 Ein kaputtes Feld kostet nicht den Laden',()=>{
  const local={},g=createGame({local});g.run(`s.onboarding.step=INTRO_COUNT;s.gold=432;s.materials[0]=7;shop.day=12;shop.rep=33;spawnCustomer();save()`);
  const use=`assert.equal(damagedSave,null);assert.equal(s.gold,432);assert.equal(s.materials[0],7);assert.equal(shop.rep,33);advance(3000);tick();updateHUD();for(const id of ['bag','codex','daybook','goals','contracts','staff'])openDrawer(id);assert(save());assert(!/NaN|undefined/.test(JSON.stringify(s)))`;
  for(const break_ of [d=>{d.shop.queue=7},d=>{d.shop.queue=[null,{uid:'x'},{uid:'c9',name:'Lina',item:999,qty:1,patience:5}]},d=>{d.shop.day=null;d.shop.day='zwölf'},d=>{d.shop.devices={brew:{kind:'base',id:77},refine:3}},d=>{d.logs=null;d.known='alle';d.selection=[99,-1]},d=>{d.shop.position={};d.shop.milestones=5;d.shop.dayHistory=[null,3]},d=>{d.autoLimits=3;d.up=null;d.shop.up={storage:'x'}}]){
   const d=JSON.parse(local[KEY]);break_(d);createGame({local:{[KEY]:JSON.stringify(d)}}).run(use);
  }
 });
};
