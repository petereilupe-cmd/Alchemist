# Neu in 0.31.0
Start wie bisher über `dist/game.html`. Zum schnellen Ausprobieren `dist/game.html?test=1` → Unlock All → Waldgeschichten → „Die lange Nacht“. Geschenke und Sprechblasen kommen im normalen Spiel beim Bedienen. Details in CHANGELOG.md, TESTBERICHT-0.27.md und ROADMAP.md.

# ALCHEMIST – From Matter to Mastery
**Version 0.25.0** · Der verborgene Wald

## Start und Bau
Die Web-App ist buildless und benötigt keine Installation, keinen kostenpflichtigen Dienst und keine Internetverbindung. ZIP entpacken und `dist/index.html` direkt im Browser öffnen. Bilder und Klänge befinden sich in `dist/assets/`. Ton startet nach Benutzerinteraktion. Bei Browsern mit eingeschränktem file://-Speicher optional mit bereits installiertem Python 3 starten:
```bash
python3 -m http.server 8000 --directory dist
```
Dann http://localhost:8000 öffnen. Die mitgelieferten Bundle-Dateien laufen ohne Installation. Nach Quellcode-Änderungen in `dist/` optional `node build.cjs` mit bereits installiertem Node.js ausführen. Es erstellt `alchemist-0.25.0-bundle.js` und `alchemist-0.25.0-style.css`, die game.html lädt; index.html ist das Hauptmenü. Für statisches Hosting den Inhalt von dist/ veröffentlichen.

## Projektaufbau
| Datei | Inhalt |
|---|---|
| dist/index.html, menu.js, menu.css | Hauptmenü, Spielstandauswahl und Audiooptionen |
| dist/game.html, style.css, desktop.js | Spielfläche, PC-HUD, Orte und Stationsfenster |
| dist/game.js | Hauptsimulation, Spielstand, Preise, Finanzen, Produktion, Tag, Testmodus |
| dist/economy.js | Grundrezepte, Rohstoffe, Labor-Technologien |
| dist/enterprise.js, business.js | Helfer, Rollen, Gewächshaus, Einkauf |
| dist/world.js, characters.js, workshop.js | Laufwege, Szenen, Figuren, sichtbare Ausbauten und Vorschauen |
| dist/campaign.js, village.js | Besucher, Fernaufträge, Dorf und Lager |
| dist/story.js, story-ui.js | Waldgeschichten, Spurensuche, Ritualfolge, Tagesernte, Sonderrezepte und Auftragsdialoge |
| dist/tutorial.js, mobile.js | Einführung und mobile Bedienung |
| dist/audio-prefs.js, soundscape.js, celebration.js, assets/ | Musik, Geräusche, Bilder und Erfolgskarten |
| tests/game-qa.cjs, tests/campaign-qa.cjs | Automatisierte Szenarien |
| tests/balance-sim.cjs und simulation-*.json | Reproduzierbare 30-Tage-Simulation und Tagesdaten |
| BALANCE.md | Alle Rezeptpreise, Ausbauten, Löhne, Rohstoffe, Wartezeiten |
| SIMULATION.md | Vier vollständige Tagesabrechnungen |
| CHANGELOG.md | Änderungen je Punkt, frühere Versionen und Entscheidungen |

## Spielstände
Browserlokaler localStorage. Spielstand 1 (alter Normalstand): `alchemist-0.3-normal`; Plätze 2 und 3: `alchemist-0.3-normal-slot-2` und `alchemist-0.3-normal-slot-3`; Übung: `alchemist-practice-v1`; Test: `alchemist-test-v1`. Alte Schlüssel unverändert; die Auswahl im Hauptmenü startet die Simulation erst beim Öffnen eines Ladens. Jeder freie Platz kann in Ruhig, Normal oder Geschäftig beginnen. Bereits angelegte Läden behalten ihren Kundenverkehr; er ist später unter Personal einstellbar. Der Testmodus belegt keinen der drei Plätze. Alle gekauften Ausbauten, laufenden Produktionen, Vorräte, Ruf, Rezepte und Helfer bleiben. Beim Übungsladen wird ein alter Tutorialschritt auf die reguläre Einführung übertragen, wenn noch keine neue Einführung gespeichert ist. Seit 0.15.0 gelten dort exakt die normalen Spielregeln; neu zutreffende Meilensteine zählen einmalig. Normale Audiooptionen: alchemist-sound-v1, Testaudio separat. Spielstände gelten je Browser und Adresse; keine Cloud-Synchronisierung. Alte Überbestände werden nicht gelöscht. Spielstände einzelner Nutzer sind nicht in dieser ZIP enthalten. Keine Passwörter, Zugangsdaten, API-Schlüssel, node_modules oder Hosting-Identität enthalten. Ab 0.17 wird ein veralteter Tab mit demselben Spielstand gesperrt, bis er neu lädt. Normal, Test und Übung bleiben getrennt.

