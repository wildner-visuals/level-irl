## 29.12.2026: Anmelden und Netzausfall ohne Datenverlust
- Erstes Anmelden mit Code fragt nach, wenn auf dem Gerät schon eigene Daten liegen; dann wird zusammengeführt. Warum: sie wurden still ersetzt.
- Bricht beim ersten Erstellen das Netz weg, bleiben die Daten als ungesendet gemerkt. Warum: Abmelden konnte sie löschen.
- Geprüft in headless Chrome mit nachgebauter Datenbank und erfundenen Daten. Nicht geprüft: iPhone.

## 29.12.2026: Design-Runde (levelirl-v65)
- Tagesquests: drei Felder „x von 3 geschafft“, beim Abhaken fliegt ein Punkt hinein, bei allen dreien eine Abschluss-Karte. Warum: Offenes sichtbar machen und den Abschluss feiern.
- Neon-Verlauf nur noch für die Hauptaktion, Limette heißt geschafft, Diagramm in klaren Farben (Türkis im Ziel, Pink darüber). Warum: vorher leuchtete alles gleich stark.
- Zeit bis zum Limit bricht sauber um. `feinschliff.js` und Link-Vorschau eingebaut. Regeln für XP unverändert.
- Geprüft am Mac (390 px, erfundene Daten, ohne Netz). Nicht geprüft: iPhone.

## 25.12.2026: Optik-Prüfrunde (levelirl-v62)
- Beim Einrichten läuft der Fortschrittsbalken nicht mehr unter den Code-Knopf. Warum: die letzten Schritte waren verdeckt.
- Hinter der Uhr liegt beim Scrollen ein ruhiger Verlauf in Hintergrundfarbe (nur als Home-Bildschirm-App sichtbar). Warum: Inhalt lief unter die Uhrzeit und war dort schwer lesbar.
- Offene Fenster liegen jetzt über den Knöpfen „Support“ und „Code/Account“. Warum: die Knöpfe lagen oben auf dem geöffneten Formular.
- Geprüft am Mac in Handybreite mit nachgebauter Statusleiste, ohne Netz. Nicht geprüft: iPhone, angemeldet mit echten Daten.

## 24.12.2026: Fehlerbehebung (levelirl-v60)
- Geprüft am Mac mit erfundenen Daten, nicht am iPhone.

## 22.12.2026 abends: Lebender Hintergrund
- Neu: `szene.js` (gemeinsamer Baustein aus `_gemeinsam`), Motiv: Pixel und Level-Pfeile. Warum: Julius wollte alle Apps und Websites schöner, mit Animation im Hintergrund; jede soll ein eigenes, passendes Motiv haben.
- 30 Bilder pro Sekunde, Pause beim Scrollen und im Hintergrund, Standbild bei „Bewegung reduzieren“. Warum: Akku und Lesbarkeit.
- Geprüft am Mac (headless, hell und dunkel, erfundene Daten). Nicht geprüft: iPhone, Akkuverbrauch, angemeldete Ansicht mit echten Daten.

# Stand 17.12.2026 (Kopfzeile war 27.11.2026, korrigiert beim Aufräum-Check 20.12.2026)
- Erste Version fertig und live.
- Eltern-Bereich mit PIN, Bestätigung der Familien-Quests und Belohnungen ist drin.

# Optik-Runde 2, 17.12.2026 (v44)
- Karten fast deckend statt durchsichtig. Warum: Das Raster lief durch die kleine Schrift. Farben, Verlauf und Symbol bleiben, weil sie Julius gefallen.
- Gesperrte Abzeichen, erledigte Quests und erreichte Level lesbar statt nur verblasst. Warum: Bei 38 bis 60 % Deckkraft war der Text kaum zu erkennen.
- „Dein Tag heute“: Dauer steht unter dem Namen. Warum: „Übrige Zeit: 3 Std 29 Min“ lief über den Kartenrand.
- Profil: nur noch ein bunter Hauptknopf, die übrigen ruhig. Regler im App-Look statt weißer Leiste.
- Offen: Beim ersten Start verdeckt der gemeinsame Push-Hinweis (push.js) die Überschrift der Einrichtung. Liegt in einer gemeinsamen Datei, daher hier nicht geändert.

## 21.12.2026 Feinschliff-Durchgang
- Knöpfe reagieren beim Antippen, sauberere Überschriften, sichtbarer Tastaturfokus; wo vorhanden: Support/Account scrollen mit statt zu verdecken, Anmelde-Tor in App-Farbe mit Symbol. Warum: Julius wollte alle Apps schöner und feiner. Geprüft: Mac (headless, erfundene Daten), nicht am iPhone.

## 22.12.2026, tiefe Prüfung (v54)
- Behoben: doppeltes Tippen beim Schließen trug Spielzeit doppelt ein oder warf beim Timer einen Fehler; im Profil zählten wartende Quests nur 7 Tage und ohne ältere Boss-Aufgaben; lange Meldungen wurden abgeschnitten.
- Ergänzt: Hinweis, wenn beim laufenden Timer das Tagesziel erreicht ist; „Im Ziel: x von y Tagen“ in den Stats. Warum: Kind merkt das Limit, ohne nachzusehen.
- Offen: nicht am iPhone getestet. „Alles löschen“ leert nur das Gerät, ein Stand im Account kann zurückkommen (nicht geprüft). news.js wird nicht geladen (Neuigkeiten kommen aus app.js).

- 24.12.2026: „Alles löschen“ verlässt zuerst die Gruppe und löscht nur dieses Gerät (Julius’ Ja). Warum: vorher kam alles zurück (Level IRL) bzw. war für alle weg (Haus, Finanzen, Für dich).
