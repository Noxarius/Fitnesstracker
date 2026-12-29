import { auth } from './firebase'
import { alsDate, heute, muskelSaetze, vorTagen, type Training, type Trainingsziele, type Uebung, type Uebungsziel } from './modell'
import { muskelgruppen, type Muskelgruppe } from './muskelgruppen'
import { BETREIBER_EMAIL } from './pages/recht/Betreiber'

export type Umfang = 'zu_wenig' | 'passend' | 'zu_viel'

// Antwort der KI, das Format gibt functions/auswertung.js vor
export type Auswertung = {
  umfang: Umfang
  fazit: string
  gut: string[]
  schlecht: string[]
  muskeln: { muskel: Muskelgruppe; umfang: Umfang; text: string }[]
  tipps: string[]
}

export type Insights = { erstelltAm: number; auswertung: Auswertung }

// Blendet die Unterseite nur aus. Wer wirklich auswerten darf, prüft der Server
export function darfInsights() {
  return import.meta.env.MODE === 'emulator' || auth.currentUser?.email?.toLowerCase() === BETREIBER_EMAIL
}

const runde = (zahl: number) => Math.round(zahl * 10) / 10
const tageZwischen = (von: string, bis: string) => Math.round((alsDate(bis).getTime() - alsDate(von).getTime()) / 86_400_000)

// Durchschnitte der letzten vier Wochen, am Anfang entsprechend weniger. trainings: älteste zuerst, mindestens eines
export function kennzahlen(trainings: Training[], findeUebung: (id: string) => Uebung, jetzt = new Date()) {
  const tage = [...trainings.map((t) => t.datum), heute(jetzt)]
  const wochen = Math.min(4, Math.max(1, Math.ceil((tageZwischen(tage[0], heute(jetzt)) + 1) / 7)))
  const aktuell = trainings.filter((t) => t.datum > vorTagen(wochen * 7, jetzt))
  const saetze = muskelSaetze(aktuell, findeUebung)
  return {
    trainings: trainings.length,
    seit: tage[0],
    wochen,
    trainingsProWoche: runde(aktuell.length / wochen),
    tageSeitLetztem: Math.max(0, tageZwischen(tage.at(-2)!, heute(jetzt))),
    laengstePauseTage: Math.max(0, ...tage.slice(1).map((tag, i) => tageZwischen(tage[i], tag))),
    saetzeProWoche: Object.fromEntries(muskelgruppen.map((m) => [m, runde((saetze.get(m) ?? 0) / wochen)])) as Record<Muskelgruppe, number>,
  }
}

type Quelle = {
  trainings: Training[]
  findeUebung: (id: string) => Uebung
  zielFuer: (uebungId: string) => Uebungsziel
  ziele: Trainingsziele
}

// Was an die KI geht: Trainings und Übungen, ohne Name, Konto, Körper- und Vitalwerte
export function anfrage({ trainings, findeUebung, zielFuer, ziele }: Quelle, jetzt = new Date()) {
  const ids = [...new Set(trainings.flatMap((t) => t.eintraege.map((e) => e.uebungId)))]
  return {
    heute: heute(jetzt),
    wochenziel: ziele.wochenziel,
    kennzahlen: kennzahlen(trainings, findeUebung, jetzt),
    uebungen: ids.map((id) => {
      const { name, kategorie, hauptmuskeln, hilfsmuskeln } = findeUebung(id)
      const { von, bis } = zielFuer(id)
      return kategorie === 'Kraft' ? { name, hauptmuskeln, hilfsmuskeln, wiederholungen: `${von}-${bis}` } : { name, kategorie }
    }),
    trainings: trainings.map((t) => ({
      datum: t.datum,
      vorlage: t.vorlage?.name ?? null,
      uebungen: t.eintraege.map((e) => ({
        name: findeUebung(e.uebungId).name,
        ...(e.saetze && { saetze: e.saetze.map((s) => `${s.wiederholungen}×${s.gewicht}`).join(', ') }),
        ...(e.dauerMin !== undefined && { dauerMin: e.dauerMin }),
        ...(e.distanzKm !== undefined && { distanzKm: e.distanzKm }),
        ...(e.notiz && { notiz: e.notiz }),
      })),
    })),
  }
}

export async function werteAus(quelle: Quelle): Promise<Insights> {
  // Erst hier laden, alle anderen Seiten brauchen es nicht
  const { getFunctions, httpsCallable } = await import('firebase/functions')
  const auswerten = httpsCallable<object, Auswertung>(getFunctions(auth.app, 'europe-west6'), 'auswerten', { timeout: 180_000 })
  const { data } = await auswerten(anfrage(quelle))
  return { erstelltAm: Date.now(), auswertung: data }
}

export function fehlerText(e: unknown) {
  switch ((e as { code?: string })?.code) {
    case 'functions/failed-precondition':
      return 'Der OpenAI-Schlüssel fehlt oder ist ungültig.'
    case 'functions/resource-exhausted':
      return 'OpenAI lehnt die Anfrage ab: Guthaben aufgebraucht oder zu viele Anfragen.'
    case 'functions/permission-denied':
    case 'functions/unauthenticated':
      return 'Dein Konto ist für AI Insights nicht freigeschaltet.'
    default:
      return 'Die Auswertung hat nicht geklappt. Prüfe die Internetverbindung und versuche es erneut.'
  }
}

// Die letzte Auswertung bleibt auf dem Gerät, damit nicht jeder Besuch eine neue kostet
const schluessel = (uid: string) => `insights-${uid}`

export function ladeInsights(uid: string): Insights | null {
  try {
    const insights = JSON.parse(localStorage.getItem(schluessel(uid)) ?? 'null')
    return insights?.auswertung ? insights : null
  } catch {
    return null
  }
}

export function sichereInsights(uid: string, insights: Insights | null) {
  try {
    if (insights) localStorage.setItem(schluessel(uid), JSON.stringify(insights))
    else localStorage.removeItem(schluessel(uid))
  } catch (e) {
    console.warn(e)
  }
}
