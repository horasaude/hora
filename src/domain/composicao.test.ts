import { describe, expect, it } from 'vitest'
import { calcularComposicao, conicidade } from './composicao'

// Mesmos dados de um laudo real de referência (72,8 kg, 1,75 m, 44 anos, 30% de gordura).
const base = { peso: 72.8, alturaCm: 175, idade: 44, gorduraPct: 30, cintura: 72.6, quadril: 105.3 }

describe('calcularComposicao', () => {
  const c = calcularComposicao(base)

  it('separa massa gorda, magra, água e gasto em repouso como o laudo de referência', () => {
    expect(c.massaGorda).toBe(21.8)
    expect(c.massaMagra).toBe(51)
    expect(c.aguaLitros).toBe(36.8)
    expect(c.gastoRepouso).toBe(1621)
  })

  it('calcula os índices iguais ao laudo de referência', () => {
    expect(c.imc).toEqual({ valor: 23.8, faixa: 'adequado' })
    expect(c.indiceMassaGorda.valor).toBe(7.1)
    expect(c.indiceMassaMagra).toEqual({ valor: 16.6, faixa: 'adequado' })
    expect(c.cinturaEstatura).toEqual({ valor: 0.41, faixa: 'adequado' })
    expect(c.cinturaQuadril).toEqual({ valor: 0.69, faixa: 'adequado' })
    expect(c.conicidade.valor).toBe(1.03)
  })

  it('gordura usa a faixa da idade', () => {
    expect(calcularComposicao({ ...base, gorduraPct: 33.5, idade: 30 }).gordura.faixa).toBe(
      'atencao',
    )
    expect(calcularComposicao({ ...base, gorduraPct: 33.5, idade: 45 }).gordura.faixa).toBe(
      'adequado',
    )
    expect(calcularComposicao({ ...base, gorduraPct: 41 }).gordura.faixa).toBe('risco')
    expect(calcularComposicao({ ...base, gorduraPct: 15 }).gordura.faixa).toBe('atencao')
  })

  it('nota vai de 25 a 100 conforme as faixas', () => {
    expect(c.nota).toBeGreaterThan(80)
    const ruim = calcularComposicao({
      ...base,
      peso: 110,
      gorduraPct: 48,
      cintura: 115,
      quadril: 120,
    })
    expect(ruim.nota).toBeLessThan(40)
  })
})

describe('conicidade', () => {
  it('fica perto de 1 numa cintura fina', () => {
    expect(conicidade(72.6, 72.8, 175)).toBeCloseTo(1.03, 2)
  })
})
