import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from 'firebase/firestore'
import { auth, db } from './firebase'
import { sichereInsights } from './insights'
import { sichereLaufend } from './laufend'

// undefined: wird noch geprüft, null: nicht angemeldet
export function useBenutzer() {
  const [benutzer, setBenutzer] = useState<User | null | undefined>(undefined)
  useEffect(() => onAuthStateChanged(auth, setBenutzer), [])
  return benutzer
}

// true, sobald der Server alles bestätigt hat, false nach drei Sekunden ohne Antwort
export function allesUebertragen() {
  return Promise.race([
    waitForPendingWrites(db).then(() => true),
    new Promise<boolean>((fertig) => setTimeout(() => fertig(false), 3000)),
  ])
}

// Meldet ab und entfernt die persönlichen Daten von diesem Gerät
export async function abmelden(uid: string) {
  await signOut(auth)
  sichereLaufend(uid, null)
  sichereInsights(uid, null)
  await terminate(db)
  try {
    await clearIndexedDbPersistence(db)
  } catch (e) {
    // Gelingt nicht, solange die App in einem zweiten Tab offen ist
    console.warn(e)
  }
  // Firestore ist beendet, darum frisch starten
  window.location.replace('/')
}
