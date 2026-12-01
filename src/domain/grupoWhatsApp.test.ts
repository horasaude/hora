import { describe, expect, it } from 'vitest'
import { limparLinkGrupo } from './grupoWhatsApp'

describe('limparLinkGrupo', () => {
  it('aceita convite de grupo e tira espaços e parâmetros', () => {
    expect(limparLinkGrupo(' https://chat.whatsapp.com/AbCdEfGhIj1234?mode=ac_t ')).toBe(
      'https://chat.whatsapp.com/AbCdEfGhIj1234',
    )
  })
  it('recusa outros links', () => {
    expect(limparLinkGrupo('https://wa.me/5511999999999')).toBeNull()
    expect(limparLinkGrupo('http://chat.whatsapp.com/AbCdEfGhIj1234')).toBeNull()
    expect(limparLinkGrupo('')).toBeNull()
  })
})
