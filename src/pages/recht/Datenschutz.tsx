import { Link } from 'react-router'
import Betreiber, { BETREIBER_EMAIL } from './Betreiber'
import RechtKopf from './RechtKopf'

export default function Datenschutz() {
  return (
    <article className="recht">
      <RechtKopf titel="Datenschutzerklärung" />
      <p>
        Diese Erklärung beschreibt, welche Personendaten beim Besuch dieser App bearbeitet werden. Sie richtet sich nach dem
        Schweizer Datenschutzgesetz (DSG) und, soweit anwendbar, nach der Datenschutz-Grundverordnung der EU (DSGVO).
      </p>

      <h2>Verantwortlicher</h2>
      <Betreiber />

      <h2>Deine Trainingsdaten</h2>
      <p>
        Vorlagen, Trainings mit Notizen, Trainingsziele sowie Körper- und Vitalwerte, die du in der App erfasst, werden in der Datenbank
        Cloud Firestore von Google in Rechenzentren in der EU gespeichert und deinem Benutzerkonto zugeordnet. Andere Nutzer
        können sie nicht sehen; als Betreiber habe ich technisch Zugriff auf die Datenbank. Sie dienen allein dazu, dir dein
        Training anzuzeigen (Art. 6 Abs. 1 lit. b DSGVO).
      </p>
      <p>
        Damit die App auch ohne Internet funktioniert, liegt eine Kopie dieser Daten im Speicher deines Browsers. Ein
        laufendes Training liegt nur dort, bis du es abschliesst, ebenso die letzte Auswertung der AI Insights. Beim Abmelden löscht die App alles von diesem Gerät. Ist
        sie dabei noch in einem zweiten Tab offen, kann die Kopie bestehen bleiben, bis du die Websitedaten löschst.
      </p>
      <p>
        Körper- und Vitalwerte sind Gesundheitsdaten. Ihre Angabe ist freiwillig; mit dem Speichern willigst du ein, dass sie
        dafür bearbeitet werden (Art. 9 Abs. 2 lit. a DSGVO). Du kannst die Einwilligung jederzeit widerrufen, indem du die
        Werte löschst.
      </p>
      <p>
        Übungen, die du erfasst, sind mit Anleitung und Bildern für alle angemeldeten Nutzer sichtbar, zusammen mit deiner Benutzerkennung, aber ohne
        Namen oder E-Mail-Adresse. Trag dort keine persönlichen Angaben ein
        und lade keine Bilder hoch, auf denen andere Personen erkennbar sind. Die App verkleinert Bilder vor dem Hochladen und
        entfernt dabei Zusatzangaben wie den Aufnahmeort. Einzelne Bilder kannst du jederzeit löschen. Löschst du eine Übung, ist sie nicht mehr
        wählbar, bleibt aber mit ihren Bildern gespeichert, damit bestehende Trainings anderer Nutzer vollständig bleiben. Alle übrigen Daten
        kannst du in der App jederzeit ändern und löschen, Trainings, Körper- und Vitalwerte zudem als Datei sichern; sonst bleiben sie gespeichert, bis du die Löschung deines Kontos
        verlangst.
      </p>

      <h2>AI Insights</h2>
      <p>
        Diese Funktion ist nur für das Konto des Betreibers freigeschaltet. Erst wenn du dort eine Auswertung startest, gehen
        deine Trainings mit Notizen, Übungen und Trainingszielen über einen Server von Google in Zürich an OpenAI in den USA. Name,
        E-Mail-Adresse, Körper- und Vitalwerte werden nicht mitgeschickt. OpenAI verwendet die Daten nicht zum Trainieren
        seiner Modelle und bewahrt sie in der Regel höchstens 30 Tage auf, um Missbrauch zu erkennen. Mit dem Start willigst
        du in diese Bearbeitung ein (Art. 6 Abs. 1 lit. a und Art. 9 Abs. 2 lit. a DSGVO).
      </p>

      <h2>Anmeldung mit Google</h2>
      <p>
        Die App lässt sich nur mit einem Google-Konto nutzen. Für die Anmeldung wird Firebase Authentication von Google
        verwendet. Dabei werden Name, E-Mail-Adresse, Profilbild und eine Benutzerkennung aus deinem Google-Konto sowie
        IP-Adresse, Browserangaben und Zeitpunkte der Anmeldung verarbeitet und bei Google gespeichert, auch in den USA. Das
        dient allein dazu, dir den Zugang zur App zu geben (Art. 6 Abs. 1 lit. b DSGVO). Dein Passwort erhält die App nicht.
      </p>
      <p>
        Damit du angemeldet bleibst, speichert die App die Anmeldedaten in deinem Browser, bis du dich abmeldest. Dein
        Benutzerkonto bleibt gespeichert, bis du seine Löschung verlangst; eine E-Mail an die Adresse oben genügt.
      </p>

      <h2>Hosting und Server-Protokolle</h2>
      <p>
        Die App wird über Firebase Hosting ausgeliefert, einen Dienst von Google Ireland Limited, Gordon House, Barrow
        Street, Dublin 4, Irland, mit der Muttergesellschaft Google LLC in den USA. Beim Aufruf der App verarbeitet Google
        technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, Browser und Betriebssystem. Das
        dient allein der sicheren und zuverlässigen Auslieferung der Seite (berechtigtes Interesse, Art. 6 Abs. 1 lit. f
        DSGVO).
      </p>
      <p>
        Dabei können Daten in die USA übermittelt werden. Google LLC ist unter dem EU-US- und dem Swiss-US Data Privacy
        Framework zertifiziert; zusätzlich gelten die Standardvertragsklauseln von Google. Mehr dazu in der{' '}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
          Datenschutzerklärung von Google
        </a>
        .
      </p>

      <h2>Cookies, Analyse und Werbung</h2>
      <p>Die App selbst setzt keine Cookies, verwendet keine Analyse- oder Tracking-Werkzeuge und zeigt keine Werbung. Im
        Anmeldefenster von Google kann Google eigene Cookies setzen.</p>

      <h2>Kontakt per E-Mail</h2>
      <p>
        Schreibst du mir eine E-Mail, verwende ich deine Angaben nur, um deine Anfrage zu beantworten, und lösche sie, wenn
        sie nicht mehr gebraucht werden.
      </p>

      <h2>Deine Rechte</h2>
      <p>
        Du kannst Auskunft über deine Daten verlangen sowie ihre Berichtigung, Löschung oder Einschränkung und der
        Bearbeitung widersprechen. Schreib dafür an <a href={`mailto:${BETREIBER_EMAIL}`}>{BETREIBER_EMAIL}</a>; ich
        antworte innerhalb von 30 Tagen. Du kannst dich ausserdem bei einer Aufsichtsbehörde beschweren, in der Schweiz beim
        Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB,{' '}
        <a href="https://www.edoeb.admin.ch" target="_blank" rel="noreferrer">
          edoeb.admin.ch
        </a>
        ).
      </p>

      <h2>Änderungen</h2>
      <p>
        Diese Erklärung wird angepasst, sobald die App neue Funktionen erhält, die Daten anders bearbeiten.
      </p>
      <p>Stand: 29. Dezember 2026</p>

      <p className="recht-fuss">
        <Link to="/impressum">Impressum</Link>
      </p>
    </article>
  )
}
