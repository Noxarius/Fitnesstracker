type Props = { titel: string; text: string }

export default function Platzhalter({ titel, text }: Props) {
  return (
    <section className="karte">
      <h2>{titel}</h2>
      <p>{text}</p>
    </section>
  )
}
