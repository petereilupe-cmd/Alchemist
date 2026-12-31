# 30-Tage-Balance-Simulation – ALCHEMIST 0.24.0

Vier reproduzierbare Läufe mit `node tests/balance-sim.cjs`, optional `--busy`, `--short` oder beides. Fester Seed, Produktionsbundle, echte Markt-, Produktions-, Verkaufs-, Garten-, Auftrags-, Lohn- und Kauftransaktionen. Der informierte Spieler besucht Mira jetzt bereits an Tag 2, nicht erst Tag 3. Abstrahierte Laufwege, keine Testmodus-Zuschüsse. Kurze Schichten werden ab Tag 2 nach mindestens 170 s, ab Tag 5 nach mindestens 110 s beendet (laufende Produktionsaktion kann darüber hinausreichen). Einnahmen enthalten Verkäufe, Aufträge und Boni. Der Dorfwert ist ein Teil davon. Ausbauten: 27 reguläre Typen, nicht alle Maximalstufen, Gewächshaus-Grundbau zusätzlich. Die neue freiwillige Gildenausstattung wird nicht automatisch gekauft; sie wird separat in game-qa.cjs geprüft.

Die vier Läufe wurden mit dem Bundle 0.24.0 erneut ausgeführt und waren bytegleich zur 0.23.1. Die neuen freiwilligen Handelsrezepte greifen erst nach den Waldabschlüssen; deren längerfristige Wirtschaftseffekte sind nicht Bestandteil dieser Basissimulationen. Die freiwilligen Waldaufträge werden in diesem Vergleich nicht angenommen; das ist ein Basisszenario, kein Modell für alle neuen Spielentscheidungen. Die drei Geschichten und Belohnungen wurden separat in game-qa.cjs geprüft.

## Zusammenfassung

| Modus | Bedient | Verloren | Ruf | Einnahmen | Gold Ende | Fernaufträge | Typen | Akademie |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Normal · volle Schichten | 204 | 0 | 443 | 169291 | 7135 | 13/13 | 27/27 | 30 |
| Geschäftig ab Tag 3 · volle Schichten | 256 | 0 | 495 | 196433 | 26582 | 12/13 | 27/27 | 28 |
| Normal · kurze Schichten | 113 | 0 | 335 | 140669 | 9253 | 13/13 | 26/27 | offen |
| Geschäftig ab Tag 3 · kurze Schichten | 116 | 0 | 332 | 140687 | 9175 | 13/13 | 26/27 | offen |

Die gewöhnlichen Ausbaustufen bleiben in beiden Vollschicht-Profilen erreichbar. Kurze Schichten benötigen länger. Die optionalen Dekorationsausgaben sind bewusst nicht eingerechnet; sie können den Kauf regulärer Ausbauten verzögern, falls früh gekauft. Kein repräsentativer menschlicher Langzeittest.

## Normal · volle Schichten

