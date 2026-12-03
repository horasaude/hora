// Textos do Mural de conquistas. Os componentes só leem daqui.

export const TIPOS = {
  meta: 'Meta batida',
  constancia: 'Constância',
  treino: 'Treino',
  alimentacao: 'Alimentação',
  outra: 'Outra vitória',
} as const
export type TipoConquista = keyof typeof TIPOS
export const ehTipo = (v: string): v is TipoConquista => v in TIPOS

export const textos = {
  titulo: 'Mural de conquistas',
  publicar: 'Contar uma conquista',
  todas: 'Todas',
  minhas: 'Minhas',
  vazio: 'Nenhuma conquista por aqui ainda. Que tal ser a primeira?',
  verMais: 'Ver mais',
  janela: 'Contar uma conquista',
  campoTipo: 'Tipo de conquista',
  campoTexto: 'O que você conquistou?',
  exemplo: 'Ex.: completei 30 dias seguidos de treino',
  foto: 'Foto (opcional)',
  escolherFoto: 'Escolher foto',
  trocarFoto: 'Trocar foto',
  tirarFoto: 'Tirar foto',
  cancelar: 'Cancelar',
  salvar: 'Publicar',
  salvando: 'Publicando',
  faltaTexto: 'Conte sua conquista em pelo menos 3 letras.',
  erro: 'Não deu para publicar agora. Tente de novo.',
  limite: 'Você já contou 3 conquistas hoje. Volte amanhã.',
  curtir: 'Curtir',
  curtidas: (n: number) => (n === 1 ? '1 curtida' : `${n} curtidas`),
  comentarios: (n: number) => (n === 1 ? '1 comentário' : `${n} comentários`),
  semComentarios: 'Seja a primeira a comentar.',
  comentar: 'Escreva um comentário',
  enviar: 'Enviar',
  apagar: 'Apagar',
  confirmarApagar: 'Apagar mesmo?',
  carregando: 'Carregando o mural',
  erroCarregar: 'Não deu para carregar o mural.',
  tentar: 'Tentar de novo',
}
