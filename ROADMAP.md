# Offene Punkte und Fahrplan

## Bekannte Grenzen
- Der Laden hinter der Tür nutzt die gespiegelte Ladengrafik mit eigenen Einzelheiten, keine eigens gemalte Karte.
- Bilder tauschen Peter, ChatGPT und Claude über den Zweig `bilder` aus. Im Spiel liegen sie als `dist/assets/prop-….webp`.
- Der alte Übungsmodus (`TRAINING_MODE`) ist fest abgeschaltet, sein Code läuft aber noch mit. Das Entfernen berührt fast jede Datei und ändert am Spiel nichts.
- `style.css` enthält Schichten aus vielen Versionen.

## Nächste Schritte nach Nutzen
0. Gemalte Zeichen für den Steinkreis einbauen (Glocke, Laterne, Kreide, Spiegel, Schlüssel; Vorlagen liegen im Zweig `bilder`).
1. Weitere Bilder über den Zweig `bilder` ersetzen, zum Beispiel ältere Figuren.
0b. Gemalte Bilder für Ruben, Gedenktafel, die vier Gläser und den Lichterstand (im Moment gezeichnet oder umgefärbt).
2. Einen zweiten Missionstag mit anderem Ort und anderem Rätsel (erster: Ilvi, 0.38.0).
3. Weitere Fälle nach demselben Schema (`CASES` in case.js) und weitere Stammkunden (`PEOPLE` in folk.js).
4. Eigene Grafik für den Laden hinter der Tür.

## Bewusst offen
Gilden, Kämpfe und das Ende der Geschichte entscheidet der Autor.
