import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { AuswertungsFehler, werteAus } from './auswertung.js'

// Hält den OpenAI-Schlüssel vom Browser fern. Jede Anfrage kostet, darum nur für das eine Konto
export const auswerten = onCall({ region: 'europe-west6', timeoutSeconds: 180, maxInstances: 1 }, async ({ auth, data }) => {
  if (!auth) throw new HttpsError('unauthenticated', 'Nicht angemeldet')
  const { email, email_verified: bestaetigt } = auth.token
  const erlaubt = process.env.ERLAUBTE_EMAIL?.trim().toLowerCase()
  if (!erlaubt || !bestaetigt || email?.toLowerCase() !== erlaubt) throw new HttpsError('permission-denied', 'Nicht freigeschaltet')

  try {
    return await werteAus(data, process.env.OPENAI_API_KEY?.trim())
  } catch (e) {
    console.error(e)
    if (e instanceof AuswertungsFehler) throw new HttpsError(e.code, 'Auswertung fehlgeschlagen')
    throw new HttpsError('internal', 'Auswertung fehlgeschlagen')
  }
})