## Testmodus
`?test=1` anhängen. Der TESTMODUS-Knopf öffnet die Werkzeuge. Startpunkte Tag 1/10/20/30; Gold, Forschung, Ruf, Tag beenden, Tempo 1×/4×/10×, Reset mit Bestätigungsdialog. „Alles freischalten · Unlock All“ aktiviert alle Inhalte und Testvorräte; Eda arbeitet am Regal, Jorin im Verkauf. Elin/Varek bleiben bei der vorhandenen Aufgabe oder starten pausiert. Normale Spielstände werden nie verändert. Beide öffentlichen Websites starten im Hauptmenü. `?test=1` öffnet direkt die Testwerkzeuge, `?play=1` das normale Spiel. `?tutorial=1` öffnet den eigenständigen Übungsladen. Die ZIP startet ebenfalls im Hauptmenü; `?menu=1` erzwingt das Hauptmenü bei beiden Websites. `?play=1&slot=2` öffnet Platz 2, `slot=3` Platz 3, ohne Platz-Angabe wie bisher Platz 1. Klangliste und Tagesabrechnung sind im Testmenü.

## Prüfungen
```bash
node tests/game-qa.cjs
node tests/campaign-qa.cjs
node tests/balance-sim.cjs
node tests/balance-sim.cjs --busy
node tests/balance-sim.cjs --short
node tests/balance-sim.cjs --short --busy
```
148/148 Spieltests und 6/6 Kampagnentests in 0.22.0 erfolgreich. (Die folgenden Angaben beschreiben die historische Prüfung von 0.19.1.) Die Spieltests laufen mit Produktionsbundle, isolierter lokaler Speicherung und simulierter Uhr. Browserprüfung: 360×740, 390×844, 500×900, 844×390 und 1440×900. Raumansicht und Einstellungsmenü, Laden/Hof, Weglaufen und Verschwinden der Aktion, gespeicherte Ansicht beim Wechsel zwischen Test- und Normalspielstand sowie erstes Tutorial-Rohstofflager geprüft. Bei 390×844: sichtbare Stationsschilder 24 px Höhe (44 px Touchbereich); mobile Seitenrollleisten bei geprüften Größen nicht vorhanden. Vier 30-Tage-Simulationen bytegleich zu 0.19.0. Kein Test auf physischem Smartphone; keine neue Wirtschaftsregel. 

## Änderungen 0.25.0 · Der verborgene Wald

- Die Lichtung verbindet sich mit drei neuen, eigenständig illustrierten und begehbaren Orten: Nebelpfad (Tag 4), Wurzelarchiv (Tag 11), Quellgrotte (Tag 19). Physische Wege, auch beim Zurückgehen über mehrere Karten. Die normale Kamera und Steuerung bleiben erhalten.
- Drei verschiedene Mechanismen: rotierbare Symbolsteine, drei Wasserstandsventile und ein orthogonales Leitungsrätsel. Die jeweiligen drei Inschriften müssen vor Ort gefunden werden. Der Spieler kombiniert die Hinweise; falsche Versuche verbrauchen nichts, zwei freiwillige Denkanstöße sind verfügbar.
- Das Fundjournal verzeichnet erkundete Orte, ausschließlich gefundene Hinweise, aktuelle Einstellungen und die abgeschlossenen Ermittlungen. Symbolpositionen, Wasserpegel, Leitungsweg und Hinweise werden gespeichert; eine erneute Sitzung beginnt wie zuvor im Laden, nicht im letzten Waldraum.
- Nach dem gelösten Mechanismus geht das tatsächliche Sammeln, Brauen und Ritual der drei Aufträge weiter. Ihre Wirtschaftsbelohnungen, Termine und Handelsrezepte sind unverändert. Kein neuer Kaufzwang, keine andere Kundenregel, keine neue Zeitbegrenzung.
- Bereits aktive 0.24-Aufträge laufen mit ihrem bisherigen Rätsel weiter; bereits abgeschlossene Aufträge bleiben abgeschlossen. Die freigeschalteten Waldorte können besucht werden. Das neue Rätsel gilt nur für neue Aufträge.
- Dateien: `dist/expedition.js` (Daten, Zustand, Mechanik), `dist/expedition-ui.js` (Journal, Stationsdialoge), `dist/world.js` (Orte und Verbindungen), `dist/assets/forest-{mist,ruins,grotto}.png` (neue originale Kulissen).
- Prüfungen: 165 automatisierte Spielszenarien, sechs Kampagnenszenarien. Browserprüfung der Mechanismen und Karten im isolierten Testspielstand (1440×900, 360×800, 390×844, 500×900, 844×390); Leitungsrätsel per echten Klicks abgeschlossen. Kein echter Smartphone-Test, kein vollständiger menschlicher Langzeittest. Testwerkzeuge, Übungsladen und normaler Spielstand bleiben getrennt.
- Offen: weitere Abenteuer jenseits der drei Kapitel, komplexere Questverzweigungen und Langzeitbalance mit freiwilligen Waldaufträgen. Die neuen Räume sind feste 2D-Kulissen mit begehbaren Stationen, keine frei zerstörbare oder prozedural erzeugte Welt. Keine neuen Klänge oder Musikstücke; die vorhandene Waldatmosphäre bleibt.

