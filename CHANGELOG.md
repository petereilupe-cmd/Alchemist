# CHANGELOG – ALCHEMIST 0.27.0


## 0.36.0
- Balance: teure Rezepte bringen erst ab Tag 5 den vollen Preis, gleiche Ware wird am selben Tag billiger, Umsatzziele folgen dem Vortag, Laternengeschichte lohnt mehr.
- Rezeptgeschenke brauchen Vertrauen; Waldspuren selbst suchen, Hinführen nur als Hilfe.
- Kessel dampft in den Farben der Zutaten, Fehlversuche geben Hinweise, Kundschaft erzählt Sorgen.
- Geschafte Waldgeschichten sind im Laden zu sehen und werden angesprochen.
- Standsteine und Fußspuren neu gezeichnet, Bestellblase am Tablet nicht mehr abgeschnitten, kein doppeltes Auroradestillat.

## 0.35.0
- Uhr- und Geduld-Texte passen zum Verhalten; direkter Rucksackverkauf wird erklärt.
- Kazes Auftrag steht unter Aufträge; laufende Waldgeschichte steht vor neuen Nachtkapiteln.
- Dorfbewohner reagieren auf Antippen, Mira erscheint im Dorf erst ab Tag 2; in Nachtkapiteln steht kein Tagesauftraggeber auf der Lichtung.
- Gesammelte Hinweise bleiben offen; Kessel im Handy-Querformat größer; Geschenk-Chip verdeckt nichts bei offenem Fenster.
- „Weiter: …“ statt falscher Grammatik, neues Quellwasser-Zeichen, Bild im Startmenü, Text zu den Kreidestrichen.

## 0.34.0
- Selbst entdeckte Rezepte bleiben geheim (Kodex, Kessel, letzte Mischung), bis man die Rolle bekommt. Besucher geben die Rolle dann normal.
- Uhr, Geduld, neue Kunden und Personalverkäufe stehen während Geschichten und im Wald still.
- Die lange Nacht beginnt auf der nächtlichen Lichtung und geht dort weiter.
- Das Wegtor steht nach gelöstem Rätsel sichtbar offen; die Laterne leuchtet direkt nach dem Ritual.

## 0.33.0
- Glutstein-Auftrag neu: Der vermummte Kaze kommt selbst in den Laden (statt Bran) und bestellt 3 Lebenslicht.
- Nach der Übergabe regnet es im Hof; die trockene, glühende Stelle verbirgt den Glutstein. Regen bis zum Fund, mindestens bis zum nächsten Tag.
- Das Versteckspiel entfällt. Alte Spielstände bleiben nutzbar.

## 0.32.0
- Sprachauswahl Deutsch / English ganz oben im Startmenü; die Wahl bleibt auf dem Gerät gespeichert.
- Englische Übersetzung von Menü, Laden, Tutorial, Wald- und Nachtgeschichten und Kundensprüchen (`dist/lang.js`).
- Grenzen: Deutsch bleibt die Ursprungssprache, Englisch wird beim Anzeigen ersetzt. Geprüft per automatischem Durchklicken, nicht Satz für Satz im Spiel; neue Texte müssen nachgetragen werden.

## 0.31.0

- Welten werden über ihren Namen angelegt und wieder geladen (bis 20, pro Gerät und Browser). Sicherungscode eingeklappt darunter.

## 0.30.0

- Speicherplätze mit eigenem Namen, Sicherungscode zum Kopieren und Wiederherstellen.
- Einführung: Vorrat von 3 Lebenslicht anlegen, mit Angabe, was am Markt zu kaufen ist.
- Glutstein: Ninja Kaze versteckt sich sichtbar im Hof.
- Silberwurzel erst nach dem Säubern der Beete.
- Kunden wünschen nur bekannte Rezepte; an Tag 1–2 einer zur Zeit.
- Kürzere Geduld, Uhr läuft draußen weiter (außer Ruhig), Ruf langsamer, Ausbauten 25 % günstiger.

## 0.29.0 – Rückmeldungen vom iPad

- Neuer Laden startet mit Mondmoos und Sternensalz; Glutstein kommt durch Brans Privatauftrag und eine Suche im Hof. Alte Spielstände behalten alles.
- Selbst gefundene Mischungen werden keine Rezeptvorlage; Vorlagen kommen von Besuchern.
- Kunden werden direkt aus dem Rucksack bedient; das Regal bleibt für Überschuss und Personal.
- Gewächshaus kostet 150 Gold, neue Pixel-Pflanzen.
- Sprechblasen am großen Bildschirm oben links, Übergang zwischen Orten, neues Schloss-Symbol.
- Web-Version wieder mit dem Startmenü (3 Spielstände, Modi); Hinweis zum Rezeptbuch.

## 0.28.0 – Neue Optik

- Menüs, Knöpfe und Sprechblasen im Holz-und-Messing-Stil (look.css).
- Eigene Pixel-Symbole statt Schriftzeichen (look.js).
- Schrift Crimson Text (SIL Open Font License, liegt bei).
- Spielwelt leicht entsättigt mit Randabdunklung; neuer Titelbildschirm in der Web-Version.
- Hintergründe und Figuren unverändert.

## 0.27.0 – Stimmen im Laden (bearbeitet von Claude)

- Sprechblasen unten im Bild mit Portrait, tippendem Text und Quasselstimme (je Figur eigene Tonhöhe, Regler „Stimmen“): beim Ankommen und Ansprechen von Kundschaft, als Dank nach dem Verkauf.
- Kundengeschenke: nach vier selbst bedienten Verkäufen, höchstens eins pro Spieltag. „Geschenk annehmen“ zeigt den Inhalt. „Später“ lässt einen Knopf „Geschenk wartet“ stehen.
- Reisende zeigen nach „Geschenke annehmen“ eine Blase „Im Geschenk war: …“.
- Wald: versteckter Ort „Der zweite Laden“, Gegenstandskette (Türgriff finden, Tür in der Grotte öffnen), Laborbuch, Antwortwahl in Gesprächen mit Vertrauenswert.
- Stimmung: Wasserbewegung, Glühwürmchen, Nebel, Blätter, Tropfen, Abendlicht, Regen an manchen Tagen.
- Neue Dateien: `dist/talk.js`, `dist/ambience.js`, `dist/assets/forest-mirror.png` (aus eigener Ladengrafik abgeleitet). Neues Speicherfeld `shop.gifts`.

