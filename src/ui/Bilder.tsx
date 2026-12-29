import { useEffect, useRef, useState } from 'react'
import type { Bild } from '../bilder'
import Blatt from './Blatt'
import Icon from './Icon'

type Props = {
  name: string
  bilder: Bild[]
  // Nur das erste Bild mit der Anzahl, für das Training
  kompakt?: boolean
}

// Vorschaubilder einer Übung, ein Tipp zeigt sie gross
export default function Bilder({ name, bilder, kompakt = false }: Props) {
  const [offen, setOffen] = useState<number | null>(null)
  if (bilder.length === 0) return null
  return (
    <>
      <div className={kompakt ? 'bilder-kompakt' : 'bilder'}>
        {(kompakt ? bilder.slice(0, 1) : bilder).map((bild, i) => (
          <button
            key={bild.id}
            type="button"
            className="bild"
            aria-label={kompakt ? `Bilder zu ${name} ansehen, ${bilder.length} vorhanden` : `Bild ${i + 1} gross ansehen`}
            onClick={() => setOffen(i)}
          >
            <img src={bild.src} alt="" />
            {kompakt && bilder.length > 1 && <span aria-hidden="true">{bilder.length}</span>}
          </button>
        ))}
      </div>
      {offen !== null && <Gross name={name} bilder={bilder} start={offen} onSchliessen={() => setOffen(null)} />}
    </>
  )
}

function Gross({ name, bilder, start, onSchliessen }: Props & { start: number; onSchliessen: () => void }) {
  const ref = useRef<HTMLUListElement>(null)
  const [aktuell, setAktuell] = useState(start)

  const zeige = (i: number, behavior: ScrollBehavior = 'smooth') =>
    ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior })

  useEffect(() => {
    zeige(start, 'instant')
  }, [start])

  return (
    <Blatt titel={name} onSchliessen={onSchliessen}>
      <ul
        ref={ref}
        className="bilder-gross"
        onScroll={(event) => setAktuell(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}
      >
        {bilder.map((bild, i) => (
          <li key={bild.id}>
            <img src={bild.src} alt={`${name}, Bild ${i + 1}`} />
          </li>
        ))}
      </ul>
      {bilder.length > 1 && (
        <div className="bilder-blaettern">
          <button
            type="button"
            className="knopf-icon"
            aria-label="Vorheriges Bild"
            disabled={aktuell <= 0}
            onClick={() => zeige(aktuell - 1)}
          >
            <Icon name="zurueck" />
          </button>
          <p aria-live="polite">
            Bild {aktuell + 1} von {bilder.length}
          </p>
          <button
            type="button"
            className="knopf-icon"
            aria-label="Nächstes Bild"
            disabled={aktuell >= bilder.length - 1}
            onClick={() => zeige(aktuell + 1)}
          >
            <Icon name="weiter" />
          </button>
        </div>
      )}
    </Blatt>
  )
}
