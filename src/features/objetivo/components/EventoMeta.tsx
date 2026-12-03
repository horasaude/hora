import { useState } from 'react'
import { useSequencia } from '@/features/checkin'
import { diaEmBrasilia } from '@/lib/datas'
import { useEvento } from '../hooks/useEvento'
import { textos } from '../textos'
import { JanelaEvento } from './JanelaEvento'

const t = textos.evento
const diasAte = (de: string, ate: string) =>
  Math.round((Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86_400_000)
const dataLonga = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })

/** No Meu plano: o evento que ela quer alcançar, quantos dias faltam e a constância de hoje. */
export function EventoMeta() {
  const evento = useEvento()
  const { seguidos } = useSequencia()
  const [hoje] = useState(() => diaEmBrasilia(new Date()))
  const [aberta, setAberta] = useState(false)
  if (!evento.data) return null
  const { evento: id, data } = evento.data
  const faltam = data && data >= hoje ? diasAte(hoje, data) : null
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-areia px-4 py-3">
      {id ? (
        <div className="flex items-start justify-between gap-3">
          <p className="flex flex-col">
            <span className="text-[13px] font-semibold text-suave">{t.rumo}</span>
            <span className="text-[17px] font-bold text-verde-escuro">
              {t.nomes[id as keyof typeof t.nomes] ?? t.nomes.outro}
              {data ? ` · ${dataLonga(data)}` : ''}
            </span>
            {faltam !== null && (
              <span className="text-sm font-bold text-ora">{t.faltam(faltam)}</span>
            )}
          </p>
          <button
            type="button"
            onClick={() => setAberta(true)}
            className="text-[13px] font-bold text-[#167a50] hover:underline"
          >
            {t.trocar}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAberta(true)}
          className="self-start text-[14px] font-bold text-[#167a50] hover:underline"
        >
          {t.marcar}
        </button>
      )}
      <p className="text-[13px] text-tinta">{t.constancia(seguidos)}</p>
      {aberta && <JanelaEvento atual={evento.data} aoFechar={() => setAberta(false)} />}
    </div>
  )
}
