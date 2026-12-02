import { useState } from 'react'
import { AvisoErro, Cartao } from '@/components/ui'
import { somarDias } from '@/domain/engajamento'
import { diaMesDeData } from '@/lib/datas'
import { useHoje, useMeusCheckins, useRegistrarDiaAtrasado } from '../hooks/useCheckin'
import { tat } from '../textosAtrasados'

const TIPOS = ['sono', 'agua', 'dieta'] as const

/** Seu dia: marca Sono, Água e Dieta de ontem até 3 dias atrás (o banco confere a data e dá os pontos daquele dia). */
export function DiasAnteriores() {
  const hoje = useHoje()
  const dias = [1, 2, 3].map((n) => somarDias(hoje, -n))
  const [dia, setDia] = useState(dias[0] ?? hoje)
  const feitos = useMeusCheckins().data?.porDia[dia] ?? []
  const marcar = useRegistrarDiaAtrasado()
  const [ganho, setGanho] = useState(0)
  return (
    <Cartao className="flex flex-col gap-3">
      <h2 className="text-[17px] font-bold text-verde-escuro">{tat.titulo}</h2>
      <div role="group" aria-label={tat.titulo} className="flex flex-wrap gap-2">
        {dias.map((d, i) => (
          <button
            key={d}
            type="button"
            aria-pressed={d === dia}
            onClick={() => {
              setDia(d)
              setGanho(0)
            }}
            className={`min-h-9 rounded-full border px-3 text-[13px] font-bold ${d === dia ? 'border-ora bg-salvia-suave text-verde-escuro' : 'border-linha bg-white text-suave'}`}
          >
            {tat.dias[i]} · {diaMesDeData(d)}
          </button>
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {TIPOS.map((tipo) => {
          const feito = feitos.includes(tipo)
          const nome = tat.habitos[tipo]
          return (
            <li key={tipo}>
              <button
                type="button"
                disabled={feito || marcar.isPending}
                onClick={() => marcar.mutate({ dia, tipo }, { onSuccess: setGanho })}
                className={`flex min-h-11 w-full items-center justify-between rounded-xl border px-4 text-left text-[15px] ${feito ? 'border-ora bg-salvia-suave font-bold text-verde-escuro' : 'border-linha bg-white text-tinta'}`}
              >
                {feito ? tat.feito(nome) : nome}
                <span aria-hidden>{feito ? '✓' : '+'}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {ganho > 0 && <p className="text-[14px] font-bold text-ocre">{tat.ganhou(ganho)}</p>}
      <AvisoErro texto={marcar.isError ? tat.erro : null} />
    </Cartao>
  )
}
