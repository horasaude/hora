import { describe, expect, it } from 'vitest'
import { celularE164 } from './celular'

describe('celularE164', () => {
  it('põe o 55 e o 9 como o banco', () => {
    expect(celularE164('(11) 99999-8888')).toBe('5511999998888')
    expect(celularE164('3499998888')).toBe('5534999998888')
    expect(celularE164('+55 11 99999-8888')).toBe('5511999998888')
  })
  it('recusa fixo e número incompleto', () => {
    expect(celularE164('1132345678')).toBeNull()
    expect(celularE164('9999')).toBeNull()
  })
})
