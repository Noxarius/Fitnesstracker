import { useEffect, useState } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { auth } from './firebase'

// undefined: wird noch geprüft, null: nicht angemeldet
export function useBenutzer() {
  const [benutzer, setBenutzer] = useState<User | null | undefined>(undefined)
  useEffect(() => onAuthStateChanged(auth, setBenutzer), [])
  return benutzer
}
