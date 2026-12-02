import { afterEach, describe, expect, it, vi, beforeEach } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { agruparStories } from '@/domain/stories'
import type { Story } from '../api/stories.api'
import { VerStories } from './VerStories'

const api = vi.hoisted(() => ({
  marcarVisto: vi.fn(),
  curtirStory: vi.fn(),
  apagarStory: vi.fn(),
  buscarComentarios: vi.fn(),
  comentarStory: vi.fn(),
  denunciarStory: vi.fn(),
  buscarPerfilTurma: vi.fn(),
}))
vi.mock('../api/stories.api', () => api)

const story = (id: string, perfilId: string, criadoEm: string, visto = false): Story => ({
  id,
  perfilId,
  autor: perfilId === 'ana' ? 'Ana' : 'Bia',
  minha: false,
  visto,
  criadoEm,
  foto: `https://x/${id}.webp`,
  legenda: `legenda ${id}`,
  curtidas: 2,
  curti: false,
  comentarios: 0,
})

const grupos = agruparStories([
  story('1', 'ana', '2026-12-02T10:00:00Z', true),
  story('2', 'ana', '2026-12-02T11:00:00Z'),
  story('3', 'bia', '2026-12-02T09:00:00Z'),
])

const abrir = (aoFechar = vi.fn()) => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <VerStories grupos={grupos} inicio={0} aoFechar={aoFechar} />
    </QueryClientProvider>,
  )
  return aoFechar
}

describe('VerStories', () => {
  afterEach(cleanup)
  beforeEach(() => {
    vi.clearAllMocks()
    api.marcarVisto.mockResolvedValue(undefined)
    api.curtirStory.mockResolvedValue(true)
  })

  it('abre no primeiro não visto e marca como visto', async () => {
    abrir()
    expect(screen.getByText('legenda 2')).toBeTruthy()
    await waitFor(() => expect(api.marcarVisto.mock.calls[0]?.[0]).toBe('2'))
  })

  it('avança para a próxima autora e fecha no fim', async () => {
    const aoFechar = abrir()
    expect(grupos[0]?.autor).toBe('Ana')
    fireEvent.click(screen.getByLabelText('Próximo story'))
    expect(screen.getByText('legenda 3')).toBeTruthy()
    fireEvent.click(screen.getByLabelText('Próximo story'))
    await Promise.resolve()
    expect(aoFechar).toHaveBeenCalled()
  })

  it('curtir soma na hora', () => {
    abrir()
    fireEvent.click(screen.getByLabelText('Curtir'))
    expect(screen.getByLabelText('Tirar curtida').textContent).toContain('3')
  })

  it('denunciar pede confirmação e fecha', async () => {
    api.denunciarStory.mockResolvedValue(undefined)
    const aoFechar = abrir()
    fireEvent.click(screen.getByRole('button', { name: 'Denunciar' }))
    expect(screen.getByText(/Denunciar este story para a equipe/)).toBeTruthy()
    fireEvent.click(screen.getAllByRole('button', { name: 'Denunciar' }).at(-1) as HTMLElement)
    await waitFor(() => expect(api.denunciarStory.mock.calls[0]?.[0]).toBe('2'))
    await waitFor(() => expect(aoFechar).toHaveBeenCalled())
  })

  it('tocar no nome abre o perfil da colega com a bio', async () => {
    api.buscarPerfilTurma.mockResolvedValue({ nome: 'Ana', foto: null, bio: 'Mãe de 2' })
    abrir()
    fireEvent.click(screen.getByRole('button', { name: 'Ver o perfil de Ana' }))
    expect(await screen.findByText('Mãe de 2')).toBeTruthy()
    expect(api.buscarPerfilTurma.mock.calls[0]?.[0]).toBe('ana')
  })
})
