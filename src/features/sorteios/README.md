# feature: sorteios

Sorteio com prêmio surpresa (como o START 30). A equipe cria em Painel > Pontos > Sorteios: título, prêmio, voucher (opcional), data e hora, pontos mínimos e desde quando contar. Na data, o banco sorteia sozinho (sortear_vencidos, chamado por meus_sorteios) entre as alunas com acesso e os pontos mínimos.

| Arquivo                                   | Faz                                                                                                         |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| components/CartaoSorteio.tsx              | Início: data do sorteio e se ela participa; depois, quem ganhou; a ganhadora toca e vê o prêmio e o voucher |
| api/sorteios.api.ts, hooks/useSorteios.ts | meus_sorteios() (o prêmio só volta para a ganhadora)                                                        |

Migração 20261202190000_sorteios.
