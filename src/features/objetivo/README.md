# feature: objetivo

Plano por objetivo da aluna (fase 2 do quiz): emagrecer sem caneta, com caneta, ganhar massa magra ou manter.

| Arquivo                        | Faz                                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| components/CartaoMeuPlano.tsx  | Início: objetivo, de X kg para Y kg, kg feitos e que faltam, mês do plano, Ver minha trilha, trocar; nos últimos 15 dias oferece continuar (vai ao quiz) |
| components/EscolhaObjetivo.tsx | Janela com as 4 opções, peso de hoje e meta (manter não pede meta); sem objetivo abre sozinha uma vez por visita                                         |
| pages/MeuPlanoPage.tsx         | /app/meu-plano: em quanto tempo chega, fases mês a mês e o que segue (PrevisaoPlano, FasesPlano, RotinaPlano)                                            |
| components/GrupoWhatsApp.tsx   | Cartão Entrar no grupo (Lives e Fórum); some sem link. Link editado no painel, Configurações > Comunidade                                                |
| api/objetivo.api.ts            | meu_plano e definir_objetivo                                                                                                                             |
| schemas/meuPlano.schema.ts     | Valida a resposta de meu_plano                                                                                                                           |

Regras: src/domain/meuPlano.ts (progressoKg, tempoDoPlano). Banco (migração 20261201090000): perfis.objetivo, peso_inicial, peso_meta; o pedido do quiz aprovado grava o objetivo e os pesos do quiz na aluna (gatilho pedidos_objetivo_aprovado); tema_do_objetivo (massa = Ganho de massa, os outros = Emagrecimento até gravar os próprios); peso atual = última medida ou avaliação corporal. Todos os temas abrem no dia 1 (inicio_do_tema = 1): a Trilha mostra Sua trilha e a Biblioteca.
Plano completo: src/domain/fasesDoPlano.ts; meu_plano (migração 20261201150000) também traz etapas, cardápios e rotina do tema.
Exporta (index.ts): CartaoMeuPlano, useMeuPlano, MeuPlanoPage, GrupoWhatsApp.
