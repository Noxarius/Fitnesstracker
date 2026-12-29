import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { initializeFirestore } from 'firebase/firestore'
import config from '../firebase-web-config.json'

const app = initializeApp(config)

export const auth = getAuth(app)
auth.languageCode = 'de'

// Optionale Felder ohne Wert werden weggelassen statt abgelehnt
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
