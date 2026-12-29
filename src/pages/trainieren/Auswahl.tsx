import { useState } from 'react'
import { Link } from 'react-router'
import { formatDatum, heute, mehrzahl, useDaten, type Vorlage } from '../../daten'
import Icon from '../../ui/Icon'
import { Kopf } from '../../ui/Seite'

export default function Auswahl() {
  const { vorlagen, trainings, findeUebung, starteTraining } = useDaten()
  const [datum, setDatum] = useState(heute)

  const zuletzt = (v: Vorlage) => trainings.findLast((t) => t.vorlage?.id === v.id)?.datum ?? ''
  const sortiert = vorlagen.toSorted((a, b) => zuletzt(b).localeCompare(zuletzt(a)))

  return (
    <>
      <Kopf titel="Trainieren" foto="griff" />
      <label className="datum-wahl">
        <Icon name="kalender" groesse={20} />
        <span>{datum === heute() ? 'Heute' : 'Nachtragen'}</span>
        <input
          type="date"
          aria-label="Datum des Trainings"
          max={heute()}
          value={datum}
          onChange={(event) => setDatum(event.target.value || heute())}
        />
      </label>

      <ul className="vorlagen">
        {sortiert.map((v) => (
          <li key={v.id} className="vorlage">
            <button type="button" className="vorlage-start" onClick={() => starteTraining(v, datum)}>
              <h2>{v.name}</h2>
              <span className="vorlage-uebungen">{v.eintraege.map((e) => findeUebung(e.uebungId).name).join(', ')}</span>
              <span className="neben">
                {mehrzahl(v.eintraege.length, 'Übung', 'Übungen')}
                {zuletzt(v) && `, zuletzt ${formatDatum(zuletzt(v))}`}
              </span>
            </button>
            <Link to={`/trainieren/vorlagen/${v.id}`} className="knopf-icon" aria-label={`Vorlage ${v.name} bearbeiten`}>
              <Icon name="stift" />
            </Link>
          </li>
        ))}
        <li className="vorlage">
          <button type="button" className="vorlage-start" onClick={() => starteTraining(undefined, datum)}>
            <h2>Freies Training</h2>
            <span className="neben">Ohne Vorlage, Übungen nach und nach wählen</span>
          </button>
        </li>
      </ul>
      <Link to="/trainieren/vorlagen/neu" className="knopf knopf-breit">
        <Icon name="plus" groesse={20} />
        Neue Vorlage
      </Link>
    </>
  )
}
