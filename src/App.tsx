import { Link, Navigate, NavLink, Route, Routes } from 'react-router'
import { DatenProvider } from './daten'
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
  return (
    <DatenProvider>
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
      <footer>
        <Link to="/datenschutz">Datenschutz</Link>
        <Link to="/impressum">Impressum</Link>
      </footer>
    </DatenProvider>
  )
}
