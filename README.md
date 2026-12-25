# Stiftschloss-Trainer

3D-Lernspiel für Lockpicking als Hobby. Übe nur an eigenen Schlössern oder mit Erlaubnis.

- `npm install`, dann `npm run dev` zum Entwickeln
- `npm run build` erzeugt `dist/index.html`: eine einzelne Datei, die offline läuft
- `npm test` prüft die Mechanik
- `npm run build && npm run bedienung` (einzeln: `node test/bedienung.mjs 1` bis `5`) spielt die gebaute Datei mit simulierten Fingern durch (braucht ein global installiertes Playwright mit Chromium)

Aufbau: `src/mechanik` Regeln ohne Grafik, `src/szene` 3D, `src/ton` Klang, `src/spiel` Ablauf und Speicherstand, `src/ui` Oberfläche, `src/daten` Werkzeuge und Lexikon. `?q=0`, `1` oder `2` an der Adresse erzwingt eine Grafikstufe.

## Webapp

`npm run webapp` baut die Fassung für GitHub Pages in den Ordner `docs`: dieselbe App mit App-Symbol, Vollbild und Offline-Speicher.
In den Repo-Einstellungen unter „Pages“ als Quelle „Deploy from a branch“, den Branch und den Ordner `/docs` wählen. Nach jeder Änderung neu bauen und `docs` mit einchecken.
Steht die Quelle auf `/ (root)`, leitet `index.html` von dort nach `docs/` weiter.
