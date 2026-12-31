// Setzt die Symbole aus icons.js in alle Texte ein und blendet Ortswechsel über.
(function(){
if(typeof document==='undefined'||typeof MutationObserver==='undefined'||typeof Icons==='undefined'||window.alchLook)return;
window.alchLook=true;
const st=document.createElement('style');st.textContent=Icons.css();document.head.appendChild(st);Icons.installCanvas();
function swap(node){const t=node.nodeValue;if(!Icons.has(t))return;const p=node.parentNode;if(!p||/^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE)$/.test(p.nodeName)||p.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
 const f=document.createDocumentFragment();let i=0;
 for(const m of t.matchAll(Icons.split)){if(m.index>i)f.append(t.slice(i,m.index));const e=document.createElement('i');e.className='ico ico-'+Icons.name(m[1]);e.setAttribute('aria-hidden','true');f.append(e);i=m.index+m[0].length}
 if(i<t.length)f.append(t.slice(i));p.replaceChild(f,node)}
function walk(n){if(n.nodeType===3)return swap(n);if(n.nodeType!==1)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);a.forEach(swap)}
// Überblendung beim Wechsel zwischen Laden, Hof und anderen Orten.
if(document.getElementById('gameTitle')){
const fade=document.createElement('div');fade.id='sceneFade';document.body.appendChild(fade);let last=null;
setInterval(()=>{const v=document.getElementById('viewport'),n=(v?.dataset.scene||'')+'|'+(v?.dataset.forestArea||'');
 if(last!==null&&n!==last){fade.classList.add('on');void fade.offsetWidth;setTimeout(()=>fade.classList.remove('on'),60)}last=n},100);
}
walk(document.body);
new MutationObserver(m=>{for(const r of m){if(r.type==='characterData')swap(r.target);else r.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
