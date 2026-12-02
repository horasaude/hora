import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  codigoIndicacao,
  listarAlunasSimples,
  listarFotos,
  listarIndicacoes,
  listarLancamentos,
  listarRegras,
  resumoPontos,
  type FiltroHistorico,
} from '../api/pontos.api'
import { listarHabitosPainel } from '../api/balanco.api'
import { listarSorteios } from '../api/sorteios.api'
import { listarComentariosPainel, listarStoriesPainel } from '../api/stories.api'
import { ACOES } from '../textos'

export const useResumoPontos = () =>
  useQuery({ queryKey: ['pontos-resumo'], queryFn: resumoPontos })
export const useRegras = () => useQuery({ queryKey: ['regras-pontos'], queryFn: listarRegras })
/** Nomes de todas as ações: as fixas e as criadas no painel. */
export function useNomesAcoes(): Record<string, string> {
  const regras = useRegras().data ?? []
  return {
    ...ACOES,
    ...Object.fromEntries(regras.filter((r) => r.propria).map((r) => [r.acao, r.nome])),
  }
}
export const useLancamentos = (f: FiltroHistorico) =>
  useQuery({
    queryKey: ['lancamentos', f],
    queryFn: () => listarLancamentos(f),
    placeholderData: keepPreviousData,
  })
export const useAlunasSimples = () =>
  useQuery({ queryKey: ['alunas-simples'], queryFn: listarAlunasSimples })
export const useFotos = () => useQuery({ queryKey: ['fotos-checkin'], queryFn: listarFotos })
export const useIndicacoes = () => useQuery({ queryKey: ['indicacoes'], queryFn: listarIndicacoes })
export const useCodigoIndicacao = (perfil: string) =>
  useQuery({ queryKey: ['codigo-indicacao', perfil], queryFn: () => codigoIndicacao(perfil) })

/** Mutação que atualiza tudo ao terminar (resumo, listas e histórico). */
export function useAcaoPontos<E, S>(fn: (d: E) => Promise<S>) {
  const cliente = useQueryClient()
  return useMutation({ mutationFn: fn, onSuccess: () => cliente.invalidateQueries() })
}
export const useStoriesPainel = () =>
  useQuery({ queryKey: ['stories-painel'], queryFn: listarStoriesPainel })
export const useComentariosPainel = (id: string) =>
  useQuery({ queryKey: ['comentarios-painel', id], queryFn: () => listarComentariosPainel(id) })
export const useHabitosPainel = () =>
  useQuery({ queryKey: ['balanco-habitos-painel'], queryFn: listarHabitosPainel })
export const useSorteiosPainel = () =>
  useQuery({ queryKey: ['sorteios-painel'], queryFn: listarSorteios })
