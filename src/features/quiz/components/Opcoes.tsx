import { esconder } from '../imagem'
import type { Opcao } from '../tipos'

type Props = {
  opcoes: Opcao[]
  /** Uma escolha (string) ou várias (lista). */
  valor: string | string[] | undefined
  varias?: boolean
  fotos?: boolean
  aoEscolher: (id: string) => void
}

const marcada = (valor: Props['valor'], id: string) =>
  Array.isArray(valor) ? valor.includes(id) : valor === id

function Marca({ ligada, varias }: { ligada: boolean; varias?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-5 shrink-0 place-items-center border text-[11px] font-bold ${varias ? 'rounded-md' : 'rounded-full'} ${ligada ? 'border-[#0b100e] bg-[#0b100e] text-creme' : 'border-white/30'}`}
    >
      {ligada ? '✓' : ''}
    </span>
  )
}

/** Cartões com foto em grade de 2, como a escolha de idade e de corpo do modelo. */
function Fotos({ opcoes, valor, varias, aoEscolher }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {opcoes.map((o) => {
        const ligada = marcada(valor, o.id)
        return (
          <button
            key={o.id}
            type="button"
            role={varias ? 'checkbox' : 'radio'}
            aria-checked={ligada}
            onClick={() => aoEscolher(o.id)}
            className={`overflow-hidden rounded-2xl border text-left transition ${ligada ? 'border-verde-vivo ring-2 ring-verde-vivo' : 'border-white/10'} bg-[#161c19]`}
          >
            <img
              src={o.foto}
              alt=""
              onError={esconder}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
            <span className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm">
              {o.rotulo}
              <span
                aria-hidden="true"
                className={`size-4 rounded-full border ${ligada ? 'border-verde-vivo bg-verde-vivo' : 'border-white/30'}`}
              />
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Lista de opções em cartões escuros; a escolhida fica clara com o check. */
export function Opcoes(props: Props) {
  if (props.fotos) return <Fotos {...props} />
  const { opcoes, valor, varias, aoEscolher } = props
  return (
    <div role={varias ? 'group' : 'radiogroup'} className="flex flex-col gap-2.5">
      {opcoes.map((o) => {
        const ligada = marcada(valor, o.id)
        return (
          <button
            key={o.id}
            type="button"
            role={varias ? 'checkbox' : 'radio'}
            aria-checked={ligada}
            onClick={() => aoEscolher(o.id)}
            className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${ligada ? 'border-creme bg-creme text-[#0b100e]' : 'border-white/10 bg-[#161c19] hover:border-white/25'}`}
          >
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">{o.rotulo}</span>
              {o.detalhe && (
                <span className={`block text-xs ${ligada ? 'text-[#0b100e]/60' : 'text-white/45'}`}>
                  {o.detalhe}
                </span>
              )}
            </span>
            <Marca ligada={ligada} varias={varias} />
          </button>
        )
      })}
    </div>
  )
}
