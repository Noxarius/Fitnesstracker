import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Muskelgruppe } from './muskelgruppen'

export const kategorien = ['Ausdauer', 'Kraft'] as const
export type Kategorie = (typeof kategorien)[number]

export type Uebung = {
  name: string
  kategorie: Kategorie
  // Nur bei Kraftübungen
  hauptmuskeln?: Muskelgruppe[]
  hilfsmuskeln?: Muskelgruppe[]
}

export type Satz = { wiederholungen: number; gewicht: number }

// Eine Übung innerhalb einer Vorlage oder eines Trainings
export type Eintrag = {
  uebung: string
  // Nur bei Kraftübungen
  saetze?: Satz[]
  // Nur in Trainings
  notiz?: string
}

export type Vorlage = { name: string; eintraege: Eintrag[] }

export type Training = { datum: string; vorlage?: string; eintraege: Eintrag[] }

// Formularzustand eines Eintrags, Zahlen als Text solange getippt wird
export type SatzEntwurf = { wiederholungen: string; gewicht: string }

export type EintragEntwurf = { uebung: string; saetze: SatzEntwurf[]; notiz: string }

export type LaufendesTraining = { datum: string; vorlage?: string; eintraege: EintragEntwurf[] }

const beispielUebungen: Uebung[] = [
  { name: 'Laufband', kategorie: 'Ausdauer' },
  { name: 'Velo', kategorie: 'Ausdauer' },
  { name: 'Rudergerät', kategorie: 'Ausdauer' },
  {
    name: 'Chestpress',
    kategorie: 'Kraft',
    hauptmuskeln: ['Brust'],
    hilfsmuskeln: ['Schultern', 'Trizeps'],
  },
  {
    name: 'Beinpresse',
    kategorie: 'Kraft',
    hauptmuskeln: ['Quadrizeps', 'Gesäss'],
    hilfsmuskeln: ['Beinbeuger', 'Waden'],
  },
  {
    name: 'Latzug',
    kategorie: 'Kraft',
    hauptmuskeln: ['Rücken'],
    hilfsmuskeln: ['Bizeps', 'Unterarme'],
  },
]

function gleicheSaetze(anzahl: number, wiederholungen: number, gewicht: number): Satz[] {
  return Array.from({ length: anzahl }, () => ({ wiederholungen, gewicht }))
}

const beispielVorlagen: Vorlage[] = [
  {
    name: 'Ganzkörper',
    eintraege: [
      { uebung: 'Laufband' },
      { uebung: 'Chestpress', saetze: gleicheSaetze(3, 10, 37.5) },
      { uebung: 'Beinpresse', saetze: gleicheSaetze(3, 10, 90) },
    ],
  },
]

const beispielTrainings: Training[] = [
  {
    datum: '2026-12-21',
    vorlage: 'Ganzkörper',
    eintraege: [
      { uebung: 'Laufband' },
      { uebung: 'Chestpress', saetze: gleicheSaetze(3, 10, 37.5) },
      { uebung: 'Beinpresse', saetze: gleicheSaetze(3, 10, 90) },
    ],
  },
  {
    datum: '2026-12-26',
    vorlage: 'Ganzkörper',
    eintraege: [
      { uebung: 'Laufband' },
      { uebung: 'Chestpress', saetze: gleicheSaetze(3, 10, 40), notiz: 'Sitz auf Stufe 4' },
      { uebung: 'Beinpresse', saetze: gleicheSaetze(3, 10, 100) },
    ],
  },
]

// Daten leben nur im Arbeitsspeicher, beim Neuladen gelten wieder die Beispiele
function useDatenZustand() {
  const [uebungen, setUebungen] = useState(beispielUebungen)
  const [vorlagen, setVorlagen] = useState(beispielVorlagen)
  const [trainings, setTrainings] = useState(beispielTrainings)
  const [laufend, setLaufend] = useState<LaufendesTraining | null>(null)

  return {
    uebungen,
    setUebungen,
    vorlagen,
    setVorlagen,
    trainings,
    setTrainings,
    laufend,
    setLaufend,
  }
}

const DatenContext = createContext<ReturnType<typeof useDatenZustand> | null>(null)

export function DatenProvider({ children }: { children: ReactNode }) {
  return <DatenContext value={useDatenZustand()}>{children}</DatenContext>
}

export function useDaten() {
  const daten = useContext(DatenContext)
  if (!daten) throw new Error('useDaten braucht einen DatenProvider')
  return daten
}

export function zuEntwurf(eintrag: Eintrag): EintragEntwurf {
  return {
    uebung: eintrag.uebung,
    saetze: (eintrag.saetze ?? []).map((s) => ({
      wiederholungen: String(s.wiederholungen),
      gewicht: String(s.gewicht),
    })),
    notiz: eintrag.notiz ?? '',
  }
}

export function zuEintrag(entwurf: EintragEntwurf): Eintrag {
  const eintrag: Eintrag = { uebung: entwurf.uebung }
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
  uebung: string,
  bisDatum: string,
  vorlage?: string,
) {
  let letzter: (Eintrag & { datum: string }) | undefined
  for (const training of trainings) {
    if (training.datum > bisDatum) continue
    if (vorlage !== undefined && training.vorlage !== vorlage) continue
    const eintrag = training.eintraege.find((e) => e.uebung === uebung)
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
    const letzte = letzterEintrag(trainings, eintrag.uebung, datum, vorlage.name)?.saetze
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
