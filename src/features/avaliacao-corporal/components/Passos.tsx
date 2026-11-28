import { useId } from 'react'
import { textos } from '../textos'

const entrada =
  'min-h-11 w-full rounded-xl border border-linha bg-white px-4 focus:border-ora focus:outline-none'

export type ValoresDados = { peso: string; altura_cm: string; idade: string }

/** Só números e uma vírgula com uma casa. */
const mascara = (v: string, decimal: boolean) => {
  const [inteiro = '', resto] = v
    .replace('.', ',')
    .replace(/[^\d,]/g, '')
    .split(',')
  return decimal && resto !== undefined
    ? `${inteiro.slice(0, 3)},${resto.slice(0, 1)}`
    : inteiro.slice(0, 3)
}

const CAMPOS = [
  { campo: 'peso', rotulo: textos.dados.peso, decimal: true },
  { campo: 'altura_cm', rotulo: textos.dados.altura, decimal: false },
  { campo: 'idade', rotulo: textos.dados.idade, decimal: false },
] as const

export function PassoDados({
  valores,
  mudar,
}: {
  valores: ValoresDados
  mudar: (v: ValoresDados) => void
}) {
  const id = useId()
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {CAMPOS.map(({ campo, rotulo, decimal }) => (
        <div key={campo} className="flex flex-col gap-1 text-sm">
          <label htmlFor={`${id}-${campo}`} className="font-bold">
            {rotulo}
          </label>
          <input
            id={`${id}-${campo}`}
            inputMode={decimal ? 'decimal' : 'numeric'}
            value={valores[campo]}
            onChange={(e) => mudar({ ...valores, [campo]: mascara(e.target.value, decimal) })}
            className={entrada}
          />
        </div>
      ))}
    </div>
  )
}
