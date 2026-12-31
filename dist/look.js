// Ersetzt Schriftzeichen-Symbole durch eigene 11x11-Pixel-Icons.
(function(){
if(typeof document==='undefined'||typeof MutationObserver==='undefined')return;
const P={
'◈':['gold','....###....|..##...##..|.#..###..#.|.#.#...#.#.|#..#.#.#..#|#..#.#.#..#|#..#.#.#..#|.#.#...#.#.|.#..###..#.|..##...##..|....###....'],
'✧':['research','...#####...|....#.#....|....#.#....|....#.#....|...#...#...|..#.....#..|..#######..|.#########.|.####.####.|.#########.|..#######..'],
'♛':['rank','...........|.....#.....|#...###...#|##..###..##|###.###.###|###########|###########|.#########.|...........|.#########.|...........'],
'⌂':['home','.....#.....|....###....|...##.##...|..##...##..|.##.....##.|###########|.#.......#.|.#..###..#.|.#..#.#..#.|.#..#.#..#.|.####.####.'],
'▤':['orders','.#########.|##.......##|.#.#####.#.|.#.......#.|.#.#####.#.|.#.......#.|.#.###...#.|.#.......#.|.#.....##..|.#.....##..|.#########.'],
'▧':['bag','....###....|...#...#...|..#######..|.#########.|###########|##...#...##|####...####|###########|###########|.#########.|..#######..'],
'✦':['codex','###########|#.........#|#....#....#|#...###...#|#..#####..#|#...###...#|#....#....#|#.........#|###########|#.........#|###########'],
'❧':['herb','........###|......#####|....#####.#|...####.###|..###.####.|..##.####..|..#.####...|..#####....|..###......|.#.........|#..........'],
'⚗':['flask','...#####...|....#.#....|....#.#....|....#.#....|...#...#...|..#.....#..|..#.....#..|.#########.|.#########.|.#########.|..#######..'],
'♢':['bell','.....#.....|....###....|...#####...|..#######..|..#######..|..#######..|.#########.|###########|...........|....###....|.....#.....'],
'◫':['map','...........|###.....###|#..#####..#|#...#.#...#|#...#.#.#.#|#..##.#..#.#|#...#.#.#.#|#...#.#...#|#..#####..#|###.....###|...........'],
'🔒':['lock','...#####...|..#.....#..|..#.....#..|..#.....#..|.#########.|.#########.|.####.####.|.###...###.|.####.####.|.#########.|.#########.'],
'☰':['menu','...........|###########|###########|...........|###########|###########|...........|###########|###########|...........|...........']};
const uri=g=>{let r='';g.split('|').forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='#')r+=`M${x} ${y}h1v1h-1z`}));return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="${r}"/></svg>`)}")`};
const st=document.createElement('style');
st.textContent=Object.values(P).map(([n,g])=>`.ico-${n}{-webkit-mask-image:${uri(g)};mask-image:${uri(g)}}`).join('');
document.head.appendChild(st);
const re=new RegExp('['+Object.keys(P).join('')+']','u');
function swap(node){const t=node.nodeValue;if(!re.test(t))return;const p=node.parentNode;if(!p||/^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE)$/.test(p.nodeName)||p.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
 const f=document.createDocumentFragment();let buf='';
 for(const c of t){if(P[c]){if(buf)f.append(buf);buf='';const i=document.createElement('i');i.className='ico ico-'+P[c][0];i.setAttribute('aria-hidden','true');f.append(i)}else buf+=c}
 if(buf)f.append(buf);p.replaceChild(f,node)}
function walk(n){if(n.nodeType===3)return swap(n);if(n.nodeType!==1)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);a.forEach(swap)}
// Überblendung beim Wechsel zwischen Laden, Hof und anderen Orten.
const fade=document.createElement('div');fade.id='sceneFade';document.body.appendChild(fade);let last=null;
setInterval(()=>{const t=document.getElementById('gameTitle'),n=(t?t.textContent:'')+'|'+['courtyardArt','forestArt','gardenArt','villageArt','annexArt','shopArt'].map(id=>{const e=document.getElementById(id);return e&&!e.hidden?1:0}).join('');
 if(last!==null&&n!==last){fade.classList.add('on');void fade.offsetWidth;setTimeout(()=>fade.classList.remove('on'),60)}last=n},100);
walk(document.body);
new MutationObserver(m=>{for(const r of m){if(r.type==='characterData')swap(r.target);else r.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
