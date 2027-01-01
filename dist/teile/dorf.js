"use strict";
// Alltag im Dorf: Plätze nach Tageszeit und Wetter, belauschte Gespräche und drei eigene Geschichten.
// Nichts hat eine Frist, nichts kostet Ruf. Gezeichnet wird in dorfbild.js.
const DORF_ALLTAG={
 // x,y = Füße. act = was die Person in der Hand hat. walk = geht auf dieser Strecke auf und ab.
 Nahla:{
  morgen:[{x:225,y:468,act:"sortieren",say:"Ich sortiere nach Duft. Was niest, kommt nach hinten."},{x:400,y:500,act:"kehren",say:"Ich fege jeden Morgen. Jeden Morgen liegt ein Blatt mehr da als Bäume."}],
  mittag:[{x:325,y:470,act:"wiegen",say:"Mittags wiege ich nach. Die Waage lügt nicht. Sie übertreibt nur."},{x:225,y:468,act:"sortieren",say:"Lavendel links, Thymian rechts. Was in der Mitte liegt, sucht sich seinen Platz selbst."}],
  nachmittag:[{x:170,y:640,act:"giessen",say:"Die Blumen gehören niemandem. Deshalb gieße ich sie."},{x:325,y:470,act:"wiegen",say:"Nachmittags kaufen die Leute, was sie morgens vergessen haben. Zwiebeln, meistens. Und Entschuldigungen."}],
  abend:[{x:300,y:640,act:"zaehlen",say:"Ich zähle die Münzen draußen. Drinnen sind es immer weniger."},{x:400,y:500,act:"kehren",say:"Abends fege ich zur anderen Seite. Damit der Staub gerecht verteilt ist."}],
  regen:[{x:300,y:440,act:"wiegen",say:"Komm unters Dach. Nass zahlst du genauso viel, aber du tropfst auf die Kamille."}],
  fest:[{x:640,y:700,act:"laterne",say:"Ich habe mir vorgenommen, heute nichts zu verkaufen. Es ist schwerer, als es aussieht."}]},
 Bran:{
  morgen:[{x:1120,y:462,act:"haemmern",say:"Morgens wird gehämmert. Dann sind alle wach und können sich beschweren."},{x:1190,y:560,act:"saegen",say:"Die Säge singt heute hoch. Das gibt Wetter. Oder ein kürzeres Brett."}],
  mittag:[{x:960,y:440,act:"leiter",say:"Die Leiter steht. Ich stehe auch. Mehr passiert vor dem Essen nicht."},{x:1190,y:560,act:"saegen",say:"Mittagspause. Ich säge nur noch aus Freude."}],
  nachmittag:[{x:1290,y:480,act:"kisten",say:"Vier Kisten. Drei sind für dich, falls du je anbaust. Die vierte ist schon voll mit Ausreden."},{x:1120,y:462,act:"haemmern",say:"Der Nagel war krumm. Jetzt ist er gerade, und der Hammer ist krumm."}],
  abend:[{x:1060,y:700,act:"spiel",say:"Ich spiele gegen Lior. Er erklärt seine Züge. Alle. Auch meine."},{x:1290,y:480,act:"laterne",say:"Feierabend. Ich höre noch ein bisschen dem Holz zu. Es arbeitet ja weiter."}],
  regen:[{x:1130,y:440,act:"haemmern",say:"Unter meinem Dach ist es trocken. Das sagt ein Baumeister nicht ohne Stolz."}],
  fest:[{x:1110,y:690,act:"laterne",say:"Den Stand habe ich gebaut. Falls er heute Abend umfällt, war es Lior."}]},
 Lior:{
  morgen:[{x:160,y:760,act:"sammeln",say:"Morgens sind die Kräuter noch ehrlich. Ab zehn wollen sie alle gepflückt werden."},{x:330,y:700,act:"karte",say:"Ich zeichne das Dorf. Es hält nicht still, aber ich bin geduldig."}],
  mittag:[{x:450,y:720,walk:[340,590],act:"",say:"Ich gehe eine Abkürzung. Man sieht es ihr nicht an."},{x:470,y:610,act:"lesen",say:"Ich lese. Das Buch ist schlecht, aber es riecht hervorragend."}],
  nachmittag:[{x:470,y:610,act:"lesen",say:"Hier steht, Schnecken hätten tausende Zähne. Seitdem gehe ich anders über die Wiese."},{x:330,y:700,act:"karte",say:"Auf der Karte fehlt noch dein Laden. Ich komme immer daran vorbei, bevor ich den Stift finde."}],
  abend:[{x:1190,y:700,act:"",say:"Bran schweigt beim Spielen. Ich gleiche das aus."},{x:1340,y:470,act:"laterne",say:"Abends stehe ich gern am Tor. Dann sieht es so aus, als käme ich gerade zurück."}],
  regen:[{x:420,y:620,act:"karte",say:"Das Papier wellt sich. Jetzt hat das Dorf endlich Berge."}],
  fest:[{x:400,y:720,act:"laterne",say:"Ich habe einen Vortrag über Licht vorbereitet. Alle haben plötzlich Durst."}]},
 Mira:{
  morgen:[{x:1350,y:760,act:"blumen",say:"Diese hier hat heute als Erste aufgemacht. Ich habe allen anderen gesagt, das ist kein Wettrennen."}],
  mittag:[{x:1080,y:800,walk:[960,1230],act:"blumen",say:"Ich gehe nur so weit, wie der Schatten reicht. Mittags ist das kurz."},{x:1350,y:760,act:"blumen",say:"Ich warte auf eine Biene. Sie weiß nichts davon."}],
  nachmittag:[{x:1050,y:600,act:"blumen",say:"Ich habe hier etwas vergessen. Ich weiß nur nicht mehr, ob gestern oder morgen."},{x:560,y:800,act:"blumen",say:"Wenn man lange auf einen Stein schaut, schaut er weg. Ich habe gewonnen."}],
  abend:[{x:1030,y:610,act:"laterne",say:"Ich habe die Laterne nur dabei, falls jemand anderes Angst bekommt."}],
  regen:[{x:1090,y:780,act:"blatt",say:"Das Blatt ist geliehen. Der Busch weiß Bescheid."}],
  fest:[{x:1230,y:780,act:"laterne",say:"Ich habe nachgezählt. Es sind mehr Lichter als Leute. Irgendwer ist also noch unterwegs."}]}
};
// Wer den Laden besucht, hat auch ein Leben davor. Höchstens zwei Gäste zugleich.
const DORF_GAESTE=[
 {name:"Yara",phase:["morgen"],when:()=>Folk.person("yara").step>=2,act:"brot",at:[[500,560],[600,640],[540,820]],lines:()=>[
  [Folk.has("bread"),"Dein Korb steht schon bei dir. Der hier ist für alle, die behaupten, sie hätten keinen Hunger."],
  [Folk.person("yara").choice===0,"Seit alle es wissen, probieren sie mein Brot vor mir. Und sagen mir, wonach es schmeckt. Einer sagte: nach Dienstag."],
  [true,"Das Dorf geht morgens auf wie ein Teig. Erst passiert lange nichts, und dann steht es überall im Weg."]]},
 {name:"Tarek",phase:["mittag"],when:()=>Folk.person("tarek").step>=2,act:"briefe",at:[[600,660],[540,820],[1040,660]],lines:()=>[
  [Folk.person("tarek").choice===0,"Bran hat ein Schild: Vorsicht, … Stufe. Gelesen! Erst danach gefallen."],
  [Folk.has("harbour"),"Der Hafenmeister grüßt. Er sagt es kürzer, aber … genau."],
  [true,"Drei Briefe, ein Dorf, zwei Beine. Das geht auf. Fast … genau."]]},
 {name:"Dorian",phase:["nachmittag"],when:()=>Mission.done(shop)&&shop.day%2===1&&!Mission.visiting(shop),act:"",at:[[960,780],[540,820]],lines:()=>[
  [true,"Ilvi zeigt mir jeden Stein einzeln. Ich zähle sie nur einmal. Für jeden zweiten bleibe ich länger stehen."],
  [true,"Früher bin ich um den Platz gefahren. Jetzt gehe ich darüber. Er ist größer, als er von oben aussieht."]]},
 {name:"Ilvi",phase:["nachmittag"],when:()=>Mission.done(shop)&&shop.day%2===1&&!Mission.visiting(shop),act:"",at:[[1070,780],[650,820]],lines:()=>[
  [shop.mission?.flower==="blossom","Wenn es ganz still ist, läutet sie noch. Papa sagt, das sind seine Ohren. Ich lasse ihm das."],
  [true,"Ich springe nur auf die hellen Steine. Die dunklen schlafen."],
  [true,"Bran hat mir ein Brett geschenkt. Es ist noch nichts. Das ist das Beste daran."]]},
 {name:"Celia",phase:["mittag","nachmittag"],when:()=>Folk.person("celia").step>=1&&shop.day%3===2,act:"briefe",at:[[880,446],[960,780]],lines:()=>[
  [Folk.has("notice"),"Der Anschlag da ist von mir. Ich habe „dringend“ gestrichen. Jetzt kommen alle sofort."],
  [true,"Am Brett hängt ein Zettel ohne Text. Er hängt am längsten. Ich bin etwas neidisch."]]},
 {name:"Noor",phase:["abend"],when:()=>Folk.person("noor").step>=1,act:"laterne",at:[[620,640],[560,820],[960,780]],lines:()=>[
  [!!shop.cases?.done?.kerze,"Zehn Straßen. Alles ruhig. Heute stimmt es sogar."],
  [Folk.person("noor").choice===0,"Tagsüber ist das mein Platz. Abends schaue ich nur nach, ob er noch da ist."],
  [true,"Ich fange hier an und höre hier auf. Dazwischen pfeife ich. Das gehört nicht zum Dienst. Das gehört mir."]]}
];
// Gespräche, die man mithören kann. Jede Reihe wächst über Wochen und hinterlässt etwas auf dem Platz.
const DORF_REIHEN={
 markise:{title:"Das Dach, das tropft",pair:["Nahla","Bran"],at:[[290,475],[410,475]],folgen:[
  [["Nahla","Es tropft durch mein Dach."],["Bran","Ich komme morgen."],["Nahla","Das hast du gestern gesagt."],["Bran","Gestern stimmte es auch."]],
  [["Nahla","Da sitzt jetzt ein Flicken. Mitten auf dem Dach."],["Bran","Ja."],["Nahla","Das Loch ist links."],["Bran","Heute früh war es noch in der Mitte."]],
  [["Nahla","Drei Flicken, Bran. Und es tropft."],["Bran","Wohin?"],["Nahla","Genau in meinen Tee."],["Bran","Dann weiß es, was es will."]],
  [["Bran","Da ist kein Loch mehr. Ich war auf jeder Latte."],["Nahla","Und was tropft dann?"],["Bran","Vielleicht der Regen von neulich."],["Nahla","Hör hin. Die Sonne scheint, und es tropft."]],
  [["Nahla","Es ist still. Was hast du gemacht?"],["Bran","Eine Schale hingestellt. Und gesagt: Die ist für dich."],["Nahla","Und?"],["Bran","Morgens ist sie leer."]]]},
 bank:{title:"Eine Bank für alle, die stehen",pair:["Bran","Mira"],at:[[1120,710],[1310,710]],folgen:[
  [["Bran","Das wird eine Bank."],["Mira","Für wen?"],["Bran","Für alle, die stehen."],["Mira","Ich stehe gern."],["Bran","Dann für die anderen."]],
  [["Mira","Sie hat nur drei Beine."],["Bran","Das vierte kommt noch."],["Mira","Woher?"],["Bran","Aus demselben Holz. Es muss sich nur entscheiden, wie lang es ist."]],
  [["Bran","Vier Beine. Und sie wackelt."],["Mira","Vielleicht wackelt der Platz."],["Bran","Den Platz habe ich gepflastert."],["Mira","Ja."]],
  [["Mira","Ich habe dir einen Stein mitgebracht. Flach. Er lag im Weg."],["Bran","Unter welches Bein?"],["Mira","Das weiß der Stein."],["Bran","Hm. Er passt."]],
  [["Bran","Fertig. Setz dich."],["Mira","Da sitzt schon jemand."],["Bran","Da ist niemand."],["Mira","Dann lassen wir ihm den Platz am Rand."]]]},
 schnecke:{title:"Gunda überquert den Platz",pair:["Lior","Mira"],at:[[290,790],[420,790]],folgen:[
  [["Lior","Ich habe ihr einen Strich vor die Nase gezogen. Zur Beobachtung."],["Mira","Sie heißt Gunda."],["Lior","Man gibt einer Schnecke keinen Namen."],["Mira","Sie hieß schon vorher so."]],
  [["Lior","Vierzig Fingerbreit in zwei Tagen. Davon zehn zurück."],["Mira","Vielleicht hatte sie etwas vergessen."]],
  [["Lior","Sie hat meinen Strich gefressen. Die ganze Kreide."],["Mira","Dann gibt es jetzt keinen Anfang mehr."],["Lior","Und ohne Anfang?"],["Mira","Ist sie schon immer unterwegs."]],
  [["Mira","Gunda steht seit heute früh."],["Lior","Sie ruht."],["Mira","Sie schaut zum Wald."],["Lior","Schnecken sehen kaum weiter als einen Daumen."],["Mira","Deshalb steht sie ja."]],
  [["Lior","Ziel! Ich habe drei Seiten Zahlen."],["Mira","Und was hast du gelernt?"],["Lior","Dass ich wochenlang nichts verpasst habe."],["Mira","Das weiß Gunda schon länger."]]]},
 kraut:{title:"Ein Kraut ohne Namen",pair:["Nahla","Lior"],at:[[200,620],[330,620]],folgen:[
  [["Lior","Das hier steht in keinem Buch."],["Nahla","Gestern stand es auch nicht in meinem Korb. Drei Kupfer."],["Lior","Du weißt doch gar nicht, was es ist!"],["Nahla","Deshalb nur drei."]],
  [["Lior","Es dreht sich nach Stimmen. Nicht nach dem Licht."],["Nahla","Dann rede leiser. Es wächst schon auf meine Seite."]],
  [["Nahla","Seit das Kraut da steht, feilscht keiner mehr."],["Lior","Es beruhigt."],["Nahla","Es hört zu. Das ist schlimmer."]],
  [["Lior","Ich habe ihm einen Namen gegeben: Nahlas Vorlaut."],["Nahla","Das ist kein Name für eine Pflanze."],["Lior","Sie hat genickt."]],
  [["Nahla","Heute früh hat es geblüht. Genau so lange, bis ich jemanden holen wollte."],["Lior","Welche Farbe?"],["Nahla","Die gibt es nicht."],["Lior","Ich schreibe: gibt es nicht."]]]}
};
// Was der Spieler getan hat, spricht sich herum. Jedes dieser Gespräche gibt es einmal.
const DORF_ECHO=[
 {id:"ilvi",pair:["Nahla","Bran"],when:()=>Mission.done(shop),lines:[["Nahla","Dorians Mädchen ist wieder wach."],["Bran","Ich weiß. Sie ist über meine Werkbank gelaufen."],["Nahla","Über die Werkbank?"],["Bran","Längs."]]},
 {id:"tafel",pair:["Nahla","Bran"],when:()=>shop.cases?.done?.glaeser==="tell",lines:[["Bran","Ich lese die Tafel jetzt jeden Morgen."],["Nahla","Da steht nur ein Name mehr."],["Bran","Ja. Aber sie steht gerader. Und ich habe sie nicht angefasst."]]},
 {id:"stille",pair:["Nahla","Bran"],when:()=>shop.cases?.done?.glaeser==="keep",lines:[["Nahla","Auf der Tafel fehlt noch immer ein Name. Ich glaube, der Laden weiß, welcher."],["Bran","Läden reden nicht."],["Nahla","Eben."]]},
 {id:"kerze",pair:["Nahla","Lior"],when:()=>!!shop.cases?.done?.kerze,lines:[["Lior","Noor bleibt jetzt jede Nacht vor dem Laden stehen. Und summt."],["Nahla","Dann schläfst du endlich?"],["Lior","Nein. Aber ich liege viel freundlicher wach."]]},
 {id:"brot",pair:["Nahla","Mira"],when:()=>Folk.has("bread"),lines:[["Mira","Bei Yara riecht es wieder nach etwas."],["Nahla","Nach Brot."],["Mira","Nein. Nach Yara."]]},
 {id:"ruf",pair:["Nahla","Bran"],when:()=>shop.rep>=25,lines:[["Nahla","Heute haben drei Fremde nach dem Laden gefragt."],["Bran","Was hast du gesagt?"],["Nahla","Immer der Nase nach. Zwei kamen zurück und haben Zwiebeln gekauft."]]}
];
const DORF_ECHO_AT={Bran:DORF_REIHEN.markise.at,Lior:DORF_REIHEN.kraut.at,Mira:DORF_REIHEN.kraut.at};
// Drei eigene Geschichten. need = Vertrauen, ab dem die Person weitererzählt; wait = Tage Abstand.
const DORF_LEUTE={
 Nahla:{role:"Rohstoffhändlerin",mag:"klärt",steps:[
  {need:2,note:"Stellt jeden Morgen einen Korb hin, den sie nicht verkauft.",text:["Der Korb mit dem Tuch? Der ist nicht zu verkaufen.","Frag mich nach Mondmoos. Da kenne ich mich aus."]},
  {need:5,wait:1,note:"Ihre Schwester Sefa fuhr vor zwölf Jahren mit den Flusshändlern fort.",text:["Meine Schwester Sefa ist vor zwölf Jahren mit den Flusshändlern fort. Sie sagte: Stell mir einen Korb hin, ich komme zum Markt zurück.","Welchen Markt sie meinte, hat sie nicht gesagt."]},
  {need:8,wait:1,note:"Hat ihrer Schwester endlich geschrieben.",wish:"klärt",text:["Ich will ihr schreiben. Jedes Jahr fange ich an, und jedes Jahr wird es eine Preisliste.","Hast du etwas, das den Kopf klärt?"],yes:"Oh. Da steht ja gar kein Preis. Da steht nur: Du fehlst.",no:"Das hilft bestimmt gegen irgendetwas. Behalte es. Ich brauche etwas, das klärt."},
  {need:10,wait:1,note:"Hat dich gefragt, was mit dem Korb werden soll.",text:["Der Brief ist fertig. Jetzt ist er mir zu kurz.","Schicke ich ihn ab? Oder fülle ich den Korb endlich für Leute, die da sind?"],options:["Schick den Brief ab","Füll den Korb für andere"],answer:["Gut. Der nächste Kahn fährt heute. Wenn ich zögere, schieb mich.","Für die, die da sind. Das hätte ich auch elf Jahre früher haben können."]},
  {need:0,wait:3,note:["Sefa schreibt zurück. Der Korb trägt jetzt ein blaues Tuch.","Der Korb gehört jetzt allen, denen gerade etwas fehlt."],text:[["Antwort! Sefa schreibt: Zwölf Jahre? Ich dachte, drei. So ist sie.","Sie schickt ein blaues Tuch. Und ab jetzt schickt sie immer etwas mit. Ein Teil davon ist für dich."],["Der Korb war heute schon mittags leer. Darin lag ein Zettel: War gut. Bringe morgen Eier.","Weißt du, was Eier kosten? Nichts, anscheinend."]]}],
  treat:["Sefa hat wieder etwas mitgeschickt. Ohne Absender, ohne Gruß, ohne Preis. Ich erkenne ihre Knoten.","Wer aus dem Korb nimmt, fragt, wer ihn ausgedacht hat. Ich zeige dann in deine Richtung."],
  gern:["Das riecht, als hätte jemand die Luft sortiert. Genau meins.","Klar wie ein Preis, den keiner bestreitet. Danke dir."],danke:["Für mich? Ich suche noch nach dem Haken. Es gibt keinen? Merkwürdig. Schön.","Geschenkt. Das Wort muss ich erst wieder üben."]},
 Bran:{role:"Baumeister",mag:"wärmt",steps:[
  {need:2,note:"Baut an einer Tür, zu der es kein Haus gibt.",text:["Die Tür an der Wand? Die gehört noch zu keinem Haus.","Frag nicht weiter. Ich habe Nägel im Mund."]},
  {need:5,wait:1,note:"Hat jede Tür im Dorf gebaut, nur keine eigene.",text:["Ich habe in diesem Dorf jede Tür gebaut. Nur keine, hinter der ich wohne.","Ich schlafe auf der Werkbank. Sie ist sehr ordentlich gehobelt."]},
  {need:8,wait:1,note:"Arbeitet nachts mit klammen Fingern an der Tür. Jetzt summt die Angel.",wish:"wärmt",text:["Nachts arbeite ich an der Tür. Sie soll klingen, wenn man nach Hause kommt.","Aber meine Finger sind klamm. Hast du etwas, das wärmt?"],yes:"Ah. Jetzt gehorchen sie wieder. Hörst du? Die Angel summt.",no:"Nett gemeint. Aber davon werden meine Finger nur nass. Ich brauche etwas, das wärmt."},
  {need:10,wait:1,note:"Hat dich gefragt, wohin die Tür gehört.",text:["Die Tür ist fertig. Zweimal gemessen.","Baue ich mir ein Haus darum? Oder lasse ich sie frei auf dem Platz stehen, damit jeder einmal nach Hause kommen kann?"],options:["Bau dir ein Haus","Lass sie auf dem Platz"],answer:["Ein Haus. Für mich. Dann muss ich ja Vorhänge aussuchen.","Eine Tür für alle. Sie wird nirgends hinführen. Das aber ordentlich."]},
  {need:0,wait:3,note:["Wohnt jetzt hinter der Werkstatt. Abends brennt dort Licht.","Seine Tür steht frei auf dem Platz. Man soll vorher anklopfen."],text:[["Ich wohne jetzt hinter der Werkstatt. Gestern habe ich angeklopft, aus Gewohnheit.","Keiner hat geantwortet. Das war schön. Es war ja meine Tür."],["Sie steht. Lior ist schon elfmal hindurchgegangen und behauptet, drüben sei das Licht anders.","Geh ruhig. Aber klopf vorher an."]]}],
  treat:["Ich habe Suppe gekocht. Ich wusste nicht, wie viel man für einen kocht. Jetzt isst das halbe Dorf bei mir und redet über deinen Laden.","Die Leute stehen Schlange vor meiner Tür. Vor einer Tür ohne Haus! Ich sage ihnen, wessen Einfall das war."],
  gern:["Das geht bis in die Daumen. Ich baue dir mal etwas. Ich sage nicht, was.","Warm wie frisch gehobeltes Holz. Du verstehst dein Handwerk."],danke:["Danke. Ich stelle es ins Regal. Das Regal freut sich auch.","Hübsch verkorkt. Das ist saubere Arbeit."]},
 Lior:{role:"Botaniker",mag:"beruhigt",steps:[
  {need:2,note:"Auf seiner Karte ist ein Weg, den er nicht gezeichnet hat.",text:["Ich zeichne eine Karte vom Dorf. Heute früh war darauf ein Weg, den ich nicht gezeichnet habe.","In meiner Handschrift. Nur eiliger."]},
  {need:5,wait:1,note:"Der Weg wächst nachts. Morgens sind Liors Schuhe nass.",text:["Der Weg ist wieder länger geworden. Dabei hatte ich die Karte eingeschlossen.","Den Schlüssel hatte ich heute früh in der Hand. Und nasse Schuhe."]},
  {need:8,wait:1,note:"Geht im Schlaf. Hat eine Nacht lang still gelegen.",wish:"beruhigt",text:["Ich glaube, ich gehe im Schlaf. Ich möchte eine Nacht still liegen und sehen, ob der Weg trotzdem wächst.","Hast du etwas, das beruhigt?"],yes:"Das riecht nach Sonntag. Ich lege mich gleich hin. Also, gleich nach dem Vortrag.",no:"Davon würde ich nur schneller schlafwandeln. Ich brauche etwas, das beruhigt."},
  {need:10,wait:1,note:"Der Weg endet am Gartentor seines alten Lehrers.",text:["Ich habe still gelegen. Der Weg auch. Er endet vor einem Gartentor. Dort wohnte mein Lehrer. Ich bin damals gegangen, ohne mich zu verabschieden.","Zeichne ich den Weg für alle zu Ende? Oder gehe ich ihn einmal allein und falte die Karte zusammen?"],options:["Zeichne ihn für alle","Geh ihn allein"],answer:["Für alle. Dann muss ich leserlich schreiben. Das wird der schwerste Teil.","Allein. Gut. Ich nehme keinen Vortrag mit. Höchstens einen kurzen."]},
  {need:0,wait:3,note:["Der Garten seines Lehrers steht allen offen. Auf dem Platz steht ein Wegweiser.","War am Gartentor. Seitdem schläft er, und eine Blume steht auf dem Platz."],text:[["Der Garten gehört jetzt jedem, der ein Unkraut erkennt. Und jedem, der es lernen will.","Am Tor hing noch sein Hut. Ich habe ihn hängen lassen. Den Wegweiser auf dem Platz habe ich selbst beschriftet."],["Ich war dort. Ich habe dem Tor gesagt, was ich sagen wollte. Vierzig Minuten. Es hat geknarrt.","Seitdem schlafe ich. Diese Blume wuchs in meinem Fußabdruck. Sie steht jetzt hier, damit sie Gesellschaft hat."]]}],
  treat:["Zwei Kinder haben heute Giersch erkannt. Am Geschmack! Ihre Eltern fragen, wo man noch so etwas lernt. Ich sagte: bei dir im Laden.","Die Blume hat Ableger. Sie wachsen alle in dieselbe Richtung. Hier, für deinen Kessel."],
  gern:["Oh, das wird eine stille Stunde. Ich erzähle dir nachher, wie sie war. Ausführlich.","Ganz ruhig. Sogar meine Gedanken stehen Schlange, statt zu drängeln."],danke:["Interessant! Ich werde es erst untersuchen und dann trinken. Oder andersherum.","Ein Geschenk. Ich presse den Korken in mein Kräuterbuch."]}
};
const Dorf=(()=>{
 const NAMES=Object.keys(DORF_ALLTAG),STORY=Object.keys(DORF_LEUTE),ARCS=Object.keys(DORF_REIHEN),TREAT_EVERY=6,ECHO_GAP=2;
 const int=v=>Math.max(0,Math.min(1e6,Math.floor(Number(v)||0)));
 const blank=()=>({trust:0,step:0,next:0,choice:null,talk:0,gift:0,liked:false,treat:0});
 const fresh=()=>({who:{},heard:{},echo:[],day:0,door:0,doorCount:0});
 function normalize(raw){
  const d=fresh();if(!raw||typeof raw!=="object"||Array.isArray(raw))return d;
  for(const n of STORY){const w=raw.who?.[n];if(!w||typeof w!=="object")continue;const o=blank();for(const k of ["trust","next","talk","gift","treat"])o[k]=int(w[k]);o.step=Math.min(5,int(w.step));o.liked=w.liked===true;o.choice=w.choice===0||w.choice===1?w.choice:null;if(o.step>=4&&o.choice===null)o.step=3;if(o.step<4)o.choice=null;d.who[n]=o}
  for(const a of ARCS){const v=Math.min(DORF_REIHEN[a].folgen.length,int(raw.heard?.[a]));if(v)d.heard[a]=v}
  d.echo=[...new Set(Array.isArray(raw.echo)?raw.echo:[])].filter(x=>DORF_ECHO.some(e=>e.id===x));
  for(const k of ["day","door","doorCount"])d[k]=int(raw[k]);return d;
 }
 const state=()=>shop.dorf||(shop.dorf=fresh());
 const who=n=>state().who[n]||(state().who[n]=blank());
 const enabled=()=>!TRAINING_MODE&&!introActive();
 const heard=a=>state().heard[a]||0;
 const end=n=>who(n).step>=5?who(n).choice:null;
 function phase(sh=shop){if(sh.evening)return "abend";const f=(sh.dayElapsed||0)/DAY_LENGTH;return f<.3?"morgen":f<.65?"mittag":"nachmittag"}
 // ---------- Wer steht wo ----------
 const W=92,H=118,box=(x,y,w=W,h=H)=>({l:x-w/2,r:x+w/2,t:y-h,b:y}),hits=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
 const DOOR={x:1395,y:545,w:88,h:120};
 // Freizuhalten: Ankunft und Weg zum Brett, Gedenktafel, Platz des Lichterstands, Brans Tür und Veit.
 function reserved(){const r=[{l:692,r:844,t:0,b:1024},box(560,452,104,120),box(880,644,190,190)];if(end("Bran")===1)r.push(box(DOOR.x,DOOR.y,DOOR.w,DOOR.h));for(const v of CaseUI.villagers())r.push(box(v.x,v.y));return r}
 function pair(){
  if(!enabled()||shop.day<2||Ambience.rainy(shop)||Lights.open()||Night.active(shop)||Mission.active(shop))return null;const d=state();
  if(d.day&&shop.day<d.day+ECHO_GAP)return null;
  const e=DORF_ECHO.find(x=>!d.echo.includes(x.id)&&x.when());
  if(e)return {echo:e.id,pair:e.pair,at:DORF_ECHO_AT[e.pair[1]],lines:e.lines};
  const open=ARCS.filter(a=>heard(a)<DORF_REIHEN[a].folgen.length).sort((a,b)=>heard(a)-heard(b))[0];if(!open)return null;
  const a=DORF_REIHEN[open];return {arc:open,pair:a.pair,at:a.at,lines:a.folgen[heard(open)]};
 }
 function plan(){
  const taken=reserved(),out=[],ph=phase(),fest=Lights.open(),rain=Ambience.rainy(shop);
  const zone=p=>p.walk?{l:p.walk[0]-W/2,r:p.walk[1]+W/2,t:p.y-H,b:p.y}:box(p.x,p.y),add=p=>{taken.push(zone(p));out.push(p)};
  const talk=pair();if(talk)talk.pair.forEach((name,i)=>add({name,x:talk.at[i][0],y:talk.at[i][1],act:"",chat:true,dir:i?"west":"east"}));
  NAMES.forEach((name,k)=>{
   if(out.some(p=>p.name===name)||name==="Mira"&&shop.day<2)return;const all=DORF_ALLTAG[name],turn=l=>l.map((_,i)=>l[(i+shop.day+k)%l.length]);
   // Abends spielen Bran und Lior jeden zweiten Tag zusammen, sonst ist jeder für sich.
   const list=fest?all.fest:rain?all.regen:ph==="abend"&&all.abend.length>1&&name!=="Nahla"?shop.day%2?[all.abend[1]]:all.abend:turn(all[ph]);
   const game=p=>p.act==="spiel"&&out.some(o=>o.name==="Lior"),p=[...list,...turn([...all.morgen,...all.nachmittag,...all.mittag].filter(p=>!p.walk))].find(p=>!taken.some(r=>hits(zone(p),r))&&!game(p));
   if(p)add({name,...p});
  });
  // Ohne Gegner kein Spiel: Der Tisch steht nur, wenn beide da sind.
  const bran=out.find(p=>p.act==="spiel");if(bran&&!out.some(p=>p.name==="Lior"&&p.x===1190&&p.y===700)){bran.act="laterne";bran.say=DORF_ALLTAG.Bran.abend[1].say}
  if(!fest&&!rain&&enabled()&&!Night.active(shop)&&!Mission.active(shop)){let n=0;for(const g of DORF_GAESTE){if(n>1||!g.phase.includes(ph)||shop.queue.some(q=>q.name===g.name)||!g.when())continue;const at=g.at.find(a=>!taken.some(r=>hits(box(...a),r)));if(at){n++;add({name:g.name,x:at[0],y:at[1],act:g.act,guest:true})}}}
  return out;
 }
 // ---------- Figuren auf dem Platz ----------
 const actors=new Map();let current=[],planned=-1e9,seen=-1e9;
 const still=()=>!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 function people(dt){
  const now=performance.now();if(now-seen>700){actors.clear();planned=-1e9}seen=now;
  if(now-planned>400&&!(current.length&&Talk.dialogue())){planned=now;current=enabled()?plan():[{name:"Nahla",x:325,y:480},{name:"Bran",x:1150,y:480}]}
  for(const n of actors.keys())if(!current.some(p=>p.name===n))actors.delete(n);
  return current.map(p=>{
   let a=actors.get(p.name),x=p.x;if(!a)actors.set(p.name,a={name:p.name,x:p.x,y:p.y,dir:"south",moving:false});
   if(p.walk&&!still()&&!(Talk.current?.name===p.name)){const span=p.walk[1]-p.walk[0],f=(now/1000*26)%(2*span+240),go=f<span?f:f<span+120?span:f<2*span+120?2*span+120-f:0;x=p.walk[0]+go}else if(p.walk)x=a.x;
   const dx=x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy),step=(d>40?170:60)*(dt||0);a.moving=d>1.5;
   if(d<=step||still()){a.x=x;a.y=p.y}else{a.x+=dx/d*step;a.y+=dy/d*step}
   a.dir=a.moving&&Math.abs(dx)>.5?dx<0?"west":"east":p.dir||"south";a.act=a.moving&&!p.walk?"":p.act;a.chat=p.chat;a.say=p.say;a.label=Lights.open()&&Lights.motto().id==="masken"?Lights.maskOf(p.name)?.mask:"";return a;
  });
 }
 // Steht jemand nicht an seinem Stand, ruft er die Antwort herüber.
 const away=n=>{const a=enabled()&&current.find(p=>p.name===n);return !!a&&(n==="Nahla"?a.x>430||a.y>520:a.x<1040||a.y>520)};
 const spots=()=>!world?.inVillage||!enabled()?[]:[...people(0),...CaseUI.villagers()].map(a=>({id:"dorf-"+a.name,x:a.x,y:a.y,w:W,h:H,label:a.chat&&pair()?pair().pair.join(" und ")+" zuhören":a.name+" ansprechen",run:()=>villageTalk(a.name)}))
  .concat(end("Bran")===1?[{id:"dorf-tuer",...DOOR,label:"An Brans Tür klopfen",run:knock}]:[]);
 // ---------- Gespräche ----------
 let seq=null;const face=n=>Characters.face(n);
 function play(lines,last,more="Weiter"){seq={lines,i:0,last,more};return show()}
 function show(){
  const q=seq,[name,text]=q.lines[q.i],end=q.i===q.lines.length-1,tail=end?q.last():null;
  Talk.say(name,face(name),text,{hold:true,list:tail?.list||[],actions:end?tail.actions:[{id:"dorf-weiter",label:q.more},{id:"close",label:"Später",second:true}]});return text;
 }
 const bye=(name,gift=true)=>[{id:"close",label:"Bis dann"},...(gift&&canGift(name)?[{id:"dorf-gabe-"+name,label:"Etwas schenken",second:true}]:[])];
 const trust=(n,v)=>{if(DORF_LEUTE[n])who(n).trust=Math.min(99,who(n).trust+v)};
 const canGift=n=>enabled()&&!!DORF_LEUTE[n]&&shop.day>=3&&who(n).gift!==shop.day&&!wanting(n)&&bagCount()>0;
 const step=n=>DORF_LEUTE[n]?.steps[who(n).step]||null;
 const wanting=n=>!!step(n)?.wish&&ready(n);
 function ready(n){const w=who(n),b=step(n);return !!b&&enabled()&&shop.day>=Math.max(2,w.next)&&w.trust>=b.need&&(!b.wish||TRAITS.some((x,i)=>x===b.wish&&unlocked(i)))}
 const lines=(n,t)=>t.map(x=>[n,x]);
 function advance(n){const w=who(n);w.step++;const b=step(n);w.next=shop.day+(b?.wait||1);if(!b)w.treat=shop.day+TREAT_EVERY;save()}
 function story(n){
  const b=step(n),w=who(n);
  if(b.wish)return play(lines(n,b.text),()=>({actions:[{id:"dorf-gabe-"+n,label:"Im Rucksack nachsehen"},{id:"close",label:"Später",second:true}]}));
  if(b.options)return play(lines(n,b.text),()=>({actions:b.options.map((o,i)=>({id:"dorf-wahl-"+n+"-"+i,label:o,second:i>0}))}));
  const text=Array.isArray(b.text[0])?b.text[w.choice||0]:b.text;
  return play(lines(n,text),()=>{advance(n);if(w.step<5)return {actions:bye(n,false)};shop.rep+=2;s.rp+=10;log(n+": eine Geschichte ist zu Ende erzählt.");updateHUD();save();return {list:["♟ Vertrauen von "+n,"+2 Ruf · +10 Forschung"],actions:bye(n,false)}});
 }
 function choose(n,i){const b=step(n);if(!b?.options?.[i]||!ready(n))return false;who(n).choice=i;advance(n);Talk.say(n,face(n),b.answer[i],{ms:9000});return true}
 // Nach der Geschichte bleibt etwas: ab und zu ein kleiner Dank, nie eine Pflicht.
 function treat(n){
  const w=who(n);w.treat=shop.day+TREAT_EVERY;const list=[],plant=n==="Lior"&&w.choice===1;
  if(n==="Nahla"&&w.choice===0||plant){const pool=(plant?[0,5,6]:[1,0,2]).filter(i=>unlocked(i)&&(!isPlant(i)||plantRoom(i)>0)),i=pool[Math.floor(shop.day/TREAT_EVERY)%pool.length];if(i===undefined){s.rp+=4;list.push("+4 Forschung")}else{const q=Math.min(3,isPlant(i)?plantRoom(i):3);s.materials[i]=(s.materials[i]||0)+q;list.push(M[i].icon+" "+q+" × "+M[i].name)}}
  else{shop.rep++;list.push("+1 Ruf")}
  const t=DORF_LEUTE[n].treat[w.choice];Talk.say(n,face(n),t,{list,hold:true,actions:bye(n)});updateHUD();save();return t;
 }
 function overhear(){
  const p=pair();if(!p)return "";
  return play(p.lines,()=>{const d=state();if(p.echo)d.echo.push(p.echo);else d.heard[p.arc]=heard(p.arc)+1;d.day=shop.day;p.pair.forEach(n=>trust(n,1));planned=-1e9;save();return {actions:[{id:"close",label:"Weitergehen"}]}},"Weiter zuhören");
 }
 function guestLine(name){const g=DORF_GAESTE.find(x=>x.name===name);if(!g)return "";const L=g.lines().filter(x=>x[0]).map(x=>x[1]),f=Folk.state(),i=f.said[name]||0;f.said[name]=i+1;const t=L[i%L.length];Talk.say(name,face(name),t,{actions:bye(name)});save();return t}
 // Liefert den gesprochenen Satz oder nichts, dann spricht folk.js weiter.
 function talk(name){
  if(!enabled())return "";const here=current.find(p=>p.name===name);
  if(world?.inVillage&&here?.chat&&pair())return overhear();
  if(DORF_LEUTE[name]){
   if(ready(name))return story(name);const w=who(name);
   if(w.step>=5&&w.treat&&shop.day>=w.treat)return treat(name);
   if(w.talk!==shop.day){w.talk=shop.day;trust(name,1);if(here?.say){Talk.say(name,face(name),here.say,{actions:bye(name)});save();return here.say}}
  }
  return DORF_GAESTE.some(g=>g.name===name)?guestLine(name):"";
 }
 // ---------- Schenken ----------
 let to="";
 const giftTo=n=>DORF_LEUTE[n]&&(wanting(n)||canGift(n));
 function openGift(n){if(!DORF_LEUTE[n]||!world?.inVillage)return false;to=n;Talk.close();openDrawer("dorfgabe");return true}
 function giftHTML(){
  if(!to||!world?.inVillage||!enabled())return '<div class="empty">Auf dem Dorfplatz kannst du etwas verschenken.</div>';
  const b=wanting(to)?step(to):null,have=ITEMS.filter(x=>bag(x.id)>0),w=who(to);
  return '<div class="selected-order dorf-gabe"><img src="'+Characters.src(to)+'" alt=""><div><strong>'+to+'</strong><p class="wish-text">'+(b?'„'+b.text.at(-1)+'“':"Ein Geschenk muss nichts bewirken. Aber man merkt sich, wer etwas mitbringt.")+'</p>'+(!b&&w.liked?'<p class="caption">Mag besonders, was '+DORF_LEUTE[to].mag+'.</p>':"")+'</div></div>'
   +(!giftTo(to)?'<div class="empty">'+(have.length?"Heute hast du schon etwas mitgebracht.":"Dein Rucksack ist leer. Es eilt nicht.")+'</div>':'<h3>Aus deinem Rucksack</h3>'+(have.length?have.map(x=>row(x.icon,x.name+" ×"+bag(x.id),effectText(x.id),uiButton("dorfgeben:"+x.id,"Geben",false,"small"))).join(""):'<div class="empty">Dein Rucksack ist leer. Es eilt nicht.</div>')+(b?'<p class="caption">Was nicht passt, behältst du.</p>':""));
 }
 function give(id){
  id=Number(id);const n=to;if(drawer!=="dorfgabe"||!world?.inVillage||!ITEMS[id]||bag(id)<1||!giftTo(n))return false;const p=DORF_LEUTE[n],w=who(n),b=wanting(n)?step(n):null,e=effectsOf(id);
  if(b&&!e.includes(b.wish)){closeDrawer();Talk.say(n,face(n),b.no,{actions:[{id:"dorf-gabe-"+n,label:"Noch einmal nachsehen"},{id:"close",label:"Später",second:true}]});return "no"}
  changeBag(id,-1);w.gift=shop.day;const like=e.includes(p.mag);trust(n,like?3:2);if(like)w.liked=true;closeDrawer();window.alchemistPlayEffect?.("sale");
  const text=b?b.yes:(like?p.gern:p.danke)[(shop.day+id)%2];if(b)advance(n);Talk.say(n,face(n),text,{ms:9000});updateHUD();save();return like?"gern":"danke";
 }
 // ---------- Brans Tür ----------
 const KNOCK=["Du klopfst. Von drüben klopft es zurück. Höflich, mit einem Schlag Abstand.","Du gehst hindurch. Der Platz ist derselbe. Nur die Schatten fallen einen Schritt weiter links.","Auf der anderen Seite riecht es kurz nach deiner eigenen Küche.","Diesmal ist sie abgeschlossen. Nach einem Moment hörst du, wie jemand den Schlüssel sucht.","Du hältst sie jemandem auf. Es kommt niemand. Trotzdem sagt es danke."];
 function knock(){const d=state(),paid=shop.day>=d.door,t=KNOCK[d.doorCount%KNOCK.length];d.doorCount++;if(paid){d.door=shop.day+3;s.rp+=3}Talk.say("Brans Tür","",t,{list:paid?["+3 Forschung"]:[],ms:8000});updateHUD();save();return t}
 // ---------- Seite „Begegnungen“ ----------
 function hint(n){
  const w=who(n),b=step(n),er=n==="Nahla"?"Sie":"Er";
  if(!b)return "Eure Geschichte ist erzählt. Vorbeischauen lohnt sich trotzdem.";
  if(ready(n))return b.wish?"Sucht etwas, das "+b.wish+".":"Möchte dir im Dorf etwas erzählen.";
  return w.trust<b.need?er+" kennt dich noch nicht gut genug. Hör zu oder bring etwas mit.":"Braucht ein wenig Zeit.";
 }
 const note=(n,i)=>{const t=DORF_LEUTE[n].steps[i].note;return Array.isArray(t)?t[who(n).choice||0]:t};
 function cards(){
  const known=STORY.filter(n=>who(n).trust>0||who(n).step>0),arcs=ARCS.filter(heard);if(!known.length&&!arcs.length)return "";
  return '<h3>Aus dem Dorf</h3>'+known.map(n=>{const w=who(n),p=DORF_LEUTE[n],list=Array.from({length:w.step},(_,i)=>note(n,i));
   return '<article class="person-card"><img src="'+Characters.src(n)+'" alt="" loading="lazy"><div><strong>'+n+'</strong><small>'+p.role+'</small><p class="bond" aria-label="Vertrauen '+w.step+' von 5">'+Array.from({length:5},(_,i)=>'<i class="'+(i<w.step?"on":"")+'"></i>').join("")+'</p>'+(list.length?'<ul>'+list.map(x=>'<li>'+x+'</li>').join("")+'</ul>':"")+(w.liked?'<p class="caption">Mag besonders, was '+p.mag+'.</p>':"")+'<p class="story-clue">'+hint(n)+'</p></div></article>'}).join("")
   +(arcs.length?'<div class="jobbox dorf-reihen"><strong>Auf dem Platz mitgehört</strong>'+arcs.map(a=>'<div class="kv"><span>'+DORF_REIHEN[a].title+'</span><b>'+heard(a)+'/'+DORF_REIHEN[a].folgen.length+'</b></div>').join("")+'</div>':"");
 }
 const waiting=()=>STORY.find(n=>ready(n));
 function goal(){const n=waiting();if(!n||shop.day<3)return null;return {icon:"♟",title:n+(wanting(n)?" braucht deinen Rat":" möchte dir etwas erzählen"),detail:"Auf dem Dorfplatz. Es eilt nicht.",action:"dorfgo:"+n,button:"Ins Dorf"}}
 function goTo(n){closeDrawer();if(!world?.inVillage)return world.goto("village");const a=actors.get(n);if(a)world.moveTo({x:a.x,y:a.y+44});return !!a}
 function act(id){const [k,n,i]=id.split("-");if(k==="weiter"){if(!seq||!Talk.current)return false;seq.i=Math.min(seq.lines.length-1,seq.i+1);show();return true}if(k==="gabe")return openGift(n);if(k==="wahl")return choose(n,Number(i));return false}
 function test(n){if(!TEST_MODE)return false;s.onboarding.step=INTRO_COUNT;const w=who(n),b=step(n);if(b){w.trust=Math.max(w.trust,b.need);w.next=shop.day}else shop.dorf.who[n]=blank();closeDrawer();save();world.goto("village");return true}
 return {fresh,normalize,state,who,enabled,phase,plan,pair,people,spots,talk,overhear,ready,wanting,step,choose,give,openGift,giftHTML,knock,cards,hint,goal,goTo,act,heard,end,bye,away,test,DOOR,NAMES,STORY,ARCS,hits,box,reserved,get current(){return current}};
})();
Extend.save("dorf",Dorf.fresh,Dorf.normalize);
Extend.people("village",dt=>Dorf.people(dt));
Extend.spots(()=>Dorf.spots());
Extend.talk("dorf-",id=>Dorf.act(id));
Extend.drawer("dorfgabe","Etwas mitbringen",()=>Dorf.giftHTML());
Extend.action("dorfgeben",id=>Dorf.give(id));
Extend.action("dorfgo",n=>Dorf.goTo(n));
Extend.goal(()=>Dorf.goal());
Extend.person(()=>Dorf.cards());
for(const n of Dorf.STORY)Extend.test("Dorf: "+n+" erzählt weiter",()=>Dorf.test(n));
Extend.action("lightguess",n=>{Lights.guess(n);renderDrawer(true)});
Extend.action("lighttell",i=>{Lights.tell(Number(i));renderDrawer(true)});
Extend.action("lightstranger",k=>{Lights.stranger(k);renderDrawer(true)});
Lights.MOTTOS.forEach((m,i)=>{if(i)Extend.test("Lichterabend: "+m.name,()=>Lights.test(i))});
