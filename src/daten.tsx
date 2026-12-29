import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import type { Muskelgruppe } from './muskelgruppen'

export const kategorien = ['Ausdauer', 'Kraft'] as const
export type Kategorie = (typeof kategorien)[number]

export type Uebung = {
  id: string
  name: string
  kategorie: Kategorie
  // Bei Ausdauerübungen leer
  hauptmuskeln: Muskelgruppe[]
  hilfsmuskeln: Muskelgruppe[]
  // Anleitung und Tipps zur korrekten Ausführung
  anleitung?: string
  // Wer die Übung erfasst hat, fehlt bei Standardübungen
  ownerUid?: string
  // Gelöscht: nicht mehr wählbar, bleibt aber in bestehenden Trainings und Vorlagen sichtbar
  archiviert: boolean
}

export type Satz = { wiederholungen: number; gewicht: number }

// Eine Übung innerhalb einer Vorlage oder eines Trainings
export type Eintrag = {
  uebungId: string
  // Nur bei Kraftübungen
  saetze?: Satz[]
  // Nur in Trainings
  notiz?: string
}

export type Vorlage = { id: string; name: string; eintraege: Eintrag[] }

// Name zum Zeitpunkt des Trainings, die Vorlage selbst kann später gelöscht sein
type VorlagenVerweis = { id: string; name: string }

export type Training = {
  id: string
  datum: string
  erstelltAm: number
  vorlage?: VorlagenVerweis
  eintraege: Eintrag[]
}

export type Koerperwerte = {
  gewicht: number | null
  fettanteil: number | null
  muskelanteil: number | null
}

export type Vitalwerte = {
  ruhepuls: number | null
  hrvVon: number | null
  hrvBis: number | null
}

export type Messung<T> = T & { id: string; datum: string; erstelltAm: number }

// Formularzustand eines Eintrags, Zahlen als Text solange getippt wird
export type SatzEntwurf = { wiederholungen: string; gewicht: string }

export type EintragEntwurf = { uebungId: string; saetze: SatzEntwurf[]; notiz: string }

// Ohne id: laufendes, noch nicht gespeichertes Training
export type TrainingEntwurf = {
  id?: string
  datum: string
  erstelltAm?: number
  vorlage?: VorlagenVerweis
  eintraege: EintragEntwurf[]
}

// Gehören fest zur App und stehen immer allen zur Verfügung
const standardUebungen: Uebung[] = [
  ausdauer('laufband', 'Laufband'),
  ausdauer('velo', 'Velo'),
  // Nicht mehr wählbar, bleiben für bestehende Trainings und Vorlagen lesbar
  { ...ausdauer('rudergeraet', 'Rudergerät'), archiviert: true },
  { ...kraft('chestpress', 'Chestpress', ['Brust'], ['Schultern', 'Trizeps']), archiviert: true },
  { ...kraft('beinpresse', 'Beinpresse', ['Quadrizeps', 'Gesäss'], ['Beinbeuger', 'Waden']), archiviert: true },
  { ...kraft('latzug', 'Latzug', ['Rücken'], ['Bizeps', 'Unterarme']), archiviert: true },
]

function ausdauer(id: string, name: string): Uebung {
  return { id: `standard-${id}`, name, kategorie: 'Ausdauer', hauptmuskeln: [], hilfsmuskeln: [], archiviert: false }
}

function kraft(id: string, name: string, hauptmuskeln: Muskelgruppe[], hilfsmuskeln: Muskelgruppe[]): Uebung {
  return { id: `standard-${id}`, name, kategorie: 'Kraft', hauptmuskeln, hilfsmuskeln, archiviert: false }
}

// Hält eine Sammlung laufend aktuell. daten fehlt, bis der Server geantwortet hat
function useSammlung<T>(pfad: string) {
  const [stand, setStand] = useState<{ daten?: T[]; fehler?: boolean }>({})
  useEffect(
    () =>
      onSnapshot(
        collection(db, pfad),
        { includeMetadataChanges: true },
        (snapshot) =>
          setStand((alt) =>
            // Ohne Verbindung meldet Firestore zuerst eine leere Sammlung, das wäre irreführend
            snapshot.metadata.fromCache && !alt.daten
              ? alt
              : { daten: snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as T) },
          ),
        (e) => {
          console.error(e)
          setStand({ fehler: true })
        },
      ),
    [pfad],
  )
  return stand
}

