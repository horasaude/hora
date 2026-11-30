import { describe, expect, it } from 'vitest'
import { esquemaQuiz, linhaDoQuiz } from './validar'

const base = {
  nome: 'Joana',
  email: 'Joana@T.com ',
  whatsapp: '(34) 99999-8888',
  objetivo: 'sem_caneta',
  meses: 6,
  respostas: { idade: '30', desejos: ['sono'], peso: 70 },
  utms: { source: 'ig', medium: '' },
}

describe('salvar-quiz', () => {
  it('limpa e-mail e WhatsApp e tira UTM vazia', () => {
    const q = esquemaQuiz.parse(base)
    expect(q.email).toBe('joana@t.com')
    expect(q.whatsapp).toBe('34999998888')
    expect(linhaDoQuiz(q).utms).toEqual({ source: 'ig' })
  })

  it('recusa plano de 4 meses e objetivo fora da lista', () => {
    expect(esquemaQuiz.safeParse({ ...base, meses: 4 }).success).toBe(false)
    expect(esquemaQuiz.safeParse({ ...base, objetivo: 'secar' }).success).toBe(false)
  })
})
