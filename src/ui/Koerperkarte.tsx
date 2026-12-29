import { hinten, vorne } from '../koerperformen'
import type { Muskelgruppe } from '../muskelgruppen'

// 1 schwach bis 3 stark eingefärbt
export type Stufe = 1 | 2 | 3

type Props = {
  stufen: Partial<Record<Muskelgruppe, Stufe>>
  // Was die Karte zeigt, für Vorleseprogramme
  titel: string
}

export default function Koerperkarte({ stufen, titel }: Props) {
  return (
    <div className="koerperkarte" role="img" aria-label={titel}>
      {[
        { name: 'Vorne', formen: vorne },
        { name: 'Hinten', formen: hinten },
      ].map(({ name, formen }) => (
        <figure key={name} aria-hidden="true">
          <svg viewBox="-1 -1 102 222">
            {formen.map(({ muskel, flaechen }) =>
              flaechen.map((punkte) => (
                <polygon key={punkte} points={punkte} className={muskel && stufen[muskel] && `stufe-${stufen[muskel]}`} />
              )),
            )}
          </svg>
          <figcaption>{name}</figcaption>
        </figure>
      ))}
    </div>
  )
}