## Änderungen 0.24.0 · Waldabenteuer (QA A/B + Missionsstruktur)

- Drei eigenständige Erkundungsmissionen, deren Starttage 4, 11 und 19 sowie einmalige Rezepte und Belohnungen unverändert bleiben. An den tatsächlichen Stationen Hinweise lesen, zwischen drei Lösungswegen wählen, Auftragszutaten sammeln, im Laden brauen, anschließend zwei bzw. drei aufeinanderfolgende Handlungen im Wald ausführen und dem Auftraggeber berichten.
- Falsche Antworten kosten keine Ressourcen. Das Journal zeigt den nächsten Weg; die Spielfigur muss ihn tatsächlich zurücklegen. Keine Frist, kein Zwang zur Abendöffnung. Auftragszutaten bleiben getrennt von Handelsware.
- Vier separate Waldillustrationen (Laterne dunkel/hell, Esche belebt, Quelle erwacht) werden aus dem abgeschlossenen Kapitel abgeleitet. Nach dem Gespräch erscheint vier Sekunden lang eine überspringbare Bildsequenz mit vorhandenem Erfolgsklang. Die gewählte Kamera bleibt unverändert.
- Pro abgeschlossenem Kapitel wird eine tägliche, nicht am Markt kaufbare Waldzutat freigeschaltet (4/3/3 Stück, max. 18 Rohstoffe pro Sorte). Vier neue normale Rezepte (IDs 40–43) sind nach den jeweiligen Geschichten mitsamt richtiger Resonanz verfügbar. Die geretteten Figuren können je Tag einen regulären Kundenbesuch mit einer Waldrezept-Bestellung übernehmen.
- Alte Spielstände: ursprüngliche IDs und Schlüssel unverändert; Array-Längen werden erweitert, neue Waldvorräte beginnen bei null. Bereits gesammelte Auftragszutaten bleiben erhalten, bereits gebraute/brauende Alt-Auftragselixiere können wie vorher direkt abgegeben werden. Ein abgeschlossener Auftrag wird nicht wieder geöffnet. Lagerhaus, Ruf, Ausbauten und Personal werden nicht zurückgesetzt.
- QA: 161/161 Spieltests, 6/6 Kampagnentests, vier identische 30-Tage-Basissimulationen (ohne freiwillige Waldquests). Browser-Vorschau 1440 × 900, 360 × 800, 390 × 844, 500 × 900, 844 × 390: Antwortfelder ohne horizontalen Überlauf, falsche/richtige Lösung, mobiler Hauptknopf, überspringbare Sequenz und alle vier Waldgrafiken geprüft.
- Offen: weitere Pakete des QA-Berichts; komplexere Waldabschnitte, zusätzliche Abenteuer und Langzeitbalance mit freiwilliger Waldwirtschaft noch nicht geprüft. Keine echten Smartphone-Geräte; der tatsächliche Klang wurde nicht abgehört. Rätsel sind bewusst leicht verständlich gehalten, keine Übernahme aus anderen Spielen.

