import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EtiquetaBrilho } from '@/components/ui'
import { diaEmBrasilia } from '@/lib/datas'
import { buscarReavaliacao } from '../api/reavaliacao.api'
import { textos } from '../textos'

const t = textos.reavaliacao
const dias = (de: string, ate: string) =>
  Math.round((Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86_400_000)

/** Início: aparece quando chega a hora de refazer a avaliação corporal. */
export function LembreteAvaliacao() {
  const r = useQuery({ queryKey: ['reavaliacao'], queryFn: buscarReavaliacao })
  const [hoje] = useState(() => diaEmBrasilia(new Date()))
  if (!r.data || hoje < r.data.proxima) return null
  return (
    <Link
      to="/app/perfil/avaliacao"
      className="flex items-center gap-3 rounded-[20px] border border-[#f8cdbd] bg-[#fde7df] p-3.5 transition hover:brightness-[0.98]"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold text-tinta">{t.titulo}</span>
        <span className="block text-[13px] text-suave">
          {t.texto(dias(r.data.ultima, hoje), r.data.intervalo)}
        </span>
      </span>
      <EtiquetaBrilho tom="coral">{t.fazer}</EtiquetaBrilho>
    </Link>
  )
}
