import { useEffect, useRef, useState } from 'react'
import { formatPause, type LaufendesTraining } from '../daten'
import Icon from './Icon'

type Props = {
  pause: NonNullable<LaufendesTraining['pause']>
  onChange: (pause: LaufendesTraining['pause']) => void
}

// Nach dem Ende bleibt der Hinweis noch kurz stehen
const nachlauf = 60

// Zählt die Satzpause herunter. Rechnet mit der Uhrzeit, darum stimmt sie auch nach einem Neuladen
export default function Pause({ pause, onChange }: Props) {
  const [jetzt, setJetzt] = useState(Date.now)
  const rest = Math.ceil((pause.ende - jetzt) / 1000)
  const vorbei = rest <= 0
  const lief = useRef(false)

  useEffect(() => {
    const takt = setInterval(() => setJetzt(Date.now()), 250)
    return () => clearInterval(takt)
  }, [])

  useEffect(() => {
    if (vorbei && lief.current) navigator.vibrate?.([200, 100, 200])
    lief.current = !vorbei
  }, [vorbei])

  if (rest < -nachlauf) return null

  return (
    <div className="pause">
      <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, rest / pause.sekunden))})` }} />
      <span className="pause-text">
        {!vorbei && (
          <span role="timer">
            Pause <strong className="zahl">{formatPause(rest)}</strong>
          </span>
        )}
        <span role="status">{vorbei && <strong>Pause vorbei</strong>}</span>
      </span>
      {!vorbei && (
        <button
          type="button"
          className="knopf knopf-leise"
          aria-label="Pause um 30 Sekunden verlängern"
          onClick={() => onChange({ ende: pause.ende + 30_000, sekunden: Math.max(pause.sekunden, rest + 30) })}
        >
          +30 s
        </button>
      )}
      <button type="button" className="knopf-icon" aria-label="Pause beenden" onClick={() => onChange(undefined)}>
        <Icon name="schliessen" groesse={20} />
      </button>
    </div>
  )
}
