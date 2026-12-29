import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { eintraegeAusVorlage, formatDatum, useDaten, zuEintrag } from '../../daten'
import EintraegeEditor from '../../EintraegeEditor'

function heute() {
  const jetzt = new Date()
  const zweistellig = (zahl: number) => String(zahl).padStart(2, '0')
  return `${jetzt.getFullYear()}-${zweistellig(jetzt.getMonth() + 1)}-${zweistellig(jetzt.getDate())}`
}

export default function Trainieren() {
  const { vorlagen, trainings, setTrainings, laufend, setLaufend } = useDaten()
  const [datum, setDatum] = useState(heute)
  const [vorlagenName, setVorlagenName] = useState('')
  const [fehler, setFehler] = useState('')
  const [gespeichert, setGespeichert] = useState(false)

  function starten(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const vorlage = vorlagen.find((v) => v.name === vorlagenName)
    setLaufend({
      datum,
      vorlage: vorlage?.name,
      eintraege: vorlage ? eintraegeAusVorlage(vorlage, trainings, datum) : [],
    })
    setGespeichert(false)
    setFehler('')
  }

  function speichern(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!laufend) return
    if (laufend.eintraege.length === 0) {
      setFehler('Bitte mindestens eine Übung hinzufügen.')
      return
    }
    setTrainings([...trainings, { ...laufend, eintraege: laufend.eintraege.map(zuEintrag) }])
    setLaufend(null)
    setGespeichert(true)
    setFehler('')
  }

  if (laufend) {
    return (
      <section className="karte">
        <h2>Training vom {formatDatum(laufend.datum)}</h2>
        <p>{laufend.vorlage ? `Vorlage: ${laufend.vorlage}` : 'Ohne Vorlage'}</p>
        <form onSubmit={speichern}>
          <EintraegeEditor
            training={laufend}
            eintraege={laufend.eintraege}
            onChange={(eintraege) => setLaufend({ ...laufend, eintraege })}
          />
          {fehler && <p className="fehler" role="alert">{fehler}</p>}
          <div className="knoepfe">
            <button type="submit">Training speichern</button>
            <button type="button" className="sekundaer" onClick={() => setLaufend(null)}>
              Verwerfen
            </button>
          </div>
        </form>
      </section>
    )
  }

  return (
    <section className="karte">
      <h2>Training starten</h2>
      {gespeichert && (
        <p role="status">
          Training gespeichert. <Link to="/trainings/verlauf">Zum Verlauf</Link>
        </p>
      )}
      <form onSubmit={starten}>
        <label className="textfeld">
          <span>Datum</span>
          <input
            type="date"
            required
            value={datum}
            onChange={(event) => setDatum(event.target.value)}
          />
        </label>
        <label className="textfeld">
          <span>Vorlage</span>
          <select value={vorlagenName} onChange={(event) => setVorlagenName(event.target.value)}>
            <option value="">Ohne Vorlage</option>
            {vorlagen.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Training starten</button>
      </form>
    </section>
  )
}
