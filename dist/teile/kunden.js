"use strict";
// Ladenalltag ab Tag 4: Kunden mit einer kleinen Entscheidung, Folgen an späteren Tagen
// und besondere Ladentage (Wandermarkt, Dauerregen, hoher Besuch).
const Kunden=(()=>{
 const FROM=4,int=v=>Math.max(0,Math.floor(Number(v)||0)),hash=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),pick=(list,n)=>list[Math.abs(n)%list.length];
 const OFF=()=>TRAINING_MODE||safePractice();
 // ---------- Texte ----------
 // Unsicher: gefragt ist die Wirkung, nicht die Flasche, mit der jemand liebäugelt.
 const RAT={
  "beruhigt":["Meine Nachbarin übt Trompete. Nachts. Ich möchte ihr gern verzeihen können.","Morgen kommt meine Schwiegermutter. Meine Hände üben schon das Zittern."],
  "klärt":["Ich habe heute zweimal Salz in den Tee getan. Und einmal Tee in das Salz.","Drei Leute haben mir heute den Weg erklärt. Jetzt kenne ich keinen mehr."],
  "wärmt":["Mein Zimmer hat ein Fenster, das nicht schließt, und eine Decke, die nicht reicht.","Ich stehe morgen den ganzen Tag bis zu den Knien im Mühlbach."],
  "kühlt":["Ich habe die Sonne unterschätzt. Meine Ohren leuchten im Dunkeln.","Ich sitze neben dem Backofen. Beruflich."],
  "belebt":["Ich halte heute Nachtwache bei den Schafen. Beim Zählen schlafe ich immer ein.","Der Hahn kräht um vier. Ich stehe um vier auf. Anwesend bin ich erst gegen zehn."],
  "stärkt":["Morgen trage ich ein Klavier in den dritten Stock. Ein Bein davon habe ich heute schon geschafft.","Ich soll den Amboss des Schmieds umstellen. Nur ein kleines Stück. Sagt der Schmied."],
  "bringt Träume":["Ich schlafe wie ein Stein. Genau so langweilig ist es auch.","Meine Kinder erzählen morgens ihre Träume. Ich erzähle dann vom Wetter."],
  "erhellt":["Auf meinem Dachboden ist etwas. Ich wüsste gern, was, bevor es mich sieht.","Im Winter wird es bei uns um drei dunkel. An guten Tagen."]};
 const EILE={
  kork:[["Ich reite gleich drei Stunden über Wurzeln und Steine.","Unter der Jacke klirrt es schon jetzt."],["Meine Kutsche hat vier Räder. Zwei davon sind rund.","Jeder Schritt auf der Schwelle lässt die Flaschen wackeln."],["Die Fläschchen müssen heute noch den Berg hinunter. Ich auch. Schneller, als mir lieb ist.","An den Schuhen hängen Schneeschuhe. Eine Schnalle fehlt."]],
  hast:[["Der Fährmann legt ab, sobald die Glocke schlägt.","Draußen schlägt eine Glocke."],["Mein Kuchen ist im Ofen. Noch.","Von draußen riecht es schon ein wenig nach Kuchen."],["Ich habe meinem Bruder gesagt, ich bin nur kurz weg. Er hält gerade das Dach fest.","In der Ferne ruft jemand einen Namen. Ziemlich laut."]]};
 const FEILSCH={
  fest:[["Das ist viel Geld für so wenig Flasche.","Die Flasche steckt dabei schon in der Manteltasche."],["Nebenan bekomme ich das billiger.","Nebenan ist seit Jahren eine Wiese."],["Dafür? Ich bitte dich.","Die Münzen liegen bereits genau abgezählt auf der Theke."]],
  knapp:[["Geht es ein kleines bisschen billiger?","Die Finger zählen die Münzen zum dritten Mal. Es werden nicht mehr."],["Ich könnte auch eins weniger nehmen. Oder keins.","Der Geldbeutel ist sauber geflickt. Mit drei verschiedenen Garnen."],["Ich frage nur. Man darf ja fragen.","Der Blick geht nicht zur Flasche, sondern zum Boden."]],
  spiel:[["Ein unverschämter Preis! Mein Großvater hätte dafür den Laden bekommen!","Ein Zwinkern. Der Hocker wird zurechtgerückt."],["Ich sage die Hälfte. Jetzt du.","Die Ärmel werden hochgekrempelt. Das hier macht jemandem Freude."],["Wir fangen ganz unten an und treffen uns irgendwo. So macht man das bei uns.","Das Lächeln ist schon da, bevor du etwas gesagt hast."]]};
 const GESCHENK=[
  {wie:"schleife",text:"Für meine Schwester. Sie hebt jedes Band auf. Ihre Schublade geht nicht mehr zu.",spaeter:"Meine Schwester hat das Band ins Haar geflochten. Das Elixier steht ungeöffnet daneben, weil es so schön aussieht."},
  {wie:"schlicht",text:"Für meinen Bruder. Er sagt, Geschenkpapier sei Papier, das lügt.",spaeter:"Mein Bruder hat genickt. Zweimal. Das hat er zuletzt bei seiner Hochzeit gemacht."},
  {wie:"zettel",text:"Für meinen Vater. Wir haben seit dem Herbst nicht gesprochen. Es ging um eine Leiter.",spaeter:"Mein Vater hat den Zettel gelesen. Dann hat er die Leiter zurückgebracht."},
  {wie:"schleife",text:"Für ein Kind, das sieben wird. Auspacken ist ihm wichtiger als alles, was drin ist.",spaeter:"Es hat eine Stunde lang ausgepackt. Danach hat es die Schleife noch einmal eingepackt."},
  {wie:"zettel",text:"Für jemanden in der Mühle. Sie weiß nicht, dass es mich gibt. Das wollte ich vorsichtig ändern.",spaeter:"Sie hat zurückgeschrieben. Zwei Wörter. Das eine war mein Name."},
  {wie:"schlicht",text:"Für den Nachtwächter. Wenn er merkt, dass es ein Geschenk ist, gibt er es zurück.",spaeter:"Er hat gefragt, ob das seins ist. Ich habe gesagt: Jetzt schon. Er hat es behalten."},
  {wie:"schlicht",text:"Für meine Tante. Sie packt Geschenke nie aus. Sie sagt, sie spart sie sich.",spaeter:"Meine Tante hat es sofort benutzt. Sie dachte, es sei gar kein Geschenk."},
  {wie:"zettel",text:"Für meine alte Lehrerin. Sie vergisst inzwischen, wer ihr etwas bringt.",spaeter:"Der Zettel hängt über ihrem Bett. Sie liest ihn jeden Morgen und freut sich jeden Morgen neu."}];
 const TAUSCH=["Gold habe ich gerade keins. Aber ich habe einen Rucksack, und der ist schwer.","Nimmst du auch Dinge? Münzen sind mir unterwegs immer zu laut.","Ich war im Wald und habe zu viel gefunden. Das passiert mir sonst nur mit Problemen.","Mein Onkel hat mir etwas vererbt. Es passt nicht durch meine Tür. Den Rest habe ich dabei."];
 const BUCH={
  gut:[["Mein Beutel liegt zu Hause. Auf dem Tisch. Ich sehe ihn genau vor mir.","Auf der Theke landen ein Knopf, eine Nuss und ein Bindfaden. Mehr ist nicht in den Taschen."],["Ich bekomme mein Geld erst morgen. Das sage ich nicht gern.","Die Ohren sind rot bis zum Kragen."]],
  schlecht:[["Schreib es an. Mein Name ist … Otto. Ja. Otto.","Auf dem Gepäck steht ein ganz anderer Name."],["Morgen zahle ich doppelt! Ach was, dreifach!","Draußen wartet ein bepacktes Pferd. Es schaut in Richtung Meer."]]};
 const LABEL={rat:"Braucht Rat",eile:"Ist in Eile",feilsch:"Will handeln",geschenk:"Kauft für jemand anderen",tausch:"Bringt etwas mit",buch:"Hat kein Gold dabei",wieder:"Kommt noch einmal"};
 const SIGN={rat:"?",eile:"!",feilsch:"◈",geschenk:"♥",tausch:"▣",buch:"✎",wieder:"↺"};
 // Spätere Besuche. Der Satz ersetzt die Begrüßung, die Bestellung steht dahinter.
 const FOLGE={
  ratgut:{rep:2,text:["Dein Rat hat gestimmt. Ich habe es der halben Straße erzählt. Die andere Hälfte hat gelauscht.","Es hat gewirkt. Ich habe einen Nachbarn mitgebracht. Er steht draußen und traut sich nicht."]},
  rest:{factor:1.15,text:["Ich hole den Rest ab. Diesmal habe ich Zeit. Vier Minuten bestimmt.","Da bin ich wieder. Der erste Teil hat mich sicher nach Hause gebracht."]},
  kork:{rep:2,text:["Drei Stunden Geschüttel, und kein Tropfen daneben. Dein Korken hat mehr Haltung als ich.","Alles heil angekommen. Der Kutscher nicht ganz, aber das war sein Hut."]},
  bruch:{text:["Eine ist unterwegs zerbrochen. Mein Rucksack schläft jetzt sehr gut.","Ich hatte es eilig. Die Flaschen auch. Eine war schneller als ich."]},
  dank:{dank:true,text:["Du hast mir neulich etwas nachgelassen. Ich habe nicht vergessen, wie viel.","Jetzt habe ich wieder Arbeit. Und etwas für dich."]},
  preis:{text:["Ich habe nachgezählt. Und dann gespart. Dein Preis ist in Ordnung.","Nebenan war wirklich nur eine Wiese. Also gut, dein Preis."]},
  schenk:{rep:1,text:[]},
  schuld:{text:["Ich stehe noch in deinem Buch. Das hat mich zwei Nächte wach gehalten.","Hier ist, was ich dir schulde. Und etwas mehr, weil du nicht gefragt hast."]}};
 const ANKUNFT={
  paket:["Das verschnürte Päckchen hat sich über Nacht selbst geöffnet. Darin liegt ein Heft mit fremden Notizen. Die letzte Seite ist von morgen.","Im Päckchen war ein zweites Päckchen. Darin ein Beutel Münzen und ein Zettel: „Gut geraten.“","Das Päckchen hat die ganze Nacht gesummt. Jetzt ist es still, und es duftet nach Wald."],
  karte:["Eine Karte vom Meer: „Ich denke oft an mein Versprechen. Es ist hier sehr schön. Otto.“ Auf der Rückseite steht ein brauchbares Rezept für Fischsuppe."]};
 // ---------- Besondere Tage ----------
 const TAGE={
  markt:{name:"Wandermarkt",icon:"⚑",morgen:"Morgen zieht der Wandermarkt durchs Dorf. Alle wollen etwas anderes, aber jeder nur wenig. Verschiedene Elixiere helfen mehr als viele gleiche.",heute:"Viele Leute, kleine Wünsche. Verkaufe möglichst verschiedene Elixiere.",ziel:"Verschiedene Elixiere verkaufen"},
  regen:{name:"Dauerregen",icon:"≋",morgen:"Morgen regnet es den ganzen Tag. Wenige Kunden, viel Zeit. Ein paar Leute werden sich bei dir unterstellen. Behalte ein, zwei Elixiere für den Topf.",heute:"Drei Leute warten bei dir auf besseres Wetter. Auf dem Feuer steht ein Topf.",ziel:"Nasse Gäste versorgen"},
  besuch:{name:"Hoher Besuch",icon:"♛",morgen:"Morgen kommt hoher Besuch. Verkleidet. Ein Brief verrät, woran man ihn erkennt.",heute:"",ziel:"Den hohen Besuch erkennen"}};
 const dayId=day=>TRAINING_MODE?null:day===6||day>=17&&day%10===7?"markt":day>=13&&day%10===3?"regen":day>=9&&day%10===9?"besuch":null;
 // Der echte Gast erfüllt alle drei Zeichen; jeder andere nur zwei davon.
 const BESUCH=[
  {wer:"die Prüferin der Stadt",brief:"Die Stadt schickt jemanden zum Prüfen. Man sagt: saubere Stiefel, zählt heimlich alles, hat es nie eilig.",echt:"Die Stiefel glänzen, als gäbe es draußen keinen Matsch. Die Lippen zählen lautlos deine Regale. Der Hocker wird in Ruhe geprüft.",
   andere:["Die Stiefel sind blank. Der Blick zählt die Flaschen. Ein Fuß wippt schon in Richtung Tür.","Der Matsch reicht bis zu den Knien. Die Finger zählen deine Kerzen, ganz gemütlich.","Blitzsaubere Stiefel, alle Zeit der Welt. Die Augen sind geschlossen.","Es wird gezählt, in aller Ruhe. An einem Stiefel klebt ein halbes Feld.","Saubere Stiefel. Die Hand zählt Münzen, immer schneller, und der Mantel bleibt zu."],lob:"Erkannt. Nach neun Läden der erste. Ich schreibe: „Sieht hin.“ Das schreibe ich selten."},
  {wer:"die Herzogin",brief:"Die Herzogin möchte einmal einkaufen wie alle. Man sagt: riecht nach Rosen, trägt Flicken, unter denen gar kein Loch ist, und hat noch nie eine Münze benutzt.",echt:"Ein Hauch von Rosen. Die Flicken sitzen gerade wie Orden. Eine Münze wird gegen das Licht gehalten und bestaunt.",
   andere:["Rosenduft und ein geflickter Mantel. Die Flicken haben viel zu tun. Die Münzen sind flink gezählt.","Der Duft von Rosen. Kein einziger Flicken. Eine Münze liegt falsch herum auf der Theke.","Flicken, die nichts flicken. Eine Münze wird neugierig gedreht. Es riecht nach Ziege.","Rosenduft, und zwei hübsche Flicken ohne Loch. Das Wechselgeld stimmt, bevor du fertig bist.","Es riecht nach Rosen und Zwiebeln. Unter den Flicken schaut das Hemd heraus. Jede Münze sitzt."],lob:"Woran lag es? An den Flicken, ja? Ich habe sie selbst angenäht. Auf ein ganz neues Kleid."},
  {wer:"die Hofalchemistin",brief:"Jemand vom Hof sucht neue Rezepte. Man sagt: Tinte am Daumen, riecht an jeder Flasche und stellt keine einzige Frage.",echt:"Ein blauer Daumen. Die Nase wandert langsam über die Flaschen. Kein Wort, kein „Was ist das?“. Nur ein Nicken.",
   andere:["Tinte am Daumen und eine neugierige Nase. Und Fragen. Sehr viele Fragen.","Kein Wort. Die Nase prüft jede Flasche. Die Daumen sind weiß von Mehl.","Ein blauer Daumen, kein einziger Laut. Die Nase steckt tief in einem Taschentuch.","Die Nase schwebt über dem Regal. Ein Daumen ist blau. „Was ist das? Und das? Und das da?“","Blaue Daumen, aber vom Blaubeerenessen. Gefragt wird trotzdem nach jeder Flasche."],lob:"Gut beobachtet. Ich sage am Hof, dass hier jemand arbeitet, der erst schaut und dann rührt."}];
 // Was die nassen Gäste brauchen. Ein Topf für alle.
 const NASS={"beruhigt":["Bei jedem Donner zähle ich mit. Ich komme nie bis drei.","Der Blitz und ich, wir mögen uns nicht."],"klärt":["Ich wollte irgendwohin. Der Regen hat es mir aus dem Kopf gewaschen.","Ich glaube, das ist gar nicht mein Mantel."],"wärmt":["Meine Zehen melden sich nicht mehr.","Ich tropfe. Innen auch."],"kühlt":["Ich bin den Berg heraufgerannt. Ich dampfe.","Mein Kopf glüht, obwohl alles andere nass ist."],"belebt":["Wenn ich mich jetzt setze, stehe ich im Frühling wieder auf.","Der Regen klingt wie ein Schlaflied. Ich muss aber noch weiter."],"stärkt":["Ich habe einen Karren durch den Schlamm geschoben. Dann zurück, weil es der falsche war.","Meine Arme hängen noch draußen am Karren. Gefühlt."],"bringt Träume":["Bei so einem Wetter möchte man woanders sein. Wenigstens im Kopf.","Früher habe ich bei Regen Schlösser gesehen. Jetzt sehe ich Pfützen."],"erhellt":["So ein grauer Tag. Ich habe vergessen, wie die anderen aussehen.","Ist es noch Mittag? Es sieht nach Mitternacht aus."]};
 const SATT=["Oh. Davon hätte ich gern eine Badewanne voll.","Jetzt darf es von mir aus noch eine Stunde regnen.","Das spürt man bis in die Schuhe."];
 // ---------- Zustand ----------
 const KINDS=["ratgut","rest","kork","bruch","dank","preis","schenk","schuld","wieder","paket","karte"];
 const fresh=()=>({n:0,last:[],later:[],spaet:0,tag:null,ein:Moebel.fresh()});
 const text=(v,n=40)=>typeof v==="string"?v.replace(/[<>&"]/g,"").slice(0,n):"";
 function normTag(t){
  if(!t||typeof t!=="object"||!TAGE[t.id])return null;const o={day:int(t.day),id:t.id,told:!!t.told,n:int(t.n)};
  if(o.id==="markt")o.ruf=["handel","rat"].includes(t.ruf)?t.ruf:"";
  if(o.id==="besuch"){o.echt=Math.min(4,Math.max(2,int(t.echt)||3));o.frei=Math.min(2,int(t.frei));o.klar=!!t.klar}
  if(o.id==="regen"){o.pot=Math.min(3,int(t.pot));o.gaeste=(Array.isArray(t.gaeste)?t.gaeste:[]).filter(g=>g&&Object.hasOwn(NASS,g.trait)).slice(0,3).map(g=>({name:text(g.name),trait:g.trait,satt:!!g.satt}));if(!o.gaeste.length)return null}
  return o;
 }
 function normalize(raw){
  const f=fresh();if(!raw||typeof raw!=="object")return f;f.n=int(raw.n);f.last=(Array.isArray(raw.last)?raw.last:[]).filter(x=>Object.hasOwn(LABEL,x)).slice(-2);
  f.later=(Array.isArray(raw.later)?raw.later:[]).filter(x=>x&&KINDS.includes(x.k)&&typeof x.name==="string").slice(0,12).map(x=>({k:x.k,day:int(x.day),name:text(x.name),item:ITEMS[x.item]?x.item:1,qty:Math.min(24,Math.max(1,int(x.qty))),gold:Math.min(99999,int(x.gold)),v:int(x.v)}));
  f.spaet=int(raw.spaet);f.tag=normTag(raw.tag);f.ein=Moebel.normalize(raw.ein);return f;
 }
 const state=()=>shop.kunden||(shop.kunden=fresh());
 const names=()=>{const open=state().later.map(x=>x.name),busy=shop.queue.map(q=>q.name);return customerNames.filter(n=>!Object.values(PEOPLE).some(p=>p.name===n)&&n!=="Mira"&&!open.includes(n)&&!busy.includes(n)&&!state().tag?.gaeste?.some(g=>state().tag.day===shop.day&&g.name===n))};
 const tier=()=>Math.min(6,Math.floor(shop.rep/40));
 function today(){
  const k=state(),id=dayId(shop.day);if(!id||OFF())return null;if(k.tag?.day===shop.day&&k.tag.id===id)return k.tag;
  const t={day:shop.day,id,told:false,n:0};
  if(id==="markt")t.ruf="";if(id==="besuch"){t.echt=2+hash("gast"+shop.day)%3;t.frei=2;t.klar=false}
  if(id==="regen"){t.pot=0;t.gaeste=[];k.tag=t;t.gaeste=guests()}
  return k.tag=t;
 }
 function guests(){
  const known=ITEMS.filter(r=>effectsKnown(r.id)&&effectsOf(r.id).length>1&&(avail(r.id)>0||isBase(r.id)&&unlocked(r.a)&&unlocked(r.b))).sort((a,b)=>(avail(b.id)>0)-(avail(a.id)>0)||a.id-b.id);
  const e=known.length?effectsOf(pick(known,shop.day).id):["beruhigt","klärt"],list=names();
  return [e[0],e[1],e[2]||e[shop.day%2]].map((trait,i)=>({name:list[(shop.day*3+i*2)%list.length],trait,satt:false})).filter((g,i,l)=>l.findIndex(z=>z.name===g.name)===i);
 }
 const visitor=()=>BESUCH[Math.floor(shop.day/10)%BESUCH.length];
 // Das Tagesziel eines besonderen Tages (daygoals.js fragt hier nach).
 function goalFor(day){const id=dayId(day);if(!id||OFF())return null;const kinds=ITEMS.filter(r=>effectsKnown(r.id)&&(isBase(r.id)?unlocked(r.a)&&unlocked(r.b):avail(r.id)>0)).length;return {target:id==="markt"?Math.max(2,Math.min(kinds,3+Math.min(2,Math.floor(shop.rep/50)))):id==="regen"?2:1,gold:40+14*tier(),rp:5+tier()}}
 const goalLabel=()=>TAGE[dayId(shop.day)]?.ziel||"Kunden heute bedienen";
 function goalProgress(){const t=today();return !t?shop.daySales:t.id==="markt"?shop.dayProductSales.filter(x=>x>0).length:t.id==="regen"?t.gaeste.filter(g=>g.satt).length:t.klar?1:0}
 const pace=()=>({markt:.75,regen:1.3})[today()?.id]||1;
 // ---------- Kunden einkleiden ----------
 function later(k,q,days,extra={}){const list=state().later;if(list.length>=12)list.shift();list.push({k,day:shop.day+days,name:q.name,item:q.item,qty:q.qty,gold:0,v:hash(q.uid+shop.day)%97,...extra})}
 const FITS={
  rat:q=>{const list=ITEMS.filter(r=>avail(r.id)>pendingDemand()[r.id]),traits=Object.keys(RAT),n=state().n;for(let i=0;i<traits.length;i++){const t=pick(traits,n*3+shop.day+i),a=list.filter(r=>effectsOf(r.id).includes(t)),b=list.filter(r=>!effectsOf(r.id).includes(t));if(a.length&&b.length){const r=pick(a,n),w=pick(b,n+1),lean=(n>>1)%3?w.id:r.id;return {qty:1,item:lean,wahl:n%2?[r.id,w.id]:[w.id,r.id],trait:t}}}return null},
  eile:q=>({art:pick(["kork","hast"],hash(q.uid+"e")),qty:Math.max(2,q.qty)}),
  feilsch:q=>({art:pick(["fest","knapp","spiel"],hash(q.uid+"f"+shop.day)),qty:Math.min(q.qty,4)}),
  geschenk:()=>({qty:1,v:state().n}),
  tausch:q=>{const mats=M.map((_,i)=>i).filter(i=>unlocked(i)&&!Forest.isMaterial(i)),i=pick(mats,state().n+shop.day),worth=customerValue(ITEMS[q.item])*Math.min(q.qty,4);return {qty:Math.min(q.qty,4),mat:i,menge:Math.max(2,Math.min(30,Math.round(worth*(Moebel.has("tausch")?1.1:.9)/marketCost(i,1))))}},
  buch:q=>({art:state().n%3?"gut":"schlecht",qty:Math.min(q.qty,3)})};
 const TYPES=Object.keys(FITS);
 function weights(){const t=today(),w=Object.fromEntries(TYPES.map(x=>[x,2]));for(const x of Moebel.draws())w[x]+=3;if(t?.ruf==="handel"){w.feilsch+=5;w.tausch+=5}if(t?.ruf==="rat"){w.rat+=5;w.geschenk+=5}return w}
 function dress(q){
  if(OFF()||shop.day<FROM||q.forestRegular)return q;const k=state(),t=today(),n=++k.n,plain=()=>{delete q.profile;q.tipWindow=0;q.waited=0},keep=()=>{q.patience=Math.max(q.patience,150000)};
  if(t)t.n++;
  // Fällige Besucher von früher gehen vor. Wer zu lange nicht durchkam, kommt trotzdem irgendwann.
  const due=k.later.find(x=>x.day<=shop.day&&!["paket","karte"].includes(x.k)&&!shop.queue.some(z=>z.name===x.name));
  if(due&&!(t?.id==="besuch")){
   k.later.splice(k.later.indexOf(due),1);plain();keep();q.name=due.name;
   if(due.k==="wieder"){q.item=due.item;q.qty=1;q.kunde="wieder";q.v=due.v}
   else{q.folge=due.k;q.v=due.v;q.schuld=due.gold;if(due.k==="rest"){q.item=due.item;q.qty=due.qty}else{q.qty=Math.min(q.qty,3);if(avail(due.item)>0&&due.k!=="bruch")q.item=due.item}if(FOLGE[due.k].factor)q.factor=FOLGE[due.k].factor}
   return q;
  }
  const list=names();if(list.length&&!list.includes(q.name))q.name=pick(list,n*5+shop.day);
  if(t?.id==="besuch"){q.gast=t.n===t.echt?"echt":t.n-(t.n>t.echt?1:0);keep();q.qty=Math.min(q.qty,3);return q}
  if(t?.id==="regen")keep();
  if(t?.id==="markt"){const fresh=ITEMS.filter(r=>avail(r.id)>pendingDemand()[r.id]&&!shop.dayProductSales[r.id]);if(fresh.length)q.item=pick(fresh,n).id;q.qty=Math.min(q.qty,2)}
  if(Moebel.has("uhr")&&shop.dayElapsed>DAY_LENGTH*.7&&k.spaet!==shop.day){k.spaet=shop.day;plain();keep();q.spaet=true;q.factor=1.4;return q}
  const look=n%2===0&&Moebel.unseen();if(look){q.blick=look;k.ein.said.push(look);return q}
  if(n%2&&t?.id!=="markt")return q;
  const w=weights();let pool=TYPES.filter(x=>!k.last.includes(x)),sum=pool.reduce((a,x)=>a+w[x],0),r=hash(n+"/"+shop.day+"/"+q.uid)%sum,first=pool.find(x=>(r-=w[x])<0)||pool[0];
  for(const type of [first,...pool.filter(x=>x!==first)]){const data=FITS[type](q);if(!data)continue;k.last=[...k.last,type].slice(-2);plain();keep();Object.assign(q,data,{kunde:type});if(q.v===undefined)q.v=n;if(type==="eile")q.patience=Math.max(90000,Moebel.has("rot")?110000:0);return q}
  return q;
 }
 const bonusWait=()=>Moebel.has("bank")?15000:0;
 const open=q=>!!q&&!q.folk&&!q.wish&&Object.hasOwn(LABEL,q.kunde||"")&&(q.kunde!=="rat"||Array.isArray(q.wahl)&&q.wahl.length===2&&q.wahl.every(i=>ITEMS[i]));
 const title=q=>open(q)&&q.kunde==="rat"?"Braucht Rat":"";
 const label=q=>open(q)?LABEL[q.kunde]:q?.folge&&q.folge!=="rest"?"Kommt wegen neulich":q?.folge==="rest"?"Holt den Rest ab":q?.spaet?"Kunde zur dreizehnten Stunde":"";
 const order=q=>q.qty+" × "+ITEMS[q.item].name;
 const pair=q=>q.kunde==="eile"?pick(EILE[q.art]||EILE.hast,q.v):q.kunde==="feilsch"?pick(FEILSCH[q.art]||FEILSCH.fest,q.v):q.kunde==="buch"?pick(BUCH[q.art]||BUCH.gut,q.v):null;
 function speech(q){
  if(q?.spaet)return "Ich komme um dreizehn Uhr. Nachts. Das ist doch jetzt? Bitte "+order(q)+".";
  if(Object.hasOwn(FOLGE,q?.folge||""))return (q.folge==="schenk"?pick(GESCHENK,q.schuld).spaeter:pick(FOLGE[q.folge].text,q.v))+" Heute bitte "+order(q)+".";
  if(q?.blick&&Moebel.ITEMS[q.blick])return Moebel.ITEMS[q.blick].blick+" Ach so, ja. "+order(q)+" bitte.";
  if(!open(q))return "";
  if(q.kunde==="rat")return pick(RAT[q.trait]||RAT["klärt"],q.v)+" Ich hatte an "+ITEMS[q.item].name+" gedacht. Oder was meinst du?";
  if(q.kunde==="geschenk")return pick(GESCHENK,q.v).text+" Bitte "+order(q)+".";
  if(q.kunde==="tausch")return pick(TAUSCH,q.v)+" Ich bräuchte "+order(q)+".";
  if(q.kunde==="wieder")return "Das Elixier von neulich war gut. Nur nicht dafür. Ich glaube, "+ITEMS[q.item].name+" wäre es gewesen.";
  return pair(q)[0]+" Ich brauche "+order(q)+".";
 }
 // Was man sieht, wenn man hinsieht. Steht nie als Regel daneben, nur als Beobachtung.
 const observe=q=>q?.gast&&today()?.id==="besuch"?(q.gast==="echt"?visitor().echt:pick(visitor().andere,Number(q.gast)-1)):open(q)?pair(q)?.[1]||"":"";
 const gold=(q,f=1,qty=q.qty,item=q.item)=>{const r=ITEMS[item],full=customerValue(r)*qty,v=Math.round(full*f);return f>1?Math.min(v,Math.max(full,2*r.price*qty)):v};
 function options(q){
  const have=avail(q.item),ok=have>=q.qty,o=(id,label,note,can=ok)=>({id,label,note,can});
  switch(q.kunde){
   case "rat":return q.wahl.map(i=>o("nimm"+i,(i===q.item?"Ja, ":"Lieber ")+ITEMS[i].name,effectText(i)+" · "+gold(q,1,1,i)+" ◈",avail(i)>0));
   case "eile":return [o("schnell","Schnell in die Tasche","Alles sofort, mit Trinkgeld · "+gold(q,1.15)+" ◈"),o("kork","Erst fest verkorken","Dauert einen Moment · "+gold(q)+" ◈"),...(ok?[]:[have>0?o("teil","Erst einmal "+have+" mitgeben","Der Rest wird morgen abgeholt · "+gold(q,1,have)+" ◈",true):o("merken","Für morgen zurücklegen","Die Bestellung kommt morgen wieder",true)])];
   case "feilsch":return [o("fest","Mein Preis gilt",gold(q)+" ◈"),o("mitte","Treffen wir uns in der Mitte",gold(q,Moebel.has("bernstein")?.95:.88)+" ◈"),o("ja","Na gut, du hast gewonnen",gold(q,.75)+" ◈")];
   case "geschenk":return [o("schleife","Mit großer Schleife",gold(q)+" ◈"),o("zettel","Mit einem kleinen Zettel",gold(q)+" ◈"),o("schlicht","Ganz schlicht",gold(q)+" ◈")];
   case "tausch":return [o("waren",q.menge+" × "+M[q.mat].name+" nehmen","Statt Gold"),o("paket","Das verschnürte Päckchen nehmen","Niemand weiß, was darin ist. Es summt."),o("gold","Lieber Gold",gold(q)+" ◈")];
   case "buch":return [o("buch","Anschreiben","Bezahlt wird ein andermal · "+gold(q,1.15)+" ◈"),o("zurueck","Bis morgen zurücklegen","Die Flaschen bleiben hier",true),o("pfand","Nur gegen ein Pfand","Was eben in den Taschen ist")];
   case "wieder":return [o("geschenkt","Nimm es. Das geht auf mich.","Kostet dich die Flasche"),o("halb","Zum halben Preis",gold(q,.5)+" ◈"),o("voll","Zum vollen Preis",gold(q)+" ◈")];
  }return [];
 }
 // Ergebnis einer Entscheidung: Erlösfaktor f (null = kein Verkauf), Ruf, Worte, spätere Folge.
 function outcome(q,id){
  const R=(f,say,x={})=>({f,say,...x});
  switch(q.kunde+"/"+id.replace(/\d+$/,"")){
   case "rat/nimm":{const item=Number(id.slice(4)),good=effectsOf(item).includes(q.trait);return R(good?1.1:1,good?pick(["Ja. Genau das. Warum habe ich so lange überlegt?","Du hast recht. Das fühlt sich schon im Glas richtig an."],q.v):pick(["Gut. Wenn du meinst. Ich probiere es heute Abend.","Hübsche Flasche. Ich berichte dann."],q.v),{item,rep:good?Moebel.has("sessel")?2:1:0,rp:good&&Moebel.has("blau")?4:0,mood:good?"gut":"naja",later:good?["ratgut",3]:["wieder",2,{item:q.wahl.find(i=>i!==item)}]})}
   case "eile/schnell":return q.art==="kork"?R(1.15,"Passt schon, passt schon!",{mood:"naja",later:["bruch",2]}):R(1.15,"Du bist ein Schatz! Ich bin schon weg!",{rep:1,mood:"gut"});
   case "eile/kork":return q.art==="kork"?R(1,"Das hält. Das hält sogar mich aus.",{rep:1,mood:"gut",later:["kork",2]}):R(1,"Sehr gründlich. Wirklich. Darf ich … danke. Danke!",{mood:"naja"});
   case "eile/teil":return R(1,"Besser als nichts! Den Rest hole ich morgen.",{qty:avail(q.item),mood:"gut",later:["rest",1,{qty:q.qty-avail(q.item)}]});
   case "eile/merken":return R(null,"Morgen also. Ich renne dann langsamer.",{mood:"naja",later:["rest",1]});
   case "feilsch/fest":return q.art==="fest"?R(1,"Einen Versuch war es wert.",{rep:1,mood:"gut"}):q.art==="spiel"?R(1,"Schon? Ich hatte noch drei sehr gute Argumente.",{mood:"naja"}):q.qty>1?R(1,"Dann nur die Hälfte. Danke trotzdem.",{qty:Math.ceil(q.qty/2),mood:"naja",later:["preis",3]}):R(null,"Dann muss ich noch warten. Nichts für ungut.",{mood:"naja",later:["preis",2]});
   case "feilsch/mitte":return q.art==="spiel"?R(1,"Ha! So macht das Spaß. Den Rest gebe ich dir als Trinkgeld.",{rep:2,mood:"gut"}):R(Moebel.has("bernstein")?.95:.88,q.art==="fest"?"Abgemacht. Ich hätte auch mehr gezahlt.":"Das geht gerade so. Danke.",{mood:"naja",rep:q.art==="knapp"?1:0});
   case "feilsch/ja":return q.art==="knapp"?R(.75,"Das vergesse ich dir nicht. Ich schreibe es mir sogar auf.",{rep:2,mood:"gut",later:["dank",3,{gold:Math.round(gold(q)*.3)}]}):q.art==="spiel"?R(.75,"Oh. Das war es schon? Schade eigentlich.",{mood:"naja"}):R(.75,"Das ging ja leicht.",{mood:"naja"});
   case "geschenk/schleife":case "geschenk/zettel":case "geschenk/schlicht":{const g=pick(GESCHENK,q.v);return g.wie===id?R(Moebel.has("packen")?1.25:1.1,pick(["Woher wusstest du das?","Genau so. Jetzt freue ich mich selbst schon."],q.v),{rep:1,mood:"gut",later:["schenk",3,{gold:GESCHENK.indexOf(g)}]}):R(1,pick(["Hm. Ja. Schön. Ich mache es vielleicht noch ein bisschen anders.","Danke. Das wird schon passen."],q.v),{mood:"naja"})}
   case "tausch/waren":return R(0,"Leichter Rucksack, guter Tag!",{mats:[q.mat,q.menge],mood:"gut"});
   case "tausch/paket":return R(0,"Gute Wahl. Oder nicht. Mach es erst morgen auf.",{rep:1,mood:"gut",later:["paket",1]});
   case "tausch/gold":return R(1,"Na gut. Ganz unten war doch noch etwas.",{mood:"naja"});
   case "buch/buch":return q.art==="gut"?R(0,"Danke. Übermorgen. Ich komme bestimmt.",{rep:1,mood:"gut",later:["schuld",2,{gold:gold(q,1.15)}]}):R(0,"Wunderbar! Bis ganz bald! Otto hält sein Wort!",{mood:"naja",later:["karte",4]});
   case "buch/zurueck":return R(null,q.art==="gut"?"Das ist nett. Ich laufe gleich los.":"Ach. Dann … ein andermal.",{mood:"naja",later:q.art==="gut"?["rest",1]:null});
   case "buch/pfand":return q.art==="gut"?R(.6,"Mehr habe ich nicht. Der Knopf ist aber ein guter.",{mood:"naja"}):R(.9,"Du bist ja misstrauisch! … Na schön. Hier.",{rep:1,mood:"gut"});
   case "wieder/geschenkt":return R(0,"Einfach so? Das erzähle ich weiter.",{rep:3,mood:"gut"});
   case "wieder/halb":return R(.5,"Das ist anständig.",{rep:1,mood:"gut"});
   case "wieder/voll":return R(1,"Gut. Diesmal habe ich wenigstens selbst ausgesucht.",{mood:"naja"});
  }return null;
 }
 function choose(uid,id){
  const q=shop.queue.find(x=>x.uid===uid);if(!open(q)||shop.evening||!arrived(uid)||!nearOrder(uid))return false;
  const o=options(q).find(x=>x.id===id);if(!o||!o.can)return false;const r=outcome(q,id);if(!r)return false;
  const before={...q};if(r.item!==undefined)q.item=r.item;if(r.qty)q.qty=r.qty;
  q.art=before.art;delete q.kunde;q.ergebnis=r.mood;q.worte=r.say;q.factor=r.f??1;q.lohn={rep:r.rep||0,rp:r.rp||0,mats:r.mats||null};
  const p=world?.npc?.get(uid);
  if(r.f===null){shop.queue=shop.queue.filter(x=>x.uid!==uid);if(uid===selectedUid){world?.clearCustomer?.();selectedUid=null}closeDrawer();Talk.say(q.name,portrait(q),r.say);change(q.name+" kommt später wieder.")}
  else if(!serve(uid)){for(const k of Object.keys(q))delete q[k];Object.assign(q,before);return false}
  if(p)world.particle(p.x,p.y-26,r.mood==="gut"?"♥":"…",r.mood==="gut"?"#ffb3a0":"#d8cba6");
  if(r.later)later(r.later[0],before,r.later[1],r.later[2]||{});
  save();updateHUD();return true;
 }
 // Nach jedem Verkauf: Zugaben auszahlen. Liefert die Worte, die statt des üblichen Danks fallen.
 function after(q){
  let say=q.worte||"";const list=[],give=x=>{if(x.rep){shop.rep+=x.rep;list.push("+"+x.rep+" Ruf")}if(x.rp){s.rp+=x.rp;list.push("+"+x.rp+" Forschung")}if(x.mats){const [i,m]=x.mats;s.materials[i]=(s.materials[i]||0)+m;list.push("+"+m+" "+M[i].name)}if(x.gold){s.gold+=x.gold;amountLedger("income",x.gold);list.push("◈ "+x.gold+" Gold")}};
  if(q.lohn)give(q.lohn);
  const f=Object.hasOwn(FOLGE,q.folge||"")?FOLGE[q.folge]:null;
  if(f){give({rep:f.rep||0,gold:q.folge==="schuld"||f.dank?int(q.schuld):0,mats:f.dank?[0,4]:null});say=q.folge==="schuld"?"So. Jetzt kann ich wieder schlafen.":f.dank?"Das ist für dich. Keine Widerrede.":q.folge==="bruch"?"Diesmal trage ich sie in der Hand.":"Bis bald. Ich komme gern hierher."}
  if(q.spaet)say="Danke. Meine Uhr geht übrigens richtig. Alle anderen nicht.";
  const t=today();if(q.gast==="echt"&&t?.id==="besuch"&&!t.klar){t.weg=true;give({rep:1});say="Ein angenehmer Laden. Ich werde ihn erwähnen. Man kennt mich ja nicht. Oder?"}
  return say?{say,list}:null;
 }
 // ---------- Hoher Besuch ----------
 function greetGuest(uid){
  const t=today(),q=shop.queue.find(x=>x.uid===uid);if(t?.id!=="besuch"||t.klar||t.frei<1||!q?.gast||!nearOrder(uid)||!arrived(uid))return false;
  if(q.gast==="echt"){t.klar=true;q.gast=null;const rep=3+tier();shop.rep+=rep;closeDrawer();const p=world.npc.get(uid);if(p)world.particle(p.x,p.y-26,"♛","#ffe08a");window.alchemistPlayEffect?.("sale");Talk.say(q.name+" · "+visitor().wer,portrait(q),visitor().lob,{hold:true,list:["+"+rep+" Ruf"],actions:[{id:"close",label:"Es ist mir eine Ehre"}]})}
  else{t.frei--;q.gast=null;closeDrawer();Talk.say(q.name,portrait(q),pick(["Ich? Ein Ehrengast? Sag das bitte noch einmal, wenn meine Frau dabei ist.","Nein. Aber ich verbeuge mich gern zurück."],shop.day+t.frei)+(t.frei?"":" "))}
  dailyGoal();save();updateHUD();return true;
 }
 const noteHTML=q=>{const see=observe(q),t=today();return (see?'<p class="caption"><b>Du siehst:</b> '+see+'</p>':"")+(t?.id==="besuch"&&q.gast&&!t.klar&&t.frei>0&&nearOrder(q.uid)&&arrived(q.uid)?uiButton("ehrengast:"+q.uid,"♛ Als hohen Besuch begrüßen",false,"block secondary")+'<p class="caption">'+(t.frei===2?"Du kannst dich einmal irren.":"Dein letzter Versuch.")+" Die Bestellung bleibt.</p>":"")};
 // ---------- Topf im Regen ----------
 function pour(id){
  const t=today();if(t?.id!=="regen"||shop.evening||drawer!=="regentopf"||t.pot>=3||!ITEMS[id]||avail(id)<1||t.gaeste.every(g=>g.satt))return false;
  if(bag(id)>0)changeBag(id,-1);else shop.stock[id]--;t.pot++;const e=effectsOf(id),now=t.gaeste.filter(g=>!g.satt&&e.includes(g.trait));
  for(const g of now){g.satt=true;shop.rep++}
  const all=t.gaeste.every(x=>x.satt);if(all){s.rp+=12;s.gold+=15+10*tier();amountLedger("income",15+10*tier())}
  t.wort=now.length?now.map((g,i)=>g.name+": „"+SATT[i%SATT.length]+"“").join(" ")+(all?" Zum Abschied legen sie zusammen: +"+(15+10*tier())+" Gold, +12 Forschung.":""):"Alle probieren höflich. Niemand nimmt nach.";
  for(const g of now){const i=t.gaeste.indexOf(g);world?.particle?.(GUEST[i][0],GUEST[i][1]-20,"♥ +1 Ruf","#ffb3a0")}
  window.alchemistPlayEffect?.("collect");log("Topf im Regen: "+ITEMS[id].name+" · "+now.length+" von "+t.gaeste.length+" versorgt.");dailyGoal();save();updateHUD();renderDrawer(true);return true;
 }
 function potHTML(){
  const t=today();if(t?.id!=="regen")return '<div class="empty">Der Topf ist leer und sauber.</div>';const done=t.gaeste.every(g=>g.satt),list=ITEMS.filter(r=>avail(r.id)>0);
  return '<p>Ein Elixier im heißen Wasser reicht für alle. Es hilft nur denen, die genau diese Wirkung brauchen.</p>'+t.gaeste.map(g=>'<div class="selected-order"><img class="customer-avatar" src="'+Characters.src(g.name)+'" alt=""><div><h3>'+g.name+(g.satt?" ✓":"")+'</h3><p>„'+(g.satt?pick(SATT,hash(g.name)):pick(NASS[g.trait],hash(g.name+shop.day)))+'“</p></div></div>').join("")+(t.wort?'<p class="story-clue" role="status">'+t.wort+'</p>':"")+
   (done?uiButton("close","Zurück an die Theke",false,"block"):t.pot>=3?'<p class="caption">Der Topf ist voll. Die anderen trocknen auch so.</p>':'<h3>Was kommt in den Topf?</h3><p class="caption">Noch '+quantityLabel(3-t.pot,"Elixier passt","Elixiere passen")+' hinein.</p>'+(list.map(r=>row(r.icon,r.name+" ×"+avail(r.id),effectText(r.id),uiButton("topf:"+r.id,"In den Topf",false,"small"))).join("")||'<p class="empty">Du hast gerade kein Elixier. Der Regen hat Zeit.</p>'));
 }
 const GUEST=[[1135,905],[1250,930],[1352,898]],POT=[1243,868];
 const wet=()=>{const t=world&&!world.inCourtyard&&!shop.evening&&!Mission.active(shop)&&!MissionUI.waiting()?today():null;return t?.id==="regen"?t:null};
 // ---------- Fenster für Entscheidungen ----------
 function html(q){
  const ready=arrived(q.uid),close=nearOrder(q.uid),short=q.kunde!=="rat"&&avail(q.item)<q.qty,can=ready&&close&&!shop.evening;
  return '<div class="selected-order"><img class="customer-avatar" src="'+portrait(q)+'" alt=""><div><h3>'+q.name+'</h3><span class="customer-status">'+(ready?"Wartet auf deine Antwort":"Kommt herein")+' · <span data-patience="'+q.uid+'">'+patienceText(q)+'</span></span><small class="customer-trait">'+LABEL[q.kunde]+'</small></div></div><p class="wish-text">„'+speech(q)+'“</p>'+noteHTML(q)+
   (q.kunde==="rat"?"":'<div class="order-detail"><div class="kv"><span>'+ITEMS[q.item].icon+" "+ITEMS[q.item].name+" ×"+q.qty+'</span><b>'+avail(q.item)+' vorrätig</b></div></div>')+
   (!close?uiButton("customer:"+q.uid,"Zum Kunden gehen",false,"block"):options(q).map(o=>row("›",o.label,o.note,uiButton("kunde:"+q.uid+":"+o.id,o.can?"So machen":"Nicht genug Ware",!can||!o.can,"small"))).join(""))+(close&&short&&!shop.evening?orderAction(q):"")+(close?uiButton("decline:"+q.uid,"Heute nicht",false,"small ghost"):"");
 }
 // ---------- Ankündigungen ----------
 const tomorrowHTML=()=>{const d=TAGE[dayId(shop.day+1)];return d&&shop.evening&&!OFF()?'<div class="story-card"><span class="eyebrow">MORGEN</span><h3>'+d.icon+" "+d.name+'</h3><p>'+d.morgen+'</p></div>':""};
 const due=()=>state().later.filter(x=>["rest","schuld"].includes(x.k));
 function card(){
  if(OFF())return "";const t=shop.evening?null:today(),d=t&&TAGE[t.id],list=due();
  return (d?'<article class="story-card"><span class="eyebrow">HEUTE</span><h3>'+d.icon+" "+d.name+'</h3><p>'+(t.id==="besuch"?visitor().brief:d.heute)+'</p>'+(t.id==="regen"?uiButton("zumtopf","Zum Topf gehen",false,"block secondary"):"")+'</article>':"")+
   (list.length?'<article class="story-card"><span class="eyebrow">DEIN NOTIZBUCH</span>'+list.map(x=>'<p>'+x.name+" · "+(x.k==="schuld"?"schuldet dir "+n(x.gold)+" Gold":"holt "+x.qty+" × "+ITEMS[x.item].name+" ab")+" · Tag "+Math.max(x.day,shop.day)+'</p>').join("")+'</article>':"");
 }
 function arrival(x){
  const k=state(),i=x.v%3,list=[];k.later.splice(k.later.indexOf(x),1);
  if(x.k==="karte"){s.rp+=8;list.push("+8 Forschung");Talk.say("Post","",ANKUNFT.karte[0],{hold:true,list,actions:[{id:"close",label:"Typisch Otto"}]})}
  else{if(i===0){s.rp+=20+5*tier();list.push("+"+(20+5*tier())+" Forschung")}else if(i===1){const g=30+30*tier();s.gold+=g;amountLedger("income",g);list.push("◈ "+g+" Gold")}else{const m=unlocked(5)?5:1,q=6+2*tier();s.materials[m]+=q;list.push("+"+q+" "+M[m].name)}
   Talk.say("Das Päckchen","",ANKUNFT.paket[i],{hold:true,list,actions:[{id:"close",label:"Aha"}]})}
  save();updateHUD();return true;
 }
 function watch(){
  if(OFF()||!world||world.inCourtyard||drawer||Talk.current||shop.evening||shop.day<FROM||storyPause()||sceneOpen()||document.hidden)return;
  const t=today();
  if(t&&!t.told&&shop.dayElapsed>1200){t.told=true;
   if(t.id==="markt")Talk.say("Nahla",Characters.src("Nahla"),"Hörst du die Trommel? Wandermarkt! Ich gehe einmal laut durch die Menge. Was soll ich für dich ausrufen?",{hold:true,actions:[{id:"laden-handel",label:"Hier darf man handeln"},{id:"laden-rat",label:"Hier gibt es guten Rat",second:true}]});
   else if(t.id==="regen")Talk.say("Dauerregen","",t.gaeste.map(g=>g.name).join(", ").replace(/, ([^,]*)$/," und $1")+" stehen tropfend im Laden. Jemand hat den alten Topf gefunden und Wasser aufgesetzt.",{hold:true,actions:[{id:"laden-topf",label:"Zum Topf gehen"},{id:"close",label:"Später",second:true}]});
   else Talk.say("Ein Brief ohne Absender","",visitor().brief,{hold:true,actions:[{id:"close",label:"Ich halte die Augen offen"}]});
   save();return}
  if(shop.dayElapsed>25000&&!shop.queue.some(q=>arrived(q.uid))){const x=state().later.find(x=>x.day<=shop.day&&["paket","karte"].includes(x.k));if(x)arrival(x)}
 }
 const toPot=()=>{closeDrawer();if(world?.inCourtyard){world.goto("return");return}if(wet())MissionUI.touch("regentopf")};
 Extend.save("kunden",fresh,normalize);
 Extend.on("tick",watch);Extend.on("dayStart",today);
 Extend.action("kunde",(id,all)=>{const [,uid,o]=all.split(":");if(drawer==="customer"&&uid===selectedUid)choose(uid,o)});
 Extend.action("ehrengast",id=>{if(drawer==="customer"&&id===selectedUid)greetGuest(id)});
 Extend.action("topf",id=>pour(Number(id)));Extend.action("zumtopf",toPot);
 Extend.talk("laden-",id=>{const t=today();Talk.close();if(id==="topf"){toPot();return}if(t?.id==="markt"&&!t.ruf&&["handel","rat"].includes(id)){t.ruf=id;save();toast(id==="handel"?"Nahla ruft: „Hier darf man handeln!“":"Nahla ruft: „Hier gibt es guten Rat!“")}});
 Extend.drawer("regentopf","Der Topf auf dem Feuer",potHTML);
 Extend.card(card);
 Extend.spots(()=>{const t=wet();return t?[{id:"regentopf",x:POT[0],y:POT[1]+8,w:96,h:96,label:"Topf auf dem Feuer",run:()=>openDrawer("regentopf")}]:[]});
 Extend.goal(()=>{const t=wet();return t&&!shop.dayRewarded&&t.pot<3?{icon:"≋",title:"Nasse Gäste versorgen",detail:"Auf dem Feuer steht ein Topf für alle.",action:"zumtopf",button:"Zum Topf",first:!shop.queue.some(q=>arrived(q.uid))}:null});
 // Zeichen über Leuten, die eine Antwort brauchen, dazu Regenrunde und Wimpel.
 const still=()=>typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function bubble(c,p,sign,t){const y=p.y-176-(still()?0:Math.abs(Math.sin(t/420))*5),g=world.customerSignGeometry(p);if(!g.visible||g.dir)return;const x=g.x+g.bw/2+17;c.save();c.fillStyle="#1d140dcc";c.beginPath();c.arc(x,y+33,17,0,7);c.fill();c.fillStyle="#fff4d4";c.beginPath();c.arc(x,y+31,16,0,7);c.fill();c.strokeStyle="#b0793a";c.lineWidth=2.5;c.stroke();c.fillStyle="#7a3b1f";c.font="bold 21px AlchText,sans-serif";c.textAlign="center";c.fillText(sign,x,y+38);c.restore()}
 function pot(c,t){const [x,y]=POT,f=still()?0:t;c.save();c.fillStyle="#0006";c.beginPath();c.ellipse(x,y,46,12,0,0,7);c.fill();
  const glow=c.createRadialGradient(x,y-12,4,x,y-12,80);glow.addColorStop(0,"rgba(255,160,70,.5)");glow.addColorStop(1,"rgba(255,160,70,0)");c.fillStyle=glow;c.fillRect(x-80,y-92,160,160);
  c.strokeStyle="#4a2f1b";c.lineWidth=9;c.lineCap="round";for(const [a,b] of [[-26,20],[26,-20]]){c.beginPath();c.moveTo(x+a,y-2);c.lineTo(x+b,y-12);c.stroke()}
  for(let i=0;i<5;i++){const h=15+Math.sin(f/130+i*2)*5,fx=x-20+i*10;c.fillStyle=i%2?"#ffb54d":"#ff7e35";c.beginPath();c.moveTo(fx-6,y-9);c.quadraticCurveTo(fx-4,y-9-h*.6,fx,y-9-h);c.quadraticCurveTo(fx+5,y-9-h*.5,fx+6,y-9);c.fill()}
  c.strokeStyle="#241a14";c.lineWidth=5;c.beginPath();c.moveTo(x-46,y+2);c.lineTo(x-4,y-98);c.moveTo(x+46,y+2);c.lineTo(x+4,y-98);c.stroke();c.lineWidth=2.5;c.beginPath();c.moveTo(x,y-96);c.lineTo(x,y-66);c.stroke();
  const m=c.createLinearGradient(x-30,0,x+30,0);m.addColorStop(0,"#1c1a1c");m.addColorStop(.35,"#5d5a5c");m.addColorStop(1,"#151315");c.fillStyle=m;c.beginPath();c.moveTo(x-30,y-58);c.bezierCurveTo(x-36,y-16,x+36,y-16,x+30,y-58);c.closePath();c.fill();c.fillStyle="#2b2729";c.beginPath();c.ellipse(x,y-58,31,9,0,0,7);c.fill();const n=today()?.pot||0;c.fillStyle=["#7fa9b4","#8fd0a4","#e0b25f","#c98fd0"][n];c.beginPath();c.ellipse(x,y-58,25,6,0,0,7);c.fill();
  for(let i=0;i<5;i++){const k=((f/1900)+i/5)%1;c.fillStyle="rgba(235,240,235,"+(.3*(1-k))+")";c.beginPath();c.arc(x-12+i*6+Math.sin(k*5+i)*8,y-66-k*52,5+k*9,0,7);c.fill()}c.restore()}
 Extend.people("shop",()=>{
  if(!world||world.inCourtyard)return [];const out=[];
  for(const q of shop.queue){const p=world.npc.get(q.uid),sign=open(q)?SIGN[q.kunde]:q.folge?"↺":"";if(p&&sign)out.push({y:p.y+.5,prop:(c,t)=>bubble(c,p,sign,t)})}
  const t=wet();if(t){t.gaeste.forEach((g,i)=>out.push({name:g.name,x:GUEST[i][0],y:GUEST[i][1],dir:i===2?"west":"south",moving:false,guest:true}));out.push({y:POT[1],prop:pot})}
  return out});
 Extend.draw("shopFloor",(c,t)=>{
  if(shop.evening||today()?.id!=="markt")return;const col=["#c8553d","#e0b25f","#4f8f7a","#7c6ab0"];c.strokeStyle="#d9c08a";c.lineWidth=2.5;
  for(const [a,b,y] of [[300,672,905],[864,1236,905]]){c.beginPath();c.moveTo(a,y);c.quadraticCurveTo((a+b)/2,y+34,b,y-8);c.stroke();for(let i=0;i<9;i++){const u=(i+.5)/9,x=a+(b-a)*u,yy=(1-u)*(1-u)*y+2*u*(1-u)*(y+34)+u*u*(y-8),s=still()?0:Math.sin(t/500+i)*3;c.fillStyle=col[i%4];c.beginPath();c.moveTo(x-13,yy-1);c.lineTo(x+13,yy-1);c.lineTo(x+s,yy+27);c.closePath();c.fill();c.fillStyle="#ffffff30";c.fillRect(x-12,yy,24,3)}}});
 Extend.test("Kundentypen zeigen",()=>{s.onboarding.step=INTRO_COUNT;shop.day=Math.max(5,shop.day);shop.evening=false;const k=state();k.testAlle=((k.testAlle??-1)+1)%TYPES.length;for(const r of ITEMS.slice(0,6))if(avail(r.id)<4)shop.stock[r.id]+=4;shop.queue=[];k.n|=1;k.last=TYPES.filter((_,i)=>i!==k.testAlle);spawnCustomer();closeDrawer();updateHUD()});
 for(const [id,day] of [["markt",17],["regen",13],["besuch",19]])Extend.test("Ladentag: "+TAGE[id].name,()=>{s.onboarding.step=INTRO_COUNT;shop.evening=false;shop.day=day;shop.dayElapsed=0;shop.dayRewarded=false;shop.queue=[];state().tag=null;chooseDayGoal(day,shop.rep);today();closeDrawer();Talk.close();updateHUD()});
 return {FROM,TYPES,TAGE,LABEL,fresh,normalize,state,today,dayId,goalFor,goalLabel,goalProgress,pace,dress,open,title,label,speech,observe,options,outcome,choose,after,html,noteHTML,greetGuest,pour,tomorrowHTML,bonusWait,later,gold,watch,due};
})();