| Tag | Zeit s | Einnahmen | davon Dorf | Löhne | Einkäufe | Bedient | Verloren | Ruf | Gold Ende | Ausbaukäufe |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 241 | 274 | 0 | 0 | 295 | 6 | 0 | 6 | 79 | Verstärkter Sammelkorb (35 G) · Ewigglut-Kessel (260 G) |
| 2 | 240 | 160 | 0 | 0 | 0 | 6 | 0 | 12 | 239 | – |
| 3 | 241 | 1059 | 91 | 0 | 1150 | 6 | 0 | 26 | 148 | Gewächshaus (60 G) · Veredelungswerkstatt (700 G) · Liefervertrag (360 G) |
| 4 | 240 | 1114 | 188 | 0 | 878 | 6 | 0 | 39 | 384 | Doppelkessel (540 G) · Resonanzlinse (250 G) |
| 5 | 240 | 1520 | 171 | 0 | 1646 | 6 | 0 | 53 | 258 | Regalgehilfe (680 G) · Aether-Atelier (750 G) |
| 6 | 240 | 2231 | 216 | 15 | 2280 | 6 | 0 | 68 | 194 | Ladenhelfer (1500 G) · Gärtnerwerkzeug (400 G) · Vergoldetes Schaufenster (300 G) |
| 7 | 240 | 1649 | 420 | 55 | 1664 | 7 | 0 | 81 | 124 | Großes Warenlager (1400 G) |
| 8 | 240 | 3324 | 732 | 55 | 2148 | 7 | 0 | 99 | 1245 | Abfüllapparatur (1250 G) · Gildenhandel (850 G) |
| 9 | 240 | 1879 | 772 | 55 | 2164 | 7 | 0 | 109 | 905 | Handelskarren (2100 G) |
| 10 | 240 | 1600 | 147 | 55 | 55 | 7 | 0 | 120 | 2395 | Verstärkter Sammelkorb 2 (55 G) |
| 11 | 241 | 1078 | 205 | 55 | 2916 | 7 | 0 | 131 | 502 | Aether-Automat (2500 G) |
| 12 | 241 | 5367 | 125 | 55 | 4224 | 7 | 0 | 151 | 1590 | Meisterapparatur (4200 G) |
| 13 | 240 | 6807 | 139 | 55 | 4024 | 7 | 0 | 171 | 4318 | Silbernes Gewächshaus (4000 G) |
| 14 | 240 | 1472 | 429 | 55 | 293 | 7 | 0 | 181 | 5442 | Verstärkter Sammelkorb 3 (85 G) |
| 15 | 240 | 2387 | 527 | 55 | 6408 | 7 | 0 | 191 | 1366 | Königliche Konzession (6000 G) |
| 16 | 241 | 7044 | 506 | 55 | 5524 | 7 | 0 | 215 | 2831 | Gildenlager (5500 G) |
| 17 | 240 | 2130 | 812 | 55 | 430 | 7 | 0 | 225 | 4476 | Ewigglut-Kessel 2 (390 G) |
| 18 | 241 | 1472 | 504 | 55 | 625 | 7 | 0 | 235 | 5268 | Ewigglut-Kessel 3 (585 G) |
| 19 | 240 | 14732 | 758 | 55 | 18064 | 7 | 0 | 259 | 1881 | Kaskaden-Destille (7800 G) · Kristallherd (10000 G) |
| 20 | 241 | 3710 | 1455 | 55 | 1149 | 7 | 0 | 269 | 4387 | Aether-Atelier 2 (1125 G) |
| 21 | 240 | 4378 | 2295 | 55 | 1896 | 7 | 0 | 281 | 6814 | Aether-Atelier 3 (1688 G) |
| 22 | 240 | 4590 | 1188 | 55 | 1659 | 7 | 0 | 291 | 9690 | Gildenhandel 2 (1275 G) |
| 23 | 240 | 12765 | 1404 | 55 | 14220 | 7 | 0 | 318 | 8180 | Meisterlabor (14000 G) |
| 24 | 241 | 10529 | 2176 | 55 | 12864 | 7 | 0 | 329 | 5790 | Handelskontor (12500 G) |
| 25 | 241 | 4248 | 2550 | 55 | 1913 | 7 | 0 | 341 | 8070 | Gildenhandel 3 (1913 G) |
| 26 | 241 | 20887 | 5452 | 55 | 14500 | 7 | 0 | 371 | 14402 | Gildenmeister als Helfer (14500 G) |
| 27 | 241 | 10897 | 8167 | 55 | 22000 | 7 | 0 | 383 | 3244 | Sphärenlabor (22000 G) |
| 28 | 240 | 5200 | 234 | 55 | 0 | 7 | 0 | 397 | 8389 | – |
| 29 | 240 | 16086 | 60 | 55 | 5668 | 7 | 0 | 408 | 18752 | Silbernes Gewächshaus 2 (5400 G) |
| 30 | 241 | 18702 | 261 | 55 | 30264 | 7 | 0 | 443 | 7135 | Akademie der Alchemie (30000 G) |

## Geschäftig ab Tag 3 · volle Schichten