## 0.26.0 – Die lange Nacht (Zwischenstand, bearbeitet von Claude)

- Neuer Handlungsbogen in drei Kapiteln nach der dritten Waldgeschichte (frühestens Tag 22, je 2 Tage Abstand): eine Nacht, in der der Weg zurück verschwindet.
- Dunkelheit mit Laternenlicht, Mira läuft mit und kommentiert, Gesprächsszenen mit Portrait, Funde in drei Gebieten, ein Ordnungsrätsel, drei Entscheidungen mit drei Enden.
- Pflanzen-Lagerlimit 300 (Mondmoos, Silberwurzel, Nachtlotus). Begründung: im 30-Tage-Spieltest sammelten sich über 2.000 Stück ohne Verwendung. Vorhandene Überbestände bleiben erhalten.
- Leise Schrittgeräusche (Regler „Klicks“).
- Neue Dateien: `dist/night.js`, `dist/night-ui.js`. Neues Spielstandfeld `shop.night`; alte Spielstände laden unverändert.
- Prüfung: 168 Spieltests, 6 Kampagnentests, 4 unveränderte 30-Tage-Simulationen; Kapitel 1–3 im Testmodus in Chrome bei 1440×900, 390×844 und 844×390 durchgespielt, ohne Konsolenfehler. Nicht geprüft: echtes Handy, hörbarer Klang, Erreichen der Kapitel im regulären Langzeitspiel.

## 0.25.0 – Der verborgene Wald

- Drei neue zusammenhängende Waldkarten und tatsächlich zurückzulegende Wege zwischen allen Stationen.
- Neue interaktive Rätsel ersetzen die einfache Antwortauswahl für neu begonnene Sonderaufträge: Zeichenrotation, Wasserstand und magischer Leitungspfad.
- Neun vor Ort aufzufindende Inschriften; Fundjournal mit Karte, Fortschritt, optionalen Denkanstößen und Abschlussarchiv. Keine vorab verratenen Lösungen. Lösungszustand wird lokal gespeichert; alte aktive Aufträge bleiben nach bisheriger Logik spielbar.
- Keine Preis-, Mengen-, Ruf-, Personal- oder Zeitänderung. Vorhandene Sonderelixiere und Ritualfolge bleiben, jetzt ergänzt durch einen zusammenhängenden Ermittlungsabschnitt.
- Mobil: kurze Mechanismus-Anweisungen, 3×3-Feld, direkt sichtbarer Hauptknopf, kompakter Journalzugriff nur im Wald. Desktop: Szene bleibt neben dem Fenster sichtbar.
- Eigene Entscheidungen: die Kapitel starten weiter an Tag 4/11/19; keine Strafe für Fehlversuche, freiwillige Hilfe; neue Waldflächen bleiben nach Abschluss begehbar. Kein Zwang, Altaufträge noch einmal zu machen.
- Prüfung: 165 Spieltests + 6 Kampagnentests, PC und vier mobile Größen in Browser-Vorschau. Echte Hardware, Soundwiedergabe und menschlicher Langzeittest offen.

## 0.24.0 – Pakete A/B und Abenteuerstruktur
- A: Szenengrafiken vier Zustände, dauerhaft abgeleitet vom Spielstand; 4-Sekunden-Kameraeffekt, überspringbar, vorhandener Erfolgsklang.
- B: drei erneuerbare begrenzte Zutaten, vier Handelsrezepte, täglicher gezielter Stammkundenbesuch.
- Nutzerwunsch: originale, interaktive Waldabenteuer; sieben örtliche Spurenrätsel, sieben geordnete Ritualhandlungen über drei Kapitel. Keine Übernahme von Spielfiguren, Handlungsabläufen oder Assets anderer Spiele.
- Kompatibilität: alte fertig gebraute Geschichten abgebbar; neue Aufträge benötigen das Ritual. Keine rückwirkenden Zusatzaufgaben bei bereits abgeschlossenen Geschichten.
- QA: 161/161 + 6/6, 5 Browsergrößen, 4 unveränderte Basissimulationen. Offene Pakete C und folgende bleiben für spätere Versionen. Langzeiteinfluss der freiwilligen Waldökonomie und Soundausgabe auf echten Geräten noch nicht geprüft.

## 0.23.1 – Paket F: QA-Feinschliff
| QA-Nr. | Vorher → Nachher |
|---|---|
| W3 | Auftraggeber erschien am Spieler → getrennte Interaktionsposition, Abschied, sequenzielles Weggehen/Herankommen. |
| W4 | Doppelte mobile Hauptaktionen → nur eine feste Hauptaktion für Waldauftrag und Sammelstelle. |
| W5 | Nach Sammlung zurück zum Auftragsfenster → direkter Weg zur nächsten Zutat, ggf. Markt oder Kessel. |
| U1 | Helfer gruppierten sich am Regal → feste, distincte Arbeitspositionen, kurze Namensschilder. |
| U2 | Kundenbestellung am Rand abgeschnitten → geklemmtes, auswählbares Schild; eine Richtungsanzeige für nicht sichtbare Kunden. |
| U3 | Notwendige Waldzutat ggf. unsichtbar → kontextuelle Randanzeige auch ohne allgemeine Randhinweise. |
| U4 | Besucherbanner über Station im Querformat → Stern und Direktaktion in Aufträgen. |
| U5/U6 | Kleine Labels und kompakter Tutorialtext bleiben bewusst bestehen; 44px-Touchflächen waren vorhanden. |
| U7 | 404 ohne konkrete URL → lokales Favicon ergänzt; kein 404 im geprüften Ablauf reproduzierbar, Ursache noch unbekannt. |

Alle bisherigen Spielstandfelder, Preise, Ausbauten, Helfer und Regeln bleiben erhalten. 157/157 Spieltests, 6/6 Kampagnentests, 4 unveränderte 30-Tage-Simulationen. Chrome-Test: 5 Bildschirmformate, Sammelaktionen, Weiterweg, persistierte Zutaten und Besucher-Shortcut. Keine Prüfung auf echten Geräten oder neue Langzeit-Handrunde. Gestaltung und neue Waldinhalte (W1/W2) erst 0.24.0.

