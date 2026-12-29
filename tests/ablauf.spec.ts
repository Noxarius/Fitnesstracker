import fs from 'fs'
import { auswertung, expect, fuelle, lies, test } from './hilfe'

const taste = (name: string | RegExp) => ({ name, exact: typeof name === 'string' })

test('Training mit 5 Übungen à 3 Sätzen: ein Tipp pro Satz, übersteht Neuladen und Funkloch', async ({ page, uid, context }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.getByRole('button', taste('Training starten')).tap()

  let tipps = 0
  for (let u = 0; u < 5; u++) {
    await expect(page.getByText(`Übung ${u + 1} von 5`)).toBeVisible()
    await expect(page.getByText(/Letztes Mal/)).toContainText('3 × 10 à')
    if (u === 1) {
      // Mehr Gewicht im ersten Satz gilt auch für die folgenden offenen
      await page.getByRole('button', taste('Satz 1: Gewicht in kg erhöhen')).tap()
      await expect(page.getByLabel('Satz 3: Gewicht in kg', { exact: true })).toHaveValue('47.5')
    }
    if (u === 2) {
      await context.setOffline(true)
      await page.reload()
      await expect(page.getByText('Übung 3 von 5')).toBeVisible()
    }
    for (const satz of [1, 2, 3]) {
      const haken = page.getByRole('button', taste(`Satz ${satz} erledigt`))
      await haken.tap()
      await expect(haken).toHaveAttribute('aria-pressed', 'true')
      // Muss ohne Scrollen erreichbar sein
      await expect(haken).toBeInViewport({ ratio: 1 })
      tipps++
    }
    if (u < 4) await page.getByRole('button', taste('Nächste Übung')).tap()
  }
  expect(tipps).toBe(15)

  await page.reload()
  await expect(page.getByRole('button', taste('Satz 3 erledigt'))).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', taste('Abschliessen')).tap()
  await expect(page.getByRole('heading', { name: 'Neuer Bestwert' })).toBeVisible()
  await expect(page.getByText('47.5 kg')).toBeVisible()
  await expect(page.locator('.kennzahlen')).toContainText('15')

  // Offline gespeichert, wird mit Netz übertragen
  expect((await lies(`users/${uid}/trainings`)).length).toBe(12)
  await context.setOffline(false)
  await expect.poll(async () => (await lies(`users/${uid}/trainings`)).length, { timeout: 25_000 }).toBe(13)
})

test('Freies Training: Übung wählen, direkte Eingabe, Ausdauer, offene Sätze, verwerfen', async ({ page, uid }) => {
  await fuelle(uid)
  await page.getByRole('link', taste('Trainieren')).tap()
  await page.getByRole('button', { name: /Freies Training/ }).tap()
  await page.getByRole('button', taste('Übung hinzufügen')).tap()
  await page.getByPlaceholder('Übung suchen').fill('legp')
  await page.getByRole('button', { name: new RegExp(`Legpress ${uid.slice(0, 4)}`) }).tap()

  const gewicht = page.getByLabel('Satz 1: Gewicht in kg', { exact: true })
  await gewicht.fill('')
  await page.getByRole('button', taste('Satz 1 erledigt')).tap()
  await expect(page.getByRole('alert')).toContainText('Gewicht')
  await gewicht.fill('110,5')
  await gewicht.press('Enter')
  await page.getByRole('button', taste('Satz 1 erledigt')).tap()
  await page.getByText('Notiz', { exact: true }).tap()
  await page.getByLabel(/Notiz zu/).fill('Sitz 4')

  await page.getByRole('button', taste('Übung hinzufügen')).tap()
  await page.getByRole('button', { name: /^Laufband/ }).tap()
  await expect(page.getByLabel('Dauer in Minuten', { exact: true })).toHaveValue('20')
  await page.getByRole('button', taste('Erledigt')).tap()

  // Auf anderen Seiten bleibt das Training erreichbar
  await page.getByRole('link', { name: /Training verlassen/ }).tap()
  await page.getByRole('link', taste('Körper')).tap()
  await page.getByRole('link', { name: /Training fortsetzen/ }).tap()

  await page.getByRole('button', taste('Abschliessen')).tap()
  await expect(page.getByRole('heading', { name: 'Noch nicht alles abgehakt' })).toBeVisible()
  await page.getByRole('button', taste('Trotzdem abschliessen')).tap()
  await page.getByRole('link', taste('Training ansehen')).tap()
  await expect(page.getByText('1 × 10 à 110.5 kg')).toBeVisible()
  await expect(page.getByText('«Sitz 4»')).toBeVisible()
  await expect(page.getByText('20 min · 3.5 km')).toBeVisible()

  await page.getByRole('link', taste('Trainieren')).tap()
  await page.getByRole('button', { name: /Freies Training/ }).tap()
  await page.getByRole('button', taste('Übersicht')).tap()
  await page.getByRole('button', taste('Training verwerfen')).tap()
  await page.getByRole('button', taste('Verwerfen')).tap()
  await expect(page.getByRole('heading', { name: 'Trainieren' })).toBeVisible()
  await page.getByRole('button', taste('Rückgängig')).tap()
  await expect(page.getByText('Womit fängst du an?')).toBeVisible()
})