| Tag | Zeit s | Einnahmen | davon Dorf | Löhne | Einkäufe | Bedient | Verloren | Ruf | Gold Ende | Ausbaukäufe |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 241 | 274 | 0 | 0 | 295 | 6 | 0 | 6 | 79 | Verstärkter Sammelkorb (35 G) · Ewigglut-Kessel (260 G) |
| 2 | 240 | 160 | 0 | 0 | 0 | 6 | 0 | 12 | 239 | – |
| 3 | 241 | 1059 | 91 | 0 | 1150 | 6 | 0 | 26 | 148 | Gewächshaus (60 G) · Veredelungswerkstatt (700 G) · Liefervertrag (360 G) |
| 4 | 240 | 1170 | 188 | 0 | 1202 | 8 | 0 | 41 | 116 | Doppelkessel (540 G) · Resonanzlinse (250 G) · Vergoldetes Schaufenster (300 G) |
| 5 | 241 | 1644 | 171 | 0 | 1622 | 8 | 0 | 57 | 138 | Regalgehilfe (680 G) · Aether-Atelier (750 G) |
| 6 | 240 | 2330 | 273 | 15 | 2004 | 8 | 0 | 74 | 449 | Ladenhelfer (1500 G) · Gärtnerwerkzeug (400 G) |
| 7 | 240 | 1454 | 434 | 55 | 1688 | 8 | 0 | 85 | 160 | Großes Warenlager (1400 G) |
| 8 | 240 | 3724 | 732 | 55 | 2124 | 7 | 0 | 103 | 1705 | Abfüllapparatur (1250 G) · Gildenhandel (850 G) |
| 9 | 241 | 2086 | 772 | 55 | 2188 | 10 | 0 | 121 | 1548 | Handelskarren (2100 G) |
| 10 | 241 | 1362 | 147 | 55 | 2524 | 9 | 0 | 136 | 331 | Aether-Automat (2500 G) |
| 11 | 240 | 3374 | 223 | 55 | 447 | 9 | 0 | 151 | 3203 | Verstärkter Sammelkorb 2 (55 G) |
| 12 | 240 | 4015 | 125 | 55 | 4224 | 9 | 0 | 173 | 2939 | Meisterapparatur (4200 G) |
| 13 | 241 | 7267 | 151 | 55 | 9612 | 9 | 0 | 194 | 539 | Silbernes Gewächshaus (4000 G) · Gildenlager (5500 G) |
| 14 | 240 | 1407 | 429 | 55 | 253 | 9 | 0 | 206 | 1638 | Verstärkter Sammelkorb 3 (85 G) |
| 15 | 240 | 2510 | 584 | 55 | 774 | 9 | 0 | 219 | 3319 | Ewigglut-Kessel 2 (390 G) |
| 16 | 241 | 6638 | 506 | 55 | 6024 | 8 | 0 | 241 | 3878 | Königliche Konzession (6000 G) |
| 17 | 241 | 3769 | 812 | 55 | 825 | 10 | 0 | 256 | 6767 | Ewigglut-Kessel 3 (585 G) |
| 18 | 241 | 2264 | 504 | 55 | 7824 | 9 | 0 | 268 | 1152 | Kaskaden-Destille (7800 G) |
| 19 | 240 | 14489 | 758 | 55 | 14088 | 9 | 0 | 295 | 1498 | Meisterlabor (14000 G) |
| 20 | 240 | 4011 | 1455 | 55 | 1125 | 9 | 0 | 308 | 4329 | Aether-Atelier 2 (1125 G) |
| 21 | 241 | 4664 | 2295 | 55 | 1896 | 9 | 0 | 323 | 7042 | Aether-Atelier 3 (1688 G) |
| 22 | 240 | 6582 | 1188 | 55 | 10256 | 9 | 0 | 339 | 3313 | Kristallherd (10000 G) |
| 23 | 241 | 17872 | 1404 | 55 | 13004 | 9 | 0 | 369 | 8126 | Handelskontor (12500 G) |
| 24 | 240 | 10447 | 2176 | 55 | 14588 | 9 | 0 | 384 | 3930 | Gildenmeister als Helfer (14500 G) |
| 25 | 241 | 9218 | 2550 | 55 | 1299 | 9 | 0 | 397 | 11794 | Gildenhandel 2 (1275 G) |
| 26 | 241 | 22455 | 5452 | 55 | 22000 | 9 | 0 | 430 | 12194 | Sphärenlabor (22000 G) |
| 27 | 240 | 17780 | 8167 | 55 | 2437 | 9 | 0 | 449 | 27482 | Gildenhandel 3 (1913 G) |
| 28 | 240 | 8783 | 234 | 55 | 30000 | 8 | 0 | 464 | 6210 | Akademie der Alchemie (30000 G) |
| 29 | 241 | 9241 | 60 | 55 | 5544 | 10 | 0 | 481 | 9852 | Silbernes Gewächshaus 2 (5400 G) |
| 30 | 240 | 24384 | 100 | 55 | 7599 | 9 | 0 | 495 | 26582 | Silbernes Gewächshaus 3 (7291 G) |

## Normal · kurze Schichten

