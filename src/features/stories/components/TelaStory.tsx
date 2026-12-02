import { useState } from 'react'
import type { GrupoStories } from '@/domain/stories'
import type { Story } from '../api/stories.api'
import { textos as t } from '../textos'
import { AcoesStory } from './AcoesStory'
import { PerfilTurma } from './PerfilTurma'

type Props = {
  grupo: GrupoStories<Story>
  indice: number
  story: Story
  duracao: number
  pausado: boolean
  setPausado: (p: boolean) => void
  aoAvancar: () => void
  aoVoltar: () => void
  aoFechar: () => void
}

function Barras({
  total,
  indice,
  duracao,
  pausado,
}: {
  total: number
  indice: number
  duracao: number
  pausado: boolean
}) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
          <span
            key={`${indice}-${i}`}
            className="block h-full bg-white"
            style={
              i < indice
                ? { width: '100%' }
                : i === indice
                  ? {
                      animation: `story-barra ${duracao}ms linear forwards`,
                      animationPlayState: pausado ? 'paused' : 'running',
                    }
                  : { width: 0 }
            }
          />
        </span>
      ))}
    </div>
  )
}

const minutos = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 60000)

/** Barras, nome da autora (toca para ver o perfil), há quanto tempo e fechar. */
function Cabecalho({ p, abrirPerfil }: { p: Props; abrirPerfil: (a: boolean) => void }) {
  return (
    <div className="relative z-10 flex flex-col gap-3 bg-gradient-to-b from-black/60 to-transparent p-3 pb-8">
      <Barras
        total={p.grupo.stories.length}
        indice={p.indice}
        duracao={p.duracao}
        pausado={p.pausado}
      />
      <div className="flex items-center justify-between text-white">
        <p className="text-[14px] font-bold">
          {p.grupo.minha ? (
            t.seu
          ) : (
            <button
              type="button"
              aria-label={t.verPerfil(p.grupo.autor)}
              onClick={() => abrirPerfil(true)}
              className="font-bold underline-offset-2 hover:underline"
            >
              {p.grupo.autor}
            </button>
          )}
          <span className="ml-2 font-normal text-white/70">{t.ha(minutos(p.story.criadoEm))}</span>
        </p>
        <button
          type="button"
          onClick={p.aoFechar}
          aria-label={t.fechar}
          className="grid size-9 place-items-center text-2xl"
        >
          ×
        </button>
      </div>
    </div>
  )
}

/** Um story na tela: foto inteira, autora e hora em cima, laterais para voltar e avançar, ações embaixo. */
export function TelaStory(p: Props) {
  const { grupo, story } = p
  const [perfilAberto, setPerfilAberto] = useState(false)
  const abrirPerfil = (aberto: boolean) => {
    setPerfilAberto(aberto)
    p.setPausado(aberto)
  }
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={grupo.autor}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b100e] font-sistema"
    >
      <div className="relative flex h-full w-full max-w-[460px] flex-col sm:h-[92vh] sm:overflow-hidden sm:rounded-[20px]">
        {story.foto ? (
          <img
            src={story.foto}
            alt={story.legenda ?? ''}
            className="absolute inset-0 size-full object-contain"
          />
        ) : (
          <p className="absolute inset-0 grid place-items-center text-sm text-white/70">
            {t.fotoIndisponivel}
          </p>
        )}
        <Cabecalho p={p} abrirPerfil={abrirPerfil} />
        <div className="relative z-0 flex flex-1">
          <button type="button" aria-label={t.anterior} onClick={p.aoVoltar} className="w-1/3" />
          <button type="button" aria-label={t.proximo} onClick={p.aoAvancar} className="flex-1" />
        </div>
        {perfilAberto && (
          <PerfilTurma perfilId={grupo.perfilId} aoFechar={() => abrirPerfil(false)} />
        )}
        <AcoesStory story={story} setPausado={p.setPausado} aoApagado={p.aoFechar} />
      </div>
    </div>
  )
}
