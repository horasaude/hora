import type { ObjetivoQuiz } from '@/domain/quiz'

/** Respostas do quiz: id da pergunta para a opção (única), as opções (várias) ou o número. */
export type Respostas = Record<string, string | string[] | number>

export type Opcao = { id: string; rotulo: string; detalhe?: string; foto?: string }

export const BLOCOS = ['Perfil', 'Treino', 'Rotina', 'Metas'] as const
export type Bloco = (typeof BLOCOS)[number]

/** Texto que pode mudar conforme as respostas (ex.: o objetivo escolhido). */
export type Texto = string | ((r: Respostas) => string)

type Base = {
  id: string
  bloco: Bloco
  titulo: Texto
  sub?: Texto
  /** Só aparece quando a condição vale (ex.: só para quem quer manter o peso). */
  se?: (r: Respostas) => boolean
}

export type Passo =
  | (Base & { tipo: 'unica'; opcoes: Opcao[] | ((r: Respostas) => Opcao[]); fotos?: boolean })
  | (Base & { tipo: 'varias'; opcoes: Opcao[]; fotos?: boolean })
  | (Base & { tipo: 'numero'; unidade: string; min: number; max: number; dica: string })
  | (Base & { tipo: 'campo'; campo: 'nome' | 'email' | 'whatsapp' })
  | (Base & { tipo: 'data' })
  | (Base & { tipo: 'regioes' })
  | (Base & { tipo: 'info'; texto: Texto; foto?: string })
  | (Base & { tipo: 'tela'; tela: 'equipe' | 'perfil' | 'previsao' | 'carregando' })

export const objetivoDe = (r: Respostas): ObjetivoQuiz =>
  (r.objetivo as ObjetivoQuiz | undefined) ?? 'sem_caneta'

export const resolver = (t: Texto | undefined, r: Respostas): string =>
  typeof t === 'function' ? t(r) : (t ?? '')
