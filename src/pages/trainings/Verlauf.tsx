import {
  formatDatum,
  formatGewicht,
  formatSaetze,
  hoechstesGewicht,
  useDaten,
  type Eintrag,
} from '../../daten'

function formatVeraenderung(differenz: number) {
  const vorzeichen = differenz > 0 ? '+' : differenz < 0 ? '−' : '±'
  return `${vorzeichen}${formatGewicht(Math.abs(differenz))}`
}

export default function Verlauf() {
  const { uebungen, trainings } = useDaten()

  // Neueste zuerst, bei gleichem Datum das zuletzt gespeicherte
  const neueste = trainings.toReversed().toSorted((a, b) => b.datum.localeCompare(a.datum))
  const statistiken = uebungen
    .map((uebung) => ({
      uebung,
      verlauf: neueste.flatMap((t) =>
        t.eintraege.filter((e) => e.uebung === uebung.name).map((e) => ({ ...e, datum: t.datum })),
      ),
    }))
    .filter(({ verlauf }) => verlauf.length > 0)

  return (
    <>
      <section className="karte">
        <h2>Übersicht</h2>
        <dl>
          <dt>Trainings</dt>
          <dd>{trainings.length}</dd>
          <dt>Letztes Training</dt>
          <dd>{neueste.length > 0 ? formatDatum(neueste[0].datum) : '–'}</dd>
        </dl>
      </section>

      {statistiken.map(({ uebung, verlauf }) => (
        <section className="karte" key={uebung.name}>
          <h2>{uebung.name}</h2>
          <p>
            {verlauf.length}× trainiert
            {uebung.kategorie === 'Kraft' && `, Bestwert ${formatGewicht(hoechstesGewicht(verlauf))}`}
          </p>
          <div className="grafik-platzhalter">Hier erscheint später die Grafik</div>
          <Tabelle verlauf={verlauf} istKraft={uebung.kategorie === 'Kraft'} />
        </section>
      ))}
    </>
  )
}

type TabelleProps = { verlauf: (Eintrag & { datum: string })[]; istKraft: boolean }

function Tabelle({ verlauf, istKraft }: TabelleProps) {
  const gewichte = verlauf.map((e) => hoechstesGewicht([e]))
  const bestwert = Math.max(...gewichte)
  // Markiert wird das Training, in dem der Bestwert zum ersten Mal erreicht wurde
  const bestwertIndex = bestwert > 0 ? gewichte.lastIndexOf(bestwert) : -1

  return (
    <table>
      <thead>
        <tr>
          <th>Datum</th>
          {istKraft && <th>Sätze</th>}
          {istKraft && <th>Höchstes Gewicht</th>}
          <th>Notiz</th>
        </tr>
      </thead>
      <tbody>
        {verlauf.map((e, index) => (
          <tr key={index}>
            <td>{formatDatum(e.datum)}</td>
            {istKraft && (
              <td>
                {formatSaetze(e.saetze ?? []).map((text, i) => (
                  <div key={i}>{text}</div>
                ))}
              </td>
            )}
            {istKraft && (
              <td>
                {formatGewicht(gewichte[index])}
                {index + 1 < gewichte.length &&
                  ` (${formatVeraenderung(gewichte[index] - gewichte[index + 1])})`}
                {index === bestwertIndex && <strong> Bestwert</strong>}
              </td>
            )}
            <td>{e.notiz ?? '–'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
