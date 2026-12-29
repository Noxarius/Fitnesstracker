import { useState, type KeyboardEvent } from 'react'
import {
  formatDatum,
  formatGewicht,
  formatSaetze,
  hoechstesGewicht,
  kategorien,
  letzterEintrag,
  useDaten,
  zuEntwurf,
  type EintragEntwurf,
} from './daten'
import SaetzeEditor from './SaetzeEditor'

type Props = {
  eintraege: EintragEntwurf[]
  onChange: (eintraege: EintragEntwurf[]) => void
  // Nur beim Trainieren: schaltet Notizen, letzte Werte und Bestwert ein
  training?: { datum: string; vorlage?: string }
}

// Enter in einem Feld soll nicht versehentlich das ganze Formular speichern
function verhindereAbsenden(event: KeyboardEvent) {
  if (event.key === 'Enter' && event.target instanceof HTMLInputElement) event.preventDefault()
}

export default function EintraegeEditor({ eintraege, onChange, training }: Props) {
  const { uebungen, vorlagen, trainings } = useDaten()
  const [auswahl, setAuswahl] = useState('')

  const verfuegbar = uebungen.filter((u) => !eintraege.some((e) => e.uebung === u.name))

  function aendern(uebung: string, aenderung: Partial<EintragEntwurf>) {
    onChange(eintraege.map((e) => (e.uebung === uebung ? { ...e, ...aenderung } : e)))
  }

  function hinweis(uebung: string) {
    if (!training) return null
    const ausVorlage = vorlagen
      .find((v) => v.name === training.vorlage)
      ?.eintraege.some((e) => e.uebung === uebung)
    const letzter = letzterEintrag(
      trainings,
      uebung,
      training.datum,
      ausVorlage ? training.vorlage : undefined,
    )
    const bestwert = hoechstesGewicht(
      trainings.flatMap((t) => t.eintraege).filter((e) => e.uebung === uebung),
    )

    const teile: string[] = []
    if (letzter?.saetze) {
      teile.push(`Letztes Mal (${formatDatum(letzter.datum)}): ${formatSaetze(letzter.saetze).join(', ')}`)
    } else if (ausVorlage) {
      teile.push('Startwert aus der Vorlage')
    }
    if (bestwert > 0) teile.push(`Bestwert: ${formatGewicht(bestwert)}`)
    return teile.length > 0 ? <p>{teile.join(' · ')}</p> : null
  }

  function hinzufuegen() {
    const istKraft = uebungen.find((u) => u.name === auswahl)?.kategorie === 'Kraft'
    const letzte =
      istKraft && training
        ? letzterEintrag(trainings, auswahl, training.datum)?.saetze
        : undefined
    const neu = zuEntwurf({ uebung: auswahl, saetze: letzte })
    if (istKraft && !letzte) neu.saetze = [{ wiederholungen: '', gewicht: '' }]
    onChange([...eintraege, neu])
    setAuswahl('')
  }

  return (
    <div className="eintraege" onKeyDown={verhindereAbsenden}>
      {eintraege.map((e) => {
        const istKraft = uebungen.find((u) => u.name === e.uebung)?.kategorie === 'Kraft'
        return (
          <div className="eintrag" role="group" aria-label={e.uebung} key={e.uebung}>
            <div className="eintrag-kopf">
              <h3>{e.uebung}</h3>
              <button
                type="button"
                className="sekundaer"
                aria-label={`${e.uebung} entfernen`}
                onClick={() => onChange(eintraege.filter((x) => x.uebung !== e.uebung))}
              >
                Entfernen
              </button>
            </div>
            {istKraft && (
              <>
                {hinweis(e.uebung)}
                <SaetzeEditor
                  saetze={e.saetze}
                  onChange={(saetze) => aendern(e.uebung, { saetze })}
                />
              </>
            )}
            {training && (
              <label className="textfeld">
                <span>Notiz (optional)</span>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={e.notiz}
                  onChange={(event) => aendern(e.uebung, { notiz: event.target.value })}
                />
              </label>
            )}
          </div>
        )
      })}

      <div className="hinzufuegen">
        <select
          aria-label="Übung auswählen"
          value={auswahl}
          onChange={(event) => setAuswahl(event.target.value)}
        >
          <option value="">Übung auswählen …</option>
          {kategorien.map((k) => (
            <optgroup label={k} key={k}>
              {verfuegbar
                .filter((u) => u.kategorie === k)
                .map((u) => (
                  <option key={u.name}>{u.name}</option>
                ))}
            </optgroup>
          ))}
        </select>
        <button type="button" className="sekundaer" disabled={!auswahl} onClick={hinzufuegen}>
          Übung hinzufügen
        </button>
      </div>
    </div>
  )
}
