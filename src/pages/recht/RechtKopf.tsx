import { useNavigate } from 'react-router'
import Icon from '../../ui/Icon'

// Mit und ohne Anmeldung erreichbar, darum zurück zur vorherigen Seite
export default function RechtKopf({ titel }: { titel: string }) {
  const navigate = useNavigate()
  return (
    <header className="unterkopf">
      <button
        type="button"
        className="knopf-icon"
        aria-label="Zurück"
        onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
      >
        <Icon name="zurueck" />
      </button>
      <h1>{titel}</h1>
    </header>
  )
}
