import { describe, expect, it } from 'vitest'
import { aulasRecomendadas, travaDe } from './quizResultado'

describe('travaDe', () => {
  it('ganho de massa vem primeiro', () => {
    expect(travaDe({ objetivo: 'massa', habitos: ['emocao'] }).id).toBe('pouca_comida')
  })

  it('fome emocional pelos hábitos ou pelo que impediu', () => {
    expect(travaDe({ objetivo: 'sem_caneta', habitos: ['noite'] }).id).toBe('fome_emocional')
    expect(travaDe({ objetivo: 'caneta', impediu: ['fome'] }).id).toBe('fome_emocional')
  })

  it('sem nada marcado, constância', () => {
    expect(travaDe({ objetivo: 'manter', sono: '8' }).id).toBe('constancia')
  })
})

describe('aulasRecomendadas', () => {
  it('junta caneta, sono e menopausa, no máximo 3', () => {
    expect(
      aulasRecomendadas({ objetivo: 'caneta', desejos: ['sono', 'desinflamar'], idade: '50' }),
    ).toEqual(['Canetas emagrecedoras', 'Sono', 'Intestino'])
  })

  it('sem sinal, composição corporal e receitas', () => {
    expect(aulasRecomendadas({ objetivo: 'sem_caneta' })).toEqual([
      'Composição corporal',
      'Receitas',
    ])
  })
})
