import { useEffect, useState } from 'react'
import { prepararLeitor } from '@/lib/poseCorpo'
import { pedirSensor } from '@/lib/sensorNivel'
import { destravarVoz } from '@/lib/voz'
import type { ValoresDados } from '../components/Passos'
import { esquemaDados } from '../schemas/dados.schema'
import { aoVivo, passosFinais, tutorial } from '../textosEscaneamento'
import { useEnviarAvaliacao } from './useAvaliacoes'

/** Dados, as telas do tutorial, o teste do som e o escaneamento (último passo). */
export const TOTAL_PASSOS = 1 + tutorial.length + 2

/** Passo a passo da avaliação. As fotos vêm do escaneamento ou, se preferir, da galeria.
 * Se uma foto não servir, avisa o motivo no último passo para escanear de novo. */
export function useFluxoAvaliacao(inicial: ValoresDados, aoConcluir: () => void) {
  const enviar = useEnviarAvaliacao()
  const [passo, setPasso] = useState(0)
  const [valores, setValores] = useState(inicial)
  const [fotos, setFotos] = useState<[File | null, File | null]>([null, null])
  const [aviso, setAviso] = useState<string | null>(null)
  const [escaneando, setEscaneando] = useState(false)
  const ultimo = passo === TOTAL_PASSOS - 1

  useEffect(() => {
    prepararLeitor().catch(() => undefined)
  }, [])

  const mandar = (frente: File, lado: File) =>
    enviar.mutate(
      { ...esquemaDados.parse(valores), frente, lado },
      {
        onSuccess: (r) => {
          if (r.ok) return aoConcluir()
          if (!r.refazer) return
          setAviso(
            `${r.refazer.foto === 'frente' ? 'Foto de frente' : 'Foto de lado'}: ${aoVivo[r.refazer.motivo]}.`,
          )
          setFotos([null, null])
        },
      },
    )

  const avancar = () => {
    if (passo === 0) {
      const r = esquemaDados.safeParse(valores)
      if (!r.success) return setAviso(r.error.issues[0]?.message ?? null)
    }
    setAviso(null)
    if (!ultimo) return setPasso(passo + 1)
    const [frente, lado] = fotos
    if (!frente || !lado) return setAviso(passosFinais.escanear.falta)
    mandar(frente, lado)
  }

  /** No toque de começar: libera o som e o sensor do nível (o iPhone pede aqui). */
  const comecar = () => {
    destravarVoz()
    setAviso(null)
    void pedirSensor().finally(() => setEscaneando(true))
  }

  const escaneado = (frente: File, lado: File) => {
    setEscaneando(false)
    setFotos([frente, lado])
    mandar(frente, lado)
  }

  const escolher = (i: 0 | 1, f: File | null) => setFotos((x) => (i === 0 ? [f, x[1]] : [x[0], f]))

  return {
    ...{ enviar, passo, setPasso, valores, setValores, fotos, aviso, avancar, ultimo },
    ...{ escaneando, setEscaneando, comecar, escaneado, escolher },
  }
}
