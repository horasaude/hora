// Textos da aba Stories do painel de pontos.

export const ts = {
  vazio: 'Nenhum story no ar agora.',
  ajuda: 'Stories das últimas 24 horas.',
  legenda: 'Legenda',
  publicado: 'Publicado em',
  curtidas: (n: number) => (n === 1 ? '1 curtida' : `${n} curtidas`),
  comentarios: 'Comentários',
  semComentarios: 'Nenhum comentário.',
  ocultar: 'Ocultar story',
  confirmar: 'Ocultar e estornar os pontos?',
  motivo: 'Motivo (opcional)',
  motivoPadrao: 'Story ocultado pela equipe',
  ocultarComentario: 'Ocultar',
  confirmarComentario: 'Confirmar',
  erro: 'Não deu para concluir. Tente de novo.',
  denuncias: (n: number) => (n === 1 ? '1 denúncia' : `${n} denúncias`),
}
