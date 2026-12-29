# Fitnesstracker

Grundgerüst mit Platzhalterseiten (React, TypeScript, Vite, nginx).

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

## Veröffentlichen (Firebase Hosting)

    npm run build
    npx firebase-tools deploy --only hosting

Die App läuft danach unter https://fitnesstracker-78e68.web.app. Die Firebase-Konfiguration liegt in
`firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json` und `firebase-web-config.json`.

## Rechtliches

Datenschutz (`/datenschutz`) und Impressum (`/impressum`) liegen unter `src/pages/recht/`. Speichert die App
später Daten (z. B. mit Login oder Firestore), muss die Datenschutzerklärung angepasst werden.

`public/sw.js` meldet den Service Worker der früheren App in alten Browsern ab. Er kann entfernt
werden, sobald niemand mehr die alte Version geöffnet hat (oder sobald die App einen eigenen Service Worker bekommt).
