export const textos = {
  continuar: 'Continuar',
  proximo: 'Próximo passo',
  voltar: 'Voltar',
  privacidade: 'Seus dados ficam só com a ORA e servem para montar o seu plano.',
  campos: {
    nome: { rotulo: 'Seu nome', exemplo: 'Como você gosta de ser chamada' },
    email: { rotulo: 'Seu e-mail', exemplo: 'seu@email.com' },
    whatsapp: { rotulo: 'Seu WhatsApp com DDD', exemplo: '(34) 99999-9999' },
  },
  erros: {
    numero: (min: number, max: number, u: string) => `Digite um valor entre ${min} e ${max} ${u}.`,
    meta: 'Essa meta não combina com o seu objetivo. Confira o número.',
    nome: 'Digite seu nome.',
    email: 'Confira o e-mail.',
    whatsapp: 'Confira o número com DDD.',
    data: 'Escolha uma data a partir de hoje.',
  },
  regioes: {
    opcoes: [
      { id: 'barriga', rotulo: 'Barriga' },
      { id: 'cintura', rotulo: 'Cintura e flancos' },
      { id: 'costas', rotulo: 'Costas e braços' },
      { id: 'gluteos', rotulo: 'Glúteos' },
      { id: 'pernas', rotulo: 'Pernas' },
      { id: 'inteiro', rotulo: 'Corpo inteiro' },
    ],
  },
  equipe: {
    texto: 'Três profissionais cuidando de você juntas, cada uma na sua área.',
    pessoas: [
      { nome: 'Ana Milhomem', cargo: 'Nutricionista', foto: '/fotos/ana.webp' },
      { nome: 'Dra. Clara Maria', cargo: 'Médica nutróloga', foto: '/fotos/clara.webp' },
      { nome: 'Laís Moraes', cargo: 'Personal', foto: '/fotos/lais.webp' },
    ],
  },
  carregando: {
    passos: ['Lendo suas respostas', 'Montando a sua trilha', 'Ajustando treino e cardápio'],
    prova:
      'Plano montado com a Ana, a Dra. Clara e a Laís, do jeito que elas fazem no consultório.',
  },
}
