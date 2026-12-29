import { useState } from 'react'
import { muskelSaetze, useDaten, vorTagen } from '../../daten'
import { muskelgruppen } from '../../muskelgruppen'
import Koerperkarte, { type Stufe } from '../../ui/Koerperkarte'

const zeitraeume = [7, 30, 90]

// Welche Muskeln wie viele Sätze bekommen haben
export default function Muskeln() {
  const { trainings, findeUebung } = useDaten()
  const [tage, setTage] = useState(30)

  const saetze = muskelSaetze(trainings.filter((t) => t.datum > vorTagen(tage)), findeUebung)
  const meiste = Math.max(...saetze.values(), 0)
  const stufen = Object.fromEntries(
    [...saetze].map(([muskel, anzahl]) => [muskel, Math.ceil((anzahl / meiste) * 3) as Stufe]),
  )
  const liste = muskelgruppen
    .map((muskel) => ({ muskel, anzahl: saetze.get(muskel) ?? 0 }))
    .sort((a, b) => b.anzahl - a.anzahl)

  return (
    <section>
      <h2>Trainierte Muskeln</h2>
      <div className="chips abstand" role="group" aria-label="Zeitraum">
        {zeitraeume.map((wert) => (
          <button key={wert} type="button" className="chip" aria-pressed={tage === wert} onClick={() => setTage(wert)}>
            {wert} Tage
          </button>
        ))}
      </div>
      <div className="muskeln">
        <Koerperkarte stufen={stufen} titel={`Trainierte Muskeln der letzten ${tage} Tage, Werte in der Liste danach`} />
        {meiste > 0 ? (
          <div>
            <ul>
              {liste.map(({ muskel, anzahl }) => (
                <li key={muskel}>
                  <span>{muskel}</span>
                  <span className="muskel-balken" aria-hidden="true">
                    <i className={`stufe-${stufen[muskel]}`} style={{ width: `${(anzahl / meiste) * 100}%` }} />
                  </span>
                  <span className="muskel-wert">
                    {anzahl.toLocaleString('de-CH')}
                    <span className="nur-vorlesen"> Sätze</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="neben">Anzahl Sätze. Als Hilfsmuskel zählt ein Satz halb.</p>
          </div>
        ) : (
          <p className="neben">In diesem Zeitraum hast du keine Kraftübungen erfasst.</p>
        )}
      </div>
    </section>
  )
}
