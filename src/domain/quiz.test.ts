import { describe, expect, it } from 'vitest'
import { faixaImc, imc, mesesDoPlano, metaValida, valoresDoPlano } from './quiz'

describe('mesesDoPlano', () => {
  it('emagrecer segue as faixas de 4, 8 e 12 kg', () => {
    expect(mesesDoPlano('sem_caneta', 70, 67)).toBe(3)
    expect(mesesDoPlano('sem_caneta', 70, 66)).toBe(3)
    expect(mesesDoPlano('caneta', 70, 65)).toBe(6)
    expect(mesesDoPlano('caneta', 70, 62)).toBe(6)
    expect(mesesDoPlano('sem_caneta', 70, 60)).toBe(9)
    expect(mesesDoPlano('sem_caneta', 90, 70)).toBe(12)
  })

  it('ganho de massa segue as faixas de 2, 4 e 6 kg', () => {
    expect(mesesDoPlano('massa', 55, 57)).toBe(3)
    expect(mesesDoPlano('massa', 55, 58)).toBe(6)
    expect(mesesDoPlano('massa', 55, 61)).toBe(9)
    expect(mesesDoPlano('massa', 55, 62)).toBe(12)
  })

  it('manter usa o que ela escolheu, ou 6 meses', () => {
    expect(mesesDoPlano('manter', 60, 60)).toBe(6)
    expect(mesesDoPlano('manter', 60, 60, 12)).toBe(12)
  })
})

describe('metaValida', () => {
  it('confere o sentido do objetivo', () => {
    expect(metaValida('sem_caneta', 70, 65)).toBe(true)
    expect(metaValida('sem_caneta', 70, 72)).toBe(false)
    expect(metaValida('massa', 55, 52)).toBe(false)
    expect(metaValida('massa', 55, 58)).toBe(true)
    expect(metaValida('manter', 60, 20)).toBe(false)
  })
})

describe('imc e valores', () => {
  it('calcula o IMC e a faixa', () => {
    expect(imc(63, 167)).toBe(22.6)
    expect(faixaImc(22.6)).toBe('normal')
    expect(faixaImc(31)).toBe('obesidade')
  })

  it('soma o 1º mês com desconto e os outros cheios', () => {
    expect(valoresDoPlano(6, 7990, 4990).total).toBe(4990 + 7990 * 5)
  })
})