function nachName(a: { name: string }, b: { name: string }) {
  return a.name.localeCompare(b.name, 'de')
}

// Älteste zuerst, bei gleichem Datum das zuerst gespeicherte
function nachDatum(a: { datum: string; erstelltAm: number }, b: { datum: string; erstelltAm: number }) {
  return a.datum.localeCompare(b.datum) || a.erstelltAm - b.erstelltAm
}

// Persönliche Daten liegen unter users/{uid}, Übungen gemeinsam für alle
type Sammlung = 'uebungen' | 'vorlagen' | 'trainings' | 'koerperwerte' | 'vitalwerte'

type Daten = {
  uid: string
  // Wählbare Übungen, ohne gelöschte
  uebungen: Uebung[]
  // Findet auch gelöschte Übungen
  findeUebung: (id: string) => Uebung
  vorlagen: Vorlage[]
  trainings: Training[]
  koerperwerte: Messung<Koerperwerte>[]
  vitalwerte: Messung<Vitalwerte>[]
  laufend: TrainingEntwurf | null
  setLaufend: (training: TrainingEntwurf | null) => void
  // Mit id wird der bestehende Eintrag ersetzt
  speichern: (sammlung: Sammlung, daten: object, id?: string) => Promise<unknown>
  loeschen: (sammlung: Exclude<Sammlung, 'uebungen'>, id: string) => Promise<void>
}

const DatenContext = createContext<Daten | null>(null)

export function DatenProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const pfad = (sammlung: Sammlung) => (sammlung === 'uebungen' ? sammlung : `users/${uid}/${sammlung}`)

  const uebungen = useSammlung<Uebung>(pfad('uebungen'))
  const vorlagen = useSammlung<Vorlage>(pfad('vorlagen'))
  const trainings = useSammlung<Training>(pfad('trainings'))
  const koerperwerte = useSammlung<Messung<Koerperwerte>>(pfad('koerperwerte'))
  const vitalwerte = useSammlung<Messung<Vitalwerte>>(pfad('vitalwerte'))
  const [laufend, setLaufend] = useState<TrainingEntwurf | null>(null)

  if ([uebungen, vorlagen, trainings, koerperwerte, vitalwerte].some((s) => s.fehler)) {
    return (
      <main>
        <p role="alert">Deine Daten konnten nicht geladen werden. Bitte lade die Seite neu.</p>
      </main>
    )
  }
  if (!uebungen.daten || !vorlagen.daten || !trainings.daten || !koerperwerte.daten || !vitalwerte.daten) {
    return <main>Wird geladen …</main>
  }

  const alleUebungen = [...standardUebungen, ...uebungen.daten].sort(nachName)

  const daten: Daten = {
    uid,
    uebungen: alleUebungen.filter((u) => !u.archiviert),
    findeUebung: (id) =>
      alleUebungen.find((u) => u.id === id) ?? {
        id,
        name: 'Unbekannte Übung',
        kategorie: 'Ausdauer',
        hauptmuskeln: [],
        hilfsmuskeln: [],
        archiviert: true,
      },
    vorlagen: vorlagen.daten.toSorted(nachName),
    trainings: trainings.daten.toSorted(nachDatum),
    koerperwerte: koerperwerte.daten.toSorted(nachDatum),
    vitalwerte: vitalwerte.daten.toSorted(nachDatum),
    laufend,
    setLaufend,
    speichern: (sammlung, inhalt, id) =>
      id ? setDoc(doc(db, pfad(sammlung), id), inhalt) : addDoc(collection(db, pfad(sammlung)), inhalt),
    loeschen: (sammlung, id) => deleteDoc(doc(db, pfad(sammlung), id)),
  }

  return <DatenContext value={daten}>{children}</DatenContext>
}

