import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'
import config from '../firebase-web-config.json'

const app = initializeApp(config)

export const auth = getAuth(app)
auth.languageCode = 'de'

export const db = initializeFirestore(app, {
  // Optionale Felder ohne Wert werden weggelassen statt abgelehnt
  ignoreUndefinedProperties: true,
  // Kopie auf dem Gerät, damit Lesen und Speichern auch ohne Netz gehen
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

// Nur für die automatischen Tests (vite --mode emulator), fehlt im normalen Build
if (import.meta.env.MODE === 'emulator') {
  const { verbindeEmulator } = await import('../tests/emulator')
  verbindeEmulator(auth, db)
}
