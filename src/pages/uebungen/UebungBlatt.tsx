import { useState, type FormEvent } from 'react'
import { bildPlaetze, useBilder } from '../../bilder'
import { kategorien, useDaten, type Kategorie, type Uebung } from '../../daten'
import { muskelgruppen, type Muskelgruppe } from '../../muskelgruppen'
import Blatt from '../../ui/Blatt'
import Icon from '../../ui/Icon'
import { useMeldung } from '../../ui/Meldung'
import BilderFeld, { type NeuesBild } from './BilderFeld'

type Props = { uebung?: Uebung; onSchliessen: () => void; onGespeichert?: (id: string) => void }

export default function UebungBlatt({ uebung, onSchliessen, onGespeichert }: Props) {
  const { uid, uebungen, sichere, sichereBilder } = useDaten()
  const melde = useMeldung()
  const [name, setName] = useState(uebung?.name ?? '')
  const [kategorie, setKategorie] = useState<Kategorie>(uebung?.kategorie ?? 'Kraft')
  const [hauptmuskeln, setHauptmuskeln] = useState(uebung?.hauptmuskeln ?? [])
  const [hilfsmuskeln, setHilfsmuskeln] = useState(uebung?.hilfsmuskeln ?? [])
  const [anleitung, setAnleitung] = useState(uebung?.anleitung ?? '')
  const vorhandene = useBilder(uebung?.id)
  const [entfernt, setEntfernt] = useState<string[]>([])
  const [neueBilder, setNeueBilder] = useState<NeuesBild[]>([])
  const [bilderLaden, setBilderLaden] = useState(false)
  const [fehler, setFehler] = useState('')
  const behalten = vorhandene.bilder.filter((b) => !entfernt.includes(b.id))
  const istKraft = kategorie === 'Kraft'

  function speichern(event: FormEvent) {
    event.preventDefault()
    const neuerName = name.trim()
    if (!neuerName) {
      setFehler('Gib der Übung einen Namen.')
      return
    }
    const vorhanden = uebungen.find((u) => u.id !== uebung?.id && u.name.toLowerCase() === neuerName.toLowerCase())
    if (vorhanden) {
      setFehler(`«${vorhanden.name}» gibt es bereits unter ${vorhanden.kategorie}.`)
      return
    }
    const id = sichere(
      'uebungen',
      {
        name: neuerName,
        kategorie,
        hauptmuskeln: istKraft ? hauptmuskeln : [],
        hilfsmuskeln: istKraft ? hilfsmuskeln : [],
        anleitung: anleitung.trim() || undefined,
        ownerUid: uid,
        archiviert: false,
      },
      uebung?.id,
    )
    // Neue Bilder füllen die freien Plätze, was danach noch entfernt ist, wird gelöscht
    const frei = bildPlaetze.filter((platz) => !behalten.some((b) => b.id === platz))
    const belegt = neueBilder.slice(0, frei.length).map((b, i) => ({ platz: frei[i], inhalt: b.daten }))
    const leer = entfernt.filter((platz) => !belegt.some((b) => b.platz === platz))
    sichereBilder(id, [...belegt, ...leer.map((platz) => ({ platz, inhalt: null }))])
    melde('Übung gespeichert')
    onSchliessen()
    onGespeichert?.(id)
  }

  return (
    <Blatt titel={uebung ? 'Übung bearbeiten' : 'Neue Übung'} onSchliessen={onSchliessen}>
      <form onSubmit={speichern} noValidate>
        <label className="feld">
          <span>Name</span>
          <input
            className="eingabe"
            type="text"
            data-fokus
            value={name}
            maxLength={60}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="segmente" role="group" aria-label="Kategorie">
          {kategorien.toReversed().map((k) => (
            <button key={k} type="button" aria-pressed={kategorie === k} onClick={() => setKategorie(k)}>
              {k}
            </button>
          ))}
        </div>
        {istKraft && (
          <>
            <Muskeln titel="Hauptmuskeln" gewaehlt={hauptmuskeln} gesperrt={hilfsmuskeln} onChange={setHauptmuskeln} />
            <Muskeln titel="Hilfsmuskeln" gewaehlt={hilfsmuskeln} gesperrt={hauptmuskeln} onChange={setHilfsmuskeln} />
          </>
        )}
        <label className="feld">
          <span>Anleitung und Tipps (optional)</span>
          <textarea rows={4} maxLength={2000} value={anleitung} onChange={(event) => setAnleitung(event.target.value)} />
        </label>
        <BilderFeld
          bilder={[...behalten, ...neueBilder]}
          gesperrt={!vorhandene.aktuell}
          onNeu={(neue) => setNeueBilder((alt) => [...alt, ...neue])}
          onEntfernen={(id) => {
            if (neueBilder.some((b) => b.id === id)) setNeueBilder((alt) => alt.filter((b) => b.id !== id))
            else setEntfernt((alt) => [...alt, id])
          }}
          onLaedt={setBilderLaden}
        />
        <p className="neben">Übungen sehen alle Nutzer. Ändern und löschen kannst nur du sie.</p>
        <div className="blatt-fuss">
          {fehler && (
            <p className="problem" role="alert">
              <Icon name="achtung" groesse={20} />
              {fehler}
            </p>
          )}
          <button type="submit" className="knopf knopf-haupt knopf-breit" disabled={bilderLaden}>
            Speichern
          </button>
        </div>
      </form>
    </Blatt>
  )
}

type MuskelnProps = {
  titel: string
  gewaehlt: Muskelgruppe[]
  gesperrt: Muskelgruppe[]
  onChange: (muskeln: Muskelgruppe[]) => void
}

function Muskeln({ titel, gewaehlt, gesperrt, onChange }: MuskelnProps) {
  return (
    <fieldset className="feld">
      <legend>{titel}</legend>
      <div className="chips">
        {muskelgruppen.map((m) => (
          <button
            key={m}
            type="button"
            className="chip"
            aria-pressed={gewaehlt.includes(m)}
            disabled={gesperrt.includes(m)}
            onClick={() => onChange(gewaehlt.includes(m) ? gewaehlt.filter((x) => x !== m) : [...gewaehlt, m])}
          >
            {m}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
