import { Link } from 'react-router'
import Betreiber from './Betreiber'
import RechtKopf from './RechtKopf'

export default function Impressum() {
  return (
    <article className="recht">
      <RechtKopf titel="Impressum" />

      <h2>Verantwortlich</h2>
      <Betreiber />

      <h2>Art der Website</h2>
      <p>Private, nicht kommerzielle Web-App zum Erfassen des eigenen Trainings. Es werden keine Waren oder Dienstleistungen verkauft.</p>

      <h2>Haftung für Inhalte</h2>
      <p>
        Die Inhalte dieser App wurden mit Sorgfalt erstellt. Für Richtigkeit, Vollständigkeit und Aktualität wird keine
        Gewähr übernommen. Die App ersetzt keine ärztliche oder sportwissenschaftliche Beratung; Training erfolgt auf
        eigene Verantwortung.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Für Inhalte verlinkter fremder Websites sind ausschliesslich deren Betreiber verantwortlich. Zum Zeitpunkt der
        Verlinkung waren keine rechtswidrigen Inhalte erkennbar.
      </p>

      <h2>Urheberrecht</h2>
      <p>
        Texte, Bilder und Programmcode dieser App sind urheberrechtlich geschützt. Eine Verwendung ausserhalb der App ist
        nur mit schriftlicher Zustimmung erlaubt.
      </p>

      <h2>Verwendete Grafiken</h2>
      <p>
        Die Formen der Muskelgrafik stammen aus «react-body-highlighter», © 2020 GV79, und stehen unter der{' '}
        <a href="/lizenzen.txt">MIT-Lizenz</a>.
      </p>

      <p className="recht-fuss">
        <Link to="/datenschutz">Datenschutzerklärung</Link>
      </p>
    </article>
  )
}
