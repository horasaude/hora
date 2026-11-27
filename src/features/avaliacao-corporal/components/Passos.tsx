import { useEffect, useId, useMemo } from 'react'
import { EscolherFoto } from '@/components/ui'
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

/** Guia da pose ao lado da foto escolhida. */
export function PassoFoto({
  lado,
  arquivo,
  aoEscolher,
}: {
  lado: boolean
  arquivo: File | null
  aoEscolher: (f: File | null) => void
}) {
  const t = textos.fotos
  const previa = useMemo(() => (arquivo ? URL.createObjectURL(arquivo) : null), [arquivo])
  useEffect(() => () => void (previa && URL.revokeObjectURL(previa)), [previa])
  return (
    <div className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
      <div className="flex aspect-[3/5] items-center justify-center overflow-hidden rounded-2xl bg-[#f3f5f2]">
        {previa ? (
          <img src={previa} alt={lado ? t.lado : t.frente} className="h-full w-full object-cover" />
        ) : (
          <Silhueta lado={lado} />
        )}
      </div>
      <div className="flex flex-col gap-3 text-sm">
        <p className="font-bold">{lado ? t.lado : t.frente}</p>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-suave">
          {t.guia.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <EscolherFoto
          rotulo={arquivo ? t.trocar : t.escolher}
          escolhida={Boolean(arquivo)}
          aoEscolher={aoEscolher}
          camera={false}
        />
      </div>
    </div>
  )
}

/** Contorno simples da pose: de frente com os braços afastados ou de perfil. */
function Silhueta({ lado }: { lado: boolean }) {
  return (
    <svg viewBox="0 0 100 200" aria-hidden className="h-4/5 text-[#c9d6ce]">
      <g fill="currentColor">
        <circle cx="50" cy="20" r="13" />
        {lado ? (
          <path d="M42 36h16l4 50-3 36 2 70h-10l-3-60-3 60H35l2-70-2-36z" />
        ) : (
          <path d="M34 36h32l14 52-8 2-10-34v46l4 92H55l-5-70-5 70H34l4-92V56L28 90l-8-2z" />
        )}
      </g>
    </svg>
  )
}
