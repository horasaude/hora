import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useFazerCheckin } from './useCheckin'

const api = vi.hoisted(() => ({ fazerCheckin: vi.fn(), verificarTreino: vi.fn() }))
const loc = vi.hoisted(() => ({ pedirPrecisao: vi.fn() }))
vi.mock('../api/checkin.api', async (orig) => ({ ...(await orig<object>()), ...api }))
vi.mock('@/lib/localizacao', () => loc)

const envolver = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
)

describe('selo de verificado no treino', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.fazerCheckin.mockResolvedValue(20)
    api.verificarTreino.mockResolvedValue(true)
  })

  it('treino com localização pede o selo depois do check-in', async () => {
    loc.pedirPrecisao.mockResolvedValue(35)
    const { result } = renderHook(() => useFazerCheckin(), { wrapper: envolver })
    result.current.mutate({ tipo: 'treino' })
    await waitFor(() => expect(result.current.data).toBe(20))
    expect(api.verificarTreino).toHaveBeenCalledWith(35)
  })

  it('sem localização o treino conta, sem selo', async () => {
    loc.pedirPrecisao.mockResolvedValue(null)
    const { result } = renderHook(() => useFazerCheckin(), { wrapper: envolver })
    result.current.mutate({ tipo: 'treino' })
    await waitFor(() => expect(result.current.data).toBe(20))
    expect(api.verificarTreino).not.toHaveBeenCalled()
  })

  it('outros hábitos nem pedem a localização', async () => {
    const { result } = renderHook(() => useFazerCheckin(), { wrapper: envolver })
    result.current.mutate({ tipo: 'sono' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(loc.pedirPrecisao).not.toHaveBeenCalled()
  })
})
