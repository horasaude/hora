import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AbaStories } from './AbaStories'

const api = vi.hoisted(() => ({
  listarStoriesPainel: vi.fn(),
  listarComentariosPainel: vi.fn(),
  ocultarStory: vi.fn(),
  ocultarComentario: vi.fn(),
}))
vi.mock('../api/stories.api', () => api)

function montar() {
  const q = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={q}>
      <AbaStories />
    </QueryClientProvider>,
  )
}

describe('AbaStories', () => {
  afterEach(cleanup)

  it('mostra vazio quando não há story no ar', async () => {
    api.listarStoriesPainel.mockResolvedValue([])
    montar()
    expect(await screen.findByText('Nenhum story no ar agora.')).toBeTruthy()
  })

  it('oculta o story com motivo e oculta comentário em dois cliques', async () => {
    api.listarStoriesPainel.mockResolvedValue([
      {
        id: 's1',
        autor: 'Bia',
        foto: null,
        legenda: 'Treino',
        criadoEm: '2026-12-02T12:00:00Z',
        curtidas: 1,
        comentarios: 1,
        denuncias: 2,
      },
    ])
    api.listarComentariosPainel.mockResolvedValue([
      { id: 'c1', autor: 'Ana', texto: 'feio', criadoEm: '2026-12-02T12:10:00Z' },
    ])
    api.ocultarStory.mockResolvedValue(undefined)
    api.ocultarComentario.mockResolvedValue(undefined)
    montar()
    expect(await screen.findByText('2 denúncias')).toBeTruthy()
    fireEvent.click(await screen.findByText('Bia'))
    fireEvent.click(await screen.findByRole('button', { name: 'Ocultar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    await waitFor(() => expect(api.ocultarComentario).toHaveBeenCalled())
    expect(api.ocultarComentario.mock.calls[0]?.[0]).toBe('c1')
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar story' }))
    fireEvent.change(screen.getByLabelText('Motivo (opcional)'), {
      target: { value: 'foto imprópria' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar e estornar os pontos?' }))
    await waitFor(() => expect(api.ocultarStory).toHaveBeenCalled())
    expect(api.ocultarStory.mock.calls[0]?.[0]).toEqual({ id: 's1', motivo: 'foto imprópria' })
  })
})
