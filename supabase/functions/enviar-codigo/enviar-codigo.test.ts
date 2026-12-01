import { describe, expect, it } from 'vitest'
import { assinar, assinaturaValida } from './assinatura'
import { esquemaGancho, numeroDoGancho, textoDoCodigo } from './mensagem'

const SEGREDO = 'v1,whsec_' + btoa('segredo-de-teste-123')
const corpo = '{"user":{"phone":"5511999998888"},"sms":{"otp":"123456"}}'

describe('assinatura do gancho', () => {
  it('aceita a assinatura certa dentro do prazo', async () => {
    const sig = await assinar(SEGREDO, 'msg_1', '1000', corpo)
    const c = { id: 'msg_1', quando: '1000', assinatura: `v1,${sig}` }
    expect(await assinaturaValida(SEGREDO, c, corpo, 1100)).toBe(true)
  })
  it('recusa corpo trocado, horário velho, segredo vazio e cabeçalho faltando', async () => {
    const sig = await assinar(SEGREDO, 'msg_1', '1000', corpo)
    const c = { id: 'msg_1', quando: '1000', assinatura: `v1,${sig}` }
    expect(await assinaturaValida(SEGREDO, c, corpo + ' ', 1100)).toBe(false)
    expect(await assinaturaValida(SEGREDO, c, corpo, 1000 + 301)).toBe(false)
    expect(await assinaturaValida('', c, corpo, 1100)).toBe(false)
    expect(await assinaturaValida(SEGREDO, { ...c, id: null }, corpo, 1100)).toBe(false)
  })
})

describe('mensagem do código', () => {
  it('lê o celular e o código do gancho', () => {
    const d = esquemaGancho.parse(JSON.parse(corpo))
    expect(numeroDoGancho(d.user.phone)).toBe('5511999998888')
    expect(textoDoCodigo(d.sms.otp)).toContain('*123456*')
  })
  it('recusa código ou celular fora do formato', () => {
    expect(esquemaGancho.safeParse({ user: { phone: '123' }, sms: { otp: '1' } }).success).toBe(
      false,
    )
  })
})
