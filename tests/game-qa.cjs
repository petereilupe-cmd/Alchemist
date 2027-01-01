#!/usr/bin/env node
/* Run: node tests/game-qa.cjs
 * Browser-independent tests for economic transactions, UI action routing and world
 * simulation. The production scripts run in a clean VM, including their startup,
 * with a deterministic clock and a minimal DOM/canvas/storage shim. This is not a
 * screenshot, layout, or real browser compatibility test.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '../dist');
const html = fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8');
const {VERSION,scripts:scriptFiles}=require('../build.cjs');
const bundle=fs.readFileSync(path.join(ROOT,`alchemist-${VERSION}-bundle.js`),'utf8');
assert.equal(bundle,scriptFiles.map(n=>'\n// ----- '+n+' -----\n'+fs.readFileSync(path.join(ROOT,n),'utf8')+'\n').join(''),'built bundle matches source');
assert(html.includes(`src="alchemist-${VERSION}-bundle.js"`));
assert.equal(fs.readFileSync(path.join(ROOT,`alchemist-${VERSION}-style.css`),'utf8'),fs.readFileSync(path.join(ROOT,'style.css'),'utf8')+(fs.existsSync(path.join(ROOT,'teile'))?fs.readdirSync(path.join(ROOT,'teile')).filter(f=>f.endsWith('.css')).sort().map(f=>'\n/* teile/'+f+' */\n'+fs.readFileSync(path.join(ROOT,'teile',f),'utf8')).join(''):''),'built style matches source');
const code=[new vm.Script(bundle,{filename:`alchemist-${VERSION}-bundle.js`})];
const localIds = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(localIds).size,localIds.length,'HTML IDs must be unique');
const initialClock=1_800_000_000_000;

