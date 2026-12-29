import { describe, expect, test } from 'vitest'
import {
  abgeschlossen,
  eintraegeAusVorlage,
  filtereUebungen,
  formatDauer,
  formatEintrag,
  letztesMal,
  mitSteigerung,
  muskelSaetze,
  neueBestwerte,
  offeneSaetze,
  parseZahl,
  satzProblem,
  schrittweise,
  standardZiel,
  steigerung,
  standardUebungen,
  trend,
  uebungsWerte,
  vorTagen,
  wochentage,
  zuEntwurf,
  type LaufendesTraining,
  type Training,
} from '../src/modell'
import { csv, trainingsCsv } from '../src/export'

const training = (id: string, datum: string, kg: number[], vorlage?: string): Training => ({
  id,
  datum,
  erstelltAm: Number(id),
  vorlage: vorlage ? { id: vorlage, name: vorlage } : undefined,
  eintraege: [{ uebungId: 'a', saetze: kg.map((gewicht) => ({ wiederholungen: 8, gewicht })) }],
})

describe('Zahlen', () => {
  test.each([
    ['40', 40],
    ['42,5', 42.5],
    ['42.5', 42.5],
    [' 7 ', 7],
    ['', null],
    ['.', null],
    ['1.2.3', null],
    ['abc', null],
  ])('parseZahl(%j)', (text, erwartet) => expect(parseZahl(text)).toBe(erwartet))

  test('schrittweise bleibt in den Grenzen und rechnet sauber', () => {
    expect(schrittweise('40', 2.5, 0, 1000)).toBe('42.5')
    expect(schrittweise('1', -2.5, 0, 1000)).toBe('0')
    expect(schrittweise('80.1', 0.1, 1, 500)).toBe('80.2')
    expect(schrittweise('', 1, 1, 999, 10)).toBe('11')
  })

  test('satzProblem', () => {
    expect(satzProblem({ wiederholungen: '10', gewicht: '0' })).toBe('')
    expect(satzProblem({ wiederholungen: '0', gewicht: '10' })).not.toBe('')
    expect(satzProblem({ wiederholungen: '8.5', gewicht: '10' })).not.toBe('')
    expect(satzProblem({ wiederholungen: '8', gewicht: '' })).not.toBe('')
  })
})

describe('Vorausfüllen', () => {
  const vorlage = {
    id: 'v',
    name: 'V',
    eintraege: [{ uebungId: 'a', saetze: Array.from({ length: 3 }, () => ({ wiederholungen: 10, gewicht: 20 })) }],
  }

  test('ohne Verlauf gilt der Startwert', () => {
    expect(eintraegeAusVorlage(vorlage, [], '2026-12-29')[0].saetze[0]).toEqual({ wiederholungen: '10', gewicht: '20' })
  })

  test('sonst Satz für Satz die letzten Werte, fehlende vom letzten Satz', () => {
    const saetze = eintraegeAusVorlage(vorlage, [training('1', '2026-12-20', [30, 35], 'v')], '2026-12-29')[0].saetze
    expect(saetze.map((s) => s.gewicht)).toEqual(['30', '35', '35'])
    expect(saetze[0].wiederholungen).toBe('8')
  })

  test('gleiche Vorlage geht vor, spätere Trainings zählen nicht', () => {
    const alle = [
      training('1', '2026-12-10', [30], 'v'),
      training('2', '2026-12-20', [50]),
      training('3', '2026-12-30', [99], 'v'),
    ]
    expect(letztesMal(alle, 'a', '2026-12-29', 'v')?.saetze?.[0].gewicht).toBe(30)
    expect(letztesMal(alle, 'a', '2026-12-29')?.saetze?.[0].gewicht).toBe(50)
  })
})

