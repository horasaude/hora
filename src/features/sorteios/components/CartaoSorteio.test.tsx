import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CartaoSorteio } from './CartaoSorteio'

const api = vi.hoisted(() => ({ buscarMeusSorteios: vi.fn() }))
vi.mock('../api/sorteios.api', () => api)

const base = {
  id: '1',
  titulo: 'Sorteio de dezembro',
  sorteiaEm: '2026-12-20T23:00:00Z',
  sorteado: false,
  participo: true,
  ganhei: false,
  ganhadora: null,
  premio: null,
  detalhe: null,
}

const abrir = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CartaoSorteio />
    </QueryClientProvider>,
  )

describe('CartaoSorteio', () => {
  afterEach(cleanup)

  it('antes da data: mostra a data e que ela participa, sem o prêmio', async () => {
    api.buscarMeusSorteios.mockResolvedValue([base])
    abrir()
    expect(await screen.findByText(/Sorteio em 20\/12\/2026/)).toBeTruthy()
    expect(screen.getByText('Você está participando.')).toBeTruthy()
  })

  it('a ganhadora toca e vê prêmio e voucher', async () => {
    api.buscarMeusSorteios.mockResolvedValue([
      {
        ...base,
        sorteado: true,
        ganhei: true,
        ganhadora: 'Maria',
        premio: 'Kit ORA',
        detalhe: 'ORA-123',
      },
    ])
    abrir()
    fireEvent.click(await screen.findByText('Você ganhou o sorteio!'))
    expect(screen.getByText('Kit ORA')).toBeTruthy()
    expect(screen.getByText('ORA-123')).toBeTruthy()
  })

  it('as outras veem quem ganhou', async () => {
    api.buscarMeusSorteios.mockResolvedValue([{ ...base, sorteado: true, ganhadora: 'Maria' }])
    abrir()
    expect(await screen.findByText('Saiu o sorteio: Maria ganhou!')).toBeTruthy()
  })
})
