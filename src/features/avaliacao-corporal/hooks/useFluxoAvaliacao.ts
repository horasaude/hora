import { useState } from 'react'
import type { ValoresDados } from '../components/Passos'
import { esquemaDados } from '../schemas/dados.schema'
import { textos } from '../textos'
import { useEnviarAvaliacao } from './useAvaliacoes'

/** Passo a passo da avaliação: dados, foto de frente, foto de lado e envio.
 * Se a IA pedir para refazer, limpa as fotos e volta para a de frente com o motivo. */
export function useFluxoAvaliacao(inicial: ValoresDados, aoConcluir: () => void) {
  const enviar = useEnviarAvaliacao()
  const [passo, setPasso] = useState(0)
  const [valores, setValores] = useState(inicial)
  const [fotos, setFotos] = useState<[File | null, File | null]>([null, null])
  const [aviso, setAviso] = useState<string | null>(null)

  const mandar = (frente: File, lado: File) =>
    enviar.mutate(
      { ...esquemaDados.parse(valores), frente, lado },
      {
        onSuccess: (r) => {
          if (r.status === 'pronta') return aoConcluir()
          if (r.status !== 'refazer') return
          setAviso(r.motivo ?? textos.falha)
          setFotos([null, null])
          setPasso(1)
        },
      },
    )

  const avancar = () => {
    if (passo === 0) {
      const r = esquemaDados.safeParse(valores)
      if (!r.success) return setAviso(r.error.issues[0]?.message ?? null)
    } else if (!fotos[passo - 1]) return setAviso(textos.fotos.falta)
    setAviso(null)
    if (passo < 2) return setPasso(passo + 1)
    const [frente, lado] = fotos
    if (frente && lado) mandar(frente, lado)
  }

  const escolherFoto = (f: File | null) => setFotos((x) => (passo === 1 ? [f, x[1]] : [x[0], f]))

  return { enviar, passo, setPasso, valores, setValores, fotos, escolherFoto, aviso, avancar }
}
