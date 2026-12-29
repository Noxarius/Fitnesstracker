import { Link, useParams } from 'react-router'
import { anzahlSaetze, formatDauer, formatGewicht, neueBestwerte, useDaten } from '../../daten'
import Foto from '../../ui/Foto'
import { Laden } from '../../ui/Seite'

export default function Abschluss() {
  const { id } = useParams()
  const { trainings, findeUebung } = useDaten()
  const training = trainings.find((t) => t.id === id)
  if (!training) return <Laden />

  const bestwerte = neueBestwerte(training, trainings)
  const saetze = anzahlSaetze(training.eintraege)

  return (
    <div className="abschluss">
      <div className="kopf-foto">
        <Foto name="kreide" />
        <div className="kopf-text">
          <h1>Stark. Training gespeichert.</h1>
          <p>{training.vorlage?.name ?? 'Freies Training'}</p>
        </div>
      </div>
      <dl className="kennzahlen">
        <div>
          <dt>Dauer</dt>
          <dd className="zahl">{training.dauerMin === undefined ? '–' : formatDauer(training.dauerMin)}</dd>
        </div>
        <div>
          <dt>Übungen</dt>
          <dd className="zahl">{training.eintraege.length}</dd>
        </div>
        <div>
          <dt>Sätze</dt>
          <dd className="zahl">{saetze}</dd>
        </div>
      </dl>
      {bestwerte.length > 0 && (
        <section>
          <h2>{bestwerte.length === 1 ? 'Neuer Bestwert' : 'Neue Bestwerte'}</h2>
          <ul className="liste">
            {bestwerte.map((b) => (
              <li key={b.uebungId} className="zeile">
                <span className="zeile-text">
                  <strong>{findeUebung(b.uebungId).name}</strong>
                  <small>Vorher {formatGewicht(b.vorher)}</small>
                </span>
                <span className="zahl zeile-zahl">{formatGewicht(b.gewicht)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="aktionen">
        <Link to="/" className="knopf knopf-haupt">Fertig</Link>
        <Link to={`/verlauf/${training.id}`} className="knopf">Training ansehen</Link>
      </div>
    </div>
  )
}
