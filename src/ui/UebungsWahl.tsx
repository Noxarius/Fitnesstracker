import { useState } from 'react'
import { filtereUebungen, useDaten, type Uebung, type UebungsFilter } from '../daten'
import { muskelgruppen } from '../muskelgruppen'
import Blatt from './Blatt'
import Icon from './Icon'

const filterWerte: UebungsFilter[] = ['Alle', ...muskelgruppen, 'Ausdauer']

export function useUebungsFilter(uebungen: Uebung[]) {
  const [suche, setSuche] = useState('')
  const [filter, setFilter] = useState<UebungsFilter>('Alle')

  const felder = (
    <div className="filter">
      <label className="suche">
        <Icon name="suche" groesse={20} />
        <span className="nur-vorlesen">Übung suchen</span>
        <input
          type="search"
          placeholder="Übung suchen"
          autoComplete="off"
          enterKeyHint="search"
          value={suche}
          onChange={(event) => setSuche(event.target.value)}
        />
      </label>
      <div className="chips chips-reihe" role="group" aria-label="Nach Muskelgruppe filtern">
        {filterWerte.map((wert) => (
          <button key={wert} type="button" className="chip" aria-pressed={filter === wert} onClick={() => setFilter(wert)}>
            {wert}
          </button>
        ))}
      </div>
    </div>
  )
  return { treffer: filtereUebungen(uebungen, suche, filter), felder }
}

export function uebungInfo(uebung: Uebung) {
  return uebung.kategorie === 'Ausdauer' ? 'Ausdauer' : uebung.hauptmuskeln.join(', ') || 'Kraft'
}

type Props = {
  titel?: string
  gewaehlt: string[]
  onWahl: (uebung: Uebung) => void
  onSchliessen: () => void
  // Offen bleiben und mehrere antippen
  mehrfach?: boolean
}

export default function UebungsWahl({ titel = 'Übung hinzufügen', gewaehlt, onWahl, onSchliessen, mehrfach }: Props) {
  const { uebungen } = useDaten()
  const { treffer, felder } = useUebungsFilter(uebungen)

  return (
    <Blatt titel={titel} onSchliessen={onSchliessen}>
      {felder}
      <ul className="liste wahl-liste">
        {treffer.map((u) => {
          const drin = gewaehlt.includes(u.id)
          return (
            <li key={u.id}>
              <button
                type="button"
                className="zeile"
                aria-pressed={drin}
                disabled={drin && !mehrfach}
                onClick={() => onWahl(u)}
              >
                <span className="zeile-text">
                  <strong>{u.name}</strong>
                  <small>{uebungInfo(u)}</small>
                </span>
                <Icon name={drin ? 'haken' : 'plus'} />
              </button>
            </li>
          )
        })}
      </ul>
      {treffer.length === 0 && <p className="neben">Keine passende Übung gefunden.</p>}
      {mehrfach && (
        <div className="blatt-fuss">
          <button type="button" className="knopf knopf-haupt knopf-breit" onClick={onSchliessen}>
            Fertig
          </button>
        </div>
      )}
    </Blatt>
  )
}
