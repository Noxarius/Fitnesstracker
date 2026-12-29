import { useSyncExternalStore } from 'react'

// Chrome und Edge melden so, dass die App installiert werden kann
type InstallEvent = Event & { prompt: () => Promise<unknown> }

let ereignis: InstallEvent | null = null
const hoerer = new Set<() => void>()
const setze = (neu: InstallEvent | null) => {
  ereignis = neu
  hoerer.forEach((h) => h())
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  setze(event as InstallEvent)
})
window.addEventListener('appinstalled', () => setze(null))

export function useInstallation() {
  return useSyncExternalStore(
    (h) => {
      hoerer.add(h)
      return () => hoerer.delete(h)
    },
    () => ereignis,
  )
}

export const istInstalliert = () => window.matchMedia('(display-mode: standalone)').matches
