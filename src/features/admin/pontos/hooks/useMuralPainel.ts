import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  comentariosPainel,
  listarMuralPainel,
  ocultarComentarioConquista,
  ocultarConquista,
} from '../api/mural.api'

export const useMuralPainel = () =>
  useQuery({ queryKey: ['mural-painel'], queryFn: listarMuralPainel })

export const useComentariosPainel = (id: string) =>
  useQuery({ queryKey: ['mural-painel', id], queryFn: () => comentariosPainel(id) })

export function useOcultarMural() {
  const cliente = useQueryClient()
  const recarregar = () => void cliente.invalidateQueries({ queryKey: ['mural-painel'] })
  return {
    conquista: useMutation({ mutationFn: ocultarConquista, onSuccess: recarregar }),
    comentario: useMutation({ mutationFn: ocultarComentarioConquista, onSuccess: recarregar }),
  }
}
