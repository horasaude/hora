import { sentidoDoObjetivo } from '@/domain/quiz'
import { objetivoDe, type Passo } from '../tipos'

export const rotina: Passo[] = [
  {
    id: 'dia',
    bloco: 'Rotina',
    tipo: 'unica',
    titulo: 'Durante o dia você fica mais sentada, em pé ou nos dois?',
    opcoes: [
      { id: 'sentada', rotulo: 'Mais sentada' },
      { id: 'em_pe', rotulo: 'Mais em pé' },
      { id: 'mistura', rotulo: 'Uma mistura dos dois' },
    ],
  },
  {
    id: 'energia',
    bloco: 'Rotina',
    tipo: 'unica',
    titulo: 'Como está a sua energia no dia?',
    opcoes: [
      { id: 'baixa', rotulo: 'Baixa e sem constância' },
      { id: 'estavel', rotulo: 'Estável' },
      { id: 'oscila', rotulo: 'Oscila ao longo do dia' },
      { id: 'alta', rotulo: 'Alta o dia inteiro' },
    ],
  },
  {
    id: 'agua',
    bloco: 'Rotina',
    tipo: 'unica',
    titulo: 'Quanto de água você toma?',
    sub: '1 copo tem uns 250 ml',
    opcoes: [
      { id: 'cafe', rotulo: 'Quase nada, só café ou chá' },
      { id: '2', rotulo: 'Uns 2 copos' },
      { id: '6', rotulo: 'De 2 a 6 copos' },
      { id: 'mais', rotulo: 'Mais de 6 copos' },
    ],
  },
  {
    id: 'sono',
    bloco: 'Rotina',
    tipo: 'unica',
    titulo: 'Quantas horas você dorme?',
    opcoes: [
      { id: '5', rotulo: 'Menos de 5 horas' },
      { id: '6', rotulo: '5 a 6 horas' },
      { id: '8', rotulo: '7 a 8 horas' },
      { id: 'mais', rotulo: 'Mais de 8 horas' },
    ],
  },
  {
    id: 'habitos',
    bloco: 'Rotina',
    tipo: 'varias',
    titulo: 'Tem algum destes hábitos?',
    sub: 'Escolha todos que tiver',
    opcoes: [
      { id: 'emocao', rotulo: 'Comer por emoção' },
      { id: 'demais', rotulo: 'Comer demais nas refeições' },
      { id: 'noite', rotulo: 'Beliscar à noite' },
      { id: 'pular', rotulo: 'Pular refeição' },
      { id: 'nenhum', rotulo: 'Nenhum deles' },
    ],
  },
  {
    id: 'vontades',
    bloco: 'Rotina',
    tipo: 'varias',
    titulo: 'Do que você mais sente vontade?',
    sub: 'Escolha todos que quiser',
    opcoes: [
      { id: 'doces', rotulo: 'Doces' },
      { id: 'salgadinhos', rotulo: 'Salgadinhos' },
      { id: 'fast_food', rotulo: 'Fast food' },
      { id: 'pao', rotulo: 'Pão e massas' },
      { id: 'refri', rotulo: 'Refrigerante' },
      { id: 'alcool', rotulo: 'Bebida alcoólica' },
    ],
  },
  {
    id: 'alimentacao',
    bloco: 'Rotina',
    tipo: 'unica',
    titulo: 'Como é a sua alimentação hoje?',
    opcoes: [
      { id: 'tradicional', rotulo: 'Tradicional', detalhe: 'Como de tudo' },
      { id: 'low_carb', rotulo: 'Low carb', detalhe: 'Evito carboidrato' },
      { id: 'vegetariana', rotulo: 'Vegetariana', detalhe: 'Sem carne e peixe' },
      { id: 'vegana', rotulo: 'Vegana', detalhe: 'Nada de origem animal' },
      { id: 'sem_lactose', rotulo: 'Sem lactose' },
      { id: 'sem_gluten', rotulo: 'Sem glúten' },
    ],
  },
  {
    id: 'motivo_peso',
    bloco: 'Rotina',
    tipo: 'varias',
    titulo: (r) =>
      sentidoDoObjetivo(objetivoDe(r)) === 'perder'
        ? 'O que te fez ganhar peso?'
        : 'O que te tirou do corpo que você queria?',
    sub: 'Escolha todos que se aplicam',
    opcoes: [
      { id: 'trabalho', rotulo: 'Pressão no trabalho' },
      { id: 'dinheiro', rotulo: 'Aperto financeiro' },
      { id: 'familia', rotulo: 'Vida familiar corrida' },
      { id: 'relacionamento', rotulo: 'Fim de relacionamento' },
      { id: 'gravidez', rotulo: 'Gravidez ou pós-parto' },
      { id: 'menopausa', rotulo: 'Menopausa' },
      { id: 'outro', rotulo: 'Outro momento difícil' },
    ],
  },
  {
    id: 'equipe',
    bloco: 'Rotina',
    tipo: 'tela',
    tela: 'equipe',
    titulo: 'Quem vai cuidar de você',
  },
]
