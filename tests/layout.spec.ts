import fs from 'fs'
import type { Page } from '@playwright/test'
import { auswertung, expect, fuelle, schreibe, test } from './hilfe'

const breiten = [
  [360, 740],
  [390, 844],
  [768, 1024],
  [1280, 800],
] as const

// Nichts läuft seitlich über, alles Antippbare ist gross genug, Eingaben zoomen auf iOS nicht
async function pruefe(page: Page, name: string, breite: number, ganz = true) {
  await page.waitForTimeout(350)
  await page.evaluate(() => document.fonts.ready)
  const maengel = await page.evaluate(() => {
    const liste: string[] = []
    const b = document.documentElement.clientWidth
    if (document.documentElement.scrollWidth > b) liste.push(`Seite ${document.documentElement.scrollWidth} breit`)
    const oben = document.querySelector('dialog[open]') ?? document
    for (const el of oben.querySelectorAll<HTMLElement>('button, a, input, textarea, summary')) {
      const r = el.getBoundingClientRect()
      if (!r.width || getComputedStyle(el).visibility === 'hidden') continue
      const was = (el.getAttribute('aria-label') ?? el.textContent ?? el.className).slice(0, 40)
      if (!el.closest('.chips-reihe') && (r.left < -1 || r.right > b + 1)) liste.push(`${was}: ragt hinaus`)
      if (el.matches('input, textarea')) {
        if (parseFloat(getComputedStyle(el).fontSize) < 16) liste.push(`${was}: Schrift unter 16 px`)
      } else if (!el.closest('p, address') && (r.height < 47.5 || r.width < 47.5) && !el.closest('.woche')) {
        liste.push(`${was}: nur ${Math.round(r.width)}×${Math.round(r.height)}`)
      }
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible' && !el.matches('.vorlage-start'))
        liste.push(`${was}: Text abgeschnitten`)
    }
    // Klebende Knöpfe eines Bottom Sheets brauchen Abstand zum Rand
    const fuss = oben.querySelector('.blatt-fuss button:last-child')
    if (fuss && oben instanceof HTMLElement && oben.getBoundingClientRect().bottom - fuss.getBoundingClientRect().bottom < 12)
      liste.push('Knopf klebt am unteren Rand')
    return liste
  })
  await page.screenshot({ path: `tests/ergebnis/${breite}-${name}.png`, fullPage: ganz })
  expect.soft(maengel, `${name} bei ${breite}`).toEqual([])
}

