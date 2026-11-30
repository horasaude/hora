import type { Plano } from '../hooks/usePlano'
import { Cabeca } from './Moldura'

/** Diagnóstico: a trava que mais pesa e o que o plano já ajustou para ela. */
export function Resultado({ plano }: { plano: Plano }) {
  const { trava } = plano
  const ajustes = [
    `Trilha de ${plano.rotulo.toLowerCase()}, mês a mês`,
    'Cardápio e treino no seu nível',
    `Aulas para você: ${plano.aulas.join(', ')}`,
    'Avaliação corporal no app todo mês',
  ]
  return (
    <div>
      <p className="text-center text-xs font-semibold tracking-[0.22em] text-verde-vivo uppercase">
        Diagnóstico pronto
      </p>
      <Cabeca
        titulo={`${plano.nome ? `${plano.nome}, encontramos` : 'Encontramos'} a sua trava: ${trava.titulo.toLowerCase()}`}
      />
      <p className="text-[15px] leading-relaxed text-white/70">{trava.texto}</p>
      <div className="mt-6 rounded-2xl bg-[#161c19] p-5">
        <p className="flex justify-between text-sm text-white/60">
          Peso dessa trava no seu resultado
          <span className="font-bold text-coral">{trava.nivel}%</span>
        </p>
        <div className="mt-3 h-2 rounded-full bg-white/10">
          <div className="h-full rounded-full bg-coral" style={{ width: `${trava.nivel}%` }} />
        </div>
      </div>
      <ul className="mt-6 flex flex-col gap-2">
        {ajustes.map((a) => (
          <li key={a} className="flex gap-3 rounded-2xl border border-white/10 px-4 py-3 text-sm">
            <span aria-hidden="true" className="text-verde-vivo">
              ✓
            </span>
            {a}
          </li>
        ))}
      </ul>
    </div>
  )
}
