import { useState } from 'react'
import { Link } from 'react-router'
import { formatGewicht, hoechstesGewicht, mehrzahl, uebungsWerte, useDaten, type Messgroesse } from '../../daten'
import Icon from '../../ui/Icon'
import Kurve from '../../ui/Kurve'
import Muskeln from './Muskeln'

const groessen: Record<Messgroesse, { titel: string; einheit: string }> = {
  gewicht: { titel: 'Höchstes Gewicht pro Training', einheit: 'kg' },
  volumen: { titel: 'Volumen pro Training', einheit: 'kg' },
  dauer: { titel: 'Dauer pro Training', einheit: 'min' },
  distanz: { titel: 'Distanz pro Training', einheit: 'km' },
}

// Muskelkarte und eine Kurve pro trainierter Übung
export default function Statistiken() {
  const { trainings, findeUebung } = useDaten()
  const [umfang, setUmfang] = useState(false)

  const eintraege = trainings.flatMap((t) => t.eintraege)
  const uebungen = [...new Set(eintraege.map((e) => e.uebungId))]
    .map(findeUebung)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'))

  return (
    <>
      <Muskeln />
      <h2 className="abschnitt">Übungen</h2>
      <div className="chips abstand" role="group" aria-label="Was die Kurven zeigen">
        <button type="button" className="chip" aria-pressed={!umfang} onClick={() => setUmfang(false)}>
          Gewicht, Dauer
        </button>
        <button type="button" className="chip" aria-pressed={umfang} onClick={() => setUmfang(true)}>
          Volumen, Distanz
        </button>
      </div>
      {umfang && <p className="neben">Volumen: Wiederholungen × Gewicht, alle Sätze zusammengezählt.</p>}

      <div className="statistiken">
        {uebungen.map((u) => {
          const ausdauer = u.kategorie === 'Ausdauer'
          const groesse: Messgroesse = ausdauer ? (umfang ? 'distanz' : 'dauer') : umfang ? 'volumen' : 'gewicht'
          const { titel, einheit } = groessen[groesse]
          const punkte = uebungsWerte(trainings, u.id, groesse)
          const passend = eintraege.filter((e) => e.uebungId === u.id)
          const bestwert = hoechstesGewicht(passend)
          return (
            <section key={u.id}>
              <Link to={`/uebungen/${u.id}`} className="zeile">
                <span className="zeile-text">
                  <h2>{u.name}</h2>
                  <small>
                    {mehrzahl(passend.length, 'Training', 'Trainings')}
                    {bestwert > 0 && `, Bestwert ${formatGewicht(bestwert)}`}
                  </small>
                </span>
                <Icon name="weiter" />
              </Link>
              {punkte.length > 0 ? (
                <Kurve key={groesse} punkte={punkte} einheit={einheit} titel={`${u.name}, ${titel}`} bestwert={!ausdauer} />
              ) : (
                <p className="neben">{ausdauer ? `Keine ${umfang ? 'Distanz' : 'Dauer'} erfasst.` : 'Ohne Gewicht erfasst.'}</p>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
