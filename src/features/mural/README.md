# feature: mural

Mural de conquistas da comunidade (/app/mural, seção Comunidade). A aluna conta uma conquista (tipo, texto e foto opcional), a turma curte e comenta. Fica guardado, ao contrário do story.

| Arquivo                             | Faz                                                                    |
| ----------------------------------- | ---------------------------------------------------------------------- |
| pages/MuralPage.tsx                 | Todas ou Minhas, 20 por vez, Ver mais                                  |
| components/PublicarConquista.tsx    | Botão e janela para contar a conquista                                 |
| components/CartaoConquista.tsx      | Autora, tipo, foto, texto, curtir, comentários, Apagar                 |
| components/ComentariosConquista.tsx | Lista e campo de comentário                                            |
| api/mural.api.ts                    | RPCs mural, publicar, curtir, comentar, apagar (fotos no espaço mural) |

Banco (migração 20261203130000_mural): conquistas, conquista_curtidas, conquista_comentarios (sem acesso direto, só RPC); até 3 conquistas por dia; sem pontos. A equipe oculta conquista ou comentário em Pontos > Mural.
Exporta (index.ts): MuralPage.
