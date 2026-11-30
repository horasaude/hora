import { describe, expect, it } from 'vitest'
import { nivelado } from './nivel'

describe('nível do celular', () => {
  it('aceita o celular em pé, com pouca folga', () => {
    expect(nivelado(90)).toBe(true)
    expect(nivelado(86)).toBe(true)
  })
  it('recusa o celular deitado para trás ou para a frente', () => {
    expect(nivelado(70)).toBe(false)
    expect(nivelado(100)).toBe(false)
  })
  it('sem sensor não trava a foto', () => {
    expect(nivelado(null)).toBe(true)
  })
})
