export const muskelgruppen = [
  'Brust',
  'Rücken',
  'Schultern',
  'Bizeps',
  'Trizeps',
  'Unterarme',
  'Bauch',
  'Gesäss',
  'Quadrizeps',
  'Beinbeuger',
  'Waden',
] as const

export type Muskelgruppe = (typeof muskelgruppen)[number]
