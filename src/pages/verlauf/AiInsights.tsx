import { useState } from 'react'
import { alsDate, mehrzahl, useDaten } from '../../daten'
import { fehlerText, kennzahlen, ladeInsights, sichereInsights, werteAus, type Umfang } from '../../insights'
import { muskelgruppen } from '../../muskelgruppen'

const urteile: Record<Umfang, { titel: string; kurz: string }> = {
  zu_wenig: { titel: 'Du trainierst zu wenig', kurz: 'Zu wenig' },
  passend: { titel: 'Du trainierst genau richtig', kurz: 'Passt' },
  zu_viel: { titel: 'Du trainierst zu viel', kurz: 'Zu viel' },
}

const zahl = (wert: number) => wert.toLocaleString('de-CH')
const tage = (anzahl: number) => mehrzahl(anzahl, 'Tag', 'Tage')

// Kennzahlen rechnet die App selbst, das Urteil dazu kommt von OpenAI
export default function AiInsights() {
  const daten = useDaten()
  const { uid, trainings, findeUebung } = daten
  const [insights, setInsights] = useState(() => ladeInsights(uid))
  const [laeuft, setLaeuft] = useState(false)
  const [fehler, setFehler] = useState('')

  const werte = kennzahlen(trainings, findeUebung)
  const auswertung = insights?.auswertung
  const neue = insights ? trainings.filter((t) => t.erstelltAm > insights.erstelltAm).length : 0

  async function auswerten() {
    setLaeuft(true)
    setFehler('')
    try {
      const neu = await werteAus(daten)
      sichereInsights(uid, neu)
      setInsights(neu)
    } catch (e) {
      console.error(e)
      setFehler(fehlerText(e))
    }
    setLaeuft(false)
  }

  return (
    <div className="insights">
      <section aria-live="polite" aria-busy={laeuft}>
        <h2>{auswertung ? urteile[auswertung.umfang].titel : 'Wie gut trainierst du?'}</h2>
        <p>{auswertung?.fazit ?? 'Die KI schaut sich alle deine Trainings an und sagt dir, was gut läuft und was du ändern solltest.'}</p>
        {insights && (
          <p className="neben">
            Stand {new Date(insights.erstelltAm).toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' })}
            {neue > 0 && `, seither ${mehrzahl(neue, 'neues Training', 'neue Trainings')}`}
          </p>
        )}
        <button
          type="button"
          className={`knopf knopf-breit abstand${auswertung && neue === 0 ? '' : ' knopf-haupt'}`}
          disabled={laeuft}
          onClick={auswerten}
        >
          {laeuft ? 'Wird ausgewertet …' : auswertung ? 'Neu auswerten' : 'Trainings auswerten'}
        </button>
        {laeuft && <p className="neben">Das kann ein bis zwei Minuten dauern. Bleib so lange auf dieser Seite.</p>}
        {fehler && <p role="alert">{fehler}</p>}
        <p className="neben">Dafür gehen deine Trainings mit Notizen an OpenAI, ohne Namen, Körper- und Vitalwerte.</p>
      </section>

      {auswertung && (
        <>
          <Punkte titel="Das ist gut" punkte={auswertung.gut} />
          <Punkte titel="Das ist schlecht" punkte={auswertung.schlecht} />
          <Punkte titel="Das kannst du ändern" punkte={auswertung.tipps} />
        </>
      )}

      <section className="abschnitt">
        <h2>Deine Zahlen</h2>
        <dl>
          <Wert name="Trainings insgesamt" wert={zahl(werte.trainings)} />
          <Wert name="Erstes Training" wert={alsDate(werte.seit).toLocaleDateString('de-CH')} />
          <Wert name="Trainings pro Woche" wert={zahl(werte.trainingsProWoche)} />
          <Wert name="Letztes Training" wert={werte.tageSeitLetztem === 0 ? 'heute' : `vor ${werte.tageSeitLetztem === 1 ? '1 Tag' : `${werte.tageSeitLetztem} Tagen`}`} />
          <Wert name="Längste Pause" wert={tage(werte.laengstePauseTage)} />
        </dl>
      </section>

      <section className="abschnitt">
        <h2>Muskelgruppen</h2>
        <p className="neben">
          Sätze pro Woche, Durchschnitt {werte.wochen === 1 ? 'der letzten Woche' : `der letzten ${werte.wochen} Wochen`}. Als
          Hilfsmuskel zählt ein Satz halb.
        </p>
        <ul className="liste">
          {muskelgruppen.map((muskel) => {
            const urteil = auswertung?.muskeln.find((m) => m.muskel === muskel)
            return (
              <li key={muskel}>
                <p className="insights-muskel">
                  <strong>{muskel}</strong>
                  <span>
                    {zahl(werte.saetzeProWoche[muskel])}
                    <span className="nur-vorlesen"> Sätze pro Woche</span>
                    {urteil && ` · ${urteile[urteil.umfang].kurz}`}
                  </span>
                </p>
                {urteil && <p className="neben">{urteil.text}</p>}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function Punkte({ titel, punkte }: { titel: string; punkte: string[] }) {
  if (punkte.length === 0) return null
  return (
    <section className="abschnitt">
      <h2>{titel}</h2>
      <ul className="insights-punkte">
        {punkte.map((punkt) => (
          <li key={punkt}>{punkt}</li>
        ))}
      </ul>
    </section>
  )
}

function Wert({ name, wert }: { name: string; wert: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{wert}</dd>
    </div>
  )
}
