# BALANCE

## Stand 0.37.0
Grundpreise, Löhne, Rufgrenzen und Preise im Skilltree sind gegenüber 0.36.0 unverändert. Dazugekommen: Tageslaune (passende Elixiere bringen etwas mehr), Yaras Brotkorb (+10 s Geduld), Tareks Kontakt (+10 % auf Fernaufträge). Die frühe Lichtseide bringt in zehn Tagen weniger als das Doppelte; ein Eingriff war nicht nötig. Zahlen: SIMULATION.md.

---
# Ältere Angaben ab 0.24.0

0.24.0 ergänzt die Waldgeschichten; bisherige Preise, Löhne, Rufgrenzen und Ausbauten bleiben unverändert. Alle vier Basissimulationen sind bytegleich zum vorherigen Stand.

## Neue Waldwirtschaft · 0.24.0
| Kapitel abgeschlossen | Zutat | Tagesmenge | Handelsrezept (Grundpreis) |
|---|---|---:|---|
| Laterne (ab Tag 4) | Mondlichtpilz (8) | 4 | Mondpilzessenz (40): Mondlichtpilz + Mondmoos, Ruhe, 18 Gold; Laternennektar (41): Mondlichtpilz + Sternensalz, Fluss, 24 Gold |
| Wurzeln (ab Tag 11) | Bernsteinharz (9) | 3 | Harzbalsam (42): Bernsteinharz + Glutstein, Ruhe, 32 Gold |
| Herz (ab Tag 19) | Quellwasser (10) | 3 | Lichtungselixier (43): Quellwasser + Mondlichtpilz, Fluss, 42 Gold |

Tägliche Begrenzung je Quelle, unabhängig vom Zeitpunkt, maximal 18 Stück einer Waldzutat im Rohstoffvorrat. Kein Marktverkauf der Waldzutaten, keine Helferbeschaffung, kein Offline-Nachschub. Sonderauftragsmengen und Belohnungen bleiben separat unverändert. Pro Tag höchstens ein gezielter Besuch als Stammkundenbestellung (1 Elixier, 180 Sekunden, ersetzt einen regulären Besuch; nur wenn die Bestellung grundsätzlich erfüllbar ist). Sonstige Kunden fordern Waldelixiere nur bei Warenbestand. Alle Elixiere unterliegen weiter der normalen Lager-/Rucksackgrenze, dem Verkaufsbonusdeckel und der Großhandelsregel.

Preise, Löhne, Rufgrenzen und Tagesmengen unverändert gegenüber 0.20.0. Die vier Balance-Simulationen wurden mit Besuch ab Tag 2 neu berechnet; Ergebnisse in SIMULATION.md. Die Sammelaktion wurde in 0.21 vereinfacht; ein Tagesklick liefert die bisherigen fünf Portionen auf einmal.

Rezept- und Ausbaupreise der 0.15.0 gelten unverändert; aktuelle Rohstoffpreise siehe unten.

## Rezeptpreise (Gold pro Stück, ohne Aufschläge)

Meisterelixiere: zwei Zutatenpreise × 2, sofern beide Grundrezepte sind. Enthält eine Formel mindestens ein Meisterelixier, gilt × 1,5. Abhängigkeiten werden in Rezeptreihenfolge berechnet, auf ganze Gold gerundet (0,5 aufrunden). Die alte Mindestgrenze und zusätzliche Preisprüfung beim Kunden entfallen.

