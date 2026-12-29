#!/bin/bash
# Läuft im Container: Emulatoren starten, dann Regeln und Browser-Tests gleichzeitig prüfen
export LANGUAGE=de_CH
npx vite build --mode emulator --logLevel error || exit 1
npx vite preview --port 5199 --strictPort >/tmp/vite.log 2>&1 &
mkdir -p /tmp/emulatoren && cp tests/firebase.json firestore.rules /tmp/emulatoren
(cd /tmp/emulatoren && firebase emulators:start --project fitnesstracker-78e68 >/tmp/emulatoren.log 2>&1) &
for _ in $(seq 60); do grep -q 'All emulators ready' /tmp/emulatoren.log 2>/dev/null && break; sleep 1; done
grep -q 'All emulators ready' /tmp/emulatoren.log || { cat /tmp/emulatoren.log; exit 1; }

node tests/regeln.mjs 2>&1 | grep -E '^(FEHLER|Regeln)' >/tmp/regeln.log &
regeln=$!
# Downloads gelingen in einem mit Windows geteilten Ordner nicht, darum erst danach hineinkopieren
npx playwright test -c tests --output=/tmp/fehler $SPEC
browser=$?
fehler=tests/ergebnis/fehler-${SPEC%% *}
rm -rf "$fehler" && [ $browser -ne 0 ] && cp -r /tmp/fehler "$fehler"
wait $regeln
cat /tmp/regeln.log
grep -q '^Regeln' /tmp/regeln.log && ! grep -q '^FEHLER' /tmp/regeln.log && exit $browser
exit 1