test('Vorlage: anlegen, sortieren, Warnung bei Verlassen, löschen und zurückholen', async ({ page, uid }) => {
  await fuelle(uid)
  const kurz = uid.slice(0, 4)
  await page.getByRole('link', taste('Trainieren')).tap()
  await page.getByRole('link', taste('Neue Vorlage')).tap()
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('alert')).toContainText('Namen')
  await page.getByLabel('Name').fill('Beine')
  await page.getByRole('button', taste('Übungen hinzufügen')).tap()
  await page.getByRole('button', taste('Beinbeuger')).tap()
  await page.getByRole('button', { name: `Leg Curl ${kurz}` }).tap()
  await page.getByRole('button', { name: `Legpress ${kurz}` }).tap()
  await page.getByRole('button', taste('Fertig')).tap()
  await page.getByRole('button', taste(`Legpress ${kurz} nach oben`)).tap()

  await page.getByRole('link', taste('Zurück')).tap()
  await page.getByRole('button', taste('Weiter bearbeiten')).tap()
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByText(`Legpress ${kurz}, Leg Curl ${kurz}`)).toBeVisible()

  await page.getByRole('link', taste('Vorlage Beine bearbeiten')).tap()
  await page.getByRole('button', taste('Vorlage löschen')).tap()
  await expect(page.getByRole('heading', { name: 'Beine' })).toHaveCount(0)
  await page.getByRole('button', taste('Rückgängig')).tap()
  await expect(page.getByRole('heading', { name: 'Beine' })).toBeVisible()
})

test('Übung: anlegen, bearbeiten, löschen; fremde sind nicht änderbar', async ({ page, uid, browser }) => {
  const name = `Rudern ${uid.slice(0, 6)}`
  await page.getByRole('link', taste('Übungen')).tap()
  await page.getByRole('button', taste('Neue Übung')).tap()
  await page.getByLabel('Name').fill(name)
  await page.getByRole('group', { name: 'Hauptmuskeln' }).getByRole('button', taste('Rücken')).tap()
  await expect(page.getByRole('group', { name: 'Hilfsmuskeln' }).getByRole('button', taste('Rücken'))).toBeDisabled()
  await page.getByLabel(/Anleitung/).fill('Rücken gerade')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('heading', { name })).toBeVisible()
  await expect(page.getByText('Rücken gerade')).toBeVisible()

  const fremd = await (await browser.newContext()).newPage()
  const { anmelden } = await import('./hilfe')
  await fremd.goto('/')
  await expect(fremd.getByRole('button', { name: 'Mit Google anmelden' })).toBeVisible()
  await anmelden(fremd, `fremd${uid}`)
  await fremd.getByRole('link', taste('Übungen')).click()
  await fremd.getByRole('link', { name }).click()
  await expect(fremd.getByText('Rücken gerade')).toBeVisible()
  await expect(fremd.getByRole('button', taste('Bearbeiten'))).toHaveCount(0)

  await page.getByRole('button', taste('Bearbeiten')).tap()
  await page.getByLabel('Name').fill(`${name} neu`)
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(fremd.getByRole('heading', { name: `${name} neu` })).toBeVisible()
  await page.getByRole('button', taste('Löschen')).tap()
  await page.getByPlaceholder('Übung suchen').fill(name)
  await expect(page.getByText('Keine passende Übung')).toBeVisible()
  await page.getByRole('button', taste('Rückgängig')).tap()
  await expect(page.getByRole('link', { name: `${name} neu` })).toBeVisible()
})

