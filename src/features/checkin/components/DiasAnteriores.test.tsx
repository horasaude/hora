import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DiasAnteriores } from './DiasAnteriores'

const api = vi.hoisted(() => ({ buscarMeusCheckins: vi.fn(), registrarDiaAtrasado: vi.fn() }))
vi.mock('../api/checkin.api', () => api)

const abrir = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DiasAnteriores />
    </QueryClientProvider>,
  )

describe('DiasAnteriores', () => {
  afterEach(cleanup)

  it('marca o sono de ontem e mostra os pontos', async () => {
    api.buscarMeusCheckins.mockResolvedValue({
      porDia: {},
      hoje: [],
      dias: [],
      refeicoesHoje: [],
      treinoVerificado: false,
    })
    api.registrarDiaAtrasado.mockResolvedValue(5)
    abrir()
    expect(screen.getByRole('button', { name: /Ontem/ }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: /Dormi bem/ }))
    await waitFor(() => expect(api.registrarDiaAtrasado.mock.calls[0]?.[0].tipo).toBe('sono'))
    expect(await screen.findByText('+5 pontos')).toBeTruthy()
  })

  it('hábito já marcado no dia fica travado', async () => {
    const ontem = new Date(Date.now() - 86_400_000 - 3 * 3_600_000).toISOString().slice(0, 10)
    api.buscarMeusCheckins.mockResolvedValue({
      porDia: { [ontem]: ['dieta'] },
      hoje: [],
      dias: [],
      refeicoesHoje: [],
      treinoVerificado: false,
    })
    abrir()
    const b = await screen.findByRole('button', { name: /Segui o cardápio: marcado/ })
    expect((b as HTMLButtonElement).disabled).toBe(true)
  })
})
