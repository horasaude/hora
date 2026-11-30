import { describe, expect, it } from 'vitest'
import { faixaNaRegua, posicaoNaRegua, REGUAS, reguaGordura } from './reguas'

describe('réguas do laudo', () => {
  it('acha a faixa pelo valor', () => {
    expect(faixaNaRegua(REGUAS.imc, 26.3)).toBe('Sobrepeso')
    expect(faixaNaRegua(reguaGordura(35), 27)).toBe('Adequado')
    expect(faixaNaRegua(reguaGordura(35), 40)).toBe('Alto risco')
  })
  it('posição fica entre 0 e 1', () => {
    expect(posicaoNaRegua(REGUAS.imc, 10)).toBe(0)
    expect(posicaoNaRegua(REGUAS.imc, 27.5)).toBeCloseTo(0.5)
  })
})
