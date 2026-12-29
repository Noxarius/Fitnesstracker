import { Link, Navigate, NavLink, Route, Routes } from 'react-router'
import { useBenutzer } from './anmeldung'
import { DatenProvider } from './daten'
import Login from './pages/Login'
import Startseite from './pages/Startseite'
import Trainings from './pages/trainings/Trainings'
import Vorlagen from './pages/trainings/Vorlagen'
import Trainieren from './pages/trainings/Trainieren'
import Verlauf from './pages/trainings/Verlauf'
import Uebungen from './pages/Uebungen'
import Koerper from './pages/Koerper'
import Einstellungen from './pages/Einstellungen'
import NichtGefunden from './pages/NichtGefunden'
import Datenschutz from './pages/recht/Datenschutz'
import Impressum from './pages/recht/Impressum'

export default function App() {
  const benutzer = useBenutzer()

  if (benutzer === undefined) return <main>Wird geladen …</main>

  // Ohne Anmeldung sind nur Login, Datenschutz und Impressum erreichbar
  if (!benutzer) {
    return (
      <>
        <header>
          <span className="logo">Fitnesstracker</span>
          <nav aria-label="Hauptnavigation">
            <NavLink to="/" end>Anmelden</NavLink>
          </nav>
        </header>
        <main>
          <Routes>
            <Route path="/datenschutz" element={<Datenschutz />} />
            <Route path="/impressum" element={<Impressum />} />
            <Route path="*" element={<Login />} />
          </Routes>
        </main>
        <Fusszeile />
      </>
    )
  }

  return (
    <DatenProvider key={benutzer.uid} uid={benutzer.uid}>
      <header>
        <span className="logo">Fitnesstracker</span>
        <nav aria-label="Hauptnavigation">
          <NavLink to="/" end>Startseite</NavLink>
          <NavLink to="/trainings">Trainings</NavLink>
          <NavLink to="/uebungen">Übungen</NavLink>
          <NavLink to="/koerper">Körper</NavLink>
          <NavLink to="/einstellungen">Einstellungen</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Startseite />} />
          <Route path="/trainings" element={<Trainings />}>
            <Route index element={<Navigate to="vorlagen" replace />} />
            <Route path="vorlagen" element={<Vorlagen />} />
            <Route path="trainieren" element={<Trainieren />} />
            <Route path="verlauf" element={<Verlauf />} />
          </Route>
          <Route path="/uebungen" element={<Uebungen />} />
          <Route path="/koerper" element={<Koerper />} />
          <Route path="/einstellungen" element={<Einstellungen />} />
          <Route path="/datenschutz" element={<Datenschutz />} />
          <Route path="/impressum" element={<Impressum />} />
          <Route path="*" element={<NichtGefunden />} />
        </Routes>
      </main>
      <Fusszeile />
    </DatenProvider>
  )
}

function Fusszeile() {
  return (
    <footer>
      <Link to="/datenschutz">Datenschutz</Link>
      <Link to="/impressum">Impressum</Link>
    </footer>
  )
}