## 0.23.0 – Geschichten der Lichtung
- Drei einzigartige zusammenhängende Waldgeschichten, ab Tag 4/11/19; Brief, begehbarer Wald, echte Sammelstellen, einmaliges Rezept mit Resonanzrätsel, regulärer Kesseljob, persönliche Übergabe, sichtbare Belohnung und bleibende Wald-Effekte.
- Auftragstasche und geregelte Einmaligkeit statt handelbarer neuer Ressourcen. Separate Kodex-Historie, keine Änderung der bisherigen Rezeptliste oder Handelspreise. Ohne Frist; Wald pausiert Ladenuhr wie der Hof; reguläre Produktionsgrenzen bleiben.
- Neues `shop.story` ist rückwärtskompatibel mit alten Ständen. Testmodus Unlock All durchbricht nur die Tagesgates. Übungsladen folgt gleicher Logik.
- Eigene Entscheidung: drei Kapitel statt täglich wiederkehrender Aufgaben; Belohnungen 110/420/900 Gold plus Forschung, Erfahrung und Ruf; falsche Resonanz kann kostenfrei korrigiert werden. Wald verwendet bestehende Hof-Ambience und vorhandene Stimmen.
- 153/153 Spieltests, 6/6 Kampagnentests, 4 unveränderte Basissimulationen, erster Auftrag im Browser vollständig abgeschlossen. PC 1440 × 900 und Handy 360/390/500 Pixel geprüft. Keine echten Smartphone-/Langzeitspieltests; Folgekapitel automatisiert getestet, nicht vollständig menschlich durchgespielt.

## 0.22.0 – Sichtbares Labor & ruhigerer Einstieg
- Peter: erster Besuch auf Tag 2 verschoben. Tag 1 hat keine Besuchermeldung. Bestehende Besuchsdaten und Rezepte bleiben; Testmodus Unlock All bleibt eine Ausnahme.
- Große Geräte erhalten kaufabhängige original gezeichnete Ausbaustufen; die Grafiken ändern keine Laufflächen. Doppelkessel, Veredelung, Abfüllung, Resonanzlinse mit Vorschaubild; fünf weitere Maschinen-/Forschungsstufen mit sichtbaren Kristallfassungen.
- Optionale Gildenausstattung in drei Stufen (Gold/Ruf: 1800/60, 5500/120, 12000/175), mit Dekoration im Raum statt Wirtschaftsbonus. Alle regulären Ausbauten bleiben. Old saves ohne showcase-Feld beginnen in Stufe 0.
- Fehlversuche: vorhandene Verwertung von Schlacke und seltsamem Trank im Kodex erklärt.
- Keine Änderung an bestehender Preisstruktur, Produktion, Kundengeduld oder Audio. Spätere gezielte Preisglättung offen; nicht jeder Ausbau hat ein eigenes Bild. Keine neuen erzwungenen Ziele.
- 148/148 Spiel-QA, 6/6 Kampagnen-QA; PC 1440×900, 360×740, 390×844, 500×900 Browser-Ansichten, älterer normaler/test Spielstand und Tagwechsel getestet. Vier 30-Tage-Simulationen. Keine physische Geräteprüfung. Die freiwillige Ausstattung ist nicht in die optimierte Pflicht-Ausbausimulation eingerechnet.

## 0.21.0 – Fehlerkorrektur, Bestand und Orientierung (Claude-Testbericht)
| Bericht | Umsetzung |
|---|---|
| B1 | PC-Randwegweiser oberhalb Kamerasteuerung; HUD-Überdeckungen berücksichtigen. |
| B2 | Helfer-Namensschilder werden nach Sprites gezeichnet und suchen freie Positionen. Bei dichter Figurengruppe kann trotzdem visuelle Nähe entstehen. |
| B3 | Mobile Ladenübersicht: nur mobiler Kopf und ein X. |
| B4 | Großhandel als eigene Station bestätigt; Inhalt und Leerzustand klarer. Geschützt bleibt Ware in Auslage/Lagerhaus. |
| B5 | Besucherdialog verschiebt vorübergehend Kamera vertikal, ohne Zoom/Modus zu verändern. |
| B6 | Doppelte Ausbauschaltfläche im Laden verborgen, außerhalb „Ausbau im Laden“ eindeutig. |
| B7 | Neue leere Regal-/Theken-Grafik; bis zu 20 tatsächlich vorhandene Flaschen. |
| B8 | Räumliche Kisten aus vorhandener Lagerhauskunst mit Füllstand-/Ausbauabhängigkeit. |
| B9 | Unlock All nennt echte Lagermenge und Rucksack separat (z. B. 400/420 und 24/60); Zähler im Lagerregal eindeutig. |
| B10–B12 | Kleine optionale Randhinweise in mobiler Nahansicht; kleine Schilder mit 44-px-Touchzielen; priorisierte Meldungswarteschlange und Verlauf. |
| B13 | Ruhiger Modus ohne sichtbare Trinkgeldfrist; Bonusmechanik bleibt. |

- Roadmap 5: eine Mondmoos-Sammelaktion pro Tag = bisherige Tagesmenge, bei Teilverbrauch nur verbleibende Portionen. Effekt und Klang. Kein neuer Ressourcenfluss.
- Roadmap 8: frühe konkrete Ziele im bestehenden HUD und Auftragsfenster. Besucherhinweis hat Vorrang.
- Eigene Entscheidung: Randhinweise standardmäßig aus, weil Peter weniger Bildschirmknöpfe gewünscht hat; im Menü aktivierbar, Karte bleibt immer erreichbar. 20 sichtbare Flaschen sind eine repräsentative Obergrenze; dekorative Lagerhausutensilien sind keine Ware. Korb-Fortschritt wirkt auf die nächste Sammelaktion, nicht rückwirkend.
- Spielstandschlüssel, Marktdaten, Rezeptpreise, Löhne und Freischaltungen gleich; Teil-Sammlungen erhalten. 143/143 Spiel-QA, 6/6 Kampagne, vier bytegleiche 30-Tage-Läufe. PC und Handy-Layouts im realen Browser geprüft; kein echtes Handy, keine menschliche Langzeitprüfung.
- Offen für spätere Versionen: Spätspielpreise und Geldsenken, sichtbar unterschiedliche große Ausbauten, zusätzliche Verwendung von Fehlmischungen, weitere Langzeitmotivation. Nicht Teil dieses Releases.

