// Eigene Strich-Icons auf einem 24er-Raster
const pfade = {
  start: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  verlauf: 'M4 19h16M7 19v-5M12 19V9M17 19V5',
  hantel: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',
  uebungen: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  koerper: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8 9a6 6 0 0 1 8 0l-2.500 3h-3zM12 9.500l1-1.500',
  profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500a7.500 7.500 0 0 1 15 0',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  haken: 'M5 12.500 10 17.500 19.500 7',
  zurueck: 'M15 5l-7 7 7 7',
  weiter: 'M9 5l7 7-7 7',
  hoch: 'M5 15l7-7 7 7',
  runter: 'M5 9l7 7 7-7',
  schliessen: 'M6 6l12 12M18 6 6 18',
  suche: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500',
  papierkorb: 'M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5',
  stift: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  achtung: 'M12 4 2.500 20h19zM12 10v4.500M12 17.300v.01',
  herunterladen: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  kalender: 'M4 6h16v14H4zM4 10h16M8 3.500V6M16 3.500V6',
} as const

export type IconName = keyof typeof pfade

export default function Icon({ name, groesse = 24 }: { name: IconName; groesse?: number }) {
  return (
    <svg
      className="icon"
      width={groesse}
      height={groesse}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={pfade[name]} />
    </svg>
  )
}
