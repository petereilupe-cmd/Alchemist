"use strict";
// Andockstellen: Neue Spielteile in dist/teile/ hängen sich hier ein, ohne Kerndateien zu ändern.
// Extend.save("name",fresh,normalize)      -> shop.name, wird gespeichert und beim Laden geprüft
// Extend.drawer("id","Titel",()=>html)     -> openDrawer("id")
// Extend.action("typ",(id,ganz)=>…)        -> Klick auf data-ui="typ:id"
// Extend.talk("vorsilbe-",rest=>…)         -> Klick auf data-talk="vorsilbe-rest"
// Extend.draw("shopFloor|yard|village|forest",(c,t,bereich)=>…) -> Zeichnen auf der Karte
// Extend.people("shop|village",dt=>[…])    -> Figuren {name,x,y,dir,moving}
// Extend.spots(()=>[{id,x,y,w,h,label,run}]) -> Antippbares in der Welt (wie MissionUI.spots)
// Extend.goal(()=>null|{icon,title,detail,action,button,first}) -> Ziel im Wegweiser
// Extend.card(()=>html)                    -> Karte im Fenster „Aufträge“
// Extend.person(()=>html)                  -> Karten auf der Seite „Begegnungen“
// Extend.on("dayStart|dayEnd|tick|served|brewed",daten=>…)
// Extend.test("Beschriftung",()=>…)        -> Knopf im Testmodus
const Extend=(()=>{
 const saves={},drawers={},actions={},talks=[],draws={},people={},spots=[],goals=[],cards=[],persons=[],events={},tests=[];
 const safe=(fn,fallback,...a)=>{try{return fn(...a)}catch(e){console.error(e);return fallback}};
 const html=list=>list.map(f=>safe(f,"")||"").join("");
 return {
  saves,drawers,actions,tests,
  save:(k,fresh,normalize)=>{saves[k]={fresh,normalize}},
  fresh:()=>Object.fromEntries(Object.entries(saves).map(([k,v])=>[k,v.fresh()])),
  normalize:(shop,raw)=>{for(const k in saves)shop[k]=saves[k].normalize(raw?.[k])},
  drawer:(id,title,fn)=>{drawers[id]={title,fn}},titles:()=>Object.fromEntries(Object.entries(drawers).map(([k,v])=>[k,v.title])),funcs:()=>Object.fromEntries(Object.entries(drawers).map(([k,v])=>[k,v.fn])),
  action:(k,fn)=>{actions[k]=fn},act:(type,id,full)=>{if(!Object.hasOwn(actions,type))return false;actions[type](id,full);return true},
  talk:(prefix,fn)=>talks.push([prefix,fn]),talkAct:id=>{const t=talks.find(x=>id?.startsWith(x[0]));if(!t)return false;t[1](id.slice(t[0].length));return true},
  draw:(where,fn)=>(draws[where]??=[]).push(fn),paint:(where,c,t,area)=>{for(const f of draws[where]||[]){c.save();safe(f,0,c,t,area);c.restore()}},
  people:(where,fn)=>(people[where]??=[]).push(fn),actors:(where,dt)=>(people[where]||[]).flatMap(f=>safe(f,[],dt)||[]),
  spots:fn=>spots.push(fn),allSpots:()=>spots.flatMap(f=>safe(f,[])||[]),
  goal:fn=>goals.push(fn),allGoals:()=>goals.map(f=>safe(f,null)).filter(Boolean),
  card:fn=>cards.push(fn),cardHTML:()=>html(cards),
  person:fn=>persons.push(fn),personHTML:()=>html(persons),
  on:(name,fn)=>(events[name]??=[]).push(fn),emit:(name,data)=>{for(const f of events[name]||[])safe(f,0,data)},
  test:(label,fn)=>{tests.push([label,fn])},testHTML:()=>tests.map(([l],i)=>uiButton("exttest:"+i,l,false,"block secondary")).join("")
 };
})();