## 0.20.0 – Atmosphäre, Gespräche und sichtbare Arbeit
- **A8 Feedback:** Verkaufsgewinn dort anzeigen, wo der Kunde steht; dezente Kessel-, Abhol-, Verkaufs- und Gartenklänge. Hintergrundproduktion in anderen Räumen bleibt leise. Bestehende Erfolgskarten und Belohnungen bleiben.
- **A9 Atmosphäre:** warmer Morgen, neutraler Tag, kühler Abend; fünf unterschiedliche lokale Hintergrundgeräusche, unveränderte Musik; sichtbare Arbeitsgesten und bis zu acht zusätzliche repräsentative Flaschen aus der Auslage.
- **Besucher:** kompakte untere Sprechbox mit bekanntem Porträt, animiertem Text, klanglich nach Figur unterschiedenen synthetischen Sprachlauten und sofortigem Überspringen/Wiederholen. Geschenke einklappbar. Mobil bewegt sich die gewählte Raumübersicht nur während des Gesprächs nach oben; Ansicht und Zoom bleiben erhalten. Die Annahme-Aktion bleibt fest erreichbar.
- **Audio:** 5 individuell regelbare Kategorien im Startmenü und im Spiel, weiterhin getrennte Test-Einstellungen; Protokoll zeigt aktiven Raumklang und Besucherlaute. Bereits gespeicherte An/Aus-Werte migrieren automatisch.
- **A7:** vorhandene kontextuelle Aktionen und physische Laufwege bleiben. Zusätzlicher Direktaktions-Ausbau zurückgestellt (keine neue Mechanik, kein zusätzlicher Platzverbrauch).
- Beide Startseiten öffnen standardmäßig das Hauptmenü; direkte Testlinks bleiben möglich. Alte Spielstände, Ressourcen, Preise, Ausbauten, Helfer, Ränge, Tutorial und Menüs bleiben intakt.
- **Prüfung:** 139/139 Spiel-QA, 6/6 Kampagne, vier bytegleiche 30-Tage-Läufe. Browserprüfung PC und mobile Browser-Frames 360/500 px, bestehender Teststand und neuer normaler Stand, Lautstärkepersistenz, Dialog und Raumwechsel. Auditereignisse im Protokoll bestätigt. Noch kein physischer Handytest oder menschliche Hörprüfung. 

## 0.19.1 – Handy-Nachbesserung nach Peters Screenshots
- Kamera und Zoom ausschließlich im mobilen Menü Ansicht & Steuerung; Wahl bleibt unabhängig vom Spielstand gespeichert, und wird nicht automatisch bei Raumwechseln verändert.
- Stationsschilder deutlich kleiner (24/28 px visuell, mindestens 44 px Touchbereich). PC-Schilder leicht verkleinert. Keine permanenten Randknöpfe im mobilen Folgeausschnitt außer aktivem Tutorialziel. Kartenmenü erhält sämtliche Stationen.
- Aktionsknopf nur an erreichbaren Stationen/Kunden und nicht unterwegs. Große mobile Erfolgskarten standardmäßig aus (in Einstellungen aktivierbar), Meldungen bleiben verfügbar; Bestellwarnung an der Auftragsnavigation.
- 134/134 Spiel- und 6/6 Kampagnentests, vier identische 30-Tage-Läufe. Browserprüfung 360×740, 390×844, 500×900, 844×390 und 1440×900. Kein physischer Handytest; Perspektive im Hochformat ist bewusst wählbar.
- Keine Wirtschafts-, Fortschritts- oder Ressourcenänderung. 0.20-Atmosphärenpaket noch offen.

## 0.19.0 – Mobile Welt, Kamera, kontextuelle Bedienung
| Punkt | Status | Umsetzung |
|---|---|---|
| A2 | Erledigt | Mobile Welt belegt geometrisch 100 % des Viewports, keine Seitenrollleiste, kompakte Statusgruppen, Kartenmenü und 44-px-Hauptaktionen. |
| A4 | Erledigt | Kontextueller Stationsknopf, „Noch einmal brauen“ als feste Aktion direkt im geöffneten Kessel; Fenster mit X, Escape, Bewegung bzw. Wischgeste schließen. |
| A6 | Erledigt | Kameraführung, 100/130 %, vollständige Raumübersicht, Stations-Randpfeile in allen fünf Szenen, vorhandenes PC-Vollbild. |
| Wirtschaft | Unverändert | Alle vier 30-Tage-Simulationen bytegleich zur Vorversion. |
| Atmosphäre / Sprechdialoge | Offen | Nächste Etappe 0.20. |

**Tests:** 132/132 Spieltests, 6/6 Kampagnen. Kamera für acht Auflösungen rechnerisch getestet. Browserprüfung 360×740, 390×844, 500×900, 844×390, 1440×900; Kartenmenü, Zoom, Raumübersicht, Kessel-Wiederholung, Dorf und Rückkehr. Keine physische Smartphone-/Multitouch- oder menschliche Langzeitprüfung. Gewählte Designentscheidung: Mobil im normalen Kameramodus bewusst Ausschnitt, in der Übersicht kompletter Raum; keine Spielmechanik verändert.

## 0.18.0 – Weltansicht und Startmenü
| Punkt | Status | Umsetzung |
|---|---|---|
| A1/A3/A5 (Designanalyse 0.17) | Erledigt | Geometrisch voller PC-Viewport, transparentes kompaktes HUD, feste Navigation, keine redundanten Ressourcen-/Auftragsleisten auf der Spielfläche. |
| A3/F1 | Erledigt | Querformat 844×390: Feld, scrollbare Stationsliste und D-Pad ohne gegenseitige Überdeckung. |
| A3/F2–F4 | Erledigt | Test 1024×768 mit Kessel und fester Aktion, Stationsnamen nicht mehr mitten im Wort, Randbeschriftung innerhalb der Szene, Interaktionshinweis nicht über dem Ausgang. |
| F6 | Erledigt | Gerätefortschritt am tatsächlichen Gerät; gesperrte Veredelung zeigt keinen fertigen Kesseljob. |
| Startmenü | Erledigt | Drei Plätze, alter Stand als Platz 1, Moduswahl Ruhig/Normal/Geschäftig, direkter oder aus der Auswahl geöffneter separater Testmodus, Übung und Audio-Einstellungen. |
| Mobile | Teilweise vorgezogen | Schmale Hochformate von doppelten Anzeigen entlastet. Weitere Kamera-/Mobilgestaltung in 0.19. |
| A7 | Abgewandelt | Schnellwege nicht entfernt, sondern unter Orte gebündelt, damit kein physischer Laufweg verloren geht. |
| Besucher-Gespräche, Sprechklänge | Offen | Für Atmosphärenetappe 0.20. |

