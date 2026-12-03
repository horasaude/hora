import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { atividadesDe } from '@/lib/atividades'
import { baixarArte, compartilharArte, montarArte } from '@/lib/arteStory'
import {
  compartilheiNoInstagram,
  fotoDoTreinoDeHoje,
  jaCompartilheiHoje,
} from '../api/compartilhar.api'
import { textos } from '../textos'
import { useHoje, useMeusCheckins } from './useCheckin'
import { useSuplementacao } from './useSuplementacao'

const t = textos.instagram
const NOME = 'treino-ora.png'

export type Resultado = { pontos: number; baixou: boolean }

const HABITOS = ['dieta', 'treino', 'agua', 'sono'] as const

/** Hábitos feitos hoje, na ordem do Seu dia, para o rodapé da arte. */
function useFeitosHoje(hoje: string) {
  const feitosHoje = useMeusCheckins().data?.hoje ?? []
  const suple = (useSuplementacao(hoje).data ?? []).length > 0
  return [
    ...HABITOS.filter((h) => feitosHoje.includes(h)).map((h) => textos.seuDia.curtos[h]),
    ...(suple ? [textos.seuDia.curtos.suplementacao] : []),
  ]
}

/** Monta a arte com a foto do treino de hoje, abre o compartilhar e, se ela compartilhou, pede os pontos ao banco. */
export function useCompartilharTreino() {
  const hoje = useHoje()
  const feitos = useFeitosHoje(hoje)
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
      const arte = await montarArte({
        feitos,
        foto: treino.foto,
        logo: '/logo-ora-clara.svg',
        etiqueta: t.etiqueta,
        titulo: feitas.length ? feitas.map((x) => x.nome).join(' + ') : t.titulo,
        desenhos: feitas.map((x) => x.desenho),
        rodape: t.rodape,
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
