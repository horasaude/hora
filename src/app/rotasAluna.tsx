import { Navigate, type RouteObject } from 'react-router-dom'
import { AulaAntiga } from './AulaAntiga'

// Área da aluna (/app): moldura com a barra de baixo; cada tela carrega sob demanda.
const trilha = () => import('@/features/trilha')
const forum = () => import('@/features/forum')
const loja = () => import('@/features/loja')
const desafiosAluna = () => import('@/features/desafios')
const cardapios = () => import('@/features/cardapios')
const treinos = () => import('@/features/treinos')
const avaliacoes = () => import('@/features/avaliacoes')

export const rotasAluna: RouteObject[] = [
  {
    index: true,
    lazy: async () => ({ Component: (await import('@/features/inicio')).InicioPage }),
  },
  {
    path: 'dia',
    lazy: async () => ({ Component: (await import('@/features/checkin')).DiaPage }),
  },
  {
    path: 'meu-plano',
    lazy: async () => ({ Component: (await import('@/features/objetivo')).MeuPlanoPage }),
  },
  { path: 'comece', lazy: async () => ({ Component: (await trilha()).ComecePage }) },
  { path: 'trilha', lazy: async () => ({ Component: (await trilha()).TrilhaPage }) },
  { path: 'trilha/aula/:aulaId', lazy: async () => ({ Component: (await trilha()).AulaPage }) },
  { path: 'trilha/tema/:temaId', lazy: async () => ({ Component: (await trilha()).TemaPage }) },
  { path: 'aula/:aulaId', Component: AulaAntiga },
  { path: 'previa', lazy: async () => ({ Component: (await trilha()).PreviaPage }) },
  {
    path: 'previa/tema/:temaId',
    lazy: async () => ({ Component: (await trilha()).PreviaTemaPage }),
  },
  {
    path: 'previa/aula/:aulaId',
    lazy: async () => ({ Component: (await trilha()).PreviaAulaPage }),
  },
  // Cardápio, receitas e materiais ficam só dentro de cada tema.
  { path: 'cardapios', element: <Navigate to="/app/trilha" replace /> },
  { path: 'avaliacoes', lazy: async () => ({ Component: (await avaliacoes()).AvaliacoesPage }) },
  {
    path: 'avaliacoes/:anamneseId',
    lazy: async () => ({ Component: (await avaliacoes()).AnamnesePage }),
  },
  { path: 'treinos', lazy: async () => ({ Component: (await treinos()).TreinosPage }) },
  { path: 'treinos/:treinoId', lazy: async () => ({ Component: (await treinos()).ExecucaoPage }) },
  {
    path: 'previa/treinos',
    lazy: async () => ({ Component: (await treinos()).PreviaTreinosPage }),
  },
  {
    path: 'previa/treinos/:treinoId',
    lazy: async () => ({ Component: (await treinos()).PreviaExecucaoPage }),
  },
  {
    path: 'cardapios/receitas/:receitaId',
    lazy: async () => ({ Component: (await cardapios()).ReceitaPage }),
  },
  {
    path: 'cardapios/:cardapioId',
    lazy: async () => ({ Component: (await cardapios()).CardapioPage }),
  },
  {
    path: 'cardapios/:cardapioId/compras',
    lazy: async () => ({ Component: (await cardapios()).ListaComprasPage }),
  },
  {
    path: 'lives',
    lazy: async () => ({ Component: (await import('@/features/lives')).LivesPage }),
  },
  { path: 'desafios', lazy: async () => ({ Component: (await desafiosAluna()).DesafiosPage }) },
  {
    path: 'desafios/:desafioId',
    lazy: async () => ({ Component: (await desafiosAluna()).DesafioPage }),
  },
  {
    path: 'ranking',
    lazy: async () => ({ Component: (await import('@/features/ranking')).RankingPage }),
  },
  {
    path: 'mural',
    lazy: async () => ({ Component: (await import('@/features/mural')).MuralPage }),
  },
  { path: 'forum', lazy: async () => ({ Component: (await forum()).ForumPage }) },
  { path: 'loja', lazy: async () => ({ Component: (await loja()).LojaPage }) },
  { path: 'loja/:produtoId', lazy: async () => ({ Component: (await loja()).ProdutoPage }) },
  { path: 'forum/:duvidaId', lazy: async () => ({ Component: (await forum()).DuvidaPage }) },
  {
    path: 'perfil',
    lazy: async () => ({ Component: (await import('@/features/perfil')).PerfilPage }),
  },
  {
    path: 'perfil/indique',
    lazy: async () => ({ Component: (await import('@/features/perfil')).IndiquePage }),
  },
  {
    path: 'perfil/avaliacao',
    lazy: async () => ({
      Component: (await import('@/features/avaliacao-corporal')).AvaliacaoCorporalPage,
    }),
  },
  {
    path: 'perfil/conta',
    lazy: async () => ({ Component: (await import('@/features/perfil')).ContaPage }),
  },
  { path: '*', element: <Navigate to="/app" replace /> },
]
