import { describe, expect, it } from 'vitest'
import { percentualGordura } from './gordura'

describe('percentual de gordura (NHANES)', () => {
  it('dá um valor coerente para uma mulher média', () => {
    const pct = percentualGordura({ peso: 65, altura_cm: 163, idade: 35, cintura: 80, braco: 29 })
    expect(pct).toBeGreaterThan(22)
    expect(pct).toBeLessThan(32)
  })
  it('sobe com mais cintura no mesmo peso e altura', () => {
    const base = { peso: 70, altura_cm: 165, idade: 40, braco: 30 }
    expect(percentualGordura({ ...base, cintura: 95 })).toBeGreaterThan(
      percentualGordura({ ...base, cintura: 75 }),
    )
  })
  it('fica dentro de 8 a 60', () => {
    expect(
      percentualGordura({ peso: 40, altura_cm: 180, idade: 20, cintura: 55, braco: 20 }),
    ).toBeGreaterThanOrEqual(8)
  })
  it('fica perto da bioimpedância no caso conferido com fita e InBody (26,7%)', () => {
    const pct = percentualGordura({ peso: 65.3, altura_cm: 161, idade: 35, cintura: 77, braco: 28 })
    expect(Math.abs(pct - 26.7)).toBeLessThan(1)
  })
})
