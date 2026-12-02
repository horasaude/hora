import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { agruparStories } from '@/domain/stories'
import {
  apagarStory,
  denunciarStory,
  buscarComentarios,
  buscarStories,
  comentarStory,
  curtirStory,
  marcarVisto,
  publicarStory,
} from '../api/stories.api'

const CHAVE = ['stories']

/** Stories no ar, agrupados por autora (atualiza a cada 2 min). */
export function useStories() {
  const q = useQuery({ queryKey: CHAVE, queryFn: buscarStories, refetchInterval: 120_000 })
  return { ...q, grupos: agruparStories(q.data ?? []) }
}

export function usePublicarStory() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (d: { arquivo: File; legenda: string }) => publicarStory(d.arquivo, d.legenda),
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: CHAVE })
      for (const k of ['ranking', 'meus-pontos', 'ultimo-ponto', 'pontos-do-dia'])
        void cliente.invalidateQueries({ queryKey: [k] })
    },
  })
}

/** Enquanto o visualizador está aberto a lista não recarrega (a ordem mudaria); recarrega ao fechar. */
export function useAcoesStory() {
  const cliente = useQueryClient()
  const recarregar = useCallback(
    () => void cliente.invalidateQueries({ queryKey: CHAVE }),
    [cliente],
  )
  return {
    visto: useMutation({ mutationFn: marcarVisto }),
    curtir: useMutation({ mutationFn: curtirStory }),
    apagar: useMutation({ mutationFn: apagarStory, onSuccess: recarregar }),
    denunciar: useMutation({ mutationFn: denunciarStory, onSuccess: recarregar }),
    recarregar,
  }
}

export function useComentarios(id: string | null) {
  const cliente = useQueryClient()
  const q = useQuery({
    queryKey: ['story-comentarios', id],
    queryFn: () => buscarComentarios(id ?? ''),
    enabled: Boolean(id),
  })
  const comentar = useMutation({
    mutationFn: (texto: string) => comentarStory(id ?? '', texto),
    onSuccess: () => void cliente.invalidateQueries({ queryKey: ['story-comentarios', id] }),
  })
  return { ...q, comentar }
}
