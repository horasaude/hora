import { useState } from 'react'
import { EtiquetaBrilho } from '@/components/ui'
import { formatarDataHora } from '@/lib/datas'
import { Estado } from '../../components/Estado'
import type { StoryPainel } from '../api/stories.api'
import { useStoriesPainel } from '../hooks/usePontos'
import { ts } from '../textosStories'
import { StoryJanela } from './StoryJanela'

function Miniatura({ s, abrir }: { s: StoryPainel; abrir: () => void }) {
  return (
    <button
      type="button"
      onClick={abrir}
      className="flex flex-col overflow-hidden rounded-[18px] border border-[#ECEFED] bg-white text-left shadow-painel transition hover:-translate-y-0.5"
    >
      <div className="relative aspect-[9/16] w-full bg-trilho">
        {s.foto && <img src={s.foto} alt="" loading="lazy" className="size-full object-cover" />}
        {s.denuncias > 0 && (
          <span className="absolute top-2 left-2">
            <EtiquetaBrilho tom="dourado">{ts.denuncias(s.denuncias)}</EtiquetaBrilho>
          </span>
        )}
      </div>
      <div className="px-3 py-2.5 text-[13px]">
        <p className="truncate font-bold text-tinta">{s.autor}</p>
        <p className="truncate text-xs text-suave">
          {formatarDataHora(new Date(s.criadoEm))} · {ts.curtidas(s.curtidas)}
        </p>
      </div>
    </button>
  )
}

/** Stories no ar em grade; ao clicar, abre com os comentários e o Ocultar. */
export function AbaStories() {
  const stories = useStoriesPainel()
  const [aberto, setAberto] = useState<StoryPainel | null>(null)
  if (stories.isPending) return <Estado tipo="carregando" />
  if (stories.isError) return <Estado tipo="erro" tentar={() => stories.refetch()} />
  if (stories.data.length === 0) return <Estado tipo="vazio" texto={ts.vazio} />
  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
        {stories.data.map((s) => (
          <Miniatura key={s.id} s={s} abrir={() => setAberto(s)} />
        ))}
      </div>
      {aberto && <StoryJanela story={aberto} aoFechar={() => setAberto(null)} />}
    </>
  )
}