function createGame({search='',local={},start=initialClock,testSite=false}={}) {
  let now=start;
  const elements=new Map(), listeners=new Map(), winListeners=new Map(), timers=new Map();let timerId=0;
  const ClassList=()=>{const set=new Set();return {add:(...args)=>args.forEach(x=>set.add(x)),remove:(...args)=>args.forEach(x=>set.delete(x)),toggle:(x,v)=>{if(v===undefined)v=!set.has(x);v?set.add(x):set.delete(x);return v;},contains:x=>set.has(x)}};
  const canvas=new Proxy({ellipse:(...args)=>{assert(args.length>=7, 'Canvas ellipse requires 7 arguments');assert(args.slice(0,7).every(Number.isFinite), 'Canvas ellipse requires finite coordinates/radii/angles');},measureText:s=>({width:String(s).length*8}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(target,k)=>k in target?target[k]:()=>{}});
  function element(id=''){return {id,innerHTML:'',textContent:'',hidden:true,disabled:false,open:false,scrollTop:0,style:{},dataset:{},children:[],classList:ClassList(),clientWidth:960,clientHeight:640,offsetWidth:960,offsetHeight:640,lastElementChild:{textContent:''},addEventListener(){},removeEventListener(){},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:960,height:640,right:960,bottom:640}),getContext:()=>canvas,showModal(){this.open=true},close(){this.open=false},setAttribute(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},focus(){},scrollIntoView(){}}};
  for(const id of localIds)elements.set(id,element(id));
  const all=selector=>{
    const m=/^\[data-([\w-]+)\]$/.exec(selector);
    if(!m)return [];
    const prop=m[1].replace(/-([a-z])/g,(_,x)=>x.toUpperCase());
    const markup=html+Array.from(elements.values(),x=>x.innerHTML).join('');
    return [...new Set([...markup.matchAll(new RegExp(`data-${m[1]}="([^"]+)"`,'g'))].map(x=>x[1]))].map(value=>{const key=`${selector}:${value}`;if(!elements.has(key)){let e=element();e.dataset[prop]=value;elements.set(key,e)}return elements.get(key)});
  };
  function listen(map,name,fn){if(!map.has(name))map.set(name,[]);map.get(name).push(fn)}
  class FakeDate extends Date {constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
  const doc={getElementById:id=>elements.get(id)||null,body:element('body'),documentElement:element('documentElement'),querySelectorAll:all,querySelector:selector=>{const m=/\[data-([\w-]+)="([^"]+)"\]/.exec(selector);return m?all(`[data-${m[1]}]`).find(x=>x.dataset[m[1].replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]===m[2])||null:null},createElement:()=>element(),addEventListener:(name,fn)=>listen(listeners,name,fn),hidden:false,visibilityState:'visible'};
  if(testSite)doc.documentElement.dataset.defaultMode='test';
  const ctx=vm.createContext({console,assert,Date:FakeDate,URLSearchParams,location:{search,href:'/'},document:doc,window:{addEventListener:(name,fn)=>listen(winListeners,name,fn),devicePixelRatio:1},localStorage:{getItem:k=>local[k]??null,setItem:(k,v)=>{local[k]=String(v)},removeItem:k=>delete local[k]},performance:{now:()=>now-initialClock},Image:class{constructor(){this.complete=false;this.naturalWidth=0}},setTimeout:fn=>{timers.set(++timerId,fn);return timerId},clearTimeout:id=>timers.delete(id),runTimeout:id=>{const fn=timers.get(id);timers.delete(id);if(fn)fn()},setInterval:()=>1,clearInterval(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){},getComputedStyle:()=>({}),advance:ms=>{now+=ms},emit:(name,event)=>{for(const handler of listeners.get(name)||[])handler(event)},emitWindow:(name,event)=>{for(const handler of winListeners.get(name)||[])handler(event)}});
  vm.runInContext('Math.random=()=>0.1;',ctx);
  for(const script of code)script.runInContext(ctx);
  const run=source=>vm.runInContext(source,ctx);
  return {run,local,doc,elements};
}

if(require.main!==module){module.exports={createGame};return}
const results=[];
function test(name, fn) {try{fn(); results.push([name,true]);console.log('PASS',name)}catch(e){results.push([name,false]); console.error('FAIL',name,'\n ',e.stack)}}
const eachGame=(name,src,options)=>test(name,()=>createGame(options).run(src));

// Core topology and the actual simulation's waypoint traversal.
eachGame('station geometry: all pairs connect via collision-free path',`
  assert.equal(STATIONS.length,8);assert.equal(new Set(STATIONS.map(z=>z.id)).size,STATIONS.length);
  for(const a of STATIONS)for(const b of STATIONS){assert(validPoint(a.x,a.y),a.id);let path=pathfind(a,b);assert(path.length,a.id+' to '+b.id);let prev=a;for(let p of path){assert(directClear(prev,p),a.id+' to '+b.id+' blocked');prev=p;}assert(dist(prev,b)<1,a.id+' to '+b.id+' endpoint')}
  for(const p of [{x:-50,y:0},{x:1600,y:1024},{x:1379,y:238},{x:1350,y:850}]){let route=pathfind(STATIONS[0],p);assert(route.length,'invalid click snapped');assert(validPoint(route.at(-1).x,route.at(-1).y),'snapped goal walkable')}
`);
eachGame('character path traversal and arrival opens each station',`
  for(const st of STATIONS.filter(x=>x.id!=="gate")){world.goto(st.id);for(let i=0;i<180&&world.path.length;i++){advance(50);world.loop(performance.now());assert(validPoint(world.player.x,world.player.y),'player collision on '+st.id)}assert.equal(drawer,st.id);assert(near(st.id));assert(!world.destination);}
  closeDrawer();world.moveTo({x:765,y:865});for(let i=0;i<180&&world.path.length;i++){advance(50);world.loop(performance.now())}assert.equal(drawer,null);assert(dist(world.player,{x:765,y:865})<5);
`);
eachGame('NPC queue paths, movement to 4 distinct slots, and departure',`
  while(shop.queue.length<4){let seq=shop.customerIndex++;shop.queue.push({...shop.queue[0],uid:'c'+seq,name:customerNames[seq%customerNames.length]})};assert(!spawnCustomer());
  for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert.equal(world.npc.size,4);
  for(let q of shop.queue){let p=world.npc.get(q.uid);assert(p);assert(arrived(q.uid),q.uid+' did not arrive');assert(validPoint(p.x,p.y));assert(p.goal);let back=pathfind(p,{x:768,y:984});assert(back.length,'exit route '+q.uid);for(let st of STATIONS)assert(pathfind(st,p).length,'station to customer route '+st.id+' '+q.uid);}
  const leaving=shop.queue[0].uid;shop.queue.shift();for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(!world.npc.has(leaving));assert.equal(world.departures.length,0);assert(shop.queue.every(q=>arrived(q.uid)));
`);
eachGame('fuzz: 700 deterministic random point pairs avoid the blocked counter and remain navigable',`
  let seed=12345;function rand(){seed=(1103515245*seed+12345)>>>0;return seed/2**32}
  let valid=[];for(let i=0;i<1200;i++){let p={x:rand()*1536,y:rand()*1024};if(validPoint(p.x,p.y))valid.push(p)}
  assert(valid.length>300);for(let i=0;i<700;i++){let a=valid[Math.floor(rand()*valid.length)],b=valid[Math.floor(rand()*valid.length)],path=pathfind(a,b);assert(path.length,JSON.stringify({a,b}));let p=a;for(let q of path){assert(directClear(p,q));p=q;}assert(dist(p,b)<1)}
  assert(!validPoint(765,540),'central counter must remain blocked');assert(validPoint(1459,940),'former counter now clear');
`);
eachGame('selectable NPC: hit-test sprite/name, route around obstacles, quick use, expiry cancels route',`
  while(shop.queue.length<4){let seq=shop.customerIndex++;shop.queue.push({...shop.queue[0],uid:'c'+seq,name:customerNames[seq%customerNames.length]})};for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}
  const selected=[],interactions=[],selectCallback=world.onCustomerSelect,interactCallback=world.onCustomerInteract;
  world.onCustomerSelect=(uid)=>{selected.push(uid);selectCallback(uid)};world.onCustomerInteract=(uid,quick)=>{interactions.push({uid,quick});interactCallback(uid,quick)};
  const target=shop.queue[2],p=world.npc.get(target.uid);assert.equal(world.hitCustomer({x:p.x,y:p.y-50}),target.uid);assert.equal(world.hitCustomer({x:p.x,y:p.y-112}),target.uid);
  Object.assign(world.player,STATIONS.find(st=>st.id==='herbs'));assert(world.gotoCustomer(target.uid));assert.equal(world.selectedCustomer,target.uid);assert.equal(selected.at(-1),target.uid);
  for(let i=0;i<240&&world.path.length;i++){advance(50);world.loop(performance.now());assert(validPoint(world.player.x,world.player.y));}
  assert.equal(interactions.at(-1)?.uid,target.uid);assert.equal(interactions.at(-1)?.quick,false);assert(dist(world.player,world.npc.get(target.uid))<=100);assert(world.nearCustomer().uid===target.uid);
  world.use();assert.equal(interactions.at(-1)?.uid,target.uid);assert.equal(interactions.at(-1)?.quick,true);
  let other=shop.queue[0];Object.assign(world.player,STATIONS.find(st=>st.id==='herbs'));assert(world.gotoCustomer(other.uid));assert(world.customerDestination===other.uid);let before=interactions.length;shop.queue=shop.queue.filter(z=>z.uid!==other.uid);for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert.equal(interactions.length,before);assert.equal(world.selectedCustomer,null);assert.equal(world.customerDestination,null);
`);
eachGame('customer panel integration: select via HUD, approach, reject remote/other order, serve and decline',`
  while(shop.queue.length<3){let seq=shop.customerIndex++;shop.queue.push({...shop.queue[0],uid:'c'+seq,name:customerNames[seq%customerNames.length]})};for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}
  updateHUD();const q=shop.queue[1],other=shop.queue[0];assert($('customers').innerHTML.includes('customer:'+q.uid));
  shop.stock[q.item]=10;Object.assign(world.player,STATIONS.find(st=>st.id==='herbs'));processAction('customer:'+q.uid);
  assert.equal(selectedUid,q.uid);assert($('task').innerHTML.includes(q.name));assert($('customers').innerHTML.includes('aria-pressed="true"'));
  for(let i=0;i<240&&world.path.length;i++){advance(50);world.loop(performance.now())}
  assert.equal(drawer,'customer');assert(nearOrder(q.uid));assert($('drawerTitle').textContent.includes(q.name));assert($('drawerBody').innerHTML.includes(ITEMS[q.item].name));
  processAction('serve:'+other.uid);assert(shop.queue.some(x=>x.uid===other.uid));const gold=s.gold;processAction('serve:'+q.uid);assert(!shop.queue.some(x=>x.uid===q.uid));assert(s.gold>gold);assert.equal(shop.served,1);assert.equal(selectedUid,null);assert.equal(drawer,null);
  for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}Object.assign(world.player,STATIONS.find(st=>st.id==='herbs'));interactCustomer(other.uid,false);assert.equal(drawer,'customer');assert(!nearOrder(other.uid));let missed=shop.missed;processAction('decline:'+other.uid);assert.equal(shop.missed,missed);assert(shop.queue.some(x=>x.uid===other.uid));
  processAction('customer:'+other.uid);for(let i=0;i<240&&world.path.length;i++){advance(50);world.loop(performance.now())}assert(nearOrder(other.uid));assert.equal(drawer,'customer');const rep=shop.rep;processAction('decline:'+other.uid);assert(!shop.queue.some(x=>x.uid===other.uid));assert.equal(shop.missed,missed+1);assert.equal(shop.rep,rep);assert.equal(selectedUid,null);assert.equal(drawer,null);
`);
eachGame('normal fresh-game loop: HUD preparation, gather, craft, stock, click customer, serve, upgrade',`
  const steps=()=>{for(let i=0;i<240&&(world.path.length||world.customerDestination!==null);i++){advance(50);world.loop(performance.now());if(i%5===0)tick()}};
  assert.equal(s.gold,100);let q=shop.queue[0];assert.equal(q.name,'Lina');assert.equal(q.item,1);assert($('task').innerHTML.includes('prepare:1'));processAction('go:herbs');steps();assert.equal(drawer,'herbs');processAction('harvest');assert.equal(s.materials[0],25);
  processAction('prepare:'+q.item);steps();assert.equal(drawer,'brew');assert.equal(currentRecipe().id,q.item);assert.equal(s.mode,'Fluss');processAction('start');assert(shop.devices.brew);advance(5000);tick();processAction('go:brew');steps();assert.equal(drawer,'brew');processAction('collect:brew');assert.equal(bag(1),2);assert(shop.milestones.includes('first-brew'));
  assert($('task').innerHTML.includes('go:counter'));assert(!$('task').innerHTML.includes('go:shelf'));processAction('go:shelf');steps();assert.equal(drawer,'shelf');processAction('stockall');assert.equal(shop.stock[1],2);
  assert($('task').innerHTML.includes('go:counter'));processAction('go:counter');steps();assert.equal(drawer,'counter');assert(near('counter'));assert(arrived(q.uid));processAction('serve:'+q.uid);assert.equal(shop.served,1);assert(shop.milestones.includes('first-sale'));assert.equal(shop.rep,1);
  processAction('go:research');steps();assert.equal(drawer,'research');processAction('buy:satchel');assert.equal(level('satchel'),1);assert(shop.milestones.includes('first-upgrade'));assert(s.gold>100);assert.equal(shop.milestones.length,3);
`);
eachGame('fresh state, materials gated by visitor seeds, 44 distinct products',`
  assert.equal(s.gold,100);assert.equal(s.rp,0);assert.equal(s.xp,0);assert.equal(shop.rep,0);assert.equal(s.known.length,0);assert.equal(ITEMS.length,44);assert.equal(new Set(ITEMS.map(z=>z.name)).size,44);assert.equal(BASE.length,28);assert.equal(SPECIAL.length,16);assert.equal(M.length,11);
  assert.equal(s.materials.join(','),'5,5,0,0,0,0,0,0,0,0,0');assert(!unlocked(2));s.campaign.seeds.push(2);s.materials[2]=5;gather(1);assert.equal(s.materials.join(','),'6,5,5,0,0,0,0,0,0,0,0');s.xp=5000;gather(1);assert.equal(s.materials[3],0,'XP alone cannot unlock materials');s.campaign.seeds.push(3);gather(1);assert.equal(s.materials[3],0);s.campaign.seeds.push(4);gather(1);assert.equal(s.materials[4],0);assert(unlocked(3)&&unlocked(4));
`);
eachGame('remote operations rejected; station UI actions harvest and produce',`
  const at=(id)=>{Object.assign(world.player,STATIONS.find(z=>z.id===id));openDrawer(id)};
  const before=s.materials.join(',');openDrawer('herbs');processAction('harvest');assert.equal(s.materials.join(','),before);
  at('herbs');processAction('harvest');assert.equal(s.materials[0],25);processAction('harvest');assert.equal(s.materials[0],25);advance(3001);processAction('harvest');assert.equal(s.materials[0],25);
  at('brew');processAction('pick:3');assert.equal(s.selection.length,0);processAction('pick:0');processAction('pick:1');processAction('mode:Fluss');processAction('start');assert(shop.devices.brew);assert.equal(s.materials[0],24);assert.equal(s.materials[1],4);assert.equal(bag(1),0);
  at('brew');processAction('collect:brew');assert.equal(bag(1),0);assert(shop.devices.brew);advance(5000);processAction('collect:brew');assert.equal(bag(1),2);assert.equal(shop.devices.brew,null);
`);
eachGame('every base recipe: exact ingredient debit, correct mode, output, XP, RP, discovery',`
  shop.milestones=MILESTONES.map(m=>m.id);s.xp=125;s.campaign.seeds=M.slice(0,8).map((_,i)=>i);s.materials=Array(M.length).fill(100);shop.story.done=Story.quests.map(q=>q.id);
  for(let r of BASE){const before=[...s.materials],bp=bag(r.id),xp=s.xp,rp=s.rp;s.selection=[r.b,r.a];s.mode=r.mode;assert(startBase(),'start '+r.name);assert.equal(s.materials[r.a],before[r.a]-(r.a===r.b?2:1));assert.equal(s.materials[r.b],before[r.b]-(r.a===r.b?2:1));assert.equal(bag(r.id),bp);assert(!startBase(),'double-start '+r.name);assert(!collectDevice('brew'),'early collect '+r.name);advance(10000);assert(collectDevice('brew'));assert(!collectDevice('brew'),'double-collect '+r.name);assert.equal(bag(r.id),bp+2);assert.equal(s.xp,xp+25);assert.equal(s.rp,rp+12);assert(s.known.includes(r.id));assert.equal(s.last.perfect,true)}
  assert.equal(new Set(s.known).size,BASE.length);assert.equal(s.experiments,BASE.length);
  const r=recipes[0],bp=bag(0);s.selection=[0,0];s.mode='Fluss';assert(startBase());advance(5000);assert(collectDevice('brew'));assert.equal(bag(0),bp+1);assert.equal(s.last.perfect,false);assert.equal(s.known.length,BASE.length);
`);
eachGame('crafting locks, insufficient duplicate ingredient, and capacity enforcement',`
  s.selection=[0,3];s.materials[3]=30;assert(!canCraft(currentRecipe()));assert(!startBase());s.selection=[0,0];s.materials[0]=1;assert(!startBase());assert.equal(s.materials[0],1);
  assert.equal(maxBatch(),3);assert.equal(stockCap(),60);s.potions[1]=100;stock(1,100);assert.equal(shop.stock[1],60);assert.equal(bag(1),40);stock(1,20);assert.equal(shop.stock[1],60);unstock(1);assert.equal(shop.stock[1],40);assert.equal(bag(1),60);
`);
eachGame('each research upgrade, dependency gates, maximum level and proper deductions',`
  shop.milestones=MILESTONES.map(m=>m.id);s.gold=100000;s.rp=10000;shop.rep=250;
  buyLegacy('master');assert.equal(level('master'),0);buyLegacy('automaton');assert.equal(level('automaton'),0);buyShop('storage');assert(!sl('storage'));
  for(const u of upgrades.filter(x=>x.id!=='master')){assert(allowed(u),'prerequisite '+u.id);for(let i=0;i<u.max;i++){let c=cost(u),g=s.gold,r=s.rp;buyLegacy(u.id);assert.equal(level(u.id),i+1,u.id);assert.equal(s.gold,g-c.gold);assert.equal(s.rp,r-c.rp)}let g=s.gold;buyLegacy(u.id);assert.equal(s.gold,g);assert.equal(level(u.id),u.max)}
  buyLegacy('master');assert(!level('master'));s.known=recipes.map(r=>r.id);buyLegacy('master');assert.equal(level('master'),1);assert.equal(duration(),Math.round(4200*.75**3));assert.equal(marketAvailable(0),120);
  s.xp=125;s.materials=Array(5).fill(100);s.selection=[0,0];s.mode='Ruhe';assert(startBase());assert.equal(shop.devices.brew.yield,7);advance(3000);assert(collectDevice('brew'));assert.equal(bag(0),7);
`);
eachGame('all store upgrades and batch sizes: 3, 5, 8, 10',`
  shop.milestones=MILESTONES.map(m=>m.id);s.gold=100000;s.rp=10000;shop.rep=0;buyShop('window');assert(!sl('window'));shop.rep=150;buyShop('storage');assert(!sl('storage'));
  assert.equal(maxBatch(),3);for(const u of STORE_UP.filter(u=>!u.evening)){let g=s.gold,r=s.rp;buyShop(u.id);assert.equal(sl(u.id),1,u.id);assert.equal(s.gold,g-u.price);assert.equal(s.rp,r-u.rp);buyShop(u.id);assert.equal(s.gold,g-u.price);if(u.id==='batch')assert.equal(maxBatch(),5);if(u.id==='storage')assert.equal(maxBatch(),8);if(u.id==='apparatus')assert.equal(maxBatch(),10)}
  assert.equal(maxBatch(),10);assert.equal(stockCap(),180);s.xp=125;s.materials=Array(5).fill(100);s.selection=[0,0];s.mode='Ruhe';selectedBatch=10;assert(startBase());assert.equal(shop.devices.brew.q,10);assert.equal(shop.devices.brew.yield,30);assert.equal(s.materials[0],80);advance(22000);assert(collectDevice('brew'));assert.equal(bag(0),30);
  s.potions[1]=200;stock(1,200);assert.equal(shop.stock[1],180);assert.equal(bag(1),20);
`);
eachGame('all sixteen speciality recipes and two concurrently operating machines',`
  s.onboarding.paused=true;s.gold=10000;s.rp=10000;shop.rep=250;buyShop('refinery');s.xp=125;s.campaign.scrolls=ITEMS.map(r=>r.id);s.campaign.seeds=M.map((_,i)=>i);s.potions=Array(32).fill(0);s.materials=Array(8).fill(100);s.potions[SPECIAL[0].a]=3;s.potions[SPECIAL[0].b]=3;
  let first=SPECIAL[0],beforeA=bag(first.a),beforeB=bag(first.b);s.selection=[0,1];s.mode='Fluss';assert(startBase());assert(startRefine(first.idx));assert.equal(bag(first.a),beforeA-1);assert.equal(bag(first.b),beforeB-1);assert(shop.devices.brew&&shop.devices.refine);assert(!collectDevice('refine'));advance(5000);assert(collectDevice('brew'));assert(!collectDevice('refine'));advance(2000);assert(collectDevice('refine'));assert.equal(bag(first.id),1);
  for(const r of SPECIAL.slice(1)){for(const id of [r.a,r.b])if(!bag(id))changeBag(id,1);let a=bag(r.a),b=bag(r.b),xp=s.xp,rp=s.rp,prior=bag(r.id);assert(startRefine(r.idx));assert(!startRefine(r.idx));assert.equal(bag(r.a),a-1);assert.equal(bag(r.b),b-1);advance(8000);assert(collectDevice('refine'));assert.equal(bag(r.id),prior+1);assert.equal(s.xp,xp+40);assert.equal(s.rp,rp+22);assert(shop.discovered.includes(r.id));assert(!collectDevice('refine'))}
  assert.equal(new Set(shop.discovered).size,SPECIAL.length);assert.equal(shop.discovered.length,SPECIAL.length);
`);
eachGame('stock prioritizes pending customers, sale arrives first and is atomic, wholesale and contract economy',`
  shop.milestones=MILESTONES.map(m=>m.id);const q=shop.queue[0];assert.equal(q.item,1);s.potions[0]=100;s.potions[1]=12;stockAll();assert(shop.stock[1]>=q.qty);assert.equal(total(shop.stock),stockCap());assert(!serve(q.uid),'cannot sell before arrival');for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(arrived(q.uid));let g=s.gold,stockBefore=shop.stock[1];assert(serve(q.uid));assert.equal(s.gold,g+customerValue(ITEMS[1])*q.qty);assert.equal(shop.rep,1);assert.equal(shop.served,1);assert.equal(shop.stock[1],stockBefore-q.qty);assert(!serve(q.uid));assert.equal(shop.queue.length,0);
  unstock(1);s.known=[1];s.potions[1]=20;g=s.gold;let price=wholesalePrice(ITEMS[1]);wholesale(1,false);assert.equal(bag(1),19);assert.equal(s.gold,g+price);g=s.gold;let quote=wholesaleQuote(1,19);wholesale(1,true);assert.equal(bag(1),0);assert.equal(s.gold,g+quote);changeBag(15,3);g=s.gold;quote=wholesaleQuote(15,3);wholesale(15,true);assert.equal(bag(15),0);assert.equal(s.gold,g+quote);assert(!guildHTML().includes('Auftrag abliefern'));assert.equal(shop.rep,1);
`);
eachGame('bulk stocking reserves cumulative demand for duplicate orders before miscellaneous inventory',`
  shop.queue=[{uid:'c1',item:1,qty:3,name:'Lina',color:'#876',patience:100000},{uid:'c2',item:1,qty:3,name:'Marek',color:'#876',patience:100000}];shop.stock[0]=54;s.potions[0]=100;s.potions[1]=100;
  stockAll();assert.equal(shop.stock[1],6);assert.equal(shop.stock[0],54);assert.equal(bag(1),94);assert.equal(total(shop.stock),stockCap());
`);
eachGame('customer expiry, inactive tab freeze, new-day turnover, clerk automation',`
  s.onboarding.paused=true;shop.spawnTimer=999999;let q=shop.queue[0];q.patience=1000;document.hidden=true;advance(2000);tick();assert(shop.queue.some(x=>x.uid===q.uid));document.hidden=false;advance(1000);tick();assert(!shop.queue.some(x=>x.uid===q.uid));
  shop.dayElapsed=DAY_LENGTH-50;shop.day=1;shop.daySales=3;shop.dayRevenue=120;advance(100);tick();assert(shop.evening);assert.equal(shop.day,1);assert(startDay("market"));assert.equal(shop.day,2);assert.equal(shop.daySales,0);assert.equal(shop.dayRevenue,0);
  shop.queue=[];shop.up.clerk=1;shop.stock[1]=20;spawnCustomer();q=shop.queue[0];for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(arrived(q.uid));let served=shop.served;tick();assert.equal(shop.served,served+1);assert(!shop.queue.some(x=>x.uid===q.uid));
`);

test('offline uses finite existing stock, no free resources and no offline customer expiry',()=>{
  const local={},g=createGame({local});g.run(`s.xp=125;s.campaign.seeds=[0,1,2,3,4];s.up={apprentice:1,golem:1,automaton:1,crucible:3};s.known=[1];s.autoRecipe=1;s.materials=[3,3,7,0,0];s.potions=Array(15).fill(0);shop.queue[0].patience=80000;save()`);
  const reboot=createGame({local,start:initialClock+24*60*60*1000});reboot.run(`assert.equal(s.experiments,0);assert.equal(bag(1),6);assert.equal(s.materials.join(','),'0,0,7,0,0,0,0,0,0,0,0');assert.equal(shop.queue[0].patience,80000);assert(s.logs.some(x=>x.text.includes('Offline')));`);
  createGame({local,start:initialClock+24*60*60*1000}).run(`assert.equal(s.experiments,0);assert.equal(bag(1),6)`);
});
test('persisted active jobs, collection after reload, save roundtrip and legacy data preserved',()=>{
  const local={'alchemist-matter-v1':JSON.stringify({gold:9999,known:[1],materials:[99,99,99,0,0],potions:Array(15).fill(99),version:1})},g=createGame({local});g.run(`shop.milestones=MILESTONES.map(m=>m.id);assert.equal(s.gold,100);s.selection=[0,1];s.mode='Fluss';assert(startBase());s.gold=321;shop.rep=3;save()`);const old=local['alchemist-matter-v1'];
  createGame({local,start:initialClock+10000}).run(`assert.equal(s.gold,321);assert.equal(shop.rep,3);assert(shop.devices.brew);assert.equal(bag(1),0);assert(collectDevice('brew'));save()`);
  createGame({local,start:initialClock+20000}).run(`assert.equal(s.gold,321);assert.equal(shop.rep,3);assert.equal(shop.devices.brew,null);assert.equal(bag(1),2)`);assert.equal(local['alchemist-matter-v1'],old);
});
test('0.15 separate practice: same onboarding and prices, reload and reset preserve normal save',()=>{
 const local={},normal=createGame({local});normal.run('s.gold=444;save()');const before=local['alchemist-0.3-normal'];
 const t=createGame({search:'?tutorial=1',local});t.run(`
 assert(PRACTICE_MODE);assert(!TRAINING_MODE);assert.equal(KEY,TUTORIAL_KEY);assert.equal(s.onboarding.step,0);assert.equal(maxBatch(),3);assert.equal(s.gold,100);assert.equal(shop.queue[0].name,"Lina");
 const at=id=>{Object.assign(world.player,STATIONS.find(z=>z.id===id));openDrawer(id)};
 at("herbs");processAction("harvest");assert.equal(s.onboarding.step,1);at("brew");processAction("pick:0");processAction("pick:1");assert.equal(s.mode,"Fluss");processAction("start");assert.equal(s.onboarding.step,2);advance(5000);assert(collectDevice("brew"));assert.equal(s.onboarding.step,3);at("shelf");stockAll();assert.equal(s.onboarding.step,4);for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(serve(shop.queue[0].uid));assert.equal(s.onboarding.step,5);at("research");assert(buyLegacy("satchel"));assert.equal(s.onboarding.step,INTRO_COUNT);save();
 `);
 assert.equal(local['alchemist-0.3-normal'],before);createGame({search:'?tutorial=1',local,start:initialClock+100000}).run('assert.equal(s.onboarding.step,INTRO_COUNT);assert.equal(level("satchel"),1);processAction("confirmReset");assert.equal(s.onboarding.step,0);assert.equal(s.gold,100)');
 assert.equal(local['alchemist-0.3-normal'],before);createGame({local}).run('assert.equal(s.gold,444);processAction("confirmReset");assert.equal(s.gold,100);assert.equal(shop.served,0)');
});

test('milestones award exact one-time bonuses, persist, practice awards stay isolated',()=>{
  const local={},g=createGame({local});g.run(`
    assert.equal(MILESTONES.length,14);assert.equal(shop.milestones.length,0);assert.equal(checkMilestones(),false);
    function check(id,trigger,deltaGold=0,deltaRP=0){let m=MILESTONES.find(m=>m.id===id),gold=s.gold,rp=s.rp;trigger();checkMilestones();assert(shop.milestones.includes(id),id);assert.equal(s.gold,gold+deltaGold+m.gold,id+' gold');assert.equal(s.rp,rp+deltaRP+m.rp,id+' research');let g=s.gold,r=s.rp,count=shop.milestones.length;assert.equal(checkMilestones(),false);assert.equal(s.gold,g);assert.equal(s.rp,r);assert.equal(shop.milestones.length,count);}
    s.selection=[0,1];s.mode='Fluss';assert(startBase());advance(5000);check('first-brew',()=>assert(collectDevice('brew')),0,12);assert.equal(shop.milestones.length,1);
    stockAll();for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}let q=shop.queue[0];check('first-sale',()=>assert(serve(q.uid)),customerValue(ITEMS[q.item])*q.qty,2);
    let c=cost(upgrades.find(u=>u.id==='satchel'));check('first-upgrade',()=>buyLegacy('satchel'),-c.gold,-c.rp);
    check('known-shop',()=>{shop.rep=5});s.gold+=10000;s.rp+=10000;let u=STORE_UP.find(u=>u.id==='refinery');check('refinery',()=>buyShop('refinery'),-u.price,-u.rp);
    s.potions[0]=1;s.potions[1]=1;s.campaign.scrolls.push(15);assert(startRefine(0));advance(8000);check('special',()=>assert(collectDevice('refine')),0,22);
    shop.rep=22;u=STORE_UP.find(u=>u.id==='clerk');check('helper',()=>buyShop('clerk'),-u.price,-u.rp);
    check('codex',()=>{s.known=recipes.map(r=>r.id);shop.discovered=SPECIAL.slice(0,8).map(r=>r.id)});shop.rep=65;u=STORE_UP.find(u=>u.id==='ambassador');check('royal',()=>buyShop('ambassador'),-u.price,-u.rp);
    assert.equal(new Set(shop.milestones).size,9);assert(progressionHTML().includes('Ein guter Ruf reist weit'));save();
  `);
  const saved=JSON.parse(local['alchemist-0.3-normal']),reboot=createGame({local,start:initialClock+100000});reboot.run(`assert.equal(shop.milestones.length,9);assert.equal(checkMilestones(),false);assert.equal(s.gold,${saved.gold});assert.equal(s.rp,${saved.rp});`);
  createGame({search:'?tutorial=1',local}).run(`s.experiments=50;shop.served=50;shop.rep=80;s.up.satchel=1;let g=s.gold,r=s.rp;assert(checkMilestones());assert(shop.milestones.length>0);assert(s.gold>g);assert(s.rp>r);`);
});
eachGame('practice uses identical crafting, payroll, limits, and full campaign availability',`
 assert(PRACTICE_MODE);assert.equal(maxBatch(),3);assert.equal(stockCap(),60);assert.equal(currentVisitor(),null);s.selection=[0,1];s.mode="Fluss";selectedBatch=2;assert(startBase());advance(10000);assert(collectDevice("brew"));assert.equal(bag(1),4);assert.equal(s.materials[0],3);assert.equal(s.materials[1],3);s.onboarding.step=INTRO_COUNT;shop.up.restocker=1;shop.milestones=MILESTONES.map(m=>m.id);let g=s.gold;assert(endDay(true));assert.equal(s.gold,g-15);assert(startDay("garden"));assert.equal(shop.day,2);assert.equal(gatherLeft(),5);
`,{search:'?tutorial=1'});

test('multi-tab stale writer cannot overwrite newer progress or resurrect a reset save',()=>{
  const local={},a=createGame({local});a.run(`s.gold=777;advance(10);save()`);
  let b=createGame({local,start:initialClock+20});b.run(`assert.equal(s.gold,777);s.gold=888;advance(10);save()`);const newer=local['alchemist-0.3-normal'];
  a.run(`s.gold=999;advance(40);emitWindow('pagehide',{});assert(saveConflict);assert(!storageOK);assert($('saveText').textContent.includes('Tab'));`);assert.equal(local['alchemist-0.3-normal'],newer);
  b.run(`selectedBatch=10;stockQty=10;shop.rep=99;processAction('confirmReset');assert.equal(s.gold,100);assert.equal(selectedBatch,1);assert.equal(stockQty,5);assert.equal(world.selectedCustomer,null);assert.equal(world.customerDestination,null);assert.equal(shop.rep,0);advance(10);save();`);const reset=local['alchemist-0.3-normal'];
  a.run(`processAction('confirmReset');save();emitWindow('pagehide',{})`);assert.equal(local['alchemist-0.3-normal'],reset);
  createGame({local,start:initialClock+100}).run(`assert.equal(s.gold,100);assert.equal(shop.rep,0);assert(!saveConflict)`);
});
test('corrupt local JSON falls back safely, storage unavailability is nonfatal',()=>{
  const g=createGame({local:{'alchemist-0.3-normal':'{invalidJSON'} });g.run(`assert.equal(s.gold,100);localStorage.setItem=()=>{throw new Error('quota exceeded')};s.gold=200;save();assert(!storageOK);assert.equal(s.gold,200);`);
});

eachGame('physical supply replaces idle resources and duplicate packages; trade upgrades retain value',`
  assert.equal(manualYield(),4);s.materials=[1,0,40,0,0,0,0,0];advance(120000);tick();assert.equal(s.materials.join(','),'1,0,40,0,0,0,0,0');
  assert(!herbsHTML().includes('Automatische Versorgung'));assert(!herbsHTML().includes('Vorratspaket'));assert.equal(marketAvailable(1),60);
  s.up={satchel:2,apprentice:1,golem:1};shop.up.supplier=1;assert.equal(manualYield(),8);assert.equal(gardenYield(0),20);assert.equal(marketAvailable(1),150);assert.equal(marketCost(1,10),Math.ceil(Village.marketPrice(1,10)*.8));
  gardenState().built=true;s.onboarding.paused=true;assert(canGather());assert(herbsHTML().includes('data-ui="harvest"'));
`);
eachGame('order restocker recovers full shelves, automatic abfülling and central counter service',`
  shop.queue=[{uid:'c0',name:'Lina',color:'#876',item:1,qty:3,patience:100000},{uid:'c1',name:'Marek',color:'#876',item:1,qty:3,patience:100000}];
  shop.stock[0]=60;s.potions[1]=6;assert.equal(orderStockNeed(),6);assert.equal(stockOrders(true),6);assert.equal(shop.stock[0],54);assert.equal(shop.stock[1],6);assert.equal(bag(0),6);assert.equal(bag(1),0);assert.equal(total(shop.stock),60);
  shop.up.restocker=1;shop.stock[1]=0;s.potions[1]=6;advance(3500);tick();assert.equal(shop.stock[1],6);assert.equal(bag(1),0);
  shop.up.bottler=1;s.materials=[30,30,30,0,0];s.selection=[0,1];s.mode='Fluss';selectedBatch=3;assert(startBase());advance(10000);tick();assert.equal(shop.devices.brew,null);assert.equal(bag(1),6);
`);
eachGame('daily goal rewards one time and renews on new day',`
  s.onboarding.paused=true;shop.daySales=shop.dayTarget;let g=s.gold,rp=s.rp;assert(dailyGoal());assert.equal(s.gold,g+24);assert.equal(s.rp,rp+3);assert(!dailyGoal());shop.dayElapsed=DAY_LENGTH-50;advance(100);tick();assert(shop.evening);assert(startDay("market"));assert.equal(shop.day,2);assert(!shop.dayRewarded);assert.equal(shop.daySales,0);assert.equal(shop.dayGoal.kind,"product");assert.equal(shop.dayTarget,3);
`);
test('version 0.3 migration preserves progress and gives one-time unlocked supply package, relocates blocked player',()=>{
 const local={},g=createGame({local});g.run(`s.gold=777;s.xp=50;shop.rep=11;s.known=[0,1];s.materials=[1,2,3,4,0];shop.position={x:765,y:585};shop.up.clerk=1;shop.milestones=MILESTONES.map(m=>m.id);delete shop.supplyVersion;delete s.campaign;save()`);
 createGame({local,start:initialClock}).run(`assert.equal(s.gold,777);assert.equal(shop.rep,11);assert.equal(s.materials.join(','),'13,14,15,16,0,0,0,0,0,0,0');assert.equal(shop.supplyVersion,1);assert(validPoint(world.player.x,world.player.y));assert.equal(world.player.x,PLAYER_START.x);assert.equal(world.player.y,PLAYER_START.y);assert(sl('clerk'));save()`);
 createGame({local,start:initialClock}).run(`assert.equal(s.materials.join(','),'13,14,15,16,0,0,0,0,0,0,0');assert.equal(s.gold,777)`);
});
eachGame('helper is visible and walks behind the counter, NPC order text hits across its entire shown width',`
  shop.up.clerk=1;world.loop(world.now-5);assert(Number.isFinite(world.clerkActor.x));assert(Number.isFinite(world.clerkActor.y));for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(world.clerkActor);assert(validPoint(world.clerkActor.x,world.clerkActor.y));assert(world.clerkActor.y<443);assert(world.characterSprites.get(Characters.actor(world.clerkActor)).src.includes('clerk.webp'));
  Object.assign(world.characterSprites.get(Characters.src("jorin")),{complete:true,naturalWidth:188,naturalHeight:260});let rendered=0;world.ctx.drawImage=(img,...args)=>{if(img===world.characterSprites.get(Characters.src("jorin"))){assert(args.every(Number.isFinite));rendered++}};advance(16);world.loop(performance.now());assert(rendered>0,'clerk art must actually be drawn');
  const q=shop.queue[0],p=world.npc.get(q.uid);assert(p.y>624);assert(world.orderText(p).includes(ITEMS[q.item].name));assert(world.orderText(p).includes('×'+q.qty));assert.equal(world.hitCustomer({x:p.x+world.orderBubbleWidth(p)/2-2,y:p.y-145}),q.uid);
  shop.stock[q.item]=q.qty;advance(100);world.loop(performance.now());assert(world.clerkActor.work);
`);
eachGame('courtyard entry, visitor, mailbox, return, indoor station routing and position persistence',`
 const walk=()=>{for(let i=0;i<350;i++){advance(50);world.loop(performance.now());if(!world.path.length&&!world.destination&&!world.pendingInteriorStation&&!world.pendingExteriorStation)break}};
 shop.day=2;refreshVisitor();world.goto('gate');walk();assert(world.inCourtyard);assert(world.visitorAvailable);assert(!near('brew'));assert(!nearOrder(shop.queue[0].uid));
 let inn={...shop.position};assert(validPoint(inn.x,inn.y));world.goto('visitor');walk();assert.equal(drawer,'visitor');assert(world.nearExterior('visitor'));assert($('drawerBody').innerHTML.includes('Mira'));
 processAction('claimvisitor:mira');assert(s.campaign.claimed.includes('mira'));assert.equal(drawer,'letters');assert(!world.visitorAvailable);let gold=s.gold;assert(!claimVisitor('mira'));assert.equal(s.gold,gold);
 world.goto('mailbox');walk();assert.equal(drawer,'mailbox');assert(near('mailbox'));assert($('drawerBody').innerHTML.includes('Gartenkiste'));assert.equal(shop.position.x,inn.x);assert.equal(shop.position.y,inn.y);
 world.goto('brew');walk();assert(!world.inCourtyard);assert.equal(drawer,'brew');assert(near('brew'));
`);
eachGame('recipe chooser survives automatic helper sale, supply, restock, and production updates',`
 s.known=[0,1,2];shop.resonanceVerified=[0,1,2];s.materials.fill(30);shop.up.clerk=shop.up.restocker=shop.up.bottler=1;s.up.automaton=1;s.autoRecipe=0;
 for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}shop.stock[1]=5;Object.assign(world.player,STATIONS.find(z=>z.id==='brew'));openDrawer('brew');processAction('recipeToggle');assert(recipeExpanded);assert(!$('recipeList').hidden);
 let html=$('recipeList').innerHTML,replacements=0;Object.defineProperty($('recipeList'),'innerHTML',{get:()=>html,set:v=>{html=v;replacements++}});
 advance(15000);tick();assert.equal(drawer,'brew');assert(recipeExpanded);assert.equal(replacements,0);assert(shop.served>=1);assert(bag(0)>=1);assert.equal(s.experiments,0);processAction('recipe:2');assert.equal(currentRecipe().id,2);assert.equal(s.mode,'Impuls');assert(!recipeExpanded);assert.equal(drawer,'brew');
`);
eachGame('evening is a deliberate phase, unlocks renovations, preserves queued customers and grants plan for next day',`
 shop.rep=300;s.gold=1000000;s.rp=100000;shop.up.supplier=1;let u=STORE_UP.find(x=>x.id==='greenhouse');buyShop(u.id);assert(!sl(u.id));assert(!endDay());shop.dayElapsed=60000;assert(endDay());assert(shop.evening);let q=shop.queue[0],pat=q.patience;advance(10000);tick();assert.equal(q.patience,pat);let g=s.gold;buyShop(u.id);assert.equal(sl(u.id),1);assert.equal(s.gold,g-u.price);g=s.gold;let c=shopCost(u);buyShop(u.id);assert.equal(sl(u.id),2);assert.equal(s.gold,g-c.gold);assert(startDay('workshop'));assert(!shop.evening);assert.equal(shop.day,2);assert.equal(dayPlan().yield,1);assert(!startDay('garden'));assert.equal(dayPlan().yield,1);assert.equal(shop.dayHistory.length,1);
`);
eachGame('mailbox partial crate reserves actual inventory, atomic delivery and no duplicate or remote reward',`
 const walk=()=>{for(let i=0;i<350;i++){advance(50);world.loop(performance.now());if(!world.path.length&&!world.destination&&!world.pendingInteriorStation&&!world.pendingExteriorStation)break}};
 shop.day=2;refreshVisitor();world.goto('visitor');walk();assert(near('visitor'));assert(claimVisitor('mira'));const o=Campaign.orders(s.campaign)[0];assert(o);assert(!packOrder(o.id));assert(!shipOrder(o.id));world.goto('mailbox');walk();assert(near('mailbox'));s.potions[0]=3;shop.stock[1]=2;assert(packOrder(o.id));assert.equal(crateFor(o.id)[0],3);assert.equal(crateFor(o.id)[1],2);assert.equal(bag(0),0);assert.equal(shop.stock[1],0);assert(!shipOrder(o.id));assert(unpackOrder(o.id));assert.equal(bag(0),3);assert.equal(bag(1),2);assert(packOrder(o.id));s.potions[0]=3;s.potions[1]=3;let rep=shop.rep,g=s.gold;shop.milestones=MILESTONES.map(m=>m.id);assert(shipOrder(o.id));assert.equal(shop.rep,rep+o.reward.rep);assert.equal(s.gold,g+o.reward.gold);assert.equal(bag(0),0);assert.equal(bag(1),0);assert(!shop.crates[o.id]);assert(!shipOrder(o.id));assert.equal(s.campaign.completed.length,1);
`);
test('v0.4 full old save migrates without removing gold, stock, upgrades, known recipes, seeds or jobs',()=>{
 const local={},g=createGame({local});g.run(`s.gold=9821;s.rp=433;s.xp=2600;s.known=recipes.map(r=>r.id);s.materials=[30,40,50,60,70];s.potions=Array(15).fill(19);shop.stock=Array(23).fill(2);shop.special=Array(8).fill(7);shop.rep=95;shop.up.clerk=1;shop.day=23;shop.milestones=MILESTONES.map(m=>m.id);shop.discovered=SPECIAL.slice(0,8).map(r=>r.id);delete s.campaign;delete s.onboarding;delete shop.dayElapsed;save()`);
 const reboot=createGame({local});reboot.run(`assert.equal(s.gold,9821);assert.equal(s.rp,433);assert.equal(s.known.length,15);assert.equal(shop.discovered.length,8);assert.equal(s.materials.join(','),'30,40,50,60,70,0,0,0,0,0,0');assert.equal(bag(14),19);assert.equal(bag(22),7);assert.equal(shop.stock[22],2);assert.equal(shop.stock[39],0);assert.equal(shop.day,23);assert(sl('clerk'));assert(unlocked(4));assert(!unlocked(5));assert(revealed(22));assert(currentVisitor().id==='mira')`);
});
eachGame('entire 13-delivery campaign uses actual production recipes, refinement gates, mailbox and rewards without a softlock',`
 s.campaign.seeds.push(2);
 shop.milestones=MILESTONES.map(m=>m.id);shop.up.refinery=1;shop.up.apparatus=1;shop.up.refinebatch=4;s.rp=10000;s.gold=10000;
 const visit=()=>{world.inCourtyard=true;world.visitorAvailable=true;Object.assign(world.player,COURTYARD_STATIONS.find(x=>x.id==='visitor'));};
 const mail=()=>{world.inCourtyard=true;Object.assign(world.player,COURTYARD_STATIONS.find(x=>x.id==='mailbox'));};
 function produce(id,quantity){const r=ITEMS[id];let guard=0;while(bag(id)<quantity){assert(++guard<100,'production guard '+r.name);if(isBase(id)){assert(unlocked(r.a)&&unlocked(r.b),'seed prerequisite '+r.name);for(let i of [r.a,r.b])s.materials[i]=1000;selectedBatch=Math.min(maxBatch(),Math.ceil((quantity-bag(id))/yieldFor(r,r.mode)));s.selection=[r.a,r.b];s.mode=r.mode;assert(startBase(),'base '+r.name);advance(60000);assert(collectDevice('brew'));}else{assert(refineAvailable(r),'refinement prerequisite '+r.name);let q=Math.min(refineMax(),Math.ceil((quantity-bag(id))/2));produce(r.a,q);produce(r.b,q);selectedRefineBatch=q;assert(startRefine(r.idx),'refine '+r.name);advance(60000);assert(collectDevice('refine'));}}}
 let loops=0;while(!Campaign.progress(s.campaign,campaignStats()).complete){assert(++loops<60,'campaign loop');let p=Campaign.progress(s.campaign,campaignStats());if(p.next&&p.next.after.every(id=>s.campaign.completed.includes(id))){shop.day=Math.max(shop.day,p.next.day);shop.rep=Math.max(shop.rep,p.next.rep);visit();assert(claimVisitor(p.next.id),'claim '+p.next.id)}else{let o=Campaign.orders(s.campaign)[0];assert(o,'order must be open');for(let x of o.items)produce(x.id,x.qty);mail();assert(shipOrder(o.id),'ship '+o.id)}}
 assert.equal(s.campaign.completed.length,13);assert.equal(s.campaign.claimed.length,14);assert(s.campaign.seeds.length===8);assert(s.campaign.scrolls.length===40);assert(shop.discovered.includes(39));assert(Campaign.progress(s.campaign,campaignStats()).complete);
`);
eachGame('repeated scene transitions retain separate backgrounds and reset the canvas even on mobile-sized viewport',`
 const origGold=s.gold,origMats=[...s.materials],origRevision=world.sceneRevision;
 world.viewport.clientWidth=390;world.viewport.clientHeight=380;world.camera();
 assert.equal(world.world.dataset.scene,'shop');assert.equal(world.shopArt.hidden,false);assert.equal(world.yardArt.hidden,true);
 let resets=0;Object.defineProperty(world.canvas,'width',{get:()=>1536,set:v=>{assert.equal(v,1536);resets++}});
 for(let k=0;k<8;k++){
  assert(world.enterCourtyard());assert(world.inCourtyard);assert.equal(world.world.dataset.scene,'courtyard');assert(world.shopArt.hidden);assert(!world.yardArt.hidden);assert(Number.isFinite(world.camX)&&Number.isFinite(world.camY));advance(16);world.loop(performance.now());
  assert(world.exitCourtyard());assert(!world.inCourtyard);assert.equal(world.world.dataset.scene,'shop');assert(!world.shopArt.hidden);assert(world.yardArt.hidden);assert(validPoint(world.player.x,world.player.y));assert(Number.isFinite(world.camX)&&Number.isFinite(world.camY));advance(16);world.loop(performance.now());
 }
 assert.equal(world.sceneRevision,origRevision+16);assert.equal(resets,16);assert.equal(s.gold,origGold);assert.deepEqual(s.materials,origMats);assert.equal(world.ctx.globalAlpha,1);
`);
test("normal saves automatically start the guided tutorial, resume on reload, and complete real actions",()=>{
 const local={},g=createGame({local});
 g.run(`assert(introActive());assert.equal(s.onboarding.step,0);assert(!$("tutorialBanner").hidden);assert($("coachProgress").textContent.includes("1/6"));
 let patience=shop.queue[0].patience;advance(1000);tick();assert.equal(shop.dayElapsed,0);assert.equal(shop.queue[0].patience,patience);
 Object.assign(world.player,STATIONS.find(z=>z.id==="herbs"));openDrawer("herbs");processAction("harvest");assert.equal(s.onboarding.step,1);save();`);
 const next=createGame({local});next.run(`assert(introActive());assert.equal(s.onboarding.step,1);
 let at=id=>{Object.assign(world.player,STATIONS.find(z=>z.id===id));openDrawer(id)};
 at("brew");processAction("pick:0");processAction("pick:1");processAction("mode:Fluss");processAction("start");assert.equal(s.onboarding.step,2);
 advance(6000);at("brew");processAction("collect:brew");assert.equal(s.onboarding.step,3);assert.equal(bag(1),2);
 at("shelf");processAction("stockall");assert.equal(s.onboarding.step,4);
 for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}at("counter");assert(serve(shop.queue[0].uid));assert.equal(s.onboarding.step,5);
 at("research");processAction("buy:satchel");assert.equal(s.onboarding.step,6);assert(!introActive());assert.equal(shop.served,1);assert.equal(level("satchel"),1);assert.equal(activeTip().id,"intro-done");dismissGuide();assert(s.onboarding.seen.includes("intro-done"));assert.equal(activeTip(),null);advance(1000);tick();assert.equal(shop.dayElapsed,0,"Der Skilltree hält die Zeit an");closeDrawer();advance(1000);tick();assert(shop.dayElapsed>0);save();`);
 createGame({local}).run(`assert(!introActive());assert.equal(s.onboarding.step,6);assert.equal(shop.served,1);assert(s.onboarding.seen.includes("intro-done"));assert.equal(activeTip(),null);shop.evening=true;assert.equal(activeTip().id,"evening")`);
});
test("skipping and resuming does not reset anything; unlocked tips are acknowledged once",()=>{
 const local={},g=createGame({local});g.run(`s.gold=777;dismissGuide();assert(!introActive());assert(s.onboarding.paused);assert.equal(s.gold,777);assert.equal(activeTip().id,"resource-v2");dismissGuide();assert(s.onboarding.seen.includes("resource-v2"));assert(!pendingTips().some(t=>t.id==="resource-v2"));assert(!pendingTips().some(t=>t.id==="visitor"));save()`);
 const next=createGame({local});next.run(`assert(s.onboarding.paused);assert.equal(s.gold,777);assert(s.onboarding.seen.includes("resource-v2"));resumeIntro();assert(introActive());assert.equal(s.gold,777);dismissGuide();
 shop.evening=true;assert.equal(activeTip().id,"evening");dismissGuide();shop.evening=false;shop.day=2;assert(!pendingTips().some(t=>t.id==="evening"));
 shop.day=3;s.campaign.claimed.push("mira");s.campaign.seeds.push(3);shop.rep=5;shop.up.refinery=1;shop.up.clerk=1;assert(pendingTips().some(t=>t.id==="scrolls"));assert(pendingTips().some(t=>t.id==="deliveries"));assert(pendingTips().some(t=>t.id==="seed-3"));assert(pendingTips().some(t=>t.id==="refinery"));assert(pendingTips().some(t=>t.id==="clerk"));
 for(let i=0;i<30&&pendingTips().length;i++){shop.day++;let t=activeTip();assert(t);dismissGuide();assert.equal(activeTip(),null)}save();`);
 createGame({local}).run(`assert(s.onboarding.seen.includes("refinery"));assert(s.onboarding.seen.includes("seed-3"));assert(s.onboarding.seen.includes("clerk"));assert(!pendingTips().some(t=>t.id==="refinery"))`);
});
test("legacy real save stays at its current progress and still offers future unlock tutorials",()=>{
 const local={},g=createGame({local});g.run(`s.gold=4321;s.xp=230;s.known=[1,3];shop.rep=11;shop.served=12;shop.milestones=MILESTONES.map(m=>m.id);shop.day=4;shop.up.refinery=1;s.campaign.claimed=["mira"];s.campaign.seeds=[0,1,2,3];delete s.onboarding;save()`);
 createGame({local}).run(`assert.equal(s.gold,4321);assert.equal(shop.rep,11);assert.equal(shop.day,4);assert(!introActive());assert.equal(s.onboarding.step,6);assert(s.onboarding.seen.includes("visitor"));assert(s.onboarding.seen.includes("seed-3"));assert(!pendingTips().some(t=>t.id==="visitor"));shop.up.clerk=1;assert(pendingTips().some(t=>t.id==="clerk"))`);
});
eachGame("refinement cards mark ready recipes, missing ingredients, and locked workshop without changing stock",`
 assert(refineHTML().includes("Werkstatt freischalten"));s.onboarding.paused=true;shop.up.refinery=1;shop.rep=10;s.campaign.scrolls.push(15);s.potions[0]=1;s.potions[1]=1;
 let h=refineHTML();assert(h.includes("craftable"));assert(h.includes("Jetzt veredeln"));assert(h.includes("Bereit zum Veredeln"));s.potions[0]=0;h=refineHTML();assert(h.includes("Zutaten fehlen"));assert(h.includes("prepare:0:1"));assert.equal(s.potions[1],1);
`);
eachGame('enterprise traffic scales orders and NPCs while tutorial first order stays two',`
 s.onboarding.paused=true;assert.equal(shop.queue[0].qty,2);
 openDrawer('staff');assert(setTraffic('quiet'));assert.equal(customerCapacity(),1);let slow=Enterprise.spawnInterval(shop);
 assert(setTraffic('busy'));assert.equal(customerCapacity(),3);assert(Enterprise.spawnInterval(shop)<slow);
 shop.rep=100;shop.up.storage=1;shop.up.apparatus=1;s.known=[1,2];s.potions[1]=100;
 assert.equal(customerCapacity(),3);assert(Enterprise.orderLimit(shop,maxBatch())>=7);
 assert(Enterprise.orderQty(shop,maxBatch(),false,refineMax(),50,()=>.9)>5);
 assert.equal(Enterprise.orderQty(shop,maxBatch(),false,refineMax(),2,()=>.9),2);
 while(shop.queue.length<3)assert(spawnCustomer());assert(!spawnCustomer());
 for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}
 assert(shop.queue.every(q=>arrived(q.uid)));assert.equal(new Set([...world.npc.values()].map(p=>p.x+':'+p.y)).size,3);
 assert(shop.queue.some(q=>q.qty>=4));assert(shop.queue.every(q=>q.qty>0&&q.qty<=24));
 closeDrawer();assert(!setTraffic('quiet'));openDrawer('staff');assert(setTraffic('quiet'));assert.equal(shop.queue.length,3);
`);
eachGame('staff hires, assignment, training, automation, and role persistence checks',`
 s.onboarding.paused=true;openDrawer('staff');shop.rep=40;s.gold=4000;s.rp=100;shop.up.restocker=1;shop.up.clerk=1;
 assert(!hireStaff('elin'));assert.equal(rolePower('sales'),1);assert.equal(rolePower('stock'),1);
 assert(hireStaff('varek'));assert(!hireStaff('varek'));assert.equal(rolePower('supply'),1);
 assert(assignStaff('eda','idle'));assert.equal(rolePower('stock'),0);let gold=s.gold,rp=s.rp;assert(trainStaff('varek'));assert.equal(s.gold,gold-65);assert.equal(s.rp,rp-5);assert.equal(rolePower('supply'),1.3);
 assert(!assignStaff('varek','garden'));assert(assignStaff('eda','stock'));assert.equal(rolePower('stock'),1);
 let before=s.materials[1],goldBefore=s.gold,stockBefore=marketAvailable(1);assert(supplyAutomation(Date.now()));assert.equal(s.materials[1],before+10);assert.equal(s.gold,goldBefore-marketCost(1,10));assert.equal(marketAvailable(1),stockBefore-10);assert(Enterprise.roster(shop).find(x=>x.id==='varek').tasks===1);
 assert(assignStaff('varek','idle'));advance(10000);assert(!supplyAutomation(Date.now()));world.advanceInteriorActors(shop,shop.queue,.1);assert.equal(world.staffActors.size,3);
`);
eachGame('walkable greenhouse, build gate, grow, harvest, extend, automation, and route back to a station',`
 s.onboarding.paused=true;shop.rep=0;s.gold=2000;
 function walk(){for(let i=0;i<700&&world.path.length;i++){advance(50);world.loop(performance.now())}}
 assert(world.goto('greenhouse'));walk();assert(world.inCourtyard&&!world.inGarden);assert.equal(drawer,'greenhouse');assert(!buildGarden());
 shop.rep=1;let gold=s.gold;assert(buildGarden());assert.equal(s.gold,gold-150);assert(world.inGarden);assert.equal(world.world.dataset.scene,'garden');assert(world.shopArt.hidden&&world.yardArt.hidden&&!world.gardenArt.hidden);
 assert(world.goto('plot0'));walk();assert.equal(drawer,'plot0');let qty=s.materials[0];assert(plantGarden(0,0));assert.equal(s.materials[0],qty);assert(!plantGarden(0,0));assert(!plantGarden(2,0));assert(!harvestGarden(0));assert(!plantGarden(1,7));
 advance(31000);assert(harvestGarden(0));assert.equal(s.materials[0],qty+13);assert(!harvestGarden(0));
 assert(plantGarden(0,0));assert(world.goto('plot2'));walk();assert(!extendGarden());shop.rep=14;assert(extendGarden());assert.equal(gardenState().beds,3);assert(!plantGarden(2,1));s.campaign.seeds.push(5);assert(plantGarden(2,5));
 openDrawer('staff');assert(hireStaff('elin'));let before=s.materials[0];advance(90000);assert(gardenAutomation(Date.now()));assert(s.materials[0]>before);assert(gardenState().plots[0].end>Date.now());assert(Enterprise.roster(shop).find(p=>p.id==='elin').tasks===1);
 assert(world.goto('brew'));walk();assert(!world.inCourtyard&&!world.inGarden);assert(!world.shopArt.hidden&&world.yardArt.hidden&&world.gardenArt.hidden);assert.equal(drawer,'brew');assert(near('brew'));
 for(let i=0;i<4;i++){assert(world.enterCourtyard());assert(world.enterGarden());assert(world.exitGarden());assert(world.exitCourtyard());assert.equal(world.world.dataset.scene,'shop')}
`);
test('enterprise state migrates paid greenhouse, crops and staff roles remain after real save/reload',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.paused=true;shop.rep=80;shop.up.greenhouse=2;shop.up.clerk=1;shop.up.restocker=1;shop.milestones=MILESTONES.map(m=>m.id);s.gold=888;s.rp=50;delete shop.enterprise;save()`);
 const next=createGame({local});
 next.run(`assert.equal(s.gold,888);assert(gardenState().built);assert.equal(gardenState().beds,4);assert.equal(rolePower('sales'),1);assert.equal(rolePower('stock'),1);openDrawer('staff');assert(setTraffic('busy'));assert(hireStaff('elin'));assert(assignStaff('eda','supply'));assert(plantGarden(0,0,true));save()`);
 createGame({local,start:initialClock+90000}).run(`assert.equal(estate().traffic,'busy');assert.equal(gardenState().beds,4);assert.equal(rolePower('stock'),0);assert.equal(rolePower('supply'),1);assert.equal(rolePower('garden'),1);assert(gardenState().plots[0].end<Date.now());assert(harvestGarden(0,true));assert(!gardenState().plots[0]);`)
});
eachGame('cozy traffic: outside, manual pause, and return freeze customers and operating clock; production still works',`
 s.onboarding.paused=true;shop.spawnTimer=20000;let q=shop.queue[0],p=q.patience,clock=shop.dayElapsed,timer=shop.spawnTimer;
 assert.equal(customerCapacity(),2);assert(Enterprise.spawnInterval(shop)>=40000);assert(world.enterCourtyard());assert(customerBreak());assert(!spawnCustomer());
 advance(30000);tick();assert(shop.dayElapsed>=clock);assert.equal(shop.spawnTimer,timer);assert.equal(q.patience,p);assert.equal(shop.queue.length,1);
 assert(world.enterVillage());advance(30000);tick();assert(shop.dayElapsed>=clock);assert.equal(q.patience,p);
 assert(world.exitVillage());assert(world.exitCourtyard());assert(!customerBreak());advance(2000);tick();assert(shop.dayElapsed>clock);assert(q.patience<p);
 assert(toggleCustomerBreak());assert(customerBreak());p=q.patience;clock=shop.dayElapsed;advance(30000);tick();assert(shop.dayElapsed>=clock);assert.equal(q.patience,p);assert(toggleCustomerBreak());assert(!customerBreak());assert(shop.spawnTimer>=12000);
`);
eachGame('village world pathfinding, market limits, daily prices and unexpired orders',`
 s.onboarding.paused=true;s.gold=4000;s.rp=100;shop.milestones=MILESTONES.map(m=>m.id);shop.rep=9;
 const walk=()=>{for(let i=0;i<800&&world.path.length;i++){advance(50);world.loop(performance.now())}};
 assert(world.goto('market'));walk();assert(world.inVillage);assert.equal(drawer,'market');assert(near('market'));assert.equal(world.world.dataset.scene,'village');assert(!world.villageArt.hidden&&world.shopArt.hidden&&world.yardArt.hidden&&world.gardenArt.hidden&&world.annexArt.hidden);
 let gold=s.gold,m=s.materials[0];assert(marketBuy(0,30));assert(marketBuy(0,30));assert(!marketBuy(0,10));assert(!marketBuy(7,10));assert.equal(s.materials[0],m+60);assert.equal(s.gold,gold-2*Village.marketPrice(0,30));
 assert(world.goto('villageBoard'));walk();assert.equal(drawer,'villageBoard');assert(!marketBuy(0,10));let o=villageState().orders.raw;assert(o);assert(!villageState().orders.elixir);let raw=s.materials[o.item];s.materials[o.item]=o.qty-1;assert(!deliverVillage('raw'));s.materials[o.item]=o.qty;let rep=shop.rep;gold=s.gold;assert(deliverVillage('raw'));assert.equal(s.materials[o.item],0);assert.equal(shop.rep,rep+1);assert.equal(s.gold,gold+o.gold);assert(!deliverVillage('raw'));assert.equal(villageOrder('raw'),null);
 shop.day++;s.known=[1];world.goto('villageBoard');walk();let a=villageState().orders.raw,b=villageState().orders.elixir;assert(a&&b);shop.day+=3;assert.equal(villageOrder('raw').day,a.day);assert.equal(villageOrder('elixir').day,b.day);s.potions[b.item]=b.qty;assert(deliverVillage('elixir'));assert.equal(bag(b.item),0);assert.equal(villageState().completed,2);
 assert(world.goto('market'));walk();assert.equal(Village.marketStock(shop,0),60);assert(world.goto('brew'));walk();assert(!world.inCourtyard);assert.equal(drawer,'brew');
`);
eachGame('warehouse construction locked until evening; reserve protects elixirs and transports across all rooms',`
 s.onboarding.paused=true;shop.milestones=MILESTONES.map(m=>m.id);shop.rep=8;s.gold=4000;s.rp=100;
 const walk=()=>{for(let i=0;i<900&&world.path.length;i++){advance(50);world.loop(performance.now())}};
 assert(world.goto('annex'));walk();assert.equal(drawer,'annex');assert(!world.inAnnex);
 assert(world.goto('builder'));walk();assert(world.inVillage);assert.equal(drawer,'builder');assert(!buildAnnex());shop.dayElapsed=60000;assert(endDay());let gold=s.gold;assert(buildAnnex());assert.equal(s.gold,gold-250);assert.equal(Village.capacity(shop),80);assert(!buildAnnex());
 assert(world.goto('reserve'));walk();assert(world.inAnnex);assert.equal(drawer,'reserve');assert.equal(world.world.dataset.scene,'annex');assert(!world.annexArt.hidden&&world.villageArt.hidden&&world.gardenArt.hidden&&world.yardArt.hidden&&world.shopArt.hidden);
 s.potions[1]=100;assert(reserveMove(1,'in',1000000000));assert.equal(bag(1),20);assert.equal(villageState().bins[1],80);assert(!reserveMove(1,'in',5));assert(reserveMove(1,'out',25));assert.equal(villageState().bins[1],55);assert.equal(bag(1),45);
 assert(world.goto('shelf'));walk();assert(!world.inCourtyard);assert.equal(drawer,'shelf');assert(!reserveMove(1,'out',5));stockAll();assert.equal(villageState().bins[1],55);
 assert(world.goto('builder'));walk();assert(world.inVillage);shop.rep=25;assert(buildAnnex());assert.equal(Village.capacity(shop),200);
 assert(world.goto('reserve'));walk();assert(world.inAnnex);assert.equal(villageState().bins[1],55);assert(reserveMove(1,'out',1000000000));assert.equal(villageState().bins[1],0);assert.equal(bag(1),55);
 for(let i=0;i<4;i++){assert(world.exitAnnex());assert(world.enterVillage());assert(world.exitVillage());assert(world.enterAnnex());assert.equal(world.world.dataset.scene,'annex')}
 assert(world.gotoCustomer(shop.queue[0].uid));walk();assert(!world.inCourtyard);assert.equal(drawer,'customer');
`);
test('migration preserves six waiting customers and all prior employee, garden, and stock upgrades',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.paused=true;shop.up.storage=1;shop.up.warehouse=1;shop.up.greenhouse=1;shop.up.restocker=1;shop.rep=80;shop.milestones=MILESTONES.map(m=>m.id);s.gold=777;estate().version=1;estate().traffic='normal';estate().garden.built=true;estate().garden.beds=4;estate().staff.eda={hired:true,role:'supply',level:2,tasks:12};while(shop.queue.length<6)shop.queue.push({...shop.queue[0],uid:'c'+shop.queue.length});delete shop.village;save()`);
 const next=createGame({local});
 next.run(`assert.equal(s.gold,777);assert.equal(shop.queue.length,6);assert.equal(customerCapacity(),2);assert(!spawnCustomer());assert.equal(villageState().annex,2);assert.equal(gardenState().beds,4);assert.equal(rolePower('supply'),1.3);assert.equal(estate().staff.eda.tasks,12);assert(Enterprise.spawnInterval(shop)>30000)`);
});
test('watered crop, warehouse reserve, village requests and market limits persist on reload',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.paused=true;shop.rep=15;shop.milestones=MILESTONES.map(m=>m.id);gardenState().built=true;villageState().annex=1;assert(world.enterCourtyard());assert(world.enterGarden());Object.assign(world.player,GARDEN_STATIONS[1]);openDrawer('plot0');assert(plantGarden(0,0));let end=gardenState().plots[0].end;assert(waterGarden(0));assert(gardenState().plots[0].end<end);assert(!waterGarden(0));villageState().bins[1]=18;Village.recordPurchase(shop,0,30);villageOrder('raw');s.gold=555;save()`);
 const next=createGame({local,start:initialClock+90000});next.run(`assert.equal(s.gold,555);assert.equal(villageState().bins[1],18);assert.equal(Village.marketStock(shop,0),30);assert(villageState().orders.raw);assert(gardenState().plots[0].watered);let m=s.materials[0];let result=harvestGarden(0,true);assert.equal(result.qty,16);assert.equal(s.materials[0],m+16);assert(!world.inCourtyard)`);
});
test("old stone crops convert once without deleting gold, plants or research",()=>{
 const local={},g=createGame({local});
 g.run(`shop.milestones=MILESTONES.map(m=>m.id);shop.rep=80;s.gold=483;s.materials=[8,8,8,8,8,8,8,8];s.up.golem=1;s.campaign.seeds=[0,1,2,3,4,5,6,7];gardenState().built=true;gardenState().plots[0]={material:2,start:Date.now(),end:Date.now()+50000,watered:true};gardenState().plots[1]={material:5,start:Date.now(),end:Date.now()+50000,watered:false};delete shop.resourceVersion;save()`);
 createGame({local,start:initialClock+1000}).run(`assert.equal(s.gold,483);assert.equal(s.materials[2],8+Enterprise.cropYield(2,0,true));assert(!gardenState().plots[0]);assert.equal(gardenState().plots[1].material,5);assert.equal(level("golem"),1);assert.equal(shop.resourceVersion,2);save()`);
 createGame({local,start:initialClock+2000}).run(`assert.equal(s.materials[2],8+Enterprise.cropYield(2,0,true));assert(!gardenState().plots[0]);assert.equal(gardenState().plots[1].material,5)`)
});
eachGame("purchasing respects the cash reserve, market stock, unlocked minerals and no free regeneration",`
 s.onboarding.paused=true;shop.rep=40;s.gold=34;shop.up.restocker=1;openDrawer("staff");assert(assignStaff("eda","supply"));s.gold=34;let m=s.materials.join(",");advance(30000);assert(!supplyAutomation(Date.now()));assert.equal(s.materials.join(","),m);assert.equal(s.gold,34);
 s.gold=100;advance(30000);assert(supplyAutomation(Date.now()));assert.equal(s.materials[0],5);assert.equal(s.materials[1],15);assert.equal(s.materials[3],0);assert.equal(s.gold,100-marketCost(1,10));assert.equal(marketAvailable(1),50);
 gardenState().built=true;for(let i of [1,2,3,4,7])assert(!Enterprise.plant(shop,0,i,Date.now()));assert(Enterprise.plant(shop,0,0,Date.now()));
`);

eachGame('Stage 1 wholesale price drops per unit and type, bulk quote matches individual prices, night resets',`
 shop.milestones=MILESTONES.map(m=>m.id);s.onboarding.paused=true;s.potions[1]=20;s.potions[2]=5;
 const r=ITEMS[1],other=wholesalePrice(ITEMS[2]),first=wholesalePrice(r),g=s.gold;
 assert(customerValue(r)>=first*2);assert(first<value(r));
 wholesale(1,false);assert.equal(s.gold,g+first);assert(wholesalePrice(r)<first);assert.equal(wholesalePrice(ITEMS[2]),other);
 let q=0;for(let i=1;i<20;i++)q+=wholesalePrice(r,i);assert.equal(wholesaleQuote(1,19),q);assert(guildHTML().includes('Alle verkaufen · '+n(q)));
 const g2=s.gold;wholesale(1,true);assert.equal(s.gold,g2+q);assert.equal(bag(1),0);
 shop.dayElapsed=60000;assert(endDay());assert.equal(wholesaleSold(1),20);assert(startDay('market'));assert.equal(wholesalePrice(r),first);assert.equal(wholesaleSold(1),0);
`);
eachGame('Stage 1 resonance stays secret after wrong mode, hint persists in all recipe UI, correct or scroll or lens unlocks',`
 s.campaign.seeds.push(2);
 s.onboarding.paused=true;s.materials.fill(20);s.selection=[0,2];s.mode='Ruhe';assert(!resonanceKnown(2));
 assert(brewHTML().includes('Resonanz unbekannt'));assert(!brewHTML().includes('Optimale Resonanz: Impuls'));
 assert(startBase());advance(5000);assert(collectDevice('brew'));assert(!s.known.includes(2));assert(!resonanceKnown(2));assert.equal(resonanceHint(ITEMS[2]),brewSense('Ruhe','Impuls'));assert.notEqual(brewSense('Ruhe','Impuls'),brewSense('Impuls','Ruhe'));
 assert(codexHTML().includes('Falsche Resonanz'));assert(!codexHTML().includes('Flammenblüte'));Object.assign(world.player,STATIONS.find(z=>z.id==='brew'));openDrawer('brew');processAction('recipeToggle');
 assert(!$('recipeList').innerHTML.includes('Flammenblüte'));processAction('recipe:2');assert.equal(s.mode,'Ruhe');assert(!brewHTML().includes('Optimale Resonanz: Impuls'));
 s.mode='Impuls';assert(startBase());advance(5000);assert(collectDevice('brew'));assert(resonanceKnown(2));assert.equal(resonanceLabel(ITEMS[2]),'Impuls');
 s.selection=[0,0];s.mode='Impuls';assert(startBase());advance(5000);assert(collectDevice('brew'));assert.equal(resonanceHint(ITEMS[0]),brewSense('Impuls','Ruhe'));assert(!resonanceKnown(0));
 s.campaign.claimed.push('mira');assert(resonanceKnown(0));assert.equal(resonanceLabel(ITEMS[0]),'Ruhe');assert(!resonanceKnown(6));s.up.lens=1;assert(resonanceKnown(6));
`);
test('Stage 1 old save preserves discoveries, existing job, known real scrolls; ambiguous resonance no longer leaks',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.paused=true;s.gold=726;shop.milestones=MILESTONES.map(m=>m.id);s.known=[0,1,2,6];s.campaign.scrolls=[0,1,2,6];s.campaign.claimed=['mira'];s.potions[2]=17;shop.up.refinery=1;shop.rep=5;gardenState().built=true;s.last={id:6,perfect:true};delete shop.resonanceVerified;delete shop.resonanceHints;delete shop.dailyLimits;s.selection=[0,1];s.mode='Fluss';assert(startBase());delete shop.resonanceVerified;delete shop.resonanceHints;delete shop.dailyLimits;save()`);
 createGame({local}).run(`assert.equal(s.gold,726);assert.equal(bag(2),17);assert(s.known.includes(2));assert(!resonanceKnown(2));assert(resonanceKnown(0)&&resonanceKnown(6));assert(unlocked(5));assert(refineAvailable(SPECIAL[0]));assert(shop.devices.brew);advance(5000);assert(collectDevice('brew'));assert(resonanceKnown(1))`);
});
eachGame('Stage 1 refinery purchase immediately grants craftable starter recipe',`
 s.onboarding.paused=true;shop.rep=5;s.gold=1000;s.rp=100;assert(!refineAvailable(SPECIAL[0]));buyShop('refinery');assert(refineAvailable(SPECIAL[0]));assert(refineHTML().includes('Auroradestillat'));s.potions[0]=1;s.potions[1]=1;assert(startRefine(0));advance(8000);assert(collectDevice('refine'));assert.equal(bag(15),1);
`);
test('Stage 1 gather, crop and off-clock production budgets persist and reset; mature crops are not lost',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.paused=true;shop.milestones=MILESTONES.map(m=>m.id);s.gold=1000;shop.rep=5;assert(gatherAtStation());assert.equal(gatherLeft(),0);let m=s.materials[0];advance(10000);assert(!gatherAtStation());assert.equal(s.materials[0],m);
 assert(world.enterCourtyard());Object.assign(world.player,COURTYARD_STATIONS.find(z=>z.id==='greenhouse'));openDrawer('greenhouse');assert(buildGarden());assert(!unlocked(5));s.campaign.seeds.push(5);assert(plotHTML(0).includes('Silberwurzel'));assert(plantGarden(0,5,true));
 for(let i=0;i<6;i++){s.materials[5]=0;advance(100000);assert(harvestGarden(0,true));assert(plantGarden(0,5,true))}advance(100000);assert.equal(gardenHarvestLeft(),0);assert(!harvestGarden(0,true));assert(gardenState().plots[0]);assert(plotHTML(0).includes('Heute keine Ernten mehr'));
 s.materials.fill(200);shop.evening=true;selectedBatch=3;for(let i=0;i<10;i++){s.selection=[0,1];s.mode='Fluss';assert(startBase());advance(10000);assert(collectDevice('brew'))}assert.equal(productionLeft('brew'),0);s.selection=[0,1];let b=s.materials[0];assert(!startBase());assert.equal(s.materials[0],b);save()`);
 createGame({local,start:initialClock+1000000}).run(`assert.equal(gatherLeft(),0);assert.equal(gardenHarvestLeft(),0);assert.equal(productionLeft('brew'),0);assert(gardenState().plots[0]);assert(!harvestGarden(0,true));assert(startDay('garden'));assert.equal(gatherLeft(),5);assert.equal(gardenHarvestLeft(),6);assert.equal(productionLeft('brew'),30);s.materials[5]=0;assert(harvestGarden(0,true))`);
});
eachGame('Stage 1 intro capacity stays one, normal allows two as soon as intro ends; three in busy',`
 shop.day=3; assert(introActive());assert.equal(customerCapacity(),1);assert(!spawnCustomer());s.onboarding.step=INTRO_COUNT;assert(!introActive());assert.equal(customerCapacity(),2);assert(spawnCustomer());assert(!spawnCustomer());shop.day=1;shop.rep=6;assert.equal(customerCapacity(),2);assert(!tipCatalog().find(t=>t.id==='intro-done').text.includes('Geschäftig'));assert(!tipCatalog().find(t=>t.id==='busy-traffic').ready);openDrawer('staff');assert(setTraffic('busy'));assert.equal(customerCapacity(),3);assert(spawnCustomer());assert(!spawnCustomer());assert(setTraffic('quiet'));assert.equal(customerCapacity(),1);assert.equal(shop.queue.length,3);assert(!spawnCustomer());
`);

eachGame('Stage 1 refinement and automaton obey shared stopped-clock budgets without consuming extra inputs',`
 s.onboarding.paused=true;shop.milestones=MILESTONES.map(m=>m.id);shop.rep=5;shop.up.refinery=1;s.campaign.scrolls.push(15);shop.evening=true;s.potions[0]=25;s.potions[1]=25;
 for(let i=0;i<12;i++){assert(startRefine(0));advance(8000);assert(collectDevice('refine'))}assert.equal(productionLeft('refine'),0);let a=bag(0);assert(!startRefine(0));assert.equal(bag(0),a);
 s.up.automaton=1;s.known=[1];s.autoRecipe=1;s.materials.fill(100);s.potions[1]=0;dailyLimits().pausedBrew=29;advance(5000);tick();assert.equal(productionLeft('brew'),0);let m=s.materials[0];advance(5000);tick();assert.equal(s.materials[0],m);
 assert(startDay('workshop'));assert.equal(productionLeft('refine'),12);assert(startRefine(0));advance(8000);assert(collectDevice('refine'));
`);

eachGame('Stage 2 drawer switch and reopen always start at top; background refresh preserves scroll',`
 s.onboarding.paused=true;openDrawer("codex");$("drawerScroll").scrollTop=450;$("drawerBody").scrollTop=180;$("recipeList").scrollTop=99;
 openDrawer("brew");for(const id of ["drawer","drawerScroll","drawerBody","recipeList"])assert.equal($(id).scrollTop,0,id);
 $("drawerScroll").scrollTop=170;$("drawerBody").scrollTop=30;s.selection=[0,1];renderDrawer(true);assert.equal($("drawerScroll").scrollTop,170);assert.equal($("drawerBody").scrollTop,30);
 openDrawer("brew");assert.equal($("drawerScroll").scrollTop,170);closeDrawer();assert(!$("drawer").classList.contains("drawer-open"));assert.equal($("drawerScroll").scrollTop,0);openDrawer("brew");assert.equal($("drawerScroll").scrollTop,0);
 $("modal").showModal=function(){this.open=true;$("modalBody").scrollTop=320};help();assert.equal($("modalBody").scrollTop,0);$("modalBody").scrollTop=200;help();assert.equal($("modalBody").scrollTop,0);$("modalBody").scrollTop=200;reset();assert.equal($("modalBody").scrollTop,0);
`);
eachGame('Stage 2 research includes every upgrade once, affordable first, 3 goals, cost and gating match purchases',`
 s.onboarding.paused=true;s.gold=100;s.rp=0;let r=researchEntries(),all=[...r.ready,...r.next,...r.later,...r.owned];
 assert.equal(all.length,upgrades.length+STORE_UP.length);
 assert.equal(new Set(all.map(x=>x.action)).size,all.length);assert.equal(r.next.length,3);assert(r.ready.some(x=>x.u.id==="satchel"));
 for(const x of all){assert.equal(x.ready,!x.full&&x.eligible&&s.gold>=x.c.gold&&s.rp>=x.c.rp);if(!x.full){const h=researchCard(x);assert(h.includes(n(x.c.gold)+" ◈ + "+n(x.c.rp)+" ⌬"),x.u.id);assert.equal(h.includes("disabled"),!x.ready)}}
 const h=researchHTML();assert(h.includes('data-research-id="satchel"'));for(const x of all)assert.equal(h.split('data-skill="'+x.u.id+'"').length,2,x.u.id);assert.equal(h.split('data-skill="').length-1,all.length+1);assert(h.indexOf('data-research-id="satchel"')<h.indexOf("Jetzt möglich"));
 openDrawer("research");Object.assign(world.player,STATIONS.find(z=>z.id==="research"));processAction("buy:satchel");assert.equal(level("satchel"),1);s.gold=10000;s.rp=500;shop.rep=6;r=researchEntries();assert(r.ready.some(x=>x.u.id==="refinery"));assert(r.ready.some(x=>x.u.id==="lens"));assert.equal(r.next.length,3);
`);
test('Stage 2 markup exposes fixed desktop navigation and a single scroll body plus footer',()=>{
 for(const a of ["bag","codex","staff"])assert(html.match(/<nav class="desktop-nav"[^>]*>.*?<\/nav>/s)[0].includes('data-ui="'+a+'"'));
 for(const a of ["go:research","go:greenhouse","go:village","go:annex"])assert(html.match(/<section id="desktopTravel"[^>]*>.*?<\/section>/s)[0].includes('data-ui="'+a+'"'));
 assert(html.includes('id="desktopTravelToggle"')&&html.includes('id="desktopOverviewToggle"'));
 assert(html.includes('id="drawerScroll"'));assert(html.includes('id="drawerFooter"'));assert(html.includes('id="drawerPrimary"'));assert(html.indexOf('id="drawerScroll"')<html.indexOf('id="drawerFooter"'));assert(html.includes('Version '+VERSION));
});
test('Stage 2 old-version local save: UI changes leave gold, inventory, rank, upgrades and known recipes intact',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.paused=true;shop.milestones=MILESTONES.map(m=>m.id);s.gold=725;s.rp=21;shop.rep=9;s.known=[0,1,2];s.potions[1]=7;s.up.satchel=2;shop.up.refinery=1;save()`);
 createGame({local}).run(`assert.equal(s.gold,725);assert.equal(s.rp,21);assert.equal(shop.rep,9);assert.equal(bag(1),7);assert.equal(level("satchel"),2);assert.equal(sl("refinery"),1);assert(s.known.includes(2));openDrawer("research");openDrawer("codex");assert.equal(s.gold,725);assert.equal(bag(1),7)`);
});
// Stage 3: identity, clear eligibility, language and separate reward receipts.
eachGame('Stage 3 every character has one canonical sprite in map and portrait',`
 for(const e of Campaign.events){assert.equal(Characters.src(e.id),Characters.src(e.name));assert.equal(Characters.actor({name:e.name}),Characters.src(e.id))}
 for(const name of customerNames){assert.equal(portrait({uid:"c3",name}),portrait({uid:"c99",name}));assert.equal(Characters.actor({name}),portrait({name}))}
 for(const p of Enterprise.PEOPLE)assert.equal(Characters.actor({staffName:p.name}),Characters.src(p.id));
 assert.equal(Characters.actor({name:"Mira"}),Characters.src("mira"));assert.notEqual(Characters.src("Bran"),Characters.src("Lina"));assert(marketHTML().includes(Characters.src("Nahla")));assert(builderHTML().includes(Characters.src("Bran")));
 for(const src of Object.values(Characters.roster))assert(world.characterSprites.has(src),src);
`);
test('Stage 3 all canonical sprite assets exist and no duplicate character paths',()=>{
 const g=createGame(),paths=g.run('Object.values(Characters.roster)');
 assert.equal(new Set(paths).size,paths.length);for(const src of paths){assert(fs.existsSync(path.join(ROOT,src)),src);assert(fs.statSync(path.join(ROOT,src)).size>500,src)}
});
eachGame('Stage 3 evening builder explains every missing requirement and only announces availability when eligible',`
 s.onboarding.paused=true;shop.evening=true;shop.rep=0;s.gold=100;s.rp=0;let h=builderHTML();assert(!h.includes("Heute sind die Bauarbeiten möglich"));assert(h.includes("Ruf 0/8")&&h.includes("150 Gold")&&h.includes("15 Forschung")&&!h.includes("Gold fehlen"));
 shop.rep=8;s.gold=250;s.rp=15;assert(builderHTML().includes("Heute sind die Bauarbeiten möglich"));shop.evening=false;assert(!builderHTML().includes("Heute sind die Bauarbeiten möglich"));assert(builderHTML().includes("Feierabend abwarten"));
`);
eachGame('Stage 3 master lab distinguishes original 15 base recipes from complete 40-recipe codex',`
 shop.rep=110;s.up.automaton=1;s.up.trade=1;let u=upgrades.find(z=>z.id==="master");s.known=recipes.slice(0,14).map(r=>r.id);assert(!allowed(u));let x=[...researchEntries().ready,...researchEntries().next,...researchEntries().later].find(x=>x.u.id==="master");assert(researchCard(x).includes("14/15"));assert(u.desc.includes("44 Rezepten"));s.known=recipes.map(r=>r.id);assert(allowed(u));assert.equal(ITEMS.length,44);
`);
eachGame('Stage 3 first Fernauftrag reports complete main reward and separate first-shipment milestone once',`
 s.onboarding.paused=true;shop.milestones=MILESTONES.filter(m=>m.id!=="first-shipment").map(m=>m.id);
 shop.day=2;world.enterCourtyard();refreshVisitor();Object.assign(world.player,VISITOR_POSITION);assert(claimVisitor("mira"));
 const o=Campaign.orders(s.campaign)[0];assert(o);for(const x of o.items)changeBag(x.id,x.qty);Object.assign(world.player,world.currentStations().find(z=>z.id==="mailbox"));
 const gold=s.gold,rp=s.rp,xp=s.xp,rep=shop.rep;assert(shipOrder(o.id));assert.equal(s.gold-gold,o.reward.gold+100);assert.equal(s.rp-rp,o.reward.rp+15);assert.equal(s.xp-xp,o.reward.xp);assert.equal(shop.rep-rep,o.reward.rep);
 assert(noticeHistory.some(t=>t.includes("Fernauftrag:")&&t.includes(rewardText(o.reward))));assert(noticeHistory.some(t=>t.includes("Meilenstein: Ein guter Ruf reist weit")&&t.includes("+100 Gold")&&t.includes("+15 Forschung")));
 assert(noticesPending.some(e=>e.reward&&e.text.includes("Fernauftrag:")));assert(noticesPending.some(e=>e.reward&&e.text.includes("Meilenstein:")));for(let i=0;i<20&&!$("toast").textContent.includes("Fernauftrag:");i++)runTimeout(toastTimer);assert($("toast").textContent.includes("Fernauftrag:"));runTimeout(toastTimer);assert($("toast").textContent.includes("Meilenstein: Ein guter Ruf reist weit"));const balanceAfter=s.gold;assert(!shipOrder(o.id));assert.equal(s.gold,balanceAfter);
`);
eachGame('Stage 3 daily bonus and individual sale wording',`
 shop.daySales=1;shop.dayTarget=1;shop.served=1;shop.dayRewarded=false;assert(counterHTML().includes("1 Kunde bedient"));assert(counterHTML().includes("1 Verkauf ·"));assert(!counterHTML().includes("1 Verkäufe"));assert(dailyGoal());assert(!dailyGoal());assert(noticeHistory.some(t=>t.includes("Tagesziel geschafft")&&t.includes("+12 Gold")&&t.includes("+2 Forschung")));
`);
test('Stage 3 interface uses Fernauftrag and Briefkasten consistently',()=>{
 for(const file of [...scriptFiles,'index.html','game.html','menu.js']){let text=fs.readFileSync(path.join(ROOT,file),'utf8');assert(!/Lieferauftr|Großauftr|Abgabebox|Paketbriefkasten/.test(text.replace(/String\(e.text\).*?\+"<\/p>"/g,"")),file)}
});
// Stage 4: risk is restricted to unknown mixtures, independent of the save schema.
eachGame('0.16 known recipes remain safe, unknown wrong resonance always yields hint, including introduction',`
 const r=BASE.find(x=>x.id===2);Math.random=()=>.99;assert.equal(planExperiment(r,modes.find(m=>m!==r.mode)),"hint");
 s.onboarding.step=INTRO_COUNT;assert(!revealed(r.id));assert.equal(planExperiment(r,r.mode),"success");let wrong=modes.find(m=>m!==r.mode);
 assert.equal(planExperiment(r,wrong,.1),"hint");assert.equal(planExperiment(r,wrong,.60),"hint");assert.equal(planExperiment(r,wrong,.95),"hint");
 s.known.push(r.id);assert.equal(planExperiment(r,wrong,.99),"success");s.known=[];s.campaign.scrolls.push(r.id);assert(revealed(r.id));assert.equal(planExperiment(r,wrong,.99),"success");
`);
eachGame('Stage 4 actual failed experiment debits materials, hides result, records hint but no recipe or XP',`
 s.campaign.seeds.push(2);
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);const r=BASE.find(x=>x.id===2);assert(!revealed(r.id));s.materials=Array(8).fill(20);s.selection=[r.a,r.b];s.mode=modes.find(m=>m!==r.mode);Math.random=()=>.60;selectedBatch=2;
 assert(brewHTML().includes("Unbekannte Mischungen können misslingen"));let before=s.materials.slice(),xp=s.xp,rp=s.rp,e=s.experiments;
 assert(startBase());assert.equal(shop.devices.brew.kind,"experiment");assert.equal(shop.devices.brew.outcome,"hint");assert.equal(shop.devices.brew.q,2);assert.equal(s.materials[r.a],before[r.a]-(r.a===r.b?4:2));assert.equal(s.materials[r.b],before[r.b]-(r.a===r.b?4:2));
 assert(jobBox("brew").includes("Unbekanntes Gebräu"));assert(!jobBox("brew").includes(r.name));assert(!collectDevice("brew"));advance(12000);assert(collectDevice("brew"));assert(!collectDevice("brew"));
 assert.equal(shop.byproducts.slag,0);assert.equal(shop.failedExperiments,2);assert.equal(s.experiments,e);assert(!s.known.includes(r.id));assert.equal(s.xp,xp);assert.equal(s.rp,rp);assert(resonanceHint(r));assert(!resonanceKnown(r.id));assert.equal(bag(r.id),0);
 assert(previousMixHTML().includes("Falsche Resonanz"));s.campaign.seeds.push(5);s.materials[5]=20;s.selection=[5,5];s.mode="Ruhe";Math.random=()=>.3;assert(startBase());advance(12000);assert(collectDevice("brew"));assert.equal(shop.byproducts.slag,2);openDrawer("bag");assert(bagHTML().includes("Schlacke"));let stone=s.materials[2];processAction("byproduct:slag");assert.equal(s.materials[2],stone+1);assert.equal(shop.byproducts.slag,0);assert(!useByproduct("slag"));
`);
test('Stage 4 unmapped mix produces useful strange potion, deterministic across save/reload',()=>{
 const local={},g=createGame({local});g.run(`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.campaign.seeds.push(5);s.materials[5]=12;s.selection=[5,5];assert(!currentRecipe());assert(canStartMix());Math.random=()=>.95;
 assert(startBase());assert.equal(s.materials[5],10);assert.equal(shop.devices.brew.outcome,"odd");save();
 `);
 const reload=createGame({local,start:initialClock+10000});reload.run(`
 Math.random=()=>.01;assert.equal(shop.devices.brew.outcome,"odd");assert(collectDevice("brew"));assert(!collectDevice("brew"));assert.equal(shop.byproducts.odd,1);assert.equal(shop.failedExperiments,1);assert.equal(s.known.length,0);assert.equal(s.materials[5],10);
 openDrawer("bag");assert(bagHTML().includes("Seltsamer Trank"));const rp=s.rp;processAction("byproduct:odd");assert.equal(s.rp,rp+3);assert.equal(shop.byproducts.odd,0);assert(!useByproduct("odd"));assert.equal(ITEMS.length,44);
 `);
});
eachGame('Stage 4 customer profiles, patience, stockup and gift limits; tutorial unchanged',`
 assert.equal(shop.queue[0].qty,2);assert(!shop.queue[0].tipWindow);s.onboarding.step=INTRO_COUNT;shop.day=3;s.known=[1];shop.stock[1]=100;
 const profiles=[];for(let i=0;i<5;i++){shop.queue=[];shop.customerIndex=i+5;assert(spawnCustomer());let q=shop.queue[0];assert(q.tipWindow>0);assert(tipAmount(q)>0);assert(q.qty<=Enterprise.orderLimit(shop,maxBatch(),false,refineMax()));profiles.push(q)}
 assert.equal(profiles.map(q=>q.profile).join(","),"regular,urgent,stockup,gift,patient");assert(profiles[1].patience<profiles[4].patience);assert.equal(profiles[3].qty,1);assert(profiles[2].qty>=profiles[0].qty);assert(customerRequest(profiles[1]).includes("auf dem Sprung"));assert(customerRequest(profiles[2]).includes("Vorräte"));
`);
eachGame('Stage 4 quick tip credited once, expiry and paused time correct',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.dayRewarded=true;shop.queue=[];shop.customerIndex=1;shop.stock[1]=100;s.known=[1];assert(spawnCustomer());shop.spawnTimer=999999;
 let q=shop.queue[0];for(let i=0;i<240&&!arrived(q.uid);i++){advance(50);world.loop(performance.now())}assert(arrived(q.uid));const before=tipTime(q);advance(1000);tick();assert.equal(tipTime(q),before-1000);
 world.enterCourtyard();let paused=tipTime(q);advance(1000);tick();assert.equal(tipTime(q),paused);world.exitCourtyard();for(let i=0;i<240&&!arrived(q.uid);i++){advance(50);world.loop(performance.now())}assert(arrived(q.uid));
 const base=customerValue(ITEMS[q.item])*q.qty,tip=tipAmount(q),gold=s.gold;assert(tip>0);assert(serve(q.uid));assert.equal(s.gold-gold,base+tip);assert(noticeHistory.some(m=>m.includes("Trinkgeld: +"+tip+" Gold")));assert(!serve(q.uid));
 shop.queue=[];shop.customerIndex=3;assert(spawnCustomer());q=shop.queue[0];q.waited=q.tipWindow;assert.equal(tipAmount(q),0);assert(tipText(q).includes("vorbei"));assert.equal(tipAmount({item:1,qty:2}),0);
`);
test('Stage 4 achievement queue celebrates discovery, milestone and rank once, skip never alters rewards',()=>{
 const local={},g=createGame({local});g.run(`
 Celebration.clear();s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.filter(m=>m.id!=="first-brew").map(m=>m.id);s.xp=30;shop.served=1;s.selection=[0,1];s.mode="Fluss";assert(startBase());advance(6000);assert(collectDevice("brew"));
 let cards=[Celebration.current,...Celebration.queued];assert.equal(cards.map(c=>c.type).join(","),"recipe,milestone,rank");assert(cards[0].detail.includes("Forschung"));const gold=s.gold,rp=s.rp;
 assert(!document.getElementById("celebration").hidden);while(Celebration.current)Celebration.skip();assert(document.getElementById("celebration").hidden);assert.equal(s.gold,gold);assert.equal(s.rp,rp);assert(!checkMilestones());checkRankCelebrations();assert.equal(Celebration.current,null);save();
 `);createGame({local}).run('assert.equal(Celebration.current,null);assert.equal(Celebration.queued.length,0)');
});
eachGame('Stage 4 one-click pickup directly empties nearby ready kettle',`
 Object.assign(world.player,STATIONS.find(st=>st.id==="brew"));s.selection=[0,1];s.mode="Fluss";assert(startBase());processAction("pickup:brew");assert(shop.devices.brew);advance(5000);tick();assert($("jobStatus").innerHTML.includes("pickup:brew"));processAction("pickup:brew");assert.equal(shop.devices.brew,null);assert.equal(bag(1),2);processAction("pickup:brew");assert.equal(bag(1),2);
`);
eachGame('Stage 4 distant and courtyard pickup automatically walks then collects; route cancellation safe',`
 s.selection=[0,1];s.mode="Fluss";assert(startBase());advance(5000);Object.assign(world.player,STATIONS.find(st=>st.id==="herbs"));assert(!near("brew"));processAction("pickup:brew");assert(shop.devices.brew);assert(world.pickupIntent);world.moveTo({x:765,y:865});assert(!world.pickupIntent);assert(shop.devices.brew);processAction("pickup:brew");for(let i=0;i<300&&shop.devices.brew;i++){advance(50);world.loop(performance.now())}assert.equal(shop.devices.brew,null);assert.equal(bag(1),2);
 s.selection=[0,1];s.mode="Fluss";assert(startBase());advance(5000);world.enterCourtyard();Object.assign(world.player,world.currentStations().find(z=>z.id==="mailbox"));processAction("pickup:brew");assert(world.pickupIntent);for(let i=0;i<600&&shop.devices.brew;i++){advance(50);world.loop(performance.now())}assert(!world.inCourtyard);assert.equal(shop.devices.brew,null);assert.equal(bag(1),4);
`);
test('Stage 4 all achievement artwork and audio bundled',()=>{
 for(const type of ['rank','recipe','milestone'])assert(fs.statSync(path.join(ROOT,'assets','celebration-'+type+'.webp')).size>1000);
 assert(fs.statSync(path.join(ROOT,'assets','achievement.wav')).size>1000);assert(scriptFiles.includes('celebration.js'));assert(html.includes('id="celebrationSkip"'));
});

eachGame('0.15 master price dependency formula and additive capped customer and wholesale bonuses',`
 shop.day=5;assert.equal(ITEMS[23].price,30);assert.equal(ITEMS[16].price,60);
 for(const r of SPECIAL){const nested=[r.a,r.b].some(id=>!isBase(id));assert.equal(r.price,Math.round((ITEMS[r.a].price+ITEMS[r.b].price)*(nested?1.5:2)))}
 s.up.trade=1;shop.up.merchant=1;shop.up.ambassador=1;s.campaign.plan={day:shop.day,id:"market"};assert.equal(customerValue(ITEMS[16]),Math.round(60*(1+.25+.2+.12+.25+.15)));
 s.up.trade=3;shop.up.merchant=5;for(const r of ITEMS){assert.equal(customerValue(r),2*r.price);assert.equal(value(r),2*r.price);assert.equal(tipAmount({item:r.id,qty:2,tipWindow:5000,waited:0,profile:"urgent"}),0)}
 s.up.trade=1;shop.up.merchant=0;shop.up.ambassador=0;assert.equal(customerValue(ITEMS[16]),96);
`);
eachGame('0.14 employee wages settle once, missed payroll pauses but retains hires and no negative balance',`
 s.onboarding.paused=true;shop.milestones=MILESTONES.map(m=>m.id);shop.up.restocker=shop.up.clerk=1;shop.enterprise.staff.elin={hired:true,role:'garden',level:2,tasks:5};shop.enterprise.staff.varek={hired:true,role:'supply',level:1,tasks:0};
 s.gold=48;assert(endDay(true));assert.equal(s.gold,13);assert.equal(shop.ledger[1].wages,35);assert.deepEqual(Array.from(shop.unpaidNext),['varek','jorin']);assert(!endDay(true));assert.equal(s.gold,13);assert(daybookHTML().includes('Morgen pausiert'));assert(startDay('garden'));assert.equal(rolePower('sales'),0);assert.equal(rolePower('supply'),0);assert.equal(Enterprise.roster(shop).length,4);s.gold=200;assert(endDay(true));assert.equal(s.gold,165);assert(startDay('garden'));assert(rolePower('sales')>0);
`);
eachGame('0.14 Aether automation respects existing total stock, caps and zero XP, RP or experiments',`
 s.onboarding.paused=true;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];s.up.automaton=1;s.autoRecipe=1;s.materials.fill(100);s.potions[1]=15;shop.stock[1]=3;let xp=s.xp,rp=s.rp,exp=s.experiments,m=s.materials[0];assert(autoProduce(baseRecipe(1)));assert.equal(autoInventory(1),20);assert(!autoProduce(baseRecipe(1)));assert.equal(s.materials[0],m-1);assert.equal(s.xp,xp);assert.equal(s.rp,rp);assert.equal(s.experiments,exp);assert(!researchHTML().includes('autoSelect'));assert(brewHTML().includes('autoSelect'));s.autoLimits[1]=30;assert(autoProduce(baseRecipe(1)));
