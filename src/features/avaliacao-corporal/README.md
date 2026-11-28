# feature: avaliacao-corporal

Perfil > Avaliação corporal da aluna (/app/perfil/avaliacao). Ela informa peso, altura e idade e tira foto de frente e de lado. No próprio aparelho, o MediaPipe (src/lib/poseCorpo.ts) acha o corpo e a silhueta, src/domain/conferenciaFoto.ts confere a foto e src/domain/medidasFoto.ts tira as 6 medidas (altura como régua; cintura e quadril pela ANSUR II). A função avaliar-corpo calcula o % de gordura (fórmula do NHANES/DXA, gordura.ts) e grava. O laudo é calculado no front (src/domain/composicao.ts). Treino e dados das fórmulas: ml/corpo.

| Arquivo                            | Faz                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| pages/AvaliacaoCorporalPage.tsx    | Último laudo, evolução e o botão de fazer outra                                |
| components/JanelaAvaliacao.tsx     | Janela de três passos (dados, frente, lado) e o envio                          |
| components/Passos.tsx              | Campos de dados e a foto com guia de pose e silhueta                           |
| components/Laudo.tsx               | Composição, nota, indicadores com faixa, medidas e fotos                       |
| components/PartesLaudo.tsx         | Bloco, linha, diferença para a anterior e o anel da nota                       |
| components/HistoricoAvaliacoes.tsx | Tabela com todas as avaliações; clicar abre o laudo daquela data               |
| components/formato.ts              | Número em pt-BR e composição de uma avaliação                                  |
| hooks/useFluxoAvaliacao.ts         | Passo a passo; foto que não serve volta para ela com o motivo                  |
| api/avaliacao.api.ts               | Lê avaliacoes_corporais; mede no aparelho, sobe as fotos e chama avaliar-corpo |
| schemas/dados.schema.ts            | Peso, altura em cm e idade dentro das faixas do banco                          |

Só a aluna e as profissionais veem. Avaliação pronta também entra na Minha evolução (medidas). Nada disso entra em ranking.
Exporta (index.ts): AvaliacaoCorporalPage, Laudo, HistoricoAvaliacoes, useAvaliacoes (com perfil, para o painel).
