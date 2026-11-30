// Preços e janela da oferta do ORA. Os valores valem do banco (tabela configuracoes, editada no painel);
// CONFIGURACAO_PADRAO é o que a página usa até a resposta chegar ou se o banco não responder.

/** Centavos: pix à vista; parcelado e recorrente são o valor de cada uma das 12 parcelas. */
export type TabelaPrecos = { pix: number; parcelado: number; recorrente: number }

export type Configuracao = {
  cheio: TabelaPrecos
  oferta: TabelaPrecos
  ofertaInicio: Date
  ofertaFim: Date
  /** Plano por objetivo (quiz): valor de cada mês e do 1º mês com o desconto da raspadinha. */
  plano: { mensal: number; primeiro: number }
}

export const CONFIGURACAO_PADRAO: Configuracao = {
  cheio: { pix: 229700, parcelado: 22700, recorrente: 24700 },
  oferta: { pix: 189700, parcelado: 18770, recorrente: 21770 },
  ofertaInicio: new Date('2026-10-24T03:00:00Z'),
  ofertaFim: new Date('2026-10-25T02:59:59Z'),
  plano: { mensal: 7990, primeiro: 4990 },
}