## Änderungen 0.23.1 · QA-Bericht Paket F
- Wald: Nach einer Übergabe kommt zuerst die Abschiedsrede mit „Gespräch beenden“. Die alte Figur geht zum seitlichen Pfad, die nächste läuft von dort in die Lichtung. Separate Position für Gespräch und Figuren; während des Wechsels wird ein kurzer Wartehinweis angezeigt.
- Mobil: Sammel- und Weiter-Schaltfläche im Sonderauftrag jeweils nur einmal. Die Sammelstelle führt nach dem Sammeln direkt zur nächsten Waldzutat, zum Markt (bei fehlendem regulärem Rohstoff) oder zum Kessel. Benötigte Waldzutaten erscheinen auch bei ausgeschalteten optionalen Randhinweisen als kompakte Wegweiser.
- Laden: Helfer erhalten getrennte, begehbare Arbeitspositionen auch bei gleicher Rolle und kurze Namensschilder. Rollen bleiben im Personalmenü sichtbar.
- Kundenschilder werden an den sichtbaren Rand gelegt; bei außerhalb des Bildes stehenden Kunden zeigt ein Pfeil den ausgewählten, ungeduldigen oder ersten nicht sichtbaren Kunden an. Das Schild lässt sich antippen.
- Im Handy-Querformat erscheint ein dezenter Stern bei Aufträge, statt einer Besucher-Meldung über dem Rohstofflager. Dort führt ein Direktknopf zum Besucher. Hochformat bleibt unverändert.
- Lokales Favicon ergänzt. Der im QA-Bericht nicht näher bezeichnete 404 war in der Vorschau nicht reproduzierbar.

### Verifikation 0.23.1
157/157 Spiel-QA-Szenarien, 6/6 Kampagnenszenarien. Vier 30-Tage-Basissimulationen (Normal/Geschäftig, lange/kurze Schichten) bytegleich zum Stand 0.23.0. Chrome-Vorschau mit 1440 × 900, 360 × 800, 390 × 844, 500 × 900 und 844 × 390: Sammeln, nur ein Hauptknopf, direkte Route und gesammelte Zutaten nach Reload jeweils bestanden; Besucher-Verknüpfung im Querformat geprüft. Keine Spiel-Ressourcen mit HTTP-Fehler im geprüften Ablauf. Die Prüfung nutzte den getrennten Testmodus. Keine physischen Geräte, keine vollständige neue menschliche 30-Tage-Runde, kein Hören von Audio. Beide alten Spielmodi und bestehende Speicherfelder bleiben unverändert.

### Noch offen
Paket A/B für 0.24.0: unterscheidbare dauerhafte Waldzustände, wiederkehrende Waldressourcen und passende Rezepte. Weitere Pakete laut QA-Roadmap (Geschichten, Figuren und Wirtschaft / Brauinteraktion) folgen separat. Die verkürzten Tutorial-Karten und bewusst kleinen Stationsschilder bleiben; vorhandene 44px-Touchflächen bleiben erhalten. Die genaue Ursache des berichteten 404 ist unbekannt, da keine URL genannt wurde.

## Änderungen 0.23.0
- Ab Tag 4 optionaler Brief für die erste Waldgeschichte. Ab Tag 11 und 19 folgen die nächsten beiden, jeweils nach Erledigung der vorherigen. Kein Zeitlimit, kein Rufzwang. Verpasste Briefe bleiben bei alten Spielständen verfügbar. Die normale erste Begegnung mit Mira bleibt an Tag 2.
- Neue begehbare 1536 × 1024 Waldlichtung, eigener Eingang im Hof und über Karte/Orte. Drei Sammelstellen, Auftraggeber mit konsistenten Figuren und Porträts, Laufwege, Sternenpartikel und visuelle Veränderungen nach den abgeschlossenen Geschichten. Vorhandene Wind-/Vogelatmosphäre für den Wald und vorhandenes Sprechgeräuschsystem, keine neuen externen Klangdienste.
- Ablauf: Aufträge → Sonderauftrag → Brief annehmen → Waldzutaten physisch einsammeln → normale Zutat mitbringen → am Kessel Resonanz aus dem Hinweis wählen → Sonderelixier abholen → persönlich dem Auftraggeber im Wald geben. Falsche Resonanz verbraucht nichts. Die Abfüllapparatur kann das Sonderelixier automatisch abholen. Der Kessel bleibt während der Arbeit belegt; Pausen-Chargengrenze gilt.
- Seltene Zutaten und Sonderelixiere liegen in separater Auftragstasche, werden weder verkauft noch in den regulären Rucksack geräumt. Keine wiederholbaren Ernten oder Belohnungen. Die drei Sonderrezepturen sind nach Abschluss separat im Kodex dokumentiert; die 40 regulären Rezepte und Meilensteine bleiben unverändert.
- Speicherung: neues Feld `shop.story` mit aktiver Geschichte, Phase, Resonanzwahl, gesammelten Zutaten, angekündigten Briefen und erledigten IDs. Bei fehlendem Feld wird ein leerer Geschichtenstand ergänzt. Laufender Sonderkessel: `shop.devices.brew.kind === "quest"`, mit questId. Alle bestehenden Daten und Schlüssel bleiben erhalten. Übungsladen verwendet dieselben Regeln mit eigenem Speicher. Testmodus Unlock All hebt Zeitgates auf, nicht die Reihenfolge oder den Sammel-/Brauablauf.
- 153/153 Spiel-QA-Szenarien, 6/6 Kampagnen-QA. Drei Geschichten einschließlich echter simulierter Laufwege, falscher Resonanz, erneuter Abholung, abgeschlossener Übergabe und Speichermigration geprüft. Im echten Browser erste Geschichte komplett erledigt: Brief, Wald, Sammeln, Rückweg, Kessel, automatische Abholung, persönliche Abgabe. Prüfansichten 360 × 740, 390 × 844, 500 × 900 und 1440 × 900. Vier 30-Tage-Basissimulationen sind unverändert gegenüber 0.22.0 (optionale Waldgeschichten bewusst nicht eingebucht).
- Offen: drei Geschichten auf einer Waldkarte, keine weiteren Waldgebiete oder täglichen Spezialaufträge; keine subjektive Audioprüfung, keine physische Smartphoneprüfung oder menschliche Langzeitprüfung dieser neuen Version.

