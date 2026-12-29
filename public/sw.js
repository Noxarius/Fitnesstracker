// Räumt den Service Worker der früheren App ab, die unter derselben Adresse lief.
// Browser, die ihn noch haben, holen diese Datei bei der nächsten Update-Prüfung,
// löschen den alten Speicher, melden ihn ab und laden die neue App.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key)
      await self.registration.unregister()
      for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url)
    })(),
  )
})
