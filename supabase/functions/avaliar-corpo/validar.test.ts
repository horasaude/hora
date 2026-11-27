import { describe, expect, it } from 'vitest'
import { conferirEstimativa, lerPedido, type Estimativa } from './validar'

const EU = '00000000-0000-0000-0000-000000000002'
const ok = {
  peso: 72.84,
  altura_cm: 165,
  idade: 35,
  foto_frente: `${EU}/a.webp`,
  foto_lado: `${EU}/b.webp`,
}

describe('lerPedido da avaliação corporal', () => {
  it('aceita os dados dela e arredonda o peso', () => {
    expect(lerPedido(ok, EU)).toEqual({ ...ok, peso: 72.8 })
  })
  it('recusa foto de outra pasta, foto repetida e caminho estranho', () => {
    expect(
      lerPedido({ ...ok, foto_lado: `00000000-0000-0000-0000-000000000009/b.webp` }, EU),
    ).toBeNull()
    expect(lerPedido({ ...ok, foto_lado: ok.foto_frente }, EU)).toBeNull()
    expect(lerPedido({ ...ok, foto_frente: `${EU}/../x.webp` }, EU)).toBeNull()
  })
  it('recusa número fora da faixa ou idade quebrada', () => {
    expect(lerPedido({ ...ok, peso: 10 }, EU)).toBeNull()
    expect(lerPedido({ ...ok, altura_cm: '165' }, EU)).toBeNull()
    expect(lerPedido({ ...ok, idade: 35.5 }, EU)).toBeNull()
  })
})

const boa: Estimativa = {
  fotos_ok: true,
  motivo: null,
  gordura_pct: 30,
  cintura: 75,
  quadril: 100,
  braco: 28,
  antebraco: 23,
  coxa: 55,
  panturrilha: 36,
  confianca: 'media',
}

describe('conferirEstimativa', () => {
  it('pronta quando tudo está dentro das faixas', () => {
    expect(conferirEstimativa(boa)).toEqual({ pronta: true })
  })
  it('usa o motivo da IA quando as fotos não servem', () => {
    expect(
      conferirEstimativa({ ...boa, fotos_ok: false, motivo: 'Tira de novo com mais luz.' }),
    ).toEqual({
      pronta: false,
      motivo: 'Tira de novo com mais luz.',
    })
  })
  it('medida fora da faixa vira refazer com o texto padrão', () => {
    const r = conferirEstimativa({ ...boa, cintura: 15 })
    expect(r.pronta).toBe(false)
  })
})
