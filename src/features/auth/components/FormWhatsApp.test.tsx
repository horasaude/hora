import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { FormWhatsApp } from './FormWhatsApp'

const otp = vi.hoisted(() => vi.fn())
const verificar = vi.hoisted(() => vi.fn())
vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { signInWithOtp: otp, verifyOtp: verificar } },
}))

function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <FormWhatsApp />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}
const digitar = (rotulo: string, valor: string) =>
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } })

describe('Entrar pelo WhatsApp', () => {
  afterEach(() => {
    cleanup()
    otp.mockReset()
    verificar.mockReset()
  })

  it('pede o código sem criar conta e entra com ele', async () => {
    otp.mockResolvedValue({ error: null })
    verificar.mockResolvedValue({ error: null })
    abrir()
    digitar('Seu celular com DDD', '11999998888')
    fireEvent.click(screen.getByRole('button', { name: 'Receber código no WhatsApp' }))
    expect(await screen.findByRole('status')).toHaveTextContent('(11) 99999-8888')
    expect(otp).toHaveBeenCalledWith({
      phone: '+5511999998888',
      options: { shouldCreateUser: false },
    })
    digitar('Código', '123456')
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    await vi.waitFor(() =>
      expect(verificar).toHaveBeenCalledWith({
        phone: '+5511999998888',
        token: '123456',
        type: 'sms',
      }),
    )
  })

  it('avisa quando o celular não tem conta', async () => {
    otp.mockResolvedValue({ error: { status: 422 } })
    abrir()
    digitar('Seu celular com DDD', '11999998888')
    fireEvent.click(screen.getByRole('button', { name: 'Receber código no WhatsApp' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('não está ligado a uma conta')
  })

  it('não pede código para número incompleto', () => {
    abrir()
    digitar('Seu celular com DDD', '1199')
    fireEvent.click(screen.getByRole('button', { name: 'Receber código no WhatsApp' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Digite o celular com DDD')
    expect(otp).not.toHaveBeenCalled()
  })
})
