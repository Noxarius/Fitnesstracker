import { formatDatum, type Koerperwerte, type Messung, type Training, type Vitalwerte } from './modell'

type Zelle = string | number | null | undefined

// Texte, die eine Tabellenkalkulation als Formel ausführen würde, bekommen ein Hochkomma
function zelle(wert: Zelle) {
  if (wert === null || wert === undefined) return ''
  if (typeof wert === 'number') return String(wert)
  const text = /^[=+\-@\t\r]/.test(wert) ? `'${wert}` : wert
  return /[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function csv(zeilen: Zelle[][]) {
  return zeilen.map((z) => z.map(zelle).join(';')).join('\r\n') + '\r\n'
}

// Eine Zeile pro Satz, bei Ausdauerübungen eine pro Übung
export function trainingsCsv(trainings: Training[], nameVon: (uebungId: string) => string) {
  return csv([
    ['Datum', 'Training', 'Übung', 'Satz', 'Wiederholungen', 'Gewicht (kg)', 'Dauer (min)', 'Distanz (km)', 'Notiz'],
    ...trainings.flatMap((t) =>
      t.eintraege.flatMap((e) => {
        const anfang = [formatDatum(t.datum), t.vorlage?.name ?? 'Freies Training', nameVon(e.uebungId)]
        const saetze: Zelle[][] = e.saetze?.map((s, i) => [i + 1, s.wiederholungen, s.gewicht]) ?? [['', '', '']]
        return saetze.map((s) => [...anfang, ...s, e.dauerMin, e.distanzKm, e.notiz])
      }),
    ),
  ])
}

export function koerperwerteCsv(werte: Messung<Koerperwerte>[]) {
  return csv([
    ['Datum', 'Gewicht (kg)', 'Fettanteil (%)', 'Muskelanteil (%)'],
    ...werte.map((w) => [formatDatum(w.datum), w.gewicht, w.fettanteil, w.muskelanteil]),
  ])
}

export function vitalwerteCsv(werte: Messung<Vitalwerte>[]) {
  return csv([
    ['Datum', 'Ruhepuls (bpm)', 'HRV von (ms)', 'HRV bis (ms)'],
    ...werte.map((w) => [formatDatum(w.datum), w.ruhepuls, w.hrvVon, w.hrvBis]),
  ])
}

export function ladeHerunter(dateiname: string, inhalt: string) {
  // Das vorangestellte Zeichen (BOM) lässt Excel die Umlaute richtig lesen
  const adresse = URL.createObjectURL(new Blob(['\ufeff', inhalt], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = adresse
  link.download = dateiname
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(adresse), 10_000)
}