| ID | Rezept | 0.14.0 | 0.15.0 | Typ |
|---:|---|---:|---:|---|
| 0 | Waldessenz | 8 | 8 | Grund |
| 1 | Lebenslicht | 13 | 13 | Grund |
| 2 | Flammenblüte | 14 | 14 | Grund |
| 3 | Dämmertrank | 21 | 21 | Grund |
| 4 | Seelenharz | 34 | 34 | Grund |
| 5 | Sonnenstaub | 9 | 9 | Grund |
| 6 | Phönixglas | 16 | 16 | Grund |
| 7 | Silberne Träne | 25 | 25 | Grund |
| 8 | Sternennektar | 38 | 38 | Grund |
| 9 | Glutkern | 10 | 10 | Grund |
| 10 | Polarflamme | 27 | 27 | Grund |
| 11 | Drachenherz | 42 | 42 | Grund |
| 12 | Nebelperle | 22 | 22 | Grund |
| 13 | Astralspiegel | 45 | 45 | Grund |
| 14 | Stein der Meister | 65 | 65 | Grund |
| 15 | Auroradestillat | 256 | 42 | Meister · 0 + 1 |
| 16 | Glasblüte | 256 | 60 | Meister · 2 + 6 |
| 17 | Sonnenanker | 256 | 38 | Meister · 5 + 9 |
| 18 | Mondperlenfluid | 256 | 86 | Meister · 3 + 12 |
| 19 | Astralfaser | 256 | 126 | Meister · 7 + 8 |
| 20 | Drachenquarz | 256 | 138 | Meister · 10 + 11 |
| 21 | Traumharz | 256 | 158 | Meister · 4 + 13 |
| 22 | Opus Magnum | 330 | 206 | Meister · 14 + 8 |
| 23 | Silbertau | 30 | 30 | Grund |
| 24 | Lichtseide | 85 | 85 | Grund |
| 25 | Nebelrune | 98 | 98 | Grund |
| 26 | Traumblüte | 118 | 118 | Grund |
| 27 | Nachtfeuer | 132 | 132 | Grund |
| 28 | Ewigmond | 150 | 150 | Grund |
| 29 | Sphärenstaub | 195 | 195 | Grund |
| 30 | Kosmoskern | 225 | 225 | Grund |
| 31 | Sternenlotus | 255 | 255 | Grund |
| 32 | Silberphiole | 310 | 230 | Meister · 23 + 24 |
| 33 | Mondspiegel | 375 | 246 | Meister · 25 + 7 |
| 34 | Nox Aeterna | 500 | 500 | Meister · 26 + 27 |
| 35 | Ewigblüte | 812 | 315 | Meister · 28 + 16 |
| 36 | Himmelskrone | 840 | 840 | Meister · 29 + 30 |
| 37 | Traumkompass | 970 | 746 | Meister · 31 + 26 |
| 38 | Stein der Ewigkeit | 1620 | 1095 | Meister · 32 + 34 |
| 39 | Prima Materia | 4920 | 2903 | Meister · 36 + 38 |

## Verkaufsboni
Alle Prozentaufschläge werden addiert und gemeinsam auf +100 % des Grundpreises begrenzt. Laden: +25 % Kundenaufschlag, +20 % je Gildenhandel-Stufe, +12 % je Handelskontor-Stufe, +25 % Königliche Konzession, +15 % Markttag. Trinkgeld wird auf den Grundpreis berechnet und auf die verbleibende Bonusgrenze gekappt. Händlerpreis: Grundpreis × (1 + min(100 %, Handelsboni)). Großhandel wie vorher: 45 % davon, pro weiterem Stück derselben Sorte × 0,78, mindestens 1 Gold; Tagesreset. Automatische Verkäufe erhalten kein Trinkgeld.

## Ausbauten – alt/neu (erste Stufe)
Ruf, Forschung, Stufenanzahl und Voraussetzungen wurden nicht erhöht. Die Preise basieren auf zwei 30-Tage-Simulationen. Weiterhin kostet der Tutorialkorb 35 Gold, der Aether-Automat 2.500 Gold.

