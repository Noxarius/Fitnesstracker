import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'
import Blatt from './Blatt'

// Fragt nach, bevor ungespeicherte Änderungen beim Verlassen der Seite verloren gehen
export function useUngespeichert(geaendert: boolean) {
  const freigegeben = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      geaendert && !freigegeben.current && currentLocation.pathname !== nextLocation.pathname,
  )

  useEffect(() => {
    if (!geaendert) return
    const warnen = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warnen)
    return () => window.removeEventListener('beforeunload', warnen)
  }, [geaendert])

  const nachfrage = blocker.state === 'blocked' && (
    <Blatt titel="Änderungen nicht gespeichert" onSchliessen={() => blocker.reset()}>
      <p>Verlässt du die Seite, gehen deine Änderungen verloren.</p>
      <div className="aktionen">
        <button type="button" className="knopf knopf-haupt" onClick={() => blocker.reset()}>
          Weiter bearbeiten
        </button>
        <button type="button" className="knopf" onClick={() => blocker.proceed()}>
          Änderungen verwerfen
        </button>
      </div>
    </Blatt>
  )
  // Vor dem Navigieren nach Speichern oder Löschen aufrufen
  const freigeben = () => {
    freigegeben.current = true
  }
  return { nachfrage, freigeben }
}
