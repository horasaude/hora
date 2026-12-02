// Textos de "Esqueceu de marcar?" (até 3 dias para trás) em Seu dia.

export const tat = {
  titulo: 'Esqueceu de marcar?',
  dias: ['Ontem', 'Anteontem', 'Há 3 dias'],
  habitos: { sono: 'Dormi bem', agua: 'Bati a meta de água', dieta: 'Segui o cardápio' },
  feito: (nome: string) => `${nome}: marcado`,
  ganhou: (n: number) => `+${n} pontos`,
  erro: 'Não deu para marcar esse dia.',
}
