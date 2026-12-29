import { useId, useRef } from 'react'
import { schrittweise } from '../modell'
import Icon from './Icon'

type Props = {
  // Für Vorleseprogramme, z. B. «Satz 1: Wiederholungen»
  name: string
  einheit: string
  wert: string
  onChange: (wert: string) => void
  // Nach −/+ oder Verlassen des Felds, wenn sich der Wert geändert hat
  onFertig?: (alt: string, neu: string) => void
  schritt: number
  min?: number
  max: number
  // Ausgangspunkt für −/+, solange das Feld leer ist
  basis?: number
  platzhalter?: string
  ganzzahl?: boolean
  fehlerhaft?: boolean
  // In einem Bottom Sheet zuerst ausgewählt
  fokus?: boolean
}

// Grosse Zahl zum Antippen, darunter − und +
export default function Zaehler(props: Props) {
  const { name, einheit, wert, onChange, onFertig, schritt, min = 0, max, basis, platzhalter, ganzzahl, fehlerhaft, fokus } = props
  const id = useId()
  const beimFokus = useRef(wert)
  // Das Feld ist so breit wie sein Inhalt, damit die Einheit direkt daneben steht
  const sichtbar = wert || platzhalter || '–'
  const breite = [...sichtbar].reduce((summe, z) => summe + (z === '.' || z === ',' ? 0.6 : 1), 0.2)

  function aendern(richtung: 1 | -1) {
    // Der erste Tipp in ein leeres Feld übernimmt den Ausgangswert
    const neu = wert === '' && basis !== undefined ? String(basis) : schrittweise(wert, richtung * schritt, min, max)
    onChange(neu)
    onFertig?.(wert, neu)
  }

  return (
    <div className="zaehler">
      <label htmlFor={id} className="zaehler-feld">
        <input
          id={id}
          aria-label={name}
          className="zahl"
          style={{ width: `${Math.max(breite, 2.2)}ch` }}
          type="text"
          inputMode={ganzzahl ? 'numeric' : 'decimal'}
          enterKeyHint="done"
          autoComplete="off"
          maxLength={6}
          data-fokus={fokus || undefined}
          value={wert}
          placeholder={platzhalter ?? '–'}
          aria-invalid={fehlerhaft || undefined}
          onFocus={(event) => {
            beimFokus.current = wert
            event.target.select()
          }}
          onBlur={() => {
            if (beimFokus.current !== wert) onFertig?.(beimFokus.current, wert)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          onChange={(event) => onChange(event.target.value.replace(/[^\d.,]/g, ''))}
        />
        <span className="zaehler-einheit" aria-hidden="true">{einheit}</span>
      </label>
      <div className="zaehler-knoepfe">
        <button type="button" aria-label={`${name} verringern`} onClick={() => aendern(-1)}>
          <Icon name="minus" />
        </button>
        <button type="button" aria-label={`${name} erhöhen`} onClick={() => aendern(1)}>
          <Icon name="plus" />
        </button>
      </div>
    </div>
  )
}
