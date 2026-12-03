import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { minhaSuplementacao, salvarSuplementacao } from '../api/suplementos.api'

export function useSuplementacao(dia: string) {
  return useQuery({ queryKey: ['suplementacao', dia], queryFn: () => minhaSuplementacao(dia) })
}

export function useSalvarSuplementacao(dia: string) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: salvarSuplementacao,
    onSuccess: () => {
      for (const k of ['suplementacao', 'pontos-do-dia', 'meus-pontos', 'ranking'])
        void cliente.invalidateQueries({ queryKey: k === 'suplementacao' ? [k, dia] : [k] })
    },
  })
}