`);
test('0.14 isolated test mode: all start presets, gold/research/reputation, speed, day transition and reset preserve normal save',()=>{
 const local={},normal=createGame({local});normal.run('s.gold=777;save()');const before=local['alchemist-0.3-normal'];const test=createGame({local,search:'?test=1'});
 test.run(`assert(TEST_MODE);assert(!TRAINING_MODE);assert.equal(KEY,'alchemist-test-v1');assert.equal(drawer,'test');for(const day of [1,10,20,30]){assert(testStart(day));assert.equal(shop.day,day);assert.equal(shop.rep,({1:0,10:60,20:150,30:250})[day]);assert(testDashboard().includes('TESTMODUS'))}let g=s.gold,r=s.rp,p=shop.rep;processAction('testgold');processAction('testrp');processAction('testrep');assert.equal(s.gold,g+1000);assert.equal(s.rp,r+100);assert.equal(shop.rep,p+10);processAction('testspeed:10');let now=Date.now();advance(1000);assert.equal(Date.now()-now,10000);processAction('testend');assert(shop.evening);processAction('testend');assert.equal(shop.day,31);processAction('testdelete');assert.equal(shop.day,31);assert($('modal').open);processAction('testdeleteconfirm');assert.equal(shop.day,1);assert.equal(s.gold,100);`);
 assert.equal(local['alchemist-0.3-normal'],before);assert(local['alchemist-test-v1']);
});


test('P2 kettle remembers and repeats exact mixture, resonance and quantity after reload',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.materials.fill(100);s.up.batch=2;s.known=[1];Object.assign(world.player,STATIONS.find(st=>st.id==="brew"));openDrawer("brew");s.selection=[0,1];s.mode="Ruhe";selectedBatch=2;assert(startBase());assert.deepEqual(Array.from(s.lastBrew.mix),[0,1]);assert.equal(s.lastBrew.mode,"Ruhe");assert.equal(s.lastBrew.batch,2);advance(20000);assert(collectDevice("brew"));save()`);
 createGame({local}).run(`Object.assign(world.player,STATIONS.find(st=>st.id==="brew"));openDrawer("brew");assert(brewHTML().includes("Noch einmal brauen"));const before=s.materials[0];assert(repeatBrew());assert.equal(shop.devices.brew.q,2);assert.equal(s.mode,"Ruhe");assert.equal(s.materials[0],before-2);advance(20000);assert(collectDevice("brew"));s.materials[0]=0;assert(!repeatBrew());assert.equal(shop.devices.brew,null)`);
});
eachGame('P2 real-time purchase guard retains displayed list for one second',`
 s.onboarding.step=INTRO_COUNT;s.gold=10000;s.rp=10000;shop.rep=100;Object.assign(world.player,STATIONS.find(st=>st.id==="research"));openDrawer("research");const html=$("drawerBody").innerHTML;processAction("buy:satchel");assert.equal(level("satchel"),1);assert(purchaseLockActive());assert.notEqual($("drawerBody").innerHTML,html);assert($("drawerBody").innerHTML.includes("Verstärkter Sammelkorb · 1/3"));processAction("buy:crucible");assert.equal(level("crucible"),0);advance(999);processAction("buy:crucible");assert.equal(level("crucible"),0);advance(1);runTimeout(purchaseTimer);assert(!purchaseLockActive());processAction("buy:crucible");assert.equal(level("crucible"),1);
`);
eachGame('P2 Laden navigation returns via paths from all four exterior scenes',`
 s.onboarding.step=INTRO_COUNT;gardenState().built=true;villageState().annex=1;for(const scene of ["yard","garden","village","annex"]){assert(world.enterCourtyard());if(scene!=="yard")assert(world["enter"+scene[0].toUpperCase()+scene.slice(1)]());assert(returnToShop());for(let i=0;i<700&&world.inCourtyard;i++){advance(50);world.loop(performance.now())}assert(!world.inCourtyard,scene);assert(validPoint(world.player.x,world.player.y))}
`);
test('P2 used tips are skipped and section choice survives reload',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.step=INTRO_COUNT;s.onboarding.seen=tipCatalog().filter(t=>t.id!=="refinery"&&t.id!=="scrolls").map(t=>t.id);shop.up.refinery=1;shop.discovered=[15];s.campaign.claimed.push("mira");assert(!pendingTips().some(t=>t.id==="refinery"));shop.day=8;s.onboarding.tipSection=null;assert.equal(activeTip().id,"scrolls");markTipUsed("scrolls");assert.equal(activeTip(),null);save()`);
 createGame({local}).run(`assert.equal(activeTip(),null);assert(s.onboarding.used.includes("scrolls"));assert(!pendingTips().some(t=>t.id==="refinery"))`);
});

test('P3 every first employee completes milestone exactly once including legacy hire',()=>{
 for(const id of ['eda','elin','varek','jorin']){
  const local={},g=createGame({local});
  g.run(`s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.filter(m=>m.id!=="helper").map(m=>m.id);shop.rep=100;s.gold=10000;s.rp=10000;gardenState().built=true;const p=Enterprise.PEOPLE.find(p=>p.id==="${id}"),gold=s.gold,rp=s.rp;openDrawer("staff");if(p.upgrade){shop.up[p.upgrade]=1;assert(checkMilestones())}else{assert(hireStaff(p.id));assert.equal(s.gold,gold-p.gold+70);assert.equal(s.rp,rp+12)}assert(shop.milestones.includes("helper"));assert(!checkMilestones());save()`);
  createGame({local}).run(`assert(shop.milestones.includes("helper"));assert(Enterprise.roster(shop).some(p=>p.id==="${id}"));assert(!checkMilestones())`);
 }
 const local={},g=createGame({local});g.run('shop.milestones=MILESTONES.filter(m=>m.id!=="helper").map(m=>m.id);shop.enterprise.staff.elin={hired:true,role:"garden",level:3,tasks:12};s.gold=500;s.rp=40;save()');createGame({local}).run('assert(shop.milestones.includes("helper"));assert.equal(s.gold,570);assert.equal(s.rp,52);assert.equal(Enterprise.roster(shop)[0].level,3);assert(!checkMilestones())');
});
test('P3 Fernauftrag reserves stock and warehouse without double counting, survives old save, ships remainder',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.campaign.claimed.push("mira");s.known=[0,1];shop.up.clerk=shop.up.restocker=1;villageState().annex=1;let o=activeOrder("forest-care");s.potions[0]=1;shop.stock[0]=2;villageState().bins[0]=3;villageState().bins[1]=4;
 assert.equal(availableForOrder(o,0),6);assert(contractsHTML().includes("Für Fernauftrag reservieren"));assert(!packOrder(o.id,true));openDrawer("contracts");processAction("reserveorder:forest-care");assert.equal(crateFor(o.id)[0],6);assert.equal(crateFor(o.id)[1],4);assert.equal(bag(0),0);assert.equal(shop.stock[0],0);assert.equal(villageState().bins[0],0);assert.equal(villageState().bins[1],0);assert.equal(availableForOrder(o,0),6);assert(!packOrder(o.id,true));shop.queue[0].item=0;shop.queue[0].qty=2;assert.equal(stockOrders(true),0);assert.equal(shop.stock[0],0);assert(!shipOrder(o.id));save()`);
 createGame({local}).run(`let o=activeOrder("forest-care");assert.equal(crateFor(o.id)[0],6);assert.equal(crateFor(o.id)[1],4);villageState().bins[1]=2;world.enterCourtyard();Object.assign(world.player,world.currentStations().find(z=>z.id==="mailbox"));let g=s.gold;assert(shipOrder(o.id));assert.equal(s.gold,g+145);assert.equal(villageState().bins[1],1);assert(!shop.crates[o.id]);assert(!shipOrder(o.id));assert.equal(s.campaign.completed.length,1)`);
});
eachGame('P3 Herstellen preselects missing quantity, preserves exact nonstandard refinement batches and shortage',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];shop.resonanceVerified=[1];s.materials[0]=0;shop.up.batch=1;s.mode="Fluss";
 prepare(1,5);assert.equal(selectedBatch,Math.ceil(5/yieldFor(baseRecipe(1),"Fluss")));assert(!canStartMix(selectedBatch));assert(brewHTML().includes("Nicht genügend Rohstoffe"));assert(brewHTML().includes('data-ui="batch:'+selectedBatch+'"'));
 shop.up.refinery=1;shop.up.refinebatch=1;shop.rep=20;s.campaign.scrolls.push(15);prepare(15,2);assert.equal(selectedRefineBatch,2);assert(refineHTML().includes('data-ui="refinebatch:2"'));assert(!startRefine(0));
