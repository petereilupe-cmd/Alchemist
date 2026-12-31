# FORTSCHRITT – Überholung 0.36.0 → 0.37.0

Status: **offen** · **erledigt** (gebaut) · **geprüft** (gebaut und nachgewiesen) · **nicht reproduzierbar**
Sicherung des Ausgangsstands: Git-Zweig `sicherung-0.36.0`.

## Bestandsaufnahme (Teil 4) – im Browser gespielt, Version 0.36.0
| Punkt | Befund in 0.36.0 |
|---|---|
| F1 Kodex verrät Mischungen | Kodex und Rezeptbuch dicht. Lücken: „Es fehlt 1 …“ beim Wiederholen, Studien und Fehlversuchsliste nennen Zutaten |
| F2 Zeit in Geschichten | behoben (Uhr blieb bei 3:49 stehen); neue Kunden zählten aber je nach Modus weiter |
| F3 Nacht vor dem Laden | **teilweise**: Ortswechsel klappt, die Lichtung ist in Kapitel 1 aber taghell; Schild „Selene“ hängt in der leeren Szene |
| F4 Rätsel ändern das Bild | Tor und Laterne ja. **Wasserwerk, Quellenaltar, Zeichensteine und Steinkreis zeigen kaum etwas** |
| F5 Zeitregeln | Texte stimmen, die Regel selbst ist je Modus verschieden |
| F6 Geduld | Anzeige stimmt, im Programm stehen zwei verschiedene Zahlentabellen |
| F7 Ausbau-Menü | **noch da** (nachgestellt: nach dem Kauf „0/3 · 27 Gold“, erst nach 1 s richtig) |
| F8 Hinweise Steinkreis | teilweise: immer offen, lässt sich nicht dauerhaft schließen |
| F9 Einräumen | teilweise: Tutorial und Spielhilfe verlangen es noch |
| F10 Kazes Auftrag | behoben |
| F11 Bericht an Mira | behoben, wenn der Auftrag läuft; beim Annehmen steht die Nacht weiter vorn |
| F12 Dorfbewohner | behoben, aber immer derselbe Satz |
| F13 Handy quer, Kessel | behoben (drei Zutaten sichtbar) |
| F14 Geschenk-Knopf | behoben |
| F15 Lior in Kapitel 2 | behoben, Schild des Auftraggebers bleibt aber stehen |
| F16 Störungen | **noch da**: Meldungen liegen über der Nacht |
| P3 | Kreidestriche liegen **noch auf dem Boden**; „KARTE“ noch da; übrige behoben |

### Uneinheitlichkeiten
- Symbole: Pixel-Icons, farbige Emojis (🌿 🌱 🎁 🔥 🌺 💧) und Schriftzeichen nebeneinander. Dasselbe Kesselsymbol steht für Sternensalz, Mira, Wegtor und Laterne. „Tür im Fels“ zeigt ein leeres Kästchen.
- Schrift: Crimson Text, Systemschrift, Georgia.
- Zwei Knopfstile (gemalt/glatt), grüne und braune Karten, runde und eckige Ecken.
- Begriffe: Orte/Karte, Ruf/Ladenruf, Auslage/Regal/Verkaufsregal, Lager/Lagerhaus.
- Fenster „Auftraggeber“ statt Name der Person.

### Doppelt, veraltet, verworren
- Alter Übungsmodus (`TRAINING_MODE`) ist fest aus, sein Code läuft überall mit.
- Geduldswerte doppelt (`CUSTOMER_PROFILES` und `patienceFor`).
- `style.css` enthält übereinandergelegte Schichten aus vielen Versionen; `look.css` überschreibt sie mit `!important`.
- Unbenutzte Bilder: `lab.webp`, `shop.webp`, `forest-v23.png`.

## Entscheidungen
- Versionsnummer 0.37.0. Alte Spielstände werden weiter gelesen.
- `game.js` wird nur an Schnittkanten geteilt (gleiche Reihenfolge), damit sich nichts verändert.
