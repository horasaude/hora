import { useState } from 'react'
import { BoasVindas } from '../components/BoasVindas'
import { FormEsqueci } from '../components/FormEsqueci'
import { FormLogin } from '../components/FormLogin'
import { FormWhatsApp } from '../components/FormWhatsApp'
import { textos } from '../textos'

type Modo = 'whatsapp' | 'email' | 'esqueci'

/** Só depois de ligar o gancho no Supabase e o número na Evolution (VITE_ENTRAR_WHATSAPP=1). */
const COM_WHATSAPP = import.meta.env.VITE_ENTRAR_WHATSAPP === '1'

function Trocar({ para, aoTrocar }: { para: Modo; aoTrocar: (m: Modo) => void }) {
  return (
    <button
      type="button"
      onClick={() => aoTrocar(para)}
      className="min-h-11 text-sm text-ora underline underline-offset-2"
    >
      {para === 'email' ? textos.whatsapp.comEmail : textos.whatsapp.comWhatsApp}
    </button>
  )
}

/** /entrar: boas-vindas com a foto das profissionais e a entrada pelo WhatsApp (ou e-mail e senha). */
export function LoginPage() {
  const [modo, setModo] = useState<Modo>(COM_WHATSAPP ? 'whatsapp' : 'email')
  return (
    <main className="min-h-svh bg-areia lg:grid lg:grid-cols-[1.15fr_1fr]">
      <BoasVindas />
      <div className="flex justify-center px-4 py-8 lg:items-center lg:px-12">
        <div className="flex w-full max-w-sm flex-col gap-6">
          {modo !== 'esqueci' && (
            <h2 className="font-titulo text-[26px] text-ora">{textos.titulo}</h2>
          )}
          {modo === 'whatsapp' && <FormWhatsApp />}
          {modo === 'email' && <FormLogin aoEsquecer={() => setModo('esqueci')} />}
          {modo === 'esqueci' && <FormEsqueci aoVoltar={() => setModo('email')} />}
          {COM_WHATSAPP && modo !== 'esqueci' && (
            <Trocar para={modo === 'whatsapp' ? 'email' : 'whatsapp'} aoTrocar={setModo} />
          )}
        </div>
      </div>
    </main>
  )
}
