import { useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { auth } from '../firebase'

// Vom Benutzer selbst abgebrochen, kein Fehler
const abgebrochen = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

export default function Login() {
  const [fehler, setFehler] = useState('')

  async function anmelden() {
    setFehler('')
    try {
      await signInWithPopup(auth, new GoogleAuthProvider())
    } catch (e) {
      const code = e instanceof FirebaseError ? e.code : ''
      if (abgebrochen.includes(code)) return
      console.error(e)
      setFehler(
        code === 'auth/popup-blocked'
          ? 'Der Browser hat das Anmeldefenster blockiert. Bitte Pop-ups für diese Seite erlauben.'
          : 'Die Anmeldung hat nicht geklappt. Bitte versuche es erneut.',
      )
    }
  }

  return (
    <>
      <h1>Anmelden</h1>
      <section className="karte">
        <button type="button" onClick={anmelden}>Mit Google anmelden</button>
        {fehler && <p className="fehler" role="alert">{fehler}</p>}
      </section>
    </>
  )
}
