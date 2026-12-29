import { useRef, useState } from 'react'
import type { Bytes } from 'firebase/firestore'
import { alsSrc, bildPlaetze, verkleinere, type Bild } from '../../bilder'
import Icon from '../../ui/Icon'

export type NeuesBild = Bild & { daten: Bytes }

type Props = {
  bilder: (Bild | NeuesBild)[]
  // Ohne Stand vom Server ist unklar, welche Bilder es schon gibt
  gesperrt: boolean
  onNeu: (bilder: NeuesBild[]) => void
  onEntfernen: (id: string) => void
  onLaedt: (laedt: boolean) => void
}

export default function BilderFeld({ bilder, gesperrt, onNeu, onEntfernen, onLaedt }: Props) {
  const auswahl = useRef<HTMLInputElement>(null)
  const [laedt, setLaedt] = useState(false)
  const [problem, setProblem] = useState('')
  const frei = bildPlaetze.length - bilder.length

  async function aufnehmen(dateien: File[]) {
    if (dateien.length === 0) return
    setLaedt(true)
    onLaedt(true)
    const neue: NeuesBild[] = []
    let unlesbar = 0
    // Nacheinander, grosse Fotos brauchen viel Speicher
    for (const datei of dateien.slice(0, frei)) {
      try {
        const daten = await verkleinere(datei)
        neue.push({ id: `neu-${crypto.randomUUID()}`, daten, src: alsSrc(daten) })
      } catch (e) {
        console.warn(e)
        unlesbar++
      }
    }
    onNeu(neue)
    setProblem(
      unlesbar > 0
        ? 'Nicht jede Datei liess sich als Bild lesen. Versuche es mit JPG oder PNG.'
        : dateien.length > frei
          ? `Mehr als ${bildPlaetze.length} Bilder gehen nicht, die übrigen fehlen.`
          : '',
    )
    setLaedt(false)
    onLaedt(false)
  }

  return (
    <fieldset className="feld">
      <legend>Bilder (optional, höchstens {bildPlaetze.length})</legend>
      {bilder.length > 0 && (
        <ul className="bilder">
          {bilder.map((bild, i) => (
            <li key={bild.id}>
              <span className="bild">
                <img src={bild.src} alt={`Bild ${i + 1}`} />
              </span>
              <button
                type="button"
                className="knopf-icon"
                aria-label={`Bild ${i + 1} entfernen`}
                disabled={gesperrt}
                onClick={() => {
                  setProblem('')
                  onEntfernen(bild.id)
                }}
              >
                <Icon name="papierkorb" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {frei > 0 && (
        <button type="button" className="knopf" disabled={gesperrt || laedt} onClick={() => auswahl.current?.click()}>
          <Icon name="plus" groesse={20} />
          {laedt ? 'Wird verkleinert …' : 'Bild hinzufügen'}
        </button>
      )}
      <input
        ref={auswahl}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          const dateien = [...(event.target.files ?? [])]
          event.target.value = ''
          aufnehmen(dateien)
        }}
      />
      <p className="neben bilder-hinweis" role="status">
        {problem ||
          (gesperrt
            ? 'Bilder lassen sich nur mit Internetverbindung ändern.'
            : 'Nimm nur eigene oder frei nutzbare Bilder, alle Nutzer sehen sie.')}
      </p>
    </fieldset>
  )
}
