import { useQuery } from '@tanstack/react-query'
import { localizacaoBloqueada } from '@/lib/localizacao'

/** Se a localização está bloqueada para o site, o treino sai sem o selo: a janela avisa. */
export function useLocalizacaoBloqueada() {
  return useQuery({
    queryKey: ['localizacao-bloqueada'],
    queryFn: localizacaoBloqueada,
    staleTime: 0,
  })
}
