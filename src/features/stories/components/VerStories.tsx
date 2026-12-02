import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { inicioDoGrupo, type GrupoStories } from '@/domain/stories'
import type { Story } from '../api/stories.api'
import { useAcoesStory } from '../hooks/useStories'
import { TelaStory } from './TelaStory'

const DURACAO = 6000

type Props = { grupos: GrupoStories<Story>[]; inicio: number; aoFechar: () => void }

/** Posição atual (grupo e story) com avançar e voltar passando de uma autora para a outra. */
function useNavegacao(grupos: GrupoStories<Story>[], inicio: number, aoFechar: () => void) {
  const [pos, setPos] = useState(() => {
    const g = grupos[inicio]
    return { g: inicio, s: g ? inicioDoGrupo(g) : 0 }
  })
  const avancar = useCallback(() => {
    setPos((p) => {
      const atual = grupos[p.g]
      if (atual && p.s + 1 < atual.stories.length) return { g: p.g, s: p.s + 1 }
      const prox = grupos[p.g + 1]
      if (!prox) {
        queueMicrotask(aoFechar)
        return p
      }
      return { g: p.g + 1, s: inicioDoGrupo(prox) }
    })
  }, [grupos, aoFechar])
  const voltar = () =>
    setPos((p) => (p.s > 0 ? { g: p.g, s: p.s - 1 } : p.g > 0 ? { g: p.g - 1, s: 0 } : p))
  return { pos, avancar, voltar }
}

/** Visualizador em tela cheia: barrinhas de tempo, toque nas laterais, Esc fecha; pausa com os comentários abertos. */
export function VerStories({ grupos, inicio, aoFechar }: Props) {
  const { pos, avancar, voltar } = useNavegacao(grupos, inicio, aoFechar)
  const [pausado, setPausado] = useState(false)
  const acoes = useAcoesStory()
  const grupo = grupos[pos.g]
  const story = grupo?.stories[pos.s]
  const marcar = acoes.visto.mutate
  useEffect(() => {
    if (story && !story.minha && !story.visto) marcar(story.id)
  }, [story, marcar])
  useEffect(() => {
    if (pausado || !story) return
    const relogio = window.setTimeout(avancar, DURACAO)
    return () => window.clearTimeout(relogio)
  }, [pausado, story, avancar])
  const recarregar = acoes.recarregar
  useEffect(() => {
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = antes
      recarregar()
    }
  }, [recarregar])
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar()
      if (e.key === 'ArrowRight') avancar()
    }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [aoFechar, avancar])
  if (!grupo || !story) return null
  return createPortal(
    <TelaStory
      grupo={grupo}
      indice={pos.s}
      story={story}
      duracao={DURACAO}
      pausado={pausado}
      setPausado={setPausado}
      aoAvancar={avancar}
      aoVoltar={voltar}
      aoFechar={aoFechar}
    />,
    document.body,
  )
}
