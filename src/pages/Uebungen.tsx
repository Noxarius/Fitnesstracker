import { useState, type FormEvent } from 'react'
import { useAktion } from '../aktion'
import Anleitung from '../Anleitung'
import { kategorien, useDaten, type Kategorie, type Uebung } from '../daten'
import Knoepfe from '../Knoepfe'
import Muskelauswahl from '../Muskelauswahl'

export default function Uebungen() {
  const { uid, uebungen, speichern } = useDaten()
  const [bearbeitet, setBearbeitet] = useState<Uebung | null>(null)
  // Neuer Schlüssel = leeres Formular
  const [runde, setRunde] = useState(0)

  function fertig() {
    setBearbeitet(null)
    setRunde(runde + 1)
  }

  // Nur ausblenden, damit bestehende Trainings die Übung behalten
  async function loeschen({ id, ...daten }: Uebung) {
    await speichern('uebungen', { ...daten, archiviert: true }, id)
    if (bearbeitet?.id === id) fertig()
  }

  return (
    <>
      <h1>Übungen</h1>

      <UebungFormular key={bearbeitet?.id ?? runde} uebung={bearbeitet} onFertig={fertig} />

      {kategorien.map((k) => (
        <section className="kategorie" key={k}>
          <h2>{k}</h2>
          <ul className="kartenraster">
            {uebungen
              .filter((u) => u.kategorie === k)
              .map((u) => (
                <li className="karte" key={u.id}>
                  <h3>{u.name}</h3>
                  {u.hauptmuskeln.length > 0 && <p>Haupt: {u.hauptmuskeln.join(', ')}</p>}
                  {u.hilfsmuskeln.length > 0 && <p>Hilfs: {u.hilfsmuskeln.join(', ')}</p>}
                  <Anleitung text={u.anleitung} />
                  {u.ownerUid === uid && (
                    <Knoepfe
                      name={`Übung «${u.name}»`}
                      onBearbeiten={() => {
                        setBearbeitet(u)
                        window.scrollTo(0, 0)
                      }}
                      onLoeschen={() => loeschen(u)}
                    />
                  )}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  )
}

type FormularProps = { uebung: Uebung | null; onFertig: () => void }

function UebungFormular({ uebung, onFertig }: FormularProps) {
  const { uid, uebungen, speichern } = useDaten()
  const [name, setName] = useState(uebung?.name ?? '')
  const [kategorie, setKategorie] = useState<Kategorie>(uebung?.kategorie ?? 'Ausdauer')
  const [hauptmuskeln, setHauptmuskeln] = useState(uebung?.hauptmuskeln ?? [])
  const [hilfsmuskeln, setHilfsmuskeln] = useState(uebung?.hilfsmuskeln ?? [])
  const [anleitung, setAnleitung] = useState(uebung?.anleitung ?? '')
  const { laeuft, fehler, setFehler, ausfuehren } = useAktion()

  async function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const neuerName = name.trim()

    if (!neuerName) {
      setFehler('Bitte einen Namen eintragen.')
      return
    }
    const vorhanden = uebungen.find(
      (u) => u.id !== uebung?.id && u.name.toLowerCase() === neuerName.toLowerCase(),
    )
    if (vorhanden) {
      setFehler(`«${vorhanden.name}» gibt es bereits unter ${vorhanden.kategorie}.`)
      return
    }

    const istKraft = kategorie === 'Kraft'
    const daten = {
      name: neuerName,
      kategorie,
      hauptmuskeln: istKraft ? hauptmuskeln : [],
      hilfsmuskeln: istKraft ? hilfsmuskeln : [],
      anleitung: anleitung.trim() || undefined,
      ownerUid: uid,
      archiviert: false,
    }
    if (await ausfuehren(() => speichern('uebungen', daten, uebung?.id))) onFertig()
  }

  return (
    <section className="karte">
      <h2>{uebung ? 'Übung bearbeiten' : 'Übung hinzufügen'}</h2>
      <p>Übungen sind für alle Nutzer sichtbar. Ändern und löschen kannst nur du deine eigenen.</p>
      <form onSubmit={absenden}>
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
        <label className="textfeld">
          <span>Anleitung und Tipps für korrekte Ausführung (optional)</span>
          <textarea
            rows={5}
            maxLength={2000}
            value={anleitung}
            onChange={(event) => setAnleitung(event.target.value)}
          />
        </label>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <div className="knoepfe">
          <button type="submit" disabled={laeuft}>
            {uebung ? 'Änderungen speichern' : 'Hinzufügen'}
          </button>
          {uebung && (
            <button type="button" className="sekundaer" disabled={laeuft} onClick={onFertig}>
              Abbrechen
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
