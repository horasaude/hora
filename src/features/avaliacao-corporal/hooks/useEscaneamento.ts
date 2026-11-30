import { useEffect, useRef, useState } from 'react'
import { falar } from '@/lib/voz'

export type Fase = 'nivel' | 'contagem' | 'lendo' | 'foto'
const SEGUNDOS = 10

/** Roteiro do escaneamento: nível do celular, 10 segundos para se posicionar, leitura da pose
 * de frente, foto, e o mesmo para a de lado. No fim entrega as duas fotos. */
export function useEscaneamento(aoConcluir: (frente: File, lado: File) => void) {
  const [fase, setFase] = useState<Fase>('nivel')
  const [lado, setLado] = useState(false)
  const [contagem, setContagem] = useState(SEGUNDOS)
  const frente = useRef<File | null>(null)

  useEffect(() => {
    if (fase !== 'contagem') return
    let falta = SEGUNDOS
    const relogio = setInterval(() => {
      falta -= 1
      if (falta <= 3 && falta >= 1) falar(`n${falta}`, true)
      if (falta > 0) return setContagem(falta)
      clearInterval(relogio)
      setFase('lendo')
    }, 1000)
    return () => clearInterval(relogio)
  }, [fase, lado])

  const contar = (deLado: boolean) => {
    setLado(deLado)
    setContagem(SEGUNDOS)
    setFase('contagem')
    falar(deLado ? 'intro_lado' : 'intro_frente', true)
  }

  const comecar = () => contar(false)

  const tirada = (f: File) => {
    if (!lado) {
      frente.current = f
      falar('foto', true)
      window.setTimeout(() => contar(true), 1500)
      return setFase('foto')
    }
    falar('fim', true)
    if (frente.current) aoConcluir(frente.current, f)
  }

  return { fase, lado, contagem, comecar, tirada }
}
