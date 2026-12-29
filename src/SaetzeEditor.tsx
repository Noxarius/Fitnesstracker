import type { SatzEntwurf } from './daten'

type Props = {
  saetze: SatzEntwurf[]
  onChange: (saetze: SatzEntwurf[]) => void
}

export default function SaetzeEditor({ saetze, onChange }: Props) {
  function aendern(index: number, aenderung: Partial<SatzEntwurf>) {
    onChange(saetze.map((s, i) => (i === index ? { ...s, ...aenderung } : s)))
  }

  return (
    <div className="saetze">
      {saetze.map((satz, index) => {
        const titel = `Satz ${index + 1}`
        return (
          <div className="satz" key={index}>
            <span>{titel}</span>
            <input
              type="number"
              aria-label={`${titel}: Wiederholungen`}
              min={1}
              max={999}
              required
              value={satz.wiederholungen}
              onChange={(event) => aendern(index, { wiederholungen: event.target.value })}
            />
            <span>Wdh. à</span>
            <input
              type="number"
              aria-label={`${titel}: Gewicht in kg`}
              min={0}
              max={1000}
              step={0.25}
              required
              value={satz.gewicht}
              onChange={(event) => aendern(index, { gewicht: event.target.value })}
            />
            <span>kg</span>
            <button
              type="button"
              className="sekundaer"
              aria-label={`${titel} entfernen`}
              disabled={saetze.length === 1}
              onClick={() => onChange(saetze.filter((_, i) => i !== index))}
            >
              ×
            </button>
          </div>
        )
      })}
      {/* Neuer Satz übernimmt die Werte des letzten */}
      <button
        type="button"
        className="sekundaer"
        onClick={() => onChange([...saetze, { ...(saetze.at(-1) ?? { wiederholungen: '', gewicht: '' }) }])}
      >
        Satz hinzufügen
      </button>
    </div>
  )
}
