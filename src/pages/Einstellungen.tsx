import { useState } from 'react'
import { Link } from 'react-router'
import { abmelden, allesUebertragen } from '../anmeldung'
import { useDaten } from '../daten'
import { auth } from '../firebase'
import { istInstalliert, useInstallation } from '../installation'
import Blatt from '../ui/Blatt'
import Icon from '../ui/Icon'
import { Unterkopf } from '../ui/Seite'

export default function Einstellungen() {
  const { uid, laufend, offline } = useDaten()
  const installation = useInstallation()
  const [warnung, setWarnung] = useState<string[] | null>(null)
  const [laeuft, setLaeuft] = useState(false)
  const benutzer = auth.currentUser

  async function pruefenUndAbmelden() {
    setLaeuft(true)
    const verluste = []
    if (laufend) verluste.push('Dein laufendes Training ist noch nicht abgeschlossen.')
    if (!(await allesUebertragen())) verluste.push('Einige Eingaben sind noch nicht übertragen, weil die Verbindung fehlt.')
    if (verluste.length === 0) return abmelden(uid)
    setLaeuft(false)
    setWarnung(verluste)
  }

  return (
    <>
      <Unterkopf titel="Einstellungen" zurueck="/" />
      <section>
        <h2>Profil</h2>
        <p className="profil">
          <strong>{benutzer?.displayName ?? 'Angemeldet'}</strong>
          <span className="neben">{benutzer?.email}</span>
        </p>
        <button type="button" className="knopf knopf-breit" disabled={laeuft} onClick={pruefenUndAbmelden}>
          {laeuft ? 'Wird abgemeldet …' : 'Abmelden'}
        </button>
      </section>

      <section className="abschnitt">
        <h2>App</h2>
        <p className="neben">
          {offline
            ? 'Keine Verbindung. Eingaben liegen auf dem Gerät und werden später übertragen.'
            : 'Mit dem Server verbunden, alles ist aktuell.'}
        </p>
        {installation ? (
          <button type="button" className="knopf knopf-breit abstand" onClick={() => installation.prompt()}>
            App installieren
          </button>
        ) : (
          !istInstalliert() && (
            <p className="neben abstand">
              Zum Installieren im Browser-Menü «Zum Home-Bildschirm» oder «App installieren» wählen.
            </p>
          )
        )}
      </section>

      <section className="abschnitt">
        <h2>Rechtliches</h2>
        <ul className="liste">
          <li>
            <Link to="/datenschutz" className="zeile">
              Datenschutz
              <Icon name="weiter" />
            </Link>
          </li>
          <li>
            <Link to="/impressum" className="zeile">
              Impressum
              <Icon name="weiter" />
            </Link>
          </li>
        </ul>
      </section>

      {warnung && (
        <Blatt titel="Trotzdem abmelden?" onSchliessen={() => setWarnung(null)}>
          {warnung.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>Beim Abmelden geht das verloren.</p>
          <div className="aktionen">
            <button type="button" className="knopf knopf-gross" onClick={() => setWarnung(null)}>
              Angemeldet bleiben
            </button>
            <button type="button" className="knopf" onClick={() => abmelden(uid)}>
              Abmelden und verwerfen
            </button>
          </div>
        </Blatt>
      )}
    </>
  )
}
