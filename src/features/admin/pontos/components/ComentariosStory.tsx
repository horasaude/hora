import { useState } from 'react'
import { BotaoBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import { Estado } from '../../components/Estado'
import { ocultarComentario } from '../api/stories.api'
import { useAcaoPontos, useComentariosPainel } from '../hooks/usePontos'
import { ts } from '../textosStories'

/** Comentários do story, cada um com Ocultar (dois cliques). */
export function ComentariosStory({ id }: { id: string }) {
  const lista = useComentariosPainel(id)
  const ocultar = useAcaoPontos(ocultarComentario)
  const [marcado, setMarcado] = useState<string | null>(null)
  if (lista.isPending) return <Estado tipo="carregando" />
  if (lista.isError) return <Estado tipo="erro" tentar={() => lista.refetch()} />
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-bold text-verde-escuro">{ts.comentarios}</p>
      {lista.data.length === 0 && <p className="text-[13px] text-suave">{ts.semComentarios}</p>}
      {lista.data.map((c) => (
        <div
          key={c.id}
          className="flex items-start justify-between gap-2 rounded-xl bg-trilho px-3 py-2"
        >
          <p className="min-w-0 text-[13px]">
            <span className="font-bold">{c.autor}</span> {c.texto}
            <span className="block text-xs text-suave">
              {formatarDataHora(new Date(c.criadoEm))}
            </span>
          </p>
          <BotaoBrilho
            tom="coral"
            disabled={ocultar.isPending}
            onClick={() => (marcado === c.id ? ocultar.mutate(c.id) : setMarcado(c.id))}
          >
            {marcado === c.id ? ts.confirmarComentario : ts.ocultarComentario}
          </BotaoBrilho>
        </div>
      ))}
      {ocultar.isError && <p className="text-[13px] text-coral">{ts.erro}</p>}
    </div>
  )
}
