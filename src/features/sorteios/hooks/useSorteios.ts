import { useQuery } from '@tanstack/react-query'
import { buscarMeusSorteios } from '../api/sorteios.api'

export const useMeusSorteios = () =>
  useQuery({ queryKey: ['meus-sorteios'], queryFn: buscarMeusSorteios, refetchInterval: 60_000 })
