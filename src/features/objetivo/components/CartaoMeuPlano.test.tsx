import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import type { PlanoDaAluna } from '../schemas/meuPlano.schema'
import { CartaoMeuPlano } from './CartaoMeuPlano'

const api = vi.hoisted(() => ({ buscarMeuPlano: vi.fn(), definirObjetivo: vi.fn() }))
vi.mock('../api/objetivo.api', () => api)

const dias = (n: number) => new Date(Date.now() + n * 86_400_000)
const plano = (extra: Partial<NonNullable<PlanoDaAluna>['plano']> = {}): PlanoDaAluna => ({
  tema: { id: 't1', titulo: 'Emagrecimento', chave: 'emagrecimento' },
  plano: {
    objetivo: 'sem_caneta',
    pesoInicial: 70,
    pesoMeta: 64,
    pesoAtual: 67,
    inicio: dias(-10),
    fim: dias(170),
    ...extra,
  },
  detalhe: { objetivoEm: dias(-10), etapas: [], cardapios: [], rotina: null },
})

function abrir(dados: PlanoDaAluna) {
  api.buscarMeuPlano.mockResolvedValue(dados)
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={cliente}>
      <MemoryRouter>
        <CartaoMeuPlano />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Meu plano', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
    sessionStorage.clear()
  })

  it('mostra o objetivo, os kg e leva à trilha do tema', async () => {
    abrir(plano())
    expect(await screen.findByText('Emagrecer sem caneta')).toBeInTheDocument()
    expect(screen.getByText('3 kg a menos, faltam 3 kg')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('falta para a sua meta')).toBeInTheDocument()
    expect(screen.getByText('Mês 1 de 6')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver minha trilha' })).toHaveAttribute(
      'href',
      '/app/trilha/tema/t1',
    )
    expect(screen.queryByText(/termina em/)).toBeNull()
  })

  it('perto do fim oferece continuar', async () => {
    abrir(plano({ fim: dias(5) }))
    expect(await screen.findByText('Seu plano termina em 5 dias')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Continuar com uma nova estratégia' }),
    ).toBeInTheDocument()
  })

  it('sem objetivo abre a escolha, valida a meta e salva', async () => {
    api.definirObjetivo.mockResolvedValue(undefined)
    abrir(plano({ objetivo: null }))
    expect(await screen.findByText('Qual é o seu objetivo agora?')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Ganhar massa magra'))
    fireEvent.change(screen.getByLabelText('Seu peso hoje (kg)'), { target: { value: '55' } })
    fireEvent.change(screen.getByLabelText('Peso que você quer chegar (kg)'), {
      target: { value: '50' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Começar minha trilha' }))
    expect(screen.getByRole('alert')).toHaveTextContent('direção do seu objetivo')
    fireEvent.change(screen.getByLabelText('Peso que você quer chegar (kg)'), {
      target: { value: '59' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Começar minha trilha' }))
    await vi.waitFor(() => expect(api.definirObjetivo).toHaveBeenCalledWith('massa', 55, 59))
  })

  it('fechar a escolha adia só nesta visita', async () => {
    abrir(plano({ objetivo: null }))
    fireEvent.click(await screen.findByRole('button', { name: 'Depois' }))
    expect(sessionStorage.getItem('ora:objetivo-adiado')).toBe('1')
    expect(screen.getByRole('button', { name: 'Escolha seu objetivo' })).toBeInTheDocument()
  })
})
