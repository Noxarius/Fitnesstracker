import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useBenutzer } from './anmeldung'
import { DatenProvider } from './daten'
import { MeldungProvider } from './ui/Meldung'
import Navigation from './ui/Navigation'
import { Laden } from './ui/Seite'
import Login from './pages/Login'
import Startseite from './pages/Startseite'
import VorlageSeite from './pages/trainieren/VorlageSeite'
import Trainieren from './pages/trainieren/Trainieren'
import Abschluss from './pages/trainieren/Abschluss'
import Verlauf from './pages/verlauf/Verlauf'
import TrainingSeite from './pages/verlauf/TrainingSeite'
import TrainingBearbeiten from './pages/verlauf/TrainingBearbeiten'
import Uebungen from './pages/uebungen/Uebungen'
import UebungSeite from './pages/uebungen/UebungSeite'
import Koerper from './pages/koerper/Koerper'
import Einstellungen from './pages/Einstellungen'
import NichtGefunden from './pages/NichtGefunden'
import Datenschutz from './pages/recht/Datenschutz'
import Impressum from './pages/recht/Impressum'

export default function App() {
  const benutzer = useBenutzer()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (benutzer === undefined) return <Laden />

  // Ohne Anmeldung sind nur Login, Datenschutz und Impressum erreichbar
  if (!benutzer) {
    return (
      <Routes>
        <Route path="/datenschutz" element={<main><Datenschutz /></main>} />
        <Route path="/impressum" element={<main><Impressum /></main>} />
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  return (
    <MeldungProvider>
      <DatenProvider key={benutzer.uid} uid={benutzer.uid}>
        <div className="rahmen">
          <Navigation />
          <main>
            <Routes>
              <Route path="/" element={<Startseite />} />
              <Route path="/verlauf" element={<Verlauf />} />
              <Route path="/verlauf/:id" element={<TrainingSeite />} />
              <Route path="/verlauf/:id/bearbeiten" element={<TrainingBearbeiten />} />
              <Route path="/trainieren" element={<Trainieren />} />
              <Route path="/trainieren/vorlagen/:id" element={<VorlageSeite />} />
              <Route path="/trainieren/abschluss/:id" element={<Abschluss />} />
              <Route path="/uebungen" element={<Uebungen />} />
              <Route path="/uebungen/:id" element={<UebungSeite />} />
              <Route path="/koerper" element={<Koerper />} />
              <Route path="/einstellungen" element={<Einstellungen />} />
              <Route path="/datenschutz" element={<Datenschutz />} />
              <Route path="/impressum" element={<Impressum />} />
              {/* Adressen aus der ersten Version */}
              <Route path="/trainings/verlauf" element={<Navigate to="/verlauf" replace />} />
              <Route path="/trainings/*" element={<Navigate to="/trainieren" replace />} />
              <Route path="*" element={<NichtGefunden />} />
            </Routes>
          </main>
        </div>
      </DatenProvider>
    </MeldungProvider>
  )
}
