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

## Stand jedes Punkts in 0.37.0
„geprüft“ heißt: automatische Prüfung **und** im Browser angesehen. Einschränkungen stehen ganz unten.

| Punkt | Stand | Was sich geändert hat |
|---|---|---|
| F1 Kodex | geprüft | Auch „Es fehlt 1 …“, Studien und Fehlversuche nennen keine eigene Mischung mehr |
| F2 Zeit in Geschichten | geprüft | Uhr, Geduld, neue Kunden, Personal stehen |
| F3 Nacht auf der Lichtung | geprüft | Kapitel 1 ist jetzt wirklich dunkel |
| F4 Rätselbilder | geprüft | Steine, Becken, Altar, Lichtstrahlen, Steinkreis |
| F5 Zeitregeln | geprüft | Eine Regel, eine Textquelle |
| F6 Geduld | geprüft | Eine Tabelle für Verhalten und Anzeige |
| F7 Ausbau-Menü | geprüft | Neuer Stand sofort; Kaufknöpfe ruhen eine Sekunde |
| F8 Hinweise Steinkreis | geprüft | Offen bleibt offen, zu bleibt zu |
| F9 Einräumen | geprüft | Tutorial führt mit der Ware direkt zur Theke |
| F10 bis F12, F14, F15 | geprüft | schon in 0.35/0.36 behoben, nachgeprüft; Dorfbewohner haben jetzt eigene, wechselnde Sätze |
| F13 Handy quer | geprüft | drei Zutaten ohne Scrollen sichtbar |
| F16 Störungen | geprüft | Meldungen warten, bis die Szene vorbei ist |
| P3 | geprüft | 44 Striche an der Mauer, „Orte“ statt „Karte“, Bestellblase am Tablet vollständig, Startmenü-Bild |
| 5.1 Aussehen | geprüft | Pixel-Symbole, zwei Schriften, eine Farbtafel, gleiche Schilder und Sprechblasen |
| 5.2 Sprache | geprüft | Begriffe vereinheitlicht, Englisch vollständig (`tests/lang-audit.cjs`) |
| 5.3 Regeln | geprüft | siehe F5, F6 |
| 5.4 Programm | erledigt | game.js aufgeteilt, Bilder verkleinert, `online/`; `TRAINING_MODE` bleibt als abgeschalteter Altbestand (siehe ROADMAP) |
| 7.1 Figuren | geprüft | Dorian, Yara, Tarek: je sechs Begegnungen, Entscheidung, Rolle mit Grund, Andenken; Kunden erinnern sich |
| 7.2 Alchemie | geprüft | Wirkung je Zutat, Hinweise in Worten, Kessel und Klang je Resonanz, eigene Entdeckung gefeiert, nicht notiert |
| 7.3 Wald | geprüft | Leuchtkäfer statt Direktknöpfe, Hilfe in drei Stufen, ruhiger Ausklang der Nacht |
| 7.4 Kunden | geprüft | Anliegen statt Bestellung, drei Arten von Antwort, kleine Begebenheiten |
| 7.5 Verbindung | geprüft | Funde, Glocke, Bild, Katze und Gerede tauchen im Laden und Dorf auf |
| 7.6 Welt statt Menü | geprüft | Tagesziele nach Wetter und Gerücht ab Tag 10 |
| 7.7 Fahrplan | geprüft | Regen deutlich, zweiter Laden mit eigenen Einzelheiten, neue Requisiten |
| 7.8 Belebung | erledigt | Atmen, Dampf, Regen, Klang je Ort. **Klang nur im Programm geprüft, nicht gehört** |
| 8 Balance | gerechnet | vier Läufe zu 30 Tagen; keine Preisänderung nötig |

## Zusätzliche Wünsche während der Arbeit
- **Skilltree:** geprüft. Ersetzt die Ausbau-Liste. Preise und Bedingungen unverändert, die Linien zeigen die echten Voraussetzungen.
- **Bilder für ChatGPT:** Runenstein und Mauer liegen als PNG bei, mit Maßen und Text.

## Abgleich mit der Spielvision (PDF, Stand 0.33.0)
| Vision | Heute |
|---|---|
| Beziehungen, Geschenke mit Anlass | Stammkunden mit Geschichte; Rollen nur mit Grund |
| Freies Mischen und offizielle Rezepte getrennt | eingehalten, mehrfach abgesichert |
| Gold, Ruf, Forschung ermöglichen Fähigkeiten | Skilltree |
| Missionstag: Anlass, Aufbruch, Hindernis, Entdeckung, Rückkehr, Folge | Laterne, Wurzeln, Herz folgen diesem Ablauf; Folgen sind im Laden sichtbar |
| Jemand ist krank und braucht ein einmaliges Rezept | **noch nicht als eigene Mission**; nächster Schritt in ROADMAP |
| Genug Zeit für Geschichte | Zeit steht im Wald in allen drei Tempi |
| 30 gespielte Tage je Modus | **nicht gespielt**, nur gerechnet |
| Gilden, Kämpfe, Ende | bewusst offen gelassen |

