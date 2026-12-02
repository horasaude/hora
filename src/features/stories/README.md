# stories

Stories da comunidade no topo do Início, como no Instagram.

- Postar: até 3 por dia (dia de Brasília), foto comprimida no bucket privado `stories` e legenda de até 150 letras. Cada um vale os pontos da regra `story` (5, 3 por dia). Apagar não devolve a vaga do dia.
- Ver: só quem tem acesso ativo, por 24 h. Barrinhas de 6 s, toque nas laterais, Esc fecha. Abre no primeiro não visto.
- Curtir e comentar contam na hora na tela; a lista só recarrega ao fechar o visualizador, para a ordem não mudar no meio.
- Equipe: `ocultar_story(id, motivo)` tira do ar e estorna os pontos; `ocultar_comentario_story(id)`. Falta a aba no painel.

Arquivos: api/stories.api.ts, hooks/useStories.ts, components (BarraStories, Bolinha, PostarStory, VerStories, TelaStory, AcoesStory, Comentarios). Regra em src/domain/stories.ts. Banco em 20261202090000_stories.

Denunciar: quem não é a dona vê Denunciar (AcoesStory, com confirmação); denunciar_story grava em story_denuncias e o story some para ela. A equipe vê a contagem em Pontos > Stories.