| Ausbau | 0.14.0 Gold | 0.15.0 Gold | Forschung | Ruf | Stufen | Faktor |
|---|---:|---:|---:|---:|---:|---:|
| Verstärkter Sammelkorb | 35 | 35 | 0 | 0 | 3 | 1.55 |
| Resonanzlinse | 120 | 250 | 12 | 2 | 1 | 1 |
| Ewigglut-Kessel | 140 | 260 | 12 | 3 | 3 | 1.5 |
| Gärtnerwerkzeug | 200 | 400 | 20 | 5 | 1 | 1 |
| Aether-Atelier | 380 | 750 | 30 | 10 | 3 | 1.5 |
| Gildenhandel | 350 | 850 | 25 | 12 | 3 | 1.5 |
| Handelskarren | 900 | 2100 | 65 | 30 | 1 | 1 |
| Aether-Automat | 2500 | 2500 | 100 | 60 | 1 | 1 |
| Meisterlabor | 5500 | 14000 | 230 | 110 | 1 | 1 |
| Vergoldetes Schaufenster | 180 | 300 | 0 | 3 | 1 | 1 |
| Doppelkessel | 360 | 540 | 20 | 6 | 1 | 1 |
| Liefervertrag | 220 | 360 | 12 | 4 | 1 | 1 |
| Veredelungswerkstatt | 420 | 700 | 25 | 5 | 1 | 1 |
| Großes Warenlager | 850 | 1400 | 45 | 15 | 1 | 1 |
| Regalgehilfe | 380 | 680 | 25 | 8 | 1 | 1 |
| Abfüllapparatur | 700 | 1250 | 40 | 18 | 1 | 1 |
| Ladenhelfer | 850 | 1500 | 50 | 22 | 1 | 1 |
| Meisterapparatur | 1800 | 4200 | 90 | 40 | 1 | 1 |
| Königliche Konzession | 2800 | 6000 | 130 | 65 | 1 | 1 |
| Silbernes Gewächshaus | 1800 | 4000 | 100 | 45 | 3 | 1.35 |
| Gildenlager | 2500 | 5500 | 120 | 75 | 3 | 1.35 |
| Kaskaden-Destille | 3200 | 7800 | 150 | 90 | 4 | 1.35 |
| Kristallherd | 4000 | 10000 | 190 | 115 | 5 | 1.3 |
| Handelskontor | 4800 | 12500 | 240 | 135 | 5 | 1.3 |
| Gildenmeister als Helfer | 5500 | 14500 | 270 | 150 | 3 | 1.3 |
| Sphärenlabor | 6500 | 22000 | 325 | 175 | 4 | 1.3 |
| Akademie der Alchemie | 8000 | 30000 | 400 | 210 | 3 | 1.3 |

Kosten je Stufe = ceil(Grundwert × Faktor^(Stufe−1)); Ruf bleibt.

| Ausbau | Gold je Stufe | Forschung je Stufe | Ruf |
|---|---|---|---:|
| Verstärkter Sammelkorb | 35, 55, 85 | 0, 0, 0 | 0 |
| Resonanzlinse | 250 | 12 | 2 |
| Ewigglut-Kessel | 260, 390, 585 | 12, 18, 27 | 3 |
| Gärtnerwerkzeug | 400 | 20 | 5 |
| Aether-Atelier | 750, 1125, 1688 | 30, 45, 68 | 10 |
| Gildenhandel | 850, 1275, 1913 | 25, 38, 57 | 12 |
| Handelskarren | 2100 | 65 | 30 |
| Aether-Automat | 2500 | 100 | 60 |
| Meisterlabor | 14000 | 230 | 110 |
| Vergoldetes Schaufenster | 300 | 0 | 3 |
| Doppelkessel | 540 | 20 | 6 |
| Liefervertrag | 360 | 12 | 4 |
| Veredelungswerkstatt | 700 | 25 | 5 |
| Großes Warenlager | 1400 | 45 | 15 |
| Regalgehilfe | 680 | 25 | 8 |
| Abfüllapparatur | 1250 | 40 | 18 |
| Ladenhelfer | 1500 | 50 | 22 |
| Meisterapparatur | 4200 | 90 | 40 |
| Königliche Konzession | 6000 | 130 | 65 |
| Silbernes Gewächshaus | 4000, 5400, 7290 | 100, 135, 183 | 45 |
| Gildenlager | 5500, 7425, 10024 | 120, 162, 219 | 75 |
| Kaskaden-Destille | 7800, 10530, 14216, 19191 | 150, 203, 274, 370 | 90 |
| Kristallherd | 10000, 13000, 16900, 21970, 28561 | 190, 247, 322, 418, 543 | 115 |
| Handelskontor | 12500, 16250, 21125, 27463, 35702 | 240, 312, 406, 528, 686 | 135 |
| Gildenmeister als Helfer | 14500, 18850, 24505 | 270, 351, 457 | 150 |
| Sphärenlabor | 22000, 28600, 37180, 48334 | 325, 423, 550, 715 | 175 |
| Akademie der Alchemie | 30000, 39000, 50700 | 400, 520, 676 | 210 |

