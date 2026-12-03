import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { buscarOferta, enviarAntesDepois, type FotosAntesDepois } from '../api/antesDepois.api'

export const useOferta = () => useQuery({ queryKey: ['antes-depois'], queryFn: buscarOferta })

export function useEnviarAntesDepois() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (d: { fotos: FotosAntesDepois; autoriza: boolean }) =>
      enviarAntesDepois(d.fotos, d.autoriza),
    onSuccess: () => void cliente.invalidateQueries({ queryKey: ['antes-depois'] }),
  })
}
