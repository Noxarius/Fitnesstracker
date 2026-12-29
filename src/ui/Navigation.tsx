import { Link, NavLink, useLocation } from 'react-router'
import { useDaten } from '../daten'
import Icon, { type IconName } from './Icon'

const ziele: { zu: string; name: string; icon: IconName }[] = [
  { zu: '/', name: 'Start', icon: 'start' },
  { zu: '/verlauf', name: 'Verlauf', icon: 'verlauf' },
  { zu: '/trainieren', name: 'Trainieren', icon: 'hantel' },
  { zu: '/uebungen', name: 'Übungen', icon: 'uebungen' },
  { zu: '/koerper', name: 'Körper', icon: 'koerper' },
]

export default function Navigation() {
  const { laufend, offline } = useDaten()
  const { pathname } = useLocation()
  // Beim Trainieren gehört der Daumenbereich dem Training
  if (laufend && pathname === '/trainieren') return null

  return (
    <div className="navigation">
      {offline && <p className="offline">Keine Verbindung. Eingaben bleiben auf dem Gerät.</p>}
      {laufend && pathname !== '/' && (
        <Link to="/trainieren" className="fortsetzen">
          <span className="fortsetzen-punkt" />
          <span>
            Training fortsetzen
            <small>{laufend.vorlage?.name ?? 'Freies Training'}</small>
          </span>
          <Icon name="weiter" />
        </Link>
      )}
      <nav aria-label="Hauptnavigation">
        <span className="nav-logo">Fitnesstracker</span>
        {ziele.map(({ zu, name, icon }) => (
          <NavLink key={zu} to={zu} end={zu === '/'} className={zu === '/trainieren' ? 'nav-haupt' : undefined}>
            <span className="nav-icon">
              <Icon name={icon} />
            </span>
            {name}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
