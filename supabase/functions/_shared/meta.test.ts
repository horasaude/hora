import { describe, expect, it } from 'vitest'
import { mensagemMeta } from './meta'

describe('lembrete diário da meta', () => {
  it('com evento: conta os dias', () => {
    expect(mensagemMeta('sem_caneta', 60, 'aniversario', 30).title).toBe(
      'Faltam 30 dias para seu aniversário',
    )
    expect(mensagemMeta('massa', 64, 'viagem', 1).title).toBe('Falta 1 dia para sua viagem')
    expect(mensagemMeta('massa', 64, 'viagem', 0).title).toBe('Hoje é o dia: sua viagem!')
  })

  it('sem evento: lembra a meta de peso', () => {
    expect(mensagemMeta('massa', 64, null, null).title).toBe('Sua meta: 64 kg')
    expect(mensagemMeta('manter', 58.5, null, null).title).toBe('Seu foco: manter 58,5 kg')
    expect(mensagemMeta('sem_caneta', 60, 'viagem', null).title).toBe('Sua meta: 60 kg')
  })

  it('sempre puxa a constância e abre Seu dia', () => {
    const m = mensagemMeta('massa', 64, null, null)
    expect(m.body).toContain('Constância')
    expect(m.url).toBe('/app/dia')
  })
})
