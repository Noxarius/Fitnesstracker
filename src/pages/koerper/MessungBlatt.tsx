import { useState, type FormEvent } from 'react'
import {
  formatDatum,
  heute,
  parseZahl,
  useDaten,
  werteVon,
  type Koerperwerte,
  type Vitalwerte,
} from '../../daten'
import Blatt from '../../ui/Blatt'
import Icon from '../../ui/Icon'
import { useMeldung } from '../../ui/Meldung'
import Zaehler from '../../ui/Zaehler'

export type Art = 'koerperwerte' | 'vitalwerte'
export type Eintrag = Partial<Koerperwerte & Vitalwerte> & { id: string; datum: string; erstelltAm: number }

const felder = {
  koerperwerte: [
    { feld: 'gewicht', name: 'Körpergewicht', einheit: 'kg', min: 1, max: 500, schritt: 0.1 },
    { feld: 'fettanteil', name: 'Fettanteil', einheit: '%', min: 0, max: 100, schritt: 0.1 },
    { feld: 'muskelanteil', name: 'Muskelanteil', einheit: '%', min: 0, max: 100, schritt: 0.1 },
  ],
  vitalwerte: [
    { feld: 'ruhepuls', name: 'Ruhepuls', einheit: 'bpm', min: 20, max: 250, schritt: 1 },
    { feld: 'hrvVon', name: 'HRV von', einheit: 'ms', min: 1, max: 500, schritt: 1 },
    { feld: 'hrvBis', name: 'HRV bis', einheit: 'ms', min: 1, max: 500, schritt: 1 },
  ],
} as const

function pruefe(art: Art, texte: Record<string, string>) {
  const werte: Record<string, number | null> = {}
  for (const { feld, name, einheit, min, max } of felder[art]) {
    const text = (texte[feld] ?? '').trim()
    const wert = parseZahl(text)
    if (text && (wert === null || wert < min || wert > max)) {
      return { werte, problem: `${name}: Trag einen Wert zwischen ${min} und ${max} ${einheit} ein.` }
    }
    werte[feld] = wert
  }
  const { fettanteil, muskelanteil, hrvVon, hrvBis } = werte
  let problem = ''
  if (Object.values(werte).every((wert) => wert === null)) problem = 'Trag mindestens einen Wert ein.'
  else if ((fettanteil ?? 0) + (muskelanteil ?? 0) > 100) problem = 'Fett- und Muskelanteil ergeben zusammen mehr als 100 %.'
  else if ((hrvVon ?? null) === null !== ((hrvBis ?? null) === null)) problem = 'Trag beim HRV-Bereich beide Werte ein.'
  else if (hrvVon && hrvBis && hrvVon > hrvBis) problem = 'HRV: «von» darf nicht grösser sein als «bis».'
  return { werte, problem }
}

type Props = { art: Art; eintrag?: Eintrag; onSchliessen: () => void }

export default function MessungBlatt({ art: anfang, eintrag, onSchliessen }: Props) {
  const { koerperwerte, vitalwerte, sichere, entferne } = useDaten()
  const melde = useMeldung()
  const [art, setArt] = useState(anfang)
  const [datum, setDatum] = useState(eintrag?.datum ?? heute())
  const [texte, setTexte] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      felder[anfang].map(({ feld }) => [feld, typeof eintrag?.[feld] === 'number' ? String(eintrag[feld]) : '']),
    ),
  )
  const [fehler, setFehler] = useState('')

  function letzterWert(feld: string) {
    return art === 'koerperwerte'
      ? werteVon(koerperwerte, feld as keyof Koerperwerte).at(-1)
      : werteVon(vitalwerte, feld as keyof Vitalwerte).at(-1)
  }

  function speichern(event: FormEvent) {
    event.preventDefault()
    const { werte, problem } = pruefe(art, texte)
    setFehler(problem)
    if (problem) return
    sichere(art, { ...werte, datum, erstelltAm: eintrag?.erstelltAm ?? Date.now() }, eintrag?.id)
    melde('Werte gespeichert')
    onSchliessen()
  }

  function loeschen() {
    if (!eintrag) return
    const { id, ...inhalt } = eintrag
    entferne(art, id)
    melde(`Werte vom ${formatDatum(eintrag.datum)} gelöscht`, () => sichere(art, inhalt, id))
    onSchliessen()
  }

  return (
    <Blatt titel={eintrag ? 'Werte bearbeiten' : 'Werte erfassen'} onSchliessen={onSchliessen}>
      <form onSubmit={speichern} noValidate>
        {!eintrag && (
          <div className="segmente" role="group" aria-label="Art der Werte">
            <button type="button" aria-pressed={art === 'koerperwerte'} onClick={() => setArt('koerperwerte')}>
              Körper
            </button>
            <button type="button" aria-pressed={art === 'vitalwerte'} onClick={() => setArt('vitalwerte')}>
              Vital
            </button>
          </div>
        )}
        <div className="messfelder">
          {felder[art].map(({ feld, name, einheit, min, max, schritt }, index) => {
            const letzter = letzterWert(feld)
            return (
              <div key={feld} className={index === 0 ? 'messfeld messfeld-breit' : 'messfeld'}>
                <span className="messfeld-name" aria-hidden="true">
                  {name}
                </span>
                <Zaehler
                  name={name}
                  einheit={einheit}
                  min={min}
                  max={max}
                  schritt={schritt}
                  ganzzahl={art === 'vitalwerte'}
                  fokus={index === 0}
                  basis={letzter?.wert}
                  platzhalter={letzter?.wert.toString()}
                  wert={texte[feld] ?? ''}
                  onChange={(wert) => setTexte({ ...texte, [feld]: wert })}
                />
              </div>
            )
          })}
        </div>
        <p className="neben">
          {art === 'vitalwerte' && 'Bezogen auf die letzten 4 Wochen. '}
          Grau steht dein letzter Wert. Leere Felder werden nicht gespeichert.
        </p>
        <label className="datum-wahl">
          <Icon name="kalender" groesse={20} />
          <span>Datum</span>
          <input
            type="date"
            max={heute()}
            value={datum}
            onChange={(event) => setDatum(event.target.value || heute())}
          />
        </label>
        <div className="blatt-fuss">
          {fehler && (
            <p className="problem" role="alert">
              <Icon name="achtung" groesse={20} />
              {fehler}
            </p>
          )}
          <button type="submit" className="knopf knopf-haupt knopf-breit">
            Speichern
          </button>
          {eintrag && (
            <button type="button" className="knopf knopf-leise knopf-breit" onClick={loeschen}>
              <Icon name="papierkorb" groesse={20} />
              Löschen
            </button>
          )}
        </div>
      </form>
    </Blatt>
  )
}
