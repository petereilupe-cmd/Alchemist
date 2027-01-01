#!/usr/bin/env node
/* Sucht deutsche Texte im Quelltext, die im englischen Spiel noch deutsch erscheinen würden. */
const fs=require('fs'),vm=require('vm'),path=require('path'),dist=path.join(__dirname,'../dist');
const box={window:{},console,localStorage:{getItem:()=>'en'},document:{documentElement:{},addEventListener(){},readyState:'loading'},MutationObserver:class{observe(){}}};
vm.createContext(box);vm.runInContext(fs.readFileSync(dist+'/lang.js','utf8'),box);const tr=box.window.alchTr;
const DE=/[äöüßÄÖÜ]|\b(der|die|das|den|dem|des|ein|eine|einen|einem|einer|und|oder|ist|sind|nicht|noch|mit|für|von|vom|zum|zur|im|am|auf|aus|bei|nach|vor|dein|deine|deinen|deinem|deiner|du|dir|dich|er|sie|es|wir|ihr|ihm|ihn|sich|wer|wie|wo|wenn|dann|nur|schon|heute|morgen|kein|keine|hat|habe|haben|war|wird|kann|muss|ich|mir|mich|Tag|Gold fehlt|Kunde|Kunden|Kessel|Laden|Ruf|Wald|Hof|Dorf|Auslage|Rucksack|zu|als|bis|ab|alle|mehr|hier|dort|jetzt|bitte|danke)\b/;
const EN=/\b(the|and|of|to|is|a|you|your|for|in|with|on|it|he|she|not)\b/i;
const strings=src=>{const out=[];const re=/\/\*[\s\S]*?\*\/|(^|[^:"'`\\])\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g;let m;while(m=re.exec(src)){const s=m[0];if(/^["'`]/.test(s)){let v=s.slice(1,-1);if(s[0]==='`'){for(const x of v.matchAll(/\$\{((?:[^{}]|\{[^{}]*\})*)\}/g))out.push(...strings(x[1]));v=v.replace(/\$\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g,'\u0001')}out.push(v)}}return out};
const missing=new Map();
for(const f of fs.readdirSync(dist).filter(f=>/\.js$/.test(f)&&!/bundle|^lang\.js|sw\.js/.test(f)).concat(fs.existsSync(dist+'/teile')?fs.readdirSync(dist+'/teile').filter(f=>f.endsWith('.js')).map(f=>'teile/'+f):[]).concat('index.html')){
 const src=fs.readFileSync(path.join(dist,f),'utf8'),list=f.endsWith('html')?[src.replace(/<(script|style)[\s\S]*?<\/\1>/g,'')]:strings(src);
 for(const raw of list)for(const part of raw.replace(/\\n/g,' ').replace(/\\(["'`])/g,'$1').replace(/<[^>]*(?:title|aria-label|placeholder|alt)="([^"<>]*)"[^>]*>/g,'\u0002$1\u0002').split(/<[^>]*>?|\u0001|\u0002/)){
  const t=part.replace(/\s+/g,' ').trim();if(!/\p{L}{2}/u.test(t)||/^[a-z#.\[:][\w\-#.:,\s>()\[\]="]*$/.test(t)&&!/ /.test(t))continue;
  const o=tr(t);if(DE.test(o)&&!missing.has(t))missing.set(t,f+(o===t?'':' ~ '+o))}}
if(require.main===module){for(const [t,f] of missing)console.log(JSON.stringify(t)+'\t'+f);console.log(missing.size+' Texte ohne vollständige Übersetzung.');process.exitCode=missing.size?1:0}
module.exports={missing};