## Womit geprüft wurde und was offen ist
- **Im Browser mit einem Spiel-Skript gespielt** (Chromium, nicht von Hand): Normal ab Tag 1 mehr als fünf Tage, Geschäftig vier Tage, Ruhig drei Tage auf Englisch. Keine Programmfehler. Auf Ruhig hat das Skript nur wenig verkauft.
- **Im Browser Schritt für Schritt angesehen:** Tutorial, Laterne bis zum offenen Tor, Lange Nacht Kapitel 1 und 2 bis zum Steinkreis, Stammkunde, Anliegen, Skilltree, sieben Bildschirmgrößen, alter Spielstand aus 0.36.0, Neuladen beim Brauen, im Gespräch und in der Mission, Sicherungscode von Welt zu Welt.
- **Nur automatisch geprüft:** Wurzeln und Herz von Anfang bis Ende, Lange Nacht Kapitel 3 und alle Enden, sämtliche Entscheidungen, Begegnungen vier bis sechs der Stammkunden.
- **Nur gerechnet:** Wirtschaft über 30 Tage.
- **Nicht geprüft:** Klang mit den Ohren, echte Handys, Safari und Firefox, das Spielgefühl eines Menschen über viele Tage.

## 0.38.0 – Missionstag mit Ilvi
Auslöser: Dorians Geschichte ist fertig, die Waldlaterne brennt, keine andere Geschichte läuft, kein Abend. Testmodus: „Missionstag mit Ilvi starten“.

| Punkt | Stand | Nachweis |
|---|---|---|
| Ablauf von Dorian bis zum Besuch Tage später | geprüft | Im Browser mit echten Klicks: 1440×900, 390×844, 360×800, 844×390 (Englisch); beide Blumenwege, beide Antworten an Dorian |
| Neu laden mitten in der Mission, alte Spielstände, kaputte Angaben | geprüft | 12 neue Tests, dazu Neuladen im Browser |
| Uhr, Geduld, andere Geschichten, Tagesende | geprüft | Test und Browser |
| Klang der Halme, echte Handys, Safari/Firefox | **ungeprüft** | |

Eigene Entscheidungen:
- Eigener Ort statt des Wurzelarchivs, weil Peter keine wiederverwendeten Waldorte möchte.
- Die Mission kostet keinen Vorrat und hat keine Frist. Fehler geben Hinweise, keinen Verlust.
- Aus dem Spieltest-Bericht zu 0.33.0 übernommen: mehr Eigenleistung im Wald, mehr Handgriff am Kessel, sichtbare Folgen. Die dort genannten sieben Fehler sind seit 0.37.0 erledigt und mit Tests abgesichert.
- Die Zeichnungen der Mission wurden in 0.39.0 durch gemalte Bilder ersetzt.

## 0.39.0 – Gemalte Bilder
| Punkt | Stand | Nachweis |
|---|---|---|
| 31 Bilder eingebaut | geprüft | Jeden Ort am PC angesehen; Nachtgegenstände dafür von Hand eingeblendet |
| Missionstag mit neuen Bildern | geprüft | Beide Wege im Browser gespielt (PC und Handygröße) |

Eigene Entscheidungen: Die Katze blinzelt nicht mehr, sie atmet nur. Lose Blätter im Baumbild sind entfernt, weil Blätter im Skilltree den Fortschritt zeigen.

## 0.40.0 – Testbericht zu 0.36.0
| Punkt | Stand in 0.39.0 | Jetzt |
|---|---|---|
| 1 Knopf im Querformat, 2 dunkle Lichtung, 5 Miras Schild | schon behoben | im Browser nachgeprüft |
| 4 Lichtseide | schon behoben (voller Preis ab Tag 5) | Rechnung über 30 Tage |
| 8 Kazes Auftrag, 9 Regel zur Uhr, 11 Wasserstand | schon behoben | im Code nachgesehen |
| 3 Hof in der Nacht, 6 Knöpfe, 10 Doppelklick, 14 Tür, 15 Kreide | offen | behoben |
| 7 Schilder | weitgehend behoben | Sprechblase zusätzlich verschoben |
| 12, 13 Steinkreis | Steine gemalt | fünf Zeichen warten auf gemalte Bilder |
| 16 Ausbau-Menü | Menü durch Skilltree ersetzt | nicht einzeln gemessen |

Eigene Entscheidungen: Der Kreis gilt nur im ersten Kapitel, weil man ab dem zweiten Zutaten aus dem Laden brauchen kann.
Kundenzahl an Tag 1 und 2 und Dorians frühes Geschenk bleiben unverändert.

## 0.41.0 – Überarbeitung nach dem Browser-Playtest
| Punkt | Stand |
|---|---|
| 1 Fenster verdecken nichts | **geprüft** im Browser: 1180×820, 390×844, 844×390, alle Stationen, Beete, Dorf, Waldorte und Rätselsteine. Ausnahme: Der Skilltree ist bewusst ein Vollbild |
| 2 Nächstes Ziel, fehlende Voraussetzungen | **geprüft**: automatisch in 12 Lagen, sichtbar am Computer und am Handy |
| 3 Laufwege | **geprüft**, gemessen: Kessel → Markt 5,9 → 1,8 s, zurück 2,6 s, Wechsel über die Leiste 0,3–1,2 s |
| 4 Spurensuche | **geprüft**: beide Fälle mit echten Klicks bis zum Ende; alle vier Ausgänge automatisch |
| 5 Abwechslung | Lichterabend mit echten Klicks **geprüft**; Noor und Celia automatisch geprüft, nicht über alle Tage von Hand gespielt |
| Alte Stände | **geprüft**: Stände aus 0.36.0 und 0.40.0 laden mit Fortschritt |

Entscheidungen: Neue Wege bleiben zu Fuß, weil sie Stimmung tragen; nur bekannte Zwischenorte entfallen. Der Lichterabend kostet nie Ruf. Die Akte bestätigt nur Paare, damit Raten nichts verrät. Ruben nutzt vorläufig eine umgefärbte Figur.
