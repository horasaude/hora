// Textos do primeiro acesso. Os componentes só leem daqui.

export const textos = {
  continuar: 'Continuar',
  salvando: 'Salvando',
  passo: (n: number, total: number) => `Passo ${n} de ${total}`,
  boasVindas: {
    titulo: 'Boas-vindas à ORA',
    texto: 'Doze meses de cuidado com a Ana, a Dra. Clara e a Laís.',
  },
  apelido: {
    titulo: 'Como você quer aparecer no ranking?',
    campo: 'Apelido',
    exemplo: 'ex.: mari',
    nota: 'Só o apelido aparece. Peso e medidas nunca entram no ranking.',
    curto: 'Use de 2 a 20 caracteres',
    emUso: 'Esse apelido já está em uso. Escolha outro.',
    invalido: 'Use só letras, números, ponto, traço ou sublinhado (sem emoji ou símbolos)',
  },
  saude: {
    titulo: 'Seus dados de saúde',
    texto:
      'Check-ins, fotos e medidas que você registrar ficam com você e com a equipe da ORA, só para acompanhar a sua evolução.',
    aceite: 'Concordo com o uso dos meus dados de saúde para o meu acompanhamento na ORA.',
    politica: 'Ler a política de privacidade',
  },
  termo: {
    titulo: 'Termo de responsabilidade',
    intro: 'Antes de começar, leia e confirme:',
    itens: [
      'Estou em condições de saúde para fazer atividade física e seguir as orientações de alimentação da ORA.',
      'Consultei ou vou consultar um médico antes de começar, principalmente se tenho alguma doença, lesão, estou grávida ou uso remédio todos os dias.',
      'Respeito os meus limites e paro o exercício se sentir dor, tontura, falta de ar ou mal-estar.',
      'As aulas e orientações da ORA são educativas e não substituem a consulta individual com médico, nutricionista ou profissional de educação física.',
      'Sou responsável pela forma como faço os treinos e sigo as orientações.',
    ],
    aceite: 'Li e concordo com o termo de responsabilidade.',
  },
  erro: 'Não foi possível salvar. Tente de novo.',
}
