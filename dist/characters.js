"use strict";
// A name identifies the same character throughout the world and every portrait.
// IDs and name strings in old saves are accepted, without changing save data.
const Characters=(()=>{
 const unique=["mira","lior","sorella","orven","nadir","selene","esra","vey","lyra","cassian","aurelia","aster","maelis","solan","nahla","bran","marek","yara","dorian","elara","tarek","iris","niam","rhea","finn","amara","silas","leif","sven","noor","ari","celia","kaze","ilvi","ruben"];
 const roster=Object.freeze(Object.fromEntries([...unique.map(id=>[id,"assets/characters/"+id+".webp"]),["lina","assets/customer-0.webp"],["eda","assets/characters/eda.webp"],["jorin","assets/clerk.webp"],["elin","assets/customer-2.webp"],["varek","assets/customer-1.webp"]]));
 const key=name=>String(name||"").split("·")[0].trim().toLowerCase();
 // Veit ist Ruben. Das weiß man erst am Ende.
 const src=name=>roster[key(name)==="veit"?"ruben":key(name)]||"assets/customer-0.webp";
 const actor=p=>src(p.staffName||p.name||p.characterId);
 // Kleine Figuren bekommen für Gespräche ein eigenes Brustbild.
 const face=name=>key(name)==="ilvi"?"assets/characters/ilvi-face.webp":src(name);
 return Object.freeze({face,roster,key,src,actor});
})();
