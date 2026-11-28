import { createPortal } from 'react-dom'
import { BotaoBrilho } from '@/components/ui'
import { useCamera } from '../hooks/useCamera'
import { textos } from '../textos'
import { Silhueta } from './Silhueta'

const SEGUNDOS = 10

type Props = { lado: boolean; aoTirar: (f: File) => void; aoFechar: () => void }

/** Câmera em tela cheia com o contorno da pose e a contagem de 10 segundos. */
export function CameraGuiada({ lado, aoTirar, aoFechar }: Props) {
  const { video, ...c } = useCamera(true)
  const t = textos.camera
  const contando = c.contagem !== null
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.titulo}
      className="fixed inset-0 z-[80] flex flex-col bg-black text-white"
    >
      <div className="relative min-h-0 flex-1">
        <video
          ref={video}
          playsInline
          muted
          className={`h-full w-full object-contain ${c.frontal ? '-scale-x-100' : ''}`}
        />
        <Silhueta
          lado={lado}
          className="pointer-events-none absolute inset-x-0 top-[5%] mx-auto h-[90%] text-white/25"
        />
        {contando && (
          <p
            aria-live="assertive"
            className="absolute inset-0 grid place-items-center text-[120px] font-bold drop-shadow"
          >
            {c.contagem}
          </p>
        )}
        {c.erro && (
          <p role="alert" className="absolute inset-x-6 top-1/3 text-center text-base">
            {t.erro}
          </p>
        )}
      </div>
      <p className="px-5 pt-3 text-center text-sm">{lado ? t.dicaLado : t.dicaFrente}</p>
      <div className="flex flex-wrap items-center justify-center gap-3 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <BotaoBrilho tom="cinza" onClick={aoFechar}>
          {t.fechar}
        </BotaoBrilho>
        <BotaoBrilho tom="cinza" onClick={c.virar} disabled={contando || c.erro}>
          {t.virar}
        </BotaoBrilho>
        <BotaoBrilho
          tom="verde"
          onClick={() => c.disparar(SEGUNDOS, aoTirar)}
          disabled={contando || c.erro}
        >
          {contando ? t.contando : t.tirar}
        </BotaoBrilho>
      </div>
    </div>,
    document.body,
  )
}