**Tests:** 130/130 Spiel- und 6/6 Kampagnentests bestanden. 8 Browser-Viewport-Größen, PC-Spieleinstieg, bestehender Tag-8-Stand, zwei zusätzliche Spielplätze mit Geschäftig/Ruhig, Einstellungen, Testmodus, Kessel und mobile Steuerung geprüft. Vier 30-Tage-Läufe exakt wie 0.17.0. Keine reale Smartphone- oder Hörprüfung. Testseite startet wie bisher direkt im Testmodus; `?menu=1` öffnet das Hauptmenü. Die normale Startseite öffnet künftig das Hauptmenü (alte Spielstandnummer bleibt 1).

## 0.17.0 – Claude-Gesamtbericht
| Punkt | Status | Umsetzung |
|---|---|---|
| B1 | Erweitert, getestet | Spielstandvergleich und storage-Ereignis, alter Tab stoppt Aktionen, Uhr und Speichern, lädt neuen Stand auf Klick. Reale Zwei-Tab-Prüfung. |
| B2 | Erledigt | Teststand löschen erfordert eine Bestätigung, normaler Stand bleibt getrennt. |
| B3 | Erledigt | „Fehlt“ einmalig, mit Mengen. |
| B4 | Erledigt | Einzahl bei einem Elixier/Eintrag konsistent. |
| B5 | Erledigt | Tutorialhinweise bei offenen Menüs nicht doppelt. |
| B6 | Erledigt | Abend-Anzeige „Morgen“, keine irreführend weiterlaufende Geduld. |
| B7 | Erledigt | „Gesperrt“ für unerforschte Veredelung statt „Frei“. |
| B8 | Erledigt | „Kunden im Laden“ unterscheidet Belegung von bedienten Kunden. |
| Dorf | Erledigt | Neue Rohstoffaufträge mit Deckel und ohne Mineralien-Arbitrage; offene Altaufträge bleiben. |
| Geschäftig | Erledigt | Moderate Frequenz und Mengen, ab Tag 3 weniger Geduld und −2 Ruf. |
| Tag 5–13 | Erledigt | Freiwillige Entdeckungs-/Ernteaufgaben von Tag 3 bis 13. |
| Besucher | Erledigt | Sichtbarer Hinweis mit Weg zum Besucher, einmalige Meldung. |
| Experimente und Ressourcen | Teilweise | Hinweis auf Zutaten ohne Resonanz, Mondmoos-Rezept als Ausweg bei Goldnot. Keine neue Rezeptkategorie. |
| Forschungsüberschuss | Erledigt | Katalysator, 25 FP + 12 Moos, 3 Starts 30 % kürzer. |
| Weniger Klicks | Erledigt mit Grenze | Schnellwege fürs Einräumen/Bedienen, keine Fernbedienung. Kein gemeinsamer Abholknopf für beide Geräte. |
| Mobile | Erledigt | Kompakteres Fenster, umbrochene Leisten und gesicherte Kundenbeschriftungen. |

**Tests:** 128/128 Spiel- und 6/6 Kampagnenszenarien; Chromium-Browser bei 1440×900, 360×800, 390×760, 500×900; realer Zwei-Tab-Speichertest. Vier 30-Tage-Simulationen. Volle Schichten: Normal 27/27, Akademie Tag 30; Geschäftig 27/27, Tag 29. Kurze Schichten: 26/27, Akademie noch offen. Ausbaupreise unverändert, da Vollschichten das Ziel erreichen. Kein menschlicher Langzeittest, kein Audiohörtest oder Test auf physischem Smartphone. localStorage besitzt keine atomare Transaktion bei exakt gleichzeitigen Schreibzugriffen separater Prozesse.

## 0.16.0 – Spieltest-Folgeversion

- Marktpreise steigen; Einkauf einzelner Rohstoffe möglich. Neue Rohstoff-Dorfaufträge werden passend vergütet. Basis- und Meisterelixierpreise sowie Ausbaupreise bleiben unverändert.
- Unbekannte Rezepte mit falscher Resonanz: nur Hinweis, keine Entdeckung oder Gratis-Erforschung. Bereits bekannte Rezepte mit falscher Resonanz ergeben weniger Ware und keine EP/FP. Laufende Chargen aus alten Spielständen behalten ihren angekündigten Ertrag.
- Reputationsschutz an Tag 1–2. Große Bestellungen ab 5 Stück nur bei bereits verfügbarem unreserviertem Bestand, mit mindestens 180 Sekunden Geduld.
- Tag 1 konzentriert sich auf den Verkauf, Tag 2 auf Garten und Ressourcen, ab Tag 3 weitere Ziele und Chronik. Keine künstliche Sperre der bestehenden Funktionen. Alte fortgeschrittene Spielstände behalten die Übersichten.
- Menüs und Orte getrennt, klare Begriffe und gegenseitige Navigation zwischen Rucksack, Auslage, Lagerhaus, Dorf- und Fernaufträgen. Die getrennten Bestände und Reservierungen bleiben bestehen.
- Erfolge im normalen Seitenfluss und nach laufenden Dialogen; vollständige Tutorialtexte am Handy; Rohstoffnamen und Stationsbeschriftungen verbessert.

## Offen / Einschränkungen
- Noch kein menschlicher Testlauf Tag 1–10, keine Prüfung auf echten Smartphones oder subjektive Klangbewertung. 
- Der geschäftige Modus liefert im simulierten Lauf deutlich mehr überschüssiges Gold als Normal; weitere manuelle Prüfung sinnvoll. Keine echte Vorbestellungsmechanik, sondern bestandsabhängige große Bestellungen. Inventarsysteme und Auftragstypen wurden bewusst nicht mechanisch zusammengelegt.

- 120/120 Spieltests und 6/6 Kampagnentests. Reproduzierbare 30-Tage-Testläufe: Normal Akademie Tag 29, Geschäftig Tag 27, jeweils 27/27 Ausbau-Typen. Kein erneuter Ausbaupreis-Eingriff erforderlich.

