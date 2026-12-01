import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ObjetivoQuiz } from '@/domain/quiz'
import { buscarMeuPlano, definirObjetivo } from '../api/objetivo.api'

export const useMeuPlano = () => useQuery({ queryKey: ['meu-plano'], queryFn: buscarMeuPlano })

type Escolha = { objetivo: ObjetivoQuiz; peso: number | null; meta: number | null }

/** Salva o objetivo e recarrega o plano e a trilha (o tema em destaque muda). */
export function useDefinirObjetivo() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (e: Escolha) => definirObjetivo(e.objetivo, e.peso, e.meta),
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: ['meu-plano'] })
      void cliente.invalidateQueries({ queryKey: ['trilha'] })
    },
  })
}
