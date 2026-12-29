import { muskelgruppen, type Muskelgruppe } from './muskelgruppen'

type Props = {
  titel: string
  ausgewaehlt: Muskelgruppe[]
  gesperrt: Muskelgruppe[]
  onChange: (auswahl: Muskelgruppe[]) => void
}

export default function Muskelauswahl({ titel, ausgewaehlt, gesperrt, onChange }: Props) {
  function umschalten(muskel: Muskelgruppe) {
    onChange(
      ausgewaehlt.includes(muskel)
        ? ausgewaehlt.filter((m) => m !== muskel)
        : [...ausgewaehlt, muskel],
    )
  }

  return (
    <fieldset className="auswahl">
      <legend>{titel}</legend>
      {muskelgruppen.map((muskel) => (
        <label key={muskel}>
          <input
            type="checkbox"
            checked={ausgewaehlt.includes(muskel)}
            disabled={gesperrt.includes(muskel)}
            onChange={() => umschalten(muskel)}
          />
          {muskel}
        </label>
      ))}
    </fieldset>
  )
}
