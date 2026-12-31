"use strict";
// Der Skilltree: alle dauerhaften Verbesserungen als gewachsener Baum.
// Preise, Bedingungen und Wirkung stehen weiter in economy.js und recipes.js. Hier steht nur, wo ein Knoten wächst.
const Skilltree=(()=>{
 const BRANCH=[
  {id:"garden",name:"Garten & Rohstoffe",icon:"🌱",x:1,tone:"#8fae5a"},
  {id:"kettle",name:"Kessel & Lager",icon:"⚗",x:4,tone:"#5fb6a2"},
  {id:"refine",name:"Veredelung",icon:"✦",x:6.5,tone:"#a886c9"},
  {id:"trade",name:"Verkauf",icon:"◈",x:8.5,tone:"#d9ab4f"},
  {id:"staff",name:"Helfer",icon:"♟",x:10.5,tone:"#c98662"}
 ];
 // [Spalte, Höhe, Ast, kurzer Name]
 const PLACE={
  satchel:[1,1,"garden","Sammelkorb"],supplier:[0,1,"garden","Liefervertrag"],apprentice:[1,2,"garden","Werkzeug"],golem:[1,3,"garden","Handelskarren"],greenhouse:[2,4,"garden","Silberhaus"],
  crucible:[3,1,"kettle","Ewigglut"],atelier:[3,2,"kettle","Atelier"],automaton:[3,4,"kettle","Automat"],master:[3,5,"kettle","Meisterlabor"],
  batch:[4,1,"kettle","Doppelkessel"],storage:[4,2,"kettle","Warenlager"],apparatus:[4,3,"kettle","Apparatur"],crystal:[4,5,"kettle","Kristallherd"],sanctuary:[4,6,"kettle","Sphärenlabor"],academy:[4,7,"kettle","Akademie"],
  bottler:[5,2,"kettle","Abfüllung"],warehouse:[5,4,"kettle","Gildenlager"],
  refinery:[6,1,"refine","Werkstatt"],refinebatch:[6,4,"refine","Kaskade"],ambassador:[7,3,"refine","Konzession"],merchant:[7,5,"refine","Kontor"],
  lens:[8,1,"trade","Linse"],trade:[8,2,"trade","Gildenhandel"],window:[9,1,"trade","Schaufenster"],showcase:[9,4,"trade","Goldtheke"],
  restocker:[10,1,"staff","Regalhilfe"],clerk:[11,2,"staff","Ladenhelfer"],masterstaff:[11,6,"staff","Gildenmeister"]
 };
 const COLS=12,ROWS=8,CX=86,CY=78;
 const px=x=>x*CX+CX/2,py=r=>(ROWS-1-r)*CY+46;
 let chosen=null,left=null,top=null;
 const entries=()=>{const g=researchEntries();return [...g.ready,...g.next,...g.later,...g.owned]};
 function showcaseEntry(){
  const l=Workshop.showcaseLevel(shop),st=showcaseStage(),max=Workshop.stages.length,ready=!!st&&shop.rep>=st.rep&&!!sl(st.req)&&shop.evening&&s.gold>=st.gold;
  return {u:{id:"showcase",name:"Gildenausstattung",icon:"❖",rep:st?.rep||0,max},l,full:!st,ready,eligible:ready,parents:[]};
 }
 const parentsOf=x=>x.u.id==="showcase"?[]:x.kind==="labor"?x.u.requires:x.u.req?[x.u.req]:[];
 const owned=id=>id==="showcase"?Workshop.showcaseLevel(shop)>0:upgrades.some(u=>u.id===id)?level(id)>0:sl(id)>0;
 const pick=list=>list.find(x=>x.u.id===chosen)||null;
 const suggestion=()=>{const g=researchEntries();return (g.ready[0]||g.next[0]||g.owned[0])?.u.id};
 // Äste: Stamm unten, jeder Ast wächst zu seinem Zeichen und von dort zu den Knoten.
 function branchPath(x1,y1,x2,y2){const m=(y1+y2)/2;return x1===x2?"M"+x1+" "+y1+"V"+y2:"M"+x1+" "+y1+"C"+x1+" "+m+" "+x2+" "+m+" "+x2+" "+y2}
 function edges(list){
  const floor=py(0),trunk=px(5.5),ground=ROWS*CY+16;let bark="",glow="",leaves="",cross="";
  const add=(d,on,w,tone)=>{bark+='<path d="'+d+'" class="st-bark" style="stroke-width:'+(w+7)+'"/><path d="'+d+'" class="st-wood'+(on?" on":"")+'" style="stroke-width:'+w+'"/>';if(on)glow+='<path d="'+d+'" class="st-sap" style="stroke:'+tone+'"/>'};
  for(const b of BRANCH){const on=list.some(x=>PLACE[x.u.id]?.[2]===b.id&&x.l>0),bx=px(b.x),d="M"+trunk+" "+ground+"C"+trunk+" "+(floor+20)+" "+(trunk+(bx-trunk)*.35)+" "+(floor+58)+" "+bx+" "+floor;add(d,on,15,b.tone)}
  for(const x of list){const [cx,r,b]=PLACE[x.u.id],br=BRANCH.find(z=>z.id===b),ps=parentsOf(x).filter(p=>PLACE[p]);
   const main=ps.find(p=>PLACE[p][2]===b),from=main?[px(PLACE[main][0]),py(PLACE[main][1])]:[px(br.x),py(0)],on=x.l>0,d=branchPath(from[0],from[1],px(cx),py(r));
   add(d,on,main?7:9,br.tone);
   for(const p of ps)if(p!==main){const q=PLACE[p];cross+='<path class="st-cross'+(owned(p)?" on":"")+'" d="'+branchPath(px(q[0]),py(q[1]),px(cx),py(r))+'"/>'}
   if(on)for(let i=0;i<Math.min(6,2+x.l);i++){const a=i*2.4+cx,lx=px(cx)+Math.cos(a)*(35+i%2*5),ly=py(r)+Math.sin(a)*(31+i%3*3);leaves+='<path class="st-leaf" style="fill:'+(i%2?"#7f9d4e":"#5f8242")+'" transform="translate('+lx.toFixed(1)+" "+ly.toFixed(1)+") rotate("+Math.round(a*57)+')" d="M0-7C5-4 5 3 0 8C-5 3-5-4 0-7Z"/>'}
  }
  const T='<path class="st-trunk" d="M'+(trunk-15)+" "+(ground-12)+"C"+(trunk-13)+" "+(ground+34)+" "+(trunk-26)+" "+(ground+52)+" "+(trunk-74)+" "+(ground+66)+"L"+(trunk-20)+" "+(ground+60)+"L"+(trunk-6)+" "+(ground+74)+"L"+(trunk+12)+" "+(ground+60)+"L"+(trunk+80)+" "+(ground+68)+"C"+(trunk+28)+" "+(ground+50)+" "+(trunk+14)+" "+(ground+34)+" "+(trunk+15)+" "+(ground-12)+'Z"/>';
  return '<svg class="st-lines" viewBox="0 0 '+COLS*CX+" "+(ROWS*CY+92)+'" width="'+COLS*CX+'" height="'+(ROWS*CY+92)+'" aria-hidden="true">'+T+bark+cross+glow+leaves+"</svg>";
 }
 const stateOf=x=>x.full?"owned":x.ready?"ready":x.l>0?"grown":x.eligible?"near":"locked";
 const STATE={owned:"vollständig",ready:"jetzt möglich",grown:"weiter ausbaubar",near:"bald bezahlbar",locked:"noch verschlossen"};
 function nodeHTML(x,sel){
  const [cx,r,b,label]=PLACE[x.u.id],st=stateOf(x),max=x.u.max||1;
  return '<button type="button" class="st-node '+st+(sel?" chosen":"")+'" data-ui="skill:'+x.u.id+'" data-skill="'+x.u.id+'" aria-pressed="'+sel+'" aria-label="'+x.u.name+" · "+STATE[st]+'" style="left:'+px(cx)+"px;top:"+py(r)+"px;--tone:"+BRANCH.find(z=>z.id===b).tone+'"><span class="st-gem"><span class="st-icon">'+x.u.icon+"</span></span>"+(max>1?'<span class="st-pips">'+Array.from({length:max},(_,i)=>"<b"+(i<x.l?' class="on"':"")+"></b>").join("")+"</span>":"")+'<span class="st-name">'+label+"</span></button>";
 }
 function conditions(x){
  if(x.u.id==="showcase"||x.full)return "";
  const u=x.u,need=[],mark=(ok,t)=>need.push('<li class="'+(ok?"ok":"")+'"><span class="st-mark">'+(ok?"✓":"·")+"</span><span>"+t+"</span></li>");
  for(const p of parentsOf(x)){const z=[...upgrades,...STORE_UP].find(z=>z.id===p);mark(owned(p),z.name)}
  if(u.all)mark(x.miss.every(m=>!/Grundrezepte/.test(m)),"Alle 15 ursprünglichen Grundrezepte");
  if(u.rep)mark(shop.rep>=u.rep,"Ruf "+Math.min(shop.rep,u.rep)+"/"+u.rep);
  mark(s.gold>=x.c.gold,"Gold "+n(Math.min(s.gold,x.c.gold))+"/"+n(x.c.gold));
  if(x.c.rp)mark(s.rp>=x.c.rp,"Forschung "+n(Math.min(s.rp,x.c.rp))+"/"+n(x.c.rp));
  if(u.evening)mark(shop.evening,"Nur nach Feierabend");
  return '<ul class="st-needs">'+need.join("")+"</ul>";
 }
 function detailHTML(x){
  if(x.u.id==="showcase")return showcaseHTML()||'<div class="showcase-card"><h3>Gildenausstattung · 0/3</h3><p>Eine freiwillige Verschönerung deiner Theke. Der erste Schritt öffnet sich ab 60 Ruf mit der Meisterapparatur.</p></div>';
  return researchCard(x,true)+conditions(x);
 }
 function html(){
  const list=[...entries(),showcaseEntry()],g=researchEntries();
  if(!chosen||!pick(list))chosen=suggestion();
  const x=pick(list),done=list.reduce((a,z)=>a+z.l,0),all=list.reduce((a,z)=>a+(z.u.max||1),0);
  return '<div class="skilltree"><div class="st-view" tabindex="0" role="group" aria-label="Skilltree"><div class="st-canvas" style="width:'+COLS*CX+"px;height:"+(ROWS*CY+92)+'px">'+edges(list)+
   BRANCH.map(b=>'<div class="st-root" style="left:'+px(b.x)+"px;top:"+py(0)+"px;--tone:"+b.tone+'"><span class="st-icon">'+b.icon+'</span><span class="st-label">'+b.name+"</span></div>").join("")+
   list.map(z=>nodeHTML(z,z===x)).join("")+'</div></div><aside class="st-side"><p class="st-count">'+done+" / "+all+" Stufen gewachsen</p>"+detailHTML(x)+
   (g.ready.length?'<h3>Jetzt möglich</h3><div class="st-ready">'+g.ready.map(z=>uiButton("skill:"+z.u.id,z.u.icon+" "+z.u.name,false,"small secondary")).join("")+"</div>":g.next.length?'<h3>Deine nächsten Ziele</h3><div class="st-ready">'+g.next.map(z=>uiButton("skill:"+z.u.id,z.u.icon+" "+z.u.name,false,"small ghost")).join("")+"</div>":"")+
   (TRAINING_MODE?"":'<div class="research-links">'+uiButton("staff","♟ Personal verwalten",false,"block secondary")+uiButton("daybook","Tagesbuch & Planung",false,"block secondary")+"</div>")+"</aside></div>";
 }
 function choose(id){if(!PLACE[id])return false;chosen=id;renderDrawer(true);return true}
 function center(view,smooth){const p=PLACE[chosen];if(!p)return;const x=px(p[0])-view.clientWidth/2,y=py(p[1])-view.clientHeight/2;if(smooth&&view.scrollTo)view.scrollTo({left:x,top:y,behavior:"smooth"});else{view.scrollLeft=x;view.scrollTop=y}}
 // Nach jedem Neuzeichnen bleibt der Ausschnitt stehen; mit der Maus lässt sich der Baum ziehen.
 function mounted(body){
  const view=body.querySelector?.(".st-view");if(!view?.addEventListener)return;
  if(left===null)center(view);else{view.scrollLeft=left;view.scrollTop=top}
  view.addEventListener("scroll",()=>{left=view.scrollLeft;top=view.scrollTop},{passive:true});
  let drag=null;
  view.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button===0)drag={x:e.clientX+view.scrollLeft,y:e.clientY+view.scrollTop,moved:false}});
  view.addEventListener("pointermove",e=>{if(!drag)return;const l=drag.x-e.clientX,t=drag.y-e.clientY;if(Math.abs(l-view.scrollLeft)+Math.abs(t-view.scrollTop)>5)drag.moved=true;if(drag.moved){view.scrollLeft=l;view.scrollTop=t}});
  for(const k of ["pointerup","pointerleave"])view.addEventListener(k,()=>{if(drag?.moved)view.addEventListener("click",e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true});drag=null;setTimeout(()=>0,0)});
 }
 function opened(){chosen=suggestion();left=top=null}
 return {html,choose,mounted,opened,PLACE,BRANCH,parentsOf};
})();