## Personal und Gebäude
| Person | Einstellung Gold / Forschung | Ruf | Lohn / Abend |
|---|---:|---:|---:|
| Eda | 680 / 25 (Regalgehilfe) | 8 | 15 |
| Elin | 180 / 0, Gewächshaus | 8 | 20 |
| Varek | 650 / 0 | 35 | 30 |
| Jorin | 1500 / 50 (Ladenhelfer) | 22 | 40 |

Aktive Helfer werden in aufsteigender Lohnhöhe bezahlt; bei Geldmangel kein Teilabzug. Freiwillig pausierte und lohnbedingt heute pausierte Helfer kosten am Abend 0 Gold. Nach einem unbezahlten Ausfalltag wird die alte Aufgabe am Folgetag wieder aktiv. Eigentum und Level bleiben. Bereits beendete alte Tage werden nicht rückwirkend belastet. Fortbildung: gerundet 65 × 1,8^(Stufe−1) Gold; 5 × Stufe Forschung, bis Stufe 5.

| Gebäude | Gold | Forschung | Ruf | Kapazität |
|---|---:|---:|---:|---|
| Gewächshaus | 60 | 0 | 1 | zwei Beete |
| Beet 3 | 140 | 0 | 8 | +1 Beet |
| Beet 4 | 260 | 0 | 14 | +1 Beet |
| Lagerhaus 1 | 250 | 15 | 8 | 80 Elixiere |
| Lagerhaus 2 | 700 | 45 | 25 | 200 Elixiere |
| Lagerhaus 3 | 1.800 | 100 | 60 | 420 Elixiere |

## Rohstoffpreise (Dorfmarkt)
| Rohstoff | 0.15.0 je 10 | 0.16.0 je 1 | 0.16.0 je 10 |
|---|---:|---:|---:|
| Mondmoos | 12 | 4 | 40 |
| Sternensalz | 16 | 6 | 60 |
| Glutstein | 20 | 6 | 60 |
| Nebelkristall | 24 | 10 | 100 |
| Aethersplitter | 28 | 16 | 160 |
| Silberwurzel | 32 | 20 | 200 |
| Nachtlotus | 36 | 36 | 360 |
| Himmelsopal | 40 | 55 | 550 |

Kaufmengen 1, 5, 10, 30; 20 % Liefervertragsrabatt. Tagesbestand 60 + 30 mit Vertrag + 60 mit Handelskarren. Eine kostenlose Mondmoos-Tagesernte (5 × aktuelle Sammelmenge; Grundkorb 20). Bei einem alten teilweise genutzten Tageslimit nur die verbleibenden Portionen. Neu erzeugte Rohstoff-Dorfaufträge: Menge maximal 14 (6 + 2 je 20 Ruf); Mondmoos 3 G, Silberwurzel 4 G, Nachtlotus 6 G pro Stück, maximal 84 G. Mineralien: 72 % des regulären Marktpreises, abgerundet, mindestens 1 und maximal 120 G; weniger als der vergünstigte Einkaufspreis. Alte offene Aufträge behalten Preis und Menge. Elixier-Dorfaufträge unverändert. Beispiel Lebenslicht: 10 Gold für zwei einzeln gekaufte Zutaten, regulärer Kundenerlös 32 Gold vor Trinkgeld und weiteren Boni (Umsatz/Kosten 3,2 statt rund 11,4).

