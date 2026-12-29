import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { collection, deleteDoc, doc, onSnapshot, setDoc, writeBatch, type Bytes } from 'firebase/firestore'
import { db } from './firebase'
import { ladeLaufend, laufendSchluessel, sichereLaufend } from './laufend'
import {
  eintraegeAusVorlage,
  heute,
  nachDatum,
  nachName,
  standardZiel,
  standardZiele,
  standardUebungen,
  type Koerperwerte,
  type LaufendesTraining,
  type Messung,
  type Training,
  type Trainingsziele,
  type Uebung,
  type Uebungsziel,
  type Vitalwerte,
  type Vorlage,
} from './modell'
import { useMeldung } from './ui/Meldung'
import { Laden } from './ui/Seite'

export * from './modell'

type Stand<T> = { daten?: T[]; ausCache?: boolean; fehler?: boolean }

// Hält eine Sammlung laufend aktuell, ohne Netz aus der Kopie auf dem Gerät
export function useSammlung<T>(pfad: string | null) {
  const [stand, setStand] = useState<Stand<T>>({})
  useEffect(() => {
    if (pfad === null) return
    return onSnapshot(
      collection(db, pfad),
      { includeMetadataChanges: true },
      (snapshot) =>
        setStand({
          daten: snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as T),
          ausCache: snapshot.metadata.fromCache,
        }),
      (e) => {
        console.error(e)
        setStand({ fehler: true })
      },
    )
  }, [pfad])
  return stand
}

// Persönliche Daten liegen unter users/{uid}, Übungen gemeinsam für alle
type Sammlung = 'uebungen' | 'vorlagen' | 'trainings' | 'koerperwerte' | 'vitalwerte' | 'ziele'

type Daten = {
  uid: string
  // Zeigt den Stand vom Gerät, der Server ist gerade nicht erreichbar
  offline: boolean
  // Wählbare Übungen, ohne gelöschte
  uebungen: Uebung[]
  // Findet auch gelöschte Übungen
  findeUebung: (id: string) => Uebung
  vorlagen: Vorlage[]
  trainings: Training[]
  koerperwerte: Messung<Koerperwerte>[]
  vitalwerte: Messung<Vitalwerte>[]
  // Ohne eigene Einstellung gelten Standardwerte
  zielFuer: (uebungId: string) => Uebungsziel
  ziele: Trainingsziele
  laufend: LaufendesTraining | null
  setLaufend: (training: LaufendesTraining | null) => void
  starteTraining: (vorlage?: Vorlage, datum?: string) => void
  // Gilt sofort auf dem Gerät und wird übertragen, sobald das Netz da ist. Gibt die id zurück
  sichere: (sammlung: Sammlung, daten: object, id?: string) => string
  // Bilder einer Übung, inhalt null löscht das Bild an diesem Platz
  sichereBilder: (uebungId: string, bilder: { platz: string; inhalt: Bytes | null }[]) => void
  // Speichert das Ergebnis und beendet das laufende Training. Lehnt der Server ab, läuft es weiter
  schliesseAb: (training: LaufendesTraining, ergebnis: object, beiFehler: () => void) => string
  entferne: (sammlung: Exclude<Sammlung, 'uebungen'>, id: string) => void
}

const DatenContext = createContext<Daten | null>(null)

