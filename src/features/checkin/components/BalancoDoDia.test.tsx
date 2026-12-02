import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BalancoDoDia } from './BalancoDoDia'

const api = vi.hoisted(() => ({
  listarHabitosBalanco: vi.fn(),
  meuBalanco: vi.fn(),
  salvarBalanco: vi.fn(),
}))
vi.mock('../api/balanco.api', () => api)

function montar(hora: string) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(`2026-12-02T${hora}:00-03:00`))
  const q = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={q}>
      <BalancoDoDia />
    </QueryClientProvider>,
  )
}

describe('BalancoDoDia', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('antes das 18h avisa que abre às 18h', () => {
    montar('15:00')
    expect(screen.getByText(/abre às 18h/)).toBeTruthy()
    expect(api.listarHabitosBalanco).not.toHaveBeenCalled()
  })

  it('depois das 18h salva sono, fome e hábitos marcados', async () => {
    api.listarHabitosBalanco.mockResolvedValue([
      { id: 'h1', nome: 'Cafeína só até as 14h' },
      { id: 'h2', nome: 'Nada de doce hoje' },
    ])
    api.meuBalanco.mockResolvedValue(null)
    api.salvarBalanco.mockResolvedValue(2)
    montar('19:00')
    fireEvent.click(await screen.findByRole('button', { name: '7 h' }))
    fireEvent.click(screen.getByRole('button', { name: 'Normal' }))
    fireEvent.click(screen.getByLabelText('Nada de doce hoje'))
    fireEvent.click(screen.getByRole('button', { name: 'Salvar balanço' }))
    await waitFor(() => expect(api.salvarBalanco).toHaveBeenCalled())
    expect(api.salvarBalanco.mock.calls[0]?.[0]).toEqual({ sono: 7, fome: 3, habitos: ['h2'] })
    expect(await screen.findByText('Balanço salvo. +2 pontos!')).toBeTruthy()
  })
})
