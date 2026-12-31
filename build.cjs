#!/usr/bin/env node
// Optional offline build. Classic source scripts are combined in dependency order
// so hosting caches cannot serve a mixture of game versions.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'dist');
const scripts=['economy.js','enterprise.js','village.js','characters.js','workshop.js','expedition.js','story.js','night.js','ambience.js','world.js','tutorial.js','campaign.js','business.js','celebration.js','story-ui.js','expedition-ui.js','night-ui.js','talk.js','find.js','game.js','mobile.js','desktop.js','audio-prefs.js','soundscape.js'];
const bundle=scripts.map(n=>'\n// ----- '+n+' -----\n'+fs.readFileSync(path.join(root,n),'utf8')+'\n').join('');
fs.writeFileSync(path.join(root,'alchemist-0.36.0-bundle.js'),bundle);
fs.copyFileSync(path.join(root,'style.css'),path.join(root,'alchemist-0.36.0-style.css'));
console.log('0.36.0: offline bundle ready');