## Wartezeiten und Kundenverkehr
| Profil | Geduld ab Tag 3 [s] | Trinkgeldfenster [s] | Manueller Bonus |
|---|---:|---:|---:|
| Normal | 90 | 65 | 10 % |
| Eilig | 60 | 45 | 20 % |
| Vorrat | 120 | 90 | 15 % |
| Geschenk | 100 | 60 | 12 % |
| Geduldig | 180 | 100 | 8 % |

An Tag 1–2 bekommen alle neuen Kunden 180 s. „Ruhig“ bedeutet unendliche Geduld in allen Tagen; die verbleibende Zeit wird nicht heruntergezählt. Beim Wechsel zu Normal/Geschäftig geht sie weiter. Außerhalb des Ladens, bei Ausblenden des Browser-Tabs, bei Ladenpause, während der Einführung und abends wird die Wartezeit angehalten. Entgangene oder bewusst abgelehnte Bestellung: an Tag 1–2 kein Rufverlust; ab Tag 3 −1 Ruf (Geschäftig −2), nie unter 0. Große Bestellungen (ab 5 Stück) nur bei entsprechendem vorhandenen unreservierten Bestand in Rucksack/Auslage; 180 s Geduld. Jorin und andere Verkaufshilfen erhalten kein Trinkgeld.

Normal bis zu 2 Kunden, Ruhig 1, Geschäftig 3; Spawn-Basis 42 s, mit Schaufenster 36 s, Ruf-/Verkehrsmodifikatoren. Geschäftig: Intervall ×0,8, Bestellungsmengen ×1,10; ab Tag 3 Geduld ×0,75, außer große bestandsabhängige Bestellungen (180 s). Alte laufende Bestellungen bleiben bei den bisherigen Konditionen. Dauer Geschäftstag 240 s, Uhr stoppt im Hof, Abend und bei Ladenpause wie zuvor. Der Automat stoppt je Rezept am Gesamtbestand, Standard 20, wählbar bis 999, zusätzlich am Rucksacklimit. Produktion im pausierten Betrieb zusätzlich über die bestehenden Tages-Chargenlimits beschränkt.

## Tagesziele ab Paket 4
Die vier Typen wechseln im Rhythmus von vier Tagen. Ruf wird jeweils am Tagesbeginn ausgewertet.
| Ziel (Tag im Zyklus) | Anforderung |
|---|---|
| Kunden (1) | 2 + abrunden(Ruf/55), höchstens 5 |
| Bestimmte Sorte (2) | 3 + abrunden(Ruf/30), höchstens 12 Stück eines bekannten, aus freigeschalteten Rohstoffen braubaren Grundelixiers. Kunden fragen nach diesem Produkt, wenn noch Bedarf besteht und es nicht bereits bestellt ist. |
| Ladenumsatz (3) | 50 + 4 × Ruf Gold, nur Ladenverkäufe einschließlich Trinkgeld |
| Kein Kunde verloren (4) | 0 verlorene Bestellungen und 1 + abrunden(Ruf/60), höchstens 5 bediente Kunden; Auszahlung ausschließlich bei Feierabend |

Bonus: 24 + 6 × abrunden(Ruf/30) Gold und 3 + abrunden(Ruf/30) Forschung. Einmal pro Tag. Alte laufende Tagesziele behalten ihre bisherige Anforderung und Belohnung (12 Gold je Zielkunde, Ziel + 1 Forschung). Tag 1 hat wie bisher 2 Kunden als Ziel und 24 Gold + 3 Forschung.

