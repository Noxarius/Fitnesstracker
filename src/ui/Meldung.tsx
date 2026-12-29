import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

type Inhalt = { text: string; rueckgaengig?: () => void }

const MeldungContext = createContext<(text: string, rueckgaengig?: () => void) => void>(() => {})

export const useMeldung = () => useContext(MeldungContext)

// Kurze Rückmeldung über der Navigation, wahlweise mit «Rückgängig»
export function MeldungProvider({ children }: { children: ReactNode }) {
  const [meldung, setMeldung] = useState<Inhalt | null>(null)
  const melde = useCallback((text: string, rueckgaengig?: () => void) => setMeldung({ text, rueckgaengig }), [])

  useEffect(() => {
    if (!meldung) return
    const timer = setTimeout(() => setMeldung(null), meldung.rueckgaengig ? 7000 : 4000)
    return () => clearTimeout(timer)
  }, [meldung])

  return (
    <MeldungContext value={melde}>
      {children}
      <div className="meldung-platz" role="status">
        {meldung && (
          <div className="meldung">
            <span>{meldung.text}</span>
            {meldung.rueckgaengig && (
              <button
                type="button"
                onClick={() => {
                  meldung.rueckgaengig?.()
                  setMeldung(null)
                }}
              >
                Rückgängig
              </button>
            )}
          </div>
        )}
      </div>
    </MeldungContext>
  )
}
