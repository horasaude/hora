// Copy do plano por objetivo. Os componentes só leem daqui.

export const textos = {
  objetivos: {
    sem_caneta: 'Emagrecer sem caneta',
    caneta: 'Emagrecer usando caneta',
    massa: 'Ganhar massa magra',
    manter: 'Manter o peso',
  },
  cartao: {
    titulo: 'Meu plano',
    mes: (mes: number, meses: number) => `Mês ${mes} de ${meses}`,
    perder: (feitos: number, faltam: number) =>
      faltam > 0
        ? `${feitos} kg a menos, faltam ${faltam} kg`
        : `Meta batida: ${feitos} kg a menos`,
    ganhar: (feitos: number, faltam: number) =>
      faltam > 0 ? `${feitos} kg a mais, faltam ${faltam} kg` : `Meta batida: ${feitos} kg a mais`,
    manterOk: 'Peso mantido, siga assim',
    manterFora: (d: number) => `${Math.abs(d)} kg ${d > 0 ? 'acima' : 'abaixo'} do seu peso`,
    meta: (de: number, para: number) => `De ${de} kg para ${para} kg`,
    semPeso: 'Faça sua avaliação corporal para acompanhar o peso',
    avaliar: 'Fazer avaliação',
    trilha: 'Ver minha trilha',
    trocar: 'Trocar objetivo',
    fim: (dias: number) =>
      dias > 0
        ? `Seu plano termina em ${dias} ${dias === 1 ? 'dia' : 'dias'}`
        : 'Seu plano terminou',
    continuar: 'Continuar com uma nova estratégia',
    completo: 'Ver meu plano completo',
    faltaMeta: 'falta para a sua meta',
    metaBatida: 'da meta: você chegou!',
  },
  pagina: {
    titulo: 'Meu plano',
    voltar: 'Voltar ao início',
    inicio: 'Seu início',
    atual: 'Seu momento atual',
    meta: 'Sua meta',
    daMeta: 'da meta',
    percentual: (pct: number) => `${pct}% do caminho até a meta`,
    chega: (meses: number) => `Você chega lá em cerca de ${meses} meses`,
    manter: (meses: number) => `Seu plano para manter o peso: ${meses} meses`,
    previsao: (data: string) => `Previsão: ${data}`,
    semPeso: 'Coloque seu peso e sua meta para ver a previsão',
    estimativa: 'Estimativa pelo seu objetivo. O resultado de cada pessoa varia.',
    fases: 'Suas fases',
    meses: (de: number, ate: number) => (de === ate ? `Mês ${de}` : `Mês ${de} e ${ate}`),
    agora: 'Agora',
    depois: 'Abre depois',
    aulas: (n: number) => `${n} ${n === 1 ? 'aula' : 'aulas'}`,
    semFases: 'As fases do seu plano estão sendo montadas pela equipe.',
    oQueFazer: 'O que você faz nesse tempo',
    alimentacao: 'Alimentação',
    semCardapio: 'Cardápios em preparação',
    cardapios: (n: number) => `${n} ${n === 1 ? 'cardápio' : 'cardápios'} do seu plano`,
    treino: 'Treino',
    semRotina: 'Rotina de treino em preparação',
    rotina: (dias: number) => `${dias} ${dias === 1 ? 'treino' : 'treinos'} por semana`,
    verTreinos: 'Ver treinos',
    aulasTitulo: 'Aulas',
    verAulas: 'Ver aulas',
    verCardapio: 'Abrir',
  },
  escolha: {
    titulo: 'Qual é o seu objetivo agora?',
    chamada: 'Escolha seu objetivo',
    peso: 'Seu peso hoje (kg)',
    meta: 'Peso que você quer chegar (kg)',
    salvar: 'Começar minha trilha',
    salvando: 'Salvando',
    cancelar: 'Depois',
    erroPeso: 'Digite um peso entre 30 e 300 kg.',
    erroMeta: 'A meta precisa ir na direção do seu objetivo.',
    falha: 'Não conseguimos salvar. Tente de novo.',
  },
  evento: {
    rumo: 'Rumo a',
    nomes: {
      viagem: 'Praia ou viagem',
      casamento: 'Casamento',
      aniversario: 'Aniversário',
      reencontro: 'Reencontro com amigos',
      trabalho: 'Evento de trabalho',
      outro: 'Data especial',
    },
    faltam: (d: number) => (d === 0 ? 'É hoje!' : d === 1 ? 'Falta 1 dia' : `Faltam ${d} dias`),
    constancia: (n: number) =>
      n > 1
        ? `Constância é o que te leva lá: você está há ${n} dias seguidos. Não quebre hoje.`
        : 'Constância é o que te leva lá. Faça seu check-in hoje e comece sua sequência.',
    marcar: 'Marcar minha data especial',
    trocar: 'Trocar',
    janela: 'Sua data especial',
    qual: 'Para quando é a sua meta?',
    quando: 'Quando é?',
    salvar: 'Salvar',
    remover: 'Remover',
    erro: 'Não deu certo. Confira a data e tente de novo.',
  },
  reavaliacao: {
    titulo: 'Hora de refazer sua avaliação corporal',
    texto: (passaram: number, intervalo: number) =>
      `Já faz ${passaram} dias. Refazer a cada ${intervalo} dias mostra sua evolução.`,
    fazer: 'Fazer',
  },
  curva: {
    titulo: 'Sua curva de peso',
    vazio: 'Registre seu peso para começar a ver sua curva.',
    balanca: 'Tenha uma balança em casa e se pese uma vez por semana, no mesmo horário, em jejum.',
    pesei: 'Fazer avaliação corporal',
  },
  grupo: {
    titulo: 'Grupo do WhatsApp',
    texto: 'Fique por dentro dos avisos e converse com as outras alunas.',
    entrar: 'Entrar no grupo',
  },
  erro: 'Não conseguimos carregar seu plano.',
  tentar: 'Tentar de novo',
} as const
