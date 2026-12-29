// Prüft firestore.rules gegen den Emulator, siehe tests/lauf.sh
import fs from 'fs'
import { initializeTestEnvironment, assertFails as F, assertSucceeds as S } from '@firebase/rules-unit-testing'
import { Bytes, doc, setDoc, getDoc, deleteDoc, collection, getDocs } from 'firebase/firestore'
const env = await initializeTestEnvironment({ projectId: 'rules-test', firestore: { rules: fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } })
const a = env.authenticatedContext('a').firestore(), b = env.authenticatedContext('b').firestore(), n = env.unauthenticatedContext().firestore()
const ue = { name: 'Curl', kategorie: 'Kraft', hauptmuskeln: ['Bizeps'], hilfsmuskeln: [], ownerUid: 'a', archiviert: false }
const ein = [{ uebungId: 'x', saetze: [{ wiederholungen: 5, gewicht: 10 }] }]
const tr = { datum: '2026-12-29', erstelltAm: 1, eintraege: ein }
const kw = { datum: '2026-12-29', erstelltAm: 1, gewicht: 80.5, fettanteil: null, muskelanteil: null }
const vw = { datum: '2026-12-29', erstelltAm: 1, ruhepuls: 55, hrvVon: 40, hrvBis: 60 }
const zi = { von: 8, bis: 12, schritt: 2.5 }
const bild = (n) => ({ daten: Bytes.fromUint8Array(new Uint8Array(n)) })
const T = [
 ['Ziele allgemein', S, () => setDoc(doc(a, 'users/a/ziele/allgemein'), { wochenziel: 3, pauseSek: 90 })],
 ['Ziele ohne Wochenziel', S, () => setDoc(doc(a, 'users/a/ziele/allgemein'), { wochenziel: null, pauseSek: 0 })],
 ['Wochenziel zu hoch', F, () => setDoc(doc(a, 'users/a/ziele/allgemein'), { wochenziel: 8, pauseSek: 90 })],
 ['Bereich verkehrt', F, () => setDoc(doc(a, 'users/a/ziele/x'), { ...zi, von: 13 })],
 ['Schritt null', F, () => setDoc(doc(a, 'users/a/ziele/x'), { ...zi, schritt: 0 })],
 ['Ziel Zusatzfeld', F, () => setDoc(doc(a, 'users/a/ziele/x'), { ...zi, x: 1 })],
 ['anlegen', S, () => setDoc(doc(a, 'uebungen/1'), ue)],
 ['fremd liest', S, () => getDocs(collection(b, 'uebungen'))],
 ['anonym liest nicht', F, () => getDocs(collection(n, 'uebungen'))],
 ['fremd aendert nicht', F, () => setDoc(doc(b, 'uebungen/1'), { ...ue, name: 'X' })],
 ['fremd uebernimmt nicht', F, () => setDoc(doc(b, 'uebungen/1'), { ...ue, ownerUid: 'b' })],
 ['fremd archiviert nicht', F, () => setDoc(doc(b, 'uebungen/1'), { ...ue, archiviert: true })],
 ['falscher Owner', F, () => setDoc(doc(b, 'uebungen/2'), ue)],
 ['Standard-ID gesperrt', F, () => setDoc(doc(a, 'uebungen/standard-velo'), ue)],
 ['falscher Muskel', F, () => setDoc(doc(a, 'uebungen/3'), { ...ue, hauptmuskeln: ['Foo'] })],
 ['Zusatzfeld', F, () => setDoc(doc(a, 'uebungen/3'), { ...ue, x: 1 })],
 ['Name zu lang', F, () => setDoc(doc(a, 'uebungen/3'), { ...ue, name: 'x'.repeat(61) })],
 ['Anleitung ok', S, () => setDoc(doc(a, 'uebungen/1'), { ...ue, anleitung: 'x'.repeat(2000) })],
 ['Anleitung zu lang', F, () => setDoc(doc(a, 'uebungen/1'), { ...ue, anleitung: 'x'.repeat(2001) })],
 ['Anleitung kein Text', F, () => setDoc(doc(a, 'uebungen/1'), { ...ue, anleitung: 5 })],
 ['fremd aendert Anleitung nicht', F, () => setDoc(doc(b, 'uebungen/1'), { ...ue, anleitung: 'x' })],
 ['Owner aendert', S, () => setDoc(doc(a, 'uebungen/1'), { ...ue, name: 'Curls', hauptmuskeln: ['Rücken', 'Gesäss'] })],
 ['Bild anlegen', S, () => setDoc(doc(a, 'uebungen/1/bilder/1'), bild(300000))],
 ['Bild ersetzen', S, () => setDoc(doc(a, 'uebungen/1/bilder/1'), bild(10))],
 ['Bild fremd liest', S, () => getDocs(collection(b, 'uebungen/1/bilder'))],
 ['Bild anonym liest nicht', F, () => getDocs(collection(n, 'uebungen/1/bilder'))],
 ['Bild fremd schreibt nicht', F, () => setDoc(doc(b, 'uebungen/1/bilder/2'), bild(10))],
 ['Bild fremd ersetzt nicht', F, () => setDoc(doc(b, 'uebungen/1/bilder/1'), bild(10))],
 ['Bild fremd loescht nicht', F, () => deleteDoc(doc(b, 'uebungen/1/bilder/1'))],
 ['Bild anonym schreibt nicht', F, () => setDoc(doc(n, 'uebungen/1/bilder/2'), bild(10))],
 ['fuenftes Bild', F, () => setDoc(doc(a, 'uebungen/1/bilder/5'), bild(10))],
 ['Bild zu gross', F, () => setDoc(doc(a, 'uebungen/1/bilder/2'), bild(300001))],
 ['Bild leer', F, () => setDoc(doc(a, 'uebungen/1/bilder/2'), bild(0))],
 ['Bild kein Bytes', F, () => setDoc(doc(a, 'uebungen/1/bilder/2'), { daten: 'x' })],
 ['Bild Zusatzfeld', F, () => setDoc(doc(a, 'uebungen/1/bilder/2'), { ...bild(10), x: 1 })],
 ['Bild ohne Uebung', F, () => setDoc(doc(a, 'uebungen/fehlt/bilder/1'), bild(10))],
 ['Bild bei Standarduebung', F, () => setDoc(doc(a, 'uebungen/standard-velo/bilder/1'), bild(10))],
 ['Bild loeschen', S, () => deleteDoc(doc(a, 'uebungen/1/bilder/1'))],
 ['Owner archiviert', S, () => setDoc(doc(a, 'uebungen/1'), { ...ue, archiviert: true })],
 ['hart loeschen nicht', F, () => deleteDoc(doc(a, 'uebungen/1'))],
 ['alte Sammlung gesperrt', F, () => getDoc(doc(a, 'users/a/sessions/1'))],
 ['kaputte Vorlagenreferenz', F, () => setDoc(doc(a, 'users/a/trainings/9'), { ...tr, vorlage: 'x' })],
 ['kaputtes Datum', F, () => setDoc(doc(a, 'users/a/trainings/9'), { ...tr, datum: 'gestern' })],
 ['Training mit Vorlage', S, () => setDoc(doc(a, 'users/a/trainings/8'), { ...tr, vorlage: { id: 'v', name: 'V' } })],
 ['Training mit Dauer', S, () => setDoc(doc(a, 'users/a/trainings/8'), { ...tr, dauerMin: 52 })],
 ['Dauer kein Text', F, () => setDoc(doc(a, 'users/a/trainings/9'), { ...tr, dauerMin: '52' })],
 ['Dauer zu lang', F, () => setDoc(doc(a, 'users/a/trainings/9'), { ...tr, dauerMin: 1441 })],
 ['Ausdauer mit Distanz', S, () => setDoc(doc(a, 'users/a/trainings/8'), { ...tr, eintraege: [{ uebungId: 'x', dauerMin: 20, distanzKm: 3.5 }] })],
 ['Gewicht zu hoch', F, () => setDoc(doc(a, 'users/a/koerperwerte/9'), { ...kw, gewicht: 9999 })],
]
for (const [s, d] of [['vorlagen', { name: 'V', eintraege: ein }], ['trainings', tr], ['koerperwerte', kw], ['vitalwerte', vw], ['ziele', zi]]) T.push(
 [s + ' eigene anlegen', S, () => setDoc(doc(a, `users/a/${s}/1`), d)],
 [s + ' eigene aendern', S, () => setDoc(doc(a, `users/a/${s}/1`), d)],
 [s + ' fremd liest nicht', F, () => getDocs(collection(b, `users/a/${s}`))],
 [s + ' fremd schreibt nicht', F, () => setDoc(doc(b, `users/a/${s}/1`), d)],
 [s + ' fremd loescht nicht', F, () => deleteDoc(doc(b, `users/a/${s}/1`))],
 [s + ' anonym nicht', F, () => getDoc(doc(n, `users/a/${s}/1`))],
 [s + ' eigene loeschen', S, () => deleteDoc(doc(a, `users/a/${s}/1`))])
let bad = 0
for (const [name, as, fn] of T) try { await as(fn()) } catch (e) { bad++; console.log('FEHLER', name, e.message) }
console.log(`Regeln: ${T.length - bad}/${T.length} ok`)
await env.cleanup(); process.exit(bad ? 1 : 0)
