import { useState } from 'react'
import { mascararTelefone } from '@/lib/telefone'
import { textos } from '../textos'

const caixa =
  'w-full border-b-2 border-white/20 bg-transparent pb-2 text-center text-4xl font-semibold text-creme outline-none focus:border-verde-vivo placeholder:text-white/20'

type Numero = {
  id: string
  valor: string
  unidade: string
  dica: string
  erro: string | null
  aoMudar: (v: string) => void
}

/** Número grande com a unidade ao lado (altura, peso, meta), teclado numérico no celular. */
export function CampoNumero({ id, valor, unidade, dica, erro, aoMudar }: Numero) {
  return (
    <div className="mt-6">
      <label htmlFor={id} className="sr-only">
        {dica}
      </label>
      <div className="flex items-baseline justify-center gap-2">
        <input
          id={id}
          inputMode="decimal"
          autoFocus
          value={valor}
          onChange={(e) => aoMudar(e.target.value.replace(/[^\d,.]/g, '').slice(0, 5))}
          placeholder="0"
          className={`${caixa} max-w-40`}
        />
        <span className="text-xl text-white/60">{unidade}</span>
      </div>
      <p className={`mt-4 text-center text-sm ${erro ? 'text-coral' : 'text-white/45'}`}>
        {erro ?? dica}
      </p>
    </div>
  )
}

type Campo = {
  campo: 'nome' | 'email' | 'whatsapp'
  valor: string
  erro: string | null
  aoMudar: (v: string) => void
}

/** Nome, e-mail ou WhatsApp, com o aviso de privacidade embaixo. */
export function CampoTexto({ campo, valor, erro, aoMudar }: Campo) {
  const t = textos.campos[campo]
  return (
    <div className="mt-4">
      <label htmlFor={campo} className="sr-only">
        {t.rotulo}
      </label>
      <input
        id={campo}
        autoFocus
        type={campo === 'email' ? 'email' : campo === 'whatsapp' ? 'tel' : 'text'}
        autoComplete={campo === 'whatsapp' ? 'tel' : campo === 'email' ? 'email' : 'given-name'}
        value={valor}
        onChange={(e) =>
          aoMudar(campo === 'whatsapp' ? mascararTelefone(e.target.value) : e.target.value)
        }
        placeholder={t.exemplo}
        className={`${caixa} text-2xl`}
      />
      {erro && <p className="mt-3 text-center text-sm text-coral">{erro}</p>}
      <p className="mt-6 text-center text-xs text-white/40">{textos.privacidade}</p>
    </div>
  )
}

/** Data do compromisso (calendário do aparelho), de hoje em diante. */
export function CampoData({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  const [hoje] = useState(() => new Date().toISOString().slice(0, 10))
  return (
    <div className="mt-4">
      <label htmlFor="data" className="sr-only">
        Data
      </label>
      <input
        id="data"
        type="date"
        min={hoje}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        className="w-full rounded-2xl border border-white/15 bg-[#161c19] px-4 py-4 text-center text-lg text-creme [color-scheme:dark]"
      />
    </div>
  )
}
