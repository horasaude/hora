// Textos do sorteio com prêmio surpresa (cartão do Início).

export const textos = {
  surpresa: 'Prêmio surpresa',
  comeca: (quando: string) => `Sorteio em ${quando}`,
  participando: 'Você está participando.',
  fora: 'Você ainda não está participando. Continue somando pontos.',
  segredo: 'O prêmio só aparece na hora.',
  ganhou: 'Você ganhou o sorteio!',
  tocar: 'Toque para ver o seu prêmio',
  premio: 'PRÊMIO DO SORTEIO',
  voucher: 'VOUCHER',
  saiu: (nome: string) => `Saiu o sorteio: ${nome} ganhou!`,
  ninguem: 'Saiu o sorteio, mas ninguém estava participando.',
}
