export const BETREIBER_EMAIL = 'schoepfer.patrick97@gmail.com'

export default function Betreiber() {
  return (
    <address>
      Patrick Schöpfer
      <br />
      Axenfels 10a
      <br />
      6443 Morschach
      <br />
      Schweiz
      <br />
      E-Mail: <a href={`mailto:${BETREIBER_EMAIL}`}>{BETREIBER_EMAIL}</a>
    </address>
  )
}
