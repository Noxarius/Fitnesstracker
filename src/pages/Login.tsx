import { useState } from 'react'
import { Link } from 'react-router'
import { FirebaseError } from 'firebase/app'
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth } from '../firebase'
import Foto from '../ui/Foto'
import Icon from '../ui/Icon'

// Vom Benutzer selbst abgebrochen, kein Fehler
const abgebrochen = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

const meldungen: Record<string, string> = {
  'auth/popup-blocked': 'Der Browser hat das Anmeldefenster blockiert. Erlaube Pop-ups für diese Seite.',
  'auth/network-request-failed': 'Keine Verbindung. Prüfe dein Internet und versuche es erneut.',
}

export default function Login() {
  const [fehler, setFehler] = useState('')
  const [laeuft, setLaeuft] = useState(false)

  async function anmelden() {
    setFehler('')
    setLaeuft(true)
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (e) {
      const code = e instanceof FirebaseError ? e.code : ''
      if (abgebrochen.includes(code)) return
      console.error(e)
      setFehler(meldungen[code] ?? 'Die Anmeldung hat nicht geklappt. Bitte versuche es erneut.')
    } finally {
      setLaeuft(false)
    }
  }

  return (
    <main className="login">
      <Foto name="login" sizes="100vw" />
      <div className="login-inhalt">
        <h1>Fitnesstracker</h1>
        <p>Trainings erfassen, Fortschritt sehen.</p>
        {fehler && (
          <p className="problem" role="alert">
            <Icon name="achtung" groesse={20} />
            {fehler}
          </p>
        )}
        <button type="button" className="knopf knopf-haupt knopf-breit" disabled={laeuft} onClick={anmelden}>
          Mit Google anmelden
        </button>
        <div className="login-links">
          <Link to="/datenschutz">Datenschutz</Link>
          <Link to="/impressum">Impressum</Link>
        </div>
      </div>
    </main>
  )
}