## Kapazitäten und Gartenarbeit
- Rucksack: 60 Grund- und Meisterelixiere zusammen. Rohstoffe, Schlacke und seltsame Tränke zählen nicht. Auslage, Lagerhaus und reservierte Fernaufträge bleiben separat.
- Produktion reserviert Ergebnisplätze im Rucksack; unbekannte Resonanz/Mischung reserviert vorsichtshalber den höchsten möglichen Ertrag. Veredelung berücksichtigt die zwei verbrauchten Elixiere je Charge. Alte überfüllte Inventare bleiben vollständig erhalten; fertige Produkte warten auf freie Plätze. Lager-/Auslagerückgabe und Auftragsauspacken erfolgen bis zur verfügbaren Kapazität.
- Automatische Gartenhilfe sammelt höchstens 60 Stück pro Pflanze. Sie erntet bei Bedarf bis zum Zielvorrat und sät die knappste freigeschaltete Pflanze, bei Gleichstand bevorzugt die mit weniger laufenden Beeten. Wenn alle Pflanzen 60 erreicht haben, bleibt die Gartenhilfe stehen. Ungeernteter Überschuss wird nicht eingelagert; manuelle Ernten dürfen die 60 überschreiten, weiterhin mit dem unveränderten Tageslimit von 3 Ernten je Beet. Gilt bei jeder zugewiesenen Gartenhilfe, nicht nur Elin.

Alle weiteren Rezept-, Kampagnen- und Rufschwellen stehen als Datenlisten in economy.js, game.js, enterprise.js, campaign.js und village.js.

### Tag-1-Korrekturen (0.14.0)
- Warnung bei 30 Sekunden verbleibender Kundengeduld; bei Zeitablauf ab Tag 3 ein Rufpunkt Abzug, nie unter 0.
- Übungsladen: seit 0.15.0 identische Regeln und Einführung wie im Hauptspiel, eigener Speicherstand.
- Adept ab 35 EP plus 1 bedientem Kunden; Geselle ab 75 EP plus 5 bedienten Kunden; höhere Ränge zusätzlich ursprüngliche EP-Grenzen, mindestens 5 bediente Kunden.
- Mira: Waldessenz und das zweite bisherige Mira-Rezept nur dann als Rolle, wenn sie noch unbekannt sind; kein Lebenslicht. 40 Forschung je bereits selbst entdeckter Mira-Formel, zusätzlich zu ihrem bisherigen Grundgeschenk.

## Resonanz 0.16.0
Unbekanntes zugeordnetes Rezept + falsche Resonanz: Rohstoffe werden verbraucht, Ergebnis ist nur ein Hinweis, keine Ware, EP, FP oder Entdeckung. Bekannte Rezepte mit falscher Resonanz: verringerter Ertrag, keine EP/FP. Nicht zuordenbare Mischungen können weiterhin Nebenprodukte ergeben. Ältere laufende Chargen werden nach ihren ursprünglichen Zusagen abgewickelt.


## Optionale Laboraufgaben und Katalysator (0.17.0)
- Tag 3–13: höchstens eine freiwillige Aufgabe täglich, 14 Gold + 3 Forschung. Zwei freigeschaltete Zutaten eines noch unbekannten Grundrezepts als Hinweis, keine verratene Resonanz. An Tag 5, 8, 11 (bei gebautem Gewächshaus) oder ab Tag 5 ohne offene Formel: einmal selbst ernten. Automatische Ernte zählt nicht.
- Ab Tag 5 am Kessel: 25 Forschung + 12 Mondmoos gegen drei manuelle Kesselstarts mit Zeitfaktor 0,7; max. einmal täglich, keine zusätzliche Ausbeute/EP/FP; Restladungen bleiben erhalten.
- Rezeptpreise, Löhne, Markt-Grundpreise und Ausbaupreise unverändert zu 0.16.0. Simulationen: komplette Normal-/Geschäftig-Schichten erwerben alle 27 Ausbau-Typen bis Tag 30/29; kurze Schichten erreichen 26/27.


## Optionale Gildenausstattung (0.22.0)

