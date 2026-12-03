import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useCompartilharTreino } from './useCompartilhar'

const api = vi.hoisted(() => ({
  fotoDoTreinoDeHoje: vi.fn(),
  jaCompartilheiHoje: vi.fn(),
  compartilheiNoInstagram: vi.fn(),
}))
const arte = vi.hoisted(() => ({
  montarArte: vi.fn(),
  compartilharArte: vi.fn(),
  baixarArte: vi.fn(),
}))
vi.mock('../api/compartilhar.api', () => api)
vi.mock('@/lib/arteStory', () => arte)
vi.mock('./useCheckin', () => ({
  useHoje: () => '2026-12-02',
  useMeusCheckins: () => ({ data: { hoje: ['treino', 'agua'] } }),
}))
vi.mock('./useSuplementacao', () => ({ useSuplementacao: () => ({ data: ['creatina'] }) }))

const envolver = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
)

async function rodar() {
  const { result } = renderHook(() => useCompartilharTreino(), { wrapper: envolver })
  result.current.compartilhar.mutate()
  await waitFor(() => expect(result.current.compartilhar.isSuccess).toBe(true))
  return result.current.compartilhar.data
}

describe('compartilhar o treino no story', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.fotoDoTreinoDeHoje.mockResolvedValue({
      foto: new Blob(['x']),
      atividades: 'yoga,musculacao',
    })
    api.jaCompartilheiHoje.mockResolvedValue(false)
    api.compartilheiNoInstagram.mockResolvedValue(10)
    arte.montarArte.mockResolvedValue(new Blob(['arte']))
  })

  it('compartilhou: pede os pontos ao banco e põe os hábitos feitos na arte', async () => {
    arte.compartilharArte.mockResolvedValue('compartilhou')
    expect(await rodar()).toEqual({ pontos: 10, baixou: false })
    const a = arte.montarArte.mock.calls[0]?.[0]
    expect(a.titulo).toBe('Musculação + Yoga')
    expect(a.desenhos).toHaveLength(2)
    expect(a.feitos).toEqual(['Treino', 'Água', 'Suplementação'])
  })

  it('cancelou: não ganha ponto', async () => {
    arte.compartilharArte.mockResolvedValue('cancelou')
    expect(await rodar()).toEqual({ pontos: 0, baixou: false })
    expect(api.compartilheiNoInstagram).not.toHaveBeenCalled()
  })

  it('computador: baixa a arte, sem ponto', async () => {
    arte.compartilharArte.mockResolvedValue('sem-suporte')
    expect(await rodar()).toEqual({ pontos: 0, baixou: true })
    expect(arte.baixarArte).toHaveBeenCalled()
    expect(api.compartilheiNoInstagram).not.toHaveBeenCalled()
  })
})
