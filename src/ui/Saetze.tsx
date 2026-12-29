import { useState } from 'react'
import { satzErledigt, satzProblem, type SatzEntwurf } from '../modell'
import Icon from './Icon'
import { useMeldung } from './Meldung'
import Zaehler from './Zaehler'

type Props = {
  saetze: SatzEntwurf[]
  onChange: (saetze: SatzEntwurf[]) => void
  // Mit Haken beim Trainieren, ohne in Vorlagen und beim Nachbearbeiten
  abhaken?: boolean
  // Jeder Satz steht für sich, neue Werte gelten nicht für die folgenden
  einzeln?: boolean
  // Für − und + beim Gewicht
  gewichtsschritt?: number
}

export default function Saetze({ saetze, onChange, abhaken, einzeln, gewichtsschritt = 2.5 }: Props) {
  const melde = useMeldung()
  // Fehler erst zeigen, wenn jemand abhaken wollte
  const [gezeigt, setGezeigt] = useState<number | null>(null)

  function aendern(index: number, aenderung: Partial<SatzEntwurf>) {
    onChange(saetze.map((s, i) => (i === index ? { ...s, ...aenderung } : s)))
  }

  // Ein neuer Wert gilt auch für folgende offene Sätze, die bisher gleich waren
  function uebernehmen(index: number, feld: 'wiederholungen' | 'gewicht', alt: string, neu: string) {
    onChange(
      saetze.map((s, i) =>
        i === index || (!einzeln && i > index && !s.fertig && s[feld] === alt) ? { ...s, [feld]: neu } : s,
      ),
    )
  }

  function haken(index: number) {
    if (satzProblem(saetze[index])) {
      setGezeigt(index)
      return
    }
    setGezeigt(null)
    aendern(index, { fertig: !saetze[index].fertig })
  }

  return (
    <div className="saetze-liste">
      <ol>
        {saetze.map((satz, index) => {
          const titel = `Satz ${index + 1}`
          const problem = satzProblem(satz)
          const zeigen = problem !== '' && (gezeigt === index || (!abhaken && satz.gewicht !== ''))
          return (
            <li key={index} className={satzErledigt(satz) ? 'satz-zeile satz-fertig' : 'satz-zeile'}>
              <span className="satz-nummer zahl" aria-hidden="true">{index + 1}</span>
              <Zaehler
                name={`${titel}: Wiederholungen`}
                einheit="Wdh."
                ganzzahl
                schritt={1}
                min={1}
                max={999}
                wert={satz.wiederholungen}
                fehlerhaft={zeigen}
                onChange={(wiederholungen) => aendern(index, { wiederholungen })}
                onFertig={(alt, neu) => uebernehmen(index, 'wiederholungen', alt, neu)}
              />
              <Zaehler
                name={`${titel}: Gewicht in kg`}
                einheit="kg"
                schritt={gewichtsschritt}
                max={1000}
                wert={satz.gewicht}
                fehlerhaft={zeigen}
                onChange={(gewicht) => aendern(index, { gewicht })}
                onFertig={(alt, neu) => uebernehmen(index, 'gewicht', alt, neu)}
              />
              {abhaken && (
                <button
                  type="button"
                  className="satz-haken"
                  aria-pressed={satzErledigt(satz)}
                  aria-label={`${titel} erledigt`}
                  onClick={() => haken(index)}
                >
                  <Icon name="haken" groesse={32} />
                </button>
              )}
              {zeigen && (
                <p className="problem" role="alert">
                  <Icon name="achtung" groesse={20} />
                  {problem}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      <div className="saetze-aktionen">
        <button
          type="button"
          className="knopf"
          onClick={() => {
            const letzter = saetze.at(-1) ?? { wiederholungen: '10', gewicht: '' }
            onChange([...saetze, { wiederholungen: letzter.wiederholungen, gewicht: letzter.gewicht }])
          }}
        >
          <Icon name="plus" groesse={20} />
          Satz
        </button>
        <button
          type="button"
          className="knopf knopf-leise"
          disabled={saetze.length <= 1}
          onClick={() => {
            onChange(saetze.slice(0, -1))
            melde(`Satz ${saetze.length} entfernt`, () => onChange(saetze))
          }}
        >
          <Icon name="minus" groesse={20} />
          Letzten Satz
        </button>
      </div>
    </div>
  )
}
