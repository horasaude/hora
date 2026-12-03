import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { atividadesDe } from '@/lib/atividades'
import { baixarArte, compartilharArte, montarArte } from '@/lib/arteStory'
import {
  compartilheiNoInstagram,
  fotoDoTreinoDeHoje,
  jaCompartilheiHoje,
} from '../api/compartilhar.api'
import { textos } from '../textos'
import { useHoje, useSequencia } from './useCheckin'

const t = textos.instagram
const NOME = 'treino-ora.png'

export type Resultado = { pontos: number; baixou: boolean }

/** Monta a arte com a foto do treino de hoje, abre o compartilhar e, se ela compartilhou, pede os pontos ao banco. */
export function useCompartilharTreino() {
  const hoje = useHoje()
  const { seguidos } = useSequencia()
  const cliente = useQueryClient()
  const feito = useQuery({
    queryKey: ['instagram-hoje', hoje],
    queryFn: () => jaCompartilheiHoje(hoje),
  })
  const compartilhar = useMutation({
    mutationFn: async (): Promise<Resultado> => {
      const treino = await fotoDoTreinoDeHoje(hoje)
      if (!treino) throw new Error('sem foto')
      const feitas = atividadesDe(treino.atividades)
      const [a, m, d] = hoje.split('-')
      const arte = await montarArte({
        foto: treino.foto,
        titulo: t.titulo,
        atividades: feitas.map((x) => x.nome).join(' + '),
        desenhos: feitas.map((x) => x.desenho),
        detalhe: t.detalhe(seguidos, `${d}/${m}/${a}`),
        rodape: t.rodape,
        logo: '/logo-ora-clara.svg',
      })
      const r = await compartilharArte(arte, NOME)
      if (r === 'sem-suporte') {
        baixarArte(arte, NOME)
        return { pontos: 0, baixou: true }
      }
      if (r === 'cancelou') return { pontos: 0, baixou: false }
      return { pontos: await compartilheiNoInstagram(), baixou: false }
    },
    onSuccess: (r) => {
      if (r.pontos <= 0) return
      for (const k of ['instagram-hoje', 'ranking', 'meus-pontos', 'ultimo-ponto', 'pontos-do-dia'])
        void cliente.invalidateQueries({ queryKey: [k] })
    },
  })
  return { jaFeito: feito.data === true, compartilhar }
}
