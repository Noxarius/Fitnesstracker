import { useState, type FormEvent, type ReactNode } from 'react'
import { useAktion } from '../aktion'
import {
  formatDatum,
  heute,
  useDaten,
  type Koerperwerte,
  type Messung,
  type Vitalwerte,
} from '../daten'
import Knoepfe from '../Knoepfe'
import Zahlenfeld from '../Zahlenfeld'

function leseZahl(daten: FormData, name: string) {
  const wert = daten.get(name)
  return wert ? Number(wert) : null
}

function anzeige(wert: number | null, einheit: string) {
  return wert === null ? '–' : `${wert.toLocaleString('de-CH')} ${einheit}`
}

type MessungenProps<T> = {
  titel: string
  hinweis?: string
  sammlung: 'koerperwerte' | 'vitalwerte'
  messungen: Messung<T>[]
  felder: (werte: T | null) => ReactNode
  lese: (daten: FormData) => T
  pruefe: (werte: T) => string
  zeige: (werte: T) => [name: string, wert: string][]
}

// Formular und Liste für datierte Messungen
function Messungen<T extends object>(props: MessungenProps<T>) {
  const { titel, hinweis, sammlung, messungen, felder, lese, pruefe, zeige } = props
  const { speichern, loeschen } = useDaten()
  const [bearbeitet, setBearbeitet] = useState<Messung<T> | null>(null)
  // Neuer Schlüssel = leeres Formular
  const [runde, setRunde] = useState(0)
  const { laeuft, fehler, setFehler, ausfuehren } = useAktion()

  function fertig() {
    setBearbeitet(null)
    setRunde(runde + 1)
    setFehler('')
  }

  async function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formular = new FormData(event.currentTarget)
    const werte = lese(formular)

    const problem = Object.values(werte).every((wert) => wert === null)
      ? 'Bitte mindestens einen Wert eintragen.'
      : pruefe(werte)
    if (problem) {
      setFehler(problem)
      return
    }

    const daten = {
      ...werte,
      datum: String(formular.get('datum')),
      erstelltAm: bearbeitet?.erstelltAm ?? Date.now(),
    }
    if (await ausfuehren(() => speichern(sammlung, daten, bearbeitet?.id))) fertig()
  }

  return (
    <section className="karte">
      <h2>{titel}</h2>
      {hinweis && <p>{hinweis}</p>}
      <form onSubmit={absenden} key={bearbeitet?.id ?? runde}>
        <label className="textfeld">
          <span>Datum</span>
          <input
            type="date"
            name="datum"
            required
            max="9999-12-31"
            defaultValue={bearbeitet?.datum ?? heute()}
          />
        </label>
        {felder(bearbeitet)}
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <div className="knoepfe">
          <button type="submit" disabled={laeuft}>
            {bearbeitet ? 'Änderungen speichern' : 'Speichern'}
          </button>
          {bearbeitet && (
            <button type="button" className="sekundaer" disabled={laeuft} onClick={fertig}>
              Abbrechen
            </button>
          )}
        </div>
      </form>
      {messungen.toReversed().map((m) => (
        <div key={m.id}>
          <dl aria-label={`${titel} vom ${formatDatum(m.datum)}`}>
            <dt>Datum</dt>
            <dd>{formatDatum(m.datum)}</dd>
            {zeige(m).map(([name, wert]) => (
              <div key={name} style={{ display: 'contents' }}>
                <dt>{name}</dt>
                <dd>{wert}</dd>
              </div>
            ))}
          </dl>
          <Knoepfe
            name={`${titel} vom ${formatDatum(m.datum)}`}
            onBearbeiten={() => {
              setBearbeitet(m)
              setFehler('')
            }}
            onLoeschen={async () => {
              await loeschen(sammlung, m.id)
              if (bearbeitet?.id === m.id) fertig()
            }}
          />
        </div>
      ))}
    </section>
  )
}

export default function Koerper() {
  const { koerperwerte, vitalwerte } = useDaten()

  return (
    <>
      <h1>Körper</h1>
      <Messungen<Koerperwerte>
        titel="Körperwerte"
        sammlung="koerperwerte"
        messungen={koerperwerte}
        felder={(w) => (
          <>
            <Zahlenfeld label="Körpergewicht" name="gewicht" einheit="kg" min={1} max={500} step={0.1} defaultValue={w?.gewicht} />
            <Zahlenfeld label="Fettanteil" name="fettanteil" einheit="%" min={0} max={100} step={0.1} defaultValue={w?.fettanteil} />
            <Zahlenfeld label="Muskelanteil" name="muskelanteil" einheit="%" min={0} max={100} step={0.1} defaultValue={w?.muskelanteil} />
          </>
        )}
        lese={(daten) => ({
          gewicht: leseZahl(daten, 'gewicht'),
          fettanteil: leseZahl(daten, 'fettanteil'),
          muskelanteil: leseZahl(daten, 'muskelanteil'),
        })}
        pruefe={(w) =>
          (w.fettanteil ?? 0) + (w.muskelanteil ?? 0) > 100
            ? 'Fett- und Muskelanteil dürfen zusammen höchstens 100 % ergeben.'
            : ''
        }
        zeige={(w) => [
          ['Körpergewicht', anzeige(w.gewicht, 'kg')],
          ['Fettanteil', anzeige(w.fettanteil, '%')],
          ['Muskelanteil', anzeige(w.muskelanteil, '%')],
        ]}
      />
      <Messungen<Vitalwerte>
        titel="Vitalwerte"
        hinweis="Bezogen auf die letzten 4 Wochen"
        sammlung="vitalwerte"
        messungen={vitalwerte}
        felder={(w) => (
          <>
            <Zahlenfeld label="Ruhepuls" name="ruhepuls" einheit="bpm" min={20} max={250} defaultValue={w?.ruhepuls} />
            <fieldset>
              <legend>HRV-Bereich</legend>
              <Zahlenfeld label="von" name="hrvVon" einheit="ms" min={1} max={500} defaultValue={w?.hrvVon} />
              <Zahlenfeld label="bis" name="hrvBis" einheit="ms" min={1} max={500} defaultValue={w?.hrvBis} />
            </fieldset>
          </>
        )}
        lese={(daten) => ({
          ruhepuls: leseZahl(daten, 'ruhepuls'),
          hrvVon: leseZahl(daten, 'hrvVon'),
          hrvBis: leseZahl(daten, 'hrvBis'),
        })}
        pruefe={(w) => {
          if ((w.hrvVon === null) !== (w.hrvBis === null)) {
            return 'Bitte den HRV-Bereich vollständig eintragen (von und bis).'
          }
          if (w.hrvVon !== null && w.hrvBis !== null && w.hrvVon > w.hrvBis) {
            return 'Beim HRV-Bereich darf «von» nicht grösser als «bis» sein.'
          }
          return ''
        }}
        zeige={(w) => [
          ['Ruhepuls', anzeige(w.ruhepuls, 'bpm')],
          ['HRV', w.hrvVon === null ? '–' : `${w.hrvVon} – ${w.hrvBis} ms`],
        ]}
      />
    </>
  )
}
