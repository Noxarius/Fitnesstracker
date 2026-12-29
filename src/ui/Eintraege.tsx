import { useState } from 'react'
import { formatEintrag, letztesMal, neuerEintrag, satzProblem, useDaten, zuEintrag, type EintragEntwurf } from '../daten'
import Icon from './Icon'
import { useMeldung } from './Meldung'
import Saetze from './Saetze'
import UebungsWahl from './UebungsWahl'
import Zaehler from './Zaehler'

type Props = {
  eintraege: EintragEntwurf[]
  onChange: (eintraege: EintragEntwurf[]) => void
  // Datum eines erfassten Trainings, fehlt bei Vorlagen. Schaltet Notiz, Dauer und Distanz ein
  datum?: string
}

// Übungen einer Vorlage oder eines erfassten Trainings: sortieren, aufklappen, ändern
export default function Eintraege({ eintraege, onChange, datum }: Props) {
  const { findeUebung, trainings } = useDaten()
  const melde = useMeldung()
  const [offen, setOffen] = useState<string | null>(null)
  const [wahl, setWahl] = useState(false)

  const aendern = (id: string, aenderung: Partial<EintragEntwurf>) =>
    onChange(eintraege.map((e) => (e.uebungId === id ? { ...e, ...aenderung } : e)))

  function verschieben(index: number, um: 1 | -1) {
    const neu = [...eintraege]
    ;[neu[index], neu[index + um]] = [neu[index + um], neu[index]]
    onChange(neu)
  }

  function entfernen(id: string) {
    const vorher = eintraege
    onChange(eintraege.filter((e) => e.uebungId !== id))
    melde(`${findeUebung(id).name} entfernt`, () => onChange(vorher))
  }

  return (
    <>
      <ol className="liste">
        {eintraege.map((e, index) => {
          const { name } = findeUebung(e.uebungId)
          const aufgeklappt = offen === e.uebungId
          const unvollstaendig = e.saetze.some((s) => satzProblem(s))
          const hatInhalt = e.saetze.length > 0 || datum !== undefined
          return (
            <li key={e.uebungId}>
              <div className="zeile-mit-aktion">
                <button
                  type="button"
                  className="zeile"
                  aria-expanded={aufgeklappt}
                  onClick={() => setOffen(aufgeklappt ? null : e.uebungId)}
                >
                  <span className="zeile-text">
                    <strong>{name}</strong>
                    <small>{unvollstaendig ? 'Gewicht oder Wiederholungen fehlen' : formatEintrag(zuEintrag(e)) || 'Ausdauer'}</small>
                  </span>
                </button>
                <button
                  type="button"
                  className="knopf-icon"
                  aria-label={`${name} nach oben`}
                  disabled={index === 0}
                  onClick={() => verschieben(index, -1)}
                >
                  <Icon name="hoch" />
                </button>
                <button
                  type="button"
                  className="knopf-icon"
                  aria-label={`${name} nach unten`}
                  disabled={index === eintraege.length - 1}
                  onClick={() => verschieben(index, 1)}
                >
                  <Icon name="runter" />
                </button>
              </div>
              {aufgeklappt && (
                <div className="eintrag-offen">
                  {e.saetze.length > 0 ? (
                    <Saetze einzeln={datum !== undefined} saetze={e.saetze} onChange={(saetze) => aendern(e.uebungId, { saetze })} />
                  ) : (
                    hatInhalt && (
                      <div className="ausdauer">
                        <Zaehler
                          name={`${name}: Dauer in Minuten`}
                          einheit="min"
                          schritt={1}
                          max={1440}
                          wert={e.dauer}
                          onChange={(dauer) => aendern(e.uebungId, { dauer })}
                        />
                        <Zaehler
                          name={`${name}: Distanz in Kilometern`}
                          einheit="km"
                          schritt={0.5}
                          max={1000}
                          wert={e.distanz}
                          onChange={(distanz) => aendern(e.uebungId, { distanz })}
                        />
                      </div>
                    )
                  )}
                  {datum !== undefined && (
                    <textarea
                      rows={2}
                      maxLength={500}
                      aria-label={`Notiz zu ${name}`}
                      placeholder="Notiz"
                      value={e.notiz}
                      onChange={(event) => aendern(e.uebungId, { notiz: event.target.value })}
                    />
                  )}
                  <button type="button" className="knopf knopf-leise" onClick={() => entfernen(e.uebungId)}>
                    <Icon name="papierkorb" groesse={20} />
                    Übung entfernen
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <button type="button" className="knopf knopf-breit" onClick={() => setWahl(true)}>
        <Icon name="plus" groesse={20} />
        Übungen hinzufügen
      </button>
      {wahl && (
        <UebungsWahl
          titel="Übungen wählen"
          mehrfach
          gewaehlt={eintraege.map((e) => e.uebungId)}
          onSchliessen={() => setWahl(false)}
          onWahl={(uebung) =>
            onChange(
              eintraege.some((e) => e.uebungId === uebung.id)
                ? eintraege.filter((e) => e.uebungId !== uebung.id)
                : [...eintraege, neuerEintrag(uebung, letztesMal(trainings, uebung.id, datum ?? '9999-12-31'))],
            )
          }
        />
      )}
    </>
  )
}
