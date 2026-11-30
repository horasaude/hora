import { describe, expect, it } from 'vitest'
import { CONFIGURACAO_PADRAO as P } from '../../../../src/domain/configuracao'
import { aplicarCupom as cupomTela } from '../../../../src/domain/cupom'
import { precosPara } from '../../../../src/domain/precos'
import {
  aplicarCupom,
  cpfValido,
  dataAsaas,
  fimDoAcesso,
  precoPlanoQuiz,
  precoPedido,
  reais,
  type ConfiguracaoPrecos,
} from './regras.ts'

const config: ConfiguracaoPrecos = {
  pix_cheio: P.cheio.pix,
  parcelado_cheio: P.cheio.parcelado,
  recorrente_cheio: P.cheio.recorrente,
  pix_oferta: P.oferta.pix,
  parcelado_oferta: P.oferta.parcelado,
  recorrente_oferta: P.oferta.recorrente,
  oferta_inicio: P.ofertaInicio.toISOString(),
  oferta_fim: P.ofertaFim.toISOString(),
}

/** Horário de Brasília (UTC-3) para Date. */
const brasilia = (texto: string) => new Date(`${texto}-03:00`)

describe('preço decidido no servidor', () => {
  it('no dia 24/10 vale a oferta, com 13 meses', () => {
    const p = precoPedido('pix', brasilia('2026-10-24T15:00:00'), config)
    expect(p).toEqual({ valorCentavos: P.oferta.pix, parcelas: 1, oferta: true, mesesAcesso: 13 })
  })

  it('fora do dia 24/10 vale o mesmo preço com desconto, com 12 meses', () => {
    const p = precoPedido('pix', brasilia('2026-10-20T15:00:00'), config)
    expect(p).toEqual({ valorCentavos: P.oferta.pix, parcelas: 1, oferta: false, mesesAcesso: 12 })
  })

  it('vira à meia-noite de Brasília, nos dois lados do dia', () => {
    expect(precoPedido('pix', brasilia('2026-10-23T23:59:59'), config).oferta).toBe(false)
    expect(precoPedido('pix', brasilia('2026-10-24T00:00:00'), config).oferta).toBe(true)
    expect(precoPedido('pix', brasilia('2026-10-24T23:59:59'), config).oferta).toBe(true)
    expect(precoPedido('pix', brasilia('2026-10-25T00:00:00'), config).oferta).toBe(false)
  })

  it('parcelado cobra o total das 12 parcelas; recorrente cobra o mês', () => {
    const agora = brasilia('2026-10-24T10:00:00')
    expect(precoPedido('parcelado', agora, config).valorCentavos).toBe(P.oferta.parcelado * 12)
    expect(precoPedido('recorrente', agora, config)).toMatchObject({
      valorCentavos: P.oferta.recorrente,
      parcelas: 12,
    })
  })

  it('bate com os preços que a página mostra (src/domain/precos.ts)', () => {
    for (const quando of ['2026-10-24T12:00:00', '2026-11-02T12:00:00']) {
      const servidor = precoPedido('pix', brasilia(quando), config)
      const tela = precosPara(servidor.oferta, P)
      expect(servidor.valorCentavos).toBe(tela.pixCentavos)
      expect(servidor.mesesAcesso).toBe(tela.mesesAcesso)
      expect(precoPedido('parcelado', brasilia(quando), config).valorCentavos).toBe(
        tela.parceladoCentavos * tela.parcelas,
      )
      expect(precoPedido('recorrente', brasilia(quando), config).valorCentavos).toBe(
        tela.recorrenteCentavos,
      )
    }
  })
})

describe('acesso', () => {
  it('termina 12 meses depois da aprovação, ou 13 com a oferta', () => {
    const aprovado = new Date('2026-10-24T18:00:00Z')
    expect(fimDoAcesso(aprovado, 12).toISOString()).toBe('2027-10-24T18:00:00.000Z')
    expect(fimDoAcesso(aprovado, 13).toISOString()).toBe('2027-11-24T18:00:00.000Z')
  })
})

describe('formatos da API', () => {
  it('reais e data no horário de Brasília', () => {
    expect(reais(229700)).toBe(2297)
    expect(reais(22700)).toBe(227)
    expect(dataAsaas(new Date('2026-10-24T15:30:00Z'))).toBe('2026-10-24')
    expect(dataAsaas(new Date('2026-10-25T02:00:00Z'))).toBe('2026-10-24')
  })

  it('CPF pelos dígitos', () => {
    expect(cpfValido('529.982.247-25')).toBe(true)
    expect(cpfValido('529.982.247-24')).toBe(false)
    expect(cpfValido('111.111.111-11')).toBe(false)
  })
})

describe('cupom', () => {
  it('tira o % ou o valor, nunca abaixo de R$ 5, igual à tela', () => {
    const casos = [
      [189700, { tipo: 'porcentagem', valor: 10 }, 170730],
      [21770, { tipo: 'valor', valor: 5000 }, 16770],
      [21770, { tipo: 'valor', valor: 50000 }, 500],
      [225240, { tipo: 'porcentagem', valor: 15 }, 191454],
    ] as const
    for (const [base, c, esperado] of casos) {
      expect(aplicarCupom(base, c)).toBe(esperado)
      expect(cupomTela(base, c)).toBe(esperado)
    }
  })
})

describe('precoPlanoQuiz', () => {
  const c = { plano_mensal: 7990, plano_primeiro_mes: 4990 }
  it('cartão: mensalidade cheia, N cobranças e o 1º mês à parte', () => {
    expect(precoPlanoQuiz('recorrente', 6, c)).toEqual({
      valorCentavos: 7990,
      parcelas: 6,
      oferta: false,
      mesesAcesso: 6,
      primeiroCentavos: 4990,
    })
  })
  it('Pix: soma o 1º mês com os outros', () => {
    expect(precoPlanoQuiz('pix', 3, c).valorCentavos).toBe(4990 + 7990 * 2)
    expect(precoPlanoQuiz('pix', 3, c).mesesAcesso).toBe(3)
  })
})
