import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { buscarEvento, definirEvento } from '../api/evento.api'

export const useEvento = () => useQuery({ queryKey: ['evento-meta'], queryFn: buscarEvento })

export function useDefinirEvento() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: definirEvento,
    onSuccess: () => void cliente.invalidateQueries({ queryKey: ['evento-meta'] }),
  })
}
