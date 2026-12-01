import { useState, type FormEvent } from 'react'
import { Botao, Campo } from '@/components/ui'
import { celularE164 } from '@/domain/celular'
import { mascararTelefone } from '@/lib/telefone'
import type { ResultadoCodigo } from '../api/whatsapp.api'
import { usePedirCodigo } from '../hooks/useEntrarWhatsApp'
import { textos } from '../textos'
import { PassoCodigo } from './PassoCodigo'

const t = textos.whatsapp
const AVISOS: Record<Exclude<ResultadoCodigo, 'enviado'>, string> = {
  'sem-conta': t.semConta,
  muitas: t.muitas,
  falhou: t.falhou,
}

/** Entrar sem senha: celular, código no WhatsApp e pronto. */
export function FormWhatsApp() {
  const [digitado, setDigitado] = useState('')
  const [celular, setCelular] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string>()
  const pedir = usePedirCodigo()

  const mandar = (numero: string) =>
    pedir.mutate(numero, {
      onSuccess: (r) => (r === 'enviado' ? setCelular(numero) : setAviso(AVISOS[r])),
      onError: () => setAviso(t.falhou),
    })
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const numero = celularE164(digitado)
    setAviso(numero ? undefined : t.celularInvalido)
    if (numero) mandar(numero)
  }

  if (celular)
    return (
      <PassoCodigo
        celular={celular}
        aoTrocar={() => setCelular(null)}
        aoReenviar={() => mandar(celular)}
        reenviando={pedir.isPending}
      />
    )
  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <Campo
        rotulo={t.celular}
        name="celular"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={digitado}
        onChange={(e) => setDigitado(mascararTelefone(e.target.value))}
      />
      {aviso && (
        <p role="alert" className="text-sm text-terracota">
          {aviso}
        </p>
      )}
      <Botao type="submit" disabled={pedir.isPending}>
        {pedir.isPending ? t.pedindo : t.pedir}
      </Botao>
    </form>
  )
}