export function useDaten() {
  const daten = useContext(DatenContext)
  if (!daten) throw new Error('useDaten braucht einen DatenProvider')
  return daten
}

export function zuEntwurf(eintrag: Eintrag): EintragEntwurf {
  return {
    uebungId: eintrag.uebungId,
    saetze: (eintrag.saetze ?? []).map((s) => ({
      wiederholungen: String(s.wiederholungen),
      gewicht: String(s.gewicht),
    })),
    notiz: eintrag.notiz ?? '',
  }
}

export function zuEintrag(entwurf: EintragEntwurf): Eintrag {
  const eintrag: Eintrag = { uebungId: entwurf.uebungId }
  if (entwurf.saetze.length > 0) {
    eintrag.saetze = entwurf.saetze.map((s) => ({
      wiederholungen: Number(s.wiederholungen),
      gewicht: Number(s.gewicht),
    }))
  }
  if (entwurf.notiz.trim()) eintrag.notiz = entwurf.notiz.trim()
  return eintrag
}

// Jüngster Eintrag einer Übung bis und mit Datum, wahlweise nur aus Trainings mit einer Vorlage
export function letzterEintrag(
  trainings: Training[],
  uebungId: string,
  bisDatum: string,
  vorlageId?: string,
) {
  let letzter: (Eintrag & { datum: string }) | undefined
  for (const training of trainings) {
    if (training.datum > bisDatum) continue
    if (vorlageId !== undefined && training.vorlage?.id !== vorlageId) continue
    const eintrag = training.eintraege.find((e) => e.uebungId === uebungId)
    // Bei gleichem Datum zählt das zuletzt gespeicherte Training
    if (eintrag && (!letzter || training.datum >= letzter.datum)) {
      letzter = { ...eintrag, datum: training.datum }
    }
  }
  return letzter
}

// Aufbau aus der Vorlage, Gewicht Satz für Satz aus dem letzten Training mit dieser Vorlage
export function eintraegeAusVorlage(
  vorlage: Vorlage,
  trainings: Training[],
  datum: string,
): EintragEntwurf[] {
  return vorlage.eintraege.map((eintrag) => {
    const letzte = letzterEintrag(trainings, eintrag.uebungId, datum, vorlage.id)?.saetze
    const saetze = eintrag.saetze?.map((satz, index) => ({
      ...satz,
      // Hatte das letzte Training weniger Sätze, gilt dessen letzter Satz
      gewicht: (letzte?.[index] ?? letzte?.at(-1))?.gewicht ?? satz.gewicht,
    }))
    return zuEntwurf({ ...eintrag, saetze })
  })
}

export function hoechstesGewicht(eintraege: Eintrag[]) {
  return Math.max(0, ...eintraege.flatMap((e) => e.saetze ?? []).map((s) => s.gewicht))
}

export function heute() {
  const jetzt = new Date()
  const zweistellig = (zahl: number) => String(zahl).padStart(2, '0')
  return `${jetzt.getFullYear()}-${zweistellig(jetzt.getMonth() + 1)}-${zweistellig(jetzt.getDate())}`
}

export function formatDatum(datum: string) {
  const [jahr, monat, tag] = datum.split('-')
  return `${tag}.${monat}.${jahr}`
}

export function formatGewicht(gewicht: number) {
  return `${gewicht.toLocaleString('de-CH')} kg`
}

// Fasst aufeinanderfolgende gleiche Sätze zusammen, z. B. «3 × 10 Wdh. à 40 kg»
export function formatSaetze(saetze: Satz[]) {
  const gruppen: (Satz & { anzahl: number })[] = []
  for (const satz of saetze) {
    const letzte = gruppen.at(-1)
    if (letzte?.gewicht === satz.gewicht && letzte.wiederholungen === satz.wiederholungen) {
      letzte.anzahl++
    } else {
      gruppen.push({ ...satz, anzahl: 1 })
    }
  }
  return gruppen.map((g) => `${g.anzahl} × ${g.wiederholungen} Wdh. à ${formatGewicht(g.gewicht)}`)
}
