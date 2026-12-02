import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ExecucaoPage } from './ExecucaoPage'

const api = vi.hoisted(() => ({
  buscarTreino: vi.fn(),
  buscarFeitoHoje: vi.fn(),
  retomarTreino: vi.fn(),
  registrarFeito: vi.fn(),
}))
vi.mock('../api/treinos.api', () => api)

const treino = {
  id: 't1',
  nome: 'Treino A',
  categoria: 'musculacao',
  duracao_minutos: 40,
  orientacoes: 'Aqueça bem.',
  aquecimento: '',
  alongamento: '',
  itens: [],
}

function montar() {
  const q = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={q}>
      <MemoryRouter initialEntries={['/app/treinos/t1']}>
        <Routes>
          <Route path="/app/treinos/:treinoId" element={<ExecucaoPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ExecucaoPage', () => {
  beforeEach(() => {
    localStorage.clear()
    api.buscarTreino.mockResolvedValue(treino)
  })
  afterEach(cleanup)

  it('treino finalizado hoje pede Retomar e depois abre o treino', async () => {
    api.buscarFeitoHoje.mockResolvedValue({ concluido: true, retomado: false })
    api.retomarTreino.mockResolvedValue({})
    montar()
    fireEvent.click(await screen.findByRole('button', { name: 'Retomar treino' }))
    expect(await screen.findByText('Aqueça bem.')).toBeTruthy()
    expect(api.retomarTreino).toHaveBeenCalledWith('t1')
  })

  it('já retomado não oferece retomar de novo', async () => {
    api.buscarFeitoHoje.mockResolvedValue({ concluido: true, retomado: true })
    montar()
    expect(await screen.findByText('Esse treino já foi retomado uma vez hoje.')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Retomar treino' })).toBeNull()
  })

  it('sem registro hoje abre o treino com a opção de cancelar o início', async () => {
    api.buscarFeitoHoje.mockResolvedValue(null)
    montar()
    expect(await screen.findByText('Aqueça bem.')).toBeTruthy()
    fireEvent.click(screen.getByText('Iniciei sem querer: cancelar o início'))
    expect(localStorage.getItem('ora:treino:t1')).toBeNull()
  })
})