test('Körperwerte: erfassen, prüfen, ändern, löschen und zurückholen', async ({ page, uid }) => {
  expect(uid).toBeTruthy()
  await page.getByRole('link', taste('Körper')).tap()
  await page.getByRole('button', taste('Werte erfassen')).tap()
  const gewicht = page.getByLabel('Körpergewicht', { exact: true })
  await expect(gewicht).toBeFocused()
  await gewicht.fill('800')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('alert')).toContainText('zwischen 1 und 500')
  await gewicht.fill('80,5')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('button', { name: /^Gewicht/ })).toContainText('80.5')

  await page.getByRole('button', taste('Werte erfassen')).tap()
  await expect(page.getByLabel('Körpergewicht', { exact: true })).toHaveAttribute('placeholder', '80.5')
  await page.getByRole('button', taste('Vital')).tap()
  await page.getByLabel('HRV von', { exact: true }).fill('40')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('alert')).toContainText('beide Werte')
  await page.getByLabel('HRV bis', { exact: true }).fill('62')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('button', { name: /^HRV 40–62/ }).first()).toBeVisible()

  await page.getByRole('button', { name: /80.5 kg/ }).last().tap()
  await page.getByRole('button', taste('Körpergewicht verringern')).tap()
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('button', { name: /^80.4 kg/ })).toBeVisible()
  await page.getByRole('button', { name: /^80.4 kg/ }).tap()
  await page.getByRole('button', taste('Löschen')).tap()
  await expect(page.getByRole('button', { name: /^80.4 kg/ })).toHaveCount(0)
  await page.getByRole('button', taste('Rückgängig')).tap()
  await expect(page.getByRole('button', { name: /^80.4 kg/ })).toBeVisible()
})

test('Verlauf: Training bearbeiten, löschen und zurückholen; alte Adressen', async ({ page, uid }) => {
  await fuelle(uid)
  await page.goto('/trainings/verlauf')
  await expect(page).toHaveURL('/verlauf')
  await page.locator('.zeile').first().tap()
  await page.getByRole('link', taste('Bearbeiten')).tap()
  await page.getByRole('button', { name: new RegExp(`^Chestpress`) }).first().tap()
  await page.getByLabel('Satz 1: Gewicht in kg', { exact: true }).fill('60')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByText('Dauer', { exact: true })).toHaveCount(0)
  // Eine Korrektur betrifft nur diesen Satz
  await expect(page.getByText('1 × 10 à 60 kg, 2 × 10 à 40 kg')).toBeVisible()
  await page.getByRole('button', taste('Löschen')).tap()
  await expect(page.locator('.zeile')).toHaveCount(11)
  await page.getByRole('button', taste('Rückgängig')).tap()
  await expect(page.locator('.zeile')).toHaveCount(12)
})