| Stufe | Gold | Forschung | Ruf | Voraussetzung | Effekt |
|---|---:|---:|---:|---|---|
| Vergoldetes Gildenwappen | 1800 | 0 | 60 | Meisterapparatur | Wappen an der Theke |
| Smaragd-Insignien | 5500 | 0 | 120 | Kristallherd und Gildenausstattung Stufe 1 | Zwei grüne Edelsteine |
| Meisterinsignien | 12000 | 0 | 175 | Sphärenlabor und Gildenausstattung Stufe 2 | Zwei weitere Kristallfassungen |

Nur abends vor Ort bei Ausbau, ausschließlich kosmetisch, keine Boni oder zusätzlichen Löhne, Gesamtkosten 19.300 Gold. Der erste besondere Besuch Mira kommt ab Tag 2 statt Tag 1. Keine Änderungen an den bisherigen Rezeptpreisen, Löhnen und regulären Ausbaukosten.

## Einmalige Sonderaufträge (0.23.0)
| Kapitel | Frühestens | Waldzutaten | Normale Zutaten | Dauer | Gold | Forschung | EP | Ruf |
|---|---:|---|---|---:|---:|---:|---:|---:|
| Die erloschene Waldlaterne | 4 | 2 Mondlichtpilze, 1 Quellwasser | 1 Mondmoos | 6 s | 110 | 18 | 25 | 2 |
| Das Schweigen der Wurzeln | 11 | 2 Quellwasser, 2 Bernsteinharz | 2 Sternensalz | 8,5 s | 420 | 35 | 45 | 3 |
| Das Herz der Lichtung | 19 | 3 Mondlichtpilze, 2 Quellwasser, 3 Bernsteinharz | 3 Glutstein | 10,5 s | 900 | 70 | 75 | 4 |

Die Aufgaben sind nur einmal pro Spielstand erfüllbar. Jeder Auftrag benötigt die Fertigstellung des vorherigen. Die seltenen Zutaten lassen sich nur einmal in der benötigten Menge sammeln. Keine Handelswerte, keine Verkäufe, keine Rucksackplätze, je Auftrag eine Kesselcharge. Insgesamt freiwillig 1.430 Gold, 123 Forschung, 145 EP und 9 Ruf; weitere reguläre Meilensteine können dadurch ausgelöst werden. Testmodus kann Tagesgates umgehen; die Wirtschaftsdaten des normalen Modus bleiben unverändert.

## 0.26/0.27 – Ergänzungen (Claude)
- Pflanzen-Lagerlimit 300. Grund: im 30-Tage-Spieltest über 2.000 ungenutzte Pflanzen. Überbestände bleiben.
- Die lange Nacht: Start frühestens Tag 22, Kapitelabstand 2 Tage. Kosten: 10 Mondmoos bei einer Wahl. Einmalige Belohnung je nach Entscheidung 300 / 400 / 900 Gold (900 mit 12 Ruf). Tagesgabe je nach Ende 0 / 40 / 60 Gold, +20 bei hohem Vertrauen (wiederkehrend, nur nach Abholen vor Ort).
- Kundengeschenke: 4 eigene Verkäufe, max. 1 pro Spieltag, 12–30 Gold, 4–6 Rohstoffe; beim 1., 4., 7. … Geschenk zusätzlich ein noch unbekanntes Grundrezept, dessen Rohstoffe freigeschaltet sind. Das beschleunigt die Rezeptfreischaltung etwas; im Langzeitspiel noch nicht bewertet. Verkäufe durch Helfer zählen nicht.

## 0.36.0 Marktfaktor
Basisrezepte ab Preis 60: Tag 1–2 ×0,55, Tag 3–4 ×0,75, ab Tag 5 ×1; je heute verkauftem Stück −6 % (mindestens 60 %). Lichtseide (85) bringt an Tag 1 rund 47 statt 85 Grundwert.
Umsatzziel: mindestens 50 + 4×Ruf, sonst 60 % des Vortagsumsatzes (höchstens 600).
