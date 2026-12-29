import { Link, useNavigate } from 'react-router'
import {
  formatDatum,
  formatDifferenz,
  formatWochentag,
  heute,
  mehrzahl,
  offeneSaetze,
  trend,
  useDaten,
  werteVon,
  wochentage,
} from '../daten'
import Icon from '../ui/Icon'
import { Kopf } from '../ui/Seite'
import TrainingZeile from '../ui/TrainingZeile'

export default function Startseite() {
  const { laufend, trainings, vorlagen, koerperwerte, starteTraining, ziele } = useDaten()
  const navigate = useNavigate()

  const letztes = trainings.at(-1)
  // Zuletzt genutzte Vorlage, die es noch gibt
  const vorschlag =
    vorlagen.find((v) => v.id === trainings.findLast((t) => vorlagen.some((x) => x.id === t.vorlage?.id))?.vorlage?.id) ??
    vorlagen[0]
  const offen = laufend ? offeneSaetze(laufend.eintraege) : 0

  const gewichte = werteVon(koerperwerte, 'gewicht')
  const gewicht = gewichte.at(-1)
  const verlauf = trend(gewichte)
  const heutigesDatum = heute()
  const woche = wochentage(heutigesDatum)
  const anzahl = trainings.filter((t) => woche.includes(t.datum)).length

  return (
    <>
      <div className="start-kopf">
        <Kopf titel={laufend ? (laufend.vorlage?.name ?? 'Freies Training') : (vorschlag?.name ?? 'Freies Training')} foto="hantel">
          <p>{laufend ? `Läuft gerade, ${mehrzahl(offen, 'Satz', 'Sätze')} offen` : 'Nächstes Training'}</p>
        </Kopf>
        <button
          type="button"
          className="knopf knopf-haupt knopf-breit"
          onClick={() => {
            if (!laufend) starteTraining(vorschlag)
            navigate('/trainieren')
          }}
        >
          {laufend ? 'Training fortsetzen' : 'Training starten'}
        </button>
        {!laufend && (
          <Link to="/trainieren" className="knopf knopf-leise knopf-breit">
            {vorschlag ? 'Andere Vorlage wählen' : 'Vorlagen ansehen'}
          </Link>
        )}
      </div>

      <section className="abschnitt">
        <div className="titel-zeile">
          <h2>Diese Woche</h2>
          <Link to="/einstellungen">
            {ziele.wochenziel === null ? (
              'Wochenziel festlegen'
            ) : (
              <>
                {anzahl >= ziele.wochenziel && <Icon name="haken" groesse={20} />}
                {anzahl} von {mehrzahl(ziele.wochenziel, 'Training', 'Trainings')}
              </>
            )}
          </Link>
        </div>
        <ol className="woche">
          {woche.map((datum) => {
            const training = trainings.findLast((t) => t.datum === datum)
            const inhalt = (
              <>
                <span aria-hidden="true">{formatWochentag(datum)}</span>
                <span className="woche-tag zahl" aria-hidden="true">
                  {Number(datum.slice(-2))}
                </span>
                <span className="nur-vorlesen">
                  {formatWochentag(datum, 'long')}, {formatDatum(datum)}: {training ? 'trainiert' : 'kein Training'}
                </span>
              </>
            )
            return (
              <li
                key={datum}
                className={training ? 'trainiert' : undefined}
                aria-current={datum === heutigesDatum ? 'date' : undefined}
              >
                {training ? <Link to={`/verlauf/${training.id}`}>{inhalt}</Link> : <span>{inhalt}</span>}
              </li>
            )
          })}
        </ol>
      </section>

      <section className="abschnitt">
        <h2>Letztes Training</h2>
        {letztes ? (
          <TrainingZeile training={letztes} />
        ) : (
          <p className="neben">Noch keines erfasst. Nach dem ersten Training siehst du es hier.</p>
        )}
      </section>

      <section className="abschnitt">
        <h2>Körpergewicht</h2>
        <Link to="/koerper" className="zeile">
          {gewicht ? (
            <>
              <span className="gross-zahl zahl">
                {gewicht.wert.toLocaleString('de-CH')} <small>kg</small>
              </span>
              <span className="zeile-text neben">
                {verlauf
                  ? `${formatDifferenz(verlauf.differenz, 'kg')} seit ${formatDatum(verlauf.seit)}`
                  : `Stand ${formatDatum(gewicht.datum)}`}
              </span>
            </>
          ) : (
            <span className="zeile-text neben">Noch nicht eingetragen. Jetzt erfassen</span>
          )}
          <Icon name="weiter" />
        </Link>
      </section>
    </>
  )
}
