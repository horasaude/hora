import { useState, type FormEvent } from 'react'
import { Botao, Campo } from '@/components/ui'
import { mascararTelefone } from '@/lib/telefone'
import { useEntrarComCodigo } from '../hooks/useEntrarWhatsApp'
import { textos } from '../textos'

const t = textos.whatsapp

type Props = { celular: string; aoTrocar: () => void; aoReenviar: () => void; reenviando: boolean }

/** Segundo passo: o código que chegou no WhatsApp. */
export function PassoCodigo({ celular, aoTrocar, aoReenviar, reenviando }: Props) {
  const [codigo, setCodigo] = useState('')
  const [aviso, setAviso] = useState<string>()
  const entrar = useEntrarComCodigo()
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(codigo)) return setAviso(t.codigoInvalido)
    setAviso(undefined)
    entrar.mutate({ celular, codigo })
  }
  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <p role="status" className="text-sm text-tinta">
        {t.enviado(mascararTelefone(celular.slice(2)))}
      </p>
      <Campo
        rotulo={t.codigo}
        name="codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={codigo}
        onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
        erro={aviso}
      />
      {entrar.isError && (
        <p role="alert" className="text-sm text-terracota">
          {t.errado}
        </p>
      )}
      <Botao type="submit" disabled={entrar.isPending}>
        {entrar.isPending ? textos.entrando : t.entrar}
      </Botao>
      <div className="flex justify-between text-sm text-ora">
        <button type="button" onClick={aoTrocar} className="min-h-11 underline underline-offset-2">
          {t.outroNumero}
        </button>
        <button
          type="button"
          onClick={aoReenviar}
          disabled={reenviando}
          className="min-h-11 underline underline-offset-2"
        >
          {t.reenviar}
        </button>
      </div>
    </form>
  )
}
