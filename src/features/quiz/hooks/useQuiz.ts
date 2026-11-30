import { useEffect, useState } from 'react'
import { passosPara } from '../perguntas'
import type { Respostas } from '../tipos'

const CHAVE = 'ora:quiz'

/** Depois das perguntas: o resultado, a raspadinha e a oferta. */
export type Fase = 'perguntas' | 'resultado' | 'raspadinha' | 'oferta'

type Estado = { i: number; respostas: Respostas; fase: Fase; quizId?: string }

const INICIO: Estado = { i: 0, respostas: {}, fase: 'perguntas' }

function ler(): Estado {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Estado | null
    return salvo && typeof salvo.i === 'number' && salvo.respostas ? salvo : INICIO
  } catch {
    return INICIO
  }
}

/** Andamento do quiz, guardado no aparelho: quem recarrega a página continua de onde parou. */
export function useQuiz() {
  const [estado, setEstado] = useState<Estado>(ler)
  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado))
    } catch {
      // navegação privada: o quiz segue só na memória
    }
  }, [estado])

  const passos = passosPara(estado.respostas)
  const i = Math.min(estado.i, passos.length - 1)
  const atual = passos[i]

  const responder = (id: string, valor: Respostas[string]) =>
    setEstado((e) => ({ ...e, respostas: { ...e.respostas, [id]: valor } }))

  const avancar = () =>
    setEstado((e) =>
      e.i + 1 >= passosPara(e.respostas).length
        ? { ...e, fase: 'resultado' }
        : { ...e, i: e.i + 1 },
    )

  const voltar = () =>
    setEstado((e) =>
      e.fase !== 'perguntas' ? { ...e, fase: 'perguntas' } : { ...e, i: Math.max(0, e.i - 1) },
    )

  return {
    ...estado,
    i,
    passos,
    atual,
    responder,
    avancar,
    voltar,
    irPara: (fase: Fase) => setEstado((e) => ({ ...e, fase })),
    guardarId: (quizId: string) => setEstado((e) => ({ ...e, quizId })),
    recomecar: () => setEstado(INICIO),
  }
}
