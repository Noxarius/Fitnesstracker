import { useState, type FormEvent } from 'react'
import Zahlenfeld from '../Zahlenfeld'

type Koerperwerte = {
  gewicht: number | null
  fettanteil: number | null
  muskelanteil: number | null
}

type Vitalwerte = {
  ruhepuls: number | null
  hrvVon: number | null
  hrvBis: number | null
}

function leseZahl(daten: FormData, name: string) {
  const wert = daten.get(name)
  return wert ? Number(wert) : null
}

function anzeige(wert: number | null, einheit: string) {
  return wert === null ? '–' : `${wert.toLocaleString('de-CH')} ${einheit}`
}

function KoerperwerteFormular() {
  const [werte, setWerte] = useState<Koerperwerte | null>(null)
  const [fehler, setFehler] = useState('')

  function uebernehmen(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const daten = new FormData(event.currentTarget)
    const neu: Koerperwerte = {
      gewicht: leseZahl(daten, 'gewicht'),
      fettanteil: leseZahl(daten, 'fettanteil'),
      muskelanteil: leseZahl(daten, 'muskelanteil'),
    }

    if (Object.values(neu).every((wert) => wert === null)) {
      setFehler('Bitte mindestens einen Wert eintragen.')
      return
    }
    if ((neu.fettanteil ?? 0) + (neu.muskelanteil ?? 0) > 100) {
      setFehler('Fett- und Muskelanteil dürfen zusammen höchstens 100 % ergeben.')
      return
    }

    setFehler('')
    setWerte(neu)
  }

  return (
    <section className="karte">
      <h2>Körperwerte</h2>
      <form onSubmit={uebernehmen}>
        <Zahlenfeld label="Körpergewicht" name="gewicht" einheit="kg" min={1} max={500} step={0.1} />
        <Zahlenfeld label="Fettanteil" name="fettanteil" einheit="%" min={0} max={100} step={0.1} />
        <Zahlenfeld label="Muskelanteil" name="muskelanteil" einheit="%" min={0} max={100} step={0.1} />
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <button type="submit">Übernehmen</button>
      </form>
      {werte && (
        <dl aria-label="Eingetragene Körperwerte">
          <dt>Körpergewicht</dt>
          <dd>{anzeige(werte.gewicht, 'kg')}</dd>
          <dt>Fettanteil</dt>
          <dd>{anzeige(werte.fettanteil, '%')}</dd>
          <dt>Muskelanteil</dt>
          <dd>{anzeige(werte.muskelanteil, '%')}</dd>
        </dl>
      )}
    </section>
  )
}

function VitalwerteFormular() {
  const [werte, setWerte] = useState<Vitalwerte | null>(null)
  const [fehler, setFehler] = useState('')

  function uebernehmen(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const daten = new FormData(event.currentTarget)
    const neu: Vitalwerte = {
      ruhepuls: leseZahl(daten, 'ruhepuls'),
      hrvVon: leseZahl(daten, 'hrvVon'),
      hrvBis: leseZahl(daten, 'hrvBis'),
    }

    if (Object.values(neu).every((wert) => wert === null)) {
      setFehler('Bitte mindestens einen Wert eintragen.')
      return
    }
    if ((neu.hrvVon === null) !== (neu.hrvBis === null)) {
      setFehler('Bitte den HRV-Bereich vollständig eintragen (von und bis).')
      return
    }
    if (neu.hrvVon !== null && neu.hrvBis !== null && neu.hrvVon > neu.hrvBis) {
      setFehler('Beim HRV-Bereich darf «von» nicht grösser als «bis» sein.')
      return
    }

    setFehler('')
    setWerte(neu)
  }

  return (
    <section className="karte">
      <h2>Vitalwerte</h2>
      <p>Bezogen auf die letzten 4 Wochen</p>
      <form onSubmit={uebernehmen}>
        <Zahlenfeld label="Ruhepuls" name="ruhepuls" einheit="bpm" min={20} max={250} />
        <fieldset>
          <legend>HRV-Bereich</legend>
          <Zahlenfeld label="von" name="hrvVon" einheit="ms" min={1} max={500} />
          <Zahlenfeld label="bis" name="hrvBis" einheit="ms" min={1} max={500} />
        </fieldset>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <button type="submit">Übernehmen</button>
      </form>
      {werte && (
        <dl aria-label="Eingetragene Vitalwerte">
          <dt>Ruhepuls</dt>
          <dd>{anzeige(werte.ruhepuls, 'bpm')}</dd>
          <dt>HRV</dt>
          <dd>{werte.hrvVon === null ? '–' : `${werte.hrvVon} – ${werte.hrvBis} ms`}</dd>
        </dl>
      )}
    </section>
  )
}

export default function Koerper() {
  return (
    <>
      <h1>Körper</h1>
      <KoerperwerteFormular />
      <VitalwerteFormular />
    </>
  )
}
