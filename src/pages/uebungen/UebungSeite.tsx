import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useBilder } from '../../bilder'
import { formatDatum, formatEintrag, formatGewicht, hoechstesGewicht, formatZiel, mehrzahl, uebungsWerte, useDaten } from '../../daten'
import Bilder from '../../ui/Bilder'
import Icon from '../../ui/Icon'
import Koerperkarte, { type Stufe } from '../../ui/Koerperkarte'
import Kurve from '../../ui/Kurve'
import { useMeldung } from '../../ui/Meldung'
import { Unterkopf } from '../../ui/Seite'
import ZielBlatt from '../../ui/ZielBlatt'
import NichtGefunden from '../NichtGefunden'
import UebungBlatt from './UebungBlatt'

export default function UebungSeite() {
  const { id = '' } = useParams()
  const { uid, trainings, findeUebung, sichere, zielFuer } = useDaten()
  const melde = useMeldung()
  const navigate = useNavigate()
  const [einstellen, setEinstellen] = useState(false)
  const [bearbeiten, setBearbeiten] = useState(false)

  const uebung = findeUebung(id)
  // Fest eingebaute Übungen haben keine Bilder
  const { bilder } = useBilder(uebung.ownerUid && id)
  const verlauf = trainings.flatMap((t) =>
    t.eintraege.filter((e) => e.uebungId === id).map((e) => ({ ...e, datum: t.datum, trainingId: t.id })),
  )
  if (uebung.name === 'Unbekannte Übung' && verlauf.length === 0) return <NichtGefunden />

  const eigene = uebung.ownerUid === uid && !uebung.archiviert
  const bestwert = hoechstesGewicht(verlauf)
  const ausdauer = uebung.kategorie === 'Ausdauer'
  const ziel = zielFuer(id)
  const stufen: Record<string, Stufe> = Object.fromEntries([
    ...uebung.hilfsmuskeln.map((m) => [m, 1]),
    ...uebung.hauptmuskeln.map((m) => [m, 3]),
  ])
  const punkte = uebungsWerte(trainings, id, ausdauer ? 'dauer' : 'gewicht')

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
      {uebung.hauptmuskeln.length > 0 && <Koerperkarte stufen={stufen} titel="Beanspruchte Muskeln, unten aufgelistet" />}
      <dl className="angaben">
        <dt>Kategorie</dt>
        <dd>{uebung.kategorie}</dd>
        {uebung.hauptmuskeln.length > 0 && (
          <>
            <dt className="legende stufe-3">Hauptmuskeln</dt>
            <dd>{uebung.hauptmuskeln.join(', ')}</dd>
          </>
        )}
        {uebung.hilfsmuskeln.length > 0 && (
          <>
            <dt className="legende stufe-1">Hilfsmuskeln</dt>
            <dd>{uebung.hilfsmuskeln.join(', ')}</dd>
          </>
        )}
        {!ausdauer && (
          <>
            <dt>Ziel</dt>
            <dd>
              {formatZiel(ziel)} Wdh., dann {formatGewicht(ziel.schritt)} mehr
            </dd>
          </>
        )}
      </dl>
      {!ausdauer && !uebung.archiviert && (
        <button type="button" className="knopf abstand" onClick={() => setEinstellen(true)}>
          Ziel einstellen
        </button>
      )}
      {einstellen && <ZielBlatt uebungId={id} onSchliessen={() => setEinstellen(false)} />}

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

      {(uebung.anleitung || bilder.length > 0) && (
        <section className="abschnitt">
          <h2>{uebung.anleitung ? 'Anleitung und Tipps' : 'Bilder'}</h2>
          <Bilder name={uebung.name} bilder={bilder} />
          {uebung.anleitung && <p className="mehrzeilig lesetext">{uebung.anleitung}</p>}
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
