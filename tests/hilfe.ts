/// <reference types="node" />
import { test as basis, expect, type Page } from '@playwright/test'

export { expect }

// Jeder Test bekommt einen frischen, angemeldeten Benutzer
export const test = basis.extend<{ uid: string }>({
  uid: async ({ page }, use, info) => {
    const fehler: string[] = []
    page.on('pageerror', (e) => fehler.push(e.message))
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Mit Google anmelden' })).toBeVisible()
    const uid = await anmelden(page, `test${info.workerIndex}x${Date.now()}`)
    await expect(page.getByRole('heading', { name: 'Diese Woche' })).toBeVisible()
    await use(uid)
    expect(fehler).toEqual([])
  },
})

export function anmelden(page: Page, name: string) {
  return page.evaluate(
    async (n) => (await (window as never as { testAnmelden: (n: string) => Promise<{ user: { uid: string } }> }).testAnmelden(n)).user.uid,
    name,
  )
}

type Wert = Buffer | string | number | boolean | null | Wert[] | { [feld: string]: Wert }

function alsFeld(wert: Wert): object {
  if (wert === null) return { nullValue: null }
  if (Buffer.isBuffer(wert)) return { bytesValue: wert.toString('base64') }
  if (Array.isArray(wert)) return { arrayValue: { values: wert.map(alsFeld) } }
  if (typeof wert === 'object') return { mapValue: { fields: felder(wert) } }
  if (typeof wert === 'number') return { doubleValue: wert }
  if (typeof wert === 'boolean') return { booleanValue: wert }
  return { stringValue: wert }
}
const felder = (d: { [feld: string]: Wert }) => Object.fromEntries(Object.entries(d).map(([k, w]) => [k, alsFeld(w)]))

const wurzel = 'http://127.0.0.1:8080/v1/projects/fitnesstracker-78e68/databases/(default)/documents'
// Umgeht als «owner» die Regeln, nur im Emulator möglich
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }

export async function schreibe(pfad: string, daten: { [feld: string]: Wert }) {
  const antwort = await fetch(`${wurzel}/${pfad}`, { method: 'PATCH', headers: owner, body: JSON.stringify({ fields: felder(daten) }) })
  if (!antwort.ok) throw new Error(await antwort.text())
}

export async function lies(pfad: string): Promise<{ fields: Record<string, never> }[]> {
  const antwort = await fetch(`${wurzel}/${pfad}`, { headers: owner })
  return (await antwort.json()).documents ?? []
}

export function vorTagen(tage: number) {
  const d = new Date(Date.now() - tage * 86400000)
  return d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
}

export const uebungen = [
  ['chest', 'Chestpress', ['Brust'], ['Schultern', 'Trizeps']],
  ['lat', 'Lat Pulldown', ['Rücken'], ['Bizeps', 'Unterarme']],
  ['curl', 'Leg Curl', ['Beinbeuger'], ['Waden']],
  ['leg', 'Legpress', ['Quadrizeps', 'Gesäss'], ['Beinbeuger', 'Waden']],
  ['bauch', 'Total Abdominal', ['Bauch'], []],
] as const

// Realistischer Bestand: Übungen, Vorlagen, drei Monate Trainings, Messwerte
export async function fuelle(uid: string) {
  const id = (kurz: string) => `${kurz}-${uid}`
  const saetze = (kg: number, n = 3) => Array.from({ length: n }, () => ({ wiederholungen: 10, gewicht: kg }))
  const start: Record<string, number> = { chest: 40, lat: 45, curl: 30, leg: 102.5, bauch: 35 }
  const aufgaben = uebungen.map(([kurz, name, haupt, hilfs]) =>
    schreibe(`uebungen/${id(kurz)}`, {
      name: `${name} ${uid.slice(0, 4)}`,
      kategorie: 'Kraft',
      hauptmuskeln: [...haupt],
      hilfsmuskeln: [...hilfs],
      anleitung: 'Ausführung:\n1. Sitz einstellen.\n2. Langsam drücken.\n\nTipps:\n- Handgelenke gerade lassen.',
      ownerUid: uid,
      archiviert: false,
    }),
  )
  aufgaben.push(
    schreibe(`users/${uid}/vorlagen/ganz`, {
      name: 'Ganzkörper',
      eintraege: uebungen.map(([kurz]) => ({ uebungId: id(kurz), saetze: saetze(start[kurz]) })),
    }),
    schreibe(`users/${uid}/vorlagen/ober`, {
      name: 'Oberkörper mit Ausdauer',
      eintraege: [{ uebungId: 'standard-laufband' }, ...['chest', 'lat'].map((k) => ({ uebungId: id(k), saetze: saetze(start[k]) }))],
    }),
  )
  for (let i = 0; i < 12; i++) {
    const tage = 2 + i * 7
    aufgaben.push(
      schreibe(`users/${uid}/trainings/t${i}`, {
        datum: vorTagen(tage),
        erstelltAm: Date.now() - tage * 86400000,
        // Trainingsdauer aus älteren Versionen, wird nicht mehr angezeigt
        ...(i < 6 ? { dauerMin: 48 + i * 3 } : {}),
        vorlage: { id: 'ganz', name: 'Ganzkörper' },
        eintraege: [
          ...uebungen.map(([kurz]) => ({ uebungId: id(kurz), saetze: saetze(start[kurz] - Math.floor(i / 2) * 2.5) })),
          { uebungId: 'standard-laufband', dauerMin: 20, distanzKm: 3.5, notiz: 'Locker' },
        ],
      }),
      schreibe(`users/${uid}/koerperwerte/k${i}`, {
        datum: vorTagen(tage), erstelltAm: 1, gewicht: 80.4 + i * 0.3, fettanteil: 18 + i * 0.2, muskelanteil: 42.1,
      }),
    )
    if (i % 4 === 0) aufgaben.push(schreibe(`users/${uid}/vitalwerte/v${i}`, { datum: vorTagen(tage), erstelltAm: 1, ruhepuls: 56 + i, hrvVon: 40, hrvBis: 62 }))
  }
  await Promise.all(aufgaben)
}

// Antwort der KI für AI Insights
export const auswertung = {
  umfang: 'zu_wenig',
  fazit: 'Du trainierst einmal pro Woche. Das hält deine Kraft, für mehr Muskeln braucht es mehr Sätze.',
  gut: ['Du steigerst das Gewicht bei der Legpress seit drei Monaten regelmässig.', 'Du trainierst den ganzen Körper.'],
  schlecht: ['Dein Rücken bekommt nur 3 Sätze pro Woche.'],
  muskeln: ['Brust', 'Rücken', 'Schultern', 'Bizeps', 'Trizeps', 'Unterarme', 'Bauch', 'Gesäss', 'Quadrizeps', 'Beinbeuger', 'Waden'].map(
    (muskel) => ({ muskel, umfang: muskel === 'Beinbeuger' ? 'passend' : 'zu_wenig', text: 'Mit einem zweiten Training pro Woche erreichst du den Richtwert.' }),
  ),
  tipps: ['Plane ein zweites Training pro Woche ein.'],
}
