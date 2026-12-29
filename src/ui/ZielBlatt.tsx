import { useState, type FormEvent } from 'react'
import { formatZiel, parseZahl, useDaten } from '../daten'
import Blatt from './Blatt'
import Icon from './Icon'
import { useMeldung } from './Meldung'
import Zaehler from './Zaehler'

// Wiederholungsbereich und Gewichtsschritt einer Kraftübung einstellen
export default function ZielBlatt({ uebungId, onSchliessen }: { uebungId: string; onSchliessen: () => void }) {
  const { zielFuer, findeUebung, sichere } = useDaten()
  const melde = useMeldung()
  const ziel = zielFuer(uebungId)
  const [von, setVon] = useState(String(ziel.von))
  const [bis, setBis] = useState(String(ziel.bis))
  const [schritt, setSchritt] = useState(String(ziel.schritt))
  const [fehler, setFehler] = useState('')

  function speichern(event: FormEvent) {
    event.preventDefault()
    const neu = { von: parseZahl(von) ?? 0, bis: parseZahl(bis) ?? 0, schritt: parseZahl(schritt) ?? 0 }
    if (!Number.isInteger(neu.von) || !Number.isInteger(neu.bis) || neu.von < 1 || neu.bis > 100 || neu.von > neu.bis) {
      return setFehler('Trag 1 bis 100 Wiederholungen ein, «von» höchstens so hoch wie «bis».')
    }
    if (neu.schritt <= 0 || neu.schritt > 100) return setFehler('Trag einen Gewichtsschritt bis 100 kg ein.')
    sichere('ziele', neu, uebungId)
    melde(`Ziel gespeichert: ${formatZiel(neu)} Wiederholungen`)
    onSchliessen()
  }

  return (
    <Blatt titel="Ziel einstellen" onSchliessen={onSchliessen}>
      <form onSubmit={speichern} noValidate>
        <p className="neben">{findeUebung(uebungId).name}</p>
        <div className="messfelder">
          <div>
            <span className="messfeld-name" aria-hidden="true">Von</span>
            <Zaehler name="Wiederholungen von" einheit="Wdh." ganzzahl schritt={1} min={1} max={100} wert={von} onChange={setVon} />
          </div>
          <div>
            <span className="messfeld-name" aria-hidden="true">Bis</span>
            <Zaehler name="Wiederholungen bis" einheit="Wdh." ganzzahl schritt={1} min={1} max={100} wert={bis} onChange={setBis} />
          </div>
          <div className="messfeld-breit">
            <span className="messfeld-name" aria-hidden="true">Gewichtsschritt</span>
            <Zaehler name="Gewichtsschritt" einheit="kg" schritt={0.5} min={0.5} max={100} wert={schritt} onChange={setSchritt} />
          </div>
        </div>
        <p className="neben">
          Schaffst du in allen Arbeitssätzen das obere Ende, schlägt die App nächstes Mal einen Schritt mehr Gewicht vor.
        </p>
        <div className="blatt-fuss">
          {fehler && (
            <p className="problem" role="alert">
              <Icon name="achtung" groesse={20} />
              {fehler}
            </p>
          )}
          <button type="submit" className="knopf knopf-haupt knopf-breit">
            Speichern
          </button>
        </div>
      </form>
    </Blatt>
  )
}
