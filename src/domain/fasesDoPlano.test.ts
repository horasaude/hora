import { describe, expect, it } from 'vitest'
import { fasesDoPlano, mesAtual, previsaoDoPlano } from './fasesDoPlano'

const desde = new Date('2026-12-01T12:00:00')

describe('previsaoDoPlano', () => {
  it('perder 6 kg leva 6 meses', () => {
    const p = previsaoDoPlano('sem_caneta', 70, 64, desde)
    expect(p?.meses).toBe(6)
    expect(p?.chegada.getMonth()).toBe(5)
  })
  it('ganhar 4 kg leva 6 meses', () => {
    expect(previsaoDoPlano('massa', 55, 59, desde)?.meses).toBe(6)
  })
  it('manter usa os meses dados', () => {
    expect(previsaoDoPlano('manter', 63, 63, desde, 3)?.meses).toBe(3)
  })
  it('sem peso não dá previsão', () => {
    expect(previsaoDoPlano('caneta', null, 60, desde)).toBeNull()
  })
})

describe('fasesDoPlano', () => {
  it('6 meses em 3 etapas: 2 meses cada', () => {
    expect(fasesDoPlano(3, 6, 3).map((f) => [f.de, f.ate, f.atual])).toEqual([
      [1, 2, false],
      [3, 4, true],
      [5, 6, false],
    ])
  })
  it('mais etapas que meses: cada etapa fica com um mês', () => {
    expect(fasesDoPlano(4, 3, 1).map((f) => f.de)).toEqual([1, 1, 2, 3])
  })
  it('etapa futura ainda não abriu', () => {
    expect(fasesDoPlano(2, 9, 2).map((f) => f.aberta)).toEqual([true, false])
  })
})

describe('mesAtual', () => {
  it('conta o mês e para no último', () => {
    expect(mesAtual(desde, new Date('2027-02-15T12:00:00'), 6)).toBe(3)
    expect(mesAtual(desde, new Date('2028-01-01T12:00:00'), 6)).toBe(6)
  })
})
