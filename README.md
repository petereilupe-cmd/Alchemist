# Bilder für ALCHEMIST

Hier liegen nur Bilder, kein Spielcode.

| Ordner | Wer | Inhalt |
|---|---|---|
| `1-vorlagen-von-claude/` | Claude | grobe Vorlagen, noch zu ersetzen |
| `2-fertig-von-chatgpt/` | ChatGPT / Codex | die neu gemalten Bilder |
| `stilvorbilder/` | – | so sieht das Spiel aus, daran anpassen |

## Auftrag an ChatGPT / Codex
Male jedes Bild aus `1-vorlagen-von-claude/` neu und speichere es als PNG **mit genau demselben Dateinamen** in
`2-fertig-von-chatgpt/`. Reihenfolge wie in der Liste unten. Bilder, die dort schon liegen, überspringen.

**Stil:** handgemaltes, düster-warmes Fantasy-Spiel, Alchemistenladen und alter Wald. Gedämpfte Farben, dunkles Holz,
Messing, Moosgrün, warmes Kerzenlicht, Licht von links oben. Feine, echte Materialien. Keine dicken Comic-Umrisse,
keine Pixel, kein Text im Bild. Die Vorlagen sind grob: Es zählt, was die Beschreibung sagt.

**Regeln**
- Umriss, Blickwinkel und Seitenverhältnis der Vorlage behalten. Gleich groß oder größer.
- `prop-`, `pflanze-`, `figur-`, `skilltree-`: nur das eine Motiv, **echter durchsichtiger Hintergrund**,
  kein Boden, kein Schatten darunter, saubere Kanten.
- `ort-`: ganzes Bild ohne Durchsichtigkeit. Die Fläche in der Mitte und unten bleibt frei, dort laufen Figuren.
- Wirklich neu malen. Die Vorlage nicht nur vergrößern, weichzeichnen oder per Programm nachzeichnen.
  Wenn keine Bilderzeugung verfügbar ist: nichts ablegen und das sagen.
- Nichts in den anderen Ordnern ändern oder löschen.
- Ergebnis in diesen Zweig (`bilder`) speichern oder einen Pull Request **auf `bilder`** öffnen, nicht auf `main`.

## Danach
Claude prüft die fertigen Bilder, baut sie ins Spiel ein und löscht dann die zugehörige alte Vorlage.
Was in `1-vorlagen-von-claude/` liegt, ist also immer genau das, was noch fehlt.

## Liste
![Übersicht](uebersicht.png)

**Aus der Geschichte „Vier Gläser“ und vom Lichterabend (neu)**

1. `figur-ruben.png` – Ruben, sehr alter Mann, müde und freundlich. Ganze Figur, von vorn, stehend. Graublauer, oft
   geflickter Mantel, grauer Bart, leicht gebeugt. Eine Hand ist offen, quer über die Handfläche läuft eine alte, runde
   Brandnarbe. Proportionen wie `stilvorbilder/dorian.png`. Die Vorlage ist nur eine umgefärbte andere Figur:
   Bitte ein **eigenes Gesicht** und eine **eigene Haltung** malen.
2. `prop-gedenktafel-alt.png` – verwitterter Gedenkstein mit Moos am Fuß. Unleserliche eingemeißelte Zeilen, keine echten
   Buchstaben. In der vierten Zeile ist rechts ein Name grob weggemeißelt.
3. `prop-gedenktafel-neu.png` – **derselbe Stein**, gleiche Form und Größe. An der beschädigten Stelle und in der Zeile
   darunter stehen frisch eingemeißelte, golden ausgelegte Zeichen. Am besten aus Bild 2 heraus ändern.
4. `prop-vier-glaeser.png` – vier kleine, alte Gläser auf einem grauen Leinentuch. Von links: roter Satz am Boden,
   weiße Salzkrusten, blauer Rand, randvoll mit blassgrünem Trank und einem Zettel umwickelt. Das Tuch gehört zum Motiv.
5. `prop-viertes-glas.png` – das volle Glas allein, ohne Zettel, schwaches grünes Leuchten.
6. `prop-lichterstand.png` – Marktbude aus dunklem Holz, von vorn. Rot-cremefarben gestreiftes Stoffdach, fünf kleine
   bunte Laternen, auf der Theke ein paar Elixierflaschen. Keine Menschen.
7. `prop-laternenscheibe.png` – Glasscheibe einer alten Laterne im Messingrahmen, innen schwarz vor Ruß, mit dem
   Fingernagel hineingekratzte, unleserliche Zeilen, ein Sprung. Steckt schräg in Moos, das Moos gehört zum Motiv.
8. `prop-kerze.png` – dicke Wachskerze auf kleinem Messingteller, brennt ruhig, Wachs läuft herunter.

**Fünf Zeichen im Steinkreis** – im Spiel klein (etwa 60 Pixel) und im Dunkeln: klarer Umriss, kräftiges Licht.
Alle fünf sollen wie ein zusammengehöriger Satz aussehen.

9. `prop-ritual-glocke.png` – kleine alte Messingglocke mit Klöppel
10. `prop-ritual-laterne.png` – Handlaterne aus Messing, warmes Kerzenlicht hinter Glas
11. `prop-ritual-kreide.png` – abgenutztes Stück weiße Kreide mit etwas Kreidestaub
12. `prop-ritual-spiegel.png` – Handspiegel mit Messingrahmen, das Glas hat einen Sprung
13. `prop-ritual-schluessel.png` – alter, schwerer Messingschlüssel

Die 31 Bilder der ersten Runde sind fertig und seit Version 0.39.0 im Spiel.