describe('Abschluss', () => {
  const start = new Date('2026-12-29T18:00:00').getTime()
  const laufend: LaufendesTraining = {
    datum: '2026-12-29',
    start,
    zuletzt: start + 52 * 60000,
    index: 0,
    eintraege: [
      {
        ...zuEntwurf({ uebungId: 'a' }),
        saetze: [
          { wiederholungen: '8', gewicht: '42,5', fertig: true },
          { wiederholungen: '', gewicht: '40', fertig: true },
          { wiederholungen: '8', gewicht: '40' },
        ],
      },
      { ...zuEntwurf({ uebungId: 'b', dauerMin: 20, distanzKm: 3.5 }), fertig: true },
      zuEntwurf({ uebungId: 'c' }),
    ],
  }

  test('nur gültig Abgehaktes wird gespeichert', () => {
    expect(abgeschlossen(laufend)).toEqual({
      datum: '2026-12-29',
      erstelltAm: laufend.zuletzt,
      vorlage: undefined,
      eintraege: [
        { uebungId: 'a', saetze: [{ wiederholungen: 8, gewicht: 42.5 }] },
        { uebungId: 'b', dauerMin: 20, distanzKm: 3.5 },
      ],
    })
    expect(offeneSaetze(laufend.eintraege)).toBe(3)
  })

  test('Bestwert nur gegenüber früheren Trainings', () => {
    const alt = training('1', '2026-12-10', [40])
    const neu = training('2', '2026-12-20', [45, 42])
    const spaeter = training('3', '2026-12-25', [60])
    expect(neueBestwerte(neu, [alt, neu, spaeter])).toEqual([{ uebungId: 'a', gewicht: 45, vorher: 40 }])
    expect(neueBestwerte(alt, [alt, neu])).toEqual([])
  })
})

describe('Steigerung', () => {
  const saetze = (...liste: [number, number][]) => liste.map(([wiederholungen, gewicht]) => ({ wiederholungen, gewicht }))

  test('alle Arbeitssätze am oberen Ende: mehr Gewicht', () => {
    expect(steigerung(saetze([12, 130], [12, 130]), { von: 8, bis: 12, schritt: 5 })).toEqual({ zuletzt: 130, gewicht: 135, von: 8, bis: 12 })
    // Der Aufwärmsatz davor zählt nicht
    expect(steigerung(saetze([10, 60], [13, 130]), standardZiel)?.gewicht).toBe(132.5)
  })

  test('sonst gleiches Gewicht, mehr Wiederholungen', () => {
    expect(steigerung(saetze([10, 45], [10, 45]), standardZiel)).toEqual({ zuletzt: 45, gewicht: 45, von: 11, bis: 12 })
    expect(steigerung(saetze([12, 45], [11, 45]), standardZiel)).toMatchObject({ gewicht: 45, von: 12, bis: 12 })
    expect(steigerung(saetze([5, 45]), standardZiel)).toMatchObject({ gewicht: 45, von: 8, bis: 12 })
    // Danach leichter weitergemacht: noch nicht bereit für mehr
    expect(steigerung(saetze([12, 45], [8, 40]), standardZiel)).toMatchObject({ gewicht: 45, von: 12 })
    expect(steigerung([], standardZiel)).toBeNull()
  })

  test('übernimmt nur in offene Arbeitssätze', () => {
    const entwurf = [
      { wiederholungen: '10', gewicht: '60' },
      { wiederholungen: '12', gewicht: '130', fertig: true },
      { wiederholungen: '12', gewicht: '130' },
    ]
    expect(mitSteigerung(entwurf, { zuletzt: 130, gewicht: 135, von: 8, bis: 12 })).toEqual([
      entwurf[0],
      entwurf[1],
      { wiederholungen: '8', gewicht: '135' },
    ])
  })
})

