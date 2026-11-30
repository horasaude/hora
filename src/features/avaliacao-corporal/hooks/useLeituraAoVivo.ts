import { useEffect, useRef, useState, type RefObject } from 'react'
import type { MotivoFoto } from '@/domain/conferenciaFoto'
import { poseAoVivo } from '@/domain/poseAoVivo'
import type { Ponto } from '@/domain/silhueta'
import { lerQuadro, prepararLeitor } from '@/lib/poseCorpo'
import { falar } from '@/lib/voz'
import { textos } from '../textos'
import { quadro } from './useCamera'

const INTERVALO = 250
/** Leituras certas seguidas para escanear (cerca de 1 s) e para tirar a foto (mais 1,5 s). */
const PARA_ESCANEAR = 4
const PARA_TIRAR = 10
/** Quadros seguidos sem achar o corpo antes de pedir para se posicionar (um ou outro falha). */
const PERDIDAS = 4

export type Leitura = {
  pontos: Ponto[]
  largura: number
  altura: number
  motivo: MotivoFoto | null
  certas: number
}

/** Lê a pose na câmera algumas vezes por segundo, fala o ajuste e tira a foto sozinha
 * quando a pose fica certa por alguns instantes. */
export function useLeituraAoVivo(
  video: RefObject<HTMLVideoElement | null>,
  lado: boolean,
  aoTirar: (f: File) => void,
) {
  const [leitura, setLeitura] = useState<Leitura | null>(null)
  const [semLeitor, setSemLeitor] = useState(false)
  const tirar = useRef(aoTirar)
  useEffect(() => {
    tirar.current = aoTirar
  })

  useEffect(() => {
    let viva = true
    let certas = 0
    let perdidas = 0
    let relogio = 0
    /** Uma leitura; devolve true quando a foto já foi tirada. */
    const passo = async () => {
      const v = video.current
      if (!v?.videoWidth) return false
      const f = await lerQuadro(v)
      if (!viva) return true
      perdidas = f.pontos.length ? 0 : perdidas + 1
      if (perdidas > 0 && perdidas < PERDIDAS) return false
      const motivo = poseAoVivo(f, lado ? 'lado' : 'frente')
      certas = motivo ? 0 : certas + 1
      falar(motivo ? textos.aoVivo[motivo] : textos.camera.escaneando)
      const { largura, altura } = f.mascara
      setLeitura({ pontos: f.pontos, largura, altura, motivo, certas })
      if (certas < PARA_TIRAR) return false
      const foto = await quadro(v)
      if (foto && viva) tirar.current(foto)
      return Boolean(foto)
    }
    const ler = (): void =>
      void passo()
        .catch(() => false)
        .then((feito) => {
          if (viva && !feito) relogio = window.setTimeout(ler, INTERVALO)
        })
    prepararLeitor().then(ler, () => viva && setSemLeitor(true))
    return () => {
      viva = false
      clearTimeout(relogio)
    }
  }, [video, lado])

  const escaneando = (leitura?.certas ?? 0) >= PARA_ESCANEAR
  return { leitura, escaneando, semLeitor }
}
