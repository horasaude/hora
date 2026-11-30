import { Silhueta, type Pose } from './Silhueta'

export type Desenho = 'roupa' | 'celular' | 'frente' | 'lado'

/** Certo e errado de cada passo: [errado, certo]. */
const PARES: Record<Desenho, [Pose, Pose]> = {
  roupa: ['frenteColada', 'frenteColada'],
  celular: ['frenteColada', 'frenteColada'],
  frente: ['frenteColada', 'frente'],
  lado: ['ladoErrado', 'lado'],
}

/** Detalhe por cima do contorno: roupa larga ou justa, celular no chão ou no umbigo. */
function Detalhe({ desenho, certo }: { desenho: Desenho; certo: boolean }) {
  if (desenho === 'roupa')
    return certo ? (
      <g fill="#0f2a24">
        <rect x="34" y="34" width="32" height="16" rx="3" />
        <rect x="38" y="86" width="25" height="18" rx="2" />
      </g>
    ) : (
      <g fill="#64748b">
        <path d="M28 30h44l4 52H24z" />
        <path d="M32 84h36l3 50H29z" />
      </g>
    )
  if (desenho === 'celular')
    return certo ? (
      <g>
        <rect x="80" y="84" width="9" height="16" rx="2" fill="#0f2a24" />
        <path d="M74 100h22M78 100v96M92 100v96" stroke="#94a3b8" strokeWidth="2" />
      </g>
    ) : (
      <rect x="80" y="180" width="9" height="16" rx="2" fill="#0f2a24" />
    )
  return null
}

function Quadro({ desenho, certo, rotulo }: { desenho: Desenho; certo: boolean; rotulo: string }) {
  const pose = PARES[desenho][certo ? 1 : 0]
  return (
    <figure
      className={`relative flex flex-1 flex-col items-center rounded-2xl border-2 bg-[#f3f5f2] p-3 ${certo ? 'border-verde-vivo' : 'border-terracota'}`}
    >
      <Silhueta pose={pose} className="h-44 text-[#c9d6ce]">
        <Detalhe desenho={desenho} certo={certo} />
      </Silhueta>
      <figcaption
        className={`mt-2 text-[13px] font-bold ${certo ? 'text-verde-escuro' : 'text-terracota-escuro'}`}
      >
        {rotulo}
      </figcaption>
    </figure>
  )
}

/** Dois quadros lado a lado: o jeito errado (borda coral) e o certo (borda verde). */
export function Ilustracao({ desenho, rotulos }: { desenho: Desenho; rotulos: [string, string] }) {
  return (
    <div className="flex gap-3">
      <Quadro desenho={desenho} certo={false} rotulo={rotulos[0]} />
      <Quadro desenho={desenho} certo rotulo={rotulos[1]} />
    </div>
  )
}
