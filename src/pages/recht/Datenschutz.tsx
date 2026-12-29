import { Link } from 'react-router'
import Betreiber, { BETREIBER_EMAIL } from './Betreiber'

export default function Datenschutz() {
  return (
    <article className="recht">
      <h1>Datenschutzerklärung</h1>
      <p>
        Diese Erklärung beschreibt, welche Personendaten beim Besuch dieser App bearbeitet werden. Sie richtet sich nach dem
        Schweizer Datenschutzgesetz (DSG) und, soweit anwendbar, nach der Datenschutz-Grundverordnung der EU (DSGVO).
      </p>

      <h2>Verantwortlicher</h2>
      <Betreiber />

      <h2>Deine Trainingsdaten</h2>
      <p>
        Übungen, Vorlagen, Trainings und Körperwerte, die du in der App erfasst, bleiben in deinem Browser. Sie werden nicht
        an einen Server übertragen, nicht gespeichert und sind nach dem Schliessen oder Neuladen der Seite wieder weg. Es
        gibt kein Konto und keine Anmeldung.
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
      <p>Die App setzt keine Cookies, verwendet keine Analyse- oder Tracking-Werkzeuge und zeigt keine Werbung.</p>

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
        Diese Erklärung wird angepasst, sobald die App neue Funktionen erhält, die Daten anders bearbeiten, zum Beispiel
        eine Anmeldung oder eine Speicherung in der Cloud.
      </p>
      <p>Stand: 29. Dezember 2026</p>

      <p className="recht-fuss">
        <Link to="/impressum">Impressum</Link>
      </p>
    </article>
  )
}
