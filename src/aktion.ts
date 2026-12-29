import { useState } from 'react'

// Führt Speichern oder Löschen aus und merkt sich, ob es läuft oder fehlgeschlagen ist
export function useAktion() {
  const [laeuft, setLaeuft] = useState(false)
  const [fehler, setFehler] = useState('')

  async function ausfuehren(aktion: () => Promise<unknown>) {
    setLaeuft(true)
    setFehler('')
    try {
      await aktion()
      return true
    } catch (e) {
      console.error(e)
      setFehler('Das hat nicht geklappt. Bitte versuche es erneut.')
      return false
    } finally {
      setLaeuft(false)
    }
  }

  return { laeuft, fehler, setFehler, ausfuehren }
}
