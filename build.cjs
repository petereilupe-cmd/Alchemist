#!/usr/bin/env node
// Baut das Spiel ohne Installation. Einzige Stelle für Versionsnummer und Dateireihenfolge.
//   node build.cjs           -> dist/ (offline spielbar) und online/ (Fassung für den Link)
// Die Einzeldateien in dist/ sind die Quelle; Paket und online/ entstehen immer neu.
const fs=require('node:fs'),path=require('node:path');
const VERSION='0.42.0';
const root=path.join(__dirname,'dist'),online=path.join(__dirname,'online');
const teile=e=>fs.existsSync(path.join(root,'teile'))?fs.readdirSync(path.join(root,'teile')).filter(f=>f.endsWith(e)).sort().map(f=>'teile/'+f):[];
const scripts=['ansicht.js','extend.js','economy.js','enterprise.js','village.js','characters.js','workshop.js','expedition.js','story.js','night.js','mission.js','case.js','ambience.js','puzzle-draw.js','keepsakes.js','traces.js','places.js','view.js','ways.js','world.js','world-draw.js','tutorial.js','campaign.js','business.js','celebration.js','story-ui.js','expedition-ui.js','night-ui.js','talk.js','find.js','recipes.js','folk.js','lights.js','mission-ui.js','case-ui.js','compass.js',...teile('.js'),'savegame.js','brewing.js','daygoals.js','progress.js','day.js','production.js','upgrades.js','skilltree.js','customers.js','panels.js','hud.js','testmode.js','game.js','mobile.js','desktop.js','audio-prefs.js','soundscape.js'];
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
function stamp(){
 for(const f of ['game.html','index.html','menu.js']){const old=read(f),now=old.replace(/(alchemist-|\bv=?|Version |v:")0\.\d+\.\d+/g,'$1'+VERSION);if(now!==old)fs.writeFileSync(path.join(root,f),now)}
 const eco=read('economy.js'),e2=eco.replace(/const GAME_VERSION="[^"]*"/,'const GAME_VERSION="'+VERSION+'"');if(e2!==eco)fs.writeFileSync(path.join(root,'economy.js'),e2);
}
function bundle(){return scripts.map(n=>'\n// ----- '+n+' -----\n'+read(n)+'\n').join('')}
// Online steckt alles in einer Seite: Startmenü und Spiel in index.html, das Paket heißt game.js.
function onlinePage(){
 const game=read('game.html'),menu=read('index.html');
 const main=menu.match(/<main class="start">[\s\S]*?<\/main>/)[0];
 const start=`<link rel="stylesheet" href="menu.css" id="menuCss"><div id="webMenu">${main}</div>
<script src="audio-prefs.js"></script><script src="ansicht.js"></script>
<script>
window.alchStart=q=>{window.ALCHEMIST_QUERY=q;document.getElementById("webMenu").remove();document.getElementById("menuCss").remove();
for(const f of ["game.js"]){const s=document.createElement("script");s.src=f;s.async=false;document.body.appendChild(s)}};
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(!a)return;const href=a.getAttribute("href");
if(!/(index|game)\\.html|^\\?|^\\/$/.test(href))return;e.preventDefault();e.stopPropagation();
const q=href.split("?")[1]||"";if(a.closest("#webMenu"))window.alchStart(q);else location.reload()},true);
</script>
<script src="icons.js"></script><script src="look.js"></script><script src="menu.js"></script>
`;
 let page=game.replace(`alchemist-${VERSION}-style.css`,'style.css').replace(/<script src="alchemist-[^"]+-bundle\.js"><\/script>(<script src="icons\.js"><\/script>)?<script src="look\.js"><\/script>\s*/,()=>start);
 page=page.replace('<title>','<meta name="claude:search" content="ALCHEMIST ist ein 2D-Alchemistenspiel mit Laden, Tränken, Waldrätseln und Geschichte."><title>');
 if(page.includes('bundle.js')||!page.includes('id="webMenu"'))throw Error('Online-Seite konnte nicht erzeugt werden');
 return page;
}
function copyDir(a,b){fs.mkdirSync(b,{recursive:true});for(const e of fs.readdirSync(a,{withFileTypes:true})){const x=path.join(a,e.name),y=path.join(b,e.name);if(e.isDirectory())copyDir(x,y);else fs.copyFileSync(x,y)}}
// Englische Texte der Spielteile: sprache/*.txt, je Zeile „Deutsch|English“, landen zwischen den Marken in lang.js.
function language(){
 const dir=path.join(__dirname,'sprache'),old=read('lang.js'),pairs=new Map();
 for(const f of fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort():[])for(const l of fs.readFileSync(path.join(dir,f),'utf8').split('\n')){const i=l.indexOf('|');if(i>0&&!l.startsWith('#')&&!pairs.has(l.slice(0,i)))pairs.set(l.slice(0,i),l.slice(i+1))}
 const now=old.replace(/\/\*TEILE\*\/[\s\S]*?\/\*ENDE\*\//,()=>'/*TEILE*/'+[...pairs].map(p=>JSON.stringify(p)+',').join('\n')+'/*ENDE*/');
 if(now!==old)fs.writeFileSync(path.join(root,'lang.js'),now);
}
const css=()=>read('style.css')+teile('.css').map(f=>'\n/* '+f+' */\n'+read(f)).join('');
function build(){
 stamp();language();
 for(const f of fs.readdirSync(root))if(/^alchemist-0\.\d+\.\d+-(bundle\.js|style\.css)$/.test(f)&&!f.includes(VERSION))fs.unlinkSync(path.join(root,f));
 const code=bundle();fs.writeFileSync(path.join(root,`alchemist-${VERSION}-bundle.js`),code);
 fs.writeFileSync(path.join(root,`alchemist-${VERSION}-style.css`),css());
 fs.rmSync(online,{recursive:true,force:true});fs.mkdirSync(online);
 fs.writeFileSync(path.join(online,'game.js'),code);fs.writeFileSync(path.join(online,'index.html'),onlinePage());
  fs.writeFileSync(path.join(online,'style.css'),css());
 for(const f of ['tokens.css','look.css','look.js','icons.js','menu.css','menu.js','lang.js','audio-prefs.js','ansicht.js'])fs.copyFileSync(path.join(root,f),path.join(online,f));
 copyDir(path.join(root,'assets'),path.join(online,'assets'));
 console.log(VERSION+': dist/ und online/ fertig');
}
module.exports={VERSION,scripts,css};
if(require.main===module)build();
