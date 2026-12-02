import { useState } from 'react'
import type { Story } from '../api/stories.api'
import { useAcoesStory } from '../hooks/useStories'
import { textos as t } from '../textos'
import { Comentarios } from './Comentarios'

type Props = { story: Story; setPausado: (p: boolean) => void; aoApagado: () => void }

const botao =
  'flex min-h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-[13px] font-bold text-white backdrop-blur'

type Confirmar = {
  texto: string
  sim: string
  nao: string
  ocupado: boolean
  aoManter: () => void
  aoConfirmar: () => void
}

function Confirmacao({ texto, sim, nao, ocupado, aoManter, aoConfirmar }: Confirmar) {
  return (
    <div
      role="alertdialog"
      className="flex flex-wrap items-center gap-2 rounded-2xl bg-white p-3 text-[14px] text-tinta"
    >
      <p className="w-full">{texto}</p>
      <button
        type="button"
        onClick={aoManter}
        className="brilho brilho-cinza min-h-9 rounded-full px-4 text-[13px] font-bold"
      >
        {nao}
      </button>
      <button
        type="button"
        disabled={ocupado}
        onClick={aoConfirmar}
        className="brilho brilho-coral min-h-9 rounded-full px-4 text-[13px] font-bold"
      >
        {sim}
      </button>
    </div>
  )
}

type Aba = 'comentarios' | 'apagar' | 'denunciar' | null
type PropsPainel = {
  aba: Aba
  story: Story
  acoes: ReturnType<typeof useAcoesStory>
  fechar: () => void
  aoApagado: () => void
  aoComentar: () => void
}

/** O que abre embaixo: confirmar apagar, confirmar denúncia ou os comentários. */
function Painel({ aba, story, acoes, fechar, aoApagado, aoComentar }: PropsPainel) {
  if (aba === 'apagar')
    return (
      <Confirmacao
        texto={t.confirmarApagar}
        sim={t.sim}
        nao={t.nao}
        ocupado={acoes.apagar.isPending}
        aoManter={fechar}
        aoConfirmar={() => acoes.apagar.mutate(story.id, { onSuccess: aoApagado })}
      />
    )
  if (aba === 'denunciar')
    return (
      <Confirmacao
        texto={t.confirmarDenuncia}
        sim={t.simDenunciar}
        nao={t.naoDenunciar}
        ocupado={acoes.denunciar.isPending}
        aoManter={fechar}
        aoConfirmar={() => acoes.denunciar.mutate(story.id, { onSuccess: aoApagado })}
      />
    )
  if (aba === 'comentarios')
    return <Comentarios id={story.id} aoFechar={fechar} aoComentar={aoComentar} />
  return null
}

/** Curtida e comentários contados na hora (a lista só recarrega ao fechar); a dona pode apagar o dela; as outras podem denunciar. */
export function AcoesStory({ story, setPausado, aoApagado }: Props) {
  const acoes = useAcoesStory()
  const [curti, setCurti] = useState<Record<string, boolean>>({})
  const [novos, setNovos] = useState<Record<string, number>>({})
  const [aba, setAba] = useState<Aba>(null)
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
        {story.minha ? (
          <button type="button" onClick={() => abrir('apagar')} className={`${botao} ml-auto`}>
            {t.apagar}
          </button>
        ) : (
          <button type="button" onClick={() => abrir('denunciar')} className={`${botao} ml-auto`}>
            {t.denunciar}
          </button>
        )}
      </div>
      <Painel
        aba={aba}
        story={story}
        acoes={acoes}
        fechar={() => abrir(null)}
        aoApagado={aoApagado}
        aoComentar={() => setNovos((n) => ({ ...n, [story.id]: (n[story.id] ?? 0) + 1 }))}
      />
    </div>
  )
}
