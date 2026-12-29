import { useState, type FormEvent } from 'react'
import { formatSaetze, useDaten, zuEintrag, type EintragEntwurf } from '../../daten'
import EintraegeEditor from '../../EintraegeEditor'

export default function Vorlagen() {
  const { vorlagen, setVorlagen } = useDaten()
  const [name, setName] = useState('')
  const [eintraege, setEintraege] = useState<EintragEntwurf[]>([])
  const [fehler, setFehler] = useState('')

  function speichern(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const neuerName = name.trim()

    if (!neuerName) {
      setFehler('Bitte einen Namen eintragen.')
      return
    }
    if (vorlagen.some((v) => v.name.toLowerCase() === neuerName.toLowerCase())) {
      setFehler(`Eine Vorlage «${neuerName}» gibt es bereits.`)
      return
    }
    if (eintraege.length === 0) {
      setFehler('Bitte mindestens eine Übung hinzufügen.')
      return
    }

    setVorlagen([...vorlagen, { name: neuerName, eintraege: eintraege.map(zuEintrag) }])
    setName('')
    setEintraege([])
    setFehler('')
  }

  return (
    <>
      <section className="karte">
        <h2>Neue Vorlage</h2>
        <p>Das Gewicht ist der Startwert. Danach gilt jeweils das Gewicht vom letzten Training.</p>
        <form onSubmit={speichern}>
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
          <EintraegeEditor eintraege={eintraege} onChange={setEintraege} />
          {fehler && <p className="fehler" role="alert">{fehler}</p>}
          <button type="submit">Vorlage speichern</button>
        </form>
      </section>

      <section className="kategorie">
        <h2>Meine Vorlagen</h2>
        <ul className="kartenraster">
          {vorlagen.map((v) => (
            <li className="karte" key={v.name}>
              <h3>{v.name}</h3>
              {v.eintraege.map((e) => (
                <p key={e.uebung}>
                  {e.uebung}
                  {e.saetze && `: ${formatSaetze(e.saetze).join(', ')}`}
                </p>
              ))}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
