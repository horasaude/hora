import type { Passo } from '../tipos'

export const treino: Passo[] = [
  {
    id: 'nivel',
    bloco: 'Treino',
    tipo: 'unica',
    titulo: 'Qual é o seu nível de treino?',
    opcoes: [
      { id: 'iniciante', rotulo: 'Iniciante', detalhe: 'Estou começando ou voltando agora' },
      { id: 'intermediario', rotulo: 'Intermediário', detalhe: 'Treino, mas sem constância' },
      { id: 'avancado', rotulo: 'Avançado', detalhe: 'Treino firme há bastante tempo' },
    ],
  },
  {
    id: 'treinou',
    bloco: 'Treino',
    tipo: 'unica',
    titulo: 'Quantas vezes você treinou nos últimos 3 meses?',
    opcoes: [
      { id: 'quase_todo_dia', rotulo: 'Quase todos os dias' },
      { id: 'semana', rotulo: 'Várias vezes por semana' },
      { id: 'mes', rotulo: 'Algumas vezes por mês' },
      { id: 'nada', rotulo: 'Não treinei' },
    ],
  },
  {
    id: 'regioes',
    bloco: 'Treino',
    tipo: 'regioes',
    titulo: 'Quais são as suas regiões de foco?',
    sub: 'Toque no corpo ou escolha na lista',
  },
  {
    id: 'vezes_semana',
    bloco: 'Treino',
    tipo: 'unica',
    titulo: 'Quantas vezes por semana você está disposta a ir para a academia?',
    opcoes: [
      { id: '2', rotulo: '2 vezes' },
      { id: '3', rotulo: '3 vezes' },
      { id: '4', rotulo: '4 vezes' },
      { id: '5', rotulo: '5 vezes ou mais' },
    ],
  },
  {
    id: 'com_voce',
    bloco: 'Treino',
    tipo: 'info',
    titulo: 'Estamos com você',
    texto: (r) =>
      `Seus treinos vão caber em ${r.vezes_semana === '5' ? '5 ou mais' : (r.vezes_semana ?? 3)} dias por semana, no nível ${String(
        r.nivel ?? 'iniciante',
      )
        .replace('intermediario', 'intermediário')
        .replace('avancado', 'avançado')}, com vídeo de cada exercício.`,
    foto: '/quiz/treino.webp',
  },
]
