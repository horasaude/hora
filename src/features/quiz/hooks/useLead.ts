import { useEffect, useRef } from 'react'
import { salvarInscricao } from '@/features/checkout'
import { eventoMeta } from '@/lib/pixelMeta'
import { soDigitos } from '@/lib/telefone'
import { utmsGuardadas } from '@/lib/utm'
import { salvarQuiz } from '../api/quiz.api'
import type { Plano } from './usePlano'
import type { useQuiz } from './useQuiz'

type Quiz = ReturnType<typeof useQuiz>

const contato = (q: Quiz) => ({
  nome: String(q.respostas.nome ?? ''),
  email: String(q.respostas.email ?? ''),
  whatsapp: soDigitos(String(q.respostas.whatsapp ?? '')),
})

/**
 * Guarda o lead assim que o WhatsApp chega (uma vez só), e a compra, que leva o plano do quiz
 * para o checkout.
 */
export function useLead(quiz: Quiz, plano: Plano) {
  const enviado = useRef(false)
  const whatsapp = quiz.respostas.whatsapp
  useEffect(() => {
    if (!whatsapp || quiz.quizId || enviado.current) return
    enviado.current = true
    eventoMeta('Lead')
    void salvarQuiz({
      ...contato(quiz),
      objetivo: plano.objetivo,
      meses: plano.meses,
      respostas: quiz.respostas,
      utms: utmsGuardadas(),
    }).then((id) => id && quiz.guardarId(id))
  }, [whatsapp, quiz, plano.objetivo, plano.meses])

  function comprar() {
    salvarInscricao({
      plano: 'recorrente',
      ...contato(quiz),
      quiz: { meses: plano.meses, objetivo: plano.objetivo, id: quiz.quizId },
    })
    window.location.assign('/checkout')
  }
  return { comprar }
}
