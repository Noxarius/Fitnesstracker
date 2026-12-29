import { describe, expect, test, vi } from 'vitest'
import { werteAus } from '../functions/auswertung.js'
import { anfrage, kennzahlen } from '../src/insights'

vi.mock('../src/firebase', () => ({ auth: {} }))

const uebung = { id: 'a', name: 'Latzug', kategorie: 'Kraft', hauptmuskeln: ['Rücken'], hilfsmuskeln: ['Bizeps'], archiviert: false }
const saetze = Array.from({ length: 4 }, () => ({ wiederholungen: 10, gewicht: 50 }))
const training = (datum) => ({ id: datum, datum, erstelltAm: 1, eintraege: [{ uebungId: 'a', saetze, notiz: 'gut' }] })
const jetzt = new Date(2026, 11, 29, 12)

describe('Kennzahlen', () => {
  test('Durchschnitt über vier Wochen, ältere zählen nur im Total', () => {
    const k = kennzahlen(['2026-10-01', '2026-12-08', '2026-12-27'].map(training), () => uebung, jetzt)
    expect(k).toMatchObject({ trainings: 3, seit: '2026-10-01', wochen: 4, trainingsProWoche: 0.5, tageSeitLetztem: 2, laengstePauseTage: 68 })
    expect(k.saetzeProWoche).toMatchObject({ Rücken: 2, Bizeps: 1, Brust: 0 })
  })
  test('am Anfang zählen nur die Wochen seit dem ersten Training', () => {
    expect(kennzahlen([training('2026-12-29')], () => uebung, jetzt)).toMatchObject({ wochen: 1, trainingsProWoche: 1, tageSeitLetztem: 0 })
    expect(kennzahlen([training('2026-12-20')], () => uebung, jetzt).wochen).toBe(2)
  })
  test('Anfrage enthält Sätze, Notiz und Ziel', () => {
    const a = anfrage({ trainings: [training('2026-12-29')], findeUebung: () => uebung, zielFuer: () => ({ von: 8, bis: 12, schritt: 2.5 }), ziele: { wochenziel: 2, pauseSek: 90 } }, jetzt)
    expect(a.trainings[0].uebungen[0]).toEqual({ name: 'Latzug', saetze: '10×50, 10×50, 10×50, 10×50', notiz: 'gut' })
    expect(a.uebungen[0].wiederholungen).toBe('8-12')
  })
})

describe('Anfrage an OpenAI', () => {
  const daten = { trainings: [{}] }
  const antwort = (status, koerper) => async () => new Response(JSON.stringify(koerper), { status })

  test('liest die Antwort, der Schlüssel steht nur im Kopf', async () => {
    const hole = vi.fn(
      antwort(200, { status: 'completed', output: [{ type: 'reasoning' }, { content: [{ type: 'output_text', text: '{"umfang":"passend"}' }] }] }),
    )
    expect(await werteAus(daten, 'geheim', hole)).toEqual({ umfang: 'passend' })
    expect(hole.mock.calls[0][1].headers.Authorization).toBe('Bearer geheim')
    expect(hole.mock.calls[0][1].body).not.toContain('geheim')
  })
  test('meldet Fehler mit passendem Code', async () => {
    await expect(werteAus(daten, '')).rejects.toMatchObject({ code: 'failed-precondition' })
    await expect(werteAus({ trainings: [] }, 'x')).rejects.toMatchObject({ code: 'invalid-argument' })
    await expect(werteAus(daten, 'x', antwort(401, {}))).rejects.toMatchObject({ code: 'failed-precondition' })
    await expect(werteAus(daten, 'x', antwort(429, {}))).rejects.toMatchObject({ code: 'resource-exhausted' })
    await expect(werteAus(daten, 'x', antwort(200, { status: 'incomplete', output: [] }))).rejects.toThrow('incomplete')
  })
})
