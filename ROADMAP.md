# Offene Punkte und Fahrplan

## Bekannte Schwächen
- Kundensätze wiederholen sich; die Figuren haben noch keine eigene Sprechweise.
- Regen ist dezent; Tageszeiten ändern nur das Licht.
- Der zweite Laden ist eine gespiegelte Ladengrafik, keine eigens gemalte Karte.
- Die Waldstationen nutzen einfache gezeichnete Requisiten.
- Auf schmalen Bildschirmen sind Ausgangsknöpfe am Rand teils abgeschnitten.

## Nächste Etappen (nach Wirkung)
1. Stammkunden mit Namen, eigener Sprechweise, Beziehung und kleinen Aufträgen, die auf deine Entscheidungen reagieren.
2. Alchemie vertiefen: Reinheit, Nebenprodukte.
3. Haupthandlung mit den Waldgeschichten verbinden.
4. Eigene Grafiken für neue Orte, Pflanzen-Animationen.
5. 30-Tage-Lauf mit Geschenken, danach Wirtschaft nachstellen.

## Wiedereinstieg
`node build.cjs && node tests/game-qa.cjs && node tests/campaign-qa.cjs`. Skripte liegen einzeln in `dist/` (Geschichte: night*.js, Blasen/Geschenke: talk.js, Stimmung: ambience.js). Nach Änderungen immer neu bauen.
