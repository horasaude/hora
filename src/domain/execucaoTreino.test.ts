import { describe, expect, it } from 'vitest'
import { duracaoMinutos, progressoValido, rapidoDemais, tocarNaSerie } from './execucaoTreino'

describe('tocarNaSerie', () => {
  it('marca até a bolinha tocada', () => {
    expect(tocarNaSerie(0, 0)).toBe(1)
    expect(tocarNaSerie(1, 3)).toBe(4)
  })
  it('desfaz só a última série', () => {
    expect(tocarNaSerie(3, 2)).toBe(2)
    expect(tocarNaSerie(3, 0)).toBeNull()
  })
})

describe('duração e treino rápido', () => {
  it('conta minutos', () => {
    expect(duracaoMinutos(0, 25 * 60_000)).toBe(25)
    expect(duracaoMinutos(10, 0)).toBe(0)
  })
  it('rápido demais é menos da metade do previsto', () => {
    expect(rapidoDemais(19, 40)).toBe(true)
    expect(rapidoDemais(20, 40)).toBe(false)
    expect(rapidoDemais(5, null)).toBe(false)
  })
})

describe('progressoValido', () => {
  it('aceita só o do mesmo dia e bem formado', () => {
    const p = { dia: '2026-12-02', inicio: 1, atual: 2, marcadas: { '0': 1 } }
    expect(progressoValido(p, '2026-12-02')).toBe(true)
    expect(progressoValido(p, '2026-12-03')).toBe(false)
    expect(progressoValido({ dia: '2026-12-02' }, '2026-12-02')).toBe(false)
    expect(progressoValido(null, '2026-12-02')).toBe(false)
  })
})