| Tag | Zeit s | Einnahmen | davon Dorf | Löhne | Einkäufe | Bedient | Verloren | Ruf | Gold Ende | Ausbaukäufe |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 241 | 274 | 0 | 0 | 295 | 6 | 0 | 6 | 79 | Verstärkter Sammelkorb (35 G) · Ewigglut-Kessel (260 G) |
| 2 | 171 | 123 | 0 | 0 | 0 | 4 | 0 | 10 | 202 | – |
| 3 | 171 | 934 | 77 | 0 | 1040 | 4 | 0 | 22 | 96 | Gewächshaus (60 G) · Veredelungswerkstatt (700 G) · Resonanzlinse (250 G) |
| 4 | 171 | 1001 | 137 | 0 | 980 | 4 | 0 | 33 | 117 | Doppelkessel (540 G) · Liefervertrag (360 G) |
| 5 | 111 | 1374 | 171 | 0 | 1296 | 3 | 0 | 44 | 195 | Regalgehilfe (680 G) · Gärtnerwerkzeug (400 G) |
| 6 | 111 | 1559 | 210 | 15 | 1154 | 3 | 0 | 56 | 585 | Aether-Atelier (750 G) · Vergoldetes Schaufenster (300 G) |
| 7 | 111 | 883 | 325 | 15 | 1330 | 3 | 0 | 62 | 123 | Abfüllapparatur (1250 G) |
| 8 | 111 | 3191 | 726 | 15 | 2988 | 3 | 0 | 75 | 311 | Ladenhelfer (1500 G) · Großes Warenlager (1400 G) |
| 9 | 118 | 1327 | 625 | 55 | 954 | 3 | 0 | 82 | 629 | Gildenhandel (850 G) |
| 10 | 111 | 861 | 128 | 55 | 55 | 4 | 0 | 89 | 1380 | Verstärkter Sammelkorb 2 (55 G) |
| 11 | 111 | 777 | 186 | 55 | 389 | 3 | 0 | 96 | 1713 | Verstärkter Sammelkorb 3 (85 G) |
| 12 | 111 | 3537 | 113 | 55 | 4224 | 3 | 0 | 111 | 971 | Meisterapparatur (4200 G) |
| 13 | 111 | 3882 | 127 | 55 | 2124 | 3 | 0 | 126 | 2674 | Handelskarren (2100 G) |
| 14 | 111 | 657 | 327 | 55 | 2644 | 4 | 0 | 134 | 632 | Aether-Automat (2500 G) |
| 15 | 111 | 1266 | 414 | 55 | 774 | 4 | 0 | 141 | 1069 | Ewigglut-Kessel 2 (390 G) |
| 16 | 112 | 7024 | 392 | 55 | 4048 | 4 | 0 | 160 | 3990 | Silbernes Gewächshaus (4000 G) |
| 17 | 112 | 1361 | 637 | 55 | 625 | 4 | 0 | 168 | 4671 | Ewigglut-Kessel 3 (585 G) |
| 18 | 113 | 1081 | 402 | 55 | 5500 | 5 | 0 | 177 | 197 | Gildenlager (5500 G) |
| 19 | 110 | 10867 | 677 | 55 | 6264 | 3 | 0 | 196 | 4745 | Königliche Konzession (6000 G) |
| 20 | 111 | 1698 | 1285 | 55 | 1125 | 3 | 0 | 202 | 5263 | Aether-Atelier 2 (1125 G) |
| 21 | 111 | 4056 | 2017 | 55 | 8008 | 4 | 0 | 210 | 1256 | Kaskaden-Destille (7800 G) |
| 22 | 112 | 3343 | 1188 | 55 | 1816 | 4 | 0 | 218 | 2728 | Aether-Atelier 3 (1688 G) |
| 23 | 111 | 12689 | 1404 | 55 | 14284 | 4 | 0 | 240 | 1078 | Meisterlabor (14000 G) |
| 24 | 113 | 3895 | 2176 | 55 | 1419 | 5 | 0 | 248 | 3499 | Gildenhandel 2 (1275 G) |
| 25 | 111 | 4193 | 2550 | 55 | 1913 | 3 | 0 | 255 | 5724 | Gildenhandel 3 (1913 G) |
| 26 | 112 | 22608 | 5452 | 55 | 22500 | 4 | 0 | 280 | 5777 | Kristallherd (10000 G) · Handelskontor (12500 G) |
| 27 | 111 | 10947 | 8167 | 55 | 14760 | 4 | 0 | 287 | 1909 | Gildenmeister als Helfer (14500 G) |
| 28 | 111 | 2848 | 234 | 55 | 0 | 4 | 0 | 296 | 4702 | – |
| 29 | 111 | 15109 | 60 | 55 | 5512 | 4 | 0 | 303 | 14244 | Silbernes Gewächshaus 2 (5400 G) |
| 30 | 111 | 17304 | 261 | 55 | 22240 | 4 | 0 | 335 | 9253 | Sphärenlabor (22000 G) |

## Geschäftig ab Tag 3 · kurze Schichten

