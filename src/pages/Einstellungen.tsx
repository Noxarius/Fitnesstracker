import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import Platzhalter from '../Platzhalter'

export default function Einstellungen() {
  return (
    <>
      <h1>Einstellungen</h1>
      <Platzhalter titel="Profil" text="Hier kannst du später deine Angaben bearbeiten." />
      <Platzhalter titel="App" text="Hier folgen später die App-Einstellungen." />
      <section className="karte">
        <h2>Konto</h2>
        <p>Angemeldet als {auth.currentUser?.email}</p>
        <button type="button" onClick={() => signOut(auth)}>Abmelden</button>
      </section>
    </>
  )
}
