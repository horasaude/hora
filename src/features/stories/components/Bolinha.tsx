type Props = {
  rotulo: string
  letra: string
  foto?: string | null
  /** Anel verde: tem story que ela ainda não viu. */
  novo?: boolean
  /** Bolinha de postar com o anel dourado. */
  destaque?: boolean
  dica?: string
  aoClicar: () => void
}

/** Uma bolinha da barra de stories, com o nome embaixo. */
export function Bolinha({ rotulo, letra, foto, novo, destaque, dica, aoClicar }: Props) {
  const anel = novo ? 'bg-verde-vivo' : destaque ? 'bg-dourado' : 'bg-linha'
  return (
    <button
      type="button"
      onClick={aoClicar}
      title={dica}
      className="flex w-[68px] shrink-0 flex-col items-center gap-1 text-[12px] text-tinta"
    >
      <span className={`grid size-16 place-items-center rounded-full p-[3px] ${anel}`}>
        <span className="grid size-full place-items-center overflow-hidden rounded-full border-2 border-white bg-salvia-suave text-lg font-bold text-ora">
          {foto ? <img src={foto} alt="" className="size-full object-cover" /> : letra}
        </span>
      </span>
      <span className="w-full truncate text-center">{rotulo}</span>
    </button>
  )
}
