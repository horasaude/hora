import { describe, expect, it } from 'vitest'
import { lerPedido } from './validar'

const EU = '00000000-0000-0000-0000-000000000002'
const ok = {
  peso: 72.84,
  altura_cm: 165,
  idade: 35,
  cintura: 75.04,
  quadril: 100,
  braco: 28,
  antebraco: 23,
  coxa: 55,
  panturrilha: 36,
}

describe('lerPedido da avaliação corporal', () => {
  it('aceita os dados dela e arredonda o peso', () => {
    expect(lerPedido(ok)).toEqual({ ...ok, peso: 72.8, cintura: 75 })
  })
  it('não guarda foto nenhuma, mesmo se vier', () => {
    expect(lerPedido({ ...ok, foto_frente: `${EU}/a.webp` })).not.toHaveProperty('foto_frente')
  })
  it('recusa número fora da faixa ou idade quebrada', () => {
    expect(lerPedido({ ...ok, peso: 10 })).toBeNull()
    expect(lerPedido({ ...ok, altura_cm: '165' })).toBeNull()
    expect(lerPedido({ ...ok, idade: 35.5 })).toBeNull()
    expect(lerPedido({ ...ok, cintura: 15 })).toBeNull()
    expect(lerPedido({ ...ok, coxa: undefined })).toBeNull()
  })
})
