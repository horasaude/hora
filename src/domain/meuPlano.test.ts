import { describe, expect, it } from 'vitest'
import { progressoKg, tempoDoPlano, type MeuPlano } from './meuPlano'

const base: MeuPlano = {
  objetivo: 'sem_caneta',
  pesoInicial: 70,
  pesoMeta: 64,
  pesoAtual: 67,
  inicio: new Date('2026-12-01T12:00:00Z'),
  fim: new Date('2027-06-01T12:00:00Z'),
}

describe('progressoKg', () => {
  it('perder: conta o que já desceu', () => {
    expect(progressoKg(base)).toMatchObject({ feitos: 3, faltam: 3, pct: 50 })
  })
  it('ganhar massa: conta o que já subiu e nunca passa de 100', () => {
    const p = { ...base, objetivo: 'massa' as const, pesoInicial: 55, pesoMeta: 59 }
    expect(progressoKg({ ...p, pesoAtual: 56 })).toMatchObject({ feitos: 1, faltam: 3, pct: 25 })
    expect(progressoKg({ ...p, pesoAtual: 61 })?.pct).toBe(100)
  })
  it('subir quando o objetivo é perder não conta negativo', () => {
    expect(progressoKg({ ...base, pesoAtual: 72 })).toMatchObject({ feitos: 0, pct: 0 })
  })
  it('manter: dentro de 1 kg está em dia', () => {
    const p = { ...base, objetivo: 'manter' as const, pesoMeta: 63 }
    expect(progressoKg({ ...p, pesoAtual: 63.8 })?.pct).toBe(100)
    expect(progressoKg({ ...p, pesoAtual: 65 })).toMatchObject({ pct: 0, diferenca: 2 })
  })
  it('sem objetivo ou sem peso não mostra nada', () => {
    expect(progressoKg({ ...base, objetivo: null })).toBeNull()
    expect(progressoKg({ ...base, pesoInicial: null })).toBeNull()
  })
})

describe('tempoDoPlano', () => {
  it('mês 1 de 6 no começo', () => {
    expect(tempoDoPlano(base, new Date('2026-12-10T12:00:00Z'))).toMatchObject({ mes: 1, meses: 6 })
  })
  it('perto do fim oferece continuar', () => {
    const t = tempoDoPlano(base, new Date('2027-05-25T12:00:00Z'))
    expect(t).toMatchObject({ mes: 6, diasParaFim: 7, acabando: true })
  })
})
