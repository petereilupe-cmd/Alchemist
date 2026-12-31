# Bilder neu malen (für ChatGPT / Codex)

In `bilder/vorlagen/` liegen einfache Vorlagen. Male jede neu als hochwertige, gemalte Spielgrafik
und lege das Ergebnis **mit genau demselben Dateinamen** in `bilder/fertig/` ab.

## Stil
Handgemaltes, düster-warmes Fantasy-Spiel: Alchemistenladen und alter Wald. Gedämpfte Farben, dunkles Holz,
Messing, Moosgrün, warmes Kerzenlicht. Licht von links oben. Feine, echte Materialien.
Keine dicken Comic-Umrisse, keine Pixel, kein Text im Bild. Als Stilvorbild dienen
`dist/assets/shop-interior.webp` (falls vorhanden) und die übrigen Ortsbilder in `dist/assets/`.

## Regeln
- Form, Haltung, Blickwinkel und Seitenverhältnis der Vorlage behalten.
- `prop-…`, `pflanze-…`, `figur-…`: nur der eine Gegenstand mit etwas Rand, **durchsichtiger Hintergrund** (PNG),
  kein Boden, kein Schatten, kein Leuchten, saubere Kanten.
- `ort-…`: ganzes Bild ohne Durchsichtigkeit, 1536 × 1024 oder größer im selben Verhältnis. Die freie Bodenfläche
  in der Mitte und unten muss leer bleiben, dort laufen Figuren. Keine Figuren ins Bild malen.
- `figur-ilvi`: ein Kind in warmer Winterkleidung, freundlich und harmlos dargestellt.
- `figur-…`: Anordnung der Posen im Bild nicht verändern.

## Arbeitsweise
- Nur Dateien in `bilder/fertig/` anlegen. **Keinen Code und nichts in `dist/` ändern.**
- Auf einem eigenen Zweig arbeiten (`bilder/…`) und einen Pull Request öffnen.
- Mit diesen anfangen: `ort-glockenhain`, `prop-frostglocke`, `prop-klanghalm`, `prop-bett-ilvi`, `figur-ilvi`.

Einbauen, Zuschneiden und Farben anpassen übernimmt danach Claude.
