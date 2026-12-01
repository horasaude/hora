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
  erro: 'Não conseguimos carregar seu plano.',
  tentar: 'Tentar de novo',
} as const
