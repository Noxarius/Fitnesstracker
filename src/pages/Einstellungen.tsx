import { useState } from 'react'
import { Link } from 'react-router'
import { abmelden, allesUebertragen } from '../anmeldung'
import { formatPause, heute, useDaten, type Trainingsziele } from '../daten'
import { koerperwerteCsv, ladeHerunter, trainingsCsv, vitalwerteCsv } from '../export'
import { auth } from '../firebase'
import { istInstalliert, useInstallation } from '../installation'
import Blatt from '../ui/Blatt'
import Icon from '../ui/Icon'
import { Unterkopf } from '../ui/Seite'

const wochenziele = [null, 1, 2, 3, 4, 5, 6, 7]
const pausen = [0, 60, 90, 120, 180]

export default function Einstellungen() {
  const { uid, laufend, offline, ziele, sichere, trainings, koerperwerte, vitalwerte, findeUebung } = useDaten()
  const installation = useInstallation()
  const [warnung, setWarnung] = useState<string[] | null>(null)
  const [laeuft, setLaeuft] = useState(false)
  const benutzer = auth.currentUser

  const zieleAendern = (aenderung: Partial<Trainingsziele>) =>
    sichere('ziele', { wochenziel: ziele.wochenziel, pauseSek: ziele.pauseSek, ...aenderung }, 'allgemein')

  const dateien = [
    { name: 'Trainings', anzahl: trainings.length, inhalt: () => trainingsCsv(trainings, (id) => findeUebung(id).name) },
    { name: 'Körperwerte', anzahl: koerperwerte.length, inhalt: () => koerperwerteCsv(koerperwerte) },
    { name: 'Vitalwerte', anzahl: vitalwerte.length, inhalt: () => vitalwerteCsv(vitalwerte) },
  ]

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
        <h2>Training</h2>
        <h3 className="feld-titel" id="wochenziel">Trainings pro Woche</h3>
        <div className="chips" role="group" aria-labelledby="wochenziel">
          {wochenziele.map((wert) => (
            <button
              key={wert}
              type="button"
              className="chip"
              aria-pressed={ziele.wochenziel === wert}
              onClick={() => zieleAendern({ wochenziel: wert })}
            >
              {wert ?? 'Kein Ziel'}
            </button>
          ))}
        </div>
        <h3 className="feld-titel" id="pause">Pause nach jedem Satz</h3>
        <div className="chips" role="group" aria-labelledby="pause">
          {pausen.map((wert) => (
            <button
              key={wert}
              type="button"
              className="chip"
              aria-pressed={ziele.pauseSek === wert}
              onClick={() => zieleAendern({ pauseSek: wert })}
            >
              {wert === 0 ? 'Aus' : formatPause(wert)}
            </button>
          ))}
        </div>
        <p className="neben abstand">Den Wiederholungsbereich und den Gewichtsschritt stellst du bei jeder Übung einzeln ein.</p>
      </section>

      <section className="abschnitt">
        <h2>Daten sichern</h2>
        <p className="neben">Als CSV-Datei, zum Beispiel für Excel.</p>
        <ul className="liste">
          {dateien.map(({ name, anzahl, inhalt }) => (
            <li key={name}>
              <button
                type="button"
                className="zeile"
                disabled={anzahl === 0}
                onClick={() => ladeHerunter(`${name}-${heute()}.csv`.toLowerCase().replace('ö', 'oe'), inhalt())}
              >
                <span className="zeile-text">
                  {name}
                  <small>{anzahl === 0 ? 'Noch nichts erfasst' : `${anzahl} erfasst`}</small>
                </span>
                <Icon name="herunterladen" />
              </button>
            </li>
          ))}
        </ul>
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
