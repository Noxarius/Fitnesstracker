import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { formatDatum, formatEintrag, formatGewicht, hoechstesGewicht, mehrzahl, useDaten } from '../../daten'
import Icon from '../../ui/Icon'
import Kurve from '../../ui/Kurve'
import { useMeldung } from '../../ui/Meldung'
import { Unterkopf } from '../../ui/Seite'
import NichtGefunden from '../NichtGefunden'
import UebungBlatt from './UebungBlatt'

export default function UebungSeite() {
  const { id = '' } = useParams()
  const { uid, trainings, findeUebung, sichere } = useDaten()
  const melde = useMeldung()
  const navigate = useNavigate()
  const [bearbeiten, setBearbeiten] = useState(false)

  const uebung = findeUebung(id)
  const verlauf = trainings.flatMap((t) =>
    t.eintraege.filter((e) => e.uebungId === id).map((e) => ({ ...e, datum: t.datum, trainingId: t.id })),
  )
  if (uebung.name === 'Unbekannte Übung' && verlauf.length === 0) return <NichtGefunden />

  const eigene = uebung.ownerUid === uid && !uebung.archiviert
  const bestwert = hoechstesGewicht(verlauf)
  const ausdauer = uebung.kategorie === 'Ausdauer'
  const punkte = verlauf.flatMap((e) => {
    const wert = ausdauer ? e.dauerMin : hoechstesGewicht([e])
    return wert ? [{ datum: e.datum, wert }] : []
  })

  // Nur ausblenden, damit bestehende Trainings die Übung behalten
  function loeschen() {
    const { id: _, ...inhalt } = uebung
    sichere('uebungen', { ...inhalt, archiviert: true }, id)
    melde(`${uebung.name} gelöscht`, () => sichere('uebungen', inhalt, id))
    navigate('/uebungen')
  }

  return (
    <>
      <Unterkopf titel={uebung.name} zurueck="/uebungen" />
      {uebung.archiviert && <p className="neben">Diese Übung ist nicht mehr wählbar.</p>}
      <dl className="angaben">
        <dt>Kategorie</dt>
        <dd>{uebung.kategorie}</dd>
        {uebung.hauptmuskeln.length > 0 && (
          <>
            <dt>Hauptmuskeln</dt>
            <dd>{uebung.hauptmuskeln.join(', ')}</dd>
          </>
        )}
        {uebung.hilfsmuskeln.length > 0 && (
          <>
            <dt>Hilfsmuskeln</dt>
            <dd>{uebung.hilfsmuskeln.join(', ')}</dd>
          </>
        )}
      </dl>

      <section className="abschnitt">
        <h2>Verlauf</h2>
        {verlauf.length === 0 ? (
          <p className="neben">Noch nie trainiert. Nach dem ersten Training erscheint hier die Kurve.</p>
        ) : (
          <>
            <p className="neben">
              {mehrzahl(verlauf.length, 'Training', 'Trainings')}
              {bestwert > 0 && `, Bestwert ${formatGewicht(bestwert)}`}
            </p>
            {punkte.length > 0 && (
              <Kurve
                punkte={punkte}
                einheit={ausdauer ? 'min' : 'kg'}
                titel={ausdauer ? 'Dauer pro Training' : 'Höchstes Gewicht pro Training'}
                bestwert={!ausdauer}
              />
            )}
            <ul className="liste">
              {verlauf.toReversed().map((e) => (
                <li key={e.trainingId}>
                  <Link to={`/verlauf/${e.trainingId}`} className="zeile">
                    <span className="zeile-text">
                      <strong>{formatEintrag(e) || 'Erledigt'}</strong>
                      <small>
                        {formatDatum(e.datum)}
                        {e.notiz && `, ${e.notiz}`}
                      </small>
                    </span>
                    <Icon name="weiter" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {uebung.anleitung && (
        <section className="abschnitt">
          <h2>Anleitung und Tipps</h2>
          <p className="mehrzeilig lesetext">{uebung.anleitung}</p>
        </section>
      )}

      {eigene && (
        <div className="aktionen">
          <button type="button" className="knopf" onClick={() => setBearbeiten(true)}>
            <Icon name="stift" groesse={20} />
            Bearbeiten
          </button>
          <button type="button" className="knopf knopf-leise" onClick={loeschen}>
            <Icon name="papierkorb" groesse={20} />
            Löschen
          </button>
        </div>
      )}
      {bearbeiten && <UebungBlatt uebung={uebung} onSchliessen={() => setBearbeiten(false)} />}
    </>
  )
}
