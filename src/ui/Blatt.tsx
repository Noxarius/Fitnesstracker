import { useEffect, useId, useRef, type ReactNode } from 'react'
import Icon from './Icon'

type Props = { titel: string; onSchliessen: () => void; children: ReactNode }

// Bottom Sheet, ab 900 px ein mittiges Fenster. Offen, solange es gerendert wird
export default function Blatt({ titel, onSchliessen, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titelId = useId()

  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-fokus]')?.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="blatt"
      aria-labelledby={titelId}
      onCancel={(event) => {
        event.preventDefault()
        onSchliessen()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onSchliessen()
      }}
    >
      <div className="blatt-inhalt">
        <div className="blatt-kopf">
          <h2 id={titelId}>{titel}</h2>
          <button type="button" className="knopf-icon" aria-label="Schliessen" onClick={onSchliessen}>
            <Icon name="schliessen" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
