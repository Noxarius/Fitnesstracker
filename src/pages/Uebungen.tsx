import { useState, type FormEvent } from 'react'
import { kategorien, useDaten, type Kategorie, type Uebung } from '../daten'
import Muskelauswahl from '../Muskelauswahl'
import type { Muskelgruppe } from '../muskelgruppen'

export default function Uebungen() {
  const { uebungen, setUebungen } = useDaten()
  const [name, setName] = useState('')
  const [kategorie, setKategorie] = useState<Kategorie>('Ausdauer')
  const [hauptmuskeln, setHauptmuskeln] = useState<Muskelgruppe[]>([])
  const [hilfsmuskeln, setHilfsmuskeln] = useState<Muskelgruppe[]>([])
  const [fehler, setFehler] = useState('')

  function hinzufuegen(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const neuerName = name.trim()

    if (!neuerName) {
      setFehler('Bitte einen Namen eintragen.')
      return
    }
    const vorhanden = uebungen.find((u) => u.name.toLowerCase() === neuerName.toLowerCase())
    if (vorhanden) {
      setFehler(`«${vorhanden.name}» gibt es bereits unter ${vorhanden.kategorie}.`)
      return
    }

    const neu: Uebung =
      kategorie === 'Kraft'
        ? { name: neuerName, kategorie, hauptmuskeln, hilfsmuskeln }
        : { name: neuerName, kategorie }
    setUebungen([...uebungen, neu])
    setName('')
    setHauptmuskeln([])
    setHilfsmuskeln([])
    setFehler('')
  }

  return (
    <>
      <h1>Übungen</h1>

      <section className="karte">
        <h2>Übung hinzufügen</h2>
        <form onSubmit={hinzufuegen}>
          <label className="textfeld">
            <span>Name</span>
            <input
              type="text"
              value={name}
              maxLength={60}
              autoComplete="off"
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <fieldset className="auswahl">
            <legend>Kategorie</legend>
            {kategorien.map((k) => (
              <label key={k}>
                <input
                  type="radio"
                  name="kategorie"
                  checked={kategorie === k}
                  onChange={() => setKategorie(k)}
                />
                {k}
              </label>
            ))}
          </fieldset>
          {kategorie === 'Kraft' && (
            <>
              <Muskelauswahl
                titel="Hauptmuskelgruppen"
                ausgewaehlt={hauptmuskeln}
                gesperrt={hilfsmuskeln}
                onChange={setHauptmuskeln}
              />
              <Muskelauswahl
                titel="Hilfsmuskelgruppen"
                ausgewaehlt={hilfsmuskeln}
                gesperrt={hauptmuskeln}
                onChange={setHilfsmuskeln}
              />
            </>
          )}
          {fehler && <p className="fehler" role="alert">{fehler}</p>}
          <button type="submit">Hinzufügen</button>
        </form>
      </section>

      {kategorien.map((k) => (
        <section className="kategorie" key={k}>
          <h2>{k}</h2>
          <ul className="kartenraster">
            {uebungen
              .filter((u) => u.kategorie === k)
              .map((u) => (
                <li className="karte" key={u.name}>
                  <h3>{u.name}</h3>
                  {!!u.hauptmuskeln?.length && <p>Haupt: {u.hauptmuskeln.join(', ')}</p>}
                  {!!u.hilfsmuskeln?.length && <p>Hilfs: {u.hilfsmuskeln.join(', ')}</p>}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  )
}
