import { useEffect, useState } from 'react'
import { prepararLeitor } from '@/lib/poseCorpo'
import type { ValoresDados } from '../components/Passos'
import { esquemaDados } from '../schemas/dados.schema'
import { textos } from '../textos'
import { useEnviarAvaliacao } from './useAvaliacoes'

/** Passo a passo da avaliação: dados, foto de frente, foto de lado e envio.
 * Se uma foto não servir, limpa só ela e volta para ela com o motivo. */
export function useFluxoAvaliacao(inicial: ValoresDados, aoConcluir: () => void) {
  const enviar = useEnviarAvaliacao()
  const [passo, setPasso] = useState(0)
  const [valores, setValores] = useState(inicial)
  const [fotos, setFotos] = useState<[File | null, File | null]>([null, null])
  const [aviso, setAviso] = useState<string | null>(null)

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
          const deFrente = r.refazer.foto === 'frente'
          setAviso(textos.motivos[r.refazer.motivo])
          setFotos(([frente, lado]) => (deFrente ? [null, lado] : [frente, null]))
          setPasso(deFrente ? 1 : 2)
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

  /** Foto tirada pela câmera: segue sozinha para a de lado e, depois dela, envia. */
  const [seguida, setSeguida] = useState(false)
  const tirada = (f: File) => {
    const novas: [File | null, File | null] = passo === 1 ? [f, fotos[1]] : [fotos[0], f]
    setFotos(novas)
    setAviso(null)
    setSeguida(passo === 1)
    if (passo === 1) return setPasso(2)
    if (novas[0] && novas[1]) mandar(novas[0], novas[1])
  }

  return {
    ...{ enviar, passo, setPasso, valores, setValores, fotos, aviso, avancar },
    ...{ escolherFoto, tirada, seguida },
  }
}
