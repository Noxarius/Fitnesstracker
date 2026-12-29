import type { LaufendesTraining } from './modell'

// Das laufende Training liegt im localStorage: sofort gesichert, auch ohne Netz
export const laufendSchluessel = (uid: string) => `laufendes-training-${uid}`

export function ladeLaufend(uid: string): LaufendesTraining | null {
  try {
    const training = JSON.parse(localStorage.getItem(laufendSchluessel(uid)) ?? 'null')
    return Array.isArray(training?.eintraege) ? training : null
  } catch {
    return null
  }
}

// false, wenn der Browser nichts speichern lässt
export function sichereLaufend(uid: string, training: LaufendesTraining | null) {
  try {
    if (training) localStorage.setItem(laufendSchluessel(uid), JSON.stringify(training))
    else localStorage.removeItem(laufendSchluessel(uid))
    return true
  } catch {
    return false
  }
}
