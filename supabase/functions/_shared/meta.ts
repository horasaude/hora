// Texto do lembrete diário da meta (testável no Vitest).

const EVENTOS: Record<string, string> = {
  viagem: 'sua viagem',
  casamento: 'o casamento',
  aniversario: 'seu aniversário',
  reencontro: 'o reencontro com as amigas',
  trabalho: 'seu evento',
  outro: 'sua data especial',
}

const kg = (v: number) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`

/** Notificação da manhã: o evento e quantos dias faltam, ou a meta de peso; sempre puxando a constância do dia. */
export function mensagemMeta(
  objetivo: string,
  pesoMeta: number | null,
  evento: string | null,
  dias: number | null,
): { title: string; body: string; url: string; tag: string } {
  const nome = evento ? (EVENTOS[evento] ?? EVENTOS.outro) : null
  const title =
    nome && dias !== null
      ? dias === 0
        ? `Hoje é o dia: ${nome}!`
        : dias === 1
          ? `Falta 1 dia para ${nome}`
          : `Faltam ${dias} dias para ${nome}`
      : objetivo === 'manter' && pesoMeta !== null
        ? `Seu foco: manter ${kg(pesoMeta)}`
        : pesoMeta !== null
          ? `Sua meta: ${kg(pesoMeta)}`
          : 'Sua meta te espera hoje'
  return {
    title,
    body: 'Constância vence. Faça seu check-in de hoje: dieta, treino, água e sono.',
    url: '/app/dia',
    tag: 'lembrete-meta',
  }
}
