import { useDaten } from '../../daten'
import Auswahl from './Auswahl'
import Erfassen from './Erfassen'

export default function Trainieren() {
  const { laufend } = useDaten()
  return laufend ? <Erfassen laufend={laufend} /> : <Auswahl />
}
