// Textos das trilhas por objetivo no painel (Conteúdo e janela de editar tema).

export const trilhas = {
  titulo: 'Trilhas por objetivo',
  objetivos: {
    sem_caneta: 'Emagrecer sem caneta',
    caneta: 'Emagrecer usando caneta',
    massa: 'Ganhar massa magra',
    manter: 'Manter o peso',
  } as Record<string, string>,
  campo: 'Trilha do objetivo',
  nenhum: 'Nenhum objetivo',
  propria: 'Trilha própria',
  usa: (titulo: string) => `Usa ${titulo} até ter a dela`,
  semTema: 'Sem tema publicado',
  alunas: (n: number) => (n === 1 ? '1 aluna' : `${n} alunas`),
  erro: 'Não consegui carregar as trilhas.',
  tentar: 'Tentar de novo',
}
