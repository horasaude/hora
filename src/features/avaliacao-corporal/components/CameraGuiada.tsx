import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { BotaoBrilho } from '@/components/ui'
import { nivelado } from '@/domain/nivel'
import { falar } from '@/lib/voz'
import { useCamera } from '../hooks/useCamera'
import { useLeituraAoVivo, type Leitura } from '../hooks/useLeituraAoVivo'
import { useNivel } from '../hooks/useNivel'
import { textos } from '../textos'
import { Esqueleto } from './Esqueleto'
import { Nivel } from './Nivel'
import { Silhueta } from './Silhueta'

const t = textos.camera

type Estado = { erro: boolean; semLeitor: boolean; nivelOk: boolean; leitura: Leitura | null }

/** O que dizer agora, na ordem: câmera, leitor, nível do celular e pose. */
function avisoDaCamera({ erro, semLeitor, nivelOk, leitura }: Estado): string {
  if (erro) return t.erro
  if (semLeitor) return t.semLeitor
  if (!nivelOk) return t.nivel
  if (!leitura) return t.preparando
  return leitura.motivo ? textos.aoVivo[leitura.motivo] : t.escaneando
}

type Props = { lado: boolean; aoTirar: (f: File) => void; aoFechar: () => void }

/** Câmera em tela cheia, como no escaneamento: linhas do corpo ao vivo, o ajuste escrito e falado,
 * e a foto sai sozinha quando a pose fica certa. */
export function CameraGuiada({ lado, aoTirar, aoFechar }: Props) {
  const { video, ...c } = useCamera(true)
  const beta = useNivel()
  const nivelOk = nivelado(beta)
  const { leitura, escaneando, semLeitor } = useLeituraAoVivo(video, lado, nivelOk, aoTirar)
  const aviso = avisoDaCamera({ erro: c.erro, semLeitor, nivelOk, leitura })
  useEffect(() => falar(aviso), [aviso])
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lado ? t.tituloLado : t.tituloFrente}
      className="fixed inset-0 z-[80] flex flex-col bg-black text-white"
    >
      <p className="px-5 pt-[calc(1rem+env(safe-area-inset-top))] text-center text-base font-bold">
        {lado ? t.tituloLado : t.tituloFrente}
      </p>
      <div className={`relative min-h-0 flex-1 ${c.frontal ? '-scale-x-100' : ''}`}>
        <video ref={video} playsInline muted className="h-full w-full object-contain" />
        {leitura?.pontos.length ? (
          <Esqueleto leitura={leitura} />
        ) : (
          <Silhueta
            lado={lado}
            className="pointer-events-none absolute inset-x-0 top-[5%] mx-auto h-[90%] text-white/25"
          />
        )}
      </div>
      {beta !== null && (
        <div className="pointer-events-none absolute inset-x-0 top-[calc(3rem+env(safe-area-inset-top))]">
          <Nivel beta={beta} rotulo={t.rotuloNivel} />
        </div>
      )}
      <p
        role="status"
        aria-live="polite"
        className={`min-h-[3.5rem] px-5 pt-3 text-center text-lg font-bold ${escaneando ? 'text-green-400' : ''}`}
      >
        {aviso}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <BotaoBrilho tom="cinza" onClick={aoFechar}>
          {t.fechar}
        </BotaoBrilho>
        <BotaoBrilho tom="cinza" onClick={c.virar} disabled={c.erro || escaneando}>
          {t.virar}
        </BotaoBrilho>
      </div>
    </div>,
    document.body,
  )
}
