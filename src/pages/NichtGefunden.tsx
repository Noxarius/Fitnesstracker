import { Link } from 'react-router'
import { Leer, Unterkopf } from '../ui/Seite'

export default function NichtGefunden() {
  return (
    <>
      <Unterkopf titel="Nicht gefunden" zurueck="/" />
      <Leer titel="Hier ist nichts" text="Diese Seite gibt es nicht oder der Eintrag wurde gelöscht.">
        <Link to="/" className="knopf">Zur Startseite</Link>
      </Leer>
    </>
  )
}
