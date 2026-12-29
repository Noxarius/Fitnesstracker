import type { FormEvent } from 'react'
import { useAktion } from './aktion'
import { formatDatum, useDaten, zuEintrag, type TrainingEntwurf } from './daten'
import EintraegeEditor from './EintraegeEditor'

type Props = {
  training: TrainingEntwurf
  onChange: (training: TrainingEntwurf) => void
  onGespeichert: () => void
  onAbbrechen: () => void
}

// Für ein laufendes (ohne id) oder ein bereits gespeichertes Training (mit id)
export default function TrainingFormular({ training, onChange, onGespeichert, onAbbrechen }: Props) {
  const { speichern } = useDaten()
  const { laeuft, fehler, setFehler, ausfuehren } = useAktion()

  async function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (training.eintraege.length === 0) {
      setFehler('Bitte mindestens eine Übung hinzufügen.')
      return
    }
    const { id, erstelltAm, datum, vorlage } = training
    const daten = {
      datum,
      vorlage,
      erstelltAm: erstelltAm ?? Date.now(),
      eintraege: training.eintraege.map(zuEintrag),
    }
    if (await ausfuehren(() => speichern('trainings', daten, id))) onGespeichert()
  }

  return (
    <section className="karte">
      <h2>{training.id ? 'Training bearbeiten' : `Training vom ${formatDatum(training.datum)}`}</h2>
      <p>{training.vorlage ? `Vorlage: ${training.vorlage.name}` : 'Ohne Vorlage'}</p>
      <form onSubmit={absenden}>
        {training.id && (
          <label className="textfeld">
            <span>Datum</span>
            <input
              type="date"
              required
              max="9999-12-31"
              value={training.datum}
              onChange={(event) => onChange({ ...training, datum: event.target.value })}
            />
          </label>
        )}
        <EintraegeEditor
          training={training}
          eintraege={training.eintraege}
          onChange={(eintraege) => onChange({ ...training, eintraege })}
        />
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <div className="knoepfe">
          <button type="submit" disabled={laeuft}>
            {training.id ? 'Änderungen speichern' : 'Training speichern'}
          </button>
          <button type="button" className="sekundaer" disabled={laeuft} onClick={onAbbrechen}>
            {training.id ? 'Abbrechen' : 'Verwerfen'}
          </button>
        </div>
      </form>
    </section>
  )
}
