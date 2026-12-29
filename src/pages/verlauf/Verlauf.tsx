import { Link, useSearchParams } from 'react-router'
import { formatMonat, mehrzahl, useDaten, type Training } from '../../daten'
import { Kopf, Leer } from '../../ui/Seite'
import TrainingZeile from '../../ui/TrainingZeile'
import Statistiken from './Statistiken'

export default function Verlauf() {
  const { trainings } = useDaten()
  // In der Adresse, damit «Zurück» wieder zur gleichen Ansicht führt
  const [parameter, setParameter] = useSearchParams()
  const statistiken = parameter.get('ansicht') === 'statistiken'

  if (trainings.length === 0) {
    return (
      <>
        <Kopf titel="Verlauf" foto="verlauf" />
        <Leer foto={false} titel="Noch kein Training" text="Nach dem ersten abgeschlossenen Training siehst du hier deinen Fortschritt.">
          <Link to="/trainieren" className="knopf knopf-haupt">Training starten</Link>
        </Leer>
      </>
    )
  }

  const monate = new Map<string, Training[]>()
  for (const t of trainings.toReversed()) {
    const monat = t.datum.slice(0, 7)
    monate.set(monat, [...(monate.get(monat) ?? []), t])
  }

  return (
    <>
      <Kopf titel="Verlauf" foto="verlauf" />
      <div className="segmente" role="group" aria-label="Ansicht">
        <button type="button" aria-pressed={!statistiken} onClick={() => setParameter({}, { replace: true })}>
          Trainings
        </button>
        <button type="button" aria-pressed={statistiken} onClick={() => setParameter({ ansicht: 'statistiken' }, { replace: true })}>
          Statistiken
        </button>
      </div>

      {statistiken ? (
        <Statistiken />
      ) : (
        [...monate].map(([monat, liste]) => (
          <section key={monat} className="abschnitt">
            <h2>{formatMonat(`${monat}-01`)}</h2>
            <p className="neben">{mehrzahl(liste.length, 'Training', 'Trainings')}</p>
            <ul className="liste">
              {liste.map((t) => (
                <li key={t.id}>
                  <TrainingZeile training={t} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  )
}
