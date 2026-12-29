import { Link } from 'react-router'
import { anzahlSaetze, formatDauer, formatDatum, formatWochentag, mehrzahl, type Training } from '../daten'
import Icon from './Icon'

export function trainingInfo(training: Training) {
  const saetze = anzahlSaetze(training.eintraege)
  return [
    mehrzahl(training.eintraege.length, 'Übung', 'Übungen'),
    saetze > 0 && mehrzahl(saetze, 'Satz', 'Sätze'),
    training.dauerMin !== undefined && formatDauer(training.dauerMin),
  ]
    .filter(Boolean)
    .join(', ')
}

export default function TrainingZeile({ training }: { training: Training }) {
  return (
    <Link to={`/verlauf/${training.id}`} className="zeile">
      <span className="training-tag" aria-hidden="true">
        <span className="zahl">{Number(training.datum.slice(-2))}</span>
        {formatWochentag(training.datum)}
      </span>
      <span className="zeile-text">
        <strong>{training.vorlage?.name ?? 'Freies Training'}</strong>
        <small>{formatDatum(training.datum)}</small>
        <small>{trainingInfo(training)}</small>
      </span>
      <Icon name="weiter" />
    </Link>
  )
}
