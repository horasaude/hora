# quiz

Página inicial (/): quiz por objetivo no modelo do funil do Seca Barriga.

- Perguntas em perguntas/ (perfil, treino, rotina, metas), cada uma um Passo de tipos.ts; `se` esconde a pergunta conforme as respostas.
- Estado em localStorage `ora:quiz` (hooks/useQuiz). Fases: perguntas, resultado, raspadinha, oferta.
- Regras em src/domain/quiz.ts (meses pelo kg, IMC, valores) e quizResultado.ts (trava e aulas indicadas).
- Lead: ao informar o WhatsApp, hooks/useLead chama a função salvar-quiz (tabela quiz_leads) e guarda o id.
- Comprar: salvarInscricao com `quiz: { meses, objetivo, id }` e vai para /checkout, que mostra só cartão mensal e Pix.
- Preço: configuracoes.plano_mensal e plano_primeiro_mes.
- Fotos em public/quiz/*.webp; foto que falta some (imagem.ts).