## Änderungen 0.22.0
- Der erste besondere Besuch (Mira) ist ab Tag 2 möglich; Tag 1 bleibt der Einführung und normalen Kunden gewidmet. Die Chronik zeigt den neuen Zeitpunkt. Frühere erhaltene Rezeptrollen, Fernaufträge und Besuchsfortschritte bleiben erhalten; Unlock All umgeht die Datumsgrenze nur im Testmodus. Weitere Besuchsdaten bleiben unverändert.
- Neu gezeichnete, unabhängig sichtbare Ausstattung: Doppelkessel, Veredelungswerkstatt, Abfüllapparatur und Resonanzlinse (Himmelskugel/Kodex). Vier teilweise überlagerte, passgenaue Grafikregionen aus einem originalen KI-bearbeiteten Hintergrund. Zusätzliche Kristallfassungen für Meisterapparatur, Kristallherd, Kaskaden-Destille, Sphärenlabor und Akademie. Stationen, Laufwege und vorhandene Bestandsdarstellung bleiben unverändert. Im Ausbaufenster gibt es die konkreten Bildvorschauen bzw. Beschreibungen.
- Freiwilliger Goldverbrauch für die Gildenausstattung (drei Stufen: 1.800, 5.500, 12.000 Gold; Ruf 60/120/175; Voraussetzung Meisterapparatur/Kristallherd/Sphärenlabor, jeweils abends am Ausbau). Die Theke bekommt Wappen und Edelsteinfassungen. Kosmetisch, kein Verkaufsbonus, keine neuen Pflichtausbauten und keine Änderung der bisherigen 27 Ausbau-Typen. Speicherwert: shop.up.showcase (fehlt bei alten Ständen = Stufe 0); Unlock All setzt Stufe 3.
- Der Kodex erklärt den bereits vorhandenen Zweck von Schlacke und seltsamem Trank bei aufgezeichneten Fehlversuchen. Verwertung bleibt unverändert.
- 148/148 Spiel-QA-Szenarien und 6/6 Kampagnenszenarien erfolgreich. Browserprüfung: vorhandener Teststand, Teststart Tag 1, Tageswechsel, Besucherhinweis, Unlock All, bestehender normaler Spielstand, Ausbau-Vorschau, 1440 × 900 und 360/390/500 Pixel Breite. Keine physische Smartphoneprüfung. Vier 30-Tage-Simulationen: Akademie Tag 30 normal, Tag 28 geschäftig; kurze Schichten 26/27.
- Die Preisformeln, bestehenden Kosten/Löhne und Kundenwarteschlangen wurden bewusst beibehalten, da das Spiel positives menschliches Feedback erhielt und die regulären Fortschrittsziele stimmen. Weitere späte Preisglättung bleibt offen; freiwillige Dekoration ist ein zusätzlicher Goldverbrauch, keine ausgewogene verpflichtende Langzeitökonomie. Die Vorschau zeigt vier Basisgeräte und das Wappen, nicht jede einzelne Kristallstufe. Nicht jeder Ausbau besitzt eine eigene vollständig neue Raumgrafik.

