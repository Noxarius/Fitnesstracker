import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { mehrzahl, useDaten } from '../../daten'
import Icon from '../../ui/Icon'
import { Kopf } from '../../ui/Seite'
import { uebungInfo, useUebungsFilter } from '../../ui/UebungsWahl'
import UebungBlatt from './UebungBlatt'

export default function Uebungen() {
  const { uebungen } = useDaten()
  const navigate = useNavigate()
  const { treffer, felder } = useUebungsFilter(uebungen)
  const [neu, setNeu] = useState(false)

  return (
    <>
      <Kopf titel="Übungen" foto="uebungen" />
      {felder}
      <p className="nur-vorlesen" role="status">
        {mehrzahl(treffer.length, 'Übung', 'Übungen')}
      </p>
      <ul className="liste">
        {treffer.map((u) => (
          <li key={u.id}>
            <Link to={`/uebungen/${u.id}`} className="zeile">
              <span className="zeile-text">
                <strong>{u.name}</strong>
                <small>{uebungInfo(u)}</small>
              </span>
              <Icon name="weiter" />
            </Link>
          </li>
        ))}
      </ul>
      {treffer.length === 0 && (
        <p className="neben">Keine passende Übung gefunden. Über das Plus kannst du sie selbst erfassen.</p>
      )}
      <button type="button" className="schwebend" aria-label="Neue Übung" onClick={() => setNeu(true)}>
        <Icon name="plus" groesse={28} />
      </button>
      {neu && <UebungBlatt onSchliessen={() => setNeu(false)} onGespeichert={(id) => navigate(`/uebungen/${id}`)} />}
    </>
  )
}
