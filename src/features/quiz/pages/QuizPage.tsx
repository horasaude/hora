import { useEffect } from 'react'
import { useConfiguracao } from '@/features/configuracao'
import { AvisoCookies } from '@/components/ui'
import { guardarIndicacao } from '@/lib/indicacao'
import { eventoMeta } from '@/lib/pixelMeta'
import { guardarUtms } from '@/lib/utm'
import { BotaoQuiz, Moldura } from '../components/Moldura'
import { Oferta } from '../components/Oferta'
import { Raspadinha } from '../components/Raspadinha'
import { Resultado } from '../components/Resultado'
import { TelaPasso } from '../components/TelaPasso'
import { useLead } from '../hooks/useLead'
import { useQuiz } from '../hooks/useQuiz'
import { usePlano } from '../hooks/usePlano'
import { textos } from '../textos'

/** Página de vendas em forma de quiz: perguntas, diagnóstico, raspadinha e a oferta do plano. */
export function QuizPage() {
  const quiz = useQuiz()
  const plano = usePlano(quiz.respostas)
  const { plano: precos } = useConfiguracao()
  const { comprar } = useLead(quiz, plano)

  useEffect(() => {
    guardarUtms(window.location.search)
    guardarIndicacao(window.location.search)
    eventoMeta('PageView')
  }, [])

  const bloco = quiz.fase === 'perguntas' ? (quiz.atual?.bloco ?? 'Perfil') : 'Metas'
  const doBloco = quiz.passos.filter((p) => p.bloco === bloco)
  const posicao = quiz.atual ? doBloco.indexOf(quiz.atual) + 1 : doBloco.length
  const podeVoltar = quiz.i > 0 || quiz.fase !== 'perguntas'
  return (
    <>
      <Moldura
        bloco={bloco}
        andamento={quiz.fase === 'perguntas' ? posicao / doBloco.length : 1}
        aoVoltar={podeVoltar ? quiz.voltar : undefined}
      >
        {quiz.fase === 'perguntas' && quiz.atual && (
          <TelaPasso
            passo={quiz.atual}
            respostas={quiz.respostas}
            plano={plano}
            responder={quiz.responder}
            avancar={quiz.avancar}
          />
        )}
        {quiz.fase === 'resultado' && (
          <>
            <Resultado plano={plano} />
            <div className="mt-8">
              <BotaoQuiz onClick={() => quiz.irPara('raspadinha')}>{textos.continuar}</BotaoQuiz>
            </div>
          </>
        )}
        {quiz.fase === 'raspadinha' && (
          <Raspadinha
            primeiro={precos.primeiro}
            mensal={precos.mensal}
            aoRevelar={() => window.setTimeout(() => quiz.irPara('oferta'), 1800)}
          />
        )}
        {quiz.fase === 'oferta' && (
          <Oferta
            plano={plano}
            mensal={precos.mensal}
            primeiro={precos.primeiro}
            aoComprar={comprar}
          />
        )}
      </Moldura>
      <AvisoCookies />
    </>
  )
}