## Änderungen 0.19.1
- Auf dem Handy befinden sich Kamera und Zoom (100/130 %) im Menü ☰ → Ansicht & Steuerung. Freie Wahl zwischen Ganzem Raum und Figur folgen; die anfangs unveränderte Einstellung Figur folgen wird nicht automatisch umgeschaltet. Wahl wird lokal unter alchemist-mobile-camera-v1 gespeichert, getrennt vom Spielfortschritt; Standard große Erfolgskarten aus.
- Keine automatische kurze Raumübersicht mehr bei Raumwechseln; keine versehentliche Zoomumschaltung durch Multitouch. Desktop-Kamera wie zuvor.
- Sichtbare Stationsschilder auf 24 px in Raumübersicht, 28 px in Folgeansicht reduziert; unsichtbarer Touchbereich mindestens 44 px hoch. PC-Schilder ebenfalls moderat kompakter. Nur sichtbare Stationen bzw. animierte Tutorial-Ziele im mobilen Ausschnitt; alle Orte jederzeit über Karte.
- Kontextuelle Interaktion nur in unmittelbarer Nähe und wenn kein Laufweg aktiv ist. Meldungen, große Erfolgskarten nach Wunsch, und Bestellwarnung über „Aufträge“. Aktive Einführung bleibt erhalten.
- Der vollständige Raum im Hochformat bleibt wegen des 3:2-Labors bewusst kleiner; kein automatischer Wechsel dieser Wahl. Keine neuen Bilder, Klänge, Rezepte, Wirtschafts- oder Speicherregeln.

## Änderungen 0.19.0
- Mobile Spielfläche füllt den Viewport; kleine Statuszeile, Menü, Meldungssymbol und eine einzige dringende Bestellung. Fußnavigation Laden, Aufträge, Rucksack, Kodex und Karte. Tagesbuch über die Uhr; alle Stationen/Orte über Karte. Keine Seitenscrollleiste.
- Kamera folgt dem Alchemisten in Hoch- und Querformat, 100/130 % Zoom, Übersicht des gesamten Raumes und Zentrierung. Randpfeile zu Stationen hinter dem Bildrand; regulärer Laufweg bleibt erhalten. Bei schmalen Bildschirmen wird bewusst gezoomt und ein Ausschnitt gezeigt; die Übersicht zeigt den Raum vollständig.
- Optionaler Joystick beim Handy im Spielmenü, im Querformat automatisch; Tippen auf Boden und Stationen bleibt möglich. Fenster können über den Griff vergrößert und nach unten geschlossen werden; X und bestehende Tastatursteuerung bleiben.
- „Noch einmal brauen“ fest im Kesselfenster, sobald eine Mischung gespeichert ist. Verwendet dieselben Regeln und Zutaten; startet nicht aus der Ferne. 
- Keine Änderung an Wirtschaft, Preisen, Spielständen, Rezepten, Einführungsregeln oder Grafik-/Audiodateien. Offen für 0.20: Besucherdialoge im unteren Bildschirmbereich, individuelle Sprechgeräusche und weitere Atmosphäre.

## Änderungen 0.18.0
- Neues klar getrenntes Hauptmenü: Spielen, Einstellungen, Übungsladen und Testmodus. Drei unabhängige lokale Spielstände; bisheriger Laden ist Platz 1. Neue Läden: Ruhig, Normal oder Geschäftig. Test bleibt isoliert.
- PC: Vollfenster-Spielfläche, kompakte Statusgruppen, Aufträge/Orte erst auf Anfrage; kein dauerhaftes Seitenpanel, kein doppelter Rohstoffstreifen. Rucksack, Kodex, Personal, Orte und Aufträge über die feste Leiste. Stationsaktionen weiterhin vor Ort durch Laufweg. F zum Vollbild; I Rucksack, K Kodex, J Aufträge, M Orte.
- Kessel-Fenster rechts mit fester Hauptaktion; mobile und PC-Stationen bleiben sichtbar, wenn Fenster geöffnet sind. Hinweis nahe der Interaktionsschaltfläche statt über dem Ausgang.
- Kleine Handyansicht: überflüssige Rohstoff- und Auftragskopien aus dem Hauptbild entfernt, alles weiterhin im Rucksack bzw. in Aufträgen. Steuerung und Stationen sichtbar. Querformat 844×390: Liste neben der Weltaussicht, keine Überlagerung mit Bewegungsaktionen.
- Korrekturen: Stationsnamen bleiben zusammen; angeschnittene Stationsschilder bei schmalem PC in Sichtbereich verschoben. Kein Fortschrittsbalken bei gesperrter Veredelung bzw. fehlgeschlagenem Kesselexperiment am falschen Gerät. Vorhandene Musik und Grafik unverändert.
- Keine Änderungen an Spielökonomie, Rezepten, Inhalten oder Tutorialregeln. Übungsladen und Testmodus behalten eigene Spielstände und Werkzeuge.

