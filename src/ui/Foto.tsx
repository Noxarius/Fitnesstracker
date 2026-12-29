import griff800 from '../../assets/photos/griff-800.avif'
import griff1600 from '../../assets/photos/griff-1600.avif'
import hantel800 from '../../assets/photos/hantel-800.avif'
import hantel1600 from '../../assets/photos/hantel-1600.avif'
import koerper800 from '../../assets/photos/koerper-800.avif'
import koerper1600 from '../../assets/photos/koerper-1600.avif'
import kreide800 from '../../assets/photos/kreide-800.avif'
import kreide1600 from '../../assets/photos/kreide-1600.avif'
import leer800 from '../../assets/photos/leer-800.avif'
import leer1600 from '../../assets/photos/leer-1600.avif'
import login800 from '../../assets/photos/login-800.avif'
import login1600 from '../../assets/photos/login-1600.avif'
import uebungen800 from '../../assets/photos/uebungen-800.avif'
import uebungen1600 from '../../assets/photos/uebungen-1600.avif'
import verlauf800 from '../../assets/photos/verlauf-800.avif'
import verlauf1600 from '../../assets/photos/verlauf-1600.avif'

const fotos = {
  griff: [griff800, griff1600],
  hantel: [hantel800, hantel1600],
  koerper: [koerper800, koerper1600],
  kreide: [kreide800, kreide1600],
  leer: [leer800, leer1600],
  login: [login800, login1600],
  uebungen: [uebungen800, uebungen1600],
  verlauf: [verlauf800, verlauf1600],
}

export type FotoName = keyof typeof fotos

type Props = { name: FotoName; sizes?: string; lazy?: boolean }

// Reine Stimmung, darum ohne Alternativtext. Ausschnitt je Motiv in styles.css
export default function Foto({ name, sizes = '(min-width: 900px) 60rem, 100vw', lazy }: Props) {
  const [klein, gross] = fotos[name]
  return (
    <img
      className={`foto foto-${name}`}
      src={klein}
      srcSet={`${klein} 800w, ${gross} 1600w`}
      sizes={sizes}
      width={800}
      height={800}
      alt=""
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
    />
  )
}
