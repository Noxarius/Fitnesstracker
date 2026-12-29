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
  // Nur bei Ausdauerübungen in Trainings
  dauerMin?: number
  distanzKm?: number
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
// fertig: abgehakt, nur im laufenden Training
export type SatzEntwurf = { wiederholungen: string; gewicht: string; fertig?: boolean }

export type EintragEntwurf = {
  uebungId: string
  saetze: SatzEntwurf[]
  dauer: string
  distanz: string
  notiz: string
  // Bei Ausdauerübungen im laufenden Training abgehakt
  fertig?: boolean
}

export type TrainingEntwurf = {
  id?: string
  datum: string
  erstelltAm?: number
  vorlage?: VorlagenVerweis
  eintraege: EintragEntwurf[]
}

// Noch nicht abgeschlossenes Training, liegt nur auf dem Gerät
export type LaufendesTraining = {
  datum: string
  vorlage?: VorlagenVerweis
  // Zeitstempel in ms, zuletzt = letzte Eingabe
  start: number
  zuletzt: number
  // Übung im Fokus
  index: number
  eintraege: EintragEntwurf[]
  // Zeitstempel in ms, wann die Satzpause endet, und ihre ganze Länge
  pause?: { ende: number; sekunden: number }
}

// Persönliches Ziel für eine Kraftübung
export type Uebungsziel = { von: number; bis: number; schritt: number }
export const standardZiel: Uebungsziel = { von: 8, bis: 12, schritt: 2.5 }

// pauseSek 0: kein Pausentimer
export type Trainingsziele = { wochenziel: number | null; pauseSek: number }
export const standardZiele: Trainingsziele = { wochenziel: null, pauseSek: 90 }