test('Abmelden warnt bei laufendem Training und räumt das Gerät auf', async ({ page, uid }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  await page.getByRole('button', taste('Training starten')).tap()
  await page.getByRole('link', { name: /Training verlassen/ }).tap()
  await page.getByRole('link', taste('Einstellungen')).tap()
  await page.getByRole('button', taste('Abmelden')).tap()
  await page.getByRole('button', taste('Abmelden und verwerfen')).tap()
  await expect(page.getByRole('button', { name: 'Mit Google anmelden' })).toBeVisible()
  // Die App lädt nach dem Aufräumen neu, darum wiederholt prüfen
  await expect(async () => {
    const reste = await page.evaluate(async () => [
      ...Object.keys(localStorage).filter((k) => k.startsWith('laufendes')),
      ...(await indexedDB.databases()).map((d) => d.name ?? '').filter((n) => n.startsWith('firestore/')),
    ])
    expect(reste).toEqual([])
  }).toPass({ timeout: 10_000 })
})

test('Lehnt der Server das Training ab, geht es nicht verloren', async ({ page, uid }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  await page.getByRole('button', taste('Training starten')).tap()
  await page.getByRole('button', taste('Satz 1 erledigt')).tap()
  // Ein zu langer Vorlagenname verstösst gegen die Regeln
  await page.evaluate((schluessel) => {
    const training = JSON.parse(localStorage.getItem(schluessel)!)
    training.vorlage.name = 'x'.repeat(600)
    localStorage.setItem(schluessel, JSON.stringify(training))
  }, `laufendes-training-${uid}`)
  await page.reload()
  await page.getByRole('button', taste('Übersicht')).tap()
  await page.getByRole('button', taste('Training abschliessen')).tap()
  await page.getByRole('button', taste('Trotzdem abschliessen')).tap()
  await expect(page.getByText(/Server hat das Training abgelehnt/)).toBeVisible()
  await expect(page.getByRole('button', taste('Satz 1 erledigt'))).toHaveAttribute('aria-pressed', 'true')
  expect((await lies(`users/${uid}/trainings`)).length).toBe(12)
})

test('Statistiken: Kurve pro Übung, Volumen und Distanz, Werte antippen', async ({ page, uid }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  await page.getByRole('link', taste('Verlauf')).tap()
  await page.getByRole('button', taste('Statistiken')).tap()
  await expect(page.locator('.kurve svg')).toHaveCount(6)
  // In 7 Tagen ein Training mit je 3 Sätzen
  await page.getByRole('button', taste('7 Tage')).tap()
  await expect(page.locator('.muskeln li').filter({ hasText: 'Brust' })).toContainText('3')
  await expect(page.locator('.muskeln li').filter({ hasText: 'Trizeps' })).toContainText('1.5')
  await expect(page.locator('.koerperkarte .stufe-3').first()).toBeVisible()

  const legpress = page.locator('.statistiken section').filter({ hasText: 'Legpress' })
  await expect(legpress.locator('figcaption')).toContainText('102.5 kg')
  const flaeche = (await legpress.locator('.kurve svg').boundingBox())!
  await legpress.locator('.kurve svg').tap({ position: { x: 45, y: flaeche.height / 2 } })
  await expect(legpress.locator('figcaption')).toContainText('90 kg')

  await page.getByRole('button', taste('Volumen, Distanz')).tap()
  await expect(legpress.locator('figcaption')).toContainText(/3.075 kg/)
  await expect(page.locator('.statistiken section').filter({ hasText: 'Laufband' }).locator('figcaption')).toContainText('3.5 km')
  await legpress.getByRole('link').tap()
  await expect(page.getByRole('heading', { level: 1, name: /Legpress/ })).toBeVisible()
})

