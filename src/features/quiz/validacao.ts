import { metaValida } from '@/domain/quiz'
import { soDigitos } from '@/lib/telefone'
import { objetivoDe, type Passo, type Respostas } from './tipos'
import { textos } from './textos'

export const numeroDe = (v: string) => Number(v.replace(',', '.'))

/** Erro do número: fora da faixa, ou meta que não combina com o objetivo. */
export function erroNumero(p: Extract<Passo, { tipo: 'numero' }>, v: string, r: Respostas) {
  const n = numeroDe(v)
  if (!(n >= p.min && n <= p.max)) return textos.erros.numero(p.min, p.max, p.unidade)
  if (p.id === 'meta' && !metaValida(objetivoDe(r), Number(r.peso), n)) return textos.erros.meta
  return null
}

/** Confere o campo antes de seguir; devolve o erro ou null. */
export function erroDoCampo(campo: 'nome' | 'email' | 'whatsapp', v: string): string | null {
  if (campo === 'nome') return v.trim().length >= 2 ? null : textos.erros.nome
  if (campo === 'email')
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : textos.erros.email
  return /^\d{10,11}$/.test(soDigitos(v)) ? null : textos.erros.whatsapp
}
