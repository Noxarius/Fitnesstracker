import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { eintraegeAusVorlage, heute, useDaten } from '../../daten'
import TrainingFormular from '../../TrainingFormular'

export default function Trainieren() {
  const { vorlagen, trainings, laufend, setLaufend } = useDaten()
  const [datum, setDatum] = useState(heute)
  const [vorlageId, setVorlageId] = useState('')
  const [gespeichert, setGespeichert] = useState(false)

  function starten(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const vorlage = vorlagen.find((v) => v.id === vorlageId)
    setLaufend({
      datum,
      vorlage: vorlage && { id: vorlage.id, name: vorlage.name },
      eintraege: vorlage ? eintraegeAusVorlage(vorlage, trainings, datum) : [],
    })
    setGespeichert(false)
  }

  if (laufend) {
    return (
      <TrainingFormular
        training={laufend}
        onChange={setLaufend}
        onGespeichert={() => {
          setLaufend(null)
          setGespeichert(true)
        }}
        onAbbrechen={() => setLaufend(null)}
      />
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
            max="9999-12-31"
            value={datum}
            onChange={(event) => setDatum(event.target.value)}
          />
        </label>
        <label className="textfeld">
          <span>Vorlage</span>
          <select value={vorlageId} onChange={(event) => setVorlageId(event.target.value)}>
            <option value="">Ohne Vorlage</option>
            {vorlagen.map((v) => (
              <option key={v.id} value={v.id}>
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