## 0.15.0 – Spieltest-Folgeversion
| Nr. | Status | Änderung / Prüfung |
|---:|---|---|
| 1 | Erledigt | 16 Meisterpreise ausschließlich nach Zutatenformel; 6 frühe Meisterrezepte waren durch die Mindestuntergrenze besonders teuer. Kundenerlös ohne rekursive Mindestgrenze. Tabelle BALANCE.md. |
| 2 | Erledigt | 25 % Ladenaufschlag, Handel, Konzession und Markttag additiv, einschließlich Trinkgeld bei +100 % gedeckelt. Rundung auf ganze Gold. |
| 3 | Erledigt | Freiwillige Pause oder lohnbedingter Ausfall kosten am Tagesende 0; nach Ausfalltag alte Rolle wieder aktiv. Weiterhin kein negativer Kontostand. |
| 4 | Erledigt | Unlock All setzt Eda auf Regal, Jorin auf Verkauf, beide Stufe 5. Elin/Varek behalten Rolle oder pausieren bei neuer Einstellung. Normal- und Übungsspeicher isoliert. |
| 5 | Erledigt | Wenn die vollständige Bestellung in der Auslage liegt: „wurde nicht rechtzeitig bedient“, Name, Menge, Rufverlust. Sonst „geht ohne“. |
| 6 | Erledigt | Manuelle Zutatenwahl übernimmt die bereits bekannte Resonanz automatisch; bewusst manuell umstellbar. Unbekannte Resonanz wird nicht verraten. |
| 7 | Erledigt | 5/25/Alles einlagern bzw. herausnehmen; Mengen und Transaktionen gleich. |
| 8 | Erledigt | PC: bei manueller Ladenpause nur Öffnen im Tageskopf, redundanter Statusknopf ausgeblendet. |
| 9 | War schon drin | Warnung in Sprechblase und Auftrag bei ≤30 Sekunden; Test bei exakt 30 s und 31 s. |
| 10 | Erledigt (teilweise vorhanden) | Mondmoos/Marktwerte waren bereits gleich. Nun vollständige Standard-Spielsimulation (inkl. Tagesbonus, Meilensteine, Kampagne, Helfer, Stufen und Chargen) im getrennten Übungsladen. Alte Übungsschritte migriert. |
| 11 | War schon drin | Adept ≥35 EP und ≥1 bedienter Kunde; Geselle ≥75 EP und ≥5. |
| 12 | War schon drin | Mira verschenkt ausschließlich unbekannte Rezeptrollen, kein Lebenslicht. |
| 13 | War schon drin | Abschluss erklärt Uhr, Markt und Gewächshaus; Geschäftig-Hinweis frühestens Tag 3, nur einmal. |
| 14 | War schon drin, Detail verbessert | Fehlende Rohstoffe leiten zum Markt; Abendplanung nur am Abend als Tipp. Auch der zusätzliche Umbau-Tipp erscheint jetzt erst abends. |
| 15 | War schon drin | ??? vor Herstellung für unbekannte Rezepte, auch im laufenden Kessel. |

25 Ausbau-Grundpreise neu gestaffelt (bei identischen Ruf-/Forschungsschwellen), 30-Tage-Simulationen und Tabelle in BALANCE.md/SIMULATION.md. Normalprofil: letzter neuer Typ an Tag 28; Geschäftig: Tag 26. 18 Ladenausbau-Typen auf 16 Kauftage verteilt (Normal). Kleinere Forschungsstufen können häufiger gekauft werden. Nicht alle Maximalstufen sind bis Tag 30 gekauft. Keine künstliche Kalenderbegrenzung.

**Entscheidungen:** Meisterpreise runden auf ganze Gold (halbe Gold aufrunden). Kundengrundaufschlag und Trinkgeld zählen zur Gesamtgrenze. Bei Pausen zählt der Status am Abrechnungstag; ein lohnbedingt pausierter Helfer bekommt an seinem Ausfalltag keinen Lohn, danach nimmt er seine vorherige Aufgabe wieder auf. Die ursprüngliche Regel, eine unentdeckte Resonanz nicht zu verraten, bleibt gewahrt. Alte Spielstände werden nicht zurückgesetzt. Der Übungsladen verwendet nun den regulären Einstieg mit demselben Spielablauf, aber eigenem Speicherschlüssel. Preise gelten ab Update nur für zukünftige Käufe und Verkäufe.

**Prüfung:** 114/114 Gameplay-, 6/6 Kampagnenszenarien; echte Browserprüfung Desktop und mobile Viewports. Keine physische Handyhardware und kein menschlicher 30-Tage-Langzeittest; Simulation mit abstrahierten Spielerwegen und festem Zufall. Exakte wirtschaftliche Entwicklung hängt vom Spielstil ab. Alle 15 Punkte erledigt bzw. bereits vorhanden.

---

# Historischer Versionsverlauf (bis 0.14.0)
# ALCHEMIST – 0.14.0 · Pakete 1–4 (finale Ausgabe)

## Erledigt
- **1.** Silbertau: 78 auf 30 Gold Grundpreis.
- **2.** Meisterelixier-Preise: mindestens doppelte Summe der beiden Zutaten, mehr als das teuerste Grundelixier. Auch tatsächlich gerundeter Kundenerlös wird geprüft.
- **3.** Tageslöhne Eda 15, Elin 20, Varek 30, Jorin 40. Tagesbuch zeigt Zahlungen; unbezahlte Mitarbeiter pausieren den Folgetag, bleiben eingestellt. Keine negativen Goldbestände durch Löhne; automatisierter Verkauf zahlt kein Trinkgeld.
- **4.** Aether-Automat: 60 Ruf, 2.500 Gold, 100 Forschung (bestehende Eigentümer behalten ihren Automaten). Konfiguration am Kessel, pro Rezept Limit standardmäßig 20, keine Erfahrung, Forschung oder automatische Entdeckung. Gilt auch offline.
- **5.** 27 Labor- und Ladenausbauten neu gestaffelt. Siehe BALANCE.md mit alt/neu und Stufenkosten. Früher Sammelkorb bleibt für Einführung 35 Gold, Akademie ist das letzte Ziel ungefähr Tag 30. Das ist eine Zielkurve, kein Nachweis einer 30-Tage-Spielzeit.
- **Testmodus.** Separate lokale Spielstände; Start Tag 1/10/20/30; Gold, Forschung, Ruf, Tagesende und Geschwindigkeitswahl; Tagesbuchhaltung und Klangereignisse einschließlich aktuell laufender Dauertöne. Reset setzt ausschließlich Teststand zurück.

