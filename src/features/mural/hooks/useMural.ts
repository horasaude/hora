import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  apagarConquista,
  buscarComentarios,
  buscarMural,
  comentarConquista,
  curtirConquista,
  publicarConquista,
} from '../api/mural.api'

const CHAVE = ['mural']

/** Mural paginado de 20 em 20 (Todas ou Minhas). */
export function useMural(minhas: boolean) {
  return useInfiniteQuery({
    queryKey: [...CHAVE, minhas],
    queryFn: ({ pageParam }) => buscarMural(pageParam, minhas),
    initialPageParam: null as string | null,
    getNextPageParam: (ultima) =>
      ultima.length < 20 ? undefined : ultima[ultima.length - 1]?.criadoEm,
  })
}

function useRecarregar() {
  const cliente = useQueryClient()
  return () => void cliente.invalidateQueries({ queryKey: CHAVE })
}

export function usePublicarConquista() {
  const recarregar = useRecarregar()
  return useMutation({
    mutationFn: (d: { tipo: string; texto: string; arquivo: File | null }) =>
      publicarConquista(d.tipo, d.texto, d.arquivo),
    onSuccess: recarregar,
  })
}

export function useAcoesConquista() {
  const recarregar = useRecarregar()
  return {
    curtir: useMutation({ mutationFn: curtirConquista, onSuccess: recarregar }),
    apagar: useMutation({ mutationFn: apagarConquista, onSuccess: recarregar }),
  }
}

export function useComentariosConquista(id: string) {
  const cliente = useQueryClient()
  const recarregar = useRecarregar()
  const q = useQuery({ queryKey: ['mural-comentarios', id], queryFn: () => buscarComentarios(id) })
  const comentar = useMutation({
    mutationFn: (texto: string) => comentarConquista(id, texto),
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: ['mural-comentarios', id] })
      recarregar()
    },
  })
  return { ...q, comentar }
}
