import { useEffect, useRef, useState, type RefObject } from 'react'
import type { MotivoFoto } from '@/domain/conferenciaFoto'
import { poseAoVivo } from '@/domain/poseAoVivo'
import type { Ponto } from '@/domain/silhueta'
import { lerQuadro, prepararLeitor } from '@/lib/poseCorpo'
import { quadro } from './useCamera'

const INTERVALO = 250
/** Leituras certas seguidas para escanear (cerca de 1 s) e para tirar a foto (mais 1,5 s). */
const PARA_ESCANEAR = 4
const PARA_TIRAR = 10
/** Quadros seguidos sem achar o corpo antes de pedir para se posicionar (um ou outro falha). */
const PERDIDAS = 4
/** Erros seguidos do leitor antes de desistir e oferecer a galeria. */
const ERROS = 12

export type Leitura = {
  pontos: Ponto[]
  largura: number
  altura: number
  motivo: MotivoFoto | null
  certas: number
}

type Opcoes = {
  video: RefObject<HTMLVideoElement | null>
  lado: boolean
  ativo: boolean
  nivelOk: boolean
  aoTirar: (f: File) => void
}

/** Lê a pose na câmera algumas vezes por segundo e tira a foto sozinha quando a pose
 * fica certa (e o celular nivelado) por alguns instantes. */
export function useLeituraAoVivo({ video, lado, ativo, nivelOk, aoTirar }: Opcoes) {
  const [leitura, setLeitura] = useState<Leitura | null>(null)
  const [semLeitor, setSemLeitor] = useState(false)
  const tirar = useRef(aoTirar)
  const nivel = useRef(nivelOk)
  useEffect(() => {
    tirar.current = aoTirar
    nivel.current = nivelOk
  })

  useEffect(() => {
    if (!ativo) return
    let viva = true
    let [certas, perdidas, erros, relogio] = [0, 0, 0, 0]
    /** Uma leitura; devolve true quando a foto já foi tirada. */
    const passo = async () => {
      const v = video.current
      if (!v?.videoWidth) return false
      const f = await lerQuadro(v)
      if (!viva) return true
      erros = 0
      perdidas = f.pontos.length ? 0 : perdidas + 1
      if (perdidas > 0 && perdidas < PERDIDAS) return false
      const motivo = poseAoVivo(f, lado ? 'lado' : 'frente')
      certas = motivo || !nivel.current ? 0 : certas + 1
      const { largura, altura } = f.mascara
      setLeitura({ pontos: f.pontos, largura, altura, motivo, certas })
      if (certas < PARA_TIRAR) return false
      const foto = await quadro(v)
      if (foto && viva) tirar.current(foto)
      return Boolean(foto)
    }
    const falhou = () => {
      erros += 1
      if (erros >= ERROS) setSemLeitor(true)
      return erros >= ERROS
    }
    const ler = (): void =>
      void passo()
        .catch(falhou)
        .then((parar) => {
          if (viva && !parar) relogio = window.setTimeout(ler, INTERVALO)
        })
    prepararLeitor().then(ler, () => viva && setSemLeitor(true))
    return () => {
      viva = false
      clearTimeout(relogio)
    }
  }, [video, lado, ativo])

  const escaneando = ativo && (leitura?.certas ?? 0) >= PARA_ESCANEAR
  return { leitura: ativo ? leitura : null, escaneando, semLeitor }
}
