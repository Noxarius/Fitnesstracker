import { useAktion } from './aktion'

type Props = {
  // Was bearbeitet oder gelöscht wird, z. B. «Vorlage Ganzkörper»
  name: string
  onBearbeiten: () => void
  onLoeschen: () => Promise<unknown>
}

export default function Knoepfe({ name, onBearbeiten, onLoeschen }: Props) {
  const { laeuft, fehler, ausfuehren } = useAktion()

  function loeschen() {
    if (window.confirm(`${name} wirklich löschen?`)) ausfuehren(onLoeschen)
  }

  return (
    <>
      <div className="knoepfe">
        <button type="button" className="sekundaer" aria-label={`${name} bearbeiten`} onClick={onBearbeiten}>
          Bearbeiten
        </button>
        <button
          type="button"
          className="sekundaer"
          aria-label={`${name} löschen`}
          disabled={laeuft}
          onClick={loeschen}
        >
          Löschen
        </button>
      </div>
      {fehler && <p className="fehler" role="alert">{fehler}</p>}
    </>
  )
}
