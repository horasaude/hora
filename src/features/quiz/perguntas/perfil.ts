import { sentidoDoObjetivo } from '@/domain/quiz'
import { objetivoDe, type Passo } from '../tipos'

const F = (nome: string) => `/quiz/${nome}.webp`

const TEXTO_FASES = {
  perder: 'Seu plano vai trabalhar alimentação, treino e rotina juntos, no seu ritmo, até a meta.',
  ganhar: 'Seu plano junta comida suficiente, treino de força e descanso para o músculo crescer.',
  manter: 'Seu plano ajuda a segurar o resultado que você conquistou, sem efeito sanfona.',
}

export const perfil: Passo[] = [
  {
    id: 'idade',
    bloco: 'Perfil',
    tipo: 'unica',
    fotos: true,
    titulo: 'Qual é a sua faixa de idade?',
    sub: 'Vamos montar o plano para o seu momento',
    opcoes: [
      { id: '20', rotulo: '20 a 29 anos', foto: F('idade-20') },
      { id: '30', rotulo: '30 a 39 anos', foto: F('idade-30') },
      { id: '40', rotulo: '40 a 49 anos', foto: F('idade-40') },
      { id: '50', rotulo: '50 anos ou mais', foto: F('idade-50') },
    ],
  },
  {
    id: 'objetivo',
    bloco: 'Perfil',
    tipo: 'unica',
    titulo: 'Qual é o seu principal objetivo?',
    opcoes: [
      { id: 'sem_caneta', rotulo: 'Emagrecer sem ajuda de caneta' },
      { id: 'caneta', rotulo: 'Emagrecer usando caneta' },
      { id: 'massa', rotulo: 'Ganhar massa magra' },
      { id: 'manter', rotulo: 'Manter o peso que conquistei' },
    ],
  },
  {
    id: 'fases',
    bloco: 'Perfil',
    tipo: 'info',
    titulo: 'Um plano feito para o seu objetivo',
    texto: (r) => TEXTO_FASES[sentidoDoObjetivo(objetivoDe(r))],
    foto: F('fases'),
  },
  {
    id: 'desejos',
    bloco: 'Perfil',
    tipo: 'varias',
    titulo: 'O que mais você deseja alcançar?',
    sub: 'Escolha todas que quiser',
    opcoes: [
      { id: 'disposicao', rotulo: 'Mais disposição' },
      { id: 'sono', rotulo: 'Melhorar o sono' },
      { id: 'desinflamar', rotulo: 'Desinflamar' },
      { id: 'roupa', rotulo: 'Voltar a caber numa roupa' },
      { id: 'sanfona', rotulo: 'Sair do efeito sanfona' },
    ],
  },
  {
    id: 'fisico',
    bloco: 'Perfil',
    tipo: 'unica',
    fotos: true,
    titulo: 'Como você descreve o seu físico hoje?',
    opcoes: [
      { id: 'falsa_magra', rotulo: 'Falsa magra', foto: F('fisico-falsa-magra') },
      { id: 'medio', rotulo: 'Peso médio', foto: F('fisico-medio') },
      { id: 'acima', rotulo: 'Acima do peso', foto: F('fisico-acima') },
      { id: 'muito_acima', rotulo: 'Muito acima do peso', foto: F('fisico-muito-acima') },
    ],
  },
  {
    id: 'corpo',
    bloco: 'Perfil',
    tipo: 'unica',
    fotos: true,
    titulo: 'Qual é o seu objetivo corporal?',
    sub: 'Pense em como você quer estar no fim do plano',
    opcoes: [
      { id: 'menores', rotulo: 'Alguns números menores', foto: F('corpo-menores') },
      { id: 'barriga', rotulo: 'Barriga chapada', foto: F('corpo-barriga') },
      { id: 'definido', rotulo: 'Corpo definido', foto: F('corpo-definido') },
      { id: 'saudavel', rotulo: 'Peso saudável', foto: F('corpo-saudavel') },
    ],
  },
  {
    id: 'peso_muda',
    bloco: 'Perfil',
    tipo: 'unica',
    titulo: 'Como o seu peso muda?',
    opcoes: [
      { id: 'dificil_ganhar', rotulo: 'Tenho dificuldade para ganhar peso' },
      { id: 'facil', rotulo: 'Ganho e perco peso fácil' },
      { id: 'lento', rotulo: 'Ganho rápido e perco devagar' },
    ],
  },
  {
    id: 'corpo_responde',
    bloco: 'Perfil',
    tipo: 'info',
    titulo: 'Entendemos como o seu corpo responde',
    texto: (r) =>
      r.peso_muda === 'lento'
        ? 'Seu corpo guarda energia com facilidade. Com o plano certo, ele volta a usar a gordura como combustível.'
        : r.peso_muda === 'dificil_ganhar'
          ? 'Seu corpo gasta rápido. Comer o suficiente e treinar com carga faz toda a diferença.'
          : 'Seu peso oscila fácil. Constância é o que vai segurar o resultado.',
  },
]
