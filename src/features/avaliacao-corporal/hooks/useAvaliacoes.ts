import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { buscarAvaliacoes, enviarAvaliacao } from '../api/avaliacao.api'

export const useAvaliacoes = (perfil?: string) =>
  useQuery({
    queryKey: ['avaliacoes-corporais', perfil ?? 'eu'],
    queryFn: () => buscarAvaliacoes(perfil),
  })

export function useEnviarAvaliacao() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: enviarAvaliacao,
    onSuccess: (r) => {
      if (r.status !== 'pronta') return
      cliente.invalidateQueries({ queryKey: ['avaliacoes-corporais'] })
      cliente.invalidateQueries({ queryKey: ['medidas'] })
    },
  })
}
