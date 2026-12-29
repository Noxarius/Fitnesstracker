import { useState } from 'react'
import { formatGewicht, formatZiel, mitSteigerung, steigerung, useDaten, type Satz, type SatzEntwurf } from '../daten'
import Icon from './Icon'
import ZielBlatt from './ZielBlatt'

type Props = {
  uebungId: string
  // Sätze vom letzten Mal
  letzte: Satz[]
  saetze: SatzEntwurf[]
  onUebernehmen: (saetze: SatzEntwurf[]) => void
}

// Was heute dran ist, mit einem Tipp in die offenen Sätze übernommen
export default function Vorschlag({ uebungId, letzte, saetze, onUebernehmen }: Props) {
  const { zielFuer } = useDaten()
  const [einstellen, setEinstellen] = useState(false)
  const ziel = zielFuer(uebungId)
  const heute = steigerung(letzte, ziel)
  const neu = heute && mitSteigerung(saetze, heute)
  const aendertEtwas = neu?.some((s, i) => s.gewicht !== saetze[i].gewicht || s.wiederholungen !== saetze[i].wiederholungen)

  return (
    <div className="vorschlag">
      <p>
        {heute ? (
          <>
            <strong>Heute: {formatGewicht(heute.gewicht)}</strong>
            <small>Ziel {formatZiel(heute)} Wdh.</small>
          </>
        ) : (
          <strong>Ziel {formatZiel(ziel)} Wdh.</strong>
        )}
      </p>
      {neu && aendertEtwas && (
        <button type="button" className="knopf" onClick={() => onUebernehmen(neu)}>
          Übernehmen
        </button>
      )}
      <button type="button" className="knopf-icon" aria-label="Ziel einstellen" onClick={() => setEinstellen(true)}>
        <Icon name="stift" groesse={20} />
      </button>
      {einstellen && <ZielBlatt uebungId={uebungId} onSchliessen={() => setEinstellen(false)} />}
    </div>
  )
}
