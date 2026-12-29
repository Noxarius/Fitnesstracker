import { connectAuthEmulator, GoogleAuthProvider, signInWithCredential, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, type Firestore } from 'firebase/firestore'

// Leitet die App auf die lokalen Emulatoren um und erlaubt die Anmeldung ohne Google-Fenster
export function verbindeEmulator(auth: Auth, db: Firestore) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
  Object.assign(window, {
    testAnmelden: (name: string) =>
      signInWithCredential(
        auth,
        GoogleAuthProvider.credential(JSON.stringify({ sub: name, email: `${name}@example.com`, name, email_verified: true })),
      ),
  })
}