`);
eachGame('P3 visitor duplicate discovered base and master recipes compensate 40 RP per recipe exactly once',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.known=[0,1];s.campaign.scrolls.push(5);shop.day=2;world.enterCourtyard();refreshVisitor();Object.assign(world.player,VISITOR_POSITION);let rp=s.rp;assert(visitorHTML().includes("stattdessen +40 Forschung"));assert(claimVisitor("mira"));assert.equal(s.rp,rp+43);assert(noticeHistory.some(t=>t.includes("+43 Forschung")));assert(!claimVisitor("mira"));assert.equal(s.rp,rp+43);
 s.campaign.claimed.push("lior");shop.rep=20;shop.day=3;s.known.push(2);shop.discovered=[15];refreshVisitor();Object.assign(world.player,VISITOR_POSITION);rp=s.rp;assert(claimVisitor("sorella"));assert.equal(s.rp,rp+89);assert(!claimVisitor("sorella"));
`);
test('P3 failed combinations persist independent of consumed byproducts, sorted inputs and resonance',()=>{
 const local={},g=createGame({local});
 g.run(`s.campaign.seeds.push(2);s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.materials.fill(30);let r=baseRecipe(2);s.selection=[r.b,r.a];s.mode=modes.find(m=>m!==r.mode);Math.random=()=>.6;assert(startBase());advance(10000);assert(collectDevice("brew"));assert(previousMixHTML().includes("Schon versucht: Falsche Resonanz"));assert(codexHTML().includes("Fehlversuche"));assert(!resonanceKnown(2));assert(!revealed(2));save()`);
 createGame({local}).run(`let r=baseRecipe(2);s.selection=[r.a,r.b];assert(previousMixHTML().includes("Schon versucht: Falsche Resonanz"));assert(codexHTML().includes("Falsche Resonanz"));assert(!revealed(2));assert(!resonanceKnown(2));s.campaign.seeds.push(5);s.materials[5]=20;s.selection=[5,5];s.mode="Impuls";Math.random=()=>.95;assert(startBase());advance(10000);assert(collectDevice("brew"));assert(previousMixHTML().includes("Seltsamer Trank"));assert(codexHTML().includes("Seltsamer Trank"))`);
});
eachGame('P3 training describes actual interval and power before payment',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.up.clerk=shop.up.restocker=1;shop.rep=50;shop.enterprise.garden.built=true;shop.enterprise.staff.elin={hired:true,role:"garden",level:1,tasks:0};shop.enterprise.staff.varek={hired:true,role:"supply",level:1,tasks:0};s.gold=10000;s.rp=1000;let h=staffHTML();for(let x of ["Verkaufsintervall","Einräumintervall","Ernteprüfung","Einkaufsintervall","Zielvorrat","Tageslohn bleibt","1× → 1,3×"])assert(h.includes(x),x);openDrawer("staff");let g=s.gold,r=s.rp;assert(trainStaff("elin"));assert.equal(rolePower("garden"),1.3);assert.equal(s.gold,g-65);assert.equal(s.rp,r-5);assert(staffHTML().includes("Stufe 2 → 3"));
`);
eachGame('P3 rank order, day number, singular output and Fluss tutorial instruction',`
 assert.equal(rankName(ranks,350,5),"Meister");assert.equal(rankName(ranks,600,5),"Großalchemist");shop.day=5;shop.evening=true;refreshDayClock();assert.equal($("dayClock").textContent,"Abend");assert.equal($("dayNumber").textContent,5);
 shop.evening=false;s.onboarding.step=1;s.selection=[0,1];s.mode="Ruhe";Object.assign(world.player,STATIONS.find(st=>st.id==="brew"));openDrawer("brew");assert(normalGuideDetail().text.startsWith("„Fluss“"));s.mode="Fluss";assert(normalGuideDetail().text.startsWith("„Fluss“"));
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];shop.resonanceVerified=[1];s.mode="Ruhe";selectedBatch=1;assert(brewHTML().includes("1 Elixier</b>"));assert(startBase());assert(jobBox("brew").includes("1 Elixier</p>"));assert(!jobBox("brew").includes("1 Elixiere"));
`);

eachGame('P4 all profiles 180s on days 1–2, then varied patience, quiet unlimited and lost reputation',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.spawnTimer=999999;shop.rep=8;s.known=[1];
 for(let day of [1,2,3]){shop.day=day;for(let i=0;i<5;i++){shop.queue=[];shop.customerIndex=5+i;assert(spawnCustomer());assert.equal(shop.queue[0].patience,day<=2?120000:[75000,45000,90000,80000,120000][i])}}
 const q=shop.queue[0];q.patience=1;estate().traffic='quiet';assert.equal(patienceText(q),'∞');advance(1000);tick();assert.equal(q.patience,1);assert.equal(shop.rep,8);assert(shop.queue.includes(q));assert(customersHTML().includes('∞'));
 estate().traffic='normal';advance(1000);tick();assert(!shop.queue.includes(q));assert.equal(shop.rep,7);assert.equal(shop.dayLost,1);assert.equal(shop.ledger[shop.day].lost,1);assert(shop.queue.length===0);
 assert(spawnCustomer());declineCustomer(shop.queue[0].uid);assert.equal(shop.rep,6);assert.equal(shop.dayLost,2);shop.rep=0;assert(spawnCustomer());declineCustomer(shop.queue[0].uid);assert.equal(shop.rep,0);
`);
test('P4 legacy save migrates patience once, preserves quiet traffic, purchased items and oversized bag',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.rep=15;shop.day=6;shop.up.refinery=1;shop.enterprise.staff.elin={hired:true,role:"garden",level:3,tasks:12};shop.queue[0].patience=300000;estate().traffic="quiet";s.potions[1]=65;shop.special[0]=6;shop.dayTarget=4;shop.daySales=3;delete shop.patienceVersion;delete shop.dayGoal;delete shop.dayProductSales;save()`);
 createGame({local}).run(`assert.equal(bagCount(),71);assert.equal(bagRoom(),0);assert.equal(shop.queue[0].patience,75000);assert.equal(patienceText(shop.queue[0]),"∞");assert.equal(shop.dayGoal.kind,"customers");assert.equal(shop.dayTarget,4);assert.equal(shop.daySales,3);assert.equal(sl("refinery"),1);assert.equal(Enterprise.roster(shop).find(p=>p.id==="elin").level,3);assert(bagHTML().includes("alter Bestand"));shop.queue[0].patience=5000;save()`);
 createGame({local}).run(`assert.equal(bagCount(),71);assert.equal(shop.queue[0].patience,5000)`);
});
eachGame('P4 four rotating goals scale with reputation, shop-only product and revenue count, perfect pays at close',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];chooseDayGoal(1,0);assert.equal(shop.dayGoal.kind,"customers");const low=goalInfo().bonus.gold;chooseDayGoal(5,150);assert(goalInfo().target>2);assert(goalInfo().bonus.gold>low);
 chooseDayGoal(2,0);assert.equal(shop.dayGoal.kind,"product");assert.equal(shop.dayGoal.item,1);assert(daybookHTML().includes(ITEMS[1].name+" verkaufen"));shop.dayRewarded=false;shop.queue=[];shop.customerIndex=2;assert(spawnCustomer());assert.equal(shop.queue[0].item,1);s.potions[1]=3;wholesale(1,true);assert.equal(goalInfo().progress,0);shop.dayProductSales[1]=3;let gold=s.gold,rp=s.rp;assert(dailyGoal());assert.equal(s.gold,gold+24);assert.equal(s.rp,rp+3);assert(!dailyGoal());
 chooseDayGoal(3,60);shop.dayRevenue=0;shop.dayRewarded=false;assert.equal(goalInfo().target,290);assert(!dailyGoal());shop.dayRevenue=290;assert(dailyGoal());
 chooseDayGoal(4,0);shop.dayRewarded=false;shop.daySales=1;shop.dayLost=0;assert(!dailyGoal());shop.dayElapsed=60000;assert(endDay());assert(shop.dayRewarded);assert(shop.dayHistory.at(-1).met);assert(startDay('market'));assert.equal(shop.dayProductSales.reduce((a,b)=>a+b,0),0);
 chooseDayGoal(8,0);shop.dayRewarded=false;shop.daySales=4;shop.dayLost=1;assert(goalInfo().failed);assert(!dailyGoal(true));
`);
eachGame('P4 backpack reservation, before brew warning, manual and automatic collection at capacity, protected refinery',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];s.materials.fill(100);s.selection=[0,1];s.mode="Fluss";s.potions[0]=59;let m=s.materials[0];assert(!startBase());assert.equal(s.materials[0],m);assert(brewHTML().includes("Rucksack zu voll"));s.potions[0]=58;assert(startBase());assert.equal(bagRoom(),0);assert.equal(pendingSpace(),2);shop.stock[1]=10;unstock(1);assert.equal(shop.stock[1],10);
 s.potions[0]=60;advance(10000);assert(!collectDevice('brew'));assert(shop.devices.brew);shop.up.bottler=1;tick();assert(shop.devices.brew);s.potions[0]=58;advance(1000);tick();assert(!shop.devices.brew);assert.equal(bagCount(),60);
 shop.up.refinery=1;shop.rep=10;s.campaign.scrolls.push(15);assert(startRefine(0));assert.equal(bagCount(),58);assert.equal(bagRoom(),1);advance(8000);assert(collectDevice("refine"));assert.equal(bagCount(),59);
 s.up.automaton=1;s.autoLimits[1]=999;assert(!autoProduce(baseRecipe(1)));assert.equal(bagCount(),59);stock(0,20);assert(autoProduce(baseRecipe(1)));assert(bagCount()<=60);
