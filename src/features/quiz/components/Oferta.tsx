import { useEffect, useState } from 'react'
import { valoresDoPlano } from '@/domain/quiz'
import { formatarPreco } from '@/lib/moeda'
import type { Plano } from '../hooks/usePlano'

const INCLUI = [
  ['Trilha do seu objetivo', 'Mês a mês, com o que fazer em cada fase'],
  ['Cardápios e receitas', 'Montados pela nutricionista, com lista de compras'],
  ['Treinos com vídeo', 'No seu nível, para casa ou academia'],
  ['Avaliação corporal no app', 'Medidas e composição pelo celular, todo mês'],
  ['Aulas de tudo', 'Menopausa, intestino, sono, canetas, suplementos e mais'],
  ['Lives e grupo no WhatsApp', 'Tire dúvidas com as profissionais'],
]

/** Reserva de 10 minutos, como no modelo. */
function useReserva() {
  const [fim] = useState(() => Date.now() + 10 * 60_000)
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const s = Math.max(0, Math.floor((fim - agora) / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

type Props = { plano: Plano; mensal: number; primeiro: number; aoComprar: () => void }

/** Oferta com o nome dela, o plano do objetivo e os valores do 1º mês e dos seguintes. */
export function Oferta({ plano, mensal, primeiro, aoComprar }: Props) {
  const reserva = useReserva()
  const v = valoresDoPlano(plano.meses, mensal, primeiro)
  return (
    <div className="flex flex-col gap-6">
      <p className="sticky top-24 z-10 rounded-2xl bg-verde-vivo px-4 py-3 text-center text-sm font-semibold text-[#04140d]">
        Desconto do 1º mês reservado por {reserva}
      </p>
      <div className="text-center">
        <h1 className="font-titulo text-3xl leading-tight">
          {plano.nome ? `${plano.nome}, seu` : 'Seu'} plano de {plano.meses} meses está pronto
        </h1>
        <p className="mt-3 text-white/70">
          {plano.rotulo}
          {plano.sentido !== 'manter' && `: de ${plano.peso} kg para ${plano.meta} kg`}
        </p>
      </div>
      <ul className="grid gap-2">
        {INCLUI.map(([t, d]) => (
          <li key={t} className="rounded-2xl bg-[#161c19] px-4 py-3">
            <p className="text-sm font-semibold">
              <span aria-hidden="true" className="mr-2 text-verde-vivo">
                ✓
              </span>
              {t}
            </p>
            <p className="mt-0.5 pl-6 text-xs text-white/50">{d}</p>
          </li>
        ))}
      </ul>
      <div className="rounded-3xl border-2 border-verde-vivo bg-[#0f1a15] p-6 text-center">
        <p className="text-xs tracking-[0.2em] text-white/50 uppercase">Seu plano</p>
        <p className="mt-2 text-sm text-white/70">1º mês por</p>
        <p className="text-5xl font-bold text-verde-vivo">{formatarPreco(v.primeiro)}</p>
        <p className="mt-2 text-sm text-white/70">
          depois {formatarPreco(v.mensal)} por mês, {plano.meses} meses no total
        </p>
        <p className="mt-1 text-xs text-white/45">ou {formatarPreco(v.total)} à vista no Pix</p>
        <button
          type="button"
          onClick={aoComprar}
          className="mt-6 min-h-14 w-full rounded-full bg-verde-vivo px-6 text-sm font-bold tracking-[0.12em] text-[#04140d] uppercase shadow-[0_0_40px_rgb(31_168_110/0.45)]"
        >
          Quero o meu plano
        </button>
        <p className="mt-3 text-xs text-white/45">
          7 dias para desistir com o dinheiro de volta · Compra segura
        </p>
      </div>
    </div>
  )
}
