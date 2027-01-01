module.exports=({test,eachGame,createGame,assert})=>{
 test('erste Abende: erscheinen nur an Tag 1 bis 3, wirken nach und überleben das Speichern',()=>{
  const local={},g=createGame({local});
  g.run(`assert(!Dusk.due());s.onboarding.step=INTRO_COUNT;shop.served=3;shop.day=1;shop.evening=true;assert(Dusk.due());
   const gold=s.gold,rp=s.rp;assert(Dusk.open());assert(!Dusk.open(),"nicht doppelt");advance(400);Dusk.step(-1);advance(400);assert.equal(Dusk.run.at,"ask");Dusk.step(-1);assert.equal(Dusk.run.at,"ask");Dusk.step(0);advance(400);Dusk.step(-1);
   assert.equal(Dusk.run,null);assert(!Dusk.due());assert.equal(shop.dusk.light,0);assert.equal(s.gold,gold);assert.equal(s.rp,rp);save()`);
  createGame({local}).run(`assert.deepEqual([...shop.dusk.seen],[1]);assert.equal(shop.dusk.light,0);shop.day=2;shop.evening=true;assert(Dusk.due());shop.day=9;assert(!Dusk.due())`);
 });
 test('erste Abende: alte und kaputte Spielstände laden',()=>{
  const local={},g=createGame({local});g.run(`s.onboarding.step=INTRO_COUNT;shop.day=12;shop.served=40;shop.evening=true;shop.dusk={seen:"x",light:7,child:{},note:3};save()`);
  createGame({local}).run(`assert.deepEqual([...shop.dusk.seen],[]);assert.equal(shop.dusk.light,null);assert.equal(shop.dusk.note,false);assert(!Dusk.due());assert.equal(Dusk.goal(),null)`);
 });
 test('erste Tage: eine neue Rolle steht im Wegweiser, bis sie gebraut ist',()=>{
  createGame().run(`s.onboarding.step=INTRO_COUNT;shop.day=2;shop.queue=[];shop.evening=false;s.materials[0]=9;s.materials[1]=9;s.campaign.scrolls=[0];
   assert(Compass.steps()[0].title.startsWith("Neues Rezept"));s.known.push(0);assert(!Compass.steps().some(x=>x.title.startsWith("Neues Rezept")))`);
 });
};