// Gehören fest zur App und stehen immer allen zur Verfügung
export const standardUebungen: Uebung[] = [
  ausdauer('laufband', 'Laufband'),
  ausdauer('velo', 'Velo'),
  kraft('seitenheben', 'Seitenheben', ['Schultern'], []),
  kraft('scottcurls-2-haendig', 'Scottcurls 2-händig', ['Bizeps'], ['Unterarme']),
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

export function nachName(a: { name: string }, b: { name: string }) {
  return a.name.localeCompare(b.name, 'de')
}

type Datiert = { datum: string; erstelltAm: number }

// Älteste zuerst, bei gleichem Datum das zuerst gespeicherte
export function nachDatum(a: Datiert, b: Datiert) {
  return a.datum.localeCompare(b.datum) || a.erstelltAm - b.erstelltAm
}

// Versteht Komma und Punkt, null bei leerer oder ungültiger Eingabe
export function parseZahl(text: string) {
  const sauber = text.trim().replace(',', '.')
  return /^\d+(\.\d*)?$|^\.\d+$/.test(sauber) ? Number(sauber) : null
}

export function schrittweise(text: string, schritt: number, min: number, max: number, basis = 0) {
  const neu = (parseZahl(text) ?? basis) + schritt
  return String(Math.round(Math.min(max, Math.max(min, neu)) * 100) / 100)
}

// Leer, wenn der Satz so gespeichert werden kann
export function satzProblem(satz: SatzEntwurf) {
  const wdh = parseZahl(satz.wiederholungen)
  const kg = parseZahl(satz.gewicht)
  if (wdh === null || !Number.isInteger(wdh) || wdh < 1 || wdh > 999) return 'Trag 1 bis 999 Wiederholungen ein.'
  if (kg === null || kg > 1000) return 'Trag das Gewicht ein, 0 für ohne Zusatzgewicht.'
  return ''
}

export function zuEntwurf(eintrag: Eintrag): EintragEntwurf {
  return {
    uebungId: eintrag.uebungId,
    saetze: (eintrag.saetze ?? []).map((s) => ({
      wiederholungen: String(s.wiederholungen),
      gewicht: String(s.gewicht),
    })),
    dauer: eintrag.dauerMin === undefined ? '' : String(eintrag.dauerMin),
    distanz: eintrag.distanzKm === undefined ? '' : String(eintrag.distanzKm),
    notiz: eintrag.notiz ?? '',
  }
}

export function zuEintrag(entwurf: EintragEntwurf): Eintrag {
  const eintrag: Eintrag = { uebungId: entwurf.uebungId }
  if (entwurf.saetze.length > 0) {
    eintrag.saetze = entwurf.saetze.map((s) => ({
      wiederholungen: parseZahl(s.wiederholungen) ?? 0,
      gewicht: parseZahl(s.gewicht) ?? 0,
    }))
  }
  const dauerMin = parseZahl(entwurf.dauer)
  const distanzKm = parseZahl(entwurf.distanz)
  if (dauerMin !== null) eintrag.dauerMin = dauerMin
  if (distanzKm !== null) eintrag.distanzKm = distanzKm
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

// «Letztes Mal»: am liebsten aus einem Training mit derselben Vorlage, sonst irgendeinem
export function letztesMal(trainings: Training[], uebungId: string, datum: string, vorlageId?: string) {
  return (
    (vorlageId ? letzterEintrag(trainings, uebungId, datum, vorlageId) : undefined) ??
    letzterEintrag(trainings, uebungId, datum)
  )
}

// Anzahl Sätze aus der Vorlage, Werte Satz für Satz vom letzten Mal
export function eintraegeAusVorlage(vorlage: Vorlage, trainings: Training[], datum: string): EintragEntwurf[] {
  return vorlage.eintraege.map((eintrag) => {
    const letztes = letztesMal(trainings, eintrag.uebungId, datum, vorlage.id)
    const letzte = letztes?.saetze
    // Hatte das letzte Training weniger Sätze, gilt dessen letzter Satz
    const saetze = eintrag.saetze?.map((satz, index) => letzte?.[index] ?? letzte?.at(-1) ?? satz)
    return zuEntwurf({
      uebungId: eintrag.uebungId,
      saetze,
      dauerMin: letztes?.dauerMin,
      distanzKm: letztes?.distanzKm,
    })
  })
}

// Eine Übung, die ohne Vorlage dazukommt
export function neuerEintrag(uebung: Uebung, letztes?: Eintrag): EintragEntwurf {
  const entwurf = zuEntwurf({ ...letztes, uebungId: uebung.id, notiz: undefined })
  if (uebung.kategorie === 'Kraft' && entwurf.saetze.length === 0) {
    entwurf.saetze = Array.from({ length: 3 }, () => ({ wiederholungen: '10', gewicht: '' }))
  }
  return entwurf
}

// Wird ein abgehakter Satz ungültig geändert, zählt er bis zur Korrektur nicht
export function satzErledigt(satz: SatzEntwurf) {
  return !!satz.fertig && !satzProblem(satz)
}

export function offeneSaetze(eintraege: EintragEntwurf[]) {
  return eintraege.reduce(
    (summe, e) => summe + (e.saetze.length ? e.saetze.filter((s) => !satzErledigt(s)).length : e.fertig ? 0 : 1),
    0,
  )
}

export function istErledigt(eintrag: EintragEntwurf) {
  return offeneSaetze([eintrag]) === 0
}

// Nur Abgehaktes zählt
export function abgeschlossen(laufend: LaufendesTraining): Omit<Training, 'id'> {
  const eintraege = laufend.eintraege
    .map((e) => ({ ...e, saetze: e.saetze.filter(satzErledigt) }))
    .filter((e) => e.saetze.length > 0 || e.fertig)
    .map(zuEintrag)
  return {
    datum: laufend.datum,
    erstelltAm: laufend.zuletzt,
    vorlage: laufend.vorlage,
    eintraege,
  }
}

// Nachgetragene Trainings brauchen weder Vorschlag noch Pausentimer
export function istNachgetragen(laufend: LaufendesTraining) {
  return laufend.datum !== heute(new Date(laufend.start))
}

// Alle Arbeitssätze am oberen Ende des Bereichs: mehr Gewicht. Sonst gleiches Gewicht, mehr Wiederholungen
export function steigerung(letzte: Satz[], ziel: Uebungsziel) {
  if (letzte.length === 0) return null
  const zuletzt = Math.max(...letzte.map((s) => s.gewicht))
  // Leichtere Sätze davor sind Aufwärmsätze, leichtere danach zeigen, dass es zu schwer wurde
  const arbeitssaetze = letzte.slice(letzte.findIndex((s) => s.gewicht === zuletzt))
  if (arbeitssaetze.every((s) => s.wiederholungen >= ziel.bis)) {
    const gewicht = Math.min(1000, Math.round((zuletzt + ziel.schritt) * 100) / 100)
    return { zuletzt, gewicht, von: ziel.von, bis: ziel.bis }
  }
  const wenigste = Math.min(...arbeitssaetze.filter((s) => s.gewicht === zuletzt).map((s) => s.wiederholungen))
  return { zuletzt, gewicht: zuletzt, von: Math.min(ziel.bis, Math.max(ziel.von, wenigste + 1)), bis: ziel.bis }
}

export type Steigerung = NonNullable<ReturnType<typeof steigerung>>

// Setzt den Vorschlag in die offenen Arbeitssätze ein, Aufwärmsätze bleiben
export function mitSteigerung(saetze: SatzEntwurf[], { zuletzt, gewicht, von }: Steigerung): SatzEntwurf[] {
  const wieLetztesMal = (s: SatzEntwurf) => parseZahl(s.gewicht) === zuletzt
  const nurArbeitssaetze = saetze.some((s) => !s.fertig && wieLetztesMal(s))
  return saetze.map((s) =>
    s.fertig || (nurArbeitssaetze && !wieLetztesMal(s)) ? s : { ...s, gewicht: String(gewicht), wiederholungen: String(von) },
  )
}

export function formatZiel({ von, bis }: { von: number; bis: number }) {
  return von === bis ? String(bis) : `${von}–${bis}`
}

export function formatPause(sekunden: number) {
  return `${Math.floor(sekunden / 60)}:${String(sekunden % 60).padStart(2, '0')}`
}

export type Bestwert = { uebungId: string; gewicht: number; vorher: number }

// Übungen, deren Höchstgewicht über allen früheren Trainings liegt
export function neueBestwerte(training: Training, trainings: Training[]): Bestwert[] {
  const frueher = trainings.filter((t) => t.id !== training.id && nachDatum(t, training) < 0)
  return training.eintraege.flatMap((e) => {
    const gewicht = hoechstesGewicht([e])
    const vorher = hoechstesGewicht(frueher.flatMap((t) => t.eintraege).filter((f) => f.uebungId === e.uebungId))
    return vorher > 0 && gewicht > vorher ? [{ uebungId: e.uebungId, gewicht, vorher }] : []
  })
}

export function anzahlSaetze(eintraege: Eintrag[]) {
  return eintraege.reduce((summe, e) => summe + (e.saetze?.length ?? 0), 0)
}

export type UebungsFilter = 'Alle' | 'Ausdauer' | Muskelgruppe

// Treffer in den Hauptmuskeln zuerst
export function filtereUebungen(uebungen: Uebung[], suche: string, filter: UebungsFilter) {
  const begriff = suche.trim().toLowerCase()
  const passend = uebungen.filter((u) => u.name.toLowerCase().includes(begriff))
  if (filter === 'Alle') return passend
  if (filter === 'Ausdauer') return passend.filter((u) => u.kategorie === 'Ausdauer')
  return [
    ...passend.filter((u) => u.hauptmuskeln.includes(filter)),
    ...passend.filter((u) => u.hilfsmuskeln.includes(filter)),
  ]
}

export function hoechstesGewicht(eintraege: Eintrag[]) {
  return Math.max(0, ...eintraege.flatMap((e) => e.saetze ?? []).map((s) => s.gewicht))
}

export type Messgroesse = 'gewicht' | 'volumen' | 'dauer' | 'distanz'

// Verlauf einer Übung, ein Wert pro Training. Trainings ohne Wert fehlen
export function uebungsWerte(trainings: Training[], uebungId: string, groesse: Messgroesse): Messpunkt[] {
  const wertVon = (e: Eintrag) => {
    if (groesse === 'dauer') return e.dauerMin
    if (groesse === 'distanz') return e.distanzKm
    if (groesse === 'gewicht') return hoechstesGewicht([e])
    return e.saetze?.reduce((summe, s) => summe + s.wiederholungen * s.gewicht, 0)
  }
  return trainings.flatMap((t) =>
    t.eintraege.flatMap((e) => {
      const wert = e.uebungId === uebungId ? wertVon(e) : undefined
      return wert ? [{ datum: t.datum, wert }] : []
    }),
  )
}

// Sätze pro Muskelgruppe: als Hauptmuskel ganz gezählt, als Hilfsmuskel halb
export function muskelSaetze(trainings: Training[], findeUebung: (id: string) => Uebung) {
  const summe = new Map<Muskelgruppe, number>()
  for (const { uebungId, saetze = [] } of trainings.flatMap((t) => t.eintraege)) {
    if (saetze.length === 0) continue
    const { hauptmuskeln, hilfsmuskeln } = findeUebung(uebungId)
    for (const m of hauptmuskeln) summe.set(m, (summe.get(m) ?? 0) + saetze.length)
    for (const m of hilfsmuskeln) summe.set(m, (summe.get(m) ?? 0) + saetze.length / 2)
  }
  return summe
}

export function vorTagen(tage: number, jetzt = new Date()) {
  return heute(new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - tage, 12))
}

export function heute(jetzt = new Date()) {
  const zweistellig = (zahl: number) => String(zahl).padStart(2, '0')
  return `${jetzt.getFullYear()}-${zweistellig(jetzt.getMonth() + 1)}-${zweistellig(jetzt.getDate())}`
}

const tag = 24 * 60 * 60 * 1000

// Mittag vermeidet Verschiebungen durch Sommerzeit
export function alsDate(datum: string) {
  return new Date(`${datum}T12:00:00`)
}

// Montag bis Sonntag der Woche, in der das Datum liegt
export function wochentage(datum: string) {
  const mittag = alsDate(datum)
  const seitMontag = (mittag.getDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => heute(new Date(mittag.getTime() + (i - seitMontag) * tag)))
}

export function formatWochentag(datum: string, form: 'short' | 'long' = 'short') {
  return alsDate(datum).toLocaleDateString('de-CH', { weekday: form })
}

export function formatMonat(datum: string) {
  return alsDate(datum).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' })
}

export type Messpunkt = { datum: string; wert: number }

// Alle eingetragenen Werte eines Felds, älteste zuerst
export function werteVon<T>(messungen: Messung<T>[], feld: keyof T): Messpunkt[] {
  return messungen.flatMap((m) => {
    const wert = m[feld]
    return typeof wert === 'number' ? [{ datum: m.datum, wert }] : []
  })
}

// Veränderung gegenüber dem ältesten Wert der 30 Tage vor dem letzten
export function trend(punkte: Messpunkt[]) {
  const letzter = punkte.at(-1)
  if (!letzter) return null
  const grenze = heute(new Date(alsDate(letzter.datum).getTime() - 30 * tag))
  const erster = punkte.find((p) => p.datum >= grenze)!
  if (erster === letzter) return null
  return { differenz: Math.round((letzter.wert - erster.wert) * 100) / 100, seit: erster.datum }
}

export function formatDifferenz(differenz: number, einheit: string) {
  const vorzeichen = differenz > 0 ? '+' : differenz < 0 ? '−' : '±'
  return `${vorzeichen}${Math.abs(differenz).toLocaleString('de-CH')} ${einheit}`
}

export function formatDatum(datum: string) {
  const [jahr, monat, tag] = datum.split('-')
  return `${tag}.${monat}.${jahr}`
}

export function formatGewicht(gewicht: number) {
  return `${gewicht.toLocaleString('de-CH')} kg`
}

export function mehrzahl(anzahl: number, eins: string, viele: string) {
  return `${anzahl} ${anzahl === 1 ? eins : viele}`
}

export function formatDauer(minuten: number) {
  if (minuten < 60) return `${minuten} min`
  return `${Math.floor(minuten / 60)} h ${String(Math.round(minuten % 60)).padStart(2, '0')} min`
}

// Kurzform eines Eintrags, z. B. «3 × 10 à 40 kg» oder «20 min · 3.5 km»
export function formatEintrag(eintrag: Eintrag) {
  if (eintrag.saetze) return formatSaetze(eintrag.saetze).join(', ')
  return [
    eintrag.dauerMin !== undefined && formatDauer(eintrag.dauerMin),
    eintrag.distanzKm !== undefined && `${eintrag.distanzKm.toLocaleString('de-CH')} km`,
  ]
    .filter(Boolean)
    .join(' · ')
}

// Fasst aufeinanderfolgende gleiche Sätze zusammen, z. B. «3 × 10 à 40 kg»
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
  return gruppen.map((g) => `${g.anzahl} × ${g.wiederholungen} à ${formatGewicht(g.gewicht)}`)
}
