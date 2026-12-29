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
  type TrainingEntwurf,
} from './daten'
import Anleitung from './Anleitung'
import SaetzeEditor from './SaetzeEditor'

type Props = {
  eintraege: EintragEntwurf[]
  onChange: (eintraege: EintragEntwurf[]) => void
  // Nur beim Trainieren: schaltet Notizen, letzte Werte und Bestwert ein
  training?: TrainingEntwurf
}

// Enter in einem Feld soll nicht versehentlich das ganze Formular speichern
function verhindereAbsenden(event: KeyboardEvent) {
  if (event.key === 'Enter' && event.target instanceof HTMLInputElement) event.preventDefault()
}

export default function EintraegeEditor({ eintraege, onChange, training }: Props) {
  const { uebungen, findeUebung, vorlagen, trainings: alleTrainings } = useDaten()
  const [auswahl, setAuswahl] = useState('')

  // Ein gespeichertes Training soll sich beim Bearbeiten nicht mit sich selbst vergleichen
  const trainings = alleTrainings.filter((t) => t.id !== training?.id)
  const verfuegbar = uebungen.filter((u) => !eintraege.some((e) => e.uebungId === u.id))

  function aendern(uebungId: string, aenderung: Partial<EintragEntwurf>) {
    onChange(eintraege.map((e) => (e.uebungId === uebungId ? { ...e, ...aenderung } : e)))
  }

  function hinweis(uebungId: string) {
    if (!training) return null
    const ausVorlage = vorlagen
      .find((v) => v.id === training.vorlage?.id)
      ?.eintraege.some((e) => e.uebungId === uebungId)
    const letzter = letzterEintrag(
      trainings,
      uebungId,
      training.datum,
      ausVorlage ? training.vorlage?.id : undefined,
    )
    const bestwert = hoechstesGewicht(
      trainings.flatMap((t) => t.eintraege).filter((e) => e.uebungId === uebungId),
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
    const istKraft = findeUebung(auswahl).kategorie === 'Kraft'
    const letzte =
      istKraft && training
        ? letzterEintrag(trainings, auswahl, training.datum)?.saetze
        : undefined
    const neu = zuEntwurf({ uebungId: auswahl, saetze: letzte })
    if (istKraft && !letzte) neu.saetze = [{ wiederholungen: '', gewicht: '' }]
    onChange([...eintraege, neu])
    setAuswahl('')
  }

  return (
    <div className="eintraege" onKeyDown={verhindereAbsenden}>
      {eintraege.map((e) => {
        const { name, kategorie, anleitung } = findeUebung(e.uebungId)
        const istKraft = kategorie === 'Kraft'
        return (
          <div className="eintrag" role="group" aria-label={name} key={e.uebungId}>
            <div className="eintrag-kopf">
              <h3>{name}</h3>
              <button
                type="button"
                className="sekundaer"
                aria-label={`${name} entfernen`}
                onClick={() => onChange(eintraege.filter((x) => x.uebungId !== e.uebungId))}
              >
                Entfernen
              </button>
            </div>
            {training && <Anleitung text={anleitung} />}
            {istKraft && (
              <>
                {hinweis(e.uebungId)}
                <SaetzeEditor
                  saetze={e.saetze}
                  onChange={(saetze) => aendern(e.uebungId, { saetze })}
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
                  onChange={(event) => aendern(e.uebungId, { notiz: event.target.value })}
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
                  <option key={u.id} value={u.id}>{u.name}</option>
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
