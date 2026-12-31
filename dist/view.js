"use strict";
// Freies Sichtfeld: Fenster und Sprechblasen dürfen nicht verdecken, womit man sich gerade beschäftigt.
// Nur Darstellung. Laufwege, Stationen und Spielstände bleiben unberührt.
const View=(()=>{
 const shown=el=>!!el&&el.hidden!==true;
 // Schneidet ein Rechteck aus der freien Fläche. Es bleibt immer die größte sinnvolle Seite übrig.
 function cut(free,r,minW,minH){
  if(!r||r.right<=free.left||r.left>=free.right||r.bottom<=free.top||r.top>=free.bottom)return free;
  const options=[{...free,right:Math.min(free.right,r.left)},{...free,left:Math.max(free.left,r.right)},{...free,bottom:Math.min(free.bottom,r.top)},{...free,top:Math.max(free.top,r.bottom)}].filter(o=>o.right-o.left>=minW&&o.bottom-o.top>=minH);
  return options.sort((a,b)=>(b.right-b.left)*(b.bottom-b.top)-(a.right-a.left)*(a.bottom-a.top))[0]||null;
 }
 // Verschiebt (und verkleinert nur wenn nötig) den Ausschnitt, bis box in free passt.
 function fit(frame,box,free,worldW,worldH,pad=10){
  const fw=free.right-free.left-2*pad,fh=free.bottom-free.top-2*pad,bw=box.right-box.left,bh=box.bottom-box.top;
  const at=(f)=>({left:f.x+box.left*f.scale,right:f.x+box.right*f.scale,top:f.y+box.top*f.scale,bottom:f.y+box.bottom*f.scale});
  const inside=p=>p.left>=free.left+pad-.5&&p.right<=free.right-pad+.5&&p.top>=free.top+pad-.5&&p.bottom<=free.bottom-pad+.5;
  if(inside(at(frame)))return frame;
  const scale=Math.max(frame.scale*.55,Math.min(frame.scale,fw/bw,fh/bh)),k=scale/frame.scale;
  // Beim Verkleinern bleibt die Mitte der Auswahl zunächst an ihrem Platz.
  const mx=(box.left+box.right)/2,my=(box.top+box.bottom)/2;
  let x=frame.x+mx*frame.scale*(1-k),y=frame.y+my*frame.scale*(1-k);
  const p=at({x,y,scale}),slide=(lo,hi,a,b)=>b-a>hi-lo?(lo+hi)/2-(a+b)/2:a<lo?lo-a:b>hi?hi-b:0;
  const range=(size,a,b)=>[Math.min(a,b-size),Math.max(a,b-size)];
  // Leerer Rand soll möglichst hinter dem Fenster liegen, nicht im Bild.
  const cx=range(worldW*scale,free.left,free.right),cy=range(worldH*scale,free.top,free.bottom);
  x=clamp(x,...cx);y=clamp(y,...cy);
  const q=at({x,y,scale});x+=slide(free.left+pad,free.right-pad,q.left,q.right);y+=slide(free.top+pad,free.bottom-pad,q.top,q.bottom);
  return {scale,x,y};
 }
 // Freie Fläche der Spielwelt in Bildschirmpunkten, gemessen am linken oberen Rand der Welt.
 function free(world,w,h,b){
  const view=world.viewport.getBoundingClientRect?.(),panel=$("drawer"),talk=$("talkBubble");
  if(!view)return null;const local=el=>{const r=el.getBoundingClientRect?.();return r&&r.width>0&&r.height>0?{left:r.left-view.left,right:r.right-view.left,top:r.top-view.top,bottom:r.bottom-view.top}:null};
  const open=shown(panel)&&!panel.classList.contains("skill-sheet"),speaks=shown(talk);if(!open&&!speaks)return null;
  const head=b.mobile?Math.min(b.top,(document.querySelector(".top")?.offsetHeight||0)+4):Math.min(b.top,60);
  let f={left:0,right:w,top:open?head:b.top,bottom:open?h:b.bottom},changed=false;
  if(open){const n=cut(f,local(panel),150,110);if(n){changed=changed||n!==f;f=n}}
  if(speaks){const n=cut(f,local(talk),200,130);if(n){changed=changed||n!==f;f=n}}
  return changed?f:null;
 }
 // Was gerade zählt, das Wichtigste zuerst: die Figur, dann Station, Beet oder Rätselstein, dann Kunden mit Schild.
 function focus(world){
  const p=world.player,list=[{left:p.x-46,right:p.x+46,top:p.y-122,bottom:p.y+14}];
  const id=typeof drawer==="undefined"?null:drawer;
  if(id&&!$("drawer").hidden&&!Ways.moving){
   const st=world.currentStations().find(z=>z.id===id);
   if(st&&dist(p,st)<=480)list.push({left:st.lx-70,right:st.lx+70,top:st.ly-34,bottom:st.ly+40});
    if(id==="lights")list.push({left:775,right:985,top:450,bottom:650});
  if(!world.inCourtyard&&(id==="customer"||id==="counter"))for(const a of [...world.npc.values()].filter(a=>id==="customer"?a.uid===selectedUid:dist(a,p)<330).sort((a,b)=>dist(a,p)-dist(b,p)))list.push({left:a.x-100,right:a.x+100,top:a.y-168,bottom:a.y+8});
  }
  return list;
 }
 const join=(a,b)=>({left:Math.min(a.left,b.left),right:Math.max(a.right,b.right),top:Math.min(a.top,b.top),bottom:Math.max(a.bottom,b.bottom)});
 // Nimmt so viel mit ins Bild, wie ohne winzige Figuren hineinpasst.
 function gather(list,free,scale,pad=10){
  const fits=(b,k)=>(b.right-b.left)*scale*k<=free.right-free.left-2*pad&&(b.bottom-b.top)*scale*k<=free.bottom-free.top-2*pad;
  return list.reduce((box,b,i)=>{const all=join(box,b);return fits(all,i<2?.55:.72)?all:box});
 }
 function adjust(world,frame,w,h,b){
  const f=free(world,w,h,b);world.freeRect=f;if(!f)return frame;
  return fit(frame,gather(focus(world),f,frame.scale),f,WORLD_W,WORLD_H);
 }
 // Fenster und Sprechblase melden selbst, wenn sich ihre Größe ändert.
 function observe(world){
  if(typeof ResizeObserver==="undefined")return;let raf=0;
  const again=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;world.easeCamera?.();world.camera()})};
  const ro=new ResizeObserver(again);for(const id of ["drawer","talkBubble"]){const el=$(id);if(el)ro.observe(el)}
 }
 return Object.freeze({cut,fit,free,focus,gather,adjust,observe});
})();