test('Steigerung: Vorschlag, eigenes Ziel, übernehmen und Pausentimer', async ({ page, uid }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  await page.getByRole('button', taste('Training starten')).tap()
  await expect(page.getByText('Heute: 40 kg')).toBeVisible()
  await expect(page.getByText('Ziel 11–12 Wdh.')).toBeVisible()

  // Mit Ziel 6–10 waren letztes Mal alle Sätze am oberen Ende
  await page.getByRole('button', taste('Ziel einstellen')).tap()
  await page.getByLabel('Wiederholungen von', { exact: true }).fill('6')
  await page.getByLabel('Wiederholungen bis', { exact: true }).fill('10')
  await page.getByLabel('Gewichtsschritt', { exact: true }).fill('5')
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByText('Heute: 45 kg')).toBeVisible()
  await page.getByRole('button', taste('Übernehmen')).tap()
  await expect(page.getByLabel('Satz 3: Gewicht in kg', { exact: true })).toHaveValue('45')
  await expect(page.getByLabel('Satz 3: Wiederholungen', { exact: true })).toHaveValue('6')
  await expect(page.getByRole('button', taste('Übernehmen'))).toHaveCount(0)
  await page.getByRole('button', taste('Satz 3: Gewicht in kg erhöhen')).tap()
  await expect(page.getByLabel('Satz 3: Gewicht in kg', { exact: true })).toHaveValue('50')

  await page.getByRole('button', taste('Satz 1 erledigt')).tap()
  await expect(page.getByRole('timer')).toContainText(/1:(30|2\d)/)
  await page.getByRole('button', taste('Pause um 30 Sekunden verlängern')).tap()
  await expect(page.getByRole('timer')).toContainText(/1:5\d|2:00/)
  await page.reload()
  await expect(page.getByRole('timer')).toContainText(/1:[45]\d/)
  // Ende der Pause vorziehen
  await page.evaluate((schluessel) => {
    const training = JSON.parse(localStorage.getItem(schluessel)!)
    training.pause.ende = Date.now() + 2500
    localStorage.setItem(schluessel, JSON.stringify(training))
  }, `laufendes-training-${uid}`)
  await page.reload()
  await expect(page.getByText('Pause vorbei')).toBeVisible()
  await page.getByRole('button', taste('Pause beenden')).tap()
  await expect(page.getByText('Pause vorbei')).toHaveCount(0)
})

test('Einstellungen: Wochenziel, Pause aus und Export', async ({ page, uid }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  await page.getByRole('link', taste('Wochenziel festlegen')).tap()
  await page.getByRole('group', { name: 'Trainings pro Woche' }).getByRole('button', taste('3')).tap()
  await page.getByRole('group', { name: 'Pause nach jedem Satz' }).getByRole('button', taste('Aus')).tap()

  const warten = page.waitForEvent('download')
  await page.getByRole('button', { name: /^Trainings/ }).tap()
  const datei = await warten
  expect(datei.suggestedFilename()).toMatch(/^trainings-\d{4}-\d\d-\d\d\.csv$/)
  expect(await datei.failure()).toBeNull()
  const teile: Uint8Array[] = []
  for await (const teil of await datei.createReadStream()) teile.push(teil)
  const zeilen = (await new Blob(teile as BlobPart[]).text()).trim().split('\r\n')
  // 12 Trainings mit je 15 Sätzen und einmal Laufband, dazu die Titelzeile
  expect(zeilen).toHaveLength(12 * 16 + 1)
  expect(zeilen[1]).toContain('Chestpress')

  await page.getByRole('link', taste('Zurück')).tap()
  await expect(page.getByText(/\d von 3 Trainings/)).toBeVisible()
  await page.getByRole('button', taste('Training starten')).tap()
  await page.getByRole('button', taste('Satz 1 erledigt')).tap()
  await expect(page.getByRole('button', taste('Satz 1 erledigt'))).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('timer')).toHaveCount(0)
})

// Rauschen lässt sich schlecht verkleinern: so gross wie ein Handyfoto und der schwierigste Fall für die Grenze
function rauschen(breite: number, hoehe: number) {
  const zeile = Math.ceil((breite * 3) / 4) * 4
  const bmp = Buffer.alloc(54 + zeile * hoehe)
  bmp.write('BM')
  bmp.writeUInt32LE(bmp.length, 2)
  bmp.writeUInt32LE(54, 10)
  bmp.writeUInt32LE(40, 14)
  bmp.writeInt32LE(breite, 18)
  bmp.writeInt32LE(hoehe, 22)
  bmp.writeUInt16LE(1, 26)
  bmp.writeUInt16LE(24, 28)
  for (let i = 54; i < bmp.length; i++) bmp[i] = Math.random() * 256
  return bmp
}

