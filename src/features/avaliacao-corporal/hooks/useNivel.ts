import { useEffect, useState } from 'react'
import { ouvirInclinacao } from '@/lib/sensorNivel'

/** Inclinação do celular ao vivo (beta), ou null se o aparelho não tem sensor ou não liberou. */
export function useNivel() {
  const [beta, setBeta] = useState<number | null>(null)
  useEffect(() => {
    let ultimo = 0
    return ouvirInclinacao((b) => {
      const agora = Date.now()
      if (agora - ultimo < 100) return
      ultimo = agora
      setBeta(Math.round(b * 10) / 10)
    })
  }, [])
  return beta
}
