"use strict";
/* Furniture patches were painted over the original shop layout. The coordinates
 * are world pixels, never collision geometry. Rendering is read-only. */
const Workshop=(()=>{
 const art="assets/shop-upgraded-v22.webp",original="assets/shop-stock-v21.webp";
 const patches=[
  {id:"batch",kind:"laden",rect:[581,17,377,285],desc:"Vergoldeter Kessel mit Kristallrohren"},
  {id:"refinery",kind:"laden",rect:[51,298,222,316],desc:"Violette Glasdestille und Kupferleitungen"},
  {id:"bottler",kind:"laden",rect:[1243,29,258,295],desc:"Mechanische Abfüllanlage aus Messing"},
  {id:"lens",kind:"labor",rect:[1278,314,225,279],desc:"Himmelskugel und leuchtender Kodex"},
  {id:"showcase",kind:"laden",rect:[636,527,255,73],desc:"Vergoldetes Gildenwappen an der Theke"}
 ];
 // Optional cosmetic gold sinks: no effect on sales, research or core upgrades.
 const stages=[
  {level:1,name:"Vergoldetes Gildenwappen",gold:1800,rep:60,req:"apparatus",desc:"Das Wappen deiner Gilde erscheint vorne an der Theke."},
  {level:2,name:"Smaragd-Insignien",gold:5500,rep:120,req:"crystal",desc:"Zwei geschliffene grüne Edelsteine schmücken die Thekenbanner."},
  {level:3,name:"Meisterinsignien",gold:12000,rep:175,req:"sanctuary",desc:"Zwei weitere himmelblaue Edelsteine und vergoldete Siegel vollenden die Theke."}
 ];
 const owned=(shop,labor,p)=>Math.max(0,Number((p.kind==="labor"?labor:shop.up)?.[p.id])||0)>0;
 const visiblePatches=(shop,labor={})=>patches.filter(p=>owned(shop,labor,p));
 const showcaseLevel=shop=>Math.max(0,Math.min(stages.length,Math.floor(Number(shop.up?.showcase)||0)));
 const patchFor=id=>patches.find(p=>p.id===id);
 const notes={
  apparatus:"Zusätzliche leuchtende Kristallfassung am Kessel.",
  crystal:"Kristalle an der Kesselfassung leuchten je Ausbaustufe.",
  sanctuary:"Sphärenlabor erhält leuchtende Sternornamente am Kessel.",
  refinebatch:"Die Destille bekommt je Stufe zusätzliche violette Leuchtfassungen.",
  academy:"Der Kodex erhält ein meisterhaftes Gold- und Kristallsiegel.",
  storage:"Lagerhaus und Auslagenkapazität werden sichtbar erweitert.",
  warehouse:"Weitere Kisten im Lagerhaus erscheinen mit dem Ausbau."
 };
 function preview(id){
  const p=patchFor(id);if(!p)return notes[id]?'<p class="workshop-visual-note">'+notes[id]+'</p>':"";
  const [x,y,w,h]=p.rect;
  // CSS crops the exact same art region as the map canvas. No fake product stock.
  return '<div class="workshop-preview"><span role="img" aria-label="'+p.desc+'" class="workshop-thumb" style="--crop-ratio:'+w+'/'+h+';--crop-size:'+(1536/w*100).toFixed(4)+'% '+(1024/h*100).toFixed(4)+'%;--crop-position:'+(x/(1536-w)*100).toFixed(4)+'% '+(y/(1024-h)*100).toFixed(4)+'%"></span><small>'+p.desc+'</small></div>';
 }
 function gem(c,x,y,size,color,shine){
  c.save();let w=size*.65,h=size;
  c.fillStyle="#1a100caa";c.beginPath();c.ellipse(x,y+3,w+5,h+3,0,0,Math.PI*2);c.fill();
  const metal=c.createLinearGradient(x-w,y-h,x+w,y+h);metal.addColorStop(0,"#f7d999");metal.addColorStop(.38,"#b6762c");metal.addColorStop(.67,"#5a3315");metal.addColorStop(1,"#eab963");
  c.fillStyle=metal;c.beginPath();c.ellipse(x,y,w+4,h+4,0,0,Math.PI*2);c.fill();
  c.strokeStyle="#f1ca7e";c.lineWidth=1.6;c.stroke();
  const glass=c.createLinearGradient(x-w,y-h,x+w,y+h);glass.addColorStop(0,shine);glass.addColorStop(.38,color);glass.addColorStop(1,"#183c3d");
  c.fillStyle=glass;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();c.fill();
  c.strokeStyle="#d0e7bb";c.lineWidth=1.2;c.stroke();c.beginPath();c.moveTo(x,y-h+2);c.lineTo(x+2,y);c.lineTo(x,y+h-2);c.strokeStyle=shine;c.stroke();c.restore();
 }
 function draw(c,shop,labor,img){
  if(img?.complete&&img.naturalWidth===1536&&img.naturalHeight===1024){
   c.save();c.imageSmoothingEnabled=true;
   for(const p of visiblePatches(shop,labor)){const [x,y,w,h]=p.rect;c.drawImage(img,x,y,w,h,x,y,w,h)}
   c.restore();
  }
  const up=shop.up||{},tier=id=>Math.max(0,Number(up[id])||0);
  // Add small physical crystal fittings inside the existing machine footprints.
  if(tier("apparatus"))gem(c,911,232,11,"#55b6a5","#cdfde8");
  for(let i=0;i<Math.min(5,tier("crystal"));i++)gem(c,697+i*31,260,6,"#4bbbc8","#d2f9ff");
  for(let i=0;i<Math.min(4,tier("sanctuary"));i++)gem(c,690+i*39,115,5.5,"#bfa36b","#fff2b0");
  if(tier("refinery"))for(let i=0;i<Math.min(4,tier("refinebatch"));i++)gem(c,93+i*38,505,6.5,"#9f68c5","#f8dcff");
  if(tier("academy"))gem(c,1381,476,13,"#50b0b3","#f3f5b5");
  const level=showcaseLevel(shop);
  if(level>=2){gem(c,544,548,11,"#45b77e","#c9f8c3");gem(c,990,548,11,"#45b77e","#c9f8c3")}
  if(level>=3){gem(c,624,520,11,"#479cc3","#ddf7ff");gem(c,904,520,11,"#479cc3","#ddf7ff")}
 }
 return Object.freeze({art,original,patches,stages,patchFor,visiblePatches,showcaseLevel,preview,draw});
})();
