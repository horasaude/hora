import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { diaEmBrasilia, horaEmBrasilia } from '@/lib/datas'
import { listarHabitosBalanco, meuBalanco, salvarBalanco } from '../api/balanco.api'

export const HORA_BALANCO = 18

/** Dia de hoje e se o balanço já abriu (18h em Brasília; o banco confere de novo). */
export function useAberturaBalanco() {
  const [agora] = useState(() => new Date())
  return { dia: diaEmBrasilia(agora), aberto: horaEmBrasilia(agora) >= HORA_BALANCO }
}

export function useBalanco(dia: string, ativo: boolean) {
  const habitos = useQuery({
    queryKey: ['balanco-habitos'],
    queryFn: listarHabitosBalanco,
    enabled: ativo,
  })
  const meu = useQuery({
    queryKey: ['balanco', dia],
    queryFn: () => meuBalanco(dia),
    enabled: ativo,
  })
  return { habitos, meu }
}

export function useSalvarBalanco(dia: string) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: salvarBalanco,
    onSuccess: () => {
      void cliente.invalidateQueries({ queryKey: ['balanco', dia] })
      void cliente.invalidateQueries({ queryKey: ['pontos-do-dia'] })
    },
  })
}
