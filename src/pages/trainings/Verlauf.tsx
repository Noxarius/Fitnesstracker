import { useState } from 'react'
import {
  formatDatum,
  formatGewicht,
  formatSaetze,
  hoechstesGewicht,
  useDaten,
  zuEntwurf,
  type Eintrag,
  type TrainingEntwurf,
} from '../../daten'
import Knoepfe from '../../Knoepfe'
import TrainingFormular from '../../TrainingFormular'

function formatVeraenderung(differenz: number) {
  const vorzeichen = differenz > 0 ? '+' : differenz < 0 ? '−' : '±'
  return `${vorzeichen}${formatGewicht(Math.abs(differenz))}`
}

export default function Verlauf() {
  const { findeUebung, trainings, loeschen } = useDaten()
  const [bearbeitet, setBearbeitet] = useState<TrainingEntwurf | null>(null)

  if (bearbeitet) {
    return (
      <TrainingFormular
        training={bearbeitet}
        onChange={setBearbeitet}
        onGespeichert={() => setBearbeitet(null)}
        onAbbrechen={() => setBearbeitet(null)}
      />
    )
  }

  // Neueste zuerst, bei gleichem Datum das zuletzt gespeicherte
  const neueste = trainings.toReversed()
  // Aus den Trainings statt der Übungsliste, damit auch gelöschte Übungen erscheinen
  const uebungIds = new Set(trainings.flatMap((t) => t.eintraege.map((e) => e.uebungId)))
  const statistiken = [...uebungIds]
    .map(findeUebung)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'))
    .map((uebung) => ({
      uebung,
      verlauf: neueste.flatMap((t) =>
        t.eintraege.filter((e) => e.uebungId === uebung.id).map((e) => ({ ...e, datum: t.datum })),
      ),
    }))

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

      {neueste.length > 0 && (
        <section className="kategorie">
          <h2>Alle Trainings</h2>
          <ul className="kartenraster">
            {neueste.map((t) => (
              <li className="karte" key={t.id}>
                <h3>{formatDatum(t.datum)}</h3>
                <p>{t.vorlage ? `Vorlage: ${t.vorlage.name}` : 'Ohne Vorlage'}</p>
                <p>{t.eintraege.map((e) => findeUebung(e.uebungId).name).join(', ')}</p>
                <Knoepfe
                  name={`Training vom ${formatDatum(t.datum)}`}
                  onBearbeiten={() => {
                    setBearbeitet({ ...t, eintraege: t.eintraege.map(zuEntwurf) })
                    window.scrollTo(0, 0)
                  }}
                  onLoeschen={() => loeschen('trainings', t.id)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {neueste.length > 0 && (
        <div className="kategorie">
          <h2>Nach Übung</h2>
        </div>
      )}
      {statistiken.map(({ uebung, verlauf }) => (
        <section className="karte" key={uebung.id}>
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
