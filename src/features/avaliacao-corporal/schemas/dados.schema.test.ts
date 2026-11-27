import { describe, expect, it } from 'vitest'
import { esquemaDados } from './dados.schema'

describe('esquemaDados', () => {
  it('lê vírgula e devolve números', () => {
    expect(esquemaDados.parse({ peso: '72,4', altura_cm: '165', idade: '35' })).toEqual({
      peso: 72.4,
      altura_cm: 165,
      idade: 35,
    })
  })
  it('recusa vazio, altura em metros e idade quebrada', () => {
    expect(esquemaDados.safeParse({ peso: '', altura_cm: '165', idade: '35' }).success).toBe(false)
    expect(esquemaDados.safeParse({ peso: '70', altura_cm: '1,65', idade: '35' }).success).toBe(
      false,
    )
    expect(esquemaDados.safeParse({ peso: '70', altura_cm: '165', idade: '35,5' }).success).toBe(
      false,
    )
  })
})
