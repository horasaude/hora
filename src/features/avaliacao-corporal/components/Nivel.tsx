import { FOLGA_NIVEL, inclinacao, nivelado } from '@/domain/nivel'

const ESCALA = 2
const LIMITE = 20

/** Nível do celular, como uma régua: a linha sobe e desce com a inclinação e fica verde
 * entre as marcas. */
export function Nivel({ beta, rotulo }: { beta: number; rotulo: string }) {
  const ok = nivelado(beta)
  const desvio = Math.max(-LIMITE, Math.min(LIMITE, inclinacao(beta))) * ESCALA
  const cor = ok ? 'bg-green-400' : 'bg-white'
  return (
    <div
      role="meter"
      aria-label={rotulo}
      aria-valuemin={-LIMITE}
      aria-valuemax={LIMITE}
      aria-valuenow={Math.round(inclinacao(beta))}
      className="pointer-events-none absolute inset-x-0 top-3 mx-auto h-24 w-44 overflow-hidden rounded-2xl bg-black/45"
    >
      <span
        className={`absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 transition-transform ${cor}`}
        style={{ transform: `translateY(${desvio}px)` }}
      />
      {[-1, 1].map((s) => (
        <span
          key={s}
          className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-white/70"
          style={{ transform: `translateY(${s * FOLGA_NIVEL * ESCALA}px)` }}
        />
      ))}
    </div>
  )
}