`);
test('P4 capacity persists on offline auto production, even across a legacy overflow',()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];s.up.automaton=1;s.autoRecipe=1;s.autoLimits[1]=999;s.materials.fill(100);s.potions[0]=58;save()`);
 createGame({local,start:initialClock+3600000}).run(`assert.equal(bagCount(),60);assert.equal(bag(1),2);assert.equal(s.materials[0],99);assert.equal(s.experiments,0);s.potions[0]=70;save()`);
 createGame({local,start:initialClock+7200000}).run(`assert.equal(bagCount(),72);assert.equal(s.materials[0],99)`);
});
eachGame('P4 warehouse and Fernauftrag partial returns preserve surplus, stock exchange does not expand bag',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.campaign.claimed.push("mira");s.known=[0,1];villageState().annex=1;let o=activeOrder("forest-care");shop.crates[o.id]={0:6,1:4};s.potions[0]=58;world.enterCourtyard();Object.assign(world.player,world.currentStations().find(z=>z.id==="mailbox"));assert(unpackOrder(o.id));assert.equal(bagCount(),60);assert.equal(crateFor(o.id)[0],4);assert.equal(crateFor(o.id)[1],4);assert(!unpackOrder(o.id));
 s.potions[0]=58;assert(world.enterAnnex());Object.assign(world.player,world.currentStations().find(z=>z.id==="reserve"));openDrawer("reserve");villageState().bins[1]=20;assert(reserveMove(1,"out",25));assert.equal(bagCount(),60);assert.equal(villageState().bins[1],18);assert(!reserveMove(1,"out",5));
 world.exitAnnex();world.exitCourtyard();shop.stock[0]=60;shop.queue=[{uid:"test",item:1,qty:2,patience:1000}];assert.equal(stockOrders(true),2);assert.equal(bagCount(),60);
`);
eachGame('P4 Elin caps automatic harvest exactly at 60, picks scarcest unlocked plant, stops if all full',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);gardenState().built=true;s.campaign.seeds.push(5);shop.enterprise.staff.elin={hired:true,role:"garden",level:1,tasks:0};s.materials[0]=59;s.materials[5]=12;assert(plantGarden(0,0,true));advance(100000);assert(gardenAutomation(Date.now()));assert.equal(s.materials[0],60);assert.equal(gardenState().plots[0].material,5);
 s.materials[5]=60;advance(100000);assert(!gardenAutomation(Date.now()));assert(gardenState().plots[0]);s.materials[0]=20;advance(3001);assert(gardenAutomation(Date.now()));assert.equal(s.materials[5],60);assert.equal(gardenState().plots[0].material,0);
 s.materials[0]=60;s.materials[5]=60;world.enterCourtyard();world.enterGarden();Object.assign(world.player,world.currentStations().find(z=>z.id==="plot0"));openDrawer("plot0");advance(100000);assert(harvestGarden(0));assert(s.materials[0]>60);
`);
eachGame('P4 full simulated 240-second day with actual customer arrivals, service and automatic closing',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);estate().traffic="quiet";s.known=[1];shop.stock[1]=30;
 for(let i=0;i<2400&&!shop.evening;i++){advance(100);world.loop(performance.now());tick();for(let q of shop.queue.slice())if(arrived(q.uid)&&shop.stock[q.item]>=q.qty)serve(q.uid)}
 assert(shop.evening);assert(shop.dayElapsed>=DAY_LENGTH);assert(shop.daySales>=2);assert(shop.dayRewarded);assert.equal(shop.dayLost,0);assert.equal(shop.dayHistory.at(-1).sales,shop.daySales);assert(startDay("garden"));assert.equal(shop.day,2);assert.equal(shop.dayGoal.kind,"product");
`,{search:'?test=1'});

eachGame('Korrektur 1: Tag 1 Warnung wirklich über dem Kopf, Ablaufmeldung mit Name/Menge/Ruf, auch bei Ruf 0',`
estate().traffic='busy';s.onboarding.step=INTRO_COUNT;shop.rep=1;shop.milestones=MILESTONES.map(m=>m.id);
 assert(spawnCustomer());const [q,r]=shop.queue;q.patience=30001;r.patience=30000;assert(!patienceWarning(q));assert(patienceWarning(r));assert(patienceText(r).includes("⚠"));
 for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}
 let labels=[];world.ctx.fillText=t=>labels.push(t);world.draw(performance.now(),16);assert(labels.some(x=>x==="⚠ Noch 30 s"));assert(!labels.some(x=>x==="⚠ Noch 31 s"));
 q.patience=20;r.patience=20;shop.spawnTimer=20000;advance(50);tick();assert(!shop.queue.some(x=>x.uid===q.uid||x.uid===r.uid));assert.equal(shop.rep,1);assert.equal(shop.dayLost,2);
 for(const x of [q,r])assert(noticeHistory.some(t=>t.includes(x.name)&&t.includes(x.qty+" × "+ITEMS[x.item].name)&&t.includes("Ruf")));
 assert(noticeHistory.some(t=>t.includes("kein Rufverlust (Schonfrist Tag 1–2)")));
 assert(spawnCustomer());estate().traffic="quiet";let a=shop.queue[0];a.patience=5;assert(!patienceWarning(a));advance(1000);tick();assert(shop.queue.includes(a));
`);
test('Korrektur 2: neuer Übungsladen, eine Mondmoos-Tagesernte, tatsächlicher Marktweg/Kauf, normales Save unverändert',()=>{
 const local={},normal=createGame({local});normal.run('s.gold=777;save()');const before=local['alchemist-0.3-normal'];createGame({local,search:'?tutorial=1'}).run(`
 assert.equal(shop.day,1);assert.equal(s.onboarding.step,0);
 const at=id=>{Object.assign(world.player,STATIONS.find(z=>z.id===id));openDrawer(id)};
 const walk=()=>{for(let i=0;i<800&&(world.path.length||world.destination);i++){advance(50);world.loop(performance.now())}};
 at("herbs");let before=s.materials.slice();assert(gatherAtStation());assert(!canGather());advance(3100);assert(!gatherAtStation());assert.equal(s.materials[0],before[0]+5*manualYield());assert.equal(s.materials[1],before[1]);assert.equal(s.materials[2],before[2]);assert.equal(s.onboarding.step,1);
 s.materials[1]=0;at("brew");assert.equal(normalGuideDetail().target,"market");guideGo();walk();assert(world.inVillage);assert.equal(drawer,"market");assert(near("market"));let g=s.gold,c=marketCost(1,5),available=marketAvailable(1);processAction("marketbuy:1:5");assert.equal(s.gold,g-c);assert.equal(s.materials[1],5);assert.equal(marketAvailable(1),available-5);assert.equal(normalGuideDetail().target,"brew");
 guideGo();walk();assert(!world.inCourtyard);assert.equal(drawer,"brew");processAction("pick:0");processAction("pick:1");processAction("mode:Fluss");assert(startBase());advance(5000);assert(collectDevice("brew"));assert.equal(s.onboarding.step,3);at("shelf");stockAll();assert.equal(s.onboarding.step,4);guideGo();walk();for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(serve(shop.queue[0].uid));at("research");buyLegacy("satchel");assert.equal(s.onboarding.step,6);assert(endDay(true));assert(startDay("garden"));assert.equal(shop.day,2);assert.equal(gatherLeft(),5);
 `);assert.equal(local['alchemist-0.3-normal'],before)
});
eachGame('Korrektur 3: neuer Tag 1, Ränge durch EP plus echte Kundenverkäufe',`
 assert.equal(shop.day,1);s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.xp=75;assert.equal(rankName(ranks,s.xp),"Lehrling");
 for(let i=0;i<5;i++){if(!shop.queue.length)assert(spawnCustomer());let q=shop.queue[0];shop.stock[q.item]=q.qty;for(let j=0;j<240;j++){advance(50);world.loop(performance.now())}assert(serve(q.uid));assert.equal(shop.served,i+1);assert.equal(rankName(ranks,75),i===4?"Geselle":"Adept")}
 assert.equal(rankName(ranks,34),"Lehrling");assert.equal(rankName(ranks,350),"Meister");
`);
test('Korrektur 4: Mira an Tag 2 ausschließlich unbekannte Rollen, niemals Lebenslicht, dauerhafte Resonanz',()=>{
 const local={},g=createGame({local});g.run(`
 assert.equal(shop.day,1);assert.equal(currentVisitor(),null);shop.day=2;shop.milestones=MILESTONES.map(m=>m.id);s.known=[0,1];s.campaign.scrolls=[1];world.enterCourtyard();refreshVisitor();Object.assign(world.player,VISITOR_POSITION);
 assert(!visitorHTML().includes("Lebenslicht"));assert(!visitorHTML().includes("Waldessenz"));assert(!resonanceKnown(0));let rp=s.rp;assert(claimVisitor("mira"));assert.equal(s.rp,rp+43);assert.deepEqual(Array.from(shop.miraScrolls),[5]);assert(!resonanceKnown(0));assert(resonanceKnown(5));save()
 `);createGame({local}).run('assert(!resonanceKnown(0));assert(resonanceKnown(5));assert(!lettersHTML().includes("Lebenslicht"))');
 createGame().run(`assert.equal(shop.day,1);assert.equal(currentVisitor(),null);shop.day=2;world.enterCourtyard();refreshVisitor();Object.assign(world.player,VISITOR_POSITION);assert(claimVisitor("mira"));assert.deepEqual(Array.from(shop.miraScrolls),[0,5]);assert(!shop.miraScrolls.includes(1));`);
});
eachGame('Korrektur 5: Tag 1 echte Einführung beendet, Uhr/Markt/Gewächshaus und Geschäftig frühestens Tag 3',`
 assert.equal(shop.day,1);const at=id=>{Object.assign(world.player,STATIONS.find(z=>z.id===id));openDrawer(id)};
 at("herbs");assert(gatherAtStation());at("brew");s.selection=[0,1];s.mode="Fluss";assert(startBase());advance(5000);assert(collectDevice("brew"));at("shelf");stockAll();for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}assert(serve(shop.queue[0].uid));at("research");buyLegacy("satchel");assert.equal(s.onboarding.step,INTRO_COUNT);
 const t=activeTip();assert.equal(t.id,"intro-done");for(let x of ["vier Minuten","Dorfmarkt","Gewächshaus"])assert(t.text.includes(x));assert(!tipCatalog().find(t=>t.id==="busy-traffic").ready);assert(!guideHelpHTML().includes("Feierabend & Tagesplanung"));dismissGuide();assert(endDay(true));assert(tipCatalog().find(t=>t.id==="evening").ready);assert(startDay("garden"));assert(!tipCatalog().find(t=>t.id==="evening").ready);assert(!tipCatalog().find(t=>t.id==="busy-traffic").ready);assert(endDay(true));assert(startDay("garden"));assert.equal(shop.day,3);assert(tipCatalog().find(t=>t.id==="busy-traffic").ready);
`);
eachGame('Korrektur 6: Tag 1 fehlendes Sternensalz leitet Einführung, Bestellung und Kessel zum Markt bis Kauf',`
 assert.equal(shop.day,1);s.onboarding.step=1;s.materials[1]=0;s.selection=[0,1];assert.equal(normalGuideDetail().target,"market");assert(orderAction(shop.queue[0]).includes("Zum Markt"));assert(brewHTML().includes('data-ui="go:market"'));assert(!tipCatalog().find(t=>t.id==="evening").ready);
 const walk=()=>{for(let i=0;i<800&&(world.path.length||world.destination);i++){advance(50);world.loop(performance.now())}};integratedGuideGo();walk();assert.equal(drawer,"market");processAction("marketbuy:1:5");assert.equal(s.materials[1],5);assert.equal(normalGuideDetail().target,"brew");assert(!orderAction(shop.queue[0]).includes("Zum Markt"));
 s.onboarding.step=INTRO_COUNT;s.materials[1]=0;assert.equal(shortageTip().station,"market");processAction("marketbuy:1:5");assert.equal(shortageTip(),null);assert(!tipCatalog().find(t=>t.id==="evening").ready);assert(endDay(true));assert(tipCatalog().find(t=>t.id==="evening").ready);
`);
eachGame('Korrektur 7: Tag 1 deaktivierter Kessel zeigt genaue Ursache, sperrt Transaktion und wird wieder aktiv',`
 assert.equal(shop.day,1);assert(brewHTML().includes("Wähle zwei Zutaten"));s.selection=[0,1];s.materials[1]=0;
 let h=brewHTML();assert(/data-ui="start"[^>]*disabled[^>]*>Es fehlt 1 Sternensalz/.test(h));const m=s.materials[0];assert(!startBase());assert.equal(s.materials[0],m);
 s.materials[1]=5;s.selection=[0,0];s.materials[0]=0;assert.equal(brewBlockReason(),"Es fehlen 2 Mondmoos");s.materials[0]=10;s.potions[1]=60;assert.equal(brewBlockReason(),"Rucksack zu voll");s.potions[1]=0;dailyLimits().pausedBrew=pausedProductionLimit("brew");assert.equal(brewBlockReason(),"Heutiges Chargenlimit erreicht");dailyLimits().pausedBrew=0;s.selection=[0,1];assert.equal(brewBlockReason(),"");assert(startBase());
`);
eachGame('Korrektur 8: Tag 1 unbekannte echte Mischung vor dem Brauen anonym, eigene Entdeckung bleibt auch danach ungenannt',`
 assert.equal(shop.day,1);let r=baseRecipe(0);s.selection=[r.a,r.b];s.mode=r.mode;assert(!revealed(r.id));assert(brewHTML().includes("???"));assert(!brewHTML().includes(r.name));assert(startBase());assert(!jobBox("brew").includes(r.name));advance(5000);assert(collectDevice("brew"));assert(revealed(r.id));assert(!brewHTML().includes(r.name));assert(!codexHTML().includes(r.name));s.selection=[0,1];assert(brewHTML().includes("Lebenslicht"));
`);

test("Public Claude playtest opens tools automatically; normal and practice saves stay isolated",()=>{
 const local={};createGame({search:'?play=1',testSite:true,local}).run('assert(!TEST_MODE);assert(!TRAINING_MODE);s.gold=4321;save()');const before=local['alchemist-0.3-normal'];
 const t=createGame({testSite:true,local});t.run(`assert(TEST_MODE);assert.equal(KEY,TEST_KEY);assert.equal(drawer,"test");assert.equal(shop.day,1);assert.equal($("testModeButton").hidden,false);assert(testDashboard().includes("Zum Spiel · Testmodus bleibt aktiv"));assert(testDashboard().includes("Klänge"));assert(testDashboard().includes("Tagesübersicht"));for(const day of [1,10,20,30]){assert(testStart(day));assert.equal(shop.day,day)}processAction("testgold");processAction("testrp");processAction("testrep");processAction("testspeed:10");assert.equal(testSpeed,10);processAction("close");assert.equal(drawer,null);processAction("testopen");assert.equal(drawer,"test");processAction("testend");assert(shop.evening);processAction("testdelete");assert.equal(shop.day,30);processAction("testdeleteconfirm");assert.equal(shop.day,1);`);
 assert.equal(local['alchemist-0.3-normal'],before);createGame({testSite:true,search:"?tutorial=1",local}).run('assert(PRACTICE_MODE);assert(!TEST_MODE);assert.equal(KEY,TUTORIAL_KEY)');assert.equal(local['alchemist-0.3-normal'],before);
 createGame({testSite:true,search:"?test=1",local}).run('assert(TEST_MODE)');
});
test("Unlock All in dedicated test mode unlocks every feature, preserves real limits and persists",()=>{
 const local={};createGame({search:"?play=1",testSite:true,local}).run('s.gold=377;save();assert(!testUnlockAll());processAction("testunlockall");assert.equal(s.gold,377);assert(!s.campaign.testUnlockAll)');const before=local['alchemist-0.3-normal'];
 const t=createGame({testSite:true,local});t.run(`
 assert(TEST_MODE);assert.equal(shop.day,1);assert(testDashboard().includes("Alles freischalten · Unlock All"));s.gold=140000;s.materials[0]=150;s.potions[1]=7;processAction("testunlockall");
 assert(s.campaign.testUnlockAll);assert(testDashboard().includes("Unlock All aktiv"));assert.equal(shop.day,1);assert.equal(s.gold,140000);assert.equal(s.materials[0],150);assert.equal(bag(1),7);assert.equal(bagCount(),7);assert(s.rp>=10000);
 assert(M.every((m,i)=>unlocked(i)&&s.materials[i]>=(i<8?100:8)));assert(ITEMS.every(x=>revealed(x.id)));assert(BASE.every(r=>s.known.includes(r.id)&&resonanceKnown(r.id)));assert(SPECIAL.every(r=>shop.discovered.includes(r.id)&&refineAvailable(r)));
 assert(upgrades.every(u=>level(u.id)>=u.max));assert(STORE_UP.every(u=>sl(u.id)>=(u.max||1)));assert.equal(Enterprise.roster(shop).length,4);assert(Enterprise.roster(shop).every(p=>p.level===5&&p.role===(p.id==="eda"?"stock":p.id==="jorin"?"sales":"idle")));assert(gardenState().built);assert.equal(gardenState().beds,4);assert.equal(villageState().annex,3);assert.equal(Village.capacity(shop),420);assert.equal(total(villageState().bins),420);assert(villageState().bins.every(q=>q>=9&&q<=10));
 assert.equal(rankName(ranks,s.xp),"Hüter der Materie");assert.equal(rankName(shopRanks,shop.rep),"Hof der Meister");assert.equal(Campaign.orders(s.campaign).length,Campaign.allOrders.length);assert.equal(s.campaign.completed.length,0);assert(currentVisitor());assert(!s.campaign.claimed.length);assert(!introActive());
 // The final order can genuinely be reserved and dispatched from the unlocked
 // warehouse, even before earlier orders. The normal campaign still needs them.
 const final=Campaign.allOrders.at(-1);assert(activeOrder(final.id));openDrawer("contracts");assert(packOrder(final.id,true));assert(final.items.every(x=>crateFor(final.id)[x.id]>=x.qty));world.enterCourtyard();Object.assign(world.player,world.currentStations().find(z=>z.id==="mailbox"));openDrawer("mailbox");assert(shipOrder(final.id));assert(s.campaign.completed.includes(final.id));assert(!activeOrder(final.id));save();
 `);
 assert.equal(local['alchemist-0.3-normal'],before);
 createGame({testSite:true,local}).run(`assert(s.campaign.testUnlockAll);assert.equal(Campaign.orders(s.campaign).length,Campaign.allOrders.length-1);assert.equal(villageState().annex,3);assert(ITEMS.every(x=>revealed(x.id)));assert(testDashboard().includes("Unlock All aktiv"));processAction("teststart:1");assert(!s.campaign.testUnlockAll);assert.equal(shop.rep,0);assert.equal(s.gold,100);assert.equal(s.known.length,0);assert.equal(Campaign.orders(s.campaign).length,0)`);
 assert.equal(local['alchemist-0.3-normal'],before);
 createGame({testSite:true,search:"?tutorial=1",local}).run('assert(PRACTICE_MODE);assert(!testUnlockAll());assert.equal(s.gold,100);assert(!s.campaign.testUnlockAll)');
});
eachGame('0.15 manual and unpaid pause wages zero; active roles paid and resume next day',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.up.restocker=shop.up.clerk=1;Enterprise.setRole(shop,"eda","idle");shop.unpaidStaff=["jorin"];let g=s.gold;assert(wagesHTML().includes("Pause (kein Lohn)"));assert(endDay(true));assert.equal(s.gold,g);assert(shop.wageStatement.every(x=>x.wage===0&&x.paused));assert(startDay("garden"));assert.equal(rolePower("sales"),1);assert.equal(rolePower("stock"),0);assert(endDay(true));assert.equal(shop.ledger[2].wages,40);
`);
eachGame('0.15 timeout ready stock says not served, unknown resonance remains hidden, PC pause status hidden, warehouse labels',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);let q=shop.queue[0];shop.stock[q.item]=q.qty;q.patience=5;advance(10);tick();assert(noticeHistory.some(t=>t.includes(q.name)&&t.includes("wurde nicht rechtzeitig bedient")));assert.equal(shop.stock[q.item],q.qty);
 Object.assign(world.player,STATIONS.find(z=>z.id==="brew"));openDrawer("brew");s.mode="Ruhe";processAction("pick:0");processAction("pick:1");assert.equal(s.mode,"Fluss");processAction("clearSelection");s.mode="Fluss";processAction("pick:0");processAction("pick:0");assert.equal(s.mode,"Fluss");s.known.push(0);shop.resonanceVerified.push(0);processAction("clearSelection");processAction("pick:0");processAction("pick:0");assert.equal(s.mode,"Ruhe");processAction("mode:Impuls");assert.equal(s.mode,"Impuls");
 assert(toggleCustomerBreak());refreshCustomerBreak();assert($("openStatus").hidden);assert($("pauseCustomers").textContent.includes("Öffnen"));assert(toggleCustomerBreak());assert(!$("openStatus").hidden);s.potions[1]=5;assert(reserveHTML().includes("5 einlagern"));assert(reserveHTML().includes("5 herausnehmen"));
`);
test('0.15 old practice migration carries step and goods; actual same values',()=>{
 const local={};createGame({search:"?tutorial=1",local}).run('s.gold=321;s.selection=[0,1];s.mode="Fluss";assert(startBase());s.onboarding.step=2;s.materials[0]=14;save()');let d=JSON.parse(local["alchemist-practice-v1"]);delete d.onboarding;d.tutorial={step:2};local["alchemist-practice-v1"]=JSON.stringify(d);createGame({search:"?tutorial=1",local}).run('assert.equal(s.gold,321);assert.equal(s.onboarding.step,2);assert.equal(s.materials[0],14);assert(PRACTICE_MODE)');
});

eachGame('0.16 market prices 4/6/6/10/16/20/36/55; small purchases and raw order pay fairly',`
 assert.deepEqual(Array.from(M.slice(0,8),(_,i)=>Village.marketPrice(i,1)),[4,6,6,10,16,20,36,55]);
 assert.equal(marketCost(0,1)+marketCost(1,1),10);assert.equal(customerValue(ITEMS[1])*yieldFor(ITEMS[1],"Fluss"),32);
 world.enterCourtyard();world.enterVillage();Object.assign(world.player,world.currentStations().find(z=>z.id==="market"));openDrawer("market");s.gold=6;s.materials[1]=0;assert(marketBuy(1,1));assert.equal(s.gold,0);assert.equal(s.materials[1],1);assert(!marketBuy(1,1));let o=villageOrder("raw");assert.equal(o.gold,Village.rawReward(o.item,o.qty));assert(o.gold<Village.marketPrice(o.item,o.qty));
