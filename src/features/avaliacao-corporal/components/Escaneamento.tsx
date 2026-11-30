import { useEffect, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { BotaoBrilho } from '@/components/ui'
import { nivelado } from '@/domain/nivel'
import { falar } from '@/lib/voz'
import { useCamera } from '../hooks/useCamera'
import { useEscaneamento } from '../hooks/useEscaneamento'
import { useLeituraAoVivo, type Leitura } from '../hooks/useLeituraAoVivo'
import { useNivel } from '../hooks/useNivel'
import { camera as t } from '../textosEscaneamento'
import { avisoEscaneamento } from './avisoEscaneamento'
import { Esqueleto } from './Esqueleto'
import { Nivel } from './Nivel'
import { Silhueta } from './Silhueta'

type Props = { aoConcluir: (frente: File, lado: File) => void; aoFechar: () => void }

/** Toca a fala e repete a cada 6 segundos enquanto ela continuar valendo. */
function useFala(fala: string | null) {
  useEffect(() => {
    if (!fala) return
    falar(fala, true)
    const relogio = setInterval(() => falar(fala, true), 6000)
    return () => clearInterval(relogio)
  }, [fala])
}

type Quadro = {
  video: RefObject<HTMLVideoElement | null>
  frontal: boolean
  lado: boolean
  leitura: Leitura | null
  beta: number | null
  contagem: number | null
}

/** A câmera com as linhas do corpo (ou o contorno da pose), o nível e a contagem. */
function QuadroCamera({ video, frontal, lado, leitura, beta, contagem }: Quadro) {
  return (
    <div className="relative min-h-0 flex-1">
      <div className={`absolute inset-0 ${frontal ? '-scale-x-100' : ''}`}>
        <video ref={video} playsInline muted className="h-full w-full object-contain" />
        {leitura?.pontos.length ? (
          <Esqueleto leitura={leitura} />
        ) : (
          <Silhueta
            pose={lado ? 'lado' : 'frente'}
            className="pointer-events-none absolute inset-x-0 top-[5%] mx-auto h-[90%] text-white/25"
          />
        )}
      </div>
      {beta !== null && <Nivel beta={beta} rotulo={t.rotuloNivel} />}
      {contagem !== null && (
        <p
          aria-live="assertive"
          className="absolute inset-0 grid place-items-center text-[120px] font-bold drop-shadow"
        >
          {contagem}
        </p>
      )}
    </div>
  )
}

/** Escaneamento em tela cheia, como no Shaped: nível do celular, 10 segundos para se
 * posicionar, linhas do corpo ao vivo, ajuste escrito e falado, e a foto sai sozinha. */
export function Escaneamento({ aoConcluir, aoFechar }: Props) {
  const { video, ...c } = useCamera(true)
  const e = useEscaneamento(aoConcluir)
  const beta = useNivel()
  const nivelOk = nivelado(beta)
  const ativo = e.fase === 'lendo'
  const l = useLeituraAoVivo({ video, lado: e.lado, ativo, nivelOk, aoTirar: e.tirada })
  const aviso = avisoEscaneamento({ ...e, ...l, erro: c.erro, nivelOk })
  useFala(aviso.fala)
  const titulo = e.lado ? t.tituloLado : t.tituloFrente
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-[80] flex flex-col bg-black text-white"
    >
      <p className="px-5 pt-[calc(1rem+env(safe-area-inset-top))] text-center text-base font-bold">
        {titulo}
      </p>
      <QuadroCamera
        video={video}
        frontal={c.frontal}
        lado={e.lado}
        leitura={l.leitura}
        beta={beta}
        contagem={e.fase === 'contagem' ? e.contagem : null}
      />
      <p
        role="status"
        aria-live="polite"
        className={`min-h-[3.5rem] px-5 pt-3 text-center text-lg font-bold ${l.escaneando ? 'text-green-400' : ''}`}
      >
        {aviso.texto}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <BotaoBrilho tom="cinza" onClick={aoFechar}>
          {t.fechar}
        </BotaoBrilho>
        {e.fase === 'nivel' && !e.lado && (
          <BotaoBrilho tom="verde" onClick={e.comecar} disabled={!nivelOk || c.erro}>
            {t.comecar}
          </BotaoBrilho>
        )}
      </div>
    </div>,
    document.body,
  )
}