## Änderungen 0.17.0
- Alte Tabs können nicht weiter spielen oder beim Schließen neuere lokale Stände überschreiben. Löschbestätigung im Testmodus.
- Dorf-Rohstoffaufträge begrenzt, gekaufte Mineralien nicht profitabel durch bloße Weitergabe; Gartenaufträge bleiben nützlich. Bereits angebotene Aufträge behalten ihre Konditionen.
- Geschäftig ab Tag 3 kürzere Geduld, Verlust −2 Ruf; drei Plätze, moderat häufigere und größere Aufträge.
- Tag 3–13 freiwillige Laboraufgaben (eigene Resonanz-Entdeckung oder an Gartentagen manuelle Ernte), kleine Belohnung, keine Pflicht. Hinweis auf kostenloses Mondmoos-Experiment bei Rohstoffnot.
- Katalysator ab Tag 5: 12 Mondmoos und 25 Forschung, 3 manuelle Kesselvorgänge 30 % kürzer, einmal täglich.
- Sichtbarer Besucherhinweis, schnelle Wege aus dem Auftragsfenster zur Auslage/Theke; der Alchemist muss tatsächlich ankommen. Kompaktere mobile Fenster; keine neue Grafik.
- Korrekturen B2–B8 aus dem Claude-Bericht (Dialog, fehlende Materialien, Einzahl, Tutorial, Abendanzeige, Veredelungsstatus, Kundenzähler).

## Offen / Einschränkungen
- Noch kein menschlicher Langzeittest, keine Prüfung auf echten Smartphones oder subjektive Klangbewertung. Browserprüfung mit echten Layout-Viewport-Größen. Die Weltdarstellung folgt der Figur und kann an sehr breiten/schmalen Seitenrändern Ausschnitte haben; Orte bleiben über das Menü erreichbar. Die mobile Kamera bleibt wählbar; im Gespräch wird die Raumübersicht vorübergehend nach oben versetzt, ohne Zoom oder Ansicht zu ändern.
- Der lokale Speicherschutz verhindert normale Stale-Tab-Konflikte, aber localStorage bietet keine atomare Transaktion bei exakt zeitgleichen Schreibzugriffen separater Prozesse. Speicher bleibt browserlokal.
- Simulierte Spielwege sind abstrahiert; der informierte Spieler nutzt Fernaufträge und Garten. Kurze Schichten erreichen bis Tag 30 26/27 Ausbau-Typen; volle Schichten 27/27. Keine weiteren Preis- oder Rufänderungen. Kein zusammengelegtes Inventar; kein gemeinsamer Abholknopf für beide Geräte.


## Änderungen in 0.21.0
- Ein Tagesklick beim Rohstofflager sammelt den verbleibenden Mondmoosvorrat (5 × aktuelle Sammelmenge, bei Grundkorb +20). Bestehende Teil-Sammlungen und Tageslimits werden übernommen.
- Leere Verkaufsauslage und Theke sind wirklich leer. Bis zu 20 Flaschen repräsentieren den aktuellen Auslagenbestand; der genaue Gesamtbestand steht am Schild. Lagerkisten wachsen mit Ausbau und belegtem Lagerplatz; dekorative Einrichtungsgegenstände im Lagerhaus zählen nicht als Warenbestand.
- Großhandel ist direkt über Station oder Karte erreichbar. Verkauft wird weiterhin nur aus dem Rucksack. Lagerhaus zeigt getrennte Zähler und Testmodus meldet die tatsächlich gefüllte Menge.
- Kamera-Randhinweise blockieren die PC-Kameratasten nicht. Am Handy freiwillig im Menü **Ansicht & Steuerung → Randhinweise in Nahansicht** aktivieren. Voreinstellung aus, damit der Bildschirm ruhig bleibt. Stationsschilder bleiben visuell klein mit 44-px-Touchbereich.
- Einmalige Ladenübersicht, keine doppelten Ausbauwege im Laden, Namen der Helfer weichen Schildern aus. Gespräche verschieben nur vorübergehend den Ausschnitt, ohne die Kameraeinstellung zu ändern.
- Nächstes großes Ziel steht nach der Einführung in der Ladenübersicht; Tag 1–5 auch als kompakter Hinweis, wenn keine Besuchermeldung angezeigt wird. Meldungen werden nacheinander angezeigt, Belohnungen priorisiert; Ruhig zeigt keine Trinkgeldfrist an (Trinkgeldberechnung bleibt gleich).

