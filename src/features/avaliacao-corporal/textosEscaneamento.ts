// Textos do passo a passo e do escaneamento pela câmera (avaliação corporal).
import type { MotivoFoto } from '@/domain/conferenciaFoto'
import type { Desenho } from './components/Ilustracao'

type Tela = {
  id: string
  titulo: string
  texto: string
  desenho?: Desenho
  rotulos?: [string, string]
  lista?: string[]
  /** Foto única do passo (public/img/avaliacao). */
  foto?: string
}

export const tutorial: Tela[] = [
  {
    id: 'preparo',
    titulo: 'Prepare-se para um resultado preciso',
    texto:
      'Leva uns 5 minutos. Cada passo deste tutorial muda a precisão do seu resultado, então siga com atenção.',
  },
  {
    id: 'roupa',
    titulo: 'Use roupas justas',
    texto:
      'Top e short justos, com o umbigo aparecendo, ou biquíni. Nada de bermuda, blusa ou calça: roupa larga esconde o corpo e muda as medidas.',
    desenho: 'roupa',
    rotulos: ['Roupa larga', 'Top e short justos'],
  },
  {
    id: 'acessorios',
    titulo: 'Guarde os acessórios',
    texto: 'Tire tudo o que muda o contorno do corpo e prenda o cabelo.',
    foto: 'acessorios',
    lista: ['Boné', 'Óculos', 'Relógio', 'Colar', 'Meias', 'Chinelo e tênis'],
  },
  {
    id: 'celular',
    titulo: 'Celular na altura do umbigo',
    texto:
      'Nunca no chão. Apoie o celular em pé numa mesa ou em cima de livros, na altura do seu umbigo, num lugar claro e com a parede livre atrás. Depois afaste-se até aparecer da cabeça aos pés.',
    desenho: 'celular',
    rotulos: ['No chão', 'Na altura do umbigo'],
  },
  {
    id: 'frente',
    titulo: 'Pose de frente: braços afastados do tronco',
    texto:
      'Não deixe os braços colados no corpo, mas também não levante até o ombro. Afaste as pernas, sem encostar uma na outra.',
    desenho: 'frente',
    rotulos: ['Braços colados', 'Braços e pernas afastados'],
  },
  {
    id: 'lado',
    titulo: 'Pose de lado: só o braço direito',
    texto:
      'Vire o lado direito para a câmera, junte as pernas e levante só o braço direito, esticado para a frente na altura do ombro. O braço e a perna esquerdos ficam escondidos atrás do corpo.',
    desenho: 'lado',
    rotulos: ['Braço abaixado e pernas abertas', 'Pernas juntas, braço direito esticado'],
  },
]

export const passosFinais = {
  som: {
    titulo: 'Aumente o volume',
    texto:
      'Durante o escaneamento eu falo com você e digo o que ajustar. Aumente o volume e toque em Testar o som.',
    testar: 'Testar o som',
    ouvi: 'Já ouvi',
    naoOuvi: 'Não ouvi? Aumente o volume e teste de novo.',
  },
  escanear: {
    titulo: 'Tudo pronto para o escaneamento',
    passos: [
      'Apoie o celular em pé, na altura do umbigo.',
      'Deixe o celular nivelado: a linha da tela fica verde entre as marcas.',
      'Você terá 10 segundos para se posicionar.',
      'Siga a voz. A foto sai sozinha quando a pose estiver certa, primeiro de frente e depois de lado.',
    ],
    comecar: 'Começar escaneamento',
    galeria: 'Prefere usar fotos que você já tirou?',
    frente: 'Foto de frente',
    lado: 'Foto de lado',
    falta: 'Escolha as duas fotos.',
  },
}

export const camera = {
  tituloFrente: 'Pose de frente',
  tituloLado: 'Pose de lado',
  nivel: 'Deixe o celular em pé e reto, até a linha ficar entre as marcas',
  nivelOk: 'Celular nivelado',
  comecar: 'Iniciar câmera',
  rotuloNivel: 'Nível do celular',
  poseFrente: 'Braços afastados do tronco e pernas afastadas',
  poseLado: 'Lado direito para a câmera, pernas juntas e só o braço direito esticado',
  preparando: 'Preparando a leitura...',
  escaneando: 'Escaneando seu corpo. Fique parada.',
  foto: 'Foto tirada',
  fechar: 'Fechar',
  erro: 'Não consegui abrir a câmera. Libere a câmera para a ORA no navegador ou use fotos da galeria.',
  semLeitor: 'Não consegui ler a pose neste aparelho. Feche e use fotos da galeria.',
}

export const aoVivo = {
  sem_pessoa: 'Posicione-se em frente à câmera',
  corpo_inteiro: 'Afaste-se até aparecer da cabeça aos pés',
  longe: 'Chegue um pouco mais perto',
  nao_frente: 'Fique de frente para a câmera',
  nao_lado: 'Vire o lado direito para a câmera',
  bracos: 'Afaste os braços do corpo',
  pernas: 'Afaste as pernas',
  braco_lado: 'Estique o braço direito para a frente, na altura do ombro',
} satisfies Record<MotivoFoto, string>
