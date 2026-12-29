# Fitnesstracker

Trainings, Übungen und Körperwerte erfassen, für das Handy gemacht (React, TypeScript, Vite, Firebase).

## Starten

    docker compose up -d --build

Danach http://localhost:8080 öffnen. Stoppen mit `docker compose down`.

### Fehler `failed to execute bake`

Docker Compose scheitert, wenn das Terminal im Pfad mit kleinem `c:` geöffnet ist
(kommt in VS Code vor). Dann einmal mit grossem `C:` in den Ordner wechseln und neu bauen:

    cd C:\Users\schoe\Documents\01_Projekte\04_Code\40_Fitnesstracker

## Entwickeln (mit automatischem Neuladen)

    npm install
    npm run dev

Achtung: Auch lokal arbeitet die App mit der echten Datenbank und deren veröffentlichten Regeln.

## Aufbau

- `src/modell.ts`: Datentypen und Berechnungen, ohne Oberfläche und Datenbank
- `src/daten.tsx`: Verbindung zu Firestore, `src/laufend.ts`: laufendes Training auf dem Gerät
- `src/ui/`: wiederverwendete Bausteine, `src/pages/`: die Seiten, `src/styles.css`: Farben, Schriften, Aussehen

## Tests

    npm test            # Berechnungen, dauert Sekunden
    npm run test:e2e    # Zugriffsregeln, Abläufe und Layout im Browser, braucht Docker

`test:e2e` läuft gegen lokale Firebase-Emulatoren, nie gegen die echte Datenbank. Screenshots aller Seiten bei 360, 390,
768 und 1280 px liegen danach in `tests/ergebnis/`.

## Offline und Installation

Die App lässt sich installieren (`vite-plugin-pwa`). Ein laufendes Training liegt im Browser, bis es abgeschlossen ist.
Firestore hält eine Kopie der Daten auf dem Gerät und überträgt Änderungen, sobald wieder Netz da ist. Eine neue Version
wird im Hintergrund geladen und gilt ab dem nächsten Öffnen.

## Anmeldung

Die App ist nur mit Google-Anmeldung (Firebase Authentication) nutzbar; ohne Anmeldung sind nur Datenschutz und
Impressum erreichbar. Lokal immer `localhost` statt `127.0.0.1` öffnen, sonst lehnt Firebase die Anmeldung ab.

## Daten (Firestore)

- `uebungen`: für alle Angemeldeten sichtbar, ändern und löschen kann nur, wer sie erfasst hat. Gelöschte Übungen
  werden nur ausgeblendet (`archiviert`). Die Standardübungen stehen fest in `src/modell.ts`.
- `uebungen/{id}/bilder/{1-4}`: höchstens vier Bilder pro Übung, als JPEG direkt in Firestore (kein kostenpflichtiger
  Firebase-Speicher nötig). `src/bilder.ts` verkleinert sie vor dem Hochladen auf höchstens 200 kB.
- `users/{uid}/…`: `vorlagen`, `trainings`, `koerperwerte`, `vitalwerte` und `ziele` (pro Übung, dazu `allgemein`), nur für den jeweiligen Nutzer.

Die Zugriffsregeln stehen in `firestore.rules` und gelten erst nach dem Veröffentlichen:

    npx firebase-tools deploy --only firestore:rules

## Veröffentlichen (Firebase Hosting)

    npm run build
    npx firebase-tools deploy --only hosting

Die App läuft danach unter https://fitnesstracker-78e68.web.app. Die Firebase-Konfiguration liegt in
`firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json` und `firebase-web-config.json`.

## AI Insights

Die Unterseite «AI Insights» im Verlauf lässt OpenAI alle Trainings beurteilen. Die Anfrage läuft über die Firebase Function
in `functions/`, damit der Schlüssel nie im Browser landet. Nur das Konto aus `ERLAUBTE_EMAIL` darf sie nutzen; sichtbar
ist die Unterseite für `BETREIBER_EMAIL` aus `src/pages/recht/Betreiber.tsx`.

1. Im Firebase-Projekt den Tarif Blaze aktivieren, ohne ihn gibt es keine Functions.
2. `functions/.env.example` als `functions/.env` kopieren und ausfüllen. Die Datei bleibt ausserhalb von Git.
3. Veröffentlichen, auch nach jeder Änderung an `functions/.env`:

       npm --prefix functions install
       npx firebase-tools deploy --only functions

Modell und Auftrag an die KI stehen in `functions/auswertung.js`.

## Rechtliches

Datenschutz (`/datenschutz`) und Impressum (`/impressum`) liegen unter `src/pages/recht/`. Speichert die App
neue Arten von Daten, muss die Datenschutzerklärung angepasst werden.
