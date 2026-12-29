// Auffangnetz für unerwartete Fehler. Erfasste Werte liegen da bereits auf dem Gerät.
export default function Fehler() {
  return (
    <main className="seite">
      <div className="leer" role="alert">
        <h1>Da ist etwas schiefgelaufen</h1>
        <p>Deine erfassten Werte sind gespeichert. Lade die App neu, um weiterzumachen.</p>
        <button className="knopf knopf-haupt" onClick={() => window.location.assign('/')}>
          Neu laden
        </button>
      </div>
    </main>
  )
}
