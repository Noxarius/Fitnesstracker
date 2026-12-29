import { Link, useSearchParams } from 'react-router'
import { formatGewicht, formatMonat, hoechstesGewicht, mehrzahl, useDaten, type Training } from '../../daten'
import Icon from '../../ui/Icon'
import { Kopf, Leer } from '../../ui/Seite'
import TrainingZeile from '../../ui/TrainingZeile'

export default function Verlauf() {
  const { trainings, findeUebung } = useDaten()
  // In der Adresse, damit «Zurück» wieder zur gleichen Ansicht führt
  const [parameter, setParameter] = useSearchParams()
  const nachUebung = parameter.get('ansicht') === 'uebungen'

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

  const eintraege = trainings.flatMap((t) => t.eintraege)
  const uebungen = [...new Set(eintraege.map((e) => e.uebungId))]
    .map(findeUebung)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'))

  return (
    <>
      <Kopf titel="Verlauf" foto="verlauf" />
      <div className="segmente" role="group" aria-label="Ansicht">
        <button type="button" aria-pressed={!nachUebung} onClick={() => setParameter({}, { replace: true })}>
          Trainings
        </button>
        <button type="button" aria-pressed={nachUebung} onClick={() => setParameter({ ansicht: 'uebungen' }, { replace: true })}>
          Nach Übung
        </button>
      </div>

      {nachUebung ? (
        <ul className="liste">
          {uebungen.map((u) => {
            const passend = eintraege.filter((e) => e.uebungId === u.id)
            const bestwert = hoechstesGewicht(passend)
            return (
              <li key={u.id}>
                <Link to={`/uebungen/${u.id}`} className="zeile">
                  <span className="zeile-text">
                    <strong>{u.name}</strong>
                    <small>
                      {mehrzahl(passend.length, 'Training', 'Trainings')}
                      {bestwert > 0 && ', Bestwert'}
                    </small>
                  </span>
                  {bestwert > 0 && <span className="zahl zeile-zahl">{formatGewicht(bestwert)}</span>}
                  <Icon name="weiter" />
                </Link>
              </li>
            )
          })}
        </ul>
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
