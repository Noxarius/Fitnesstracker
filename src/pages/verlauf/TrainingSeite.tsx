import { Link, useNavigate, useParams } from 'react-router'
import {
  anzahlSaetze,
  formatDatum,
  formatDauer,
  formatEintrag,
  formatWochentag,
  neueBestwerte,
  useDaten,
} from '../../daten'
import Icon from '../../ui/Icon'
import { useMeldung } from '../../ui/Meldung'
import { Unterkopf } from '../../ui/Seite'
import NichtGefunden from '../NichtGefunden'

export default function TrainingSeite() {
  const { id } = useParams()
  const { trainings, findeUebung, entferne, sichere } = useDaten()
  const melde = useMeldung()
  const navigate = useNavigate()
  const training = trainings.find((t) => t.id === id)
  if (!training) return <NichtGefunden />

  const bestwerte = neueBestwerte(training, trainings)

  function loeschen() {
    const { id: trainingId, ...inhalt } = training!
    entferne('trainings', trainingId)
    melde(`Training vom ${formatDatum(inhalt.datum)} gelöscht`, () => sichere('trainings', inhalt, trainingId))
    navigate('/verlauf')
  }

  return (
    <>
      <Unterkopf titel={training.vorlage?.name ?? 'Freies Training'} zurueck="/verlauf" />
      <p className="neben">
        {formatWochentag(training.datum, 'long')}, {formatDatum(training.datum)}
      </p>
      <dl className="kennzahlen abschnitt">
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
          <dd className="zahl">{anzahlSaetze(training.eintraege)}</dd>
        </div>
      </dl>
      <ul className="liste abschnitt">
        {training.eintraege.map((e) => (
          <li key={e.uebungId}>
            <Link to={`/uebungen/${e.uebungId}`} className="zeile">
              <span className="zeile-text">
                <strong>{findeUebung(e.uebungId).name}</strong>
                <small>{formatEintrag(e) || 'Erledigt'}</small>
                {e.notiz && <small className="mehrzeilig">«{e.notiz}»</small>}
              </span>
              {bestwerte.some((b) => b.uebungId === e.uebungId) && <span className="marke">Bestwert</span>}
              <Icon name="weiter" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="aktionen">
        <Link to={`/verlauf/${training.id}/bearbeiten`} className="knopf">
          <Icon name="stift" groesse={20} />
          Bearbeiten
        </Link>
        <button type="button" className="knopf knopf-leise" onClick={loeschen}>
          <Icon name="papierkorb" groesse={20} />
          Löschen
        </button>
      </div>
    </>
  )
}
