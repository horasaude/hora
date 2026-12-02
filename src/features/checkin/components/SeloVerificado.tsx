import { textos } from '../textos'

/** Selo azul do treino feito com a localização ligada (como o check-in verificado das redes). */
export function SeloVerificado() {
  return (
    <span className="mt-1 inline-flex items-center gap-1 text-[12px] font-bold text-[#1d6fd6]">
      <svg viewBox="0 0 24 24" aria-hidden className="size-4">
        <path
          fill="currentColor"
          d="M12 1.5l2.4 1.8 3-.2 1 2.8 2.5 1.7-.8 2.9 1 2.8-2.4 1.8-.6 2.9-3 .4L12 22.5l-2.1-2.1-3-.4-.6-2.9-2.4-1.8 1-2.8-.8-2.9 2.5-1.7 1-2.8 3 .2z"
        />
        <path fill="none" stroke="#fff" strokeWidth="2.2" d="M7.5 12.2l3 3 6-6.2" />
      </svg>
      {textos.verificado}
    </span>
  )
}