describe('Export', () => {
  test('eine Zeile pro Satz, Sonderzeichen und Formeln entschärft', () => {
    const t = training('1', '2026-12-10', [40, 42.5])
    t.eintraege[0].notiz = 'Sitz 4; "eng"'
    t.eintraege.push({ uebungId: 'b', dauerMin: 20, distanzKm: 3.5 })
    expect(trainingsCsv([t], (id) => id.toUpperCase()).split('\r\n').slice(1)).toEqual([
      '10.12.2026;Freies Training;A;1;8;40;;;"Sitz 4; ""eng"""',
      '10.12.2026;Freies Training;A;2;8;42.5;;;"Sitz 4; ""eng"""',
      '10.12.2026;Freies Training;B;;;;20;3.5;',
      '',
    ])
    expect(csv([['=1+1', -5, null]])).toBe("'=1+1;-5;\r\n")
  })
})

describe('Muskelkarte', () => {
  test('Hilfsmuskeln zählen halb, Ausdauer gar nicht', () => {
    const uebung = { id: 'a', name: 'A', kategorie: 'Kraft' as const, archiviert: false }
    const finde = () => ({ ...uebung, hauptmuskeln: ['Brust' as const], hilfsmuskeln: ['Trizeps' as const] })
    const ausdauer = { ...training('2', '2026-12-11', []), eintraege: [{ uebungId: 'b', dauerMin: 20 }] }
    expect([...muskelSaetze([training('1', '2026-12-10', [40, 40, 40]), ausdauer], finde)]).toEqual([['Brust', 3], ['Trizeps', 1.5]])
  })

  test('vorTagen über den Monatswechsel', () => expect(vorTagen(30, new Date(2026, 11, 29))).toBe('2026-11-29'))
})

describe('Statistiken', () => {
  const alle: Training[] = [
    training('1', '2026-12-10', [40, 45]),
    training('2', '2026-12-20', [0]),
    { id: '3', datum: '2026-12-21', erstelltAm: 3, eintraege: [{ uebungId: 'b', dauerMin: 20 }] },
  ]

  test('ein Wert pro Training, ohne leere', () => {
    expect(uebungsWerte(alle, 'a', 'gewicht')).toEqual([{ datum: '2026-12-10', wert: 45 }])
    expect(uebungsWerte(alle, 'a', 'volumen')).toEqual([{ datum: '2026-12-10', wert: 8 * 40 + 8 * 45 }])
    expect(uebungsWerte(alle, 'b', 'dauer')).toEqual([{ datum: '2026-12-21', wert: 20 }])
    expect(uebungsWerte(alle, 'b', 'distanz')).toEqual([])
  })
})

describe('Anzeige', () => {
  test('Einträge und Dauer', () => {
    expect(formatEintrag(training('1', '2026-12-10', [40, 40, 45]).eintraege[0])).toBe('2 × 8 à 40 kg, 1 × 8 à 45 kg')
    expect(formatEintrag({ uebungId: 'b', dauerMin: 20, distanzKm: 3.5 })).toBe('20 min · 3.5 km')
    expect(formatDauer(65)).toBe('1 h 05 min')
  })

  test('Woche von Montag bis Sonntag, auch über Jahreswechsel und Sommerzeit', () => {
    expect(wochentage('2026-12-29')).toEqual([
      '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03',
    ])
    expect(wochentage('2026-03-29')[0]).toBe('2026-03-23')
    expect(wochentage('2026-03-29')[6]).toBe('2026-03-29')
  })

  test('Trend über höchstens 30 Tage', () => {
    const punkte = [
      { datum: '2026-10-01', wert: 85 },
      { datum: '2026-12-01', wert: 81.2 },
      { datum: '2026-12-29', wert: 80.4 },
    ]
    expect(trend(punkte)).toEqual({ differenz: -0.8, seit: '2026-12-01' })
    expect(trend(punkte.slice(0, 1))).toBeNull()
  })

  test('Filter nach Name und Muskel', () => {
    expect(filtereUebungen(standardUebungen, 'lauf', 'Alle').map((u) => u.name)).toEqual(['Laufband'])
    expect(filtereUebungen(standardUebungen, '', 'Trizeps').map((u) => u.name)).toEqual(['Chestpress'])
  })
})
