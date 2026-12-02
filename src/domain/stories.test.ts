import { describe, expect, it } from 'vitest'
import { agruparStories, inicioDoGrupo, storiesRestantes } from './stories'

const s = (
  id: string,
  perfilId: string,
  criadoEm: string,
  extra: { minha?: boolean; visto?: boolean } = {},
) => ({
  id,
  perfilId,
  autor: perfilId.toUpperCase(),
  minha: extra.minha ?? false,
  visto: extra.visto ?? false,
  criadoEm,
})

describe('agruparStories', () => {
  it('põe a dela primeiro, depois quem tem novidade, depois o mais recente', () => {
    const grupos = agruparStories([
      s('1', 'ana', '2026-12-02T10:00:00Z', { visto: true }),
      s('2', 'eu', '2026-12-02T09:00:00Z', { minha: true }),
      s('3', 'bia', '2026-12-02T08:00:00Z'),
      s('4', 'ana', '2026-12-02T11:00:00Z', { visto: true }),
    ])
    expect(grupos.map((g) => g.perfilId)).toEqual(['eu', 'bia', 'ana'])
    expect(grupos[2]?.stories.map((x) => x.id)).toEqual(['1', '4'])
    expect(grupos[0]?.novo).toBe(false)
  })
})

describe('inicioDoGrupo', () => {
  it('abre no primeiro não visto', () => {
    const [g] = agruparStories([
      s('1', 'ana', '2026-12-02T10:00:00Z', { visto: true }),
      s('2', 'ana', '2026-12-02T11:00:00Z'),
    ])
    expect(g && inicioDoGrupo(g)).toBe(1)
  })
  it('já viu tudo: começa do primeiro', () => {
    const [g] = agruparStories([s('1', 'ana', '2026-12-02T10:00:00Z', { visto: true })])
    expect(g && inicioDoGrupo(g)).toBe(0)
  })
})

describe('storiesRestantes', () => {
  it('são 3 por dia e nunca negativo', () => {
    expect(storiesRestantes(0)).toBe(3)
    expect(storiesRestantes(3)).toBe(0)
    expect(storiesRestantes(5)).toBe(0)
  })
})
