import { useState } from 'react'
import { BotaoBrilho } from '@/components/ui'
import { useOferta } from '../hooks/useAntesDepois'
import { textos as t } from '../textos'
import { JanelaAntesDepois } from './JanelaAntesDepois'

/** Início, na última semana do acesso: fotos de antes e depois valem 1 mês grátis (a equipe confere). */
export function CartaoAntesDepois() {
  const oferta = useOferta()
  const [aberta, setAberta] = useState(false)
  const o = oferta.data
  if (!o) return null
  const aviso = o.status === 'enviada' ? t.enviada : o.status === 'aprovada' ? t.aprovada : null
  if (!o.disponivel && !aviso) return null
  return (
    <section className="flex flex-col gap-3 rounded-[22px] border border-[#ecd9a8] bg-[#fbf3df] p-5">
      <h2 className="text-[17px] font-bold text-verde-escuro">{t.titulo}</h2>
      {aviso && !o.disponivel ? (
        <p role="status" className="text-sm text-tinta">
          {aviso}
        </p>
      ) : (
        <>
          <p className="text-sm text-tinta">{t.chamada}</p>
          <BotaoBrilho tom="dourado" className="self-start" onClick={() => setAberta(true)}>
            {t.enviar}
          </BotaoBrilho>
        </>
      )}
      {aberta && <JanelaAntesDepois aoFechar={() => setAberta(false)} />}
    </section>
  )
}
