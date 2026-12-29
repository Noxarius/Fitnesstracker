import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Anleitung from '../../Anleitung'
import { useBilder, useBilderVorrat } from '../../bilder'
import {
  abgeschlossen,
  formatDatum,
  formatEintrag,
  formatGewicht,
  hoechstesGewicht,
  istErledigt,
  istNachgetragen,
  letztesMal,
  mehrzahl,
  neuerEintrag,
  offeneSaetze,
  satzErledigt,
  useDaten,
  type EintragEntwurf,
  type LaufendesTraining,
} from '../../daten'
import Bilder from '../../ui/Bilder'
import Blatt from '../../ui/Blatt'
import Icon from '../../ui/Icon'
import { useMeldung } from '../../ui/Meldung'
import Pause from '../../ui/Pause'
import Saetze from '../../ui/Saetze'
import UebungsWahl from '../../ui/UebungsWahl'
import Vorschlag from '../../ui/Vorschlag'
import Zaehler from '../../ui/Zaehler'

type Offen = 'uebersicht' | 'wahl' | 'abschluss' | 'verwerfen' | null

export default function Erfassen({ laufend }: { laufend: LaufendesTraining }) {
  const { trainings, findeUebung, setLaufend, schliesseAb, ziele } = useDaten()
  const melde = useMeldung()
  const navigate = useNavigate()
  const [offen, setOffen] = useState<Offen>(null)

  const { eintraege } = laufend
  const index = Math.min(laufend.index, Math.max(0, eintraege.length - 1))
  const eintrag: EintragEntwurf | undefined = eintraege[index]
  const letzte = index >= eintraege.length - 1
  const allesOffen = offeneSaetze(eintraege)
  useBilderVorrat(eintraege.map((e) => e.uebungId).filter((id) => findeUebung(id).ownerUid))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [index])

  // Jede Änderung landet sofort auf dem Gerät
  const aendern = (aenderung: Partial<LaufendesTraining>) =>
    setLaufend({ ...laufend, zuletzt: Date.now(), ...aenderung })
  const gehe = (neu: number) => setLaufend({ ...laufend, index: neu })

  function eintragAendern(aenderung: Partial<EintragEntwurf>) {
    const neu = eintraege.map((e, i) => (i === index ? { ...e, ...aenderung } : e))
    const erledigt = (e: EintragEntwurf) => e.saetze.filter(satzErledigt).length
    const vorher = erledigt(eintraege[index])
    const nachher = erledigt(neu[index])
    let { pause } = laufend
    if (nachher < vorher) pause = undefined
    // Ein abgehakter Satz startet die Pause, nach dem allerletzten braucht es keine
    if (nachher > vorher) {
      const noetig = ziele.pauseSek > 0 && !istNachgetragen(laufend) && offeneSaetze(neu) > 0
      pause = noetig ? { ende: Date.now() + ziele.pauseSek * 1000, sekunden: ziele.pauseSek } : undefined
    }
    aendern({ eintraege: neu, pause })
  }

  function entfernen(stelle: number) {
    const vorher = laufend
    aendern({
      eintraege: eintraege.filter((_, i) => i !== stelle),
      index: Math.max(0, stelle < index || index === eintraege.length - 1 ? index - 1 : index),
    })
    melde(`${findeUebung(eintraege[stelle].uebungId).name} entfernt`, () => setLaufend(vorher))
  }

  function speichern() {
    const id = schliesseAb(laufend, abgeschlossen(laufend), () => navigate('/trainieren', { replace: true }))
    navigate(`/trainieren/abschluss/${id}`, { replace: true })
  }

  function abschliessen() {
    if (allesOffen > 0) setOffen('abschluss')
    else speichern()
  }

  const nichtsErledigt = abgeschlossen(laufend).eintraege.length === 0

  return (
    <div className="erfassen">
      <header className="unterkopf">
        <Link to="/" className="knopf-icon" aria-label="Training verlassen, es läuft weiter">
          <Icon name="zurueck" />
        </Link>
        <p className="erfassen-stand">
          {eintrag ? `Übung ${index + 1} von ${eintraege.length}` : (laufend.vorlage?.name ?? 'Freies Training')}
        </p>
        <button type="button" className="knopf knopf-leise" onClick={() => setOffen('uebersicht')}>
          <Icon name="uebungen" groesse={20} />
          Übersicht
        </button>
      </header>
      <div className="fortschritt" aria-hidden="true">
        {eintraege.map((e, i) => {
          const fertig = e.saetze.length ? e.saetze.filter(satzErledigt).length / e.saetze.length : e.fertig ? 1 : 0
          return (
            <span key={e.uebungId} className={i === index ? 'aktuell' : undefined}>
              <i style={{ transform: `scaleX(${fertig})` }} />
            </span>
          )
        })}
      </div>

      {eintrag ? (
        <Uebungsfokus key={eintrag.uebungId} laufend={laufend} eintrag={eintrag} onChange={eintragAendern} />
      ) : (
        <div className="leer">
          <h1>Womit fängst du an?</h1>
          <p>Wähle die erste Übung. Weitere kannst du jederzeit hinzufügen.</p>
        </div>
      )}

      <div className="erfassen-fuss">
        {laufend.pause && (
          <Pause pause={laufend.pause} onChange={(pause) => aendern({ pause })} />
        )}
        <div className="erfassen-knoepfe">
          {eintrag ? (
            <>
              <button
                type="button"
                className="knopf"
                aria-label="Vorherige Übung"
                disabled={index === 0}
                onClick={() => gehe(index - 1)}
              >
                <Icon name="zurueck" />
              </button>
              {letzte ? (
                <>
                  <button type="button" className="knopf" aria-label="Übung hinzufügen" onClick={() => setOffen('wahl')}>
                    <Icon name="plus" />
                  </button>
                  <button
                    type="button"
                    className={allesOffen === 0 ? 'knopf knopf-haupt' : 'knopf knopf-gross'}
                    onClick={abschliessen}
                  >
                    Abschliessen
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className={istErledigt(eintrag) ? 'knopf knopf-haupt' : 'knopf knopf-gross'}
                  onClick={() => gehe(index + 1)}
                >
                  Nächste Übung
                  <Icon name="weiter" />
                </button>
              )}
            </>
          ) : (
            <button type="button" className="knopf knopf-haupt" onClick={() => setOffen('wahl')}>
              <Icon name="plus" />
              Übung hinzufügen
            </button>
          )}
        </div>
      </div>

      {offen === 'wahl' && (
        <UebungsWahl
          gewaehlt={eintraege.map((e) => e.uebungId)}
          onSchliessen={() => setOffen(null)}
          onWahl={(uebung) => {
            const vorher = letztesMal(trainings, uebung.id, laufend.datum, laufend.vorlage?.id)
            aendern({ eintraege: [...eintraege, neuerEintrag(uebung, vorher)], index: eintraege.length })
            setOffen(null)
          }}
        />
      )}

      {offen === 'uebersicht' && (
        <Blatt titel={laufend.vorlage?.name ?? 'Freies Training'} onSchliessen={() => setOffen(null)}>
          <p className="neben">{formatDatum(laufend.datum)}</p>
          <ul className="liste">
            {eintraege.map((e, i) => {
              const { name } = findeUebung(e.uebungId)
              const erledigt = e.saetze.filter(satzErledigt).length
              return (
                <li key={e.uebungId} className="zeile-mit-aktion">
                  <button
                    type="button"
                    className="zeile"
                    aria-current={i === index || undefined}
                    onClick={() => {
                      gehe(i)
                      setOffen(null)
                    }}
                  >
                    <span className="zeile-text">
                      <strong>{name}</strong>
                      <small>
                        {e.saetze.length ? `${erledigt} von ${e.saetze.length} Sätzen` : e.fertig ? 'Erledigt' : 'Offen'}
                      </small>
                    </span>
                    {istErledigt(e) && <Icon name="haken" />}
                  </button>
                  <button type="button" className="knopf-icon" aria-label={`${name} entfernen`} onClick={() => entfernen(i)}>
                    <Icon name="papierkorb" />
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="aktionen">
            <button type="button" className="knopf" onClick={() => setOffen('wahl')}>
              <Icon name="plus" groesse={20} />
              Übung hinzufügen
            </button>
            {eintraege.length > 0 && (
              <button
                type="button"
                className="knopf"
                onClick={() => {
                  setOffen(null)
                  abschliessen()
                }}
              >
                Training abschliessen
              </button>
            )}
            <button type="button" className="knopf knopf-leise" onClick={() => setOffen('verwerfen')}>
              <Icon name="papierkorb" groesse={20} />
              Training verwerfen
            </button>
          </div>
        </Blatt>
      )}

      {offen === 'abschluss' && (
        <Blatt titel={nichtsErledigt ? 'Noch nichts abgehakt' : 'Noch nicht alles abgehakt'} onSchliessen={() => setOffen(null)}>
          <p>
            {nichtsErledigt
              ? 'Gespeichert werden nur abgehakte Sätze. Hake mindestens einen ab oder verwirf das Training.'
              : `${mehrzahl(allesOffen, 'Satz ist', 'Sätze sind')} noch offen. Gespeichert werden nur abgehakte Sätze.`}
          </p>
          <div className="aktionen">
            <button type="button" className="knopf knopf-haupt" onClick={() => setOffen(null)}>
              Weiter trainieren
            </button>
            {nichtsErledigt ? (
              <button type="button" className="knopf" onClick={() => setOffen('verwerfen')}>
                Training verwerfen
              </button>
            ) : (
              <button type="button" className="knopf" onClick={speichern}>
                Trotzdem abschliessen
              </button>
            )}
          </div>
        </Blatt>
      )}

      {offen === 'verwerfen' && (
        <Blatt titel="Training verwerfen?" onSchliessen={() => setOffen(null)}>
          <p>Alles, was du in diesem Training erfasst hast, geht verloren.</p>
          <div className="aktionen">
            <button type="button" className="knopf knopf-gross" onClick={() => setOffen(null)}>
              Behalten
            </button>
            <button
              type="button"
              className="knopf"
              onClick={() => {
                const vorher = laufend
                setLaufend(null)
                melde('Training verworfen', () => setLaufend(vorher))
              }}
            >
              <Icon name="papierkorb" groesse={20} />
              Verwerfen
            </button>
          </div>
        </Blatt>
      )}
    </div>
  )
}

type FokusProps = {
  laufend: LaufendesTraining
  eintrag: EintragEntwurf
  onChange: (aenderung: Partial<EintragEntwurf>) => void
}

function Uebungsfokus({ laufend, eintrag, onChange }: FokusProps) {
  const { trainings, findeUebung, zielFuer } = useDaten()
  const uebung = findeUebung(eintrag.uebungId)
  const { bilder } = useBilder(uebung.ownerUid && uebung.id)
  const letztes = letztesMal(trainings, uebung.id, laufend.datum, laufend.vorlage?.id)
  const bestwert = hoechstesGewicht(trainings.flatMap((t) => t.eintraege).filter((e) => e.uebungId === uebung.id))
  const [notizOffen] = useState(eintrag.notiz !== '')

  return (
    <>
      <h1>{uebung.name}</h1>
      <div className="letztes-mal-zeile">
        <p className="letztes-mal">
          {letztes ? (
            <>
              Letztes Mal: <strong>{formatEintrag(letztes) || formatDatum(letztes.datum)}</strong>
              {bestwert > 0 && <span className="neben">Bestwert {formatGewicht(bestwert)}</span>}
            </>
          ) : (
            'Zum ersten Mal'
          )}
        </p>
        <Bilder kompakt name={uebung.name} bilder={bilder} />
      </div>
      {eintrag.saetze.length > 0 && !istNachgetragen(laufend) && (
        <Vorschlag
          uebungId={uebung.id}
          letzte={letztes?.saetze ?? []}
          saetze={eintrag.saetze}
          onUebernehmen={(saetze) => onChange({ saetze })}
        />
      )}

      {eintrag.saetze.length > 0 ? (
        <Saetze
          abhaken
          gewichtsschritt={zielFuer(uebung.id).schritt}
          saetze={eintrag.saetze}
          onChange={(saetze) => onChange({ saetze })}
        />
      ) : (
        <div className="ausdauer">
          <Zaehler
            name="Dauer in Minuten"
            einheit="min"
            schritt={1}
            max={1440}
            wert={eintrag.dauer}
            onChange={(dauer) => onChange({ dauer })}
          />
          <Zaehler
            name="Distanz in Kilometern"
            einheit="km"
            schritt={0.5}
            max={1000}
            wert={eintrag.distanz}
            onChange={(distanz) => onChange({ distanz })}
          />
          <button
            type="button"
            className="satz-haken"
            aria-pressed={!!eintrag.fertig}
            onClick={() => onChange({ fertig: !eintrag.fertig })}
          >
            <Icon name="haken" groesse={32} />
            Erledigt
          </button>
        </div>
      )}

      <details className="aufklappen" open={notizOffen}>
        <summary>Notiz</summary>
        <textarea
          rows={3}
          maxLength={500}
          aria-label={`Notiz zu ${uebung.name}`}
          placeholder="z. B. Sitz auf Stufe 4"
          value={eintrag.notiz}
          onChange={(event) => onChange({ notiz: event.target.value })}
        />
      </details>
      <Anleitung text={uebung.anleitung} />
    </>
  )
}