## Paket 2 – Bedienung
- **6.** Kessel speichert Zutaten, Resonanz und Chargenzahl im Spielstand; „Noch einmal brauen“ startet die zuletzt gebrannte Mischung bei ausreichenden Rohstoffen und freien Chargen. Bei fehlenden Rohstoffen bleibt die Auswahl zur Korrektur stehen, ohne etwas zu verbrauchen.
- **7.** Nach erfolgreichem Ausbau/Helferkauf beziehungsweise Fortbildung bleiben alle Kaufaktionen 1 Sekunde gesperrt; dieselbe Liste bleibt montiert. Dauer basiert auf realer Zeit, nicht Testgeschwindigkeit. Auch Bau- und Gartenkäufe sind geschützt. Normale Markt-Einkäufe lösen die Sperre nicht selbst aus.
- **8.** Mobil: Reiter „Laden“ führt automatisch aus Hof, Dorf, Gewächshaus oder Lagerhaus zurück, über die vorhandenen Wege.
- **9.** PC: Kessel-Hauptknopf im festen Fußbereich; 60 % Mindesthöhe der Spielfläche bei normaler Desktopgröße, bei 1440 × 900 gemessen 64,4 %. Meldungen unterhalb der Spielfläche statt über Kundenbestellungen.
- **10.** Maximal ein kontextbezogener Hinweis je Tagabschnitt (Öffnungszeit und Abend), keine neuen Hinweise nach Wegklicken innerhalb desselben Abschnitts. Nutzung wird gespeichert; alte Stände erkennen nachweisbare Benutzung aus bestehenden Daten. Einführung und manuell abrufbare Hilfe bleiben vollständig.
- **Tests:** 86/86 Spielszenarien, 6/6 Kampagnenszenarien; Desktop- und mobile Browser-Viewport-Prüfung. Keine Balanceänderungen in diesem Paket.

## Paket 3 – Fehlerkorrekturen
- **11.** Meilenstein „Dein erster Mitarbeiter“ prüft die komplette Personal-Liste, Eda, Elin, Varek und Jorin. Bei einem älteren Spielstand mit Helfer und fehlendem Meilenstein wird der ursprüngliche Bonus einmalig nachgeholt.
- **12.** „Für Fernauftrag reservieren“ im Fernauftragsfenster bzw. am Briefkasten legt verfügbare Ware aus Rucksack, Auslage und Lagerhaus in das vorhandene geschützte Paket. Nur die fehlende Menge wird reserviert. Versenden am Briefkasten zählt und entnimmt auch nicht reservierte Lagerhausware. Reserviertes ist für Eda und den Verkauf nicht verfügbar; bereits vor der Reservierung verkaufte Ware wird nicht zurückgeholt. Reservierung am Briefkasten auflösbar. Herstellen wählt Chargen für die reine Fehlmenge, bis zur aktuellen Gerätegrenze; bei Zutatenmangel wird die Auswahl nicht verkleinert. Bei unbekannter Resonanz wird konservativ mit dem niedrigeren Ertrag gerechnet. Weitere Chargen bei Bedarf manuell nachbrauen.
- **13.** Besucher ersetzen jede bereits selbst hergestellte Rezeptur durch 40 Forschung zusätzlich zu den normalen Geschenken. Bloße Rezeptrollen ohne eigene Herstellung zählen nicht als Entdeckung. Belohnung erscheint als Gesamtsumme mit Hinweis auf die Ersatzforschung.
- **14.** Fehlversuche werden pro ungeordnetem Zutatenpaar und Resonanz mit tatsächlichen Ergebnissen und Mengen im Spielstand gespeichert. Kodex enthält Fehlversuche; Kessel zeigt „Schon versucht: Schlacke“ bzw. „Seltsamer Trank“ mit Resonanz. Alte Fehlversuche ohne Zutateninformation sind nicht rückwirkend rekonstruierbar; alte begonnene Experimente nutzen ihre gespeicherten Angaben, soweit verfügbar.
- **15.** Fortbildung zeigt vorher/nachher Arbeitsleistung und Teamintervalle der aktuellen Rolle, beim Einkauf auch Zielvorrat. Bei Gartenarbeit bleibt Wachstum/Ertrag gleich; die Prüfzeit sinkt. Lohn bleibt gleich.
- **16.** Meister bei 350 EP, Großalchemist bei 600 EP, Hochmeister bei 1.000 EP. Keine EP- oder Rufänderung durch Umbenennung.
- **17.** Dynamische Einzahl bei einzelnen Elixieren, Kunden und Verkäufen; Personal wird „eingestellt“, Abend zeigt tatsächlichen Tag, Fluss steht vorn im Einführungstext, Bestellwerte haben sichtbaren Abstand.
- **Tests:** 93/93 Spiel- und 6/6 Kampagnenszenarien; 1440 × 900, 360 × 800 und 500 × 900 im Browser einschließlich frischem Testspiel, alten Spielstand, Fortbildung und realer Reservierung. Paket 4 unverändert.

