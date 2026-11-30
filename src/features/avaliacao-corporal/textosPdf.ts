// Textos do laudo em PDF da avaliação corporal.

export const pdf = {
  baixar: 'Baixar PDF',
  titulo: 'Avaliação corporal',
  perfil: (idade: number, altura: string) => `Feminino · ${idade} anos · ${altura} m`,
  data: (dia: string) => `Avaliação em: ${dia}`,
  global: 'Análise global da composição corporal',
  massaGordaAjuda: 'Toda a massa de gordura do corpo.',
  massaMagraAjuda: 'Músculos, ossos, órgãos e água.',
  aguaAjuda: 'Pela constante de 72,3% de água na massa magra.',
  gastoAjuda: 'Calorias que o corpo gasta em repouso, pela massa magra.',
  imc: 'Índice de massa corporal (IMC)',
  gordura: 'Percentual de gordura',
  gorduraAjuda:
    'O percentual de gordura classifica o risco para doenças do coração e do metabolismo, não tem fim estético.',
  imm: 'Índice de massa magra',
  img: 'Índice de massa gorda',
  quadrante: 'Relação massa magra x massa gorda',
  eixoX: 'Índice de massa gorda (kg/m²)',
  eixoY: 'Índice de massa magra (kg/m²)',
  nivel: ['baixa', 'adequada', 'alta'],
  cintura: 'Cintura',
  cinturaEstatura: 'Razão cintura / estatura',
  cinturaQuadril: 'Razão cintura / quadril',
  conicidade: 'Índice de conicidade',
  conicidadeAjuda:
    'Mostra onde a gordura se concentra, principalmente na barriga, para avaliar o risco do coração.',
  perimetrosAjuda:
    'Perímetros e suas razões ajudam a acompanhar e prevenir complicações do excesso de peso.',
  resumo: 'Resumo',
  nota: 'Nota ORA',
  notaAjuda: 'Sai dos indicadores de composição corporal. Quanto maior, melhor a condição física.',
  historico: 'Histórico de avaliações',
  indicador: 'Indicador',
  referencia: 'Referência',
  rodape: 'Avaliação por fotos · ORA',
}
