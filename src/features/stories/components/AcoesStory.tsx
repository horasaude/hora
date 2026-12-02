import { useState } from 'react'
import type { Story } from '../api/stories.api'
import { useAcoesStory } from '../hooks/useStories'
import { textos as t } from '../textos'
import { Comentarios } from './Comentarios'

type Props = { story: Story; setPausado: (p: boolean) => void; aoApagado: () => void }

const botao =
  'flex min-h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-[13px] font-bold text-white backdrop-blur'

type Confirmar = { apagando: boolean; aoManter: () => void; aoApagar: () => void }

function ConfirmarApagar({ apagando, aoManter, aoApagar }: Confirmar) {
  return (
    <div
      role="alertdialog"
      className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 text-[14px] text-tinta"
    >
      <p className="w-full">{t.confirmarApagar}</p>
      <button
        type="button"
        onClick={aoManter}
        className="brilho brilho-cinza min-h-9 rounded-full px-4 text-[13px] font-bold"
      >
        {t.nao}
      </button>
      <button
        type="button"
        disabled={apagando}
        onClick={aoApagar}
        className="brilho brilho-coral min-h-9 rounded-full px-4 text-[13px] font-bold"
      >
        {t.sim}
      </button>
    </div>
  )
}

/** Curtida e comentários contados na hora (a lista só recarrega ao fechar); a dona pode apagar o dela. */
export function AcoesStory({ story, setPausado, aoApagado }: Props) {
  const acoes = useAcoesStory()
  const [curti, setCurti] = useState<Record<string, boolean>>({})
  const [novos, setNovos] = useState<Record<string, number>>({})
  const [aba, setAba] = useState<'comentarios' | 'apagar' | null>(null)
  const ligado = curti[story.id] ?? story.curti
  const curtidas = story.curtidas + (ligado === story.curti ? 0 : ligado ? 1 : -1)
  const abrir = (qual: typeof aba) => {
    setAba(qual)
    setPausado(qual !== null)
  }
  const alternar = () => {
    setCurti((c) => ({ ...c, [story.id]: !ligado }))
    acoes.curtir.mutate(story.id, {
      onError: () => setCurti((c) => ({ ...c, [story.id]: ligado })),
    })
  }
  return (
    <div className="relative z-10 flex flex-col gap-3 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10">
      {story.legenda && <p className="text-[15px] leading-snug text-white">{story.legenda}</p>}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={alternar}
          aria-pressed={ligado}
          aria-label={ligado ? t.descurtir : t.curtir}
          className={botao}
        >
          <span aria-hidden className={ligado ? 'text-coral' : ''}>
            {ligado ? '♥' : '♡'}
          </span>
          {curtidas}
        </button>
        <button type="button" onClick={() => abrir('comentarios')} className={botao}>
          {t.comentarios} {story.comentarios + (novos[story.id] ?? 0)}
        </button>
        {story.minha && (
          <button type="button" onClick={() => abrir('apagar')} className={`${botao} ml-auto`}>
            {t.apagar}
          </button>
        )}
      </div>
      {aba === 'apagar' && (
        <ConfirmarApagar
          apagando={acoes.apagar.isPending}
          aoManter={() => abrir(null)}
          aoApagar={() => acoes.apagar.mutate(story.id, { onSuccess: aoApagado })}
        />
      )}
      {aba === 'comentarios' && (
        <Comentarios
          id={story.id}
          aoFechar={() => abrir(null)}
          aoComentar={() => setNovos((n) => ({ ...n, [story.id]: (n[story.id] ?? 0) + 1 }))}
        />
      )}
    </div>
  )
}