## Änderungen in 0.20.0 (historisch)
- Besucherdialog als zeitweises unteres Fenster mit identischer Figur, stilisierten individuellen Sprachlauten, Textanimation, Überspringen, Wiederholen und einklappbaren Geschenken.
- Fünf Raumklänge (Laden, Hof, Gewächshaus, Dorf, Lagerhaus), Wechsel bindet nur die neue Szene an. Musik bleibt unverändert. Verkauf, Kesselstart, Abholung und Garten-Handgriffe erhalten dezente lokale Aktionsgeräusche.
- Je Klangkategorie separate Lautstärke 0–100 % und An/Aus, im Menü und im Spiel. Alte boolesche Einstellungen gelten weiter; Testmodus besitzt getrennte Audiooptionen.
- Sichtbare Goldpartikel beim tatsächlichen Kunden; auf der Theke bis zu acht zusätzliche repräsentative Fläschchen aus realem Auslagenbestand; dekorative Fläschchen auf dem Hintergrund sind nicht abzählbarer Bestand.
- Die Helfer erhalten sichtbare Arbeitsgesten (Flasche, Münze, Kiste, Gartenarbeit). Warmer Morgen, neutraler Tag, kühler Abend. Keine neuen Transaktionen, kein zusätzlicher dauerhaft belegter HUD-Bereich.
- Der Testmodus protokolliert Start, Pause und Ende auch bei mehrteiligen Klangnamen. Offline vollständig; tools/make-room-ambience.py erzeugt bei Bedarf die vier neuen originalen MP3s (optionale Entwicklungsabhängigkeiten NumPy/FFmpeg). Die vorgefertigten MP3s benötigen diese nicht.

## Abnahme 0.20.0 (historisch)
139/139 Spiel-QA-Szenarien, 6/6 Kampagnenszenarien; alle vier 30-Tage-Simulationen bytegleich gegenüber dem vorherigen Stand. Browserprüfung des bestehenden Teststands, eines neuen normalen Spielstands und der Dialoge bei 1363×936/1440×900, 360×740 (Spiel) sowie 500×900 (Menü) via echte Browser-Frames. Menü-Lautstärke von 100 auf 45 % gestellt und im normalen Spiel sowie nach Navigation bestätigt. Spielstart und Raumwechsel funktionieren; die Audiowiedergabe wurde durch Browser-Klangereignisse, nicht durch tatsächliches Hören, bestätigt. Physische Touchgeräte und menschlicher 30-Tage-Spieltest bleiben offen. Die Arbeitsgesten sind illustrative 2D-Effekte; keine vollständig neu gezeichneten Animations-Sprites. Ein optionaler Ausbau für zusätzliche Direktaktionen aus der Designanalyse bleibt zurückgestellt: die bestehende Steuerung und Wirtschaft werden nicht verändert.

## Abnahme 0.21.0
143/143 Spiel-QA-Szenarien, 6/6 Kampagnenszenarien. Vier 30-Tage-Profile sind bytegleich mit 0.20.0; Preise, Löhne, Rufgrenzen und Mengen unverändert. Browserprüfung des bestehenden separaten Test-Spielstands und eines neuen normalen Spiels, einschließlich Sammeln, Großhandel, Ladenübersicht, Ortsmenü, Unlock All, Lagerbestand und Besucherdialog. PC 1440×900 und 1024×768, Handy-Ansichten 360×740, 390×844, 500×900 per Browser-Frames. Kein echter Gerätetest. Keine neue spätspielbezogene Wirtschaft, sichtbare Ausbauten aller Geräte oder neue Fehlmischungsnutzung; diese liegen außerhalb 0.21.0. Bei sehr engem Folgeausschnitt sind weitere Stationen über Karte erreichbar. Visuelle Waren sind bis zur Anzeigegrenze repräsentativ, nicht 1:1 für jeden großen Bestand.
