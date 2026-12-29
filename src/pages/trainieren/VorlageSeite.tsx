import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { satzProblem, useDaten, zuEintrag, zuEntwurf, type Vorlage } from '../../daten'
import Eintraege from '../../ui/Eintraege'
import Icon from '../../ui/Icon'
import { useMeldung } from '../../ui/Meldung'
import { Unterkopf } from '../../ui/Seite'
import { useUngespeichert } from '../../ui/Ungespeichert'
import NichtGefunden from '../NichtGefunden'

export default function VorlageSeite() {
  const { id } = useParams()
  const { vorlagen } = useDaten()
  const vorlage = vorlagen.find((v) => v.id === id)
  if (!vorlage && id !== 'neu') return <NichtGefunden />
  return <Formular key={id} vorlage={vorlage} />
}

function Formular({ vorlage }: { vorlage?: Vorlage }) {
  const { vorlagen, findeUebung, sichere, entferne } = useDaten()
  const melde = useMeldung()
  const navigate = useNavigate()
  const [name, setName] = useState(vorlage?.name ?? '')
  const [eintraege, setEintraege] = useState(() => (vorlage?.eintraege ?? []).map(zuEntwurf))
  const [geaendert, setGeaendert] = useState(false)
  const [fehler, setFehler] = useState('')
  const { nachfrage, freigeben } = useUngespeichert(geaendert)

  function pruefe() {
    const gesucht = name.trim().toLowerCase()
    if (!gesucht) return 'Gib der Vorlage einen Namen.'
    if (vorlagen.some((v) => v.id !== vorlage?.id && v.name.toLowerCase() === gesucht)) {
      return `Eine Vorlage «${name.trim()}» gibt es bereits.`
    }
    if (eintraege.length === 0) return 'Füge mindestens eine Übung hinzu.'
    for (const e of eintraege) {
      const problem = e.saetze.map(satzProblem).find(Boolean)
      if (problem) return `${findeUebung(e.uebungId).name}: ${problem}`
    }
    return ''
  }

  function speichern(event: FormEvent) {
    event.preventDefault()
    const problem = pruefe()
    setFehler(problem)
    if (problem) return
    sichere('vorlagen', { name: name.trim(), eintraege: eintraege.map(zuEintrag) }, vorlage?.id)
    freigeben()
    melde('Vorlage gespeichert')
    navigate('/trainieren')
  }

  function loeschen() {
    if (!vorlage) return
    const { id, ...inhalt } = vorlage
    entferne('vorlagen', id)
    freigeben()
    melde(`Vorlage «${vorlage.name}» gelöscht`, () => sichere('vorlagen', inhalt, id))
    navigate('/trainieren')
  }

  return (
    <form onSubmit={speichern} noValidate>
      <Unterkopf titel={vorlage ? 'Vorlage bearbeiten' : 'Neue Vorlage'} zurueck="/trainieren">
        {vorlage && (
          <button type="button" className="knopf-icon" aria-label="Vorlage löschen" onClick={loeschen}>
            <Icon name="papierkorb" />
          </button>
        )}
      </Unterkopf>
      <label className="feld">
        <span>Name</span>
        <input
          className="eingabe"
          type="text"
          value={name}
          maxLength={60}
          autoComplete="off"
          placeholder="z. B. Ganzkörper"
          onChange={(event) => {
            setName(event.target.value)
            setGeaendert(true)
          }}
        />
      </label>
      <p className="neben feld-hinweis">Das Gewicht ist der Startwert. Danach gelten die Werte vom letzten Training.</p>
      <Eintraege
        eintraege={eintraege}
        onChange={(neu) => {
          setEintraege(neu)
          setGeaendert(true)
        }}
      />
      <div className="fuss-klebt">
        {fehler && (
          <p className="problem" role="alert">
            <Icon name="achtung" groesse={20} />
            {fehler}
          </p>
        )}
        <button type="submit" className="knopf knopf-haupt knopf-breit">
          Speichern
        </button>
      </div>
      {nachfrage}
    </form>
  )
}