test('Bilder: verkleinern, höchstens vier, ansehen, im Training auch offline, löschen', async ({ page, uid, context }) => {
  await fuelle(uid)
  const pfad = `uebungen/lat-${uid}/bilder`
  const gespeichert = async () => (await lies(pfad)) as unknown as { name: string; fields: { daten: { bytesValue: string } } }[]
  const plaetze = async () => (await gespeichert()).map((d) => d.name.split('/').pop())
  await page.goto(`/uebungen/lat-${uid}`)
  await page.getByRole('button', taste('Bearbeiten')).tap()
  const datei = page.locator('input[type=file]')
  await expect(page.getByRole('button', taste('Bild hinzufügen'))).toBeEnabled()

  await datei.setInputFiles({ name: 'kaputt.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('kein Bild') })
  await expect(page.getByText(/liess sich als Bild lesen/)).toBeVisible()
  await datei.setInputFiles([
    { name: 'rauschen.bmp', mimeType: 'image/bmp', buffer: rauschen(1600, 1200) },
    ...['icons/pwa-512x512', 'startbilder/start-750x1334', 'icons/pwa-192x192', 'icons/pwa-64x64'].map((b) => ({
      name: 'b.png', mimeType: 'image/png', buffer: fs.readFileSync(`public/${b}.png`),
    })),
  ])
  await expect(page.getByText(/Mehr als 4 Bilder/)).toBeVisible()
  await expect(page.getByRole('button', { name: /^Bild \d entfernen/ })).toHaveCount(4)
  await expect(page.getByRole('button', taste('Bild hinzufügen'))).toHaveCount(0)
  await page.getByRole('button', taste('Speichern')).tap()
  await expect.poll(plaetze).toEqual(['1', '2', '3', '4'])
  for (const { fields } of await gespeichert()) {
    const jpeg = Buffer.from(fields.daten.bytesValue, 'base64')
    expect(jpeg.length).toBeLessThanOrEqual(200_000)
    expect(jpeg.subarray(0, 2).toString('hex')).toBe('ffd8')
  }

  // Entfernen gilt erst mit «Speichern», ein neues Bild füllt den freien Platz
  await page.getByRole('button', taste('Bearbeiten')).tap()
  await page.getByRole('button', taste('Bild 2 entfernen')).tap()
  await page.getByRole('button', taste('Schliessen')).tap()
  expect(await plaetze()).toHaveLength(4)
  await page.getByRole('button', taste('Bearbeiten')).tap()
  await page.getByRole('button', taste('Bild 4 entfernen')).tap()
  await page.getByRole('button', taste('Bild 2 entfernen')).tap()
  await page.getByRole('button', taste('Speichern')).tap()
  await expect.poll(plaetze).toEqual(['1', '3'])
  await page.getByRole('button', taste('Bearbeiten')).tap()
  await datei.setInputFiles('public/icons/pwa-192x192.png')
  await expect(page.getByRole('button', taste('Bild 3 entfernen'))).toBeVisible()
  await page.getByRole('button', taste('Speichern')).tap()
  await expect.poll(plaetze).toEqual(['1', '2', '3'])

  await page.getByRole('button', taste('Bild 1 gross ansehen')).tap()
  await page.getByRole('button', taste('Nächstes Bild')).tap()
  await expect(page.getByText('Bild 2 von 3')).toBeVisible()
  await page.getByRole('button', taste('Schliessen')).tap()

  // Neu laden leert den Speicher der Seite, die Bilder kommen offline vom Gerät
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.getByRole('button', taste('Training starten')).tap()
  await expect(page.getByText('Übung 1 von 5')).toBeVisible()
  await expect(page.getByRole('button', { name: /^Bilder zu/ })).toHaveCount(0)
  await page.waitForTimeout(1500)
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('button', taste('Nächste Übung')).tap()
  await page.getByRole('button', { name: /^Bilder zu Lat Pulldown .*3 vorhanden/ }).tap()
  await expect(page.getByText('Bild 1 von 3')).toBeVisible()
  await expect
    .poll(() => page.locator('.bilder-gross img').evaluateAll((l) => l.every((b) => (b as HTMLImageElement).naturalWidth > 0)))
    .toBe(true)
  await context.setOffline(false)
})

test('Bilder: gleich beim Erfassen einer neuen Übung, für andere sichtbar', async ({ page, uid, browser }) => {
  const name = `Curl ${uid.slice(0, 6)}`
  await page.goto('/uebungen')
  await page.getByRole('button', taste('Neue Übung')).tap()
  await page.getByLabel('Name').fill(name)
  await page.locator('input[type=file]').setInputFiles('public/icons/pwa-512x512.png')
  await expect(page.getByRole('button', taste('Bild 1 entfernen'))).toBeVisible()
  await page.getByRole('button', taste('Speichern')).tap()
  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Bilder' })).toBeVisible()

  const fremd = await (await browser.newContext()).newPage()
  const { anmelden } = await import('./hilfe')
  await fremd.goto('/')
  await expect(fremd.getByRole('button', { name: 'Mit Google anmelden' })).toBeVisible()
  await anmelden(fremd, `fremd${uid}`)
  await fremd.getByRole('link', taste('Übungen')).click()
  await fremd.getByRole('link', { name }).click()
  await expect(fremd.getByRole('button', taste('Bild 1 gross ansehen'))).toBeVisible()
})

test('Neue Version wird aktiv, auch wenn die App in einem zweiten Tab offen ist', async ({ page, uid, context }) => {
  expect(uid).toBeTruthy()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  const zweiter = await context.newPage()
  await zweiter.goto('/')
  await expect(zweiter.getByRole('heading', { name: 'Diese Woche' })).toBeVisible()
  await page.evaluate(() => {
    const w = window as never as { gewechselt: boolean }
    navigator.serviceWorker.addEventListener('controllerchange', () => (w.gewechselt = true))
  })
  // Schon ein Byte Unterschied gilt für den Browser als neue Version
  fs.appendFileSync('dist/sw.js', '\n// neu')
  await page.evaluate(async () => void (await (await navigator.serviceWorker.ready).update()))
  await expect.poll(() => page.evaluate(() => (window as never as { gewechselt?: boolean }).gewechselt)).toBe(true)
  // Die offene Seite lädt dabei nicht von selbst neu
  await expect(page.getByRole('heading', { name: 'Diese Woche' })).toBeVisible()
})

test('AI Insights: auswerten, bleibt nach Neuladen, Fehler verständlich', async ({ page, uid }) => {
  await fuelle(uid)
  await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
  let anfrage: { data: { trainings: unknown[]; kennzahlen: object } } | undefined
  let kaputt = false
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
  await page.route(/cloudfunctions\.net\/auswerten/, (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
    if (kaputt) return route.fulfill({ status: 429, headers: cors, json: { error: { status: 'RESOURCE_EXHAUSTED', message: 'x' } } })
    anfrage = route.request().postDataJSON()
    return route.fulfill({ headers: cors, json: { result: auswertung } })
  })
  await page.getByRole('link', taste('Verlauf')).tap()
  await page.getByRole('button', taste('AI Insights')).tap()
  await page.getByRole('button', taste('Trainings auswerten')).tap()
  await expect(page.getByRole('heading', { name: 'Du trainierst zu wenig' })).toBeVisible()
  await expect(page.getByText(auswertung.schlecht[0])).toBeVisible()
  expect(anfrage!.data.trainings).toHaveLength(12)
  expect(JSON.stringify(anfrage)).not.toMatch(/fettanteil|ruhepuls|@example\.com/)

  await page.reload()
  await expect(page.getByText(auswertung.fazit)).toBeVisible()
  kaputt = true
  await page.getByRole('button', taste('Neu auswerten')).tap()
  await expect(page.getByRole('alert')).toContainText('Guthaben')
  await expect(page.getByText(auswertung.fazit)).toBeVisible()
})