export function DatenProvider({ uid, children }: { uid: string; children: ReactNode }) {
  const pfad = (sammlung: Sammlung) => (sammlung === 'uebungen' ? sammlung : `users/${uid}/${sammlung}`)
  const melde = useMeldung()

  const uebungen = useSammlung<Uebung>(pfad('uebungen'))
  const vorlagen = useSammlung<Vorlage>(pfad('vorlagen'))
  const trainings = useSammlung<Training>(pfad('trainings'))
  const koerperwerte = useSammlung<Messung<Koerperwerte>>(pfad('koerperwerte'))
  const vitalwerte = useSammlung<Messung<Vitalwerte>>(pfad('vitalwerte'))
  // Hält den Start nicht auf und darf fehlen, dann gelten die Standardwerte
  const ziele = useSammlung<{ id: string } & (Uebungsziel | Trainingsziele)>(pfad('ziele'))
  const [laufend, setLaufendZustand] = useState(() => ladeLaufend(uid))

  // Ein zweiter Tab soll keinen veralteten Stand zurückschreiben
  useEffect(() => {
    const abgleichen = (event: StorageEvent) => {
      if (event.key === laufendSchluessel(uid)) setLaufendZustand(ladeLaufend(uid))
    }
    window.addEventListener('storage', abgleichen)
    return () => window.removeEventListener('storage', abgleichen)
  }, [uid])

  const sammlungen = [uebungen, vorlagen, trainings, koerperwerte, vitalwerte]
  if (sammlungen.some((s) => s.fehler)) {
    return (
      <main className="stoerung">
        <h1>Deine Daten konnten nicht geladen werden</h1>
        <p className="neben">Prüfe die Internetverbindung und lade die Seite neu.</p>
        <button type="button" className="knopf" onClick={() => window.location.reload()}>
          Neu laden
        </button>
      </main>
    )
  }
  if (!uebungen.daten || !vorlagen.daten || !trainings.daten || !koerperwerte.daten || !vitalwerte.daten) {
    return <Laden />
  }

  function setLaufend(training: LaufendesTraining | null) {
    if (!sichereLaufend(uid, training)) melde('Das Training konnte nicht auf dem Gerät gesichert werden.')
    setLaufendZustand(training)
  }

  function fehlgeschlagen(e: unknown) {
    console.error(e)
    melde('Speichern hat nicht geklappt. Bitte versuche es erneut.')
  }

  const alleUebungen = [...standardUebungen, ...uebungen.daten].sort(nachName)
  const sortierteTrainings = trainings.daten.toSorted(nachDatum)

  const daten: Daten = {
    uid,
    offline: sammlungen.some((s) => s.ausCache),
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
    trainings: sortierteTrainings,
    koerperwerte: koerperwerte.daten.toSorted(nachDatum),
    vitalwerte: vitalwerte.daten.toSorted(nachDatum),
    zielFuer: (uebungId) => (ziele.daten?.find((z) => z.id === uebungId) as Uebungsziel | undefined) ?? standardZiel,
    ziele: (ziele.daten?.find((z) => z.id === 'allgemein') as Trainingsziele | undefined) ?? standardZiele,
    laufend,
    setLaufend,
    starteTraining: (vorlage, datum = heute()) => {
      const jetzt = Date.now()
      setLaufend({
        datum,
        vorlage: vorlage && { id: vorlage.id, name: vorlage.name },
        start: jetzt,
        zuletzt: jetzt,
        index: 0,
        eintraege: vorlage ? eintraegeAusVorlage(vorlage, sortierteTrainings, datum) : [],
      })
    },
    sichere: (sammlung, inhalt, id) => {
      const ziel = id ? doc(db, pfad(sammlung), id) : doc(collection(db, pfad(sammlung)))
      setDoc(ziel, inhalt).catch(fehlgeschlagen)
      return ziel.id
    },
    sichereBilder: (uebungId, bilder) => {
      if (bilder.length === 0) return
      const stapel = writeBatch(db)
      for (const { platz, inhalt } of bilder) {
        const ziel = doc(db, 'uebungen', uebungId, 'bilder', platz)
        if (inhalt) stapel.set(ziel, { daten: inhalt })
        else stapel.delete(ziel)
      }
      stapel.commit().catch(fehlgeschlagen)
    },
    schliesseAb: (training, ergebnis, beiFehler) => {
      const ziel = doc(collection(db, pfad('trainings')))
      setDoc(ziel, ergebnis).catch((e) => {
        console.error(e)
        // Ein inzwischen gestartetes Training nicht überschreiben
        if (!ladeLaufend(uid)) setLaufend(training)
        melde('Der Server hat das Training abgelehnt. Es ist noch da, versuche es später erneut.')
        beiFehler()
      })
      setLaufend(null)
      return ziel.id
    },
    entferne: (sammlung, id) => {
      deleteDoc(doc(db, pfad(sammlung), id)).catch(fehlgeschlagen)
    },
  }

  return <DatenContext value={daten}>{children}</DatenContext>
}

export function useDaten() {
  const daten = useContext(DatenContext)
  if (!daten) throw new Error('useDaten braucht einen DatenProvider')
  return daten
}
