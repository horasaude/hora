import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { decidirAntesDepois, listarAntesDepois } from '../api/antesDepois.api'

export const useAntesDepoisPainel = () =>
  useQuery({ queryKey: ['antes-depois-painel'], queryFn: listarAntesDepois })

export function useDecidirAntesDepois() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (d: { id: string; aprovar: boolean }) => decidirAntesDepois(d.id, d.aprovar),
    onSuccess: () => void cliente.invalidateQueries({ queryKey: ['antes-depois-painel'] }),
  })
}
