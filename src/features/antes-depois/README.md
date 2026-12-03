# feature: antes-depois

Na última semana do acesso, a aluna envia 4 fotos (antes e hoje, de frente e de lado) com a autorização de uso e ganha 1 mês de acesso quando a equipe aprova. Prova social para a ORA.

| Arquivo                          | Faz                                                                        |
| -------------------------------- | -------------------------------------------------------------------------- |
| components/CartaoAntesDepois.tsx | Início: chamada na última semana; depois do envio, recebido ou aprovado    |
| components/JanelaAntesDepois.tsx | As 4 fotos e a autorização                                                 |
| api/antesDepois.api.ts           | minha_oferta_antes_depois e enviar_antes_depois (fotos no espaço evolucao) |

Banco (migração 20261203120000_antes_depois): tabela antes_depois; uma vez por aluna (enviada ou aprovada bloqueia outro envio); decidir_antes_depois (só equipe) aprova e soma 1 mês em perfis.acesso_fim_em. Painel: Pontos > aba Antes e depois.
Exporta (index.ts): CartaoAntesDepois.
