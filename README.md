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

Fünf Zeichen, die nachts im Steinkreis liegen. Im Spiel sind sie klein (etwa 60 Pixel) und liegen im Dunkeln:
klarer Umriss, kräftiges Licht. Alle fünf sollen wie ein zusammengehöriger Satz aussehen.

1. `prop-ritual-glocke.png` – kleine alte Messingglocke mit Klöppel
2. `prop-ritual-laterne.png` – Handlaterne aus Messing, warmes Kerzenlicht hinter Glas
3. `prop-ritual-kreide.png` – abgenutztes Stück weiße Kreide mit etwas Kreidestaub
4. `prop-ritual-spiegel.png` – Handspiegel mit Messingrahmen, das Glas hat einen Sprung
5. `prop-ritual-schluessel.png` – alter, schwerer Messingschlüssel

Die 31 Bilder der ersten Runde sind fertig und seit Version 0.39.0 im Spiel.
