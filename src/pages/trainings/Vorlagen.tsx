import { useState, type FormEvent } from 'react'
import { useAktion } from '../../aktion'
import { formatSaetze, useDaten, zuEintrag, zuEntwurf, type Vorlage } from '../../daten'
import EintraegeEditor from '../../EintraegeEditor'
import Knoepfe from '../../Knoepfe'

export default function Vorlagen() {
  const { vorlagen, findeUebung, loeschen } = useDaten()
  const [bearbeitet, setBearbeitet] = useState<Vorlage | null>(null)
  // Neuer Schlüssel = leeres Formular
  const [runde, setRunde] = useState(0)

  function fertig() {
    setBearbeitet(null)
    setRunde(runde + 1)
  }

  return (
    <>
      <VorlageFormular key={bearbeitet?.id ?? runde} vorlage={bearbeitet} onFertig={fertig} />

      <section className="kategorie">
        <h2>Meine Vorlagen</h2>
        {vorlagen.length === 0 && <p>Noch keine Vorlage erfasst.</p>}
        <ul className="kartenraster">
          {vorlagen.map((v) => (
            <li className="karte" key={v.id}>
              <h3>{v.name}</h3>
              {v.eintraege.map((e) => (
                <p key={e.uebungId}>
                  {findeUebung(e.uebungId).name}
                  {e.saetze && `: ${formatSaetze(e.saetze).join(', ')}`}
                </p>
              ))}
              <Knoepfe
                name={`Vorlage «${v.name}»`}
                onBearbeiten={() => {
                  setBearbeitet(v)
                  window.scrollTo(0, 0)
                }}
                onLoeschen={async () => {
                  await loeschen('vorlagen', v.id)
                  if (bearbeitet?.id === v.id) fertig()
                }}
              />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

type FormularProps = { vorlage: Vorlage | null; onFertig: () => void }

function VorlageFormular({ vorlage, onFertig }: FormularProps) {
  const { vorlagen, speichern } = useDaten()
  const [name, setName] = useState(vorlage?.name ?? '')
  const [eintraege, setEintraege] = useState(() => (vorlage?.eintraege ?? []).map(zuEntwurf))
  const { laeuft, fehler, setFehler, ausfuehren } = useAktion()

  async function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const neuerName = name.trim()

    if (!neuerName) {
      setFehler('Bitte einen Namen eintragen.')
      return
    }
    if (vorlagen.some((v) => v.id !== vorlage?.id && v.name.toLowerCase() === neuerName.toLowerCase())) {
      setFehler(`Eine Vorlage «${neuerName}» gibt es bereits.`)
      return
    }
    if (eintraege.length === 0) {
      setFehler('Bitte mindestens eine Übung hinzufügen.')
      return
    }

    const daten = { name: neuerName, eintraege: eintraege.map(zuEintrag) }
    if (await ausfuehren(() => speichern('vorlagen', daten, vorlage?.id))) onFertig()
  }

  return (
    <section className="karte">
      <h2>{vorlage ? 'Vorlage bearbeiten' : 'Neue Vorlage'}</h2>
      <p>Das Gewicht ist der Startwert. Danach gilt jeweils das Gewicht vom letzten Training.</p>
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
        <EintraegeEditor eintraege={eintraege} onChange={setEintraege} />
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
        <div className="knoepfe">
          <button type="submit" disabled={laeuft}>
            {vorlage ? 'Änderungen speichern' : 'Vorlage speichern'}
          </button>
          {vorlage && (
            <button type="button" className="sekundaer" disabled={laeuft} onClick={onFertig}>
              Abbrechen
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