| Tag | Zeit s | Einnahmen | davon Dorf | Löhne | Einkäufe | Bedient | Verloren | Ruf | Gold Ende | Ausbaukäufe |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 241 | 274 | 0 | 0 | 295 | 6 | 0 | 6 | 79 | Verstärkter Sammelkorb (35 G) · Ewigglut-Kessel (260 G) |
| 2 | 171 | 123 | 0 | 0 | 0 | 4 | 0 | 10 | 202 | – |
| 3 | 171 | 934 | 77 | 0 | 1040 | 4 | 0 | 22 | 96 | Gewächshaus (60 G) · Veredelungswerkstatt (700 G) · Resonanzlinse (250 G) |
| 4 | 172 | 1053 | 137 | 0 | 980 | 5 | 0 | 34 | 169 | Doppelkessel (540 G) · Liefervertrag (360 G) |
| 5 | 112 | 1545 | 171 | 0 | 1572 | 4 | 0 | 46 | 142 | Regalgehilfe (680 G) · Gärtnerwerkzeug (400 G) · Vergoldetes Schaufenster (300 G) |
| 6 | 112 | 1693 | 210 | 15 | 878 | 3 | 0 | 58 | 942 | Aether-Atelier (750 G) |
| 7 | 111 | 840 | 339 | 15 | 1664 | 3 | 0 | 64 | 103 | Großes Warenlager (1400 G) |
| 8 | 111 | 3392 | 726 | 15 | 2774 | 3 | 0 | 77 | 706 | Ladenhelfer (1500 G) · Abfüllapparatur (1250 G) |
| 9 | 111 | 821 | 639 | 55 | 890 | 3 | 0 | 83 | 582 | Gildenhandel (850 G) |
| 10 | 111 | 617 | 128 | 55 | 55 | 3 | 0 | 89 | 1089 | Verstärkter Sammelkorb 2 (55 G) |
| 11 | 111 | 930 | 186 | 55 | 373 | 3 | 0 | 95 | 1591 | Verstärkter Sammelkorb 3 (85 G) |
| 12 | 111 | 2796 | 113 | 55 | 2124 | 3 | 0 | 109 | 2208 | Handelskarren (2100 G) |
| 13 | 112 | 4032 | 127 | 55 | 4200 | 4 | 0 | 126 | 1985 | Meisterapparatur (4200 G) |
| 14 | 111 | 518 | 327 | 55 | 486 | 4 | 0 | 133 | 1962 | Ewigglut-Kessel 2 (390 G) |
| 15 | 112 | 1471 | 414 | 55 | 2908 | 4 | 0 | 141 | 470 | Aether-Automat (2500 G) |
| 16 | 113 | 7887 | 392 | 55 | 4024 | 4 | 0 | 160 | 4278 | Silbernes Gewächshaus (4000 G) |
| 17 | 111 | 918 | 637 | 55 | 625 | 4 | 0 | 168 | 4516 | Ewigglut-Kessel 3 (585 G) |
| 18 | 112 | 981 | 402 | 55 | 1149 | 4 | 0 | 175 | 4293 | Aether-Atelier 2 (1125 G) |
| 19 | 112 | 12965 | 677 | 55 | 11764 | 4 | 0 | 196 | 5439 | Königliche Konzession (6000 G) · Gildenlager (5500 G) |
| 20 | 111 | 2266 | 1285 | 55 | 1688 | 4 | 0 | 204 | 5962 | Aether-Atelier 3 (1688 G) |
| 21 | 111 | 4313 | 2017 | 55 | 8008 | 4 | 0 | 211 | 2212 | Kaskaden-Destille (7800 G) |
| 22 | 112 | 1951 | 1188 | 55 | 1659 | 4 | 0 | 218 | 2449 | Gildenhandel 2 (1275 G) |
| 23 | 111 | 11453 | 1404 | 55 | 10220 | 4 | 0 | 241 | 3627 | Kristallherd (10000 G) |
| 24 | 111 | 5466 | 2176 | 55 | 2057 | 4 | 0 | 248 | 6981 | Gildenhandel 3 (1913 G) |
| 25 | 113 | 4142 | 2550 | 55 | 5400 | 4 | 0 | 256 | 5668 | Silbernes Gewächshaus 2 (5400 G) |
| 26 | 113 | 20428 | 5452 | 55 | 14000 | 4 | 0 | 281 | 12041 | Meisterlabor (14000 G) |
| 27 | 111 | 11598 | 8167 | 55 | 12760 | 4 | 0 | 288 | 10824 | Handelskontor (12500 G) |
| 28 | 111 | 1766 | 234 | 55 | 0 | 4 | 0 | 295 | 12535 | – |
| 29 | 111 | 32791 | 60 | 55 | 36524 | 4 | 0 | 324 | 8747 | Gildenmeister als Helfer (14500 G) · Sphärenlabor (22000 G) |
| 30 | 113 | 723 | 261 | 55 | 240 | 4 | 0 | 332 | 9175 | – |
