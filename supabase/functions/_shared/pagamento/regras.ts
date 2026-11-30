// Regras do pagamento que rodam no servidor (Edge Functions). Sem Deno e sem rede, para testar no Vitest.
// Os preços seguem src/domain/precos.ts; o teste regras.test.ts confere que as duas contas batem.

export const PLANOS = ['pix', 'parcelado', 'recorrente'] as const
export type Plano = (typeof PLANOS)[number]

/** Linha da tabela configuracoes (valores em centavos; janela da oferta em UTC). */
export type ConfiguracaoPrecos = {
  pix_cheio: number
  parcelado_cheio: number
  recorrente_cheio: number
  pix_oferta: number
  parcelado_oferta: number
  recorrente_oferta: number
  oferta_inicio: string
  oferta_fim: string
}

export type PrecoPedido = {
  /** Pix: total. Parcelado: total das 12 parcelas. Recorrente: valor de cada mês. */
  valorCentavos: number
  parcelas: number
  oferta: boolean
  mesesAcesso: number
  /** Plano do quiz no cartão: valor do 1º mês (com o desconto da raspadinha). */
  primeiroCentavos?: number
}

export function emOferta(agora: Date, c: ConfiguracaoPrecos): boolean {
  const t = agora.getTime()
  return t >= new Date(c.oferta_inicio).getTime() && t <= new Date(c.oferta_fim).getTime()
}

/**
 * Preço decidido no servidor: sempre o com desconto (colunas *_oferta). Dentro da janela do evento
 * (24/10, horário de Brasília) o pedido ganha o 13º mês; fora dela, 12 meses.
 */
export function precoPedido(plano: Plano, agora: Date, c: ConfiguracaoPrecos): PrecoPedido {
  const oferta = emOferta(agora, c)
  const mesesAcesso = oferta ? 13 : 12
  if (plano === 'pix') return { valorCentavos: c.pix_oferta, parcelas: 1, oferta, mesesAcesso }
  if (plano === 'parcelado')
    return { valorCentavos: c.parcelado_oferta * 12, parcelas: 12, oferta, mesesAcesso }
  return { valorCentavos: c.recorrente_oferta, parcelas: 12, oferta, mesesAcesso }
}

export const MESES_PLANO = [3, 6, 9, 12] as const
export type MesesPlano = (typeof MESES_PLANO)[number]

/** Preços do plano por objetivo (tabela configuracoes), em centavos. */
export type PrecosPlano = { plano_mensal: number; plano_primeiro_mes: number }

/**
 * Plano do quiz: R$ X por mês pelos meses do plano, com o 1º mês mais barato.
 * Cartão: assinatura de N mensalidades. Pix: tudo de uma vez (1º mês + os outros).
 */
export function precoPlanoQuiz(
  plano: 'pix' | 'recorrente',
  meses: MesesPlano,
  c: PrecosPlano,
): PrecoPedido {
  if (plano === 'pix')
    return {
      valorCentavos: c.plano_primeiro_mes + c.plano_mensal * (meses - 1),
      parcelas: 1,
      oferta: false,
      mesesAcesso: meses,
    }
  return {
    valorCentavos: c.plano_mensal,
    parcelas: meses,
    oferta: false,
    mesesAcesso: meses,
    primeiroCentavos: c.plano_primeiro_mes,
  }
}

/** Fim do acesso: aprovação + 12 meses (13 com a oferta do dia 24/10). */
export function fimDoAcesso(aprovadoEm: Date, meses: number): Date {
  const fim = new Date(aprovadoEm)
  fim.setUTCMonth(fim.getUTCMonth() + meses)
  return fim
}

/** Centavos para o número em reais que a API do Asaas espera. */
export const reais = (centavos: number): number => Math.round(centavos) / 100

/** Data (yyyy-MM-dd) no horário de Brasília, como o vencimento do Asaas. */
export function dataAsaas(d: Date): string {
  return new Date(d.getTime() - 3 * 3_600_000).toISOString().slice(0, 10)
}

export const PIX_MINUTOS = 30
export const LEMBRETE_PIX_MINUTOS = 15

export function cpfValido(valor: string): boolean {
  const d = valor.replace(/\D/g, '')
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false
  const digito = (ate: number) => {
    let soma = 0
    for (let i = 0; i < ate; i++) soma += Number(d[i]) * (ate + 1 - i)
    const resto = (soma * 10) % 11
    return resto === 10 ? 0 : resto
  }
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10])
}

/** Cupom do checkout. Mesma conta de src/domain/cupom.ts (o teste confere). */
export type CupomPedido = {
  id: string
  tipo: 'porcentagem' | 'valor'
  valor: number
  planos: Plano[]
}

export function aplicarCupom(centavos: number, c: Pick<CupomPedido, 'tipo' | 'valor'>): number {
  const desconto =
    c.tipo === 'porcentagem' ? Math.round((centavos * c.valor) / 100) : Math.round(c.valor)
  return Math.max(500, centavos - desconto)
}