`);
eachGame('0.16 stages hide optional goals in new game but preserve access, early tips progress; no lost reputation days 1 & 2',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.rep=4;updateHUD();assert($("goalDetails").hidden&&$("summary").hidden);assert(!tipCatalog().find(t=>t.id==="visitor").ready);
 for(let day of [1,2,3]){shop.day=day;shop.queue=[];assert(spawnCustomer());let q=shop.queue[0];q.patience=1;shop.spawnTimer=999999;let rep=shop.rep;advance(10);tick();assert(!shop.queue.length);assert.equal(shop.rep,day<=2?rep:rep-1);if(day<=2){assert(spawnCustomer());declineCustomer(shop.queue[0].uid);assert.equal(shop.rep,rep)}}
 shop.day=2;assert(tipCatalog().find(t=>t.id==="garden-unlock").ready);updateHUD();assert($("goalDetails").hidden);shop.day=3;updateHUD();assert(!$("goalDetails").hidden);
`);
eachGame('0.16 known/written recipes wrong resonance earns no XP/RP/discovery, correct formula discovers exactly once',`
 s.campaign.seeds.push(2);
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.materials.fill(30);let r=baseRecipe(2);s.campaign.scrolls.push(2);s.selection=[r.a,r.b];s.mode="Ruhe";let xp=s.xp,rp=s.rp;
 assert(startBase());advance(10000);assert(collectDevice("brew"));assert(bag(2)>0);assert(!s.known.includes(2));assert.equal(s.xp,xp);assert.equal(s.rp,rp);
 s.mode=r.mode;assert(startBase());advance(10000);assert(collectDevice("brew"));assert(s.known.includes(2));assert(s.xp>xp&&s.rp>rp);
`);
eachGame('0.16 large orders only when stock exists and always have 180 seconds',`
 s.onboarding.step=INTRO_COUNT;shop.day=30;shop.rep=250;shop.milestones=MILESTONES.map(m=>m.id);s.campaign.seeds=M.map((_,i)=>i);s.known=[30];shop.discovered=[];shop.dayGoal={kind:"customers"};
 shop.queue=[];shop.stock.fill(0);s.potions.fill(0);shop.customerIndex=1;Math.random=()=>.9;assert(spawnCustomer());assert(shop.queue[0].qty<=4);
 shop.queue=[];shop.stock[30]=30;shop.customerIndex=5;Math.random=()=>.1;assert(spawnCustomer());let q=shop.queue[0];assert(q.qty>=5);assert.equal(q.patience,180000);assert(customerLabel(q).includes("Großbestellung"));
`);
test('0.16 queues milestone cards until tutorial and drawer released; no rewards changed',()=>{
 createGame().run(`Celebration.clear();s.onboarding.step=0;renderTutorial();Celebration.enqueue("milestone","Test","");assert.equal(Celebration.current,null);assert.equal(Celebration.queued.length,1);s.onboarding.step=INTRO_COUNT;openDrawer("bag");assert.equal(Celebration.current,null);closeDrawer();assert(Celebration.current);assert(!$("celebration").hidden);Celebration.clear()`);
});
test('0.16 old active brew preserves output and old bulk customer gets time once',()=>{
 const local={},g=createGame({local});g.run(`s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);s.gold=700;shop.day=10;shop.patienceVersion=1;shop.queue[0].qty=7;shop.queue[0].patience=74000;shop.devices.brew={kind:"base",id:2,mode:"Ruhe",q:1,yield:1,start:Date.now(),end:Date.now()+1000};save()`);
 createGame({local,start:initialClock+2000}).run(`assert.equal(s.gold,700);assert.equal(shop.queue[0].qty,7);assert.equal(shop.queue[0].patience,180000);assert(collectDevice("brew"));assert(s.known.includes(2));assert.equal(bag(2),1);shop.queue[0].patience=60000;save()`);createGame({local,start:initialClock+3000}).run('assert.equal(shop.queue[0].patience,60000)');
});

test('0.17 same-time second tab: storage event freezes old tab, no stale action/write, isolated keys',()=>{
 const local={},a=createGame({local,search:'?test=1'});a.run('s.gold=777;save()');const b=createGame({local,search:'?test=1'});b.run('processAction("testgold");assert.equal(s.gold,1777)');const raw=local['alchemist-test-v1'];
 a.run('emitWindow("storage",{key:TEST_KEY});assert(saveConflict);assert(!$("saveConflictPanel").hidden);let g=s.gold,d=shop.dayElapsed;processAction("testgold");advance(1000);tick();assert.equal(s.gold,g);assert.equal(shop.dayElapsed,d);emitWindow("pagehide",{});assert(!save())');assert.equal(local['alchemist-test-v1'],raw);
 const normal=createGame({local});normal.run('emitWindow("storage",{key:TEST_KEY});assert(!saveConflict)');assert.equal(local['alchemist-test-v1'],raw);
});
eachGame('0.17 raw contracts: capped plant compensation and no mineral arbitrage even with supplier; historical open quote preserved',`
 s.onboarding.step=INTRO_COUNT;shop.rep=200;shop.up.supplier=1;for(let i=0;i<8;i++){const o=Village.ensureOrder(shop,"raw",[{id:i}]);assert(o.qty<=14);assert(o.gold<=120);assert(o.gold<marketCost(i,o.qty));delete villageState().orders.raw;}
 villageState().orders.raw={item:6,qty:28,gold:1164,day:1,rep:1,rp:3};const o=villageOrder("raw");assert.equal(o.gold,1164);assert.equal(o.qty,28);
`);
eachGame('0.17 business: normal terms unchanged, busy has shorter patience and 2 reputation risk, early safety and large orders retained',`
 s.onboarding.step=INTRO_COUNT;shop.rep=12;shop.day=3;shop.dayGoal={kind:"customers"};s.known=[1];shop.queue=[];shop.customerIndex=1;estate().traffic="normal";assert(spawnCustomer());const normal=shop.queue[0];assert.equal(normal.patience,patienceFor(3,normal.profile));assert.equal(customerPenalty(normal),1);
 shop.queue=[];shop.customerIndex=1;estate().traffic="busy";assert(spawnCustomer());const busy=shop.queue[0];assert.equal(busy.patience,Math.round(patienceFor(3,busy.profile)*.75));assert.equal(customerPenalty(busy),2);estate().traffic="normal";assert.equal(customerPenalty(busy),2);shop.day=2;assert.equal(customerPenalty(busy),0);assert.equal(customerPenalty(normal),0);shop.evening=true;assert.equal(patienceText(busy),"Morgen");
`);
eachGame('0.17 first-fortnight experimentation challenge uses correct resonance, no double reward, no reveal or spend on hint',`
 s.onboarding.step=INTRO_COUNT;shop.day=3;shop.milestones=MILESTONES.map(m=>m.id);s.known=[1];s.materials.fill(50);let st=studyForDay();assert.equal(st.id,0);assert(!st.done);assert(studyHTML().includes("Mondmoos + Mondmoos"));assert(!studyHTML().includes("Waldessenz"));
 s.selection=[0,0];s.mode="Impuls";let g=s.gold,rp=s.rp;assert(startBase());advance(6000);assert(collectDevice("brew"));assert(!st.done);assert.equal(s.gold,g);assert.equal(s.rp,rp);s.mode="Ruhe";assert(startBase());advance(6000);assert(collectDevice("brew"));assert(st.done);assert.equal(s.gold,g+14);assert.equal(s.rp,rp+15);assert(noticeHistory.some(t=>t.includes("Laboraufgabe abgeschlossen")));assert(!studyReward(0));assert(studyHTML().includes("✓"));
`);
test('0.17 catalyst consumes exact costs; three manual starts use real duration, remaining charges persist',()=>{
 const local={},g=createGame({local});g.run(`s.onboarding.step=INTRO_COUNT;shop.day=5;shop.milestones=MILESTONES.map(m=>m.id);s.rp=100;s.materials.fill(100);Object.assign(world.player,STATIONS.find(z=>z.id==="brew"));openDrawer("brew");assert(activateFocus());assert.equal(s.rp,75);assert.equal(s.materials[0],88);assert.equal(focusCharges(),3);assert(!activateFocus());s.selection=[0,0];s.mode="Ruhe";selectedBatch=1;assert(startBase());assert.equal(shop.devices.brew.end-shop.devices.brew.start,duration()*.7);assert.equal(focusCharges(),2);save()`);
 createGame({local,start:initialClock+6000}).run(`assert.equal(focusCharges(),2);assert(collectDevice("brew"));s.selection=[0,0];s.mode="Ruhe";assert(startBase());assert.equal(focusCharges(),1);advance(6000);assert(collectDevice("brew"));assert.equal(s.selection.length,0);s.selection=[0,0];assert(startBase());assert.equal(focusCharges(),0);advance(6000);assert(collectDevice("brew"));s.selection=[0,0];assert(startBase());assert.equal(shop.devices.brew.end-shop.devices.brew.start,duration());`);
});
eachGame('0.17 garden event counts manual harvest only; no second reward',`
 s.onboarding.step=INTRO_COUNT;shop.day=5;shop.milestones=MILESTONES.map(m=>m.id);gardenState().built=true;assert.equal(studyForDay().kind,"garden");world.enterCourtyard();world.enterGarden();Object.assign(world.player,GARDEN_STATIONS.find(z=>z.id==="plot0"));openDrawer("plot0");assert(plantGarden(0,0));advance(40000);let g=s.gold;assert(harvestGarden(0));assert.equal(s.gold,g+14);assert(studyForDay().done);assert(!studyReward("garden"));
`);
eachGame('0.17 direct order action walks physically to shelf then to customer, not remote',`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);const q=shop.queue[0];s.potions[q.item]=q.qty;Object.assign(world.player,STATIONS.find(z=>z.id==="herbs"));assert(!near("shelf"));processAction("stockgo");assert.equal(shop.stock[q.item],0);
 for(let i=0;i<500&&(world.path.length||world.destination);i++){advance(50);world.loop(performance.now())}assert.equal(shop.stock[q.item],q.qty);assert.equal(bag(q.item),0);for(let i=0;i<240;i++){advance(50);world.loop(performance.now())}
 Object.assign(world.player,STATIONS.find(z=>z.id==="herbs"));const gold=s.gold;processAction("servego:"+q.uid);assert.equal(s.gold,gold);for(let i=0;i<500&&world.path.length;i++){advance(50);world.loop(performance.now())}assert(!shop.queue.some(x=>x.uid===q.uid));assert(s.gold>gold);
`);
eachGame('0.17 visitor alert, singular codex, locked refinement and duplicate tutorial banner',`
 s.onboarding.step=0;openDrawer("herbs");renderTutorial();assert($("tutorialBanner").hidden);assert(!$("drawerGuide").hidden);assert($("drawerGuide").innerHTML.includes("Tutorial pausieren"));closeDrawer();assert(!$("tutorialBanner").hidden);s.onboarding.step=INTRO_COUNT;s.known=[1];shop.day=3;shop.rep=5;updateHUD();assert(!$("visitorAlert").hidden);assert($("visitorAlert").textContent.includes("Mira"));assert(codexHTML().includes("1 Rezeptur durch"));assert($("jobStatus").innerHTML.includes("Gesperrt"));
`);

test('0.18 three normal slots, original key, modes, test and practice isolation',()=>{
 const local={};createGame({local}).run('s.gold=777;shop.day=8;save()');const old=local["alchemist-0.3-normal"];
 createGame({local,search:"?play=1&slot=2&traffic=busy"}).run('assert.equal(KEY,"alchemist-0.3-normal-slot-2");assert.equal(shop.enterprise.traffic,"busy");assert.equal(s.gold,100);s.gold=222;save()');
 createGame({local,search:"?play=1&slot=3&traffic=quiet"}).run('assert.equal(KEY,"alchemist-0.3-normal-slot-3");assert.equal(shop.enterprise.traffic,"quiet");assert.equal(s.gold,100);s.gold=333;save()');
 createGame({local,search:"?play=1&slot=2&traffic=quiet"}).run('assert.equal(shop.enterprise.traffic,"busy");assert.equal(s.gold,222)');
 createGame({local,search:"?play=1&slot=3"}).run('assert.equal(shop.enterprise.traffic,"quiet");assert.equal(s.gold,333)');
 createGame({local,search:"?play=1&slot=1"}).run('assert.equal(s.gold,777);assert.equal(shop.day,8);assert.equal(shop.enterprise.traffic,"normal")');
 const slot2=local["alchemist-0.3-normal-slot-2"],slot3=local["alchemist-0.3-normal-slot-3"],slot1=local["alchemist-0.3-normal"];
 createGame({local,search:"?test=1&slot=2&traffic=busy"}).run('assert.equal(KEY,TEST_KEY);assert(TEST_MODE);testUnlockAll();save()');
 createGame({local,search:"?tutorial=1&slot=3&traffic=quiet"}).run('assert.equal(KEY,TUTORIAL_KEY);assert(PRACTICE_MODE);s.gold=123;save()');
 assert.equal(local["alchemist-0.3-normal"],slot1);assert.equal(local["alchemist-0.3-normal-slot-2"],slot2);assert.equal(local["alchemist-0.3-normal-slot-3"],slot3);assert.equal(JSON.parse(old).gold,777);
});
test('0.18 menu is independent of the simulation and provides all modes and audio settings',()=>{
 const menu=fs.readFileSync(path.join(ROOT,"index.html"),"utf8"),script=fs.readFileSync(path.join(ROOT,"menu.js"),"utf8");
 assert(menu.includes('id="slotList"'));assert(menu.includes(`src="menu.js?v=${VERSION}"`));assert(!menu.includes('bundle.js'));
 for(const mode of ["quiet","normal","busy","test"])assert(menu.includes('data-mode="'+mode+'"'));
 assert(script.includes('i<=WORLDS'));assert(script.includes('alchemist-0.3-normal-slot-'));assert(script.includes('alchemist-sound-v1'));assert(script.includes('p.materials.length>=5'));assert(script.includes('p.potions.length>=15'));
 assert(html.includes('index.html?menu=1'));assert(menu.includes('game.html?test=1'));
});
eachGame('0.19 camera fit, zoom and coverage at eight viewport sizes',`
 for(const [w,h] of [[360,740],[390,844],[500,900],[844,390],[1024,768],[1366,768],[1440,900],[1920,1080]]){
  const top=80,bottom=h-90;
  for(const player of [{x:24,y:24},{x:768,y:512},{x:1512,y:1000}]){
   for(const zoom of [1,1.3]){const a=cameraFrame(w,h,player,zoom,false,top,bottom);assert(a.x<=.001);assert(a.y<=.001);assert(a.x+WORLD_W*a.scale>=w-.001);assert(a.y+WORLD_H*a.scale>=h-.001)}
   const b=cameraFrame(w,h,player,1,true,top,bottom);assert(b.x>=-.001);assert(b.y>=top-.001);assert(b.x+WORLD_W*b.scale<=w+.001);assert(b.y+WORLD_H*b.scale<=bottom+.001);
  }
 }
`);
eachGame('0.19 camera controls preserve simulation and rail packing',`
 const pos={x:world.player.x,y:world.player.y},gold=s.gold,day=shop.day;
 world.setCameraZoom(1.3);assert.equal(world.cameraZoom,1.3);world.cameraOverview=true;world.camera();world.setCameraZoom(1);assert(!world.cameraOverview);assert.equal(world.player.x,pos.x);assert.equal(world.player.y,pos.y);assert.equal(s.gold,gold);assert.equal(shop.day,day);
 const packed=packCameraRail([50,51,52,750,51,52].map(y=>({y})),100,500);
 assert.equal(packed.length,6);assert(packed.every(e=>e.y>=100&&e.y<=500));for(let i=1;i<packed.length;i++)assert(packed[i].y-packed[i-1].y>=48);
`);
eachGame('0.21.0 context action exists only at a reachable station or customer while stopped',`
 shop.queue=[];Object.assign(world.player,{x:768,y:810,moving:false});world.cancelRoute();assert.equal(world.contextTarget(),null);
 Object.assign(world.player,STATIONS[0]);assert.equal(world.contextTarget().station.id,"herbs");
 world.player.moving=true;assert.equal(world.contextTarget(),null);world.player.moving=false;
 world.goto("brew");assert.equal(world.contextTarget(),null);world.cancelRoute();
 world.enterCourtyard();Object.assign(world.player,{x:768,y:715,moving:false});assert.equal(world.contextTarget(),null);
 Object.assign(world.player,COURTYARD_STATIONS[0]);assert.equal(world.contextTarget().station.id,"return");
`);
eachGame('0.21.0 explicit camera choice remains stable across scene transitions',`
 world.setCameraMode(true,1.3);assert(world.cameraOverview);assert.equal(world.cameraZoom,1.3);
 world.enterCourtyard();assert(world.cameraOverview);assert(!world.cameraPeek);
 world.enterGarden();assert(world.cameraOverview);world.exitGarden();
 world.enterVillage();assert(world.cameraOverview);world.exitVillage();
 world.enterAnnex();assert(world.cameraOverview);world.exitAnnex();world.exitCourtyard();assert(world.cameraOverview);
 world.setCameraMode(false,1.3);world.enterCourtyard();assert(!world.cameraOverview);assert(!world.cameraPeek);assert.equal(world.cameraZoom,1.3);
`);
test("0.21.0 audio presets migrate old booleans and clamp volume",()=>{const local={"alchemist-sound-v1":JSON.stringify({music:false,voices:true,volume:{music:200,ambience:-5,clicks:35,voices:"invalid"}})};const g=createGame({local});g.run(`const a=window.AlchemistAudioPrefs,p=a.load("alchemist-sound-v1");assert.equal(p.music,false);assert.equal(p.volume.music,100);assert.equal(p.volume.ambience,0);assert.equal(p.volume.clicks,35);assert.equal(p.volume.voices,100);assert.equal(p.celebrations,true);a.save("alchemist-sound-v1",p);assert(a.render(p).includes('data-volume="voices"'))`);assert.equal(JSON.parse(local["alchemist-sound-v1"]).volume.clicks,35)});
test("0.21.0 audio assets are available offline",()=>{for(const n of ["workshop","courtyard","garden","village","warehouse"])assert(fs.statSync(path.join(ROOT,"assets",n+"-ambience.mp3")).size>10000)});
eachGame("0.21.0 room sound switching follows all five scene transitions",`
 let scenes=[];window.alchemistRoomChanged=id=>scenes.push(id);
 assert(world.enterCourtyard());world.enterVillage();world.exitVillage();world.exitCourtyard();
 assert.equal(scenes.join(","),"courtyard,village,courtyard,shop");
`);
eachGame("0.21.0 actual stock display does not mutate inventory",`
 let drawnBottles=0;world.drawBottle=()=>drawnBottles++;shop.stock.fill(0);world.drawStock(world.ctx,shop);assert.equal(drawnBottles,0);
 shop.stock[0]=3;shop.stock[1]=2;world.drawStock(world.ctx,shop);assert.equal(drawnBottles,5);assert.equal(shop.stock[0],3);assert.equal(shop.stock[1],2);
 shop.stock[0]=100;drawnBottles=0;world.drawStock(world.ctx,shop);assert.equal(drawnBottles,20);
`);
eachGame("0.21.0 multi-part sound labels appear and disappear in active log",`
 window.alchemistTestSound("Hof · Wind & Vögel · spielt");assert(testPlaying.has("Hof · Wind & Vögel"));window.alchemistTestSound("Hof · Wind & Vögel · pausiert");assert(!testPlaying.has("Hof · Wind & Vögel"));
 window.alchemistTestSound("Besucherstimme – Mira · Gartenbotin · spielt");assert(testPlaying.has("Besucherstimme – Mira · Gartenbotin"));window.alchemistTestSound("Besucherstimme – Mira · Gartenbotin · beendet");assert.equal(testPlaying.size,0);
`,{search:"?test=1"});
test("0.21.0 old save with two collected portions retains only three daily portions",()=>{
 const local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;dailyLimits().wild=2;s.materials[0]=13;save()`);
 createGame({local}).run(`assert.equal(gatherLeft(),3);const old=s.materials[0],expected=manualYield()*3;assert.equal(gatherAmount(),expected);assert(gatherAtStation());assert.equal(s.materials[0],old+expected);assert.equal(dailyLimits().wild,5);assert(!gatherAtStation());assert.equal(s.materials[0],old+expected)`);
});
eachGame("0.21.0 notices preserve reward order and ordinary messages in history",`
 clearTimeout(toastTimer);currentNotice=null;noticesPending.length=0;toast("Normal 1");toast("Normal 2");rewardNotice("Belohnung A");rewardNotice("Belohnung B");toast("Normal 3");
 assert.equal($("toast").textContent,"Normal 1");runTimeout(toastTimer);assert.equal($("toast").textContent,"Belohnung A");runTimeout(toastTimer);assert.equal($("toast").textContent,"Belohnung B");runTimeout(toastTimer);assert.equal($("toast").textContent,"Normal 2");runTimeout(toastTimer);assert.equal($("toast").textContent,"Normal 3");
`);
eachGame("0.21.0 quiet mode hides urgency without changing tip amount and next goal follows campaign",`
 assert.equal(nextMajorGoal(),null);s.onboarding.step=INTRO_COUNT;const q=shop.queue[0];estate().traffic="quiet";assert(!tipText(q).includes(" s"));assert.equal(nextMajorGoal().action,"letters");shop.day=2;assert.equal(nextMajorGoal().action,"go:visitor");
 world.enterCourtyard();refreshVisitor();Object.assign(world.player,VISITOR_POSITION);assert(claimVisitor("mira"));assert.equal(nextMajorGoal().action,"go:mailbox");
`);
eachGame("0.21.0 Unlock All names warehouse and backpack separately and fills actual slots",`
 assert(testUnlockAll());const v=villageState();assert(total(v.bins)>0);assert(reserveHTML().includes("Lagerhaus · Elixiere"));assert(reserveHTML().includes("Rucksack · Elixiere"));assert(reserveHTML().includes(total(v.bins)+"/"+Village.capacity(shop)));assert(noticeHistory[0].includes("Lagerhaus: "+total(v.bins)));
`,{search:"?test=1"});

test("0.22 fresh day 1 without guest, day 2 Mira arrives, old save retains claimed visit",()=>{
 const local={},g=createGame({local});
 g.run(`assert.equal(shop.day,1);s.onboarding.step=INTRO_COUNT;refreshVisitor();assert.equal(currentVisitor(),null);assert(!world.visitorAvailable);assert($("visitorAlert").hidden);assert(nextMajorGoal().title.includes("Morgen"));world.enterCourtyard();assert(!world.currentStations().find(z=>z.id==="visitor"));assert(!claimVisitor("mira"));world.exitCourtyard();shop.milestones=MILESTONES.map(m=>m.id);assert(endDay(true));assert(startDay("garden"));assert.equal(shop.day,2);refreshVisitor();assert.equal(currentVisitor().id,"mira");assert(world.visitorAvailable);assert(!$("visitorAlert").hidden);world.enterCourtyard();Object.assign(world.player,VISITOR_POSITION);assert(claimVisitor("mira"));save()`);
 createGame({local}).run(`assert.equal(shop.day,2);assert(s.campaign.claimed.includes("mira"));assert(!claimVisitor("mira"));shop.day=1;save()`);
 createGame({local}).run(`assert.equal(shop.day,1);assert(s.campaign.claimed.includes("mira"));assert(Campaign.orders(s.campaign).some(o=>o.id==="forest-care"));assert(!currentVisitor())`);
});
eachGame("0.22 previews use purchased furniture only, positions and stock not mutated",`
 const r=Workshop.patchFor("batch");assert(r);assert(Workshop.preview("batch").includes("workshop-thumb"));assert(Workshop.preview("batch").includes("Kristallrohren"));
 const before=JSON.stringify(shop.stock),drawn=[];world.upgradeArt.complete=true;world.upgradeArt.naturalWidth=1536;world.upgradeArt.naturalHeight=1024;
 world.ctx.drawImage=(img,...args)=>{if(img===world.upgradeArt)drawn.push(args)};
 Workshop.draw(world.ctx,shop,s.up,world.upgradeArt);assert.equal(drawn.length,0);
 shop.up.batch=1;shop.up.refinery=1;shop.up.bottler=1;s.up.lens=1;
 Workshop.draw(world.ctx,shop,s.up,world.upgradeArt);assert.equal(drawn.length,4);assert.deepEqual(Array.from(drawn[0]),[...r.rect,...r.rect]);assert.equal(JSON.stringify(shop.stock),before);
 shop.up.showcase=1;assert.equal(Workshop.visiblePatches(shop,s.up).length,5);
`);
test("0.22 optional decor purchases gate on location, evening, rep and prior stage, persist; no bonuses",()=>{
 const local={},g=createGame({local});
 g.run(`s.onboarding.step=INTRO_COUNT;s.gold=40000;shop.rep=175;shop.up.apparatus=shop.up.crystal=shop.up.sanctuary=1;shop.milestones=MILESTONES.map(m=>m.id);Object.assign(world.player,STATIONS.find(z=>z.id==="research"));openDrawer("research");let before=s.gold,rp=s.rp,v=customerValue(ITEMS[0]);assert(!buyShowcase(1));shop.evening=true;shop.rep=59;assert(!buyShowcase(1));shop.rep=175;assert(!buyShowcase(2));assert(showcaseHTML().includes("1.800"));assert(buyShowcase(1));assert.equal(s.gold,before-1800);assert(!buyShowcase(1));assert(buyShowcase(2));assert(buyShowcase(3));assert(!buyShowcase(3));assert.equal(s.gold,before-19300);assert.equal(shop.ledger[shop.day].purchases,19300);assert.equal(s.rp,rp);assert.equal(customerValue(ITEMS[0]),v);assert.equal(Workshop.showcaseLevel(shop),3);save()`);
 createGame({local}).run(`assert.equal(Workshop.showcaseLevel(shop),3);assert.equal(s.gold,20700);assert(showcaseHTML().includes("3/3"))`);
});
eachGame("0.22 Unlock All previews every visual upgrade and bypasses day 2 gate only in test",`
 assert.equal(currentVisitor(),null);assert(testUnlockAll());assert.equal(Workshop.showcaseLevel(shop),3);assert.equal(Workshop.visiblePatches(shop,s.up).length,5);assert.equal(currentVisitor().id,"mira");
`,{search:"?test=1"});
test("0.22 offline furniture art exists",()=>assert(fs.statSync(path.join(ROOT,"assets","shop-upgraded-v22.webp")).size>100000));

test("0.23 new game: forest locked on days 1–3, letter on 4, practice stays isolated",()=>{
 createGame().run(`s.onboarding.step=INTRO_COUNT;for(let day=1;day<=3;day++){shop.day=day;assert(!storyOffer());assert(!world.goto("forest"));assert(!world.goto("forestBloom"))}shop.day=4;updateHUD();assert.equal(storyOffer().id,"lantern");assert(contractsHTML().includes("Brief lesen"));assert($("task").innerHTML.includes("Sonderauftrag"));const old=JSON.stringify(shop.story.announced);updateHUD();assert.equal(JSON.stringify(shop.story.announced),old)`);
 let local={};createGame({local}).run(`s.gold=777;save()`);createGame({local,search:"?tutorial=1"}).run(`s.onboarding.step=INTRO_COUNT;shop.day=4;assert(storyEnabled());openDrawer("story");assert(processStoryAction("storyaccept","lantern"));save()`);createGame({local}).run(`assert.equal(s.gold,777);assert(!Story.active(shop));assert(!world.goto("forest"))`);
});
test("0.23 all 3 woodland adventures: real traversal, gather, resonance, brewing, handover",()=>{
 createGame().run(`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);shop.day=4;s.materials=[20,20,20,20,20,20,20,20];
 const walk=()=>{for(let i=0;i<1000&&(world.path.length||world.destination);i++){advance(50);world.loop(performance.now())}};
 for(const q of Story.quests){
  shop.day=q.day;updateHUD();openDrawer("story");assert(processStoryAction("storyaccept",q.id));assert(!processStoryAction("storyaccept",q.id));assert.equal(Story.active(shop).id,q.id);
  assert(!processStoryAction("storygather",q.gather[0][0]));assert(!processStoryAction("storydeliver",q.id));
  const ep=Expedition.chapters[q.id];assert(world.goto(ep.console));walk();assert.equal(world.forestArea,ep.area);assert.equal(drawer,ep.console);assert(!processStoryAction("storysolve",ep.console));
  for (const n of ep.nodes){assert(world.goto(n.id));walk();assert.equal(drawer,n.id);assert(near(n.id));assert(processStoryAction("storyevidence",n.id));assert(!processStoryAction("storyevidence",n.id))}
  assert(world.goto(ep.console));walk();assert(!processStoryAction("storysolve",ep.console));assert(Expedition.status(shop).attempts===1);assert(!Expedition.status(shop).solved);
  if(q.id==="heart"){assert(!processStoryAction("storytile",ep.console,2));for(const i of ep.answer.slice(1))assert(processStoryAction("storytile",ep.console,i));}
  else {for (const [i,n] of ep.nodes.entries()){assert(world.goto(n.id));walk();for(let j=0;j<ep.answer[i];j++)assert(processStoryAction("storyadjust",n.id,1));}}
  assert(world.goto(ep.console));walk();assert(processStoryAction("storysolve",ep.console));assert(Expedition.status(shop).solved);assert(!processStoryAction("storysolve",ep.console));

  for(const [id,count] of q.gather){assert(world.goto(id));walk();assert(world.inForest);assert.equal(world.world.dataset.scene,"forest");assert(!world.forestArt.hidden);assert(world.shopArt.hidden&&world.yardArt.hidden&&world.villageArt.hidden&&world.annexArt.hidden&&world.gardenArt.hidden);assert(near(id));assert.equal(drawer,id);assert(!processStoryAction("storyinspect",id,(q.investigate[id].answer+1)%3));assert(processStoryAction("storygather",id));assert.equal(Story.state(shop).active.found[id],count);assert(!processStoryAction("storygather",id))}
  assert(Story.gathered(shop));assert(world.goto("brew"));walk();assert(!world.inCourtyard);assert(world.forestArt.hidden&&!world.shopArt.hidden);assert(near("brew"));assert.equal(drawer,"brew");
  assert($("drawerBody").innerHTML.includes(q.recipe));let before=s.materials[q.raw];processStoryAction("storymode",modes.find(m=>m!==q.mode));assert(!processStoryAction("storybrew",q.id));assert.equal(s.materials[q.raw],before);assert(Story.state(shop).active.hint);
  processStoryAction("storymode",q.mode);assert(processStoryAction("storybrew",q.id));assert.equal(s.materials[q.raw],before-q.qty);assert.equal(shop.devices.brew.kind,"quest");assert.equal(brewJobLabel(shop.devices.brew),q.recipe);assert(!collectDevice("brew"));assert(!processStoryAction("storybrew",q.id));
  let bagBefore=bagCount();advance(q.duration+30);assert(collectDevice("brew"));assert.equal(bagCount(),bagBefore);assert(!collectDevice("brew"));assert.equal(Story.state(shop).active.stage,"ready");
  openDrawer("story");assert(!processStoryAction("storydeliver",q.id));for(const step of q.ritual){assert(!processStoryAction("storyritual",step.node));assert(world.goto(step.node));walk();assert.equal(drawer,step.node);assert(processStoryAction("storyritual",step.node));assert(!processStoryAction("storyritual",step.node))}assert(world.goto("forestKeeper"));walk();assert.equal(drawer,"forestKeeper");assert(near("forestKeeper"));const gold=s.gold,rp=s.rp,rep=shop.rep;
  assert(processStoryAction("storydeliver",q.id));assert.equal(world.forestArt.src,Forest.art(Forest.stage(shop)));assert(!$("forestCinema").hidden);ForestScene.skip();assert($("forestCinema").hidden);assert.equal(s.gold,gold+q.reward.gold);assert.equal(s.rp,rp+q.reward.rp);assert.equal(shop.rep,rep+q.reward.rep);assert(!processStoryAction("storydeliver",q.id));assert(storyCodexHTML().includes(q.recipe));assert(!ITEMS.some(r=>r.name===q.recipe));
 }
 assert.equal(Story.state(shop).done.length,3);assert(!storyOffer());assert(returnToShop());walk();assert(!world.inCourtyard);assert(world.forestArt.hidden);
 `);
});
test("0.23 old save and active quest brew survive reload and bottled reward works exactly once",()=>{
 let local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=4;shop.up.bottler=1;delete shop.story;save()`);
 createGame({local}).run(`assert.equal(Story.state(shop).done.length,0);openDrawer("story");assert(processStoryAction("storyaccept","lantern"));shop.story.active.expedition=Expedition.normalize("lantern",null);assert(world.enterCourtyard());assert(world.enterForest());for(const [id] of Story.active(shop).gather){Object.assign(world.player,FOREST_STATIONS.find(z=>z.id===id));openDrawer(id);assert(processStoryAction("storyinspect",id,Story.active(shop).investigate[id].answer));assert(processStoryAction("storygather",id))}world.exitCourtyard();Object.assign(world.player,STATIONS.find(z=>z.id==="brew"));openDrawer("brew");processStoryAction("storymode","Fluss");assert(processStoryAction("storybrew","lantern"));save()`);
 createGame({local,start:initialClock+15000}).run(`assert.equal(Story.state(shop).active.stage,"ready");assert(!shop.devices.brew);assert.equal(Story.active(shop).id,"lantern");assert(!processStoryAction("storydeliver","lantern"));world.enterCourtyard();world.enterForest();Object.assign(world.player,FOREST_STATIONS.find(z=>z.id==="forestKeeper"));openDrawer("forestKeeper");assert(!processStoryAction("storydeliver","lantern"));for(const step of Story.active(shop).ritual){Object.assign(world.player,FOREST_STATIONS.find(z=>z.id===step.node));openDrawer(step.node);assert(processStoryAction("storyritual",step.node))}Object.assign(world.player,FOREST_STATIONS.find(z=>z.id==="forestKeeper"));openDrawer("forestKeeper");assert(processStoryAction("storydeliver","lantern"));ForestScene.skip();save()`);
 createGame({local,start:initialClock+16000}).run(`assert(Story.state(shop).done.includes("lantern"));assert(!Story.active(shop));assert(!storyOffer());assert(!processStoryAction("storydeliver","lantern"))`);
});
test("0.23 Unlock All enables story forest without erasing normal saves or auto-completing quests",()=>{
 let local={};createGame({local}).run(`s.gold=777;save()`);createGame({local,search:"?test=1"}).run(`assert(testUnlockAll());assert.equal(storyOffer().id,"lantern");assert(world.goto("forest"));assert.equal(Story.state(shop).done.length,0);save()`);createGame({local}).run(`assert.equal(s.gold,777);assert(!storyOffer());assert(!world.goto("forest"))`);
});
const nightDo=`const at=k=>{assert(world.goto(k));for(let i=0;i<4000&&drawer!==k;i++){advance(50);tick()}assert.equal(drawer,k)};`;
test("0.26 long night stays locked until the third story and day 22",()=>{createGame().run(`s.onboarding.step=INTRO_COUNT;shop.day=30;assert(!Night.offer(shop));shop.story.done=Story.quests.map(q=>q.id);shop.day=21;assert(!Night.offer(shop));shop.day=22;assert.equal(Night.offer(shop).id,"loop");assert(!Night.visible(shop,"nightLamp"));assert(!world.goto("nightLamp"))`)});
test("0.26 night choices gate endings and survive normalizing",()=>{createGame().run(`
 const play=(c1,c2)=>{shop.night=Night.fresh();shop.day=22;const mats=Array(M.length).fill(100);
  const chapter=choice=>{const q=Night.current(shop);assert(Night.accept(shop,q.id,true));for(const k of Object.keys(q.evidence)){assert(Night.examine(shop,k));assert(!Night.examine(shop,k))}
   if(q.id==="voice"){for(const i of ["lamp","bell","chalk","mirror","key"])assert(Night.place(shop,i));assert(!Night.ready(shop));assert(!Night.decide(shop,mats,choice));assert(Night.clearCircle(shop));for(const i of Night.answer)assert(Night.place(shop,i))}
   return Night.decide(shop,mats,choice)};
  assert(chapter(c1));assert(chapter(c2));return chapter};
 let last=play("hide","give");assert(!last("together"));shop.night.active=null;
 last=play("honest","keep");assert(last("together"));assert.equal(Night.ending(shop).title,"Morgengrauen");
 const copy=Night.normalize(JSON.parse(JSON.stringify(shop.night)));assert.equal(copy.done.length,3);assert.equal(copy.choices.dawn,"together");
 assert.equal(Night.takeGift(shop),40);assert.equal(Night.takeGift(shop),0);
 assert.equal(Night.normalize({done:["voice"],choices:{voice:"keep"}}).done.length,0);assert.equal(Night.normalize("kaputt").done.length,0)`)});
