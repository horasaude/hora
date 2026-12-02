import { useState } from 'react'
import { BotaoBrilho, Janela } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import { CartaoDetalhe, Dados } from '../../components/CartaoDetalhe'
import { ocultarStory, type StoryPainel } from '../api/stories.api'
import { useAcaoPontos } from '../hooks/usePontos'
import { t } from '../textos'
import { ts } from '../textosStories'
import { ComentariosStory } from './ComentariosStory'

/** Story aberto grande: dados, comentários e "Ocultar story" (estorna os pontos). */
export function StoryJanela({ story, aoFechar }: { story: StoryPainel; aoFechar: () => void }) {
  const ocultar = useAcaoPontos(ocultarStory)
  const [confirmando, setConfirmando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const clicar = async () => {
    if (!confirmando) return setConfirmando(true)
    await ocultar.mutateAsync({ id: story.id, motivo: motivo.trim() || ts.motivoPadrao })
    aoFechar()
  }
  return (
    <Janela
      larga
      titulo={story.autor}
      aoFechar={aoFechar}
      rotuloFechar={t.fechar}
      rodape={
        <>
          <BotaoBrilho tom="cinza" onClick={aoFechar}>
            {t.fechar}
          </BotaoBrilho>
          <BotaoBrilho tom="coral" disabled={ocultar.isPending} onClick={clicar}>
            {confirmando ? ts.confirmar : ts.ocultar}
          </BotaoBrilho>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_19rem]">
        {story.foto && (
          <img
            src={story.foto}
            alt=""
            className="max-h-[65vh] w-full rounded-2xl bg-trilho object-contain"
          />
        )}
        <div className="flex flex-col gap-4">
          <CartaoDetalhe titulo={story.autor}>
            <Dados
              itens={[
                [ts.publicado, formatarDataHora(new Date(story.criadoEm))],
                ...(story.legenda ? [[ts.legenda, story.legenda] as [string, string]] : []),
              ]}
            />
            {confirmando && (
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium">{ts.motivo}</span>
                <input
                  className="min-h-10 rounded-xl border border-linha px-3"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                />
              </label>
            )}
            {ocultar.isError && <p className="text-[13px] text-coral">{ts.erro}</p>}
          </CartaoDetalhe>
          <ComentariosStory id={story.id} />
        </div>
      </div>
    </Janela>
  )
}
