import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { heute, parseZahl, satzProblem, useDaten, zuEintrag, zuEntwurf, type Training } from '../../daten'
import Eintraege from '../../ui/Eintraege'
import Icon from '../../ui/Icon'
import { useMeldung } from '../../ui/Meldung'
import { Unterkopf } from '../../ui/Seite'
import { useUngespeichert } from '../../ui/Ungespeichert'
import NichtGefunden from '../NichtGefunden'

export default function TrainingBearbeiten() {
  const { id } = useParams()
  const { trainings } = useDaten()
  const training = trainings.find((t) => t.id === id)
  return training ? <Formular key={id} training={training} /> : <NichtGefunden />
}

function Formular({ training }: { training: Training }) {
  const { findeUebung, sichere } = useDaten()
  const melde = useMeldung()
  const navigate = useNavigate()
  const [datum, setDatum] = useState(training.datum)
  const [dauer, setDauer] = useState(training.dauerMin === undefined ? '' : String(training.dauerMin))
  const [eintraege, setEintraege] = useState(() => training.eintraege.map(zuEntwurf))
  const [geaendert, setGeaendert] = useState(false)
  const [fehler, setFehler] = useState('')
  const { nachfrage, freigeben } = useUngespeichert(geaendert)
  const ziel = `/verlauf/${training.id}`

  function pruefe() {
    if (eintraege.length === 0) return 'Füge mindestens eine Übung hinzu.'
    for (const e of eintraege) {
      const problem = e.saetze.map(satzProblem).find(Boolean)
      if (problem) return `${findeUebung(e.uebungId).name}: ${problem}`
    }
    const minuten = parseZahl(dauer)
    if (dauer.trim() && (minuten === null || minuten > 1440)) return 'Dauer: Trag höchstens 1440 Minuten ein.'
    return ''
  }

  function speichern(event: FormEvent) {
    event.preventDefault()
    const problem = pruefe()
    setFehler(problem)
    if (problem) return
    const { id, ...rest } = training
    sichere(
      'trainings',
      { ...rest, datum, dauerMin: parseZahl(dauer) ?? undefined, eintraege: eintraege.map(zuEintrag) },
      id,
    )
    freigeben()
    melde('Training gespeichert')
    navigate(ziel, { replace: true })
  }

  return (
    <form
      onSubmit={speichern}
      onChange={() => setGeaendert(true)}
      noValidate
    >
      <Unterkopf titel="Training bearbeiten" zurueck={ziel} />
      <div className="feld-paar">
        <label className="feld">
          <span>Datum</span>
          <input
            className="eingabe"
            type="date"
            max={heute()}
            value={datum}
            onChange={(event) => setDatum(event.target.value || training.datum)}
          />
        </label>
        <label className="feld">
          <span>Dauer (min)</span>
          <input
            className="eingabe"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={dauer}
            onChange={(event) => setDauer(event.target.value)}
          />
        </label>
      </div>
      <Eintraege
        datum={datum}
        eintraege={eintraege}
        onChange={(neu) => {
          setEintraege(neu)
          setGeaendert(true)
        }}
      />
      <div className="fuss-klebt">
        {fehler && (
          <p className="problem" role="alert">
            <Icon name="achtung" groesse={20} />
            {fehler}
          </p>
        )}
        <button type="submit" className="knopf knopf-haupt knopf-breit">
          Speichern
        </button>
      </div>
      {nachfrage}
    </form>
  )
}
