import { useState } from 'react'
import { formatDatum, formatDifferenz, trend, useDaten, werteVon } from '../../daten'
import Icon from '../../ui/Icon'
import Kurve, { type Kurvenpunkt } from '../../ui/Kurve'
import { Kopf, Leer } from '../../ui/Seite'
import MessungBlatt, { type Art, type Eintrag } from './MessungBlatt'

type Groesse = { name: string; kurz: string; einheit: string; punkte: Kurvenpunkt[] }

const zahl = (wert: number) => wert.toLocaleString('de-CH')

function beschreibe(e: Eintrag) {
  return [
    typeof e.gewicht === 'number' && `${zahl(e.gewicht)} kg`,
    typeof e.fettanteil === 'number' && `${zahl(e.fettanteil)} % Fett`,
    typeof e.muskelanteil === 'number' && `${zahl(e.muskelanteil)} % Muskeln`,
    typeof e.ruhepuls === 'number' && `Ruhepuls ${zahl(e.ruhepuls)}`,
    typeof e.hrvVon === 'number' && `HRV ${e.hrvVon}–${e.hrvBis} ms`,
  ]
    .filter(Boolean)
    .join(', ')
}

export default function Koerper() {
  const { koerperwerte, vitalwerte } = useDaten()
  const [blatt, setBlatt] = useState<{ art: Art; eintrag?: Eintrag } | null>(null)
  const [gewaehlt, setGewaehlt] = useState('Körpergewicht')
  const [alle, setAlle] = useState(false)

  const groessen: Groesse[] = [
    { name: 'Körpergewicht', kurz: 'Gewicht', einheit: 'kg', punkte: werteVon(koerperwerte, 'gewicht') },
    { name: 'Fettanteil', kurz: 'Fett', einheit: '%', punkte: werteVon(koerperwerte, 'fettanteil') },
    { name: 'Muskelanteil', kurz: 'Muskeln', einheit: '%', punkte: werteVon(koerperwerte, 'muskelanteil') },
    { name: 'Ruhepuls', kurz: 'Ruhepuls', einheit: 'bpm', punkte: werteVon(vitalwerte, 'ruhepuls') },
    {
      name: 'HRV-Bereich',
      kurz: 'HRV',
      einheit: 'ms',
      punkte: vitalwerte.flatMap((v) =>
        v.hrvVon !== null && v.hrvBis !== null ? [{ datum: v.datum, wert: v.hrvVon, bis: v.hrvBis }] : [],
      ),
    },
  ].filter((g) => g.punkte.length > 0)
  const aktiv = groessen.find((g) => g.name === gewaehlt) ?? groessen[0]
  const veraenderung = aktiv && aktiv.punkte[0].bis === undefined ? trend(aktiv.punkte) : null

  const eintraege: { art: Art; eintrag: Eintrag }[] = [
    ...koerperwerte.map((eintrag) => ({ art: 'koerperwerte' as const, eintrag })),
    ...vitalwerte.map((eintrag) => ({ art: 'vitalwerte' as const, eintrag })),
  ].sort((a, b) => b.eintrag.datum.localeCompare(a.eintrag.datum) || b.eintrag.erstelltAm - a.eintrag.erstelltAm)

  return (
    <>
      <Kopf titel="Körper" foto="koerper" />
      {aktiv ? (
        <>
          <div className="messwerte" role="group" aria-label="Aktuelle Werte">
            {groessen.map((g) => {
              const letzter = g.punkte[g.punkte.length - 1]
              return (
                <button key={g.name} type="button" aria-pressed={g === aktiv} onClick={() => setGewaehlt(g.name)}>
                  <span>{g.kurz}</span>
                  <span className="zahl">
                    {zahl(letzter.wert)}
                    {letzter.bis !== undefined && `–${zahl(letzter.bis)}`} <small>{g.einheit}</small>
                  </span>
                </button>
              )
            })}
          </div>
          <section className="abschnitt">
            <h2>{aktiv.name}</h2>
            {veraenderung && (
              <p className="neben">
                {formatDifferenz(veraenderung.differenz, aktiv.einheit)} seit {formatDatum(veraenderung.seit)}
              </p>
            )}
            <Kurve key={aktiv.name} punkte={aktiv.punkte} einheit={aktiv.einheit} titel={aktiv.name} />
          </section>
          <section className="abschnitt">
            <h2>Einträge</h2>
            <ul className="liste">
              {eintraege.slice(0, alle ? undefined : 8).map(({ art, eintrag }) => (
                <li key={eintrag.id}>
                  <button type="button" className="zeile" onClick={() => setBlatt({ art, eintrag })}>
                    <span className="zeile-text">
                      <strong>{beschreibe(eintrag)}</strong>
                      <small>{formatDatum(eintrag.datum)}</small>
                    </span>
                    <Icon name="stift" groesse={20} />
                  </button>
                </li>
              ))}
            </ul>
            {!alle && eintraege.length > 8 && (
              <button type="button" className="knopf knopf-breit" onClick={() => setAlle(true)}>
                Alle {eintraege.length} anzeigen
              </button>
            )}
          </section>
        </>
      ) : (
        <Leer titel="Noch keine Werte" text="Erfasse Gewicht, Körperanteile oder Ruhepuls. Danach siehst du hier deinen Verlauf.">
          <button type="button" className="knopf knopf-haupt" onClick={() => setBlatt({ art: 'koerperwerte' })}>
            Werte erfassen
          </button>
        </Leer>
      )}
      {aktiv && (
        <button type="button" className="schwebend" aria-label="Werte erfassen" onClick={() => setBlatt({ art: 'koerperwerte' })}>
          <Icon name="plus" groesse={28} />
        </button>
      )}
      {blatt && <MessungBlatt {...blatt} onSchliessen={() => setBlatt(null)} />}
    </>
  )
}
