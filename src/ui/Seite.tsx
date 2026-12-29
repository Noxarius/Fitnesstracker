import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Foto, { type FotoName } from './Foto'
import Icon from './Icon'

type KopfProps = { titel: string; foto?: FotoName; children?: ReactNode }

// Kopf der Hauptbereiche, mit Foto und Zugang zu den Einstellungen
export function Kopf({ titel, foto, children }: KopfProps) {
  return (
    <header className={foto ? 'kopf kopf-foto' : 'kopf'}>
      {foto && <Foto name={foto} />}
      <Link to="/einstellungen" className="knopf-icon kopf-profil" aria-label="Einstellungen">
        <Icon name="profil" />
      </Link>
      <div className="kopf-text">
        <h1>{titel}</h1>
        {children}
      </div>
    </header>
  )
}

type UnterkopfProps = { titel: string; zurueck: string; children?: ReactNode }

// Kopf der Unterseiten mit Zurück-Knopf, rechts Platz für Aktionen
export function Unterkopf({ titel, zurueck, children }: UnterkopfProps) {
  return (
    <header className="unterkopf">
      <Link to={zurueck} className="knopf-icon" aria-label="Zurück">
        <Icon name="zurueck" />
      </Link>
      <h1>{titel}</h1>
      {children}
    </header>
  )
}

type LeerProps = { titel: string; text: string; foto?: boolean; children?: ReactNode }

export function Leer({ titel, text, foto = true, children }: LeerProps) {
  return (
    <div className="leer">
      {foto && <Foto name="leer" lazy sizes="(min-width: 900px) 30rem, 100vw" />}
      <h2>{titel}</h2>
      <p>{text}</p>
      {children}
    </div>
  )
}

export function Laden() {
  return (
    <div className="laden" role="status">
      <span className="laden-scheibe" />
      <span className="nur-vorlesen">Wird geladen …</span>
    </div>
  )
}