## Paket 4 – Spielgefühl · final
- **18.** Kunden warten an Tag 1–2 180 s; ab Tag 3 die Profile 60, 90, 100, 120 oder 180 s. Im Modus Ruhig wird die Wartezeit nicht heruntergezählt und als ∞ angezeigt. Abbruch und Ablauf kosten je 1 Ruf, nie unter 0. Rangabstieg löst keine Rangaufstiegsfeier aus. Alten Warteschlangen wird nur einmal eine höchstens neue erlaubte Restzeit zugewiesen.
- **19.** Vier Tageszieltypen rotieren; Ziel und Bonus werden anhand des Rufs am Tagesbeginn berechnet. Produktziel nutzt verfügbare Grundrezepte und regt passende Bestellungen an. Umsatz und Mengen zählen nur Kundenverkäufe, keine Großhandels-/Fernaufträge. Verlustfreier Tag zahlt erst bei Feierabend und verlangt mindestens eine Bedienung. Alte laufende Ziele bleiben unverändert. Tagesbuch und Seitenleiste zeigen korrekten Fortschritt.
- **20.** Rucksack fasst maximal 60 Grund-/Meisterelixiere; alte Überbestände bleiben unangetastet. Vor Brauen und Veredeln erfolgt eine Platzprüfung; laufende Kessel reservieren Platz. Abholen wartet nötigenfalls, Automat hält auch offline an. Lagerhaus, Auslage und Fernauftrag geben nur so viel zurück, wie hineinpasst. Eda kann Ware platzneutral austauschen.
- **21.** Elin und jede andere als Gartenhilfe eingeteilte Person ernten maximal bis 60 je Pflanze, säen die knappste freigeschaltete Pflanze und pausieren bei ausreichend Vorrat. Reife Pflanzen mit bereits erreichtem Vorrat können zugunsten einer knappen Sorte neu ausgesät werden. Ungeernteter Überschuss wird nicht eingelagert; kein zuvor gesammelter Vorrat geht verloren. Manuell darf weiter über 60 gesammelt werden; Tages-Erntelimit bleibt.
- **Tests:** 101/101 Spiel- und 6/6 Kampagnenszenarien; acht zusätzliche Paket-4-Tests einschließlich Altstand, 240-s-Tag, Puffer, Automaten-Offlinelauf, Teilrückgaben und Garten. Browserprüfung PC 1440 × 900, Handy 360 × 800 und 500 × 900. Vergleich alter und neuer Teststand; Einführung mit realer Sammlung, Brauen und Abholen; Rufverlust und Tagesziel in Browser bestätigt.

## Offen / bekannte Einschränkungen
- Keine der 21 geforderten Änderungen offen. Vollständiger Langzeit-Praxistest Tag 1 bis 30 und echte Android/iOS-Hardware wurden nicht durchgeführt; wirtschaftliche Zielkurve muss sich im Langzeitspiel bewähren.
- Bei aktueller alter Überfüllung muss zuerst Platz geschaffen werden. Bei unbekannter Mischung kann konservative Platzreservierung mehr freie Plätze verlangen, als das tatsächliche Ergebnis braucht.
- Vorpaket-Spuren ohne detaillierte historische Buchung bzw. Mischungsdaten werden nicht künstlich ergänzt.

## Eigene Entscheidungen
Löhne werden in aufsteigender Höhe bezahlt, ohne Teilzahlung. Auch unbezahlte Helfer können am nächsten Abend bezahlt werden und erholen sich am Folgetag. Automatische Verkäufe jeder Verkaufshilfe sind ohne Trinkgeld, damit ein Rollenwechsel Jorins Regel nicht umgeht. Das Automatenlimit zählt Rucksack, Auslage, Lagerhaus und bereits verpackte Ware zusammen; bei ausgeschöpftem Limit werden keine Zutaten abgezogen. Meisterpreise müssen wegen der teuersten Grundrezeptur mindestens 256 Gold betragen. Alte Spiele haben für Tage vor diesem Update keine vollständige rückwirkende Buchhaltung. 

- Veröffentlichung: eine versionsspezifische JS- und CSS-Datei aus den vollständigen Quelldateien verhindert vermischte Cache-Versionen. Offline-Build mit build.cjs.

P2: Version bleibt 0.14.0 mit sichtbarem Paketindikator und eigenem Bundle-Dateinamen; keine neue Hauptversion. Alte Spielstände besitzen keine lückenlose Benutzungshistorie; vorhandene Fortschrittsdaten werden als Beleg verwendet. Der Rückweg benutzt die Laufanimation statt Teleportation.

## 0.14.0 – Tag-1-Korrekturen (keine neue sichtbare Versionsnummer)
1. Bei 30 s Restgeduld Warnung über der Figur; bei Ablauf einzelne Meldung mit Name, Menge, Bestellung und tatsächlichem Rufverlust (am Rufminimum 0).
2. Übungsladen: ausschließlich Mondmoos kostenlos, 5 Sammlungen/Tag; Dorfmarkt mit identischen Preisen und Beständen; neuer Tag nach Abschluss der Übung möglich. Separater Spielstand.
3. Adept: mindestens 35 EP und 1 bedienter Kunde. Geselle: mindestens 75 EP und 5 bediente Kunden. Höhere Ränge behalten dieselbe Mindestzahl bedienter Kunden und ihre EP-Schwellen.
4. Mira schenkt nur unbekannte Formeln aus ihrer Rollenliste. Lebenslicht bleibt das Einführungsrezept. Für selbst entdeckte, nicht mehr geschenkte Mira-Formeln erhält man weiterhin 40 Forschung; bestehende Rollen und Resonanzen bleiben erhalten.
5. Die Einführung erklärt Tagesuhr, Markt und Gewächshaus; Geschäftig-Hinweis frühestens Tag 3.
6. Zutatenmangel: direkt in den Markt (auch aus Bestellung und Wiederholungsrezept); Feierabend-Tutorial nur am Abend.
7. Kessel zeigt präzisen Sperrgrund statt eines unkommentierten deaktivierten Knopfes, auch im festen unteren Bedienknopf.
8. Unbekannte Mischung vor Entdeckung: ???; das bekannte Einführungsrezept wird weiterhin erklärt.

Tests: 109/109 Spielsimulationen (inkl. acht neue Tag-1-Szenarien), 6/6 Kampagnenszenarien. Keine der acht Korrekturen offen; reale Langzeitbalance und Tests auf tatsächlichen Mobilgeräten bleiben offen.

## 0.14.0 – dedizierter öffentlicher Testzugang
Öffentliche Tester-Startseite startet automatisch TESTMODUS mit getrenntem Speicher, Testwerkzeugen, allen vier Startpunkten und Klang-/Tagesprotokoll. Reguläre Spielfassung über ?play=1, Übungsladen über ?tutorial=1; Hauptseite unverändert. Keine Spielregeln geändert.

## 0.14.0 – Unlock All für Claude
Separater Testknopf schaltet sämtliche Inhalte auf einmal frei; Testvorräte erleichtern die Prüfung von Kessel, Veredelung, Markt, Garten, Lager und Fernaufträgen. Fernaufträge bleiben tatsächlich abzugeben, Besucher bleiben ansprechbar, Spielregeln bleiben wirksam. Kein Zugriff auf den normalen Speicherstand; kein neuer sichtbarer Versionsstand.
