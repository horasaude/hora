import { useMutation, useQuery } from '@tanstack/react-query'
import { buscarFeitoHoje, retomarTreino } from '../api/treinos.api'
import { hoje } from '../progressoLocal'

/** Se o treino já foi finalizado hoje (e retomado). Na prévia não consulta. */
export const useFeitoHoje = (treino: string, ativo: boolean) =>
  useQuery({
    queryKey: ['treino-feito-hoje', treino],
    queryFn: () => buscarFeitoHoje(treino, hoje()),
    enabled: ativo,
  })

export const useRetomar = (treino: string) =>
  useMutation({ mutationFn: () => retomarTreino(treino) })
