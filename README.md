# ALCHEMIST – From Matter to Mastery
**Version 0.42.0**

Ein gemütlicher Alchemistenladen, hinter dem ein düsterer Wald beginnt. Eigene Mischungen entdecken, Kundschaft kennenlernen, den Laden ausbauen und Waldgeschichten lösen.

## Spielen
`dist/index.html` im Browser öffnen. Keine Installation, keine Internetverbindung nötig. Falls der Browser lokale Dateien einschränkt: `python3 -m http.server 8000 --directory dist` und http://localhost:8000 öffnen.

## Bauen und prüfen
```bash
node build.cjs               # baut dist/ und den Ordner online/ zum Hochladen
node tests/game-qa.cjs       # Spielregeln
node tests/campaign-qa.cjs   # Besucher und Fernaufträge
node tests/lang-audit.cjs    # sucht Texte ohne englische Fassung
node tests/balance-sim.cjs   # rechnet 30 Tage in vier Läufen durch
```

## Aufbau (`dist/`)
| Datei | Inhalt |
|---|---|
| index.html, menu.js/css | Startmenü, Welten, Sicherungscode, Ton |
| game.html, tokens.css, style.css, look.css | Spielfläche, Farben, Schriften, Fenster |
| recipes.js, economy.js | Rezepte, Rohstoffe, alle Verbesserungen und Preise |
| savegame.js | Laden, Speichern, Geduld-Tabelle |
| brewing.js, production.js, upgrades.js | Kessel, Herstellung, Kauf von Verbesserungen |
| skilltree.js | der Skilltree: nur Anordnung und Darstellung |
| customers.js, folk.js, talk.js, find.js | Kunden, Stammkunden, Anliegen, Begebenheiten, Gespräche, Geschenke |
| day.js, daygoals.js, enterprise.js, business.js, village.js, campaign.js, progress.js | Tageslauf, Ziele, Personal, Garten, Dorf, Aufträge |
| story*.js, expedition*.js, traces.js, night*.js | Waldgeschichten, Rätsel, Hilfestufen, die lange Nacht |
| world.js, world-draw.js, places.js, puzzle-draw.js, keepsakes.js, ambience.js, characters.js, workshop.js | Laufen und Zeichnen |
| icons.js, lang.js, soundscape.js, audio-prefs.js, celebration.js | Symbole, Englisch, Klänge, Erfolgskarten |
| panels.js, hud.js, desktop.js, mobile.js, tutorial.js, testmode.js, game.js | Fenster, Anzeige, Bedienung, Einführung, Testmodus, Hauptschleife |

Neuer Spielteil: Datei in `dist/teile/` ablegen (wird automatisch eingebaut) und über `Extend` (extend.js) einhängen. Englische Texte dazu in `sprache/NAME.txt` als „Deutsch|English“, Prüfungen in `tests/teile/NAME.cjs`.

## Zeit
Eine Regel, eine Stelle (`timeRules()` in brewing.js): In Geschichten, im Wald, im Skilltree und in der Ladenpause steht alles still.

## Spielstände
Im Browser unter `alchemist-0.3-normal` (weitere Plätze mit `-slot-2`, `-slot-3`, benannte Welten eigene Schlüssel), Test getrennt unter `alchemist-test-v1`. Ältere Stände werden beim Laden ergänzt, nichts wird gelöscht. Zum Umziehen: Sicherungscode im Startmenü.

## Testmodus
`dist/game.html?test=1`. Eigener Spielstand, Starttage, Tempo, „Alles freischalten“.

## Weitere Unterlagen
FORTSCHRITT.md (Stand jedes Punkts der Überholung), CHANGELOG.md, BALANCE.md, SIMULATION.md, ROADMAP.md
