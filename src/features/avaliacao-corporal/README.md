# feature: avaliacao-corporal

Perfil > Avaliação corporal da aluna (/app/perfil/avaliacao). Ela informa peso, altura e idade, tira foto de frente e de lado e a função avaliar-corpo pede ao Claude o % de gordura e as medidas. O laudo é calculado no front a partir disso (src/domain/composicao.ts).

| Arquivo                            | Faz                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------- |
| pages/AvaliacaoCorporalPage.tsx    | Último laudo, evolução e o botão de fazer outra                             |
| components/JanelaAvaliacao.tsx     | Janela de três passos (dados, frente, lado) e o envio                       |
| components/Passos.tsx              | Campos de dados e a foto com guia de pose e silhueta                        |
| components/Laudo.tsx               | Composição, nota, indicadores com faixa, medidas e fotos                    |
| components/PartesLaudo.tsx         | Bloco, linha, diferença para a anterior e o anel da nota                    |
| components/HistoricoAvaliacoes.tsx | Tabela com todas as avaliações; clicar abre o laudo daquela data            |
| components/formato.ts              | Número em pt-BR e composição de uma avaliação                               |
| hooks/useFluxoAvaliacao.ts         | Passo a passo; se a IA pedir para refazer, volta para a foto com o motivo   |
| api/avaliacao.api.ts               | Lê avaliacoes_corporais (prontas) e envia fotos para a função avaliar-corpo |
| schemas/dados.schema.ts            | Peso, altura em cm e idade dentro das faixas do banco                       |

Só a aluna e as profissionais veem. Avaliação pronta também entra na Minha evolução (medidas). Nada disso entra em ranking.
Exporta (index.ts): AvaliacaoCorporalPage, Laudo, HistoricoAvaliacoes, useAvaliacoes (com perfil, para o painel).
