import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { alsDate, formatDatum } from '../modell'

export type Kurvenpunkt = { datum: string; wert: number; bis?: number }

type Props = {
  punkte: Kurvenpunkt[]
  einheit: string
  // Was die Kurve zeigt, für Vorleseprogramme
  titel: string
  bestwert?: boolean
}

const hoehe = 190

// Runde Abstände für zwei bis vier Hilfslinien
function skala(min: number, max: number) {
  // Gleichbleibende Werte in die Mitte statt an den Rand
  if (min === max) {
    const luft = Math.max(1, max * 0.1) / 2
    min = Math.max(0, min - luft)
    max += luft
  }
  const roh = (max - min) / 2
  const basis = 10 ** Math.floor(Math.log10(roh))
  const schritt = [1, 2, 2.5, 5, 10].map((f) => f * basis).find((s) => s >= roh)!
  const von = Math.max(0, Math.floor(min / schritt) * schritt)
  let bis = Math.ceil(max / schritt) * schritt
  if (bis <= von) bis = von + schritt
  const linien: number[] = []
  for (let w = von; w <= bis + schritt / 100; w += schritt) linien.push(Math.round(w * 1000) / 1000)
  return { von, bis, linien }
}

const zahl = (wert: number) => wert.toLocaleString('de-CH')

export default function Kurve({ punkte, einheit, titel, bestwert }: Props) {
  const rahmen = useRef<HTMLDivElement>(null)
  const [breite, setBreite] = useState(0)
  const [gewaehlt, setGewaehlt] = useState<number | null>(null)

  useEffect(() => {
    const beobachter = new ResizeObserver(([eintrag]) => setBreite(eintrag.contentRect.width))
    beobachter.observe(rahmen.current!)
    return () => beobachter.disconnect()
  }, [])

  const { von, bis, linien } = skala(
    Math.min(...punkte.map((p) => p.wert)),
    Math.max(...punkte.map((p) => p.bis ?? p.wert)),
  )
  // Links Platz für die längste Beschriftung, z. B. 12’500
  const rand = { oben: 16, rechts: 14, unten: 26, links: Math.max(40, ...linien.map((w) => zahl(w).length * 7.5 + 10)) }
  const zeiten = punkte.map((p) => alsDate(p.datum).getTime())
  const dauer = zeiten[zeiten.length - 1] - zeiten[0]
  const innen = breite - rand.links - rand.rechts
  const x = (i: number) => rand.links + (dauer ? ((zeiten[i] - zeiten[0]) / dauer) * innen : innen / 2)
  const y = (wert: number) => rand.oben + (1 - (wert - von) / (bis - von)) * (hoehe - rand.oben - rand.unten)

  const bereich = punkte.some((p) => p.bis !== undefined)
  const hoechster = Math.max(...punkte.map((p) => p.wert))
  // Der Bestwert zählt ab dem Tag, an dem er zum ersten Mal erreicht wurde
  const bestIndex = bestwert ? punkte.findIndex((p) => p.wert === hoechster) : -1
  const index = Math.min(gewaehlt ?? punkte.length - 1, punkte.length - 1)
  const aktuell = punkte[index]
  const text = (p: Kurvenpunkt) => (p.bis === undefined ? zahl(p.wert) : `${zahl(p.wert)}–${zahl(p.bis)}`)

  function waehle(event: PointerEvent<SVGSVGElement>) {
    const stelle = event.clientX - event.currentTarget.getBoundingClientRect().left
    let naechster = 0
    punkte.forEach((_, i) => {
      if (Math.abs(x(i) - stelle) <= Math.abs(x(naechster) - stelle)) naechster = i
    })
    setGewaehlt(naechster)
  }

  return (
    <figure className="kurve">
      <figcaption>
        <span className="zahl">
          {text(aktuell)} {einheit}
        </span>
        <span className="neben">
          {formatDatum(aktuell.datum)}
          {index === bestIndex && ', Bestwert'}
        </span>
      </figcaption>
      <div ref={rahmen} style={{ height: hoehe }}>
        {breite > 0 && (
          <svg
            width={breite}
            height={hoehe}
            role="img"
            aria-label={`${titel}: ${punkte.length} Werte, zuletzt ${text(punkte[punkte.length - 1])} ${einheit}`}
            onPointerDown={waehle}
            onPointerMove={waehle}
            onPointerLeave={(event) => {
              // Nach dem Antippen bleibt der Wert stehen
              if (event.pointerType === 'mouse') setGewaehlt(null)
            }}
          >
            {linien.map((w) => (
              <g key={w}>
                <line className="kurve-gitter" x1={rand.links} x2={breite - rand.rechts} y1={y(w)} y2={y(w)} />
                <text x={rand.links - 8} y={y(w) + 4} textAnchor="end">
                  {zahl(w)}
                </text>
              </g>
            ))}
            <text x={dauer ? rand.links : x(0)} y={hoehe - 6} textAnchor={dauer ? 'start' : 'middle'}>
              {formatDatum(punkte[0].datum)}
            </text>
            {dauer > 0 && (
              <text x={breite - rand.rechts} y={hoehe - 6} textAnchor="end">
                {formatDatum(punkte[punkte.length - 1].datum)}
              </text>
            )}
            <line className="kurve-lot" x1={x(index)} x2={x(index)} y1={rand.oben} y2={hoehe - rand.unten} />
            {bereich ? (
              punkte.map((p, i) => (
                <line key={i} className="kurve-bereich" x1={x(i)} x2={x(i)} y1={y(p.wert)} y2={y(p.bis ?? p.wert)} />
              ))
            ) : (
              <>
                <polyline className="kurve-linie" points={punkte.map((p, i) => `${x(i)},${y(p.wert)}`).join(' ')} />
                {bestIndex >= 0 && bestIndex !== index && (
                  <circle className="kurve-best" cx={x(bestIndex)} cy={y(hoechster)} r="5" />
                )}
                <circle className="kurve-punkt" cx={x(index)} cy={y(aktuell.wert)} r="6" />
              </>
            )}
          </svg>
        )}
      </div>
    </figure>
  )
}
