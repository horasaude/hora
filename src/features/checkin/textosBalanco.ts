// Textos do balanço do dia (abre às 18h).

export const tb = {
  titulo: 'Balanço do dia',
  fechado: 'O balanço do dia abre às 18h. É o resumo de como foi o seu dia.',
  sono: 'Sono da última noite',
  opcoesSono: [
    { valor: 5, rotulo: '5 h ou menos' },
    { valor: 6, rotulo: '6 h' },
    { valor: 7, rotulo: '7 h' },
    { valor: 8, rotulo: '8 h' },
    { valor: 9, rotulo: '9 h ou mais' },
  ],
  fome: 'Fome ao longo do dia',
  opcoesFome: [
    { valor: 1, rotulo: 'Pouca' },
    { valor: 3, rotulo: 'Normal' },
    { valor: 5, rotulo: 'Muita' },
  ],
  habitos: 'Hábitos do dia · +2 pontos cada',
  salvar: 'Salvar balanço',
  atualizar: 'Atualizar balanço',
  ganhou: (n: number) => (n > 0 ? `Balanço salvo. +${n} pontos!` : 'Balanço salvo.'),
  erro: 'Não deu para salvar. Tente de novo.',
  erroCarregar: 'Não deu para carregar o balanço.',
  tentar: 'Tentar de novo',
}
