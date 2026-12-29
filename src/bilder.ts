import { useEffect, useMemo } from 'react'
import { Bytes, collection, getDocs } from 'firebase/firestore'
import { useSammlung } from './daten'
import { db } from './firebase'

// Die Regeln erlauben pro Übung nur diese Dokumente
export const bildPlaetze = ['1', '2', '3', '4']
// Etwas unter der Grenze in firestore.rules (300 kB)
const MAX_BYTES = 200_000
const MAX_KANTE = 1280

export type Bild = { id: string; src: string }

const pfad = (uebungId: string) => `uebungen/${uebungId}/bilder`
export const alsSrc = (daten: Bytes) => `data:image/jpeg;base64,${daten.toBase64()}`

// Ohne id (neue oder fest eingebaute Übung) gibt es nichts zu laden
export function useBilder(uebungId?: string) {
  const stand = useSammlung<{ id: string; daten: Bytes }>(uebungId ? pfad(uebungId) : null)
  const bilder = useMemo<Bild[]>(
    () => (stand.daten ?? []).map((b) => ({ id: b.id, src: alsSrc(b.daten) })),
    [stand.daten],
  )
  // Erst mit dem Stand vom Server ist klar, welche Plätze frei sind
  return { bilder, aktuell: !uebungId || (!!stand.daten && !stand.ausCache) }
}

// Holt die Bilder schon beim Trainingsstart aufs Gerät, damit sie auch im Funkloch da sind
export function useBilderVorrat(uebungIds: string[]) {
  const schluessel = uebungIds.join(' ')
  useEffect(() => {
    for (const id of schluessel.split(' ').filter(Boolean)) {
      getDocs(collection(db, pfad(id))).catch((e) => console.warn(e))
    }
  }, [schluessel])
}

// Neu gezeichnet als JPEG: klein genug für Firestore und ohne Standort oder andere Angaben aus dem Foto
export async function verkleinere(datei: Blob): Promise<Bytes> {
  const foto = await createImageBitmap(datei)
  try {
    let kante = Math.min(MAX_KANTE, Math.max(foto.width, foto.height))
    for (;;) {
      const faktor = kante / Math.max(foto.width, foto.height)
      const flaeche = document.createElement('canvas')
      flaeche.width = Math.max(1, Math.round(foto.width * faktor))
      flaeche.height = Math.max(1, Math.round(foto.height * faktor))
      const stift = flaeche.getContext('2d')!
      // JPEG kennt keine Transparenz
      stift.fillStyle = '#fff'
      stift.fillRect(0, 0, flaeche.width, flaeche.height)
      stift.drawImage(foto, 0, 0, flaeche.width, flaeche.height)
      for (const qualitaet of [0.82, 0.7, 0.55]) {
        const jpeg = await new Promise<Blob | null>((fertig) => flaeche.toBlob(fertig, 'image/jpeg', qualitaet))
        if (!jpeg) throw new Error('Bild konnte nicht umgewandelt werden')
        if (jpeg.size <= MAX_BYTES) return Bytes.fromUint8Array(new Uint8Array(await jpeg.arrayBuffer()))
      }
      kante *= 0.75
    }
  } finally {
    foto.close()
  }
}