test("0.26 plant storage limit keeps old surplus and blocks further gathering",()=>{createGame().run(`s.materials[0]=280;gather(50);assert.equal(s.materials[0],300);gather(50);assert.equal(s.materials[0],300);s.materials[0]=2700;gather(50);assert.equal(s.materials[0],2700)`)});

test("0.27 hidden shop needs the handle first, answers count once, state survives",()=>{createGame().run(`
 for(const st of Object.values(FOREST_AREAS).flat())if(st.id.startsWith("night"))assert(Night.stations[st.id],st.id);for(const k of Object.keys(Night.stations)){drawer=k;assert(nightNodeHTML(k).includes(Night.stations[k].name),k)}drawer=null;s.onboarding.step=INTRO_COUNT;shop.day=22;shop.story.done=Story.quests.map(q=>q.id);shop.night=Night.fresh();assert(Night.accept(shop,"loop",true));for(const k of Object.keys(Night.current(shop).evidence))assert(Night.examine(shop,k));assert(Night.decide(shop,Array(M.length).fill(99),"honest"));
 assert(Night.accept(shop,"voice",true));assert(!Expedition.allowed(shop,"mirror"));assert(Night.blocked(shop,"nightDoor"));assert(!Night.examine(shop,"nightDoor"));assert(Night.examine(shop,"nightHandle"));assert.equal(Night.carried(shop).length,1);assert(Night.examine(shop,"nightDoor"));assert(Expedition.allowed(shop,"mirror"));
 assert(Night.answer_(shop,"a:1",1));assert(!Night.answer_(shop,"a:1",1));assert.equal(shop.night.trust,1);
 const copy=Night.normalize(JSON.parse(JSON.stringify(shop.night)));assert(copy.door);assert.equal(copy.trust,1);assert.equal(copy.asked.length,1);
 assert(world.goto("nightBox"));for(let i=0;i<4000&&drawer!=="nightBox";i++){advance(50);world.loop(performance.now())}assert.equal(drawer,"nightBox");assert.equal(world.forestArea,"mirror")`)});

test("0.27 customer gifts: one per day after four own sales, contents land once, recipe scroll persists",()=>{createGame().run(`
 s.onboarding.step=INTRO_COUNT;shop.day=5;const q={uid:1,name:"Lina",item:1,qty:1};
 for(let i=0;i<3;i++)assert(!Gifts.sale(q));assert(Gifts.sale(q));assert(!Gifts.sale(q));
 const gold=s.gold,scrolls=s.campaign.scrolls.length,list=Gifts.accept();assert(list.length>=2);assert(s.gold>gold);assert.equal(s.campaign.scrolls.length,scrolls+1);assert.equal(Gifts.accept(),null);
 const id=s.campaign.scrolls.at(-1);assert(revealed(id));assert(Campaign.normalize(JSON.parse(JSON.stringify(s.campaign)),{}).scrolls.includes(id));
 for(let i=0;i<8;i++)assert(!Gifts.sale(q));shop.day=6;assert(Gifts.sale(q));assert.equal(Gifts.normalize(JSON.parse(JSON.stringify(shop.gifts))).pending.name,"Lina")`)});

test("0.23 forest image and scene wiring included offline",()=>{assert(fs.statSync(path.join(ROOT,"assets","forest-state-0.webp")).size>100000);assert(html.includes('id="forestArt"'));assert(html.includes('data-story-forest'));assert(bundle.includes('forest:["Wald · Wind & Vögel"'))});

