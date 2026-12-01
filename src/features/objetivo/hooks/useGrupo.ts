import { useQuery } from '@tanstack/react-query'
import { buscarGrupo } from '../api/grupo.api'

export const useGrupo = () =>
  useQuery({ queryKey: ['grupo-whatsapp'], queryFn: buscarGrupo, staleTime: 10 * 60_000 })