for (const [width, height] of breiten) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height } })

    test('ohne Daten', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByRole('button', { name: 'Mit Google anmelden' })).toBeVisible()
      await pruefe(page, '01-login', width)
      await page.getByRole('link', { name: 'Datenschutz' }).click()
      await pruefe(page, '02-datenschutz', width)
      await page.goto('/impressum')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await pruefe(page, '02-impressum', width)
    })

    test('leer', async ({ page, uid }) => {
      expect(uid).toBeTruthy()
      for (const [pfad, name] of [['/', 'start'], ['/koerper', 'koerper'], ['/verlauf', 'verlauf'], ['/trainieren', 'trainieren'], ['/gibtesnicht', '404']]) {
        await page.goto(pfad)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await pruefe(page, `03-leer-${name}`, width)
      }
    })

    test('mit Daten', async ({ page, uid }) => {
      test.setTimeout(80_000)
      await fuelle(uid)
      // Ein quadratisches und drei hohe Bilder
      const bilder = ['icons/pwa-512x512', 'startbilder/start-750x1334', 'startbilder/start-828x1792', 'icons/pwa-192x192']
      await Promise.all(
        bilder.map((b, i) => schreibe(`uebungen/chest-${uid}/bilder/${i + 1}`, { daten: fs.readFileSync(`public/${b}.png`) })),
      )
      await page.evaluate(([schluessel, wert]) => localStorage.setItem(schluessel, wert), [`insights-${uid}`, JSON.stringify({ erstelltAm: Date.now(), auswertung })])
      await expect(page.getByRole('heading', { name: 'Ganzkörper' })).toBeVisible()
      await pruefe(page, '10-start', width)
      const seiten = [
        ['/trainieren', '11-trainieren'],
        ['/trainieren/vorlagen/ganz', '12-vorlage'],
        ['/uebungen', '14-uebungen'],
        [`/uebungen/chest-${uid}`, '15-uebung'],
        ['/koerper', '17-koerper'],
        ['/verlauf', '19-verlauf'],
        ['/verlauf?ansicht=statistiken', '20-statistiken'],
        ['/verlauf?ansicht=insights', '20-insights'],
        ['/verlauf/t0', '21-training'],
        ['/verlauf/t0/bearbeiten', '22-training-bearbeiten'],
        ['/einstellungen', '23-einstellungen'],
      ]
      for (const [pfad, name] of seiten) {
        await page.goto(pfad)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        if (name === '12-vorlage') await page.getByRole('button', { name: /^Legpress \w+ 3/ }).click()
        await pruefe(page, name, width)
        if (name === '20-statistiken') {
          await page.getByRole('button', { name: 'Volumen, Distanz' }).click()
          await pruefe(page, '20-statistiken-volumen', width)
        }
        if (name === '12-vorlage') {
          await page.getByRole('button', { name: 'Übungen hinzufügen' }).click()
          await pruefe(page, '13-uebungswahl', width, false)
        }
        if (name === '15-uebung') {
          await page.getByRole('button', { name: 'Bild 2 gross ansehen' }).click()
          await expect(page.getByText('Bild 2 von 4')).toBeVisible()
          await pruefe(page, '15-uebung-bild', width, false)
          await page.getByRole('button', { name: 'Schliessen' }).click()
          await page.getByRole('button', { name: 'Bearbeiten' }).click()
          await pruefe(page, '16-uebung-bearbeiten', width, false)
          await page.getByText('Übungen sehen alle Nutzer').scrollIntoViewIfNeeded()
          await expect(page.getByRole('button', { name: 'Bild 4 entfernen' })).toBeEnabled()
          await pruefe(page, '16-uebung-bilder', width, false)
        }
        if (name === '17-koerper') {
          await page.getByRole('button', { name: 'Werte erfassen' }).click()
          await pruefe(page, '18-werte-erfassen', width, false)
          await page.getByRole('button', { name: 'Vital' }).click()
          await pruefe(page, '18-werte-vital', width, false)
        }
      }

      await page.goto('/')
      await page.getByRole('button', { name: 'Training starten' }).click()
      await page.getByRole('button', { name: 'Satz 1 erledigt' }).click()
      await pruefe(page, '30-erfassen', width, false)
      await page.getByRole('button', { name: 'Ziel einstellen' }).click()
      await pruefe(page, '30-ziel', width, false)
      await page.getByRole('button', { name: 'Schliessen' }).click()
      await page.getByRole('button', { name: 'Übersicht' }).click()
      await pruefe(page, '31-uebersicht', width, false)
      await page.getByRole('button', { name: 'Training abschliessen' }).click()
      await pruefe(page, '32-noch-offen', width, false)
      await page.getByRole('button', { name: 'Weiter trainieren' }).click()
      await page.getByRole('button', { name: 'Übersicht' }).click()
      await page.getByRole('button', { name: /^Legpress \w+ 0 von/ }).click()
      await expect(page.getByLabel('Satz 1: Gewicht in kg', { exact: true })).toHaveValue('102.5')
      await pruefe(page, '36-erfassen-breit', width, false)
      await page.getByRole('button', { name: 'Übersicht' }).click()
      await page.getByRole('button', { name: /^Chestpress \w+ 1 von/ }).click()
      await page.goto('/uebungen')
      await pruefe(page, '33-fortsetzen', width, false)
      await page.goto('/')
      await pruefe(page, '34-start-laufend', width, false)
      await page.getByRole('button', { name: 'Training fortsetzen' }).click()
      await page.getByRole('button', { name: 'Satz 1: Gewicht in kg erhöhen' }).click()
      await page.getByRole('button', { name: 'Satz 2: Gewicht in kg erhöhen' }).click()
      await page.getByRole('button', { name: 'Satz 2 erledigt' }).click()
      await page.getByRole('button', { name: 'Übersicht' }).click()
      await page.getByRole('button', { name: 'Training abschliessen' }).click()
      await page.getByRole('button', { name: 'Trotzdem abschliessen' }).click()
      await expect(page.getByRole('heading', { name: 'Neuer Bestwert' })).toBeVisible()
      await pruefe(page, '35-abschluss', width)
      await page.getByRole('link', { name: 'Fertig' }).click()
      await expect(page.getByRole('heading', { name: 'Diese Woche' })).toBeVisible()
      await pruefe(page, '37-start-danach', width)
      await page.goto('/trainieren')
      await page.getByRole('button', { name: /^Oberkörper/ }).click()
      await expect(page.getByLabel('Dauer in Minuten', { exact: true })).toHaveValue('20')
      await pruefe(page, '38-ausdauer', width, false)
    })
  })
}