eachGame("0.36.0 completed gathering offers the next route directly",String.raw`
 s.onboarding.step=INTRO_COUNT;shop.day=4;openDrawer("story");assert(processStoryAction("storyaccept","lantern"));shop.story.active.expedition=Expedition.normalize("lantern",null);world.enterCourtyard();world.enterForest();
 const q=Story.active(shop),first=q.gather[0][0],second=q.gather[1][0];Object.assign(world.player,FOREST_STATIONS.find(z=>z.id===first));openDrawer(first);
 assert(storyNodeHTML(first).includes("Spur untersuchen"));assert(processStoryAction("storyinspect",first,q.investigate[first].answer));assert(storyNodeHTML(first).includes("data-story-primary data-ui=\"storygather:"+first));assert(processStoryAction("storygather",first));
 assert(storyNodeHTML(first).includes("data-ui=\"go:"+second));
 Object.assign(world.player,FOREST_STATIONS.find(z=>z.id===second));openDrawer(second);assert(processStoryAction("storyinspect",second,q.investigate[second].answer));assert(processStoryAction("storygather",second));
 s.materials[q.raw]=0;assert(storyNodeHTML(second).includes("data-story-primary data-ui=\"go:market"));s.materials[q.raw]=99;assert(storyNodeHTML(second).includes("data-story-primary data-ui=\"go:brew"));
`);
eachGame("0.36.0 host departure and entrance never spawn at interaction anchor",String.raw`
 const first=Story.quests[0],second=Story.quests[1];const anchor=FOREST_STATIONS.find(z=>z.id==="forestKeeper");
 let p=world.advanceForestHost(first,.1);assert(dist(p,anchor)>130);assert(world.forestHostReady(first));
 let oldX=p.x;p=world.advanceForestHost(second,.1);assert.equal(p.id,first.id);assert(p.x>oldX);assert(!world.forestHostReady(second));
 for(let i=0;i<80;i++)p=world.advanceForestHost(second,.1);
 assert.equal(p.id,second.id);assert(world.forestHostReady(second));assert(dist(p,anchor)>130);
`);
eachGame("0.36.0 four workers assigned even the same role occupy separate stations",String.raw`
 for(const person of Enterprise.PEOPLE){if(person.upgrade)shop.up[person.upgrade]=1;Enterprise.hireCommit(shop,person);Enterprise.setRole(shop,person.id,"stock")}
 assert.equal(Enterprise.roster(shop).length,4);
 for(let i=0;i<60;i++)world.advanceInteriorActors(shop,[],.1);
 const workers=[...world.staffActors.values()];assert.equal(workers.length,4);for(let i=0;i<workers.length;i++){assert(validPoint(workers[i].x,workers[i].y));for(let j=i+1;j<workers.length;j++)assert(dist(workers[i],workers[j])>=115)}
`);
eachGame("0.36.0 narrow mobile customer order is clamped and clickable",String.raw`
 document.body.classList.add("mobile-ui");world.viewport.clientWidth=390;world.viewport.clientHeight=844;world.scale=1;world.camX=-500;world.camY=0;
 const q=shop.queue[0];assert(q);const p={uid:q.uid,x:470,y:700,name:q.name,item:q.item,qty:q.qty};world.npc.set(q.uid,p);
 const g=world.customerSignGeometry(p);assert(g.visible);assert.equal(g.dir,"←");assert(g.x-g.bw/2>=500);assert(g.x+g.bw/2<=890);assert.equal(world.hitCustomer({x:g.x,y:g.top+15}),q.uid);
`);
test("0.24 daily forest harvests unlock only after their chapters, persist, and never reach the market",()=>{
 const local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=4;assert(!unlocked(8));assert(!revealed(40));assert(!Forest.harvest(shop,s.materials,"forestBloom"));shop.story.done=["lantern"];assert(unlocked(8)&&!unlocked(9)&&!unlocked(10));assert(revealed(40)&&resonanceKnown(41));assert(!revealed(42));assert(!processStoryAction("storyharvest","forestBloom"));world.enterCourtyard();world.enterForest();Object.assign(world.player,FOREST_STATIONS.find(z=>z.id==="forestBloom"));openDrawer("forestBloom");assert(processStoryAction("storyharvest","forestBloom"));assert.equal(s.materials[8],4);assert(!processStoryAction("storyharvest","forestBloom"));assert.equal(Forest.left(shop,"forestBloom"),0);assert.equal(marketAvailable(8),0);assert(!marketHTML().includes("Mondlichtpilz"));save()`);
 createGame({local}).run(`assert.equal(s.materials[8],4);assert.equal(Forest.left(shop,"forestBloom"),0);shop.day++;assert.equal(Forest.left(shop,"forestBloom"),4);s.materials[8]=17;assert.equal(Forest.harvest(shop,s.materials,"forestBloom"),1);assert.equal(s.materials[8],18);assert.equal(Forest.left(shop,"forestBloom"),3);assert(!Forest.harvest(shop,s.materials,"forestBloom"));shop.story.done=["lantern","roots","heart"];assert(unlocked(9)&&unlocked(10));assert.equal(Forest.harvest(shop,s.materials,"forestResin"),3);assert.equal(Forest.harvest(shop,s.materials,"forestSpring"),3);world.enterCourtyard();world.enterForest();assert.equal(world.forestArt.src,Forest.art(3));`);
});
test("0.24 recipes, returning customers, and forest storage live through reload",()=>{
 const local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=5;shop.story.done=["lantern"];shop.milestones=MILESTONES.map(m=>m.id);shop.queue=[];shop.dayGoal={kind:"customers"};s.materials[8]=4;s.materials[0]=10;assert(spawnCustomer());const q=shop.queue[0];assert(q.forestRegular&&q.name==="Mira"&&q.qty===1&&q.patience===180000);assert([40,41].includes(q.item));shop.queue=[];assert(spawnCustomer());assert(!shop.queue[0].forestRegular);s.selection=[8,0];s.mode="Ruhe";assert(startBase());advance(10000);assert(collectDevice("brew"));assert.equal(bag(40),2);assert.equal(s.materials[8],3);villageState().annex=1;villageState().bins[40]=1;save()`);
 createGame({local}).run(`assert.equal(bag(40),2);assert.equal(villageState().bins[40],1);assert(s.known.includes(40));assert(revealed(41));assert.equal(Forest.state(shop).regularDay,5);s.selection=[8,0];s.materials[8]=0;assert.equal(shortageTip().station,"forestBloom");assert(brewHTML().includes("Zum Wald"));assert.equal(marketAvailable(8),0)`);
});
test("0.24 migration accepts legacy ready and partial gather without replaying prior work",()=>{
 createGame().run(`const q=Story.quests[0];let old=Story.normalize({active:{id:"lantern",stage:"gather",found:{forestBloom:2}}});assert(old.active.investigated.includes("forestBloom"));assert(!old.active.investigated.includes("forestSpring"));shop.story=Story.normalize({active:{id:"lantern",stage:"ready",found:{forestBloom:2,forestSpring:1}}});assert.equal(shop.story.active.ritual,q.ritual.length);assert(!Story.nextRitual(shop));assert(Story.deliver(shop,"lantern"));assert.equal(Forest.stage(shop),1)`);
});
test("0.24 actual 4 forest artworks included and cinematic is skippable",()=>{for(let i=0;i<4;i++)assert(fs.statSync(path.join(ROOT,"assets","forest-state-"+i+".webp")).size>100000);assert(html.includes('id="forestSkip"'));assert(html.indexOf('id="forestSkip"')<html.indexOf('src="alchemist-'+VERSION+'-bundle.js"'));});
test("0.25 exploration state and partial mechanism survive reload without leaking clues",()=>{
 const local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=4;assert(!Expedition.allowed(shop,"mist"));assert(!world.goto("forestMistGate"));openDrawer("story");assert(processStoryAction("storyaccept","lantern"));assert(Expedition.allowed(shop,"mist"));assert(!Expedition.allowed(shop,"ruins"));assert(!world.goto("forestRuinConsole"));assert(!processStoryAction("storyevidence","forestMistWest"));assert(!expeditionHTML().includes(Expedition.nodes.forestMistWest.clue));world.enterCourtyard();world.enterForest();const walk=()=>{for(let i=0;i<1000&&(world.path.length||world.destination);i++){advance(50);world.loop(performance.now())}};assert(world.goto("forestMistWest"));walk();assert.equal(world.forestArea,"mist");assert(processStoryAction("storyevidence","forestMistWest"));assert(processStoryAction("storyadjust","forestMistWest",1));assert(expeditionHTML().includes(Expedition.nodes.forestMistWest.clue));assert(!expeditionHTML().includes(Expedition.nodes.forestMistEast.clue));assert(!processStoryAction("storyevidence","forestMistEast"));assert(!Story.collect(shop,"forestBloom"));save()`);
 createGame({local}).run(`assert.equal(Expedition.status(shop).values[0],1);assert.deepEqual(Array.from(Expedition.status(shop).evidence),["forestMistWest"]);assert(Story.state(shop).visited.includes("mist"));assert(!Expedition.status(shop).solved);assert(expeditionHTML().includes("Nachtstein"));assert(!expeditionHTML().includes(Expedition.nodes.forestMistMid.clue));`);
});
test("0.25 old chapter completion and mechanism archive persist",()=>{
 const local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=4;shop.story.active={id:"lantern",stage:"ready",ritual:2,found:{forestBloom:2,forestSpring:1},expedition:Expedition.normalize("lantern",{evidence:Expedition.chapters.lantern.nodes.map(n=>n.id),values:[1,3,2],solved:true})};assert(Story.deliver(shop,"lantern"));assert(expeditionHTML().includes(Expedition.nodes.forestMistWest.clue));save()`);
 createGame({local}).run(`assert(Expedition.allowed(shop,"mist"));assert(!Expedition.allowed(shop,"ruins"));assert(Story.state(shop).archive.lantern.solved);assert(expeditionHTML().includes(Expedition.nodes.forestMistWest.clue));assert(!Story.active(shop));`);
});
test("0.25 malformed save sanitizes circuit and gates solution",()=>{
 createGame().run(`let e=Expedition.normalize("heart",{path:[6,2,2],evidence:["unknown"],solved:true});assert.deepEqual(Array.from(e.path),[6]);assert(!e.solved);assert(!e.evidence.length);shop.story.done=["lantern","roots"];shop.day=19;assert(Story.accept(shop,"heart"));let q=Expedition.active(shop);for(const n of q.nodes)assert(Expedition.record(shop,n.id));assert(!Expedition.tile(shop,q.console,2));assert(Expedition.tile(shop,q.console,7));assert(Expedition.tile(shop,q.console,6));assert.equal(Expedition.status(shop).path.length,1);assert(Expedition.tile(shop,q.console,3));assert(Expedition.reset(shop,q.console));assert.equal(Expedition.status(shop).path.length,1);assert(!Expedition.solve(shop,q.console));for(const tile of q.answer.slice(1))assert(Expedition.tile(shop,q.console,tile));assert(Expedition.solve(shop,q.console));`);
});
test("0.25 all three new map assets are bundled",()=>{for(const area of ["mist","ruins","grotto"])assert(fs.statSync(path.join(ROOT,"assets","forest-"+area+".webp")).size>100000)});
// ----- 0.37.0: je eine Prüfung für die gemeldeten Fehler -----
test("0.37 F1: eigene Mischung steht nirgends, auch nach Neuladen; Rolle zeigt sie überall",()=>{
 const local={},where=`const all=()=>{let h=codexHTML()+brewHTML()+lastBrewHTML()+previousMixHTML()+failedCodexHTML()+autoHTML();renderRecipeControl(true);updateHUD();return h+$("recipeList").innerHTML+$("task").innerHTML+$("quickTask").innerHTML+s.logs.map(l=>l.text).join(" ")};`;
 createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=14;s.materials.fill(50);s.campaign.scrolls=[];shop.queue=[];Object.assign(world.player,STATIONS.find(z=>z.id==="brew"));openDrawer("brew");recipeExpanded=true;
  const r=baseRecipe(5),wrong=modes.find(m=>m!==r.mode);assert(!revealed(5));for(const mode of [wrong,r.mode]){s.selection=[r.a,r.b];s.mode=mode;assert(startBase());advance(9000);assert(collectDevice("brew"));openDrawer("brew")}
  assert(s.known.includes(5)&&!template(5));${where}const pair=M[r.a].name+" + "+M[r.b].name;assert(!all().includes(pair));assert.equal(s.selection.length,0);
  shop.queue=[{uid:"x",name:"Lina",item:5,qty:3,patience:1e6}];s.potions[5]=0;assert(orderAction(shop.queue[0]).includes('data-ui="go:brew"'));assert(!repeatBrew());save()`);
 createGame({local}).run(`${where}const r=baseRecipe(5),pair=M[r.a].name+" + "+M[r.b].name;openDrawer("brew");assert(s.known.includes(5));assert(!all().includes(pair));s.campaign.scrolls.push(5);shop.ownMixes=shop.ownMixes.filter(x=>x!==5);assert(template(5));assert(codexHTML().includes(pair));openDrawer("brew");recipeExpanded=true;recipeListKey=null;assert(all().includes(pair))`);
});
eachGame("0.37 F1: Besucher schenkt die Rolle auch nach eigener Entdeckung",`
 s.onboarding.step=INTRO_COUNT;shop.day=3;shop.rep=5;s.campaign.claimed=["mira","lior"];const e=Campaign.events.find(e=>e.id==="sorella");for(const id of [2,6]){s.known.push(id);(shop.ownMixes||=[]).push(id)}
 assert(newVisitorRecipes(e).includes(6));assert.equal(visitorRepeatCount(e),0);
`);
eachGame("0.37 F2/F5: Uhr und Geduld stehen in Geschichte, Pause und Gespräch; draußen je nach Modus",`
 s.onboarding.step=INTRO_COUNT;shop.day=5;shop.milestones=MILESTONES.map(m=>m.id);shop.queue=[{uid:"a",name:"Lina",item:1,qty:1,patience:50000,profile:"regular",tipWindow:1,waited:0}];
 const run=()=>{const e=shop.dayElapsed,p=shop.queue[0].patience;advance(1000);tick();return [shop.dayElapsed>e,shop.queue[0].patience<p]};lastWall=Date.now();
 for(const mode of ["quiet","normal","busy"]){estate().traffic=mode;estate().paused=false;
  assert.deepEqual(Array.from(run()),[true,mode!=="quiet"]);drawer="story";assert.deepEqual(Array.from(run()),[false,false]);drawer="visitor";assert.deepEqual(Array.from(run()),[false,false]);drawer=null;
  Talk.say("Kaze","x","Hallo",{hold:true});assert.deepEqual(Array.from(run()),[false,false]);Talk.close();
  estate().paused=true;assert.deepEqual(Array.from(run()),[false,false]);estate().paused=false;
  world.inCourtyard=true;assert.deepEqual(Array.from(run()),[mode!=="quiet",false]);world.inCourtyard=false}
 assert.equal(clockStopped(),false);
`);
eachGame("0.37 F6: Geduld stammt aus einer Tabelle und steht so im Text",`
 for(const [k,v] of Object.entries({regular:75000,urgent:45000,stockup:90000,gift:80000,patient:120000}))assert.equal(patienceFor(3,k),v);assert.equal(patienceFor(2,"urgent"),120000);assert(Object.values(CUSTOMER_PROFILES).every(p=>p.patience===undefined));
 const text=staffHTML();for(const n of ["45 s","75–90 s","120 s","180 s"])assert(text.includes(n),n);
`);
eachGame("0.37 F9: Verkauf braucht keine Auslage, kein Text verlangt sie",`
 s.potions[1]=2;const q=shop.queue[0]||{uid:"q",name:"Lina",item:1,qty:2,patience:9e5};s.onboarding.step=INTRO_COUNT;shop.queue=[{...q,item:1,qty:2}];assert(orderAction(shop.queue[0]).includes("servego:"));assert(!counterHTML().includes("Nicht genug in der Auslage"));
 assert.equal(LESSONS[3].station,"counter");
`);
eachGame("0.37 F3: Nacht bleibt dunkel und Mira da, auch nach der Entscheidung, bis man geht",`
 s.onboarding.step=INTRO_COUNT;shop.day=30;shop.story.done=["lantern","roots","heart"];assert(!Night.dark(shop));assert(Night.accept(shop,Night.offer(shop).id));world.enterCourtyard();world.enterForest();
 assert(Night.dark(shop));assert(!world.currentStations().some(z=>z.id==="forestKeeper"));assert(Night.actors(shop,"clearing",world.player,.1).some(a=>a.name==="Mira"));
 shop.night.active=null;Night.echo(true);assert(Night.dark(shop));assert(Night.actors(shop,"clearing",world.player,.1).some(a=>a.name==="Mira"));world.exitForest();assert(!Night.dark(shop));
`);
eachGame("0.37 F4: jedes Rätsel zeichnet seinen Stand",`
 s.onboarding.step=INTRO_COUNT;const seen=new Set(),c=new Proxy({createRadialGradient:()=>({addColorStop(){}}),fillText:(t,x,y)=>seen.add(t+"@"+Math.round(x)+","+Math.round(y)),fillRect:(...a)=>seen.add("r"+a.map(Math.round)),ellipse:(...a)=>seen.add("e"+a.map(v=>Math.round(v)))},{get:(o,k)=>o[k]||(()=>{}),set:()=>true});
 const shot=area=>{seen.clear();Puzzles.ground(c,1000,shop,area);for(const p of Puzzles.actors(shop,area))p.prop(c,1000);return [...seen].sort().join("|")};
 for(const [i,[id,area]] of Object.entries({lantern:"mist",roots:"ruins",heart:"grotto"}).entries()){const q=Expedition.chapters[id];shop.story.done=["lantern","roots","heart"].slice(0,i);shop.story.active={id,stage:"gather",ritual:0,found:{},investigated:[],expedition:Expedition.normalize(id,{})};
  const x=shop.story.active.expedition,before=shot(area);if(id==="heart")x.path=[6,3,0];else x.values=[1,1,1];const middle=shot(area);assert.notEqual(before,middle);x.solved=true;assert.notEqual(middle,shot(area));shop.story.active=null;shop.story.done.push(id);assert(shot(area).length>0)}
 shop.story.active={id:"lantern",stage:"ready",ritual:1};assert(shot("clearing").length>0);
`);
eachGame("0.37 F8: zugeklappte Hinweise bleiben zu",`assert(keepOpen("x",true).endsWith(" open"));keptDetails.x=false;assert(!keepOpen("x",true).endsWith(" open"))`);
eachGame("0.37 F16: Meldungen warten, bis die Szene vorbei ist",`
 $("nightCinema").hidden=false;noticesPending.length=0;currentNotice=null;toast("Der Kessel ist fertig.");assert.equal(currentNotice,null);assert.equal(noticesPending.length,1);$("nightCinema").hidden=true;flushNotices();assert.equal(currentNotice.text,"Der Kessel ist fertig.");
`);
eachGame("0.37 Hilfe im Wald kommt in Stufen, Rätselhinweise enden mit der Lösung",`
 s.onboarding.step=INTRO_COUNT;shop.day=4;shop.story.active={id:"lantern",stage:"gather",ritual:0,found:{},investigated:[],expedition:Expedition.normalize("lantern",{})};world.enterCourtyard();world.enterForest();
 const goal=forestGoal(shop);assert.equal(goal,"forestMistWest");assert.equal(forestTrace(shop,"clearing").id,"forestToMist");assert.equal(forestTrace(shop,"mist").id,goal);
 assert(!forestGuideHTML().includes("go:"));processForestHelp(goal);assert(!forestGuideHTML().includes("Nachtstein"));processForestHelp(goal);assert(forestGuideHTML().includes("Nachtstein"));assert(!forestGuideHTML().includes("go:"));processForestHelp(goal);assert(forestGuideHTML().includes("go:"+goal));
 for(const q of Object.values(Expedition.chapters))assert.equal(q.hints.length,3);
`);
// ----- 0.37.0: Menschen, Anliegen, Tageslaune -----
const folkSetup=`s.onboarding.step=INTRO_COUNT;shop.day=9;shop.rep=20;shop.milestones=MILESTONES.map(m=>m.id);s.materials.fill(20);s.potions[0]=5;s.potions[1]=5;s.known=[0,1];shop.queue=[];world.npc.clear();shop.dayElapsed=60000;
 const bring=()=>{const q=shop.queue.at(-1),p={uid:q.uid,x:world.player.x+20,y:world.player.y,moving:false,goal:{x:world.player.x+20,y:world.player.y},path:[]};world.npc.set(q.uid,p);return q};`;
eachGame("0.37 Anliegen: Spieler wählt; genau, halb und falsch werden verschieden beantwortet",folkSetup+`
 for(const [id,expected] of [[1,"perfect"],[0,"fitting"]]){assert(!canServe({wish:"gedanken",item:1,qty:1}));shop.queue=[{uid:"w"+id,name:"Iris",wish:"gedanken",item:1,qty:1,patience:9e5}];const q=bring(),g=s.gold,b=bag(id);assert(!serve(q.uid));assert(!serve(q.uid,true));assert.equal(Folk.give(q.uid,id),expected);assert(s.gold>g);assert.equal(bag(id),b-1);assert(!Folk.give(q.uid,id));assert.equal(shop.queue.length,0)}
 assert.equal(Folk.judge(["wärmt","klärt"],0),"wrong");assert.equal(Folk.judge(["wärmt","klärt"],6),"perfect");
 assert.equal(customerPenalty({wish:"gedanken"}),0);assert.equal(pendingDemand.call(null)[1],0);
`);
eachGame("0.37 Wirkung verrät keine eigene Mischung",folkSetup+`
 const own=BASE.find(r=>r.id===5);s.known.push(5);(shop.ownMixes||=[]).push(5);assert(!template(5));assert(!TRAITS.some(t=>effectText(5).includes(t)));assert(effectText(1).includes("beruhigt"));
`);
eachGame("0.37 Dorian, Yara und Tarek: Geschichte bis zum Ende, je eine Rolle, eine Wahl, ein Andenken",folkSetup+`
 const before=s.campaign.scrolls.length;s.campaign.seeds=[0,1,2,3];
 for(const k of Object.keys(PEOPLE)){let guard=0;const w=Folk.person(k);while(w.step<PEOPLE[k].beats.length&&guard++<20){const b=PEOPLE[k].beats[w.step];shop.day=Math.max(shop.day,w.next);
   if(b.wish){w.result=guard<5?"wrong":"perfect";const step=w.step;Folk.after({folk:k,name:PEOPLE[k].name});if(guard<5)assert.equal(w.step,step)}else Folk.after({folk:k,name:PEOPLE[k].name});
   if(b.options){assert(Talk.dialogue());assert(Folk.act("folk-"+k+"-0"))}shop.day++}
  assert.equal(w.step,PEOPLE[k].beats.length)}
 assert.equal(s.campaign.scrolls.length,before+5);for(const k of ["bell","bread","harbour","name","notice"])assert(Folk.has(k));
 assert(Object.values(PEOPLE).every(p=>p.beats.some(b=>b.gift)));
 const f=Folk.normalize(JSON.parse(JSON.stringify(shop.folk)));assert.deepEqual(JSON.parse(JSON.stringify(f)),JSON.parse(JSON.stringify(shop.folk)));
`);
eachGame("0.37 Stammkunde kommt höchstens einmal am Tag und nie doppelt",folkSetup+`
 assert(Folk.spawn());const q=shop.queue[0];assert(q.folk);assert(!Folk.spawn());shop.queue=[];const again=Folk.spawn();if(again)assert(!shop.queue[0].folk);
`);
eachGame("0.37 Begebenheiten: einmalig, mit Folge Tage später",folkSetup+`
 shop.dayElapsed=120000;shop.queue=[];world.inCourtyard=false;Talk.close();assert(Folk.tick());assert(Talk.current.actions[0].startsWith("event-cat"));assert(Folk.act("event-cat-0"));Talk.close();assert(!Folk.act("event-cat-0"));assert(!Folk.tick());
 shop.day+=2;assert(Folk.tick());assert(Folk.has("cat"));Talk.close();
`);
eachGame("0.37 Tageslaune: Regen und Gerücht heben passende Preise, sonst nichts",folkSetup+`
 shop.day=13;assert.equal(Folk.mood().kind,"rain");const wet=customerValue(ITEMS[1]);shop.day=14;assert.equal(Folk.mood(),null);assert(wet>customerValue(ITEMS[1]));shop.day=15;assert.equal(Folk.mood().kind,"rumour");
`);
eachGame("0.37 Dorfbewohner wiederholen sich nicht sofort und reagieren auf den Wald",folkSetup+`
 for(const n of ["Mira","Lior","Nahla","Bran"]){const a=villageTalk(n),b=villageTalk(n);assert.notEqual(a,b,n)}
 const plain=villageLines("Mira").length;shop.story.done=["lantern"];assert(villageLines("Mira").length>plain);
`);
test("0.37 alter Spielstand ohne neue Felder lädt vollständig",()=>{
 const local={};createGame({local}).run(`s.onboarding.step=INTRO_COUNT;shop.day=7;shop.rep=33;shop.milestones=MILESTONES.map(m=>m.id);s.gold=777;delete shop.folk;save()`);
 createGame({local}).run(`assert.equal(shop.rep,33);assert.equal(s.gold,777);assert.equal(shop.folk.keep.length,0);assert.equal(Folk.normalize({who:{x:1},keep:["evil"],event:5}).keep.length,0)`);
});
eachGame("0.37 Skilltree: jeder Knoten einmal, Linien passen zu den echten Bedingungen, Auswahl und Kauf",`
 s.onboarding.step=INTRO_COUNT;shop.milestones=MILESTONES.map(m=>m.id);const all=[...upgrades,...STORE_UP];
 for(const u of all){assert(Skilltree.PLACE[u.id],u.id);for(const p of u.requires||(u.req?[u.req]:[])){assert(Skilltree.PLACE[p],p);assert(Skilltree.PLACE[p][1]<Skilltree.PLACE[u.id][1],u.id+" wächst über "+p)}}
 assert.equal(Object.keys(Skilltree.PLACE).length,all.length+1);
 const spots=Object.values(Skilltree.PLACE).map(p=>p[0]+"/"+p[1]);assert.equal(new Set(spots).size,spots.length);
 Object.assign(world.player,STATIONS.find(z=>z.id==="research"));s.gold=5000;s.rp=500;shop.rep=3;openDrawer("research");
 assert(storyPause());processAction("skill:lens");assert($("drawerBody").innerHTML.includes('data-research-id="lens"'));processAction("buy:lens");assert.equal(level("lens"),1);
 processAction("skill:gibtesnicht");assert($("drawerBody").innerHTML.includes('data-research-id="lens"'));
 processAction("skill:academy");const g=s.gold;processAction("shopbuy:academy");assert.equal(s.gold,g);assert.equal(sl("academy"),0);closeDrawer();assert(!storyPause());
`);
test("0.37 Englisch: kein Text bleibt halb deutsch",()=>{const {missing}=require('./lang-audit.cjs');const known=["Klingt grauenhaft. Du stirbst hier vor Langeweile, und ich muss zusehen.","Wenn wir sterben, sage ich, es war deine Idee."];assert.deepEqual([...missing.keys()].filter(k=>!known.includes(k)),[])});
eachGame("0.37 Tagesziel nach Wetter und Gerücht: zählt nur Passendes, bleibt erreichbar",`
 s.onboarding.step=INTRO_COUNT;shop.day=13;s.campaign.scrolls.push(1);chooseDayGoal(13,20);assert.equal(shop.dayGoal.kind,"mood");const m=Folk.mood();let g=goalInfo();assert(g.label.includes("Beruhigendes"));assert.equal(g.progress,0);
 shop.dayProductSales[1]=g.target;assert(m.fits(ITEMS[1]));assert(goalInfo().met);const no=ITEMS.find(r=>!m.fits(r));shop.dayProductSales[1]=0;shop.dayProductSales[no.id]=9;assert(!goalInfo().met);
 shop.day=14;chooseDayGoal(14,20);assert.notEqual(shop.dayGoal.kind,"mood");
`);
// 0.38: Missionstag "Ilvi und die Frostglocke"
const ilvi=`{s.onboarding.step=INTRO_COUNT;shop.day=20;shop.story.done=["lantern"];const Mis=Mission,m=()=>shop.mission;
 const toGrove=c=>{assert(Mis.start(shop,c));assert(Mis.read(shop));for(const k of Mis.MELODY)Mis.ring(shop,k);assert(m().open)};
 const toKettle=(how,c=0)=>{toGrove(c);assert.equal(Mis.touch(shop,m().silent),"found");assert(Mis.take(shop,how))};
 const cook=()=>{Mis.pick(shop,"ember");Mis.tone(shop,m().flower==="whole"?"Ruhe":"Impuls");assert.equal(Mis.brew(shop),"ok")};
`;
for(const how of ["whole","blossom"])for(const choice of [0,1])eachGame(`0.38 Ilvi: Weg ${how}/${choice} bis zum Besuch Tage später`,ilvi+`
 const stock=JSON.stringify([shop.inventory,shop.gold]);toKettle("${how}",${choice});cook();assert.equal(JSON.stringify([shop.inventory,shop.gold]),stock,"Mission kostet keinen Vorrat");
 assert(Mis.finish(shop));assert(Mis.heal(shop));assert.equal(Mis.heal(shop),null,"Belohnung nur einmal");assert(Mis.done(shop)&&!Mis.active(shop));assert(!Mis.start(shop,0),"nur einmal");
 assert(!Mis.visiting(shop));shop.day+=2;assert(Mis.visiting(shop)&&Mis.visited(shop));assert(!Mis.visiting(shop));shop.day+=4;assert.equal(Mis.visiting(shop),"${how}"==="blossom");
}`);
eachGame("0.38 Ilvi: Fehler kosten nie den Fortschritt und führen nie in eine Sackgasse",ilvi+`
 Mis.start(shop,0);assert.equal(Mis.ring(shop,"tief"),"wrong");assert.equal(Mis.ring(shop,"hoch"),"next");assert.equal(Mis.ring(shop,"mittel"),"wrong");assert.equal(Mis.ring(shop,"x"),null);
 for(const k of Mis.MELODY)Mis.ring(shop,k);assert(m().open);for(let i=0;i<Mis.BELLS.length;i++)if(i!==m().silent){assert.equal(Mis.touch(shop,i),"broken");assert.equal(Mis.touch(shop,i),null)}
 assert.equal(Mis.touch(shop,m().silent),"found");assert(!Mis.take(shop,"x"));assert(Mis.take(shop,"whole"));assert.equal(Mis.brew(shop),null);
 for(const k of ["moss","salt"])for(const t of ["Ruhe","Fluss","Impuls"]){Mis.pick(shop,k);Mis.tone(shop,t);assert.equal(Mis.brew(shop),"mix")}
 Mis.pick(shop,"ember");for(const t of ["Fluss","Impuls"]){Mis.tone(shop,t);assert.equal(Mis.brew(shop),"mode")}Mis.tone(shop,"Ruhe");assert.equal(Mis.brew(shop),"ok");
}`);
eachGame("0.38 Ilvi: die stille Blume wechselt, ist immer erreichbar und wird nie verraten",ilvi+`
 const seen=new Set();for(let d=1;d<=16;d++){shop.day=d;shop.mission=Mis.fresh();toGrove(0);seen.add(m().silent);assert.equal(Mis.trace(shop,"frost"),null)}assert(seen.size>=4);
 for(const [x,y] of Mis.BELLS){assert(frostPoint({x,y:y+20}).x===x);assert(Number.isFinite(y))}
}`);
eachGame("0.38 Ilvi: Umrühren trifft nur auf dem Ton, Danebenliegen kostet nichts",ilvi+`
 toKettle("blossom");assert.equal(Mis.stir(shop,.86),null);cook();assert.equal(Mis.stir(shop,.14),"miss");assert.equal(m().stir,0);for(const k of Mis.MELODY)assert.equal(Mis.stir(shop,Mis.TARGET[k]),k);assert.equal(m().stir,3);assert.equal(Mis.stir(shop,.5),null);
 for(const k of Mis.MELODY){let hit=0;for(let t=0;t<2900;t+=20)if(Math.abs(Mis.spoon(t)-Mis.TARGET[k])<=.15)hit+=20;assert(hit>=350,k+" muss mit der Hand zu schaffen sein: "+hit)}
}`);
eachGame("0.38 Ilvi: jede Stufe übersteht Speichern, kaputte Angaben werden geheilt",ilvi+`
 const again=()=>{const a=JSON.stringify(m()),b=Mis.normalize(JSON.parse(a));delete b.hint;const c=JSON.parse(a);delete c.hint;assert.equal(JSON.stringify(b),JSON.stringify({...c}));};
 toGrove(1);again();Mis.touch(shop,(m().silent+1)%8);again();Mis.take(shop,"whole");again();cook();again();Mis.finish(shop);again();Mis.heal(shop);again();
 for(const x of [null,1,"x",[],{stage:"quatsch"}])assert.equal(Mis.normalize(x).stage,"");
 for(const stage of ["home","brewing","ready","done"]){const r=Mis.normalize({stage});assert.equal(r.stage,"forest");assert(r.open)}
 const n=Mis.normalize({stage:"forest",silent:2,broken:[2,3,3,99,"x"],tune:["tief"],help:9,stir:-4});assert.equal(JSON.stringify([n.broken,n.tune,n.help,n.stir]),"[[3],[],3,0]");
 shop.mission=Mis.normalize({stage:"brewing",flower:"whole"});shop.devices.brew=null;Mis.repair(shop);assert.equal(m().stage,"home","verlorener Kessel: noch einmal brauen");
 shop.devices.brew={kind:"quest",questId:"ilvi",end:1};Mis.repair(shop);assert.equal(shop.devices.brew,null);
}`);
eachGame("0.38 Ilvi: Zeit steht, keine andere Geschichte beginnt, der Tag endet nicht; danach geht alles weiter",ilvi+`
 shop.open=true;shop.evening=false;Mis.start(shop,0);assert(storyPause());const day=shop.day,left=shop.dayElapsed;lastWall=Date.now();for(let i=0;i<5;i++){advance(1000);tick()}assert.equal(shop.dayElapsed,left);
 assert.equal(Story.next(shop)||null,null);assert.equal(Night.offer(shop)||null,null);endDay();assert.equal(shop.day,day);assert(!shop.evening);
 assert(Expedition.allowed(shop,"frost")===false);for(const k of Mis.MELODY)Mis.ring(shop,k);assert(Expedition.allowed(shop,"frost"));assert(!Expedition.allowed(shop,"mirror"));
 Mis.take(shop,"blossom");cook();Mis.finish(shop);Mis.heal(shop);assert(Expedition.allowed(shop,"frost"),"Glockenhain bleibt");assert(!storyPause());
}`);
eachGame("0.38 Glockenhain: Wege hin und zurück aus jedem Waldort",ilvi+`
 for(const from of Object.keys(FOREST_AREAS))for(const to of Object.keys(FOREST_AREAS)){let a=from,n=0;while(a!==to&&n++<9){const id=forestRoutePortal(a,to);assert(FOREST_AREAS[a].some(z=>z.id===id),from+">"+to+" "+a+" "+id);a=FOREST_PORTALS[id].to}assert.equal(a,to)}
}`);
// 0.40: Testbericht
eachGame("0.40 Nacht: im ersten Kapitel führt der Hofweg im Kreis, auch über die Ortsliste; danach ist er frei",`
 s.onboarding.step=INTRO_COUNT;shop.day=30;shop.story.done=["lantern","roots","heart"];assert(Night.accept(shop,"loop",true));world.enterCourtyard();world.enterForest();
 world.pendingAfterGarden="brew";world.finishExteriorStation("forestExit");assert(world.inForest);assert.equal(world.forestArea,"clearing");assert.equal(world.pendingAfterGarden,null);
 for(const o of Night.chapters[0].decide.options)assert.equal(Object.keys(o.cost).length,0);
 shop.night.done=["loop"];shop.night.choices={loop:"honest"};shop.night.active={id:"voice",found:[],order:[],solved:false,attempts:0,correct:0};world.finishExteriorStation("forestExit");assert(!world.inForest);
`);
eachGame("0.40 Mira steht nicht zugleich im Hof und in der Nacht",`
 s.onboarding.step=INTRO_COUNT;shop.day=30;assert(currentVisitor()?.name.startsWith("Mira"));refreshVisitor();assert(world.visitorAvailable);
 Night.accept(shop,"loop",true);refreshVisitor();assert(!world.visitorAvailable);shop.night.active=null;refreshVisitor();assert(world.visitorAvailable);
`);
test("0.38 alter Spielstand ohne Mission lädt und bietet sie erst nach Dorians Geschichte an",()=>{
 const g=createGame();g.run(`delete shop.mission;save()`);const h=createGame({local:g.local});h.run(`assert.equal(Mission.stage(shop),"");assert(!MissionUI.waiting());s.onboarding.step=INTRO_COUNT;shop.story.done=["lantern"];shop.evening=false;assert(!MissionUI.waiting());Folk.person("dorian").step=6;assert(MissionUI.waiting());shop.evening=true;assert(!MissionUI.waiting())`)});
test("0.38 Gespräch über Ilvi: jede Zeile der Mission hat eine englische Fassung",()=>{const {missing}=require('./lang-audit.cjs');assert.equal([...missing].filter(([,f])=>/^mission/.test(f)).length,0)});

// ---------- 0.41 ----------
eachGame("0.41 Spurensuche: beide Fälle bis zum Ende, Zeilen trocknen nur paarweise, jede Wahl wirkt",`
 s.onboarding.step=INTRO_COUNT;
 Case.IDS.forEach(id=>{for(const choice of [0,1]){shop.cases=Case.fresh();shop.folk=Folk.fresh();assert(Case.start(shop,id));assert(!Case.ready(shop));
  const q=CASES[id];for(let r=0;r<9;r++)for(const c in q.clues)Case.find(shop,c);
  assert.equal(shop.cases.clues.length,Object.keys(q.clues).length);
  q.rows.forEach(([r])=>{for(const col of q.cols)Case.set(shop,r,col.id,q.answer[r][col.id]);assert.notEqual(shop.cases.locked.length,1,"nie einzeln")});
  assert(Case.ready(shop));const c=({glaeser:["tell","keep"],kerze:["light","walk"],dinge:["yard","square"]})[id][choice];assert.equal(Case.finish(shop,"quatsch"),null);assert(Case.finish(shop,c));assert.equal(shop.cases.done[id],c);assert.equal(shop.cases.open,"");assert.equal(Case.visiting(shop),null);shop.day+=3;assert.equal(Case.visiting(shop),id);Case.visited(shop);assert.equal(Case.visiting(shop),null)}});
`);
eachGame("0.41 Spurensuche: Hilfe in drei Stufen, nennt nie Name und Ergebnis zusammen",`
 for(const id of Case.IDS){shop.cases=Case.fresh();Case.start(shop,id);const q=CASES[id],texts=[Case.hint(shop),Case.hint(shop),Case.hint(shop),Case.hint(shop)];assert(texts[2]);
  for(const t of texts)for(const [r,name] of q.rows)for(const col of q.cols){const label=col.options.find(o=>o[0]===q.answer[r][col.id])[1];assert(!(t.includes(name)&&t.includes(label)),t)}}
`);
eachGame("0.41 Spielstand: Fälle, Lichterabend und Wege überstehen Speichern; Unsinn und alte Stände werden geheilt",`
 assert.deepEqual(JSON.parse(JSON.stringify(Case.normalize(undefined))),JSON.parse(JSON.stringify(Case.fresh())));
 for(const bad of [null,5,"x",[],{open:"nix",clues:"a",rows:4,done:{x:1}}]){const c=Case.normalize(bad);assert.equal(c.open,"");assert.deepEqual(JSON.parse(JSON.stringify(c.done)),{});assert.equal(Lights.normalize(bad).run,null)}
 Case.start(shop,"glaeser");Case.find(shop,"diele");const c=JSON.parse(JSON.stringify(shop.cases));assert.deepEqual(JSON.parse(JSON.stringify(Case.normalize(c))),c);
`);
test("0.41 alter Spielstand ohne die neuen Felder lädt, Fortschritt bleibt",()=>{
 const g=createGame();g.run(`s.onboarding.step=INTRO_COUNT;s.gold=777;shop.day=12;for(const k of ["cases","lights","ways"])delete shop[k];save()`);const h=createGame({local:g.local});h.run(`assert.equal(s.gold,777);assert.equal(shop.day,12);assert.equal(shop.cases.open,"");assert.equal(shop.lights.last,0);assert(shop.ways)`)});
eachGame("0.41 Wegweiser: immer ein Ziel nach der Einführung, Hinweise bei gesperrten Orten, keine Lösungen",`
 s.onboarding.step=0;assert.equal(Compass.steps().length,0);s.onboarding.step=INTRO_COUNT;
 for(const day of [1,2,5,9,14,20])for(const evening of [false,true]){shop.day=day;shop.evening=evening;const l=Compass.steps();assert(l.length>=1,day+" "+evening);for(const x of l){assert(x.title&&x.detail&&x.action&&x.button);assert(!/undefined|NaN|\\[object/.test(JSON.stringify(x)))}assert(Compass.goalsHTML().includes("goal-main"))}
 shop.evening=false;shop.day=1;assert(Compass.why("forest").includes("Tag 1/"));assert.equal(Compass.why("brew"),"");
 shop.rep=0;s.gold=0;const list=Compass.needs("greenhouse");assert(list.length===2&&list.every(x=>!x.ok));shop.rep=1;s.gold=150;assert(Compass.needs("greenhouse").every(x=>x.ok));
 shop.day=14;Case.start(shop,"kerze");assert(!/Noor.*Mitternacht/.test(JSON.stringify(Compass.steps())));
`);
eachGame("0.41 Lichterabend: Tag 10 und alle sechs Tage, freiwillig, kostet nie Ruf, gibt am nächsten Tag eine Wirkung",`
 s.onboarding.step=INTRO_COUNT;shop.mission=null;assert(!Lights.isDay(9)&&Lights.isDay(10)&&!Lights.isDay(12)&&Lights.isDay(16));
 shop.day=10;shop.evening=false;assert(!Lights.open());shop.evening=true;assert(Lights.open());assert(Lights.begin());drawer="lights";
 const rep=shop.rep,gold=s.gold;let i=0;while(Lights.guest()&&i++<9){if(i%2)Lights.pass();else{changeBag(1,1);const before=bag(1);assert(Lights.give(1));assert.equal(bag(1),before-1)}}
 assert(!Lights.guest());assert(shop.rep>=rep&&s.gold>gold);assert(!Lights.hang("quatsch"));assert(Lights.hang("wärmt")||Lights.hang("beruhigt"));assert(!Lights.open());
 assert(Lights.trait(11));assert.equal(Lights.trait(12),"");assert.equal(Lights.nextDay(),16);
 shop.lights=Lights.fresh();shop.day=11;assert.equal(Lights.nextDay(),16);
`);
eachGame("0.41 Noor und Celia kommen erst später, Noors letzte Frage erst nach der Kerze",`
 s.onboarding.step=INTRO_COUNT;shop.day=8;assert(!Folk.due().includes("noor")&&!Folk.due().includes("celia"));shop.day=9;assert(Folk.due().includes("noor"));shop.day=13;assert(Folk.due().includes("celia"));
 const w=Folk.person("noor");w.step=4;w.next=0;shop.day=30;assert(!Folk.due().includes("noor"));shop.cases.done.kerze="light";assert(Folk.due().includes("noor"));
 assert(!People.html().includes("undefined"));for(const k of Object.keys(PEOPLE))for(let i=0;i<=6;i++){Folk.person(k).step=i;assert(People.hint(k));assert(!People.html().includes("undefined"))}
`);
eachGame("0.41 Andenken wirken: viertes Glas einmal am Tag, Tafel und Anschläge bei Dorfaufträgen, Rufer am Morgen",`
 s.onboarding.step=INTRO_COUNT;assert.equal(fourthGlass(),1);Folk.keep("fourth");assert.equal(fourthGlass(),.5);assert.equal(fourthGlass(),1);shop.day++;assert.equal(fourthGlass(),.5);
 const o={gold:100,rep:2,rp:1};assert.equal(villagePay(o).gold,100);Folk.keep("plaque");Folk.keep("notice");assert.equal(villagePay(o).gold,115);assert.equal(villagePay(o).rep,3);
`);
eachGame("0.41 Wege: neue Wege zu Fuß, bekannte dürfen kurz sein, Wald und Mission bleiben Fußweg",`
 s.onboarding.step=INTRO_COUNT;shop.day=1;const w=Ways.normalize(null);assert(w);assert.deepEqual(JSON.parse(JSON.stringify(Ways.normalize(JSON.parse(JSON.stringify(w))))),JSON.parse(JSON.stringify(w)));
`);

// Prüfungen der Spielteile: tests/teile/*.cjs exportieren ({test,eachGame,createGame,assert})=>…
const partTests=path.join(__dirname,'teile');
if(fs.existsSync(partTests))for(const f of fs.readdirSync(partTests).filter(f=>f.endsWith('.cjs')).sort())require(path.join(partTests,f))({test,eachGame,createGame,assert});

console.log(`\n${results.filter(x=>x[1]).length}/${results.length} QA scenarios passed.`);
if(results.some(x=>!x[1]))process.exitCode=1;
